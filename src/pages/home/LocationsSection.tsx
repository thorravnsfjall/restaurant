import { MapPin, Clock, ArrowRight } from 'lucide-react';
import { SectionTitle } from '../../components/ui/SectionTitle';
import { Button } from '../../components/ui/Button';
import type { Page } from '../../types';

interface LocationsSectionProps {
  onNavigate: (page: Page) => void;
  onOpenReservation: () => void;
}

const locations = [
  {
    id: 'downtown',
    name: 'Fuego Downtown',
    tag: 'Flagship',
    neighborhood: 'Downtown District',
    address: '142 Ember Street, Downtown',
    hours: 'Mon–Thu 12–11 PM · Fri–Sat 12 PM–1 AM',
    mood: 'Intimate cocktail lounge meets refined dining. Stone walls. Candlelight. The original Fuego.',
    image: 'https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg',
    accent: '#C46A1A',
  },
  {
    id: 'waterfront',
    name: 'Fuego Waterfront',
    tag: 'Rooftop & Private Dining',
    neighborhood: 'Marina Quarter',
    address: '78 Harbour View, Marina Quarter',
    hours: 'Mon–Thu 12–11 PM · Fri–Sat 12 PM–1 AM',
    mood: 'Panoramic waterfront views, rooftop cocktail terrace, and private dining for elevated celebrations.',
    image: 'https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg',
    accent: '#B88A3B',
  },
];

export function LocationsSection({ onNavigate, onOpenReservation }: LocationsSectionProps) {
  return (
    <section className="section-pad bg-midnight">
      <div className="container-pad">
        <SectionTitle
          eyebrow="Two Locations"
          title="Choose Your House"
          subtitle="Both locations share the same obsession with quality, fire, and atmosphere — each with its own distinct character."
        />

        <div className="grid md:grid-cols-2 gap-6">
          {locations.map((loc, i) => (
            <div key={loc.id} className="group relative overflow-hidden" style={{ animationDelay: `${i * 0.2}s` }}>
              <div className="relative h-80 overflow-hidden">
                <img
                  src={loc.image}
                  alt={loc.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/30 to-transparent" />
                <div className="absolute top-4 left-4">
                  <span className="font-sans text-[10px] tracking-widest uppercase px-3 py-1 border border-gold/40 text-gold bg-midnight/80">
                    {loc.tag}
                  </span>
                </div>
              </div>

              <div className="bg-charcoal border border-white/5 group-hover:border-gold/20 transition-colors duration-300 p-6">
                <h3 className="font-serif text-2xl text-ivory mb-1">{loc.name}</h3>
                <div className="w-8 h-px bg-gold mb-4" />
                <p className="font-sans text-ivory/50 text-sm leading-relaxed mb-5">{loc.mood}</p>

                <div className="space-y-2 mb-6">
                  <div className="flex items-center gap-2 text-xs text-ivory/40 font-sans">
                    <MapPin size={12} className="text-amber flex-shrink-0" />
                    {loc.address}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-ivory/40 font-sans">
                    <Clock size={12} className="text-amber flex-shrink-0" />
                    {loc.hours}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button onClick={onOpenReservation} size="sm" className="flex-1">
                    Book This Location
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onNavigate('locations')}>
                    <ArrowRight size={16} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
