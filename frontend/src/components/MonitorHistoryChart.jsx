import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import { Activity } from "lucide-react";

const MonitorHistoryChart = ({ logs = [] }) => {

  const chartData = [...logs]
    .sort(
      (a, b) =>
        new Date(a.checkedAt) -
        new Date(b.checkedAt)
    )
    .map((log) => ({
      time: new Date(log.checkedAt).getTime(),
      responseTime: log.responseTime ?? null,
      status: log.status
    }));

  const hasData = chartData.some(
    (item) => item.responseTime !== null
  );

  const formatTime = (value) =>
    new Date(value).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit"
    });

  return (
    <div className="chart-card">

      <div className="chart-header">

        <div>
          <h3>Response Time History</h3>

          <p>
            Response times for the displayed health checks
          </p>
        </div>

        <Activity size={20} color="#60a5fa" />

      </div>

      {!hasData ? (

        <div className="chart-empty">

          <Activity size={40} />

          <p>No response time data available.</p>

        </div>

      ) : (

        <ResponsiveContainer width="100%" height={300}>

          <AreaChart
            data={chartData}
            margin={{
              top: 15,
              right: 15,
              left: 0,
              bottom: 5
            }}
          >

            <defs>
              <linearGradient
                id="monitorResponseGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#3b82f6"
                  stopOpacity={0.4}
                />

                <stop
                  offset="95%"
                  stopColor="#3b82f6"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickFormatter={formatTime}
              stroke="#94a3b8"
              fontSize={11}
            />

            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickFormatter={(value) => `${value} ms`}
              domain={[0, "auto"]}
              width={65}
            />

            <Tooltip
              contentStyle={{
                background: "#111827",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#f1f5f9"
              }}
              labelFormatter={(value) =>
                new Date(value).toLocaleString("en-IN")
              }
              formatter={(value) => [
                `${value} ms`,
                "Response Time"
              ]}
            />

            <Area
              type="linear"
              dataKey="responseTime"
              stroke="#60a5fa"
              strokeWidth={2}
              fill="url(#monitorResponseGradient)"
              connectNulls={false}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />

          </AreaChart>

        </ResponsiveContainer>

      )}

    </div>
  );
};

export default MonitorHistoryChart;