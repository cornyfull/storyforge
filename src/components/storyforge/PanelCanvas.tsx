import { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "motion/react";
import { Pencil, Eraser, Trash2, Download } from "lucide-react";

const RETRO_PALETTE = [
  { color: "#00ff00", label: "GREEN" },
  { color: "#00ffff", label: "CYAN" },
  { color: "#ff00ff", label: "MAGENTA" },
  { color: "#ffff00", label: "YELLOW" },
  { color: "#ff8800", label: "ORANGE" },
  { color: "#ff4444", label: "RED" },
  { color: "#ffffff", label: "WHITE" },
  { color: "#8800ff", label: "PURPLE" },
  { color: "#6688ff", label: "BLUE" },
];

const BRUSH_SIZES = [
  { size: 2, label: "S" },
  { size: 5, label: "M" },
  { size: 10, label: "L" },
];

interface PanelCanvasProps {
  width?: number;
  height?: number;
  initialData?: string;
  onSave: (dataUrl: string) => void;
}

export function PanelCanvas({ width = 400, height = 250, initialData, onSave }: PanelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [brushColor, setBrushColor] = useState("#00ff00");
  const [brushSize, setBrushSize] = useState(5);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    ctx.fillStyle = "#080c08";
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = "rgba(0, 255, 0, 0.06)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < width; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    if (initialData) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        setHasDrawn(true);
      };
      img.src = initialData;
    }
  }, [width, height, initialData]);

  const getCanvasCoords = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ("touches" in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }, []);

  const draw = useCallback((fromX: number, fromY: number, toX: number, toY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.strokeStyle = tool === "eraser" ? "#080c08" : brushColor;
    ctx.lineWidth = tool === "eraser" ? brushSize * 3 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "source-over";
    ctx.stroke();
  }, [tool, brushColor, brushSize]);

  const startDrawing = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    isDrawing.current = true;
    const pos = getCanvasCoords(e);
    lastPos.current = pos;
    setHasDrawn(true);
  }, [getCanvasCoords]);

  const continueDrawing = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing.current || !lastPos.current) return;
    const pos = getCanvasCoords(e);
    draw(lastPos.current.x, lastPos.current.y, pos.x, pos.y);
    lastPos.current = pos;
  }, [getCanvasCoords, draw]);

  const stopDrawing = useCallback(() => {
    if (isDrawing.current && hasDrawn) {
      const canvas = canvasRef.current;
      if (canvas) {
        onSave(canvas.toDataURL("image/png", 0.6));
      }
    }
    isDrawing.current = false;
    lastPos.current = null;
  }, [hasDrawn, onSave]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#080c08";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(0, 255, 0, 0.06)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < width; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    setHasDrawn(false);
    onSave("");
  }, [width, height, onSave]);

  const downloadCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "panel-sketch.png";
    a.click();
  }, []);

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        {/* Tools */}
        <div className="flex gap-1.5">
          <motion.button
            onClick={() => setTool("pen")}
            className="p-2.5 border cursor-pointer transition-all"
            style={{
              borderColor: tool === "pen" ? brushColor : "#333",
              background: tool === "pen" ? `${brushColor}15` : "transparent",
              color: tool === "pen" ? brushColor : "#666",
            }}
            title="Pen"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Pencil className="w-5 h-5" />
          </motion.button>
          <motion.button
            onClick={() => setTool("eraser")}
            className="p-2.5 border cursor-pointer transition-all"
            style={{
              borderColor: tool === "eraser" ? "#ff4444" : "#333",
              background: tool === "eraser" ? "rgba(255,68,68,0.1)" : "transparent",
              color: tool === "eraser" ? "#ff4444" : "#666",
            }}
            title="Eraser"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Eraser className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Divider */}
        <div className="w-px h-7" style={{ background: "#333" }} />

        {/* Colors */}
        <div className="flex gap-1.5">
          {RETRO_PALETTE.map(c => (
            <motion.button
              key={c.color}
              onClick={() => { setBrushColor(c.color); setTool("pen"); }}
              className="w-7 h-7 border-2 cursor-pointer"
              style={{
                background: c.color,
                borderColor: brushColor === c.color && tool === "pen" ? "#fff" : "#333",
                boxShadow: brushColor === c.color && tool === "pen" ? `0 0 8px ${c.color}88` : "none",
              }}
              title={c.label}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
            />
          ))}
        </div>

        {/* Divider */}
        <div className="w-px h-7" style={{ background: "#333" }} />

        {/* Brush sizes */}
        <div className="flex gap-1.5">
          {BRUSH_SIZES.map(b => (
            <motion.button
              key={b.size}
              onClick={() => setBrushSize(b.size)}
              className="w-9 h-9 border flex items-center justify-center cursor-pointer transition-all"
              style={{
                borderColor: brushSize === b.size ? brushColor : "#333",
                color: brushSize === b.size ? brushColor : "#666",
                fontSize: "0.85rem",
                fontFamily: "'Departure Mono', monospace",
              }}
              title={`Size: ${b.label}`}
              whileHover={{ scale: 1.05 }}
            >
              {b.label}
            </motion.button>
          ))}
        </div>

        <div className="flex-1" />

        {/* Actions */}
        <motion.button
          onClick={downloadCanvas}
          className="p-2.5 border cursor-pointer transition-all"
          style={{ borderColor: "#00ffff33", color: "#00ffff" }}
          title="Download sketch"
          whileHover={{ scale: 1.05, boxShadow: "0 0 8px rgba(0,255,255,0.2)" }}
        >
          <Download className="w-5 h-5" />
        </motion.button>
        <motion.button
          onClick={clearCanvas}
          className="p-2.5 border cursor-pointer transition-all"
          style={{ borderColor: "#ff444433", color: "#ff4444" }}
          title="Clear canvas"
          whileHover={{ scale: 1.05, boxShadow: "0 0 8px rgba(255,68,68,0.2)" }}
        >
          <Trash2 className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Canvas */}
      <motion.div
        className="border relative overflow-hidden"
        style={{ borderColor: "#00ff0025", background: "#080c08" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <canvas
          ref={canvasRef}
          className="w-full cursor-crosshair"
          style={{ display: "block", aspectRatio: `${width}/${height}`, touchAction: "none" }}
          onMouseDown={startDrawing}
          onMouseMove={continueDrawing}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={continueDrawing}
          onTouchEnd={stopDrawing}
        />
        {!hasDrawn && !initialData && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p style={{ color: "#66ffaa22", fontSize: "1.05rem", fontFamily: "'Departure Mono', monospace" }}>
              SKETCH YOUR SHOT HERE
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
