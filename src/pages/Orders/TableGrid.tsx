import React, { useEffect } from "react";
import { useTableStore } from "@/store/table.store";
import { useOrderStore } from "@/store";
import { getOrderByTable } from "@/api/orders.api";
import { getBillByOrder } from "@/api/billing.api";
import { useBillingStore } from "@/store/billing.store";

const TABLE_COLORS: Record<string, string> = {
  FREE: "#2e7d32",
  OCCUPIED: "#c62828",
  CLEANING: "#f9a825",
  MAINTENANCE: "#424242",
};

export function TableGrid() {
  const { tables, loadTables, selectTable } = useTableStore();
  const { createNewOrder, loadOrder } = useOrderStore();
  const { loadBill } = useBillingStore();

  useEffect(() => {
    loadTables();
  }, []);

  const onSelect = async (t: any) => {
    selectTable(t);

    const res = await getOrderByTable(t.name);

    if (
      res.data &&
      res.data.id &&
      !["COMPLETED", "CANCELLED"].includes(res.data.status)
    ) {
      loadOrder(res.data, res.data.items ?? []);
      const billRes = await getBillByOrder(res.data.id);
      loadBill(billRes.data ?? null);
      return;
    }

    await createNewOrder("DINE_IN", t.name);
  };

  return (
    <div style={{ flex: 2, padding: 16 }}>
      <h3>Select Table</h3>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 12,
        }}
      >
        {tables.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t)}
            style={{
              padding: 20,
              border: "1px solid #666",
              background: TABLE_COLORS[t.status],
              color: "#fff",
              cursor: t.status === "MAINTENANCE" ? "not-allowed" : "pointer",
              opacity: t.status === "MAINTENANCE" ? 0.6 : 1,
            }}
            disabled={t.status === "MAINTENANCE"}
          >
            <div>{t.name}</div>
            <small>{t.status}</small>
          </button>
        ))}
      </div>
    </div>
  );
}