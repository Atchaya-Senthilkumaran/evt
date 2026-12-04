# EventFlow — MERN Event Management Web Application

A clean, modern, and responsive Event Management Web Application built with **MongoDB Atlas**, **Express.js**, **React.js**, **Node.js**, and **Bootstrap 5**.

## Project Structure

```text
evt/
├── backend/                  # Node.js + Express.js + Mongoose REST API
│   ├── config/db.js          # MongoDB Atlas connection helper
│   ├── controllers/          # Request handlers & validation
│   ├── middleware/           # 404 & centralized error handling
│   ├── models/Event.js       # Mongoose Event schema
│   ├── routes/eventRoutes.js # REST endpoints for events & stats
│   ├── .env.example          # Environment variable template
│   └── server.js             # Express entry point
│
└── frontend/                 # React.js + Vite + Bootstrap 5 UI
    ├── src/
    │   ├── components/       # Sidebar, StatCard, EventTable, EventForm, Modals
    │   ├── pages/            # DashboardPage, EventsPage, EventFormPage
    │   ├── services/         # Fetch API client (eventApi.js)
    │   └── utils/            # Date formatting & status configuration
    ├── .env.example          # Frontend API base URL template
    └── vite.config.js        # Vite config with /api proxy
```

## Features

- **Dashboard**: Total, upcoming, completed, and cancelled event cards, status distribution progress bars, participant capacity metrics, and an upcoming events preview.
- **Event Management**: Create, view details (modal), edit, and delete events with confirmation.
- **Event Details**: Event name, description, date & time, venue, organizer name, maximum participants, and status (`upcoming`, `completed`, `cancelled`).
- **Search & Filter**: Live debounced search by event name and status filter tabs (`All`, `Upcoming`, `Completed`, `Cancelled`).
- **Responsive UI**: Collapsible sidebar navigation for mobile and persistent sidebar on desktop.

---

## Prerequisites

- **Node.js** (v18 or newer) and **npm**
- A **MongoDB Atlas** cluster and connection string (`MONGO_URI`)

---

## Setup & Installation

### 1. Configure MongoDB Atlas

1. Log in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free cluster (or use an existing one).
2. Create a database user under **Database Access** with read/write permissions.
3. Whitelist your IP address (or `0.0.0.0/0` for development) under **Network Access**.
4. Click **Connect -> Drivers** and copy your connection string. It looks like:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/event_management?retryWrites=true&w=majority
   ```

### 2. Backend Setup (`backend/`)

1. Navigate to the `backend` folder and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Open `backend/.env` (or copy `backend/.env.example` to `backend/.env`) and replace the placeholder `MONGO_URI` with your MongoDB Atlas connection string:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://your_user:your_password@your-cluster.mongodb.net/event_management?retryWrites=true&w=majority
   CLIENT_URL=http://localhost:5173
   ```
3. Start the backend server:
   ```bash
   npm run dev
   ```
   The API will run on `http://localhost:5000`.

### 3. Frontend Setup (`frontend/`)

1. Open a new terminal, navigate to the `frontend` folder, and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Verify `frontend/.env` (or copy `frontend/.env.example` to `frontend/.env`):
   ```env
   VITE_API_URL=http://localhost:5000
   ```
3. Start the React development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/events/stats` | Event counts, capacity stats, and upcoming preview |
| `GET` | `/api/events` | List events (supports `?search=...&status=upcoming\|completed\|cancelled`) |
| `GET` | `/api/events/:id` | Get a single event by ID |
| `POST` | `/api/events` | Create a new event |
| `PUT` | `/api/events/:id` | Update an existing event |
| `DELETE` | `/api/events/:id` | Delete an event |
