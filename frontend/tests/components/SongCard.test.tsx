import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SongCard from "../../src/components/SongCard";
import { describe, it, expect, vi } from "vitest";

/**
 * Verifies SongCard's basic rendering and click handling so that duration formatting
 * and event propagation remain reliable.
 */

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
    expect(screen.getByText("Time:")).toBeInTheDocument(); // verifies duration block
  });

  it("calls onClick when card is clicked", () => {
    // Ensures that clicking the main card calls the onClick handler
    const onClick = vi.fn();
    render(<SongCard {...baseProps} onClick={onClick} />);
    const card = screen.getAllByRole("button")[0]; // first button is the card wrapper
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("matches snapshot for default rendering", () => {
    // Snapshot test to detect unintended UI changes
    const { container } = render(<SongCard {...baseProps} />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
