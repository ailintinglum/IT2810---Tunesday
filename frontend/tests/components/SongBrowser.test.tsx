import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SongBrowser from "../../src/components/SongBrowser";
import type { Song } from "../../src/types/Song";

/**
 * Mocks the grouped songs hook so the browser’s loading, error, and
 * grouped rendering paths stay verified without hitting GraphQL.
 */

const mockUseGroupedSongs = vi.fn();

vi.mock("@/hooks/useGroupedSongs", () => ({
  useGroupedSongs: (...args: Parameters<typeof mockUseGroupedSongs>) =>
    mockUseGroupedSongs(...args),
}));

const sampleSong: Song = {
  id: "1",
  title: "Rome",
  artist: "Dermot Kennedy",
  album: "Doves & Ravens",
  duration: "210",
  genre: "Indie",
  cover: "cover.jpg",
  year: 2017,
  audioUrl: "",
  favourite: false,
};

describe("SongBrowser", () => {
  beforeEach(() => {
    mockUseGroupedSongs.mockReset();
  });

  it("renders the loading state", () => {
    mockUseGroupedSongs.mockReturnValue({
      groupedSongs: {},
      loading: true,
      error: null,
    });

    render(<SongBrowser />);
    expect(screen.getByRole("status")).toHaveTextContent(/loading music/i); // announces status
  });

  it("renders errors when the hook reports one", () => {
    mockUseGroupedSongs.mockReturnValue({
      groupedSongs: {},
      loading: false,
      error: { message: "Network down" },
    });

    render(<SongBrowser />);
    expect(screen.getByText(/error loading songs/i)).toBeInTheDocument();
    expect(screen.getByText(/network down/i)).toBeInTheDocument(); // surfaces hook error
  });

  it("renders one SongList per category", () => {
    mockUseGroupedSongs.mockReturnValue({
      groupedSongs: { Indie: [sampleSong], Pop: [{ ...sampleSong, id: "2", genre: "Pop" }] },
      loading: false,
      error: null,
    });

    render(<SongBrowser />);
    expect(screen.getAllByRole("heading", { name: /indie|pop/i })).toHaveLength(2);
  });

  it("matches snapshot with grouped songs", () => {
    mockUseGroupedSongs.mockReturnValue({
      groupedSongs: { Indie: [sampleSong] },
      loading: false,
      error: null,
    });

    const { container } = render(<SongBrowser />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
