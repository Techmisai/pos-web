import React from "react";

interface Props {
  type: string;
  year: number;
  month: number;
  onTypeChange: (v: string) => void;
  onYearChange: (v: number) => void;
  onMonthChange: (v: number) => void;
}

export function ReportFilters({
  type,
  year,
  month,
  onTypeChange,
  onYearChange,
  onMonthChange,
}: Props) {
  return (
    <div className="report-filters">
      <select value={type} onChange={(e) => onTypeChange(e.target.value)}>
        <option value="orders">Orders</option>
        <option value="order-items">Order Items</option>
        <option value="bills">Bills</option>
        <option value="payments">Payments</option>
      </select>

      <input
        type="number"
        value={year}
        onChange={(e) => onYearChange(Number(e.target.value))}
        placeholder="Year"
      />

      <input
        type="number"
        value={month}
        min={1}
        max={12}
        onChange={(e) => onMonthChange(Number(e.target.value))}
        placeholder="Month"
      />
    </div>
  );
}