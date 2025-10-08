document.addEventListener("DOMContentLoaded", () => {
  const weekInput = document.getElementById("weekDate");
  if (weekInput.value) renderWeekTasks();
});

async function renderWeekTasks() {
  const weekDate = document.getElementById('weekDate').value;
  if (!weekDate) return alert("Vui lòng chọn ngày!");

  const res = await fetch('/api/tasks');
  const data = await res.json();

  const start = new Date(weekDate);
  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() - start.getDay() + 1 + i); // bắt đầu từ thứ Hai
    const dateStr = d.toISOString().split('T')[0];
    weekDays.push(dateStr);
  }

  const container = document.getElementById('weekTasks');
  container.innerHTML = '';

  weekDays.forEach(day => {
    const tasks = data[day] || [];
    const dateObj = new Date(day);
    const label = dateObj.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' });

    const dayDiv = document.createElement('div');
    dayDiv.className = "day-column fade-in";
    dayDiv.innerHTML = `<h3>${label}</h3>`;

    if (tasks.length === 0) {
      dayDiv.innerHTML += `<p class="no-task">Chưa có công việc</p>`;
    }

    tasks.forEach((t, idx) => {
      const div = document.createElement('div');
      div.className = `task ${t.done ? 'completed' : ''}`;
      div.innerHTML = `
        <label>
          <input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleTask('${day}', ${idx})">
          <span>${t.task}</span>
        </label>
        <button class="delete-btn" title="Xóa công việc" onclick="deleteTask('${day}', ${idx})">×</button>
      `;
      dayDiv.appendChild(div);
    });

    container.appendChild(dayDiv);
  });
}

async function addTask() {
  const date = document.getElementById('taskDate').value;
  const task = document.getElementById('taskName').value.trim();

  if (!date || !task) {
    alert("Vui lòng nhập đủ thông tin!");
    return;
  }

  await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, task })
  });

  document.getElementById('taskName').value = '';
  renderWeekTasks();
}

async function toggleTask(date, index) {
  const res = await fetch('/api/tasks');
  const data = await res.json();

  data[date][index].done = !data[date][index].done;

  await fetch('/api/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  renderWeekTasks();
}

async function deleteTask(date, index) {
  if (!confirm("Bạn có chắc muốn xóa công việc này?")) return;

  const res = await fetch('/api/tasks');
  const data = await res.json();

  data[date].splice(index, 1);

  await fetch('/api/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  renderWeekTasks();
}
