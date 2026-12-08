import type { ReactNode } from 'react';

export function StatCard({ label, value, sub, icon, color }: { label: string; value: string; sub?: string; icon: string; color: string }) {
  return (
    <div className="stat-card" style={{ borderTop: `4px solid ${color}` }}>
      <div className="stat-icon" style={{ background: color }}>{icon}</div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

export function BarChart({ data, color }: { data: { day: string; revenue: number }[]; color: string }) {
  const max = Math.max(...data.map(d => d.revenue));
  return (
    <div className="bar-chart">
      {data.map(d => (
        <div key={d.day} className="bar-col">
          <div className="bar-val">{(d.revenue / 1000).toFixed(1)}k</div>
          <div className="bar" style={{ height: `${(d.revenue / max) * 140}px`, background: color }} />
          <div className="bar-day">{d.day}</div>
        </div>
      ))}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = { new: '🔵 New', preparing: '🟡 Preparing', ready: '🟢 Ready', served: '✅ Served', cancelled: '🔴 Cancelled' };
  return <span className={`badge badge-${status}`}>{map[status] || status}</span>;
}

export function Card({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="card">
      <div className="card-head"><h3>{title}</h3>{action}</div>
      {children}
    </div>
  );
}

export function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  return <div className="progress"><div style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} /></div>;
}
