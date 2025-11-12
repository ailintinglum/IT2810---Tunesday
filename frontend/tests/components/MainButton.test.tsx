import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MainButton } from "../../src/components/MainButton";

/**
 * Regression suite for the shared circular button primitive covering icon sizing,
 * variant styling, and disabled behavior.
 */

describe("MainButton", () => {
  it("calls the icon render function with the mapped size", () => {
    const icon = vi.fn((size: number) => <span data-testid="icon">{size}</span>);

    // default size is "sm" => icon gets 20px
    render(<MainButton icon={icon} />);

    expect(icon).toHaveBeenCalledWith(20);
    expect(screen.getByTestId("icon")).toHaveTextContent("20");
  });

  it("applies tone, variant, and custom sizing classes", () => {
    const { container } = render(
      <MainButton
        icon={() => <span />}
        size="lg"
        tone="orange"
        variant="solid"
        sizeClassName="h-8 w-8"
        className="extra"
      />,
    );

    const button = container.querySelector("button");
    expect(button).toHaveClass("bg-[#FF7C2B]");
    expect(button).toHaveClass("h-8", "w-8");
    expect(button).toHaveClass("extra");
  });

  it("reflects the disabled state in attributes and styling", () => {
    const { container } = render(<MainButton icon={() => <span />} disabled />);
    const button = container.querySelector("button");
    // ensures aria + visual treatment align when disabled
    expect(button).toBeDisabled();
    expect(button).toHaveClass("opacity-60", "cursor-not-allowed");
  });

  it("matches snapshot for solid variant", () => {
    const { container } = render(
      <MainButton icon={(size) => <span style={{ fontSize: size }}>🎵</span>} variant="solid" />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it("matches snapshot for outline variant", () => {
    const { container } = render(
      <MainButton icon={(size) => <span style={{ fontSize: size }}>🎵</span>} variant="outline" />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});
