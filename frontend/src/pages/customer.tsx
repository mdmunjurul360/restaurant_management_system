import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type SyntheticEvent } from 'react';
import { api, categories, money, seedBookings, seedMenu, seedOrders, seedReviews, type Booking, type MenuItem, type Order, type OrderItem, type Review } from '../data/seed';
import { useSettings } from '../context/SettingsContext';
import { Card, StatusBadge } from '../components/ui';

// Realistic steam: a canvas particle system, not CSS lines/shapes.
// Dozens of soft, irregular vapour puffs are born over the dish, rise,
// curl sideways with turbulence, expand, thin out and disappear.
function makeSteamSprite() {
  const sprite = document.createElement('canvas');
  sprite.width = 192; sprite.height = 192;
  const c = sprite.getContext('2d');
  if (!c) return sprite;
  // Several offset soft lobes make one irregular cloud, never a clean ellipse/line.
  const lobes: Array<[number, number, number, number]> = [
    [96, 104, 74, 0.85], [66, 92, 52, 0.65], [126, 88, 56, 0.62],
    [82, 126, 58, 0.55], [116, 124, 50, 0.52], [96, 70, 44, 0.46],
  ];
  for (const [x, y, r, a] of lobes) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(0.45, `rgba(255,255,255,${a * 0.45})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
  return sprite;
}

function RealSteam({ strong = false }: { strong?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprite = makeSteamSprite();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0, height = 0, raf = 0, last = performance.now(), spawnDebt = 0;
    type Puff = { x:number; y:number; vx:number; vy:number; r:number; age:number; life:number; seed:number; rot:number; vr:number; alpha:number };
    const puffs: Puff[] = [];
    const rand = (min:number, max:number) => min + Math.random() * (max - min);
    // Bell-shaped spread so vapour is densest over the centre of the dish.
    const centreSpread = () => (Math.random() + Math.random() + Math.random()) / 3;

    const spawn = (prewarm = false): Puff => {
      const scale = Math.max(0.72, height / 540);
      const life = rand(2.7, 4.4);
      const puff: Puff = {
        x: width * (0.2 + centreSpread() * 0.6),
        y: height * rand(0.5, 0.64),
        vx: rand(-7, 7) * scale,
        vy: -rand(52, 86) * scale * (strong ? 1.18 : 1),
        r: rand(20, 46) * scale * (strong ? 1.18 : 1),
        age: 0, life, seed: rand(0, Math.PI * 2),
        rot: rand(0, Math.PI * 2), vr: rand(-0.35, 0.35),
        alpha: rand(0.09, 0.16) * (strong ? 1.3 : 1),
      };
      if (prewarm) {
        puff.age = Math.random() * life * 0.92;
        puff.y += puff.vy * puff.age;
        puff.x += Math.sin(puff.seed + puff.age * 1.7) * 22 * scale;
        puff.r *= 1 + puff.age * 0.42;
      }
      return puff;
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width); height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!puffs.length) {
        const count = reduced ? 24 : (strong ? 88 : 72);
        for (let i = 0; i < count; i++) puffs.push(spawn(true));
      }
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(parent);

    const tick = (now:number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'screen';

      spawnDebt += dt * (reduced ? 7 : (strong ? 24 : 19));
      while (spawnDebt >= 1) { puffs.push(spawn()); spawnDebt -= 1; }

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.age += dt;
        if (p.age >= p.life || p.y < -p.r * 2) { puffs.splice(i, 1); continue; }
        const t = p.age / p.life;
        // Curling turbulence: sideways sway grows as the vapour rises and cools.
        
        p.x += p.vx * dt + Math.sin(now / 700 + p.seed) * dt * (6 + t * 16);
        p.y += p.vy * dt * (1 - t * 0.28);
        p.r += dt * (16 + t * 24);
        p.rot += p.vr * dt;
        const fade = Math.sin(Math.PI * Math.min(1, t)) ** 0.95;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha * fade;
        const w = p.r * 2.25, h = p.r * 1.72;
        ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); observer.disconnect(); };
  }, [strong]);

  return <canvas ref={canvasRef} className="steam-canvas" aria-hidden="true" />;
}
// Cold drinks: no droplet/splatter overlay (removed per owner feedback).
export const FALLBACK_FOOD_IMAGE = '/menu/55.jpg';
function handleImageError(e: SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.src !== FALLBACK_FOOD_IMAGE) img.src = FALLBACK_FOOD_IMAGE;
}

function FoodOverlay({ item, currency, onClose, onAdd }: { item: MenuItem; currency: string; onClose: () => void; onAdd: (m: MenuItem) => void }) {
  const cold = item.temperature === 'cold';
  const steak = item.category === 'Premium Steak';
  useEffect(() => {
    if (!steak) return;
    let ctx: AudioContext | null = null;
    try {
      const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtor) return;
      ctx = new AudioCtor();
      const duration = 1.35;
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const source = ctx.createBufferSource(); source.buffer = buffer;
      const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 5200; filter.Q.value = 0.7;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      source.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      source.start(); source.stop(ctx.currentTime + duration);
    } catch { /* Audio is optional; never block the overlay. */ }
    return () => { ctx?.close().catch(() => {}); };
  }, [steak]);
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  return (
    <div className="food-overlay" role="dialog" aria-modal="true" aria-label={`${item.name} details`} onClick={onClose}>
      <div className="food-modal" onClick={e => e.stopPropagation()}>
        <button className="food-modal-close" type="button" aria-label="Close food details" onClick={onClose}>×</button>
        <div className={`food-stage ${cold ? 'is-cold' : 'is-hot'} ${steak ? 'is-steak' : ''}`}>
          {!cold && item.temperature !== 'room' && <RealSteam strong={steak} />}
          <img className="food-stage-img" src={item.image} alt={item.name} onError={handleImageError} />
          <span className="food-stage-badge">{cold ? '❄️ Fresh from the Fridge' : steak ? '🔥 Sizzling from the Oven' : item.temperature === 'room' ? '✨ Fresh' : '🔥 Hot from the Stove'}</span>
        </div>
        <div className="food-modal-body">
          <div className="food-modal-meta"><span>{item.category}</span><span>⭐ {item.rating}</span>{item.featured && <span>👑 Premium Pick</span>}</div>
          <h3>{item.name}</h3>
          <p>{item.description}</p>
          <div className="food-modal-actions">
            <b>{money(item.price, currency)}</b>
            <button className="btn btn-primary" type="button" disabled={!item.available} onClick={() => onAdd(item)}>
              {item.available ? '🛒 Add to Cart' : 'Sold Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuGrid({ items, currency, onAdd, onOpen }: { items: MenuItem[]; currency: string; onAdd: (m: MenuItem) => void; onOpen: (m: MenuItem) => void }) {
  const openOnKey = (e: KeyboardEvent, item: MenuItem) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(item); }
  };
  if (!items.length) return <p className="muted menu-empty">No dishes in this category yet.</p>;
  return (
    <div className="customer-menu-grid">
      {items.map(m => (
        <article key={m.id} className="food-card-3d menu-card" role="button" tabIndex={0} aria-label={`View ${m.name}`} onClick={() => onOpen(m)} onKeyDown={e => openOnKey(e, m)}>
          <div className="food-img-wrap">
            <img src={m.image} alt={m.name} loading="lazy" onError={handleImageError} />
            {m.featured && <span className="featured-badge">👑 Premium</span>}
            <span className="food-price">{money(m.price, currency)}</span>
          </div>
          <div className="food-body">
            <h4>{m.name}</h4>
            <p>{m.description}</p>
            <div className="food-foot">
              <span>⭐ {m.rating} • {m.category}</span>
              <button className="btn btn-primary btn-sm" type="button" disabled={!m.available} onClick={e => { e.stopPropagation(); onAdd(m); }}>
                {m.available ? '🛒 Add' : 'Sold Out'}
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function CustomerView() {
  const { settings } = useSettings();
  const [menu, setMenu] = useState<MenuItem[]>(seedMenu);
  const [cat, setCat] = useState('All');
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [table, setTable] = useState(5);
  const [name, setName] = useState('');
  const [placed, setPlaced] = useState<Order | null>(null);
  const [myOrders, setMyOrders] = useState<Order[]>(seedOrders);
  const [notice, setNotice] = useState('');
  const [bookings, setBookings] = useState<Booking[]>(seedBookings);
  const [bk, setBk] = useState({ name: '', phone: '', table: 4, date: '2026-12-08', time: '7:00 PM', guests: 2, note: '' });
  const [bkDone, setBkDone] = useState<Booking | null>(null);
  const [reviews, setReviews] = useState<Review[]>(seedReviews);
  const [reviewForm, setReviewForm] = useState({ name: '', rating: 5, comment: '' });
  const [reviewNotice, setReviewNotice] = useState('');

  const bookSeat = async () => {
    if (!bk.name.trim()) return setNotice('Please enter your name to book a seat.');
    const booking: Booking = { id: Math.floor(100 + Math.random() * 900), ...bk, name: bk.name.trim() };
    try {
      const saved = await api<Booking>('/api/bookings', { method: 'POST', body: JSON.stringify(bk) });
      setBkDone(saved); setBookings(prev => [saved, ...prev]);
    } catch {
      setBkDone(booking); setBookings(prev => [booking, ...prev]);
    }
  };

  useEffect(() => {
    api<MenuItem[]>('/api/menu').then(data => { if (Array.isArray(data) && data.length) setMenu(data); }).catch(() => {});
    api<Order[]>('/api/orders').then(setMyOrders).catch(() => {});
    api<Review[]>('/api/reviews').then(data => { if (Array.isArray(data) && data.length) setReviews(data); }).catch(() => {});
  }, []);

  const sortedMenu = useMemo(() => [...menu].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999) || Number(b.featured) - Number(a.featured) || a.id - b.id), [menu]);
  const filtered = useMemo(() => cat === 'All' ? sortedMenu : sortedMenu.filter(m => m.category === cat), [cat, sortedMenu]);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const averageRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '0.0';
  const mapQuery = settings.mapQuery || settings.address;
  const directionsUrl = settings.googleMapsUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`;
  const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;

  const add = (m: MenuItem) => {
    setCart(c => {
      const ex = c.find(i => i.menuId === m.id);
      if (ex) return c.map(i => i.menuId === m.id ? { ...i, qty: i.qty + 1 } : i);
      return [...c, { menuId: m.id, name: m.name, qty: 1, price: m.price }];
    });
  };
  const changeQty = (id: number, d: number) => {
    setCart(c => c.map(i => i.menuId === id ? { ...i, qty: i.qty + d } : i).filter(i => i.qty > 0));
  };

  const placeOrder = async () => {
    if (!cart.length) return setNotice('Your cart is empty — add something tasty first! 🍔');
    if (!name.trim()) return setNotice('Please enter your name so the waiter can find you.');
    const order: Order = {
      id: Math.floor(1000 + Math.random() * 9000), table, customer: name.trim(), items: cart,
      total: cartTotal, status: 'new', time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      staff: 'Karim', payment: 'cash',
    };
    try {
      const saved = await api<Order>('/api/orders', { method: 'POST', body: JSON.stringify({ table, customer: name.trim(), items: cart, payment: 'cash' }) });
      setPlaced(saved); setMyOrders(prev => [saved, ...prev]);
    } catch {
      setPlaced(order); setMyOrders(prev => [order, ...prev]);
    }
    setCart([]); setNotice('');
  };

  const submitReview = async () => {
    const cleanName = reviewForm.name.trim();
    const cleanComment = reviewForm.comment.trim();
    if (!cleanName || !cleanComment || reviewForm.rating < 1 || reviewForm.rating > 5) {
      return setReviewNotice('Please add your name, choose a star rating, and write a short review.');
    }
    const local: Review = { id: Date.now(), name: cleanName, rating: reviewForm.rating, comment: cleanComment, createdAt: new Date().toISOString() };
    try {
      const saved = await api<Review>('/api/reviews', { method: 'POST', body: JSON.stringify({ name: cleanName, rating: reviewForm.rating, comment: cleanComment }) });
      setReviews(prev => [saved, ...prev]);
    } catch {
      setReviews(prev => [local, ...prev]);
    }
    setReviewForm({ name: '', rating: 5, comment: '' });
    setReviewNotice('Thank you! Your review has been added.');
  };

  return (
    <div className="page customer-page">
      <div className="hero" style={{ backgroundImage: `linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)), url(${settings.heroImage})` }}>
        <h1>{settings.restaurantName}</h1>
        <p>{settings.tagline}</p>
        <p className="hero-sub">📍 {settings.address} • 🕐 {settings.hours} • 📞 {settings.phone}</p>
        <div className="hero-badges"><span>👑 Premium Steaks</span><span>🍛 Deshi Favourites</span><span>🥤 Ice-Cold Juices</span><span>⭐ {averageRating} Customer Rating</span></div>
      </div>

      <div className="menu-heading">
        <div><h2 className="section-title">🍽️ Our Menu</h2><p className="muted">Tap any dish to see it come forward in 3D — hot dishes steam, cold drinks come fresh from the fridge.</p></div>
        <span className="menu-count">{filtered.length} items</span>
      </div>
      <div className="filter-row">
        {categories.map(c => (
          <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <MenuGrid items={filtered} currency={settings.currency} onAdd={add} onOpen={setSelected} />
      {selected && <FoodOverlay item={selected} currency={settings.currency} onClose={() => setSelected(null)} onAdd={add} />}

      <div className="grid-2">
        <Card title="🛒 Your Cart">
          {cart.length === 0 ? <p className="muted">Your cart is empty. Tap "Add" on any dish above.</p> : (
            <>
              {cart.map(i => (
                <div key={i.menuId} className="list-row">
                  <span className="grow">{i.name}</span>
                  <button className="qty-btn" onClick={() => changeQty(i.menuId, -1)}>−</button>
                  <b>{i.qty}</b>
                  <button className="qty-btn" onClick={() => changeQty(i.menuId, 1)}>+</button>
                  <b>{money(i.price * i.qty, settings.currency)}</b>
                </div>
              ))}
              <div className="order-total">Total: <b>{money(cartTotal, settings.currency)}</b></div>
              <div className="form-row">
                <input className="input" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
                <label>Table <input className="input input-sm" type="number" min={1} max={20} value={table} onChange={e => setTable(Number(e.target.value))} /></label>
              </div>
              <button className="btn btn-primary btn-block" onClick={placeOrder}>✅ Place Order — {money(cartTotal, settings.currency)}</button>
              {notice && <p className="notice">{notice}</p>}
              {placed && (
                <div className="success-box">
                  🎉 Order #{placed.id} placed! Status: <StatusBadge status={placed.status} /> — the kitchen is on it.
                </div>
              )}
            </>
          )}
        </Card>

        <Card title="🔍 Track Your Orders">
          {myOrders.slice(0, 5).map(o => (
            <div key={o.id} className="list-row">
              <span className="grow">#{o.id} — {o.customer} (Table {o.table})</span>
              <span className="muted">{money(o.total, settings.currency)}</span>
              <StatusBadge status={o.status} />
            </div>
          ))}
          <p className="muted">Live status: New → Preparing → Ready → Served.</p>
        </Card>
      </div>

      <Card title="🪑 Book a Seat in Advance — “আমি আজকে এই সিটে বসবো”">
        <p className="muted">Reserve your table before you arrive — pick a date, time and table, and it will be waiting for you.</p>
        <div className="form-grid">
          <input className="input" placeholder="Your name" value={bk.name} onChange={e => setBk({ ...bk, name: e.target.value })} />
          <input className="input" placeholder="Phone" value={bk.phone} onChange={e => setBk({ ...bk, phone: e.target.value })} />
          <label className="field"><span>Table</span>
            <select className="input" value={bk.table} onChange={e => setBk({ ...bk, table: Number(e.target.value) })}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => <option key={t} value={t}>Table {t}</option>)}
            </select>
          </label>
          <input className="input" type="date" value={bk.date} onChange={e => setBk({ ...bk, date: e.target.value })} />
          <input className="input" placeholder="Time (e.g. 7:00 PM)" value={bk.time} onChange={e => setBk({ ...bk, time: e.target.value })} />
          <label className="field"><span>Guests</span>
            <input className="input" type="number" min={1} max={12} value={bk.guests} onChange={e => setBk({ ...bk, guests: Number(e.target.value) })} />
          </label>
          <input className="input input-wide" placeholder="Note (birthday, family dinner…)" value={bk.note} onChange={e => setBk({ ...bk, note: e.target.value })} />
          <button className="btn btn-primary" onClick={bookSeat}>📅 Book My Seat</button>
        </div>
        {bkDone && <div className="success-box">🎉 Seat booked! Table {bkDone.table} on {bkDone.date} at {bkDone.time} for {bkDone.guests} guests — see you then, {bkDone.name}! 🙏</div>}
        {notice && <p className="notice">{notice}</p>}
        <h4>Upcoming bookings</h4>
        {bookings.slice(0, 4).map(b => (
          <div key={b.id} className="list-row"><span className="grow">🪑 Table {b.table} — {b.name} ({b.guests} guests)</span><span className="muted">{b.date} • {b.time}</span></div>
        ))}
      </Card>

      <section className="location-card">
        <div className="location-copy">
          <span className="location-eyebrow">📍 Find Us</span>
          <h2>Visit {settings.restaurantName}</h2>
          <p className="location-address">{settings.address}</p>
          <p className="muted">🕐 {settings.hours}<br />📞 {settings.phone}</p>
          <a className="btn btn-primary location-btn" href={directionsUrl} target="_blank" rel="noreferrer">🧭 Open in Google Maps & Get Directions</a>
        </div>
        <a className="map-preview" href={directionsUrl} target="_blank" rel="noreferrer" aria-label={`Open directions to ${settings.restaurantName} in Google Maps`}>
          <iframe title={`Map to ${settings.restaurantName}`} src={embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <span>Tap map for directions ↗</span>
        </a>
      </section>

      <section className="reviews-section">
        <div className="reviews-head">
          <div><h2 className="section-title">⭐ Customer Reviews</h2><p className="muted">Real words from our guests — share your own experience.</p></div>
          <div className="review-average"><b>{averageRating}</b><span>{'★'.repeat(Math.round(Number(averageRating)))}</span><small>{reviews.length} reviews</small></div>
        </div>
        <div className="reviews-layout">
          <div className="review-form card">
            <h3>Write a Review</h3>
            <input className="input" placeholder="Your name" value={reviewForm.name} onChange={e => setReviewForm({ ...reviewForm, name: e.target.value })} />
            <div className="star-picker" aria-label="Choose star rating">
              {[1, 2, 3, 4, 5].map(star => (
                <button key={star} type="button" className={star <= reviewForm.rating ? 'star active' : 'star'} aria-label={`${star} star`} onClick={() => setReviewForm({ ...reviewForm, rating: star })}>★</button>
              ))}
              <span>{reviewForm.rating}/5</span>
            </div>
            <textarea className="input" rows={4} placeholder="How was the food, service and atmosphere?" value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} />
            <button className="btn btn-primary btn-block" type="button" onClick={submitReview}>Submit Review</button>
            {reviewNotice && <p className="notice">{reviewNotice}</p>}
          </div>
          <div className="review-list">
            {reviews.slice(0, 8).map(r => (
              <article key={r.id} className="review-card">
                <div className="review-top"><span className="review-avatar">{r.name.trim().charAt(0).toUpperCase() || 'G'}</span><div><b>{r.name}</b><div className="review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div></div><time>{new Date(r.createdAt).toLocaleDateString()}</time></div>
                <p>{r.comment}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
