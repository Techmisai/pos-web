import React, { useState } from "react";
import { MenuPanel } from "./MenuPanel";
import { OrderPanel } from "./OrderPanel";
import { TableGrid } from "./TableGrid";
import { useTableStore } from "@/store/table.store";
import { useOrderStore } from "@/store";
import { ParcelEntryPanel } from "./ParcelEntryPanel";

type OrderMode = "DINE_IN" | "PARCEL" | "DELIVERY";

export default function OrderPage() {
  const { order } = useOrderStore();
  const { selectedTable } = useTableStore();
  const [mode, setMode] = useState<OrderMode>("DINE_IN");

  return (
    <>
      <div
        style={{
          display: "flex",
          gap: 8,
          padding: 8,
          borderBottom: "1px solid #333",
        }}
      >
        <button onClick={() => setMode("DINE_IN")}>
          Dine In
        </button>
        <button onClick={() => setMode("PARCEL")}>
          Parcel
        </button>
        <button onClick={() => setMode("DELIVERY")}>
          Delivery
        </button>
      </div>

      <div style={{ display: "flex", height: "100vh" }}>

        {mode === "DINE_IN" && !selectedTable && (
          <TableGrid />
        )}

        {mode !== "DINE_IN" && !order && (
          <ParcelEntryPanel mode={mode} />
        )}

        {order && <MenuPanel />}

        <OrderPanel />
      </div>
    </>
  );
}