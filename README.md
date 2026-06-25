# Bhashini Translation Portal

Bhashini Translation Portal is a web-based workflow for language experts and administrators to review, correct, and manage translation tasks. It includes a protected expert workspace for translation correction, task downloads and exports, and an admin panel for managing experts and assignments.

## Features

- Secure login for official accounts only.
- Expert task dashboard with task status, progress, and file downloads.
- Free-form workspace for source text, machine translation output, corrections, remarks, and submission history.
- Language pair selection and swapping for ad hoc translation work.
- Export corrected data as CSV or ZIP.
- Admin dashboard for viewing portal activity, adding experts, and assigning tasks.

## Tech Stack

- Frontend: React, Vite, React Router, Tailwind CSS
- Backend: Node.js, Express, MongoDB, Mongoose
- Authentication: JWT
- File handling: multer, mammoth, docx, archiver

## Project Structure

- `backend/` - Express API, MongoDB models, routes, controllers, and seed scripts
- `frontend/` - React application and UI components

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB connection string

## Environment Variables

### Backend

Create `backend/.env` with values like:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=8h
ALLOWED_EMAIL_DOMAIN=digitalindia.gov.in
CORS_ORIGIN=http://localhost:5173
TRANSLATION_PROVIDER=mock
BHASHINI_PIPELINE_ENDPOINT=
BHASHINI_SERVICE_ID=
BHASHINI_API_KEY=
ADMIN_NAME=Super Admin
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

### Frontend

Create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

## Installation

Install dependencies for both apps:

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Running Locally

### Start the backend

```bash
cd backend
npm run dev
```

The API runs on port `5000` by default and exposes a health check at `/api/health`.

### Start the frontend

```bash
cd frontend
npm run dev
```

The frontend runs on Vite's local development server, usually at `http://localhost:5173`.

## How to Use

1. Sign in with an approved official account.
2. Open the task list to see assigned work and download source files if needed.
3. Use the workspace to review the source text, generate or paste the machine translation output, and refine the correction.
4. Add remarks if the translation needs explanation or context.
5. Submit the corrected translation when you are finished.
6. Admin users can open the admin dashboard to add experts and assign tasks.

## Admin Seed

To create the initial admin user, set the admin values in `backend/.env` and run:

```bash
cd backend
npm run seed:admin
```

## Available Routes

- `/login` - Login screen
- `/` - Expert task list
- `/workspace` - Translation workspace
- `/admin` - Admin dashboard
- `/admin/tasks` - Task assignment page

## Deployment Notes

- Backend is configured for Render using `backend/render.yaml`.
- Frontend is configured for Vercel using `frontend/vercel.json`.

## Screenshots

Replace the placeholders below with screenshots from the running app.

### Login Screen

![Login Screen](./screenshots/login-screen.png)

### Expert Task List

![Expert Task List](./screenshots/task-list.png)

### Workspace

![Workspace](./screenshots/workspace.png)

### Admin Dashboard

![Admin Dashboard](./screenshots/admin-dashboard.png)

## API Health Check

You can confirm the backend is running by visiting:

```text
/api/health
```

## Notes

- Access is restricted to official `@digitalindia.gov.in` accounts by default.
- The translation provider defaults to `mock` unless configured otherwise.