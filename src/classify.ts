import { DEFAULT_PATTERNS, countMatches } from "./patterns.js";
import type { Label, PatternSet } from "./patterns.js";

export interface ClassifyOptions {
  patterns?: PatternSet;
}

export interface Classification {
  label: Label;
  confidence: number;
  hits: Record<Label, number>;
}

/**
 * Classify owner intent from a text utterance.
 *
 * Precedence rules:
 *   1. Exploration markers ("maybe", "what if") dominate when present —
 *      they signal non-commitment even if directive verbs appear.
 *   2. Constraint markers ("must not", "cannot") dominate over directive
 *      when present — negation inverts directive intent.
 *   3. Question marks dominate over directive when directive count is low.
 *   4. Otherwise, the category with the most pattern matches wins.
 *   5. Fallback: exploration at low confidence.
 *
 * Behavior mirrors GroundTruth-KB's `_classify_intent` in
 * `src/groundtruth_kb/intake.py` — ported for parity and regression-tested
 * against the same utterance set.
 */
export function classify(text: string, options: ClassifyOptions = {}): Classification {
  const patterns = options.patterns ?? DEFAULT_PATTERNS;

  const hits: Record<Label, number> = {
    exploration: countMatches(text, patterns.exploration),
    constraint: countMatches(text, patterns.constraint),
    directive: countMatches(text, patterns.directive),
    preference: countMatches(text, patterns.preference),
    question: countMatches(text, patterns.question),
  };

  if (hits.exploration >= 1) {
    return { label: "exploration", confidence: hits.exploration >= 2 ? 0.4 : 0.3, hits };
  }
  if (hits.constraint >= 1) {
    return { label: "constraint", confidence: hits.constraint >= 2 ? 0.9 : 0.7, hits };
  }
  if (hits.question >= 1 && hits.directive <= hits.question) {
    return { label: "question", confidence: hits.question >= 2 ? 0.9 : 0.7, hits };
  }
  if (hits.directive >= 3) return { label: "directive", confidence: 0.9, hits };
  if (hits.directive === 2) return { label: "directive", confidence: 0.85, hits };
  if (hits.directive === 1) return { label: "directive", confidence: 0.7, hits };
  if (hits.preference >= 2) return { label: "preference", confidence: 0.9, hits };
  if (hits.preference === 1) return { label: "preference", confidence: 0.7, hits };

  return { label: "exploration", confidence: 0.3, hits };
}
