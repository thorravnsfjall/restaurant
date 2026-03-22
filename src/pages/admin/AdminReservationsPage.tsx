import { useEffect, useState } from 'react';
import { Search, X, CalendarCheck, Check, XCircle, Clock, ChevronDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Booking } from '../../types';

interface BookingWithMember extends Booking {
  member_name?: string;
  location_name?: string;
}

const STATUS_OPTIONS = ['All', 'confirmed', 'pending', 'cancelled'];
const STATUS_STYLES: Record<string, string> = {
  confirmed: 'text-agave bg-agave/10 border-agave/25',
  pending: 'text-gold bg-gold/10 border-gold/25',
  cancelled: 'text-red-400 bg-red-400/10 border-red-400/25',
};

export function AdminReservationsPage() {
  const [bookings, setBookings] = useState<BookingWithMember[]>([]);
  const [filtered, setFiltered] = useState<BookingWithMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState<'all' | 'upcoming' | 'today' | 'past'>('upcoming');
  const [selected, setSelected] = useState<BookingWithMember | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchBookings = async () => {
    const { data: bData } = await supabase
      .from('bookings')
      .select('*')
      .order('booking_date', { ascending: false });

    const { data: mData } = await supabase.from('members').select('id, name');
    const { data: lData } = await supabase.from('locations').select('id, name');

    const memberMap = Object.fromEntries((mData ?? []).map(m => [m.id, m.name]));
    const locationMap = Object.fromEntries((lData ?? []).map(l => [l.id, l.name]));

    const enriched: BookingWithMember[] = (bData ?? []).map(b => ({
      ...b,
      member_name: b.member_id ? (memberMap[b.member_id] ?? 'Unknown') : undefined,
      location_name: b.location_id ? (locationMap[b.location_id] ?? 'Unknown') : undefined,
    }));

    setBookings(enriched);
    setFiltered(enriched);
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, []);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    let result = bookings;

    if (statusFilter !== 'All') result = result.filter(b => b.status === statusFilter);
    if (dateFilter === 'today') result = result.filter(b => b.booking_date === today);
    else if (dateFilter === 'upcoming') result = result.filter(b => b.booking_date >= today);
    else if (dateFilter === 'past') result = result.filter(b => b.booking_date < today);

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(b =>
        b.guest_name.toLowerCase().includes(q) ||
        b.guest_phone.includes(q) ||
        (b.member_name ?? '').toLowerCase().includes(q) ||
        (b.location_name ?? '').toLowerCase().includes(q)
      );
    }
    setFiltered(result);
  }, [bookings, search, statusFilter, dateFilter]);

  const updateStatus = async (id: string, status: string) => {
    setSaving(true);
    await supabase.from('bookings').update({ status }).eq('id', id);
    setSaving(false);
    await fetchBookings();
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null);
  };

  const totalsByStatus = bookings.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Operations</p>
        <h1 className="font-serif text-3xl text-ivory">Reservations</h1>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Confirmed', key: 'confirmed', color: 'text-agave' },
          { label: 'Pending', key: 'pending', color: 'text-gold' },
          { label: 'Cancelled', key: 'cancelled', color: 'text-red-400' },
        ].map(({ label, key, color }) => (
          <div key={key} className="bg-charcoal border border-white/8 p-4">
            <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1">{label}</p>
            <p className={`font-serif text-3xl ${color}`}>{totalsByStatus[key] ?? 0}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ivory/30" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, phone, or location..."
            className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm pl-9 pr-4 py-2.5 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/30 hover:text-ivory">
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(['all', 'upcoming', 'today', 'past'] as const).map(f => (
            <button
              key={f}
              onClick={() => setDateFilter(f)}
              className={`px-3 py-2 font-sans text-[11px] uppercase tracking-wider border transition-colors ${
                dateFilter === f
                  ? 'bg-amber border-amber text-midnight'
                  : 'border-white/10 text-ivory/40 hover:border-white/30 hover:text-ivory'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-1.5 mb-6">
        {STATUS_OPTIONS.map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 font-sans text-[11px] uppercase tracking-wider border transition-colors ${
              statusFilter === s
                ? 'bg-amber border-amber text-midnight'
                : 'border-white/10 text-ivory/40 hover:border-white/30 hover:text-ivory'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex gap-6">
          <div className="flex-1 overflow-x-auto">
            <div className="bg-charcoal border border-white/8">
              <div className="hidden md:grid grid-cols-[1.2fr_1fr_80px_90px_110px_100px] gap-3 px-5 py-3 border-b border-white/8">
                {['Guest', 'Location', 'Party', 'Date', 'Status', ''].map(h => (
                  <span key={h} className="font-sans text-[10px] uppercase tracking-widest text-ivory/25">{h}</span>
                ))}
              </div>
              {filtered.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <CalendarCheck size={28} className="text-ivory/10 mx-auto mb-3" />
                  <p className="font-sans text-sm text-ivory/30">No reservations found.</p>
                </div>
              ) : (
                filtered.map(b => (
                  <button
                    key={b.id}
                    onClick={() => setSelected(selected?.id === b.id ? null : b)}
                    className={`w-full grid md:grid-cols-[1.2fr_1fr_80px_90px_110px_100px] gap-3 px-5 py-4 border-b border-white/5 last:border-0 text-left transition-colors hover:bg-white/3 ${
                      selected?.id === b.id ? 'bg-amber/5 border-l-2 border-l-amber' : ''
                    }`}
                  >
                    <div>
                      <p className="font-sans text-sm text-ivory font-medium truncate">
                        {b.member_name ?? b.guest_name}
                      </p>
                      {b.member_name && (
                        <p className="font-sans text-[10px] text-ivory/30 truncate">{b.guest_name}</p>
                      )}
                    </div>
                    <span className="font-sans text-xs text-ivory/50 truncate hidden md:block self-center">
                      {b.location_name ?? '—'}
                    </span>
                    <span className="font-sans text-sm text-ivory/70 hidden md:block self-center">{b.party_size} pax</span>
                    <div className="hidden md:block self-center">
                      <p className="font-sans text-xs text-ivory/70">
                        {new Date(b.booking_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                      <p className="font-sans text-[10px] text-ivory/30">{b.booking_time}</p>
                    </div>
                    <span className="hidden md:block self-center">
                      <span className={`font-sans text-[10px] uppercase tracking-wider px-2 py-0.5 border ${STATUS_STYLES[b.status] ?? 'text-ivory/40 border-white/10'}`}>
                        {b.status}
                      </span>
                    </span>
                    <div className="hidden md:flex items-center gap-1 self-center" onClick={e => e.stopPropagation()}>
                      {b.status !== 'confirmed' && (
                        <button
                          onClick={() => updateStatus(b.id, 'confirmed')}
                          disabled={saving}
                          className="p-1.5 text-ivory/30 hover:text-agave transition-colors"
                          title="Confirm"
                        >
                          <Check size={14} />
                        </button>
                      )}
                      {b.status !== 'cancelled' && (
                        <button
                          onClick={() => updateStatus(b.id, 'cancelled')}
                          disabled={saving}
                          className="p-1.5 text-ivory/30 hover:text-red-400 transition-colors"
                          title="Cancel"
                        >
                          <XCircle size={14} />
                        </button>
                      )}
                      {b.status !== 'pending' && (
                        <button
                          onClick={() => updateStatus(b.id, 'pending')}
                          disabled={saving}
                          className="p-1.5 text-ivory/30 hover:text-gold transition-colors"
                          title="Set Pending"
                        >
                          <Clock size={14} />
                        </button>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
            <p className="font-sans text-[11px] text-ivory/20 mt-3 px-1">{filtered.length} reservation{filtered.length !== 1 ? 's' : ''}</p>
          </div>

          {selected && (
            <div className="hidden lg:block w-72 shrink-0">
              <div className="bg-charcoal border border-white/8 p-5 sticky top-8">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <p className="font-serif text-lg text-ivory">{selected.guest_name}</p>
                    <p className="font-sans text-xs text-ivory/30 mt-0.5">{selected.guest_phone}</p>
                  </div>
                  <button onClick={() => setSelected(null)} className="text-ivory/30 hover:text-ivory">
                    <X size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-5">
                  {[
                    ['Date', new Date(selected.booking_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })],
                    ['Time', selected.booking_time],
                    ['Party', `${selected.party_size} guests`],
                    ['Location', selected.location_name ?? '—'],
                    ['Occasion', selected.occasion || '—'],
                    ['Member', selected.member_name ?? 'Walk-in'],
                  ].map(([label, val]) => (
                    <div key={label} className="bg-midnight/50 px-3 py-2.5">
                      <p className="font-sans text-[10px] uppercase tracking-wider text-ivory/25 mb-1">{label}</p>
                      <p className="font-sans text-xs text-ivory truncate">{val}</p>
                    </div>
                  ))}
                </div>

                {selected.special_requests && (
                  <div className="bg-midnight/50 px-3 py-3 mb-5">
                    <p className="font-sans text-[10px] uppercase tracking-wider text-ivory/25 mb-1">Special Requests</p>
                    <p className="font-sans text-xs text-ivory/60 leading-relaxed">{selected.special_requests}</p>
                  </div>
                )}

                {selected.add_ons && selected.add_ons.length > 0 && (
                  <div className="mb-5">
                    <p className="font-sans text-[10px] uppercase tracking-wider text-ivory/25 mb-2">Add-ons</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.add_ons.map(a => (
                        <span key={a} className="font-sans text-[10px] text-ivory/50 border border-white/10 px-2 py-0.5">{a}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="font-sans text-[10px] uppercase tracking-wider text-ivory/25 mb-2">Update Status</p>
                  {['confirmed', 'pending', 'cancelled'].map(s => (
                    <button
                      key={s}
                      onClick={() => updateStatus(selected.id, s)}
                      disabled={saving || selected.status === s}
                      className={`w-full py-2 font-sans text-sm border transition-colors disabled:opacity-30 ${
                        selected.status === s
                          ? `${STATUS_STYLES[s] ?? ''} font-semibold cursor-default`
                          : 'border-white/10 text-ivory/50 hover:border-white/30 hover:text-ivory'
                      }`}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
