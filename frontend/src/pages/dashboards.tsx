import { useEffect, useState } from 'react';
import { api, money, seedBookings, seedOrders, seedResellers, seedStaff, seedStock, seedTables, seedWeekly, type Booking, type Order, type OrderStatus, type Reseller, type StaffMember, type StockItem, type TableInfo, type TableStatus } from '../data/seed';
import { useSettings } from '../context/SettingsContext';
import { BarChart, Card, ProgressBar, StatCard, StatusBadge } from '../components/ui';

// ---------------- ADMIN / DEVELOPER DASHBOARD ----------------
const TABLE_LABEL: Record<TableStatus, string> = {
  free: '🟢 Free', occupied: '🔵 Occupied', 'new-order': '🟡 New Order',
  eating: '🍽️ Eating', 'needs-cleaning': '🧹 Needs Cleaning', 'new-guests': '👋 New Guests',
};

export function AdminDashboard({ go }: { go: (page: string) => void }) {
  const { settings } = useSettings();
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  const [staff, setStaff] = useState<StaffMember[]>(seedStaff);
  const [stock, setStock] = useState<StockItem[]>(seedStock);
  const [resellers, setResellers] = useState<Reseller[]>(seedResellers);
  const [bookings, setBookings] = useState<Booking[]>(seedBookings);
  const [tables, setTables] = useState<TableInfo[]>(seedTables);
  const [users] = useState([
    { name: 'Munjurul (Admin)', role: 'Admin / Developer', access: 'Full control', status: 'Active' },
    { name: 'Restaurant Owner', role: 'Owner', access: 'View-only accounts', status: 'Active' },
    { name: 'Karim Uddin', role: 'Staff — Waiter', access: 'Orders & tables', status: 'Active' },
    { name: 'Sakib Hasan', role: 'Staff — Waiter', access: 'Orders & tables', status: 'Active' },
    { name: 'Mitu Akter', role: 'Staff — Cashier', access: 'Billing', status: 'Active' },
  ]);

  useEffect(() => {
    api<Order[]>('/api/orders').then(setOrders).catch(() => {});
    api<StaffMember[]>('/api/staff').then(setStaff).catch(() => {});
    api<StockItem[]>('/api/inventory').then(setStock).catch(() => {});
    api<Reseller[]>('/api/resellers').then(setResellers).catch(() => {});
    api<Booking[]>('/api/bookings').then(setBookings).catch(() => {});
    api<TableInfo[]>('/api/tables').then(setTables).catch(() => {});
  }, []);

  const revenue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const lowStock = stock.filter(s => s.qty <= s.minQty).length;

  return (
    <div className="page">
      <div className="page-head"><div><h2>🛠️ Admin / Developer Dashboard</h2><p>Full control of everything — settings, users, menu, staff, resellers, tables, bookings & system.</p></div></div>

      <div className="stat-grid">
        <StatCard label="Today's Revenue" value={money(revenue, settings.currency)} sub={`${orders.length} orders`} icon="💰" color="#16a34a" />
        <StatCard label="Tables in Use" value={`${tables.filter(t => t.status !== 'free').length} / ${tables.length}`} sub={`${tables.filter(t => t.status === 'needs-cleaning').length} need cleaning`} icon="🪑" color="#2563eb" />
        <StatCard label="Seat Bookings" value={String(bookings.length)} sub="advance bookings today" icon="📅" color="#7c3aed" />
        <StatCard label="Low Stock" value={String(lowStock)} sub="items below minimum" icon="⚠️" color="#dc2626" />
      </div>

      <Card title="🎛️ System Control — jump to any section">
        <div className="admin-grid">
          {[
            ['⚙️ Site Settings', 'Change name, logo, colors, hero image', 'settings'],
            ['🍽️ Menu Management', 'Add / edit / delete dishes', 'menu'],
            ['👥 Staff Management', 'Add staff, roles, salaries', 'staff'],
            ['🤝 Resellers', 'Add resellers & commission', 'resellers'],
            ['📦 Inventory', 'Stock quantities & reorder', 'inventory'],
            ['🧾 Orders & Billing', 'All orders + invoices', 'orders'],
            ['🪑 Tables & Bookings', 'Table status & seat bookings', 'staff'],
            ['📸 Restaurant Profile', 'Photos & restaurant info', 'profile'],
          ].map(([label, desc, page]) => (
            <button key={label} className="admin-tile" onClick={() => go(page)}>
              <b>{label}</b><span>{desc}</span>
            </button>
          ))}
        </div>
      </Card>

      <div className="grid-2">
        <Card title="👤 Users & Roles">
          <table className="tbl">
            <thead><tr><th>User</th><th>Role</th><th>Access</th><th>Status</th></tr></thead>
            <tbody>
              {users.map(u => <tr key={u.name}><td>{u.name}</td><td>{u.role}</td><td>{u.access}</td><td><span className="pill ok">{u.status}</span></td></tr>)}
            </tbody>
          </table>
          <p className="muted">Only the Admin can add/remove users and change roles. (Demo: user list is static — connect real auth later.)</p>
        </Card>
        <Card title="📹 CCTV Cameras (placeholder)">
          <p className="muted">Camera feeds will appear here once the restaurant's CCTV system is connected. This section is ready — just plug in the camera stream URLs.</p>
          <div className="cctv-grid">
            {['📷 Entrance', '📷 Dining Hall', '📷 Kitchen', '📷 Cash Counter'].map(c => (
              <div key={c} className="cctv-tile"><span>{c}</span><b>Not connected</b><small>Stream URL needed</small></div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="📅 Today's Seat Bookings">
          {bookings.map(b => (
            <div key={b.id} className="list-row"><span className="grow">🪑 Table {b.table} — {b.name} ({b.guests} guests)</span><span className="muted">{b.date} • {b.time}</span><span className="pill">{b.note || '—'}</span></div>
          ))}
        </Card>
        <Card title="📈 Weekly Revenue">
          <BarChart data={seedWeekly} color={settings.primaryColor} />
          <p className="muted">Resellers: {resellers.length} active • Staff: {staff.length} members • Menu items: live</p>
        </Card>
      </div>
    </div>
  );
}

// ---------------- OWNER DASHBOARD ----------------
export function OwnerDashboard() {
  const { settings } = useSettings();
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  const [staff, setStaff] = useState<StaffMember[]>(seedStaff);
  const [stock, setStock] = useState<StockItem[]>(seedStock);
  const [resellers, setResellers] = useState<Reseller[]>(seedResellers);
  const [live, setLive] = useState(false);

  useEffect(() => {
    api<Order[]>('/api/orders').then(o => { setOrders(o); setLive(true); }).catch(() => {});
    api<StaffMember[]>('/api/staff').then(setStaff).catch(() => {});
    api<StockItem[]>('/api/inventory').then(setStock).catch(() => {});
    api<Reseller[]>('/api/resellers').then(setResellers).catch(() => {});
  }, []);

  const revenue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const lowStock = stock.filter(s => s.qty <= s.minQty);
  const topSelling = [...orders].flatMap(o => o.items).reduce<Record<string, { name: string; sold: number; revenue: number }>>((acc, it) => {
    acc[it.name] = acc[it.name] || { name: it.name, sold: 0, revenue: 0 };
    acc[it.name].sold += it.qty; acc[it.name].revenue += it.qty * it.price;
    return acc;
  }, {});
  const topList = Object.values(topSelling).sort((a, b) => b.sold - a.sold).slice(0, 5);
  const resellerSales = resellers.reduce((s, r) => s + r.sales, 0);
  const stockValue = stock.reduce((s, item) => s + item.qty * item.cost, 0);
  const monthlySales = 486500;
  const monthlyExpense = 312000;
  const monthlyProfit = Math.max(monthlySales - monthlyExpense, 0);
  const monthlyLoss = Math.max(monthlyExpense - monthlySales, 0);

  return (
    <div className="page">
      <div className="page-head">
        <div><h2>👑 Owner Dashboard</h2><p>Welcome back — everything about {settings.restaurantName} at a glance. {live ? '● Live backend connected' : '● Demo data (backend offline)'}</p>
        <p className="view-only">👁️ View-only role: you can see all accounts & reports, but system settings are managed by the Admin.</p></div>
      </div>

      <div className="stat-grid">
        <StatCard label="Today's Revenue" value={money(revenue, settings.currency)} sub="from served + active orders" icon="💰" color="#16a34a" />
        <StatCard label="Orders Today" value={String(orders.length)} sub={`${orders.filter(o => o.status === 'new').length} new right now`} icon="🧾" color="#2563eb" />
        <StatCard label="Avg. Order Value" value={money(Math.round(revenue / Math.max(orders.length, 1)), settings.currency)} sub="per table" icon="📊" color="#7c3aed" />
        <StatCard label="Reseller Sales" value={money(resellerSales, settings.currency)} sub={`${resellers.length} active resellers`} icon="🤝" color="#c2410c" />
      </div>

      <div className="grid-2">
        <Card title="📈 Weekly Revenue">
          <BarChart data={seedWeekly} color={settings.primaryColor} />
        </Card>
        <Card title="💵 Income vs Expense (this month)">
          <div className="money-row"><span>Income</span><b style={{ color: '#16a34a' }}>{money(486500, settings.currency)}</b></div>
          <ProgressBar value={486500} max={486500} color="#16a34a" />
          <div className="money-row"><span>Expense</span><b style={{ color: '#dc2626' }}>{money(312000, settings.currency)}</b></div>
          <ProgressBar value={312000} max={486500} color="#dc2626" />
          <div className="money-row"><span>Net Profit</span><b style={{ color: '#2563eb' }}>{money(174500, settings.currency)}</b></div>
          <ProgressBar value={174500} max={486500} color="#2563eb" />
          <p className="muted">Profit margin: 35.9% — healthy. Biggest costs: ingredients, staff salaries, rent.</p>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="🧾 Profit / Loss — Step by Step (this month)">
          <div className="money-row"><span>Step 1 · Total Sales (Income)</span><b style={{ color: '#16a34a' }}>{money(486500, settings.currency)}</b></div>
          <div className="money-row"><span>Step 2 · Total Expense (ingredients, salary, rent)</span><b style={{ color: '#dc2626' }}>− {money(312000, settings.currency)}</b></div>
          <div className="money-row"><span>Step 3 · Net Result (Sales − Expense)</span><b style={{ color: '#2563eb' }}>{money(486500 - 312000, settings.currency)}</b></div>
          <div className="money-row"><span>Profit this month</span><b style={{ color: '#16a34a' }}>{money(monthlyProfit, settings.currency)}</b></div>
          <div className="money-row"><span>Loss this month</span><b style={{ color: monthlyLoss ? '#dc2626' : '#16a34a' }}>{money(monthlyLoss, settings.currency)}</b></div>
          <p className="muted">✅ The restaurant is in <b>profit</b> this month — profit margin 35.9%. Today's sales so far: {money(revenue, settings.currency)} from {orders.length} orders.</p>
        </Card>
        <Card title="📦 Kitchen Stock — Full List">
          {stock.map(item => (
            <div key={item.id} className="list-row">
              <span className="grow">{item.qty <= item.minQty ? '🔴' : '🟢'} {item.name}</span>
              <span className="muted">{item.qty} {item.unit} in stock (min {item.minQty})</span>
              <b>{money(item.qty * item.cost, settings.currency)}</b>
            </div>
          ))}
          <div className="money-row"><span><b>Total stock value (all items, at cost)</b></span><b>{money(stockValue, settings.currency)}</b></div>
          <p className="muted">Stock value shown at cost price. 🔴 = reorder needed.</p>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="🏆 Top Selling Items">
          {topList.map((t, i) => (
            <div key={t.name} className="list-row">
              <span className="rank">#{i + 1}</span>
              <span className="grow">{t.name}</span>
              <span className="muted">{t.sold} sold</span>
              <b>{money(t.revenue, settings.currency)}</b>
            </div>
          ))}
        </Card>
        <Card title="⚠️ Low Stock Alerts" action={<span className="pill danger">{lowStock.length} items</span>}>
          {lowStock.length === 0 ? <p className="muted">All stock levels are fine. ✅</p> :
            lowStock.map(s => (
              <div key={s.id} className="list-row">
                <span className="grow">🔴 {s.name}</span>
                <span className="muted">{s.qty} {s.unit} left (min {s.minQty})</span>
                <span className="pill">Ask Admin to reorder</span>
              </div>
            ))}
        </Card>
      </div>

      <Card title="👥 Staff Performance Today">
        <table className="tbl">
          <thead><tr><th>Staff</th><th>Role</th><th>Orders</th><th>Rating</th><th>Performance</th></tr></thead>
          <tbody>
            {staff.map(s => (
              <tr key={s.id}><td>{s.name}</td><td>{s.role}</td><td>{s.ordersToday}</td><td>⭐ {s.rating}</td>
                <td><ProgressBar value={s.ordersToday} max={30} color={settings.primaryColor} /></td></tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card title="📋 Today's Orders">
        <table className="tbl">
          <thead><tr><th>#</th><th>Customer</th><th>Table</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}><td>#{o.id}</td><td>{o.customer}</td><td>{o.table}</td>
                <td>{o.items.map(i => `${i.name} ×${i.qty}`).join(', ')}</td>
                <td>{money(o.total, settings.currency)}</td><td><StatusBadge status={o.status} /></td></tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ---------------- STAFF DASHBOARD ----------------
const NEXT: Record<OrderStatus, OrderStatus | null> = { new: 'preparing', preparing: 'ready', ready: 'served', served: null, cancelled: null };
const NEXT_LABEL: Record<string, string> = { new: '▶ Start Preparing', preparing: '✅ Mark Ready', ready: '🍽️ Mark Served' };

export function StaffDashboard() {
  const { settings } = useSettings();
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  const [stock, setStock] = useState<StockItem[]>(seedStock);
  const [tables, setTables] = useState<TableInfo[]>(seedTables);
  const [bookings, setBookings] = useState<Booking[]>(seedBookings);
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');

  useEffect(() => {
    api<Order[]>('/api/orders').then(setOrders).catch(() => {});
    api<StockItem[]>('/api/inventory').then(setStock).catch(() => {});
    api<TableInfo[]>('/api/tables').then(setTables).catch(() => {});
    api<Booking[]>('/api/bookings').then(setBookings).catch(() => {});
  }, []);

  const setTableStatus = async (t: TableInfo, status: TableStatus) => {
    setTables(prev => prev.map(x => x.id === t.id ? { ...x, status, customer: status === 'free' ? undefined : x.customer } : x));
    try { await api(`/api/tables/${t.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); } catch { /* demo mode */ }
  };

  const advance = async (o: Order) => {
    const next = NEXT[o.status];
    if (!next) return;
    setOrders(prev => prev.map(x => x.id === o.id ? { ...x, status: next } : x));
    try { await api(`/api/orders/${o.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: next }) }); } catch { /* demo mode */ }
  };

  const shown = filter === 'all' ? orders : orders.filter(o => o.status === filter);
  const counts = (s: OrderStatus) => orders.filter(o => o.status === s).length;

  return (
    <div className="page">
      <div className="page-head"><div><h2>🧑‍🍳 Staff Dashboard</h2><p>Live orders — tap to move each order forward.</p></div></div>

      <div className="stat-grid">
        <StatCard label="New Orders" value={String(counts('new'))} sub="waiting to start" icon="🆕" color="#2563eb" />
        <StatCard label="Preparing" value={String(counts('preparing'))} sub="in the kitchen" icon="🍳" color="#d97706" />
        <StatCard label="Ready" value={String(counts('ready'))} sub="waiting to serve" icon="🔔" color="#16a34a" />
        <StatCard label="Served Today" value={String(counts('served'))} sub="completed" icon="✅" color="#7c3aed" />
      </div>

      <div className="filter-row">
        {(['all', 'new', 'preparing', 'ready', 'served'] as const).map(f => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f === 'all' ? 'All Orders' : f}</button>
        ))}
      </div>

      <div className="order-cards">
        {shown.map(o => (
          <div key={o.id} className={`order-card st-${o.status}`}>
            <div className="order-top"><b>Order #{o.id}</b><StatusBadge status={o.status} /></div>
            <div className="order-meta">🪑 Table {o.table} • 👤 {o.customer} • 🕐 {o.time} • 👨‍🍳 {o.staff}</div>
            <ul className="order-items">
              {o.items.map((it, i) => <li key={i}>{it.name} <span>× {it.qty}</span> <b>{money(it.price * it.qty, settings.currency)}</b></li>)}
            </ul>
            <div className="order-total">Total: <b>{money(o.total, settings.currency)}</b> • {o.payment}</div>
            {NEXT[o.status] && <button className="btn btn-primary btn-block" onClick={() => advance(o)}>{NEXT_LABEL[o.status]}</button>}
          </div>
        ))}
        {shown.length === 0 && <p className="muted">No orders in this status right now.</p>}
      </div>

      <Card title="🪑 Table Status — who is where, what each table needs">
        <div className="table-grid">
          {tables.map(t => (
            <div key={t.id} className={`table-card ts-${t.status}`}>
              <b>Table {t.id}</b>
              <span>🪑 {t.seats} seats</span>
              <span className="table-status">{TABLE_LABEL[t.status]}</span>
              {t.customer && <span>👤 {t.customer}</span>}
              {t.since && <span className="muted">since {t.since}</span>}
              <select className="input input-sm" value={t.status} onChange={e => setTableStatus(t, e.target.value as TableStatus)}>
                <option value="free">Free</option>
                <option value="new-guests">New Guests</option>
                <option value="new-order">New Order</option>
                <option value="eating">Eating</option>
                <option value="occupied">Occupied</option>
                <option value="needs-cleaning">Needs Cleaning</option>
              </select>
            </div>
          ))}
        </div>
        <p className="muted">Change a table's status here when guests finish eating, a new order comes in, or a table needs cleaning.</p>
      </Card>

      <Card title="📅 Advance Seat Bookings">
        {bookings.map(b => (
          <div key={b.id} className="list-row"><span className="grow">🪑 Table {b.table} — {b.name} ({b.guests} guests)</span><span className="muted">{b.date} • {b.time} • {b.phone}</span><span className="pill">{b.note || '—'}</span></div>
        ))}
      </Card>

      <Card title="📦 Stock at a Glance">
        <table className="tbl">
          <thead><tr><th>Item</th><th>Quantity</th><th>Status</th></tr></thead>
          <tbody>
            {stock.map(s => (
              <tr key={s.id}><td>{s.name}</td><td>{s.qty} {s.unit}</td>
                <td>{s.qty <= s.minQty ? <span className="pill danger">Low — reorder</span> : <span className="pill ok">OK</span>}</td></tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
