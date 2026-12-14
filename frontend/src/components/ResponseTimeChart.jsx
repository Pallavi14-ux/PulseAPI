import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { Activity } from "lucide-react";

const ResponseTimeChart = ({
  data = [],
  hours,
  onHoursChange
}) => {

  const formatTime = (value) => {
    const date = new Date(value);

    if (hours === 24) {
      return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      timeZone: "UTC"
    });
  };

  return (
    <div className="chart-card">

      <div className="chart-header">

        <div>
          <h3>Response Time Trend</h3>

          <p>
            Average API response time in milliseconds
          </p>
        </div>

        <select
          className="chart-select"
          value={hours}
          onChange={(e) =>
            onHoursChange(Number(e.target.value))
          }
          aria-label="Response time period"
        >
          <option value={24}>Last 24 hours</option>
          <option value={168}>Last 7 days</option>
          <option value={720}>Last 30 days</option>
        </select>

      </div>

      {data.length === 0 ? (

        <div className="chart-empty">

          <Activity size={42} />

          <h4>No response time data</h4>

          <p>
            Run a health check to generate data.
          </p>

        </div>

      ) : (

        <div className="chart-container">

          <ResponsiveContainer
            width="100%"
            height={280}
          >

            <AreaChart
              data={data}
              margin={{
                top: 15,
                right: 10,
                left: -10,
                bottom: 5
              }}
            >

              <defs>

                <linearGradient
                  id="responseGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#38bdf8"
                    stopOpacity={0.35}
                  />

                  <stop
                    offset="95%"
                    stopColor="#38bdf8"
                    stopOpacity={0}
                  />
                </linearGradient>

              </defs>

              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="time"
                tickFormatter={formatTime}
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                minTickGap={25}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                tickFormatter={(value) => `${value} ms`}
                tickLine={false}
                axisLine={false}
                domain={[0, "auto"]}
              />

              <Tooltip
                labelFormatter={formatTime}
                formatter={(value) => [
                  `${value} ms`,
                  "Response time"
                ]}
                contentStyle={{
                  background: "#111827",
                  border: "1px solid #334155",
                  borderRadius: "10px",
                  color: "#f1f5f9"
                }}
                labelStyle={{
                  color: "#94a3b8"
                }}
              />

              <Area
                type="linear"
                dataKey="responseTime"
                stroke="#38bdf8"
                strokeWidth={2.5}
                fill="url(#responseGradient)"
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls={false}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

      )}

    </div>
  );
};

export default ResponseTimeChart;