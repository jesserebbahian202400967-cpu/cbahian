const form = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const minutesInput = document.getElementById("minutesInput");

const taskList = document.getElementById("taskList");

const totalCount = document.getElementById("totalCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");

const notification = document.getElementById("notification");
const loading = document.getElementById("loading");

let tasks = [];
let searchValue = "";

let debounceTimeout;

// ==========================================
// NOTIFICATION
// ==========================================
function showNotification(message) {

  notification.textContent = message;

  notification.className = "notification";

  setTimeout(() => {
    notification.className = "";
    notification.textContent = "";
  }, 3000);

}

// ==========================================
// LOADING
// ==========================================
function setLoading(value) {

  if (value) {
    loading.classList.remove("hidden");
  } else {
    loading.classList.add("hidden");
  }

}

// ==========================================
// FETCH CATEGORY API
// ==========================================
async function fetchCategories() {

  try {

    const response = await fetch(
      "https://jsonplaceholder.typicode.com/users"
    );

    const data = await response.json();

    data.forEach(user => {

      const option = document.createElement("option");

      option.value = user.company.name;
      option.textContent = user.company.name;

      filterCategory.appendChild(option);

    });

  } catch (error) {

    console.log(error);

  }

}

// ==========================================
// LOAD TASKS
// ==========================================
async function loadTasks() {

  try {

    setLoading(true);

    const response = await fetch("/api/tasks");

    tasks = await response.json();

    renderTasks();

    updateCounters();

  } catch (error) {

    showNotification("Failed to load tasks");

  } finally {

    setLoading(false);

  }

}

// ==========================================
// RENDER TASKS
// ==========================================
function renderTasks() {

  taskList.innerHTML = "";

  let filteredTasks = tasks.filter(task => {

    const matchesSearch =
      task.text
        .toLowerCase()
        .includes(searchValue.toLowerCase());

    const matchesCategory =
      filterCategory.value === "All" ||
      task.category === filterCategory.value;

    return matchesSearch && matchesCategory;

  });

  filteredTasks.forEach(task => {

    const li = document.createElement("li");

    if (task.completed) {
      li.classList.add("completed");
    }

    li.innerHTML = `
      <div class="task-top">

        <div>

          <span
            class="task-text"
            data-id="${task.id}"
          >
            ${task.text}
          </span>

          <span class="category ${task.category}">
            ${task.category}
          </span>

        </div>

      </div>

      <div class="timer">
        Time Left:
        <span id="timer-${task.id}">
          ${task.timeLeft || 0}
        </span>
      </div>

      <div class="actions">

        <button
          class="complete-btn"
          data-id="${task.id}"
        >
          Complete
        </button>

        <button
          class="delete-btn"
          data-id="${task.id}"
        >
          Delete
        </button>

        <button
          class="start-btn"
          data-id="${task.id}"
        >
          Start
        </button>

        <button
          class="pause-btn"
          data-id="${task.id}"
        >
          Pause
        </button>

        <button
          class="reset-btn"
          data-id="${task.id}"
        >
          Reset
        </button>

      </div>
    `;

    taskList.appendChild(li);

  });

}

// ==========================================
// UPDATE COUNTERS
// ==========================================
function updateCounters() {

  totalCount.textContent = tasks.length;

  completedCount.textContent =
    tasks.filter(task => task.completed).length;

  pendingCount.textContent =
    tasks.filter(task => !task.completed).length;

}

// ==========================================
// ADD TASK
// ==========================================
form.addEventListener("submit", async (event) => {

  event.preventDefault();

  try {

    const text = taskInput.value.trim();

    if (text === "") return;

    setLoading(true);

    await fetch("/api/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text
      })
    });

    const response = await fetch("/api/tasks");

    tasks = await response.json();

    const latestTask = tasks[tasks.length - 1];

    latestTask.category = categorySelect.value;

    latestTask.originalTime =
      Number(minutesInput.value || 1) * 60;

    latestTask.timeLeft =
      latestTask.originalTime;

    latestTask.interval = null;

    taskInput.value = "";

    renderTasks();

    updateCounters();

    showNotification("Task added");

  } catch (error) {

    showNotification("Add task failed");

  } finally {

    setLoading(false);

  }

});

// ==========================================
// EVENT DELEGATION
// ==========================================
taskList.addEventListener("click", async (event) => {

  const id = Number(event.target.dataset.id);

  if (event.target.classList.contains("complete-btn")) {

    try {

      await fetch(`/api/tasks/${id}`, {
        method: "PUT"
      });

      await loadTasks();

      showNotification("Task completed");

    } catch (error) {

      showNotification("Update failed");

    }

  }

  if (event.target.classList.contains("delete-btn")) {

    try {

      await fetch(`/api/tasks/${id}`, {
        method: "DELETE"
      });

      await loadTasks();

      showNotification("Task deleted");

    } catch (error) {

      showNotification("Delete failed");

    }

  }

  const task = tasks.find(task => task.id === id);

  if (!task) return;

  // START TIMER
  if (event.target.classList.contains("start-btn")) {

    if (task.interval) return;

    task.interval = setInterval(() => {

      if (task.timeLeft > 0) {

        task.timeLeft--;

        document.getElementById(
          `timer-${task.id}`
        ).textContent = task.timeLeft;

      } else {

        clearInterval(task.interval);

      }

    }, 1000);

  }

  // PAUSE TIMER
  if (event.target.classList.contains("pause-btn")) {

    clearInterval(task.interval);

    task.interval = null;

  }

  // RESET TIMER
  if (event.target.classList.contains("reset-btn")) {

    clearInterval(task.interval);

    task.interval = null;

    task.timeLeft = task.originalTime;

    document.getElementById(
      `timer-${task.id}`
    ).textContent = task.timeLeft;

  }

});

// ==========================================
// TASK EDITING
// ==========================================
taskList.addEventListener("dblclick", (event) => {

  if (
    event.target.classList.contains("task-text")
  ) {

    const id = Number(event.target.dataset.id);

    const task = tasks.find(task => task.id === id);

    const newText = prompt(
      "Edit task",
      task.text
    );

    if (newText) {

      task.text = newText;

      renderTasks();

      showNotification("Task updated");

    }

  }

});

// ==========================================
// DEBOUNCED SEARCH
// ==========================================
searchInput.addEventListener("input", (event) => {

  clearTimeout(debounceTimeout);

  debounceTimeout = setTimeout(() => {

    searchValue = event.target.value;

    renderTasks();

  }, 300);

});

// ==========================================
// FILTER CATEGORY
// ==========================================
filterCategory.addEventListener("change", () => {

  renderTasks();

});

// ==========================================
// INIT
// ==========================================
fetchCategories();

loadTasks();