import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from "recharts";

import { Activity } from "lucide-react";

const UptimeChart = ({
  data = [],
  hours = 24
}) => {

  const formatTime = (value) => {

    const date = new Date(value);

    return hours === 24
      ? date.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit"
        })
      : date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          timeZone: "UTC"
        });
  };

  const getColor = (uptime) => {

    if (uptime >= 99) return "#22c55e";

    if (uptime >= 90) return "#eab308";

    return "#ef4444";
  };

  return (
    <div className="chart-card">

      <div className="chart-header">

        <div>
          <h3>Uptime Trends</h3>

          <p>
            Successful health checks per time period
          </p>
        </div>

        <Activity size={20} color="#4ade80" />

      </div>

      {data.length === 0 ? (

        <div className="chart-empty">

          <Activity size={40} />

          <p>No uptime data available.</p>

        </div>

      ) : (

        <ResponsiveContainer
          width="100%"
          height={300}
        >

          <BarChart data={data}>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              tickFormatter={formatTime}
              stroke="#94a3b8"
              fontSize={11}
            />

            <YAxis
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              stroke="#94a3b8"
              fontSize={11}
            />

            <Tooltip
              cursor={{
                fill: "rgba(148, 163, 184, 0.08)"
              }}
              contentStyle={{
                background: "#111827",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#f1f5f9"
              }}
              labelFormatter={formatTime}
              formatter={(value) => [
                `${Number(value).toFixed(2)}%`,
                "Uptime"
              ]}
            />

            <Bar
              dataKey="uptime"
              radius={[5, 5, 0, 0]}
              maxBarSize={35}
            >

              {data.map((item, index) => (

                <Cell
                  key={index}
                  fill={getColor(item.uptime)}
                />

              ))}

            </Bar>

          </BarChart>

        </ResponsiveContainer>

      )}

      <div className="uptime-legend">

        <span>
          <i style={{ background: "#22c55e" }} />
          99% and above
        </span>

        <span>
          <i style={{ background: "#eab308" }} />
          90%–98.99%
        </span>

        <span>
          <i style={{ background: "#ef4444" }} />
          Below 90%
        </span>

      </div>

    </div>
  );
};

export default UptimeChart;