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

export default function ReportTable({ columns, data, loading }: Props) {
  if (loading) return <div className="table-state">Loading…</div>;
  if (!data.length) return <div className="table-state">No records found</div>;

  return (
    <div className="report-table">
      <div className="report-table-header">
        {columns.map((c) => (
          <span key={c.key}>{c.label}</span>
        ))}
      </div>

      {data.map((row, i) => (
        <div key={i} className="report-table-row">
          {columns.map((c) => {
            const raw = getValue(row, c.key);
            const value = c.format ? c.format(raw) : raw ?? "—";
            return <span key={c.key}>{value}</span>;
          })}
        </div>
      ))}
    </div>
  );
}