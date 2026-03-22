import { MapPin, Phone, Clock, Instagram, Facebook } from 'lucide-react';
import type { Page } from '../../types';
import { Button } from '../ui/Button';

interface FooterProps {
  onNavigate: (page: Page) => void;
  onOpenReservation: () => void;
}

export function Footer({ onNavigate, onOpenReservation }: FooterProps) {
  return (
    <footer className="bg-midnight border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="lg:col-span-1">
            <button onClick={() => onNavigate('home')} className="flex items-center mb-4 group">
              <img
                src="/freepik__make-a-more-eligant-3d-version-of-this-logo__58716.jpeg"
                alt="La Cucina"
                className="h-16 w-16 rounded-full object-cover group-hover:shadow-amber transition-shadow"
              />
            </button>
            <p className="font-sans text-ivory/40 text-sm leading-relaxed mb-6">
              Modern Mexican Kitchen &amp; Cocktail House. Fire-lit atmosphere, signature mezcal, and refined cuisine across two premium locations.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-9 h-9 border border-white/10 flex items-center justify-center text-ivory/40 hover:text-amber hover:border-amber/30 transition-all">
                <Instagram size={16} />
              </a>
              <a href="#" className="w-9 h-9 border border-white/10 flex items-center justify-center text-ivory/40 hover:text-amber hover:border-amber/30 transition-all">
                <Facebook size={16} />
              </a>
            </div>
          </div>

          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans font-medium mb-5">Fuego Downtown</p>
            <div className="space-y-3">
              <div className="flex gap-3 text-sm">
                <MapPin size={14} className="text-ivory/30 flex-shrink-0 mt-0.5" />
                <span className="text-ivory/50 font-sans">142 Ember Street, Downtown</span>
              </div>
              <div className="flex gap-3 text-sm">
                <Phone size={14} className="text-ivory/30 flex-shrink-0 mt-0.5" />
                <span className="text-ivory/50 font-sans">+1 (555) 234-5678</span>
              </div>
              <div className="flex gap-3 text-sm">
                <Clock size={14} className="text-ivory/30 flex-shrink-0 mt-0.5" />
                <div className="text-ivory/50 font-sans">
                  <p>Mon–Thu: 12–11 PM</p>
                  <p>Fri–Sat: 12 PM–1 AM</p>
                  <p>Sun: 1–10 PM</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans font-medium mb-5">Fuego Waterfront</p>
            <div className="space-y-3">
              <div className="flex gap-3 text-sm">
                <MapPin size={14} className="text-ivory/30 flex-shrink-0 mt-0.5" />
                <span className="text-ivory/50 font-sans">78 Harbour View, Marina Quarter</span>
              </div>
              <div className="flex gap-3 text-sm">
                <Phone size={14} className="text-ivory/30 flex-shrink-0 mt-0.5" />
                <span className="text-ivory/50 font-sans">+1 (555) 876-5432</span>
              </div>
              <div className="flex gap-3 text-sm">
                <Clock size={14} className="text-ivory/30 flex-shrink-0 mt-0.5" />
                <div className="text-ivory/50 font-sans">
                  <p>Mon–Thu: 12–11 PM</p>
                  <p>Fri–Sat: 12 PM–1 AM</p>
                  <p>Sun: 1–10 PM</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans font-medium mb-5">Navigate</p>
            <div className="space-y-3">
              {([['menu', 'Menu'], ['cocktails', 'Cocktails'], ['events', 'Events'], ['locations', 'Locations'], ['portal-dashboard', 'My Circle'], ['signup', 'Join The Ember Circle']] as Array<[Page, string]>).map(([page, label]) => (
                <button key={page} onClick={() => onNavigate(page)} className="block text-sm text-ivory/50 hover:text-amber transition-colors font-sans">
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <Button size="sm" onClick={onOpenReservation}>Book a Table</Button>
            <Button size="sm" variant="outline-gold" onClick={() => onNavigate('signup')}>
              Join The Ember Circle
            </Button>
          </div>
          <p className="font-sans text-xs text-ivory/20">
            © {new Date().getFullYear()} Fuego. Modern Mexican Kitchen &amp; Cocktail House. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
