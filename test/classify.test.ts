import { describe, expect, test } from "bun:test";
import { classify } from "../src/classify.js";

describe("directive", () => {
  test("single must", () => {
    const r = classify("We must add rate limiting.");
    expect(r.label).toBe("directive");
    expect(r.confidence).toBeGreaterThanOrEqual(0.7);
  });
  test("triple hit high confidence", () => {
    const r = classify("Implement, enforce, and validate the input schema.");
    expect(r.label).toBe("directive");
    expect(r.confidence).toBe(0.9);
  });
  test("numbered list triggers directive", () => {
    const r = classify("1. Add auth\n2. Add logging");
    expect(r.label).toBe("directive");
  });
});

describe("constraint", () => {
  test("cannot inverts directive", () => {
    const r = classify("The API cannot accept unauthenticated requests.");
    expect(r.label).toBe("constraint");
  });
  test("at most triggers constraint", () => {
    const r = classify("Responses limited to at most 1MB.");
    expect(r.label).toBe("constraint");
  });
  test("two hits raise confidence", () => {
    const r = classify("Users cannot upload. Uploads are prohibited.");
    expect(r.label).toBe("constraint");
    expect(r.confidence).toBe(0.9);
  });
});

describe("question", () => {
  test("question mark + weak directive", () => {
    const r = classify("How do we handle retries?");
    expect(r.label).toBe("question");
  });
  test("directive beats single question when directive count higher", () => {
    const r = classify("Implement retries, add backoff, enforce timeout. Clear?");
    expect(r.label).toBe("directive");
  });
});

describe("preference", () => {
  test("would like", () => {
    const r = classify("I would like the dashboard to refresh every minute.");
    expect(r.label).toBe("preference");
  });
  test("nice to have doubled", () => {
    const r = classify("Nice to have: dark mode. Ideally we ship it with v2.");
    expect(r.label).toBe("preference");
    expect(r.confidence).toBe(0.9);
  });
});

describe("exploration", () => {
  test("maybe dominates directive", () => {
    const r = classify("Maybe we should cache this on the edge.");
    expect(r.label).toBe("exploration");
  });
  test("what if", () => {
    const r = classify("What if the client disconnects mid-upload?");
    expect(r.label).toBe("exploration");
  });
  test("default fallback on empty-ish", () => {
    const r = classify("The sky is blue.");
    expect(r.label).toBe("exploration");
    expect(r.confidence).toBe(0.3);
  });
});

describe("hit tallies", () => {
  test("returns all five category counts", () => {
    const r = classify("We must ship fast but cannot break auth.");
    expect(r.hits.directive).toBeGreaterThan(0);
    expect(r.hits.constraint).toBeGreaterThan(0);
    expect(typeof r.hits.question).toBe("number");
    expect(typeof r.hits.preference).toBe("number");
    expect(typeof r.hits.exploration).toBe("number");
  });
});
