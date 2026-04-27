const API = '/api/tasks';
let allTasks = [];
let currentFilter = 'all';

async function loadTasks() {
  try {
    const res = await fetch(API);
    allTasks = await res.json();
    renderTasks();
  } catch {
    showToast('Error al cargar tareas', 'danger');
  }
}

function renderTasks() {
  const list = document.getElementById('taskList');
  const empty = document.getElementById('emptyState');
  const stats = document.getElementById('navStats');

  const filtered = allTasks.filter(t => {
    if (currentFilter === 'pending')   return !t.completed;
    if (currentFilter === 'completed') return  t.completed;
    return true;
  });

  const pending   = allTasks.filter(t => !t.completed).length;
  const completed = allTasks.filter(t =>  t.completed).length;
  stats.textContent = `${allTasks.length} tareas · ${pending} pendientes`;

  if (filtered.length === 0) {
    list.innerHTML = '';
    empty.classList.remove('d-none');
    return;
  }

  empty.classList.add('d-none');
  list.innerHTML = filtered.map(task => `
    <div class="task-card ${task.completed ? 'completed' : ''}">
      <input
        type="checkbox"
        class="task-checkbox"
        ${task.completed ? 'checked' : ''}
        onchange="toggleTask(${task.id})"
      />
      <div class="task-body">
        <span class="task-title ${task.completed ? 'done' : ''}">
          ${escapeHtml(task.title)}
        </span>
        <span class="task-date">
          ${new Date(task.created_at).toLocaleDateString('es-MX', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
          })}
        </span>
      </div>
      <span class="task-badge ${task.completed ? 'badge-done' : 'badge-pending'}">
        ${task.completed ? 'Completada' : 'Pendiente'}
      </span>
      <button class="btn-delete" onclick="deleteTask(${task.id})" title="Eliminar">
        <i class="bi bi-trash3"></i>
      </button>
    </div>
  `).join('');
}

async function addTask() {
  const input = document.getElementById('taskInput');
  const title = input.value.trim();
  if (!title) return;
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    if (!res.ok) throw new Error();
    const task = await res.json();
    allTasks.unshift(task);
    input.value = '';
    renderTasks();
    showToast('Tarea agregada', 'success');
  } catch {
    showToast('Error al agregar tarea', 'danger');
  }
}

async function toggleTask(id) {
  try {
    const res = await fetch(`${API}/${id}/toggle`, { method: 'PUT' });
    const updated = await res.json();
    allTasks = allTasks.map(t => t.id === id ? updated : t);
    renderTasks();
  } catch {
    showToast('Error al actualizar tarea', 'danger');
  }
}

async function deleteTask(id) {
  if (!confirm('¿Eliminar esta tarea?')) return;
  try {
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    allTasks = allTasks.filter(t => t.id !== id);
    renderTasks();
    showToast('Tarea eliminada', 'secondary');
  } catch {
    showToast('Error al eliminar tarea', 'danger');
  }
}

function showToast(msg, type = 'success') {
  const toastEl = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  toastEl.className = `toast align-items-center border-0 text-white bg-${type}`;
  toastMsg.textContent = msg;
  bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2500 }).show();
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

document.getElementById('addTaskBtn').addEventListener('click', addTask);
document.getElementById('taskInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

document.querySelectorAll('[data-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

loadTasks();