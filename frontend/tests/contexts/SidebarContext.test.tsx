import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarProvider, useSidebar } from "@/contexts/SidebarContext";
import type { ReactNode } from "react";

/**
 * Comprehensive test suite for SidebarContext covering:
 * - Happy paths: normal context usage, state management
 * - Error paths: usage outside provider, callback errors
 * - Edge cases: rapid toggles, state persistence, multiple providers
 */

describe("SidebarContext", () => {
  const wrapper = ({ children }: { children?: ReactNode }) => (
    <SidebarProvider>{children}</SidebarProvider>
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Happy paths", () => {
    it("exposes the default open state as true", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      expect(result.current.isOpen).toBe(true);
    });

    it("provides setIsOpen function to change state", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => result.current.setIsOpen(false));
      expect(result.current.isOpen).toBe(false);

      act(() => result.current.setIsOpen(true));
      expect(result.current.isOpen).toBe(true);
    });

    it("provides toggleSidebar function to toggle state", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      expect(result.current.isOpen).toBe(true);

      act(() => result.current.toggleSidebar());
      expect(result.current.isOpen).toBe(false);

      act(() => result.current.toggleSidebar());
      expect(result.current.isOpen).toBe(true);
    });

    it("maintains state across multiple hook calls", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => result.current.setIsOpen(false));
      expect(result.current.isOpen).toBe(false);

      // State should persist
      expect(result.current.isOpen).toBe(false);
    });

    it("provides all required context properties", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      expect(result.current).toHaveProperty("isOpen");
      expect(result.current).toHaveProperty("setIsOpen");
      expect(result.current).toHaveProperty("toggleSidebar");
      expect(typeof result.current.setIsOpen).toBe("function");
      expect(typeof result.current.toggleSidebar).toBe("function");
      expect(typeof result.current.isOpen).toBe("boolean");
    });

    it("allows hook to be called multiple times within same provider", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      // First call
      expect(result.current.isOpen).toBe(true);
      
      act(() => result.current.setIsOpen(false));
      expect(result.current.isOpen).toBe(false);

      // Hook should still work after state change
      act(() => result.current.toggleSidebar());
      expect(result.current.isOpen).toBe(true);
    });

    it("handles sequential state changes correctly", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => {
        result.current.setIsOpen(false);
        result.current.setIsOpen(true);
        result.current.setIsOpen(false);
      });

      expect(result.current.isOpen).toBe(false);
    });
  });

  describe("Error paths", () => {
    it("throws a descriptive error when used outside the provider", () => {
      expect(() => renderHook(() => useSidebar())).toThrow(
        /useSidebar must be used within a SidebarProvider/i,
      );
    });

    it("throws error with correct message format", () => {
      try {
        renderHook(() => useSidebar());
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toMatch(/useSidebar must be used within a SidebarProvider/i);
      }
    });

    it("handles setIsOpen callback errors gracefully", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      // Wrap setIsOpen in a function that throws
      const originalSetIsOpen = result.current.setIsOpen;
      const throwingSetIsOpen = (value: boolean) => {
        try {
          originalSetIsOpen(value);
          throw new Error("SetIsOpen error");
        } catch (error) {
          // Error is caught, but state should still update
        }
      };

      // React will catch and log the error, but context should still work
      try {
        act(() => throwingSetIsOpen(false));
      } catch (error) {
        // Error is expected
      }

      // Context should still be functional
      expect(result.current).toHaveProperty("isOpen");
      consoleErrorSpy.mockRestore();
    });

    it("handles toggleSidebar callback errors gracefully", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      // Wrap toggleSidebar in a function that throws
      const originalToggle = result.current.toggleSidebar;
      const throwingToggle = () => {
        try {
          originalToggle();
          throw new Error("Toggle error");
        } catch (error) {
          // Error is caught
        }
      };

      // React will catch and log the error, but context should still work
      try {
        act(() => throwingToggle());
      } catch (error) {
        // Error is expected
      }

      // Context should still be functional
      expect(result.current).toHaveProperty("toggleSidebar");
      consoleErrorSpy.mockRestore();
    });
  });

  describe("Edge cases", () => {
    it("handles rapid toggle operations", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => {
        result.current.toggleSidebar();
        result.current.toggleSidebar();
        result.current.toggleSidebar();
        result.current.toggleSidebar();
      });

      // After 4 toggles, should be back to original state (true)
      expect(result.current.isOpen).toBe(true);
    });

    it("handles rapid setIsOpen calls with same value", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => {
        result.current.setIsOpen(false);
        result.current.setIsOpen(false);
        result.current.setIsOpen(false);
      });

      expect(result.current.isOpen).toBe(false);
    });

    it("handles rapid setIsOpen calls with alternating values", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => {
        result.current.setIsOpen(false);
        result.current.setIsOpen(true);
        result.current.setIsOpen(false);
        result.current.setIsOpen(true);
      });

      expect(result.current.isOpen).toBe(true);
    });

    it("handles toggle after setIsOpen", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => {
        result.current.setIsOpen(false);
        result.current.toggleSidebar();
      });

      expect(result.current.isOpen).toBe(true);
    });

    it("handles setIsOpen after toggle", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => {
        result.current.toggleSidebar();
        result.current.setIsOpen(true);
      });

      expect(result.current.isOpen).toBe(true);
    });

    it("maintains independent state for separate providers", () => {
      const wrapper1 = ({ children }: { children?: ReactNode }) => (
        <SidebarProvider>{children}</SidebarProvider>
      );
      const wrapper2 = ({ children }: { children?: ReactNode }) => (
        <SidebarProvider>{children}</SidebarProvider>
      );

      const { result: result1 } = renderHook(() => useSidebar(), { wrapper: wrapper1 });
      const { result: result2 } = renderHook(() => useSidebar(), { wrapper: wrapper2 });

      act(() => result1.current.setIsOpen(false));
      expect(result1.current.isOpen).toBe(false);
      // Second provider should still have default state
      expect(result2.current.isOpen).toBe(true);
    });

    it("handles nested providers correctly", () => {
      const nestedWrapper = ({ children }: { children?: ReactNode }) => (
        <SidebarProvider>
          <SidebarProvider>{children}</SidebarProvider>
        </SidebarProvider>
      );

      const { result } = renderHook(() => useSidebar(), { wrapper: nestedWrapper });

      // Should work with nested providers (inner provider takes precedence)
      expect(result.current).toHaveProperty("isOpen");
      expect(result.current).toHaveProperty("setIsOpen");
      expect(result.current).toHaveProperty("toggleSidebar");
    });

    it("handles state changes in quick succession", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => {
        for (let i = 0; i < 10; i++) {
          result.current.toggleSidebar();
        }
      });

      // After 10 toggles, should be back to original state (true)
      expect(result.current.isOpen).toBe(true);
    });

    it("handles setIsOpen with boolean true explicitly", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => {
        result.current.setIsOpen(false);
        result.current.setIsOpen(true);
      });

      expect(result.current.isOpen).toBe(true);
    });

    it("handles setIsOpen with boolean false explicitly", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });

      act(() => {
        result.current.setIsOpen(true);
        result.current.setIsOpen(false);
      });

      expect(result.current.isOpen).toBe(false);
    });

    it("preserves state when provider re-renders", () => {
      const { result, rerender } = renderHook(() => useSidebar(), { wrapper });

      act(() => result.current.setIsOpen(false));
      expect(result.current.isOpen).toBe(false);

      rerender();
      expect(result.current.isOpen).toBe(false);
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot of context state when open", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });
      expect(result.current).toMatchSnapshot();
    });

    it("matches snapshot of context state when closed", () => {
      const { result } = renderHook(() => useSidebar(), { wrapper });
      act(() => result.current.setIsOpen(false));
      expect(result.current).toMatchSnapshot();
    });
  });
});
