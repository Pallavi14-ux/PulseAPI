const StatCard = ({
  title,
  value,
  icon: Icon,
  color = "blue",
  description
}) => {
  return (
    <div className="stat-card">

      <div className="stat-card-top">

        <span className="stat-title">
          {title}
        </span>

        <div className={`stat-icon ${color}`}>
          <Icon size={21} />
        </div>

      </div>

      <h2 className={`stat-value ${color}`}>
        {value}
      </h2>

      {description && (
        <p className="stat-description">
          {description}
        </p>
      )}

    </div>
  );
};

export default StatCard;