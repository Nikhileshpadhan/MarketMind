import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function PredictionChart({ history = [], predictionSeries = [] }) {
  const historical = history.map((point) => ({
    date: point.date,
    historical: point.close,
    predicted: null,
  }));

  const projected = predictionSeries.map((point) => ({
    date: point.date,
    historical: null,
    predicted: point.value,
  }));

  const combined = [...historical, ...projected];

  return (
    <section className="glass-panel rounded-[2rem] border border-white/10 p-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm text-muted">Historical vs predicted</div>
          <h2 className="mt-2 font-display text-2xl font-bold text-white">Price trajectory</h2>
        </div>
        <div className="flex gap-4 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Historical
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" /> Forecast
          </div>
        </div>
      </div>
      <div className="mt-8 h-[360px] w-full">
        <ResponsiveContainer>
          <LineChart data={combined}>
            <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="4 4" />
            <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 12 }} minTickGap={32} />
            <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{
                background: 'rgba(15, 23, 42, 0.96)',
                borderColor: 'rgba(148, 163, 184, 0.12)',
                borderRadius: '18px',
              }}
            />
            <Line type="monotone" dataKey="historical" stroke="#38BDF8" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="predicted" stroke="#00F5A0" strokeWidth={3} dot={false} strokeDasharray="8 6" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default PredictionChart;