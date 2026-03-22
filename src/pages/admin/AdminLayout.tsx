import { LayoutDashboard, Users, Tag, LogOut, ChevronRight, CalendarDays, CalendarCheck, Gift, BarChart2, Activity, Share2, UtensilsCrossed, LayoutGrid } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { Page } from '../../types';

interface AdminLayoutProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  children: React.ReactNode;
}

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { page: 'admin-dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
      { page: 'admin-analytics' as Page, label: 'Analytics', icon: BarChart2 },
      { page: 'admin-activity' as Page, label: 'Activity Feed', icon: Activity },
    ],
  },
  {
    label: 'Operations',
    items: [
      { page: 'admin-reservations' as Page, label: 'Reservations', icon: CalendarCheck },
      { page: 'admin-events' as Page, label: 'Events', icon: CalendarDays },
      { page: 'admin-orders' as Page, label: 'Order Tracker', icon: UtensilsCrossed },
      { page: 'admin-table-map' as Page, label: 'Floor Map', icon: LayoutGrid },
    ],
  },
  {
    label: 'Members',
    items: [
      { page: 'admin-members' as Page, label: 'Members', icon: Users },
      { page: 'admin-referrals' as Page, label: 'Referrals', icon: Share2 },
    ],
  },
  {
    label: 'Loyalty',
    items: [
      { page: 'admin-offers' as Page, label: 'Offers', icon: Tag },
      { page: 'admin-rewards' as Page, label: 'Rewards', icon: Gift },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap(s => s.items);

export function AdminLayout({ currentPage, onNavigate, children }: AdminLayoutProps) {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
  };

  return (
    <div className="min-h-screen bg-midnight flex">
      <aside className="hidden lg:flex flex-col w-64 bg-charcoal border-r border-white/8 shrink-0 fixed h-full z-30">
        <div className="px-6 py-6 border-b border-white/8">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center mb-4 group"
          >
            <img
              src="/freepik__make-a-more-eligant-3d-version-of-this-logo__58716.jpeg"
              alt="La Cucina"
              className="h-10 w-10 rounded-full object-cover group-hover:shadow-amber transition-shadow"
            />
          </button>
          <div className="inline-flex items-center gap-1.5 bg-amber/10 border border-amber/25 px-2.5 py-1 rounded-sm">
            <div className="w-1.5 h-1.5 bg-amber rounded-full" />
            <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-amber font-semibold">Admin Portal</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5">
          {NAV_SECTIONS.map(section => (
            <div key={section.label}>
              <p className="font-sans text-[9px] uppercase tracking-[0.2em] text-ivory/20 px-3 mb-1.5">{section.label}</p>
              <div className="space-y-0.5">
                {section.items.map(({ page, label, icon: Icon }) => {
                  const active = currentPage === page;
                  return (
                    <button
                      key={page}
                      onClick={() => onNavigate(page)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all rounded-sm ${
                        active
                          ? 'bg-amber/10 text-amber'
                          : 'text-ivory/40 hover:text-ivory hover:bg-white/5'
                      }`}
                    >
                      <Icon size={15} className={active ? 'text-amber' : 'text-current'} />
                      <span className="font-sans text-sm">{label}</span>
                      {active && <ChevronRight size={12} className="ml-auto text-amber/50" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/8 space-y-1">
          <div className="px-3 py-2 mb-2">
            <p className="font-sans text-[11px] text-ivory/30 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-ivory/40 hover:text-red-400 hover:bg-red-400/5 transition-all rounded-sm group"
          >
            <LogOut size={16} />
            <span className="font-sans text-sm">Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-charcoal border-t border-white/8 z-30 flex overflow-x-auto">
        {ALL_NAV_ITEMS.map(({ page, label, icon: Icon }) => {
          const active = currentPage === page;
          return (
            <button
              key={page}
              onClick={() => onNavigate(page)}
              className={`flex-shrink-0 flex flex-col items-center gap-1 py-3 px-3 transition-colors ${
                active ? 'text-amber' : 'text-ivory/30'
              }`}
            >
              <Icon size={17} />
              <span className="font-sans text-[9px] uppercase tracking-wider whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>

      <main className="flex-1 lg:ml-64 min-h-screen pb-20 lg:pb-0">
        {children}
      </main>
    </div>
  );
}
