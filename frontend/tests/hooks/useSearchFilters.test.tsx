import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSearchFilters } from "@/hooks/useSearchFilters";

/**
 * Comprehensive test suite for useSearchFilters covering:
 * - Happy paths: normal filter operations, toggles, clearing
 * - Error paths: invalid inputs, edge cases
 * - Edge cases: rapid toggles, special characters, empty queries
 */
describe("useSearchFilters", () => {
  describe("Happy paths", () => {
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

    it("provides all required properties and functions", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      expect(result.current).toHaveProperty("selectedArtists");
      expect(result.current).toHaveProperty("selectedGenres");
      expect(result.current).toHaveProperty("toggleArtist");
      expect(result.current).toHaveProperty("toggleGenre");
      expect(result.current).toHaveProperty("clearAll");
      expect(result.current).toHaveProperty("hasSelection");
      expect(result.current).toHaveProperty("filterInput");
      expect(typeof result.current.toggleArtist).toBe("function");
      expect(typeof result.current.toggleGenre).toBe("function");
      expect(typeof result.current.clearAll).toBe("function");
      expect(Array.isArray(result.current.selectedArtists)).toBe(true);
      expect(Array.isArray(result.current.selectedGenres)).toBe(true);
    });

    it("initializes with empty selections", () => {
      const { result } = renderHook(() => useSearchFilters("query"));

      expect(result.current.selectedArtists).toEqual([]);
      expect(result.current.selectedGenres).toEqual([]);
      expect(result.current.hasSelection).toBe(false);
      expect(result.current.filterInput).toEqual({ search: "query" });
    });

    it("includes search query in filterInput", () => {
      const { result } = renderHook(() => useSearchFilters("lofi beats"));

      expect(result.current.filterInput.search).toBe("lofi beats");
    });

    it("includes selected artists in filterInput when present", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleArtist("Adele");
        result.current.toggleArtist("Lana Del Rey");
      });

      expect(result.current.filterInput.artists).toEqual(["Adele", "Lana Del Rey"]);
    });

    it("includes selected genres in filterInput when present", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleGenre("Pop");
        result.current.toggleGenre("Indie");
      });

      expect(result.current.filterInput.genres).toEqual(["Pop", "Indie"]);
    });

    it("removes artist when toggled again", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleArtist("Adele");
      });
      expect(result.current.selectedArtists).toEqual(["Adele"]);

      act(() => {
        result.current.toggleArtist("Adele");
      });
      expect(result.current.selectedArtists).toEqual([]);
    });

    it("removes genre when toggled again", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleGenre("Pop");
      });
      expect(result.current.selectedGenres).toEqual(["Pop"]);

      act(() => {
        result.current.toggleGenre("Pop");
      });
      expect(result.current.selectedGenres).toEqual([]);
    });
  });

  describe("Error paths", () => {
    it("handles empty search query", () => {
      const { result } = renderHook(() => useSearchFilters(""));

      expect(result.current.filterInput.search).toBeUndefined();
      expect(result.current.selectedArtists).toEqual([]);
      expect(result.current.selectedGenres).toEqual([]);
    });

    it("handles whitespace-only search query", () => {
      const { result } = renderHook(() => useSearchFilters("   "));

      // Hook preserves whitespace, but it will be filtered out when used
      expect(result.current.filterInput.search).toBe("   ");
    });
  });

  describe("Edge cases", () => {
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

    it("handles rapid toggle operations", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleArtist("Adele");
        result.current.toggleArtist("Adele");
        result.current.toggleArtist("Adele");
        result.current.toggleGenre("Pop");
        result.current.toggleGenre("Pop");
      });

      expect(result.current.selectedArtists).toEqual(["Adele"]);
      expect(result.current.selectedGenres).toEqual([]);
    });

    it("handles multiple artists and genres", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleArtist("Adele");
        result.current.toggleArtist("Lana Del Rey");
        result.current.toggleArtist("Taylor Swift");
        result.current.toggleGenre("Pop");
        result.current.toggleGenre("Indie");
      });

      expect(result.current.selectedArtists).toHaveLength(3);
      expect(result.current.selectedGenres).toHaveLength(2);
      expect(result.current.hasSelection).toBe(true);
    });

    it("handles special characters in artist names", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleArtist("Artist & Co.");
        result.current.toggleArtist("Band < > \" '");
      });

      expect(result.current.selectedArtists).toContain("Artist & Co.");
      expect(result.current.selectedArtists).toContain("Band < > \" '");
    });

    it("handles special characters in genre names", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleGenre("Rock & Roll");
        result.current.toggleGenre("R&B");
      });

      expect(result.current.selectedGenres).toContain("Rock & Roll");
      expect(result.current.selectedGenres).toContain("R&B");
    });

    it("handles unicode characters in selections", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleArtist("アーティスト");
        result.current.toggleGenre("中文");
      });

      expect(result.current.selectedArtists).toContain("アーティスト");
      expect(result.current.selectedGenres).toContain("中文");
    });

    it("handles very long search queries", () => {
      const longQuery = "a".repeat(1000);
      const { result } = renderHook(() => useSearchFilters(longQuery));

      expect(result.current.filterInput.search).toBe(longQuery);
    });

    it("handles empty string selections", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.toggleArtist("");
        result.current.toggleGenre("");
      });

      expect(result.current.selectedArtists).toEqual([""]);
      expect(result.current.selectedGenres).toEqual([""]);
    });

    it("handles clearAll when nothing is selected", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      act(() => {
        result.current.clearAll();
      });

      expect(result.current.selectedArtists).toEqual([]);
      expect(result.current.selectedGenres).toEqual([]);
      expect(result.current.hasSelection).toBe(false);
    });

    it("handles query change to same value", () => {
      const { result, rerender } = renderHook(({ query }) => useSearchFilters(query), {
        initialProps: { query: "test" },
      });

      act(() => {
        result.current.toggleArtist("Adele");
      });

      expect(result.current.selectedArtists).toEqual(["Adele"]);

      rerender({ query: "test" });

      // React will detect it's the same string reference, so it won't reset
      // This is expected behavior - only actual changes trigger reset
      expect(result.current.selectedArtists).toEqual(["Adele"]);
    });

    it("handles filterInput with only search", () => {
      const { result } = renderHook(() => useSearchFilters("lofi"));

      expect(result.current.filterInput).toEqual({ search: "lofi" });
      expect(result.current.filterInput.artists).toBeUndefined();
      expect(result.current.filterInput.genres).toBeUndefined();
    });

    it("handles filterInput with search and artists", () => {
      const { result } = renderHook(() => useSearchFilters("lofi"));

      act(() => {
        result.current.toggleArtist("Adele");
      });

      expect(result.current.filterInput.search).toBe("lofi");
      expect(result.current.filterInput.artists).toEqual(["Adele"]);
      expect(result.current.filterInput.genres).toBeUndefined();
    });

    it("handles filterInput with search and genres", () => {
      const { result } = renderHook(() => useSearchFilters("lofi"));

      act(() => {
        result.current.toggleGenre("Pop");
      });

      expect(result.current.filterInput.search).toBe("lofi");
      expect(result.current.filterInput.genres).toEqual(["Pop"]);
      expect(result.current.filterInput.artists).toBeUndefined();
    });

    it("handles hasSelection correctly", () => {
      const { result } = renderHook(() => useSearchFilters("test"));

      expect(result.current.hasSelection).toBe(false);

      act(() => {
        result.current.toggleArtist("Adele");
      });
      expect(result.current.hasSelection).toBe(true);

      act(() => {
        result.current.toggleArtist("Adele");
        result.current.toggleGenre("Pop");
      });
      expect(result.current.hasSelection).toBe(true);

      act(() => {
        result.current.toggleGenre("Pop");
      });
      expect(result.current.hasSelection).toBe(false);
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot of search filters state", () => {
      const { result } = renderHook(() => useSearchFilters("test"));
      act(() => {
        result.current.toggleArtist("Adele");
      });
      expect(result.current).toMatchSnapshot();
    });

    it("matches snapshot with empty state", () => {
      const { result } = renderHook(() => useSearchFilters(""));
      expect(result.current).toMatchSnapshot();
    });

    it("matches snapshot with multiple selections", () => {
      const { result } = renderHook(() => useSearchFilters("test"));
      act(() => {
        result.current.toggleArtist("Adele");
        result.current.toggleArtist("Lana Del Rey");
        result.current.toggleGenre("Pop");
        result.current.toggleGenre("Indie");
      });
      expect(result.current).toMatchSnapshot();
    });
  });
});
