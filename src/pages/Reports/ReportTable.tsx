import React from "react";

type Column = {
  label: string;
  key: string; // dot-notation supported
  format?: (v: any) => string;
};

interface ReportTableProps {
  columns: Column[];
  data: any[];
  loading?: boolean;
}

/* ───────── SAFE VALUE GETTER (dot notation) ───────── */
function getValue(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => {
    if (acc == null) return undefined;
    return acc[key];
  }, obj);
}

export default function ReportTable({
  columns,
  data,
  loading = false,
}: ReportTableProps) {
  if (loading) {
    return (
      <div className="menu-table-body">
        <div style={{ padding: 16 }}>Loading…</div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="menu-table-body">
        <div style={{ padding: 16 }}>No records found</div>
      </div>
    );
  }

  return (
    <div className="menu-table-body pos-scroll">
      {/* HEADER */}
      <div className="menu-table-header">
        {columns.map((c) => (
          <span key={c.key}>{c.label}</span>
        ))}
      </div>

      {/* ROWS */}
      {data.map((row, rowIndex) => (
        <div key={rowIndex} className="menu-table-row">
          {columns.map((col) => {
            const raw = getValue(row, col.key);
            const value = col.format
              ? col.format(raw)
              : raw ?? "—";

            return <span key={col.key}>{value}</span>;
          })}
        </div>
      ))}
    </div>
  );
}