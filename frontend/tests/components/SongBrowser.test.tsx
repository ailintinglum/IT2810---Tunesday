import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SongBrowser from "../../src/components/SongBrowser";
import { SidebarProvider } from "../../src/contexts/SidebarContext";
import type { Song } from "../../src/types/Song";

// The SongBrowser now renders one SongList per homepage genre. We mock
// Apollo's useQuery below so each SongList can render without a provider.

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

// Partial mock for Apollo so SongList's useQuery doesn't require a real provider
vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: () => ({
      data: { songs: { songs: [sampleSong], totalCount: 1 } },
      loading: false,
      fetchMore: vi.fn(),
      refetch: vi.fn(),
    }),
  };
});

describe("SongBrowser", () => {
  it("renders one SongList per homepage genre and bubbles selection", () => {
    const onSelect = vi.fn();
    render(
      <SidebarProvider>
        <SongBrowser onSelect={onSelect} />
      </SidebarProvider>,
    );

    // The component renders a heading for each genre (uppercase)
    const headings = screen.getAllByRole("heading");
    expect(headings.length).toBeGreaterThanOrEqual(7); // HOMEPAGE_GENRES length

    // clicking the first visible song should call the onSelect passed down
    const firstButton = screen.getAllByRole("button", { name: /select/i })[0];
    firstButton?.click();
    expect(onSelect).toHaveBeenCalled();
  });

  it("matches snapshot with homepage genres", () => {
    const { container } = render(
      <SidebarProvider>
        <SongBrowser />
      </SidebarProvider>,
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});
