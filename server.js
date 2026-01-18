import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, pingDB } from './config/db.js';
import userRouter from './routes/userRoutes.js';
import taskRouter from './routes/taskRoute.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database
connectDB();
pingDB(); // 🔁 keep MongoDB alive

// Routes
app.use('/api/user', userRouter);
app.use('/api/tasks', taskRouter);

app.get('/', (req, res) => {
    res.send('🚀 API is running...');
});

// Server
app.listen(PORT, () => {
    console.log(`🔥 Server running on port ${PORT}`);
});
