import { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { MobileBar } from './components/layout/MobileBar';
import { ReservationModal } from './components/ui/ReservationModal';
import { PortalLayout } from './pages/portal/PortalLayout';
import { AdminLayout } from './pages/admin/AdminLayout';
import { HomePage } from './pages/home/HomePage';
import { MenuPage } from './pages/MenuPage';
import { CocktailsPage } from './pages/CocktailsPage';
import { EventsPage } from './pages/EventsPage';
import { LocationsPage } from './pages/LocationsPage';
import { SignInPage } from './pages/auth/SignInPage';
import { SignUpPage } from './pages/auth/SignUpPage';
import { DashboardPage } from './pages/portal/DashboardPage';
import { RewardsPage } from './pages/portal/RewardsPage';
import { OffersPage } from './pages/portal/OffersPage';
import { ReservationsPage } from './pages/portal/ReservationsPage';
import { PortalEventsPage } from './pages/portal/PortalEventsPage';
import { ReferralsPage } from './pages/portal/ReferralsPage';
import { HistoryPage } from './pages/portal/HistoryPage';
import { ProfilePage } from './pages/portal/ProfilePage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminMembersPage } from './pages/admin/AdminMembersPage';
import { AdminOffersPage } from './pages/admin/AdminOffersPage';
import { AdminReservationsPage } from './pages/admin/AdminReservationsPage';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { AdminRewardsPage } from './pages/admin/AdminRewardsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminActivityPage } from './pages/admin/AdminActivityPage';
import { AdminReferralsPage } from './pages/admin/AdminReferralsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminTableMapPage } from './pages/admin/AdminTableMapPage';
import type { Page } from './types';

const PORTAL_PAGES: Page[] = [
  'portal-dashboard',
  'portal-rewards',
  'portal-offers',
  'portal-reservations',
  'portal-events',
  'portal-referrals',
  'portal-history',
  'portal-profile',
];

const ADMIN_PAGES: Page[] = [
  'admin-dashboard',
  'admin-members',
  'admin-offers',
  'admin-reservations',
  'admin-events',
  'admin-rewards',
  'admin-analytics',
  'admin-activity',
  'admin-referrals',
  'admin-orders',
  'admin-table-map',
];

function App() {
  const { user, isAdmin, loading } = useAuth();
  const [page, setPage] = useState<Page>('home');
  const [reservationOpen, setReservationOpen] = useState(false);

  const navigate = (p: Page) => {
    const isProtected = PORTAL_PAGES.includes(p) || ADMIN_PAGES.includes(p);
    if (isProtected && !user) {
      setPage('signin');
    } else {
      setPage(p);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (loading) return;
    if (!user && (PORTAL_PAGES.includes(page) || ADMIN_PAGES.includes(page))) {
      setPage('signin');
    }
    if (user && isAdmin && PORTAL_PAGES.includes(page)) {
      setPage('admin-dashboard');
    }
    if (user && !isAdmin && ADMIN_PAGES.includes(page)) {
      setPage('portal-dashboard');
    }
  }, [user, isAdmin, loading, page]);

  if (loading) {
    return (
      <div className="min-h-screen bg-midnight flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-amber border-t-transparent rounded-full animate-spin" />
          <p className="font-sans text-ivory/30 text-xs uppercase tracking-widest">Loading</p>
        </div>
      </div>
    );
  }

  const isPortal = PORTAL_PAGES.includes(page);
  const isAdminPortal = ADMIN_PAGES.includes(page);
  const isAuth = page === 'signin' || page === 'signup';

  if (isAuth) {
    return (
      <>
        {page === 'signin' && <SignInPage onNavigate={navigate} />}
        {page === 'signup' && <SignUpPage onNavigate={navigate} />}
      </>
    );
  }

  if (isAdminPortal) {
    return (
      <AdminLayout currentPage={page} onNavigate={navigate}>
        {page === 'admin-dashboard' && <AdminDashboardPage />}
        {page === 'admin-members' && <AdminMembersPage />}
        {page === 'admin-offers' && <AdminOffersPage />}
        {page === 'admin-reservations' && <AdminReservationsPage />}
        {page === 'admin-events' && <AdminEventsPage />}
        {page === 'admin-rewards' && <AdminRewardsPage />}
        {page === 'admin-analytics' && <AdminAnalyticsPage />}
        {page === 'admin-activity' && <AdminActivityPage />}
        {page === 'admin-referrals' && <AdminReferralsPage />}
        {page === 'admin-orders' && <AdminOrdersPage />}
        {page === 'admin-table-map' && <AdminTableMapPage />}
      </AdminLayout>
    );
  }

  if (isPortal) {
    return (
      <PortalLayout currentPage={page} onNavigate={navigate}>
        {page === 'portal-dashboard' && <DashboardPage onNavigate={navigate} onOpenReservation={() => setReservationOpen(true)} />}
        {page === 'portal-rewards' && <RewardsPage />}
        {page === 'portal-offers' && <OffersPage />}
        {page === 'portal-reservations' && <ReservationsPage onOpenReservation={() => setReservationOpen(true)} />}
        {page === 'portal-events' && <PortalEventsPage />}
        {page === 'portal-referrals' && <ReferralsPage />}
        {page === 'portal-history' && <HistoryPage />}
        {page === 'portal-profile' && <ProfilePage />}
        <ReservationModal isOpen={reservationOpen} onClose={() => setReservationOpen(false)} />
      </PortalLayout>
    );
  }

  return (
    <div className="min-h-screen bg-midnight">
      <Navbar onNavigate={navigate} onOpenReservation={() => setReservationOpen(true)} currentPage={page} />
      <main>
        {page === 'home' && <HomePage onNavigate={navigate} onOpenReservation={() => setReservationOpen(true)} />}
        {page === 'menu' && <MenuPage />}
        {page === 'cocktails' && <CocktailsPage />}
        {page === 'events' && <EventsPage onNavigate={navigate} />}
        {page === 'locations' && <LocationsPage onOpenReservation={() => setReservationOpen(true)} />}
      </main>
      <Footer onNavigate={navigate} onOpenReservation={() => setReservationOpen(true)} />
      <MobileBar onOpenReservation={() => setReservationOpen(true)} onNavigate={navigate} />
      <ReservationModal isOpen={reservationOpen} onClose={() => setReservationOpen(false)} />
    </div>
  );
}

export default App;
