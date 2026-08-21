export const errorHandler = (error, req, res, next) => {
  console.error("❌ Error Caught:", err.message);

  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    status: error.status || "error",
    message: error.message || "Internal server error",
  });
};
