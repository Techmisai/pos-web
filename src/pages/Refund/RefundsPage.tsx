import React, { useEffect, useState } from "react";
import { getRefundHistoryOrdersApi } from "@/api/refund.api";
import { RefundDetails } from "./RefundDetails";

const DAYS = 30;
const LIMIT = 10;

export default function RefundsPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] =
    useState<any | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getRefundHistoryOrdersApi(
          DAYS,
          page,
          LIMIT
        );

        const list = res.data.data;

        setOrders(list);
        setTotalPages(res.data.pagination.totalPages);

        if (list.length > 0) {
          setSelectedOrder(list[0]);
        }
        else {
          setSelectedOrder(null);
        }
      }
      finally {
        setLoading(false);
      }
    };
    load();
  }, [page]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "360px 1fr",
        gap: 16,
        padding: 16,
        height: "100%",
      }}
    >
      {/* ================= LEFT : ORDER LIST ================= */}
      <div
        style={{
          background: "#0f0f0f",
          border: "1px solid #262626",
          borderRadius: 12,
          padding: 12,
          paddingTop: 0,
          paddingBottom: 12,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h3 style={{ marginBottom: 12 }}>
          Refund Orders (Last {DAYS} days)
        </h3>

        <div style={{ flex: 1, overflowY: "auto", paddingRight: 6, scrollbarGutter: "stable" }}>
          {loading && (
            <div style={{ opacity: 0.6 }}>
              Loading orders…
            </div>
          )}

          {!loading && orders.length === 0 && (
            <div style={{ opacity: 0.6 }}>
              No orders found
            </div>
          )}

          {orders.map((o) => {
            const isSelected =
              selectedOrder?.id === o.id;

          return (
            <div
              key={o.id}
              onClick={() => setSelectedOrder(o)}
              style={{
                padding: 12,
                marginBottom: 8,
                borderRadius: 10,
                cursor: "pointer",
                background: isSelected
                  ? "linear-gradient(180deg, #2e7d32, #1b5e20)"
                  : "#1a1a1a",
                border: isSelected
                  ? "1px solid #4caf50"
                  : "1px solid #2a2a2a",
                color: "#fff",
              }}
            >
              {/* Order ID */}
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                Order {o?.id ? `#${o.id.slice(0, 6)}` : "-"}
              </div>

              {/* Type + Table */}
              <div
                style={{
                  fontSize: 12,
                  opacity: 0.7,
                  marginTop: 4,
                }}
              >
                {o.orderType}
                {o.tableNo ? ` · Table ${o.tableNo}` : ""}
              </div>

              {/* Status */}
              <div
                style={{
                  fontSize: 11,
                  marginTop: 6,
                  opacity: 0.85,
                }}
              >
                {o.status}
              </div>

              {/* Date & Time */}
              <div
                style={{
                  fontSize: 11,
                  marginTop: 6,
                  opacity: 0.55,
                }}
              >
                {new Date(o.createdAt).toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          );
          })}
        </div>

        {/* Pagination */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 12,
          }}
        >
          <button
            disabled={page === 1}
            onClick={() =>
              setPage((p) => Math.max(1, p - 1))
            }
          >
            ⬅ Prev
          </button>

          <span
            style={{
              fontSize: 12,
              opacity: 0.7,
            }}
          >
            Page {page} / {totalPages}
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() =>
              setPage((p) => p + 1)
            }
          >
            Next ➡
          </button>
        </div>
      </div>

      {/* ================= RIGHT : REFUND ================= */}
      <div
        style={{
          background: "#0f0f0f",
          border: "1px solid #262626",
          borderRadius: 12,
          padding: 16,
          overflow: "auto",
        }}
      >
        {selectedOrder ? (
          <RefundDetails order={selectedOrder} />
        ) : (
          <div
            style={{
              opacity: 0.6,
              height: "100%",
              display: "flex",
              alignItems: "start",
              justifyContent: "center",
              paddingTop: 100,
            }}
          >
            Select an order to process refund
          </div>
        )}
      </div>
    </div>
  );
}