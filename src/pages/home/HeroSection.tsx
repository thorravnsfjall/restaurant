import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { Page } from '../../types';

interface HeroSectionProps {
  onOpenReservation: () => void;
  onNavigate: (page: Page) => void;
}

export function HeroSection({ onOpenReservation, onNavigate }: HeroSectionProps) {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const onScroll = () => {
      const scrolled = window.scrollY;
      el.style.transform = `translateY(${scrolled * 0.3}px)`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="relative h-screen min-h-[700px] flex items-center overflow-hidden">
      <div ref={heroRef} className="absolute inset-0 will-change-transform">
        <img
          src="https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg"
          alt="Fuego restaurant atmosphere"
          className="w-full h-full object-cover scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight/80 via-midnight/50 to-midnight" />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight/60 via-transparent to-transparent" />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 60% 40%, rgba(196,106,26,0.12) 0%, transparent 60%)' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 w-full">
        <div className="flex items-center justify-between gap-8">
          <div className="max-w-xl flex-shrink-0">
            <p className="font-sans text-xs tracking-[0.35em] uppercase text-gold mb-6 opacity-0 animate-fade-up" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
              Modern Mexican Kitchen &amp; Cocktail House
            </p>
            <h1 className="font-serif text-6xl md:text-7xl lg:text-8xl text-ivory leading-[0.95] mb-6 opacity-0 animate-fade-up" style={{ animationDelay: '0.4s', animationFillMode: 'forwards' }}>
              Crafted<br />
              <em className="text-gradient-amber not-italic">Fire.</em><br />
              Refined<br />Flavor.
            </h1>
            <p className="font-sans text-ivory/60 text-base md:text-lg leading-relaxed mb-10 max-w-md opacity-0 animate-fade-up" style={{ animationDelay: '0.6s', animationFillMode: 'forwards' }}>
              Signature cocktails. Modern Mexican cuisine. An atmosphere built for unforgettable evenings.
            </p>
            <div className="flex flex-wrap gap-4 opacity-0 animate-fade-up" style={{ animationDelay: '0.8s', animationFillMode: 'forwards' }}>
              <Button onClick={onOpenReservation} size="lg">
                Book a Table
              </Button>
              <Button variant="outline-gold" size="lg" onClick={() => onNavigate('signup')}>
                Join The Ember Circle
              </Button>
              <Button variant="ghost" size="lg" onClick={() => onNavigate('menu')}>
                View Menu
              </Button>
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-center flex-shrink-0 opacity-0 animate-fade-up" style={{ animationDelay: '0.5s', animationFillMode: 'forwards' }}>
            <div className="relative">
              <div className="absolute inset-0 rounded-full blur-3xl opacity-30 scale-110" style={{ background: 'radial-gradient(circle, rgba(196,106,26,0.8) 0%, transparent 70%)' }} />
              <img
                src="/freepik__make-a-more-eligant-3d-version-of-this-logo__58716.jpeg"
                alt="La Cucina"
                className="relative w-80 h-80 xl:w-96 xl:h-96 rounded-full object-cover"
                style={{ filter: 'drop-shadow(0 0 60px rgba(196,106,26,0.35)) drop-shadow(0 0 20px rgba(196,106,26,0.2))' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 opacity-60">
        <span className="font-sans text-xs tracking-widest uppercase text-ivory/40">Discover</span>
        <ChevronDown size={20} className="text-ivory/40 animate-bounce" />
      </div>
    </section>
  );
}
