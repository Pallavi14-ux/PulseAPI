import {
  Globe,
  Play,
  PauseCircle,
  PlayCircle,
  Pencil,
  Trash2,
  Eye,
  Clock,
  RefreshCw
} from "lucide-react";

import { Link } from "react-router-dom";

import StatusBadge from "./StatusBadge";

const MonitorCard = ({
  monitor,
  onEdit,
  onDelete,
  onCheck,
  onToggle,
  busy
}) => {

  return (
    <div className="monitor-card">

      <div className="monitor-card-header">

        <div className="monitor-icon">
          <Globe size={23} />
        </div>

        <div className="monitor-title">

          <h3 title={monitor.name}>
            {monitor.name}
          </h3>

          <p title={monitor.url}>
            {monitor.url}
          </p>

        </div>

        <StatusBadge status={monitor.status} />

      </div>

      <div className="monitor-state">

        <span
          className={
            monitor.isActive
              ? "active-summary"
              : "paused-summary"
          }
        >
          {monitor.isActive
            ? "● Automatic monitoring active"
            : "● Automatic monitoring paused"}
        </span>

      </div>

      <div className="monitor-metrics">

        <div>
          <span>Method</span>
          <strong>{monitor.method}</strong>
        </div>

        <div>
          <span>HTTP Code</span>
          <strong>
            {monitor.statusCode ?? "—"}
          </strong>
        </div>

        <div>
          <span>Response Time</span>
          <strong>
            {monitor.responseTime != null
              ? `${monitor.responseTime} ms`
              : "—"}
          </strong>
        </div>

        <div>
          <span>Interval</span>
          <strong>{monitor.interval} min</strong>
        </div>

      </div>

      <div className="monitor-last-check">

        <Clock size={14} />

        Last checked:{" "}

        {monitor.lastChecked
          ? new Date(
              monitor.lastChecked
            ).toLocaleString("en-IN")
          : "Not checked yet"}

      </div>

      {monitor.errorMessage && (
        <div className="monitor-error">
          {monitor.errorMessage}
        </div>
      )}

      <div className="monitor-card-actions">

        <button
          className="check-button"
          onClick={() => onCheck(monitor._id)}
          disabled={busy}
        >

          {busy
            ? <RefreshCw
                size={16}
                className="refresh-spinning"
              />
            : <Play size={16} />}

          {busy ? "Processing..." : "Check Now"}

        </button>

        <div className="monitor-action-icons">

          <button
            className="icon-button"
            title={
              monitor.isActive
                ? "Pause monitoring"
                : "Resume monitoring"
            }
            aria-label={
              monitor.isActive
                ? "Pause monitoring"
                : "Resume monitoring"
            }
            onClick={() => onToggle(monitor)}
            disabled={busy}
          >
            {monitor.isActive
              ? <PauseCircle size={19} />
              : <PlayCircle size={19} />}
          </button>

          <Link
            className="icon-button"
            to={`/monitors/${monitor._id}`}
            title="View details"
            aria-label="View monitor details"
          >
            <Eye size={19} />
          </Link>

          <button
            className="icon-button"
            title="Edit monitor"
            aria-label="Edit monitor"
            onClick={() => onEdit(monitor)}
            disabled={busy}
          >
            <Pencil size={18} />
          </button>

          <button
            className="icon-button delete-button"
            title="Delete monitor"
            aria-label="Delete monitor"
            onClick={() => onDelete(monitor)}
            disabled={busy}
          >
            <Trash2 size={18} />
          </button>

        </div>

      </div>

    </div>
  );
};

export default MonitorCard;