import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSearchFilters } from "../../src/hooks/useSearchFilters";

/**
 * Covers the local search-filter state machine so toggles, clearing, and query resets stay reliable.
 */
describe("useSearchFilters", () => {
  it("toggles artists and genres and exposes hasSelection + filterInput", () => {
    const { result } = renderHook(() => useSearchFilters("lofi"));

    act(() => {
      result.current.toggleArtist("Adele");
      result.current.toggleGenre("Pop");
    });

    expect(result.current.selectedArtists).toEqual(["Adele"]);
    expect(result.current.selectedGenres).toEqual(["Pop"]);
    expect(result.current.hasSelection).toBe(true);
    expect(result.current.filterInput).toEqual({
      search: "lofi",
      artists: ["Adele"],
      genres: ["Pop"],
    });

    act(() => {
      result.current.clearAll();
    });

    expect(result.current.selectedArtists).toEqual([]);
    expect(result.current.selectedGenres).toEqual([]);
    expect(result.current.hasSelection).toBe(false);
  });

  it("resets selections whenever the search query changes", () => {
    const { result, rerender } = renderHook(({ query }) => useSearchFilters(query), {
      initialProps: { query: "lofi" },
    });

    act(() => {
      result.current.toggleArtist("Lana Del Rey");
      result.current.toggleGenre("Indie");
    });

    expect(result.current.selectedArtists).toEqual(["Lana Del Rey"]);

    rerender({ query: "ambient" }); // new query should wipe filters

    expect(result.current.selectedArtists).toEqual([]);
    expect(result.current.selectedGenres).toEqual([]);
    expect(result.current.filterInput).toEqual({ search: "ambient" });
  });

  it("matches snapshot of search filters state", () => {
    const { result } = renderHook(() => useSearchFilters("test"));
    act(() => {
      result.current.toggleArtist("Adele");
    });
    expect(result.current).toMatchSnapshot();
  });
});
