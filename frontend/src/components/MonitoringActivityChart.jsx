import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import { BarChart3 } from "lucide-react";

const MonitoringActivityChart = ({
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

  return (
    <div className="chart-card">

      <div className="chart-header">

        <div>
          <h3>Monitoring Activity</h3>

          <p>
            Number of health checks performed
          </p>
        </div>

        <BarChart3 size={20} color="#a78bfa" />

      </div>

      {data.length === 0 ? (

        <div className="chart-empty">

          <BarChart3 size={40} />

          <p>No monitoring activity available.</p>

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
              allowDecimals={false}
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
                value,
                "Health Checks"
              ]}
            />

            <Bar
              dataKey="totalChecks"
              fill="#818cf8"
              radius={[5, 5, 0, 0]}
              maxBarSize={40}
            />

          </BarChart>

        </ResponsiveContainer>

      )}

    </div>
  );
};

export default MonitoringActivityChart;