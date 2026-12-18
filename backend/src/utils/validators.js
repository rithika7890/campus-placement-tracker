// Pure validation helpers (no dependencies) so they are easy to unit test.

export const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];
export const SORTS = ['newest', 'oldest'];
export const LIMITS = { companyName: 100, jobRole: 100, location: 100, notes: 1000 };

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

/** A MongoDB ObjectId is 24 hex characters. */
export const isValidObjectId = (id) => typeof id === 'string' && OBJECT_ID.test(id);

/** Accepts only real calendar dates written as YYYY-MM-DD (rejects 2026-02-31). */
export function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Escapes user text so it is safe inside a RegExp (search feature). */
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validates and normalises an application payload.
 * Returns { errors, data }: errors is {} when valid, and data holds cleaned
 * values with dates converted to Date objects.
 */
export function validateApplicationInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'Request body must be a JSON object' }, data: null };
  }

  const errors = {};
  const text = (v) => (typeof v === 'string' ? v.trim() : '');
  const clean = {
    companyName: text(body.companyName),
    jobRole: text(body.jobRole),
    location: text(body.location),
    applicationDate: text(body.applicationDate),
    deadline: text(body.deadline),
    status: body.status === undefined || body.status === '' ? 'Applied' : body.status,
    notes: text(body.notes),
  };

  const labels = { companyName: 'Company name', jobRole: 'Job role', location: 'Location' };
  for (const field of Object.keys(labels)) {
    if (!clean[field]) errors[field] = `${labels[field]} is required`;
    else if (clean[field].length > LIMITS[field]) {
      errors[field] = `${labels[field]} must be at most ${LIMITS[field]} characters`;
    }
  }

  if (!clean.applicationDate) errors.applicationDate = 'Application date is required';
  else if (!isValidDateString(clean.applicationDate)) {
    errors.applicationDate = 'Application date must be a valid date (YYYY-MM-DD)';
  }

  if (clean.deadline) {
    if (!isValidDateString(clean.deadline)) {
      errors.deadline = 'Deadline must be a valid date (YYYY-MM-DD)';
    } else if (!errors.applicationDate && clean.deadline < clean.applicationDate) {
      // ISO date strings compare correctly as plain strings.
      errors.deadline = 'Deadline cannot be before the application date';
    }
  }

  if (!STATUSES.includes(clean.status)) {
    errors.status = `Status must be one of: ${STATUSES.join(', ')}`;
  }
  if (clean.notes.length > LIMITS.notes) {
    errors.notes = `Notes must be at most ${LIMITS.notes} characters`;
  }

  if (Object.keys(errors).length) return { errors, data: null };

  return {
    errors: {},
    data: {
      ...clean,
      applicationDate: new Date(`${clean.applicationDate}T00:00:00Z`),
      deadline: clean.deadline ? new Date(`${clean.deadline}T00:00:00Z`) : null,
    },
  };
}
