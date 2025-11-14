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
    duration: 187,
    coverUrl: "https://example.com/cover.jpg",
  };

  it("renders title and artist and formats duration", () => {
    // Checks that title, artist, and formatted duration are displayed
    render(<SongCard {...baseProps} />);
    expect(screen.getByText("Song A")).toBeInTheDocument();
    expect(screen.getByText("Artist X")).toBeInTheDocument();
    expect(screen.getByText("Time:")).toBeInTheDocument(); // verifies duration block
    expect(screen.getByText("3:07")).toBeInTheDocument(); // 187 seconds = 3:07
  });

  it("calls onClick when card is clicked", () => {
    // Ensures that clicking the main card calls the onClick handler
    const onClick = vi.fn();
    render(<SongCard {...baseProps} onClick={onClick} />);
    const card = screen.getAllByRole("button")[0]; // first button is the card wrapper
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("calls onFavoriteClick when favorite button is clicked without triggering card onClick", () => {
    const onClick = vi.fn();
    const onFavoriteClick = vi.fn();
    render(<SongCard {...baseProps} onClick={onClick} onFavoriteClick={onFavoriteClick} />);

    const favoriteButton = screen.getByRole("button", { name: /add to favourites/i });
    fireEvent.click(favoriteButton);

    expect(onFavoriteClick).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled(); // card onClick should not trigger
  });

  it("renders favorited state with filled heart icon", () => {
    render(<SongCard {...baseProps} isFavorited={true} />);
    const favoriteButton = screen.getByRole("button", { name: /remove from favourites/i });
    expect(favoriteButton).toHaveAttribute("aria-pressed", "true");
  });

  it("renders unfavorited state with empty heart icon", () => {
    render(<SongCard {...baseProps} isFavorited={false} />);
    const favoriteButton = screen.getByRole("button", { name: /add to favourites/i });
    expect(favoriteButton).toHaveAttribute("aria-pressed", "false");
  });

  it("formats duration correctly for different values", () => {
    const { rerender } = render(<SongCard {...baseProps} duration={65} />);
    expect(screen.getByText("1:05")).toBeInTheDocument();

    rerender(<SongCard {...baseProps} duration={3661} />);
    expect(screen.getByText("61:01")).toBeInTheDocument();

    rerender(<SongCard {...baseProps} duration={30} />);
    expect(screen.getByText("30.00 sec")).toBeInTheDocument();
  });

  it("shows dash when duration is undefined", () => {
    render(<SongCard {...baseProps} duration={undefined} />);
    expect(screen.getByText("-")).toBeInTheDocument();
  });

  it("handles invalid duration string", () => {
    // pass a string directly; SongCard supports string durations
    render(<SongCard {...baseProps} duration={"invalid"} />);
    expect(screen.getByText("-")).toBeInTheDocument();
  });

  it("adjusts title font size based on length", () => {
    const { container, rerender } = render(<SongCard {...baseProps} title="Short" />);
    let titleElement = container.querySelector("h2");
    expect(titleElement).toHaveClass("text-4xl");

    rerender(<SongCard {...baseProps} title="Medium length title here" />);
    titleElement = container.querySelector("h2");
    expect(titleElement).toHaveClass("text-3xl");

    rerender(<SongCard {...baseProps} title="This is a very very long title here" />);
    titleElement = container.querySelector("h2");
    expect(titleElement).toHaveClass("text-2xl");

    rerender(
      <SongCard
        {...baseProps}
        title="This is an extremely long title that should get the smallest font size available for display"
      />,
    );
    titleElement = container.querySelector("h2");
    expect(titleElement).toHaveClass("text-xl");
  });

  it("renders without artist", () => {
    render(<SongCard {...baseProps} artist={undefined} />);
    expect(screen.getByText("Song A")).toBeInTheDocument();
    expect(screen.queryByText("Artist X")).not.toBeInTheDocument();
  });

  it("renders without album", () => {
    render(<SongCard {...baseProps} album={undefined} />);
    expect(screen.getByText("Song A")).toBeInTheDocument();
    expect(screen.queryByText("Album Z")).not.toBeInTheDocument();
  });

  it("renders without cover image", () => {
    const { container } = render(<SongCard {...baseProps} coverUrl={undefined} />);
    const img = container.querySelector("img");
    expect(img).not.toBeInTheDocument();
  });

  it("hides image on load error", () => {
    const { container } = render(<SongCard {...baseProps} />);
    const img = container.querySelector("img");
    expect(img).toBeInTheDocument();

    // Simulate image load error
    fireEvent.error(img!);

    // Image should be hidden
    expect(img).toHaveStyle({ display: "none" });
  });

  it("applies custom className", () => {
    const { container } = render(<SongCard {...baseProps} className="custom-class" />);
    expect(container.firstChild).toHaveClass("custom-class");
  });

  it("supports keyboard activation for accessibility", () => {
    const onClick = vi.fn();
    render(<SongCard {...baseProps} onClick={onClick} />);

    const card = screen.getAllByRole("button")[0];
    fireEvent.keyDown(card, { key: "Enter" });
    fireEvent.keyDown(card, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(2);

    render(<SongCard {...baseProps} />);
    const cardWithoutClick = screen.getAllByRole("button")[0];
    fireEvent.keyDown(cardWithoutClick, { key: "Enter" }); // should not throw
  });

  it("matches snapshot for default rendering", () => {
    // Snapshot test to detect unintended UI changes
    const { container } = render(<SongCard {...baseProps} />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
