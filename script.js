// DOM elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const counter = document.getElementById('counter');
const clearBtn = document.getElementById('clearBtn');

// Load tasks from localStorage or start with an empty array
let tasks = JSON.parse(localStorage.getItem('todo-tasks')) || [];

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('todo-tasks', JSON.stringify(tasks));
}

// Update counter and "empty" message
function updateCounter() {
    counter.textContent = `Tasks: ${tasks.length}`;
    const emptyMsg = taskList.querySelector('.empty-message');
    if (tasks.length === 0 && !emptyMsg) {
        const li = document.createElement('li');
        li.className = 'empty-message';
        li.textContent = 'No tasks yet. Add your first one! ✨';
        taskList.appendChild(li);
    } else if (tasks.length > 0 && emptyMsg) {
        emptyMsg.remove();
    }
}

// Render all tasks
function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = 'task-item' + (task.done ? ' done' : '');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.done;
        checkbox.addEventListener('change', () => toggleTask(index));

        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;

        const delBtn = document.createElement('button');
        delBtn.className = 'task-delete';
        delBtn.textContent = '✕';
        delBtn.title = 'Delete task';
        delBtn.addEventListener('click', () => deleteTask(index));

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(delBtn);
        taskList.appendChild(li);
    });
    updateCounter();
}

// Add a new task
function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.push({ text, done: false });
    taskInput.value = '';
    saveTasks();
    renderTasks();
    taskInput.focus();
}

// Toggle task done / not done
function toggleTask(index) {
    tasks[index].done = !tasks[index].done;
    saveTasks();
    renderTasks();
}

// Delete a single task
function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

// Clear all tasks
function clearAll() {
    if (tasks.length === 0) return;
    if (confirm('Delete all tasks?')) {
        tasks = [];
        saveTasks();
        renderTasks();
    }
}

// Event listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});
clearBtn.addEventListener('click', clearAll);

// Initial render
renderTasks();
