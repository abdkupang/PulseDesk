'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Loader2, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RegisterPage() {
  const { register, isRegistering } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const passwordChecks = [
    { label: 'At least 8 characters', valid: form.password.length >= 8 },
    { label: 'Contains uppercase', valid: /[A-Z]/.test(form.password) },
    { label: 'Contains number', valid: /\d/.test(form.password) },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register({ name: form.name, email: form.email, password: form.password });
  };

  return (
    <div className="min-h-screen bg-[#050508] bg-grid flex items-center justify-center p-4">
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#6c63ff]/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] flex items-center justify-center text-xl shadow-[0_0_30px_rgba(108,99,255,0.4)]">
              ⚡
            </div>
            <span className="font-display font-bold text-xl text-[#f0f0ff]">PulseDesk</span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-[#f0f0ff] mb-2">Create your account</h1>
          <p className="text-[#606080] text-sm">Start shipping faster today. Free forever.</p>
        </div>

        {/* Card */}
        <div className="bg-[#0f0f18] border border-white/[0.08] rounded-2xl p-8">
          {/* OAuth */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <a
              href={`${process.env.NEXT_PUBLIC_API_URL}/auth/google`}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-lg text-[#a0a0c0] text-sm hover:bg-white/[0.08] hover:text-[#f0f0ff] transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </a>
            <a
              href={`${process.env.NEXT_PUBLIC_API_URL}/auth/github`}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-lg text-[#a0a0c0] text-sm hover:bg-white/[0.08] hover:text-[#f0f0ff] transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
              GitHub
            </a>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/[0.06]" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-[#0f0f18] text-[#606080] text-xs">or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-[#606080] mb-1.5">Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="John Doe"
                required
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-3 text-[#f0f0ff] placeholder:text-[#606080] text-sm outline-none focus:border-[#6c63ff]/60 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-[#606080] mb-1.5">Work Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@company.com"
                required
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-3 text-[#f0f0ff] placeholder:text-[#606080] text-sm outline-none focus:border-[#6c63ff]/60 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-[#606080] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Min. 8 characters"
                  required
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-3 text-[#f0f0ff] placeholder:text-[#606080] text-sm outline-none focus:border-[#6c63ff]/60 transition-colors pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#606080] hover:text-[#a0a0c0]"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {form.password && (
                <div className="mt-2 space-y-1">
                  {passwordChecks.map((check) => (
                    <div key={check.label} className="flex items-center gap-2">
                      <CheckCircle
                        size={12}
                        className={check.valid ? 'text-[#34d399]' : 'text-[#606080]'}
                      />
                      <span className={`text-[11px] ${check.valid ? 'text-[#34d399]' : 'text-[#606080]'}`}>
                        {check.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isRegistering}
              className="w-full py-3 bg-gradient-to-r from-[#6c63ff] to-[#8b5cf6] hover:from-[#5b52e0] hover:to-[#7c3aed] disabled:opacity-50 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2 mt-2 shadow-[0_0_30px_rgba(108,99,255,0.3)]"
            >
              {isRegistering && <Loader2 size={16} className="animate-spin" />}
              Create free account
            </button>

            <p className="text-[11px] text-[#606080] text-center">
              By signing up, you agree to our{' '}
              <Link href="/terms" className="text-[#6c63ff] hover:text-[#a78bfa]">Terms</Link>
              {' '}and{' '}
              <Link href="/privacy" className="text-[#6c63ff] hover:text-[#a78bfa]">Privacy Policy</Link>
            </p>
          </form>

          <p className="text-center text-sm text-[#606080] mt-5">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-[#6c63ff] hover:text-[#a78bfa] transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
