import { Sparkles, Users, Wine, ChefHat } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { Page } from '../../types';

interface PrivateEventsSectionProps {
  onNavigate: (page: Page) => void;
  onOpenReservation: () => void;
}

const eventTypes = [
  { icon: Sparkles, label: 'Birthday Celebrations' },
  { icon: Users, label: 'Corporate Dinners' },
  { icon: Wine, label: 'Tequila & Mezcal Tastings' },
  { icon: ChefHat, label: "Chef's Table Experiences" },
];

export function PrivateEventsSection({ onNavigate, onOpenReservation }: PrivateEventsSectionProps) {
  return (
    <section className="relative h-[600px] flex items-center overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="https://images.pexels.com/photos/1579739/pexels-photo-1579739.jpeg"
          alt="Private dining at Fuego"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-midnight/80" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(11,11,13,0.9) 0%, rgba(11,11,13,0.4) 100%)' }} />
      </div>

      <div className="relative z-10 container-pad w-full">
        <div className="max-w-2xl">
          <p className="font-sans text-xs tracking-[0.35em] uppercase text-gold mb-5 font-medium">Private Experiences</p>
          <h2 className="font-serif text-5xl md:text-6xl text-ivory mb-4 leading-tight">
            Your Night.<br />Your Rules.
          </h2>
          <div className="w-12 h-px bg-gold mb-6" />
          <p className="font-sans text-ivory/60 text-base leading-relaxed mb-10 max-w-lg">
            From intimate date nights to grand celebrations — our private dining rooms and exclusive chef experiences are designed for those who expect more.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
            {eventTypes.map((type, i) => (
              <div key={i} className="flex flex-col items-center gap-2 text-center">
                <div className="w-12 h-12 border border-amber/30 flex items-center justify-center bg-amber/10">
                  <type.icon size={18} className="text-amber" />
                </div>
                <p className="font-sans text-xs text-ivory/60 leading-tight">{type.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4">
            <Button size="lg" onClick={onOpenReservation}>Plan an Experience</Button>
            <Button size="lg" variant="outline-gold" onClick={() => onNavigate('events')}>View Events</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
