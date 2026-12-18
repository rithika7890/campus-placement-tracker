import ApiError from '../utils/ApiError.js';
import { isValidObjectId } from '../utils/validators.js';

// Rejects malformed :id params before they reach MongoDB.
export default function validateObjectId(req, res, next) {
  if (!isValidObjectId(req.params.id)) {
    return next(new ApiError(400, `Invalid application id: ${req.params.id}`));
  }
  next();
}
