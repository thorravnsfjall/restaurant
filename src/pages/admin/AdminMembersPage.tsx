import { useEffect, useState } from 'react';
import { Search, X, ChevronDown, Save, Plus, Minus, History } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { TierBadge } from '../../components/ui/TierBadge';
import type { Member, PointsEntry } from '../../types';

const TIERS = ['All', 'House Circle', 'Silver Circle', 'Gold Circle', 'Black Card'];

interface EditState {
  tier: string;
  pointsAdjust: number;
  adjustReason: string;
}

export function AdminMembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [filtered, setFiltered] = useState<Member[]>([]);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Member | null>(null);
  const [pointsHistory, setPointsHistory] = useState<PointsEntry[]>([]);
  const [edit, setEdit] = useState<EditState>({ tier: '', pointsAdjust: 0, adjustReason: '' });
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const fetchMembers = async () => {
    const { data } = await supabase
      .from('members')
      .select('*')
      .order('created_at', { ascending: false });
    setMembers(data ?? []);
    setFiltered(data ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchMembers(); }, []);

  useEffect(() => {
    let result = members;
    if (tierFilter !== 'All') result = result.filter(m => m.tier === tierFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.referral_code?.toLowerCase().includes(q)
      );
    }
    setFiltered(result);
  }, [members, search, tierFilter]);

  const openMember = async (m: Member) => {
    setSelected(m);
    setEdit({ tier: m.tier, pointsAdjust: 0, adjustReason: '' });
    setSaveMsg('');
    const { data } = await supabase
      .from('points_ledger')
      .select('*')
      .eq('member_id', m.id)
      .order('created_at', { ascending: false })
      .limit(10);
    setPointsHistory(data ?? []);
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setSaveMsg('');
    const updates: Partial<Member> = {};
    if (edit.tier !== selected.tier) updates.tier = edit.tier;
    if (edit.pointsAdjust !== 0) {
      updates.points = selected.points + edit.pointsAdjust;
      updates.total_points = edit.pointsAdjust > 0
        ? selected.total_points + edit.pointsAdjust
        : selected.total_points;
    }
    if (Object.keys(updates).length > 0) {
      await supabase.from('members').update(updates).eq('id', selected.id);
    }
    if (edit.pointsAdjust !== 0 && edit.adjustReason.trim()) {
      await supabase.from('points_ledger').insert({
        member_id: selected.id,
        points_change: edit.pointsAdjust,
        reason: edit.adjustReason.trim(),
      });
    }
    setSaving(false);
    setSaveMsg('Saved successfully');
    await fetchMembers();
    const refreshed = members.find(m => m.id === selected.id);
    if (refreshed) openMember({ ...refreshed, ...updates });
  };

  return (
    <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Management</p>
        <h1 className="font-serif text-3xl text-ivory">Members</h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ivory/30" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, or referral code..."
            className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm pl-9 pr-4 py-2.5 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/30 hover:text-ivory">
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {TIERS.map(t => (
            <button
              key={t}
              onClick={() => setTierFilter(t)}
              className={`px-3 py-2 font-sans text-[11px] uppercase tracking-wider border transition-colors ${
                tierFilter === t
                  ? 'bg-amber border-amber text-midnight'
                  : 'border-white/10 text-ivory/40 hover:border-white/30 hover:text-ivory'
              }`}
            >
              {t === 'All' ? 'All' : t.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex gap-6">
          <div className="flex-1 overflow-x-auto">
            <div className="bg-charcoal border border-white/8">
              <div className="hidden sm:grid grid-cols-[1fr_1fr_120px_100px_110px] gap-4 px-5 py-3 border-b border-white/8">
                {['Member', 'Email', 'Tier', 'Points', 'Joined'].map(h => (
                  <span key={h} className="font-sans text-[10px] uppercase tracking-widest text-ivory/25">{h}</span>
                ))}
              </div>
              {filtered.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <p className="font-sans text-sm text-ivory/30">No members found.</p>
                </div>
              ) : (
                filtered.map(m => (
                  <button
                    key={m.id}
                    onClick={() => openMember(m)}
                    className={`w-full grid sm:grid-cols-[1fr_1fr_120px_100px_110px] gap-4 px-5 py-4 border-b border-white/5 last:border-0 text-left transition-colors hover:bg-white/3 ${
                      selected?.id === m.id ? 'bg-amber/5 border-l-2 border-l-amber' : ''
                    }`}
                  >
                    <span className="font-sans text-sm text-ivory font-medium truncate">{m.name}</span>
                    <span className="font-sans text-xs text-ivory/40 truncate hidden sm:block">{m.email}</span>
                    <span className="hidden sm:block"><TierBadge tier={m.tier} /></span>
                    <span className="font-sans text-sm text-ivory/70 hidden sm:block">{m.points.toLocaleString()}</span>
                    <span className="font-sans text-xs text-ivory/30 hidden sm:block">
                      {new Date(m.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                    </span>
                  </button>
                ))
              )}
            </div>
            <p className="font-sans text-[11px] text-ivory/20 mt-3 px-1">{filtered.length} member{filtered.length !== 1 ? 's' : ''}</p>
          </div>

          {selected && (
            <div className="hidden lg:block w-80 shrink-0">
              <div className="bg-charcoal border border-white/8 p-5 sticky top-8">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-serif text-lg text-ivory">{selected.name}</p>
                    <p className="font-sans text-xs text-ivory/30 mt-0.5">{selected.email}</p>
                  </div>
                  <button onClick={() => setSelected(null)} className="text-ivory/30 hover:text-ivory ml-2 mt-0.5">
                    <X size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-5">
                  {[
                    ['Points', selected.points.toLocaleString()],
                    ['Total Earned', selected.total_points.toLocaleString()],
                    ['Referral Code', selected.referral_code ?? '—'],
                    ['Birthday', selected.birthday ? new Date(selected.birthday).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'],
                  ].map(([label, val]) => (
                    <div key={label} className="bg-midnight/50 px-3 py-2.5">
                      <p className="font-sans text-[10px] uppercase tracking-wider text-ivory/25 mb-1">{label}</p>
                      <p className="font-sans text-sm text-ivory">{val}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 mb-5">
                  <div>
                    <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Tier</label>
                    <div className="relative">
                      <select
                        value={edit.tier}
                        onChange={e => setEdit(p => ({ ...p, tier: e.target.value }))}
                        className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2 pr-8 focus:outline-none focus:border-amber appearance-none"
                      >
                        {TIERS.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/30 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Adjust Points</label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEdit(p => ({ ...p, pointsAdjust: p.pointsAdjust - 50 }))}
                        className="w-8 h-8 flex items-center justify-center border border-white/10 text-ivory/40 hover:text-ivory hover:border-white/30 transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <input
                        type="number"
                        value={edit.pointsAdjust}
                        onChange={e => setEdit(p => ({ ...p, pointsAdjust: parseInt(e.target.value) || 0 }))}
                        className="flex-1 bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-1.5 text-center focus:outline-none focus:border-amber"
                      />
                      <button
                        onClick={() => setEdit(p => ({ ...p, pointsAdjust: p.pointsAdjust + 50 }))}
                        className="w-8 h-8 flex items-center justify-center border border-white/10 text-ivory/40 hover:text-ivory hover:border-white/30 transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>

                  {edit.pointsAdjust !== 0 && (
                    <div>
                      <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Reason</label>
                      <input
                        type="text"
                        value={edit.adjustReason}
                        onChange={e => setEdit(p => ({ ...p, adjustReason: e.target.value }))}
                        placeholder="e.g. Manual correction"
                        className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                      />
                    </div>
                  )}
                </div>

                {saveMsg && (
                  <p className="font-sans text-xs text-agave mb-3">{saveMsg}</p>
                )}

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full flex items-center justify-center gap-2 bg-amber hover:bg-gold text-midnight font-sans text-sm font-semibold py-2.5 transition-colors disabled:opacity-50 mb-5"
                >
                  <Save size={14} />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <History size={13} className="text-amber/60" />
                    <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30">Recent Activity</p>
                  </div>
                  {pointsHistory.length === 0 ? (
                    <p className="font-sans text-xs text-ivory/20">No activity yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {pointsHistory.map(e => (
                        <div key={e.id} className="flex items-start justify-between gap-2">
                          <p className="font-sans text-xs text-ivory/40 leading-snug">{e.reason}</p>
                          <span className={`font-sans text-xs shrink-0 font-medium ${e.points_change >= 0 ? 'text-agave' : 'text-red-400'}`}>
                            {e.points_change >= 0 ? '+' : ''}{e.points_change}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
