import { useEffect, useState } from 'react';
import { api, categories, money, seedMenu, seedOrders, seedResellers, seedStaff, seedStock, type MenuItem, type Order, type Reseller, type StaffMember, type StockItem } from '../data/seed';
import { useSettings } from '../context/SettingsContext';
import { Card, StatusBadge } from '../components/ui';

// ---------- MENU MANAGEMENT ----------
export function ManageMenu() {
  const { settings } = useSettings();
  const [menu, setMenu] = useState<MenuItem[]>(seedMenu);
  const [form, setForm] = useState({ name: '', category: 'Burger', price: 200, description: '', image: '' });
  const [editing, setEditing] = useState<number | null>(null);

  useEffect(() => { api<MenuItem[]>('/api/menu').then(setMenu).catch(() => {}); }, []);

  const save = async () => {
    if (!form.name.trim()) return;
    const existing = editing ? menu.find(x => x.id === editing) : undefined;
    const payload = { ...existing, ...form, image: form.image || existing?.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800', available: existing?.available ?? true, rating: existing?.rating ?? 4.5, temperature: existing?.temperature ?? (form.category === 'Drinks' ? 'cold' as const : 'hot' as const), featured: existing?.featured ?? false, sortOrder: existing?.sortOrder ?? 999 };
    if (editing) {
      setMenu(m => m.map(x => x.id === editing ? { ...x, ...payload } : x));
      try { await api(`/api/menu/${editing}`, { method: 'PUT', body: JSON.stringify(payload) }); } catch {}
      setEditing(null);
    } else {
      const item: MenuItem = { id: Math.max(...menu.map(m => m.id)) + 1, ...payload };
      setMenu(m => [...m, item]);
      try { await api<MenuItem>('/api/menu', { method: 'POST', body: JSON.stringify(payload) }); } catch {}
    }
    setForm({ name: '', category: 'Burger', price: 200, description: '', image: '' });
  };

  const remove = async (id: number) => {
    setMenu(m => m.filter(x => x.id !== id));
    try { await api(`/api/menu/${id}`, { method: 'DELETE' }); } catch {}
  };

  return (
    <div className="page">
      <div className="page-head"><div><h2>🍽️ Menu Management</h2><p>Add, edit or remove dishes — changes appear in the 3D menu instantly.</p></div></div>
      <Card title={editing ? '✏️ Edit Dish' : '➕ Add New Dish'}>
        <div className="form-grid">
          <input className="input" placeholder="Dish name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
            {categories.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}
          </select>
          <input className="input" type="number" placeholder="Price" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} />
          <input className="input" placeholder="Photo URL (optional)" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} />
          <input className="input input-wide" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <button className="btn btn-primary" onClick={save}>{editing ? 'Save Changes' : 'Add Dish'}</button>
        </div>
      </Card>
      <div className="menu-grid">
        {menu.map(m => (
          <div key={m.id} className="mini-food">
            <img src={m.image} alt={m.name} />
            <div><b>{m.name}</b><p>{m.category} • ⭐ {m.rating}</p><b>{money(m.price, settings.currency)}</b></div>
            <div className="mini-actions">
              <button className="btn btn-sm" onClick={() => { setEditing(m.id); setForm({ name: m.name, category: m.category, price: m.price, description: m.description, image: m.image }); }}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={() => remove(m.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- INVENTORY ----------
export function InventoryPage() {
  const { settings } = useSettings();
  const [stock, setStock] = useState<StockItem[]>(seedStock);
  useEffect(() => { api<StockItem[]>('/api/inventory').then(setStock).catch(() => {}); }, []);
  const bump = async (s: StockItem, d: number) => {
    const next = { ...s, qty: Math.max(0, s.qty + d) };
    setStock(prev => prev.map(x => x.id === s.id ? next : x));
    try { await api(`/api/inventory/${s.id}`, { method: 'PATCH', body: JSON.stringify({ qty: next.qty }) }); } catch {}
  };
  return (
    <div className="page">
      <div className="page-head"><div><h2>📦 Inventory & Stock</h2><p>Keep ingredients stocked — low items are flagged automatically.</p></div></div>
      <Card title="Stock List">
        <table className="tbl">
          <thead><tr><th>Item</th><th>Quantity</th><th>Min Level</th><th>Cost / unit</th><th>Status</th><th>Adjust</th></tr></thead>
          <tbody>
            {stock.map(s => (
              <tr key={s.id}>
                <td>{s.name}</td><td>{s.qty} {s.unit}</td><td>{s.minQty} {s.unit}</td>
                <td>{money(s.cost, settings.currency)}</td>
                <td>{s.qty <= s.minQty ? <span className="pill danger">⚠ Low</span> : <span className="pill ok">OK</span>}</td>
                <td>
                  <button className="qty-btn" onClick={() => bump(s, -1)}>−</button>
                  <button className="qty-btn" onClick={() => bump(s, 1)}>+</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ---------- ORDERS + BILLING ----------
export function OrdersPage() {
  const { settings } = useSettings();
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  const [bill, setBill] = useState<Order | null>(null);
  useEffect(() => { api<Order[]>('/api/orders').then(setOrders).catch(() => {}); }, []);
  const revenue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  return (
    <div className="page">
      <div className="page-head"><div><h2>🧾 Orders & Billing</h2><p>All orders with invoices. Total collected today: <b>{money(revenue, settings.currency)}</b></p></div></div>
      <Card title="All Orders">
        <table className="tbl">
          <thead><tr><th>#</th><th>Customer</th><th>Table</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Bill</th></tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td>#{o.id}</td><td>{o.customer}</td><td>{o.table}</td>
                <td>{o.items.map(i => `${i.name} ×${i.qty}`).join(', ')}</td>
                <td>{money(o.total, settings.currency)}</td><td>{o.payment}</td>
                <td><StatusBadge status={o.status} /></td>
                <td><button className="btn btn-sm" onClick={() => setBill(o)}>🧾 Invoice</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {bill && (
        <Card title={`Invoice #INV-${bill.id}`}>
          <div className="invoice">
            <h3>{settings.restaurantName}</h3>
            <p>{settings.address} • {settings.phone}</p>
            <p>Customer: <b>{bill.customer}</b> • Table {bill.table} • {bill.time} • Payment: {bill.payment}</p>
            <table className="tbl">
              <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
              <tbody>
                {bill.items.map((i, k) => <tr key={k}><td>{i.name}</td><td>{i.qty}</td><td>{money(i.price, settings.currency)}</td><td>{money(i.price * i.qty, settings.currency)}</td></tr>)}
              </tbody>
            </table>
            <div className="order-total">Grand Total: <b>{money(bill.total, settings.currency)}</b></div>
            <p className="muted">Thank you for dining with us! 🙏</p>
            <button className="btn" onClick={() => window.print()}>🖨️ Print Invoice</button>
            <button className="btn" onClick={() => setBill(null)}>Close</button>
          </div>
        </Card>
      )}
    </div>
  );
}

// ---------- STAFF ----------
export function StaffPage() {
  const { settings } = useSettings();
  const [staff, setStaff] = useState<StaffMember[]>(seedStaff);
  const [form, setForm] = useState({ name: '', role: 'Waiter', phone: '', salary: 18000 });
  useEffect(() => { api<StaffMember[]>('/api/staff').then(setStaff).catch(() => {}); }, []);
  const add = async () => {
    if (!form.name.trim()) return;
    const m: StaffMember = { id: Math.max(...staff.map(s => s.id)) + 1, ordersToday: 0, rating: 5, ...form };
    setStaff(s => [...s, m]);
    try { await api<StaffMember>('/api/staff', { method: 'POST', body: JSON.stringify(form) }); } catch {}
    setForm({ name: '', role: 'Waiter', phone: '', salary: 18000 });
  };
  return (
    <div className="page">
      <div className="page-head"><div><h2>👥 Staff List</h2><p>Everyone who keeps the restaurant running.</p></div></div>
      <Card title="➕ Add Staff Member">
        <div className="form-grid">
          <input className="input" placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <select className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
            <option>Waiter</option><option>Chef</option><option>Cashier</option><option>Delivery Rider</option><option>Manager</option>
          </select>
          <input className="input" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <input className="input" type="number" placeholder="Monthly salary" value={form.salary} onChange={e => setForm({ ...form, salary: Number(e.target.value) })} />
          <button className="btn btn-primary" onClick={add}>Add Staff</button>
        </div>
      </Card>
      <Card title="Staff">
        <table className="tbl">
          <thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Salary</th><th>Orders Today</th><th>Rating</th></tr></thead>
          <tbody>
            {staff.map(s => <tr key={s.id}><td>{s.name}</td><td>{s.role}</td><td>{s.phone}</td><td>{money(s.salary, settings.currency)}</td><td>{s.ordersToday}</td><td>⭐ {s.rating}</td></tr>)}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ---------- RESELLERS ----------
export function ResellersPage() {
  const { settings } = useSettings();
  const [list, setList] = useState<Reseller[]>(seedResellers);
  const [form, setForm] = useState({ name: '', area: '', commission: 10, phone: '' });
  useEffect(() => { api<Reseller[]>('/api/resellers').then(setList).catch(() => {}); }, []);
  const add = async () => {
    if (!form.name.trim()) return;
    const r: Reseller = { id: Math.max(...list.map(x => x.id)) + 1, sales: 0, orders: 0, ...form };
    setList(l => [...l, r]);
    try { await api<Reseller>('/api/resellers', { method: 'POST', body: JSON.stringify(form) }); } catch {}
    setForm({ name: '', area: '', commission: 10, phone: '' });
  };
  const remove = async (id: number) => {
    setList(l => l.filter(x => x.id !== id));
    try { await api(`/api/resellers/${id}`, { method: 'DELETE' }); } catch {}
  };
  const totalSales = list.reduce((s, r) => s + r.sales, 0);
  const totalCommission = list.reduce((s, r) => s + Math.round(r.sales * r.commission / 100), 0);
  return (
    <div className="page">
      <div className="page-head"><div><h2>🤝 Reseller Section</h2><p>Partners who sell for you — total reseller sales <b>{money(totalSales, settings.currency)}</b>, commission payable <b>{money(totalCommission, settings.currency)}</b>.</p></div></div>
      <Card title="➕ Add Reseller">
        <div className="form-grid">
          <input className="input" placeholder="Reseller / partner name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Assigned area (e.g. Mirpur)" value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} />
          <input className="input" type="number" placeholder="Commission %" value={form.commission} onChange={e => setForm({ ...form, commission: Number(e.target.value) })} />
          <input className="input" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <button className="btn btn-primary" onClick={add}>Add Reseller</button>
        </div>
      </Card>
      <Card title="All Resellers">
        <table className="tbl">
          <thead><tr><th>Name</th><th>Area</th><th>Commission</th><th>Orders</th><th>Sales</th><th>Commission Due</th><th></th></tr></thead>
          <tbody>
            {list.map(r => (
              <tr key={r.id}>
                <td>{r.name}</td><td>{r.area}</td><td>{r.commission}%</td><td>{r.orders}</td>
                <td>{money(r.sales, settings.currency)}</td><td>{money(Math.round(r.sales * r.commission / 100), settings.currency)}</td>
                <td><button className="btn btn-sm btn-danger" onClick={() => remove(r.id)}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ---------- SETTINGS ----------
export function SettingsPage() {
  const { settings, update, reset } = useSettings();
  const [saved, setSaved] = useState(false);
  const field = (label: string, key: keyof typeof settings, type = 'text') => (
    <label className="field">
      <span>{label}</span>
      <input className="input" type={type} value={settings[key]} onChange={e => update({ [key]: e.target.value } as any)} />
    </label>
  );
  return (
    <div className="page">
      <div className="page-head"><div><h2>⚙️ Customize Your Restaurant</h2><p>Everything here changes the whole website instantly — saved in your browser automatically.</p></div></div>
      <Card title="🏪 Restaurant Identity">
        <div className="form-grid">
          {field('Restaurant Name', 'restaurantName')}
          {field('Logo Text', 'logoText')}
          {field('Tagline', 'tagline')}
          {field('Currency Symbol', 'currency')}
          {field('Address', 'address')}
          {field('Phone', 'phone')}
          {field('Opening Hours', 'hours')}
          {field('Hero Image URL', 'heroImage')}
          {field('Google Maps Search / Coordinates', 'mapQuery')}
          {field('Custom Google Maps URL (optional)', 'googleMapsUrl')}
        </div>
        <label className="field"><span>About</span>
          <textarea className="input" rows={3} value={settings.about} onChange={e => update({ about: e.target.value })} />
        </label>
      </Card>
      <Card title="🎨 Theme Colors">
        <div className="form-grid">
          <label className="field"><span>Primary Color</span>
            <input type="color" value={settings.primaryColor} onChange={e => update({ primaryColor: e.target.value })} />
            <code>{settings.primaryColor}</code>
          </label>
          <label className="field"><span>Accent Color</span>
            <input type="color" value={settings.accentColor} onChange={e => update({ accentColor: e.target.value })} />
            <code>{settings.accentColor}</code>
          </label>
        </div>
        <div className="preview" style={{ background: settings.primaryColor }}>
          Preview — this is your primary color <span style={{ background: settings.accentColor, padding: '2px 10px', borderRadius: 20 }}>accent</span>
        </div>
        <div className="btn-row">
          <button className="btn btn-primary" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}>💾 Save Settings</button>
          <button className="btn" onClick={reset}>↩ Reset to Default</button>
          {saved && <span className="success">✅ Saved! The whole site updated.</span>}
        </div>
      </Card>
    </div>
  );
}

// ---------- PROFILE / ABOUT ----------
export function ProfilePage() {
  const { settings } = useSettings();
  const photos = [
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
    'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800',
    'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=800',
    'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800',
  ];
  return (
    <div className="page">
      <div className="hero" style={{ backgroundImage: `linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)), url(${settings.heroImage})` }}>
        <h1>{settings.restaurantName}</h1><p>{settings.tagline}</p>
      </div>
      <div className="grid-2">
        <Card title="ℹ️ About Us"><p>{settings.about}</p>
          <p>📍 {settings.address}</p><p>📞 {settings.phone}</p><p>🕐 {settings.hours}</p>
          <p><a href={settings.googleMapsUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(settings.mapQuery || settings.address)}`} target="_blank" rel="noreferrer">🧭 Open in Google Maps</a></p>
          <p className="muted">Edit all of this from the Settings page — the owner can change photos, text and contact details anytime.</p>
        </Card>
        <Card title="⭐ Why People Love Us">
          <p>✅ Fresh ingredients every morning</p>
          <p>✅ 15-minute average serving time</p>
          <p>✅ Family-friendly seating for 60 guests</p>
          <p>✅ Home delivery within 45 minutes</p>
          <p>✅ 4.8★ average rating from 2,300+ reviews</p>
        </Card>
      </div>
      <Card title="📸 Restaurant Photos">
        <div className="photo-grid">
          {photos.map((p, i) => <img key={i} src={p} alt={`Restaurant ${i + 1}`} loading="lazy" />)}
        </div>
      </Card>
    </div>
  );
}
