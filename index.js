const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());

// ===== TEMP DATABASE =====
let tasks = [];

// ======================================================
// GET ALL TASKS
// ======================================================
app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

// ======================================================
// ADD TASK
// ======================================================
app.post("/api/tasks", (req, res) => {

  const { text } = req.body;

  if (!text) {
    return res.status(400).json({
      success: false,
      message: "Task text is required"
    });
  }

  const newTask = {
    id: Date.now(),
    text,
    completed: false
  };

  tasks.push(newTask);

  res.status(201).json({
    success: true,
    message: "Task added successfully",
    task: newTask
  });

});

// ======================================================
// COMPLETE TASK (NO BODY NEEDED)
// ======================================================
app.put("/api/tasks/:id", (req, res) => {

  try {

    // GET ID
    const id = Number(req.params.id);

    // FIND TASK
    const task = tasks.find(task => task.id === id);

    // CHECK IF EXISTS
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    // TOGGLE COMPLETE
    task.completed = !task.completed;

    // RESPONSE
    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });

  }

});
// ======================================================
// DELETE TASK (NO BODY NEEDED)
// ======================================================
app.delete("/api/tasks/:id", (req, res) => {

  const id = Number(req.params.id);

  const task = tasks.find(task => task.id === id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found"
    });
  }

  tasks = tasks.filter(task => task.id !== id);

  res.json({
    success: true,
    message: "Task deleted successfully"
  });

});

// ======================================================
// START SERVER
// ======================================================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});