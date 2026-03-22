import { useEffect, useState } from 'react';
import { Calendar, MapPin, Users, Lock, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Event, Page } from '../types';

interface EventsPageProps {
  onNavigate: (page: Page) => void;
  onOpenReservation: () => void;
}

const eventImages = [
  'https://images.pexels.com/photos/3407777/pexels-photo-3407777.jpeg',
  'https://images.pexels.com/photos/1579739/pexels-photo-1579739.jpeg',
  'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',
  'https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg',
  'https://images.pexels.com/photos/675951/pexels-photo-675951.jpeg',
];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function daysUntil(dateStr: string) {
  const now = new Date();
  const event = new Date(dateStr);
  const diff = Math.ceil((event.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Tonight';
  if (diff === 1) return 'Tomorrow';
  return `In ${diff} days`;
}

export function EventsPage({ onNavigate }: EventsPageProps) {
  const { user, member } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('events')
      .select('*')
      .order('event_date', { ascending: true })
      .then(({ data }) => {
        setEvents(data || []);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!member) return;
    supabase
      .from('event_registrations')
      .select('event_id')
      .eq('member_id', member.id)
      .then(({ data }) => {
        setRegistrations(new Set((data || []).map(r => r.event_id)));
      });
  }, [member]);

  const handleRegister = async (event: Event) => {
    if (!member) {
      onNavigate('signin');
      return;
    }
    if (registrations.has(event.id)) return;
    await supabase.from('event_registrations').insert({
      member_id: member.id,
      event_id: event.id,
      status: 'registered',
    });
    setRegistrations(prev => new Set([...prev, event.id]));
  };

  return (
    <div className="min-h-screen bg-midnight pt-24 pb-32">
      <div className="relative h-72 overflow-hidden mb-16">
        <img
          src="https://images.pexels.com/photos/1579739/pexels-photo-1579739.jpeg"
          alt="Events at Fuego"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight/60 via-midnight/40 to-midnight" />
        <div className="absolute inset-0 flex items-center container-pad">
          <div>
            <p className="font-sans text-xs tracking-[0.35em] uppercase text-gold mb-3 font-medium">Exclusive Experiences</p>
            <h1 className="font-serif text-6xl text-ivory">Events</h1>
            <div className="w-12 h-px bg-gold mt-4" />
          </div>
        </div>
      </div>

      <div className="container-pad">
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-charcoal border border-white/5 h-80 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, i) => {
              const isRegistered = registrations.has(event.id);
              const isMemberOnly = event.member_only;
              const canAccess = !isMemberOnly || !!user;

              return (
                <div key={event.id} className="group card-dark overflow-hidden flex flex-col">
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={event.image_url || eventImages[i % eventImages.length]}
                      alt={event.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 to-transparent" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      {isMemberOnly && (
                        <span className="flex items-center gap-1 font-sans text-[9px] tracking-widest uppercase px-2 py-1 bg-gold/80 text-midnight font-semibold">
                          <Lock size={9} /> Members Only
                        </span>
                      )}
                      <span className="font-sans text-[9px] tracking-widest uppercase px-2 py-1 bg-amber text-ivory font-semibold">
                        {daysUntil(event.event_date)}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-serif text-xl text-ivory mb-1 group-hover:text-amber transition-colors">{event.title}</h3>
                    <div className="w-8 h-px bg-gold/40 mb-3" />
                    <p className="font-sans text-ivory/50 text-xs leading-relaxed mb-4 flex-1">{event.description}</p>

                    <div className="space-y-1.5 mb-5">
                      <div className="flex items-center gap-2 text-xs text-ivory/40 font-sans">
                        <Calendar size={12} className="text-amber" />
                        {formatDate(event.event_date)} · {formatTime(event.event_date)}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-ivory/40 font-sans">
                        <Users size={12} className="text-amber" />
                        Limited to {event.capacity} guests
                      </div>
                      {event.ticket_price > 0 && (
                        <div className="flex items-center gap-2 text-xs font-sans">
                          <span className="text-amber font-semibold">${event.ticket_price} per person</span>
                        </div>
                      )}
                      {event.ticket_price === 0 && (
                        <span className="text-xs font-sans text-agave font-semibold">Complimentary</span>
                      )}
                    </div>

                    {canAccess ? (
                      <Button
                        fullWidth
                        variant={isRegistered ? 'dark' : 'amber'}
                        disabled={isRegistered}
                        onClick={() => handleRegister(event)}
                        size="sm"
                      >
                        {isRegistered ? 'You\'re Registered' : 'Register Now'}
                      </Button>
                    ) : (
                      <Button
                        fullWidth
                        variant="outline-gold"
                        onClick={() => onNavigate('signup')}
                        size="sm"
                      >
                        Join to Access <ArrowRight size={14} />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
