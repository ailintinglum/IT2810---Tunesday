// Ensures the ResponsiveLayout adjusts its left margin based on sidebar state
// Applies a large margin (ml-56) when the sidebar is open, and a small one (ml-4) when closed

import "@testing-library/jest-dom/vitest";
import { render } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";

// Reset module and mock state before each test to avoid cross-test interference
beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.clearAllMocks();
});

// Helper function that mocks the sidebar state (open/closed) and renders the layout
async function renderWithIsOpen(isOpen: boolean) {
  vi.doMock("../src/contexts/SidebarContext", () => ({
    useSidebar: () => ({
      isOpen,
      setIsOpen: vi.fn(),
      toggleSidebar: vi.fn(),
    }),
  }));

  // Import after mocking so the mock is applied correctly
  const { default: ResponsiveLayout } = await import("../src/components/ResponsiveLayout");
  return render(
    <ResponsiveLayout>
      <div>content</div>
    </ResponsiveLayout>,
  );
}

describe("ResponsiveLayout", () => {
  it("applies correct responsive margins when sidebar is open", async () => {
    const { container } = await renderWithIsOpen(true);
    // expect(container.firstChild).toHaveClass("ml-56");
    const el = container.firstElementChild as HTMLElement;

    // Checking that all responsive classes exist
    expect(el).toHaveClass("ml-0");
    expect(el).toHaveClass("md:ml-48");
    expect(el).toHaveClass("lg:ml-56");
  });

  it("applies correct responsive margins when sidebar is closed", async () => {
    const { container } = await renderWithIsOpen(false);
    // expect(container.firstChild).toHaveClass("ml-4");
    const el = container.firstElementChild as HTMLElement;

    // check correct responsive margin classes for closed sidebar
    expect(el).toHaveClass("ml-0");
    expect(el).toHaveClass("md:ml-6");
    expect(el).toHaveClass("lg:ml-0");
  });
});
