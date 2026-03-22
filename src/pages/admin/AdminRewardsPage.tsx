import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Gift, ToggleLeft, ToggleRight, ChevronDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Reward } from '../../types';

interface RewardWithCount extends Reward {
  redemption_count: number;
}

interface FormState {
  name: string;
  description: string;
  points_cost: number;
  category: string;
  tier_required: string;
  active: boolean;
}

const TIERS = ['House Circle', 'Silver Circle', 'Gold Circle', 'Black Card'];
const CATEGORIES = ['food', 'cocktail', 'experience', 'merchandise', 'other'];
const CATEGORY_STYLES: Record<string, string> = {
  food: 'text-amber bg-amber/10 border-amber/20',
  cocktail: 'text-gold bg-gold/10 border-gold/20',
  experience: 'text-agave bg-agave/10 border-agave/20',
  merchandise: 'text-clay bg-clay/10 border-clay/20',
  other: 'text-ivory/50 bg-ivory/5 border-white/10',
};

const BLANK_FORM: FormState = {
  name: '',
  description: '',
  points_cost: 500,
  category: 'experience',
  tier_required: 'House Circle',
  active: true,
};

export function AdminRewardsPage() {
  const [rewards, setRewards] = useState<RewardWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Reward | null>(null);
  const [form, setForm] = useState<FormState>(BLANK_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const fetchRewards = async () => {
    const [{ data: rData }, { data: redData }] = await Promise.all([
      supabase.from('rewards').select('*').order('points_cost', { ascending: true }),
      supabase.from('reward_redemptions').select('reward_id'),
    ]);

    const countMap: Record<string, number> = {};
    (redData ?? []).forEach(r => {
      countMap[r.reward_id] = (countMap[r.reward_id] ?? 0) + 1;
    });

    setRewards((rData ?? []).map(r => ({ ...r, redemption_count: countMap[r.id] ?? 0 })));
    setLoading(false);
  };

  useEffect(() => { fetchRewards(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm(BLANK_FORM);
    setModalOpen(true);
  };

  const openEdit = (r: Reward) => {
    setEditTarget(r);
    setForm({
      name: r.name,
      description: r.description,
      points_cost: r.points_cost,
      category: r.category,
      tier_required: r.tier_required,
      active: r.active,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      points_cost: form.points_cost,
      category: form.category,
      tier_required: form.tier_required,
      active: form.active,
    };
    if (editTarget) {
      await supabase.from('rewards').update(payload).eq('id', editTarget.id);
    } else {
      await supabase.from('rewards').insert(payload);
    }
    setSaving(false);
    setModalOpen(false);
    fetchRewards();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('rewards').delete().eq('id', id);
    setDeleteId(null);
    fetchRewards();
  };

  const toggleActive = async (r: Reward) => {
    await supabase.from('rewards').update({ active: !r.active }).eq('id', r.id);
    fetchRewards();
  };

  const allCategories = ['All', ...CATEGORIES];
  const displayed = rewards.filter(r => {
    if (filterActive === 'active') return r.active;
    if (filterActive === 'inactive') return !r.active;
    return true;
  }).filter(r => categoryFilter === 'All' || r.category === categoryFilter);

  const totalRedemptions = rewards.reduce((s, r) => s + r.redemption_count, 0);

  return (
    <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Loyalty</p>
          <h1 className="font-serif text-3xl text-ivory">Rewards Catalog</h1>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-amber hover:bg-gold text-midnight font-sans text-sm font-semibold px-4 py-2.5 transition-colors"
        >
          <Plus size={15} />
          New Reward
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-charcoal border border-white/8 p-4">
          <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1">Total Rewards</p>
          <p className="font-serif text-3xl text-amber">{rewards.length}</p>
        </div>
        <div className="bg-charcoal border border-white/8 p-4">
          <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1">Active</p>
          <p className="font-serif text-3xl text-agave">{rewards.filter(r => r.active).length}</p>
        </div>
        <div className="bg-charcoal border border-white/8 p-4">
          <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1">Total Redeemed</p>
          <p className="font-serif text-3xl text-gold">{totalRedemptions}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {(['all', 'active', 'inactive'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilterActive(f)}
            className={`px-3 py-1.5 font-sans text-[11px] uppercase tracking-wider border transition-colors ${
              filterActive === f
                ? 'bg-amber border-amber text-midnight'
                : 'border-white/10 text-ivory/40 hover:border-white/30 hover:text-ivory'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {allCategories.map(c => (
          <button
            key={c}
            onClick={() => setCategoryFilter(c)}
            className={`px-3 py-1.5 font-sans text-[11px] uppercase tracking-wider border transition-colors ${
              categoryFilter === c
                ? 'border-amber text-amber bg-amber/5'
                : 'border-white/8 text-ivory/30 hover:border-white/20 hover:text-ivory/60'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
        </div>
      ) : displayed.length === 0 ? (
        <div className="bg-charcoal border border-white/8 py-16 text-center">
          <Gift size={28} className="text-ivory/10 mx-auto mb-3" />
          <p className="font-sans text-sm text-ivory/30">No rewards found.</p>
          <button onClick={openCreate} className="mt-4 font-sans text-xs text-amber hover:underline">
            Add your first reward
          </button>
        </div>
      ) : (
        <div className="bg-charcoal border border-white/8">
          <div className="hidden md:grid grid-cols-[1.5fr_1fr_100px_120px_90px_80px_80px] gap-3 px-5 py-3 border-b border-white/8">
            {['Reward', 'Category', 'Points', 'Min. Tier', 'Redeemed', 'Status', ''].map(h => (
              <span key={h} className="font-sans text-[10px] uppercase tracking-widest text-ivory/25">{h}</span>
            ))}
          </div>
          {displayed.map(r => (
            <div
              key={r.id}
              className={`grid md:grid-cols-[1.5fr_1fr_100px_120px_90px_80px_80px] gap-3 px-5 py-4 border-b border-white/5 last:border-0 items-center transition-opacity ${!r.active ? 'opacity-50' : ''}`}
            >
              <div>
                <p className="font-sans text-sm text-ivory font-medium truncate">{r.name}</p>
                {r.description && (
                  <p className="font-sans text-xs text-ivory/30 truncate mt-0.5">{r.description}</p>
                )}
              </div>
              <span className="hidden md:block">
                <span className={`font-sans text-[10px] uppercase tracking-wider px-2 py-0.5 border ${CATEGORY_STYLES[r.category] ?? 'text-ivory/40 border-white/10'}`}>
                  {r.category}
                </span>
              </span>
              <span className="font-sans text-sm text-ivory/70 hidden md:block">{r.points_cost.toLocaleString()}</span>
              <span className="font-sans text-xs text-ivory/50 hidden md:block truncate">{r.tier_required}</span>
              <span className="font-sans text-sm text-ivory/60 hidden md:block">{r.redemption_count}</span>
              <div className="hidden md:block">
                <button onClick={() => toggleActive(r)} title={r.active ? 'Deactivate' : 'Activate'}>
                  {r.active ? <ToggleRight size={18} className="text-agave" /> : <ToggleLeft size={18} className="text-ivory/30" />}
                </button>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => openEdit(r)} className="p-2 text-ivory/30 hover:text-amber transition-colors">
                  <Pencil size={14} />
                </button>
                <button onClick={() => setDeleteId(r.id)} className="p-2 text-ivory/30 hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-midnight/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/12 w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
              <h2 className="font-serif text-xl text-ivory">{editTarget ? 'Edit Reward' : 'New Reward'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-ivory/30 hover:text-ivory">
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Complimentary Cocktail"
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                />
              </div>

              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={2}
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber resize-none placeholder:text-ivory/20"
                  placeholder="What does the member receive?"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Points Cost</label>
                  <input
                    type="number"
                    value={form.points_cost}
                    onChange={e => setForm(p => ({ ...p, points_cost: parseInt(e.target.value) || 0 }))}
                    min={0}
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber"
                  />
                </div>
                <div>
                  <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Category</label>
                  <div className="relative">
                    <select
                      value={form.category}
                      onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                      className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2.5 focus:outline-none focus:border-amber appearance-none"
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                    </select>
                    <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/30 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Minimum Tier</label>
                <div className="relative">
                  <select
                    value={form.tier_required}
                    onChange={e => setForm(p => ({ ...p, tier_required: e.target.value }))}
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2.5 focus:outline-none focus:border-amber appearance-none"
                  >
                    {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/30 pointer-events-none" />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setForm(p => ({ ...p, active: !p.active }))}
                  className={`transition-colors ${form.active ? 'text-agave' : 'text-ivory/30'}`}
                >
                  {form.active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                </button>
                <span className="font-sans text-sm text-ivory/50">{form.active ? 'Active — visible to eligible members' : 'Inactive — hidden from catalog'}</span>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/8 flex gap-3">
              <button onClick={() => setModalOpen(false)} className="flex-1 border border-white/10 text-ivory/50 hover:text-ivory hover:border-white/30 font-sans text-sm py-2.5 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
                className="flex-1 bg-amber hover:bg-gold text-midnight font-sans text-sm font-semibold py-2.5 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : editTarget ? 'Save Changes' : 'Create Reward'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-midnight/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/12 w-full max-w-sm p-6 text-center">
            <Trash2 size={28} className="text-red-400 mx-auto mb-3" />
            <p className="font-serif text-xl text-ivory mb-2">Delete Reward?</p>
            <p className="font-sans text-sm text-ivory/40 mb-6">This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 border border-white/10 text-ivory/50 hover:text-ivory font-sans text-sm py-2.5 transition-colors">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-sans text-sm font-semibold py-2.5 transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
