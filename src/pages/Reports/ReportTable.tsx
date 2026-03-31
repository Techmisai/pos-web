import React, { useMemo, useState } from "react";

type Column = {
  label: string;
  key: string;
  format?: (v: any, row?: any) => string;
};

interface Props {
  columns: Column[];
  data: any[];
  loading?: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  CREATED: "#6b7280",
  PREPARING: "#f59e0b",
  MERGED: "#f4f800",
  READY: "#2563eb",
  BILLING: "#9333ea",
  COMPLETED: "#16a34a",
  CANCELLED: "#dc2626",
  PAID: "#16a34a",
  UNPAID: "#f59e0b",
  REFUNDED: "#7c3aed",
  DINE_IN: "#16a34a",
  QO: "#2563eb",
  DELIVERY: "#f97316",
};

const RECEIPT_BASE = "http://localhost:3000";

const shortId = (id?: string, len = 6) =>
  id ? `#${id.slice(0, len)}` : "—";

function getValue(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

function getRowKey(row: any, index: number) {
  return (
    row.id ||
    row.billId ||
    row.orderId ||
    row.userId ||
    `${row.createdAt ?? "row"}_${index}`
  );
}

function isUuidLike(value: unknown) {
  return typeof value === "string" && value.length >= 16;
}

export default function ReportTable({
  columns,
  data,
  loading,
}: Props) {
  const statusColorLookup = useMemo(() => STATUS_COLORS, []);
  const [assigneeDialog, setAssigneeDialog] = useState<string | null>(null);

  if (loading) return <div className="table-state" style={{ color: "var(--text-secondary)" }}>Loading…</div>;
  if (!data.length)
    return <div className="table-state" style={{ color: "var(--text-secondary)" }}>No records found</div>;

  const handleIdClick = (columnKey: string, raw: string) => {
    if (
      columnKey === "id" ||
      columnKey === "order.id" ||
      columnKey === "orderId"
    ) {
      window.open(`${RECEIPT_BASE}/order/${raw}/receipt`, "_blank");
      return;
    }

    if (columnKey === "billId" || columnKey === "bill.billId") {
      window.open(`${RECEIPT_BASE}/billing/${raw}/receipt`, "_blank");
    }
  };

  return (
    <>
      <div className="report-table">
        <div className="report-table-header" style={{ color: "var(--text-secondary)" }}>
          {columns.map((c, i) => (
            <span key={i}>
              {c.label === "Employees" ? "Assignees" : c.label}
            </span>
          ))}
        </div>

        {data.map((row, rowIndex) => {
          const rowKey = getRowKey(row, rowIndex);

          return (
            <div key={rowKey} className="report-table-row">
              {columns.map((c, colIndex) => {
                const raw = getValue(row, c.key);

                if (c.key === "employees") {
                  return (
                    <span
                      key={`${rowKey}_${colIndex}`}
                      style={{
                        cursor: "pointer",
                        fontSize: "18px",
                        color: "var(--text-primary)",
                      }}
                      onClick={() => setAssigneeDialog(raw)}
                    >
                      👁
                    </span>
                  );
                }

                const isId =
                  isUuidLike(raw) &&
                  c.label.toLowerCase().includes("id");

                const clickableId =
                  isId &&
                  (
                    c.key === "id" ||
                    c.key === "order.id" ||
                    c.key === "orderId" ||
                    c.key === "billId" ||
                    c.key === "bill.billId"
                  );

                const isStatusField =
                  typeof raw === "string" &&
                  (
                    c.key.toLowerCase().includes("status") ||
                    c.key.toLowerCase().includes("ordertype") ||
                    c.key.toLowerCase().includes("session") ||
                    c.key.toLowerCase().includes("role")
                  );

                const statusColor = isStatusField
                  ? statusColorLookup[raw.toUpperCase()]
                  : undefined;

                let value: any;

                if (c.format) value = c.format(raw, row);
                else if (isId) value = shortId(raw);
                else value = raw ?? "—";

                return (
                  <span
                    key={`${rowKey}_${colIndex}`}
                    title={isId ? raw : undefined}
                    onClick={
                      clickableId
                        ? () => handleIdClick(c.key, raw)
                        : undefined
                    }
                    style={{
                      ...(clickableId && {
                        cursor: "pointer",
                        textDecoration: "underline",
                      }),
                      ...(statusColor && {
                        color: statusColor,
                        fontWeight: 600,
                        textTransform: "uppercase",
                      }),
                      ...(!statusColor && {
                        color: "var(--text-primary)",
                      }),
                    }}
                  >
                    {value}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>

      {assigneeDialog && (
        <div
          onClick={() => setAssigneeDialog(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 420,
              borderRadius: 18,
              background: "var(--bg-card)",
              color: "var(--text-primary)",
              padding: 24,
              boxShadow: "var(--shadow-lg)",
              position: "relative",
              border: "1px solid var(--border-dark)",
            }}
          >
            <button
              onClick={() => setAssigneeDialog(null)}
              style={{
                position: "absolute",
                right: 14,
                top: 10,
                background: "transparent",
                border: "none",
                fontSize: 20,
                color: "var(--text-secondary)",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <div
              style={{
                fontSize: 18,
                fontWeight: 600,
                marginBottom: 14,
                borderBottom: "1px solid var(--border-dark)",
                paddingBottom: 10,
                color: "var(--text-primary)",
              }}
            >
              Assigned Employees
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              {assigneeDialog.split(",").map((emp: string, i: number) => (
                <span
                  key={i}
                  style={{
                    background: "var(--bg-secondary)",
                    padding: "7px 12px",
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 500,
                    border: "1px solid var(--border-dark)",
                    color: "var(--text-primary)",
                  }}
                >
                  {emp.trim()}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}