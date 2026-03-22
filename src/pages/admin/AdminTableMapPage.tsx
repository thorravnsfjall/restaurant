import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, CheckCircle, Clock, XCircle, RefreshCw, ChevronDown, SlidersHorizontal, CalendarDays, Radio, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import type { RestaurantTable, StaffMember } from '../../types';

const STATUS_CONFIG = {
  available:   { label: 'Available',   color: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400', dot: 'bg-emerald-400', icon: CheckCircle },
  occupied:    { label: 'Occupied',    color: 'bg-amber/15 border-amber/30 text-amber',                   dot: 'bg-amber',        icon: Users },
  reserved:    { label: 'Reserved',    color: 'bg-sky-500/15 border-sky-500/30 text-sky-400',             dot: 'bg-sky-400',      icon: Clock },
  unavailable: { label: 'Unavailable', color: 'bg-white/5 border-white/10 text-ivory/30',                dot: 'bg-ivory/20',     icon: XCircle },
};

const SECTION_LABELS: Record<string, string> = {
  main_floor: 'Main Floor',
  bar:        'Bar',
  terrace:    'Terrace',
  private:    'Private Room',
};
const SECTION_ORDER = ['main_floor', 'bar', 'terrace', 'private'];

const TIME_SLOTS = [
  '12:00','12:30','13:00','13:30','14:00','14:30',
  '15:00','15:30','16:00','16:30','17:00','17:30',
  '18:00','18:30','19:00','19:30','20:00','20:30',
  '21:00','21:30','22:00','22:30','23:00',
];

const DINING_DURATION = 90;

type StatusKey = keyof typeof STATUS_CONFIG;

interface Booking {
  id: string;
  guest_name: string;
  party_size: number;
  booking_time: string;
  booking_date: string;
  table_number: string;
  status: string;
  occasion: string;
  location_id: string;
  special_requests: string;
  add_ons: string[];
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function isBookingActive(bookingTime: string, selectedTime: string): boolean {
  const start = timeToMinutes(bookingTime);
  const selected = timeToMinutes(selectedTime);
  return selected >= start && selected < start + DINING_DURATION;
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function todayStr(): string { return formatDate(new Date()); }

function friendlyDate(d: string): string {
  const date = new Date(d + 'T12:00:00');
  const today = new Date();
  today.setHours(12,0,0,0);
  const diff = (date.getTime() - today.getTime()) / 86400000;
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function currentTimeSlot(): string {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes() >= 30 ? 30 : 0;
  const str = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  return TIME_SLOTS.includes(str) ? str : TIME_SLOTS[TIME_SLOTS.length - 1];
}

// ─── Live Mode Table Card ────────────────────────────────────────────────────

interface LiveCardProps {
  table: RestaurantTable;
  staff: StaffMember[];
  onStatusChange: (id: string, status: StatusKey) => void;
  onNotesChange: (id: string, notes: string) => void;
  selected: boolean;
  onSelect: (id: string) => void;
}

function LiveTableCard({ table, staff, onStatusChange, onNotesChange, selected, onSelect }: LiveCardProps) {
  const cfg = STATUS_CONFIG[table.status as StatusKey] ?? STATUS_CONFIG.available;
  const Icon = cfg.icon;
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesVal, setNotesVal] = useState(table.notes);
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      className={`relative border rounded-xl p-4 cursor-pointer transition-all duration-200 ${cfg.color} ${selected ? 'ring-2 ring-amber/60 shadow-lg' : 'hover:border-white/20'}`}
      onClick={() => onSelect(table.id)}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
            <span className="font-serif text-sm font-semibold text-ivory">T{table.table_number}</span>
          </div>
          <div className="flex items-center gap-1 mt-1 text-ivory/40">
            <Users size={10} />
            <span className="font-sans text-[10px]">{table.capacity} seats</span>
          </div>
        </div>
        <div className="relative">
          <button onClick={e => { e.stopPropagation(); setShowMenu(v => !v); }}
            className="flex items-center gap-1 px-2 py-1 rounded-sm bg-black/20 hover:bg-black/40 transition-colors">
            <Icon size={11} /><ChevronDown size={10} className="opacity-60" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-7 z-20 bg-charcoal border border-white/12 rounded-lg shadow-xl overflow-hidden w-36" onClick={e => e.stopPropagation()}>
              {(Object.keys(STATUS_CONFIG) as StatusKey[]).map(key => {
                const c = STATUS_CONFIG[key]; const SI = c.icon;
                return (
                  <button key={key} onClick={() => { onStatusChange(table.id, key); setShowMenu(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-white/5 transition-colors text-xs font-sans ${table.status === key ? 'text-amber' : 'text-ivory/60'}`}>
                    <SI size={12} />{c.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <div className="text-[10px] font-sans uppercase tracking-wider text-current opacity-70 mb-2">{cfg.label}</div>
      {staff.filter(s => s.section === table.section && s.active).length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {staff.filter(s => s.section === table.section && s.active).slice(0, 2).map(s => (
            <span key={s.id} className="bg-black/20 text-ivory/50 font-sans text-[9px] px-1.5 py-0.5 rounded-sm">{s.name.split(' ')[0]}</span>
          ))}
        </div>
      )}
      {editingNotes ? (
        <input autoFocus value={notesVal} onChange={e => setNotesVal(e.target.value)}
          onBlur={() => { setEditingNotes(false); if (notesVal !== table.notes) onNotesChange(table.id, notesVal); }}
          onClick={e => e.stopPropagation()}
          className="w-full bg-black/30 border border-white/10 rounded text-ivory/70 font-sans text-[10px] px-2 py-1 focus:outline-none focus:border-amber/40" />
      ) : (
        <p onClick={e => { e.stopPropagation(); setEditingNotes(true); }}
          className="font-sans text-[10px] text-current opacity-50 truncate hover:opacity-80 transition-opacity cursor-text min-h-[14px]">
          {table.notes || 'Add note...'}
        </p>
      )}
    </div>
  );
}

// ─── Timeline Mode Table Card ────────────────────────────────────────────────

interface TimelineCardProps {
  table: RestaurantTable;
  booking: Booking | null;
  nextBooking: Booking | null;
  selected: boolean;
  onSelect: (id: string) => void;
}

function TimelineTableCard({ table, booking, nextBooking, selected, onSelect }: TimelineCardProps) {
  const isBooked = !!booking;
  const color = isBooked
    ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';

  return (
    <div
      onClick={() => onSelect(table.id)}
      className={`relative border rounded-xl p-4 cursor-pointer transition-all duration-200 ${color} ${selected ? 'ring-2 ring-amber/60 shadow-lg' : 'hover:border-white/30'}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isBooked ? 'bg-sky-400' : 'bg-emerald-400'}`} />
            <span className="font-serif text-sm font-semibold text-ivory">T{table.table_number}</span>
          </div>
          <div className="flex items-center gap-1 mt-0.5 text-ivory/40">
            <Users size={10} />
            <span className="font-sans text-[10px]">{table.capacity} seats</span>
          </div>
        </div>
        {isBooked ? (
          <span className="font-sans text-[9px] text-sky-300/70 bg-sky-500/10 px-1.5 py-0.5 rounded-full border border-sky-500/20">{booking.booking_time}</span>
        ) : (
          <span className="font-sans text-[9px] text-emerald-400/60 bg-emerald-500/8 px-1.5 py-0.5 rounded-full border border-emerald-500/15">Free</span>
        )}
      </div>

      {isBooked ? (
        <>
          <p className="font-sans text-xs text-ivory font-medium truncate mt-2 mb-0.5">{booking.guest_name}</p>
          <div className="flex items-center gap-1 text-ivory/50">
            <Users size={9} />
            <span className="font-sans text-[10px]">{booking.party_size} guests</span>
            {booking.occasion !== 'casual' && (
              <span className="font-sans text-[9px] text-sky-400/60 ml-1 capitalize">{booking.occasion.replace('_',' ')}</span>
            )}
          </div>
          {booking.status === 'seated' && (
            <span className="mt-1.5 inline-block font-sans text-[9px] bg-amber/15 text-amber border border-amber/20 px-1.5 py-0.5 rounded-full">Seated</span>
          )}
        </>
      ) : (
        <>
          <p className="font-sans text-[10px] text-emerald-400/60 mt-2">Available</p>
          {nextBooking && (
            <p className="font-sans text-[9px] text-ivory/30 mt-1">Next: {nextBooking.booking_time} · {nextBooking.guest_name.split(' ')[0]}</p>
          )}
        </>
      )}
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export function AdminTableMapPage() {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [locations, setLocations] = useState<{ id: string; name: string }[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);

  const [mode, setMode] = useState<'live' | 'timeline'>('live');
  const [activeSection, setActiveSection] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusKey | 'all'>('all');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [selectedTime, setSelectedTime] = useState(currentTimeSlot());
  const [locationFilter, setLocationFilter] = useState<string>('all');

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    const [{ data: t }, { data: s }, { data: l }] = await Promise.all([
      supabase.from('restaurant_tables').select('*').order('table_number'),
      supabase.from('staff_members').select('*').eq('active', true),
      supabase.from('locations').select('id, name'),
    ]);
    if (t) setTables(t as RestaurantTable[]);
    if (s) setStaff(s as StaffMember[]);
    if (l) setLocations(l);
    setLoading(false);
    setRefreshing(false);
  };

  const loadBookings = async (date: string) => {
    const { data } = await supabase
      .from('bookings')
      .select('id, guest_name, party_size, booking_time, booking_date, table_number, status, occasion, location_id, special_requests, add_ons')
      .eq('booking_date', date)
      .neq('status', 'cancelled');
    if (data) setBookings(data as Booking[]);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { if (mode === 'timeline') loadBookings(selectedDate); }, [mode, selectedDate]);

  const handleStatusChange = async (id: string, status: StatusKey) => {
    setSaving(id);
    setTables(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    await supabase.from('restaurant_tables').update({ status }).eq('id', id);
    setSaving(null);
  };
  const handleNotesChange = async (id: string, notes: string) => {
    setSaving(id);
    setTables(prev => prev.map(t => t.id === id ? { ...t, notes } : t));
    await supabase.from('restaurant_tables').update({ notes }).eq('id', id);
    setSaving(null);
  };

  const sections = SECTION_ORDER.filter(s => tables.some(t => t.section === s));

  // Timeline: filter bookings by location
  const dayBookings = useMemo(() =>
    locationFilter === 'all'
      ? bookings
      : bookings.filter(b => b.location_id === locationFilter),
    [bookings, locationFilter]
  );

  // Map table_number → active booking at selectedTime
  const activeBookingByTable = useMemo(() => {
    const map: Record<string, Booking> = {};
    for (const b of dayBookings) {
      if (b.table_number && isBookingActive(b.booking_time, selectedTime)) {
        if (!map[b.table_number]) map[b.table_number] = b;
      }
    }
    return map;
  }, [dayBookings, selectedTime]);

  // Next upcoming booking per table
  const nextBookingByTable = useMemo(() => {
    const map: Record<string, Booking> = {};
    const selMin = timeToMinutes(selectedTime);
    for (const b of dayBookings) {
      if (!b.table_number) continue;
      const bMin = timeToMinutes(b.booking_time);
      if (bMin > selMin) {
        if (!map[b.table_number] || timeToMinutes(map[b.table_number].booking_time) > bMin) {
          map[b.table_number] = b;
        }
      }
    }
    return map;
  }, [dayBookings, selectedTime]);

  const liveTables = tables
    .filter(t => activeSection === 'all' || t.section === activeSection)
    .filter(t => statusFilter === 'all' || t.status === statusFilter);

  const timelineBookingsCount = Object.keys(activeBookingByTable).length;
  const timelineTotal = tables.length;

  const counts = {
    available:   tables.filter(t => t.status === 'available').length,
    occupied:    tables.filter(t => t.status === 'occupied').length,
    reserved:    tables.filter(t => t.status === 'reserved').length,
    unavailable: tables.filter(t => t.status === 'unavailable').length,
  };
  const occupancyPct = timelineTotal ? Math.round(((counts.occupied + counts.reserved) / timelineTotal) * 100) : 0;

  const selectedTable = tables.find(t => t.id === selectedTableId) ?? null;
  const selectedBooking = selectedTable ? (activeBookingByTable[selectedTable.table_number] ?? null) : null;

  const tablesToRender = (activeSection === 'all' ? sections : [activeSection])
    .reduce<{ section: string; items: RestaurantTable[] }[]>((acc, sec) => {
      const items = tables.filter(t => t.section === sec);
      if (items.length) acc.push({ section: sec, items });
      return acc;
    }, []);

  const slotIdx = TIME_SLOTS.indexOf(selectedTime);

  if (loading) {
    return (
      <div className="min-h-screen bg-midnight flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-midnight">
      <div className="px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-2xl text-ivory">Floor Map</h1>
            <p className="font-sans text-sm text-ivory/40 mt-0.5">
              {mode === 'live' ? 'Live table status across all sections' : `Reservations for ${friendlyDate(selectedDate)}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-white/5 border border-white/10 rounded-lg overflow-hidden">
              <button onClick={() => setMode('live')}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-sans transition-all ${mode === 'live' ? 'bg-amber text-midnight font-semibold' : 'text-ivory/50 hover:text-ivory'}`}>
                <Radio size={13} />Live
              </button>
              <button onClick={() => { setMode('timeline'); loadBookings(selectedDate); }}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-sans transition-all ${mode === 'timeline' ? 'bg-amber text-midnight font-semibold' : 'text-ivory/50 hover:text-ivory'}`}>
                <CalendarDays size={13} />Timeline
              </button>
            </div>
            <button onClick={() => { load(true); if (mode === 'timeline') loadBookings(selectedDate); }}
              className={`flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-ivory/60 hover:text-ivory text-sm font-sans transition-all ${refreshing ? 'animate-pulse' : ''}`}>
              <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* Timeline Controls */}
        {mode === 'timeline' && (
          <div className="bg-charcoal border border-white/10 rounded-xl p-5 mb-6 space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              {/* Date picker */}
              <div className="flex items-center gap-2">
                <button onClick={() => { const d = new Date(selectedDate + 'T12:00:00'); d.setDate(d.getDate()-1); setSelectedDate(formatDate(d)); }}
                  className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-ivory/50 hover:text-ivory transition-colors">
                  <ChevronLeft size={14} />
                </button>
                <div className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-lg">
                  <CalendarDays size={14} className="text-amber" />
                  <input type="date" value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)}
                    className="bg-transparent font-sans text-sm text-ivory focus:outline-none w-32" />
                  <span className="font-sans text-xs text-ivory/40">{friendlyDate(selectedDate)}</span>
                </div>
                <button onClick={() => { const d = new Date(selectedDate + 'T12:00:00'); d.setDate(d.getDate()+1); setSelectedDate(formatDate(d)); }}
                  className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-ivory/50 hover:text-ivory transition-colors">
                  <ChevronRight size={14} />
                </button>
              </div>

              {/* Location filter */}
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-ivory/30" />
                <select value={locationFilter} onChange={e => setLocationFilter(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 font-sans text-sm text-ivory focus:outline-none focus:border-amber/40 appearance-none pr-8">
                  <option value="all">All Locations</option>
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>

              <div className="ml-auto font-sans text-xs text-ivory/40">
                <span className="text-sky-400 font-semibold">{timelineBookingsCount}</span> / {timelineTotal} tables booked at {selectedTime}
              </div>
            </div>

            {/* Time slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-sans text-xs text-ivory/40 uppercase tracking-wider">Time Slot</span>
                <span className="font-sans text-sm text-amber font-semibold">{selectedTime}</span>
              </div>
              <div className="relative">
                <input type="range" min={0} max={TIME_SLOTS.length - 1} value={slotIdx}
                  onChange={e => setSelectedTime(TIME_SLOTS[Number(e.target.value)])}
                  className="w-full accent-amber h-1.5 rounded-full cursor-pointer" />
                <div className="flex justify-between mt-1.5">
                  {['12:00','14:00','16:00','18:00','20:00','22:00','23:00'].map(t => (
                    <button key={t} onClick={() => { const i = TIME_SLOTS.indexOf(t); if (i >= 0) setSelectedTime(t); }}
                      className={`font-sans text-[9px] transition-colors ${selectedTime === t ? 'text-amber' : 'text-ivory/25 hover:text-ivory/50'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Mode Stats */}
        {mode === 'live' && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {(Object.entries(counts) as [StatusKey, number][]).map(([status, count]) => {
                const cfg = STATUS_CONFIG[status]; const Icon = cfg.icon;
                return (
                  <button key={status} onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
                    className={`p-4 rounded-xl border transition-all text-left ${statusFilter === status ? `${cfg.color} ring-1 ring-current/20` : 'bg-white/3 border-white/8 hover:bg-white/6'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <Icon size={16} className={statusFilter === status ? 'opacity-100' : 'text-ivory/30'} />
                      <span className={`font-serif text-xl ${statusFilter === status ? '' : 'text-ivory'}`}>{count}</span>
                    </div>
                    <p className={`font-sans text-xs uppercase tracking-wider ${statusFilter === status ? 'opacity-70' : 'text-ivory/30'}`}>{cfg.label}</p>
                  </button>
                );
              })}
            </div>
            <div className="bg-white/3 border border-white/8 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="font-sans text-xs text-ivory/40 uppercase tracking-wider">Live Occupancy</span>
                <span className="font-serif text-lg text-ivory">{occupancyPct}%</span>
              </div>
              <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber to-amber/70 rounded-full transition-all duration-500" style={{ width: `${occupancyPct}%` }} />
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="font-sans text-[10px] text-ivory/25">{counts.occupied + counts.reserved} of {tables.length} tables in use</span>
                <span className="font-sans text-[10px] text-ivory/25">{counts.available} free</span>
              </div>
            </div>
          </>
        )}

        {/* Section Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto">
          <SlidersHorizontal size={13} className="text-ivory/30 flex-shrink-0" />
          {['all', ...sections].map(sec => (
            <button key={sec} onClick={() => setActiveSection(sec)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full font-sans text-xs transition-all ${activeSection === sec ? 'bg-amber text-midnight font-semibold' : 'bg-white/5 text-ivory/50 hover:bg-white/8 hover:text-ivory'}`}>
              {sec === 'all'
                ? `All (${tables.length})`
                : `${SECTION_LABELS[sec] ?? sec} (${tables.filter(t => t.section === sec).length})`}
            </button>
          ))}
        </div>

        {/* Floor Grid + Detail Panel */}
        <div className="flex gap-6">
          <div className="flex-1 min-w-0 space-y-8">
            {tablesToRender.map(({ section, items }) => (
              <div key={section}>
                {(activeSection === 'all') && (
                  <div className="flex items-center gap-3 mb-3">
                    <h2 className="font-sans text-xs uppercase tracking-[0.15em] text-ivory/40">{SECTION_LABELS[section] ?? section}</h2>
                    <div className="flex-1 h-px bg-white/6" />
                    <span className="font-sans text-[10px] text-ivory/25">{items.length} tables</span>
                  </div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
                  {items.map(table => mode === 'live' ? (
                    <LiveTableCard
                      key={table.id} table={table} staff={staff}
                      onStatusChange={handleStatusChange} onNotesChange={handleNotesChange}
                      selected={selectedTableId === table.id}
                      onSelect={id => setSelectedTableId(prev => prev === id ? null : id)}
                    />
                  ) : (
                    <TimelineTableCard
                      key={table.id} table={table}
                      booking={activeBookingByTable[table.table_number] ?? null}
                      nextBooking={nextBookingByTable[table.table_number] ?? null}
                      selected={selectedTableId === table.id}
                      onSelect={id => setSelectedTableId(prev => prev === id ? null : id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Detail Panel */}
          {selectedTable && (
            <div className="hidden xl:block w-72 flex-shrink-0">
              <div className="sticky top-6 bg-charcoal border border-white/10 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-white/8 flex items-center justify-between">
                  <h3 className="font-serif text-base text-ivory">Table {selectedTable.table_number}</h3>
                  <button onClick={() => setSelectedTableId(null)} className="text-ivory/30 hover:text-ivory transition-colors"><XCircle size={16} /></button>
                </div>
                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-xs text-ivory/40">Section</span>
                    <span className="font-sans text-xs text-ivory">{SECTION_LABELS[selectedTable.section] ?? selectedTable.section}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-xs text-ivory/40">Capacity</span>
                    <span className="font-sans text-xs text-ivory">{selectedTable.capacity} guests</span>
                  </div>

                  {mode === 'timeline' && (
                    <>
                      {selectedBooking ? (
                        <div className="bg-sky-500/10 border border-sky-500/25 rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-sans text-xs text-sky-300 font-semibold">{selectedBooking.guest_name}</span>
                            <span className="font-sans text-[10px] text-sky-400/70">{selectedBooking.booking_time}</span>
                          </div>
                          <div className="flex items-center gap-3 text-ivory/50 font-sans text-[10px]">
                            <span>{selectedBooking.party_size} guests</span>
                            <span className="capitalize">{selectedBooking.occasion.replace('_',' ')}</span>
                          </div>
                          {selectedBooking.special_requests && (
                            <p className="font-sans text-[10px] text-ivory/40 italic">"{selectedBooking.special_requests}"</p>
                          )}
                          {selectedBooking.add_ons?.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {selectedBooking.add_ons.map(a => (
                                <span key={a} className="font-sans text-[9px] bg-amber/10 text-amber/70 border border-amber/15 px-1.5 py-0.5 rounded-full capitalize">{a.replace('_',' ')}</span>
                              ))}
                            </div>
                          )}
                          <span className={`inline-block font-sans text-[9px] px-2 py-0.5 rounded-full border ${selectedBooking.status === 'seated' ? 'bg-amber/15 text-amber border-amber/20' : 'bg-sky-500/10 text-sky-300 border-sky-500/20'}`}>
                            {selectedBooking.status}
                          </span>
                        </div>
                      ) : (
                        <div className="bg-emerald-500/8 border border-emerald-500/15 rounded-lg p-3">
                          <p className="font-sans text-xs text-emerald-400">Free at {selectedTime}</p>
                          {nextBookingByTable[selectedTable.table_number] && (
                            <p className="font-sans text-[10px] text-ivory/30 mt-1">
                              Next booking: {nextBookingByTable[selectedTable.table_number].booking_time} — {nextBookingByTable[selectedTable.table_number].guest_name}
                            </p>
                          )}
                        </div>
                      )}

                      {/* All bookings for this table today */}
                      <div>
                        <p className="font-sans text-xs text-ivory/40 mb-2">All bookings today</p>
                        {dayBookings.filter(b => b.table_number === selectedTable.table_number).length === 0
                          ? <p className="font-sans text-[10px] text-ivory/25">None</p>
                          : dayBookings
                              .filter(b => b.table_number === selectedTable.table_number)
                              .sort((a, b) => a.booking_time.localeCompare(b.booking_time))
                              .map(b => (
                                <div key={b.id} className={`flex items-center justify-between py-1.5 border-b border-white/5 last:border-0 ${isBookingActive(b.booking_time, selectedTime) ? 'text-sky-300' : 'text-ivory/50'}`}>
                                  <span className="font-sans text-xs">{b.guest_name.split(' ')[0]}</span>
                                  <div className="flex items-center gap-2 font-sans text-[10px]">
                                    <span>{b.booking_time}</span>
                                    <span className="text-ivory/30">·</span>
                                    <span>{b.party_size}p</span>
                                  </div>
                                </div>
                              ))
                        }
                      </div>
                    </>
                  )}

                  {mode === 'live' && (
                    <>
                      {saving === selectedTable.id && (
                        <div className="flex items-center gap-2 text-amber/70">
                          <div className="w-3 h-3 border border-amber/70 border-t-transparent rounded-full animate-spin" />
                          <span className="font-sans text-xs">Saving...</span>
                        </div>
                      )}
                      <div>
                        <p className="font-sans text-xs text-ivory/40 mb-1.5">Notes</p>
                        <p className="font-sans text-xs text-ivory/70 leading-relaxed">{selectedTable.notes || '—'}</p>
                      </div>
                      <div>
                        <p className="font-sans text-xs text-ivory/40 mb-2">Section Staff</p>
                        {staff.filter(s => s.section === selectedTable.section && s.active).length === 0
                          ? <p className="font-sans text-xs text-ivory/25">No staff assigned</p>
                          : staff.filter(s => s.section === selectedTable.section && s.active).map(s => (
                            <div key={s.id} className="flex items-center justify-between py-1">
                              <span className="font-sans text-xs text-ivory/70">{s.name}</span>
                              <span className="font-sans text-[10px] text-ivory/30 bg-white/5 px-2 py-0.5 rounded-sm">{s.role}</span>
                            </div>
                          ))
                        }
                      </div>
                      <div>
                        <p className="font-sans text-xs text-ivory/40 mb-2">Change Status</p>
                        <div className="space-y-2">
                          {(Object.keys(STATUS_CONFIG) as StatusKey[]).map(key => {
                            const c = STATUS_CONFIG[key]; const SI = c.icon;
                            return (
                              <button key={key} onClick={() => handleStatusChange(selectedTable.id, key)}
                                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border transition-all text-left text-xs font-sans ${selectedTable.status === key ? `${c.color} font-semibold` : 'bg-white/3 border-white/8 text-ivory/50 hover:bg-white/6 hover:text-ivory'}`}>
                                <SI size={13} />{c.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
