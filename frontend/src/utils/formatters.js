/**
 * Formats an ISO date string into a readable date and time label.
 */
export const formatDateTime = (isoDate) => {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Converts an ISO date string to the local YYYY-MM-DDTHH:mm format required by datetime-local inputs.
 */
export const toDateTimeLocalValue = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const pad = (num) => String(num).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

/**
 * Maps an event status to display labels and Bootstrap style tokens.
 */
export const STATUS_CONFIG = {
  upcoming: {
    label: 'Upcoming',
    badgeClass: 'status-badge status-upcoming',
    barClass: 'bg-primary',
  },
  completed: {
    label: 'Completed',
    badgeClass: 'status-badge status-completed',
    barClass: 'bg-success',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'status-badge status-cancelled',
    barClass: 'bg-danger',
  },
};
