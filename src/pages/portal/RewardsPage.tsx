import { useEffect, useState } from 'react';
import { Lock, Check, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import type { Reward, RewardRedemption } from '../../types';

const categoryIcons: Record<string, string> = {
  food: '🍽',
  cocktail: '🍹',
  experience: '✨',
};

const tierOrder = ['House Circle', 'Silver Circle', 'Gold Circle', 'Black Card'];

export function RewardsPage() {
  const { member, refreshMember } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [redeeming, setRedeeming] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('rewards').select('*').eq('active', true).order('points_cost').then(({ data }) => {
      setRewards(data || []);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!member) return;
    supabase.from('reward_redemptions').select('*').eq('member_id', member.id).then(({ data }) => {
      setRedemptions(data || []);
    });
  }, [member]);

  const canAccess = (reward: Reward) => {
    if (!member) return false;
    return tierOrder.indexOf(member.tier) >= tierOrder.indexOf(reward.tier_required);
  };

  const canAfford = (reward: Reward) => (member?.points || 0) >= reward.points_cost;

  const handleRedeem = async (reward: Reward) => {
    if (!member || !canAccess(reward) || !canAfford(reward)) return;
    setRedeeming(reward.id);

    await supabase.from('reward_redemptions').insert({
      member_id: member.id,
      reward_id: reward.id,
      status: 'pending',
    });

    const newPoints = (member.points || 0) - reward.points_cost;
    await supabase.from('members').update({ points: newPoints }).eq('id', member.id);
    await supabase.from('points_ledger').insert({
      member_id: member.id,
      points_change: -reward.points_cost,
      reason: `Redeemed: ${reward.name}`,
    });

    await refreshMember();
    const { data } = await supabase.from('reward_redemptions').select('*').eq('member_id', member.id);
    setRedemptions(data || []);
    setRedeeming(null);
  };

  const isRedeemed = (rewardId: string) => redemptions.some(r => r.reward_id === rewardId);

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="bg-charcoal border border-white/5 h-52 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-1 font-medium">Your Wallet</p>
        <h1 className="font-serif text-4xl text-ivory mb-4">Rewards</h1>
        <div className="flex items-center gap-4">
          <div className="bg-charcoal border border-amber/20 px-4 py-2 flex items-center gap-3">
            <span className="font-sans text-xs text-ivory/40 uppercase tracking-widest">Available</span>
            <span className="font-serif text-2xl text-amber">{(member?.points || 0).toLocaleString()} pts</span>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {rewards.map(reward => {
          const accessible = canAccess(reward);
          const affordable = canAfford(reward);
          const redeemed = isRedeemed(reward.id);
          const isLoading = redeeming === reward.id;

          return (
            <div
              key={reward.id}
              className={`bg-charcoal border transition-all duration-300 flex flex-col ${
                accessible && affordable && !redeemed
                  ? 'border-white/10 hover:border-gold/30'
                  : 'border-white/5 opacity-70'
              }`}
            >
              <div className="p-6 flex-1">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-3xl">{categoryIcons[reward.category] || '🎁'}</span>
                  {!accessible && (
                    <span className="flex items-center gap-1 text-[10px] font-sans uppercase tracking-widest text-gold/60 border border-gold/20 px-2 py-0.5">
                      <Lock size={9} /> {reward.tier_required}
                    </span>
                  )}
                  {redeemed && (
                    <span className="flex items-center gap-1 text-[10px] font-sans uppercase tracking-widest text-agave border border-agave/20 px-2 py-0.5">
                      <Check size={9} /> Redeemed
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-xl text-ivory mb-2">{reward.name}</h3>
                <div className="w-6 h-px bg-gold/30 mb-3" />
                <p className="font-sans text-ivory/50 text-xs leading-relaxed">{reward.description}</p>
              </div>

              <div className="px-6 pb-6 border-t border-white/5 pt-4 flex items-center justify-between gap-3">
                <span className="font-sans font-semibold text-amber text-sm">{reward.points_cost.toLocaleString()} pts</span>
                {redeemed ? (
                  <span className="font-sans text-xs text-ivory/30">Used</span>
                ) : accessible ? (
                  <Button
                    size="sm"
                    variant={affordable ? 'amber' : 'ghost'}
                    disabled={!affordable || isLoading}
                    onClick={() => handleRedeem(reward)}
                  >
                    {isLoading ? 'Redeeming...' : affordable ? 'Redeem' : 'Need More Points'}
                    {affordable && !isLoading && <ChevronRight size={14} />}
                  </Button>
                ) : (
                  <span className="font-sans text-xs text-ivory/30">Locked</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {redemptions.length > 0 && (
        <div>
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-4">Redemption History</p>
          <div className="bg-charcoal border border-white/5 divide-y divide-white/5">
            {redemptions.map(r => {
              const reward = rewards.find(rw => rw.id === r.reward_id);
              return (
                <div key={r.id} className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="font-sans text-ivory text-sm">{reward?.name || 'Reward'}</p>
                    <p className="font-sans text-ivory/30 text-xs">{new Date(r.redeemed_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`font-sans text-xs uppercase tracking-widest px-2 py-0.5 ${
                    r.status === 'pending' ? 'text-amber border border-amber/30' : 'text-agave border border-agave/30'
                  }`}>
                    {r.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
