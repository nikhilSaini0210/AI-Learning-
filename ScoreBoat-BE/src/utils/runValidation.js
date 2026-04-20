import { validationResult } from "express-validator";
import AppError from "./AppError.js";
import { ERRORS } from "./errorUtils.js";

const runValidation = (req, res, next) => {
  const errors = validationResult(req);

  let errMsg = "Request validation failed";
  if (errors.array().length > 0) {
    errMsg = errors.array()[0].msg;
  }
  if (!errors.isEmpty()) {
    throw new AppError(
      errMsg || ERRORS.REQUEST_VALIDATION_FAILED.message,
      ERRORS.REQUEST_VALIDATION_FAILED.status,
      ERRORS.REQUEST_VALIDATION_FAILED.code,
      errors.array(),
    );
  }
  next();
};

export { runValidation };
