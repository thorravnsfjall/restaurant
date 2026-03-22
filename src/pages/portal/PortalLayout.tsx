import { ReactNode } from 'react';
import { LayoutDashboard, Gift, Tag, CalendarPlus, Calendar, Users, Clock, Settings, LogOut, Flame, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { TierBadge } from '../../components/ui/TierBadge';
import type { Page } from '../../types';

interface PortalLayoutProps {
  children: ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const navItems: Array<{ icon: typeof LayoutDashboard; label: string; page: Page }> = [
  { icon: LayoutDashboard, label: 'Dashboard', page: 'portal-dashboard' },
  { icon: Gift, label: 'Rewards Wallet', page: 'portal-rewards' },
  { icon: Tag, label: 'Offers', page: 'portal-offers' },
  { icon: CalendarPlus, label: 'Reservations', page: 'portal-reservations' },
  { icon: Calendar, label: 'Events', page: 'portal-events' },
  { icon: Users, label: 'Referrals', page: 'portal-referrals' },
  { icon: Clock, label: 'Visit History', page: 'portal-history' },
  { icon: Settings, label: 'Profile', page: 'portal-profile' },
];

export function PortalLayout({ children, currentPage, onNavigate }: PortalLayoutProps) {
  const { member, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
  };

  return (
    <div className="min-h-screen bg-midnight flex flex-col md:flex-row pt-20">
      <aside className="hidden md:flex flex-col w-64 bg-charcoal border-r border-white/5 fixed top-20 bottom-0 left-0 z-20">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-amber/20 border border-amber/40 flex items-center justify-center">
              <span className="font-serif text-amber font-semibold text-lg">{member?.name?.charAt(0) || '?'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans font-semibold text-ivory text-sm truncate">{member?.name || 'Member'}</p>
              <p className="font-sans text-ivory/40 text-xs truncate">{member?.email}</p>
            </div>
          </div>
          <TierBadge tier={member?.tier || 'House Circle'} size="sm" />
        </div>

        {member && (
          <div className="px-6 py-4 border-b border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="font-sans text-xs text-ivory/40">Points Balance</span>
              <span className="font-serif text-xl text-amber">{(member.points || 0).toLocaleString()}</span>
            </div>
            <div className="h-1.5 bg-midnight rounded-full overflow-hidden">
              <div
                className="h-full bg-amber transition-all duration-1000"
                style={{
                  width: `${Math.min(100, ((member.points || 0) / getNextTierPoints(member.tier)) * 100)}%`,
                }}
              />
            </div>
            <p className="font-sans text-[10px] text-ivory/30 mt-1.5">
              {Math.max(0, getNextTierPoints(member.tier) - (member.points || 0)).toLocaleString()} pts to {getNextTierName(member.tier)}
            </p>
          </div>
        )}

        <nav className="flex-1 p-3 overflow-y-auto">
          {navItems.map(item => (
            <button
              key={item.page}
              onClick={() => onNavigate(item.page)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 mb-1 text-sm font-sans transition-all duration-200 rounded-sm ${
                currentPage === item.page
                  ? 'bg-amber/15 text-amber border-l-2 border-amber'
                  : 'text-ivory/50 hover:bg-white/5 hover:text-ivory border-l-2 border-transparent'
              }`}
            >
              <item.icon size={16} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-2">
          <button
            onClick={() => onNavigate('home')}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-sans text-ivory/40 hover:text-ivory transition-colors"
          >
            <Flame size={16} />
            Back to Website
          </button>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-sans text-red-400/60 hover:text-red-400 transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 md:ml-64">
        <div className="md:hidden flex items-center gap-2 overflow-x-auto px-4 py-3 border-b border-white/5 bg-charcoal">
          {navItems.map(item => (
            <button
              key={item.page}
              onClick={() => onNavigate(item.page)}
              className={`flex-shrink-0 flex flex-col items-center gap-1 px-3 py-2 text-[10px] font-sans uppercase tracking-widest transition-colors ${
                currentPage === item.page ? 'text-amber' : 'text-ivory/40 hover:text-ivory'
              }`}
            >
              <item.icon size={16} />
              {item.label.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="p-6 md:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}

function getNextTierPoints(tier: string): number {
  const thresholds: Record<string, number> = {
    'House Circle': 1000,
    'Silver Circle': 3000,
    'Gold Circle': 7000,
    'Black Card': 7000,
  };
  return thresholds[tier] || 1000;
}

function getNextTierName(tier: string): string {
  const next: Record<string, string> = {
    'House Circle': 'Silver Circle',
    'Silver Circle': 'Gold Circle',
    'Gold Circle': 'Black Card',
    'Black Card': 'Black Card',
  };
  return next[tier] || 'Silver Circle';
}
