import React, { useEffect, useState } from "react";
import { useOrderStore } from "@/store";
import {
  useBillingStore,
  useSettingsStore,
} from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";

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

  const {
    bill,
    createBill,
    pay,
    cancelBill,
    reset: resetBilling,
  } = useBillingStore();

  const {
    loadTables,
    reset: resetTable,
  } = useTableStore();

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

  const updatePayment = (
    index: number,
    key: keyof SplitPayment,
    value: any
  ) => {
    setPayments((prev) =>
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

    resetBilling();
    resetOrder();
  };

  useEffect(() => {
    loadGst();
  }, [loadGst]);

  useEffect(() => {
    if (bill) {
      setPayments([
        {
          mode: "CASH",
          amount: bill.total,
        },
      ]);
    }
  }, [bill]);

  const liveTotal = items.reduce(
    (sum, i) => sum + i.price * i.qty,
    0
  );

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
    if (!newBill) return;
  };

  const sendToKitchen = async () => {
    if (!order) return;
    if (items.length === 0) return;

    const ok = window.confirm("Send order to kitchen?");
    if (!ok) return;

    await useOrderStore.getState().sendToKitchen();

    // alert("Order sent to kitchen 🍳");
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;

      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT";

      /* =============================
        CTRL + K → Send to Kitchen
      ============================== */
      if (e.ctrlKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        sendToKitchen();
        return;
      }

      /* =============================
        CTRL + ENTER → Generate Bill
      ============================== */
      if (e.ctrlKey && e.key === "Enter") {
        e.preventDefault();
        if (!bill) generateBill();
        return;
      }

      /* =============================
        ENTER → Confirm Payment
      ============================== */
      if (!isTyping && e.key === "Enter") {
        if (!bill) return;
        if (remaining !== 0) return;

        e.preventDefault();
        confirmPayment();
        return;
      }

      /* =============================
        BACKSPACE / CTRL+BACKSPACE
      ============================== */
      if (!isTyping && e.key === "Backspace") {
        e.preventDefault();
        goBackToOrders();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [bill, remaining, order, items]);

  return (
    <div
      className="billing-panel billing-advanced"
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* ================= TOP ACTION BAR ================= */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 0,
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
        style={{
          flex: 1,
          overflowY: "auto",
        }}
      >
        {!bill && (
          <button
            className="billing-primary-btn"
            onClick={async () => {
              const ok = window.confirm(
                "Generate bill for this order?"
              );
              if (!ok) return;

              const newBill = await createBill(order.id);
              if (!newBill) return;

              // window.open(
              //   `http://localhost:3000/billing/${newBill.id}/receipt`,
              //   "_blank"
              // );
            }}
          >
            Generate Bill – ₹{liveTotal}
          </button>
        )}

        {bill && (
          <>
            {/* PAYMENTS */}
            <div className="billing-payments">
              {payments.map((p, i) => (
                <div
                  key={i}
                  className="billing-payment-card"
                >
                  <select
                    value={p.mode}
                    onChange={(e) =>
                      updatePayment(
                        i,
                        "mode",
                        e.target.value
                      )
                    }
                  >
                    {PAYMENT_MODES.map((mode) => (
                      <option
                        key={mode}
                        value={mode}
                        disabled={
                          usedModes.includes(mode) &&
                          mode !== p.mode
                        }
                      >
                        {mode}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    placeholder="₹ Amount"
                    value={p.amount === 0 ? "" : p.amount}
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

            {/* ACTIONS */}
            <div className="billing-actions-row">
              <button
                className="billing-secondary-btn"
                onClick={openOrderDialog}
              >
                👁 View Current Order
              </button>

              <button
                className="billing-secondary-btn"
                onClick={addPaymentRow}
                disabled={!canAddPayment}
              >
                + Add Payment
              </button>
            </div>

            {/* REMAINING */}
            <div className="billing-remaining">
              <span>Remaining</span>
              <span
                className={
                  remaining === 0
                    ? "billing-ok"
                    : "billing-warn"
                }
              >
                ₹{remaining}
              </span>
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
                <div className="billing-row">
                  <span>Subtotal</span>
                  <span>₹{bill.subtotal}</span>
                </div>
                <div className="billing-row">
                  <span>GST</span>
                  <span>₹{bill.gstAmount}</span>
                </div>
                <div className="billing-row billing-total">
                  <span>Total</span>
                  <span>₹{bill.total}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}