import {
  useState,
  useEffect,
  useCallback,
  useRef
} from "react";

import {
  Activity,
  Timer,
  Layers,
  CheckCircle,
  XCircle,
  Globe,
  RefreshCw,
  Calendar,
  Clock,
  Info
} from "lucide-react";

import {
  getDashboardStats,
  getResponseTimes
} from "../api/analyticsApi";

import UptimeChart from "../components/UptimeChart";

import CheckDistributionChart
  from "../components/CheckDistributionChart";

import MonitoringActivityChart
  from "../components/MonitoringActivityChart";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import "../styles/dashboard.css";
import "../styles/analytics.css";

const Analytics = () => {

  const [stats, setStats] = useState(null);

  const [trendData, setTrendData] = useState([]);

  const [hours, setHours] = useState(24);

  const [loadedHours, setLoadedHours] =
    useState(24);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  const [lastUpdated, setLastUpdated] =
    useState(null);

  const requestRef = useRef(null);

  const fetchAnalytics = useCallback(async () => {

    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    setRefreshing(true);
    setError("");

    try {

      const [
        dashboardData,
        responseData
      ] = await Promise.all([

        getDashboardStats(controller.signal),

        getResponseTimes(
          hours,
          controller.signal
        )

      ]);

      if (controller.signal.aborted) return;

      setStats(dashboardData);

      setTrendData(responseData.data || []);

      setLoadedHours(hours);

      setLastUpdated(new Date());

    } catch (error) {

      if (controller.signal.aborted) return;

      setError(
        error.response?.data?.message ||
        "Unable to load analytics data."
      );

    } finally {

      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }

    }

  }, [hours]);

  useEffect(() => {

    fetchAnalytics();

    const interval = setInterval(
      fetchAnalytics,
      60000
    );

    return () => {

      clearInterval(interval);

      requestRef.current?.abort();

    };

  }, [fetchAnalytics]);

  const formatTime = (value) => {

    const date = new Date(value);

    return loadedHours === 24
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

  const formatNumber = (value) =>
    Number(value ?? 0).toLocaleString("en-IN");

  const periodLabel =
    loadedHours === 24
      ? "Last 24 hours"
      : loadedHours === 168
        ? "Last 7 days"
        : "Last 30 days";

  const totalPeriodChecks = trendData.reduce(
    (total, item) =>
      total + Number(item.totalChecks || 0),
    0
  );

  const statItems = [

    {
      title: "Overall Uptime",
      value:
        stats?.uptime != null
          ? `${Number(stats.uptime).toFixed(2)}%`
          : "—",
      icon: Activity,
      color: "#4ade80",
      description: "Last 30 days"
    },

    {
      title: "Avg. Response Time",
      value:
        stats?.averageResponseTime != null
          ? `${stats.averageResponseTime} ms`
          : "—",
      icon: Timer,
      color: "#60a5fa",
      description: "Last 30 days"
    },

    {
      title: "Total Health Checks",
      value: formatNumber(stats?.totalChecks),
      icon: Layers,
      color: "#a78bfa",
      description: "Last 30 days"
    },

    {
      title: "Successful Checks",
      value: formatNumber(stats?.successfulChecks),
      icon: CheckCircle,
      color: "#4ade80",
      description: "Last 30 days"
    },

    {
      title: "Failed Checks",
      value: formatNumber(stats?.failedChecks),
      icon: XCircle,
      color: "#f87171",
      description: "Last 30 days"
    },

    {
      title: "Active Monitors",
      value: formatNumber(stats?.activeMonitors),
      icon: Globe,
      color: "#38bdf8",
      description: "Current configuration"
    }

  ];

  const monitorStatuses = [

    {
      label: "Online",
      value: stats?.onlineMonitors ?? 0,
      color: "#22c55e"
    },

    {
      label: "Offline",
      value: stats?.offlineMonitors ?? 0,
      color: "#ef4444"
    },

    {
      label: "Pending",
      value: stats?.pendingMonitors ?? 0,
      color: "#eab308"
    }

  ];

  if (loading) {

    return (
      <div className="dashboard-loader">

        <div className="spinner"></div>

        <p>Loading analytics...</p>

      </div>
    );
  }

  if (!stats && error) {

    return (
      <div className="content-card">

        <div className="placeholder-content">

          <Activity size={50} />

          <h2>Unable to load analytics</h2>

          <p>{error}</p>

          <button
            className="primary-button"
            onClick={fetchAnalytics}
            disabled={refreshing}
          >
            Try Again
          </button>

        </div>

      </div>
    );
  }

  return (
    <div className="analytics-page">

      <div className="page-header">

        <div>

          <h1>Analytics</h1>

          <p>
            Analyze your API performance,
            reliability and monitoring activity.
          </p>

        </div>

        <button
          className="secondary-button"
          onClick={fetchAnalytics}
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

      <div className="analytics-section-heading">

        <h2>Performance Overview</h2>

        <span>30-day statistics</span>

      </div>

      <div className="analytics-stats-grid">

        {statItems.map((item) => {

          const Icon = item.icon;

          return (

            <div
              className="analytics-stat-card"
              key={item.title}
            >

              <div
                className="analytics-stat-icon"
                style={{
                  color: item.color
                }}
              >

                <Icon size={23} />

              </div>

              <p>{item.title}</p>

              <h2
                style={{
                  color: item.color
                }}
              >
                {item.value}
              </h2>

              <span>{item.description}</span>

            </div>

          );

        })}

      </div>

      <div className="analytics-period-toolbar">

        <div className="analytics-period-info">

          <Calendar size={20} />

          <div>

            <h3>Performance Trends</h3>

            <p>
              {periodLabel} ·{" "}
              {formatNumber(totalPeriodChecks)} checks
            </p>

          </div>

        </div>

        <select
          className="analytics-period-select"
          value={hours}
          onChange={(e) =>
            setHours(Number(e.target.value))
          }
          disabled={refreshing}
          aria-label="Select analytics time period"
        >

          <option value={24}>
            Last 24 hours
          </option>

          <option value={168}>
            Last 7 days
          </option>

          <option value={720}>
            Last 30 days
          </option>

        </select>

      </div>

      {refreshing && (

        <p
          className="analytics-updating"
          role="status"
        >
          Updating analytics...
        </p>

      )}

      <div className="chart-card analytics-response-chart">

        <div className="chart-header">

          <div>

            <h3>Response Time Trends</h3>

            <p>
              Average API response time in milliseconds
            </p>

          </div>

          <Timer size={20} color="#60a5fa" />

        </div>

        {trendData.length === 0 ||
        !trendData.some(
          (item) => item.responseTime != null
        ) ? (

          <div className="chart-empty">

            <Activity size={40} />

            <p>No response time data available.</p>

          </div>

        ) : (

          <ResponsiveContainer
            width="100%"
            height={320}
          >

            <AreaChart data={trendData}>

              <defs>

                <linearGradient
                  id="analyticsResponseGradient"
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
                tickFormatter={formatTime}
                stroke="#94a3b8"
                fontSize={11}
              />

              <YAxis
                domain={[0, "auto"]}
                tickFormatter={(value) =>
                  `${value} ms`
                }
                stroke="#94a3b8"
                fontSize={11}
                width={65}
              />

              <Tooltip
                contentStyle={{
                  background: "#111827",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  color: "#f1f5f9"
                }}
                labelFormatter={formatTime}
                formatter={(value) => [
                  `${value} ms`,
                  "Average Response Time"
                ]}
              />

              <Area
                type="linear"
                dataKey="responseTime"
                stroke="#60a5fa"
                strokeWidth={2}
                fill="url(#analyticsResponseGradient)"
                connectNulls={false}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />

            </AreaChart>

          </ResponsiveContainer>

        )}

      </div>

      <div className="analytics-chart-grid">

        <UptimeChart
          data={trendData}
          hours={loadedHours}
        />

        <CheckDistributionChart
          successfulChecks={
            stats?.successfulChecks ?? 0
          }
          failedChecks={
            stats?.failedChecks ?? 0
          }
        />

      </div>

      <MonitoringActivityChart
        data={trendData}
        hours={loadedHours}
      />

      <div className="analytics-section-heading monitor-overview-heading">

        <h2>Monitor Overview</h2>

        <span>Current status</span>

      </div>

      <div className="analytics-chart-grid">

        <div className="chart-card">

          <div className="chart-header">

            <div>

              <h3>Monitor Status Distribution</h3>

              <p>
                Latest known health status of your APIs
              </p>

            </div>

            <Globe size={20} color="#60a5fa" />

          </div>

          <div className="monitor-distribution-total">

            <strong>
              {formatNumber(stats?.totalMonitors)}
            </strong>

            <span>Total Monitors</span>

          </div>

          <div className="monitor-distribution-bars">

            {monitorStatuses.map((item) => {

              const percentage =
                stats?.totalMonitors > 0
                  ? (
                      item.value /
                      stats.totalMonitors
                    ) * 100
                  : 0;

              return (

                <div
                  className="monitor-distribution-item"
                  key={item.label}
                >

                  <div className="distribution-label">

                    <span>{item.label}</span>

                    <strong>
                      {item.value}
                      {" · "}
                      {percentage.toFixed(1)}%
                    </strong>

                  </div>

                  <div className="distribution-track">

                    <div
                      className="distribution-fill"
                      style={{
                        width: `${percentage}%`,
                        background: item.color
                      }}
                    />

                  </div>

                </div>

              );

            })}

          </div>

        </div>

        <div className="chart-card">

          <div className="chart-header">

            <div>

              <h3>Monitoring Configuration</h3>

              <p>
                Automatic monitoring activity
              </p>

            </div>

            <Activity size={20} color="#4ade80" />

          </div>

          <div className="configuration-summary">

            <div className="configuration-row">

              <div className="configuration-icon active">

                <Activity size={23} />

              </div>

              <div>

                <h4>Active Monitors</h4>

                <p>
                  Automatic checks enabled
                </p>

              </div>

              <strong>
                {stats?.activeMonitors ?? 0}
              </strong>

            </div>

            <div className="configuration-row">

              <div className="configuration-icon paused">

                <Clock size={23} />

              </div>

              <div>

                <h4>Paused Monitors</h4>

                <p>
                  Automatic checks disabled
                </p>

              </div>

              <strong>
                {stats?.pausedMonitors ?? 0}
              </strong>

            </div>

          </div>

        </div>

      </div>

      <div className="analytics-information">

        <Info size={20} />

        <div>

          <strong>About these analytics</strong>

          <p>
            Uptime is calculated from successful
            health checks divided by total checks.
            It represents sampled availability.
            Response times measure the time until
            HTTP response headers are received.
            Periods without health checks are not
            counted as failures.
          </p>

        </div>

      </div>

      <div className="analytics-footer">

        <Clock size={15} />

        {lastUpdated
          ? `Last updated: ${
              lastUpdated.toLocaleString("en-IN")
            }`
          : "Not updated yet"}

        <span>· Auto-refresh every 60 seconds</span>

      </div>

    </div>
  );
};

export default Analytics;