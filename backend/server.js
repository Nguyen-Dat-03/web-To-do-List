const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(express.json());

// phục vụ front-end
app.use(express.static(path.join(__dirname, '../frontend')));

// đường dẫn lưu công việc
const DATA_FILE = path.join(__dirname, 'tasks.json');

// đọc file công việc
function readTasks() {
    if (!fs.existsSync(DATA_FILE)) return {};
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
}

// ghi file công việc
function writeTasks(tasks) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// API
app.get('/api/tasks', (req, res) => res.json(readTasks()));

app.post('/api/tasks', (req, res) => {
    const { date, task } = req.body;
    if (!date || !task) return res.status(400).json({ error: 'Thiếu dữ liệu' });
    const tasks = readTasks();
    if (!tasks[date]) tasks[date] = [];
    tasks[date].push({ task, done: false });
    writeTasks(tasks);
    res.json({ success: true });
});

// Trả về file index.html nếu vào /
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// API lưu file sau khi chỉnh sửa hoặc xóa
app.post('/api/save', (req, res) => {
  writeTasks(req.body);
  res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`✅ Server đang chạy tại: http://localhost:${PORT}`);
});
