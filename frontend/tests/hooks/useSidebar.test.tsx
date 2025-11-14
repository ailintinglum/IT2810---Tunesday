import { renderHook, act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SidebarProvider } from "../../src/contexts/SidebarContext";
import { useSidebar } from "../../src/hooks/useSidebar";

describe("useSidebar hook", () => {
  it("throws when used outside SidebarProvider", () => {
    expect(() => renderHook(() => useSidebar())).toThrow(
      /useSidebar must be used within a SidebarProvider/i,
    );
  });

  it("returns context values and updates state when used inside provider", () => {
    const wrapper = ({ children }: { children?: React.ReactNode }) => (
      <SidebarProvider>{children}</SidebarProvider>
    );

    const { result } = renderHook(() => useSidebar(), { wrapper });

    expect(result.current.isOpen).toBe(true);

    act(() => result.current.toggleSidebar());
    expect(result.current.isOpen).toBe(false);

    act(() => result.current.setIsOpen(true));
    expect(result.current.isOpen).toBe(true);
  });
});
