import { renderHook, act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SidebarProvider } from "../../src/contexts/SidebarContext";
import { useSidebar } from "../../src/hooks/useSidebar";
import type { ReactNode } from "react";

/**
 * Directly validates the Sidebar context behaviour (default state, toggle helper,
 * and guard clause when the hook is called outside its provider).
 */
describe("SidebarContext", () => {
  const wrapper = ({ children }: { children?: ReactNode }) => (
    <SidebarProvider>{children}</SidebarProvider>
  );

  it("exposes the default open state and toggle helpers", () => {
    const { result } = renderHook(() => useSidebar(), { wrapper });

    expect(result.current.isOpen).toBe(true);

    act(() => result.current.toggleSidebar());
    expect(result.current.isOpen).toBe(false);

    act(() => result.current.setIsOpen(true));
    expect(result.current.isOpen).toBe(true);
  });

  it("throws a descriptive error when used outside the provider", () => {
    expect(() => renderHook(() => useSidebar())).toThrow(
      /useSidebar must be used within a SidebarProvider/i,
    );
  });

  it("matches snapshot of context state", () => {
    const { result } = renderHook(() => useSidebar(), { wrapper });
    expect(result.current).toMatchSnapshot();
  });
});
