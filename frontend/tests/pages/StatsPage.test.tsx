import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StatsPage from "../../src/pages/StatsPage";
/**
 * StatsPage page test suite ensures expected behaviour remains stable.
 */

const mockUseMonthlyStats = vi.fn();
const mockUseNavigate = vi.fn();
const topSongSpy = vi.fn();
const topArtistsSpy = vi.fn();
const listeningChartSpy = vi.fn();

vi.mock("../../src/apollo/queries", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/apollo/queries")>();
  return {
    ...actual,
    useMonthlyStats: (...args: Parameters<typeof mockUseMonthlyStats>) =>
      mockUseMonthlyStats(...args),
  };
});

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockUseNavigate,
  };
});

vi.mock("../../src/components/ResponsiveLayout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("../../src/components/MainButton", () => ({
  __esModule: true,
  default: ({
    onClick,
    icon,
    "aria-label": ariaLabel,
  }: {
    onClick?: () => void;
    icon?: (size: number) => ReactNode;
    "aria-label"?: string;
  }) => (
    <button type="button" onClick={onClick} aria-label={ariaLabel}>
      {icon?.(24)}
      {ariaLabel}
    </button>
  ),
}));

vi.mock("../../src/components/TopSongCard", () => ({
  __esModule: true,
  TopSongCard: (props: unknown) => {
    topSongSpy(props);
    return <div data-testid="top-song" />;
  },
}));

vi.mock("../../src/components/TopArtists", () => ({
  __esModule: true,
  TopArtistsList: (props: unknown) => {
    topArtistsSpy(props);
    return <div data-testid="top-artists" />;
  },
}));

vi.mock("../../src/components/ListeningChart", () => ({
  __esModule: true,
  ListeningChart: (props: unknown) => {
    listeningChartSpy(props);
    return <div data-testid="chart" />;
  },
}));

describe("StatsPage", () => {
  beforeEach(() => {
    mockUseMonthlyStats.mockReset();
    mockUseNavigate.mockReset();
    topSongSpy.mockReset();
    topArtistsSpy.mockReset();
    listeningChartSpy.mockReset();

    mockUseMonthlyStats.mockReturnValue({
      topSong: {
        id: "1",
        title: "Track",
        artist: "Artist",
        album: "Album",
        cover: "",
        year: 2024,
        totalListenSec: 100,
      },
      topArtists: [{ artist: "Artist", cover: "", totalListenSec: 50 }],
      timeline: [{ time: new Date().toISOString(), totalListenSec: 120 }],
      loading: false,
      error: null,
    });
  });

  it("renders top song, artists, and chart when stats exist", () => {
    render(<StatsPage />);

    expect(topSongSpy).toHaveBeenCalled();
    expect(topArtistsSpy).toHaveBeenCalled();
    expect(listeningChartSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );
  });

  it("shows loading and error placeholders", () => {
    mockUseMonthlyStats.mockReturnValueOnce({
      topSong: null,
      topArtists: [],
      timeline: [],
      loading: true,
      error: null,
    });

    const { rerender } = render(<StatsPage />);
    expect(screen.getByText(/loading stats/i)).toBeInTheDocument();

    mockUseMonthlyStats.mockReturnValueOnce({
      topSong: null,
      topArtists: [],
      timeline: [],
      loading: false,
      error: new Error("boom"),
    });

    rerender(<StatsPage />);
    expect(screen.getByText(/could not load stats/i)).toBeInTheDocument();
  });

  it("shows fallback message when no top song is available", () => {
    mockUseMonthlyStats.mockReturnValueOnce({
      topSong: null,
      topArtists: [{ artist: "Artist", cover: "", totalListenSec: 50 }],
      timeline: [{ time: new Date().toISOString(), totalListenSec: 120 }],
      loading: false,
      error: null,
    });

    render(<StatsPage />);
    expect(screen.getByText(/not enough listening data yet/i)).toBeInTheDocument();
  });

  it("shows fallback message when no top artists are available", () => {
    mockUseMonthlyStats.mockReturnValueOnce({
      topSong: {
        id: "1",
        title: "Track",
        artist: "Artist",
        album: "Album",
        cover: "",
        year: 2024,
        totalListenSec: 100,
      },
      topArtists: [],
      timeline: [{ time: new Date().toISOString(), totalListenSec: 120 }],
      loading: false,
      error: null,
    });

    render(<StatsPage />);
    expect(screen.getByText(/not enough listening data yet/i)).toBeInTheDocument();
  });

  it("shows fallback message when no timeline data is available", () => {
    mockUseMonthlyStats.mockReturnValueOnce({
      topSong: {
        id: "1",
        title: "Track",
        artist: "Artist",
        album: "Album",
        cover: "",
        year: 2024,
        totalListenSec: 100,
      },
      topArtists: [{ artist: "Artist", cover: "", totalListenSec: 50 }],
      timeline: [],
      loading: false,
      error: null,
    });

    render(<StatsPage />);
    expect(screen.getByText(/no listening activity yet/i)).toBeInTheDocument();
  });

  it("calls navigate when home button is clicked", () => {
    render(<StatsPage />);
    const homeButton = screen.getByRole("button", { name: /go back to homepage/i });
    homeButton.click();
    expect(mockUseNavigate).toHaveBeenCalledWith("/");
  });

  it("renders the page title correctly", () => {
    render(<StatsPage />);
    expect(screen.getByText(/stats of the month/i)).toBeInTheDocument();
  });

  it("renders section headings correctly", () => {
    render(<StatsPage />);
    expect(screen.getByText(/top song/i)).toBeInTheDocument();
    expect(screen.getByText(/top 3 artists/i)).toBeInTheDocument();
    expect(screen.getByText(/today's listening/i)).toBeInTheDocument();
  });

  it("passes correct props to TopSongCard", () => {
    const mockTopSong = {
      id: "1",
      title: "Track",
      artist: "Artist",
      album: "Album",
      cover: "",
      year: 2024,
      totalListenSec: 100,
    };

    mockUseMonthlyStats.mockReturnValueOnce({
      topSong: mockTopSong,
      topArtists: [],
      timeline: [],
      loading: false,
      error: null,
    });

    render(<StatsPage />);
    expect(topSongSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        song: mockTopSong,
      }),
    );
  });

  it("passes correct props to TopArtistsList", () => {
    const mockTopArtists = [
      { artist: "Artist 1", cover: "", totalListenSec: 100 },
      { artist: "Artist 2", cover: "", totalListenSec: 80 },
    ];

    mockUseMonthlyStats.mockReturnValueOnce({
      topSong: null,
      topArtists: mockTopArtists,
      timeline: [],
      loading: false,
      error: null,
    });

    render(<StatsPage />);
    expect(topArtistsSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        artists: mockTopArtists,
      }),
    );
  });

  it("passes correct props to ListeningChart", () => {
    const mockTimeline = [
      { time: "2024-01-01T00:00:00Z", totalListenSec: 120 },
      { time: "2024-01-01T01:00:00Z", totalListenSec: 90 },
    ];

    mockUseMonthlyStats.mockReturnValueOnce({
      topSong: null,
      topArtists: [],
      timeline: mockTimeline,
      loading: false,
      error: null,
    });

    render(<StatsPage />);
    expect(listeningChartSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        data: mockTimeline,
      }),
    );
  });

  it("matches snapshot with stats data", () => {
    const { container } = render(<StatsPage />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
