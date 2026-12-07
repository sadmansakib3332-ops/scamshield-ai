import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import type { Analytics } from "../../api/types";
import { RevealBlock } from "../motion/SpectorMotion";

export function RiskTrendChart({ data }: { data: Analytics }) {
  return (
    <div className="analytics-grid">
      <RevealBlock immediate className="panel trend-panel">
        <div className="analytics-heading">
          <h2>Risk distribution</h2>
          <span className="category-tag">Last 7 days</span>
        </div>
        <div className="chart-legend">
          <span className="legend-low">Low risk</span>
          <span className="legend-medium">Medium risk</span>
          <span className="legend-high">High risk</span>
        </div>
        <div className="chart" role="img" aria-label="Seven-day stacked risk distribution chart">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.daily_trend} barSize={24}>
              <CartesianGrid vertical={false} stroke="#D9D9D9" strokeDasharray="3 5" />
              <XAxis
                dataKey="day"
                stroke="#262A2D"
                tickLine={false}
                axisLine={false}
                fontSize={11}
              />
              <YAxis stroke="#262A2D" tickLine={false} axisLine={false} fontSize={11} width={35} />
              <Tooltip
                contentStyle={{
                  background: "#FFFFFF",
                  borderColor: "#D9D9D9",
                  borderRadius: 8,
                  color: "#262A2D",
                  boxShadow: "none",
                }}
              />
              <Bar
                isAnimationActive={false}
                name="Low risk"
                dataKey="low"
                stackId="risk"
                fill="#0000EE"
              />
              <Bar
                isAnimationActive={false}
                name="Medium risk"
                dataKey="medium"
                stackId="risk"
                fill="#E8D9C8"
              />
              <Bar
                isAnimationActive={false}
                name="High risk"
                dataKey="high"
                stackId="risk"
                fill="#F94137"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </RevealBlock>
      <RevealBlock immediate stagger={1} className="panel categories-panel">
        <div className="analytics-heading">
          <h2>Top scam categories</h2>
          <span className="small-label">DETECTIONS</span>
        </div>
        {data.top_categories.map((category, index) => (
          <div key={category.name} className="category-row">
            <div>
              <span>
                <small>0{index + 1}</small>
                {category.name}
              </span>
              <strong>{category.count}</strong>
            </div>
            <div className="category-track">
              <span
                style={{
                  width: `${(category.count / Math.max(...data.top_categories.map((c) => c.count), 1)) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </RevealBlock>
    </div>
  );
}
