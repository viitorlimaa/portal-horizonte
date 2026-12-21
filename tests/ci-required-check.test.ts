import { describe, expect, it } from "vitest";

describe("required CI check test", () => {
  it("intentionally fails to verify merge protection", () => {
    expect(false).toBe(true);
  });
});
