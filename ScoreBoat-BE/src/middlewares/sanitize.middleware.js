import sanitize from "mongo-sanitize";

const sanitizeObject = (o) => {
  if (!o || typeof o !== "object") return o;

  if (Array.isArray(o)) {
    return o.map((item) => sanitizeObject(item));
  }

  const sanitized = {};
  for (const key in o) {
    const value = o[key];

    sanitized[key] = sanitize(
      typeof value === "object" ? sanitizeObject(value) : value
    );
  }

  return sanitized;
};

const sanitizer = (req, res, next) => {
  try {
    if (req.body) {
      req.body = sanitizeObject(req.body);
    }

    if (req.params) {
      req.params = sanitizeObject(req.params);
    }

    if (req.query) {
      req.sanitizedQuery = sanitizeObject(req.query);
    }

    return next();
  } catch (err) {
    return next(err);
  }
};

export default sanitizer;
