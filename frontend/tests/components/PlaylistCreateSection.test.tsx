import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import PlaylistCreateSection from "../../src/components/PlaylistCreateSection";

/**
 * Ensures the inline playlist creation UI respects the `creating` flag
 * and trims or clears user input at the correct interaction points.
 */

describe("PlaylistCreateSection", () => {
  it("renders nothing when creation mode is disabled", () => {
    const { container } = render(
      <PlaylistCreateSection creating={false} onAdd={() => {}} onCancel={() => {}} />,
    );

    expect(container.firstChild).toBeNull();
  });

  it("submits a trimmed name and resets the form", () => {
    const onAdd = vi.fn();
    render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

    const input = screen.getByLabelText(/input playlist name/i);
    fireEvent.change(input, { target: { value: "  Chill vibes  " } }); // simulate sloppy typing
    fireEvent.submit(input.closest("form")!);

    expect(onAdd).toHaveBeenCalledWith("Chill vibes");
    expect(input).toHaveValue("");
  });

  it("clears the input and calls onCancel when cancel is pressed", () => {
    const onCancel = vi.fn();
    render(<PlaylistCreateSection creating onAdd={() => {}} onCancel={onCancel} />);

    const input = screen.getByLabelText(/input playlist name/i);
    fireEvent.change(input, { target: { value: "Draft" } });
    fireEvent.click(screen.getByRole("button", { name: /cancel playlist creation/i })); // cancel flow

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue("");
  });

  it("ignores submissions that only contain whitespace", () => {
    const onAdd = vi.fn();
    render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

    const form = screen.getByRole("form", { name: /create new playlist form/i });
    const input = screen.getByLabelText(/input playlist name/i);
    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.submit(form);

    expect(onAdd).not.toHaveBeenCalled();
    expect(input).toHaveValue("   "); // value remains until user edits
  });

  it("matches snapshot when creating mode is enabled", () => {
    const { container } = render(
      <PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});
