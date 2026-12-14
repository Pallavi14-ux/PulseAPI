import { Activity } from "lucide-react";
import { Link } from "react-router-dom";

import StatusBadge from "./StatusBadge";

const HealthCheckTable = ({
  logs = [],
  showMonitor = false
}) => {

  if (logs.length === 0) {

    return (
      <div className="placeholder-content">

        <Activity size={45} />

        <h3>No health checks found</h3>

        <p>
          Health check records will appear here
          after monitoring begins.
        </p>

      </div>
    );
  }

  return (
    <div className="table-responsive">

      <table className="dashboard-table health-check-table">

        <thead>
          <tr>

            {showMonitor && <th>Monitor</th>}

            <th>Checked At</th>
            <th>Status</th>
            <th>HTTP Code</th>
            <th>Response Time</th>
            <th>Error Details</th>

          </tr>
        </thead>

        <tbody>

          {logs.map((log) => (

            <tr key={log._id}>

              {showMonitor && (

                <td>

                  <div className="table-api-name">

                    <Link
                      to={`/monitors/${log.monitor}`}
                      className="history-monitor-link"
                    >
                      {log.monitorName || "API Monitor"}
                    </Link>

                    <span>{log.url}</span>

                  </div>

                </td>

              )}

              <td>
                {new Date(
                  log.checkedAt
                ).toLocaleString("en-IN")}
              </td>

              <td>
                <StatusBadge status={log.status} />
              </td>

              <td>
                <span
                  className={
                    log.status === "UP"
                      ? "http-success"
                      : "http-failure"
                  }
                >
                  {log.statusCode ?? "—"}
                </span>
              </td>

              <td>
                {log.responseTime != null
                  ? `${log.responseTime} ms`
                  : "—"}
              </td>

              <td className="history-error-cell">

                {log.errorMessage ? (

                  <span className="history-error">
                    {log.errorMessage}
                  </span>

                ) : (

                  <span className="muted-text">
                    No errors
                  </span>

                )}

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
};

export default HealthCheckTable;