// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json()); // Allows our server to read JSON data sent by users
app.use(cors());

// 1. DATABASE CONNECTION
// Connects to a local or cloud MongoDB instance safely using environment variables
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/taskdb';

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Real-world MongoDB Connected Successfully'))
  .catch(err => console.error('❌ Database Connection Error:', err));

// 2. DEFINE THE DATA STRUCTURE (SCHEMA)
// This strictly defines what a "Task" looks like in our database
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  status: { type: String, enum: ['Pending', 'In-Progress', 'Completed'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
});

const Task = mongoose.model('Task', TaskSchema);

// 3. API ENDPOINTS (ROUTES)

// POST: Create a new task (Saves data to database)
app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description, status } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required!' });

    const newTask = new Task({ title, description, status });
    await newTask.save();
    res.status(201).json({ message: 'Task created!', data: newTask });
  } catch (error) {
    res.status(500).json({ error: 'Server Error' });
  }
});

// GET: Fetch all tasks from the database
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 }); // Newest tasks first
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Server Error' });
  }
});

// DELETE: Remove a task by its unique Database ID
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) return res.status(404).json({ error: 'Task not found!' });
    res.status(200).json({ message: 'Task deleted successfully!' });
  } catch (error) {
    res.status(500).json({ error: 'Invalid ID or Server Error' });
  }
});

// 4. START THE SERVER
app.listen(PORT, () => {
  console.log(`🚀 Production Server running on port ${PORT}`);
});
