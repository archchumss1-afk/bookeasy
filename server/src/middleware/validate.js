import ApiError from '../utils/ApiError.js';

// validate(schema)          -> checks req.body
// validate(schema, 'query') -> checks req.query, result stored in req.validated.query
export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(new ApiError(400, 'Validation failed', errors));
  }
  if (source === 'body') {
    req.body = result.data; // cleaned data: unknown fields are stripped
  } else {
    req.validated = { ...req.validated, [source]: result.data };
  }
  next();
};
