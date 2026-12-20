import ApiError from '../utils/ApiError.js';

// Used with router.param('id', ...) so a malformed id returns 400 instead of a Mongoose CastError
export function validateObjectIdParam(req, res, next, value, name) {
  if (!/^[0-9a-fA-F]{24}$/.test(value)) {
    return next(new ApiError(400, `Invalid ${name}`));
  }
  next();
}
