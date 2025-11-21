import { describe, expect, it } from "vitest";

import { buildRelevancePipeline, buildSongSort, normalizeValues } from "../src/utils/search";

describe("search utils", () => {
  it("normalizes single and multiple values with trimming and de-duping", () => {
    const values = normalizeValues(" Pop ", ["Pop", "Rock ", " ", "Pop"]);
    expect(values).toEqual(["Pop", "Rock"]);
  });

  it("returns undefined when no meaningful values are provided", () => {
    const values = normalizeValues("   ", ["", "   "]);
    expect(values).toBeUndefined();
  });

  it("adds skip and limit stages when pagination arguments are provided", () => {
    const pipeline = buildRelevancePipeline({
      songMatch: {},
      first: 2,
      offset: 1,
      searchTerm: "Aurora",
    });

    expect(pipeline.slice(-2)).toEqual([{ $skip: 1 }, { $limit: 2 }]);
  });

  it("omits pagination stages when none are provided", () => {
    const pipeline = buildRelevancePipeline({
      songMatch: {},
      searchTerm: "Aurora",
    });

    const terminalStage = pipeline[pipeline.length - 1];
    expect(terminalStage).toEqual({
      $sort: expect.any(Object),
    });
  });

  it("maps explicit sort fields when using DEFAULT sort mode", () => {
    const sort = buildSongSort({ field: "ARTIST", order: "ASC" }, "DEFAULT");
    expect(sort).toEqual({ artist: 1 });
  });

  it("returns empty sort when sort is not provided", () => {
    const sort = buildSongSort(undefined, "DEFAULT");
    expect(sort).toEqual({});
  });

  it("ignores invalid sort fields", () => {
    // Feed an invalid field name using a safer cast to confirm it gets ignored
    const sort = buildSongSort({ field: "YEAR" as unknown as "ARTIST", order: "ASC" }, "DEFAULT");
    expect(sort).toEqual({});
  });
});
