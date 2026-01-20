const users = {};
const roomUsers = {}; // roomId -> userIds
export const addUser = (id, roomId) => {
    // Generate random color
    const color = '#' + Math.floor(Math.random() * 16777215).toString(16);
    users[id] = { id, color };
    if (!roomUsers[roomId]) {
        roomUsers[roomId] = [];
    }
    roomUsers[roomId].push(id);
    return users[id];
};
export const removeUser = (id, roomId) => {
    delete users[id];
    if (roomUsers[roomId]) {
        roomUsers[roomId] = roomUsers[roomId].filter(userId => userId !== id);
        if (roomUsers[roomId].length === 0) {
            delete roomUsers[roomId];
        }
    }
};
export const getUser = (id) => users[id];
export const getRoomUsers = (roomId) => {
    return (roomUsers[roomId] || []).map(id => users[id]);
};
