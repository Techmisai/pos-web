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
            "linear-gradient(180deg, var(--bg-tertiary), var(--bg-secondary))",
          border: "1px solid var(--border-color)",
        }}
      >
        
      <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>
        Refund – Order {order?.id ? `#${order.id.slice(0, 6)}` : "-"}
      </div>

        <div
          style={{
            fontSize: 12,
            opacity: 0.7,
            marginTop: 4,
            color: "var(--text-secondary)",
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
          background: "var(--bg-card)",
          border: "1px solid var(--border-dark)",
        }}
      >
        <h4
          style={{
            marginBottom: 10,
            fontSize: 14,
            fontWeight: 700,
            color: "var(--text-primary)",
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
              border: "1px solid var(--border-dark)",
              background: "var(--bg-secondary)",
              color: "var(--text-primary)",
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
              border: "1px solid var(--border-dark)",
              background: "var(--bg-secondary)",
              color: "var(--text-primary)",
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
            border: "1px solid var(--border-dark)",
            background: "var(--bg-secondary)",
            color: "var(--text-primary)",
            fontSize: 13,
            resize: "none",
            marginBottom: 10,
          }}
        />

        {/* QUICK FULL REFUND */}
        <button
          style={{
            marginTop: 8,
            background: "var(--bg-tertiary)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-dark)",
            padding: "8px 16px",
            borderRadius: 8,
            cursor: "pointer",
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
              ? "var(--accent-danger)"
              : "var(--bg-tertiary)",
            color: "#fff",
            border: "none",
            padding: "8px 16px",
            borderRadius: 8,
            cursor: canRefund ? "pointer" : "not-allowed",
            opacity: canRefund ? 1 : 0.6,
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
          background: "var(--bg-secondary)",
          border: "1px solid var(--border-dark)",
        }}
      >
        <h4 style={{ color: "var(--text-primary)" }}>Refund History</h4>

        {refunds.length === 0 && (
          <div style={{ opacity: 0.6, color: "var(--text-secondary)" }}>
            No refunds issued yet
          </div>
        )}

        {refunds.map((r) => (
          <div
            key={r.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderBottom: "1px solid var(--border-dark)",
              padding: "6px 0",
              fontSize: 12,
            }}
          >
            <div style={{ color: "var(--text-primary)" }}>
              ₹{r.amount} · {r.mode}
              <div
                style={{
                  fontSize: 11,
                  opacity: 0.6,
                  color: "var(--text-secondary)",
                }}
              >
                {r.reason}
              </div>
            </div>
            <div style={{ opacity: 0.6, color: "var(--text-secondary)" }}>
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
              background: "var(--bg-card)",
              padding: 16,
              borderRadius: 12,
              width: 360,
              border: "1px solid var(--border-color)",
            }}
          >
            <h4 style={{ color: "var(--text-primary)" }}>Confirm Refund</h4>

            <p style={{ fontSize: 13, color: "var(--text-primary)" }}>
              Refund <b>₹{amount}</b> via{" "}
              <b>{mode}</b>?
            </p>

            <p
              style={{
                fontSize: 12,
                opacity: 0.7,
                color: "var(--text-secondary)",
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
                style={{
                  background: "var(--bg-secondary)",
                  color: "var(--text-primary)",
                  border: "1px solid var(--border-dark)",
                  padding: "8px 16px",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                style={{ 
                  background: "var(--accent-danger)", 
                  color: "#fff",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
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
          ? "var(--accent-success)"
          : "var(--bg-card)",
        border: "1px solid var(--border-dark)",
      }}
    >
      <div
        style={{
          fontSize: 11,
          opacity: 0.7,
          color: highlight ? "#fff" : "var(--text-secondary)",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 700,
          color: highlight ? "#fff" : "var(--text-primary)",
        }}
      >
        ₹{value}
      </div>
    </div>
  );
}