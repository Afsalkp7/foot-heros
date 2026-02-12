import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from '../routes/authRoutes.js';
import tournamentRoutes from '../routes/tournamentRoutes.js';
import teamRoutes from '../routes/teamRoutes.js';
import matchRoutes from '../routes/matchRoutes.js';
import standingRoutes from '../routes/standingRoutes.js';
import statsRoutes from '../routes/statsRoutes.js';
import { Server } from 'socket.io';
import http from 'http';

dotenv.config();

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*', // Allow all for dev
        methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
});

// Access IO in routes
app.set('io', io);

// Socket Connection Logic
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Join Match Room
    socket.on('joinMatch', (matchId) => {
        socket.join(matchId);
        // console.log(`Client ${socket.id} joined match ${matchId}`);
    });

    socket.on('disconnect', () => {
        // console.log('Client disconnected');
    });
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Static Folder
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/matches', matchRoutes); // Routes will now use req.app.get('io')
app.use('/api/standings', standingRoutes);
app.use('/api/stats', statsRoutes); // Missed in previous view, adding if needed or keeping standard

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
