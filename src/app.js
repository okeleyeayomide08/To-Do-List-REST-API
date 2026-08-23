import express from "express";
import helmet from "helmet";
import cors from "cors";
import authRoute from "./routes/authRoutes.js";
import taskRoute from "./routes/taskRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

// Global middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoute);
app.use("/api/tasks", taskRoute);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Todo API is running",
  });
});

app.use(errorHandler);

export default app;
