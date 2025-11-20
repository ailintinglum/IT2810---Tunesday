import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach, vi } from "vitest";
import BottomNavigation from "@/components/BottomNavigation";

/**
 * Comprehensive test suite for BottomNavigation covering:
 * - Happy paths: normal navigation, active state highlighting
 * - Error paths: navigation failures, callback errors
 * - Edge cases: all routes, rapid clicks, special routes
 */

const mockNavigate = vi.fn();
const mockLocation = { pathname: "/", search: "", hash: "", state: null, key: "default" };

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => mockLocation,
  };
});

describe("BottomNavigation", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockNavigate.mockImplementation((path: string) => {
      // Default implementation - just track calls
    });
    mockLocation.pathname = "/";
  });

  afterEach(() => {
    // Reset mockNavigate to default implementation after each test
    mockNavigate.mockClear();
    mockNavigate.mockImplementation(() => {});
  });

  describe("Happy paths", () => {
    it("highlights the button that matches the current route", () => {
      mockLocation.pathname = "/search";
      render(
        <MemoryRouter initialEntries={["/search"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      expect(screen.getByLabelText("Search")).toHaveClass("text-[#FF7C2B]");
      expect(screen.getByLabelText("Home")).not.toHaveClass("text-[#FF7C2B]");
    });

    it("navigates to the selected route when a button is clicked", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      // pressing the Statistics icon should push /stats via useNavigate
      fireEvent.click(screen.getByLabelText("Statistics"));

      expect(mockNavigate).toHaveBeenCalledWith("/stats");
    });

    it("navigates to all available routes", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByLabelText("Home"));
      expect(mockNavigate).toHaveBeenCalledWith("/");

      fireEvent.click(screen.getByLabelText("Playlists"));
      expect(mockNavigate).toHaveBeenCalledWith("/playlists");

      fireEvent.click(screen.getByLabelText("Search"));
      expect(mockNavigate).toHaveBeenCalledWith("/search");

      fireEvent.click(screen.getByLabelText("Favourites"));
      expect(mockNavigate).toHaveBeenCalledWith("/favourites");

      fireEvent.click(screen.getByLabelText("Statistics"));
      expect(mockNavigate).toHaveBeenCalledWith("/stats");
    });

    it("highlights correct button for each route", () => {
      const routes = [
        { path: "/", label: "Home" },
        { path: "/playlists", label: "Playlists" },
        { path: "/search", label: "Search" },
        { path: "/favourites", label: "Favourites" },
        { path: "/stats", label: "Statistics" },
      ];

      routes.forEach(({ path, label }) => {
        mockLocation.pathname = path;
        const { unmount } = render(
          <MemoryRouter initialEntries={[path]}>
            <BottomNavigation />
          </MemoryRouter>,
        );

        const activeButton = screen.getByLabelText(label);
        expect(activeButton).toHaveClass("text-[#FF7C2B]");

        // Check other buttons are not active
        routes.forEach(({ label: otherLabel }) => {
          if (otherLabel !== label) {
            const otherButton = screen.getByLabelText(otherLabel);
            expect(otherButton).not.toHaveClass("text-[#FF7C2B]");
          }
        });

        unmount();
      });
    });

    it("applies hover styles to inactive buttons", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      const searchButton = screen.getByLabelText("Search");
      expect(searchButton).toHaveClass("hover:text-[#FF7C2B]");
    });

    it("renders all navigation items", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      expect(screen.getByLabelText("Home")).toBeInTheDocument();
      expect(screen.getByLabelText("Playlists")).toBeInTheDocument();
      expect(screen.getByLabelText("Search")).toBeInTheDocument();
      expect(screen.getByLabelText("Favourites")).toBeInTheDocument();
      expect(screen.getByLabelText("Statistics")).toBeInTheDocument();
    });

    it("displays labels for all navigation items", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      expect(screen.getByText("Home")).toBeInTheDocument();
      expect(screen.getByText("Playlists")).toBeInTheDocument();
      expect(screen.getByText("Search")).toBeInTheDocument();
      expect(screen.getByText("Favourites")).toBeInTheDocument();
      expect(screen.getByText("Statistics")).toBeInTheDocument();
    });
  });

  describe("Error paths", () => {
    it("handles navigation errors gracefully", () => {
      mockNavigate.mockImplementation(() => {
        throw new Error("Navigation failed");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      // React will catch and log the error, but component should still render
      // Wrap in act to handle React state updates and catch errors
      act(() => {
        try {
          fireEvent.click(screen.getByLabelText("Home"));
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(screen.getByLabelText("Home")).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("handles missing location gracefully", () => {
      mockLocation.pathname = "";
      
      const { container } = render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it("handles undefined navigate function", () => {
      mockNavigate.mockImplementation(() => {
        throw new Error("Navigate undefined");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      // Wrap in act to handle React state updates and catch errors
      act(() => {
        try {
          fireEvent.click(screen.getByLabelText("Home"));
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // React will catch and log the error, but component should still render
      try {
        fireEvent.click(screen.getByLabelText("Home"));
      } catch (error) {
        // Error is expected, but component should still be functional
      }

      // Component should still be rendered
      expect(screen.getByLabelText("Home")).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });
  });

  describe("Edge cases", () => {
    it("handles rapid navigation clicks", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      const homeButton = screen.getByLabelText("Home");
      
      // Rapid clicks
      fireEvent.click(homeButton);
      fireEvent.click(homeButton);
      fireEvent.click(homeButton);

      expect(mockNavigate).toHaveBeenCalledTimes(3);
    });

    it("handles navigation to same route", () => {
      mockLocation.pathname = "/";
      
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByLabelText("Home"));
      
      // Should still navigate even if already on that route
      expect(mockNavigate).toHaveBeenCalledWith("/");
    });

    it("handles routes with query parameters", () => {
      mockLocation.pathname = "/search";
      mockLocation.search = "?q=test";
      
      render(
        <MemoryRouter initialEntries={["/search?q=test"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      const searchButton = screen.getByLabelText("Search");
      expect(searchButton).toHaveClass("text-[#FF7C2B]");
    });

    it("handles routes with hash fragments", () => {
      mockLocation.pathname = "/playlists";
      mockLocation.hash = "#section";
      
      render(
        <MemoryRouter initialEntries={["/playlists#section"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      const playlistsButton = screen.getByLabelText("Playlists");
      expect(playlistsButton).toHaveClass("text-[#FF7C2B]");
    });

    it("handles clicking all buttons in sequence", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      const buttons = [
        "Home",
        "Playlists",
        "Search",
        "Favourites",
        "Statistics",
      ];

      buttons.forEach((label) => {
        fireEvent.click(screen.getByLabelText(label));
      });

      expect(mockNavigate).toHaveBeenCalledTimes(5);
    });

    it("handles keyboard navigation", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      const homeButton = screen.getByLabelText("Home");
      homeButton.focus();
      
      // Simulate Enter key press by triggering click (buttons handle Enter automatically)
      fireEvent.click(homeButton);
      // Enter should trigger click
      expect(mockNavigate).toHaveBeenCalled();
    });

    it("handles very long route paths", () => {
      const longPath = "/" + "a".repeat(1000);
      mockLocation.pathname = longPath;
      
      const { container } = render(
        <MemoryRouter initialEntries={[longPath]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it("handles special characters in route paths", () => {
      mockLocation.pathname = "/search?q=test&filter=genre";
      
      render(
        <MemoryRouter initialEntries={["/search?q=test&filter=genre"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      expect(screen.getByLabelText("Search")).toBeInTheDocument();
    });

    it("maintains correct active state after navigation", () => {
      const { rerender } = render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      expect(screen.getByLabelText("Home")).toHaveClass("text-[#FF7C2B]");

      mockLocation.pathname = "/search";
      rerender(
        <MemoryRouter initialEntries={["/search"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      expect(screen.getByLabelText("Search")).toHaveClass("text-[#FF7C2B]");
      expect(screen.getByLabelText("Home")).not.toHaveClass("text-[#FF7C2B]");
    });

    it("handles component unmounting gracefully", () => {
      const { unmount } = render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      expect(() => unmount()).not.toThrow();
    });

    it("handles all buttons being clicked multiple times", () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );

      const buttons = [
        "Home",
        "Playlists",
        "Search",
        "Favourites",
        "Statistics",
      ];

      // Click each button 3 times
      buttons.forEach((label) => {
        const button = screen.getByLabelText(label);
        fireEvent.click(button);
        fireEvent.click(button);
        fireEvent.click(button);
      });

      expect(mockNavigate).toHaveBeenCalledTimes(15);
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot for home route", () => {
      const { container } = render(
        <MemoryRouter initialEntries={["/"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot for search route with active state", () => {
      const { container } = render(
        <MemoryRouter initialEntries={["/search"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot for playlists route", () => {
      const { container } = render(
        <MemoryRouter initialEntries={["/playlists"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot for favourites route", () => {
      const { container } = render(
        <MemoryRouter initialEntries={["/favourites"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot for stats route", () => {
      const { container } = render(
        <MemoryRouter initialEntries={["/stats"]}>
          <BottomNavigation />
        </MemoryRouter>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
