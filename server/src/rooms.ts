interface User {
  id: string;
  color: string;
}

const users: Record<string, User> = {};
const roomUsers: Record<string, string[]> = {}; // roomId -> userIds
const userRooms: Record<string, string> = {}; // userId -> roomId

export const addUser = (id: string, roomId: string) => {
  // Generate random color
  const color = '#' + Math.floor(Math.random()*16777215).toString(16);
  users[id] = { id, color };
  
  if (!roomUsers[roomId]) {
    roomUsers[roomId] = [];
  }
  roomUsers[roomId].push(id);
  userRooms[id] = roomId;
  
  return users[id];
};

export const removeUser = (id: string) => {
  const roomId = userRooms[id];
  if (!roomId) return null;

  delete users[id];
  delete userRooms[id];
  
  if (roomUsers[roomId]) {
    roomUsers[roomId] = roomUsers[roomId].filter(userId => userId !== id);
    if (roomUsers[roomId].length === 0) {
      delete roomUsers[roomId];
    }
  }
  return roomId;
};

export const getUser = (id: string) => users[id];

export const getRoomUsers = (roomId: string) => {
  return (roomUsers[roomId] || []).map(id => users[id]);
};
