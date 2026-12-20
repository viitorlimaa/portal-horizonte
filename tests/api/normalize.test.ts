import { describe, expect, it } from "vitest";
import {
  activeSorted,
  normalizeDuration,
  normalizeTags,
} from "../../lib/api/normalize";
import type { CoreItem } from "../../lib/api/types";

describe("normalizeTags", () => {
  it("trims tags and removes empty entries", () => {
    expect(normalizeTags(" cultura, música ,, cidade ")).toEqual([
      "cultura",
      "música",
      "cidade",
    ]);
  });
});

describe("normalizeDuration", () => {
  it.each([
    ["01:02:03", "1 h 2 min 3 s"],
    ["02:03", "2 min 3 s"],
    ["invalid", "invalid"],
  ])("normalizes %s", (value, expected) => {
    expect(normalizeDuration(value)).toBe(expected);
  });
});

describe("activeSorted", () => {
  const item = (
    id: number,
    dataPublicacao: string,
    ativo = true,
  ): CoreItem => ({
    id,
    titulo: `Item ${id}`,
    texto: "",
    imagem: "",
    dataPublicacao,
    tags: "",
    link: "",
    ativo,
  });

  it("sorts by publication date and excludes inactive items", () => {
    const items = [
      item(1, "2024-01-01"),
      item(2, "2024-03-01", false),
      item(3, "2024-02-01"),
    ];

    expect(activeSorted(items).map(({ id }) => id)).toEqual([3, 1]);
    expect(items.map(({ id }) => id)).toEqual([1, 2, 3]);
  });
});
