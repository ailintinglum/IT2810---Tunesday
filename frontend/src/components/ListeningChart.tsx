import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/**
 * Component that renders a line chart showing listening time per hour of the day.
 *
 * The chart aggregates listening data points into hourly totals and displays
 * them on a line chart using the Recharts library. The x-axis represents hours
 * of the day (12 AM to 11 PM) and the y-axis represents total listening time
 * in minutes.
 */
interface TimelinePoint {
  time: string;
  totalListenSec: number;
}

/**
 * Props for ListeningChart component
 * data: Array of TimelinePoint objects representing listening data points
 */
interface ListeningChartProps {
  data: TimelinePoint[];
}

export const isValidHour = (hour: number) => hour >= 0 && hour < 24;

export const addSecondsIfValid = (hour: number, seconds: number, hourlyTotals: number[]) => {
  if (isValidHour(hour)) {
    hourlyTotals[hour] += seconds;
  }
};

/**
 * ListeningChart component renders a line chart of listening time per hour.
 *
 * @param data from props - array of TimelinePoint objects
 * @returns a line chart visualizing listening time aggregated by hour of the day.
 */
export function ListeningChart({ data }: ListeningChartProps) {
  // Aggregate totals per hour so the chart always spans midnight -> 11 PM.
  const chartData = useMemo(() => {
    const hourlyTotals = new Array(24).fill(0);

    for (const point of data) {
      const parsed = new Date(point.time);
      if (Number.isNaN(parsed.getTime())) continue;
      const hour = parsed.getHours();
      addSecondsIfValid(hour, point.totalListenSec, hourlyTotals);
    }

    return hourlyTotals.map((seconds, hour) => ({
      time: formatHourLabel(hour),
      minutes: Math.round(seconds / 60),
    }));
  }, [data]);

  // Render the line chart using Recharts
  return (
    <figure
      className="w-full rounded-md bg-[#1a1f20] p-6 shadow-xl"
      aria-labelledby="listening-chart-title"
    >
      <figcaption id="listening-chart-title" className="sr-only">
        Line chart showing listening time in minutes per hour
      </figcaption>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#FC517C" opacity={0.2} />

          <XAxis
            dataKey="time"
            stroke="#FFF6DF"
            tick={{ fill: "#FFF6DF" }}
            interval={2}
            minTickGap={10}
            tickMargin={8}
            style={{ fontSize: "14px" }}
          />

          <YAxis
            stroke="#FFF6DF"
            tick={{ fill: "#FFF6DF" }}
            style={{ fontSize: "14px" }}
            label={{
              value: "Minutes",
              angle: -90,
              position: "insideLeft",
              fill: "#FFF6DF",
              dy: 30,
            }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#151819",
              border: "1px solid #FC517C",
              borderRadius: "8px",
              color: "#FFF6DF",
              fontSize: "0.8rem",
            }}
            labelStyle={{ color: "#FFF6DF" }}
            formatter={(value: number) => [`${value} min`, "Listening time"]}
          />

          <Line
            type="linear"
            dataKey="minutes"
            stroke="#FF7C2B"
            strokeWidth={3}
            dot={{ fill: "#FC517C", strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, fill: "#FF7C2B" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}

// Format hour label as "12 AM", "1 AM", ..., "12 PM", "1 PM", ..., "11 PM"
function formatHourLabel(hour: number): string {
  const normalized = hour % 12 || 12;
  const period = hour < 12 ? "AM" : "PM";
  return `${normalized} ${period}`;
}
