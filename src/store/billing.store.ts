import { create } from "zustand";
import { generateBill, addPayment, cancelBillApi, getBillByOrder } from "@/api/billing.api";
import { Bill } from "@/domain";
import { updateBillAddon } from "@/api/billAddon.api";

type ComputedBill = Bill & {
  __frozen?: boolean;
  _baseSubtotal?: number;
  _servicePercent?: number;
};

function computeAddonQtyMap(bill: ComputedBill | null) {
  const map: Record<string, number> = {};
  if (!bill?.addons) return map;
  for (const a of bill.addons) {
    const id = String(a.typeId ?? a.type?.id);
    map[id] = a.quantity;
  }
  return map;
}

function freezeBillBase(bill: ComputedBill, get?: any): ComputedBill {
  if (!bill) return bill;
  if (bill.__frozen) return bill;

  if (get) {
    const cache = get().addonCache;
    const hasUnknownAddon = (bill.addons ?? []).some(
      (a: any) => !a.type?.amount && cache?.billingAddons?.length
    );
    if (hasUnknownAddon) return bill;
  }

  const addonsTotal = (bill.addons ?? []).reduce(
    (s: number, a: any) =>
      s + (a.type?.amount ?? a.amount ?? 0) * a.quantity,
    0
  );

  const baseSubtotal = bill.subtotal - addonsTotal;
  const base = bill.subtotal || 1;
  const servicePercent = base ? bill.serviceCharge / base : 0;

  return {
    ...bill,
    _baseSubtotal: baseSubtotal,
    _servicePercent: servicePercent,
    __frozen: true,
  };
}

function recalcBillTotals(bill: ComputedBill, get?: any): ComputedBill {
  if (!bill) return bill;

  bill = freezeBillBase(bill, get);

  let taxableAddonTotal = 0;
  let nonTaxableAddonTotal = 0;

  for (const a of bill.addons ?? []) {
    const price = a.type?.amount ?? a.amount ?? 0;
    const total = price * a.quantity;

    if (a.type?.isGstApplicable)
      taxableAddonTotal += total;
    else
      nonTaxableAddonTotal += total;
  }

  const subtotal =
    (bill._baseSubtotal ?? bill.subtotal) +
    taxableAddonTotal +
    nonTaxableAddonTotal;

  const serviceCharge = Math.round(subtotal * (bill._servicePercent ?? 0));

  const taxableBase =
    (bill._baseSubtotal ?? bill.subtotal) +
    taxableAddonTotal +
    serviceCharge +
    bill.parcelCharge;

  const gstAmount = Math.round((taxableBase * bill.gstRate) / 100);

  const total =
    (bill._baseSubtotal ?? bill.subtotal) +
    taxableAddonTotal +
    serviceCharge +
    gstAmount +
    bill.parcelCharge +
    nonTaxableAddonTotal;

  return {
    ...bill,
    subtotal,
    serviceCharge,
    gstAmount,
    total,
  };
}

function hydrateAddonTypes(bill: ComputedBill, get: any): ComputedBill {
  const cache = get().addonCache;
  if (!cache?.billingAddons?.length) return bill;

  const hydrated: ComputedBill = {
    ...bill,
    addons: (bill.addons ?? []).map((a: any) => {
      const typeId = a.typeId ?? a.type?.id;
      const full = cache.billingAddons.find((t: any) => t.id === typeId);
      return { ...a, type: full ?? a.type };
    }),
  };

  return freezeBillBase(hydrated, get);
}

interface BillingState {
  bill: ComputedBill | null;
  loading: boolean;
  hydrated: boolean;
  pendingAddons: Record<string, boolean>;
  addonCache?: { billingAddons: any[] };
  addonQtyMap: Record<string, number>;

  createBill: (orderId: string) => Promise<ComputedBill | null>;
  pay: (amount: number, mode: "CASH" | "UPI" | "CARD") => Promise<void>;
  cancelBill: (reason: string) => Promise<void>;
  loadBill: (bill: Bill | null) => void;
  changeAddonQty: (typeId: string, delta: number, amount: number) => Promise<void>;
  setAddonCache: (addons: any[]) => void;
  refreshBill: (orderId: string) => Promise<void>;
  reset: () => void;
}

export const useBillingStore = create<BillingState>((set, get) => ({
  bill: null,
  loading: false,
  hydrated: false,
  pendingAddons: {},
  addonCache: undefined,
  addonQtyMap: {},

  createBill: async (orderId) => {
    set({ loading: true });
    try {
      const res = await generateBill(orderId);
      const raw: ComputedBill = structuredClone(res.data);

      set({ bill: raw, hydrated: false });

      const cache = get().addonCache;
      if (cache?.billingAddons?.length) {
        const hydrated = hydrateAddonTypes(raw, get);
        const finalBill = recalcBillTotals(hydrated, get);
        set({
          bill: finalBill,
          addonQtyMap: computeAddonQtyMap(finalBill),
          hydrated: true
        });
        await get().refreshBill(orderId);
        return finalBill;
      }

      await get().refreshBill(orderId);
      return raw;
    }
    finally {
      set({ loading: false });
    }
  },

  loadBill: (bill) => {
    if (!bill) return set({ bill: null, hydrated: false, addonQtyMap: {} });

    const raw: ComputedBill = structuredClone(bill);
    set({ bill: raw, hydrated: false });

    const cache = get().addonCache;
    if (cache?.billingAddons?.length) {
      const hydrated = hydrateAddonTypes(raw, get);
      const finalBill = recalcBillTotals(hydrated, get);
      set({
        bill: finalBill,
        addonQtyMap: computeAddonQtyMap(finalBill),
        hydrated: true
      });
    }
  },

  setAddonCache: (addons) => {
    const current = get().bill;
    set({ addonCache: { billingAddons: addons } });
    if (!current) return;

    const raw: ComputedBill = structuredClone(current);
    delete raw.__frozen;
    delete raw._baseSubtotal;
    delete raw._servicePercent;

    const hydrated = hydrateAddonTypes(raw, get);
    const finalBill = recalcBillTotals(hydrated, get);

    set({
      bill: finalBill,
      addonQtyMap: computeAddonQtyMap(finalBill),
      hydrated: true
    });
  },

  pay: async (amount, mode) => {
    const { bill } = get();
    if (!bill) return;
    await addPayment(bill.id, amount, mode);
    await get().refreshBill(bill.orderId);
  },

  cancelBill: async (reason) => {
    const { bill, reset } = get();
    if (!bill) return;
    await cancelBillApi(bill.id, reason);
    set({ bill: null, hydrated: false, addonQtyMap: {} });
    reset();
  },

  changeAddonQty: async (typeId, delta, amount) => {
    const currentBill = get().bill;
    if (!currentBill) return;
    if (get().pendingAddons[typeId]) return;

    const previousBill = structuredClone(currentBill);
    const cloned: ComputedBill = structuredClone(currentBill);
    cloned.addons = Array.isArray(cloned.addons) ? cloned.addons : [];

    let item = cloned.addons.find((a: any) => a.typeId === typeId);

    if (!item && delta > 0) {
      cloned.addons.push({
        id: "temp-" + Date.now(),
        typeId,
        quantity: 1,
        amount,
        type: { id: typeId, name: "", amount }
      } as any);
    } else if (item) {
      item.quantity += delta;
      if (item.quantity <= 0) {
        cloned.addons = cloned.addons.filter((a: any) => a.typeId !== typeId);
      }
    }

    const optimistic = recalcBillTotals(cloned, get);

    set(state => ({
      bill: optimistic,
      addonQtyMap: computeAddonQtyMap(optimistic),
      pendingAddons: { ...state.pendingAddons, [typeId]: true }
    }));

    try {
      const updated = await updateBillAddon(currentBill.id, typeId, delta);
      const hydrated = hydrateAddonTypes(structuredClone(updated), get);
      const finalBill = recalcBillTotals(hydrated, get);

      set({
        bill: finalBill,
        addonQtyMap: computeAddonQtyMap(finalBill),
        hydrated: true
      });
    } catch {
      set({
        bill: previousBill,
        addonQtyMap: computeAddonQtyMap(previousBill)
      });
    } finally {
      set(state => {
        const copy = { ...state.pendingAddons };
        delete copy[typeId];
        return { pendingAddons: copy };
      });
    }
  },

  refreshBill: async (orderId) => {
    const res = await getBillByOrder(orderId);
    const raw: ComputedBill = structuredClone(res.data);

    const cache = get().addonCache;

    if (cache?.billingAddons?.length) {
      const hydrated = hydrateAddonTypes(raw, get);
      const finalBill = recalcBillTotals(hydrated, get);

      set({
        bill: finalBill,
        addonQtyMap: computeAddonQtyMap(finalBill),
        hydrated: true
      });
    } else {
      set({
        bill: raw,
        hydrated: false
      });
    }
  },

  reset: () =>
    set({
      bill: null,
      pendingAddons: {},
      hydrated: false,
      addonQtyMap: {},
    }),
}));