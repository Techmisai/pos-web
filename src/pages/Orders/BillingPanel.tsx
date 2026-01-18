import React, { useState } from "react";
import { useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";

type SplitPayment = {
  mode: "CASH" | "UPI" | "CARD";
  amount: number;
};

export function BillingPanel() {
  const { order, items } = useOrderStore();
  const { bill, createBill, pay } = useBillingStore();
  const { selectedTable, loadTables } = useTableStore();

  const [payments, setPayments] = useState<SplitPayment[]>([
    { mode: "CASH", amount: 0 },
  ]);

  if (!order) {
    return (
      <div style={{ minHeight: 120, opacity: 0.5 }}>
        <h3>Billing</h3>
        <p>No order yet</p>
      </div>
    );
  }

  const subtotal = items.reduce(
    (s, i) => s + i.qty * i.price,
    0
  );

  const totalPaid = payments.reduce(
    (s, p) => s + Number(p.amount || 0),
    0
  );

  const remaining = bill ? bill.total - totalPaid : 0;
  const isValid = remaining === 0;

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
    setPayments((p) => [...p, { mode: "UPI", amount: 0 }]);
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

    useBillingStore.getState().reset();
    useOrderStore.getState().reset();
  };

  return (
    <div style={{ minHeight: 180 }}>
      <h3>Billing</h3>

      <div>Subtotal: ₹{subtotal}</div>

      {!bill && (
        <button
          onClick={() => {
            const ok = window.confirm(
              "Generate bill for this order?"
            );
            if (ok) createBill(order.id);
          }}
        >
          Generate Bill
        </button>
      )}

      {bill && (
        <>
          <div>Total: ₹{bill.total}</div>

          <hr />

          {payments.map((p, i) => (
            <div
              key={i}
              style={{ display: "flex", gap: 8, marginBottom: 6 }}
            >
              <select
                value={p.mode}
                onChange={(e) =>
                  updatePayment(i, "mode", e.target.value)
                }
              >
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
              </select>

              <input
                type="number"
                placeholder="Amount"
                value={p.amount}
                onChange={(e) =>
                  updatePayment(i, "amount", Number(e.target.value))
                }
              />
            </div>
          ))}

          <button onClick={addPaymentRow}>
            + Add Payment
          </button>

          <div style={{ marginTop: 8 }}>
            Remaining: ₹{remaining}
          </div>

          <button
            disabled={!isValid}
            onClick={confirmPayment}
            style={{
              marginTop: 10,
              background: isValid ? "#2e7d32" : "#888",
              color: "#fff",
              padding: "8px 12px",
              cursor: isValid ? "pointer" : "not-allowed",
            }}
          >
            Confirm Payment
          </button>
        </>
      )}
    </div>
  );
}