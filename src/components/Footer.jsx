"use client";

import Link from 'next/link';

const QUICK_LINKS = [
  { to: '/study-materials', label: 'Study Materials' },
  { to: '/front-page', label: 'Front Page Generator' },
  { to: '/previous-questions', label: 'Previous Questions' },
  { to: '/submit-question', label: 'Submit Question' },
  { to: '/permission', label: 'Venue Permission' },
  { to: '/makeup-exam', label: 'Makeup Exam Form' },
];

const TOOL_LINKS = [
  { to: '/cgpa', label: 'CGPA Calculator' },
  { to: '/compiler', label: 'Online Compiler' },
  { to: '/chatbot', label: 'AI Study Assistant' },
  { to: '/club-registration', label: 'Club Registration' },
];

export default function Footer() {
  const scrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="print-hide relative z-10 mt-auto bg-obsidian-950 text-slate-300">
      <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-blue-600 to-cyan-400" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-600/20">
                <i className="fas fa-graduation-cap" />
              </span>
              <span className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-white">
                <span>
                  Class<span className="text-blue-400">Mate</span>
                </span>
                <span className="rounded-lg border border-white/15 bg-white/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cyan-200 backdrop-blur-md">
                  Pro
                </span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              A unified academic collaboration platform for Leading University students tools,
              resources, clubs, and exam services in one place.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {[
                { href: 'https://www.facebook.com', icon: 'fa-facebook-f', label: 'Facebook' },
                { href: 'https://www.twitter.com', icon: 'fa-twitter', label: 'Twitter' },
                { href: 'https://www.instagram.com', icon: 'fa-instagram', label: 'Instagram' },
                { href: 'https://www.linkedin.com', icon: 'fa-linkedin-in', label: 'LinkedIn' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-slate-400 transition-all hover:border-blue-500/60 hover:bg-blue-600 hover:text-white"
                >
                  <i className={`fab ${s.icon} text-xs`} />
                </a>
              ))}
            </div>
          </div>

          {/* Academic Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Academic Services
            </h4>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    href={item.to}
                    className="group inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-blue-400"
                  >
                    <i className="fas fa-chevron-right text-[10px] text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-400" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Smart Tools
            </h4>
            <ul className="mt-4 space-y-2.5">
              {TOOL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    href={item.to}
                    className="group inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-blue-400"
                  >
                    <i className="fas fa-chevron-right text-[10px] text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-400" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Campus &amp; Contact
            </h4>
            <div className="mt-4 space-y-3 text-sm text-slate-400">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-blue-400 ring-1 ring-zinc-800">
                  <i className="fas fa-map-marker-alt text-xs" />
                </span>
                <div>
                  <a
                    href="https://maps.app.goo.gl/EuNhvDuMvFdUV18p8"
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-slate-200 hover:text-blue-400"
                  >
                    Leading University
                  </a>
                  <p className="text-xs text-slate-400">
                    Ragibnagar, South Surma, Sylhet-3112, Bangladesh
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-blue-400 ring-1 ring-zinc-800">
                  <i className="fas fa-phone-alt text-xs" />
                </span>
                <span>+880-1763-777626</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-blue-400 ring-1 ring-zinc-800">
                  <i className="fas fa-envelope text-xs" />
                </span>
                <div className="space-y-0.5 text-xs">
                  <p>cse_2132020056@lus.ac.bd</p>
                  <p>cse_2132020062@lus.ac.bd</p>
                  <p>cse_2132020067@lus.ac.bd</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-zinc-800/80 pt-6 sm:flex-row">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()}{' '}
            <strong className="font-semibold text-slate-300">ClassMate Pro</strong>. All rights
            reserved. Built by{' '}
            <span className="font-semibold text-blue-400">SRM Technologies</span>.
          </p>
          <a
            href="#top"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-slate-400 transition-all hover:border-blue-500 hover:bg-blue-600 hover:text-white"
          >
            <i className="fas fa-arrow-up text-xs" />
          </a>
        </div>
      </div>
    </footer>
  );
}
