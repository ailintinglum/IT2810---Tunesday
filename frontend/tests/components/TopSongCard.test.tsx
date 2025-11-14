import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TopSongCard } from "../../src/components/TopSongCard";

/**
 * Tests TopSongCard rendering with props and verifies snapshot consistency.
 */

describe("TopSongCard", () => {
  const mockSong = {
    id: "1",
    title: "Levitating",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    cover: "cover.jpg",
    year: 2020,
    totalListenSec: 100,
  };

  it("displays the song cover, title, artist, and year when provided", () => {
    render(<TopSongCard song={mockSong} />);

    expect(screen.getByAltText("Levitating")).toBeInTheDocument(); // cover renders
    expect(screen.getByText("Dua Lipa")).toBeInTheDocument();
    expect(screen.getByText("2020")).toBeInTheDocument();
  });

  it("omits the cover image and year text when those fields are missing", () => {
    render(
      <TopSongCard
        song={{
          ...mockSong,
          cover: "",
          year: undefined,
        }}
      />,
    );

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText(/2020/)).not.toBeInTheDocument();
  });

  it("matches snapshot for consistent rendering", () => {
    const { container } = render(<TopSongCard song={mockSong} />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
