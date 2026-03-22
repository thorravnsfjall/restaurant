import { useEffect, useState } from 'react';
import { Share2, Search, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface ReferralRow {
  id: string;
  referrer_name: string;
  referrer_tier: string;
  referred_email: string;
  status: string;
  points_awarded: number;
  created_at: string;
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'text-gold bg-gold/10 border-gold/25',
  converted: 'text-agave bg-agave/10 border-agave/25',
  expired: 'text-red-400 bg-red-400/10 border-red-400/25',
};

export function AdminReferralsPage() {
  const [rows, setRows] = useState<ReferralRow[]>([]);
  const [filtered, setFiltered] = useState<ReferralRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchReferrals = async () => {
      const [{ data: refs }, { data: members }] = await Promise.all([
        supabase.from('referrals').select('*').order('created_at', { ascending: false }),
        supabase.from('members').select('id, name, tier'),
      ]);

      const memberMap = Object.fromEntries((members ?? []).map(m => [m.id, { name: m.name, tier: m.tier }]));

      setRows(
        (refs ?? []).map(r => ({
          id: r.id,
          referrer_name: memberMap[r.referrer_id]?.name ?? 'Unknown',
          referrer_tier: memberMap[r.referrer_id]?.tier ?? '',
          referred_email: r.referred_email,
          status: r.status,
          points_awarded: r.points_awarded ?? 0,
          created_at: r.created_at,
        }))
      );
      setLoading(false);
    };
    fetchReferrals();
  }, []);

  useEffect(() => {
    let result = rows;
    if (statusFilter !== 'All') result = result.filter(r => r.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(r =>
        r.referrer_name.toLowerCase().includes(q) ||
        r.referred_email.toLowerCase().includes(q)
      );
    }
    setFiltered(result);
  }, [rows, search, statusFilter]);

  const totalConverted = rows.filter(r => r.status === 'converted').length;
  const conversionRate = rows.length > 0 ? Math.round((totalConverted / rows.length) * 100) : 0;
  const totalPointsAwarded = rows.reduce((s, r) => s + r.points_awarded, 0);

  const topReferrers = Object.entries(
    rows.reduce((acc, r) => {
      acc[r.referrer_name] = (acc[r.referrer_name] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Members</p>
        <h1 className="font-serif text-3xl text-ivory">Referrals</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Referrals', value: rows.length.toString(), color: 'text-amber' },
          { label: 'Converted', value: totalConverted.toString(), color: 'text-agave' },
          { label: 'Conversion Rate', value: `${conversionRate}%`, color: 'text-gold' },
          { label: 'Points Awarded', value: totalPointsAwarded.toLocaleString(), color: 'text-ivory' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-charcoal border border-white/8 p-5">
            <p className="font-sans text-[11px] uppercase tracking-widest text-ivory/30 mb-2">{label}</p>
            <p className={`font-serif text-3xl ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ivory/30" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by referrer or email..."
                className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm pl-9 pr-4 py-2.5 focus:outline-none focus:border-amber placeholder:text-ivory/20"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/30 hover:text-ivory">
                  <X size={14} />
                </button>
              )}
            </div>
            <div className="flex gap-1.5">
              {['All', 'pending', 'converted', 'expired'].map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-2 font-sans text-[11px] uppercase tracking-wider border transition-colors ${
                    statusFilter === s
                      ? 'bg-amber border-amber text-midnight'
                      : 'border-white/10 text-ivory/40 hover:border-white/30 hover:text-ivory'
                  }`}
                >
                  {s === 'All' ? 'All' : s}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="bg-charcoal border border-white/8">
              <div className="hidden md:grid grid-cols-[1.2fr_1.2fr_100px_80px_100px] gap-3 px-5 py-3 border-b border-white/8">
                {['Referrer', 'Referred Email', 'Status', 'Points', 'Date'].map(h => (
                  <span key={h} className="font-sans text-[10px] uppercase tracking-widest text-ivory/25">{h}</span>
                ))}
              </div>
              {filtered.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <Share2 size={24} className="text-ivory/10 mx-auto mb-3" />
                  <p className="font-sans text-sm text-ivory/30">No referrals found.</p>
                </div>
              ) : (
                filtered.map(r => (
                  <div
                    key={r.id}
                    className="grid md:grid-cols-[1.2fr_1.2fr_100px_80px_100px] gap-3 px-5 py-4 border-b border-white/5 last:border-0 items-center"
                  >
                    <div>
                      <p className="font-sans text-sm text-ivory font-medium truncate">{r.referrer_name}</p>
                      <p className="font-sans text-[10px] text-ivory/30">{r.referrer_tier}</p>
                    </div>
                    <span className="font-sans text-xs text-ivory/50 truncate hidden md:block">{r.referred_email}</span>
                    <span className="hidden md:block">
                      <span className={`font-sans text-[10px] uppercase tracking-wider px-2 py-0.5 border ${STATUS_STYLES[r.status] ?? 'text-ivory/40 border-white/10'}`}>
                        {r.status}
                      </span>
                    </span>
                    <span className="font-sans text-sm text-ivory/60 hidden md:block">
                      {r.points_awarded > 0 ? `+${r.points_awarded}` : '—'}
                    </span>
                    <span className="font-sans text-xs text-ivory/30 hidden md:block">
                      {new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
          <p className="font-sans text-[11px] text-ivory/20 mt-3 px-1">{filtered.length} referral{filtered.length !== 1 ? 's' : ''}</p>
        </div>

        <div className="bg-charcoal border border-white/8 p-5 h-fit">
          <div className="flex items-center gap-2 mb-5">
            <Share2 size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Top Referrers</h2>
          </div>
          {topReferrers.length === 0 ? (
            <p className="font-sans text-sm text-ivory/30">No data yet.</p>
          ) : (
            <div className="space-y-3">
              {topReferrers.map(([name, count], i) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="font-serif text-base text-ivory/20 w-4 shrink-0">{i + 1}</span>
                  <p className="font-sans text-sm text-ivory flex-1 truncate">{name}</p>
                  <span className="font-sans text-sm text-agave">{count}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-white/8">
            <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/25 mb-3">Status Breakdown</p>
            {['pending', 'converted', 'expired'].map(s => {
              const count = rows.filter(r => r.status === s).length;
              const pct = rows.length > 0 ? Math.round((count / rows.length) * 100) : 0;
              return (
                <div key={s} className="mb-3">
                  <div className="flex justify-between mb-1">
                    <span className="font-sans text-xs text-ivory/40 capitalize">{s}</span>
                    <span className="font-sans text-xs text-ivory/50">{count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s === 'converted' ? 'bg-agave/70' : s === 'expired' ? 'bg-red-400/50' : 'bg-gold/60'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
