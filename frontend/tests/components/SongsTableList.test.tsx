import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SongsTableList from "@/components/SongsTableList";
import type { Song } from "@/types/Song";

/**
 * Covers list rendering, local sorting, and active-row highlighting for the tabular view.
 */

const songs: Song[] = [
  {
    id: "1",
    title: "Bravo",
    artist: "Artist B",
    album: "Album B",
    genre: "Rock",
    duration: "200",
    cover: "b.jpg",
    year: 2020,
    audioUrl: "",
    favourite: false,
  },
  {
    id: "2",
    title: "Alpha",
    artist: "Artist A",
    album: "Album A",
    genre: "Indie",
    duration: "210",
    cover: "a.jpg",
    year: 2020,
    audioUrl: "",
    favourite: false,
  },
];

describe("SongsTableList", () => {
  it("renders loading, error, and empty states", () => {
    const { rerender } = render(<SongsTableList songs={[]} loading />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    rerender(<SongsTableList songs={[]} error={{ message: "Boom" }} />);
    expect(screen.getByText(/failed to load songs from database/i)).toBeInTheDocument();

    rerender(<SongsTableList songs={[]} />); // fall through to empty-state copy
    expect(screen.getByText(/no songs available yet/i)).toBeInTheDocument();
  });

  it("sorts songs locally when selecting A-Z on the title column", () => {
    render(<SongsTableList songs={songs} />);

    let rows = screen.getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Bravo");

    fireEvent.click(screen.getByLabelText(/change title sort order/i)); // open menu
    fireEvent.click(screen.getByRole("menuitemradio", { name: /a-z/i }));

    rows = screen.getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Alpha");
  });

  it("emits the selected song and highlights the active row", () => {
    const onSelect = vi.fn();
    render(<SongsTableList songs={songs} onSelect={onSelect} activeSongId="2" />);

    const activeRowButton = screen.getByRole("button", { name: /alpha/i });
    fireEvent.click(activeRowButton);

    expect(onSelect).toHaveBeenCalledWith(songs[1]);
    expect(activeRowButton).toHaveAttribute("aria-current", "true");
  });

  it("matches snapshot with songs", () => {
    const { container } = render(<SongsTableList songs={songs} />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
