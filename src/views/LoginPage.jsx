"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const EMAIL_PATTERN =
  /^(?:(?:cse|eee|law)_\d{10}@lus\.ac\.bd|[a-z0-9._]+@(gmail|yahoo)\.com)$/;
const PASS_PATTERN =
  /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+?><]).{8,20}$/;

export default function LoginPage() {
  useDocumentTitle('Sign In — ClassMate Pro');

  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('rememberMe') === 'true') {
      setRememberMe(true);
      const savedEmail = localStorage.getItem('savedEmail');
      if (savedEmail) setEmail(savedEmail);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEmailError('');
    setPasswordError('');

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    let valid = true;
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError('Email must be like: cse_1234567890@lus.ac.bd or valid Gmail/Yahoo.');
      valid = false;
    }
    if (!PASS_PATTERN.test(trimmedPassword)) {
      setPasswordError(
        'Password must be 8-20 characters and include uppercase, lowercase, digit, and special character.'
      );
      valid = false;
    }
    if (!valid) return;

    setLoading(true);
    try {
      const res = await signIn('credentials', {
        email: trimmedEmail,
        password: trimmedPassword,
        redirect: false,
      });

      if (res?.error) {
        setPasswordError('Invalid email or password. Please check your credentials.');
        return;
      }

      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
        localStorage.setItem('savedEmail', trimmedEmail);
      } else {
        localStorage.removeItem('rememberMe');
        localStorage.removeItem('savedEmail');
      }

      if (trimmedEmail === 'admin_classmate@gmail.com') {
        toast.success('Welcome back, Admin!');
        router.push('/admin');
      } else {
        toast.success('Login successful!');
        router.push('/');
      }
      router.refresh();
    } catch (error) {
      console.error('Auth Error:', error);
      setEmailError('Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Brand Panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-obsidian-950 p-12 text-white lg:flex">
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

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Welcome back to your{' '}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              academic hub.
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Access your verified question bank, CGPA calculator, AI study assistant, online
            compiler, and university services in one unified workspace.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              { icon: 'fa-book-open', label: 'Question Bank' },
              { icon: 'fa-calculator', label: 'CGPA Calculator' },
              { icon: 'fa-robot', label: 'AI Study Assistant' },
              { icon: 'fa-code', label: 'Online Compiler' },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-sm font-medium text-slate-200 backdrop-blur"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20 text-blue-300">
                  <i className={`fas ${item.icon} text-xs`} />
                </span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          Leading University · ClassMate Pro Academic Collaboration Platform
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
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
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">Sign In</h2>
            <p className="mt-1 text-sm text-slate-500">Enter your credentials to continue</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <i className="fas fa-envelope pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="cse_1234567890@lus.ac.bd"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
                {emailError && <p className="mt-1.5 text-xs font-medium text-rose-600">{emailError}</p>}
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
                    name="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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
                {passwordError && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">{passwordError}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                  <input
                    type="checkbox"
                    name="remember_me"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-blue-500"
                  />
                  Remember me
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400 disabled:opacity-70"
              >
                <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                {!loading && <i className="fas fa-arrow-right text-xs" />}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="font-semibold text-blue-600 hover:underline">
                Create one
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
