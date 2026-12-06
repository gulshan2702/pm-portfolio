"use client";

import { useEffect, useMemo, useState } from "react";
import { IMPACTS, MAX_ITEMS, parseScenario, rankItems, type RiceItem } from "@/lib/rice";
import { getSupabase } from "@/lib/supabase";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IMPACT_LABEL: Record<number, string> = { 0.25: "Minimal", 0.5: "Low", 1: "Medium", 2: "High", 3: "Massive" };

const SAMPLE: RiceItem[] = [
  { id: "s1", name: "Search", reach: 4000, impact: 2, confidence: 80, effort: 3 },
  { id: "s2", name: "Reminders", reach: 2500, impact: 1, confidence: 90, effort: 2 },
  { id: "s3", name: "Templates", reach: 800, impact: 1, confidence: 50, effort: 4 },
];

const field = "mt-1 block min-h-11 w-full rounded-lg border border-line bg-paper px-2.5 py-1.5";
const num = (v: number) => (Number.isFinite(v) ? v : "");
const newId = () => Math.random().toString(36).slice(2, 10);

export function RiceTool() {
  const [items, setItems] = useState<RiceItem[]>(SAMPLE);
  const [notFound, setNotFound] = useState(false);
  const [share, setShare] = useState<{ kind: "idle" | "saving" | "error" } | { kind: "done"; url: string }>({ kind: "idle" });
  const [copied, setCopied] = useState(false);

  // Load a shared scenario from ?s=<uuid>. Anything unexpected falls back to the empty state.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("s");
    if (id === null) return;
    if (!UUID.test(id)) return void setNotFound(true);
    Promise.resolve(getSupabase().rpc("get_rice_scenario", { p_id: id }))
      .then(({ data, error }) => {
        const parsed = error ? null : parseScenario(data);
        if (parsed && parsed.length > 0) setItems(parsed);
        else setNotFound(true);
      })
      .catch(() => setNotFound(true));
  }, []);

  const ranked = useMemo(() => rankItems(items), [items]);
  const top = Math.max(1, ...ranked.map((r) => r.score));

  const update = (id: string, patch: Partial<RiceItem>) => {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    setShare({ kind: "idle" });
  };

  async function save() {
    setShare({ kind: "saving" });
    const id = crypto.randomUUID();
    try {
      const { error } = await getSupabase().from("rice_scenarios").insert({ id, items });
      if (error) throw error;
      setShare({ kind: "done", url: `${window.location.origin}/playground?s=${id}` });
      fetch("/api/event", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path: "/playground", event: "rice_save" }),
      }).catch(() => {});
    } catch {
      setShare({ kind: "error" });
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div>
        {notFound && (
          <p role="status" className="mb-4 rounded-lg bg-[var(--sticky-yellow)] px-3 py-2 text-sm font-semibold">
            That scenario wasn&apos;t found. Start a new one below.
          </p>
        )}
        <ul className="space-y-4">
          {items.map((it, n) => (
            <li key={it.id} className="rounded-xl border border-line bg-paper p-4">
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <label htmlFor={`name-${it.id}`} className="text-sm font-semibold">Idea {n + 1}</label>
                  <input
                    id={`name-${it.id}`}
                    value={it.name}
                    maxLength={80}
                    onChange={(e) => update(it.id, { name: e.target.value })}
                    className={field}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setItems((xs) => xs.filter((x) => x.id !== it.id));
                    setShare({ kind: "idle" });
                  }}
                  aria-label={`Remove ${it.name || `idea ${n + 1}`}`}
                  className="min-h-11 min-w-11 rounded-lg border border-line font-semibold hover:border-blue"
                >
                  ×
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label htmlFor={`reach-${it.id}`} className="text-sm">Reach per quarter</label>
                  <input id={`reach-${it.id}`} type="number" min={0} value={num(it.reach)}
                    onChange={(e) => update(it.id, { reach: e.target.valueAsNumber })} className={field} />
                </div>
                <div>
                  <label htmlFor={`impact-${it.id}`} className="text-sm">Impact</label>
                  <select id={`impact-${it.id}`} value={it.impact}
                    onChange={(e) => update(it.id, { impact: Number(e.target.value) })} className={field}>
                    {IMPACTS.map((v) => <option key={v} value={v}>{IMPACT_LABEL[v]} ({v})</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor={`conf-${it.id}`} className="text-sm">Confidence %</label>
                  <input id={`conf-${it.id}`} type="number" min={0} max={100} value={num(it.confidence)}
                    onChange={(e) => update(it.id, { confidence: e.target.valueAsNumber })} className={field} />
                </div>
                <div>
                  <label htmlFor={`effort-${it.id}`} className="text-sm">Effort, person-months</label>
                  <input id={`effort-${it.id}`} type="number" min={0} step="0.5" value={num(it.effort)}
                    onChange={(e) => update(it.id, { effort: e.target.valueAsNumber })} className={field} />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          disabled={items.length >= MAX_ITEMS}
          onClick={() => setItems((xs) => [...xs, { id: newId(), name: "", reach: 1000, impact: 1, confidence: 80, effort: 2 }])}
          className="mt-4 min-h-11 rounded-lg border border-line bg-paper px-4 font-semibold hover:border-blue disabled:opacity-50"
        >
          {items.length >= MAX_ITEMS ? `Limit of ${MAX_ITEMS} ideas reached` : "Add an idea"}
        </button>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <h2 className="text-2xl">Ranking</h2>
        {ranked.length === 0 ? (
          <p className="mt-3 text-ink-soft">Add an idea to see it ranked.</p>
        ) : (
          <ol className="mt-3 space-y-3" aria-live="polite">
            {ranked.map((r) => (
              <li key={r.id}>
                <div className="flex justify-between gap-3 text-sm font-semibold">
                  <span>{r.rank}. {r.name || "Untitled idea"}</span>
                  <span>{Math.round(r.score).toLocaleString("en-US")}</span>
                </div>
                <div className="mt-1 h-2 rounded bg-[#e6ecff]">
                  <div className="h-2 rounded bg-blue" style={{ width: `${(r.score / top) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        )}

        <button
          type="button"
          onClick={save}
          disabled={items.length === 0 || share.kind === "saving"}
          className="mt-5 min-h-11 w-full rounded-lg bg-blue px-4 font-semibold text-white disabled:opacity-60"
        >
          {share.kind === "saving" ? "Saving…" : "Save and share"}
        </button>
        {share.kind === "error" && (
          <p role="alert" className="mt-2 text-sm font-semibold text-[#b42318]">
            Could not save. Check your connection and try again.
          </p>
        )}
        {share.kind === "done" && (
          <div role="status" className="mt-3">
            <label htmlFor="share-url" className="text-sm font-semibold">Link to this ranking</label>
            <input id="share-url" readOnly value={share.url} onFocus={(e) => e.currentTarget.select()} className={field} />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(share.url).then(() => setCopied(true)).catch(() => {})}
              className="mt-2 min-h-11 font-semibold text-blue underline"
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        )}

        <details className="mt-6 rounded-xl border border-line bg-paper p-4 text-sm">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold">When RICE helps, and when it misleads</summary>
          <p className="mt-2">
            Score = reach × impact × confidence ÷ effort. It helps when you must compare many ideas
            fast and the team disagrees about gut feel: it makes the assumptions visible.
          </p>
          <p className="mt-2">
            It misleads when the inputs are guesses presented as facts, when reach is
            incomparable across ideas (new users versus existing ones), or when a strategic bet has
            low reach today. Treat the ranking as a conversation starter, then challenge the
            highest-scoring idea&apos;s confidence.
          </p>
        </details>
      </aside>
    </div>
  );
}
