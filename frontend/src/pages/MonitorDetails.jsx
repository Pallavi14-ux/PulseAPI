import {
  useState,
  useEffect,
  useCallback,
  useRef
} from "react";

import {
  useParams,
  Link
} from "react-router-dom";

import {
  ArrowLeft,
  Globe,
  Activity,
  Timer,
  CheckCircle,
  XCircle,
  Play,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Clock,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import {
  getMonitorById,
  getMonitorStats,
  getMonitorHistory,
  checkMonitor,
  updateMonitor
} from "../api/monitorApi";

import StatusBadge from "../components/StatusBadge";
import MonitorHistoryChart from "../components/MonitorHistoryChart";
import HealthCheckTable from "../components/HealthCheckTable";

import "../styles/dashboard.css";
import "../styles/monitors.css";
import "../styles/monitorDetails.css";

const MonitorDetails = () => {

  const { id } = useParams();

  const [monitor, setMonitor] = useState(null);
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const requestRef = useRef(null);

  const fetchDetails = useCallback(async () => {

    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    setRefreshing(true);
    setError("");

    try {

      const [
        monitorData,
        statsData,
        historyData
      ] = await Promise.all([

        getMonitorById(id, controller.signal),

        getMonitorStats(id, controller.signal),

        getMonitorHistory(
          id,
          page,
          20,
          controller.signal
        )

      ]);

      if (controller.signal.aborted) return;

      const lastPage = Math.max(
        historyData.totalPages || 0,
        1
      );

      if (page > lastPage) {
        setPage(lastPage);
        return;
      }

      setMonitor(monitorData.monitor);
      setStats(statsData.stats);
      setLogs(historyData.logs || []);
      setTotalLogs(historyData.total || 0);
      setTotalPages(lastPage);

    } catch (error) {

      if (controller.signal.aborted) return;

      if (error.response?.status === 404) {
        setMonitor(null);
      }

      setError(
        error.response?.data?.message ||
        "Unable to load monitor details."
      );

    } finally {

      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }

    }

  }, [id, page]);

  useEffect(() => {

    fetchDetails();

    const interval = setInterval(
      fetchDetails,
      60000
    );

    return () => {
      clearInterval(interval);
      requestRef.current?.abort();
    };

  }, [fetchDetails]);

  useEffect(() => {

    if (!success) return;

    const timeout = setTimeout(
      () => setSuccess(""),
      4000
    );

    return () => clearTimeout(timeout);

  }, [success]);

  const handleCheck = async () => {

    setBusy(true);
    setError("");

    try {

      const data = await checkMonitor(id);

      setSuccess(
        `Health check completed: ${data.monitor.status}`
      );

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchDetails();
      }

    } catch (error) {

      setError(
        error.response?.data?.message ||
        "Unable to perform health check."
      );

    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async () => {

    if (!monitor) return;

    setBusy(true);
    setError("");

    try {

      await updateMonitor(id, {
        isActive: !monitor.isActive
      });

      setSuccess(
        monitor.isActive
          ? "Automatic monitoring paused."
          : "Automatic monitoring resumed."
      );

      await fetchDetails();

    } catch (error) {

      setError(
        error.response?.data?.message ||
        "Unable to update monitoring status."
      );

    } finally {
      setBusy(false);
    }
  };

  if (loading) {

    return (
      <div className="dashboard-loader">

        <div className="spinner"></div>

        <p>Loading monitor details...</p>

      </div>
    );
  }

  if (!monitor) {

    return (
      <div className="content-card">

        <div className="placeholder-content">

          <Globe size={50} />

          <h2>Monitor unavailable</h2>

          <p>
            {error || "Monitor could not be found."}
          </p>

          <button
            className="secondary-button"
            onClick={fetchDetails}
            disabled={refreshing}
          >
            Try Again
          </button>

          <Link
            to="/monitors"
            className="primary-button"
          >
            <ArrowLeft size={17} />

            Back to Monitors

          </Link>

        </div>

      </div>
    );
  }

  const statItems = [
    {
      label: "Uptime",
      value:
        stats?.uptime != null
          ? `${stats.uptime.toFixed(2)}%`
          : "—",
      icon: Activity,
      color: "#4ade80"
    },
    {
      label: "Avg. Response Time",
      value:
        stats?.averageResponseTime != null
          ? `${stats.averageResponseTime} ms`
          : "—",
      icon: Timer,
      color: "#60a5fa"
    },
    {
      label: "Successful Checks",
      value: stats?.successfulChecks ?? 0,
      icon: CheckCircle,
      color: "#4ade80"
    },
    {
      label: "Failed Checks",
      value: stats?.failedChecks ?? 0,
      icon: XCircle,
      color: "#f87171"
    }
  ];

  return (
    <div className="monitor-details-page">

      <Link
        to="/monitors"
        className="back-link"
      >
        <ArrowLeft size={18} />

        Back to Monitors

      </Link>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message" role="status">

          <CheckCircle size={18} />

          {success}

        </div>
      )}

      <div className="details-header">

        <div className="details-identity">

          <div className="details-globe">
            <Globe size={30} />
          </div>

          <div className="details-title">

            <h1>{monitor.name}</h1>

            <p>{monitor.url}</p>

            <div className="details-status-row">

              <StatusBadge status={monitor.status} />

              <span
                className={
                  monitor.isActive
                    ? "active-summary"
                    : "paused-summary"
                }
              >
                {monitor.isActive
                  ? "Automatic monitoring active"
                  : "Automatic monitoring paused"}
              </span>

            </div>

          </div>

        </div>

        <div className="details-actions">

          <button
            className="secondary-button"
            onClick={fetchDetails}
            disabled={refreshing || busy}
          >
            <RefreshCw
              size={17}
              className={
                refreshing ? "refresh-spinning" : ""
              }
            />

            Refresh

          </button>

          <button
            className="secondary-button"
            onClick={handleToggle}
            disabled={busy}
          >

            {monitor.isActive
              ? <PauseCircle size={18} />
              : <PlayCircle size={18} />}

            {monitor.isActive ? "Pause" : "Resume"}

          </button>

          <button
            className="primary-button"
            onClick={handleCheck}
            disabled={busy}
          >

            {busy
              ? <RefreshCw
                  size={17}
                  className="refresh-spinning"
                />
              : <Play size={17} />}

            {busy ? "Processing..." : "Check Now"}

          </button>

        </div>

      </div>

      <div className="details-config">

        <div>
          <span>HTTP Method</span>
          <strong>{monitor.method}</strong>
        </div>

        <div>
          <span>Check Interval</span>
          <strong>{monitor.interval} minutes</strong>
        </div>

        <div>
          <span>Latest HTTP Code</span>
          <strong>{monitor.statusCode ?? "—"}</strong>
        </div>

        <div>
          <span>Latest Response Time</span>
          <strong>
            {monitor.responseTime != null
              ? `${monitor.responseTime} ms`
              : "—"}
          </strong>
        </div>

        <div>
          <span>Last Checked</span>
          <strong>
            {monitor.lastChecked
              ? new Date(
                  monitor.lastChecked
                ).toLocaleString("en-IN")
              : "Not checked yet"}
          </strong>
        </div>

      </div>

      {monitor.errorMessage && (

        <div className="error-message">

          Latest check error: {monitor.errorMessage}

        </div>

      )}

      <div className="details-section-heading">

        <h2>Performance Overview</h2>

        <span>Last 30 days</span>

      </div>

      <div className="details-stats-grid">

        {statItems.map((item) => {

          const Icon = item.icon;

          return (
            <div
              className="details-stat-card"
              key={item.label}
            >

              <div
                className="details-stat-icon"
                style={{ color: item.color }}
              >
                <Icon size={23} />
              </div>

              <p>{item.label}</p>

              <h2 style={{ color: item.color }}>
                {item.value}
              </h2>

            </div>
          );
        })}

      </div>

      <div className="details-check-summary">

        <Clock size={17} />

        Total health checks in the last 30 days:

        <strong>{stats?.totalChecks ?? 0}</strong>

      </div>

      <MonitorHistoryChart logs={logs} />

      <div className="content-card details-history-card">

        <div className="details-section-heading">

          <div>

            <h2>Health Check History</h2>

            <p>
              Detailed results of individual health checks.
            </p>

          </div>

          <span>{totalLogs} records</span>

        </div>

        <HealthCheckTable logs={logs} />

        {totalPages > 1 && (

          <div className="pagination">

            <button
              className="secondary-button"
              disabled={
                page === 1 || refreshing || busy
              }
              onClick={() =>
                setPage((previous) => previous - 1)
              }
            >

              <ChevronLeft size={17} />

              Previous

            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              className="secondary-button"
              disabled={
                page >= totalPages ||
                refreshing ||
                busy
              }
              onClick={() =>
                setPage((previous) => previous + 1)
              }
            >

              Next

              <ChevronRight size={17} />

            </button>

          </div>

        )}

      </div>

    </div>
  );
};

export default MonitorDetails;