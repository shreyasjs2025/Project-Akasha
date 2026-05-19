import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";
import { PORTFOLIO_PROGRESS_TREND } from "./data";

export function PortfolioProgressChart() {
  const data = PORTFOLIO_PROGRESS_TREND;

  return (
    <div
      className="rounded-xl"
      style={{
        background: "var(--card)",
        border: "1px solid var(--card-border)",
        padding: "20px",
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ marginBottom: "16px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: 600, color: "var(--foreground)", margin: 0 }}>
          Actuals vs Expected
        </h3>
      </div>

      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
        {/* Absolute positioned labels */}
        <div style={{ position: "absolute", top: "20px", right: "10px", display: "flex", flexDirection: "column", gap: "8px", zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "20px", height: "2px", borderTop: "3px dashed #9CA3AF" }} />
            <span style={{ fontSize: "11px", fontWeight: 700, color: "#9CA3AF" }}>Expected</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "20px", height: "3px", background: "#10B981", borderRadius: "2px" }} />
            <span style={{ fontSize: "11px", fontWeight: 700, color: "#10B981" }}>Actual</span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 30, right: 20, bottom: 20, left: 10 }}>
            <CartesianGrid key="grid" strokeDasharray="3 3" stroke="var(--border)" opacity={0.1} vertical={false} />
            <XAxis
              key="xaxis"
              dataKey="month"
              tick={{ fill: "var(--foreground)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
            />
            <YAxis
              key="yaxis"
              domain={[60, 100]}
              hide={true}
            />
            <Tooltip
              key="tooltip"
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "11px",
              }}
              labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
            />
            <Line
              key="line-planned"
              type="monotone"
              dataKey="planned"
              name="Expected"
              stroke="#9CA3AF"
              strokeWidth={3}
              strokeDasharray="5 5"
              dot={{ fill: "#9CA3AF", r: 5, strokeWidth: 2, stroke: "#ffffff" }}
              activeDot={{ r: 7 }}
              isAnimationActive={false}
              label={(props: any) => {
                const { x, y, value } = props;
                return (
                  <text
                    x={x}
                    y={y - 10}
                    fill="var(--foreground)"
                    fontSize={10}
                    fontWeight={600}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {value}%
                  </text>
                );
              }}
            />
            <Line
              key="line-actual"
              type="monotone"
              dataKey="actual"
              name="Actual"
              stroke="#10B981"
              strokeWidth={3}
              dot={{ fill: "#10B981", r: 5, strokeWidth: 2, stroke: "#ffffff" }}
              activeDot={{ r: 7 }}
              isAnimationActive={false}
              label={(props: any) => {
                const { x, y, value } = props;
                return (
                  <text
                    x={x}
                    y={y - 10}
                    fill="var(--foreground)"
                    fontSize={10}
                    fontWeight={600}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {value}%
                  </text>
                );
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
