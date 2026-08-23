import express from "express";
import {
  createTask,
  getAllTasks,
  getTask,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";
import {
  createTaskValidation,
  updateTaskValidation,
} from "../validators/taskValidator.js";
import { validate } from "../middleware/validate.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, createTaskValidation, validate, createTask);
router.get("/", verifyToken, getAllTasks);
router.get("/:id", verifyToken, getTask);
router.put("/:id", verifyToken, updateTaskValidation, validate, updateTask);
router.delete("/:id", verifyToken, deleteTask);

export default router;
