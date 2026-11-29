import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Globe, LayoutDashboard, LogIn, LogOut, Menu, X } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';

export function Navbar() {
  const { lang, toggleLang, t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/explore', label: t('navExplore') },
    { to: '/services', label: t('navServices') },
    { to: '/areas', label: t('navAreas') },
    { to: '/guides', label: t('navGuides') },
    { to: '/pricing', label: t('navPricing') },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/92 backdrop-blur-md border-b border-[#E8E2DA]">
      <div className="hf-container h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="text-xl font-bold tracking-tight text-[#14110F] whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <span
            className="inline-block w-2.5 h-2.5 rounded-sm bg-[#F2542D] rotate-45"
            aria-hidden="true"
          />
          {t('brand')}
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#6B645E]"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors hover:text-[#14110F] ${
                  isActive ? 'text-[#14110F] font-semibold' : ''
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={lang === 'en' ? 'Switch to Bangla' : 'Switch to English'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-[#14110F] border border-[#E8E2DA] bg-white hover:border-[#14110F]/35 transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[#6B645E]" aria-hidden="true" />
            {lang === 'en' ? 'বাংলা' : 'EN'}
          </button>

          <Link
            to="/join-technician"
            className="hidden md:inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold text-[#14110F] border border-[#E8E2DA] bg-white hover:border-[#14110F]/40 transition-colors whitespace-nowrap shrink-0"
          >
            {t('navJoin')}
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to={`/dashboard/${user.role}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#F2542D] hover:bg-[#D94323] transition-colors whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
                My Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="p-2 rounded-full border border-[#E8E2DA] bg-white text-[#6B645E] hover:text-[#D92D20]"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#F2542D] hover:bg-[#D94323] transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-full border border-[#E8E2DA] bg-white text-[#14110F]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E8E2DA] bg-[#FAF8F5] px-4 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'bg-[#F3E9DC] text-[#14110F] font-semibold'
                      : 'text-[#6B645E] hover:bg-white hover:text-[#14110F]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="pt-3 mt-2 border-t border-[#E8E2DA] flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to={`/dashboard/${user.role}`}
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-white bg-[#F2542D]"
                  >
                    Open My Dashboard ({user.name})
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-[#D92D20] border border-[#E8E2DA] bg-white"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-white bg-[#F2542D] hover:bg-[#D94323]"
                >
                  Login / Create Account
                </Link>
              )}
              <Link
                to="/join-technician"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-[#14110F] border border-[#E8E2DA] bg-white"
              >
                {t('navJoin')}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
