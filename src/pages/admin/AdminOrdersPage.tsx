import { useEffect, useState, useCallback } from 'react';
import {
  Search, X, Plus, Minus, UtensilsCrossed, Wine, CheckCircle,
  Truck, Coffee, ChevronDown, Receipt, Users, TrendingUp, Flame, Star
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Location { id: string; name: string; }
interface Table { id: string; table_number: string; section: string; capacity: number; }
interface MemberResult { id: string; name: string; email: string; tier: string; }
interface CatalogItem { id: string; name: string; price: number; category: string; type: 'food' | 'drink'; is_best_seller: boolean; is_chef_special: boolean; }
interface CartItem { catalog_id: string; name: string; price: number; category: string; type: 'food' | 'drink'; qty: number; notes: string; }

interface OrderRow {
  id: string;
  guest_name: string;
  member_name?: string;
  member_tier?: string;
  location_name?: string;
  table_number: string;
  service_type: string;
  order_type: string;
  status: string;
  discount_pct: number;
  total_amount: number;
  items: string[];
  covers: number;
  created_at: string;
}

const SERVICE_TYPES = [
  { key: 'dine_in', label: 'Dine-in', icon: UtensilsCrossed },
  { key: 'bar', label: 'Bar', icon: Wine },
  { key: 'takeaway', label: 'Takeaway', icon: Coffee },
  { key: 'delivery', label: 'Delivery', icon: Truck },
] as const;

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  open: { label: 'Open', color: 'text-sky-400', bg: 'bg-sky-400/10 border-sky-400/30', dot: 'bg-sky-400' },
  in_progress: { label: 'In Progress', color: 'text-amber', bg: 'bg-amber/10 border-amber/30', dot: 'bg-amber animate-pulse' },
  completed: { label: 'Completed', color: 'text-agave', bg: 'bg-agave/10 border-agave/30', dot: 'bg-agave' },
  voided: { label: 'Voided', color: 'text-red-400', bg: 'bg-red-400/8 border-red-400/20', dot: 'bg-red-400' },
};

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function AdminOrdersPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [serviceType, setServiceType] = useState<'dine_in' | 'bar' | 'takeaway' | 'delivery'>('dine_in');
  const [locationId, setLocationId] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [covers, setCovers] = useState(2);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberResults, setMemberResults] = useState<MemberResult[]>([]);
  const [selectedMember, setSelectedMember] = useState<MemberResult | null>(null);
  const [guestName, setGuestName] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [itemSearch, setItemSearch] = useState('');
  const [catalogTab, setCatalogTab] = useState<'food' | 'drink'>('food');
  const [orderType, setOrderType] = useState<'regular' | 'special' | 'member_discount'>('regular');
  const [discountPct, setDiscountPct] = useState(0);
  const [discountReason, setDiscountReason] = useState('');
  const [notes, setNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'in_progress' | 'completed'>('all');

  const fetchAll = useCallback(async () => {
    const [
      { data: locs },
      { data: tbls },
      { data: menuItems },
      { data: drinkItems },
      { data: ordersData },
      { data: membersData },
    ] = await Promise.all([
      supabase.from('locations').select('id, name'),
      supabase.from('restaurant_tables').select('id, table_number, section, capacity').order('section').order('table_number'),
      supabase.from('menu_items').select('id, name, price, category, is_best_seller, is_chef_special').eq('is_active', true).order('display_order'),
      supabase.from('drink_items').select('id, name, price, category, is_best_seller').eq('is_active', true).order('display_order'),
      supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('members').select('id, name, tier'),
    ]);

    setLocations(locs ?? []);
    setTables(tbls ?? []);

    const combined: CatalogItem[] = [
      ...(menuItems ?? []).map(m => ({
        id: m.id, name: m.name, price: m.price, category: m.category,
        type: 'food' as const, is_best_seller: m.is_best_seller, is_chef_special: m.is_chef_special
      })),
      ...(drinkItems ?? []).map(d => ({
        id: d.id, name: d.name, price: d.price, category: d.category,
        type: 'drink' as const, is_best_seller: d.is_best_seller, is_chef_special: false
      })),
    ];
    setCatalog(combined);

    const memberMap = Object.fromEntries((membersData ?? []).map(m => [m.id, m]));
    const locMap = Object.fromEntries((locs ?? []).map(l => [l.id, l.name]));
    setOrders((ordersData ?? []).map(o => ({
      id: o.id,
      guest_name: o.guest_name,
      member_name: o.member_id ? memberMap[o.member_id]?.name : undefined,
      member_tier: o.member_id ? memberMap[o.member_id]?.tier : undefined,
      location_name: o.location_id ? locMap[o.location_id] : undefined,
      table_number: o.table_number ?? '',
      service_type: o.service_type ?? 'dine_in',
      order_type: o.order_type ?? 'regular',
      status: o.status ?? 'completed',
      discount_pct: o.discount_pct ?? 0,
      total_amount: o.total_amount ?? 0,
      items: o.items ?? [],
      covers: o.covers ?? 1,
      created_at: o.created_at,
    })));
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    if (!memberSearch.trim()) { setMemberResults([]); return; }
    const t = setTimeout(async () => {
      const { data } = await supabase.from('members')
        .select('id, name, email, tier')
        .or(`name.ilike.%${memberSearch}%,email.ilike.%${memberSearch}%`)
        .limit(6);
      setMemberResults(data ?? []);
    }, 250);
    return () => clearTimeout(t);
  }, [memberSearch]);

  const addToCart = (item: CatalogItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.catalog_id === item.id);
      if (existing) return prev.map(c => c.catalog_id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { catalog_id: item.id, name: item.name, price: item.price, category: item.category, type: item.type, qty: 1, notes: '' }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(c => c.catalog_id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c).filter(c => c.qty > 0));
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  const discountedTotal = discountPct > 0 ? cartTotal * (1 - discountPct / 100) : cartTotal;

  const handleSubmit = async () => {
    if (cart.length === 0) return;
    setSaving(true);

    const itemNames = cart.map(c => `${c.qty}x ${c.name}`);
    const { data: orderData } = await supabase.from('orders').insert({
      location_id: locationId || null,
      member_id: selectedMember?.id || null,
      guest_name: selectedMember ? '' : guestName.trim(),
      table_number: tableNumber.trim(),
      service_type: serviceType,
      order_type: orderType,
      status: 'open',
      discount_pct: discountPct,
      discount_reason: discountReason.trim(),
      total_amount: parseFloat(discountedTotal.toFixed(2)),
      items: itemNames,
      notes: notes.trim(),
      covers: serviceType === 'dine_in' ? covers : 1,
    }).select('id').single();

    if (orderData?.id) {
      await supabase.from('order_items').insert(
        cart.map(c => ({
          order_id: orderData.id,
          item_name: c.name,
          item_category: c.category,
          item_type: c.type,
          quantity: c.qty,
          unit_price: c.price,
          total_price: c.price * c.qty,
          notes: c.notes,
        }))
      );
    }

    setSaving(false);
    setSaved(true);
    setCart([]);
    setGuestName('');
    setSelectedMember(null);
    setTableNumber('');
    setNotes('');
    setDiscountPct(0);
    setDiscountReason('');
    setOrderType('regular');
    setCovers(2);
    setTimeout(() => setSaved(false), 2500);
    fetchAll();
  };

  const updateOrderStatus = async (id: string, status: string) => {
    await supabase.from('orders').update({
      status,
      completed_at: status === 'completed' ? new Date().toISOString() : null,
    }).eq('id', id);
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  const todayOrders = orders.filter(o => {
    const d = new Date(o.created_at);
    const now = new Date();
    return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const todayRevenue = todayOrders.filter(o => o.status !== 'voided').reduce((s, o) => s + o.total_amount, 0);
  const todayAvgCheck = todayOrders.filter(o => o.status !== 'voided').length > 0
    ? todayRevenue / todayOrders.filter(o => o.status !== 'voided').length : 0;
  const activeOrders = orders.filter(o => o.status === 'open' || o.status === 'in_progress').length;

  const filteredOrders = orders.filter(o => statusFilter === 'all' || o.status === statusFilter);

  const filteredCatalog = catalog.filter(item =>
    item.type === catalogTab &&
    (itemSearch === '' || item.name.toLowerCase().includes(itemSearch.toLowerCase()) || item.category.toLowerCase().includes(itemSearch.toLowerCase()))
  );

  const tableSections = Array.from(new Set(tables.map(t => t.section)));

  return (
    <div className="px-4 lg:px-8 py-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Operations</p>
        <h1 className="font-serif text-3xl text-ivory">Order Tracker</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Today's Revenue", value: `$${todayRevenue.toFixed(2)}`, icon: TrendingUp, color: 'text-gold' },
          { label: 'Orders Today', value: todayOrders.length.toString(), icon: Receipt, color: 'text-amber' },
          { label: 'Avg Check', value: `$${todayAvgCheck.toFixed(2)}`, icon: UtensilsCrossed, color: 'text-agave' },
          { label: 'Active Now', value: activeOrders.toString(), icon: Flame, color: 'text-red-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-charcoal border border-white/8 p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30">{label}</p>
              <Icon size={13} className={color} />
            </div>
            <p className={`font-serif text-2xl ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid xl:grid-cols-[420px_1fr] gap-6">
        <div className="space-y-4">
          <div className="bg-charcoal border border-white/8 p-5">
            <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-4">New Order</p>

            <div className="grid grid-cols-4 gap-1.5 mb-4">
              {SERVICE_TYPES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setServiceType(key)}
                  className={`flex flex-col items-center gap-1.5 py-3 border transition-all text-center ${
                    serviceType === key
                      ? 'bg-amber/10 border-amber/40 text-amber'
                      : 'border-white/8 text-ivory/35 hover:border-white/20 hover:text-ivory/60'
                  }`}
                >
                  <Icon size={15} />
                  <span className="font-sans text-[9px] uppercase tracking-wider">{label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/25 mb-1.5 block">Location</label>
                <div className="relative">
                  <select
                    value={locationId}
                    onChange={e => setLocationId(e.target.value)}
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2 focus:outline-none focus:border-amber appearance-none"
                  >
                    <option value="">Any</option>
                    {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                  <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ivory/30 pointer-events-none" />
                </div>
              </div>

              {serviceType === 'dine_in' ? (
                <div>
                  <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/25 mb-1.5 block">Table</label>
                  <div className="relative">
                    <select
                      value={tableNumber}
                      onChange={e => setTableNumber(e.target.value)}
                      className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2 focus:outline-none focus:border-amber appearance-none"
                    >
                      <option value="">Select table</option>
                      {tableSections.map(section => (
                        <optgroup key={section} label={section.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}>
                          {tables.filter(t => t.section === section).map(t => (
                            <option key={t.id} value={t.table_number}>{t.table_number} (cap. {t.capacity})</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ivory/30 pointer-events-none" />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/25 mb-1.5 block">Ref / Table</label>
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={e => setTableNumber(e.target.value)}
                    placeholder="Order ref..."
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                  />
                </div>
              )}
            </div>

            {serviceType === 'dine_in' && (
              <div className="flex items-center gap-3 mb-3">
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/25">Covers</label>
                <div className="flex items-center gap-2">
                  <button onClick={() => setCovers(c => Math.max(1, c - 1))} className="w-7 h-7 border border-white/10 text-ivory/50 hover:text-ivory flex items-center justify-center transition-colors">
                    <Minus size={11} />
                  </button>
                  <span className="font-sans text-sm text-ivory w-5 text-center">{covers}</span>
                  <button onClick={() => setCovers(c => c + 1)} className="w-7 h-7 border border-white/10 text-ivory/50 hover:text-ivory flex items-center justify-center transition-colors">
                    <Plus size={11} />
                  </button>
                </div>
                <Users size={12} className="text-ivory/25 ml-1" />
              </div>
            )}

            <div className="mb-3">
              <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/25 mb-1.5 block">Member</label>
              {selectedMember ? (
                <div className="flex items-center justify-between bg-midnight border border-agave/30 px-3 py-2">
                  <div>
                    <p className="font-sans text-sm text-ivory">{selectedMember.name}</p>
                    <p className="font-sans text-[10px] text-ivory/40">{selectedMember.tier}</p>
                  </div>
                  <button onClick={() => { setSelectedMember(null); setOrderType('regular'); }} className="text-ivory/30 hover:text-red-400 transition-colors">
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-ivory/30" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={e => setMemberSearch(e.target.value)}
                    placeholder="Search member..."
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm pl-8 pr-3 py-2 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                  />
                  {memberResults.length > 0 && (
                    <div className="absolute top-full left-0 right-0 bg-charcoal border border-white/12 z-20 shadow-xl">
                      {memberResults.map(m => (
                        <button key={m.id} onClick={() => { setSelectedMember(m); setMemberSearch(''); setMemberResults([]); setOrderType('member_discount'); }}
                          className="w-full text-left px-3 py-2.5 hover:bg-white/5 border-b border-white/5 last:border-0"
                        >
                          <p className="font-sans text-sm text-ivory">{m.name}</p>
                          <p className="font-sans text-[10px] text-ivory/40">{m.tier} · {m.email}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {!selectedMember && (
              <div className="mb-3">
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/25 mb-1.5 block">Guest Name</label>
                <input type="text" value={guestName} onChange={e => setGuestName(e.target.value)}
                  placeholder="Walk-in guest"
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                />
              </div>
            )}
          </div>

          <div className="bg-charcoal border border-white/8 p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex border border-white/10 overflow-hidden">
                {(['food', 'drink'] as const).map(tab => (
                  <button key={tab} onClick={() => setCatalogTab(tab)}
                    className={`px-4 py-1.5 font-sans text-[10px] uppercase tracking-wider transition-colors ${catalogTab === tab ? 'bg-amber text-midnight' : 'text-ivory/40 hover:text-ivory'}`}
                  >
                    {tab === 'food' ? 'Food' : 'Drinks'}
                  </button>
                ))}
              </div>
              <div className="relative flex-1">
                <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ivory/30" />
                <input type="text" value={itemSearch} onChange={e => setItemSearch(e.target.value)} placeholder="Search items..."
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-xs pl-7 pr-3 py-1.5 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                />
              </div>
            </div>

            <div className="h-48 overflow-y-auto space-y-0.5 pr-1">
              {filteredCatalog.map(item => {
                const inCart = cart.find(c => c.catalog_id === item.id);
                return (
                  <button key={item.id} onClick={() => addToCart(item)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-left transition-all rounded-sm ${
                      inCart ? 'bg-amber/10 border border-amber/25' : 'hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-sans text-sm text-ivory truncate">{item.name}</span>
                      {item.is_best_seller && <Star size={10} className="text-gold shrink-0" />}
                      {item.is_chef_special && <Flame size={10} className="text-amber shrink-0" />}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {inCart && <span className="font-sans text-[10px] text-amber bg-amber/15 px-1.5 py-0.5 rounded">{inCart.qty}</span>}
                      <span className="font-sans text-xs text-ivory/50">${item.price.toFixed(2)}</span>
                    </div>
                  </button>
                );
              })}
              {filteredCatalog.length === 0 && (
                <p className="font-sans text-sm text-ivory/30 text-center py-8">No items found</p>
              )}
            </div>
          </div>

          {cart.length > 0 && (
            <div className="bg-charcoal border border-white/8 p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30">Cart ({cart.length} item{cart.length !== 1 ? 's' : ''})</p>
                <button onClick={() => setCart([])} className="font-sans text-[10px] text-red-400/60 hover:text-red-400 transition-colors uppercase tracking-wider">Clear</button>
              </div>
              <div className="space-y-2 mb-3">
                {cart.map(c => (
                  <div key={c.catalog_id} className="flex items-center gap-2">
                    <div className="flex items-center border border-white/10 overflow-hidden">
                      <button onClick={() => updateQty(c.catalog_id, -1)} className="w-6 h-6 text-ivory/50 hover:text-ivory flex items-center justify-center"><Minus size={10} /></button>
                      <span className="font-sans text-xs text-ivory px-1.5 min-w-[20px] text-center">{c.qty}</span>
                      <button onClick={() => updateQty(c.catalog_id, 1)} className="w-6 h-6 text-ivory/50 hover:text-ivory flex items-center justify-center"><Plus size={10} /></button>
                    </div>
                    <span className="flex-1 font-sans text-sm text-ivory truncate">{c.name}</span>
                    <span className="font-sans text-xs text-ivory/50 shrink-0">${(c.price * c.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/8 pt-3 space-y-3">
                <div className="flex gap-2">
                  {(['regular', 'special', 'member_discount'] as const).map(t => (
                    <button key={t} onClick={() => setOrderType(t)}
                      className={`flex-1 py-1.5 font-sans text-[9px] uppercase tracking-wider border transition-colors ${
                        orderType === t ? 'bg-amber/10 border-amber/35 text-amber' : 'border-white/10 text-ivory/30 hover:border-white/25'
                      }`}
                    >
                      {t === 'member_discount' ? 'Discount' : t === 'special' ? 'Special' : 'Regular'}
                    </button>
                  ))}
                </div>

                {orderType === 'member_discount' && (
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" value={discountPct} onChange={e => setDiscountPct(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} min={0} max={100}
                      placeholder="Discount %"
                      className="bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                    />
                    <input type="text" value={discountReason} onChange={e => setDiscountReason(e.target.value)} placeholder="Reason"
                      className="bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                    />
                  </div>
                )}

                <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes (allergies, preferences)..."
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                />

                <div className="flex items-center justify-between pt-1">
                  <div>
                    {discountPct > 0 && <p className="font-sans text-[11px] text-agave line-through text-ivory/30">${cartTotal.toFixed(2)}</p>}
                    <p className="font-sans text-base text-gold font-medium">${discountedTotal.toFixed(2)}</p>
                  </div>
                  <button onClick={handleSubmit} disabled={saving || saved || cart.length === 0}
                    className={`flex items-center gap-2 px-5 py-2.5 font-sans text-sm font-semibold transition-all disabled:opacity-50 ${saved ? 'bg-agave text-midnight' : 'bg-amber hover:bg-gold text-midnight'}`}
                  >
                    {saved ? <><CheckCircle size={14} /> Sent!</> : saving ? <><div className="w-4 h-4 border-2 border-midnight/40 border-t-midnight rounded-full animate-spin" /> Sending...</> : <><Plus size={14} /> Place Order</>}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            {(['all', 'open', 'in_progress', 'completed'] as const).map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 font-sans text-[11px] uppercase tracking-wider border transition-colors ${
                  statusFilter === s ? 'bg-amber border-amber text-midnight' : 'border-white/10 text-ivory/40 hover:border-white/30 hover:text-ivory'
                }`}
              >
                {s === 'in_progress' ? 'In Progress' : s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
            <span className="font-sans text-[11px] text-ivory/25 ml-2">{filteredOrders.length} orders</span>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><div className="w-7 h-7 border-2 border-amber border-t-transparent rounded-full animate-spin" /></div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-charcoal border border-white/8 py-14 text-center">
              <UtensilsCrossed size={22} className="text-ivory/10 mx-auto mb-3" />
              <p className="font-sans text-sm text-ivory/30">No orders found</p>
            </div>
          ) : (
            <div className="bg-charcoal border border-white/8 divide-y divide-white/5">
              {filteredOrders.map(o => {
                const sc = STATUS_CONFIG[o.status] ?? STATUS_CONFIG.completed;
                const serviceIcon = SERVICE_TYPES.find(s => s.key === o.service_type);
                const SIcon = serviceIcon?.icon ?? UtensilsCrossed;
                return (
                  <div key={o.id} className="px-4 py-3.5">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-wider px-2 py-0.5 border ${sc.bg} ${sc.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                          {sc.label}
                        </span>
                        <span className="font-sans text-[10px] text-ivory/30 border border-white/8 px-2 py-0.5 flex items-center gap-1">
                          <SIcon size={9} />
                          {serviceIcon?.label ?? o.service_type}
                        </span>
                        {o.table_number && (
                          <span className="font-sans text-[10px] text-ivory/25 border border-white/8 px-2 py-0.5">
                            {o.table_number}
                          </span>
                        )}
                        {o.covers > 1 && (
                          <span className="font-sans text-[10px] text-ivory/20 flex items-center gap-0.5">
                            <Users size={9} /> {o.covers}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-sans text-[10px] text-ivory/25">{timeAgo(o.created_at)}</span>
                        {(o.status === 'open' || o.status === 'in_progress') && (
                          <div className="flex gap-1">
                            {o.status === 'open' && (
                              <button onClick={() => updateOrderStatus(o.id, 'in_progress')}
                                className="px-2 py-1 font-sans text-[9px] uppercase tracking-wider bg-amber/10 border border-amber/30 text-amber hover:bg-amber/20 transition-colors"
                              >
                                Start
                              </button>
                            )}
                            {o.status === 'in_progress' && (
                              <button onClick={() => updateOrderStatus(o.id, 'completed')}
                                className="px-2 py-1 font-sans text-[9px] uppercase tracking-wider bg-agave/10 border border-agave/30 text-agave hover:bg-agave/20 transition-colors"
                              >
                                Complete
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-sans text-sm text-ivory font-medium">
                          {o.member_name ?? (o.guest_name || 'Guest')}
                          {o.member_tier && <span className="font-sans text-[10px] text-ivory/30 font-normal ml-2">{o.member_tier}</span>}
                        </p>
                        {o.items.length > 0 && (
                          <p className="font-sans text-xs text-ivory/40 mt-0.5 line-clamp-1">{o.items.join(', ')}</p>
                        )}
                        {o.discount_pct > 0 && (
                          <p className="font-sans text-[10px] text-agave mt-0.5">{o.discount_pct}% off</p>
                        )}
                      </div>
                      {o.total_amount > 0 && (
                        <p className="font-sans text-sm text-gold shrink-0 font-medium">${o.total_amount.toFixed(2)}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
