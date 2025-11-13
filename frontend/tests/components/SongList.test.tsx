// import { fireEvent, render, screen } from "@testing-library/react";
// import { describe, expect, it, vi } from "vitest";
// import SongList from "../../src/components/SongList";
// import type { Song } from "../../src/types/Song";

// /**
//  * Confirms the horizontal song carousel renders category labels
//  * and bubbles selections back through the `onSelect` callback.
//  */

// const songs: Song[] = [
//   {
//     id: "1",
//     title: "Cardigan",
//     artist: "Taylor Swift",
//     album: "Folklore",
//     duration: "240",
//     genre: "Indie",
//     cover: "cover.jpg",
//     year: 2020,
//     audioUrl: "",
//     favourite: false,
//   },
// ];

// describe("SongList", () => {
//   it("renders the category name and each song card", () => {
//     render(<SongList songs={songs} category="Indie" />);

//     // category title is uppercased in component
//     expect(screen.getByText("INDIE")).toBeInTheDocument();
//     expect(screen.getByText("Cardigan")).toBeInTheDocument();
//   });

//   it("emits the selected song when a card is clicked", () => {
//     const onSelect = vi.fn();
//     render(<SongList songs={songs} category="Indie" onSelect={onSelect} />);

//     fireEvent.click(screen.getByRole("button", { name: /select cardigan by taylor swift/i }));
//     // expect the exact song object to bubble up
//     expect(onSelect).toHaveBeenCalledWith(songs[0]);
//   });

//   it("matches snapshot for song list with category", () => {
//     const { container } = render(<SongList songs={songs} category="Indie" />);
//     expect(container.firstChild).toMatchSnapshot();
//   });
// });
