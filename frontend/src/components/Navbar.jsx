import { Activity, ArrowRight, BrainCircuit, CandlestickChart, Newspaper, ShieldCheck, Trophy } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

const appLinks = [
  { label: 'Dashboard', to: '/dashboard', icon: CandlestickChart },
  { label: 'Rankings', to: '/rankings', icon: Trophy },
  { label: 'Sentiment', to: '/sentiment', icon: Newspaper },
];

const landingLinks = [
  { label: 'Platform', href: '#platform' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'Trust', href: '#trust' },
];

function Navbar({ variant = 'app' }) {
  const isLanding = variant === 'landing';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-accent/25 bg-accent/12 text-accent shadow-glow">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-lg font-bold tracking-wide text-white">MarketMind</div>
            <div className="text-xs uppercase tracking-[0.24em] text-muted">AI Stock Intelligence</div>
          </div>
        </Link>

        {isLanding ? (
          <nav className="hidden items-center gap-3 md:flex">
            {landingLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="rounded-full border border-transparent px-4 py-2 text-sm text-slate-300 transition hover:border-white/10 hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent px-4 py-2 font-semibold text-slate-950 transition hover:scale-[1.02]"
            >
              Launch Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        ) : (
          <nav className="hidden items-center gap-3 md:flex">
            {appLinks.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={label}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                    isActive
                      ? 'border-accent/35 bg-accent/12 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-muted lg:flex">
          {isLanding ? <ShieldCheck className="h-4 w-4 text-accent" /> : <Activity className="h-4 w-4 text-accent" />}
          {isLanding ? 'Institutional-grade experience' : 'Multi-source market pipeline'}
        </div>
      </div>
    </header>
  );
}

export default Navbar;