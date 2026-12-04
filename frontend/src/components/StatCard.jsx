function StatCard({ title, value, subtitle, iconClass, iconBgClass, iconTextClass }) {
  return (
    <div className="surface-card stat-card p-3 p-sm-4 h-100">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <p className="text-secondary small fw-medium mb-1">{title}</p>
          <h3 className="fw-bold mb-1 text-dark">{value}</h3>
          {subtitle ? <p className="text-secondary small mb-0">{subtitle}</p> : null}
        </div>
        <div className={`stat-icon-box ${iconBgClass} ${iconTextClass}`}>
          <i className={`bi ${iconClass}`} />
        </div>
      </div>
    </div>
  );
}

export default StatCard;
