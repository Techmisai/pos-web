import React, { useEffect, useMemo, useState } from "react";
import { REPORT_COLUMNS, ReportType } from "./reportColumns";
import ReportTable from "./ReportTable";
import { Pagination } from "./Pagination";
import { ReportFilters } from "./ReportFilters";
import { api } from "@/api/http";

const REPORT_ENDPOINTS: Record<ReportType, string> = {
  orders: "/reports/orders",
  "order-items": "/reports/order-items",
  bills: "/reports/bills",
  payments: "/reports/payments",
  refunds: "/reports/refunds",
  "employee-orders": "/reports/employee-orders",
};

const PAGE_SIZE = 50;

export default function ReportsPage() {
  const [type, setType] = useState<ReportType>("orders");
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [page, setPage] = useState(1);
  const [role, setRole] = useState<string>("");

  const [data, setData] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setPage(1);
  }, [type, year, month, role]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      try {
        const params: Record<string, any> = {
          year,
          month,
          page,
          pageSize: PAGE_SIZE,
        };

        if (type === "employee-orders" && role) {
          params.role = role;
        }

        const res = await api.get(REPORT_ENDPOINTS[type], {
          params,
        });

        const meta = res.data.meta ?? {};

        setData(res.data.data ?? []);
        setTotalPages(meta.totalPages ?? 1);
        setTotalEntries(meta.total ?? 0);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [type, year, month, page, role]);

  const filteredData = useMemo(() => {
    if (!search) return data;

    const lower = search.toLowerCase();

    return data.filter((row) =>
      JSON.stringify(row).toLowerCase().includes(lower)
    );
  }, [data, search]);

  const startEntry =
    totalEntries === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;

  const endEntry = Math.min(page * PAGE_SIZE, totalEntries);

  return (
    <div className="report-container">
      <h2 className="report-title">Reports Management</h2>

      <ReportFilters
        type={type}
        year={year}
        month={month}
        search={search}
        role={role}
        onTypeChange={setType}
        onYearChange={setYear}
        onMonthChange={setMonth}
        onSearchChange={setSearch}
        onRoleChange={setRole}
      />

      <ReportTable
        columns={REPORT_COLUMNS[type]}
        data={filteredData}
        loading={loading}
      />

      <div className="report-summary">
        Showing <strong>{startEntry}</strong>–<strong>{endEntry}</strong> of{" "}
        <strong>{totalEntries}</strong> entries
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        onChange={setPage}
      />
    </div>
  );
}