'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Layout, Zap, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050508] bg-grid text-[#f0f0ff] overflow-hidden selection:bg-[#6c63ff]/30">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.05] bg-[#050508]/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] flex items-center justify-center text-sm font-bold text-white shadow-[0_0_20px_rgba(108,99,255,0.4)]">
              ⚡
            </div>
            <span className="font-display font-bold text-lg tracking-tight">PulseDesk</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="text-sm text-[#a0a0c0] hover:text-[#f0f0ff] transition-colors font-medium">
              Log in
            </Link>
            <Link href="/auth/register" className="text-sm px-4 py-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] rounded-lg transition-all font-medium">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <main className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center relative">
          {/* Background Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#6c63ff]/20 rounded-full blur-[120px] -z-10 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/4 -translate-y-1/4 w-[400px] h-[400px] bg-[#38bdf8]/15 rounded-full blur-[100px] -z-10 pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-sm text-[#a0a0c0] mb-8">
              <Sparkles size={14} className="text-[#6c63ff]" />
              <span>Introducing PulseDesk AI Workspace</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold font-display tracking-tight leading-[1.1] mb-6 max-w-4xl mx-auto"
          >
            Ship faster, collaborate <span className="gradient-text-purple">smarter.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-[#a0a0c0] text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            The all-in-one workspace for modern software teams. Project management, time tracking, invoicing, and an AI assistant working alongside you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/auth/register"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-[#6c63ff] hover:bg-[#5b52e0] text-white rounded-xl font-medium transition-all shadow-[0_0_30px_rgba(108,99,255,0.4)] group"
            >
              Start for free
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto flex items-center justify-center px-8 py-3.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] text-[#f0f0ff] rounded-xl font-medium transition-all"
            >
              Explore features
            </a>
          </motion.div>
        </div>

        {/* Features Grid */}
        <div id="features" className="max-w-7xl mx-auto mt-40">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold font-display mb-4">Everything you need to build</h2>
            <p className="text-[#a0a0c0] max-w-2xl mx-auto">Replace a dozen fragmented tools with one cohesive workspace designed specifically for development teams and agencies.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-[#13131e]/60 backdrop-blur-sm border border-white/[0.05] p-8 rounded-3xl hover:border-[#6c63ff]/30 transition-colors group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#6c63ff]/10 blur-[40px] -z-10 group-hover:bg-[#6c63ff]/20 transition-colors" />
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6c63ff] to-[#8b5cf6] flex items-center justify-center mb-6">
                <Layout size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 font-display">Intuitive Kanban</h3>
              <p className="text-[#606080] leading-relaxed">Organize tasks effortlessly with drag-and-drop boards, rich text editing, and real-time multiplayer updates.</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-[#13131e]/60 backdrop-blur-sm border border-white/[0.05] p-8 rounded-3xl hover:border-[#38bdf8]/30 transition-colors group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#38bdf8]/10 blur-[40px] -z-10 group-hover:bg-[#38bdf8]/20 transition-colors" />
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#34d399] flex items-center justify-center mb-6">
                <Sparkles size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 font-display">AI Co-pilot</h3>
              <p className="text-[#606080] leading-relaxed">Let AI break down epics into sub-tasks, explain bugs, and generate documentation instantly from your dashboard.</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-[#13131e]/60 backdrop-blur-sm border border-white/[0.05] p-8 rounded-3xl hover:border-[#f472b6]/30 transition-colors group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#f472b6]/10 blur-[40px] -z-10 group-hover:bg-[#f472b6]/20 transition-colors" />
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f472b6] to-[#fbbf24] flex items-center justify-center mb-6">
                <Zap size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 font-display">Time & Invoicing</h3>
              <p className="text-[#606080] leading-relaxed">Track hours automatically, generate beautiful PDF invoices, and manage clients in a single unified system.</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-5xl mx-auto mt-40 text-center bg-gradient-to-br from-[#13131e] to-[#0a0a10] border border-white/[0.08] rounded-3xl p-12 md:p-20 relative overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#6c63ff]/20 rounded-full blur-[100px] pointer-events-none" />
          <h2 className="text-4xl md:text-5xl font-bold font-display mb-6">Ready to elevate your workflow?</h2>
          <p className="text-[#a0a0c0] text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of modern teams building better products with PulseDesk.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/auth/register"
              className="px-8 py-4 bg-white text-[#050508] rounded-xl font-bold hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              Get started for free
              <ArrowRight size={18} />
            </Link>
          </div>
          
          <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-[#606080]">
            <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-[#34d399]" /> No credit card required</div>
            <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-[#34d399]" /> 14-day free trial</div>
            <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-[#34d399]" /> Cancel anytime</div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-white/[0.05] py-12 text-center text-[#606080] text-sm">
        <p>© {new Date().getFullYear()} PulseDesk. All rights reserved.</p>
      </footer>
    </div>
  );
}
