// Returns a middleware that checks req.body against a zod schema
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const issues = result.error.issues;
    return res.status(400).json({
      message: issues[0].message, // the first problem, for a simple display
      errors: issues.map((i) => ({ field: i.path.join("."), message: i.message })), // all of them
    });
  }

  req.body = result.data; // continue with the CLEANED data (trimmed, lowercase)
  next();
};