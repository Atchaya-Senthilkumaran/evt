import { useCallback } from 'react';

function ConfirmDeleteModal({ event, isDeleting, onConfirm, onCancel }) {
  const handleConfirmClick = useCallback(() => {
    if (event) {
      onConfirm(event._id);
    }
  }, [event, onConfirm]);

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget && !isDeleting) {
        onCancel();
      }
    },
    [isDeleting, onCancel]
  );

  if (!event) return null;

  return (
    <div
      className="modal fade show d-block modal-backdrop-custom"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={handleBackdropClick}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-semibold" id="delete-modal-title">
              Delete Event
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onCancel}
              disabled={isDeleting}
              aria-label="Close"
            />
          </div>
          <div className="modal-body">
            <p className="text-secondary mb-0">
              Are you sure you want to delete{' '}
              <strong className="text-dark">{event.name}</strong>? This action cannot be undone.
            </p>
          </div>
          <div className="modal-footer border-0 pt-0">
            <button
              type="button"
              className="btn btn-light"
              onClick={onCancel}
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleConfirmClick}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete Event'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDeleteModal;
