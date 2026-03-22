import { useEffect, useState } from 'react';
import { UserPlus, CalendarCheck, Gift, Tag, Share2, TrendingUp, Activity } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type ActivityType = 'signup' | 'booking' | 'redemption' | 'offer_claim' | 'referral' | 'tier_upgrade';

interface ActivityItem {
  id: string;
  type: ActivityType;
  description: string;
  member: string;
  timestamp: string;
}

const TYPE_CONFIG: Record<ActivityType, { icon: React.ElementType; color: string; label: string }> = {
  signup: { icon: UserPlus, color: 'text-amber bg-amber/10', label: 'New Member' },
  booking: { icon: CalendarCheck, color: 'text-gold bg-gold/10', label: 'Reservation' },
  redemption: { icon: Gift, color: 'text-agave bg-agave/10', label: 'Redemption' },
  offer_claim: { icon: Tag, color: 'text-ivory/70 bg-ivory/5', label: 'Offer Claimed' },
  referral: { icon: Share2, color: 'text-clay bg-clay/10', label: 'Referral' },
  tier_upgrade: { icon: TrendingUp, color: 'text-gold bg-gold/10', label: 'Tier Upgrade' },
};

const FILTER_TYPES: (ActivityType | 'all')[] = ['all', 'signup', 'booking', 'redemption', 'offer_claim', 'referral'];

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function AdminActivityPage() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<ActivityType | 'all'>('all');

  useEffect(() => {
    const fetchActivity = async () => {
      const [
        { data: members },
        { data: bookings },
        { data: redemptions },
        { data: claims },
        { data: referrals },
      ] = await Promise.all([
        supabase.from('members').select('id, name, tier, created_at').order('created_at', { ascending: false }).limit(30),
        supabase.from('bookings').select('id, guest_name, member_id, booking_date, booking_time, status, created_at').order('created_at', { ascending: false }).limit(30),
        supabase.from('reward_redemptions').select('id, member_id, redeemed_at, rewards(name)').order('redeemed_at', { ascending: false }).limit(20),
        supabase.from('offer_claims').select('id, member_id, claimed_at, offers(title)').order('claimed_at', { ascending: false }).limit(20),
        supabase.from('referrals').select('id, referrer_id, referred_email, status, created_at').order('created_at', { ascending: false }).limit(20),
      ]);

      const memberMap = Object.fromEntries((members ?? []).map(m => [m.id, m.name]));

      const items: ActivityItem[] = [];

      (members ?? []).forEach(m => {
        items.push({
          id: `signup-${m.id}`,
          type: 'signup',
          description: `Joined as ${m.tier} member`,
          member: m.name,
          timestamp: m.created_at,
        });
      });

      (bookings ?? []).forEach(b => {
        items.push({
          id: `booking-${b.id}`,
          type: 'booking',
          description: `Reserved for ${new Date(b.booking_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${b.booking_time}`,
          member: b.member_id ? (memberMap[b.member_id] ?? 'Guest') : b.guest_name,
          timestamp: b.created_at,
        });
      });

      (redemptions ?? []).forEach((r: { id: string; member_id: string; redeemed_at: string; rewards: { name: string } | null }) => {
        items.push({
          id: `redemption-${r.id}`,
          type: 'redemption',
          description: `Redeemed: ${(r.rewards as { name: string } | null)?.name ?? 'Reward'}`,
          member: memberMap[r.member_id] ?? 'Unknown',
          timestamp: r.redeemed_at,
        });
      });

      (claims ?? []).forEach((c: { id: string; member_id: string; claimed_at: string; offers: { title: string } | null }) => {
        items.push({
          id: `claim-${c.id}`,
          type: 'offer_claim',
          description: `Claimed: ${(c.offers as { title: string } | null)?.title ?? 'Offer'}`,
          member: memberMap[c.member_id] ?? 'Unknown',
          timestamp: c.claimed_at,
        });
      });

      (referrals ?? []).forEach(r => {
        items.push({
          id: `referral-${r.id}`,
          type: 'referral',
          description: `Referred ${r.referred_email} (${r.status})`,
          member: memberMap[r.referrer_id] ?? 'Unknown',
          timestamp: r.created_at,
        });
      });

      items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setActivities(items.slice(0, 100));
      setLoading(false);
    };

    fetchActivity();
  }, []);

  const displayed = typeFilter === 'all' ? activities : activities.filter(a => a.type === typeFilter);

  return (
    <div className="px-6 lg:px-10 py-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Overview</p>
        <h1 className="font-serif text-3xl text-ivory">Activity Feed</h1>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {FILTER_TYPES.map(t => {
          const conf = t !== 'all' ? TYPE_CONFIG[t] : null;
          return (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-sans text-[11px] uppercase tracking-wider border transition-colors ${
                typeFilter === t
                  ? 'bg-amber border-amber text-midnight'
                  : 'border-white/10 text-ivory/40 hover:border-white/30 hover:text-ivory'
              }`}
            >
              {conf && <conf.icon size={11} />}
              {t === 'all' ? 'All' : TYPE_CONFIG[t].label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16">
          <Activity size={28} className="text-ivory/10 mx-auto mb-3" />
          <p className="font-sans text-sm text-ivory/30">No activity yet.</p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-[19px] top-0 bottom-0 w-px bg-white/5" />
          <div className="space-y-1">
            {displayed.map((item) => {
              const conf = TYPE_CONFIG[item.type];
              const Icon = conf.icon;
              return (
                <div key={item.id} className="flex items-start gap-4 pl-0 group">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 ${conf.color} border border-white/8`}>
                    <Icon size={14} />
                  </div>
                  <div className="flex-1 bg-charcoal border border-white/8 px-4 py-3 group-hover:border-white/12 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`font-sans text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded-sm ${conf.color}`}>
                            {conf.label}
                          </span>
                        </div>
                        <p className="font-sans text-sm text-ivory font-medium">{item.member}</p>
                        <p className="font-sans text-xs text-ivory/40 mt-0.5">{item.description}</p>
                      </div>
                      <span className="font-sans text-[11px] text-ivory/25 shrink-0 mt-0.5 whitespace-nowrap">{timeAgo(item.timestamp)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
