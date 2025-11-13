import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { useContext } from "react";
import { SidebarContext } from "../../src/contexts/SidebarContextValue";
import { SidebarProvider } from "../../src/contexts/SidebarContext";

function Consumer() {
  const ctx = useContext(SidebarContext);
  return <div data-testid="isUndefined">{String(ctx === undefined)}</div>;
}

describe("SidebarContextValue", () => {
  it("has undefined as default value when not wrapped", () => {
    const { getByTestId } = render(<Consumer />);
    expect(getByTestId("isUndefined").textContent).toBe("true");
  });

  it("provides a value when wrapped with SidebarProvider", () => {
    const { getByTestId } = render(
      <SidebarProvider>
        <Consumer />
      </SidebarProvider>,
    );
    expect(getByTestId("isUndefined").textContent).toBe("false");
  });
});
