import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EventTable from '../components/EventTable';
import EventDetailModal from '../components/EventDetailModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { deleteEvent, getEvents } from '../services/eventApi';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

function StatusFilterButton({ filter, isActive, onSelect }) {
  const handleClick = useCallback(() => {
    onSelect(filter.value);
  }, [filter.value, onSelect]);

  return (
    <button
      type="button"
      className={`btn btn-sm ${
        isActive ? 'btn-primary-custom' : 'btn-outline-secondary'
      }`}
      onClick={handleClick}
    >
      {filter.label}
    </button>
  );
}

function EventsPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [viewingEvent, setViewingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input so typing feels smooth without excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadEvents = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const data = await getEvents(
          { search: debouncedSearch, status: statusFilter },
          signal
        );
        setEvents(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load events.');
        }
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, statusFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadEvents(controller.signal);
    return () => controller.abort();
  }, [loadEvents]);

  const handleSearchChange = useCallback((event) => {
    setSearchInput(event.target.value);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('all');
  }, []);

  const handleStatusSelect = useCallback((status) => {
    setStatusFilter(status);
  }, []);

  const handleCreateClick = useCallback(() => {
    navigate('/events/new');
  }, [navigate]);

  const handleViewEvent = useCallback((event) => {
    setViewingEvent(event);
  }, []);

  const handleCloseDetailModal = useCallback(() => {
    setViewingEvent(null);
  }, []);

  const handleEditEvent = useCallback(
    (id) => {
      setViewingEvent(null);
      navigate(`/events/${id}/edit`);
    },
    [navigate]
  );

  const handleRequestDelete = useCallback((event) => {
    setDeletingEvent(event);
  }, []);

  const handleCancelDelete = useCallback(() => {
    setDeletingEvent(null);
  }, []);

  const handleConfirmDelete = useCallback(
    async (id) => {
      setIsDeleting(true);
      setError('');
      try {
        await deleteEvent(id);
        setEvents((prev) => prev.filter((item) => item._id !== id));
        setFeedbackMessage(`"${deletingEvent?.name || 'Event'}" was deleted.`);
        setDeletingEvent(null);
      } catch (err) {
        setError(err.message || 'Failed to delete event.');
      } finally {
        setIsDeleting(false);
      }
    },
    [deletingEvent]
  );

  const handleDismissFeedback = useCallback(() => {
    setFeedbackMessage('');
  }, []);

  const handleRetry = useCallback(() => {
    loadEvents();
  }, [loadEvents]);

  const hasActiveFilters = Boolean(searchInput.trim()) || statusFilter !== 'all';

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Events</h1>
          <p className="text-secondary mb-0">
            Search, filter, inspect, and manage all your events.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary-custom d-inline-flex align-items-center gap-2"
          onClick={handleCreateClick}
        >
          <i className="bi bi-plus-lg" />
          <span>Create Event</span>
        </button>
      </div>

      {feedbackMessage ? (
        <div
          className="alert alert-success alert-dismissible fade show mb-4"
          role="alert"
        >
          {feedbackMessage}
          <button
            type="button"
            className="btn-close"
            onClick={handleDismissFeedback}
            aria-label="Close"
          />
        </div>
      ) : null}

      {error ? (
        <div
          className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4"
          role="alert"
        >
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={handleRetry}>
            Retry
          </button>
        </div>
      ) : null}

      {/* Search & Filter Toolbar */}
      <div className="surface-card p-3 p-sm-4 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0 text-secondary">
                <i className="bi bi-search" />
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search events by name..."
                value={searchInput}
                onChange={handleSearchChange}
                aria-label="Search events by name"
              />
            </div>
          </div>

          <div className="col-md-6 d-flex flex-wrap align-items-center justify-content-md-end gap-2">
            {STATUS_FILTERS.map((filter) => (
              <StatusFilterButton
                key={filter.value}
                filter={filter}
                isActive={statusFilter === filter.value}
                onSelect={handleStatusSelect}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Events Table */}
      <div className="surface-card overflow-hidden">
        {loading ? (
          <div className="p-5 text-center text-secondary">
            <div className="spinner-border spinner-border-sm me-2" role="status" />
            Loading events...
          </div>
        ) : events.length === 0 ? (
          <div className="p-5 text-center">
            <i className="bi bi-calendar2-week fs-1 text-secondary d-block mb-2" />
            <h2 className="h5 fw-semibold mb-1">
              {hasActiveFilters ? 'No matching events found' : 'No events yet'}
            </h2>
            <p className="text-secondary small mb-3">
              {hasActiveFilters
                ? 'Try adjusting your search keyword or status filter.'
                : 'Get started by creating your first event.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary-custom btn-sm"
                onClick={handleCreateClick}
              >
                Create Event
              </button>
            )}
          </div>
        ) : (
          <EventTable
            events={events}
            onView={handleViewEvent}
            onEdit={handleEditEvent}
            onDelete={handleRequestDelete}
          />
        )}
      </div>

      <EventDetailModal
        event={viewingEvent}
        onClose={handleCloseDetailModal}
        onEdit={handleEditEvent}
      />

      <ConfirmDeleteModal
        event={deletingEvent}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}

export default EventsPage;
