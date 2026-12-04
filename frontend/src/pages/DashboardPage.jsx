import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import EventDetailModal from '../components/EventDetailModal';
import { getEventStats } from '../services/eventApi';
import { formatDateTime } from '../utils/formatters';

const INITIAL_STATS = {
  totalEvents: 0,
  upcomingEvents: 0,
  completedEvents: 0,
  cancelledEvents: 0,
  totalCapacity: 0,
  averageCapacity: 0,
  upcomingPreview: [],
};

function UpcomingPreviewRow({ event, onSelect }) {
  const handleRowClick = useCallback(() => {
    onSelect(event);
  }, [event, onSelect]);

  return (
    <tr>
      <td>
        <button
          type="button"
          className="btn btn-link p-0 text-start text-decoration-none fw-semibold text-dark"
          onClick={handleRowClick}
        >
          {event.name}
        </button>
      </td>
      <td className="small text-nowrap">{formatDateTime(event.dateTime)}</td>
      <td className="small">{event.venue}</td>
      <td className="small">{event.maxParticipants}</td>
      <td>
        <StatusBadge status={event.status} />
      </td>
    </tr>
  );
}

function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadStats = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const data = await getEventStats(signal);
      setStats(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Unable to load dashboard statistics.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadStats(controller.signal);
    return () => controller.abort();
  }, [loadStats]);

  const handleRetry = useCallback(() => {
    loadStats();
  }, [loadStats]);

  const handleCreateClick = useCallback(() => {
    navigate('/events/new');
  }, [navigate]);

  const handleViewAllClick = useCallback(() => {
    navigate('/events');
  }, [navigate]);

  const handleSelectEvent = useCallback((event) => {
    setSelectedEvent(event);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedEvent(null);
  }, []);

  const handleEditFromModal = useCallback(
    (id) => {
      setSelectedEvent(null);
      navigate(`/events/${id}/edit`);
    },
    [navigate]
  );

  const getPercentage = useCallback(
    (count) => {
      if (!stats.totalEvents) return 0;
      return Math.round((count / stats.totalEvents) * 100);
    },
    [stats.totalEvents]
  );

  const upcomingPct = getPercentage(stats.upcomingEvents);
  const completedPct = getPercentage(stats.completedEvents);
  const cancelledPct = getPercentage(stats.cancelledEvents);

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Dashboard</h1>
          <p className="text-secondary mb-0">
            Overview of your events, statuses, and participant capacityy.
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

      {error ? (
        <div
          className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4"
          role="alert"
        >
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-circle-fill" />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={handleRetry}>
            Retry
          </button>
        </div>
      ) : null}

      {/* Statistic Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Events"
            value={loading ? '...' : stats.totalEvents}
            subtitle="All scheduled records"
            iconClass="bi-calendar-event"
            iconBgClass="bg-primary bg-opacity-10"
            iconTextClass="text-primary"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Upcoming Events"
            value={loading ? '...' : stats.upcomingEvents}
            subtitle={`${upcomingPct}% of total`}
            iconClass="bi-clock-history"
            iconBgClass="bg-info bg-opacity-10"
            iconTextClass="text-info"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Completed Events"
            value={loading ? '...' : stats.completedEvents}
            subtitle={`${completedPct}% of total`}
            iconClass="bi-check2-circle"
            iconBgClass="bg-success bg-opacity-10"
            iconTextClass="text-success"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Cancelled Events"
            value={loading ? '...' : stats.cancelledEvents}
            subtitle={`${cancelledPct}% of total`}
            iconClass="bi-x-circle"
            iconBgClass="bg-danger bg-opacity-10"
            iconTextClass="text-danger"
          />
        </div>
      </div>

      {/* Statistics & Upcoming Preview */}
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="surface-card p-4 h-100">
            <h2 className="h5 fw-bold mb-1">Event Statistics</h2>
            <p className="text-secondary small mb-4">
              Status breakdown and participant capacity across all events.
            </p>

            <div className="d-flex flex-column gap-3 mb-4">
              <div>
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-medium">Upcoming</span>
                  <span className="text-secondary">
                    {stats.upcomingEvents} ({upcomingPct}%)
                  </span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div
                    className="progress-bar bg-primary"
                    role="progressbar"
                    style={{ width: `${upcomingPct}%` }}
                    aria-valuenow={upcomingPct}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  />
                </div>
              </div>

              <div>
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-medium">Completed</span>
                  <span className="text-secondary">
                    {stats.completedEvents} ({completedPct}%)
                  </span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div
                    className="progress-bar bg-success"
                    role="progressbar"
                    style={{ width: `${completedPct}%` }}
                    aria-valuenow={completedPct}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  />
                </div>
              </div>

              <div>
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-medium">Cancelled</span>
                  <span className="text-secondary">
                    {stats.cancelledEvents} ({cancelledPct}%)
                  </span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div
                    className="progress-bar bg-danger"
                    role="progressbar"
                    style={{ width: `${cancelledPct}%` }}
                    aria-valuenow={cancelledPct}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  />
                </div>
              </div>
            </div>

            <div className="row g-3 pt-3 border-top">
              <div className="col-6">
                <div className="p-3 rounded-3 bg-light">
                  <div className="text-secondary small">Total Capacity</div>
                  <div className="h5 fw-bold mb-0 mt-1">
                    {loading ? '...' : stats.totalCapacity}
                  </div>
                </div>
              </div>
              <div className="col-6">
                <div className="p-3 rounded-3 bg-light">
                  <div className="text-secondary small">Avg. Capacity</div>
                  <div className="h5 fw-bold mb-0 mt-1">
                    {loading ? '...' : stats.averageCapacity}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="surface-card h-100 d-flex flex-column">
            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
              <div>
                <h2 className="h5 fw-bold mb-0">Upcoming Events</h2>
                <p className="text-secondary small mb-0">
                  Next scheduled events sorted by date
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={handleViewAllClick}
              >
                View All
              </button>
            </div>

            {loading ? (
              <div className="p-5 text-center text-secondary">
                <div className="spinner-border spinner-border-sm me-2" role="status" />
                Loading upcoming events...
              </div>
            ) : stats.upcomingPreview.length === 0 ? (
              <div className="p-5 text-center my-auto">
                <i className="bi bi-calendar-x fs-2 text-secondary d-block mb-2" />
                <p className="fw-medium mb-1">No upcoming events scheduled</p>
                <p className="text-secondary small mb-3">
                  Create a new event to see it listed here.
                </p>
                <button
                  type="button"
                  className="btn btn-sm btn-primary-custom"
                  onClick={handleCreateClick}
                >
                  Create Event
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-modern mb-0">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Date & Time</th>
                      <th>Venue</th>
                      <th>Capacity</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.upcomingPreview.map((event) => (
                      <UpcomingPreviewRow
                        key={event._id}
                        event={event}
                        onSelect={handleSelectEvent}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <EventDetailModal
        event={selectedEvent}
        onClose={handleCloseModal}
        onEdit={handleEditFromModal}
      />
    </div>
  );
}

export default DashboardPage;
