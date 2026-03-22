import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import type { Page } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

interface NavbarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onOpenReservation: () => void;
}

const navLinks: Array<{ label: string; page: Page }> = [
  { label: 'Menu', page: 'menu' },
  { label: 'Cocktails', page: 'cocktails' },
  { label: 'Events', page: 'events' },
  { label: 'Locations', page: 'locations' },
];

export function Navbar({ currentPage, onNavigate, onOpenReservation }: NavbarProps) {
  const { user, member } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (page: Page) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${scrolled ? 'bg-midnight/95 backdrop-blur-md border-b border-white/5 shadow-lg' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="flex items-center justify-between h-20">
            <button
              onClick={() => handleNav('home')}
              className="flex items-center group"
            >
              <img
                src="/freepik__make-a-more-eligant-3d-version-of-this-logo__58716.jpeg"
                alt="La Cucina"
                className="h-12 w-12 rounded-full object-cover group-hover:shadow-amber transition-shadow duration-300"
              />
            </button>

            <div className="hidden md:flex items-center gap-8">
              {navLinks.map(link => (
                <button
                  key={link.page}
                  onClick={() => handleNav(link.page)}
                  className={`font-sans text-sm tracking-wide transition-colors duration-200 ${currentPage === link.page ? 'text-amber' : 'text-ivory/70 hover:text-ivory'}`}
                >
                  {link.label}
                </button>
              ))}
              {user && (
                <button
                  onClick={() => handleNav('portal-dashboard')}
                  className={`font-sans text-sm tracking-wide transition-colors duration-200 ${currentPage.startsWith('portal') ? 'text-amber' : 'text-ivory/70 hover:text-ivory'}`}
                >
                  My Circle
                </button>
              )}
            </div>

            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <button
                  onClick={() => handleNav('portal-dashboard')}
                  className="flex items-center gap-2 text-sm font-sans text-ivory/70 hover:text-ivory transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-amber/20 border border-amber/30 flex items-center justify-center">
                    <span className="text-amber text-xs font-semibold">{member?.name?.charAt(0) || '?'}</span>
                  </div>
                  <span className="hidden lg:inline">{member?.name?.split(' ')[0] || 'Member'}</span>
                </button>
              ) : (
                <button
                  onClick={() => handleNav('signin')}
                  className="font-sans text-sm text-ivory/70 hover:text-ivory transition-colors"
                >
                  Sign In
                </button>
              )}
              <Button onClick={onOpenReservation} size="sm">
                Book a Table
              </Button>
            </div>

            <button
              className="md:hidden text-ivory/70 hover:text-ivory transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-midnight/98 backdrop-blur-md flex flex-col pt-24 px-6 pb-6">
          <div className="flex flex-col gap-1 flex-1">
            {navLinks.map(link => (
              <button
                key={link.page}
                onClick={() => handleNav(link.page)}
                className={`text-left py-4 font-serif text-3xl transition-colors border-b border-white/5 ${currentPage === link.page ? 'text-amber' : 'text-ivory/80 hover:text-ivory'}`}
              >
                {link.label}
              </button>
            ))}
            {user ? (
              <button
                onClick={() => handleNav('portal-dashboard')}
                className="text-left py-4 font-serif text-3xl text-ivory/80 hover:text-ivory transition-colors border-b border-white/5"
              >
                My Circle
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleNav('signin')}
                  className="text-left py-4 font-serif text-3xl text-ivory/80 hover:text-ivory transition-colors border-b border-white/5"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleNav('signup')}
                  className="text-left py-4 font-serif text-3xl text-amber border-b border-white/5"
                >
                  Join The Circle
                </button>
              </>
            )}
          </div>
          <Button onClick={() => { onOpenReservation(); setMobileOpen(false); }} fullWidth size="lg">
            Book a Table
          </Button>
        </div>
      )}
    </>
  );
}
