function LoadingState({ label = 'Loading MarketMind signals...' }) {
  return (
    <div className="glass-panel rounded-[2rem] border border-white/10 p-8">
      <div className="animate-pulse space-y-5">
        <div className="h-5 w-40 rounded-full bg-white/10" />
        <div className="h-16 rounded-3xl bg-white/5" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-32 rounded-3xl bg-white/5" />
          <div className="h-32 rounded-3xl bg-white/5" />
          <div className="h-32 rounded-3xl bg-white/5" />
        </div>
        <div className="text-sm text-muted">{label}</div>
      </div>
    </div>
  );
}

export default LoadingState;