import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, CalendarDays, Users, ChevronDown, ToggleLeft, ToggleRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Event } from '../../types';

interface EventWithCount extends Event {
  registration_count: number;
}

interface Location {
  id: string;
  name: string;
}

interface FormState {
  title: string;
  description: string;
  event_date: string;
  location_id: string;
  ticket_price: number;
  capacity: number;
  member_only: boolean;
  image_url: string;
}

const BLANK_FORM: FormState = {
  title: '',
  description: '',
  event_date: '',
  location_id: '',
  ticket_price: 0,
  capacity: 50,
  member_only: false,
  image_url: '',
};

export function AdminEventsPage() {
  const [events, setEvents] = useState<EventWithCount[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Event | null>(null);
  const [form, setForm] = useState<FormState>(BLANK_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [registrantsEventId, setRegistrantsEventId] = useState<string | null>(null);
  const [registrants, setRegistrants] = useState<{ name: string; email: string; registered_at: string; status: string }[]>([]);
  const [loadingRegistrants, setLoadingRegistrants] = useState(false);
  const [timeFilter, setTimeFilter] = useState<'all' | 'upcoming' | 'past'>('upcoming');

  const fetchEvents = async () => {
    const [{ data: evData }, { data: regData }, { data: locs }] = await Promise.all([
      supabase.from('events').select('*').order('event_date', { ascending: false }),
      supabase.from('event_registrations').select('event_id'),
      supabase.from('locations').select('id, name'),
    ]);

    const countMap: Record<string, number> = {};
    (regData ?? []).forEach(r => {
      countMap[r.event_id] = (countMap[r.event_id] ?? 0) + 1;
    });

    setEvents((evData ?? []).map(e => ({ ...e, registration_count: countMap[e.id] ?? 0 })));
    setLocations(locs ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchEvents(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm(BLANK_FORM);
    setModalOpen(true);
  };

  const openEdit = (ev: Event) => {
    setEditTarget(ev);
    setForm({
      title: ev.title,
      description: ev.description ?? '',
      event_date: ev.event_date ? new Date(ev.event_date).toISOString().slice(0, 16) : '',
      location_id: ev.location_id ?? '',
      ticket_price: ev.ticket_price,
      capacity: ev.capacity,
      member_only: ev.member_only,
      image_url: ev.image_url ?? '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.event_date) return;
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      event_date: form.event_date,
      location_id: form.location_id || null,
      ticket_price: form.ticket_price,
      capacity: form.capacity,
      member_only: form.member_only,
      image_url: form.image_url.trim() || null,
    };
    if (editTarget) {
      await supabase.from('events').update(payload).eq('id', editTarget.id);
    } else {
      await supabase.from('events').insert(payload);
    }
    setSaving(false);
    setModalOpen(false);
    fetchEvents();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('events').delete().eq('id', id);
    setDeleteId(null);
    fetchEvents();
  };

  const openRegistrants = async (eventId: string) => {
    if (registrantsEventId === eventId) {
      setRegistrantsEventId(null);
      return;
    }
    setRegistrantsEventId(eventId);
    setLoadingRegistrants(true);
    const { data: regs } = await supabase
      .from('event_registrations')
      .select('member_id, registered_at, status')
      .eq('event_id', eventId);

    const memberIds = (regs ?? []).map(r => r.member_id);
    const { data: members } = memberIds.length
      ? await supabase.from('members').select('id, name, email').in('id', memberIds)
      : { data: [] };

    const memberMap = Object.fromEntries((members ?? []).map(m => [m.id, m]));
    setRegistrants(
      (regs ?? []).map(r => ({
        name: memberMap[r.member_id]?.name ?? 'Unknown',
        email: memberMap[r.member_id]?.email ?? '',
        registered_at: r.registered_at,
        status: r.status,
      }))
    );
    setLoadingRegistrants(false);
  };

  const today = new Date().toISOString();
  const displayed = events.filter(e => {
    if (timeFilter === 'upcoming') return e.event_date >= today;
    if (timeFilter === 'past') return e.event_date < today;
    return true;
  });

  return (
    <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Operations</p>
          <h1 className="font-serif text-3xl text-ivory">Events</h1>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-amber hover:bg-gold text-midnight font-sans text-sm font-semibold px-4 py-2.5 transition-colors"
        >
          <Plus size={15} />
          New Event
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {(['all', 'upcoming', 'past'] as const).map(f => (
          <button
            key={f}
            onClick={() => setTimeFilter(f)}
            className={`px-3 py-1.5 font-sans text-[11px] uppercase tracking-wider border transition-colors ${
              timeFilter === f
                ? 'bg-amber border-amber text-midnight'
                : 'border-white/10 text-ivory/40 hover:border-white/30 hover:text-ivory'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
        </div>
      ) : displayed.length === 0 ? (
        <div className="bg-charcoal border border-white/8 py-16 text-center">
          <CalendarDays size={28} className="text-ivory/10 mx-auto mb-3" />
          <p className="font-sans text-sm text-ivory/30">No events found.</p>
          <button onClick={openCreate} className="mt-4 font-sans text-xs text-amber hover:underline">
            Create your first event
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map(ev => {
            const isPast = ev.event_date < today;
            const fillPct = ev.capacity > 0 ? Math.min((ev.registration_count / ev.capacity) * 100, 100) : 0;
            return (
              <div key={ev.id} className={`bg-charcoal border border-white/8 ${isPast ? 'opacity-60' : ''}`}>
                <div className="p-5 flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-sans text-[10px] uppercase tracking-wider text-ivory/30 border border-white/10 px-2 py-0.5">
                        {new Date(ev.event_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      {ev.member_only && (
                        <span className="font-sans text-[10px] uppercase tracking-wider text-amber border border-amber/20 bg-amber/5 px-2 py-0.5">
                          Members Only
                        </span>
                      )}
                      {isPast && (
                        <span className="font-sans text-[10px] uppercase tracking-wider text-ivory/30 border border-white/8 px-2 py-0.5">Past</span>
                      )}
                    </div>
                    <p className="font-serif text-xl text-ivory mb-1 truncate">{ev.title}</p>
                    {ev.description && (
                      <p className="font-sans text-xs text-ivory/40 line-clamp-2 mb-3">{ev.description}</p>
                    )}
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 flex-1">
                        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber/70 rounded-full transition-all"
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                        <span className="font-sans text-xs text-ivory/40 shrink-0">
                          {ev.registration_count}/{ev.capacity}
                        </span>
                      </div>
                      {ev.ticket_price > 0 && (
                        <span className="font-sans text-sm text-gold">${ev.ticket_price}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openRegistrants(ev.id)}
                      className={`p-2 transition-colors ${registrantsEventId === ev.id ? 'text-amber' : 'text-ivory/30 hover:text-amber'}`}
                      title="View registrants"
                    >
                      <Users size={15} />
                    </button>
                    <button onClick={() => openEdit(ev)} className="p-2 text-ivory/30 hover:text-amber transition-colors">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => setDeleteId(ev.id)} className="p-2 text-ivory/30 hover:text-red-400 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {registrantsEventId === ev.id && (
                  <div className="border-t border-white/8 px-5 py-4">
                    <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-3">Registrants</p>
                    {loadingRegistrants ? (
                      <div className="flex justify-center py-4">
                        <div className="w-5 h-5 border-2 border-amber border-t-transparent rounded-full animate-spin" />
                      </div>
                    ) : registrants.length === 0 ? (
                      <p className="font-sans text-xs text-ivory/30">No registrations yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {registrants.map((r, i) => (
                          <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                            <div>
                              <p className="font-sans text-sm text-ivory">{r.name}</p>
                              <p className="font-sans text-xs text-ivory/30">{r.email}</p>
                            </div>
                            <div className="text-right">
                              <span className={`font-sans text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                                r.status === 'registered' ? 'text-agave border-agave/20 bg-agave/5' : 'text-ivory/40 border-white/10'
                              }`}>{r.status}</span>
                              <p className="font-sans text-[10px] text-ivory/20 mt-1">
                                {new Date(r.registered_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-midnight/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/12 w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
              <h2 className="font-serif text-xl text-ivory">{editTarget ? 'Edit Event' : 'New Event'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-ivory/30 hover:text-ivory">
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Mezcal Masterclass"
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                />
              </div>

              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={3}
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber resize-none placeholder:text-ivory/20"
                />
              </div>

              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Date & Time *</label>
                <input
                  type="datetime-local"
                  value={form.event_date}
                  onChange={e => setForm(p => ({ ...p, event_date: e.target.value }))}
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Location</label>
                  <div className="relative">
                    <select
                      value={form.location_id}
                      onChange={e => setForm(p => ({ ...p, location_id: e.target.value }))}
                      className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2.5 focus:outline-none focus:border-amber appearance-none"
                    >
                      <option value="">Any location</option>
                      {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                    <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/30 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Capacity</label>
                  <input
                    type="number"
                    value={form.capacity}
                    onChange={e => setForm(p => ({ ...p, capacity: parseInt(e.target.value) || 0 }))}
                    min={0}
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber"
                  />
                </div>
              </div>

              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Ticket Price ($)</label>
                <input
                  type="number"
                  value={form.ticket_price}
                  onChange={e => setForm(p => ({ ...p, ticket_price: parseFloat(e.target.value) || 0 }))}
                  min={0}
                  step={0.01}
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber"
                />
              </div>

              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Image URL</label>
                <input
                  type="url"
                  value={form.image_url}
                  onChange={e => setForm(p => ({ ...p, image_url: e.target.value }))}
                  placeholder="https://..."
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setForm(p => ({ ...p, member_only: !p.member_only }))}
                  className={`transition-colors ${form.member_only ? 'text-agave' : 'text-ivory/30'}`}
                >
                  {form.member_only ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                </button>
                <span className="font-sans text-sm text-ivory/50">
                  {form.member_only ? 'Members only — public cannot register' : 'Open to public'}
                </span>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/8 flex gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="flex-1 border border-white/10 text-ivory/50 hover:text-ivory hover:border-white/30 font-sans text-sm py-2.5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.title.trim() || !form.event_date}
                className="flex-1 bg-amber hover:bg-gold text-midnight font-sans text-sm font-semibold py-2.5 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : editTarget ? 'Save Changes' : 'Create Event'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-midnight/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/12 w-full max-w-sm p-6 text-center">
            <Trash2 size={28} className="text-red-400 mx-auto mb-3" />
            <p className="font-serif text-xl text-ivory mb-2">Delete Event?</p>
            <p className="font-sans text-sm text-ivory/40 mb-6">This will also remove all registrations.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 border border-white/10 text-ivory/50 hover:text-ivory font-sans text-sm py-2.5 transition-colors">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-sans text-sm font-semibold py-2.5 transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
