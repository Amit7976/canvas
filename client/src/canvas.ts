import type { Stroke, Point, DrawProps } from './types';

export class CanvasManager {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  
  // State
  isDrawing = false;
  currentColor = '#000000';
  currentWidth = 5;
  isEraser = false;
  
  // Current stroke being drawn
  currentPoints: Point[] = [];
  
  // Remote users' current strokes (uncommitted)
  remoteStrokes: Record<string, Stroke> = {};
  
  // Remote cursors
  cursors: Record<string, { x: number; y: number; color: string }> = {};
  
  // Committed history
  history: Stroke[] = [];
  
  // Callbacks
  onDrawStart?: (x: number, y: number, color: string, width: number, isEraser: boolean) => void;
  onDrawPoint?: (x: number, y: number) => void;
  onDrawEnd?: () => void;
  onCursorMove?: (x: number, y: number) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    this.setupListeners();
    
    // Render loop
    requestAnimationFrame(this.loop.bind(this));
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.render();
  }
  
  setupListeners() {
    const getPos = (e: MouseEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    this.canvas.addEventListener('mousedown', (e) => {
      this.isDrawing = true;
      const { x, y } = getPos(e);
      this.currentPoints = [{ x, y }];
      this.onDrawStart?.(x, y, this.currentColor, this.currentWidth, this.isEraser);
    });

    window.addEventListener('mouseup', () => {
      if (!this.isDrawing) return;
      
      // Optimistically add to history
      if (this.currentPoints.length > 0) {
        this.history.push({
          points: [...this.currentPoints],
          color: this.currentColor,
          width: this.currentWidth,
          isEraser: this.isEraser
        });
      }

      this.isDrawing = false;
      this.onDrawEnd?.();
      this.currentPoints = [];
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const { x, y } = getPos(e);
      this.onCursorMove?.(x, y);
      
      if (this.isDrawing) {
        this.currentPoints.push({ x, y });
        this.onDrawPoint?.(x, y);
      }
    });

    // Touch support (Bonus)
    // ... omitting for brevity unless requested
  }
  
  loop() {
    this.render();
    requestAnimationFrame(this.loop.bind(this));
  }
  
  render() {
    // Clear
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Draw history
    this.history.forEach(stroke => this.drawStroke(stroke));
    
    // Draw remote current strokes
    Object.values(this.remoteStrokes).forEach(stroke => this.drawStroke(stroke));
    
    // Draw my current stroke
    if (this.isDrawing && this.currentPoints.length > 0) {
      this.drawStroke({
        points: this.currentPoints,
        color: this.currentColor,
        width: this.currentWidth,
        isEraser: this.isEraser
      });
    }
    
    // Draw cursors
    this.drawCursors();
  }
  
  drawStroke(stroke: Stroke) {
    if (stroke.points.length < 2) return;
    
    this.ctx.beginPath();
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.lineWidth = stroke.width;
    this.ctx.strokeStyle = stroke.isEraser ? '#ffffff' : stroke.color;
    
    this.ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    // Simple line connections
    for (let i = 1; i < stroke.points.length; i++) {
        this.ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
    }
    
    this.ctx.stroke();
  }
  
  drawCursors() {
    Object.values(this.cursors).forEach(cursor => {
      this.ctx.beginPath();
      this.ctx.fillStyle = cursor.color;
      this.ctx.arc(cursor.x, cursor.y, 5, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Name tag or just color ring?
      this.ctx.font = '10px sans-serif';
      this.ctx.fillText('User', cursor.x + 8, cursor.y);
    });
  }
  
  // API for socket updates
  
  setHistory(strokes: Stroke[]) {
    this.history = strokes;
  }
  
  updateRemoteStroke(id: string, points: Point[]) {
    if (this.remoteStrokes[id]) {
      this.remoteStrokes[id].points.push(...points);
    }
  }
  
  startRemoteStroke(id: string, props: DrawProps & { x: number, y: number }) {
    this.remoteStrokes[id] = {
      ...props,
      points: [{ x: props.x, y: props.y }],
      isEraser: props.isEraser || false
    };
  }
  
  endRemoteStroke(id: string) {
    if (this.remoteStrokes[id]) {
      // Commit remote stroke to history
      this.history.push({ ...this.remoteStrokes[id] });
      delete this.remoteStrokes[id];
    }
  }
  
  updateCursor(userId: string, x: number, y: number, color: string) {
    this.cursors[userId] = { x, y, color };
  }
  
  removeCursor(userId: string) {
    delete this.cursors[userId]; // Not explicit in event yet
  }
}
