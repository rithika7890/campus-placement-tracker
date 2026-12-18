import ApiError from '../utils/ApiError.js';

// Unknown route -> 404 JSON instead of Express's default HTML page.
export function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// Single place where every error becomes a consistent JSON response:
// { success: false, message, errors? }
export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let status = 500;
  let message = 'Internal server error';
  let errors;

  if (err instanceof ApiError) {
    ({ statusCode: status, message, errors } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON in request body';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large';
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    message = 'Validation failed';
    errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
  } else if (/^Mongo(Network|ServerSelection)/.test(err.name)) {
    status = 503;
    message = 'Database is unavailable. Please try again shortly.';
  } else {
    console.error(err);
    if (process.env.NODE_ENV !== 'production') message = err.message;
  }

  res.status(status).json({ success: false, message, ...(errors && { errors }) });
}
