"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getQuestions } from '@/actions/server/questions';
import { useAuth } from '../context/AuthContext';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const SEMESTER_ORDER = { Fall: 1, Summer: 2, Spring: 3 };

function sortQuestions(list) {
  return [...list].sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return (SEMESTER_ORDER[a.semester] || 99) - (SEMESTER_ORDER[b.semester] || 99);
  });
}

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10';

export default function PreviousQuestionsPage() {
  useDocumentTitle('Question Bank — ClassMate');

  const { isAdmin } = useAuth();
  const [allQuestions, setAllQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    courseCode: '',
    courseTitle: '',
    department: '',
    semester: '',
    year: '',
  });
  const [appliedFilters, setAppliedFilters] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getQuestions({ approvedOnly: !isAdmin });
        if (!active) return;
        setAllQuestions(sortQuestions(res?.data || []));
        setError('');
      } catch (err) {
        console.error('Failed to load questions:', err);
        if (active) setError('Error loading questions from database.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const displayedQuestions = appliedFilters
    ? allQuestions.filter((q) => {
        const code = appliedFilters.courseCode.trim().toLowerCase();
        const title = appliedFilters.courseTitle.trim().toLowerCase();
        return (
          (!code || (q.courseCode || '').toLowerCase().includes(code)) &&
          (!title || (q.courseTitle || '').toLowerCase().includes(title)) &&
          (!appliedFilters.department || q.department === appliedFilters.department) &&
          (!appliedFilters.semester || q.semester === appliedFilters.semester) &&
          (!appliedFilters.year || q.year === appliedFilters.year)
        );
      })
    : allQuestions;

  const handleReset = () => {
    setFilters({ courseCode: '', courseTitle: '', department: '', semester: '', year: '' });
    setAppliedFilters(null);
  };

  return (
    <>
      <PageHero
        eyebrow="Academic Resources"
        eyebrowIcon="fa-book-open"
        title="University"
        highlight="Question Bank"
        subtitle="Browse verified past exam papers filtered by course, department, semester, and year."
      />

      <main className="relative z-10 mx-auto -mt-12 w-full max-w-7xl flex-1 space-y-8 px-4 pb-20 sm:px-6 lg:px-8">
        {/* Filter Card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-zinc-900/5 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-200">
                <i className="fas fa-filter text-xs" />
              </span>
              <h2 className="text-base font-bold text-zinc-900">Filter Questions</h2>
            </div>
            <Link
              href="/submit-question"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200 transition-colors hover:bg-blue-100"
            >
              <i className="fas fa-upload text-[11px]" /> Submit a Question
            </Link>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAppliedFilters({ ...filters });
            }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div>
              <label htmlFor="course-code" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Course Code
              </label>
              <input
                type="text"
                id="course-code"
                placeholder="e.g. CSE-1111"
                value={filters.courseCode}
                onChange={(e) => setFilters((prev) => ({ ...prev, courseCode: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="course-title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Course Title
              </label>
              <input
                type="text"
                id="course-title"
                placeholder="e.g. Introduction to Computing"
                value={filters.courseTitle}
                onChange={(e) => setFilters((prev) => ({ ...prev, courseTitle: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="department" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Department
              </label>
              <select
                id="department"
                value={filters.department}
                onChange={(e) => setFilters((prev) => ({ ...prev, department: e.target.value }))}
                className={inputCls}
              >
                <option value="">All Departments</option>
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
                Semester
              </label>
              <select
                id="semester"
                value={filters.semester}
                onChange={(e) => setFilters((prev) => ({ ...prev, semester: e.target.value }))}
                className={inputCls}
              >
                <option value="">All Semesters</option>
                <option value="Summer">Summer</option>
                <option value="Fall">Fall</option>
                <option value="Spring">Spring</option>
              </select>
            </div>

            <div>
              <label htmlFor="year" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Year
              </label>
              <select
                id="year"
                value={filters.year}
                onChange={(e) => setFilters((prev) => ({ ...prev, year: e.target.value }))}
                className={inputCls}
              >
                <option value="">All Years</option>
                <option value="2022">2022</option>
                <option value="2023">2023</option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400"
              >
                <i className="fas fa-search text-xs" /> Find Questions
              </button>
              {appliedFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Reset
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Results */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900">
              <i className="fas fa-layer-group text-blue-600" />
              Exam Question Repository
            </h2>
            {!loading && !error && (
              <span className="rounded-full bg-slate-200/70 px-3 py-1 text-xs font-semibold text-slate-700">
                {displayedQuestions.length} paper{displayedQuestions.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {loading ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
              <p className="mt-3 text-sm text-slate-500">Loading questions…</p>
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-10 text-center text-sm font-medium text-rose-700">
              {error}
            </div>
          ) : displayedQuestions.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
              <i className="fas fa-folder-open text-4xl text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-500">
                No exam questions found matching your criteria.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {displayedQuestions.map((q, idx) => (
                <div
                  key={`${q.courseCode}-${q.year}-${q.timestamp || idx}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-obsidian-950/5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-200">
                        {q.courseCode || 'N/A'}
                      </span>
                      {q.department && (
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          {q.department}
                        </span>
                      )}
                      {isAdmin && q.approved !== true && (
                        <span className="inline-flex rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
                          Pending
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 truncate text-base font-bold text-zinc-900">
                      {q.courseTitle || 'Untitled Course'}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {q.semester || 'N/A'} {q.year || ''}
                    </p>
                  </div>
                  <a
                    href={q.fileURL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                  >
                    <i className="fas fa-file-pdf text-rose-300" />
                    <span>Open PDF</span>
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
