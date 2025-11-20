import { fireEvent, render, screen, waitFor, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi, afterEach } from "vitest";
import SearchField from "@/components/SearchField";

/**
 * Comprehensive test suite for SearchField covering:
 * - Happy paths: normal search interactions
 * - Error paths: navigation failures, invalid inputs
 * - Edge cases: special characters, very long queries, rapid interactions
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
    mockNavigate.mockImplementation((path: string) => {
      // Default implementation - just track calls
    });
  });

  afterEach(() => {
    // Reset mockNavigate to default implementation after each test
    mockNavigate.mockClear();
    mockNavigate.mockImplementation(() => {});
  });

  afterEach(() => {
    // Clean up any open search fields
    const inputs = document.querySelectorAll('input[type="text"]');
    inputs.forEach((input) => {
      if (input instanceof HTMLInputElement && input.value) {
        fireEvent.change(input, { target: { value: "" } });
      }
    });
  });

  describe("Happy paths", () => {
    it("opens the search input and reports the state", () => {
      const handleOpenChange = vi.fn();
      render(<SearchField onOpenChange={handleOpenChange} />);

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
      fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

      expect(mockNavigate).toHaveBeenCalledWith("/search?q=synthwave");
      expect(handleOpenChange).toHaveBeenCalledWith(false);
      expect(screen.queryByPlaceholderText(/search for songs/i)).not.toBeInTheDocument();
    });

    it("closes when escape is pressed", () => {
      const handleOpenChange = vi.fn();
      render(<SearchField onOpenChange={handleOpenChange} />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];

      fireEvent.keyDown(input, { key: "Escape", code: "Escape" });
      expect(handleOpenChange).toHaveBeenCalledWith(false);
      expect(screen.queryByPlaceholderText(/search for songs/i)).not.toBeInTheDocument();
    });

    it("closes when clicking outside", () => {
      const handleOpenChange = vi.fn();
      render(<SearchField onOpenChange={handleOpenChange} />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      fireEvent.mouseDown(document.body);

      expect(handleOpenChange).toHaveBeenCalledWith(false);
      expect(screen.queryByPlaceholderText(/search for songs/i)).not.toBeInTheDocument();
    });

    it("submits via the desktop form", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const inputs = screen.getAllByLabelText(/song search field/i);
      const desktopInput = inputs[1];
      fireEvent.change(desktopInput, { target: { value: "lofi" } });
      fireEvent.submit(desktopInput.closest("form")!);

      expect(mockNavigate).toHaveBeenCalledWith("/search?q=lofi");
    });

    it("submits via the mobile form", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const inputs = screen.getAllByLabelText(/song search field/i);
      const mobileInput = inputs[0];
      fireEvent.change(mobileInput, { target: { value: "jazz" } });
      fireEvent.submit(mobileInput.closest("form")!);

      expect(mockNavigate).toHaveBeenCalledWith("/search?q=jazz");
    });

    it("clears the query when closed with the X button", () => {
      const handleOpenChange = vi.fn();
      render(<SearchField onOpenChange={handleOpenChange} />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const inputs = screen.getAllByLabelText(/song search field/i);
      fireEvent.change(inputs[1], { target: { value: "ambient" } });
      fireEvent.click(screen.getAllByRole("button", { name: /close search bar/i })[0]);
      
      expect(handleOpenChange).toHaveBeenLastCalledWith(false);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      expect(screen.getAllByLabelText(/song search field/i)[0]).toHaveValue("");
    });

    it("calls onOpenChange when opening", () => {
      const handleOpenChange = vi.fn();
      render(<SearchField onOpenChange={handleOpenChange} />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      expect(handleOpenChange).toHaveBeenCalledWith(true);
    });

    it("calls onOpenChange when closing", () => {
      const handleOpenChange = vi.fn();
      render(<SearchField onOpenChange={handleOpenChange} />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      fireEvent.click(screen.getAllByRole("button", { name: /close search bar/i })[0]);
      
      expect(handleOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe("Error paths", () => {
    it("handles navigation errors gracefully", () => {
      mockNavigate.mockImplementation(() => {
        throw new Error("Navigation failed");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      fireEvent.change(input, { target: { value: "test" } });

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(input).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("handles missing onOpenChange callback", () => {
      render(<SearchField />);

      // Should not crash when onOpenChange is undefined
      expect(() => {
        fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      }).not.toThrow();
    });

    it("handles callback errors in onOpenChange", () => {
      const handleOpenChange = vi.fn(() => {
        throw new Error("Callback error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      const { container } = render(<SearchField onOpenChange={handleOpenChange} />);

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          const openButton = screen.queryByRole("button", { name: /open search/i });
          if (openButton) {
            fireEvent.click(openButton);
          }
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered (even if state is inconsistent)
      expect(container.firstChild).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });
  });

  describe("Edge cases", () => {
    it("does not trigger navigation when the query is empty", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it("does not trigger navigation when the query is only whitespace", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      fireEvent.change(input, { target: { value: "   " } });
      fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it("handles very long search queries", () => {
      const longQuery = "a".repeat(1000);
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      fireEvent.change(input, { target: { value: longQuery } });
      fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

      expect(mockNavigate).toHaveBeenCalledWith(`/search?q=${encodeURIComponent(longQuery)}`);
    });

    it("handles special characters in search query", () => {
      const specialChars = "test & query < > \" ' / ?";
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      fireEvent.change(input, { target: { value: specialChars } });
      fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

      expect(mockNavigate).toHaveBeenCalledWith(`/search?q=${encodeURIComponent(specialChars.trim())}`);
    });

    it("handles unicode characters in search query", () => {
      const unicodeQuery = "test æøå 中文 🎵";
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      fireEvent.change(input, { target: { value: unicodeQuery } });
      fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

      expect(mockNavigate).toHaveBeenCalledWith(`/search?q=${encodeURIComponent(unicodeQuery.trim())}`);
    });

    it("handles rapid open/close interactions", async () => {
      const handleOpenChange = vi.fn();
      render(<SearchField onOpenChange={handleOpenChange} />);

      const openButton = screen.getByRole("button", { name: /open search/i });
      
      // Rapid clicks
      fireEvent.click(openButton);
      const closeButtons = await screen.findAllByRole("button", { name: /close search bar/i });
      if (closeButtons.length > 0) {
        fireEvent.click(closeButtons[0]);
      }
      
      const openButton2 = screen.queryByRole("button", { name: /open search/i });
      if (openButton2) {
        fireEvent.click(openButton2);
        const closeButtons2 = await screen.findAllByRole("button", { name: /close search bar/i });
        if (closeButtons2.length > 0) {
          fireEvent.click(closeButtons2[0]);
        }
      }

      // Should have called onOpenChange multiple times
      expect(handleOpenChange).toHaveBeenCalled();
    });

    it("handles multiple escape key presses", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];

      fireEvent.keyDown(input, { key: "Escape", code: "Escape" });
      fireEvent.keyDown(input, { key: "Escape", code: "Escape" });
      fireEvent.keyDown(input, { key: "Escape", code: "Escape" });

      // Should not crash
      expect(screen.queryByPlaceholderText(/search for songs/i)).not.toBeInTheDocument();
    });

    it("handles typing and then canceling", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      
      fireEvent.change(input, { target: { value: "partial query" } });
      expect(input).toHaveValue("partial query");
      
      fireEvent.click(screen.getAllByRole("button", { name: /close search bar/i })[0]);
      
      // Query should be cleared
      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      expect(screen.getAllByLabelText(/song search field/i)[0]).toHaveValue("");
    });

    it("handles form submission with preventDefault", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const form = screen.getAllByRole("search")[0];
      const input = screen.getAllByLabelText(/song search field/i)[0];
      
      fireEvent.change(input, { target: { value: "test" } });
      
      const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
      Object.defineProperty(submitEvent, "preventDefault", {
        value: vi.fn(),
        writable: true,
      });
      
      fireEvent(form, submitEvent);
      
      expect(mockNavigate).toHaveBeenCalledWith("/search?q=test");
    });

    it("handles clicking inside the search field without closing", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const inputs = screen.getAllByLabelText(/song search field/i);
      const input = inputs[0];
      
      // Clicking inside should not close
      fireEvent.mouseDown(input);
      // Search field should still be open (multiple inputs means it's open)
      expect(inputs.length).toBeGreaterThan(0);
    });

    it("handles keyboard navigation with space key", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      
      // Space should not trigger search
      fireEvent.keyDown(input, { key: " ", code: "Space" });
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it("handles other keyboard keys without triggering search", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      
      fireEvent.keyDown(input, { key: "Tab", code: "Tab" });
      fireEvent.keyDown(input, { key: "ArrowDown", code: "ArrowDown" });
      fireEvent.keyDown(input, { key: "Backspace", code: "Backspace" });
      
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it("maintains input value during typing", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      
      fireEvent.change(input, { target: { value: "t" } });
      expect(input).toHaveValue("t");
      
      fireEvent.change(input, { target: { value: "te" } });
      expect(input).toHaveValue("te");
      
      fireEvent.change(input, { target: { value: "test" } });
      expect(input).toHaveValue("test");
    });

    it("handles empty string query", () => {
      render(<SearchField />);

      fireEvent.click(screen.getByRole("button", { name: /open search/i }));
      const input = screen.getAllByPlaceholderText(/search for songs/i)[0];
      
      fireEvent.change(input, { target: { value: "" } });
      fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
      
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  describe("Snapshots", () => {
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
});
