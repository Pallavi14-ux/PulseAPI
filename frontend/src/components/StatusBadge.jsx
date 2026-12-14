const StatusBadge = ({ status }) => {
  const normalizedStatus =
    status?.toUpperCase() || "PENDING";

  const statusClass = {
    UP: "status-up",
    DOWN: "status-down",
    PENDING: "status-pending",
    PAUSED: "status-paused"
  };

  return (
    <span
      className={`status-badge ${
        statusClass[normalizedStatus] ||
        "status-pending"
      }`}
    >
      <span className="status-dot"></span>

      {normalizedStatus}
    </span>
  );
};

export default StatusBadge;