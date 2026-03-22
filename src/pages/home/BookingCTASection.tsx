import { Button } from '../../components/ui/Button';
import type { Page } from '../../types';

interface BookingCTASectionProps {
  onOpenReservation: () => void;
  onNavigate: (page: Page) => void;
}

export function BookingCTASection({ onOpenReservation, onNavigate }: BookingCTASectionProps) {
  return (
    <section className="section-pad bg-midnight relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(196,106,26,0.1) 0%, transparent 60%)' }} />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />

      <div className="container-pad relative text-center">
        <p className="font-sans text-xs tracking-[0.35em] uppercase text-gold mb-6 font-medium">Reserve Your Evening</p>
        <h2 className="font-serif text-5xl md:text-6xl lg:text-7xl text-ivory mb-6 leading-tight">
          Tonight Deserves<br />
          <em className="text-gradient-amber not-italic">Something Better.</em>
        </h2>
        <div className="flex justify-center mb-6">
          <div className="w-12 h-px bg-gold" />
        </div>
        <p className="font-sans text-ivory/50 text-lg mb-12 max-w-xl mx-auto">
          Tables fill quickly on weekends. Reserve yours now and let us take care of the rest.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
          <Button size="lg" onClick={onOpenReservation} className="min-w-[200px]">
            Book Downtown
          </Button>
          <Button size="lg" variant="outline-gold" onClick={onOpenReservation} className="min-w-[200px]">
            Book Waterfront
          </Button>
        </div>

        <p className="font-sans text-ivory/30 text-sm">
          Not a member yet?{' '}
          <button
            onClick={() => onNavigate('signup')}
            className="text-amber hover:text-gold transition-colors underline underline-offset-2"
          >
            Join The Ember Circle for free
          </button>{' '}
          and earn 500 welcome points.
        </p>
      </div>
    </section>
  );
}
