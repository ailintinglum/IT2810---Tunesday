import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SongTableHeader from "../../src/components/SongTableHeader";

/**
 * Keeps the sortable header UX stable by checking menu toggles,
 * option callbacks, and outside-click dismissal.
 */

describe("SongTableHeader", () => {
  it("opens the column menu and forwards option selections", () => {
    const onOptionSelect = vi.fn();
    render(
      <SongTableHeader
        activeSortMode="BEST_MATCH"
        activeSortField={null}
        onOptionSelect={onOptionSelect}
      />,
    );

    fireEvent.click(screen.getByLabelText(/change title sort order/i));
    fireEvent.click(screen.getByRole("menuitemradio", { name: /a-z/i }));

    expect(onOptionSelect).toHaveBeenCalledWith("TITLE", "A_Z");
  });

  it("closes the menu when clicking outside", () => {
    render(
      <SongTableHeader
        activeSortMode="TITLE_ASC"
        activeSortField="ARTIST"
        onOptionSelect={() => {}}
      />,
    );

    fireEvent.click(screen.getByLabelText(/change artist sort order/i)); // open ARTIST menu
    expect(screen.getByRole("menu")).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("matches snapshot with active sort mode", () => {
    const { container } = render(
      <SongTableHeader
        activeSortMode="TITLE_ASC"
        activeSortField="TITLE"
        onOptionSelect={() => {}}
      />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});
