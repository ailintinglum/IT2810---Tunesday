import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SongBrowser from "../../src/components/SongBrowser";

/**
 * Tests for the SongBrowser component. Verifies that it correctly renders a
 * SongList for each homepage genre, forwards callback props,
 * and maintains a stable layout through snapshot testing. 
 */

const mockSongList = vi.fn();

type SongListMockProps = {
  genre?: string;
  rowIndex?: number;
  [key: string]: unknown;
};

vi.mock("../../src/components/SongList", () => ({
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

  it("matches snapshot for the browser layout", () => {
    const { container } = render(<SongBrowser className="test-browser" />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
