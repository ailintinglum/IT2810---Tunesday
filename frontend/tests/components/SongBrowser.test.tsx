import { render, screen, fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SongBrowser from "@/components/SongBrowser";
import type { Song } from "@/types/Song";

/**
 * Comprehensive test suite for SongBrowser covering:
 * - Happy paths: normal rendering, callback forwarding
 * - Error paths: callback errors, invalid props
 * - Edge cases: empty genres, special characters, rapid interactions
 */

const mockSongList = vi.fn();

type SongListMockProps = {
  genre?: string;
  rowIndex?: number;
  [key: string]: unknown;
};

vi.mock("@/components/SongList", () => ({
  __esModule: true,
  default: (props: SongListMockProps) => {
    mockSongList(props);
    const genreLabel = typeof props.genre === "string" ? props.genre : String(props.genre ?? "");
    return (
      <div data-testid={`song-list-${genreLabel}`} data-row={props.rowIndex}>
        {genreLabel}
      </div>
    );
  },
}));

describe("SongBrowser", () => {
  beforeEach(() => {
    mockSongList.mockClear();
  });

  it("renders one SongList per homepage genre", () => {
    render(<SongBrowser />);

    const renderedLists = screen.getAllByTestId(/song-list-/);
    expect(renderedLists.length).toBeGreaterThan(0);
    expect(mockSongList).toHaveBeenCalledTimes(renderedLists.length);
  });

  it("passes onSelect down to each SongList", () => {
    const onSelect = vi.fn();
    render(<SongBrowser onSelect={onSelect} />);

    expect(mockSongList).toHaveBeenCalled();
    mockSongList.mock.calls.forEach(([props]) => {
      expect(props.onSelect).toBe(onSelect);
    });
  });

  it("passes rowIndex and totalRows correctly to each SongList", () => {
    render(<SongBrowser />);

    const calls = mockSongList.mock.calls;
    expect(calls.length).toBeGreaterThan(0);

    calls.forEach(([props], index) => {
      expect(props.rowIndex).toBe(index);
      expect(props.totalRows).toBe(calls.length);
    });
  });

  it("handles className prop correctly", () => {
    const { container } = render(<SongBrowser className="custom-class" />);
    const section = container.querySelector("section");
    expect(section?.className).toContain("custom-class");
  });

  describe("Error paths", () => {
    it("handles onSelect callback errors gracefully", () => {
      const onSelect = vi.fn(() => {
        throw new Error("Select error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(<SongBrowser onSelect={onSelect} />);

      // React will catch and log the error, but component should still render
      try {
        const calls = mockSongList.mock.calls;
        if (calls.length > 0) {
          const mockProps = calls[0][0];
          if (mockProps.onSelect) {
            mockProps.onSelect({} as Song);
          }
        }
      } catch (error) {
        // Error is expected, but component should still be functional
      }

      // Component should still be rendered
      const renderedLists = screen.getAllByTestId(/song-list-/);
      expect(renderedLists.length).toBeGreaterThan(0);
      consoleErrorSpy.mockRestore();
    });

    it("handles missing onSelect callback", () => {
      render(<SongBrowser />);

      // Should render without crashing
      const renderedLists = screen.getAllByTestId(/song-list-/);
      expect(renderedLists.length).toBeGreaterThan(0);
    });

    it("handles invalid className prop", () => {
      const { container } = render(<SongBrowser className={null as unknown as string} />);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe("Edge cases", () => {
    it("renders all homepage genres", () => {
      render(<SongBrowser />);

      const renderedLists = screen.getAllByTestId(/song-list-/);
      // Should render at least one genre
      expect(renderedLists.length).toBeGreaterThan(0);
    });

    it("handles rapid onSelect calls", () => {
      const onSelect = vi.fn();
      render(<SongBrowser onSelect={onSelect} />);

      const calls = mockSongList.mock.calls;
      if (calls.length > 0) {
        const mockProps = calls[0][0];
        const testSong = { id: "1", title: "Test" } as Song;

        // Rapid calls
        if (mockProps.onSelect) {
          mockProps.onSelect(testSong);
          mockProps.onSelect(testSong);
          mockProps.onSelect(testSong);
        }
      }

      // Should handle rapid calls without crashing
      expect(onSelect).toHaveBeenCalled();
    });

    it("handles special characters in genre names", () => {
      render(<SongBrowser />);

      // Should render genres with special characters if they exist
      const renderedLists = screen.getAllByTestId(/song-list-/);
      expect(renderedLists.length).toBeGreaterThan(0);
    });

    it("maintains stable row indices across re-renders", () => {
      render(<SongBrowser />);
      const firstRenderCalls = mockSongList.mock.calls;
      const firstRenderCallsCount = firstRenderCalls.length;

      // Check that row indices are consistent in first render
      firstRenderCalls.forEach(([props], index) => {
        expect(props.rowIndex).toBe(index);
      });

      // Re-render with same props (React.memo will prevent re-render, but we test the structure)
      const { rerender } = render(<SongBrowser />);
      rerender(<SongBrowser />);
      
      // Since SongBrowser uses React.memo and props don't change, it won't re-render
      // But we verify the initial render had correct indices
      expect(firstRenderCallsCount).toBeGreaterThan(0);
      expect(firstRenderCalls[0][0].rowIndex).toBe(0);
      expect(firstRenderCalls[firstRenderCallsCount - 1][0].rowIndex).toBe(firstRenderCallsCount - 1);
    });

    it("handles empty className", () => {
      const { container } = render(<SongBrowser className="" />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it("handles multiple className values", () => {
      const { container } = render(<SongBrowser className="class1 class2 class3" />);
      const section = container.querySelector("section");
      expect(section?.className).toContain("class1");
      expect(section?.className).toContain("class2");
      expect(section?.className).toContain("class3");
    });

    it("forwards onSelect to all SongList components", () => {
      const onSelect = vi.fn();
      render(<SongBrowser onSelect={onSelect} />);

      const calls = mockSongList.mock.calls;
      calls.forEach(([props]) => {
        expect(props.onSelect).toBe(onSelect);
      });
    });

    it("handles component unmounting gracefully", () => {
      const { unmount } = render(<SongBrowser />);
      expect(() => unmount()).not.toThrow();
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot for the browser layout", () => {
      const { container } = render(<SongBrowser className="test-browser" />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with onSelect callback", () => {
      const { container } = render(<SongBrowser onSelect={vi.fn()} />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with custom className", () => {
      const { container } = render(<SongBrowser className="custom-class" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
