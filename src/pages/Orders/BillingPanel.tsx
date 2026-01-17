import React from "react";
import { useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";

export function BillingPanel() {
  const { order, items, reset: resetOrder } = useOrderStore();
  const { bill, createBill, pay } = useBillingStore();
  const { loadTables } = useTableStore();
  const { selectedTable, setStatus } = useTableStore();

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

  const handlePay = async (mode: "CASH" | "UPI" | "CARD") => {
    if (!bill || !selectedTable) return;

    const ok = await pay(bill.total, mode);
    if (ok) {
      await setStatus(selectedTable.id, "CLEANING"); 
    }
  };

  return (
    <div style={{ minHeight: 160 }}>
      <h3>Billing</h3>

      <div>Subtotal: ₹{subtotal}</div>

      {!bill && (
        <button onClick={() => createBill(order.id)}>
          Generate Bill
        </button>
      )}

      {bill && (
        <>
          <div>Total: ₹{bill.total}</div>

          <button onClick={() => handlePay("CASH")}>Cash</button>
          <button onClick={() => handlePay("UPI")}>UPI</button>
          <button onClick={() => handlePay("CARD")}>Card</button>

          <button
            onClick={async () => {
              if (!selectedTable) return;
              await setStatus(selectedTable.id, "CLEANING");
              await loadTables();
            }}
          >
            Complete Order
          </button>
        </>
      )}
    </div>
  );
}