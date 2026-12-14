import {
  Clock,
  ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";

import StatusBadge from "./StatusBadge";

const RecentChecks = ({ logs = [] }) => {

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="content-card recent-checks">

      <div className="chart-header">

        <div>
          <h3>Recent Monitoring Activity</h3>

          <p>
            Latest API health check results
          </p>
        </div>

        <Link
          to="/history"
          className="view-all-link"
        >
          View all

          <ArrowRight size={16} />
        </Link>

      </div>

      {logs.length === 0 ? (

        <div className="chart-empty">

          <Clock size={42} />

          <h4>No monitoring activity</h4>

          <p>
            Health check results will appear here.
          </p>

        </div>

      ) : (

        <div className="table-responsive">

          <table className="dashboard-table">

            <thead>

              <tr>
                <th>API Name</th>
                <th>Status</th>
                <th>HTTP Code</th>
                <th>Response Time</th>
                <th>Checked At</th>
              </tr>

            </thead>

            <tbody>

              {logs.map((log) => (

                <tr key={log._id}>

                  <td>
                    <div className="table-api-name">

                      <strong>
                        {log.monitorName}
                      </strong>

                      <span title={log.url}>
                        {log.url}
                      </span>

                    </div>
                  </td>

                  <td>
                    <StatusBadge
                      status={log.status}
                    />
                  </td>

                  <td>
                    {log.statusCode ?? "—"}
                  </td>

                  <td>
                    {log.responseTime != null
                      ? `${log.responseTime} ms`
                      : "—"}
                  </td>

                  <td>
                    {formatDate(log.checkedAt)}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>
  );
};

export default RecentChecks;