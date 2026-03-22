import { useState } from 'react';
import { Eye, EyeOff, Zap, Shield } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import type { Page } from '../../types';

interface SignInPageProps {
  onNavigate: (page: Page) => void;
}

const TEST_ACCOUNTS = [
  {
    label: 'Member',
    name: 'Alex Rivera',
    badge: 'Gold Circle',
    email: 'member@fuego.com',
    password: 'fuego1234',
    color: 'border-gold/30 text-gold',
    isAdmin: false,
  },
  {
    label: 'Admin',
    name: 'Admin User',
    badge: 'Admin Portal',
    email: 'admin@fuego.com',
    password: 'fuego1234',
    color: 'border-amber/30 text-amber',
    isAdmin: true,
  },
];

export function SignInPage({ onNavigate }: SignInPageProps) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [quickLoading, setQuickLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error, isAdmin } = await signIn(email, password);
    setLoading(false);
    if (error) {
      setError('Invalid email or password. Please try again.');
    } else {
      onNavigate(isAdmin ? 'admin-dashboard' : 'portal-dashboard');
    }
  };

  const handleQuickLogin = async (account: typeof TEST_ACCOUNTS[0]) => {
    setError('');
    setQuickLoading(account.email);
    const { error, isAdmin } = await signIn(account.email, account.password);
    setQuickLoading(null);
    if (error) {
      setError('Quick login failed. Please try again.');
    } else {
      onNavigate(isAdmin ? 'admin-dashboard' : 'portal-dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-midnight flex">
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.pexels.com/photos/3407777/pexels-photo-3407777.jpeg"
          alt="Fuego bar atmosphere"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight/20 via-transparent to-midnight" />
        <div className="absolute bottom-16 left-12">
          <p className="font-serif text-5xl text-ivory mb-2">The Ember Circle</p>
          <p className="font-sans text-ivory/50 text-sm max-w-xs">
            Welcome back. Your table is waiting.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <button onClick={() => onNavigate('home')} className="flex items-center mb-12 group">
            <img
              src="/freepik__make-a-more-eligant-3d-version-of-this-logo__58716.jpeg"
              alt="La Cucina"
              className="h-12 w-12 rounded-full object-cover group-hover:shadow-amber transition-shadow"
            />
          </button>

          <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-3 font-medium">Welcome Back</p>
          <h1 className="font-serif text-4xl text-ivory mb-2">Sign In</h1>
          <div className="w-10 h-px bg-gold mb-8" />
          <p className="font-sans text-ivory/40 text-sm mb-8">
            Don't have an account?{' '}
            <button onClick={() => onNavigate('signup')} className="text-amber hover:text-gold transition-colors">
              Join The Ember Circle
            </button>
          </p>

          <div className="mb-8 p-4 border border-white/8 bg-charcoal/50">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={12} className="text-amber" />
              <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/30">Quick Access — Test Accounts</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TEST_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  onClick={() => handleQuickLogin(account)}
                  disabled={quickLoading !== null}
                  className={`relative flex flex-col items-start px-4 py-3 border bg-midnight hover:bg-charcoal transition-colors disabled:opacity-50 ${account.color}`}
                >
                  {quickLoading === account.email && (
                    <div className="absolute inset-0 flex items-center justify-center bg-midnight/70">
                      <div className="w-4 h-4 border border-amber border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                  <div className="flex items-center gap-1 mb-1">
                    {account.isAdmin && <Shield size={9} className="opacity-50" />}
                    <span className="font-sans text-[10px] uppercase tracking-widest opacity-50">{account.label}</span>
                  </div>
                  <span className="font-sans text-sm font-semibold">{account.name}</span>
                  <span className="font-sans text-[10px] opacity-50 mt-0.5">{account.badge}</span>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full bg-charcoal border border-white/10 text-ivory font-sans text-sm px-4 py-3 focus:outline-none focus:border-amber transition-colors placeholder:text-ivory/20"
              />
            </div>

            <div>
              <label className="text-xs tracking-widest uppercase text-ivory/40 font-sans mb-2 block">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="Your password"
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

            {error && (
              <div className="bg-red-900/20 border border-red-500/30 px-4 py-3">
                <p className="font-sans text-red-400 text-xs">{error}</p>
              </div>
            )}

            <Button type="submit" fullWidth size="lg" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
