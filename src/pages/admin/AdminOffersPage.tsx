import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Tag, ToggleLeft, ToggleRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Offer } from '../../types';

const TIERS = ['House Circle', 'Silver Circle', 'Gold Circle', 'Black Card'];
const DISCOUNT_TYPES = [
  { value: 'multiplier', label: 'Points Multiplier' },
  { value: 'discount', label: 'Flat Discount' },
  { value: 'experience', label: 'Experience' },
  { value: 'bonus_points', label: 'Bonus Points' },
];

const TYPE_COLORS: Record<string, string> = {
  multiplier: 'text-amber bg-amber/10 border-amber/20',
  discount: 'text-gold bg-gold/10 border-gold/20',
  experience: 'text-agave bg-agave/10 border-agave/20',
  bonus_points: 'text-ivory bg-ivory/10 border-ivory/20',
};

interface FormState {
  title: string;
  description: string;
  discount_type: string;
  tier_required: string;
  valid_until: string;
  active: boolean;
}

const BLANK_FORM: FormState = {
  title: '',
  description: '',
  discount_type: 'experience',
  tier_required: 'House Circle',
  valid_until: '',
  active: true,
};

export function AdminOffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Offer | null>(null);
  const [form, setForm] = useState<FormState>(BLANK_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');

  const fetchOffers = async () => {
    const { data } = await supabase
      .from('offers')
      .select('*')
      .order('created_at', { ascending: false });
    setOffers(data ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchOffers(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm(BLANK_FORM);
    setModalOpen(true);
  };

  const openEdit = (offer: Offer) => {
    setEditTarget(offer);
    setForm({
      title: offer.title,
      description: offer.description,
      discount_type: offer.discount_type,
      tier_required: offer.tier_required,
      valid_until: offer.valid_until ? new Date(offer.valid_until).toISOString().split('T')[0] : '',
      active: offer.active,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      discount_type: form.discount_type,
      tier_required: form.tier_required,
      valid_until: form.valid_until || null,
      active: form.active,
    };
    if (editTarget) {
      await supabase.from('offers').update(payload).eq('id', editTarget.id);
    } else {
      await supabase.from('offers').insert(payload);
    }
    setSaving(false);
    setModalOpen(false);
    fetchOffers();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('offers').delete().eq('id', id);
    setDeleteId(null);
    fetchOffers();
  };

  const toggleActive = async (offer: Offer) => {
    await supabase.from('offers').update({ active: !offer.active }).eq('id', offer.id);
    fetchOffers();
  };

  const displayed = offers.filter(o => {
    if (filterActive === 'active') return o.active;
    if (filterActive === 'inactive') return !o.active;
    return true;
  });

  const isExpired = (o: Offer) => o.valid_until && new Date(o.valid_until) < new Date();

  return (
    <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-amber mb-1 font-medium">Management</p>
          <h1 className="font-serif text-3xl text-ivory">Offers</h1>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-amber hover:bg-gold text-midnight font-sans text-sm font-semibold px-4 py-2.5 transition-colors"
        >
          <Plus size={15} />
          New Offer
        </button>
      </div>

      <div className="flex gap-2 mb-6">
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

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
        </div>
      ) : displayed.length === 0 ? (
        <div className="bg-charcoal border border-white/8 py-16 text-center">
          <Tag size={28} className="text-ivory/10 mx-auto mb-3" />
          <p className="font-sans text-sm text-ivory/30">No offers found.</p>
          <button onClick={openCreate} className="mt-4 font-sans text-xs text-amber hover:underline">
            Create your first offer
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {displayed.map(offer => (
            <div
              key={offer.id}
              className={`bg-charcoal border border-white/8 p-5 flex items-start gap-4 transition-opacity ${!offer.active ? 'opacity-50' : ''}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={`font-sans text-[10px] uppercase tracking-wider px-2 py-0.5 border ${TYPE_COLORS[offer.discount_type] ?? 'text-ivory/50 bg-ivory/5 border-white/10'}`}>
                    {DISCOUNT_TYPES.find(d => d.value === offer.discount_type)?.label ?? offer.discount_type}
                  </span>
                  <span className="font-sans text-[10px] uppercase tracking-wider text-ivory/30 border border-white/10 px-2 py-0.5">
                    {offer.tier_required}
                  </span>
                  {isExpired(offer) && (
                    <span className="font-sans text-[10px] uppercase tracking-wider text-red-400 border border-red-400/20 bg-red-400/5 px-2 py-0.5">
                      Expired
                    </span>
                  )}
                </div>
                <p className="font-serif text-lg text-ivory mb-1 truncate">{offer.title}</p>
                {offer.description && (
                  <p className="font-sans text-xs text-ivory/40 line-clamp-2">{offer.description}</p>
                )}
                {offer.valid_until && (
                  <p className="font-sans text-[11px] text-ivory/25 mt-2">
                    Expires {new Date(offer.valid_until).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => toggleActive(offer)}
                  className="p-2 text-ivory/30 hover:text-amber transition-colors"
                  title={offer.active ? 'Deactivate' : 'Activate'}
                >
                  {offer.active ? <ToggleRight size={18} className="text-agave" /> : <ToggleLeft size={18} />}
                </button>
                <button
                  onClick={() => openEdit(offer)}
                  className="p-2 text-ivory/30 hover:text-amber transition-colors"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => setDeleteId(offer.id)}
                  className="p-2 text-ivory/30 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={15} />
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
              <h2 className="font-serif text-xl text-ivory">{editTarget ? 'Edit Offer' : 'New Offer'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-ivory/30 hover:text-ivory">
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Weekend Double Points"
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber placeholder:text-ivory/20"
                />
              </div>

              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="Describe the offer details..."
                  rows={3}
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber placeholder:text-ivory/20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Type</label>
                  <select
                    value={form.discount_type}
                    onChange={e => setForm(p => ({ ...p, discount_type: e.target.value }))}
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2.5 focus:outline-none focus:border-amber appearance-none"
                  >
                    {DISCOUNT_TYPES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Min. Tier</label>
                  <select
                    value={form.tier_required}
                    onChange={e => setForm(p => ({ ...p, tier_required: e.target.value }))}
                    className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-3 py-2.5 focus:outline-none focus:border-amber appearance-none"
                  >
                    {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-sans text-[10px] uppercase tracking-widest text-ivory/30 mb-1.5 block">Expires On</label>
                <input
                  type="date"
                  value={form.valid_until}
                  onChange={e => setForm(p => ({ ...p, valid_until: e.target.value }))}
                  className="w-full bg-midnight border border-white/10 text-ivory font-sans text-sm px-4 py-2.5 focus:outline-none focus:border-amber"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setForm(p => ({ ...p, active: !p.active }))}
                  className={`transition-colors ${form.active ? 'text-agave' : 'text-ivory/30'}`}
                >
                  {form.active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                </button>
                <span className="font-sans text-sm text-ivory/50">{form.active ? 'Active — visible to members' : 'Inactive — hidden from members'}</span>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/8 flex gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="flex-1 border border-white/10 text-ivory/50 hover:text-ivory hover:border-white/30 font-sans text-sm py-2.5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.title.trim()}
                className="flex-1 bg-amber hover:bg-gold text-midnight font-sans text-sm font-semibold py-2.5 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : editTarget ? 'Save Changes' : 'Create Offer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-midnight/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/12 w-full max-w-sm p-6 text-center">
            <Trash2 size={28} className="text-red-400 mx-auto mb-3" />
            <p className="font-serif text-xl text-ivory mb-2">Delete Offer?</p>
            <p className="font-sans text-sm text-ivory/40 mb-6">This cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 border border-white/10 text-ivory/50 hover:text-ivory font-sans text-sm py-2.5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-sans text-sm font-semibold py-2.5 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
