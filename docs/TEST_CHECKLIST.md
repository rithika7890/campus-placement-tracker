# Test checklist

Mark each item after you run it yourself. Result columns are intentionally empty.

## Automated

| Check | Command | Result |
|---|---|---|
| Validator unit tests (10) | `cd backend && npm test` | |
| API smoke checks (22) | `cd backend && npm run test:api` (backend running) | |
| Frontend production build | `cd frontend && npm run build` | |

## Database connectivity

- [ ] Valid `MONGODB_URI`: server logs `MongoDB connected` and `/api/health` returns 200 with `database: connected`
- [ ] Missing `MONGODB_URI`: server exits with a clear message
- [ ] Wrong password: server exits with "Could not connect to MongoDB..."
- [ ] Stop network after start: `/api/health` returns 503

## CRUD (Postman or UI)

- [ ] Create with all fields -> 201, appears in list
- [ ] Create with only required fields -> 201, status Applied, deadline null
- [ ] List returns newest first
- [ ] Edit changes status/notes and persists after refresh
- [ ] Delete removes the record; deleting again returns 404

## Invalid input

- [ ] POST `{}` -> 400 with errors for all four required fields
- [ ] Whitespace-only company name -> 400
- [ ] `applicationDate: "2026-02-31"` -> 400
- [ ] Deadline before application date -> 400
- [ ] `status: "Maybe"` -> 400
- [ ] Company name over 100 characters -> 400
- [ ] Malformed JSON body -> 400 "Malformed JSON"
- [ ] `PUT /api/applications/abc` -> 400 invalid id
- [ ] `PUT /api/applications/507f1f77bcf86cd799439011` (valid, not found) -> 404
- [ ] `GET /api/applications?status=Bogus` -> 400
- [ ] `GET /api/nothing` -> 404 JSON

## Search, filter, sort

- [ ] Search by part of company name, case-insensitive
- [ ] Search by part of job role
- [ ] Search with `C++` or `(` does not crash
- [ ] Status filter shows only that status; combined with search works
- [ ] Newest / oldest order changes

## UI

- [ ] Dashboard counts match the Applications list after add/edit/delete
- [ ] Empty database shows empty state with Add button
- [ ] No-match search shows "No matching applications"
- [ ] Stop the backend: error banner appears; after restart, "Try again" works
- [ ] Form shows inline errors; server errors also appear
- [ ] Escape and backdrop click close dialogs
- [ ] Layout works at ~375px width (stacked rows, single-column form)

## Known limitations

See the README. No authentication, no pagination, no automated UI tests.
