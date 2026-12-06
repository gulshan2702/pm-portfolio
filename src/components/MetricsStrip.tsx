import type { Metric } from "@/lib/content";

export function MetricsStrip({ metrics }: { metrics: Metric[] }) {
  if (metrics.length === 0) return null;
  return (
    <dl className="my-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {metrics.map((m) => (
        <div key={m.label} className="rounded-xl border border-line bg-board px-4 py-3">
          <dt className="text-sm text-ink-soft">{m.label}</dt>
          <dd className="font-display text-3xl font-extrabold tracking-tight">{m.value}</dd>
        </div>
      ))}
    </dl>
  );
}
