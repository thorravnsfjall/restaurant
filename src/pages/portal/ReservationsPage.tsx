import { useEffect, useState } from 'react';
import { CalendarPlus, Calendar, MapPin, Clock, Users, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import type { Booking } from '../../types';

interface ReservationsPageProps {
  onOpenReservation: () => void;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export function ReservationsPage({ onOpenReservation }: ReservationsPageProps) {
  const { member } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!member) return;
    supabase
      .from('bookings')
      .select('*')
      .eq('member_id', member.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setBookings(data || []);
        setLoading(false);
      });
  }, [member]);

  const upcoming = bookings.filter(b => new Date(b.booking_date) >= new Date() && b.status !== 'cancelled');
  const past = bookings.filter(b => new Date(b.booking_date) < new Date() || b.status === 'cancelled');

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-1 font-medium">Booking</p>
          <h1 className="font-serif text-4xl text-ivory">Reservations</h1>
        </div>
        <Button onClick={onOpenReservation}>
          <CalendarPlus size={16} /> New Reservation
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="bg-charcoal h-28 animate-pulse" />)}
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div>
              <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-4">Upcoming</p>
              <div className="space-y-3">
                {upcoming.map(booking => (
                  <BookingCard key={booking.id} booking={booking} />
                ))}
              </div>
            </div>
          )}

          {upcoming.length === 0 && (
            <div className="bg-charcoal border border-white/5 p-10 text-center">
              <Calendar size={32} className="text-amber/40 mx-auto mb-4" />
              <p className="font-serif text-xl text-ivory mb-2">No upcoming reservations</p>
              <p className="font-sans text-ivory/40 text-sm mb-6">Your next great evening starts here.</p>
              <Button onClick={onOpenReservation}>Make a Reservation</Button>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-4">Past Reservations</p>
              <div className="space-y-3">
                {past.map(booking => (
                  <BookingCard key={booking.id} booking={booking} isPast />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function BookingCard({ booking, isPast = false }: { booking: Booking; isPast?: boolean }) {
  return (
    <div className={`bg-charcoal border p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${isPast ? 'border-white/5 opacity-70' : 'border-white/10 hover:border-gold/20'} transition-colors`}>
      <div className="w-14 h-14 border border-amber/20 flex flex-col items-center justify-center flex-shrink-0 bg-amber/10">
        <span className="font-serif text-xl text-amber leading-none">{new Date(booking.booking_date).getDate()}</span>
        <span className="font-sans text-[9px] uppercase tracking-widest text-amber/60">
          {new Date(booking.booking_date).toLocaleDateString('en-US', { month: 'short' })}
        </span>
      </div>
      <div className="flex-1">
        <p className="font-sans font-semibold text-ivory text-sm">{booking.occasion} — {booking.guest_name}</p>
        <div className="flex flex-wrap gap-4 mt-1.5">
          <span className="flex items-center gap-1.5 text-xs text-ivory/40 font-sans">
            <Clock size={12} className="text-amber/60" /> {booking.booking_time}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-ivory/40 font-sans">
            <Users size={12} className="text-amber/60" /> {booking.party_size} guests
          </span>
          {booking.add_ons && booking.add_ons.length > 0 && (
            <span className="flex items-center gap-1.5 text-xs text-ivory/40 font-sans">
              <Check size={12} className="text-amber/60" /> {booking.add_ons.length} enhancement{booking.add_ons.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
      <span className={`font-sans text-xs uppercase tracking-widest px-2 py-1 flex-shrink-0 ${booking.status === 'confirmed' ? 'text-agave border border-agave/20 bg-agave/10' : 'text-ivory/30 border border-white/10'}`}>
        {booking.status}
      </span>
    </div>
  );
}
