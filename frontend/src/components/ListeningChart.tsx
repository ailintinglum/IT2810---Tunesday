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
  // gjør om sekunder -> minutter og ISO -> "Oct 28"
  const chartData = data.map((point) => ({
    time: new Date(point.time).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    minutes: Math.round(point.totalListenSec / 60),
  }));

  return (
    <div className="w-full rounded-md bg-[#1a1f20] p-6 shadow-xl">
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#FC517C" opacity={0.2} />

            <XAxis
              dataKey="time"
              stroke="#FFF6DF"
              tick={{ fill: "#FFF6DF" }}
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
              type="monotone"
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
