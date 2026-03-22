import { CalendarPlus, Star, Phone } from 'lucide-react';
import type { Page } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface MobileBarProps {
  onOpenReservation: () => void;
  onNavigate: (page: Page) => void;
}

export function MobileBar({ onOpenReservation, onNavigate }: MobileBarProps) {
  const { user } = useAuth();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-midnight/95 backdrop-blur-md border-t border-white/10 safe-area-pb">
      <div className="flex items-stretch h-16">
        <button
          onClick={onOpenReservation}
          className="flex-1 flex flex-col items-center justify-center gap-1 bg-amber hover:bg-amber-dark transition-colors"
        >
          <CalendarPlus size={18} className="text-ivory" />
          <span className="font-sans text-[10px] font-semibold text-ivory tracking-wide uppercase">Book Table</span>
        </button>
        <div className="w-px bg-white/10" />
        <button
          onClick={() => onNavigate(user ? 'portal-dashboard' : 'signup')}
          className="flex-1 flex flex-col items-center justify-center gap-1 hover:bg-white/5 transition-colors"
        >
          <Star size={18} className="text-gold" />
          <span className="font-sans text-[10px] font-semibold text-ivory/60 tracking-wide uppercase">
            {user ? 'My Circle' : 'Join VIP'}
          </span>
        </button>
        <div className="w-px bg-white/10" />
        <a
          href="tel:+15552345678"
          className="flex-1 flex flex-col items-center justify-center gap-1 hover:bg-white/5 transition-colors"
        >
          <Phone size={18} className="text-ivory/60" />
          <span className="font-sans text-[10px] font-semibold text-ivory/60 tracking-wide uppercase">Call</span>
        </a>
      </div>
    </div>
  );
}
