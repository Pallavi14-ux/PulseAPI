import {
  useState,
  useEffect,
  useCallback,
  useRef
} from "react";

import { Link } from "react-router-dom";

import {
  Globe,
  CheckCircle,
  AlertCircle,
  Activity,
  Timer,
  Layers,
  Plus,
  RefreshCw,
  PauseCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  getDashboardStats,
  getResponseTimes,
  getRecentChecks
} from "../api/analyticsApi";

import StatCard from "../components/StatCard";
import ResponseTimeChart from "../components/ResponseTimeChart";
import StatusChart from "../components/StatusChart";
import RecentChecks from "../components/RecentChecks";

import "../styles/dashboard.css";

const Dashboard = () => {

  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [responseData, setResponseData] = useState([]);
  const [recentChecks, setRecentChecks] = useState([]);

  const [hours, setHours] = useState(24);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const requestRef = useRef(null);

  const fetchDashboard = useCallback(async () => {

    // Cancel any previous dashboard request
    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    setRefreshing(true);
    setError("");

    try {

      const [
        dashboardStats,
        responseTimes,
        recentActivity
      ] = await Promise.all([

        getDashboardStats(controller.signal),

        getResponseTimes(
          hours,
          controller.signal
        ),

        getRecentChecks(
          10,
          controller.signal
        )

      ]);

      if (controller.signal.aborted) return;

      setStats(dashboardStats);

      setResponseData(
        responseTimes.data || []
      );

      setRecentChecks(
        recentActivity.logs || []
      );

      setLastUpdated(new Date());

    } catch (error) {

      if (controller.signal.aborted) return;

      setError(
        error.response?.data?.message ||
        "Unable to load dashboard data. Please try again."
      );

    } finally {

      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }

    }

  }, [hours]);

  useEffect(() => {

    fetchDashboard();

    // Refresh dashboard every 60 seconds
    const interval = setInterval(
      fetchDashboard,
      60000
    );

    return () => {
      clearInterval(interval);
      requestRef.current?.abort();
    };

  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="dashboard-loader">

        <div className="spinner"></div>

        <p>Loading dashboard...</p>

      </div>
    );
  }

  if (!stats) {
    return (
      <div className="content-card">

        <div className="chart-empty">

          <AlertCircle size={45} />

          <h3>Unable to load dashboard</h3>

          <p>{error}</p>

          <button
            className="primary-button"
            onClick={fetchDashboard}
            disabled={refreshing}
          >
            Try Again
          </button>

        </div>

      </div>
    );
  }

  const statCards = [
    {
      title: "Total Monitors",
      value: stats.totalMonitors ?? 0,
      icon: Globe,
      color: "blue",
      description: "Registered API endpoints"
    },
    {
      title: "Online APIs",
      value: stats.onlineMonitors ?? 0,
      icon: CheckCircle,
      color: "green",
      description: "Last known healthy status"
    },
    {
      title: "Offline APIs",
      value: stats.offlineMonitors ?? 0,
      icon: AlertCircle,
      color: "red",
      description: "Last known unhealthy status"
    },
    {
      title: "Overall Uptime",
      value: stats.uptime != null
        ? `${stats.uptime}%`
        : "N/A",
      icon: Activity,
      color: "cyan",
      description: "Successful checks · Last 30 days"
    },
    {
      title: "Avg. Response Time",
      value: stats.averageResponseTime != null
        ? `${stats.averageResponseTime} ms`
        : "N/A",
      icon: Timer,
      color: "purple",
      description: "Average over the last 30 days"
    },
    {
      title: "Total Health Checks",
      value: stats.totalChecks ?? 0,
      icon: Layers,
      color: "orange",
      description: "Checks in the last 30 days"
    }
  ];

  return (
    <div className="dashboard-page">

      <div className="page-header">

        <div>

          <h1>Welcome, {user?.name || "User"}!</h1>

          <p>
            Here's an overview of your API health
            and performance.
          </p>

        </div>

        <div className="dashboard-actions">

          <button
            className="secondary-button"
            onClick={fetchDashboard}
            disabled={refreshing}
          >

            <RefreshCw
              size={17}
              className={
                refreshing ? "refresh-spinning" : ""
              }
            />

            {refreshing ? "Refreshing..." : "Refresh"}

          </button>

          <Link
            to="/monitors"
            className="primary-button"
          >
            <Plus size={18} />

            Add Monitor
          </Link>

        </div>

      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}. Showing previously loaded data.
        </div>
      )}

      <div className="dashboard-meta">

        <div className="monitor-summary">

          <span className="active-summary">
            <Activity size={15} />

            {stats.activeMonitors ?? 0} Active
          </span>

          <span className="paused-summary">
            <PauseCircle size={15} />

            {stats.pausedMonitors ?? 0} Paused
          </span>

        </div>

        <p>
          Last updated:{" "}

          {lastUpdated
            ? lastUpdated.toLocaleTimeString()
            : "—"}
        </p>

      </div>

      <div className="stats-grid">

        {statCards.map((card) => (

          <StatCard
            key={card.title}
            {...card}
          />

        ))}

      </div>

      <div className="charts-grid">

        <ResponseTimeChart
          data={responseData}
          hours={hours}
          onHoursChange={setHours}
        />

        <StatusChart stats={stats} />

      </div>

      <RecentChecks logs={recentChecks} />

    </div>
  );
};

export default Dashboard;