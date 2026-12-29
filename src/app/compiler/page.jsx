"use client";

import dynamic from "next/dynamic";

const CompilerPage = dynamic(() => import("@/views/CompilerPage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center bg-obsidian-950 pt-16 text-slate-300">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-500/30 border-t-blue-500" />
        <p className="text-sm font-medium text-slate-400">Loading Online Compiler…</p>
      </div>
    </div>
  ),
});

export default function Page() {
  return <CompilerPage />;
}
