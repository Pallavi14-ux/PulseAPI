import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { Globe } from "lucide-react";

const StatusChart = ({ stats }) => {

  const data = [
    {
      name: "Online",
      value: stats?.onlineMonitors ?? 0,
      color: "#22c55e"
    },
    {
      name: "Offline",
      value: stats?.offlineMonitors ?? 0,
      color: "#ef4444"
    },
    {
      name: "Pending",
      value: stats?.pendingMonitors ?? 0,
      color: "#64748b"
    }
  ];

  const total = stats?.totalMonitors ?? 0;

  return (
    <div className="chart-card">

      <div className="chart-header">

        <div>
          <h3>API Status</h3>

          <p>Last known health status</p>
        </div>

      </div>

      {total === 0 ? (

        <div className="chart-empty">

          <Globe size={42} />

          <h4>No monitors yet</h4>

          <p>Add an API to get started.</p>

        </div>

      ) : (

        <>

          <div className="donut-container">

            <ResponsiveContainer
              width="100%"
              height={220}
            >

              <PieChart>

                <Pie
                  data={data.filter(
                    (item) => item.value > 0
                  )}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={88}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >

                  {data
                    .filter((item) => item.value > 0)
                    .map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}

                </Pie>

                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#f1f5f9"
                  }}
                />

              </PieChart>

            </ResponsiveContainer>

            <div className="donut-center">

              <h2>{total}</h2>

              <p>Monitors</p>

            </div>

          </div>

          <div className="chart-legend">

            {data.map((item) => (

              <div
                className="legend-item"
                key={item.name}
              >

                <div className="legend-label">

                  <span
                    className="legend-dot"
                    style={{
                      background: item.color
                    }}
                  />

                  {item.name}

                </div>

                <strong>{item.value}</strong>

              </div>

            ))}

          </div>

        </>

      )}

    </div>
  );
};

export default StatusChart;