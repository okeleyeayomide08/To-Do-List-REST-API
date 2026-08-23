function successMessage(res, message, data = null, statusCode = 200) {
  return res.status(statusCode).json({
    status: "success",
    message,
    data,
  });
}

function errorMessage(res, message, data = null, statusCode = 400) {
  return res.status(statusCode).json({
    status: "error",
    message,
    ...(data && { data }),
  });
}

export { successMessage, errorMessage };
