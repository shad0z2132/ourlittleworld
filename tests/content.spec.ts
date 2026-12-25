import { test, expect } from "@playwright/test";
import letters from "../lib/letters.json";
import reasons from "../lib/reasons.json";
test("Romanian drafts", () => {
  expect(letters).toHaveLength(15);
  expect(reasons).toHaveLength(365);
  expect(new Set(reasons).size).toBe(365);
  for (const l of letters)
    expect(l.split(/\s+/).length).toBeGreaterThanOrEqual(100);
});
