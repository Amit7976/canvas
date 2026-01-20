import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // For dev, restrict in prod
    methods: ['GET', 'POST']
  }
});

import { addStroke, undo, redo, getRoomState } from './state.js';
import { addUser, removeUser, getUser, getRoomUsers } from './rooms.js';
import { Point, DrawProps, Stroke } from './types.js';

const PORT = process.env.PORT || 3001;

// Temp storage for current strokes being drawn but not finished
const currentStrokes: Record<string, { points: Point[] } & DrawProps> = {};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on('join_room', (roomId: string) => {
    socket.join(roomId);
    const user = addUser(socket.id, roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
    
    // Send current state
    const state = getRoomState(roomId);
    socket.emit('sync_state', state.strokes);
    
    // Notify others? Maybe just for cursors context
    io.to(roomId).emit('room_users', getRoomUsers(roomId));
  });

  socket.on('draw_start', (data: { x: number; y: number } & DrawProps) => {
    const roomId = Array.from(socket.rooms).find(r => r !== socket.id);
    if (!roomId) return;

    currentStrokes[socket.id] = {
      points: [{ x: data.x, y: data.y }],
      color: data.color,
      width: data.width,
      isEraser: data.isEraser
    };

    socket.to(roomId).emit('draw_start', { ...data, id: socket.id });
  });

  socket.on('draw_point', (data: { x: number; y: number }) => {
    const roomId = Array.from(socket.rooms).find(r => r !== socket.id);
    if (!roomId || !currentStrokes[socket.id]) return;

    currentStrokes[socket.id].points.push({ x: data.x, y: data.y });
    socket.to(roomId).emit('draw_point', { points: [{x: data.x, y: data.y}], id: socket.id });
  });

  socket.on('draw_end', () => {
    const roomId = Array.from(socket.rooms).find(r => r !== socket.id);
    if (!roomId || !currentStrokes[socket.id]) return;

    const stroke: Stroke = {
      ...currentStrokes[socket.id],
      isEraser: currentStrokes[socket.id].isEraser || false
    };

    addStroke(roomId, stroke);
    delete currentStrokes[socket.id];
    
    socket.to(roomId).emit('draw_end', { id: socket.id });
  });

  socket.on('cursor_move', (data: { x: number; y: number }) => {
    const roomId = Array.from(socket.rooms).find(r => r !== socket.id);
    if (!roomId) return;
    const user = getUser(socket.id);
    if (user) {
        socket.to(roomId).emit('cursor_move', { ...data, userId: socket.id, color: user.color });
    }
  });

  socket.on('undo', () => {
    const roomId = Array.from(socket.rooms).find(r => r !== socket.id);
    if (!roomId) return;
    
    const newHistory = undo(roomId);
    io.to(roomId).emit('sync_state', newHistory);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    delete currentStrokes[socket.id];
    
    const roomId = removeUser(socket.id);
    if (roomId) {
      io.to(roomId).emit('room_users', getRoomUsers(roomId));
      // Also remove cursor
      io.to(roomId).emit('cursor_move', { userId: socket.id, x: -1, y: -1, color: '' } as any); // Signal removal or handle separate event
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
