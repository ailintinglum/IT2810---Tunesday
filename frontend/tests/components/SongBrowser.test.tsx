import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SongBrowser from "../../src/components/SongBrowser";

const mockSongList = vi.fn();

vi.mock("../../src/components/SongList", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => {
    mockSongList(props);
    return (
      <div data-testid={`song-list-${props.genre as string}`} data-row={props.rowIndex}>
        {props.genre}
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
