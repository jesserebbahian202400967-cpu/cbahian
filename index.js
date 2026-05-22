const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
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
// COMPLETE TASK
// ======================================================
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

    task.completed = !task.completed;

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
// DELETE TASK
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
// FRONTEND ROUTE
// ======================================================
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public",));
});

// ======================================================
// START SERVER
// ======================================================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});