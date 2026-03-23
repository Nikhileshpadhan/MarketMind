import { motion } from 'framer-motion';
import { ArrowRight, Bot, ChartNoAxesCombined, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const highlights = [
  'Prediction pipeline with multi-source market data fallback',
  'AI-generated summaries and decision framing',
  'Professional dashboard built for fast signal review',
];

const pillars = [
  {
    icon: ChartNoAxesCombined,
    title: 'Forecasting Engine',
    text: 'Hybrid modeling combines technical structure, adaptive sequence forecasting, and confidence scoring into one decision layer.',
  },
  {
    icon: Bot,
    title: 'Narrative Intelligence',
    text: 'Raw numbers become concise, analyst-style summaries so users can interpret direction, risk, and conviction quickly.',
  },
  {
    icon: ShieldCheck,
    title: 'Operational Clarity',
    text: 'A focused interface keeps the workflow clean: search, evaluate, compare, and act without visual noise.',
  },
];

function HeroSection() {
  return (
    <div className="px-6 pb-20 pt-10 lg:px-8 lg:pb-28">
      <section id="platform" className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] px-8 py-10 shadow-glow lg:px-12 lg:py-14">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,245,160,0.16),transparent_26%),radial-gradient(circle_at_85%_20%,rgba(56,189,248,0.14),transparent_22%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-4 py-2 text-sm text-accent"
            >
              <Sparkles className="h-4 w-4" />
              AI-powered stock intelligence
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="mt-6 max-w-4xl font-display text-5xl font-bold leading-tight text-white md:text-6xl"
            >
              A cleaner way to turn market data into
              <span className="block bg-gradient-to-r from-accent via-emerald-300 to-sky-400 bg-clip-text text-transparent">
                actionable conviction.
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14 }}
              className="mt-6 max-w-2xl text-lg leading-8 text-slate-300"
            >
              MarketMind is a modern stock intelligence platform for evaluating probable price direction, confidence, and narrative context from one professional interface.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-10 flex flex-col gap-4 sm:flex-row"
            >
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-slate-950 transition hover:scale-[1.02]"
              >
                Launch Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#workflow"
                className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 font-semibold text-white transition hover:border-accent/30 hover:bg-white/10"
              >
                Explore Workflow
              </a>
            </motion.div>
            <div className="mt-10 space-y-3">
              {highlights.map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.12 }}
            className="relative"
          >
            <div className="glass-panel rounded-[2rem] border border-white/12 p-6">
              <div className="rounded-[1.6rem] border border-white/10 bg-slate-950/45 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-muted">Forecast snapshot</div>
                    <div className="mt-1 font-display text-2xl font-bold text-white">AAPL</div>
                  </div>
                  <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
                    Bullish setup
                  </div>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <div className="text-sm text-muted">Current price</div>
                    <div className="mt-2 text-3xl font-bold text-white">$180.12</div>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <div className="text-sm text-muted">Predicted price</div>
                    <div className="mt-2 text-3xl font-bold text-accent">$184.76</div>
                  </div>
                </div>
                <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-sm text-muted">Confidence</div>
                      <div className="mt-2 text-2xl font-bold text-white">78%</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted">AI posture</div>
                      <div className="mt-2 text-lg font-semibold text-sky-300">Hold / Accumulate</div>
                    </div>
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-white/5">
                    <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-accent to-sky-400" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="workflow" className="mx-auto mt-12 grid max-w-7xl gap-5 lg:grid-cols-3">
        {pillars.map(({ icon: Icon, title, text }) => (
          <div key={title} className="glass-panel rounded-[2rem] border border-white/10 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/20 bg-accent/10 text-accent">
              <Icon className="h-5 w-5" />
            </div>
            <div className="mt-5 font-display text-2xl font-semibold text-white">{title}</div>
            <p className="mt-3 text-sm leading-7 text-slate-300">{text}</p>
          </div>
        ))}
      </section>

      <section id="trust" className="mx-auto mt-12 max-w-7xl rounded-[2rem] border border-white/10 bg-white/[0.03] p-8">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <div className="text-sm uppercase tracking-[0.28em] text-accent">Why It Feels Better</div>
            <h2 className="mt-3 font-display text-3xl font-bold text-white">Designed for signal review, not dashboard clutter.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-3xl font-bold text-white">100+</div>
              <div className="mt-2 text-sm text-slate-400">Tracked symbols</div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-3xl font-bold text-white">3x</div>
              <div className="mt-2 text-sm text-slate-400">Cleaner workflow views</div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-3xl font-bold text-white">1</div>
              <div className="mt-2 text-sm text-slate-400">Primary decision surface</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HeroSection;