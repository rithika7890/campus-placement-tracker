import Application from '../models/Application.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { STATUSES, SORTS, escapeRegex } from '../utils/validators.js';

// GET /api/applications?search=&status=&sort=newest|oldest&limit=
export const getApplications = asyncHandler(async (req, res) => {
  const { search, status, sort = 'newest', limit } = req.query;
  const filter = {};

  if (status) {
    if (!STATUSES.includes(status)) {
      throw new ApiError(400, `Status must be one of: ${STATUSES.join(', ')}`);
    }
    filter.status = status;
  }
  if (!SORTS.includes(sort)) {
    throw new ApiError(400, `Sort must be one of: ${SORTS.join(', ')}`);
  }
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i'); // case-insensitive
    filter.$or = [{ companyName: pattern }, { jobRole: pattern }];
  }

  const direction = sort === 'oldest' ? 1 : -1;
  let query = Application.find(filter).sort({ applicationDate: direction, createdAt: direction });

  const max = parseInt(limit, 10);
  if (max > 0) query = query.limit(Math.min(max, 100));

  const applications = await query;
  res.json({ success: true, count: applications.length, data: applications });
});

// GET /api/applications/stats  (used by the dashboard)
export const getStats = asyncHandler(async (req, res) => {
  const rows = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => { counts[r._id] = r.count; });

  res.json({
    success: true,
    data: {
      total: Object.values(counts).reduce((a, b) => a + b, 0),
      applied: counts.Applied,
      interview: counts.Interview,
      selected: counts.Selected,
      rejected: counts.Rejected,
    },
  });
});

// POST /api/applications
export const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create(req.validated);
  res.status(201).json({ success: true, data: application });
});

// PUT /api/applications/:id  (full update; body is validated like a create)
export const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndUpdate(req.params.id, req.validated, {
    new: true,
    runValidators: true,
  });
  if (!application) throw new ApiError(404, 'Application not found');
  res.json({ success: true, data: application });
});

// DELETE /api/applications/:id
export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw new ApiError(404, 'Application not found');
  res.json({ success: true, message: 'Application deleted', data: application });
});
