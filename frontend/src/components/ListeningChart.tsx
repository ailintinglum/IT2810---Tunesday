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

interface TimelinePoint {
  time: string;
  totalListenSec: number;
}

interface ListeningChartProps {
  data: TimelinePoint[];
}

export function ListeningChart({ data }: ListeningChartProps) {
  // Aggregate totals per hour so the chart always spans midnight -> 11 PM.
  const chartData = useMemo(() => {
    const hourlyTotals = new Array(24).fill(0);

    for (const point of data) {
      const parsed = new Date(point.time);
      if (Number.isNaN(parsed.getTime())) continue;
      const hour = parsed.getHours();
      if (hour >= 0 && hour < 24) {
        hourlyTotals[hour] += point.totalListenSec;
      }
    }

    return hourlyTotals.map((seconds, hour) => ({
      time: formatHourLabel(hour),
      minutes: Math.round(seconds / 60),
    }));
  }, [data]);

  return (
    <div
      className="w-full rounded-md bg-[#1a1f20] p-6 shadow-xl"
      role="img"
      aria-label="Line chart showing listening time in minutes per hour"
    >
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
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
      </div>
    </div>
  );
}

function formatHourLabel(hour: number): string {
  const normalized = hour % 12 || 12;
  const period = hour < 12 ? "AM" : "PM";
  return `${normalized} ${period}`;
}

