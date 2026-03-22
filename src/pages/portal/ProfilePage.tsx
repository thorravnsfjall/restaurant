import { useState, useEffect } from 'react';
import { Save, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import type { Location } from '../../types';

export function ProfilePage() {
  const { member, signOut, refreshMember } = useAuth();
  const [locations, setLocations] = useState<Location[]>([]);
  const [form, setForm] = useState({
    name: member?.name || '',
    phone: member?.phone || '',
    birthday: member?.birthday || '',
    preferred_location_id: member?.preferred_location_id || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.from('locations').select('*').then(({ data }) => setLocations(data || []));
  }, []);

  useEffect(() => {
    if (member) {
      setForm({
        name: member.name || '',
        phone: member.phone || '',
        birthday: member.birthday || '',
        preferred_location_id: member.preferred_location_id || '',
      });
    }
  }, [member]);

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setSaving(true);
    setError('');
    const { error: updateError } = await supabase
      .from('members')
      .update({
        name: form.name,
        phone: form.phone,
        birthday: form.birthday || null,
        preferred_location_id: form.preferred_location_id || null,
      })
      .eq('id', member.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      await refreshMember();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
    setSaving(false);
  };

  const inputClass = "w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20";
  const labelClass = "text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block";

  return (
    <div className="space-y-10">
      <div>
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-1 font-medium">Account</p>
        <h1 className="font-serif text-4xl text-ivory">My Profile</h1>
      </div>

      <div className="flex items-center gap-5 p-6 bg-charcoal border border-white/5">
        <div className="w-16 h-16 bg-amber/10 border border-amber/20 flex items-center justify-center flex-shrink-0">
          <User size={24} className="text-amber" />
        </div>
        <div>
          <p className="font-serif text-xl text-ivory">{member?.name}</p>
          <p className="font-sans text-ivory/40 text-sm mt-0.5">{member?.email}</p>
          <p className="font-sans text-xs uppercase tracking-widest text-amber mt-1">{member?.tier}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/20 mb-4 pb-2 border-b border-white/5">Personal Details</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name</label>
              <input type="text" value={form.name} onChange={update('name')} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input type="tel" value={form.phone} onChange={update('phone')} className={inputClass} placeholder="+1 (555) 000-0000" />
            </div>
            <div>
              <label className={labelClass}>Birthday <span className="normal-case text-ivory/20">(for birthday rewards)</span></label>
              <input type="date" value={form.birthday} onChange={update('birthday')} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Preferred Location</label>
              <select value={form.preferred_location_id} onChange={update('preferred_location_id')} className={`${inputClass} appearance-none cursor-pointer`}>
                <option value="">No preference</option>
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>{loc.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/20 mb-4 pb-2 border-b border-white/5">Membership Info</p>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-charcoal border border-white/5 p-4">
              <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Member Since</p>
              <p className="font-sans text-ivory text-sm">
                {member?.created_at ? new Date(member.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
              </p>
            </div>
            <div className="bg-charcoal border border-white/5 p-4">
              <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Referral Code</p>
              <p className="font-mono text-amber text-sm tracking-widest font-bold">{member?.referral_code}</p>
            </div>
            <div className="bg-charcoal border border-white/5 p-4">
              <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Total Points Earned</p>
              <p className="font-sans text-ivory text-sm">{member?.total_points?.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 px-4 py-3">
            <p className="font-sans text-red-400 text-xs">{error}</p>
          </div>
        )}

        {saved && (
          <div className="bg-agave/10 border border-agave/30 px-4 py-3">
            <p className="font-sans text-agave text-xs">Profile updated successfully.</p>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={signOut}
            className="flex items-center gap-2 font-sans text-xs uppercase tracking-widest text-ivory/30 hover:text-red-400 transition-colors"
          >
            <LogOut size={14} /> Sign Out
          </button>
          <Button type="submit" disabled={saving}>
            <Save size={14} className="mr-1.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
