import { useCallback, useEffect, useState } from 'react';
import { toDateTimeLocalValue } from '../utils/formatters';

const DEFAULT_VALUES = {
  name: '',
  description: '',
  dateTime: '',
  venue: '',
  organizerName: '',
  maxParticipants: '',
  status: 'upcoming',
};

const validateFormValues = (values) => {
  const errors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Event name must be at least 2 characters.';
  }
  if (!values.description.trim() || values.description.trim().length < 5) {
    errors.description = 'Description must be at least 5 characters.';
  }
  if (!values.dateTime) {
    errors.dateTime = 'Date and time are required.';
  }
  if (!values.venue.trim() || values.venue.trim().length < 2) {
    errors.venue = 'Venue must be at least 2 characters.';
  }
  if (!values.organizerName.trim() || values.organizerName.trim().length < 2) {
    errors.organizerName = 'Organizer name must be at least 2 characters.';
  }

  const parsedLimit = Number(values.maxParticipants);
  if (
    values.maxParticipants === '' ||
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1
  ) {
    errors.maxParticipants = 'Enter a whole number of at least 1.';
  }

  return errors;
};

function EventForm({
  initialValues,
  isSubmitting,
  serverError,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const [formValues, setFormValues] = useState(DEFAULT_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setFormValues({
        name: initialValues.name || '',
        description: initialValues.description || '',
        dateTime: toDateTimeLocalValue(initialValues.dateTime),
        venue: initialValues.venue || '',
        organizerName: initialValues.organizerName || '',
        maxParticipants:
          initialValues.maxParticipants !== undefined
            ? String(initialValues.maxParticipants)
            : '',
        status: initialValues.status || 'upcoming',
      });
    } else {
      setFormValues(DEFAULT_VALUES);
    }
    setFieldErrors({});
  }, [initialValues]);

  const handleFieldChange = useCallback((event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault();
      const validationErrors = validateFormValues(formValues);
      if (Object.keys(validationErrors).length > 0) {
        setFieldErrors(validationErrors);
        return;
      }

      onSubmit({
        name: formValues.name.trim(),
        description: formValues.description.trim(),
        dateTime: new Date(formValues.dateTime).toISOString(),
        venue: formValues.venue.trim(),
        organizerName: formValues.organizerName.trim(),
        maxParticipants: Number(formValues.maxParticipants),
        status: formValues.status,
      });
    },
    [formValues, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError ? (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
          <i className="bi bi-exclamation-triangle-fill" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="row g-3">
        <div className="col-md-8">
          <label htmlFor="event-name" className="form-label fw-medium">
            Event Name <span className="text-danger">*</span>
          </label>
          <input
            id="event-name"
            name="name"
            type="text"
            className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
            placeholder="e.g. Annual Tech Summit"
            value={formValues.name}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {fieldErrors.name ? (
            <div className="invalid-feedback">{fieldErrors.name}</div>
          ) : null}
        </div>

        <div className="col-md-4">
          <label htmlFor="event-status" className="form-label fw-medium">
            Event Status <span className="text-danger">*</span>
          </label>
          <select
            id="event-status"
            name="status"
            className="form-select"
            value={formValues.status}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          >
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="col-12">
          <label htmlFor="event-description" className="form-label fw-medium">
            Description <span className="text-danger">*</span>
          </label>
          <textarea
            id="event-description"
            name="description"
            rows="4"
            className={`form-control ${fieldErrors.description ? 'is-invalid' : ''}`}
            placeholder="Describe the agenda, highlights, and key details..."
            value={formValues.description}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {fieldErrors.description ? (
            <div className="invalid-feedback">{fieldErrors.description}</div>
          ) : null}
        </div>

        <div className="col-md-6">
          <label htmlFor="event-datetime" className="form-label fw-medium">
            Date & Time <span className="text-danger">*</span>
          </label>
          <input
            id="event-datetime"
            name="dateTime"
            type="datetime-local"
            className={`form-control ${fieldErrors.dateTime ? 'is-invalid' : ''}`}
            value={formValues.dateTime}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {fieldErrors.dateTime ? (
            <div className="invalid-feedback">{fieldErrors.dateTime}</div>
          ) : null}
        </div>

        <div className="col-md-6">
          <label htmlFor="event-venue" className="form-label fw-medium">
            Venue <span className="text-danger">*</span>
          </label>
          <input
            id="event-venue"
            name="venue"
            type="text"
            className={`form-control ${fieldErrors.venue ? 'is-invalid' : ''}`}
            placeholder="e.g. Grand Convention Hall"
            value={formValues.venue}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {fieldErrors.venue ? (
            <div className="invalid-feedback">{fieldErrors.venue}</div>
          ) : null}
        </div>

        <div className="col-md-6">
          <label htmlFor="event-organizer" className="form-label fw-medium">
            Organizer Name <span className="text-danger">*</span>
          </label>
          <input
            id="event-organizer"
            name="organizerName"
            type="text"
            className={`form-control ${fieldErrors.organizerName ? 'is-invalid' : ''}`}
            placeholder="e.g. Priya Sharma"
            value={formValues.organizerName}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {fieldErrors.organizerName ? (
            <div className="invalid-feedback">{fieldErrors.organizerName}</div>
          ) : null}
        </div>

        <div className="col-md-6">
          <label htmlFor="event-participants" className="form-label fw-medium">
            Maximum Participants <span className="text-danger">*</span>
          </label>
          <input
            id="event-participants"
            name="maxParticipants"
            type="number"
            min="1"
            step="1"
            className={`form-control ${fieldErrors.maxParticipants ? 'is-invalid' : ''}`}
            placeholder="e.g. 150"
            value={formValues.maxParticipants}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {fieldErrors.maxParticipants ? (
            <div className="invalid-feedback">{fieldErrors.maxParticipants}</div>
          ) : null}
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
        <button
          type="button"
          className="btn btn-light"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary-custom px-4"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default EventForm;
