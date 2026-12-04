import { useCallback, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import EventsPage from './pages/EventsPage';
import EventFormPage from './pages/EventFormPage';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleOpenSidebar = useCallback(() => {
    setSidebarOpen(true);
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />

      <div className="app-main">
        <header className="mobile-topbar">
          <div className="d-flex align-items-center gap-2">
            <span className="brand-logo" style={{ width: '32px', height: '32px', fontSize: '0.95rem' }}>
              <i className="bi bi-calendar2-check-fill" />
            </span>
            <span className="fw-bold text-dark">EventFlow</span>
          </div>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={handleOpenSidebar}
            aria-label="Open navigation menu"
          >
            <i className="bi bi-list fs-5" />
          </button>
        </header>

        <main className="app-content flex-grow-1">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/new" element={<EventFormPage />} />
            <Route path="/events/:id/edit" element={<EventFormPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
