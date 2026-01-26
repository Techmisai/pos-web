import React, { useEffect, useState } from "react";
import { DayClose, SalesSummary, AuditLog } from "@/domain/dashboard";
import { getDashboardSummary, closeDayApi } from "@/api/dashboard.api";

export default function DashboardPage() {
  const [sales, setSales] = useState<SalesSummary | null>(null);
  const [lastDayClose, setLastDayClose] =
    useState<DayClose | null>(null);
  const [audits, setAudits] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await getDashboardSummary();
      setSales(res.data.sales);
      setLastDayClose(res.data.lastDayClose);
      setAudits(res.data.audits ?? []);
    } finally {
      setLoading(false);
    }
  };

  const handleDayClose = async () => {
    if (!confirm("Confirm day close?")) return;
    await closeDayApi();
    await loadDashboard();
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading || !sales) {
    return <div className="dashboard-loading">Loading…</div>;
  }

  return (
    <div className="dashboard-container">
      {/* SALES */}
      <div className="dashboard-grid">
        <StatCard title="Gross Sales" value={sales.gross} />
        <StatCard title="Net Sales" value={sales.net} highlight />
        <StatCard title="Refunds" value={sales.refund} negative />
      </div>

      {/* PAYMENT SPLIT */}
      <div className="dashboard-grid">
        <StatCard title="Cash" value={sales.cash} />
        <StatCard title="UPI" value={sales.upi} />
        <StatCard title="Card" value={sales.card} />
      </div>

      {/* BOTTOM */}
      <div className="dashboard-bottom">
        <DayCloseCard
          lastDayClose={lastDayClose}
          onClose={handleDayClose}
        />
        <AuditTimeline audits={audits} />
      </div>
    </div>
  );
}

/* ───── COMPONENTS ───── */

function StatCard({
  title,
  value,
  highlight,
  negative,
}: {
  title: string;
  value: number;
  highlight?: boolean;
  negative?: boolean;
}) {
  return (
    <div
      className={`stat-card ${
        highlight ? "highlight" : negative ? "negative" : ""
      }`}
    >
      <div className="stat-title">{title}</div>
      <div className="stat-value">₹{value}</div>
    </div>
  );
}

function DayCloseCard({
  lastDayClose,
  onClose,
}: {
  lastDayClose: DayClose | null;
  onClose: () => void;
}) {
  return (
    <div className="day-close-card">
      <h3>Day Close</h3>

      {lastDayClose ? (
        <div className="day-close-info">
          <div>
            Date:{" "}
            {new Date(lastDayClose.date).toDateString()}
          </div>
          <div>Total: ₹{lastDayClose.totalSales}</div>
          <div>
            Cash ₹{lastDayClose.cashTotal} | UPI ₹
            {lastDayClose.upiTotal} | Card ₹
            {lastDayClose.cardTotal}
          </div>
        </div>
      ) : (
        <div className="day-close-info">
          No previous day close
        </div>
      )}

      <button className="close-day-btn" onClick={onClose}>
        Close Day
      </button>
    </div>
  );
}

function AuditTimeline({ audits }: { audits: AuditLog[] }) {
  return (
    <div className="audit-card">
      <h3>Recent Activity</h3>

      <div className="audit-list">
        {audits.length === 0 && (
          <div className="audit-empty">
            No recent activity
          </div>
        )}

        {audits.map((a) => (
          <div key={a.id} className="audit-item">
            <div className="audit-action">{a.action}</div>
            {a.reason && (
              <div className="audit-reason">
                {a.reason}
              </div>
            )}
            <div className="audit-time">
              {new Date(a.createdAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}