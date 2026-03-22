import { Star, Gift, Zap, Crown, Users, Calendar } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { Page } from '../../types';

interface MembershipSectionProps {
  onNavigate: (page: Page) => void;
}

const benefits = [
  { icon: Star, text: 'Earn points on every visit and redeem for exclusive experiences' },
  { icon: Gift, text: 'Birthday month rewards and surprise member perks' },
  { icon: Zap, text: 'Access to member-only offers and double points nights' },
  { icon: Crown, text: 'Priority reservations on our most sought-after evenings' },
  { icon: Calendar, text: 'Early access to exclusive tasting events and chef experiences' },
  { icon: Users, text: 'Refer friends and earn bonus points for every booking' },
];

const tiers = [
  { name: 'House Circle', points: '0+', color: '#C46A1A', desc: 'Join free, start earning' },
  { name: 'Silver Circle', points: '1,000+', color: '#9E9E9E', desc: '1.5x points, priority access' },
  { name: 'Gold Circle', points: '3,000+', color: '#B88A3B', desc: '2x points, monthly credit' },
  { name: 'Black Card', points: '7,000+', color: '#F5F0E6', desc: 'Ultimate access, 3x points' },
];

export function MembershipSection({ onNavigate }: MembershipSectionProps) {
  return (
    <section className="section-pad relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0B0B0D 0%, #1C1C21 50%, #0B0B0D 100%)' }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(196,106,26,0.12) 0%, transparent 60%)' }} />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />

      <div className="container-pad relative">
        <div className="text-center mb-16">
          <p className="font-sans text-xs tracking-[0.35em] uppercase text-gold mb-4 font-medium">Membership</p>
          <h2 className="font-serif text-5xl md:text-6xl text-ivory mb-6">
            Join The Ember Circle
          </h2>
          <div className="flex justify-center mb-6">
            <div className="w-12 h-px bg-gold" />
          </div>
          <p className="font-sans text-ivory/50 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            More than a loyalty program. A private club for those who believe dining should be an experience worth returning to.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-start mb-16">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans font-medium mb-8">Member Benefits</p>
            <div className="space-y-5">
              {benefits.map((b, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full border border-amber/30 flex items-center justify-center flex-shrink-0 bg-amber/10">
                    <b.icon size={16} className="text-amber" />
                  </div>
                  <p className="font-sans text-ivory/70 text-sm leading-relaxed pt-2">{b.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans font-medium mb-8">Membership Tiers</p>
            <div className="space-y-3">
              {tiers.map((tier, i) => (
                <div key={i} className="flex items-center gap-4 p-4 border border-white/5 hover:border-gold/20 transition-colors bg-midnight/50">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: tier.color }} />
                  <div className="flex-1">
                    <p className="font-sans font-semibold text-ivory text-sm">{tier.name}</p>
                    <p className="font-sans text-ivory/40 text-xs">{tier.desc}</p>
                  </div>
                  <span className="font-sans text-xs text-ivory/30 tracking-wide">{tier.points} pts</span>
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 border border-amber/20 bg-amber/5">
              <p className="font-serif text-2xl text-amber mb-2">500 Welcome Points</p>
              <p className="font-sans text-ivory/50 text-sm mb-6">
                Join free today and receive 500 bonus points — enough for your first complimentary cocktail.
              </p>
              <div className="flex gap-3">
                <Button onClick={() => onNavigate('signup')} fullWidth size="lg">
                  Join Free Today
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
