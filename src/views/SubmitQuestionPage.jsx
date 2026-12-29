"use client";

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { submitQuestion } from '@/actions/server/questions';
import { useAuth } from '../context/AuthContext';
import { uploadToCloudinary } from '../utils/cloudinary';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const INITIAL_FORM = {
  courseCode: '',
  courseTitle: '',
  department: '',
  semester: '',
  year: '',
};

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10';

export default function SubmitQuestionPage() {
  useDocumentTitle('Submit Question — ClassMate');

  const { isAuthenticated, isAdmin } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated && !isAdmin) {
      toast.error('Please log in to submit a question.');
      return;
    }

    if (!file) {
      toast.error('Please select a PDF file to upload.');
      return;
    }

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Only PDF files are allowed.');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSubmitting(true);
    try {
      const uploadResult = await uploadToCloudinary(file, 'questions');
      const result = await submitQuestion({
        courseCode: form.courseCode.trim(),
        courseTitle: form.courseTitle.trim(),
        department: form.department,
        semester: form.semester,
        year: form.year,
        fileName: file.name,
        fileType: file.type,
        fileURL: uploadResult.secure_url,
      });

      if (!result?.success) {
        toast.error(result?.message || 'Error saving your question.');
        return;
      }

      toast.success(
        isAdmin
          ? 'Question published directly!'
          : 'Question submitted! Awaiting admin approval.'
      );
      setForm(INITIAL_FORM);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error('Upload or save failed:', error);
      toast.error('Error uploading your question. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Contribute to the Bank"
        eyebrowIcon="fa-upload"
        title="Submit Your"
        highlight="Question"
        subtitle="Help fellow students by sharing past exam papers. Submissions are reviewed before publishing."
      />

      <main className="relative z-10 mx-auto -mt-12 w-full max-w-3xl flex-1 px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-zinc-900/5 sm:p-10">
          <h2 className="text-xl font-bold text-zinc-900">Question Details</h2>
          <p className="mt-1 text-sm text-slate-500">
            Fill in the course metadata and attach a clear PDF scan.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="course-code" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Course Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="course-code"
                  placeholder="e.g. CSE-1111"
                  value={form.courseCode}
                  onChange={(e) => setForm((prev) => ({ ...prev, courseCode: e.target.value }))}
                  required
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="course-title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Course Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="course-title"
                  placeholder="e.g. Introduction to Computing"
                  value={form.courseTitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, courseTitle: e.target.value }))}
                  required
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="department" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Department <span className="text-rose-500">*</span>
                </label>
                <select
                  id="department"
                  value={form.department}
                  onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
                  required
                  className={inputCls}
                >
                  <option value="">Select Department</option>
                  <option value="BBA">Business Administration</option>
                  <option value="CSE">Computer Science</option>
                  <option value="ENG">English</option>
                  <option value="EEE">Electrical Engineering</option>
                  <option value="CE">Civil Engineering</option>
                  <option value="ARCH">Architecture</option>
                  <option value="LAW">Law</option>
                  <option value="ISLAMIC">Islamic Studies</option>
                  <option value="PH">Public Health</option>
                  <option value="THM">Tourism &amp; Hospitality</option>
                  <option value="BANGLA">Bangla</option>
                </select>
              </div>

              <div>
                <label htmlFor="semester" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Semester <span className="text-rose-500">*</span>
                </label>
                <select
                  id="semester"
                  value={form.semester}
                  onChange={(e) => setForm((prev) => ({ ...prev, semester: e.target.value }))}
                  required
                  className={inputCls}
                >
                  <option value="">Select Semester</option>
                  <option value="Summer">Summer</option>
                  <option value="Fall">Fall</option>
                  <option value="Spring">Spring</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="year" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Exam Year <span className="text-rose-500">*</span>
                </label>
                <select
                  id="year"
                  value={form.year}
                  onChange={(e) => setForm((prev) => ({ ...prev, year: e.target.value }))}
                  required
                  className={inputCls}
                >
                  <option value="">Select Year</option>
                  <option value="2022">2022</option>
                  <option value="2023">2023</option>
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Upload PDF File <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/40">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm ring-1 ring-slate-200">
                  <i className="fas fa-cloud-arrow-up text-xl" />
                </span>
                <p className="mt-3 text-sm text-slate-600">
                  <strong className="font-semibold text-blue-600">Click to upload</strong> or drag
                  and drop
                </p>
                <p className="mt-1 text-xs text-slate-400">PDF documents only</p>
                {file && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                    <i className="fas fa-file-pdf text-rose-500" />
                    <span>{file.name}</span>
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400 disabled:opacity-70"
            >
              <i className={`fas ${submitting ? 'fa-spinner fa-spin' : 'fa-paper-plane'} text-xs`} />
              <span>{submitting ? 'Uploading & Submitting…' : 'Submit Question'}</span>
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
