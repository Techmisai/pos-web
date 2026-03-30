import React, { useEffect, useState } from "react";
import {
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Wallet,
  CreditCard,
  Smartphone,
  Clock,
} from "lucide-react";
import { getEmployeeSales } from "@/api/dashboard.api";
import { EmployeeSales } from "@/domain/dashboard";
import { DayClose, SalesSummary, AuditLog, TopItem, SalesGraphPoint } from "@/domain/dashboard";
import {
  getDashboardSummary,
  closeDayApi,
  getTopItems,
  getSalesGraph,
} from "@/api/dashboard.api";

export default function DashboardPage() {
  const [employeeSales, setEmployeeSales] = useState<EmployeeSales[]>([]);
  const [sales, setSales] = useState<SalesSummary | null>(null);
  const [salesGraph, setSalesGraph] = useState<SalesGraphPoint[]>([]);
  const [topItems, setTopItems] = useState<TopItem[]>([]);
  const [lastDayClose, setLastDayClose] = useState<DayClose | null>(null);
  const [audits, setAudits] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);

    try {
      const [summary, graph, items, employees] = await Promise.all([
        getDashboardSummary(),
        getSalesGraph(),
        getTopItems(),
        getEmployeeSales(),
      ]);

      setSales(summary.data.sales);
      setLastDayClose(summary.data.lastDayClose);
      setAudits(summary.data.audits ?? []);

      setSalesGraph(graph.data);
      setTopItems(items.data);
      setEmployeeSales(employees.data);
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
    return (
      <div className="dashboard-loading">
        Loading dashboard…
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* ───── SALES ───── */}
      <div className="dashboard-grid">
        <StatCard
          title="Gross Sales"
          value={sales.gross}
          icon={<IndianRupee size={16} />}
        />
        <StatCard
          title="Net Sales"
          value={sales.net}
          icon={<TrendingUp size={16} />}
          highlight
        />
        <StatCard
          title="Refunds"
          value={sales.refund}
          icon={<TrendingDown size={16} />}
          negative
        />
      </div>

      {/* ───── PAYMENTS ───── */}
      <div className="dashboard-grid">
        <StatCard
          title="Cash"
          value={sales.cash}
          icon={<Wallet size={16} />}
        />
        <StatCard
          title="UPI"
          value={sales.upi}
          icon={<Smartphone size={16} />}
        />
        <StatCard
          title="Card"
          value={sales.card}
          icon={<CreditCard size={16} />}
        />
      </div>

      {/* ───── BOTTOM ───── */}
      {/* ───── SALES GRAPH + TOP ITEMS ───── */}
      <div className="dashboard-middle">
        <SalesGraph graph={salesGraph} />
        <EmployeeSalesCard employees={employeeSales} />
        <TopItemsCard items={topItems} />
      </div>

      {/* ───── BOTTOM ───── */}
      <div className="dashboard-bottom">
        {/* <DayCloseCard
          lastDayClose={lastDayClose}
          onClose={handleDayClose}
        /> */}
        <AuditTimeline audits={audits} />
      </div>
    </div>
  );
}

/* ───── COMPONENTS ───── */

function StatCard({
  title,
  value,
  icon,
  highlight,
  negative,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  highlight?: boolean;
  negative?: boolean;
}) {
  return (
    <div
      className={`stat-card ${
        highlight ? "highlight" : negative ? "negative" : ""
      }`}
    >
      <div className="stat-header">
        {icon}
        <span>{title}</span>
      </div>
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
            {new Date(
              lastDayClose.date
            ).toDateString()}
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
            <div className="audit-action">
              {a.action}
            </div>

            {a.reason && (
              <div className="audit-reason">
                {a.reason}
              </div>
            )}

            <div className="audit-time">
              <Clock size={12} />{" "}
              {new Date(
                a.createdAt
              ).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SalesGraph({ graph }: { graph: SalesGraphPoint[] }) {
  const max = Math.max(...graph.map((g) => g.sales), 1);

  return (
    <div className="graph-card">
      <h3>Sales Today</h3>

      <div className="graph-bars">
        {graph.map((g) => (
          <div key={g.time} className="graph-bar">
            <div
              className="bar"
              style={{
                height: `${(g.sales / max) * 180}px`
              }}
            />
            <span className="bar-label">{g.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TopItemsCard({ items }: { items: TopItem[] }) {
  return (
    <div className="top-items-card">
      <h3>Top Selling Items</h3>

      {items.length === 0 && (
        <div className="audit-empty">No data</div>
      )}

      {items.map((i, idx) => (
        <div key={idx} className="top-item">
          <span className="item-name">{i.name}</span>
          <span className="item-qty">{i.qty}</span>
        </div>
      ))}
    </div>
  );
}

function EmployeeSalesCard({
  employees,
}: {
  employees: EmployeeSales[];
}) {
  return (
    <div className="employee-sales-card">
      <h3>Employee Sales Today</h3>

      {employees.length === 0 && (
        <div className="audit-empty">No data</div>
      )}

      {employees.map((e) => (
        <div key={e.userId + e.role} className="employee-sales-row">
          <div className="employee-info">
            <span className="employee-seq">
              {e.sequence}
            </span>
            <span className="employee-name">
              {e.name}
            </span>
            <span className="employee-role">
              {e.role}
            </span>
          </div>

          <div className="employee-sales-values">
            <span>{e.totalOrders} orders</span>
            <span>₹{e.totalSales}</span>
          </div>
        </div>
      ))}
    </div>
  );
}