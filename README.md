# Campus Placement Tracker

A full-stack MERN app that helps students manage job applications, track interview progress and see their placement pipeline at a glance.

## Problem statement

During placement season, students apply to many companies at once. Deadlines, roles and results end up scattered across chats, spreadsheets and email, and it is easy to miss a deadline or lose track of where each application stands. Campus Placement Tracker keeps every application in one place with its status, dates and notes, and summarises progress on a dashboard.

## Features

- **Dashboard:** total applications, counts and percentages for Applied / Interview / Selected / Rejected, a proportional status bar and the five most recent applications.
- **Application management:** add, view, edit and delete applications (company, role, location, application date, deadline, status, notes).
- **Search, filter, sort:** search by company or role, filter by status, sort by date (newest or oldest).
- **Validation (client and server):** required fields, real calendar dates, deadline not before application date, status whitelist, length limits, malformed MongoDB ID rejection, field-level error messages.
- **UX states:** loading spinners, empty states, error banners with retry, delete confirmation, success toasts.
- **Responsive:** table collapses into stacked cards on small screens.

There is no email field in this app, so email validation does not apply. Authentication is intentionally out of scope.

## Technology stack

| Layer | Technology |
|---|---|
| Database | MongoDB Atlas + Mongoose 8 |
| Backend | Node.js (ES modules), Express 4, cors, dotenv |
| Frontend | React 18, Vite 5, Axios, plain CSS |

## Architecture

```
React (Vite)  --Axios-->  Express REST API  --Mongoose-->  MongoDB Atlas
 pages/components          routes -> middleware -> controllers -> model
```

Request flow on the backend: `route` -> `validateObjectId` / `validateApplication` middleware -> `controller` -> `Application` model -> JSON response. Any thrown error goes to one `errorHandler` that returns `{ success: false, message, errors? }`.

In development the Vite dev server proxies `/api` to `http://localhost:5000`, so the browser uses one origin.

## Folder structure

```
campus-placement-tracker/
├── backend/
│   ├── server.js                 # connect DB, then start HTTP server
│   ├── .env.example
│   ├── src/
│   │   ├── app.js                # Express app, CORS, health route, error handling
│   │   ├── config/db.js          # Mongoose connection
│   │   ├── models/Application.js # schema
│   │   ├── controllers/applicationController.js
│   │   ├── routes/applicationRoutes.js
│   │   ├── middleware/           # validateApplication, validateObjectId, errorHandler
│   │   └── utils/                # validators (pure), ApiError, asyncHandler
│   └── tests/
│       ├── validators.test.js    # unit tests (no DB needed)
│       └── api-smoke.js          # end-to-end checks against a running server
├── frontend/
│   ├── index.html, vite.config.js, .env.example
│   └── src/
│       ├── main.jsx, App.jsx, styles.css
│       ├── api/                  # axios client + application calls
│       ├── pages/                # DashboardPage, ApplicationsPage
│       ├── components/           # StatsPanel, Filters, ApplicationTable, ApplicationForm, Modal, ...
│       ├── hooks/useDebounce.js
│       └── utils/format.js
└── docs/
    ├── TEST_CHECKLIST.md
    ├── INTERVIEW_NOTES.md
    └── postman_collection.json
```

## Installation

Requirements: Node.js 18 or newer, npm, and a free MongoDB Atlas account.

```bash
git clone <your-repo-url>
cd campus-placement-tracker

cd backend && npm install
cd ../frontend && npm install
```

## Environment configuration

1. In MongoDB Atlas create a free cluster, add a database user, and under **Network Access** allow your IP address.
2. Copy the connection string from **Connect > Drivers**.
3. Create the backend env file:

```bash
cd backend
cp .env.example .env      # Windows PowerShell: copy .env.example .env
```

4. Edit `backend/.env`:

| Variable | Meaning |
|---|---|
| `MONGODB_URI` | Your Atlas connection string with your own username, password and database name |
| `PORT` | API port (default 5000) |
| `CLIENT_URL` | Allowed frontend origin for CORS (default `http://localhost:5173`) |
| `NODE_ENV` | `development` or `production` |

If your password has special characters (`@`, `#`, `/`), URL-encode them. `.env` is git-ignored; never commit it.

The frontend needs no env file locally. For a deployed frontend, set `VITE_API_URL` (see `frontend/.env.example`).

## Running the app

Terminal 1 (backend):

```bash
cd backend
npm run dev        # or: npm start
```

Terminal 2 (frontend):

```bash
cd frontend
npm run dev
```

Open http://localhost:5173. Check the API at http://localhost:5000/api/health.

Production build of the frontend: `cd frontend && npm run build` (output in `frontend/dist`).

## API documentation

Base URL: `http://localhost:5000/api`. All responses are JSON.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | 200 if the database is connected, 503 otherwise |
| GET | `/applications` | List applications. Query: `search`, `status`, `sort` (`newest`/`oldest`), `limit` (max 100) |
| GET | `/applications/stats` | Counts used by the dashboard (extra endpoint) |
| POST | `/applications` | Create an application |
| PUT | `/applications/:id` | Update an application (send all fields) |
| DELETE | `/applications/:id` | Delete an application |

Request body for POST/PUT:

```json
{
  "companyName": "Frigga Cloud Labs",
  "jobRole": "Software Developer Intern",
  "location": "Hyderabad",
  "applicationDate": "2026-12-01",
  "deadline": "2026-12-20",
  "status": "Applied",
  "notes": "Referred by a senior"
}
```

Required: `companyName`, `jobRole`, `location`, `applicationDate`. Optional: `deadline`, `notes`. `status` defaults to `Applied` and must be `Applied`, `Interview`, `Selected` or `Rejected`. Dates use `YYYY-MM-DD`.

Success: `{ "success": true, "data": ... }` (lists also include `count`; 201 on create).

Error: `{ "success": false, "message": "Validation failed", "errors": { "companyName": "Company name is required" } }`

| Status | When |
|---|---|
| 400 | Validation failure, malformed ID, bad filter value, malformed JSON |
| 404 | Application or route not found |
| 413 | Body larger than 100 KB |
| 503 | Database unavailable |
| 500 | Unexpected server error |

## Testing

The project was tested using automated tests and manual functional checks.

| Test | Result |
|---|---|
| Backend validator unit tests | 10/10 passed |
| Backend API smoke tests | 22/22 passed |
| Frontend production build | Successful |
| Add application | Passed |
| Edit application | Passed |
| Delete application | Passed |
| Search applications | Passed |
| MongoDB persistence | Passed |

### Running tests

1. Unit tests (no database required):
   `cd backend && npm test`

2. API smoke tests (requires a running backend and connected MongoDB database):
   `npm run test:api`

3. Frontend production build:
   `cd frontend && npm run build`

4. Manual UI checklist: see `docs/TEST_CHECKLIST.md`.

The API smoke tests create, update, and delete a test record. Use a development database.
## Screenshots

### Dashboard
![Campus Placement Tracker Dashboard](docs/screenshots/dashboard.png)

### Applications
![Application List](docs/screenshots/applications.png)

### Application Form Validation
![Form Validation](docs/screenshots/form-validation.png)

## Known limitations

- No authentication: all data is shared by anyone who can reach the API.
- No pagination: the list loads all matching applications (the dashboard limits itself to 5).
- No email field, so no email validation.
- PUT replaces all editable fields rather than patching a subset.
- Dates are treated as calendar dates in UTC; there is no time-of-day or reminder feature.
- Automated coverage includes 10 validator unit tests and 22 API smoke     tests; frontend functionality was also checked manually.; the API and UI checks are the scripted/manual ones above.
- Not yet deployed; deployment would need `VITE_API_URL` and `CLIENT_URL` set.

## Code0 AI development experience

The following activities were performed using Frigga CodeZero AI.

1. **Backend architecture review:** Asked CodeZero to explain the Express server, MongoDB connection, API routes, middleware, validation and error handling. It identified possible improvements without modifying files.

2. **Frontend architecture review:** Used CodeZero to understand React components, forms, API integration, search, filtering, editing, deleting and React hooks. It identified usability and accessibility improvements.

3. **Testing and validation review:** Asked CodeZero to review validator unit tests and API smoke tests, explain their coverage and identify missing test scenarios.

4. **Security and code-quality review:** Used CodeZero to review credential handling, environment variables, API security, error handling and project structure. It identified the missing authentication limitation and other improvements.

**Reflection:** CodeZero helped me understand the project structure, identify potential issues and improve my understanding of backend, frontend, testing and security. I reviewed its suggestions and verified important functionality through my own testing. The review activities did not automatically modify project files.
