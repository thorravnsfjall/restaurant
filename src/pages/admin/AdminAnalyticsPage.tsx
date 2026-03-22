import { useEffect, useState } from 'react';
import {
  TrendingUp, Sparkles, Tag, Gift, Share2, BarChart2,
  UtensilsCrossed, Wine, DollarSign, Receipt, Flame, Star
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { TierBadge } from '../../components/ui/TierBadge';
import { PeakHoursPanel } from './PeakHoursPanel';
import { GuestCountPanel } from './GuestCountPanel';

interface DailyRevenue { date: string; label: string; revenue: number; orders: number; }
interface TopItem { name: string; category: string; total_qty: number; total_revenue: number; is_best_seller: boolean; }
interface ServiceBreakdown { service_type: string; count: number; revenue: number; }

interface AnalyticsData {
  totalRevenue30d: number;
  totalOrders30d: number;
  avgCheck: number;
  revenueGrowth: number;
  dailyRevenue: DailyRevenue[];
  serviceBreakdown: ServiceBreakdown[];
  topFoodItems: TopItem[];
  topDrinkItems: TopItem[];
  totalMembers: number;
  newMembersThisMonth: number;
  pointsEarned: number;
  pointsSpent: number;
  totalRedemptions: number;
  totalOfferClaims: number;
  totalReferrals: number;
  convertedReferrals: number;
  tierBreakdown: { tier: string; count: number }[];
  topMembersByPoints: { name: string; tier: string; points: number; total_points: number }[];
  offerClaimsByOffer: { title: string; count: number }[];
  bookingsByDay: { day: string; count: number }[];
}

const TIER_ORDER = ['House Circle', 'Silver Circle', 'Gold Circle', 'Black Card'];
const TIER_COLORS: Record<string, string> = {
  'House Circle': 'bg-clay/60',
  'Silver Circle': 'bg-ivory/40',
  'Gold Circle': 'bg-gold/60',
  'Black Card': 'bg-amber',
};
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const SERVICE_LABELS: Record<string, string> = {
  dine_in: 'Dine-in',
  bar: 'Bar',
  takeaway: 'Takeaway',
  delivery: 'Delivery',
};
const SERVICE_COLORS: Record<string, string> = {
  dine_in: 'bg-amber',
  bar: 'bg-gold',
  takeaway: 'bg-agave',
  delivery: 'bg-clay',
};

export function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [revenueWindow, setRevenueWindow] = useState<7 | 30>(30);

  useEffect(() => {
    const fetchData = async () => {
      const now = new Date();
      const thirtyDaysAgo = new Date(now);
      thirtyDaysAgo.setDate(now.getDate() - 30);
      const sixtyDaysAgo = new Date(now);
      sixtyDaysAgo.setDate(now.getDate() - 60);
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      const [
        { data: orders30d },
        { data: orders60_30d },
        { data: orderItems },
        { data: members },
        { data: newMembers },
        { data: pointsEarned },
        { data: pointsSpent },
        { data: redemptions },
        { data: claims },
        { data: claimsWithOffers },
        { data: referrals },
        { data: bookings },
      ] = await Promise.all([
        supabase.from('orders').select('id, total_amount, service_type, created_at, status')
          .gte('created_at', thirtyDaysAgo.toISOString()).neq('status', 'voided'),
        supabase.from('orders').select('id, total_amount')
          .gte('created_at', sixtyDaysAgo.toISOString())
          .lt('created_at', thirtyDaysAgo.toISOString())
          .neq('status', 'voided'),
        supabase.from('order_items').select('item_name, item_category, item_type, quantity, total_price')
          .gte('created_at', thirtyDaysAgo.toISOString()),
        supabase.from('members').select('id, name, tier, points, total_points'),
        supabase.from('members').select('id').gte('created_at', monthStart.toISOString()),
        supabase.from('points_ledger').select('points_change').gt('points_change', 0),
        supabase.from('points_ledger').select('points_change').lt('points_change', 0),
        supabase.from('reward_redemptions').select('id'),
        supabase.from('offer_claims').select('offer_id'),
        supabase.from('offer_claims').select('offer_id, offers(title)'),
        supabase.from('referrals').select('referrer_id, status'),
        supabase.from('bookings').select('booking_date, status').neq('status', 'cancelled'),
      ]);

      const totalRevenue30d = (orders30d ?? []).reduce((s, o) => s + (o.total_amount ?? 0), 0);
      const totalOrders30d = (orders30d ?? []).length;
      const avgCheck = totalOrders30d > 0 ? totalRevenue30d / totalOrders30d : 0;
      const prevRevenue = (orders60_30d ?? []).reduce((s, o) => s + (o.total_amount ?? 0), 0);
      const revenueGrowth = prevRevenue > 0 ? ((totalRevenue30d - prevRevenue) / prevRevenue) * 100 : 0;

      const dailyMap: Record<string, { revenue: number; orders: number }> = {};
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        dailyMap[key] = { revenue: 0, orders: 0 };
      }
      (orders30d ?? []).forEach(o => {
        const key = new Date(o.created_at).toISOString().slice(0, 10);
        if (dailyMap[key]) {
          dailyMap[key].revenue += o.total_amount ?? 0;
          dailyMap[key].orders += 1;
        }
      });
      const dailyRevenue: DailyRevenue[] = Object.entries(dailyMap).map(([date, v]) => ({
        date,
        label: new Date(date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        ...v,
      }));

      const serviceMap: Record<string, { count: number; revenue: number }> = {};
      (orders30d ?? []).forEach(o => {
        const st = o.service_type ?? 'dine_in';
        if (!serviceMap[st]) serviceMap[st] = { count: 0, revenue: 0 };
        serviceMap[st].count += 1;
        serviceMap[st].revenue += o.total_amount ?? 0;
      });
      const serviceBreakdown: ServiceBreakdown[] = Object.entries(serviceMap)
        .map(([service_type, v]) => ({ service_type, ...v }))
        .sort((a, b) => b.revenue - a.revenue);

      const itemAgg: Record<string, TopItem> = {};
      (orderItems ?? []).forEach((oi: { item_name: string; item_category: string; item_type: string; quantity: number; total_price: number }) => {
        const key = oi.item_name;
        if (!itemAgg[key]) itemAgg[key] = { name: oi.item_name, category: oi.item_category, total_qty: 0, total_revenue: 0, is_best_seller: false };
        itemAgg[key].total_qty += oi.quantity;
        itemAgg[key].total_revenue += oi.total_price ?? 0;
      });

      const allItems = Object.values(itemAgg).sort((a, b) => b.total_qty - a.total_qty);
      const foodCategories = ['Starters', 'Tacos', 'Mains', 'Desserts', 'Small Plates', 'Chef Specials'];
      const topFoodItems = allItems.filter(i => foodCategories.includes(i.category)).slice(0, 8);
      const topDrinkItems = allItems.filter(i => !foodCategories.includes(i.category)).slice(0, 8);

      const tierCounts: Record<string, number> = {};
      (members ?? []).forEach(m => { tierCounts[m.tier] = (tierCounts[m.tier] ?? 0) + 1; });

      const referralCountByMember: Record<string, number> = {};
      (referrals ?? []).forEach(r => { referralCountByMember[r.referrer_id] = (referralCountByMember[r.referrer_id] ?? 0) + 1; });

      const offerClaimCounts: Record<string, { title: string; count: number }> = {};
      (claimsWithOffers ?? []).forEach((c: { offer_id: string; offers: { title: string } | null }) => {
        const title = (c.offers as { title: string } | null)?.title ?? 'Unknown';
        if (!offerClaimCounts[c.offer_id]) offerClaimCounts[c.offer_id] = { title, count: 0 };
        offerClaimCounts[c.offer_id].count += 1;
      });

      const dayCount: Record<number, number> = {};
      (bookings ?? []).forEach(b => {
        const day = new Date(b.booking_date).getDay();
        dayCount[day] = (dayCount[day] ?? 0) + 1;
      });

      setData({
        totalRevenue30d,
        totalOrders30d,
        avgCheck,
        revenueGrowth,
        dailyRevenue,
        serviceBreakdown,
        topFoodItems,
        topDrinkItems,
        totalMembers: members?.length ?? 0,
        newMembersThisMonth: newMembers?.length ?? 0,
        pointsEarned: (pointsEarned ?? []).reduce((s, r) => s + r.points_change, 0),
        pointsSpent: Math.abs((pointsSpent ?? []).reduce((s, r) => s + r.points_change, 0)),
        totalRedemptions: redemptions?.length ?? 0,
        totalOfferClaims: claims?.length ?? 0,
        totalReferrals: referrals?.length ?? 0,
        convertedReferrals: (referrals ?? []).filter(r => r.status === 'converted').length,
        tierBreakdown: TIER_ORDER.filter(t => tierCounts[t]).map(t => ({ tier: t, count: tierCounts[t] })),
        topMembersByPoints: [...(members ?? [])]
          .sort((a, b) => b.total_points - a.total_points).slice(0, 5)
          .map(m => ({ name: m.name, tier: m.tier, points: m.points, total_points: m.total_points })),
        offerClaimsByOffer: Object.values(offerClaimCounts).sort((a, b) => b.count - a.count).slice(0, 5),
        bookingsByDay: DAYS.map((day, i) => ({ day, count: dayCount[i] ?? 0 })),
      });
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

  const d = data!;
  const burnRate = d.pointsEarned > 0 ? Math.round((d.pointsSpent / d.pointsEarned) * 100) : 0;
  const referralConversion = d.totalReferrals > 0 ? Math.round((d.convertedReferrals / d.totalReferrals) * 100) : 0;
  const maxBookingDay = Math.max(...d.bookingsByDay.map(b => b.count), 1);
  const maxOfferCount = Math.max(...d.offerClaimsByOffer.map(o => o.count), 1);
  const maxTierCount = Math.max(...d.tierBreakdown.map(t => t.count), 1);

  const windowData = revenueWindow === 7 ? d.dailyRevenue.slice(-7) : d.dailyRevenue;
  const maxDailyRevenue = Math.max(...windowData.map(r => r.revenue), 1);
  const totalServiceRevenue = d.serviceBreakdown.reduce((s, b) => s + b.revenue, 0);
  const maxFoodQty = Math.max(...d.topFoodItems.map(i => i.total_qty), 1);
  const maxDrinkQty = Math.max(...d.topDrinkItems.map(i => i.total_qty), 1);

  return (
    <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Overview</p>
        <h1 className="font-serif text-3xl text-ivory">Analytics</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: 'Revenue (30d)', value: `$${d.totalRevenue30d.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
            sub: `${d.revenueGrowth >= 0 ? '+' : ''}${d.revenueGrowth.toFixed(1)}% vs prev 30d`, icon: DollarSign, color: 'text-gold',
          },
          {
            label: 'Orders (30d)', value: d.totalOrders30d.toLocaleString(), sub: `${Math.round(d.totalOrders30d / 30)} avg/day`,
            icon: Receipt, color: 'text-amber',
          },
          {
            label: 'Avg Check', value: `$${d.avgCheck.toFixed(2)}`, sub: 'per completed order',
            icon: UtensilsCrossed, color: 'text-agave',
          },
          {
            label: 'Total Members', value: d.totalMembers.toLocaleString(), sub: `+${d.newMembersThisMonth} this month`,
            icon: TrendingUp, color: 'text-clay',
          },
        ].map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="bg-charcoal border border-white/8 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="font-sans text-[11px] uppercase tracking-widest text-ivory/30">{label}</p>
              <Icon size={15} className={color} />
            </div>
            <p className={`font-serif text-3xl ${color} mb-1`}>{value}</p>
            <p className="font-sans text-[11px] text-ivory/30">{sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-charcoal border border-white/8 p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <BarChart2 size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Daily Revenue</h2>
          </div>
          <div className="flex border border-white/10 overflow-hidden">
            {([7, 30] as const).map(w => (
              <button key={w} onClick={() => setRevenueWindow(w)}
                className={`px-3 py-1 font-sans text-[10px] uppercase tracking-wider transition-colors ${revenueWindow === w ? 'bg-amber text-midnight' : 'text-ivory/40 hover:text-ivory'}`}
              >
                {w}d
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-end gap-0.5 h-32">
          {windowData.map((day, i) => (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1 group" style={{ minHeight: '128px', justifyContent: 'flex-end' }}>
              <div className="relative w-full flex items-end" style={{ height: '104px' }}>
                <div
                  className="w-full bg-amber/30 hover:bg-amber/60 transition-colors rounded-sm cursor-default"
                  style={{ height: `${Math.max((day.revenue / maxDailyRevenue) * 104, day.revenue > 0 ? 3 : 1)}px` }}
                  title={`${day.label}: $${day.revenue.toFixed(0)} (${day.orders} orders)`}
                />
              </div>
              {(revenueWindow === 7 || i % 5 === 0) && (
                <span className="font-sans text-[8px] text-ivory/25 truncate max-w-full">{day.label.split(' ')[1]}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart2 size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Revenue by Service Type</h2>
          </div>
          <div className="space-y-3">
            {d.serviceBreakdown.length === 0 ? (
              <p className="font-sans text-sm text-ivory/30">No order data yet.</p>
            ) : d.serviceBreakdown.map(b => (
              <div key={b.service_type}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-sans text-sm text-ivory">{SERVICE_LABELS[b.service_type] ?? b.service_type}</span>
                  <div className="text-right">
                    <span className="font-sans text-sm text-gold">${b.revenue.toFixed(0)}</span>
                    <span className="font-sans text-[10px] text-ivory/30 ml-2">{b.count} orders</span>
                  </div>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${SERVICE_COLORS[b.service_type] ?? 'bg-amber'}`}
                    style={{ width: `${totalServiceRevenue > 0 ? (b.revenue / totalServiceRevenue) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Members by Tier</h2>
          </div>
          <div className="space-y-3">
            {d.tierBreakdown.length === 0 ? (
              <p className="font-sans text-sm text-ivory/30">No members yet.</p>
            ) : d.tierBreakdown.map(({ tier, count }) => (
              <div key={tier}>
                <div className="flex items-center justify-between mb-1">
                  <TierBadge tier={tier} />
                  <span className="font-sans text-xs text-ivory/50">{count} ({d.totalMembers > 0 ? Math.round((count / d.totalMembers) * 100) : 0}%)</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${TIER_COLORS[tier] ?? 'bg-amber'}`} style={{ width: `${(count / maxTierCount) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-5">
            <UtensilsCrossed size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Top Food Items (30d)</h2>
          </div>
          {d.topFoodItems.length === 0 ? (
            <p className="font-sans text-sm text-ivory/30">No order item data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {d.topFoodItems.map((item, i) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 min-w-0 mr-2">
                      <span className="font-sans text-[11px] text-ivory/25 w-4 shrink-0">{i + 1}</span>
                      <span className="font-sans text-sm text-ivory truncate">{item.name}</span>
                      {i === 0 && <Flame size={11} className="text-amber shrink-0" />}
                      {item.is_best_seller && <Star size={10} className="text-gold shrink-0" />}
                    </div>
                    <span className="font-sans text-xs text-ivory/40 shrink-0">{item.total_qty} sold</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-amber/50 rounded-full" style={{ width: `${(item.total_qty / maxFoodQty) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Wine size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Top Drink Items (30d)</h2>
          </div>
          {d.topDrinkItems.length === 0 ? (
            <p className="font-sans text-sm text-ivory/30">No order item data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {d.topDrinkItems.map((item, i) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 min-w-0 mr-2">
                      <span className="font-sans text-[11px] text-ivory/25 w-4 shrink-0">{i + 1}</span>
                      <span className="font-sans text-sm text-ivory truncate">{item.name}</span>
                      {i === 0 && <Flame size={11} className="text-amber shrink-0" />}
                    </div>
                    <span className="font-sans text-xs text-ivory/40 shrink-0">{item.total_qty} sold</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gold/50 rounded-full" style={{ width: `${(item.total_qty / maxDrinkQty) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-1">
            <BarChart2 size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Points Economy</h2>
          </div>
          <p className="font-sans text-[11px] text-ivory/25 mb-5">Earned vs. spent all time</p>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="font-sans text-[11px] text-ivory/40">Earned</span>
                <span className="font-sans text-[11px] text-gold">{d.pointsEarned.toLocaleString()} pts</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gold/70 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="font-sans text-[11px] text-ivory/40">Spent / Redeemed</span>
                <span className="font-sans text-[11px] text-agave">{d.pointsSpent.toLocaleString()} pts</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-agave/70 rounded-full" style={{ width: `${burnRate}%` }} />
              </div>
            </div>
            <div className="pt-3 border-t border-white/8">
              <div className="flex justify-between">
                <span className="font-sans text-xs text-ivory/40">Outstanding Balance</span>
                <span className="font-sans text-sm text-amber font-medium">{(d.pointsEarned - d.pointsSpent).toLocaleString()} pts</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart2 size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Bookings by Day of Week</h2>
          </div>
          <div className="flex items-end gap-2 h-24">
            {d.bookingsByDay.map(({ day, count }) => (
              <div key={day} className="flex-1 flex flex-col items-center gap-1.5">
                <div className="w-full flex items-end justify-center" style={{ height: '64px' }}>
                  <div className="w-full bg-amber/40 hover:bg-amber/70 transition-colors rounded-sm"
                    style={{ height: `${maxBookingDay > 0 ? (count / maxBookingDay) * 64 : 4}px`, minHeight: count > 0 ? '4px' : '2px' }}
                    title={`${count} booking${count !== 1 ? 's' : ''}`}
                  />
                </div>
                <span className="font-sans text-[9px] text-ivory/30 uppercase">{day}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Tag size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Most Claimed Offers</h2>
          </div>
          {d.offerClaimsByOffer.length === 0 ? (
            <p className="font-sans text-sm text-ivory/30">No claims yet.</p>
          ) : (
            <div className="space-y-3">
              {d.offerClaimsByOffer.map((o, i) => (
                <div key={i}>
                  <div className="flex justify-between mb-1">
                    <span className="font-sans text-sm text-ivory truncate pr-3">{o.title}</span>
                    <span className="font-sans text-xs text-amber shrink-0">{o.count} claims</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-amber/60 rounded-full" style={{ width: `${(o.count / maxOfferCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Sparkles size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Top Members by Total Points</h2>
          </div>
          {d.topMembersByPoints.length === 0 ? (
            <p className="font-sans text-sm text-ivory/30">No members yet.</p>
          ) : (
            <div className="space-y-3">
              {d.topMembersByPoints.map((m, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <span className="font-serif text-lg text-ivory/20 w-5 shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-sm text-ivory truncate">{m.name}</p>
                    <TierBadge tier={m.tier} />
                  </div>
                  <div className="text-right">
                    <p className="font-sans text-sm text-gold">{m.total_points.toLocaleString()}</p>
                    <p className="font-sans text-[10px] text-ivory/25">{m.points.toLocaleString()} balance</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Share2 size={14} className="text-amber" />
              <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Referrals</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Total Referrals', value: d.totalReferrals, color: 'text-amber' },
              { label: 'Converted', value: d.convertedReferrals, color: 'text-agave' },
              { label: 'Conversion Rate', value: `${referralConversion}%`, color: 'text-gold' },
              { label: 'Offer Claims', value: d.totalOfferClaims, color: 'text-clay' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-midnight/50 px-4 py-3">
                <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/25 mb-1">{label}</p>
                <p className={`font-serif text-2xl ${color}`}>{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-charcoal border border-white/8 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Gift size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Loyalty Summary</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Points Earned (all time)', value: d.pointsEarned.toLocaleString() + ' pts', color: 'text-gold' },
              { label: 'Points Spent / Redeemed', value: d.pointsSpent.toLocaleString() + ' pts', color: 'text-agave' },
              { label: 'Total Redemptions', value: d.totalRedemptions.toString(), color: 'text-amber' },
              { label: 'Burn Rate', value: `${burnRate}%`, color: 'text-ivory/60' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="font-sans text-sm text-ivory/50">{label}</span>
                <span className={`font-sans text-sm font-medium ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <PeakHoursPanel />
      </div>
      <div className="mt-6">
        <GuestCountPanel />
      </div>
    </div>
  );
}
