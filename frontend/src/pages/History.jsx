import {
  useState,
  useEffect,
  useCallback,
  useRef
} from "react";

import {
  RefreshCw,
  Search,
  History as HistoryIcon
} from "lucide-react";

import { getRecentChecks } from "../api/analyticsApi";

import HealthCheckTable from "../components/HealthCheckTable";

import "../styles/dashboard.css";
import "../styles/monitors.css";
import "../styles/monitorDetails.css";

const History = () => {

  const [logs, setLogs] = useState([]);

  const [limit, setLimit] = useState(50);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const requestRef = useRef(null);

  const fetchHistory = useCallback(async () => {

    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    setRefreshing(true);
    setError("");

    try {

      const data = await getRecentChecks(
        limit,
        controller.signal
      );

      if (controller.signal.aborted) return;

      setLogs(data.logs || []);

    } catch (error) {

      if (controller.signal.aborted) return;

      setError(
        error.response?.data?.message ||
        "Unable to load health check history."
      );

    } finally {

      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }

    }

  }, [limit]);

  useEffect(() => {

    fetchHistory();

    const interval = setInterval(
      fetchHistory,
      60000
    );

    return () => {
      clearInterval(interval);
      requestRef.current?.abort();
    };

  }, [fetchHistory]);

  const filteredLogs = logs.filter((log) => {

    const query = search.trim().toLowerCase();

    const matchesSearch =
      (log.monitorName || "")
        .toLowerCase()
        .includes(query) ||
      (log.url || "")
        .toLowerCase()
        .includes(query);

    const matchesStatus =
      status === "ALL" ||
      log.status === status;

    return matchesSearch && matchesStatus;

  });

  const successfulChecks = logs.filter(
    (log) => log.status === "UP"
  ).length;

  const failedChecks = logs.filter(
    (log) => log.status === "DOWN"
  ).length;

  return (
    <div className="history-page">

      <div className="page-header">

        <div>

          <h1>Health Check History</h1>

          <p>
            View recent health checks across your API monitors.
          </p>

        </div>

        <button
          className="secondary-button"
          onClick={fetchHistory}
          disabled={refreshing}
        >

          <RefreshCw
            size={17}
            className={
              refreshing ? "refresh-spinning" : ""
            }
          />

          Refresh

        </button>

      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      <div className="history-summary-grid">

        <div className="history-summary-card">

          <span>Loaded Checks</span>

          <h2>{logs.length}</h2>

        </div>

        <div className="history-summary-card">

          <span>Successful Checks</span>

          <h2 className="http-success">
            {successfulChecks}
          </h2>

        </div>

        <div className="history-summary-card">

          <span>Failed Checks</span>

          <h2 className="http-failure">
            {failedChecks}
          </h2>

        </div>

      </div>

      <div className="monitor-toolbar">

        <div className="monitor-search">

          <Search size={18} />

          <input
            type="search"
            placeholder="Search by monitor name or URL..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            aria-label="Search health checks"
          />

        </div>

        <select
          className="monitor-filter"
          value={status}
          onChange={(e) =>
            setStatus(e.target.value)
          }
          aria-label="Filter check status"
        >

          <option value="ALL">All statuses</option>
          <option value="UP">Successful</option>
          <option value="DOWN">Failed</option>

        </select>

        <select
          className="monitor-filter"
          value={limit}
          onChange={(e) =>
            setLimit(Number(e.target.value))
          }
          aria-label="Number of recent checks"
        >

          <option value={10}>Last 10 checks</option>
          <option value={25}>Last 25 checks</option>
          <option value={50}>Last 50 checks</option>
          <option value={100}>Last 100 checks</option>

        </select>

      </div>

      <div className="monitor-count">

        Showing {filteredLogs.length} of {logs.length}
        {" "}loaded health checks.

      </div>

      <div className="content-card">

        {loading ? (

          <div className="dashboard-loader">

            <div className="spinner"></div>

            <p>Loading history...</p>

          </div>

        ) : filteredLogs.length === 0 ? (

          <div className="placeholder-content">

            <HistoryIcon size={50} />

            <h2>
              {error
                ? "Unable to load history"
                : "No matching health checks"}
            </h2>

            <p>
              {error
                ? "Try refreshing the page."
                : "Perform a health check or change your filters."}
            </p>

          </div>

        ) : (

          <HealthCheckTable
            logs={filteredLogs}
            showMonitor={true}
          />

        )}

      </div>

    </div>
  );
};

export default History;