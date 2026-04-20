const MAX_PAGE_SIZE = 50;

const paginationLimit = (req, res, next) => {
  if (req.query.limit) {
    const limit = parseInt(req.query.limit, 10);
    if (isNaN(limit) || limit < 1) {
      req.query.limit = "10";
    } else if (limit > MAX_PAGE_SIZE) {
      req.query.limit = String(MAX_PAGE_SIZE);
    }
  }
  if (req.query.pageSize) {
    const pageSize = parseInt(req.query.pageSize, 10);
    if (isNaN(pageSize) || pageSize < 1) {
      req.query.pageSize = "10";
    } else if (pageSize > MAX_PAGE_SIZE) {
      req.query.pageSize = String(MAX_PAGE_SIZE);
    }
  }
  next();
};

export default paginationLimit;
