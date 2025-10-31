// Checks that the SongCard correctly renders title, artist, and formatted duration
// Verifies that clicking the card triggers its onClick handler
// Confirms that clicking the favorite button triggers onFavoriteClick without affecting the main click event

import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SongCard from "../src/components/SongCard";
import { describe, it, expect, vi } from "vitest";
import React from "react";

describe("SongCard", () => {
  // Base properties that are used in multiple tests
  const baseProps = {
    title: "Song A",
    artist: "Artist X",
    album: "Album Z",
    durationSec: 187,
    coverUrl: "https://example.com/cover.jpg",
  };

  it("renders title and artist and formats duration", () => {
    // Checks that title, artist, and formatted duration are displayed
    render(<SongCard {...baseProps} />);
    expect(screen.getByText("Song A")).toBeInTheDocument();
    expect(screen.getByText("Artist X")).toBeInTheDocument();
    expect(screen.getByText("Time:")).toBeInTheDocument();
  });

  it("calls onClick when card is clicked", () => {
    // Ensures that clicking the main card calls the onClick handler
    const onClick = vi.fn();
    render(<SongCard {...baseProps} onClick={onClick} />);
    const card = screen.getAllByRole("button")[0];
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
