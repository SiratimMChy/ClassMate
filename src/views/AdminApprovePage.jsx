"use client";

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { approveQuestion, deleteQuestion, getPendingQuestions } from '@/actions/server/questions';
import { useAuth } from '../context/AuthContext';
import { confirmDelete, confirmUpdate, sweetToast } from '../utils/alerts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function AdminApprovePage() {
  useDocumentTitle('Question Approvals — ClassMate Admin');

  const { currentUser, isAdmin } = useAuth();
  const [items, setItems] = useState(null);

  const loadPending = useCallback(async () => {
    try {
      const res = await getPendingQuestions();
      const map = {};
      (res?.data || []).forEach((q) => {
        map[q.id] = q;
      });
      setItems(map);
    } catch (err) {
      console.error('Failed to load pending questions:', err);
      setItems({});
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const pendingEntries = items
    ? Object.entries(items).filter(([, v]) => !v || v.approved !== true)
    : null;

  const actorUid = currentUser?.email || (isAdmin ? 'localAdmin' : null);

  const handleApprove = async (id) => {
    if (!actorUid) return toast.error('Not signed in.');
    const confirmed = await confirmUpdate({
      title: 'Approve this question?',
      text: 'This question will become visible to all students in the Question Bank.',
      confirmButtonText: 'Yes, approve',
    });
    if (!confirmed) return;
    try {
      const res = await approveQuestion(id);
      if (!res?.success) {
        sweetToast(res?.message || 'Failed to approve question.', 'error');
        return;
      }
      sweetToast('Question approved successfully.', 'success');
      await loadPending();
    } catch (err) {
      console.error(err);
      sweetToast('Failed to approve question.', 'error');
    }
  };

  const handleReject = async (id) => {
    if (!actorUid) return toast.error('Not signed in.');
    const confirmed = await confirmDelete({
      title: 'Reject & delete question?',
      text: 'This will permanently remove the submission from the database.',
      confirmButtonText: 'Yes, reject',
    });
    if (!confirmed) return;
    try {
      const res = await deleteQuestion(id);
      if (!res?.success) {
        sweetToast(res?.message || 'Failed to reject question.', 'error');
        return;
      }
      sweetToast('Question rejected and deleted.', 'success');
      await loadPending();
    } catch (err) {
      console.error(err);
      sweetToast('Failed to reject question.', 'error');
    }
  };

  return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">
              Pending Questions
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review submitted exam papers before publishing to students.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
            {pendingEntries ? `${pendingEntries.length} Pending` : 'Loading…'}
          </span>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-3.5 text-sm text-blue-900">
          <i className="fas fa-info-circle mt-0.5 text-blue-600" />
          <span>
            Approved questions immediately become visible to all students. Rejected questions are
            permanently removed.
          </span>
        </div>

        <div className="space-y-4">
          {!pendingEntries ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
              <p className="mt-3 text-sm text-slate-500">Loading pending questions…</p>
            </div>
          ) : pendingEntries.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <i className="fas fa-check-circle text-2xl" />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-700">
                All caught up — no pending questions.
              </p>
            </div>
          ) : (
            pendingEntries.map(([id, data]) => (
              <div
                key={id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all hover:shadow-md lg:flex-row lg:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-200">
                      {data?.courseCode || '—'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
                      <i className="fas fa-hourglass-half text-[9px]" /> Pending
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-zinc-900">
                    {data?.courseTitle || 'Untitled'}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                    <span>
                      <i className="fas fa-university mr-1.5 text-slate-400" />
                      {data?.department || '—'}
                    </span>
                    <span>
                      <i className="fas fa-layer-group mr-1.5 text-slate-400" />
                      {data?.semester || '—'} {data?.year || ''}
                    </span>
                    <span>
                      <i className="fas fa-user mr-1.5 text-slate-400" />
                      {data?.email || data?.uid || 'unknown'}
                    </span>
                    <span>
                      <i className="fas fa-clock mr-1.5 text-slate-400" />
                      {data?.timestamp ? new Date(data.timestamp).toLocaleString() : '—'}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {data?.fileURL && (
                    <a
                      href={data.fileURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <i className="fas fa-file-pdf text-rose-500" /> View PDF
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleApprove(id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <i className="fas fa-check" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReject(id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    <i className="fas fa-times" /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
  );
}
