import { useCallback } from 'react';
import StatusBadge from './StatusBadge';
import { formatDateTime } from '../utils/formatters';

function EventDetailModal({ event, onClose, onEdit }) {
  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  const handleEditClick = useCallback(() => {
    if (event) {
      onEdit(event._id);
    }
  }, [event, onEdit]);

  if (!event) return null;

  return (
    <div
      className="modal fade show d-block modal-backdrop-custom"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-title"
      onClick={handleBackdropClick}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-lg rounded-4">
          <div className="modal-header border-bottom px-4 py-3">
            <div>
              <div className="mb-1">
                <StatusBadge status={event.status} />
              </div>
              <h5 className="modal-title fw-bold mb-0" id="event-detail-title">
                {event.name}
              </h5>
            </div>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            />
          </div>

          <div className="modal-body px-4 py-4">
            <div className="mb-4">
              <h6 className="text-uppercase text-secondary small fw-semibold mb-2">
                Description
              </h6>
              <p className="mb-0 text-dark" style={{ whiteSpace: 'pre-line' }}>
                {event.description}
              </p>
            </div>

            <div className="row g-3">
              <div className="col-sm-6">
                <div className="p-3 rounded-3 bg-light h-100">
                  <div className="text-secondary small mb-1">
                    <i className="bi bi-clock me-1" />
                    Date & Time
                  </div>
                  <div className="fw-semibold text-dark">{formatDateTime(event.dateTime)}</div>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="p-3 rounded-3 bg-light h-100">
                  <div className="text-secondary small mb-1">
                    <i className="bi bi-geo-alt me-1" />
                    Venue
                  </div>
                  <div className="fw-semibold text-dark">{event.venue}</div>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="p-3 rounded-3 bg-light h-100">
                  <div className="text-secondary small mb-1">
                    <i className="bi bi-person me-1" />
                    Organizer
                  </div>
                  <div className="fw-semibold text-dark">{event.organizerName}</div>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="p-3 rounded-3 bg-light h-100">
                  <div className="text-secondary small mb-1">
                    <i className="bi bi-people me-1" />
                    Maximum Participants
                  </div>
                  <div className="fw-semibold text-dark">{event.maxParticipants}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer border-top px-4 py-3">
            <button type="button" className="btn btn-light" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary-custom"
              onClick={handleEditClick}
            >
              <i className="bi bi-pencil-square me-1" />
              Edit Event
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventDetailModal;
