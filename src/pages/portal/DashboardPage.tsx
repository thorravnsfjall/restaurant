import { useEffect, useState } from 'react';
import { CalendarPlus, Gift, Users, TrendingUp, Star, Flame } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { TierBadge } from '../../components/ui/TierBadge';
import { Button } from '../../components/ui/Button';
import { supabase } from '../../lib/supabase';
import type { Page, PointsEntry } from '../../types';

interface DashboardPageProps {
  onNavigate: (page: Page) => void;
  onOpenReservation: () => void;
}

function getNextTierPoints(tier: string): number {
  const thresholds: Record<string, number> = {
    'House Circle': 1000,
    'Silver Circle': 3000,
    'Gold Circle': 7000,
    'Black Card': 7000,
  };
  return thresholds[tier] || 1000;
}

function getNextTierName(tier: string): string {
  const next: Record<string, string> = {
    'House Circle': 'Silver Circle',
    'Silver Circle': 'Gold Circle',
    'Gold Circle': 'Black Card',
    'Black Card': 'Max Tier',
  };
  return next[tier] || 'Silver Circle';
}

export function DashboardPage({ onNavigate, onOpenReservation }: DashboardPageProps) {
  const { member } = useAuth();
  const [recentPoints, setRecentPoints] = useState<PointsEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!member) return;
    supabase
      .from('points_ledger')
      .select('*')
      .eq('member_id', member.id)
      .order('created_at', { ascending: false })
      .limit(5)
      .then(({ data }) => {
        setRecentPoints(data || []);
        setLoading(false);
      });
  }, [member]);

  if (!member) {
    return (
      <div className="space-y-8 animate-pulse">
        <div>
          <div className="h-3 w-24 bg-charcoal rounded mb-3" />
          <div className="h-10 w-48 bg-charcoal rounded" />
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          <div className="md:col-span-2 h-44 bg-charcoal rounded" />
          <div className="h-44 bg-charcoal rounded" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-charcoal rounded" />)}
        </div>
      </div>
    );
  }

  const points = member.points || 0;
  const nextTier = getNextTierPoints(member.tier);
  const progress = Math.min(100, (points / nextTier) * 100);
  const tierName = member.tier;

  const quickActions = [
    { icon: CalendarPlus, label: 'Book a Table', action: onOpenReservation, color: 'bg-amber/15 text-amber border-amber/20' },
    { icon: Gift, label: 'Redeem Rewards', action: () => onNavigate('portal-rewards'), color: 'bg-gold/15 text-gold border-gold/20' },
    { icon: Users, label: 'Refer a Friend', action: () => onNavigate('portal-referrals'), color: 'bg-agave/15 text-agave border-agave/20' },
    { icon: Star, label: 'Browse Offers', action: () => onNavigate('portal-offers'), color: 'bg-clay/15 text-ivory/60 border-clay/20' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-1 font-medium">Welcome back</p>
        <h1 className="font-serif text-4xl md:text-5xl text-ivory">
          {member.name.split(' ')[0]}
        </h1>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        <div className="md:col-span-2 bg-charcoal border border-white/5 p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Your Balance</p>
              <p className="font-serif text-5xl text-amber">{points.toLocaleString()}</p>
              <p className="font-sans text-ivory/40 text-sm">points available</p>
            </div>
            <TierBadge tier={tierName} size="md" />
          </div>

          <div className="mb-3">
            <div className="flex justify-between text-xs font-sans text-ivory/40 mb-2">
              <span>{tierName}</span>
              <span>{getNextTierName(tierName)} at {getNextTierPoints(tierName).toLocaleString()} pts</span>
            </div>
            <div className="h-2 bg-midnight rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, #C46A1A, #B88A3B)',
                }}
              />
            </div>
          </div>
          <p className="font-sans text-xs text-ivory/30">
            {Math.max(0, nextTier - points).toLocaleString()} points until {getNextTierName(tierName)}
          </p>
        </div>

        <div className="bg-charcoal border border-white/5 p-6 flex flex-col">
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-4">Member Since</p>
          <p className="font-serif text-2xl text-ivory mb-1">
            {new Date(member.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
          <div className="flex-1" />
          <div className="mt-4 pt-4 border-t border-white/5">
            <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-2">Referral Code</p>
            <div className="flex items-center gap-2">
              <code className="font-sans font-bold text-gold text-sm tracking-widest bg-midnight px-3 py-1.5 flex-1 text-center">
                {member.referral_code}
              </code>
              <button
                onClick={() => navigator.clipboard?.writeText(member.referral_code)}
                className="text-xs font-sans text-ivory/30 hover:text-ivory transition-colors px-2 py-1.5 border border-white/10"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-4">Quick Actions</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={action.action}
              className={`flex flex-col items-center gap-3 p-5 border transition-all duration-200 hover:scale-105 ${action.color}`}
            >
              <action.icon size={22} />
              <span className="font-sans text-xs font-medium tracking-wide">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-charcoal border border-white/5 p-6">
          <div className="flex items-center justify-between mb-5">
            <p className="font-sans text-xs uppercase tracking-widest text-ivory/40">Recent Points</p>
            <TrendingUp size={16} className="text-amber" />
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-8 bg-midnight animate-pulse" />)}
            </div>
          ) : recentPoints.length === 0 ? (
            <p className="font-sans text-ivory/30 text-sm">No points activity yet. Book your first table to start earning!</p>
          ) : (
            <div className="space-y-3">
              {recentPoints.map(entry => (
                <div key={entry.id} className="flex items-start justify-between gap-4 py-2 border-b border-white/5">
                  <p className="font-sans text-xs text-ivory/60 leading-relaxed flex-1">{entry.reason}</p>
                  <span className={`font-sans font-semibold text-sm flex-shrink-0 ${entry.points_change > 0 ? 'text-amber' : 'text-red-400'}`}>
                    {entry.points_change > 0 ? '+' : ''}{entry.points_change}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-charcoal border border-white/5 p-6">
          <div className="flex items-center justify-between mb-5">
            <p className="font-sans text-xs uppercase tracking-widest text-ivory/40">Your Digital Card</p>
            <Flame size={16} className="text-amber" />
          </div>
          <div className="border border-gold/20 bg-midnight p-5" style={{ background: 'linear-gradient(135deg, #1C1C21 0%, #0B0B0D 100%)' }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <img
                  src="/freepik__make-a-more-eligant-3d-version-of-this-logo__58716.jpeg"
                  alt="La Cucina"
                  className="h-8 w-8 rounded-full object-cover"
                />
              </div>
              <TierBadge tier={member.tier} size="sm" />
            </div>
            <p className="font-sans font-semibold text-ivory text-base mb-0.5">{member.name}</p>
            <p className="font-sans text-ivory/40 text-xs mb-4">{member.email}</p>
            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <div>
                <p className="font-sans text-xs text-ivory/30 uppercase tracking-widest mb-0.5">Balance</p>
                <p className="font-sans font-bold text-amber">{points.toLocaleString()} pts</p>
              </div>
              <div className="text-right">
                <p className="font-sans text-xs text-ivory/30 uppercase tracking-widest mb-0.5">Code</p>
                <p className="font-sans font-bold text-gold text-sm tracking-widest">{member.referral_code}</p>
              </div>
            </div>
          </div>
          <p className="font-sans text-xs text-ivory/30 mt-3 text-center">Present this card at the restaurant to earn points</p>
        </div>
      </div>

      <div className="bg-midnight border border-amber/20 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <p className="font-sans text-xs uppercase tracking-widest text-gold mb-1">Ready for your next visit?</p>
          <p className="font-serif text-2xl text-ivory">Reserve your table in seconds.</p>
        </div>
        <Button onClick={onOpenReservation} size="lg" className="flex-shrink-0">
          Book a Table
        </Button>
      </div>
    </div>
  );
}
