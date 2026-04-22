import { describe, expect, test } from "bun:test";
import { classify } from "../src/classify.js";
import corpus from "./golden/corpus.json" with { type: "json" };

interface GoldenCase {
  text: string;
  label: string;
  min_confidence: number;
}

describe("golden corpus", () => {
  const cases = corpus as GoldenCase[];

  test(`corpus size >= 40 utterances`, () => {
    expect(cases.length).toBeGreaterThanOrEqual(40);
  });

  test("every utterance matches its expected label and confidence floor", () => {
    const failures: string[] = [];
    for (const c of cases) {
      const r = classify(c.text);
      if (r.label !== c.label) {
        failures.push(
          `LABEL  expected=${c.label} got=${r.label}  |  "${c.text}"  |  hits=${JSON.stringify(r.hits)}`,
        );
        continue;
      }
      if (r.confidence < c.min_confidence) {
        failures.push(
          `CONF   expected>=${c.min_confidence} got=${r.confidence}  |  "${c.text}"  |  label=${r.label}`,
        );
      }
    }
    if (failures.length > 0) {
      throw new Error(`\n${failures.length} golden failures:\n  ` + failures.join("\n  "));
    }
  });

  for (const label of ["directive", "constraint", "question", "preference", "exploration"] as const) {
    test(`label coverage: ${label}`, () => {
      const count = cases.filter((c) => c.label === label).length;
      expect(count).toBeGreaterThanOrEqual(3);
    });
  }
});
