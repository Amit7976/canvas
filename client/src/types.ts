export interface Point {
  x: number;
  y: number;
}

export interface DrawProps {
  color: string;
  width: number;
  isEraser?: boolean;
}

export interface Stroke {
  points: Point[];
  color: string;
  width: number;
  isEraser: boolean;
}

export interface ServerToClientEvents {
  draw_start: (data: { x: number; y: number; id: string } & DrawProps) => void;
  draw_point: (data: { points: Point[]; id: string }) => void;
  draw_end: (data: { id: string }) => void;
  sync_state: (state: Stroke[]) => void;
  cursor_move: (data: { x: number; y: number; userId: string; color: string }) => void;
  room_users: (users: { id: string; color: string }[]) => void;
}

export interface ClientToServerEvents {
  join_room: (roomId: string) => void;
  draw_start: (data: { x: number; y: number } & DrawProps) => void;
  draw_point: (data: { x: number; y: number }) => void;
  draw_end: () => void;
  cursor_move: (data: { x: number; y: number }) => void;
  undo: () => void;
}

export interface User {
  id: string;
  color: string;
}
