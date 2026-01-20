import './style.css';
import { CanvasManager } from './canvas';
import { socketClient } from './socket';
import { Stroke } from './types';

const app = document.querySelector<HTMLDivElement>('#app')!;

app.innerHTML = `
  <div class="toolbar">
    <div class="group">
      <input type="color" id="colorPicker" value="#000000">
      <input type="range" id="widthSlider" min="1" max="20" value="5">
      <span id="widthValue">5px</span>
    </div>
    <div class="group">
      <button id="brushBtn" class="active">Brush</button>
      <button id="eraserBtn">Eraser</button>
    </div>
    <div class="group">
      <button id="undoBtn">Undo</button>
    </div>
    <div class="status">
       Room: <span id="roomId">default</span> | Users: <span id="userCount">1</span>
    </div>
  </div>
  <canvas id="drawingCanvas"></canvas>
`;

const canvasEl = document.getElementById('drawingCanvas') as HTMLCanvasElement;
const canvasManager = new CanvasManager(canvasEl);

// UI Controls
const colorPicker = document.getElementById('colorPicker') as HTMLInputElement;
const widthSlider = document.getElementById('widthSlider') as HTMLInputElement;
const widthValue = document.getElementById('widthValue') as HTMLSpanElement;
const brushBtn = document.getElementById('brushBtn') as HTMLButtonElement;
const eraserBtn = document.getElementById('eraserBtn') as HTMLButtonElement;
const undoBtn = document.getElementById('undoBtn') as HTMLButtonElement;
const userCountEl = document.getElementById('userCount') as HTMLSpanElement;

colorPicker.addEventListener('input', (e) => {
  canvasManager.currentColor = (e.target as HTMLInputElement).value;
  canvasManager.isEraser = false;
  updateButtons();
});

widthSlider.addEventListener('input', (e) => {
  const val = (e.target as HTMLInputElement).value;
  canvasManager.currentWidth = parseInt(val);
  widthValue.textContent = val + 'px';
});

brushBtn.addEventListener('click', () => {
  canvasManager.isEraser = false;
  updateButtons();
});

eraserBtn.addEventListener('click', () => {
  canvasManager.isEraser = true;
  updateButtons();
});

undoBtn.addEventListener('click', () => {
  socketClient.emitUndo();
});

function updateButtons() {
  if (canvasManager.isEraser) {
    eraserBtn.classList.add('active');
    brushBtn.classList.remove('active');
  } else {
    brushBtn.classList.add('active');
    eraserBtn.classList.remove('active');
  }
}

// Canvas -> Socket Bridge
canvasManager.onDrawStart = (x, y, color, width, isEraser) => {
  socketClient.emitDrawStart(x, y, color, width, isEraser);
};

canvasManager.onDrawPoint = (x, y) => {
  socketClient.emitDrawPoint(x, y);
};

canvasManager.onDrawEnd = () => {
  socketClient.emitDrawEnd();
};

canvasManager.onCursorMove = (x, y) => {
  // Throttle this in production
  socketClient.emitCursorMove(x, y);
};

// Socket -> Canvas Bridge
socketClient.joinRoom('default');

socketClient.on('draw_start', (data: any) => {
  canvasManager.startRemoteStroke(data.id, data);
});

socketClient.on('draw_point', (data: any) => {
  // data.points is array
  canvasManager.updateRemoteStroke(data.id, data.points);
});

socketClient.on('draw_end', (data: any) => {
  canvasManager.endRemoteStroke(data.id);
});

socketClient.on('sync_state', (state: Stroke[]) => {
  canvasManager.setHistory(state);
});

socketClient.on('cursor_move', (data: any) => {
  canvasManager.updateCursor(data.userId, data.x, data.y, data.color);
});

socketClient.on('room_users', (users: any[]) => {
  userCountEl.textContent = users.length.toString();
});
