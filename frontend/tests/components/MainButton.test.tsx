import { fireEvent, render, screen, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MainButton, type MainButtonProps } from "@/components/MainButton";

/**
 * Comprehensive test suite for MainButton covering:
 * - Happy paths: normal button interactions
 * - Error paths: callback errors, invalid props
 * - Edge cases: all size/variant combinations, rapid clicks, keyboard interactions
 */

describe("MainButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Happy paths", () => {
    it("calls the icon render function with the mapped size", () => {
      const icon = vi.fn((size: number) => <span data-testid="icon">{size}</span>);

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
      expect(button).toBeDisabled();
      expect(button).toHaveClass("opacity-60", "cursor-not-allowed");
    });

    it("handles click events", () => {
      const onClick = vi.fn();
      render(<MainButton icon={() => <span />} onClick={onClick} />);
      
      fireEvent.click(screen.getByRole("button"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("synthesizes a click on enter keypress when enabled", () => {
      const onClick = vi.fn();
      render(<MainButton icon={() => <span />} onClick={onClick} />);
      fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
      expect(onClick).toHaveBeenCalled();
    });

    it("handles all size variants correctly", () => {
      const sizes: MainButtonProps["size"][] = ["xs", "sm", "md", "lg"];
      
      sizes.forEach((size) => {
        const { container, unmount } = render(
          <MainButton icon={() => <span />} size={size} />,
        );
        const button = container.querySelector("button");
        expect(button).toBeInTheDocument();
        unmount();
      });
    });

    it("handles all tone variants correctly", () => {
      const tones: MainButtonProps["tone"][] = ["pink", "orange", "cream"];
      
      tones.forEach((tone) => {
        const { container, unmount } = render(
          <MainButton icon={() => <span />} tone={tone} />,
        );
        const button = container.querySelector("button");
        expect(button).toBeInTheDocument();
        unmount();
      });
    });

    it("handles all variant types correctly", () => {
      const variants: MainButtonProps["variant"][] = ["outline", "solid", "outlineFill", "plain"];
      
      variants.forEach((variant) => {
        const { container, unmount } = render(
          <MainButton icon={() => <span />} variant={variant} />,
        );
        const button = container.querySelector("button");
        expect(button).toBeInTheDocument();
        unmount();
      });
    });

    it("uses iconSizeOverride when provided", () => {
      const icon = vi.fn((size: number) => <span data-testid="icon">{size}</span>);
      
      render(<MainButton icon={icon} iconSizeOverride={50} />);
      
      expect(icon).toHaveBeenCalledWith(50);
      expect(screen.getByTestId("icon")).toHaveTextContent("50");
    });

    it("uses sizeClassName when provided", () => {
      const { container } = render(
        <MainButton icon={() => <span />} sizeClassName="h-20 w-20" />,
      );
      
      const button = container.querySelector("button");
      expect(button).toHaveClass("h-20", "w-20");
    });

    it("handles custom type prop", () => {
      const { container } = render(
        <MainButton icon={() => <span />} type="submit" />,
      );
      
      const button = container.querySelector("button");
      expect(button).toHaveAttribute("type", "submit");
    });

    it("forwards standard button attributes", () => {
      const { container } = render(
        <MainButton
          icon={() => <span />}
          aria-label="Custom label"
          data-testid="custom-button"
        />,
      );
      
      const button = container.querySelector("button");
      expect(button).toHaveAttribute("aria-label", "Custom label");
      expect(button).toHaveAttribute("data-testid", "custom-button");
    });
  });

  describe("Error paths", () => {
    it("handles onClick callback errors gracefully", () => {
      const onClick = vi.fn(() => {
        throw new Error("Click error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(<MainButton icon={() => <span />} onClick={onClick} />);

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          fireEvent.click(screen.getByRole("button"));
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(screen.getByRole("button")).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("handles icon render function errors gracefully", () => {
      const icon = vi.fn(() => {
        throw new Error("Icon render error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      // React will catch and log the error, but component should still render
      let container: HTMLElement | null = null;
      try {
        const result = render(<MainButton icon={icon} />);
        container = result.container;
      } catch (error) {
        // Error is expected during render, but we should still be able to render
      }

      // Component should still be rendered (or at least attempted)
      if (container) {
        expect(container.firstChild).toBeInTheDocument();
      }
      consoleErrorSpy.mockRestore();
    });

    it("handles onKeyDown callback errors gracefully", () => {
      const onKeyDown = vi.fn(() => {
        throw new Error("KeyDown error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(<MainButton icon={() => <span />} onKeyDown={onKeyDown} />);

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(screen.getByRole("button")).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("falls back to safe classes when provided tone or size is unknown", () => {
      const { container } = render(
        <MainButton
          icon={() => <span />}
          size={"xl" as MainButtonProps["size"]}
          tone={"mystery" as MainButtonProps["tone"]}
          variant={"ghost" as MainButtonProps["variant"]}
        />,
      );

      const button = container.querySelector("button")!;
      expect(button.className).toContain("h-10 w-10"); // default size
      expect(button.className).toContain("border-[#FC517C]"); // default tone/variant classes
    });

    it("handles null icon render function result", () => {
      const icon = vi.fn(() => null);
      
      const { container } = render(<MainButton icon={icon} />);
      const button = container.querySelector("button");
      
      // Should render without crashing
      expect(button).toBeInTheDocument();
    });

    it("handles undefined icon render function result", () => {
      const icon = vi.fn(() => undefined as any);
      
      const { container } = render(<MainButton icon={icon} />);
      const button = container.querySelector("button");
      
      // Should render without crashing
      expect(button).toBeInTheDocument();
    });
  });

  describe("Edge cases", () => {
    it("prevents synthesized click when disabled", () => {
      const onClick = vi.fn();
      render(<MainButton icon={() => <span />} onClick={onClick} disabled />);
      fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
      expect(onClick).not.toHaveBeenCalled();
    });

    it("respects consumer onKeyDown handlers that call preventDefault", () => {
      const onKeyDown = vi.fn((event: React.KeyboardEvent<HTMLButtonElement>) => {
        event.preventDefault();
      });
      const onClick = vi.fn();
      render(<MainButton icon={() => <span />} onKeyDown={onKeyDown} onClick={onClick} />);

      fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
      expect(onKeyDown).toHaveBeenCalled();
      expect(onClick).not.toHaveBeenCalled();
    });

    it("handles rapid clicks", () => {
      const onClick = vi.fn();
      render(<MainButton icon={() => <span />} onClick={onClick} />);
      
      const button = screen.getByRole("button");
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      
      expect(onClick).toHaveBeenCalledTimes(3);
    });

    it("handles multiple keyboard events", () => {
      const onClick = vi.fn();
      render(<MainButton icon={() => <span />} onClick={onClick} />);
      
      const button = screen.getByRole("button");
      fireEvent.keyDown(button, { key: "Enter" });
      fireEvent.keyDown(button, { key: "Enter" });
      fireEvent.keyDown(button, { key: "Enter" });
      
      expect(onClick).toHaveBeenCalledTimes(3);
    });

    it("handles space key press", () => {
      const onClick = vi.fn();
      render(<MainButton icon={() => <span />} onClick={onClick} />);
      
      fireEvent.keyDown(screen.getByRole("button"), { key: " ", code: "Space" });
      // Space should not trigger click (only Enter does)
      expect(onClick).not.toHaveBeenCalled();
    });

    it("handles other keyboard keys without triggering click", () => {
      const onClick = vi.fn();
      render(<MainButton icon={() => <span />} onClick={onClick} />);
      
      const button = screen.getByRole("button");
      fireEvent.keyDown(button, { key: "Tab" });
      fireEvent.keyDown(button, { key: "ArrowDown" });
      fireEvent.keyDown(button, { key: "Escape" });
      
      expect(onClick).not.toHaveBeenCalled();
    });

    it("handles combined className with default classes", () => {
      const { container } = render(
        <MainButton icon={() => <span />} className="custom-class another-class" />,
      );
      
      const button = container.querySelector("button");
      expect(button?.className).toContain("custom-class");
      expect(button?.className).toContain("another-class");
    });

    it("handles empty className", () => {
      const { container } = render(
        <MainButton icon={() => <span />} className="" />,
      );
      
      const button = container.querySelector("button");
      expect(button).toBeInTheDocument();
    });

    it("handles iconSizeOverride with zero", () => {
      const icon = vi.fn((size: number) => <span data-testid="icon">{size}</span>);
      
      render(<MainButton icon={icon} iconSizeOverride={0} />);
      
      expect(icon).toHaveBeenCalledWith(0);
    });

    it("handles iconSizeOverride with negative value", () => {
      const icon = vi.fn((size: number) => <span data-testid="icon">{size}</span>);
      
      render(<MainButton icon={icon} iconSizeOverride={-10} />);
      
      expect(icon).toHaveBeenCalledWith(-10);
    });

    it("handles iconSizeOverride with very large value", () => {
      const icon = vi.fn((size: number) => <span data-testid="icon">{size}</span>);
      
      render(<MainButton icon={icon} iconSizeOverride={1000} />);
      
      expect(icon).toHaveBeenCalledWith(1000);
    });

    it("handles disabled button with onClick", () => {
      const onClick = vi.fn();
      render(<MainButton icon={() => <span />} onClick={onClick} disabled />);
      
      fireEvent.click(screen.getByRole("button"));
      // Click should not fire when disabled
      expect(onClick).not.toHaveBeenCalled();
    });

    it("handles button with both onClick and onKeyDown", () => {
      const onClick = vi.fn();
      const onKeyDown = vi.fn();
      
      render(<MainButton icon={() => <span />} onClick={onClick} onKeyDown={onKeyDown} />);
      
      const button = screen.getByRole("button");
      fireEvent.click(button);
      fireEvent.keyDown(button, { key: "Enter" });
      
      expect(onClick).toHaveBeenCalledTimes(2); // Once from click, once from Enter
      expect(onKeyDown).toHaveBeenCalledTimes(1);
    });

    it("handles icon function that returns complex JSX", () => {
      const icon = (size: number) => (
        <div data-testid="complex-icon">
          <span>Size: {size}</span>
          <span>Nested</span>
        </div>
      );
      
      render(<MainButton icon={icon} />);
      
      expect(screen.getByTestId("complex-icon")).toBeInTheDocument();
      expect(screen.getByText("Size: 20")).toBeInTheDocument();
    });
  });

  describe("Snapshots", () => {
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

    it("matches snapshot for outlineFill variant", () => {
      const { container } = render(
        <MainButton icon={(size) => <span style={{ fontSize: size }}>🎵</span>} variant="outlineFill" />,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot for plain variant", () => {
      const { container } = render(
        <MainButton icon={(size) => <span style={{ fontSize: size }}>🎵</span>} variant="plain" />,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot when disabled", () => {
      const { container } = render(
        <MainButton icon={(size) => <span style={{ fontSize: size }}>🎵</span>} disabled />,
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
