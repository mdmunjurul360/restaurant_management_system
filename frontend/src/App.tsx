import { useEffect, useState } from 'react';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { AdminDashboard, OwnerDashboard, StaffDashboard } from './pages/dashboards';
import { CustomerView } from './pages/customer';
import { InventoryPage, ManageMenu, OrdersPage, ProfilePage, ResellersPage, SettingsPage, StaffPage } from './pages/manage';

type Role = 'admin' | 'owner' | 'staff' | 'customer';

const ROLES: { id: Role; label: string; icon: string; desc: string }[] = [
  { id: 'admin', label: 'Admin / Developer', icon: '🛠️', desc: 'Full control — settings, users, menu, staff, resellers, system' },
  { id: 'owner', label: 'Owner', icon: '👑', desc: 'View-only — profit/loss, sales, orders, stock & revenue' },
  { id: 'staff', label: 'Employee / Staff', icon: '🧑‍🍳', desc: 'Orders, table status, seat bookings & stock' },
  { id: 'customer', label: 'Customer', icon: '🍽️', desc: 'Browse 3D menu, order food & book a seat' },
];

function Footer() {
  return <footer className="site-footer">Restaurant Management System © Munjurul</footer>;
}

function Shell() {
  const { settings } = useSettings();
  const [role, setRole] = useState<Role | null>(null);
  const [page, setPage] = useState('dashboard');
  const [slideOpen, setSlideOpen] = useState(false);

  useEffect(() => {
    if (!slideOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSlideOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [slideOpen]);

  const chooseRole = (next: Role) => {
    setRole(next);
    setPage(next === 'customer' ? 'customer' : 'dashboard');
    setSlideOpen(false);
  };

  if (!role) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="login-logo">{settings.logoText}</div>
          <h1>{settings.restaurantName}</h1>
          <p className="login-tag">{settings.tagline}</p>
          <p className="muted">Restaurant Management System — choose your role to enter (demo, no password needed):</p>
          <div className="role-grid">
            {ROLES.map(r => (
              <button key={r.id} className="role-card" onClick={() => chooseRole(r.id)}>
                <span className="role-icon">{r.icon}</span>
                <b>{r.label}</b>
                <span>{r.desc}</span>
              </button>
            ))}
          </div>
          <p className="muted small">Backend: Node.js + TypeScript (Express) • Frontend: React + TypeScript • Demo data included</p>
          <Footer />
        </div>
      </div>
    );
  }

  const nav: { id: string; label: string; roles: Role[] }[] = [
    { id: 'dashboard', label: '📊 Dashboard', roles: ['admin', 'owner', 'staff'] },
    { id: 'customer', label: '🍽️ Customer View / 3D Menu', roles: ['admin', 'owner', 'staff', 'customer'] },
    { id: 'menu', label: '🍔 Menu Management', roles: ['admin'] },
    { id: 'orders', label: '🧾 Orders & Billing', roles: ['admin', 'owner', 'staff'] },
    { id: 'inventory', label: '📦 Inventory', roles: ['admin', 'owner', 'staff'] },
    { id: 'staff', label: '👥 Staff', roles: ['admin', 'owner'] },
    { id: 'resellers', label: '🤝 Resellers', roles: ['admin', 'owner'] },
    { id: 'profile', label: '📸 Restaurant Profile', roles: ['admin', 'owner', 'staff', 'customer'] },
    { id: 'settings', label: '⚙️ Settings', roles: ['admin'] },
  ];
  const visibleNav = nav.filter(n => n.roles.includes(role));
  const currentPage = visibleNav.some(n => n.id === page) ? page : (role === 'customer' ? 'customer' : 'dashboard');
  const currentRole = ROLES.find(r => r.id === role);

  return (
    <div className="app" style={{ ['--primary' as string]: settings.primaryColor, ['--accent' as string]: settings.accentColor }}>
      <button className="slide-toggle" type="button" aria-label="Open menu and switch profile or role" aria-expanded={slideOpen} onClick={() => setSlideOpen(true)}>
        <span aria-hidden="true">☰</span><span>Menu</span><small>Switch Profile / Role</small>
      </button>

      {slideOpen && <button className="slide-backdrop" type="button" aria-label="Close menu" onClick={() => setSlideOpen(false)} />}
      <aside className={`left-slide ${slideOpen ? 'open' : ''}`} aria-hidden={!slideOpen}>
        <div className="slide-head">
          <div>
            <div className="brand">{settings.logoText}</div>
            <div className="role-pill">{currentRole?.icon} {currentRole?.label}</div>
          </div>
          <button className="slide-close" type="button" aria-label="Close menu" onClick={() => setSlideOpen(false)}>×</button>
        </div>

        <h3 className="slide-title">Switch Profile</h3>
        <div className="slide-roles">
          {ROLES.map(r => (
            <button key={r.id} type="button" className={role === r.id ? 'slide-role active' : 'slide-role'} onClick={() => chooseRole(r.id)}>
              <span>{r.icon}</span><span><b>{r.label}</b><small>{r.desc}</small></span>
            </button>
          ))}
        </div>

        <h3 className="slide-title">Go To</h3>
        <nav className="slide-nav">
          {visibleNav.map(n => (
            <button key={n.id} type="button" className={currentPage === n.id ? 'nav-btn active' : 'nav-btn'} onClick={() => { setPage(n.id); setSlideOpen(false); }}>{n.label}</button>
          ))}
        </nav>
      </aside>

      <main className="main">
        {currentPage === 'dashboard' && role === 'admin' && <AdminDashboard go={setPage} />}
        {currentPage === 'dashboard' && role === 'owner' && <OwnerDashboard />}
        {currentPage === 'dashboard' && role === 'staff' && <StaffDashboard />}
        {currentPage === 'customer' && <CustomerView />}
        {currentPage === 'menu' && <ManageMenu />}
        {currentPage === 'orders' && <OrdersPage />}
        {currentPage === 'inventory' && <InventoryPage />}
        {currentPage === 'staff' && <StaffPage />}
        {currentPage === 'resellers' && <ResellersPage />}
        {currentPage === 'profile' && <ProfilePage />}
        {currentPage === 'settings' && <SettingsPage />}
        <Footer />
      </main>
    </div>
  );
}

export default function App() {
  return <SettingsProvider><Shell /></SettingsProvider>;
}
