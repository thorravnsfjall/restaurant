import { useState, useEffect } from 'react';
import { X, MapPin, Calendar, Clock, Users, ChevronRight, Check } from 'lucide-react';
import { Button } from './Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedLocation?: string;
}

const occasions = ['Casual Dinner', 'Date Night', 'Birthday', 'Anniversary', 'Business Dinner', 'Group Celebration', 'Private Event'];
const addOnOptions = ['Birthday cake arrangement', 'Tequila flight (3 selections)', 'Welcome cocktail package', 'Floral table setting', 'Sommelier pairing'];
const timeSlots = ['12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM'];

export function ReservationModal({ isOpen, onClose, preselectedLocation }: ReservationModalProps) {
  const { member } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [locations, setLocations] = useState<Array<{ id: string; name: string; neighborhood: string }>>([]);

  const [form, setForm] = useState({
    location_id: preselectedLocation || '',
    booking_date: '',
    booking_time: '7:00 PM',
    party_size: 2,
    occasion: 'Casual Dinner',
    special_requests: '',
    add_ons: [] as string[],
    guest_name: member?.name || '',
    guest_phone: member?.phone || '',
  });

  useEffect(() => {
    supabase.from('locations').select('id, name, neighborhood').then(({ data }) => {
      if (data) setLocations(data);
    });
  }, []);

  useEffect(() => {
    if (member) {
      setForm(f => ({ ...f, guest_name: member.name, guest_phone: member.phone }));
    }
  }, [member]);

  useEffect(() => {
    if (preselectedLocation) setForm(f => ({ ...f, location_id: preselectedLocation }));
  }, [preselectedLocation]);

  const toggleAddOn = (item: string) => {
    setForm(f => ({
      ...f,
      add_ons: f.add_ons.includes(item) ? f.add_ons.filter(a => a !== item) : [...f.add_ons, item],
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    const payload = {
      location_id: form.location_id || null,
      booking_date: form.booking_date,
      booking_time: form.booking_time,
      party_size: form.party_size,
      occasion: form.occasion,
      special_requests: form.special_requests,
      add_ons: form.add_ons,
      guest_name: form.guest_name,
      guest_phone: form.guest_phone,
      member_id: member?.id || null,
      status: 'confirmed',
    };
    await supabase.from('bookings').insert(payload);
    setLoading(false);
    setSuccess(true);
  };

  const reset = () => {
    setStep(1);
    setSuccess(false);
    setForm({
      location_id: preselectedLocation || '',
      booking_date: '',
      booking_time: '7:00 PM',
      party_size: 2,
      occasion: 'Casual Dinner',
      special_requests: '',
      add_ons: [],
      guest_name: member?.name || '',
      guest_phone: member?.phone || '',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-midnight/90 backdrop-blur-sm" onClick={reset} />
      <div className="relative bg-charcoal border border-white/10 rounded-sm w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-amber-lg">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans font-medium mb-1">Reserve</p>
            <h3 className="font-serif text-2xl text-ivory">Your Table</h3>
          </div>
          <button onClick={reset} className="text-ivory/40 hover:text-ivory transition-colors">
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-amber/20 border border-amber flex items-center justify-center mx-auto mb-6">
              <Check size={28} className="text-amber" />
            </div>
            <h4 className="font-serif text-3xl text-ivory mb-3">Reservation Confirmed</h4>
            <p className="text-ivory/60 font-sans text-sm mb-2">
              We look forward to welcoming you, <span className="text-ivory">{form.guest_name}</span>.
            </p>
            <p className="text-ivory/40 font-sans text-xs mb-8">
              A confirmation will be sent to your contact shortly.
            </p>
            {member && (
              <p className="text-amber font-sans text-sm mb-8">+50 points added to your account</p>
            )}
            <Button variant="outline-gold" onClick={reset} fullWidth>Close</Button>
          </div>
        ) : (
          <div className="p-6">
            <div className="flex gap-2 mb-8">
              {[1, 2, 3].map(s => (
                <div key={s} className={`h-0.5 flex-1 transition-all duration-300 ${step >= s ? 'bg-amber' : 'bg-white/10'}`} />
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Location</label>
                  <div className="grid grid-cols-1 gap-2">
                    {locations.map(loc => (
                      <button
                        key={loc.id}
                        onClick={() => setForm(f => ({ ...f, location_id: loc.id }))}
                        className={`flex items-center gap-3 p-4 border text-left transition-all duration-200 ${form.location_id === loc.id ? 'border-amber bg-amber/10' : 'border-white/10 hover:border-gold/30'}`}
                      >
                        <MapPin size={16} className={form.location_id === loc.id ? 'text-amber' : 'text-ivory/30'} />
                        <div>
                          <p className="font-sans font-medium text-ivory text-sm">{loc.name}</p>
                          <p className="font-sans text-ivory/40 text-xs">{loc.neighborhood}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Date</label>
                  <div className="relative">
                    <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ivory/30" />
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={form.booking_date}
                      onChange={e => setForm(f => ({ ...f, booking_date: e.target.value }))}
                      className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-3 pl-10 focus:outline-none focus:border-amber transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Time</label>
                    <div className="relative">
                      <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ivory/30 z-10" />
                      <select
                        value={form.booking_time}
                        onChange={e => setForm(f => ({ ...f, booking_time: e.target.value }))}
                        className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-3 pl-10 focus:outline-none focus:border-amber appearance-none"
                      >
                        {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Guests</label>
                    <div className="relative">
                      <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ivory/30" />
                      <select
                        value={form.party_size}
                        onChange={e => setForm(f => ({ ...f, party_size: Number(e.target.value) }))}
                        className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-3 pl-10 focus:outline-none focus:border-amber appearance-none"
                      >
                        {[1,2,3,4,5,6,7,8,10,12].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <Button
                  fullWidth
                  disabled={!form.location_id || !form.booking_date}
                  onClick={() => setStep(2)}
                >
                  Continue <ChevronRight size={16} />
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Occasion</label>
                  <div className="grid grid-cols-2 gap-2">
                    {occasions.map(occ => (
                      <button
                        key={occ}
                        onClick={() => setForm(f => ({ ...f, occasion: occ }))}
                        className={`px-3 py-2 text-xs font-sans border transition-all duration-200 text-left ${form.occasion === occ ? 'border-amber bg-amber/10 text-amber' : 'border-white/10 text-ivory/60 hover:border-gold/30'}`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Enhancements</label>
                  <div className="space-y-2">
                    {addOnOptions.map(item => (
                      <button
                        key={item}
                        onClick={() => toggleAddOn(item)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-sans border transition-all duration-200 text-left ${form.add_ons.includes(item) ? 'border-amber bg-amber/10 text-amber' : 'border-white/10 text-ivory/60 hover:border-gold/30'}`}
                      >
                        <div className={`w-4 h-4 border flex-shrink-0 flex items-center justify-center ${form.add_ons.includes(item) ? 'border-amber bg-amber' : 'border-white/30'}`}>
                          {form.add_ons.includes(item) && <Check size={10} className="text-ivory" />}
                        </div>
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Special Requests</label>
                  <textarea
                    value={form.special_requests}
                    onChange={e => setForm(f => ({ ...f, special_requests: e.target.value }))}
                    placeholder="Allergies, preferences, or anything we should know..."
                    rows={3}
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber resize-none placeholder:text-ivory/20"
                  />
                </div>

                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => setStep(1)} className="flex-1">Back</Button>
                  <Button onClick={() => setStep(3)} className="flex-1">Continue <ChevronRight size={16} /></Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Your Name</label>
                  <input
                    type="text"
                    value={form.guest_name}
                    onChange={e => setForm(f => ({ ...f, guest_name: e.target.value }))}
                    placeholder="Full name"
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                  />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    value={form.guest_phone}
                    onChange={e => setForm(f => ({ ...f, guest_phone: e.target.value }))}
                    placeholder="+1 (555) 000-0000"
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                  />
                </div>

                <div className="bg-midnight border border-white/5 p-4 space-y-2">
                  <p className="text-xs tracking-widest uppercase text-gold font-sans mb-3">Summary</p>
                  <div className="flex justify-between text-xs font-sans">
                    <span className="text-ivory/40">Location</span>
                    <span className="text-ivory">{locations.find(l => l.id === form.location_id)?.name || '—'}</span>
                  </div>
                  <div className="flex justify-between text-xs font-sans">
                    <span className="text-ivory/40">Date & Time</span>
                    <span className="text-ivory">{form.booking_date} at {form.booking_time}</span>
                  </div>
                  <div className="flex justify-between text-xs font-sans">
                    <span className="text-ivory/40">Party Size</span>
                    <span className="text-ivory">{form.party_size} guests</span>
                  </div>
                  <div className="flex justify-between text-xs font-sans">
                    <span className="text-ivory/40">Occasion</span>
                    <span className="text-ivory">{form.occasion}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => setStep(2)} className="flex-1">Back</Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!form.guest_name || !form.guest_phone || loading}
                    className="flex-1"
                  >
                    {loading ? 'Confirming...' : 'Confirm Table'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
