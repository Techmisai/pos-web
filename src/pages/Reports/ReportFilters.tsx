import React, { useMemo } from "react";
import { ReportType } from "./reportColumns";

interface Props {
  type: ReportType;
  year: number;
  month: number;
  search: string;
  role?: string;
  onTypeChange: (v: ReportType) => void;
  onYearChange: (v: number) => void;
  onMonthChange: (v: number) => void;
  onSearchChange: (v: string) => void;
  onRoleChange?: (v: string) => void;
}

export function ReportFilters({
  type,
  year,
  month,
  search,
  role,
  onTypeChange,
  onYearChange,
  onMonthChange,
  onSearchChange,
  onRoleChange,
}: Props) {
  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        value: i + 1,
        label: new Date(0, i).toLocaleString("default", {
          month: "long",
        }),
      })),
    []
  );

  const years = useMemo(() => {
    const current = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => current - i);
  }, []);

  return (
    <div className="report-filters">
      <select
        value={type}
        onChange={(e) => onTypeChange(e.target.value as ReportType)}
      >
        <option value="orders">Orders</option>
        <option value="order-items">Order Items</option>
        <option value="bills">Bills</option>
        <option value="payments">Payments</option>
        <option value="refunds">Refunds</option>
        <option value="employee-orders">Employee Orders</option>
      </select>

      {type === "employee-orders" && (
        <select
          value={role ?? ""}
          onChange={(e) => onRoleChange?.(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="WAITER">Waiter</option>
          <option value="CASHIER">Cashier</option>
        </select>
      )}

      <select
        value={month}
        onChange={(e) => onMonthChange(Number(e.target.value))}
      >
        {months.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>

      <select
        value={year}
        onChange={(e) => onYearChange(Number(e.target.value))}
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>

      <input
        placeholder="Search…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
}