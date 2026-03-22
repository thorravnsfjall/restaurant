import { useEffect, useState } from 'react';
import { Users, Sparkles, Tag, CalendarCheck, TrendingUp, UserPlus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { TierBadge } from '../../components/ui/TierBadge';
import type { Member } from '../../types';

interface Stats {
  totalMembers: number;
  pointsDistributed: number;
  activeOffers: number;
  upcomingBookings: number;
  tierBreakdown: { tier: string; count: number }[];
}

const TIER_ORDER = ['House Circle', 'Silver Circle', 'Gold Circle', 'Black Card'];
const TIER_COLORS: Record<string, string> = {
  'House Circle': 'bg-clay/60',
  'Silver Circle': 'bg-ivory/40',
  'Gold Circle': 'bg-gold/60',
  'Black Card': 'bg-amber',
};

export function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentMembers, setRecentMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [membersRes, pointsRes, offersRes, bookingsRes, recentRes] = await Promise.all([
        supabase.from('members').select('tier'),
        supabase.from('points_ledger').select('points_change').gt('points_change', 0),
        supabase.from('offers').select('id').eq('active', true),
        supabase.from('bookings').select('id').gte('booking_date', new Date().toISOString().split('T')[0]).neq('status', 'cancelled'),
        supabase.from('members').select('*').order('created_at', { ascending: false }).limit(5),
      ]);

      const tierCounts: Record<string, number> = {};
      (membersRes.data ?? []).forEach(m => {
        tierCounts[m.tier] = (tierCounts[m.tier] ?? 0) + 1;
      });

      setStats({
        totalMembers: membersRes.data?.length ?? 0,
        pointsDistributed: (pointsRes.data ?? []).reduce((s, r) => s + r.points_change, 0),
        activeOffers: offersRes.data?.length ?? 0,
        upcomingBookings: bookingsRes.data?.length ?? 0,
        tierBreakdown: TIER_ORDER.filter(t => tierCounts[t]).map(t => ({ tier: t, count: tierCounts[t] })),
      });
      setRecentMembers(recentRes.data ?? []);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    { label: 'Total Members', value: stats!.totalMembers.toLocaleString(), icon: Users, color: 'text-amber' },
    { label: 'Points Distributed', value: stats!.pointsDistributed.toLocaleString(), icon: Sparkles, color: 'text-gold' },
    { label: 'Active Offers', value: stats!.activeOffers.toLocaleString(), icon: Tag, color: 'text-agave' },
    { label: 'Upcoming Bookings', value: stats!.upcomingBookings.toLocaleString(), icon: CalendarCheck, color: 'text-clay' },
  ];

  const maxTierCount = Math.max(...(stats?.tierBreakdown ?? []).map(t => t.count), 1);

  return (
    <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Overview</p>
        <h1 className="font-serif text-3xl text-ivory">Dashboard</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-charcoal border border-white/8 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="font-sans text-[11px] uppercase tracking-widest text-ivory/30">{label}</p>
              <Icon size={15} className={color} />
            </div>
            <p className={`font-serif text-3xl ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp size={15} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Members by Tier</h2>
          </div>
          <div className="space-y-4">
            {stats!.tierBreakdown.length === 0 ? (
              <p className="font-sans text-sm text-ivory/30">No members yet.</p>
            ) : (
              stats!.tierBreakdown.map(({ tier, count }) => (
                <div key={tier} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <TierBadge tier={tier} />
                    <span className="font-sans text-sm text-ivory/60">{count} member{count !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${TIER_COLORS[tier] ?? 'bg-amber'}`}
                      style={{ width: `${(count / maxTierCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-6">
            <UserPlus size={15} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Recent Members</h2>
          </div>
          {recentMembers.length === 0 ? (
            <p className="font-sans text-sm text-ivory/30">No members yet.</p>
          ) : (
            <div className="space-y-3">
              {recentMembers.map((m) => (
                <div key={m.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div>
                    <p className="font-sans text-sm text-ivory font-medium">{m.name}</p>
                    <p className="font-sans text-xs text-ivory/30">{m.email}</p>
                  </div>
                  <div className="text-right">
                    <TierBadge tier={m.tier} />
                    <p className="font-sans text-[10px] text-ivory/20 mt-1">
                      {new Date(m.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
