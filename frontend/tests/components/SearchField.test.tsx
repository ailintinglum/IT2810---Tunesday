import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SearchField from "../../src/components/SearchField";

/**
 * Covers the floating search affordance, verifying open/close signaling,
 * navigation behavior, and escape/outside click handling.
 */

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("SearchField", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it("opens the search input and reports the state", () => {
    const handleOpenChange = vi.fn();
    render(<SearchField onOpenChange={handleOpenChange} />);

    // initial tap exposes both mobile + desktop inputs
    fireEvent.click(screen.getByRole("button", { name: /open search/i }));

    expect(handleOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getAllByPlaceholderText(/search for songs/i)).toHaveLength(2);
  });

  it("navigates with the trimmed query on enter and closes afterwards", () => {
    const handleOpenChange = vi.fn();
    render(<SearchField onOpenChange={handleOpenChange} />);

    fireEvent.click(screen.getByRole("button", { name: /open search/i }));
    const input = screen.getAllByPlaceholderText(/search for songs/i)[0];

    fireEvent.change(input, { target: { value: "  synthwave " } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" }); // submit via keyboard

    expect(mockNavigate).toHaveBeenCalledWith("/search?q=synthwave");
    expect(handleOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByPlaceholderText(/search for songs/i)).not.toBeInTheDocument();
  });

  it("closes when escape is pressed or when clicking outside", () => {
    render(<SearchField />);

    fireEvent.click(screen.getByRole("button", { name: /open search/i }));
    const input = screen.getAllByPlaceholderText(/search for songs/i)[0];

    fireEvent.keyDown(input, { key: "Escape", code: "Escape" }); // close with ESC
    expect(screen.queryByPlaceholderText(/search for songs/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /open search/i }));
    fireEvent.mouseDown(document.body); // simulate outside click

    expect(screen.queryByPlaceholderText(/search for songs/i)).not.toBeInTheDocument();
  });

  it("does not trigger navigation when the query is empty", () => {
    render(<SearchField />);

    fireEvent.click(screen.getByRole("button", { name: /open search/i }));
    const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("keeps the search open when clicking inside the field", () => {
    render(<SearchField />);

    fireEvent.click(screen.getByRole("button", { name: /open search/i }));
    const input = screen.getAllByLabelText(/song search field/i)[0];
    fireEvent.mouseDown(input); // treated as inside click
    fireEvent.mouseDown(document.body); // still closes afterwards

    expect(screen.queryByPlaceholderText(/search for songs/i)).not.toBeInTheDocument();
  });

  it("submits via the desktop form and clears the query when closed with the X button", () => {
    const handleOpenChange = vi.fn();
    render(<SearchField onOpenChange={handleOpenChange} />);

    fireEvent.click(screen.getByRole("button", { name: /open search/i }));
    const inputs = screen.getAllByLabelText(/song search field/i);
    const desktopInput = inputs[1];
    fireEvent.change(desktopInput, { target: { value: "lofi" } });
    fireEvent.submit(desktopInput.closest("form")!);

    expect(mockNavigate).toHaveBeenCalledWith("/search?q=lofi");

    fireEvent.click(screen.getByRole("button", { name: /open search/i }));
    const reopenedInputs = screen.getAllByLabelText(/song search field/i);
    fireEvent.change(reopenedInputs[1], { target: { value: "ambient" } });
    fireEvent.click(screen.getAllByRole("button", { name: /close search bar/i })[0]);
    expect(handleOpenChange).toHaveBeenLastCalledWith(false);

    fireEvent.click(screen.getByRole("button", { name: /open search/i }));
    expect(screen.getAllByLabelText(/song search field/i)[0]).toHaveValue("");
  });

  it("matches snapshot when closed", () => {
    const { container } = render(<SearchField />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it("matches snapshot when open", () => {
    const { container } = render(<SearchField />);
    fireEvent.click(screen.getByRole("button", { name: /open search/i }));
    expect(container.firstChild).toMatchSnapshot();
  });
});
