import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import type { PointsEntry } from '../../types';

export function HistoryPage() {
  const { member } = useAuth();
  const [ledger, setLedger] = useState<PointsEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!member) return;
    supabase
      .from('points_ledger')
      .select('*')
      .eq('member_id', member.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setLedger(data || []);
        setLoading(false);
      });
  }, [member]);

  const totalEarned = ledger.filter(e => e.points_change > 0).reduce((s, e) => s + e.points_change, 0);
  const totalSpent = ledger.filter(e => e.points_change < 0).reduce((s, e) => s + Math.abs(e.points_change), 0);

  const groupByMonth = (entries: PointsEntry[]) => {
    const groups: Record<string, PointsEntry[]> = {};
    entries.forEach(entry => {
      const key = new Date(entry.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!groups[key]) groups[key] = [];
      groups[key].push(entry);
    });
    return groups;
  };

  const grouped = groupByMonth(ledger);

  return (
    <div className="space-y-10">
      <div>
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-1 font-medium">Activity</p>
        <h1 className="font-serif text-4xl text-ivory">Points History</h1>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-charcoal border border-white/5 p-5">
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Current Balance</p>
          <p className="font-serif text-3xl text-amber">{member?.points?.toLocaleString()}</p>
        </div>
        <div className="bg-charcoal border border-white/5 p-5">
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Total Earned</p>
          <p className="font-serif text-3xl text-agave">+{totalEarned.toLocaleString()}</p>
        </div>
        <div className="bg-charcoal border border-white/5 p-5">
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Total Spent</p>
          <p className="font-serif text-3xl text-clay">−{totalSpent.toLocaleString()}</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-charcoal border border-white/5 h-16 animate-pulse" />
          ))}
        </div>
      ) : ledger.length === 0 ? (
        <div className="bg-charcoal border border-white/5 p-10 text-center">
          <Clock size={28} className="text-ivory/20 mx-auto mb-3" />
          <p className="font-sans text-ivory/40 text-sm">No activity yet.</p>
          <p className="font-sans text-ivory/30 text-xs mt-1">Your points history will appear here.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([month, entries]) => (
            <div key={month}>
              <p className="font-sans text-xs uppercase tracking-widest text-ivory/30 mb-3 pb-2 border-b border-white/5">{month}</p>
              <div className="space-y-2">
                {entries.map((entry) => (
                  <div key={entry.id} className="bg-charcoal border border-white/5 px-5 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 flex items-center justify-center flex-shrink-0 ${
                        entry.points_change > 0 ? 'bg-agave/10' : 'bg-red-900/20'
                      }`}>
                        {entry.points_change > 0
                          ? <TrendingUp size={14} className="text-agave" />
                          : <TrendingDown size={14} className="text-red-400" />
                        }
                      </div>
                      <div>
                        <p className="font-sans text-ivory text-sm">{entry.reason}</p>
                        <p className="font-sans text-ivory/30 text-xs mt-0.5">
                          {new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {new Date(entry.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <span className={`font-sans font-semibold text-sm ${entry.points_change > 0 ? 'text-agave' : 'text-red-400'}`}>
                      {entry.points_change > 0 ? '+' : ''}{entry.points_change.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
