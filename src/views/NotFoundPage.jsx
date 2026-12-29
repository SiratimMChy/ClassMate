"use client";

import Link from 'next/link';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found — ClassMate');

  return (
    <main className="flex flex-1 items-center justify-center px-4 pt-24 pb-16">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-xl shadow-zinc-900/5">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-200">
            <i className="fas fa-compass text-2xl" />
          </span>
          <p className="mt-5 text-sm font-bold uppercase tracking-widest text-blue-600">
            Error 404
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-zinc-900">
            Page Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            The page you are looking for does not exist or may have been moved.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400"
          >
            <i className="fas fa-home text-xs" /> Back to Home
          </Link>
        </div>
      </main>
  );
}
