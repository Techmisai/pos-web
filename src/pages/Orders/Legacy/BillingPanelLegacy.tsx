import React, { useEffect, useState } from "react";
import { useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";
import { loadOrCreateQOOrder } from "@/helper/qoOrderManager";
import { getSetting } from "@/api/settings.api";
import "./legacy.css";

type SplitPayment = {
  mode: "CASH" | "UPI" | "CARD";
  amount: number;
};

export default function BillingPanelLegacy() {
  const order = useOrderStore((s) => s.order);
  const items = useOrderStore((s) => s.items);

  const bill = useBillingStore((s) => s.bill);
  const createBill = useBillingStore((s) => s.createBill);
  const pay = useBillingStore((s) => s.pay);
  const cancelBill = useBillingStore((s) => s.cancelBill);
  const resetBilling = useBillingStore((s) => s.reset);

  const { selectedTable, reset: resetTable, loadTables } = useTableStore();

  const [payments, setPayments] = useState<SplitPayment[]>([
    { mode: "CASH", amount: 0 },
  ]);

  const [gstRate, setGstRate] = useState(0);

  const [parcelConfig, setParcelConfig] = useState({
    enabled: false,
    percent: 0,
    minimum: 0,
  });

  const [serviceChargeConfig, setServiceChargeConfig] = useState({
    enabled: false,
    percent: 0,
    minimum: 0,
  });

  const [parcelInclusive, setParcelInclusive] = useState(true);

  const [showPayments, setShowPayments] = useState(false);

  useEffect(() => {
    if (!bill) return;
    setPayments([{ mode: "CASH", amount: bill.total }]);
  }, [bill?.id]);

  useEffect(() => {
    getSetting("gst").then((res: any) => {
      if (res) setGstRate(res.rate ?? 0);
    });

    getSetting("standardParcel").then((res: any) => {
      if (res) setParcelConfig(res);
    });

    getSetting("standardServiceCharge").then((res: any) => {
      if (res) setServiceChargeConfig(res);
    });

    getSetting("parcelPriceInclusive").then((res: any) => {
      setParcelInclusive(Boolean(res));
    });
  }, []);

  if (!order) return null;

  const isParcel =
    order.orderType === "QO" &&
    order.qoType === "PARCEL";

  const subtotal = items.reduce(
    (sum, i) => sum + i.qty * i.price,
    0
  );

  let parcelAmount = 0;
  let serviceChargeAmount = 0;

  const isPremiumServiceApplicable =
    serviceChargeConfig.enabled &&
    (
      (order.orderType === "DINE_IN" && selectedTable?.isPremium) ||
      order.qoPriceMode === "PREMIUM"
    );

  if (isPremiumServiceApplicable) {
    const percentAmount =
      (subtotal * serviceChargeConfig.percent) / 100;

    serviceChargeAmount = Math.max(
      percentAmount,
      serviceChargeConfig.minimum
    );
  }

  if (isParcel && parcelConfig.enabled && !parcelInclusive) {
    const percentAmount =
      (subtotal * parcelConfig.percent) / 100;

    parcelAmount = Math.max(
      percentAmount,
      parcelConfig.minimum
    );
  }

  const gstAmount =
    (subtotal * gstRate) / 100;

  const rawTotal =
    subtotal +
    gstAmount +
    (subtotal > 0 ? parcelAmount : 0) +
    (subtotal > 0 ? serviceChargeAmount : 0);

  const roundedTotal =
    Math.round(rawTotal);

  const roundOff =
    roundedTotal - rawTotal;

  const totalPaid = payments.reduce(
    (s, p) => s + Number(p.amount || 0),
    0
  );

  const remaining = bill
    ? bill.total - totalPaid
    : 0;

  const updatePayment = (
    index: number,
    key: string,
    value: any
  ) => {
    setPayments((prev) =>
      prev.map((p, i) =>
        i === index ? { ...p, [key]: value } : p
      )
    );
  };

  const rebalance = (total: number) => {
    setPayments((prev) => {
      const cashIndex = prev.findIndex(
        (p) => p.mode === "CASH"
      );

      if (cashIndex === -1) return prev;

      const others = prev.reduce(
        (s, p, i) =>
          i === cashIndex
            ? s
            : s + Number(p.amount || 0),
        0
      );

      return prev.map((p, i) =>
        i === cashIndex
          ? {
              ...p,
              amount: Math.max(0, total - others),
            }
          : p
      );
    });
  };

  const handleGenerateBill = async () => {
    if (bill || items.length === 0) return;

    const ok = window.confirm("Generate bill?");
    if (!ok) return;

    const newBill = await createBill(order.id);

    if (!newBill) return;

    await useOrderStore
      .getState()
      .loadOrderWithBill(order.id);

    await useOrderStore.getState().loadActiveOrders();

    setShowPayments(true);

    setPayments([
      { mode: "CASH", amount: newBill.total },
    ]);
  };

  const handleConfirmPayment = async () => {
    if (!bill || remaining !== 0) return;

    const ok = window.confirm(
      `Confirm ₹${bill.total}?`
    );

    if (!ok) return;

    for (const p of payments) {
      if (p.amount > 0) {
        await pay(p.amount, p.mode);
      }
    }

    if (
      order.orderType === "DINE_IN" &&
      selectedTable
    ) {
      await loadTables();
      resetTable();
    }

    window.open(
      `http://localhost:3000/order/${bill.orderId}/receipt`,
      "_blank"
    );

    const latestOrder =
      useOrderStore.getState().order;

    resetBilling();

    setShowPayments(false);

    if (latestOrder?.orderType === "QO") {
      await loadOrCreateQOOrder(
        latestOrder.qoType!
      );
    } else {
      await useOrderStore
        .getState()
        .createNewOrder("DINE_IN");
    }

    await useOrderStore.getState().loadActiveOrders();
  };

  const quickCash = async () => {
    if (!order) return;

    let currentBill = bill;

    if (!currentBill) {
      const ok =
        window.confirm("Generate & pay?");
      if (!ok) return;

      currentBill = await createBill(order.id);

      if (!currentBill) return;

      await useOrderStore
        .getState()
        .loadOrderWithBill(order.id);
    }

    await pay(currentBill.total, "CASH");

    window.open(
      `http://localhost:3000/order/${currentBill.orderId}/receipt`,
      "_blank"
    );

    const latestOrder =
      useOrderStore.getState().order;

    resetBilling();

    if (latestOrder?.orderType === "QO") {
      await loadOrCreateQOOrder(
        latestOrder.qoType!
      );
    } else {
      await useOrderStore
        .getState()
        .createNewOrder("DINE_IN");
    }

    await useOrderStore.getState().loadActiveOrders();
  };

  const handleCancelBill = async () => {
    const reason =
      window.prompt("Cancel reason?");
    if (!reason) return;

    await cancelBill(reason);

    resetBilling();

    await useOrderStore.getState().loadActiveOrders();
  };

  return (
    <div className="legacy-billing-root">
      <div className="billing-title">Breakup of bill</div>

      <div className="billing-body">
        {!bill && (
          <>
            <div className="billing-summary">
              <div className="billing-row">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>

              {isParcel &&
                parcelConfig.enabled &&
                !parcelInclusive && subtotal > 0 && (
                  <div className="billing-row">
                    <span>
                      Parcel Charges ({parcelConfig.percent}%)
                    </span>
                    <span>₹{parcelAmount.toFixed(2)}</span>
                  </div>
                )}

              {serviceChargeAmount > 0 && subtotal > 0 && (
                <div className="billing-row">
                  <span>
                    Service Charge ({serviceChargeConfig.percent}%)
                  </span>
                  <span>₹{serviceChargeAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="billing-row">
                <span>GST ({gstRate}%)</span>
                <span>₹{gstAmount.toFixed(2)}</span>
              </div>

              <div className="billing-row">
                <span>Round Off</span>
                <span>₹{roundOff.toFixed(2)}</span>
              </div>

              <div className="billing-divider" />

              <div className="billing-total">
                ₹{roundedTotal}
              </div>
            </div>

            <button
              onClick={handleGenerateBill}
              className="billing-btn primary"
              disabled={subtotal === 0}
            >
              Generate Bill
            </button>

            <button
              onClick={quickCash}
              className="billing-btn success"
            >
              ⚡ Quick Cash
            </button>
          </>
        )}

        {bill && (
          <>
            <div className="billing-summary">
              <div className="billing-row">
                <span>Subtotal</span>
                <span>₹{bill.subtotal}</span>
              </div>

              {isParcel &&
                parcelConfig.enabled &&
                !parcelInclusive && subtotal > 0 && (
                  <div className="billing-row">
                    <span>
                      Parcel Charges ({parcelConfig.percent}%)
                    </span>
                    <span>₹{parcelAmount.toFixed(2)}</span>
                  </div>
                )}

              {serviceChargeAmount > 0 && subtotal > 0 && (
                <div className="billing-row">
                  <span>
                    Service Charge ({serviceChargeConfig.percent}%)
                  </span>
                  <span>₹{serviceChargeAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="billing-row">
                <span>GST</span>
                <span>₹{bill.gstAmount}</span>
              </div>

              <div className="billing-divider" />

              <div className="billing-total">
                ₹{bill.total}
              </div>
            </div>

            <button
              onClick={() => {
                setShowPayments(true);
                rebalance(bill.total);
              }}
              className="billing-btn secondary"
            >
              Add Payment
            </button>

            {showPayments && (
              <div className="billing-payments">
                {payments.map((p, i) => (
                  <div key={i} className="billing-pay-row">
                    <select
                      value={p.mode}
                      onChange={(e) =>
                        updatePayment(i, "mode", e.target.value)
                      }
                    >
                      <option>CASH</option>
                      <option>UPI</option>
                      <option>CARD</option>
                    </select>

                    <input
                      type="number"
                      value={p.amount === 0 ? "" : p.amount}
                      onChange={(e) =>
                        updatePayment(
                          i,
                          "amount",
                          Number(e.target.value || 0)
                        )
                      }
                      onBlur={() => rebalance(bill.total)}
                    />
                  </div>
                ))}
              </div>
            )}

            {remaining !== 0 && (
              <div className="billing-remaining">
                Remaining ₹{remaining}
              </div>
            )}

            <button
              onClick={handleConfirmPayment}
              className="billing-btn success"
              disabled={remaining !== 0}
            >
              Confirm Payment
            </button>

            <button
              onClick={quickCash}
              className="billing-btn primary"
            >
              Quick Cash
            </button>

            <button
              onClick={handleCancelBill}
              className="billing-btn danger"
            >
              Cancel Bill
            </button>
          </>
        )}
      </div>
    </div>
  );
}