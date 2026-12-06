import { z } from "zod";

export const MAX_ITEMS = 8;
export const IMPACTS = [0.25, 0.5, 1, 2, 3] as const;

export interface RiceItem {
  id: string;
  name: string;
  /** People reached per quarter, at least 0. */
  reach: number;
  /** One of IMPACTS: 0.25 minimal, 0.5 low, 1 medium, 2 high, 3 massive. */
  impact: number;
  /** 0-100, percent. */
  confidence: number;
  /** Person-months, above 0. */
  effort: number;
}

export function riceScore(i: RiceItem): number {
  const { reach, impact, confidence, effort } = i;
  if (![reach, impact, confidence, effort].every((n) => Number.isFinite(n) && n >= 0)) return 0;
  if (effort <= 0) return 0;
  return (reach * impact * (confidence / 100)) / effort;
}

export function rankItems(items: RiceItem[]): (RiceItem & { score: number; rank: number })[] {
  return items
    .map((item, index) => ({ item, index, score: riceScore(item) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ item, score }, i) => ({ ...item, score, rank: i + 1 }));
}

const itemSchema = z.object({
  id: z.string().max(64),
  name: z.string().max(80),
  reach: z.number().finite().min(0),
  impact: z.number().refine((n) => (IMPACTS as readonly number[]).includes(n)),
  confidence: z.number().finite().min(0).max(100),
  effort: z.number().finite().min(0),
});

/** Validates a scenario read back from the database: stored data is never trusted as typed. */
export function parseScenario(raw: unknown): RiceItem[] | null {
  const parsed = z.array(itemSchema).max(MAX_ITEMS).safeParse(raw);
  return parsed.success ? parsed.data : null;
}
