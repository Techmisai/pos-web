import React, { useEffect, useState } from "react";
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
};

export default function ReportsPage() {
  const [type, setType] = useState<ReportType>("orders");
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [page, setPage] = useState(1);

  const [data, setData] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [type, year, month]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get(REPORT_ENDPOINTS[type], {
          params: { year, month, page, pageSize: 50 },
        });
        setData(res.data.data ?? []);
        setTotalPages(res.data.meta?.totalPages ?? 1);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [type, year, month, page]);

  return (
    <div className="report-container">
      <div className="menu-header">
        <h2 className="menu-title">Reports</h2>
      </div>

      <ReportFilters
        type={type}
        year={year}
        month={month}
        onTypeChange={setType}
        onYearChange={setYear}
        onMonthChange={setMonth}
      />

      <ReportTable
        columns={REPORT_COLUMNS[type]}
        data={data}
        loading={loading}
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        onChange={setPage}
      />
    </div>
  );
}