"use client";

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import emailjs from '@emailjs/browser';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  EMAILJS_PUBLIC_KEY,
  EMAILJS_CLUB_SERVICE_ID,
  EMAILJS_CLUB_TEMPLATE_ID,
} from '../config/env';

const CLUB_LOGO_MAP = {
  LUSC: '/images/sports_club_logo.jpeg',
  LUPS: '/images/photography_club_logo.jpeg',
  LUMUNA: '/images/MUN_club_logo.jpeg',
  LUDC: '/images/Debating_club_logo.jpeg',
  LUCC: '/images/culturer_club_logo.png',
  LUIEEE: '/images/IEEE_club_logo.jpeg',
  LULC: '/images/language_Club.jpeg',
  LURS: '/images/research_club_logo.jpeg',
  LUBC: '/images/business_club_logo.png',
  LUSS: '/images/social_service_club_logo.jpeg',
};

const CLUB_FEE_MAP = {
  LUSC: '50 TK',
  LUPS: '80 TK',
  LUMUNA: '100 TK',
  LUDC: '70 TK',
  LUCC: '60 TK',
  LUIEEE: '60 TK',
  LULC: '70 TK',
  LURS: '100 TK',
  LUBC: '100 TK',
  LUSS: '50 TK',
};

const CLUB_BKASH_MAP = {
  LUSC: '01727419001',
  LUPS: '01827419001',
  LUMUNA: '01927419001',
  LUDC: '016401711394',
  LUCC: '01401711394',
  LUIEEE: '017401711394',
  LULC: '01763777626',
  LURS: '01963777626',
  LUBC: '01663777626',
  LUSS: '01563777626',
};

const DEFAULT_LOGO_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cdefs%3E%3ClinearGradient id='grad' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23f97316;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23ea580c;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='100' cy='100' r='90' fill='url(%23grad)'/%3E%3Ctext x='100' y='112' text-anchor='middle' font-size='48' fill='%23fff' font-family='Arial, sans-serif' font-weight='bold'%3ELU%3C/text%3E%3Ctext x='100' y='142' text-anchor='middle' font-size='16' fill='%23e0e7ff' font-family='Arial, sans-serif'%3EClubs%3C/text%3E%3C/svg%3E";

const INITIAL_FORM = {
  clubSelect: '',
  department: '',
  batch: '',
  section: '',
  fullname: '',
  studentId: '',
  phone: '',
  email: '',
  Bkash: '',
};

const FIELD_LABELS = {
  clubSelect: 'Select Club',
  department: 'Department',
  batch: 'Batch',
  section: 'Section',
  fullname: 'Full Name',
  studentId: 'Student ID',
  phone: 'Phone Number',
  email: 'Email',
  Bkash: 'bKash Transaction ID',
};

export default function ClubRegistrationPage() {
  useDocumentTitle('Join a Club — ClassMate');

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [logoSrc, setLogoSrc] = useState('/images/leadingLogo.png');
  const [errorField, setErrorField] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (EMAILJS_PUBLIC_KEY) {
      emailjs.init(EMAILJS_PUBLIC_KEY);
    }
  }, []);

  const flagError = (field) => {
    setErrorField(field);
    setTimeout(() => setErrorField(''), 2200);
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    if (id === 'clubSelect') {
      setLogoSrc(CLUB_LOGO_MAP[value] || '/images/leadingLogo.png');
    }
  };

  const fieldCls = (id) =>
    `w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:bg-white focus:ring-4 ${
      errorField === id
        ? 'border-rose-500 ring-4 ring-rose-500/15'
        : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/10'
    }`;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requiredIds = [
      'clubSelect',
      'department',
      'batch',
      'section',
      'fullname',
      'studentId',
      'phone',
      'email',
      'Bkash',
    ];

    for (const id of requiredIds) {
      const value = (formData[id] || '').trim();
      if (!value) {
        flagError(id);
        toast.error('Please fill: ' + (FIELD_LABELS[id] || id));
        document.getElementById(id)?.focus();
        return;
      }
      if (id === 'phone' && !/^01[0-9]{9}$/.test(value)) {
        flagError(id);
        toast.error('Enter a valid 11-digit phone number starting with 01.');
        document.getElementById(id)?.focus();
        return;
      }
      if (id === 'studentId' && !/^\d{10,16}$/.test(value)) {
        flagError(id);
        toast.error('Student ID should contain 10-16 digits only.');
        document.getElementById(id)?.focus();
        return;
      }
      if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        flagError(id);
        toast.error('Please enter a valid email address.');
        document.getElementById(id)?.focus();
        return;
      }
      if (id === 'Bkash' && !/^[0-9A-Z]{10}$/.test(value)) {
        flagError(id);
        toast.error('bKash Transaction ID must be 10 uppercase alphanumeric chars.');
        document.getElementById(id)?.focus();
        return;
      }
    }

    setSubmitting(true);
    const fee = CLUB_FEE_MAP[formData.clubSelect] || null;
    const bkashNumber = CLUB_BKASH_MAP[formData.clubSelect] || '—';

    try {
      await emailjs.send(EMAILJS_CLUB_SERVICE_ID, EMAILJS_CLUB_TEMPLATE_ID, {
        student_name: formData.fullname.trim(),
        student_id: formData.studentId.trim(),
        club_name: formData.clubSelect,
        department: formData.department,
        batch: formData.batch,
        section: formData.section,
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        fee,
        bkash_number: bkashNumber,
        bkash_trx: formData.Bkash.trim(),
      });
      toast.success('Club registration submitted successfully!');
      setFormData(INITIAL_FORM);
      setLogoSrc('/images/leadingLogo.png');
    } catch (error) {
      console.error(error);
      toast.error('Failed to send registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedFee = CLUB_FEE_MAP[formData.clubSelect] || '—';
  const selectedBkash = CLUB_BKASH_MAP[formData.clubSelect] || '—';

  return (
      <main className="relative flex-1 overflow-hidden pt-28 pb-20">
        {/* Subtle blurred video background */}
        <video
          src="/images/homeVideo.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="fixed inset-0 h-full w-full object-cover opacity-80"
        />
        <div className="fixed inset-0 bg-gradient-to-b from-obsidian-950/55 via-obsidian-950/40 to-obsidian-950/60 backdrop-blur-[2px]" />

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-white shadow-2xl shadow-obsidian-950/40">
            {/* Header with crisp white circular uncropped LU / club logo */}
            <div className="relative flex flex-col items-center bg-obsidian-950 px-6 py-10 text-center text-white">
              <div className="pointer-events-none absolute -top-16 h-48 w-96 rounded-full bg-blue-600/25 blur-3xl" />

              <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-[3px] border-blue-400/50 bg-white p-5 shadow-xl shadow-obsidian-950/50 sm:h-36 sm:w-36 sm:p-5">
                <img
                  src={logoSrc}
                  alt="Leading University / Club Logo"
                  onError={() => setLogoSrc(DEFAULT_LOGO_SVG)}
                  className="h-full w-full object-contain"
                />
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-[11px] font-semibold text-blue-200">
                <i className="fas fa-users text-[10px]" /> Official Club Registration
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Join Leading University Clubs
              </h1>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                Select a club to preview its logo, membership fee, and bKash payment number.
              </p>
            </div>

            {/* Form */}
            <form id="clubForm" noValidate onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-10">
              {/* Club Selector + Summary */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className="md:col-span-1">
                  <label htmlFor="clubSelect" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Select Club <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="clubSelect"
                    value={formData.clubSelect}
                    onChange={handleChange}
                    className={fieldCls('clubSelect')}
                    required
                  >
                    <option value="">-- Choose Club --</option>
                    <option value="LUSC">LUSC - Sports Club</option>
                    <option value="LUPS">LUPS - Photography Society</option>
                    <option value="LUMUNA">LUMUNA - MUN Association</option>
                    <option value="LUDC">LUDC - Debating Club</option>
                    <option value="LUCC">LUCC - Cultural Club</option>
                    <option value="LUIEEE">LUIEEE - IEEE / EEE Club</option>
                    <option value="LULC">LULC - Language Club</option>
                    <option value="LURS">LURS - Research Society</option>
                    <option value="LUBC">LUBC - Business Club</option>
                    <option value="LUSS">LUSS - Social Service Club</option>
                  </select>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-500">
                      Membership Fee
                    </p>
                    <p className="text-lg font-extrabold text-blue-900">{selectedFee}</p>
                  </div>
                  <i className="fas fa-receipt text-xl text-blue-400" />
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      bKash Number
                    </p>
                    <p className="font-mono text-sm font-bold text-zinc-900">{selectedBkash}</p>
                  </div>
                  <i className="fas fa-mobile-screen-button text-xl text-slate-400" />
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* Details Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label htmlFor="department" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Department <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="department"
                    value={formData.department}
                    onChange={handleChange}
                    className={fieldCls('department')}
                    required
                  >
                    <option value="">Select Department</option>
                    <option>Department of Business Administration</option>
                    <option>Department of CSE</option>
                    <option>Department of English</option>
                    <option>Department of Architecture</option>
                    <option>Department of Law</option>
                    <option>Department of Civil Engineering</option>
                    <option>Department of EEE</option>
                    <option>Department of Islamic Studies</option>
                    <option>Department of Public Health</option>
                    <option>Department of Tourism and Hospitality Management</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="batch" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Batch <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="batch"
                    value={formData.batch}
                    onChange={handleChange}
                    className={fieldCls('batch')}
                    required
                  >
                    <option value="">Select Batch</option>
                    {['58', '59', '60', '61', '62', '63', '64', '65', '66'].map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="section" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Section <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="section"
                    value={formData.section}
                    onChange={handleChange}
                    className={fieldCls('section')}
                    required
                  >
                    <option value="">Select Section</option>
                    {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="fullname" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="fullname"
                    type="text"
                    placeholder="Your full name"
                    value={formData.fullname}
                    onChange={handleChange}
                    className={fieldCls('fullname')}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="studentId" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Student ID <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="studentId"
                    type="text"
                    placeholder="e.g. 2132020056"
                    value={formData.studentId}
                    onChange={handleChange}
                    className={fieldCls('studentId')}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="017XXXXXXXX"
                    pattern="01[0-9]{9}"
                    value={formData.phone}
                    onChange={handleChange}
                    className={fieldCls('phone')}
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="example@gmail.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={fieldCls('email')}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="Bkash" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    bKash Transaction ID <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="Bkash"
                    type="text"
                    placeholder="10-char TrxID"
                    maxLength={10}
                    value={formData.Bkash}
                    onChange={handleChange}
                    className={`font-mono uppercase ${fieldCls('Bkash')}`}
                  />
                </div>
              </div>

              <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row">
                <p className="text-xs text-slate-500">
                  <i className="fas fa-shield-halved mr-1.5 text-blue-500" />
                  Your registration details are emailed securely to the selected club.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-8 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400 disabled:opacity-70 sm:w-auto"
                >
                  {submitting ? (
                    <>
                      <i className="fas fa-spinner fa-spin" /> Submitting...
                    </>
                  ) : (
                    <>
                      <span>Submit Registration</span>
                      <i className="fas fa-paper-plane text-xs" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
  );
}
