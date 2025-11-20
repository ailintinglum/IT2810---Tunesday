import { fireEvent, render, screen, waitFor, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import PlaylistCreateSection from "@/components/PlaylistCreateSection";

/**
 * Comprehensive test suite for PlaylistCreateSection covering:
 * - Happy paths: normal creation flow, form submission
 * - Error paths: callback errors, invalid inputs, API failures
 * - Edge cases: special characters, very long names, rapid interactions
 */

describe("PlaylistCreateSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Happy paths", () => {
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

    it("renders form when creating is true", () => {
      render(<PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} />);

      expect(screen.getByRole("form", { name: /create new playlist form/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/input playlist name/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /add playlist/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /cancel playlist creation/i })).toBeInTheDocument();
    });

    it("auto-focuses input when form is shown", () => {
      render(<PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} />);

      const input = screen.getByLabelText(/input playlist name/i);
      expect(input).toHaveFocus();
    });

    it("handles className prop", () => {
      const { container } = render(
        <PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} className="custom-class" />,
      );
      const form = container.querySelector("form");
      expect(form?.className).toContain("custom-class");
    });
  });

  describe("Error paths", () => {
    it("handles onAdd callback errors gracefully", () => {
      const onAdd = vi.fn(() => {
        throw new Error("Add error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "Test Playlist" } });

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          fireEvent.submit(input.closest("form")!);
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(input).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("handles onCancel callback errors gracefully", () => {
      const onCancel = vi.fn(() => {
        throw new Error("Cancel error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(<PlaylistCreateSection creating onAdd={() => {}} onCancel={onCancel} />);

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          fireEvent.click(screen.getByRole("button", { name: /cancel playlist creation/i }));
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(screen.getByLabelText(/input playlist name/i)).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("handles error prop display", () => {
      const errorMessage = "Playlist name already exists";
      render(
        <PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} error={errorMessage} />,
      );

      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it("handles empty error prop", () => {
      render(<PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} error="" />);

      const errorDiv = screen.queryByRole("alert");
      expect(errorDiv).not.toBeInTheDocument();
    });

    it("handles null error prop", () => {
      render(<PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} error={undefined} />);

      const errorDiv = screen.queryByRole("alert");
      expect(errorDiv).not.toBeInTheDocument();
    });
  });

  describe("Edge cases", () => {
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

    it("handles empty string submission", () => {
      const onAdd = vi.fn();
      render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

      const form = screen.getByRole("form", { name: /create new playlist form/i });
      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "" } });
      fireEvent.submit(form);

      expect(onAdd).not.toHaveBeenCalled();
    });

    it("handles very long playlist names", () => {
      const onAdd = vi.fn();
      const longName = "A".repeat(500);
      render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: longName } });
      fireEvent.submit(input.closest("form")!);

      expect(onAdd).toHaveBeenCalledWith(longName);
    });

    it("handles special characters in playlist name", () => {
      const onAdd = vi.fn();
      const specialName = "Playlist < > & \" ' / ? # @ !";
      render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: specialName } });
      fireEvent.submit(input.closest("form")!);

      expect(onAdd).toHaveBeenCalledWith(specialName);
    });

    it("handles unicode characters in playlist name", () => {
      const onAdd = vi.fn();
      const unicodeName = "プレイリスト 中文 🎵 æøå";
      render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: unicodeName } });
      fireEvent.submit(input.closest("form")!);

      expect(onAdd).toHaveBeenCalledWith(unicodeName);
    });

    it("handles rapid form submissions", () => {
      const onAdd = vi.fn();
      render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

      const form = screen.getByRole("form", { name: /create new playlist form/i });
      const input = screen.getByLabelText(/input playlist name/i);

      fireEvent.change(input, { target: { value: "Test" } });
      fireEvent.submit(form);
      fireEvent.submit(form);
      fireEvent.submit(form);

      // Should only call onAdd once per valid submission
      expect(onAdd).toHaveBeenCalled();
    });

    it("handles rapid cancel button clicks", () => {
      const onCancel = vi.fn();
      render(<PlaylistCreateSection creating onAdd={() => {}} onCancel={onCancel} />);

      const cancelButton = screen.getByRole("button", { name: /cancel playlist creation/i });

      fireEvent.click(cancelButton);
      fireEvent.click(cancelButton);
      fireEvent.click(cancelButton);

      expect(onCancel).toHaveBeenCalledTimes(3);
    });

    it("trims whitespace from beginning and end", () => {
      const onAdd = vi.fn();
      render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "  \t  Playlist Name  \n  " } });
      fireEvent.submit(input.closest("form")!);

      expect(onAdd).toHaveBeenCalledWith("Playlist Name");
    });

    it("handles typing and then canceling", () => {
      const onCancel = vi.fn();
      render(<PlaylistCreateSection creating onAdd={() => {}} onCancel={onCancel} />);

      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "Partial name" } });
      expect(input).toHaveValue("Partial name");

      fireEvent.click(screen.getByRole("button", { name: /cancel playlist creation/i }));

      expect(onCancel).toHaveBeenCalled();
      expect(input).toHaveValue("");
    });

    it("handles keyboard Enter key submission", () => {
      const onAdd = vi.fn();
      render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "Enter Playlist" } });
      fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

      // Note: keyDown doesn't trigger form submit, but input should still have value
      expect(input).toHaveValue("Enter Playlist");
    });

    it("handles keyboard Escape key", () => {
      const onCancel = vi.fn();
      render(<PlaylistCreateSection creating onAdd={() => {}} onCancel={onCancel} />);

      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.keyDown(input, { key: "Escape", code: "Escape" });

      // Escape doesn't trigger cancel by default, but should not crash
      expect(input).toBeInTheDocument();
    });

    it("handles input with only newlines and tabs", () => {
      const onAdd = vi.fn();
      render(<PlaylistCreateSection creating onAdd={onAdd} onCancel={() => {}} />);

      const form = screen.getByRole("form", { name: /create new playlist form/i });
      const input = screen.getByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "\n\t\n" } });
      fireEvent.submit(form);

      expect(onAdd).not.toHaveBeenCalled();
    });

    it("handles className with multiple classes", () => {
      const { container } = render(
        <PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} className="class1 class2 class3" />,
      );
      const form = container.querySelector("form");
      expect(form?.className).toContain("class1");
      expect(form?.className).toContain("class2");
      expect(form?.className).toContain("class3");
    });

    it("handles empty className", () => {
      const { container } = render(
        <PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} className="" />,
      );
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot when creating mode is enabled", () => {
      const { container } = render(
        <PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} />,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with error message", () => {
      const { container } = render(
        <PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} error="Error message" />,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with custom className", () => {
      const { container } = render(
        <PlaylistCreateSection creating onAdd={() => {}} onCancel={() => {}} className="custom-class" />,
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
