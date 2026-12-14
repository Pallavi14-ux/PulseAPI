import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip
} from "recharts";

import { Activity } from "lucide-react";

const CheckDistributionChart = ({
  successfulChecks = 0,
  failedChecks = 0
}) => {

  const total =
    successfulChecks + failedChecks;

  const successRate =
    total > 0
      ? (successfulChecks / total) * 100
      : null;

  const data = [
    {
      name: "Successful",
      value: successfulChecks,
      color: "#22c55e"
    },
    {
      name: "Failed",
      value: failedChecks,
      color: "#ef4444"
    }
  ];

  return (
    <div className="chart-card">

      <div className="chart-header">

        <div>
          <h3>Health Check Distribution</h3>

          <p>
            Successful vs failed checks · Last 30 days
          </p>
        </div>

      </div>

      {total === 0 ? (

        <div className="chart-empty">

          <Activity size={40} />

          <p>No health checks recorded.</p>

        </div>

      ) : (

        <>

          <div className="distribution-chart">

            <ResponsiveContainer
              width="100%"
              height={250}
            >

              <PieChart>

                <Pie
                  data={data.filter(
                    (item) => item.value > 0
                  )}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={72}
                  outerRadius={100}
                  paddingAngle={2}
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
                  itemStyle={{
                    color: "#f1f5f9"
                  }}
                />

              </PieChart>

            </ResponsiveContainer>

            <div className="distribution-center">

              <strong>
                {successRate.toFixed(1)}%
              </strong>

              <span>Success rate</span>

            </div>

          </div>

          <div className="distribution-legend">

            {data.map((item) => (

              <div
                className="distribution-legend-row"
                key={item.name}
              >

                <div>

                  <span
                    className="legend-dot"
                    style={{
                      background: item.color
                    }}
                  />

                  {item.name}

                </div>

                <strong>
                  {item.value.toLocaleString("en-IN")}
                </strong>

              </div>

            ))}

          </div>

        </>

      )}

    </div>
  );
};

export default CheckDistributionChart;