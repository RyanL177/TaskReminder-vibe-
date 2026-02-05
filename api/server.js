const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('/data/tasks.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium',
    category TEXT DEFAULT 'work',
    dueDate TEXT,
    reminderTime TEXT,
    completed INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`);
  
  db.run(`CREATE TABLE IF NOT EXISTS reminders (
    id TEXT PRIMARY KEY,
    taskId TEXT,
    title TEXT,
    time TEXT,
    active INTEGER DEFAULT 1,
    FOREIGN KEY(taskId) REFERENCES tasks(id) ON DELETE CASCADE
  )`);
});

app.get('/api/tasks', (req, res) => {
  db.all('SELECT * FROM tasks ORDER BY createdAt DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(row => ({
      ...row,
      completed: !!row.completed
    })));
  });
});

app.post('/api/tasks', (req, res) => {
  const { id, title, description, priority, category, dueDate, reminderTime, completed } = req.body;
  const sql = `INSERT INTO tasks (id, title, description, priority, category, dueDate, reminderTime, completed, createdAt, updatedAt) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  db.run(sql, [id, title, description, priority, category, dueDate, reminderTime, completed ? 1 : 0, new Date().toISOString(), new Date().toISOString()], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id, title, description, priority, category, dueDate, reminderTime, completed });
  });
});

app.put('/api/tasks/:id', (req, res) => {
  const { title, description, priority, category, dueDate, reminderTime, completed } = req.body;
  const sql = `UPDATE tasks SET title=?, description=?, priority=?, category=?, dueDate=?, reminderTime=?, completed=?, updatedAt=? WHERE id=?`;
  db.run(sql, [title, description, priority, category, dueDate, reminderTime, completed ? 1 : 0, new Date().toISOString(), req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: req.params.id, ...req.body });
  });
});

app.delete('/api/tasks/:id', (req, res) => {
  db.run('DELETE FROM tasks WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Task deleted' });
  });
});

app.get('/api/reminders', (req, res) => {
  db.all('SELECT * FROM reminders', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(row => ({
      ...row,
      active: !!row.active
    })));
  });
});

app.post('/api/reminders', (req, res) => {
  const { id, taskId, title, time, active } = req.body;
  const sql = `INSERT INTO reminders (id, taskId, title, time, active) VALUES (?, ?, ?, ?, ?)`;
  db.run(sql, [id, taskId, title, time, active ? 1 : 0], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id, taskId, title, time, active });
  });
});

app.put('/api/reminders/:id', (req, res) => {
  const { active } = req.body;
  db.run('UPDATE reminders SET active=? WHERE id=?', [active ? 1 : 0, req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: req.params.id, active });
  });
});

app.delete('/api/reminders/:id', (req, res) => {
  db.run('DELETE FROM reminders WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Reminder deleted' });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
