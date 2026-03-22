import { useEffect, useState } from 'react';
import { Calendar, Users, Lock, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import type { Event, EventRegistration } from '../../types';

const eventImages = [
  'https://images.pexels.com/photos/3407777/pexels-photo-3407777.jpeg',
  'https://images.pexels.com/photos/1579739/pexels-photo-1579739.jpeg',
  'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',
  'https://images.pexels.com/photos/675951/pexels-photo-675951.jpeg',
  'https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg',
];

function formatEventDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function formatEventTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function PortalEventsPage() {
  const { member } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [registering, setRegistering] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('events').select('*').order('event_date', { ascending: true }).then(({ data }) => {
      setEvents(data || []);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!member) return;
    supabase.from('event_registrations').select('*').eq('member_id', member.id).then(({ data }) => {
      setRegistrations(data || []);
    });
  }, [member]);

  const isRegistered = (eventId: string) => registrations.some(r => r.event_id === eventId);

  const handleRegister = async (event: Event) => {
    if (!member || isRegistered(event.id)) return;
    setRegistering(event.id);
    await supabase.from('event_registrations').insert({
      member_id: member.id,
      event_id: event.id,
      status: 'registered',
    });
    const { data } = await supabase.from('event_registrations').select('*').eq('member_id', member.id);
    setRegistrations(data || []);
    setRegistering(null);
  };

  if (loading) return (
    <div className="grid md:grid-cols-2 gap-5">
      {Array.from({ length: 4 }).map((_, i) => <div key={i} className="bg-charcoal border border-white/5 h-64 animate-pulse" />)}
    </div>
  );

  const myRegistrations = registrations.filter(r => r.status === 'registered');
  const myEvents = events.filter(e => isRegistered(e.id));
  const availableEvents = events.filter(e => !isRegistered(e.id));

  return (
    <div className="space-y-10">
      <div>
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-1 font-medium">Experiences</p>
        <h1 className="font-serif text-4xl text-ivory">Events</h1>
      </div>

      {myEvents.length > 0 && (
        <div>
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-4 flex items-center gap-2">
            <Check size={12} className="text-agave" /> You're Registered ({myRegistrations.length})
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {myEvents.map((event, i) => (
              <div key={event.id} className="bg-charcoal border border-agave/20 p-5 flex gap-4">
                <div className="w-14 h-14 border border-agave/20 flex flex-col items-center justify-center flex-shrink-0 bg-agave/10">
                  <span className="font-serif text-xl text-agave leading-none">{new Date(event.event_date).getDate()}</span>
                  <span className="font-sans text-[9px] uppercase tracking-widest text-agave/60">
                    {new Date(event.event_date).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                </div>
                <div>
                  <p className="font-sans font-semibold text-ivory text-sm">{event.title}</p>
                  <p className="font-sans text-ivory/40 text-xs mt-1">{formatEventTime(event.event_date)}</p>
                  <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-sans uppercase tracking-widest text-agave border border-agave/20 px-1.5 py-0.5">
                    <Check size={8} /> Registered
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-4">Upcoming Events</p>
        <div className="grid md:grid-cols-2 gap-5">
          {availableEvents.map((event, i) => (
            <div key={event.id} className="group bg-charcoal border border-white/5 hover:border-amber/20 transition-colors overflow-hidden flex flex-col">
              <div className="relative h-44 overflow-hidden">
                <img
                  src={event.image_url || eventImages[i % eventImages.length]}
                  alt={event.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 to-transparent" />
                {event.member_only && (
                  <div className="absolute top-3 left-3">
                    <span className="flex items-center gap-1 font-sans text-[9px] tracking-widest uppercase px-2 py-1 bg-gold text-midnight font-semibold">
                      <Lock size={9} /> Members Only
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-serif text-xl text-ivory mb-1 group-hover:text-amber transition-colors">{event.title}</h3>
                <div className="w-6 h-px bg-gold/30 mb-3" />
                <p className="font-sans text-ivory/40 text-xs leading-relaxed mb-4 flex-1">{event.description}</p>
                <div className="flex items-center gap-4 mb-4 text-xs font-sans text-ivory/40">
                  <span className="flex items-center gap-1.5"><Calendar size={12} className="text-amber" /> {formatEventDate(event.event_date)}</span>
                  <span className="flex items-center gap-1.5"><Users size={12} className="text-amber" /> {event.capacity} capacity</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-sans font-semibold text-amber text-sm">
                    {event.ticket_price > 0 ? `$${event.ticket_price}` : 'Complimentary'}
                  </span>
                  <Button
                    size="sm"
                    disabled={registering === event.id}
                    onClick={() => handleRegister(event)}
                  >
                    {registering === event.id ? 'Registering...' : 'Register'}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
