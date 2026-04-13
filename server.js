const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());

let tasks = [];
let currentId = 1;

// Validate input for create and update
function validateTaskInput(body, isUpdate = false) {
  const { title, description } = body;

  if (!isUpdate) {
    if (!title || typeof title !== "string" || title.trim() === "") {
      return "Title is required and must be a non-empty string.";
    }

    if (
      description !== undefined &&
      (typeof description !== "string" || description.trim() === "")
    ) {
      return "Description must be a non-empty string if provided.";
    }
  } else {
    if (title === undefined && description === undefined) {
      return "At least one field (title or description) must be provided for update.";
    }

    if (
      title !== undefined &&
      (typeof title !== "string" || title.trim() === "")
    ) {
      return "Title must be a non-empty string if provided.";
    }

    if (
      description !== undefined &&
      (typeof description !== "string" || description.trim() === "")
    ) {
      return "Description must be a non-empty string if provided.";
    }
  }

  return null;
}

function findTaskById(id) {
  return tasks.find((task) => task.id === id);
}

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Task Manager API is running."
  });
});

// /tasks route
app
  .route("/tasks")
  .post((req, res) => {
    const error = validateTaskInput(req.body);

    if (error) {
      return res.status(400).json({ message: error });
    }

    const { title, description } = req.body;

    const newTask = {
      id: currentId++,
      title: title.trim(),
      description: description ? description.trim() : "",
      status: "pending",
      createdAt: new Date().toISOString()
    };

    tasks.push(newTask);

    return res.status(201).json({
      message: "Task created successfully.",
      task: newTask
    });
  })
  .get((req, res) => {
    let result = [...tasks];
    const { status, sort } = req.query;

    // Bonus: filter by status
    if (status) {
      if (status !== "pending" && status !== "done") {
        return res.status(400).json({
          message: "Invalid status filter. Use 'pending' or 'done'."
        });
      }

      result = result.filter((task) => task.status === status);
    }

    // Bonus: sort by createdAt
    if (sort) {
      if (sort !== "createdAt") {
        return res.status(400).json({
          message: "Invalid sort field. Only 'createdAt' is supported."
        });
      }

      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }

    return res.status(200).json({
      count: result.length,
      tasks: result
    });
  })
  .all((req, res) => {
    return res.status(405).json({
      message: `Method ${req.method} not allowed on /tasks.`
    });
  });

// /tasks/:id route
app
  .route("/tasks/:id")
  .get((req, res) => {
    const taskId = Number(req.params.id);

    if (isNaN(taskId)) {
      return res.status(400).json({
        message: "Task ID must be a valid number."
      });
    }

    const task = findTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    return res.status(200).json(task);
  })
  .put((req, res) => {
    const taskId = Number(req.params.id);

    if (isNaN(taskId)) {
      return res.status(400).json({
        message: "Task ID must be a valid number."
      });
    }

    const error = validateTaskInput(req.body, true);

    if (error) {
      return res.status(400).json({ message: error });
    }

    const task = findTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    const { title, description } = req.body;

    if (title !== undefined) {
      task.title = title.trim();
    }

    if (description !== undefined) {
      task.description = description.trim();
    }

    return res.status(200).json({
      message: "Task updated successfully.",
      task
    });
  })
  .delete((req, res) => {
    const taskId = Number(req.params.id);

    if (isNaN(taskId)) {
      return res.status(400).json({
        message: "Task ID must be a valid number."
      });
    }

    const taskIndex = tasks.findIndex((task) => task.id === taskId);

    if (taskIndex === -1) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    const deletedTask = tasks.splice(taskIndex, 1)[0];

    return res.status(200).json({
      message: "Task deleted successfully.",
      task: deletedTask
    });
  })
  .all((req, res) => {
    return res.status(405).json({
      message: `Method ${req.method} not allowed on /tasks/:id.`
    });
  });

// /tasks/:id/done route
app
  .route("/tasks/:id/done")
  .patch((req, res) => {
    const taskId = Number(req.params.id);

    if (isNaN(taskId)) {
      return res.status(400).json({
        message: "Task ID must be a valid number."
      });
    }

    const task = findTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    task.status = "done";

    return res.status(200).json({
      message: "Task marked as done.",
      task
    });
  })
  .all((req, res) => {
    return res.status(405).json({
      message: `Method ${req.method} not allowed on /tasks/:id/done.`
    });
  });

// Unknown routes
app.use((req, res) => {
  return res.status(404).json({
    message: "Route not found."
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});