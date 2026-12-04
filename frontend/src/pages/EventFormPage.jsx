import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import EventForm from '../components/EventForm';
import { createEvent, getEventById, updateEvent } from '../services/eventApi';

function EventFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [initialEvent, setInitialEvent] = useState(null);
  const [loading, setLoading] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadEvent = useCallback(
    async (signal) => {
      if (!id) return;
      setLoading(true);
      setError('');
      try {
        const data = await getEventById(id, signal);
        setInitialEvent(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load event details.');
        }
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    if (!isEditMode) {
      setInitialEvent(null);
      setLoading(false);
      setError('');
      return;
    }

    const controller = new AbortController();
    loadEvent(controller.signal);
    return () => controller.abort();
  }, [isEditMode, loadEvent]);

  const handleSubmit = useCallback(
    async (payload) => {
      setIsSubmitting(true);
      setError('');
      try {
        if (isEditMode) {
          await updateEvent(id, payload);
        } else {
          await createEvent(payload);
        }
        navigate('/events');
      } catch (err) {
        setError(err.message || 'Unable to save event.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [id, isEditMode, navigate]
  );

  const handleCancel = useCallback(() => {
    navigate('/events');
  }, [navigate]);

  return (
    <div className="mx-auto" style={{ maxWidth: '820px' }}>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">
            {isEditMode ? 'Edit Event' : 'Create Event'}
          </h1>
          <p className="text-secondary mb-0">
            {isEditMode
              ? 'Update the event details below.'
              : 'Fill in the details below to schedule a new event.'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={handleCancel}
        >
          <i className="bi bi-arrow-left me-1" />
          Back to Events
        </button>
      </div>

      <div className="surface-card p-4">
        {loading ? (
          <div className="py-5 text-center text-secondary">
            <div className="spinner-border spinner-border-sm me-2" role="status" />
            Loading event details...
          </div>
        ) : (
          <EventForm
            initialValues={initialEvent}
            isSubmitting={isSubmitting}
            serverError={error}
            submitLabel={isEditMode ? 'Update Event' : 'Create Event'}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        )}
      </div>
    </div>
  );
}

export default EventFormPage;
