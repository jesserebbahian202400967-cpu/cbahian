const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());

// ===== TEMP DATABASE =====
let tasks = [];

// ==================================================
// GET ALL TASKS
// ==================================================
app.get("/api/tasks", (req, res) => {
  try {

    res.status(200).json(tasks);

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Failed to fetch tasks"
    });

  }
});

// ==================================================
// GET SINGLE TASK
// ==================================================
app.get("/api/tasks/:id", (req, res) => {
  try {

    const id = Number(req.params.id);

    const task = tasks.find(task => task.id === id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    res.status(200).json(task);

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
});

// ==================================================
// ADD TASK
// ==================================================
app.post("/api/tasks", (req, res) => {
  try {

    const body = req.body || {};

    const text = body.text;
    const category = body.category;

    if (!text || text.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Task text is required"
      });
    }

    const newTask = {
      id: Date.now(),
      text: text.trim(),
      category: category || "General",
      completed: false,
      createdAt: new Date()
    };

    tasks.push(newTask);

    res.status(201).json({
      success: true,
      message: "Task added successfully",
      task: newTask
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Failed to add task"
    });

  }
});

// ==================================================
// UPDATE TASK
// ==================================================
app.put("/api/tasks/:id", (req, res) => {
  try {

    const id = Number(req.params.id);

    const task = tasks.find(task => task.id === id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    // SAFE BODY
    const body = req.body || {};

    // UPDATE TEXT
    if (body.text !== undefined) {
      task.text = body.text;
    }

    // UPDATE CATEGORY
    if (body.category !== undefined) {
      task.category = body.category;
    }

    // UPDATE COMPLETED
    if (body.completed !== undefined) {
      task.completed = body.completed;
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Failed to update task"
    });

  }
});

// ==================================================
// DELETE TASK
// ==================================================
app.delete("/api/tasks/:id", (req, res) => {
  try {

    const id = Number(req.params.id);

    const task = tasks.find(task => task.id === id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    tasks = tasks.filter(task => task.id !== id);

    res.status(200).json({
      success: true,
      message: "Task deleted successfully"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Failed to delete task"
    });

  }
});

// ==================================================
// START SERVER
// ==================================================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});