import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SearchFiltersPanel from "../../src/components/SearchFiltersPanel";
import type { SongFilterOptions } from "../../src/types/SongFilters";

/**
 * Locks down the accordion-based filters so the clear button, toggles,
 * and section expand/collapse behavior remain deterministic.
 */

const baseFilters: SongFilterOptions = {
  artists: [
    { value: "Adele", count: 12 },
    { value: "Lorde", count: 5 },
  ],
  genres: [
    { value: "Pop", count: 20 },
    { value: "Indie", count: 3 },
  ],
};

describe("SearchFiltersPanel", () => {
  it("shows a clear button only when filters are active", () => {
    const onClear = vi.fn();
    const { rerender } = render(
      <SearchFiltersPanel
        filters={baseFilters}
        selectedArtists={[]}
        selectedGenres={[]}
        onToggleArtist={() => {}}
        onToggleGenre={() => {}}
        onClear={onClear}
        hasActiveFilters
        query=""
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /clear/i })); // clears filters
    expect(onClear).toHaveBeenCalledTimes(1);

    rerender(
      <SearchFiltersPanel
        filters={baseFilters}
        selectedArtists={[]}
        selectedGenres={[]}
        onToggleArtist={() => {}}
        onToggleGenre={() => {}}
        onClear={onClear}
        hasActiveFilters={false}
        query=""
      />,
    );

    expect(screen.queryByRole("button", { name: /clear/i })).not.toBeInTheDocument();
  });

  it("allows expanding sections and toggling checkboxes", () => {
    const onToggleArtist = vi.fn();
    const onToggleGenre = vi.fn();
    render(
      <SearchFiltersPanel
        filters={baseFilters}
        selectedArtists={["Adele"]}
        selectedGenres={[]}
        onToggleArtist={onToggleArtist}
        onToggleGenre={onToggleGenre}
        onClear={() => {}}
        hasActiveFilters={false}
        query=""
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /artists/i })); // expand accordion
    fireEvent.click(screen.getByRole("checkbox", { name: /adele/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: /lorde/i }));

    expect(onToggleArtist).toHaveBeenNthCalledWith(1, "Adele");
    expect(onToggleArtist).toHaveBeenNthCalledWith(2, "Lorde");

    fireEvent.click(screen.getByRole("button", { name: /genres/i })); // open genre section
    fireEvent.click(screen.getByRole("checkbox", { name: /pop/i }));

    expect(onToggleGenre).toHaveBeenCalledWith("Pop");
  });

  it("matches snapshot with active filters", () => {
    const { container } = render(
      <SearchFiltersPanel
        filters={baseFilters}
        selectedArtists={["Adele"]}
        selectedGenres={["Pop"]}
        onToggleArtist={() => {}}
        onToggleGenre={() => {}}
        onClear={() => {}}
        hasActiveFilters={true}
        query="test"
      />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it("matches snapshot with no active filters", () => {
    const { container } = render(
      <SearchFiltersPanel
        filters={baseFilters}
        selectedArtists={[]}
        selectedGenres={[]}
        onToggleArtist={() => {}}
        onToggleGenre={() => {}}
        onClear={() => {}}
        hasActiveFilters={false}
        query=""
      />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it("omits filter sections when there are no options to display", () => {
    render(
      <SearchFiltersPanel
        filters={{ artists: [], genres: [] }}
        selectedArtists={[]}
        selectedGenres={[]}
        onToggleArtist={() => {}}
        onToggleGenre={() => {}}
        onClear={() => {}}
        hasActiveFilters={false}
        query=""
      />,
    );

    expect(screen.queryByRole("button", { name: /toggle artists filter section/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /toggle genres filter section/i })).toBeNull();
  });
});
