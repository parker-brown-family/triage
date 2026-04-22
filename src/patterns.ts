/**
 * Default regex pattern catalog for intent classification.
 *
 * Ported from GroundTruth-KB's `intake.py` (_EXPLORATION_PATTERNS through
 * _QUESTION_PATTERNS). Callers may swap in custom pattern sets via the
 * `patterns` option on `classify()`.
 */

export type Label =
  | "directive"
  | "constraint"
  | "question"
  | "preference"
  | "exploration";

export type PatternSet = Readonly<Record<Label, readonly RegExp[]>>;

export const DEFAULT_PATTERNS: PatternSet = {
  exploration: [
    /\b(maybe|perhaps|possibly)\b/i,
    /\b(what\s+if|wondering|could\s+we|might\s+we)\b/i,
    /\b(consider|explore|brainstorm|hypothetical)\b/i,
    /\b(think\s+about|thinking\s+about|just\s+something)\b/i,
  ],
  constraint: [
    /\b(cannot|must\s+not|shall\s+not|should\s+not|may\s+not)\b/i,
    /\b(prohibited|forbidden|disallowed|banned)\b/i,
    /\b(limited\s+to|no\s+more\s+than|at\s+most|no\s+less\s+than|at\s+least)\b/i,
    /\b(maximum|minimum|cap(?:ped)?\s+at|within|exceed)\b/i,
  ],
  directive: [
    /\b(must|shall|should)\b/i,
    /\b(require[sd]?|need[s]?\s+to|has\s+to|have\s+to)\b/i,
    /\b(implement|add|create|build|ensure|enforce|validate)\b/i,
    /^\s*\d+[\.\)]\s/m,
  ],
  preference: [
    /\b(prefer|would\s+like|it\s+would\s+be\s+nice|ideally)\b/i,
    /\b(rather|favor|lean\s+toward|nice\s+to\s+have)\b/i,
  ],
  question: [
    /\?/,
    /\b(how\s+do|how\s+does|what\s+is|what\s+are|why\s+does|is\s+there)\b/i,
    /\b(can\s+we|could\s+you|would\s+you\s+mind)\b/i,
  ],
};

/**
 * Count total match occurrences across all patterns in a category.
 * Uses a global variant of each regex so multiple hits in a single
 * utterance are all counted, not just the first.
 */
export function countMatches(text: string, patterns: readonly RegExp[]): number {
  let total = 0;
  for (const p of patterns) {
    const flags = p.flags.includes("g") ? p.flags : p.flags + "g";
    const global = new RegExp(p.source, flags);
    const matches = text.match(global);
    if (matches) total += matches.length;
  }
  return total;
}
