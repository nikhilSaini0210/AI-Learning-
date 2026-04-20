import crypto from "node:crypto";

const etagMiddleware = (req, res, next) => {
  const originalJson = res.json.bind(res);

  res.json = (body) => {
    const content = JSON.stringify(body);
    const hash = crypto.createHash("md5").update(content).digest("hex");
    const etag = `"${hash}"`;

    res.setHeader("ETag", etag);

    if (req.headers["if-none-match"] === etag) {
      return res.status(304).end();
    }

    return originalJson(body);
  };

  next();
};

export default etagMiddleware;
