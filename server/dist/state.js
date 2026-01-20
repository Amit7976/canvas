const rooms = {};
export const getRoomState = (roomId) => {
    if (!rooms[roomId]) {
        rooms[roomId] = {
            strokes: [],
            undoStack: []
        };
    }
    return rooms[roomId];
};
export const addStroke = (roomId, stroke) => {
    const state = getRoomState(roomId);
    state.strokes.push(stroke);
    state.undoStack = []; // Clear redo stack on new action
    return state.strokes;
};
export const undo = (roomId) => {
    const state = getRoomState(roomId);
    const stroke = state.strokes.pop();
    if (stroke) {
        state.undoStack.push(stroke);
    }
    return state.strokes;
};
export const redo = (roomId) => {
    const state = getRoomState(roomId);
    const stroke = state.undoStack.pop();
    if (stroke) {
        state.strokes.push(stroke);
    }
    return state.strokes;
};
