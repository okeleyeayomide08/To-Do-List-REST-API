import jwt from "jsonwebtoken";
import { errorMessage } from "../utils/apiResponse.js";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return errorMessage(res, "Access denied. No token provided.", 401);
  }

  const token = authHeader.split(" ")[1];

  try {
    const decodedPayload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decodedPayload;

    next();
  } catch (error) {
    return errorMessage(res, "Invalid or expired token.", 403);
  }
};
