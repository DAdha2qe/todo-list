// DOM elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const counter = document.getElementById('counter');
const clearBtn = document.getElementById('clearBtn');
const filterButtons = document.querySelectorAll('.filter-btn');

// State
let tasks = JSON.parse(localStorage.getItem('todo-tasks')) || [];
let currentFilter = 'all'; // 'all' | 'active' | 'completed'

// Save to localStorage
function saveTasks() {
    localStorage.setItem('todo-tasks', JSON.stringify(tasks));
}

// Update counter
function updateCounter() {
    const active = tasks.filter(t => !t.done).length;
    const completed = tasks.length - active;
    counter.textContent = `Active: ${active} | Completed: ${completed}`;
}

// Filter tasks
function getFilteredTasks() {
    if (currentFilter === 'active') return tasks.filter(t => !t.done);
    if (currentFilter === 'completed') return tasks.filter(t => t.done);
    return tasks;
}

// Render tasks
function renderTasks() {
    taskList.innerHTML = '';
    const filtered = getFilteredTasks();

    if (filtered.length === 0) {
        const li = document.createElement('li');
        li.className = 'empty-message';
        li.textContent = tasks.length === 0
            ? 'No tasks yet. Add your first one! ✨'
            : 'Nothing here for this filter.';
        taskList.appendChild(li);
    } else {
        filtered.forEach((task) => {
            const index = tasks.indexOf(task);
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
            span.title = 'Double-click to edit';
            span.addEventListener('dblclick', () => startEdit(span, index));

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
    }

    updateCounter();
}

// Add task
function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.push({ text, done: false });
    taskInput.value = '';
    saveTasks();
    renderTasks();
    taskInput.focus();
}

// Toggle done
function toggleTask(index) {
    tasks[index].done = !tasks[index].done;
    saveTasks();
    renderTasks();
}

// Delete task
function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

// Edit task (double-click)
function startEdit(span, index) {
    const original = tasks[index].text;
    span.contentEditable = 'true';
    span.classList.add('editing');
    span.focus();

    // Move cursor to end
    const range = document.createRange();
    range.selectNodeContents(span);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    function finishEdit(save) {
        span.contentEditable = 'false';
        span.classList.remove('editing');
        const newText = span.textContent.trim();
        if (save && newText && newText !== original) {
            tasks[index].text = newText;
            saveTasks();
        } else {
            span.textContent = original;
        }
        renderTasks();
    }

    span.addEventListener('blur', () => finishEdit(true));
    span.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            span.blur();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            span.textContent = original;
            span.blur();
        }
    });
}

// Clear completed tasks
function clearCompleted() {
    const completed = tasks.filter(t => t.done).length;
    if (completed === 0) return;
    if (confirm(`Delete ${completed} completed task(s)?`)) {
        tasks = tasks.filter(t => !t.done);
        saveTasks();
        renderTasks();
    }
}

// Filter switching
filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderTasks();
    });
});

// Events
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});
clearBtn.addEventListener('click', clearCompleted);

// Init
renderTasks();
