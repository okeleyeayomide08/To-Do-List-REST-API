import { errorMessage } from "../utils/apiResponse.js";

export const errorHandler = (error, req, res, next) => {
  console.error("❌ Error Caught:", error.message);

  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal server error";

  return errorMessage(res, message, statusCode);
};
