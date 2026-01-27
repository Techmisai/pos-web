import React, { useEffect, useState } from "react";
import { useOrderStore } from "@/store";
import { useBillingStore, useSettingsStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";  

type SplitPayment = {
  mode: "CASH" | "UPI" | "CARD";
  amount: number;
};

export function BillingPanel() {
  const { order, items, openOrderDialog } = useOrderStore();
  const { bill, createBill, pay } = useBillingStore();
  const { loadTables } = useTableStore();

  const gst = useSettingsStore((s: any) => s.gst);
  const loadGst = useSettingsStore((s: any) => s.loadGst);

  const [payments, setPayments] = useState<SplitPayment[]>([
    { mode: "CASH", amount: 0 },
  ]);

  const PAYMENT_MODES: SplitPayment["mode"][] = [
    "CASH",
    "UPI",
    "CARD",
  ];

  const usedModes = payments.map((p) => p.mode);

  const remainingModes = PAYMENT_MODES.filter(
    (m) => !usedModes.includes(m)
  );

  const canAddPayment = payments.length < 3 && remainingModes.length > 0;

  /* ───── NO ORDER ───── */
  if (!order) {
    return (
      <div className="billing-panel billing-empty">
        <h3 className="billing-title">Billing</h3>
        <p>No order yet</p>
      </div>
    );
  }

  /* ───── CALCULATIONS ───── */
  const rawSubtotal = items.reduce(
    (s, i) => s + i.qty * i.price,
    0
  );

  let subtotal = rawSubtotal;
  let gstAmount = 0;
  let total = rawSubtotal;

  if (gst?.enabled) {
    const rate = Number(gst.percentage) / 100;

    if (gst.priceIncludesTax) {
      subtotal = Math.round(rawSubtotal / (1 + rate));
      gstAmount = rawSubtotal - subtotal;
      total = rawSubtotal;
    }
    else {
      
      subtotal = rawSubtotal;
      gstAmount = Math.round(rawSubtotal * rate);
      total = subtotal + gstAmount;
    }
  }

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
    const nextMode = remainingModes[0];
    setPayments((p) => [...p, { mode: nextMode, amount: 0 }]);
  };

  // const confirmPayment = async () => {
  //   if (!bill) return;

  //   if (remaining !== 0) {
  //     alert(`Payment mismatch. Remaining ₹${remaining}`);
  //     return;
  //   }

  //   const ok = window.confirm(
  //     `Confirm total payment of ₹${bill.total}?`
  //   );
  //   if (!ok) return;

  //   for (const p of payments) {
  //     if (p.amount > 0) {
  //       await pay(p.amount, p.mode);
  //     }
  //   }

  //   const { order } = useOrderStore.getState();
  //   const { selectedTable } = useTableStore.getState();

  //   if (order?.orderType === "DINE_IN" && selectedTable) {
  //     await loadTables();
  //     useTableStore.getState().reset();
  //   }

  //   useBillingStore.getState().reset();
  //   useOrderStore.getState().reset();
  // };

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

    if (order?.orderType === "DINE_IN" && selectedTable) {
      await loadTables();
      useTableStore.getState().reset();
    }

    window.open(
      `http://localhost:3000/order/${orderId}/receipt`,
      "_blank"
    );

    useBillingStore.getState().reset();
    useOrderStore.getState().reset();
  };
  
  useEffect(() => {
    loadGst();
  }, [loadGst]);

  /* ───── RENDER ───── */
  return (
    <div className="billing-panel">
      {/* ───── BODY ───── */}
      <div className="billing-body">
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

              window.open(
                `http://localhost:3000/billing/${newBill.id}/receipt`,
                "_blank"
              );
            }}
          >
            Generate Bill
          </button>
        )}

        {bill && (
          <>
            {/* PAYMENTS */}
            <div className="billing-payments">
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
                        disabled={
                          usedModes.includes(mode) && mode !== p.mode
                        }
                      >
                        {mode === "CASH"
                          ? "Cash"
                          : mode === "UPI"
                          ? "UPI"
                          : "Card"}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    placeholder="Amount"
                    value={p.amount}
                    onChange={(e) =>
                      updatePayment(
                        i,
                        "amount",
                        Number(e.target.value)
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
          </>
        )}
      </div>

      {/* ───── FOOTER ───── */}
      <div className="billing-footer">
        <h3 className="billing-title">Billing :</h3>

        <div className="billing-summary">
          <div className="billing-row">
            <span>GST</span>
            <span className="billing-total-amount">
              {bill ? `₹${bill.gstAmount}` : `₹${gstAmount}`}
            </span>
          </div>

          <div className="billing-row">
            <span>Subtotal</span>
            <span className="billing-total-amount">
              {bill ? `₹${bill.subtotal}` : `₹${subtotal}`}
            </span>
          </div>

          {bill && (
            <div className="billing-row billing-total">
              <span>Total</span>
              <span className="billing-total-amount">
                ₹{bill.total}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}