"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { createResource, deleteResource, getResources } from '@/actions/server/resources';
import { useAuth } from '../context/AuthContext';
import { uploadToCloudinary } from '../utils/cloudinary';
import { confirmDelete, sweetToast } from '../utils/alerts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const TYPE_META = {
  pdf: { icon: 'fa-file-pdf', bg: 'bg-rose-50 text-rose-600 ring-rose-200', label: 'PDF' },
  video: { icon: 'fa-play-circle', bg: 'bg-blue-50 text-blue-600 ring-blue-200', label: 'Video' },
  link: { icon: 'fa-link', bg: 'bg-amber-50 text-amber-600 ring-amber-200', label: 'Link' },
};

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10';

export default function AdminResourcesPage() {
  useDocumentTitle('Study Resources — ClassMate Admin');

  const { currentUser, isAdmin } = useAuth();
  const [title, setTitle] = useState('');
  const [type, setType] = useState('pdf');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resources, setResources] = useState({});
  const [search, setSearch] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const fileInputRef = useRef(null);

  const actorUid = isAdmin ? 'local-admin' : currentUser?.email;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(search.trim().toLowerCase()), 180);
    return () => clearTimeout(timer);
  }, [search]);

  const loadResources = useCallback(async () => {
    try {
      const res = await getResources({ approvedOnly: false });
      const map = {};
      (res?.data || []).forEach((r) => {
        map[r.id] = r;
      });
      setResources(map);
    } catch (err) {
      console.error('Failed to load resources:', err);
    }
  }, []);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  const filteredEntries = useMemo(() => {
    return Object.entries(resources).filter(([, r]) => {
      if (!r) return false;
      if (!debouncedQuery) return true;
      return [r.title, r.description, r.type, r.fileName, r.link].some((f) =>
        (f || '').toLowerCase().includes(debouncedQuery)
      );
    });
  }, [resources, debouncedQuery]);

  const resetForm = () => {
    setTitle('');
    setType('pdf');
    setDescription('');
    setLink('');
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const trimmedLink = link.trim();

    if (!trimmedTitle) return toast.error('Please provide a title.');
    if (type === 'pdf' && !file) return toast.error('Please upload a PDF file.');
    if ((type === 'video' || type === 'link') && !trimmedLink) {
      return toast.error('Please provide a URL.');
    }

    setSaving(true);
    try {
      let fileURL = null;
      let fileName = null;
      let fileType = null;

      if (type === 'pdf' && file) {
        const up = await uploadToCloudinary(file, 'resources');
        fileURL = up.secure_url;
        fileName = up.original_filename || file.name;
        fileType = file.type;
      }

      const res = await createResource({
        title: trimmedTitle,
        type,
        description: trimmedDesc || null,
        link: type === 'video' || type === 'link' ? trimmedLink : null,
        fileURL,
        fileName,
        fileType,
      });

      if (!res?.success) {
        toast.error(res?.message || 'Failed to save resource.');
        return;
      }

      toast.success(`Resource '${trimmedTitle}' saved.`);
      resetForm();
      await loadResources();
    } catch (err) {
      console.error(err);
      toast.error('Upload failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, r) => {
    if (!actorUid) return toast.error('You must be signed in as an admin.');
    const confirmed = await confirmDelete({
      title: 'Delete resource?',
      text: `Remove "${r?.title || 'this resource'}" from the library?`,
      confirmButtonText: 'Yes, remove',
    });
    if (!confirmed) return;
    try {
      const res = await deleteResource(id);
      if (!res?.success) {
        sweetToast(res?.message || 'Failed to remove resource.', 'error');
        return;
      }
      sweetToast('Resource deleted.', 'success');
      await loadResources();
    } catch (err) {
      console.error(err);
      sweetToast('Failed to remove resource.', 'error');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.type === 'application/pdf') setFile(dropped);
  };

  return (
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">
            Manage Study Resources
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Upload PDFs or curate video and external study links for students.
          </p>
        </div>

        {/* Add Resource Form */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <h3 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
            <i className="fas fa-plus-circle text-blue-600" /> Add Resource
          </h3>
          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="resTitle" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="resTitle"
                  placeholder="e.g. Data Structures Notes — Chapter 3"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="resType" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Resource Type <span className="text-rose-500">*</span>
                </label>
                <select
                  id="resType"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className={inputCls}
                >
                  <option value="pdf">Soft Copy / Notes (PDF)</option>
                  <option value="video">Video Link (YouTube)</option>
                  <option value="link">External Link</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="resDesc" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Description <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="resDesc"
                rows={3}
                placeholder="Brief description of this resource…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputCls}
              />
            </div>

            {type === 'pdf' ? (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Upload PDF File <span className="text-rose-500">*</span>
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
                    dragOver
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/40'
                  }`}
                >
                  <i className="fas fa-cloud-upload-alt text-2xl text-blue-500" />
                  <p className="mt-2 text-sm text-slate-600">
                    Drag &amp; drop a PDF here, or{' '}
                    <span className="font-semibold text-blue-600 underline">browse</span>
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                  {file && (
                    <p className="mt-3 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                      {file.name} ({Math.round(file.size / 1024)} KB)
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="resLink" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  URL <span className="text-rose-500">*</span>
                </label>
                <input
                  type="url"
                  id="resLink"
                  placeholder="https://youtube.com/watch?v=… or https://example.com"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className={inputCls}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-400 hover:to-cyan-400 disabled:opacity-70"
              >
                <i className={`fas ${saving ? 'fa-spinner fa-spin' : 'fa-save'} text-xs`} />
                {saving ? 'Saving…' : 'Save Resource'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                <i className="fas fa-undo text-xs" /> Reset
              </button>
            </div>
          </form>
        </section>

        {/* Resource Library */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
                <i className="fas fa-layer-group text-blue-600" /> Resource Library
              </h3>
              <p className="text-xs text-slate-500">All published study materials.</p>
            </div>
            <span className="rounded-full bg-slate-200/70 px-3 py-1 text-xs font-semibold text-slate-700">
              {filteredEntries.length} item{filteredEntries.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="relative">
            <i className="fas fa-search pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
            <input
              type="search"
              placeholder="Search by title, type, or description…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm text-zinc-900 shadow-2xs outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setDebouncedQuery('');
                }}
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <i className="fas fa-times text-xs" />
              </button>
            )}
          </div>

          {filteredEntries.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
              <i className="fas fa-folder-open text-4xl text-slate-300" />
              <p className="mt-3 text-sm text-slate-500">No resources yet. Add one above.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredEntries.map(([k, r]) => {
                const meta = TYPE_META[r.type] || TYPE_META.link;
                const url = r.fileURL || r.link || '#';
                return (
                  <div
                    key={k}
                    className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all hover:shadow-md"
                  >
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${meta.bg}`}
                      >
                        <i className={`fas ${meta.icon}`} />
                      </span>
                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-bold text-zinc-900">
                          {r.title || 'Untitled'}
                        </h4>
                        {r.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {r.description}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                            {meta.label}
                          </span>
                          {r.addedBy && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                              {r.addedBy === 'local-admin' ? 'Admin' : r.addedBy}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
                      {url !== '#' && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <i className="fas fa-external-link-alt text-[10px]" /> Open
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(k, r)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                      >
                        <i className="fas fa-trash-alt text-[10px]" /> Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
  );
}
