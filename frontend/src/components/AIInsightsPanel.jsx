import { BadgeInfo, Bot, CircleAlert, Sparkles } from 'lucide-react';

function AIInsightsPanel({ summary }) {
  return (
    <section className="glass-panel rounded-[2rem] border border-white/12 p-6" id="signals">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-accent/20 bg-accent/10 p-3 text-accent">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm uppercase tracking-[0.22em] text-muted">AI Intelligence Brief</div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">Signal Summary</h2>
          </div>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
          Structured analyst view
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Sparkles className="h-4 w-4" /> Executive Summary
          </div>
          <p className="mt-4 text-[15px] leading-7 text-slate-200">{summary.summary}</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-2 text-sm font-medium text-sky-300">
              <BadgeInfo className="h-4 w-4" /> Key Signals
            </div>
            <ul className="mt-4 space-y-3">
              {summary.insights.map((insight, index) => (
                <li key={insight} className="flex gap-3 rounded-2xl border border-white/6 bg-slate-950/35 px-4 py-3 text-sm leading-6 text-slate-200">
                  <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">
                    {index + 1}
                  </span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-2 text-sm font-medium text-amber-300">
              <CircleAlert className="h-4 w-4" /> Recommendation
            </div>
            <div className="mt-5 rounded-2xl border border-white/8 bg-slate-950/35 p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-muted">Action stance</div>
              <div className="mt-2 text-3xl font-bold text-white">{summary.recommendation}</div>
            </div>
            <div className="mt-4 text-sm leading-7 text-slate-300">{summary.rationale}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AIInsightsPanel;