import React from "react";

type Column = {
  label: string;
  key: string;
  format?: (v: any) => string;
};

interface Props {
  columns: Column[];
  data: any[];
  loading?: boolean;
}

function getValue(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

const shortId = (id?: string, len = 6) =>
  id ? id.slice(-len) : "—";

export default function ReportTable({ columns, data, loading }: Props) {
  if (loading) return <div className="table-state">Loading…</div>;
  if (!data.length) return <div className="table-state">No records found</div>;

  const handleIdClick = (columnKey: string, raw: string) => {
    if (columnKey === "id" || columnKey === "order.id") {
      // Orders receipt
      window.open(
        `http://localhost:3000/order/${raw}/receipt`,
        "_blank"
      );
    }

    if (columnKey === "billId" || columnKey === "bill.billId") {
      // Bills receipt
      window.open(
        `http://localhost:3000/billing/${raw}/receipt`,
        "_blank"
      );
    }
  };

  return (
    <div className="report-table">
      <div className="report-table-header">
        {columns.map((c) => (
          <span key={c.key}>{c.label}</span>
        ))}
      </div>

      {data.map((row, rowIndex) => (
        <div key={rowIndex} className="report-table-row">
          {columns.map((c) => {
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

            let value: any;
            if (c.format) {
              value = c.format(raw);
            } else if (isId) {
              value = shortId(raw);
            } else {
              value = raw ?? "—";
            }

            return (
              <span
                key={c.key}
                title={isId ? raw : undefined}
                onClick={
                  isClickableId
                    ? () => handleIdClick(c.key, raw)
                    : undefined
                }
                style={
                  isClickableId
                    ? {
                        cursor: "pointer",
                        textDecoration: "underline",
                      }
                    : undefined
                }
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