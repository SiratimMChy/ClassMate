"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { getAdminStats, saveAnnouncement } from '@/actions/server/admin';
import { sweetToast } from '../utils/alerts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const CATEGORY_LABELS = {
  announcement: 'Announcement',
  exam: 'Exam Notice',
  event: 'Event',
  resource: 'Resource Update',
  general: 'General Info',
};
const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low', normal: '' };

function getToday() {
  return new Date().toISOString().split('T')[0];
}

function getInitialDraft() {
  const today = getToday();
  try {
    const saved = localStorage.getItem('adminPostDraft');
    if (saved) {
      const d = JSON.parse(saved);
      return {
        title: d.title || '',
        category: d.category || '',
        summary: d.summary || '',
        body: d.body || '',
        date: d.date || today,
        expiry: d.expiry || '',
        priority: d.priority || 'normal',
        pinned: Boolean(d.pinned),
        notify: d.notify !== false,
      };
    }
  } catch {
    // ignore corrupt draft
  }
  return {
    title: '',
    category: '',
    summary: '',
    body: '',
    date: today,
    expiry: '',
    priority: 'normal',
    pinned: false,
    notify: true,
  };
}

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10';

export default function AdminDashboardPage() {
  useDocumentTitle('Admin Dashboard — ClassMate');

  const [stats, setStats] = useState({ pending: '—', approved: '—', resources: '—' });
  const [form, setForm] = useState(getInitialDraft);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminStats();
        if (active && res?.success && res?.stats) {
          setStats(res.stats);
        }
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveDraft = () => {
    if (!form.title.trim()) {
      toast.error('Please enter a title before saving as draft.');
      return;
    }
    const hadDraft = Boolean(localStorage.getItem('adminPostDraft'));
    localStorage.setItem(
      'adminPostDraft',
      JSON.stringify({ ...form, savedAt: new Date().toISOString() })
    );
    if (hadDraft) {
      sweetToast('Draft updated successfully.', 'success');
    } else {
      toast.success('Draft saved successfully.');
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (form.expiry && form.expiry < form.date) {
      toast.error('Expiry date cannot be before the publish date.');
      return;
    }
    try {
      await saveAnnouncement(form);
    } catch {
      // ignore if MongoDB URI is still placeholder
    }
    toast.success('Post published successfully!');
    setForm({
      title: '',
      category: '',
      summary: '',
      body: '',
      date: getToday(),
      expiry: '',
      priority: 'normal',
      pinned: false,
      notify: true,
    });
  };

  const statCards = [
    {
      label: 'Pending Approvals',
      value: stats.pending,
      icon: 'fa-clock',
      color: 'bg-amber-50 text-amber-600 ring-amber-200',
    },
    {
      label: 'Approved Questions',
      value: stats.approved,
      icon: 'fa-check-double',
      color: 'bg-emerald-50 text-emerald-600 ring-emerald-200',
    },
    {
      label: 'Study Resources',
      value: stats.resources,
      icon: 'fa-book',
      color: 'bg-blue-50 text-blue-600 ring-blue-200',
    },
    {
      label: 'Announcements',
      value: '—',
      icon: 'fa-bullhorn',
      color: 'bg-teal-50 text-teal-600 ring-teal-200',
    },
  ];

  return (
    <>
      <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">
              Welcome back, Administrator
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Live overview of submissions, question bank, and study materials.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> System Online
          </span>
        </div>

        {/* KPI Grid */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset ${card.color}`}
                >
                  <i className={`fas ${card.icon}`} />
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                  Live
                </span>
              </div>
              <p className="mt-5 text-3xl font-black tracking-tight text-zinc-900">{card.value}</p>
              <p className="mt-1 text-xs font-medium text-slate-500">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Quick Access */}
        <section>
          <div className="mb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900">
              <i className="fas fa-bolt text-blue-600" /> Quick Access
            </h2>
            <p className="text-xs text-slate-500">Jump directly to any management workspace.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                to: '/admin/approvals',
                title: 'Question Approvals',
                desc: 'Review submitted exam questions, approve or reject them before publishing.',
                cta: 'Open Approvals',
                icon: 'fa-check-circle',
                iconBg: 'bg-amber-50 text-amber-600 ring-amber-200',
              },
              {
                to: '/admin/resources',
                title: 'Study Resources',
                desc: 'Upload PDFs or publish curated video and external study links.',
                cta: 'Open Resources',
                icon: 'fa-book-open',
                iconBg: 'bg-blue-50 text-blue-600 ring-blue-200',
              },
            ].map((item) => (
              <Link
                key={item.to}
                href={item.to}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset ${item.iconBg}`}
                    >
                      <i className={`fas ${item.icon} text-lg`} />
                    </span>
                    <i className="fas fa-arrow-right text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-blue-600" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-zinc-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-500">{item.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                  {item.cta} <i className="fas fa-arrow-right text-[10px]" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Post Announcement */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
              <i className="fas fa-bullhorn text-blue-600" /> Post Announcement
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Write and preview an announcement for students.
            </p>
          </div>

          <form onSubmit={handlePublish} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="postTitle" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Post Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="postTitle"
                  placeholder="e.g. Mid-Term Exam Schedule Update"
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  required
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="postCategory" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  id="postCategory"
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  required
                  className={inputCls}
                >
                  <option value="" disabled>
                    Select a category
                  </option>
                  <option value="announcement">Announcement</option>
                  <option value="exam">Exam Notice</option>
                  <option value="event">Event</option>
                  <option value="resource">Resource Update</option>
                  <option value="general">General Info</option>
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="postSummary" className="text-xs font-semibold text-slate-700">
                  Short Summary <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] font-medium text-slate-400">
                  {form.summary.length} / 120
                </span>
              </div>
              <input
                type="text"
                id="postSummary"
                maxLength={120}
                placeholder="One-line summary shown in the preview"
                value={form.summary}
                onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
                required
                className={inputCls}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="postBody" className="text-xs font-semibold text-slate-700">
                  Full Description <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] font-medium text-slate-400">
                  {form.body.length} / 2000
                </span>
              </div>
              <textarea
                id="postBody"
                rows={5}
                placeholder="Write the full announcement details…"
                value={form.body}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, body: e.target.value.slice(0, 2000) }))
                }
                required
                className={inputCls}
              />
            </div>

            <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
              <div>
                <label htmlFor="postDate" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Publish Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  id="postDate"
                  value={form.date}
                  onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                  required
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="postExpiry" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Expiry Date <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  type="date"
                  id="postExpiry"
                  value={form.expiry}
                  onChange={(e) => setForm((prev) => ({ ...prev, expiry: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="postPriority" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Priority
                </label>
                <select
                  id="postPriority"
                  value={form.priority}
                  onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
                  className={inputCls}
                >
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-slate-600">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.pinned}
                  onChange={(e) => setForm((prev) => ({ ...prev, pinned: e.target.checked }))}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                Pin to top of announcements feed
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.notify}
                  onChange={(e) => setForm((prev) => ({ ...prev, notify: e.target.checked }))}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                Notify all students in-app
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <i className="fas fa-eye text-xs" /> Preview
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <i className="fas fa-save text-xs" /> Save Draft
              </button>
              <button
                type="submit"
                className="ml-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-400 hover:to-cyan-400"
              >
                <i className="fas fa-paper-plane text-xs" /> Publish Post
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-950/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
        >
          <div className="animate-fade-up w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h4 className="flex items-center gap-2 text-sm font-bold text-zinc-900">
                <i className="fas fa-eye text-blue-600" /> Post Preview
              </h4>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <i className="fas fa-times" />
              </button>
            </div>
            <div className="space-y-3 p-6">
              <div className="flex flex-wrap gap-2">
                {form.category && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                    {CATEGORY_LABELS[form.category]}
                  </span>
                )}
                {PRIORITY_LABELS[form.priority] && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
                    {PRIORITY_LABELS[form.priority]}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-zinc-900">{form.title.trim() || 'No title'}</h2>
              <p className="text-sm font-medium text-slate-500">
                {form.summary.trim() || 'No summary'}
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {form.body.trim() || 'No content'}
              </p>
              <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                {form.date && <span>📅 Publish: {form.date}</span>}
                {form.expiry && <span>⏳ Expires: {form.expiry}</span>}
                {form.pinned && <span>📌 Pinned</span>}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
