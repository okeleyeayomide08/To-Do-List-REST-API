import express from "express";
import helmet from "helmet";
import cors from "cors";

const app = express();

// Global middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Todo API is running",
  });
});

export default app;
