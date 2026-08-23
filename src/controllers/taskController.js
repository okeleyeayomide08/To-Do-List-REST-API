import { Task } from "../models/index.js";
import { successMessage, errorMessage } from "../utils/apiResponse.js";
import { where } from "sequelize";

const createTask = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const { title, description, status } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      userId,
    });

    return successMessage(res, "Task created successfully", task, 201);
  } catch (error) {
    next(error);
  }
};

const getAllTasks = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const statusFilter = req.query.status;

    const offset = (page - 1) * limit;

    const whereConditions = {
      userId: userId,
    };

    if (statusFilter === "pending" || statusFilter === "completed") {
      whereConditions.status = statusFilter;
    }

    const { count, rows } = await Task.findAndCountAll({
      where: whereConditions,
      order: [["createdAt", "DESC"]],
      limit: limit,
      offset: offset,
    });

    const totalPages = Math.ceil(count / limit);

    return successMessage(res, "All Tasks fetched successfully", {
      pagination: {
        totalTasks: count, // Total count for THIS specific filter combination
        totalPages,
        currentPage: page,
        limit,
      },
      data: rows,
    });
  } catch (error) {
    next(error);
  }
};

const getTask = async (req, res, next) => {
  try {
    const id = req.params.id;

    const userId = req.user.id;

    const task = await Task.findOne({
      where: {
        id,
        userId: userId,
      },
    });

    if (!task) {
      return errorMessage(
        res,
        "Task not found or you do not have permission to view it.",
        404,
      );
    }

    return successMessage(res, "Task fetched successfully", task);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const id = req.params.id;
    const userId = req.user.id;

    const task = await Task.findOne({
      where: {
        id,
        userId: userId,
      },
    });

    if (!task) {
      return errorMessage(
        res,
        "Task not found or you do not have permission to view it.",
        404,
      );
    }

    const { title, description, status } = req.body;

    task.title = title || task.title;
    task.description =
      description !== undefined ? description : task.description;
    task.status = status || task.status;

    await task.update();

    return successMessage(res, "Task updated successfully", task);
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const id = req.params.id;
    const userId = req.user.id;

    const task = await Task.findOne({
      where: {
        id,
        userId: userId,
      },
    });

    if (!task) {
      return errorMessage(
        res,
        "Task not found or you do not have permission to delete it.",
        404,
      );
    }

    await task.destroy();

    return successMessage(res, "Task deleted successfully", null);
  } catch (error) {
    next(error);
  }
};

export { createTask, getAllTasks, getTask, updateTask, deleteTask };
