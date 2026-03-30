import React, { useEffect, useRef, useState } from "react";
import { useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";
import { usePOSShortcuts } from "./hooks/usePOSShortcuts";
import { useSettingsStore } from "@/store/settings.store";
import { useAddonStore } from "@/store/addonType.store";
import MergeOrderDialog from "./ActiveOrdersList";
import { createOrder } from "@/api/orders.api";
import { loadOrCreateQOOrder } from "@/helper/qoOrderManager";

type SplitPayment = {
  mode: "CASH" | "UPI" | "CARD";
  amount: number;
};

export function BillingPanel() {
  const {
    order,
    items,
    openOrderDialog,
    reset: resetOrder,
  } = useOrderStore();

  const bill = useBillingStore(s => s.bill);
  const createBill = useBillingStore(s => s.createBill);
  const pay = useBillingStore(s => s.pay);
  const cancelBill = useBillingStore(s => s.cancelBill);
  const resetBilling = useBillingStore(s => s.reset);
  const hydrated = useBillingStore(s => s.hydrated);
  const refreshBill = useBillingStore(s => s.refreshBill);
  const [showMerge, setShowMerge] = useState(false);
  const openMergeDialog = () => setShowMerge(true);
  const closeMergeDialog = () => setShowMerge(false);
  const [showPayments, setShowPayments] = useState(false);

  const activeOrders = useOrderStore(s => s.activeOrders);
  const loadActiveOrders = useOrderStore(s => s.loadActiveOrders);
  const mergeOrders = useOrderStore(s => s.mergeOrders);

  const {
    loadTables,
    reset: resetTable,
  } = useTableStore();

  const { billingAddons, loadBillingAddons } = useAddonStore();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const addonScrollRef = useRef<HTMLDivElement | null>(null);
  const [hoveringAddons, setHoveringAddons] = useState(false);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);
  const pendingAddons = useBillingStore((s) => s.pendingAddons);
  const setAddonCache = useBillingStore(s => s.setAddonCache);
  const editingRef = useRef(false);
  const [hasScroll, setHasScroll] = useState(false);
  const { cyclePriceMode, premiumMode } = useOrderStore();

  const gst = useSettingsStore((s: any) => s.gst);
  const loadGst = useSettingsStore((s: any) => s.loadGst);

  const [payments, setPayments] = useState<SplitPayment[]>([
    { mode: "CASH", amount: 0 },
  ]);

  const applyRounding = (value: number) => {
    if (!gst) return Math.round(value);

    switch (gst.rounding) {
      case "FLOOR":
        return Math.floor(value);
      case "CEIL":
        return Math.ceil(value);
      case "ROUND":
      default:
        return Math.round(value);
    }
  };

  const isBillingStage = !!bill && order?.status === "BILLING";
  const canMerge = bill && order && !["COMPLETED","CANCELLED","MERGED"].includes(order.status);

  const PAYMENT_MODES: SplitPayment["mode"][] = [
    "CASH",
    "UPI",
    "CARD",
  ];

  const usedModes = payments.map((p) => p.mode);
  const remainingModes = PAYMENT_MODES.filter(
    (m) => !usedModes.includes(m)
  );

  const canAddPayment =
    payments.length < 3 && remainingModes.length > 0;

  /* ───── NO ORDER ───── */
  if (!order) return null;

  /* ───── CALCULATIONS ───── */

  const totalPaid = payments.reduce(
    (s, p) => s + Number(p.amount || 0),
    0
  );

  const remaining = bill ? bill.total - totalPaid : 0;
  const isValid = remaining === 0;

  /* ───── HELPERS ───── */

  const updatePayment = (index: number, key: string, value: any) => {
    setPayments(prev =>
      prev.map((p, i) =>
        i === index ? { ...p, [key]: value } : p
      )
    );
  };

  const addPaymentRow = () => {
    if (!canAddPayment) return;
    setPayments((p) => [
      ...p,
      { mode: remainingModes[0], amount: 0 },
    ]);
  };

  const quickFinishOrder = async () => {

    if (!order) return;

    let currentBill = bill;

    if (!currentBill) {

      const ok = window.confirm("Generate bill and complete order?");
      if (!ok) return;

      currentBill = await createBill(order.id);

      if (!currentBill) return;
    }

    await pay(currentBill.total, "CASH");

    window.open(
      `http://localhost:3000/order/${currentBill.orderId}/receipt`,
      "_blank"
    );

    const latestOrder = useOrderStore.getState().order;

    useBillingStore.getState().reset();

    useOrderStore.setState({
      premiumMode: false,
      selfServiceMode: false
    });

    setShowPayments(false);

    if (latestOrder?.orderType === "QO") {

      await loadOrCreateQOOrder(latestOrder.qoType!);

    } else {

      resetOrder();

    }
  };

  const confirmPayment = async () => {
    if (!bill) return;

    if (remaining !== 0) {
      alert(`Payment mismatch. Remaining ₹${remaining}`);
      return;
    }

    const ok = window.confirm(
      `Confirm total payment of ₹${bill.total}?`
    );
    if (!ok) return;

    const orderId = bill.orderId;

    for (const p of payments) {
      if (p.amount > 0) {
        await pay(p.amount, p.mode);
      }
    }

    const { order } = useOrderStore.getState();
    const { selectedTable } = useTableStore.getState();

    if (
      order?.orderType === "DINE_IN" &&
      selectedTable
    ) {
      await loadTables();
      useTableStore.getState().reset();
    }

    window.open(
      `http://localhost:3000/order/${orderId}/receipt`,
      "_blank"
    );

    const latestOrder = useOrderStore.getState().order;

    useBillingStore.getState().reset();

    useOrderStore.setState({
      premiumMode: false,
      selfServiceMode: false
    });

    setShowPayments(false);

    if (latestOrder?.orderType === "QO") {
      await loadOrCreateQOOrder(latestOrder.qoType!);
    } else {
      await useOrderStore.getState().createNewOrder("DINE_IN");
    }
  };

  useEffect(() => {
    if (showMerge) loadActiveOrders();
  }, [showMerge]);

  useEffect(() => {
    if (order?.status !== "BILLING") {
      setShowPayments(false);
    }
  }, [order?.status]);

  useEffect(() => {
    const el = addonScrollRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;

      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (horizontal) return;

      e.preventDefault();
      e.stopPropagation();

      el.scrollLeft += e.deltaY * 1.2;
    };

    el.addEventListener("wheel", onWheel, { passive: false });

    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    if (!bill) return;
    if (order?.status !== "BILLING") return;
  }, [bill, order?.status]);

  useEffect(() => {
    const el = bodyScrollRef.current;
    if (!el) return;

    const checkScroll = () => {
      const scrollExists = el.scrollHeight > el.clientHeight;
      setHasScroll(scrollExists);
    };

    checkScroll();
    const resizeObserver = new ResizeObserver(checkScroll);
    resizeObserver.observe(el);

    return () => resizeObserver.disconnect();
  }, [bill, items, billingAddons, showPayments]);

  useEffect(() => {
    if (!order) return;
    if (order.status !== "BILLING") return;
    refreshBill(order.id);
  }, [order?.id, order?.status]);

  useEffect(() => {
    loadBillingAddons();
  }, []);

  useEffect(() => {
    if (billingAddons.length > 0) {
      setAddonCache(billingAddons);
    }
  }, [billingAddons]);

  useEffect(() => {
    loadGst();
  }, [loadGst]);

  // useEffect(() => {
  //   if (!bill) return;

  //   if (initializedRef.current === bill.id) return;
  //   initializedRef.current = bill.id;

  //   setPayments([
  //     {
  //       mode: "CASH",
  //       amount: bill.total,
  //     },
  //   ]);
  // }, [bill?.id]);

  useEffect(() => {
    if (!bill) return;

    setPayments(prev => {
      if (prev.length > 1) return prev;
      return [{ mode: "CASH", amount: bill.total }];
    });
  }, [bill?.id]);

  const liveTotal = items.reduce(
    (sum, i) => sum + i.price * i.qty,
    0
  );

  useEffect(() => {
    if (!bill) return;

    rebalancePayments(bill.total, true);
  }, [bill?.total]);

  const addonQtyMap = useBillingStore(s => s.addonQtyMap);

  const goBackToOrders = () => {
    resetOrder();
    resetBilling();
    resetTable();
  };

  const generateBill = async () => {
    if (bill) return;

    const ok = window.confirm("Generate bill for this order?");
    if (!ok) return;

    const newBill = await createBill(order.id);
    if (newBill) rebalancePayments(newBill.total, true);
    if (!newBill) return;
  };

  const sendToKitchen = async () => {
    if (!order) return;
    if (items.length === 0) return;

    const ok = window.confirm("Send order to kitchen?");
    if (!ok) return;

    await useOrderStore.getState().sendToKitchen();
  };

  const toggleQoType = async () => {
    if (!order || order.orderType !== "QO") return;

    const nextType =
      order.qoType === "PARCEL"
        ? "REGULAR"
        : "PARCEL";

    useBillingStore.getState().reset();

    setShowPayments(false);

    await loadOrCreateQOOrder(nextType);
  };

  usePOSShortcuts({
    bill,
    remaining,
    payments,
    PAYMENT_MODES,
    setShowPayments,
    sendToKitchen,
    generateBill,
    addPaymentRow,
    confirmPayment,
    goBackToOrders,
    updatePayment,
    toggleQoType,
    orderType: order?.orderType,
    quickFinishOrder,
    cyclePriceMode,
    premiumMode,
    clearOrderItems: function (): void {
      throw new Error("Function not implemented.");
    },
    cancelOrder: function (reason: string): void {
      throw new Error("Function not implemented.");
    }
  });

  const billAddons = React.useMemo(() => {
    if (!bill) return [];

    return (bill.addons ?? []).map((a: any) => ({
      ...a,
      _hydrated: billingAddons.length,
    }));
  }, [bill, billingAddons]);

  const addonTotal = (bill?.addons ?? []).reduce(
    (sum: number, a: any) =>
      sum + (a.type?.amount ?? a.amount ?? 0) * a.quantity,
    0
  );

  const rebalancePayments = (nextTotal: number, force = false) => {
    setPayments(prev => {
      if (!force && !showPayments) return prev;

      const cashIndex = prev.findIndex(p => p.mode === "CASH");
      if (cashIndex === -1) return prev;

      const othersTotal = prev.reduce(
        (s, p, i) => i === cashIndex ? s : s + Number(p.amount ?? 0),
        0
      );

      const cashAmount = Math.max(0, nextTotal - othersTotal);

      return prev.map((p, i) =>
        i === cashIndex ? { ...p, amount: cashAmount } : p
      );
    });
  };

  const foodSubtotal = (bill?.subtotal ?? 0) - addonTotal;

  return (
    <div ref={panelRef} className="billing-panel billing-advanced billing-compact"
      >
        {/* ================= TOP ACTION BAR ================= */}
        {bill && (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 12px",
            borderRadius: 4,
            border: "1px solid #3f3f46",
            background: "linear-gradient(180deg,#1f2937,#111827)",
            boxShadow: "0 0 0 1px rgba(255,255,255,0.04) inset",
            fontSize: 13,
            fontWeight: 700,
            color: "#e5e7eb",
            letterSpacing: 0.3,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: "#9ca3af", fontWeight: 600 }}>
            Order
          </span>

          <span
            style={{
              color: "#facc15",
              fontWeight: 800,
            }}
          >
            #{order?.id ? order.id.slice(0, 6) : "-"}
          </span>

          <span
            style={{
              height: 14,
              width: 1,
              background: "#374151",
              display: "inline-block",
            }}
          />

          <span style={{ color: "#93c5fd", fontWeight: 700 }}>
            {order.qoType || order.orderType}
          </span>
        </span>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 0,
            paddingTop: 5
          }}
        >
          <button
            className="order-back-link"
            onClick={() => {
              resetOrder();
              resetBilling();
              resetTable();
            }}
            style={{
              padding: "12px 12px",
              borderRadius: 8,
              width: "100%",
              border: "1px solid #fffb00",
              background: "transparent",
              color: "#e5e7eb",
              cursor: "pointer",
            }}
          >
            ← Back to orders
          </button>

          {bill && (
            <button
              onClick={async () => {
                const reason = window.prompt(
                  "Cancel bill reason?"
                );
                if (!reason) return;

                await cancelBill(reason);
                resetBilling();
              }}
              style={{
                padding: "12px 14px",
                width: "100%",
                borderRadius: 8,
                border: "1px solid #7f1d1d",
                background: "#dc2626",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Cancel Bill
            </button>
          )}
        </div>

        {/* ================= SCROLLABLE BODY ================= */}
        <div
          ref={bodyScrollRef}
          style={{
            flex: 1,
            overflowY: "auto",
            paddingRight: hasScroll ? 10 : 0,
            minHeight: 0,
            // paddingRight: 10,
            paddingBottom: 70
          }}
        >
        {/* <div ref={bodyScrollRef} className="billing-body-scroll"> */}
          {!bill && (
            <button
              className="billing-primary-btn"
              disabled={liveTotal === 0}
              onClick={async () => {
                if (liveTotal === 0) return;

                const ok = window.confirm(
                  "Generate bill for this order?"
                );
                if (!ok) return;

                const newBill = await createBill(order.id);
                if (newBill) rebalancePayments(newBill.total, true);
                if (!newBill) return;
              }}
              style={{
                opacity: liveTotal === 0 ? 0.5 : 1,
                cursor: liveTotal === 0 ? "not-allowed" : "pointer",
                background:
                  liveTotal === 0 ? "#374151" : undefined,
              }}
            >
              Generate Bill – ₹{liveTotal}
            </button>
          )}

          {bill && hydrated && billingAddons.length > 0 && (
            <div
              style={{
                height: 1,
                background: "#1f2937",
                marginBottom: "8px",
                marginLeft: "6px",
                marginRight: "6px",
              }}
            />
          )}

          {bill && (
            <>
              {/* ADDON BUTTONS */}
              {bill && hydrated && billingAddons.length > 0 && (
                <div
                  className="billing-addons-scroll"
                  style={{
                    width: "100%",
                    overflow: "hidden",
                  }}
                >
                  <div
                    className="billing-addons"
                    ref={addonScrollRef}
                    onMouseEnter={() => setHoveringAddons(true)}
                    onMouseLeave={() => setHoveringAddons(false)}
                    style={{
                      display: "flex",
                      overflowX: "auto",
                      overflowY: "hidden",
                      gap: 12,
                      paddingBottom: 10,
                      maxWidth: "100%",
                    }}
                  >
                    {billingAddons.map((a) => {
                      const qty = addonQtyMap[String(a.id)] ?? 0;
                      const isPending = pendingAddons[a.id];

                      return (
                        <div
                          key={a.id}
                          onClick={() => {
                            if (!isPending)
                              useBillingStore.getState().changeAddonQty(a.id, 1, a.amount);
                          }}
                          className={`addon-chip ${qty > 0 ? "active" : ""} ${isPending ? "loading" : ""}`}
                          style={{
                            flex: "0 0 auto",
                            cursor: isPending ? "not-allowed" : "pointer",
                            opacity: isPending ? 0.55 : 1,
                            transform: isPending ? "scale(0.97)" : "scale(1)",
                            transition: "all .12s ease"
                          }}
                        >
                          <div className="addon-chip-main">
                            <div className="addon-name">{a.name}</div>
                            <div className="addon-price">+ ₹{a.amount}</div>
                          </div>

                          {/* {qty > 0 && ( */}
                            <div className="addon-chip-qty">
                              <button
                                disabled={isPending || qty === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (qty === 0) return;
                                  useBillingStore.getState().changeAddonQty(a.id, -1, a.amount);
                                }}
                              >
                                -
                              </button>

                              <span>{qty}</span>

                              <button
                                disabled={isPending}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  useBillingStore.getState().changeAddonQty(a.id, 1, a.amount);
                                }}
                              >
                                +
                              </button>
                            </div>
                          {/* )} */}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {!showPayments && billingAddons.length == 0 && (
                <div
                  className="billing-divider"
                  style={{
                    height: 1,
                    background: "#1f2937",
                    margin: "10px 6px 8px 6px",
                  }}
                />
              )}

              {/* PAYMENTS + REMAINING INLINE */}
              {showPayments && bill && (
                <div className="billing-payments-row">
                  <div className="billing-payments split-flow">
                    {payments.map((p, i) => (
                      <div key={i} className="billing-payment-card">
                        <select
                          value={p.mode}
                          onChange={(e) =>
                            updatePayment(i, "mode", e.target.value)
                          }
                        >
                          {PAYMENT_MODES.map((mode) => (
                            <option
                              key={mode}
                              value={mode}
                              disabled={usedModes.includes(mode) && mode !== p.mode}
                            >
                              {mode}
                            </option>
                          ))}
                        </select>

                        <input
                          type="number"
                          placeholder="₹ Amount"
                          value={p.amount === 0 ? "" : p.amount}
                          onFocus={() => (editingRef.current = true)}
                          onBlur={() => (editingRef.current = false)}
                          onChange={(e) =>
                            updatePayment(
                              i,
                              "amount",
                              e.target.value === "" ? 0 : Number(e.target.value)
                            )
                          }
                        />
                      </div>
                    ))}
                  </div>

                  {/* REMAINING INLINE */}
                  {remaining !== 0 && (
                    <div className="billing-remaining-inline">
                      <div>Remaining</div>
                      <div className={remaining === 0 ? "billing-ok" : "billing-warn"}>
                        ₹{remaining}
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* ACTIONS */}
              <div className="billing-actions-row" style={{ marginTop: showPayments ? "0px" : "12px" }}>
                <button
                  className="billing-secondary-btn"
                  onClick={openOrderDialog}
                >
                  👁 View Current Order
                </button>
                <button
                  className="billing-secondary-btn"
                  onClick={() => {
                    setShowPayments(true);
                    addPaymentRow();
                    if (bill) rebalancePayments(bill.total, true);
                  }}
                  disabled={!canAddPayment}
                >
                  + Add Payment
                </button>
                {canMerge && (
                  <button
                    className="billing-secondary-btn"
                    onClick={openMergeDialog}
                  >
                    🔗 Merge Order
                  </button>
                )}
              </div>

              {/* CONFIRM */}
              <button
                disabled={!isValid}
                onClick={confirmPayment}
                className={`billing-confirm-btn ${
                  isValid ? "active" : "disabled"
                }`}
              >
                Confirm Payment
              </button>

              {/* SUMMARY */}
              <div className="billing-footer">
                <div className="billing-summary">
                  {/* SUBTOTAL */}
                  <div className="billing-row">
                    <span>Subtotal</span>
                    <span>₹{foodSubtotal}</span>
                  </div>

                  {/* PARCEL (ONLY IF APPLICABLE) */}
                  {bill.parcelCharge > 0 && (
                    <div className="billing-row">
                      <span>Parcel Charge</span>
                      <span>₹{bill.parcelCharge}</span>
                    </div>
                  )}

                  {/* SERVICE CHARGE (NEW) */}
                  {bill.serviceCharge > 0 && (
                    <div className="billing-row">
                      <span>Service Charge</span>
                      <span>₹{bill.serviceCharge}</span>
                    </div>
                  )}

                  {/* GST */}
                  <div className="billing-row">
                    <span>GST</span>
                    <span>₹{bill.gstAmount}</span>
                  </div>

                  {/* ADDON TOTAL ONLY */}
                  {addonTotal > 0 && (
                    <>
                      <div className="billing-divider" />
                      <div className="billing-row billing-addon-title">
                        <span>Add-ons</span>
                        <span>₹{addonTotal}</span>
                      </div>
                    </>
                  )}

                  {/* TOTAL */}
                  <div className="billing-total-sticky">
                    <div className="billing-row billing-total">
                      <span>Total</span>
                      <span
                        style={{
                          fontWeight: 800,
                          background: "linear-gradient(180deg,#4ade80,#16a34a)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        ₹{bill.total}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        <MergeOrderDialog
          open={showMerge}
          currentOrderId={order.id}
          currentOrderType={order.orderType}
          orders={activeOrders}
          onClose={closeMergeDialog}
          onMerge={async (sourceId, targetId) => {
            if (!window.confirm(`Merge order #${sourceId.slice(0,6)} into this order?`)) return;

            await mergeOrders(sourceId, targetId);
            await useOrderStore.getState().loadOrderWithBill(targetId);
            await refreshBill(targetId);
            setShowMerge(false);
          }}
        />
      </div>
  );
}