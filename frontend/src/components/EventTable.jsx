import { useCallback } from 'react';
import StatusBadge from './StatusBadge';
import { formatDateTime } from '../utils/formatters';

function EventTableRow({ event, onView, onEdit, onDelete }) {
  const handleViewClick = useCallback(() => {
    onView(event);
  }, [event, onView]);

  const handleEditClick = useCallback(() => {
    onEdit(event._id);
  }, [event._id, onEdit]);

  const handleDeleteClick = useCallback(() => {
    onDelete(event);
  }, [event, onDelete]);

  return (
    <tr>
      <td>
        <button
          type="button"
          className="btn btn-link p-0 text-start text-decoration-none fw-semibold text-dark"
          onClick={handleViewClick}
        >
          {event.name}
        </button>
        <div className="text-secondary small text-truncate" style={{ maxWidth: '240px' }}>
          {event.description}
        </div>
      </td>
      <td className="text-nowrap small">{formatDateTime(event.dateTime)}</td>
      <td className="small">{event.venue}</td>
      <td className="small">{event.organizerName}</td>
      <td className="small fw-medium">{event.maxParticipants}</td>
      <td>
        <StatusBadge status={event.status} />
      </td>
      <td className="text-end text-nowrap">
        <div className="btn-group btn-group-sm" role="group" aria-label={`Actions for ${event.name}`}>
          <button
            type="button"
            className="btn btn-outline-secondary"
            title="View details"
            onClick={handleViewClick}
          >
            <i className="bi bi-eye" />
          </button>
          <button
            type="button"
            className="btn btn-outline-primary"
            title="Edit event"
            onClick={handleEditClick}
          >
            <i className="bi bi-pencil" />
          </button>
          <button
            type="button"
            className="btn btn-outline-danger"
            title="Delete event"
            onClick={handleDeleteClick}
          >
            <i className="bi bi-trash" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function EventTable({ events, onView, onEdit, onDelete }) {
  return (
    <div className="table-responsive">
      <table className="table table-modern mb-0">
        <thead>
          <tr>
            <th>Event</th>
            <th>Date & Time</th>
            <th>Venue</th>
            <th>Organizer</th>
            <th>Max Participants</th>
            <th>Status</th>
            <th className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <EventTableRow
              key={event._id}
              event={event}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EventTable;
