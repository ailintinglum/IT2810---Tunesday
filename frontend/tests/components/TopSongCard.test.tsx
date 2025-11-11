import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TopSongCard } from "../../src/components/TopSongCard";

/**
 * Snapshot-style test to ensure the compact card exposes cover, title, artist, and year.
 */

describe("TopSongCard", () => {
  it("displays the song cover, title, artist, and year when provided", () => {
    render(
      <TopSongCard
        song={{
          id: "1",
          title: "Levitating",
          artist: "Dua Lipa",
          album: "Future Nostalgia",
          cover: "cover.jpg",
          year: 2020,
          totalListenSec: 100,
        }}
      />,
    );

    expect(screen.getByAltText("Levitating")).toBeInTheDocument(); // cover renders
    expect(screen.getByText("Dua Lipa")).toBeInTheDocument();
    expect(screen.getByText("2020")).toBeInTheDocument();
  });
});
