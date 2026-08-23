import { validationResult } from "express-validator";
import { errorMessage } from "../utils/apiResponse.js";

export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const validationErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return errorMessage(res, "Validation failed", validationErrors, 400);
  }

  next();
};
