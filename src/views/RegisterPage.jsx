"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { postUser } from '@/actions/server/auth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const INITIAL_FORM = {
  fname: '',
  studentId: '',
  dept: '',
  batch: '',
  mobile: '',
  email: '',
  pass: '',
};

const VALIDATION_RULES = [
  {
    field: 'fname',
    pattern: /^[a-zA-Z.\s]{3,20}$/,
    message: 'Username must be 3-20 letters (letters, dot, or space only)',
  },
  {
    field: 'studentId',
    pattern: /^(018[2-5][0-9][1-3]\d{10}|(20|21)[1-3]\d{7})$/,
    message: 'Please enter a valid student ID.',
  },
  {
    field: 'dept',
    pattern: /^(cse|eee|law|bba|ce|thm|eng|mph|ist|arc)$/i,
    message: 'Department must be one of: CSE, EEE, LAW, BBA, CE, THM, ENG, MPH, IST, ARC',
  },
  {
    field: 'batch',
    pattern: /^\d{2}$/,
    message: 'Batch must be a 2-digit number (e.g., 23)',
  },
  {
    field: 'email',
    pattern:
      /^(?:(?:cse|eee|law|bba|thm|eng|phm|arch)_\d{10}@lus\.ac\.bd|[a-z0-9._]+@(gmail|yahoo)\.com)$/,
    message: 'Email must be like: cse_1234567890@lus.ac.bd',
  },
  {
    field: 'pass',
    pattern: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+?><]).{8,20}$/,
    message:
      'Password must be 8-20 chars, include uppercase, lowercase, number & special character',
  },
];

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10';

export default function RegisterPage() {
  useDocumentTitle('Create Account — ClassMate Pro');

  const router = useRouter();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = Object.fromEntries(Object.entries(formData).map(([k, v]) => [k, v.trim()]));

    const nextErrors = {};
    let isValid = true;
    VALIDATION_RULES.forEach(({ field, pattern, message }) => {
      if (!pattern.test(trimmed[field])) {
        nextErrors[field] = message;
        isValid = false;
      } else {
        nextErrors[field] = '';
      }
    });
    setErrors(nextErrors);
    if (!isValid) return;

    setLoading(true);
    try {
      const result = await postUser({
        name: trimmed.fname,
        email: trimmed.email,
        password: trimmed.pass,
        studentId: trimmed.studentId,
        dept: trimmed.dept,
        batch: trimmed.batch,
        mobile: trimmed.mobile,
      });

      if (!result?.success) {
        toast.error(result?.message || 'Registration failed. Please try again.');
        return;
      }

      toast.success('Registration successful! You can now sign in.');
      setFormData(INITIAL_FORM);
      router.push('/login');
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Panel */}
      <div className="relative hidden w-5/12 flex-col justify-between overflow-hidden bg-obsidian-950 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-teal-600/20 blur-3xl" />

        <Link href="/" className="relative z-10 inline-flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-600/30">
            <i className="fas fa-graduation-cap" />
          </span>
          <span className="text-2xl font-extrabold tracking-tight">
            Class<span className="text-blue-400">Mate</span> Pro
          </span>
        </Link>

        <div className="relative z-10 max-w-sm">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Join thousands of{' '}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              LU students.
            </span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Create your free account and unlock verified exam questions, smart academic tools, and
            campus services.
          </p>

          <div className="mt-8 space-y-4">
            {[
              { num: '1', title: 'Fill in your details', desc: 'Use your university or personal email.' },
              { num: '2', title: 'Verify your email', desc: 'Click the link sent to your inbox.' },
              { num: '3', title: 'Start exploring', desc: 'Use all tools, banks & club forms.' },
            ].map((step) => (
              <div key={step.num} className="flex items-start gap-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-300 ring-1 ring-inset ring-blue-400/30">
                  {step.num}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{step.title}</p>
                  <p className="text-xs text-slate-400">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          Leading University · ClassMate Pro Academic Collaboration Platform
        </p>
      </div>

      {/* Right Form */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-xl">
          <div className="mb-8 flex justify-center lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-sm">
                <i className="fas fa-graduation-cap" />
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-zinc-900">
                Class<span className="text-blue-600">Mate</span> Pro
              </span>
            </Link>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-zinc-900/5">
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">
              Create Account
            </h2>
            <p className="mt-1 text-sm text-slate-500">Fill in the form below to get started</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ifname" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name / Username
                  </label>
                  <div className="relative">
                    <i className="fas fa-user pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                    <input
                      type="text"
                      id="ifname"
                      name="fname"
                      placeholder="e.g. Siratim Chy"
                      value={formData.fname}
                      onChange={handleChange}
                      required
                      className={inputCls}
                    />
                  </div>
                  {errors.fname && <p className="mt-1 text-xs font-medium text-rose-600">{errors.fname}</p>}
                </div>

                <div>
                  <label htmlFor="istudentid" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Student ID
                  </label>
                  <div className="relative">
                    <i className="fas fa-id-card pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                    <input
                      type="text"
                      id="istudentid"
                      name="studentId"
                      placeholder="e.g. 2132020056"
                      value={formData.studentId}
                      onChange={handleChange}
                      required
                      className={inputCls}
                    />
                  </div>
                  {errors.studentId && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.studentId}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="idept" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Department
                </label>
                <div className="relative">
                  <i className="fas fa-building-columns pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                  <select
                    id="idept"
                    name="dept"
                    value={formData.dept}
                    onChange={handleChange}
                    required
                    className={inputCls}
                  >
                    <option value="">Select Department</option>
                    <option value="CSE">Computer Science and Engineering (CSE)</option>
                    <option value="EEE">Electrical and Electronic Engineering (EEE)</option>
                    <option value="LAW">Law (LAW)</option>
                    <option value="BBA">Business Administration (BBA)</option>
                    <option value="CE">Civil Engineering (CE)</option>
                    <option value="THM">Tourism and Hospitality Management (THM)</option>
                    <option value="ENG">English (ENG)</option>
                    <option value="MPH">Public Health (MPH)</option>
                    <option value="IST">Information Science and Technology (IST)</option>
                    <option value="ARC">Architecture (ARC)</option>
                  </select>
                </div>
                {errors.dept && <p className="mt-1 text-xs font-medium text-rose-600">{errors.dept}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ibatch" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Batch (2 digits)
                  </label>
                  <div className="relative">
                    <i className="fas fa-layer-group pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                    <input
                      type="text"
                      id="ibatch"
                      name="batch"
                      placeholder="e.g. 58"
                      value={formData.batch}
                      onChange={handleChange}
                      required
                      className={inputCls}
                    />
                  </div>
                  {errors.batch && <p className="mt-1 text-xs font-medium text-rose-600">{errors.batch}</p>}
                </div>

                <div>
                  <label htmlFor="imob" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <i className="fas fa-phone pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                    <input
                      type="text"
                      id="imob"
                      name="mobile"
                      placeholder="01XXXXXXXXX"
                      value={formData.mobile}
                      onChange={handleChange}
                      required
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="iemail" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <i className="fas fa-envelope pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                  <input
                    type="email"
                    id="iemail"
                    name="email"
                    placeholder="cse_1234567890@lus.ac.bd"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={inputCls}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="ipass" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <i className="fas fa-lock pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    id="ipass"
                    name="pass"
                    placeholder="8-20 chars with upper, lower, digit & symbol"
                    value={formData.pass}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPass((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <i className={`fa-solid ${showPass ? 'fa-eye-slash' : 'fa-eye'} text-xs`} />
                  </button>
                </div>
                {errors.pass && <p className="mt-1 text-xs font-medium text-rose-600">{errors.pass}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400 disabled:opacity-70"
              >
                <span>{loading ? 'Creating account...' : 'Create Account'}</span>
                {!loading && <i className="fas fa-arrow-right text-xs" />}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-blue-600 hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-blue-600"
            >
              <i className="fas fa-chevron-left text-[10px]" /> Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
