import type { Page } from '../../types';
import { HeroSection } from './HeroSection';
import { LocationsSection } from './LocationsSection';
import { SignatureDishesSection } from './SignatureDishesSection';
import { CocktailSection } from './CocktailSection';
import { MembershipSection } from './MembershipSection';
import { PrivateEventsSection } from './PrivateEventsSection';
import { SocialProofSection } from './SocialProofSection';
import { BookingCTASection } from './BookingCTASection';

interface HomePageProps {
  onOpenReservation: () => void;
  onNavigate: (page: Page) => void;
}

export function HomePage({ onOpenReservation, onNavigate }: HomePageProps) {
  return (
    <div>
      <HeroSection onOpenReservation={onOpenReservation} onNavigate={onNavigate} />
      <LocationsSection onNavigate={onNavigate} onOpenReservation={onOpenReservation} />
      <SignatureDishesSection onNavigate={onNavigate} />
      <CocktailSection onNavigate={onNavigate} />
      <MembershipSection onNavigate={onNavigate} />
      <PrivateEventsSection onNavigate={onNavigate} onOpenReservation={onOpenReservation} />
      <SocialProofSection />
      <BookingCTASection onOpenReservation={onOpenReservation} onNavigate={onNavigate} />
    </div>
  );
}
