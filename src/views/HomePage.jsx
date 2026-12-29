"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import emailjs from '@emailjs/browser';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  EMAILJS_PUBLIC_KEY,
  EMAILJS_CONTACT_SERVICE_ID,
  EMAILJS_CONTACT_TEMPLATE_ID,
} from '../config/env';

const CLUB_IMAGES = Array.from({ length: 18 }, (_, i) => `/images/club${i + 1}.jpg`);

const SERVICES = [
  {
    to: '/front-page',
    video: '/images/5637948-uhd_3840_2160_24fps.mp4',
    icon: 'fa-file-alt',
    title: 'Generate Front Page',
    desc: 'Create clean individual & group assignment cover pages instantly.',
  },
  {
    to: '/submit-question',
    video: '/images/Question.mp4',
    icon: 'fa-upload',
    title: 'Submit Questions',
    desc: 'Contribute past exam PDFs to strengthen the shared bank.',
  },
  {
    to: '/previous-questions',
    video: '/images/application.mp4',
    icon: 'fa-search',
    title: 'Find Previous Questions',
    desc: 'Filter exam questions by department, semester, and year.',
  },
  {
    to: '/makeup-exam',
    video: '/images/Makeup_exam.mp4',
    icon: 'fa-pen-alt',
    title: 'Apply for Makeup Exam',
    desc: 'Fill and export official LU makeup exam forms with admit card.',
  },
  {
    to: '/permission',
    video: '/images/boothPermission.mp4',
    icon: 'fa-map-marker-alt',
    title: 'Venue Permission',
    desc: 'Generate gallery, room, and booth permission letters in seconds.',
  },
  {
    to: '/study-materials',
    video: '/images/Study.mp4',
    icon: 'fa-book-open',
    title: 'Study Materials',
    desc: 'Browse curated notes, lecture videos, and reference links.',
  },
];

const ABOUT_PILLARS = [
  {
    icon: 'fa-layer-group',
    title: 'Unified Academic Hub',
    desc: 'Study materials, exam papers, PDF forms, and calculators brought together in one clean workspace.',
    tint: 'bg-blue-50 text-blue-700 ring-blue-100',
  },
  {
    icon: 'fa-shield-halved',
    title: 'Verified Question Bank',
    desc: 'Student submissions are reviewed by admins before publishing, organized by course, semester, and year.',
    tint: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  },
  {
    icon: 'fa-code',
    title: 'AI & Coding Built In',
    desc: 'Practice Python, C, C++, Java, JavaScript, and web code alongside the StudyMate AI assistant.',
    tint: 'bg-teal-50 text-teal-700 ring-teal-100',
  },
  {
    icon: 'fa-building-columns',
    title: 'Campus Services & Clubs',
    desc: 'Generate official cover pages, makeup exam and venue forms, and register for 16+ LU clubs online.',
    tint: 'bg-amber-50 text-amber-700 ring-amber-100',
  },
];

const ABOUT_STATS = [
  { value: '10+', label: 'Academic Tools' },
  { value: '16+', label: 'Active Clubs' },
  { value: '6', label: 'Compiler Languages' },
  { value: '24/7', label: 'AI Study Help' },
];

export default function HomePage() {
  useDocumentTitle('ClassMate Pro — Your Ultimate University Companion');

  const [modalOpen, setModalOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (EMAILJS_PUBLIC_KEY) {
      emailjs.init(EMAILJS_PUBLIC_KEY);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % CLUB_IMAGES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    const handleKey = (e) => {
      if (e.key === 'Escape' && modalOpen) setModalOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const showSlide = (idx) => {
    setSlideIndex(((idx % CLUB_IMAGES.length) + CLUB_IMAGES.length) % CLUB_IMAGES.length);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    setSending(true);
    try {
      await Promise.allSettled([
        emailjs.sendForm(
          EMAILJS_CONTACT_SERVICE_ID,
          EMAILJS_CONTACT_TEMPLATE_ID,
          formEl
        ),
        fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(fd.entries())),
        }),
      ]);
      toast.success('Message sent successfully!');
      formEl.reset();
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
      console.error('EmailJS Error:', error);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* ── Hero Section ── */}
      <section
        id="home"
        className="relative flex min-h-screen items-center overflow-hidden bg-neutral-900 pt-16 text-white"
      >
        <video
          src="/images/homeVideo.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full scale-105 object-cover blur-[3px]"
        />
        {/* Neutral soft scrim (no blue tint) keeps natural campus colors and sharp text contrast */}
        <div className="pointer-events-none absolute inset-0 bg-black/35" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-4 py-1.5 text-xs font-semibold tracking-wide text-white shadow-sm backdrop-blur-md">
              <i className="fas fa-graduation-cap text-amber-300" />
              Leading University Academic Platform
            </span>
            <h1 className="mt-6 flex flex-wrap items-start gap-2 text-5xl font-black leading-[1.05] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] sm:text-6xl lg:text-7xl">
              <span>
                Class
                <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  Mate
                </span>
              </span>
              <span className="-mt-1 inline-flex items-center rounded-xl border border-white/25 bg-white/10 px-2.5 py-0.5 text-sm font-bold tracking-wide text-white/95 shadow-lg shadow-black/20 backdrop-blur-md sm:-mt-1.5 sm:px-3 sm:py-1 sm:text-base">
                Pro
              </span>
            </h1>
            <p className="mt-3 text-xl font-semibold text-white/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:text-2xl">
              Your Ultimate University Companion
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] sm:text-lg">
              A unified, student-friendly platform designed to simplify university life with
              academic tools, verified exam banks, clubs, forms, and AI assistance.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#services"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/30 transition-all hover:from-blue-400 hover:to-cyan-400 hover:shadow-xl active:scale-[0.98]"
              >
                Explore Services
                <i className="fas fa-arrow-right text-xs" />
              </a>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-black/35 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:border-white/60 hover:bg-black/50"
              >
                <i className="fas fa-circle-info text-amber-300" />
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Learn More Modal ── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-950/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="animate-fade-up w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-obsidian-950 px-6 py-5 text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600">
                  <i className="fas fa-graduation-cap text-sm" />
                </span>
                <h2 className="text-lg font-bold">About ClassMate</h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <i className="fas fa-times" />
              </button>
            </div>
            <div className="p-6">
              <h3 className="text-base font-bold text-zinc-900">
                Your Complete University Solution
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                ClassMate is a comprehensive student platform designed to simplify your university
                experience. Generate professional front pages instantly, access previous exam
                questions, and apply for makeup exams with ease. Our platform enables quick booth
                and classroom permission requests, features an accurate CGPA calculator, an online
                multi-language compiler, an AI study assistant, and connects you with over 16
                university clubs.
              </p>
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Services Section ── */}
      <section id="services" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
            <i className="fas fa-th-large text-[11px]" /> What We Offer
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
            Check our <span className="text-blue-600">Services</span>
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Everything you need for your university journey — organized cleanly in one place.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((svc) => (
            <Link
              key={svc.to}
              href={svc.to}
              className="group relative flex h-72 flex-col justify-end overflow-hidden rounded-2xl border border-slate-200/80 bg-zinc-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-obsidian-950/15"
            >
              <video
                src={svc.video}
                loop
                autoPlay
                muted
                playsInline
                className="absolute inset-0 h-full w-full object-cover opacity-95 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/85 via-obsidian-950/25 to-transparent" />
              <div className="relative z-10 p-6">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/90 text-white shadow-lg shadow-obsidian-950/40 backdrop-blur transition-colors group-hover:bg-blue-500">
                  <i className={`fas ${svc.icon}`} />
                </div>
                <h3 className="text-lg font-bold text-white">{svc.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{svc.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 transition-transform group-hover:translate-x-1">
                  Open tool <i className="fas fa-arrow-right text-[10px]" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Clubs Section ── */}
      <section
        id="club"
        className="relative overflow-hidden bg-obsidian-950 py-16 text-white"
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15"
          style={{ backgroundImage: "url('/images/festival.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian-950 via-obsidian-950/90 to-obsidian-950/80" />
        <div className="pointer-events-none absolute left-1/4 top-0 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/15 px-3.5 py-1 text-xs font-semibold text-blue-200">
              <i className="fas fa-users text-[11px]" /> University Clubs
            </span>
            <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Want to{' '}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Join a Club?
              </span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              Leading University proudly hosts{' '}
              <strong className="font-semibold text-white">16 officially recognized clubs</strong>.
              Explore communities, build your network, and register online in minutes.
            </p>

            <div className="mt-8 inline-flex items-center divide-x divide-slate-800 rounded-2xl border border-zinc-800 bg-zinc-900/70 backdrop-blur">
              <div className="px-6 py-4">
                <p className="text-2xl font-extrabold text-white">16+</p>
                <p className="text-xs font-medium text-slate-400">Active Clubs</p>
              </div>
              <div className="px-6 py-4">
                <p className="text-2xl font-extrabold text-blue-400">2K+</p>
                <p className="text-xs font-medium text-slate-400">Members</p>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/club-registration"
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-all hover:from-blue-400 hover:to-cyan-400 active:scale-[0.98]"
              >
                <span>Register Now</span>
                <i className="fas fa-arrow-right text-xs" />
              </Link>
            </div>
          </div>

          {/* Carousel */}
          <div className="relative">
            <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 shadow-2xl">
              <img
                src={CLUB_IMAGES[slideIndex]}
                alt={`University Club ${slideIndex + 1}`}
                className="h-full w-full object-cover transition-all duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-obsidian-950/80 to-transparent" />

              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => showSlide(slideIndex - 1)}
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian-950/60 text-white backdrop-blur transition-colors hover:bg-blue-600"
              >
                <i className="fas fa-chevron-left text-xs" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => showSlide(slideIndex + 1)}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian-950/60 text-white backdrop-blur transition-colors hover:bg-blue-600"
              >
                <i className="fas fa-chevron-right text-xs" />
              </button>

              <div className="absolute inset-x-0 bottom-4 flex flex-wrap items-center justify-center gap-1.5 px-6">
                {CLUB_IMAGES.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => showSlide(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === slideIndex ? 'w-6 bg-blue-400' : 'w-1.5 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── About ClassMate Section ── */}
      <section id="about" className="border-b border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Overview */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                <i className="fas fa-circle-info text-[11px]" /> About ClassMate
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl">
                Built to Simplify Every Step of{' '}
                <span className="text-blue-700">University Life</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Students often juggle scattered chat groups, outdated drives, manual cover-page
                templates, and separate coding or GPA tools. ClassMate brings everything Leading
                University students rely on into a single, fast, and reliable platform.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                Developed as a 4th-year CSE capstone project and modernized into ClassMate Pro with
                Next.js, MongoDB, and Tailwind CSS, the platform keeps academic workflows organized from
                first semester to final defense.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400"
                >
                  <span>Create Free Account</span>
                  <i className="fas fa-arrow-right text-xs" />
                </Link>
                <a
                  href="#services"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  Browse Services
                </a>
              </div>
            </div>

            {/* Right Pillars Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {ABOUT_PILLARS.map((item) => (
                <div
                  key={item.title}
                  className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-lg hover:shadow-obsidian-950/5"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset ${item.tint}`}
                  >
                    <i className={`fas ${item.icon} text-sm`} />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-zinc-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Metrics Bar */}
          <div className="mt-12 grid grid-cols-2 divide-y divide-slate-200/70 rounded-2xl border border-slate-200/80 bg-slate-50 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {ABOUT_STATS.map((stat) => (
              <div key={stat.label} className="px-6 py-5 text-center">
                <p className="text-2xl font-black tracking-tight text-blue-700 sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact Section ── */}
      <section id="contact" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-zinc-900/5 lg:grid lg:grid-cols-12">
          {/* Left Dark Info Panel */}
          <div className="relative flex flex-col justify-between bg-obsidian-950 p-8 text-white sm:p-10 lg:col-span-5">
            <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-blue-600/20 blur-3xl" />
            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200">
                <i className="fas fa-paper-plane text-[10px]" /> Get In Touch
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
                Contact <span className="text-blue-400">Us</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Have a question, suggestion, or feedback? Reach out to our team and we&apos;ll get
                back to you shortly.
              </p>

              <div className="mt-8 space-y-5">
                {[
                  { icon: 'fa-phone-alt', label: 'Phone', val: '+880-1763-777626' },
                  { icon: 'fa-envelope', label: 'Email', val: 'cse_2132020056@lus.ac.bd' },
                  {
                    icon: 'fa-map-marker-alt',
                    label: 'Location',
                    val: 'Leading University, Sylhet, Bangladesh',
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-blue-400 ring-1 ring-zinc-800">
                      <i className={`fas ${item.icon} text-sm`} />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-100">{item.val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative mt-10 flex items-center gap-2.5">
              {[
                { href: 'https://www.facebook.com', icon: 'fa-facebook-f', label: 'Facebook' },
                { href: 'https://www.linkedin.com', icon: 'fa-linkedin-in', label: 'LinkedIn' },
                { href: 'https://www.instagram.com', icon: 'fa-instagram', label: 'Instagram' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-slate-400 transition-colors hover:border-blue-500 hover:bg-blue-600 hover:text-white"
                >
                  <i className={`fab ${s.icon} text-xs`} />
                </a>
              ))}
            </div>
          </div>

          {/* Right Form + Map */}
          <div className="flex flex-col lg:col-span-7">
            <form onSubmit={handleContactSubmit} className="space-y-4 p-8 sm:p-10">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <i className="fas fa-user pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                    <input
                      type="text"
                      name="user_name"
                      placeholder="Your name"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <i className="fas fa-envelope pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                    <input
                      type="email"
                      name="user_email"
                      placeholder="your@email.com"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Phone Number
                </label>
                <div className="relative">
                  <i className="fas fa-phone-alt pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                  <input
                    type="tel"
                    name="user_number"
                    placeholder="+880 XXXX XXXXXX"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Message
                </label>
                <div className="relative">
                  <i className="fas fa-comment-dots pointer-events-none absolute left-3.5 top-3.5 text-xs text-slate-400" />
                  <textarea
                    name="message"
                    rows={4}
                    placeholder="Write your message here..."
                    required
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {sending ? (
                  <>
                    <i className="fas fa-spinner fa-spin" /> Sending...
                  </>
                ) : (
                  <>
                    <span>Send Message</span>
                    <i className="fas fa-arrow-right text-xs" />
                  </>
                )}
              </button>
            </form>

            <div className="h-56 w-full border-t border-slate-200">
              <iframe
                title="Leading University Map"
                src="https://www.google.com/maps?q=Leading%20University,%20Ragibnagar,%20Sylhet&hl=en&z=15&output=embed"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full grayscale-[20%]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
