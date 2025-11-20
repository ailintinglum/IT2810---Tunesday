import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, beforeEach } from "vitest";
import { TopArtistsList } from "@/components/TopArtists";

/**
 * Comprehensive test suite for TopArtistsList covering:
 * - Happy paths: normal rendering with covers and without
 * - Error paths: image load failures, invalid data
 * - Edge cases: empty arrays, special characters, very long names, many artists
 */

describe("TopArtistsList", () => {
  describe("Happy paths", () => {
    it("renders artist names and cover fallbacks", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Billie Eilish", cover: "cover.jpg" },
            { artist: "Unknown Artist", cover: null },
          ]}
        />,
      );

      expect(screen.getByAltText("Billie Eilish")).toBeInTheDocument();
      expect(screen.getByText(/unknown artist/i)).toBeInTheDocument();
      expect(screen.getByText(/no cover/i)).toBeInTheDocument(); // fallback copy
    });

    it("renders multiple artists with covers", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist 1", cover: "cover1.jpg" },
            { artist: "Artist 2", cover: "cover2.jpg" },
            { artist: "Artist 3", cover: "cover3.jpg" },
          ]}
        />,
      );

      expect(screen.getByAltText("Artist 1")).toBeInTheDocument();
      expect(screen.getByAltText("Artist 2")).toBeInTheDocument();
      expect(screen.getByAltText("Artist 3")).toBeInTheDocument();
      expect(screen.getByText("Artist 1")).toBeInTheDocument();
      expect(screen.getByText("Artist 2")).toBeInTheDocument();
      expect(screen.getByText("Artist 3")).toBeInTheDocument();
    });

    it("renders artists with cover images correctly", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Taylor Swift", cover: "taylor.jpg" },
          ]}
        />,
      );

      const img = screen.getByAltText("Taylor Swift");
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute("src", "taylor.jpg");
    });

    it("renders artists without cover images with fallback text", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Unknown Artist", cover: null },
          ]}
        />,
      );

      expect(screen.queryByAltText("Unknown Artist")).not.toBeInTheDocument();
      expect(screen.getByText("Unknown Artist")).toBeInTheDocument();
      expect(screen.getByText(/no cover/i)).toBeInTheDocument();
    });

    it("renders artists with undefined cover", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist", cover: undefined },
          ]}
        />,
      );

      expect(screen.getByText("Artist")).toBeInTheDocument();
      expect(screen.getByText(/no cover/i)).toBeInTheDocument();
    });

    it("renders artists with empty string cover", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist", cover: "" },
          ]}
        />,
      );

      expect(screen.getByText("Artist")).toBeInTheDocument();
      expect(screen.getByText(/no cover/i)).toBeInTheDocument();
    });
  });

  describe("Error paths", () => {
    it("handles image load errors gracefully", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist", cover: "invalid-url.jpg" },
          ]}
        />,
      );

      const img = screen.getByAltText("Artist");
      expect(img).toBeInTheDocument();
      
      // Simulate image error
      fireEvent.error(img);
      
      // Image should still be in document
      expect(img).toBeInTheDocument();
    });

    it("handles null artist names gracefully", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: null as unknown as string, cover: "cover.jpg" },
          ]}
        />,
      );

      // Should render without crashing
      expect(screen.getByRole("region", { name: /top artists/i })).toBeInTheDocument();
    });

    it("handles undefined artist names gracefully", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: undefined as unknown as string, cover: "cover.jpg" },
          ]}
        />,
      );

      // Should render without crashing
      expect(screen.getByRole("region", { name: /top artists/i })).toBeInTheDocument();
    });

    it("handles empty artist names", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "", cover: "cover.jpg" },
          ]}
        />,
      );

      const img = screen.getByAltText("");
      expect(img).toBeInTheDocument();
    });

    it("handles invalid cover URLs", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist", cover: "javascript:alert('xss')" },
          ]}
        />,
      );

      const img = screen.getByAltText("Artist");
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute("src", "javascript:alert('xss')");
    });
  });

  describe("Edge cases", () => {
    it("handles empty artists array", () => {
      render(<TopArtistsList artists={[]} />);

      expect(screen.getByRole("region", { name: /top artists/i })).toBeInTheDocument();
      expect(screen.queryByAltText(/artist/i)).not.toBeInTheDocument();
    });

    it("handles very long artist names", () => {
      const longName = "A".repeat(200);
      render(
        <TopArtistsList
          artists={[
            { artist: longName, cover: "cover.jpg" },
          ]}
        />,
      );

      expect(screen.getByText(longName)).toBeInTheDocument();
      expect(screen.getByAltText(longName)).toBeInTheDocument();
    });

    it("handles special characters in artist names", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist & The Band", cover: "cover.jpg" },
            { artist: "Artist's Name", cover: "cover2.jpg" },
            { artist: "Artist < > \" ' / ? # @ !", cover: "cover3.jpg" },
          ]}
        />,
      );

      expect(screen.getByText("Artist & The Band")).toBeInTheDocument();
      expect(screen.getByText("Artist's Name")).toBeInTheDocument();
      expect(screen.getByText("Artist < > \" ' / ? # @ !")).toBeInTheDocument();
    });

    it("handles unicode characters in artist names", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "アーティスト", cover: "cover.jpg" },
            { artist: "艺术家", cover: "cover2.jpg" },
            { artist: "Artist æøå", cover: "cover3.jpg" },
          ]}
        />,
      );

      expect(screen.getByText("アーティスト")).toBeInTheDocument();
      expect(screen.getByText("艺术家")).toBeInTheDocument();
      expect(screen.getByText("Artist æøå")).toBeInTheDocument();
    });

    it("handles many artists", () => {
      const manyArtists = Array.from({ length: 50 }, (_, i) => ({
        artist: `Artist ${i}`,
        cover: `cover-${i}.jpg`,
      }));

      render(<TopArtistsList artists={manyArtists} />);

      expect(screen.getByText("Artist 0")).toBeInTheDocument();
      expect(screen.getByText("Artist 49")).toBeInTheDocument();
      expect(screen.getAllByRole("article").length).toBe(50);
    });

    it("handles mixed artists with and without covers", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist 1", cover: "cover1.jpg" },
            { artist: "Artist 2", cover: null },
            { artist: "Artist 3", cover: "cover3.jpg" },
            { artist: "Artist 4", cover: undefined },
            { artist: "Artist 5", cover: "" },
          ]}
        />,
      );

      expect(screen.getByAltText("Artist 1")).toBeInTheDocument();
      // Multiple artists without covers, so use getAllByText
      const noCoverTexts = screen.getAllByText(/no cover/i);
      expect(noCoverTexts.length).toBeGreaterThan(0);
      expect(screen.getByAltText("Artist 3")).toBeInTheDocument();
    });

    it("handles duplicate artist names", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist", cover: "cover1.jpg" },
            { artist: "Artist", cover: "cover2.jpg" },
            { artist: "Artist", cover: "cover3.jpg" },
          ]}
        />,
      );

      const images = screen.getAllByAltText("Artist");
      expect(images.length).toBe(3);
    });

    it("handles artists with very long cover URLs", () => {
      const longUrl = "https://example.com/" + "a".repeat(1000) + ".jpg";
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist", cover: longUrl },
          ]}
        />,
      );

      const img = screen.getByAltText("Artist");
      expect(img).toHaveAttribute("src", longUrl);
    });

    it("handles image load error multiple times", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist", cover: "invalid.jpg" },
          ]}
        />,
      );

      const img = screen.getByAltText("Artist");
      
      fireEvent.error(img);
      expect(img).toBeInTheDocument();
      
      fireEvent.error(img);
      expect(img).toBeInTheDocument();
    });

    it("handles whitespace-only artist names", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "   ", cover: "cover.jpg" },
          ]}
        />,
      );

      // Whitespace-only alt text may not match exactly, so check for the image by role or querySelector
      const images = screen.getAllByRole("img");
      expect(images.length).toBeGreaterThan(0);
      expect(images[0]).toHaveAttribute("src", "cover.jpg");
    });

    it("handles artists array with null/undefined entries", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Valid Artist", cover: "cover.jpg" },
            null as unknown as { artist: string | null; cover: string | null },
            undefined as unknown as { artist: string | null; cover: string | null },
          ]}
        />,
      );

      expect(screen.getByText("Valid Artist")).toBeInTheDocument();
    });

    it("handles rapid re-renders with different data", () => {
      const { rerender } = render(
        <TopArtistsList
          artists={[
            { artist: "Artist 1", cover: "cover1.jpg" },
          ]}
        />,
      );

      expect(screen.getByText("Artist 1")).toBeInTheDocument();

      rerender(
        <TopArtistsList
          artists={[
            { artist: "Artist 2", cover: "cover2.jpg" },
          ]}
        />,
      );

      expect(screen.getByText("Artist 2")).toBeInTheDocument();
      expect(screen.queryByText("Artist 1")).not.toBeInTheDocument();
    });

    it("handles cover images with special characters in URL", () => {
      render(
        <TopArtistsList
          artists={[
            { artist: "Artist", cover: "cover with spaces.jpg" },
            { artist: "Artist 2", cover: "cover%20encoded.jpg" },
          ]}
        />,
      );

      expect(screen.getByAltText("Artist")).toHaveAttribute("src", "cover with spaces.jpg");
      expect(screen.getByAltText("Artist 2")).toHaveAttribute("src", "cover%20encoded.jpg");
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot with artists", () => {
      const { container } = render(
        <TopArtistsList
          artists={[
            { artist: "Billie Eilish", cover: "cover.jpg" },
            { artist: "Unknown Artist", cover: null },
          ]}
        />,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with empty artists", () => {
      const { container } = render(<TopArtistsList artists={[]} />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with many artists", () => {
      const manyArtists = Array.from({ length: 10 }, (_, i) => ({
        artist: `Artist ${i}`,
        cover: `cover-${i}.jpg`,
      }));

      const { container } = render(<TopArtistsList artists={manyArtists} />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with special characters", () => {
      const { container } = render(
        <TopArtistsList
          artists={[
            { artist: "Artist & The Band", cover: "cover.jpg" },
            { artist: "アーティスト", cover: null },
          ]}
        />,
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
