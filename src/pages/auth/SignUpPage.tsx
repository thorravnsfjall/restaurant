import { useState } from 'react';
import { Eye, EyeOff, Gift } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import type { Page } from '../../types';

interface SignUpPageProps {
  onNavigate: (page: Page) => void;
}

const perks = [
  '500 welcome points on join',
  'Birthday month rewards',
  'Priority reservations',
  'Exclusive member events',
  'Earn points on every visit',
];

export function SignUpPage({ onNavigate }: SignUpPageProps) {
  const { signUp } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', birthday: '', password: '', confirmPassword: '', referralCode: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const { error } = await signUp(form.email, form.password, form.name, form.phone, form.birthday, form.referralCode);
    setLoading(false);
    if (error) {
      if (error.includes('already registered')) {
        setError('An account with this email already exists. Please sign in.');
      } else {
        setError(error);
      }
    } else {
      onNavigate('portal-dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-midnight flex">
      <div className="hidden lg:block lg:w-2/5 relative overflow-hidden">
        <img
          src="https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg"
          alt="Join Fuego"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight/20 via-transparent to-midnight" />
        <div className="absolute bottom-16 left-12 right-12">
          <p className="font-serif text-4xl text-ivory mb-4">Join The Ember Circle</p>
          <div className="space-y-3">
            {perks.map((perk, i) => (
              <div key={i} className="flex items-center gap-3">
                <Gift size={14} className="text-amber flex-shrink-0" />
                <p className="font-sans text-ivory/70 text-sm">{perk}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-3/5 flex items-center justify-center px-6 py-16 overflow-y-auto">
        <div className="w-full max-w-md">
          <button onClick={() => onNavigate('home')} className="flex items-center mb-12 group">
            <img
              src="/freepik__make-a-more-eligant-3d-version-of-this-logo__58716.jpeg"
              alt="La Cucina"
              className="h-12 w-12 rounded-full object-cover group-hover:shadow-amber transition-shadow"
            />
          </button>

          <div className="bg-amber/10 border border-amber/20 px-5 py-4 mb-8">
            <div className="flex items-center gap-3">
              <Gift size={18} className="text-amber flex-shrink-0" />
              <div>
                <p className="font-sans font-semibold text-amber text-sm">500 Welcome Points</p>
                <p className="font-sans text-ivory/50 text-xs">Join today — enough for your first complimentary cocktail.</p>
              </div>
            </div>
          </div>

          <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-3 font-medium">Membership</p>
          <h1 className="font-serif text-4xl text-ivory mb-2">Join Free</h1>
          <div className="w-10 h-px bg-gold mb-8" />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={update('name')}
                  required
                  placeholder="Your name"
                  className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20"
                />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Phone</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={update('phone')}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20"
                />
              </div>
            </div>

            <div>
              <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={update('email')}
                required
                placeholder="you@example.com"
                className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20"
              />
            </div>

            <div>
              <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Birthday <span className="normal-case text-ivory/30">(optional — for birthday rewards)</span></label>
              <input
                type="date"
                value={form.birthday}
                onChange={update('birthday')}
                className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber transition-colors"
              />
            </div>

            <div>
              <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={update('password')}
                  required
                  placeholder="Min. 6 characters"
                  className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm px-4 py-3 pr-12 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-ivory/30 hover:text-ivory transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Confirm Password</label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={update('confirmPassword')}
                required
                placeholder="Repeat your password"
                className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20"
              />
            </div>

            <div>
              <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">
                Referral Code <span className="normal-case text-ivory/30">(optional)</span>
              </label>
              <input
                type="text"
                value={form.referralCode}
                onChange={update('referralCode')}
                placeholder="Enter a friend's code"
                className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20 uppercase"
              />
            </div>

            {error && (
              <div className="bg-red-900/20 border border-red-500/30 px-4 py-3">
                <p className="font-sans text-red-400 text-xs">{error}</p>
              </div>
            )}

            <Button type="submit" fullWidth size="lg" disabled={loading} className="mt-2">
              {loading ? 'Creating your account...' : 'Join The Ember Circle'}
            </Button>

            <p className="font-sans text-center text-ivory/40 text-xs">
              Already a member?{' '}
              <button type="button" onClick={() => onNavigate('signin')} className="text-amber hover:text-gold transition-colors">
                Sign In
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
