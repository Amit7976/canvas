import { io, Socket } from 'socket.io-client';
import { ServerToClientEvents, ClientToServerEvents } from './types';

const SOCKET_URL = '/'; // Proxy handles it

export class SocketClient {
  socket: Socket<ServerToClientEvents, ClientToServerEvents>;

  constructor() {
    this.socket = io(SOCKET_URL);
  }

  joinRoom(roomId: string) {
    this.socket.emit('join_room', roomId);
  }

  emitDrawStart(x: number, y: number, color: string, width: number, isEraser: boolean) {
    this.socket.emit('draw_start', { x, y, color, width, isEraser });
  }

  emitDrawPoint(x: number, y: number) {
    this.socket.emit('draw_point', { x, y });
  }

  emitDrawEnd() {
    this.socket.emit('draw_end');
  }

  emitCursorMove(x: number, y: number) {
    this.socket.emit('cursor_move', { x, y });
  }

  emitUndo() {
    this.socket.emit('undo');
  }

  on(event: keyof ServerToClientEvents, callback: any) {
    this.socket.on(event, callback);
  }
}

export const socketClient = new SocketClient();
