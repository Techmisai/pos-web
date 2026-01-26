import React, { useEffect, useState } from "react";
import { REPORT_COLUMNS, ReportType } from "./reportColumns";
import ReportTable from "./ReportTable";
import { api } from "@/api/http";

const REPORT_OPTIONS: {
  label: string;
  value: ReportType;
  endpoint: string;
}[] = [
  { label: "Orders", value: "orders", endpoint: "/reports/orders" },
  {
    label: "Order Items",
    value: "order-items",
    endpoint: "/reports/order-items",
  },
  { label: "Bills", value: "bills", endpoint: "/reports/bills" },
  { label: "Payments", value: "payments", endpoint: "/reports/payments" },
];

export default function ReportsPage() {
  const [type, setType] = useState<ReportType>("orders");
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  const [page, setPage] = useState(1);
  const [pageSize] = useState(50);

  const [data, setData] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  /* ───────── FETCH REPORT ───────── */

  const loadReport = async () => {
    setLoading(true);

    try {
      const cfg = REPORT_OPTIONS.find(
        (r) => r.value === type
      )!;

      const res = await api.get(cfg.endpoint, {
        params: {
          year,
          month,
          page,
          pageSize,
        },
      });

      setData(res.data.data ?? []);
      setTotalPages(res.data.meta?.totalPages ?? 1);
    } catch (e) {
      console.error("Report load failed", e);
      setData([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  /* Reload on change */
  useEffect(() => {
    loadReport();
  }, [type, year, month, page]);

  /* Reset page on report change */
  useEffect(() => {
    setPage(1);
  }, [type, year, month]);

  return (
    <div className="menu-container">
      {/* ───────── HEADER ───────── */}
      <div className="menu-header">
        <h2 className="menu-title">Reports</h2>

        <div style={{ display: "flex", gap: 8 }}>
          {/* REPORT TYPE */}
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value as ReportType)
            }
          >
            {REPORT_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>

          {/* MONTH */}
          <select
            value={month}
            onChange={(e) =>
              setMonth(Number(e.target.value))
            }
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleString("default", {
                  month: "long",
                })}
              </option>
            ))}
          </select>

          {/* YEAR */}
          <select
            value={year}
            onChange={(e) =>
              setYear(Number(e.target.value))
            }
          >
            {Array.from({ length: 5 }).map((_, i) => {
              const y = new Date().getFullYear() - i;
              return (
                <option key={y} value={y}>
                  {y}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* ───────── TABLE ───────── */}
      <ReportTable
        columns={REPORT_COLUMNS[type]}
        data={data}
        loading={loading}
      />

      {/* ───────── PAGINATION ───────── */}
      <div className="menu-pagination">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </button>

        <span>
          Page {page} / {totalPages}
        </span>

        <button
          disabled={page === totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}