import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import SongCard from "@/components/SongCard";
import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Comprehensive test suite for SongCard covering:
 * - Happy paths: normal rendering and interactions
 * - Error paths: callback errors, invalid data, image load failures
 * - Edge cases: empty states, special characters, rapid interactions, extreme values
 */

describe("SongCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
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
    render(<SongCard {...baseProps} duration={"invalid" as any} />);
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

  describe("Error paths", () => {
    it("handles onClick callback errors gracefully", () => {
      const onClick = vi.fn(() => {
        throw new Error("Click error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(<SongCard {...baseProps} onClick={onClick} />);
      const card = screen.getAllByRole("button")[0];

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          fireEvent.click(card);
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(card).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("handles onFavoriteClick callback errors gracefully", () => {
      const onFavoriteClick = vi.fn(() => {
        throw new Error("Favorite click error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(<SongCard {...baseProps} onFavoriteClick={onFavoriteClick} />);
      const favoriteButton = screen.getByRole("button", { name: /add to favourites/i });

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          fireEvent.click(favoriteButton);
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(favoriteButton).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("handles null or undefined title gracefully", () => {
      // Component expects a string title, so we test with empty string as fallback
      // This tests that the component handles edge cases gracefully
      const { container } = render(
        <SongCard {...baseProps} title="" />,
      );
      expect(container.firstChild).toBeInTheDocument();
    });

    it("handles empty string title", () => {
      render(<SongCard {...baseProps} title="" />);
      const card = screen.getAllByRole("button")[0];
      expect(card).toBeInTheDocument();
    });

    it("handles invalid cover URL gracefully", () => {
      const { container } = render(
        <SongCard {...baseProps} coverUrl="invalid-url" />,
      );
      const img = container.querySelector("img");
      expect(img).toBeInTheDocument();
      
      // Simulate image load error
      if (img) {
        fireEvent.error(img);
        expect(img).toHaveStyle({ display: "none" });
      }
    });

    it("handles negative duration values", () => {
      render(<SongCard {...baseProps} duration={-100} />);
      // Negative duration will be formatted as "-100.00 sec" (less than 60 seconds)
      // Check that component renders without crashing
      expect(screen.getByText("Song A")).toBeInTheDocument();
      expect(screen.getByText("-100.00 sec")).toBeInTheDocument();
    });

    it("handles very large duration values", () => {
      render(<SongCard {...baseProps} duration={999999} />);
      expect(screen.getByText("16666:39")).toBeInTheDocument();
    });

    it("handles zero duration", () => {
      render(<SongCard {...baseProps} duration={0} />);
      expect(screen.getByText("0.00 sec")).toBeInTheDocument();
    });

    it("handles NaN duration", () => {
      render(<SongCard {...baseProps} duration={NaN as any} />);
      expect(screen.getByText("-")).toBeInTheDocument();
    });
  });

  describe("Edge cases", () => {
    it("handles very long title strings", () => {
      const longTitle = "A".repeat(500);
      const { container } = render(<SongCard {...baseProps} title={longTitle} />);
      const titleElement = container.querySelector("h2");
      expect(titleElement).toHaveClass("text-xl"); // Should use smallest size
      expect(titleElement?.textContent).toBe(longTitle);
    });

    it("handles special characters in title", () => {
      const specialTitle = "Song < > & \" ' / ? # @ !";
      render(<SongCard {...baseProps} title={specialTitle} />);
      expect(screen.getByText(specialTitle)).toBeInTheDocument();
    });

    it("handles unicode characters in title and artist", () => {
      const unicodeTitle = "歌曲 中文 🎵 æøå";
      const unicodeArtist = "アーティスト";
      render(<SongCard {...baseProps} title={unicodeTitle} artist={unicodeArtist} />);
      expect(screen.getByText(unicodeTitle)).toBeInTheDocument();
      expect(screen.getByText(unicodeArtist)).toBeInTheDocument();
    });

    it("handles rapid favorite button clicks", () => {
      const onFavoriteClick = vi.fn();
      render(<SongCard {...baseProps} onFavoriteClick={onFavoriteClick} />);
      
      const favoriteButton = screen.getByRole("button", { name: /add to favourites/i });
      
      // Rapid clicks
      fireEvent.click(favoriteButton);
      fireEvent.click(favoriteButton);
      fireEvent.click(favoriteButton);
      
      expect(onFavoriteClick).toHaveBeenCalledTimes(3);
    });

    it("handles rapid card clicks", () => {
      const onClick = vi.fn();
      render(<SongCard {...baseProps} onClick={onClick} />);
      
      const card = screen.getAllByRole("button")[0];
      
      // Rapid clicks
      fireEvent.click(card);
      fireEvent.click(card);
      fireEvent.click(card);
      
      expect(onClick).toHaveBeenCalledTimes(3);
    });

    it("handles clicking favorite button then card", () => {
      const onClick = vi.fn();
      const onFavoriteClick = vi.fn();
      render(<SongCard {...baseProps} onClick={onClick} onFavoriteClick={onFavoriteClick} />);
      
      const favoriteButton = screen.getByRole("button", { name: /add to favourites/i });
      const card = screen.getAllByRole("button")[0];
      
      fireEvent.click(favoriteButton);
      fireEvent.click(card);
      
      expect(onFavoriteClick).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("handles keyboard events when onClick is not provided", () => {
      render(<SongCard {...baseProps} />);
      const card = screen.getAllByRole("button")[0];
      
      // Should not throw when onClick is undefined
      expect(() => {
        fireEvent.keyDown(card, { key: "Enter" });
        fireEvent.keyDown(card, { key: " " });
      }).not.toThrow();
    });

    it("handles other keyboard keys without triggering click", () => {
      const onClick = vi.fn();
      render(<SongCard {...baseProps} onClick={onClick} />);
      const card = screen.getAllByRole("button")[0];
      
      fireEvent.keyDown(card, { key: "Tab" });
      fireEvent.keyDown(card, { key: "ArrowDown" });
      fireEvent.keyDown(card, { key: "Escape" });
      
      expect(onClick).not.toHaveBeenCalled();
    });

    it("handles actionSlot prop", () => {
      const actionSlot = <div data-testid="action-slot">Action</div>;
      render(<SongCard {...baseProps} actionSlot={actionSlot} />);
      expect(screen.getByTestId("action-slot")).toBeInTheDocument();
    });

    it("handles footerSlot prop", () => {
      const footerSlot = <div data-testid="footer-slot">Footer</div>;
      render(<SongCard {...baseProps} footerSlot={footerSlot} />);
      expect(screen.getByTestId("footer-slot")).toBeInTheDocument();
    });

    it("handles actionSlotClassName prop", () => {
      const actionSlot = <div>Action</div>;
      const { container } = render(
        <SongCard {...baseProps} actionSlot={actionSlot} actionSlotClassName="custom-action" />,
      );
      const actionElement = container.querySelector(".custom-action");
      expect(actionElement).toBeInTheDocument();
    });

    it("handles coverSize prop variations", () => {
      const { container: container1 } = render(
        <SongCard {...baseProps} coverSize="default" />,
      );
      const { container: container2 } = render(
        <SongCard {...baseProps} coverSize="compact" />,
      );
      
      expect(container1.firstChild).toBeInTheDocument();
      expect(container2.firstChild).toBeInTheDocument();
    });

    it("handles empty string for album", () => {
      render(<SongCard {...baseProps} album="" />);
      expect(screen.getByText("Unknown")).toBeInTheDocument();
    });

    it("handles empty string for artist", () => {
      render(<SongCard {...baseProps} artist="" />);
      expect(screen.queryByText("Artist X")).not.toBeInTheDocument();
    });

    it("handles very long artist name", () => {
      const longArtist = "A".repeat(200);
      render(<SongCard {...baseProps} artist={longArtist} />);
      expect(screen.getByText(longArtist)).toBeInTheDocument();
    });

    it("handles very long album name", () => {
      const longAlbum = "A".repeat(200);
      render(<SongCard {...baseProps} album={longAlbum} />);
      expect(screen.getByText(longAlbum)).toBeInTheDocument();
    });

    it("handles duration as string number", () => {
      render(<SongCard {...baseProps} duration={"120" as any} />);
      expect(screen.getByText("2:00")).toBeInTheDocument();
    });

    it("handles duration with decimal seconds", () => {
      render(<SongCard {...baseProps} duration={187.5} />);
      // 187.5 seconds: Math.round(187.5) = 188, Math.floor(188 / 60) = 3, 188 % 60 = 8
      // So it should be "3:08"
      expect(screen.getByText("Song A")).toBeInTheDocument();
      expect(screen.getByText("3:08")).toBeInTheDocument();
    });

    it("handles image load error multiple times", () => {
      const { container } = render(<SongCard {...baseProps} />);
      const img = container.querySelector("img");
      
      if (img) {
        fireEvent.error(img);
        expect(img).toHaveStyle({ display: "none" });
        
        // Should handle multiple errors gracefully
        fireEvent.error(img);
        expect(img).toHaveStyle({ display: "none" });
      }
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot for default rendering", () => {
      const { container } = render(<SongCard {...baseProps} />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with all props", () => {
      const { container } = render(
        <SongCard
          {...baseProps}
          isFavorited={true}
          actionSlot={<div>Action</div>}
          footerSlot={<div>Footer</div>}
          className="custom-class"
        />,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot when favorited", () => {
      const { container } = render(<SongCard {...baseProps} isFavorited={true} />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
