import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach, vi } from "vitest";
import BottomNavigation from "../../src/components/BottomNavigation";

/**
 * Exercises the mobile-only navigation component to guarantee
 * active styling follows the current route and clicks trigger navigation.
 */

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("BottomNavigation", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it("highlights the button that matches the current route", () => {
    // render inside router so location.pathname === /search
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
});
