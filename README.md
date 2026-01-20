# Real-Time Collaborative Drawing Canvas

A real-time collaborative drawing application allowing multiple users to draw simultaneously on a shared canvas.

## Features

- **Real-time Drawing**: See other users' strokes as they happen.
- **Multi-user Support**: Multiple users can join and draw together.
- **User Cursors**: See where other users are pointing.
- **Tools**: Brush with adjustable size and color, Eraser.
- **Global Undo**: Undo the last action on the canvas.

## Tech Stack

- **Frontend**: Vite, TypeScript, Native HTML5 Canvas
- **Backend**: Node.js, Express, Socket.io
- **Language**: TypeScript used end-to-end.

## Setup & Running

1.  **Install dependencies**:

    ```bash
    npm install
    ```

2.  **Start the app**:

    ```bash
    npm start
    ```

    This will concurrently start:
    - Server on `http://localhost:3001`
    - Client on `http://localhost:3000`

3.  **Open in Browser**:
    Navigate to `http://localhost:3000`. Open multiple tabs to test collaboration.

## Testing

1.  Open `http://localhost:3000` in two different browser windows/tabs.
2.  Draw in one window and observe it appear in the other.
3.  Change colors and brush sizes.
4.  Click "Undo" to remove the last stroke.

## Limitations

- **Persistence**: Drawings are in-memory on the server. Restarting the server clears the canvas.
- **Rooms**: Currently, all users join a default 'default' room.
