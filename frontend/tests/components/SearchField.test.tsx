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
