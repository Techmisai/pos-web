import React, { useEffect, useMemo, useState } from "react";
import { useRefundStore } from "@/store/refund.store";

export function RefundDetails({ order }: { order: any }) {
  const { refunds, loadRefunds, refundOrder } =
    useRefundStore();

  const [amount, setAmount] = useState<number | "">("");
  const [mode, setMode] = useState<
    "CASH" | "UPI" | "CARD" | "AGGREGATOR"
  >("CASH");
  const [reason, setReason] = useState("");

  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    loadRefunds(order.id);
  }, [order.id]);

  /* ================== CALCULATIONS ================== */
  const paidAmount = order.bills?.[0]?.total ?? 0;

  const refundedAmount = useMemo(
    () =>
      refunds.reduce(
        (sum, r) => sum + r.amount,
        0
      ),
    [refunds]
  );

  const refundableAmount = Math.max(
    paidAmount - refundedAmount,
    0
  );

  const canRefund =
    refundableAmount > 0 &&
    amount !== "" &&
    Number(amount) > 0 &&
    Number(amount) <= refundableAmount &&
    reason.trim().length >= 2;

  /* ================== ACTION ================== */
  const submitRefund = async () => {
    await refundOrder(order.id, {
      billId: order.bills?.[0]?.id,
      amount: Number(amount),
      mode,
      reason,
    });

    setAmount("");
    setReason("");
    setConfirmOpen(false);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* ================= HEADER ================= */}
      <div
        style={{
          padding: 14,
          borderRadius: 12,
          background:
            "linear-gradient(180deg, #1f2933, #111827)",
          border: "1px solid #2a2a2a",
        }}
      >
        
      <div style={{ fontWeight: 700 }}>
        Refund – Order {order?.id ? `#${order.id.slice(0, 6)}` : "-"}
      </div>

        <div
          style={{
            fontSize: 12,
            opacity: 0.7,
            marginTop: 4,
          }}
        >
          {order.orderType}
          {order.tableNo
            ? ` · Table ${order.tableNo}`
            : ""}
          {" · "}
          {order.status}
        </div>
      </div>

      {/* ================= AMOUNT SUMMARY ================= */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 10,
        }}
      >
        <SummaryBox label="Paid" value={paidAmount} />
        <SummaryBox
          label="Refunded"
          value={refundedAmount}
        />
        <SummaryBox
          label="Refundable"
          value={refundableAmount}
          highlight
        />
      </div>

      {/* ================= REFUND FORM ================= */}
      <div
        style={{
          padding: 14,
          paddingTop: 0,
          borderRadius: 12,
          background: "#0f172a",
          border: "1px solid #262626",
        }}
      >
        <h4
          style={{
            marginBottom: 10,
            fontSize: 14,
            fontWeight: 700,
            color: "#e5e7eb",
          }}
        >
          Process Refund
        </h4>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: 10,
            marginBottom: 8,
          }}
        >
          <input
            type="number"
            placeholder={`Refund Amount (max ₹${refundableAmount})`}
            value={amount}
            max={refundableAmount}
            onChange={(e) =>
              setAmount(
                e.target.value ? Number(e.target.value) : ""
              )
            }
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #374151",
              background: "#0f172a",
              color: "#e5e7eb",
              fontSize: 13,
              fontWeight: 600,
            }}
          />

          <select
            value={mode}
            onChange={(e) =>
              setMode(e.target.value as any)
            }
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #374151",
              background: "#0f172a",
              color: "#e5e7eb",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
          </select>
        </div>

        <textarea
          rows={2}
          placeholder="Refund reason (min 2 characters)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 8,
            border: "1px solid #374151",
            background: "#0f172a",
            color: "#e5e7eb",
            fontSize: 13,
            resize: "none",
            marginBottom: 10,
          }}
        />

        {/* QUICK FULL REFUND */}
        <button
          style={{
            marginTop: 8,
            background: "#1f2933",
          }}
          disabled={refundableAmount <= 0}
          onClick={() => {
            setAmount(refundableAmount);
            setReason("Full refund");
          }}
        >
          Full Refund ₹{refundableAmount}
        </button>

        <button
          style={{
            marginTop: 10,
            marginLeft: 10,
            background: canRefund
              ? "#c62828"
              : "#555",
            color: "#fff",
          }}
          disabled={!canRefund}
          onClick={() => setConfirmOpen(true)}
        >
          Process Refund
        </button>
      </div>

      {/* ================= HISTORY ================= */}
      <div
        style={{
          padding: 14,
          paddingTop: 0,
          borderRadius: 12,
          background: "#0b1220",
          border: "1px solid #262626",
        }}
      >
        <h4>Refund History</h4>

        {refunds.length === 0 && (
          <div style={{ opacity: 0.6 }}>
            No refunds issued yet
          </div>
        )}

        {refunds.map((r) => (
          <div
            key={r.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderBottom:
                "1px solid #1f2933",
              padding: "6px 0",
              fontSize: 12,
            }}
          >
            <div>
              ₹{r.amount} · {r.mode}
              <div
                style={{
                  fontSize: 11,
                  opacity: 0.6,
                }}
              >
                {r.reason}
              </div>
            </div>
            <div style={{ opacity: 0.6 }}>
              {new Date(
                r.createdAt
              ).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {/* ================= CONFIRM MODAL ================= */}
      {confirmOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
          }}
        >
          <div
            style={{
              background: "#0f172a",
              padding: 16,
              borderRadius: 12,
              width: 360,
              border: "1px solid #333",
            }}
          >
            <h4>Confirm Refund</h4>

            <p style={{ fontSize: 13 }}>
              Refund <b>₹{amount}</b> via{" "}
              <b>{mode}</b>?
            </p>

            <p
              style={{
                fontSize: 12,
                opacity: 0.7,
              }}
            >
              Reason: {reason}
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 8,
                marginTop: 12,
              }}
            >
              <button
                onClick={() =>
                  setConfirmOpen(false)
                }
              >
                Cancel
              </button>
              <button
                style={{ background: "#c62828" }}
                onClick={submitRefund}
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================== SMALL HELPER ================== */
function SummaryBox({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      style={{
        padding: 10,
        borderRadius: 10,
        background: highlight
          ? "#1b5e20"
          : "#111827",
        border: "1px solid #262626",
      }}
    >
      <div
        style={{
          fontSize: 11,
          opacity: 0.7,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 700,
        }}
      >
        ₹{value}
      </div>
    </div>
  );
}