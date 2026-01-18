import express from "express";
import { createTask, deleteTask, getTasks, getTaskById, updateTask } from "../controllers/taskController.js";
import authMiddleware from "../middleware/auth.js";
const taskRouter = express.Router();

taskRouter.route("/gp")
    .post(authMiddleware, createTask)
    .get(authMiddleware, getTasks);

taskRouter.route("/:id/gp")
    .get(authMiddleware, getTaskById)
    .put(authMiddleware, updateTask)
    .delete(authMiddleware, deleteTask);

export default taskRouter;