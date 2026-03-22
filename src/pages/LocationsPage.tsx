import { useEffect, useState } from 'react';
import { MapPin, Phone, Clock, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { supabase } from '../lib/supabase';
import type { Location, Page } from '../types';

interface LocationsPageProps {
  onOpenReservation: () => void;
  onNavigate: (page: Page) => void;
}

const locationImages: Record<string, string> = {
  'Fuego Downtown': 'https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg',
  'Fuego Waterfront': 'https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg',
};

const locationInteriors: Record<string, string[]> = {
  'Fuego Downtown': [
    'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',
    'https://images.pexels.com/photos/3407777/pexels-photo-3407777.jpeg',
    'https://images.pexels.com/photos/675951/pexels-photo-675951.jpeg',
  ],
  'Fuego Waterfront': [
    'https://images.pexels.com/photos/1579739/pexels-photo-1579739.jpeg',
    'https://images.pexels.com/photos/1304540/pexels-photo-1304540.jpeg',
    'https://images.pexels.com/photos/566566/pexels-photo-566566.jpeg',
  ],
};

export function LocationsPage({ onOpenReservation }: LocationsPageProps) {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('locations').select('*').then(({ data }) => {
      setLocations(data || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-midnight pt-24 pb-32">
      <div className="relative h-72 overflow-hidden mb-20">
        <img
          src="https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg"
          alt="Fuego locations"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight/60 via-midnight/40 to-midnight" />
        <div className="absolute inset-0 flex items-center container-pad">
          <div>
            <p className="font-sans text-xs tracking-[0.35em] uppercase text-gold mb-3 font-medium">Find Us</p>
            <h1 className="font-serif text-6xl text-ivory">Our Locations</h1>
            <div className="w-12 h-px bg-gold mt-4" />
          </div>
        </div>
      </div>

      <div className="container-pad">
        {loading ? (
          <div className="space-y-20">
            {[1, 2].map(i => (
              <div key={i} className="bg-charcoal border border-white/5 h-80 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-24">
            {locations.map((loc, i) => {
              const heroImg = locationImages[loc.name] || 'https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg';
              const interiors = locationInteriors[loc.name] || [];
              const hours = loc.hours as Record<string, string>;

              return (
                <div key={loc.id} className={`grid lg:grid-cols-2 gap-12 items-center ${i % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
                  <div className={i % 2 === 1 ? 'lg:order-2' : ''}>
                    <div className="relative h-96 overflow-hidden mb-4">
                      <img
                        src={heroImg}
                        alt={loc.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-midnight/40 to-transparent" />
                      <div className="absolute top-4 left-4">
                        <span className="font-sans text-[10px] tracking-widest uppercase px-3 py-1 border border-gold/40 text-gold bg-midnight/80">
                          {loc.neighborhood}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {interiors.map((img, j) => (
                        <div key={j} className="h-24 overflow-hidden">
                          <img src={img} alt="" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={i % 2 === 1 ? 'lg:order-1' : ''}>
                    <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-3 font-medium">Location {i + 1}</p>
                    <h2 className="font-serif text-4xl md:text-5xl text-ivory mb-4">{loc.name}</h2>
                    <div className="w-12 h-px bg-gold mb-6" />
                    <p className="font-sans text-ivory/60 text-base leading-relaxed mb-8">{loc.description}</p>

                    <div className="space-y-4 mb-8">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 flex items-center justify-center border border-amber/30 flex-shrink-0">
                          <MapPin size={14} className="text-amber" />
                        </div>
                        <div>
                          <p className="font-sans text-xs uppercase tracking-widest text-ivory/30 mb-1">Address</p>
                          <p className="font-sans text-ivory/70 text-sm">{loc.address}</p>
                        </div>
                      </div>

                      {loc.phone && (
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 flex items-center justify-center border border-amber/30 flex-shrink-0">
                            <Phone size={14} className="text-amber" />
                          </div>
                          <div>
                            <p className="font-sans text-xs uppercase tracking-widest text-ivory/30 mb-1">Phone</p>
                            <a href={`tel:${loc.phone}`} className="font-sans text-ivory/70 text-sm hover:text-amber transition-colors">
                              {loc.phone}
                            </a>
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 flex items-center justify-center border border-amber/30 flex-shrink-0">
                          <Clock size={14} className="text-amber" />
                        </div>
                        <div>
                          <p className="font-sans text-xs uppercase tracking-widest text-ivory/30 mb-2">Hours</p>
                          <div className="space-y-1">
                            {Object.entries(hours).map(([day, time]) => (
                              <div key={day} className="flex justify-between gap-8 text-sm font-sans">
                                <span className="text-ivory/40">{day}</span>
                                <span className="text-ivory/70">{time}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Button onClick={onOpenReservation}>
                        Book This Location
                      </Button>
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(loc.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="ghost">
                          Get Directions <ArrowRight size={16} />
                        </Button>
                      </a>
                    </div>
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
