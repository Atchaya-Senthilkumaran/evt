import { STATUS_CONFIG } from '../utils/formatters';

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: status || 'Unknown',
    badgeClass: 'status-badge bg-light text-secondary',
  };

  return <span className={config.badgeClass}>{config.label}</span>;
}

export default StatusBadge;
