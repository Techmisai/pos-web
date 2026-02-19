import React from "react";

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
  MORNING: "#fde047",
  AFTERNOON: "#fb923c",
  EVENING: "#6366f1",
  BREAKFAST: "#fde047",
  LUNCH: "#fb923c",
  DINNER: "#6366f1",
};

function getValue(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

function getRowKey(row: any, index: number) {
  return (
    row.id ||
    row.orderId ||
    row.billId ||
    row._id ||
    `${row.createdAt}_${index}`
  );
}

const shortId = (id?: string, len = 6) =>
  id ? `#${id.slice(0, len)}` : "-";

export default function ReportTable({ columns, data, loading }: Props) {
  if (loading) return <div className="table-state">Loading…</div>;
  if (!data.length) return <div className="table-state">No records found</div>;

  const handleIdClick = (columnKey: string, raw: string) => {
    if (
      columnKey === "id" ||
      columnKey === "order.id" ||
      columnKey === "orderId"
    ) {
      window.open(`http://localhost:3000/order/${raw}/receipt`, "_blank");
    }

    if (columnKey === "billId" || columnKey === "bill.billId") {
      window.open(`http://localhost:3000/billing/${raw}/receipt`, "_blank");
    }
  };

  return (
    <div className="report-table">
      <div className="report-table-header">
        {columns.map((c, colIndex) => (
          <span key={colIndex}>{c.label}</span>
        ))}
      </div>

      {data.map((row, rowIndex) => (
        <div key={getRowKey(row, rowIndex)} className="report-table-row">
          {columns.map((c, colIndex) => {
            const raw = getValue(row, c.key);

            const isId =
              typeof raw === "string" &&
              raw.length > 12 &&
              c.label.toLowerCase().includes("id");

            const isClickableId =
              isId &&
              (c.key === "id" ||
                c.key === "order.id" ||
                c.key === "billId" ||
                c.key === "bill.billId");

            const isStatusLike =
              typeof raw === "string" &&
              (c.key.toLowerCase().includes("status") ||
                c.key.toLowerCase().includes("ordertype") ||
                c.key.toLowerCase().includes("session"));

            const statusColor =
              isStatusLike ? STATUS_COLORS[raw.toUpperCase()] : undefined;

            let value: any;
            if (c.format) value = c.format(raw, row);
            else if (isId) value = shortId(raw);
            else value = raw ?? "—";

            return (
              <span
                key={`${getRowKey(row, rowIndex)}-${colIndex}`}
                title={isId ? raw : undefined}
                onClick={
                  isClickableId
                    ? () => handleIdClick(c.key, raw)
                    : undefined
                }
                style={{
                  ...(isClickableId && {
                    cursor: "pointer",
                    textDecoration: "underline",
                  }),
                  ...(statusColor && {
                    color: statusColor,
                    fontWeight: 600,
                    textTransform: "uppercase",
                  }),
                }}
              >
                {value}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}