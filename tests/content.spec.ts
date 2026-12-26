import { test, expect } from "@playwright/test";
import letters from "../lib/letters.json";
import reasons from "../lib/reasons.json";
test("Romanian drafts", () => {
  expect(letters).toHaveLength(15);
  expect(reasons).toHaveLength(365);
  expect(new Set(reasons).size).toBe(365);
  for (const letter of letters) {
    expect(letter).toMatch(/\*\*[^*]+\*\*/);
    expect(letter).toMatch(/\n\n[^\n]+\nGabriel\.(?: ❤️)?$/);
  }
});
