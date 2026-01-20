import { Stroke } from './types.js';

interface RoomState {
  strokes: Stroke[];
  undoStack: Stroke[]; // For redo
}

const rooms: Record<string, RoomState> = {};

export const getRoomState = (roomId: string): RoomState => {
  if (!rooms[roomId]) {
    rooms[roomId] = {
      strokes: [],
      undoStack: []
    };
  }
  return rooms[roomId];
};

export const addStroke = (roomId: string, stroke: Stroke) => {
  const state = getRoomState(roomId);
  state.strokes.push(stroke);
  state.undoStack = []; // Clear redo stack on new action
  return state.strokes;
};

export const undo = (roomId: string) => {
  const state = getRoomState(roomId);
  const stroke = state.strokes.pop();
  if (stroke) {
    state.undoStack.push(stroke);
  }
  return state.strokes;
};

export const redo = (roomId: string) => {
  const state = getRoomState(roomId);
  const stroke = state.undoStack.pop();
  if (stroke) {
    state.strokes.push(stroke);
  }
  return state.strokes;
};
