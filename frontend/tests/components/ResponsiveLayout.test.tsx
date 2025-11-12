import "@testing-library/jest-dom/vitest";
import { render } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Ensures the ResponsiveLayout adjusts its left margin based on sidebar state.
 * Applies the wide offsets when the sidebar is open, and collapses margins when closed.
 */

// Reset module and mock state before each test to avoid cross-test interference
beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.clearAllMocks();
});

// Helper function that mocks the sidebar state (open/closed) and renders the layout
async function renderWithIsOpen(isOpen: boolean) {
  vi.doMock("../../src/contexts/SidebarContext", () => ({
    useSidebar: () => ({
      isOpen,
      setIsOpen: vi.fn(),
      toggleSidebar: vi.fn(),
    }),
  }));

  // Import after mocking so the mock is applied correctly
  const { default: ResponsiveLayout } = await import("../../src/components/ResponsiveLayout");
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

  it("matches snapshot when sidebar is open", async () => {
    const { container } = await renderWithIsOpen(true);
    expect(container.firstChild).toMatchSnapshot();
  });

  it("matches snapshot when sidebar is closed", async () => {
    const { container } = await renderWithIsOpen(false);
    expect(container.firstChild).toMatchSnapshot();
  });
});
