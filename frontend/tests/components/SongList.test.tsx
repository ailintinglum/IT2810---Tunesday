import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SongList from "../../src/components/SongList";
import type { Song } from "../../src/types/Song";

// Mock Apollo useQuery so the component receives songs without network calls

/**
 * Confirms the horizontal song carousel renders category labels
 * and bubbles selections back through the `onSelect` callback.
 */

const songsConst: Song[] = [
  {
    id: "1",
    title: "Cardigan",
    artist: "Taylor Swift",
    album: "Folklore",
    duration: "240",
    genre: "Indie",
    cover: "cover.jpg",
    year: 2020,
    audioUrl: "",
    favourite: false,
  },
];
// Mock Apollo useQuery so the component receives songs without network calls
vi.mock("@apollo/client", () => ({
  useQuery: () => ({
    data: { songs: { songs: songsConst, totalCount: 1 } },
    loading: false,
    fetchMore: vi.fn(),
    refetch: vi.fn(),
  }),
}));

describe("SongList", () => {
  it("renders the category name and each song card", () => {
    render(<SongList genre="Indie" />);

    // category title is uppercased in component
    expect(screen.getByText("INDIE")).toBeInTheDocument();
    expect(screen.getByText("Cardigan")).toBeInTheDocument();
  });

  it("emits the selected song when a card is clicked", () => {
    const onSelect = vi.fn();
    render(<SongList genre="Indie" onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: /select cardigan by taylor swift/i }));
    // expect the exact song object to bubble up
    expect(onSelect).toHaveBeenCalledWith(songsConst[0]);
  });

  it("matches snapshot for song list with category", () => {
    const { container } = render(<SongList genre="Indie" />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
