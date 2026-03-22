import { useEffect, useState } from 'react';
import { Users, Copy, Check, Gift } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Referral } from '../../types';

export function ReferralsPage() {
  const { member } = useAuth();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!member) return;
    supabase
      .from('referrals')
      .select('*')
      .eq('referrer_id', member.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setReferrals(data || []);
        setLoading(false);
      });
  }, [member]);

  const handleCopy = () => {
    if (!member) return;
    navigator.clipboard.writeText(member.referral_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalPointsEarned = referrals.reduce((sum, r) => sum + (r.points_awarded || 0), 0);

  return (
    <div className="space-y-10">
      <div>
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-1 font-medium">Community</p>
        <h1 className="font-serif text-4xl text-ivory">Referrals</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-charcoal border border-white/5 p-5">
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Friends Referred</p>
          <p className="font-serif text-3xl text-ivory">{referrals.length}</p>
        </div>
        <div className="bg-charcoal border border-white/5 p-5">
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Points Earned</p>
          <p className="font-serif text-3xl text-amber">{totalPointsEarned}</p>
        </div>
        <div className="bg-charcoal border border-white/5 p-5">
          <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-1">Per Referral</p>
          <p className="font-serif text-3xl text-gold">200 pts</p>
        </div>
      </div>

      <div className="bg-charcoal border border-amber/20 p-6">
        <div className="flex items-start gap-4 mb-5">
          <div className="w-10 h-10 bg-amber/10 flex items-center justify-center flex-shrink-0">
            <Gift size={18} className="text-amber" />
          </div>
          <div>
            <p className="font-sans font-semibold text-ivory text-sm mb-1">Your Referral Code</p>
            <p className="font-sans text-ivory/40 text-xs">Share this code with friends. When they join, you both benefit — they get 500 welcome points, you earn 200.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-midnight border border-white/10 px-5 py-3">
            <span className="font-mono text-xl text-amber tracking-[0.3em] font-bold">{member?.referral_code}</span>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-5 py-3 bg-amber text-ivory font-sans text-sm font-semibold uppercase tracking-widest hover:bg-amber-dark transition-colors"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div>
        <p className="font-sans text-xs uppercase tracking-widest text-ivory/40 mb-4 flex items-center gap-2">
          <Users size={12} /> Referred Friends ({referrals.length})
        </p>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-charcoal border border-white/5 h-16 animate-pulse" />
            ))}
          </div>
        ) : referrals.length === 0 ? (
          <div className="bg-charcoal border border-white/5 p-10 text-center">
            <Users size={28} className="text-ivory/20 mx-auto mb-3" />
            <p className="font-sans text-ivory/40 text-sm">No referrals yet.</p>
            <p className="font-sans text-ivory/30 text-xs mt-1">Share your code to start earning bonus points.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {referrals.map((referral) => (
              <div key={referral.id} className="bg-charcoal border border-white/5 px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-sans text-ivory text-sm">{referral.referred_email}</p>
                  <p className="font-sans text-ivory/30 text-xs mt-0.5">
                    {new Date(referral.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-sans text-amber text-sm font-semibold">+{referral.points_awarded} pts</span>
                  <span className={`font-sans text-[10px] uppercase tracking-widest px-2 py-1 border ${
                    referral.status === 'completed'
                      ? 'border-agave/30 text-agave bg-agave/10'
                      : 'border-gold/30 text-gold bg-gold/10'
                  }`}>
                    {referral.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
