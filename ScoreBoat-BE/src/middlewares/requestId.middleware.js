import { v4 as uuidv4 } from "uuid";

const requestId = (req, res, next) => {
  const id = req.get("X-Request-Id") || uuidv4();
  req.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
};

export default requestId;
