import { type ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ListeningChart } from "../../src/components/ListeningChart";

/**
 * Validates that the chart aggregates listening data correctly and
 * exposes meaningful accessibility metadata when rendered.
 */

const lineChartSpy = vi.fn();

vi.mock("recharts", () => {
  const passthrough = ({ children }: { children?: ReactNode }) => <>{children}</>;
  return {
    ResponsiveContainer: passthrough,
    LineChart: ({ data, children }: { data: unknown; children?: ReactNode }) => {
      lineChartSpy(data);
      return <div data-testid="line-chart">{children}</div>;
    },
    CartesianGrid: passthrough,
    XAxis: passthrough,
    YAxis: passthrough,
    Tooltip: passthrough,
    Line: passthrough,
  };
});

describe("ListeningChart", () => {
  beforeEach(() => {
    lineChartSpy.mockClear();
  });

  it("aggregates listening data by hour and converts seconds to rounded minutes", () => {
    const makeTime = (hour: number) => new Date(2024, 4, 15, hour, 0, 0).toISOString();
    render(
      <ListeningChart
        data={[
          { time: makeTime(1), totalListenSec: 120 },
          { time: makeTime(1), totalListenSec: 30 },
          { time: makeTime(13), totalListenSec: 90 },
          { time: "invalid", totalListenSec: 999 },
        ]}
      />,
    );

    expect(lineChartSpy).toHaveBeenCalledTimes(1);
    const chartData = lineChartSpy.mock.calls[0][0] as Array<{ time: string; minutes: number }>;

    expect(chartData).toHaveLength(24);
    // first hour aggregates two entries (120 + 30 sec => 3 min).
    expect(chartData[1]).toEqual({ time: "1 AM", minutes: 3 });
    // ensure afternoon hour is labeled using 12-hour format.
    expect(chartData[13]).toEqual({ time: "1 PM", minutes: 2 });
    expect(chartData[0]).toEqual({ time: "12 AM", minutes: 0 });
  });

  it("exposes an accessible description for screen readers", () => {
    render(<ListeningChart data={[]} />);

    expect(
      screen.getByRole("figure", {
        name: /listening time in minutes per hour/i,
      }),
    ).toBeInTheDocument();
  });

  it("matches snapshot with sample data", () => {
    const makeTime = (hour: number) => new Date(2024, 4, 15, hour, 0, 0).toISOString();
    const { container } = render(
      <ListeningChart
        data={[
          { time: makeTime(1), totalListenSec: 120 },
          { time: makeTime(13), totalListenSec: 90 },
        ]}
      />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});
