import { ArrowDownRight, ArrowUpRight, BadgeCheck, DatabaseZap, Gauge, Wallet } from 'lucide-react';

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value ?? 0);
}

const cardConfig = [
  {
    key: 'current_price',
    label: 'Current price',
    icon: Wallet,
    accent: 'text-sky-300',
  },
  {
    key: 'predicted_price',
    label: 'Predicted price',
    icon: Gauge,
    accent: 'text-accent',
  },
  {
    key: 'confidence',
    label: 'Confidence score',
    icon: BadgeCheck,
    accent: 'text-emerald-300',
    formatter: (value) => `${Math.round((value ?? 0) * 100)}%`,
  },
];

function OverviewCards({ prediction }) {
  const positive = (prediction?.predicted_price ?? 0) >= (prediction?.current_price ?? 0);
  const TrendIcon = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <section className="grid gap-4 xl:grid-cols-[1.25fr_1fr_1fr_1fr]">
      <div className="glass-panel relative overflow-hidden rounded-[2rem] border border-white/12 p-6 xl:col-span-1">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm text-muted">Ticker overview</div>
            <div className="mt-2 font-display text-3xl font-bold text-white">{prediction.ticker}</div>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              <DatabaseZap className="h-3.5 w-3.5 text-accent" />
              Source: {prediction.data_source}
            </div>
          </div>
          <div className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm ${positive ? 'bg-emerald-400/10 text-emerald-300' : 'bg-rose-400/10 text-rose-300'}`}>
            <TrendIcon className="h-4 w-4" />
            {prediction.trend}
          </div>
        </div>
        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm text-muted">Expected move</div>
          <div className={`mt-2 text-4xl font-bold ${positive ? 'text-accent' : 'text-rose-300'}`}>
            {((prediction.projected_return ?? 0) * 100).toFixed(2)}%
          </div>
          <div className="mt-2 text-sm text-slate-400">Estimated direction into the next trading session</div>
        </div>
      </div>

      {cardConfig.map(({ key, label, icon: Icon, accent, formatter }) => (
        <div key={key} className="glass-panel relative overflow-hidden rounded-[2rem] border border-white/12 p-6">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-35" />
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted">{label}</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
              <Icon className={`h-5 w-5 ${accent}`} />
            </div>
          </div>
          <div className="mt-6 text-3xl font-bold text-white">
            {formatter ? formatter(prediction[key]) : formatCurrency(prediction[key])}
          </div>
          <div className="mt-2 text-sm text-slate-400">Updated from latest market close and multi-provider signal pipeline</div>
        </div>
      ))}
    </section>
  );
}

export default OverviewCards;