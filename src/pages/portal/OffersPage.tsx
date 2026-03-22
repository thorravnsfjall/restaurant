import { useEffect, useState } from 'react';
import { Clock, Check, Lock, Tag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import type { Offer, OfferClaim } from '../../types';

const tierOrder = ['House Circle', 'Silver Circle', 'Gold Circle', 'Black Card'];

function timeLeft(dateStr: string): string {
  const diff = new Date(dateStr).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `${days}d ${hours}h left`;
  return `${hours}h left`;
}

const typeLabels: Record<string, { label: string; color: string }> = {
  multiplier: { label: 'Points Multiplier', color: 'text-amber border-amber/30' },
  discount: { label: 'Discount', color: 'text-gold border-gold/30' },
  experience: { label: 'Experience', color: 'text-agave border-agave/30' },
  points: { label: 'Bonus Points', color: 'text-ivory/60 border-white/20' },
};

export function OffersPage() {
  const { member } = useAuth();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [claims, setClaims] = useState<OfferClaim[]>([]);
  const [claiming, setClaiming] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('offers').select('*').eq('active', true).then(({ data }) => {
      setOffers(data || []);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!member) return;
    supabase.from('offer_claims').select('*').eq('member_id', member.id).then(({ data }) => setClaims(data || []));
  }, [member]);

  const canAccess = (offer: Offer) => {
    if (!member) return false;
    return tierOrder.indexOf(member.tier) >= tierOrder.indexOf(offer.tier_required);
  };

  const isClaimed = (offerId: string) => claims.some(c => c.offer_id === offerId);

  const handleClaim = async (offer: Offer) => {
    if (!member) return;
    setClaiming(offer.id);
    await supabase.from('offer_claims').insert({ member_id: member.id, offer_id: offer.id });
    const { data } = await supabase.from('offer_claims').select('*').eq('member_id', member.id);
    setClaims(data || []);
    setClaiming(null);
  };

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 gap-5">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="bg-charcoal border border-white/5 h-44 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-1 font-medium">Personalized</p>
        <h1 className="font-serif text-4xl text-ivory">Your Offers</h1>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {offers.map(offer => {
          const accessible = canAccess(offer);
          const claimed = isClaimed(offer.id);
          const isLoading = claiming === offer.id;
          const typeConfig = typeLabels[offer.discount_type] || typeLabels.experience;

          return (
            <div
              key={offer.id}
              className={`bg-charcoal border transition-all duration-300 overflow-hidden ${
                claimed ? 'border-agave/20 opacity-70' : accessible ? 'border-white/10 hover:border-amber/20' : 'border-white/5 opacity-60'
              }`}
            >
              <div className={`h-1 w-full ${claimed ? 'bg-agave/50' : accessible ? 'bg-amber' : 'bg-white/10'}`} />
              <div className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 border border-amber/20 flex items-center justify-center flex-shrink-0 bg-amber/10">
                    <Tag size={16} className="text-amber" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-serif text-lg text-ivory">{offer.title}</h3>
                      {!accessible && (
                        <span className="flex items-center gap-1 text-[9px] font-sans uppercase tracking-widest text-gold/60 border border-gold/20 px-1.5 py-0.5">
                          <Lock size={8} /> {offer.tier_required}
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] font-sans uppercase tracking-widest border px-2 py-0.5 ${typeConfig.color}`}>
                      {typeConfig.label}
                    </span>
                  </div>
                </div>

                <p className="font-sans text-ivory/50 text-sm leading-relaxed mb-5">{offer.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-sans text-ivory/30">
                    <Clock size={12} />
                    <span>{offer.valid_until ? timeLeft(offer.valid_until) : 'Ongoing'}</span>
                  </div>

                  {claimed ? (
                    <span className="flex items-center gap-1.5 font-sans text-xs text-agave">
                      <Check size={14} /> Claimed
                    </span>
                  ) : accessible ? (
                    <Button size="sm" disabled={isLoading} onClick={() => handleClaim(offer)}>
                      {isLoading ? 'Claiming...' : 'Claim Offer'}
                    </Button>
                  ) : (
                    <span className="font-sans text-xs text-ivory/30">Requires {offer.tier_required}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
