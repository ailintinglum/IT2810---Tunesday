import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TopArtistsList } from "../../src/components/TopArtists";

/**
 * Ensures top artists always render names and fallback text when covers are missing.
 */

describe("TopArtistsList", () => {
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
});
