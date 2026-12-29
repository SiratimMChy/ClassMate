"use client";

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { confirmDelete, sweetToast } from '../utils/alerts';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const GRADE_MAP = {
  '4.00': 'A+',
  '3.75': 'A',
  '3.50': 'A-',
  '3.25': 'B+',
  '3.00': 'B',
  '2.75': 'B-',
  '2.50': 'C+',
  '2.25': 'C',
  '2.00': 'D',
  '0.00': 'F',
};

const SCALE_PILLS = [
  { label: 'A+ 4.00', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  { label: 'A 3.75', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  { label: 'A- 3.50', cls: 'bg-teal-50 text-teal-700 ring-teal-200' },
  { label: 'B+ 3.25', cls: 'bg-blue-50 text-blue-700 ring-blue-200' },
  { label: 'B 3.00', cls: 'bg-blue-50 text-blue-700 ring-blue-200' },
  { label: 'C 2.25', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  { label: 'D 2.00', cls: 'bg-blue-50 text-blue-700 ring-blue-200' },
  { label: 'F 0.00', cls: 'bg-rose-50 text-rose-700 ring-rose-200' },
];

function gradeLetter(val) {
  return GRADE_MAP[parseFloat(val).toFixed(2)] || String(val);
}

function gradeBadgeCls(letter) {
  if (letter.startsWith('A')) return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (letter.startsWith('B')) return 'bg-blue-50 text-blue-700 ring-blue-200';
  if (letter.startsWith('C')) return 'bg-amber-50 text-amber-700 ring-amber-200';
  if (letter === 'D') return 'bg-blue-50 text-blue-700 ring-blue-200';
  return 'bg-rose-50 text-rose-700 ring-rose-200';
}

function standing(gpa) {
  if (gpa >= 3.75) return 'A+';
  if (gpa >= 3.5) return 'A';
  if (gpa >= 3.25) return 'B+';
  if (gpa >= 3.0) return 'B';
  if (gpa >= 2.5) return 'C';
  if (gpa >= 2.0) return 'D';
  return 'F';
}

function ringColor(gpa) {
  if (gpa >= 3.5) return '#10b981';
  if (gpa >= 3.0) return '#ea580c';
  if (gpa >= 2.5) return '#f59e0b';
  if (gpa >= 2.0) return '#f97316';
  return '#f43f5e';
}

export default function CgpaCalculatorPage() {
  useDocumentTitle('CGPA Calculator — ClassMate');

  const [courses, setCourses] = useState([]);
  const [code, setCode] = useState('');
  const [credits, setCredits] = useState('');
  const [grade, setGrade] = useState('');
  const codeInputRef = useRef(null);

  const totalPoints = courses.reduce((sum, c) => sum + c.credits * c.grade, 0);
  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
  const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
  const circumference = 2 * Math.PI * 52;
  const strokeDashoffset = circumference - (gpa / 4) * circumference;

  const handleAddCourse = (e) => {
    e.preventDefault();
    const trimmedCode = code.trim();
    const numCredits = parseFloat(credits);
    const numGrade = parseFloat(grade);

    if (!trimmedCode || Number.isNaN(numCredits) || Number.isNaN(numGrade)) {
      toast.error('Please fill in all fields.');
      return;
    }
    if (numCredits <= 0 || numCredits > 6) {
      toast.error('Credits must be between 1 and 6.');
      return;
    }

    setCourses((prev) => [...prev, { code: trimmedCode, credits: numCredits, grade: numGrade }]);
    toast.success(`Added ${trimmedCode} to calculation.`);
    setCode('');
    setCredits('');
    setGrade('');
    codeInputRef.current?.focus();
  };

  const handleRemove = (idx) => {
    const removed = courses[idx];
    setCourses((prev) => prev.filter((_, i) => i !== idx));
    sweetToast(`Removed ${removed?.code || 'course'}.`, 'info');
  };

  const handleClearAll = async () => {
    if (courses.length === 0) return;
    const confirmed = await confirmDelete({
      title: 'Clear all courses?',
      text: 'All added courses will be removed from your CGPA table.',
      confirmButtonText: 'Yes, clear all',
    });
    if (confirmed) {
      setCourses([]);
      sweetToast('All courses removed.', 'success');
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Academic Tool"
        eyebrowIcon="fa-calculator"
        title="CGPA"
        highlight="Calculator"
        subtitle="Enter your course codes, credit hours, and grades to instantly track your cumulative GPA."
      />

      <main className="relative z-10 mx-auto -mt-12 w-full max-w-6xl flex-1 space-y-6 px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* GPA Ring Card */}
          <div className="flex flex-col items-center justify-between rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-zinc-900/5 lg:col-span-5">
            <div className="relative flex h-48 w-48 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={ringColor(gpa)}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center text-center">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Your GPA
                </span>
                <span className="mt-0.5 text-4xl font-black tracking-tight text-zinc-900">
                  {gpa.toFixed(2)}
                </span>
                <span className="text-xs font-medium text-slate-400">out of 4.00</span>
              </div>
            </div>

            <div className="mt-8 grid w-full grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-100 bg-slate-50 py-4 text-center">
              <div>
                <p className="text-xl font-extrabold text-zinc-900">{courses.length}</p>
                <p className="text-xs font-medium text-slate-500">Courses</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-zinc-900">{totalCredits}</p>
                <p className="text-xs font-medium text-slate-500">Credits</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-blue-600">
                  {totalCredits > 0 ? standing(gpa) : '—'}
                </p>
                <p className="text-xs font-medium text-slate-500">Standing</p>
              </div>
            </div>
          </div>

          {/* Add Course Form Card */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-zinc-900/5 lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-200">
                <i className="fas fa-plus" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-zinc-900">Add a Course</h2>
                <p className="text-xs text-slate-500">Include each completed course and grade.</p>
              </div>
            </div>

            <form onSubmit={handleAddCourse} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="course-code"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Course Code
                </label>
                <input
                  ref={codeInputRef}
                  type="text"
                  id="course-code"
                  placeholder="e.g. CSE-1101"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="course-credits"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Credit Hours
                  </label>
                  <input
                    type="number"
                    id="course-credits"
                    placeholder="e.g. 3"
                    min="1"
                    max="6"
                    step="0.5"
                    value={credits}
                    onChange={(e) => setCredits(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
                <div>
                  <label
                    htmlFor="course-grade"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Grade
                  </label>
                  <select
                    id="course-grade"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option value="">Select Grade</option>
                    <option value="4.00">A+ (4.00)</option>
                    <option value="3.75">A (3.75)</option>
                    <option value="3.50">A- (3.50)</option>
                    <option value="3.25">B+ (3.25)</option>
                    <option value="3.00">B (3.00)</option>
                    <option value="2.75">B- (2.75)</option>
                    <option value="2.50">C+ (2.50)</option>
                    <option value="2.25">C (2.25)</option>
                    <option value="2.00">D (2.00)</option>
                    <option value="0.00">F (0.00)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400"
              >
                <i className="fas fa-plus text-xs" /> Add Course
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Grade Scale Reference
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SCALE_PILLS.map((pill) => (
                  <span
                    key={pill.label}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${pill.cls}`}
                  >
                    {pill.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-zinc-900/5">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-2.5">
              <i className="fas fa-table-list text-blue-600" />
              <h2 className="text-base font-bold text-zinc-900">Course Details</h2>
            </div>
            <button
              type="button"
              onClick={handleClearAll}
              disabled={courses.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <i className="fas fa-trash text-[11px]" /> Clear All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">#</th>
                  <th className="px-6 py-3.5">Course Code</th>
                  <th className="px-6 py-3.5">Credits</th>
                  <th className="px-6 py-3.5">Grade</th>
                  <th className="px-6 py-3.5">Points</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-14 text-center">
                      <i className="fas fa-inbox text-3xl text-slate-300" />
                      <p className="mt-2 text-sm text-slate-500">
                        No courses added yet. Add your first course above.
                      </p>
                    </td>
                  </tr>
                ) : (
                  courses.map((c, i) => {
                    const letter = gradeLetter(c.grade);
                    const points = (c.credits * c.grade).toFixed(2);
                    return (
                      <tr key={`${c.code}-${i}`} className="transition-colors hover:bg-slate-50/70">
                        <td className="px-6 py-3.5 font-mono text-xs text-slate-400">{i + 1}</td>
                        <td className="px-6 py-3.5 font-semibold text-zinc-900">{c.code}</td>
                        <td className="px-6 py-3.5 text-slate-600">{c.credits}</td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset ${gradeBadgeCls(letter)}`}
                          >
                            {letter}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 font-mono text-slate-700">{points}</td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemove(i)}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                          >
                            <i className="fas fa-trash text-[11px]" /> Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  );
}
