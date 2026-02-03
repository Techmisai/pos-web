import React from "react";
import { ReportType } from "./reportColumns";

interface Props {
  type: ReportType;
  year: number;
  month: number;
  search: string;
  onTypeChange: (v: ReportType) => void;
  onYearChange: (v: number) => void;
  onMonthChange: (v: number) => void;
  onSearchChange: (v: string) => void;
}

export function ReportFilters({
  type,
  year,
  month,
  search,
  onTypeChange,
  onYearChange,
  onMonthChange,
  onSearchChange,
}: Props) {
  return (
    <div className="report-filters">
      <select value={type} onChange={(e) => onTypeChange(e.target.value as ReportType)}>
        <option value="orders">Orders</option>
        <option value="order-items">Order Items</option>
        <option value="bills">Bills</option>
        <option value="payments">Payments</option>
        <option value="refunds">Refunds</option>
      </select>

      <select value={month} onChange={(e) => onMonthChange(Number(e.target.value))}>
        {Array.from({ length: 12 }).map((_, i) => (
          <option key={i + 1} value={i + 1}>
            {new Date(0, i).toLocaleString("default", { month: "long" })}
          </option>
        ))}
      </select>

      <select value={year} onChange={(e) => onYearChange(Number(e.target.value))}>
        {Array.from({ length: 5 }).map((_, i) => {
          const y = new Date().getFullYear() - i;
          return (
            <option key={y} value={y}>
              {y}
            </option>
          );
        })}
      </select>

      <input
        placeholder="Search…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
}