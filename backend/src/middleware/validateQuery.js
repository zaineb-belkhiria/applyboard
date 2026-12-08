// Like validate(), but for the URL query: /api/applications?status=applied&page=2
// Express 5 doesn't let us replace req.query, so the clean values go to req.validatedQuery
export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const issues = result.error.issues;
    return res.status(400).json({
      message: issues[0].message,
      errors: issues.map((i) => ({ field: i.path.join("."), message: i.message })),
    });
  }
  req.validatedQuery = result.data;
  next();
};