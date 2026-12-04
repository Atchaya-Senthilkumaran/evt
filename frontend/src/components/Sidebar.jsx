import { useCallback } from 'react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'bi-grid-1x2-fill', end: true },
  { to: '/events', label: 'All Events', icon: 'bi-calendar3-event', end: true },
  { to: '/events/new', label: 'Create Event', icon: 'bi-plus-circle', end: true },
];

function Sidebar({ isOpen, onClose }) {
  const handleNavClick = useCallback(() => {
    onClose();
  }, [onClose]);

  const getNavLinkClass = useCallback(
    ({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`,
    []
  );

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'show' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <span className="brand-logo">
              <i className="bi bi-calendar2-check-fill" />
            </span>
            <div>
              <div className="fw-bold lh-sm text-dark">EventFlow</div>
              <small className="text-secondary">Event Manager</small>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-light d-lg-none"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <nav className="p-3 d-flex flex-column gap-1 flex-grow-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={getNavLinkClass}
              onClick={handleNavClick}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-top">
          <div className="p-2 px-3 rounded-3 bg-light">
            <div className="small fw-semibold text-dark">MERN Event App</div>
            <div className="text-secondary" style={{ fontSize: '0.78rem' }}>
              MongoDB Atlas • Express • React
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
