import ApiError from '../utils/ApiError.js';
import { validateApplicationInput } from '../utils/validators.js';

// Validates the request body and stores the cleaned result on req.validated.
export default function validateApplication(req, res, next) {
  const { errors, data } = validateApplicationInput(req.body);
  if (Object.keys(errors).length) {
    return next(new ApiError(400, 'Validation failed', errors));
  }
  req.validated = data;
  next();
}
