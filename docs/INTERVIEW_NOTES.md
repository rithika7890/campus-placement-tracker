# Components to understand for the interview

Be ready to explain each in your own words and point to the file.

## Backend

1. **`server.js` and `config/db.js`:** the server connects to MongoDB first and exits if that fails. Why? An API without a database would return confusing 500s. Env vars come from `dotenv`, so no credentials in code.
2. **`models/Application.js`:** schema fields, `required`, `trim`, `maxlength`, `enum`, defaults, `timestamps`, and the two indexes (and why: list sorting and status filtering).
3. **`utils/validators.js`:** pure functions for ObjectId format, real calendar dates, and the payload rules. Because they have no dependencies they are unit tested. Know why `2026-02-31` is rejected (round-trip check).
4. **Middleware chain:** `validateObjectId` stops bad IDs before Mongo throws a CastError; `validateApplication` returns field-level 400s; `errorHandler` converts every failure to one JSON shape and maps Mongoose/Mongo errors to 400/503.
5. **`asyncHandler` and `ApiError`:** how async errors reach the error middleware without try/catch in every controller.
6. **`applicationController.js`:** building the filter object, case-insensitive search with `RegExp` plus `escapeRegex` (why escaping matters), sorting, `limit`, the `$group` aggregation for stats, `findByIdAndUpdate` with `{ new: true, runValidators: true }`, 404 on null.
7. **REST design:** verbs and status codes (201 create, 400 validation, 404 missing, 503 DB down). Route order: `/stats` is declared before `/:id`.
8. **`/api/health`:** reads `mongoose.connection.readyState`; 200 vs 503.
9. **CORS and `express.json({ limit })`:** why only the frontend origin is allowed and why body size is capped.

## Frontend

1. **`api/client.js`:** one Axios instance, base URL from env, and `getErrorMessage` that separates server messages, timeouts and "backend not reachable".
2. **State and data flow in `App.jsx`:** `view`, `form`, `refreshKey`, `toast`. After a change, bumping `refreshKey` makes pages refetch (single source of truth is the server).
3. **`useEffect` data fetching with `AbortController`:** cancels outdated requests when filters change; why `axios.isCancel` is ignored.
4. **`useDebounce`:** avoids one request per keystroke.
5. **`ApplicationForm`:** controlled inputs, client validation that mirrors the server, merging server `fieldErrors` into the UI, create vs edit mode.
6. **Loading / empty / error states:** where each is rendered in the pages.
7. **Date handling:** stored as UTC midnight; formatted with `timeZone: 'UTC'` to avoid off-by-one days.
8. **`vite.config.js` proxy:** why there are no CORS problems in development.

## Questions you should be able to answer

- Why validate on both client and server?
- What happens if Atlas is unreachable at startup, and mid-run?
- Why is the ObjectId check done by regex instead of letting Mongoose fail?
- What does `runValidators` do on updates, and what is its limitation (`this` in the deadline validator)?
- How would you add pagination or authentication next?
- What did you test yourself, and what did you not test?
