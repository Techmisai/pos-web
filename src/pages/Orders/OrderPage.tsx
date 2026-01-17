import React from "react";
import { MenuPanel } from "./MenuPanel";
import { OrderPanel } from "./OrderPanel";
import { TableGrid } from "./TableGrid";
import { useTableStore } from "@/store/table.store";
import { useOrderStore } from "@/store";

export default function OrderPage() {
  const { order } = useOrderStore();
  const { selectedTable } = useTableStore();

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {!selectedTable && <TableGrid />}

      {selectedTable && !order && (
        <div style={{ flex: 2, padding: 16 }}>
          Creating order…
        </div>
      )}

      {selectedTable && order && <MenuPanel />}

      <OrderPanel />
    </div>
  );
}