"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

const SERVICE_LINKS = [
  {
    to: '/front-page',
    label: 'Front Page Generator',
    desc: 'Individual & group cover PDFs',
    icon: 'fa-file-alt',
    tint: 'bg-blue-50 text-blue-600 ring-blue-100',
  },
  {
    to: '/previous-questions',
    label: 'Question Bank',
    desc: 'Verified past exam papers',
    icon: 'fa-book-open',
    tint: 'bg-amber-50 text-amber-600 ring-amber-100',
  },
  {
    to: '/submit-question',
    label: 'Submit Question',
    desc: 'Upload exam PDFs to share',
    icon: 'fa-upload',
    tint: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  },
  {
    to: '/study-materials',
    label: 'Study Materials',
    desc: 'Curated notes, videos & links',
    icon: 'fa-layer-group',
    tint: 'bg-teal-50 text-teal-600 ring-teal-100',
  },
  {
    to: '/makeup-exam',
    label: 'Makeup Exam Form',
    desc: 'Application & admit card PDF',
    icon: 'fa-pen-alt',
    tint: 'bg-amber-50 text-amber-600 ring-amber-100',
  },
  {
    to: '/permission',
    label: 'Venue Permission',
    desc: 'Gallery, room & booth requests',
    icon: 'fa-map-marker-alt',
    tint: 'bg-rose-50 text-rose-600 ring-rose-100',
  },
  {
    to: '/club-registration',
    label: 'Club Registration',
    desc: 'Join 16+ LU student clubs',
    icon: 'fa-users',
    tint: 'bg-teal-50 text-teal-600 ring-teal-100',
  },
];

const SERVICE_PATHS = new Set(SERVICE_LINKS.map((s) => s.to));

const PRIMARY_LINKS = [
  { to: '/chatbot', label: 'AI Assistant' },
  { to: '/cgpa', label: 'CGPA' },
  { to: '/compiler', label: 'Compiler' },
];

export default function Navbar({ homeLink = '/', variant = 'light', transparentTop = false }) {
  const { currentUser, isAdmin, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const userMenuRef = useRef(null);
  const servicesMenuRef = useRef(null);
  const servicesCloseTimerRef = useRef(null);

  const isDark = variant === 'dark';
  const isOverHero = transparentTop && !scrolled && !drawerOpen && !isDark;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setServicesOpen(false);
    setDropdownOpen(false);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (servicesMenuRef.current && !servicesMenuRef.current.contains(e.target)) {
        setServicesOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setServicesOpen(false);
        setDrawerOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
      if (servicesCloseTimerRef.current) clearTimeout(servicesCloseTimerRef.current);
    };
  }, []);

  const openServicesHover = () => {
    if (servicesCloseTimerRef.current) clearTimeout(servicesCloseTimerRef.current);
    setServicesOpen(true);
  };

  const closeServicesHover = () => {
    servicesCloseTimerRef.current = setTimeout(() => setServicesOpen(false), 120);
  };

  const closeDrawer = () => setDrawerOpen(false);

  const handleSignOut = async (e) => {
    e.preventDefault();
    setDropdownOpen(false);
    closeDrawer();
    await logout();
    router.push('/');
  };

  const email = currentUser?.email || '';
  const roleLabel = isAdmin ? 'Administrator' : 'Student';
  const initial = (email.charAt(0) || 'U').toUpperCase();
  const isHomeActive = pathname === '/';
  const isServicesActive = SERVICE_PATHS.has(pathname);

  const headerClasses = isDark
    ? 'bg-zinc-900/95 border-b border-zinc-800 text-slate-100 backdrop-blur-xl'
    : isOverHero
      ? 'bg-transparent border-b border-transparent text-white'
      : 'bg-white/92 border-b border-slate-200/80 text-zinc-900 backdrop-blur-xl shadow-[0_1px_16px_rgba(15,23,42,0.06)]';

  const linkClass = (active) => {
    if (isDark) {
      return active
        ? 'bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-500/30 font-semibold'
        : 'text-slate-300 hover:bg-zinc-800 hover:text-white font-medium';
    }
    if (isOverHero) {
      return active
        ? 'bg-white/15 text-white ring-1 ring-inset ring-white/25 font-semibold backdrop-blur-sm'
        : 'text-white/85 hover:bg-white/10 hover:text-white font-medium';
    }
    return active
      ? 'bg-blue-50 text-blue-700 font-semibold'
      : 'text-slate-600 hover:bg-slate-100/90 hover:text-zinc-900 font-medium';
  };

  const renderBrand = () => {
    const content = (
      <>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white transition-transform duration-200 group-hover:scale-105 ${
            isOverHero ? 'shadow-md shadow-black/25' : 'shadow-sm shadow-blue-600/25'
          }`}
        >
          <i className="fas fa-graduation-cap text-sm" />
        </span>
        <span
          className={`bg-gradient-to-r bg-clip-text text-[19px] font-extrabold tracking-tight text-transparent ${
            isDark || isOverHero
              ? 'from-blue-400 to-blue-500'
              : 'from-blue-500 to-cyan-500'
          }`}
        >
          ClassMate
        </span>
        <span
          className={`-ml-1 -translate-y-1.5 inline-flex items-center rounded-md border px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider backdrop-blur-md transition-colors ${
            isOverHero || isDark
              ? 'border-white/20 bg-white/10 text-cyan-200 shadow-xs'
              : 'border-blue-200/70 bg-blue-50/70 text-blue-700'
          }`}
        >
          Pro
        </span>
      </>
    );

    if (homeLink.startsWith('#')) {
      return (
        <a href={homeLink} className="group flex shrink-0 items-center gap-2.5" onClick={closeDrawer}>
          {content}
        </a>
      );
    }
    return (
      <Link href={homeLink} className="group flex shrink-0 items-center gap-2.5" onClick={closeDrawer}>
        {content}
      </Link>
    );
  };

  return (
    <header
      className={`print-hide fixed inset-x-0 top-0 z-50 transition-all duration-300 ${headerClasses}`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-300 sm:px-6 lg:px-8 ${
          scrolled || isDark ? 'h-16' : 'h-[72px]'
        }`}
      >
        {renderBrand()}

        {/* Desktop Center Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {homeLink.startsWith('#') ? (
            <a
              href={homeLink}
              className={`rounded-full px-3.5 py-2 text-[13.5px] transition-all ${linkClass(isHomeActive)}`}
            >
              Home
            </a>
          ) : (
            <Link
              href={homeLink}
              className={`rounded-full px-3.5 py-2 text-[13.5px] transition-all ${linkClass(isHomeActive)}`}
            >
              Home
            </Link>
          )}

          {/* Services Mega Dropdown */}
          <div
            className="relative"
            ref={servicesMenuRef}
            onMouseEnter={openServicesHover}
            onMouseLeave={closeServicesHover}
          >
            <button
              type="button"
              aria-expanded={servicesOpen}
              onClick={(e) => {
                e.stopPropagation();
                setDropdownOpen(false);
                setServicesOpen((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] transition-all ${linkClass(
                isServicesActive || servicesOpen
              )}`}
            >
              <span>Services</span>
              <i
                className={`fas fa-chevron-down text-[9px] opacity-70 transition-transform duration-200 ${
                  servicesOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {servicesOpen && (
              <div className="absolute left-1/2 top-full w-[520px] max-w-[92vw] -translate-x-1/2 pt-3">
                <div className="animate-fade-up overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2 text-zinc-900 shadow-2xl shadow-zinc-900/15">
                  <div className="grid grid-cols-2 gap-1">
                    {SERVICE_LINKS.map((item) => {
                      const active = pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          href={item.to}
                          onClick={() => setServicesOpen(false)}
                          className={`group flex items-start gap-3 rounded-xl p-2.5 transition-colors ${
                            active ? 'bg-blue-50/90' : 'hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 ${item.tint}`}
                          >
                            <i className={`fas ${item.icon} text-xs`} />
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-[13px] font-semibold ${
                                active
                                  ? 'text-blue-700'
                                  : 'text-zinc-900 group-hover:text-blue-600'
                              }`}
                            >
                              {item.label}
                            </p>
                            <p className="text-[11px] leading-snug text-slate-500">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="mt-1 flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-3 py-2 text-[11px] text-slate-500">
                    <span>All Leading University academic tools in one place</span>
                    <Link
                      href="/club-registration"
                      onClick={() => setServicesOpen(false)}
                      className="font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Clubs <i className="fas fa-arrow-right ml-0.5 text-[9px]" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {PRIMARY_LINKS.map((item) => (
            <Link
              key={item.to}
              href={item.to}
              className={`rounded-full px-3.5 py-2 text-[13.5px] whitespace-nowrap transition-all ${linkClass(
                pathname === item.to
              )}`}
            >
              {item.label}
            </Link>
          ))}

          {isAdmin && (
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] transition-all ${linkClass(
                pathname.startsWith('/admin')
              )}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2">
          {currentUser ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={dropdownOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setServicesOpen(false);
                  setDropdownOpen((prev) => !prev);
                }}
                className={`inline-flex h-9 items-center gap-2 rounded-full border pl-1.5 pr-3 text-sm font-medium transition-all ${
                  isDark
                    ? 'border-zinc-700 bg-zinc-800 text-slate-100 hover:border-blue-500/60'
                    : isOverHero
                      ? 'border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
                      : 'border-slate-200 bg-white text-slate-700 shadow-2xs hover:border-blue-300 hover:bg-blue-50/40'
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 text-[11px] font-bold text-white">
                  {initial}
                </span>
                <span className="hidden text-xs font-semibold sm:inline">
                  {isAdmin ? 'Admin' : 'Account'}
                </span>
                <i
                  className={`fas fa-chevron-down text-[9px] opacity-65 transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="animate-fade-up absolute right-0 mt-2.5 w-60 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 text-slate-800 shadow-2xl shadow-zinc-900/15">
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 text-sm font-bold text-white">
                      {initial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-zinc-900">
                          {roleLabel}
                        </span>
                        {isAdmin && (
                          <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-blue-700 ring-1 ring-inset ring-blue-200">
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-slate-500">{email}</p>
                    </div>
                  </div>
                  <div className="my-1 h-px bg-slate-100" />
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <i className="fas fa-th-large w-4 text-center text-slate-400" />
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    href="/submit-question"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <i className="fas fa-upload w-4 text-center text-slate-400" />
                    Submit Question
                  </Link>
                  <Link
                    href="/previous-questions"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <i className="fas fa-book-open w-4 text-center text-slate-400" />
                    Question Bank
                  </Link>
                  <div className="my-1 h-px bg-slate-100" />
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <i className="fas fa-sign-out-alt w-4 text-center" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/register"
              className={`inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 px-4 text-[13px] font-semibold text-white transition-all hover:from-blue-400 hover:to-cyan-400 active:scale-[0.98] ${
                isOverHero ? 'shadow-md shadow-black/25' : 'shadow-sm shadow-blue-600/25'
              }`}
            >
              <span>Get Started</span>
              <i className="fas fa-arrow-right text-[10px]" />
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className={`inline-flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-full border transition-colors lg:hidden ${
              isDark
                ? 'border-zinc-700 bg-zinc-800 text-slate-200'
                : isOverHero
                  ? 'border-white/25 bg-white/10 text-white backdrop-blur-md'
                  : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span
              className={`h-0.5 w-4 rounded-full bg-current transition-transform duration-200 ${
                drawerOpen ? 'translate-y-2 rotate-45' : ''
              }`}
            />
            <span
              className={`h-0.5 w-4 rounded-full bg-current transition-opacity duration-200 ${
                drawerOpen ? 'opacity-0' : ''
              }`}
            />
            <span
              className={`h-0.5 w-4 rounded-full bg-current transition-transform duration-200 ${
                drawerOpen ? '-translate-y-2 -rotate-45' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className={`max-h-[calc(100vh-4rem)] overflow-y-auto border-t px-4 py-5 shadow-2xl lg:hidden ${
            isDark
              ? 'border-zinc-800 bg-zinc-900 text-slate-100'
              : 'border-slate-200/80 bg-white text-zinc-900'
          }`}
        >
          <div className="space-y-5">
            <div>
              <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Main
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {homeLink.startsWith('#') ? (
                  <a
                    href={homeLink}
                    onClick={closeDrawer}
                    className={`rounded-xl px-3 py-2.5 text-sm ${linkClass(isHomeActive)}`}
                  >
                    Home
                  </a>
                ) : (
                  <Link
                    href={homeLink}
                    onClick={closeDrawer}
                    className={`rounded-xl px-3 py-2.5 text-sm ${linkClass(isHomeActive)}`}
                  >
                    Home
                  </Link>
                )}
                {PRIMARY_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    href={item.to}
                    onClick={closeDrawer}
                    className={`rounded-xl px-3 py-2.5 text-sm ${linkClass(
                      pathname === item.to
                    )}`}
                  >
                    {item.label}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={closeDrawer}
                    className={`col-span-2 rounded-xl px-3 py-2.5 text-sm ${linkClass(
                      pathname.startsWith('/admin')
                    )}`}
                  >
                    <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </div>

            <div>
              <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Academic Services
              </p>
              <div className="space-y-1">
                {SERVICE_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    href={item.to}
                    onClick={closeDrawer}
                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition-colors ${
                      pathname === item.to
                        ? isDark
                          ? 'bg-blue-500/15 text-blue-300 font-semibold'
                          : 'bg-blue-50 text-blue-700 font-semibold'
                        : isDark
                          ? 'text-slate-300 hover:bg-zinc-800'
                          : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${
                        isDark ? 'bg-zinc-800 text-blue-400 ring-zinc-700' : item.tint
                      }`}
                    >
                      <i className={`fas ${item.icon} text-xs`} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold">{item.label}</p>
                      <p className="text-[11px] opacity-65">{item.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className={`border-t pt-4 ${isDark ? 'border-zinc-800' : 'border-slate-100'}`}>
              {currentUser ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-500"
                >
                  <i className="fas fa-sign-out-alt text-xs" />
                  Sign Out ({email})
                </button>
              ) : (
                <Link
                  href="/register"
                  onClick={closeDrawer}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  <span>Get Started</span>
                  <i className="fas fa-arrow-right text-xs" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
