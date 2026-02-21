import { motion } from "motion/react";
import React, { useState, useEffect } from "react";

/** A compact retro data visualization that cycles through different display modes */
export function AmbientVisualizer({ color = "#00ff00", size = "sm" }: { color?: string; size?: "sm" | "md" | "lg" }) {
  const [mode, setMode] = useState(0);
  const [data, setData] = useState<number[]>([]);
  const w = size === "sm" ? 140 : size === "md" ? 200 : 280;
  const h = size === "sm" ? 60 : size === "md" ? 90 : 120;

  useEffect(() => {
    setData(Array.from({ length: 30 }, () => Math.random() * 40 + 5));
    const t = setInterval(() => {
      setMode(m => (m + 1) % 5);
      setData(Array.from({ length: 30 }, () => Math.random() * 40 + 5));
    }, 5000);
    return () => clearInterval(t);
  }, []);

  // Waveform
  if (mode === 0) {
    const pts = data.map((v, i) => `${(i / data.length) * w},${h / 2 + Math.sin(i * 0.4) * (h * 0.35)}`).join(" ");
    return (
      <svg width={w} height={h}>
        <motion.polyline points={pts} fill="none" stroke={color} strokeWidth="1.5"
          animate={{ strokeDasharray: ["0 500", "500 0"], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        />
        <motion.polyline points={pts} fill="none" stroke={color} strokeWidth="3" opacity="0.15"
          style={{ filter: "blur(3px)" }}
          animate={{ opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
      </svg>
    );
  }

  // Bar spectrum
  if (mode === 1) {
    return (
      <svg width={w} height={h}>
        {data.slice(0, 15).map((v, i) => (
          <motion.rect
            key={i}
            x={i * (w / 15)}
            y={h - v * (h / 50)}
            width={w / 15 - 1}
            height={v * (h / 50)}
            fill={color}
            opacity={0.6}
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.08 }}
          />
        ))}
      </svg>
    );
  }

  // Radar sweep
  if (mode === 2) {
    const cx = w / 2, cy = h / 2, r = Math.min(cx, cy) - 4;
    return (
      <svg width={w} height={h}>
        <circle cx={cx} cy={cy} r={r * 0.4} fill="none" stroke={color} strokeWidth="0.5" opacity="0.3" />
        <circle cx={cx} cy={cy} r={r * 0.7} fill="none" stroke={color} strokeWidth="0.5" opacity="0.3" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="0.5" opacity="0.3" />
        <motion.line x1={cx} y1={cy} x2={cx} y2={cy - r} stroke={color} strokeWidth="1.5"
          animate={{ rotate: [0, 360] }} transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />
        {data.slice(0, 5).map((v, i) => (
          <motion.circle key={i} cx={cx + Math.cos(i * 1.2) * r * 0.5} cy={cy + Math.sin(i * 1.2) * r * 0.4} r="2"
            fill={color} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
          />
        ))}
      </svg>
    );
  }

  // Network topology (new mode from original retro UIs)
  if (mode === 3) {
    const nodes = Array.from({ length: 6 }, (_, i) => ({
      x: w * 0.15 + (i % 3) * (w * 0.35),
      y: h * 0.3 + Math.floor(i / 3) * (h * 0.45),
    }));
    return (
      <svg width={w} height={h}>
        {nodes.map((n, i) =>
          nodes.slice(i + 1).map((o, j) => {
            const d = Math.sqrt((n.x - o.x) ** 2 + (n.y - o.y) ** 2);
            if (d < w * 0.6) return (
              <motion.line key={`${i}-${j}`} x1={n.x} y1={n.y} x2={o.x} y2={o.y}
                stroke={color} strokeWidth="0.5"
                animate={{ opacity: [0.1, 0.3, 0.1], strokeDasharray: ["0 50", "50 0"] }}
                transition={{ duration: 6, repeat: Infinity, delay: (i + j) * 0.15 }}
              />
            );
            return null;
          })
        )}
        {nodes.map((n, i) => (
          <motion.circle
            key={i}
            cx={n.x}
            cy={n.y}
            r="3"
            fill={color}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </svg>
    );
  }

  // DNA helix
  const helixPts = Array.from({ length: 20 }, (_, i) => ({
    x1: w / 2 + Math.cos(i * 0.5) * (w * 0.3),
    x2: w / 2 + Math.cos(i * 0.5 + Math.PI) * (w * 0.3),
    y: (i / 20) * h,
  }));
  return (
    <svg width={w} height={h}>
      {helixPts.map((p, i) => (
        <g key={i}>
          <motion.circle cx={p.x1} cy={p.y} r="2" fill={color}
            animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
          />
          <motion.circle cx={p.x2} cy={p.y} r="2" fill={`${color}88`}
            animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 + 0.5 }}
          />
          {i % 3 === 0 && (
            <motion.line x1={p.x1} y1={p.y} x2={p.x2} y2={p.y} stroke={`${color}44`} strokeWidth="0.5"
              animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 3, repeat: Infinity, delay: i * 0.05 }}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/** Panel-level shot type visualization — procedural art based on shot type */
export function ShotTypeViz({ shotType, color = "#00ff00" }: { shotType: string; color?: string }) {
  const w = 120, h = 70;

  const vizMap: Record<string, () => JSX.Element> = {
    WIDE: () => (
      <svg width={w} height={h}>
        <line x1="0" y1={h * 0.6} x2={w} y2={h * 0.6} stroke={color} strokeWidth="0.5" opacity="0.5" />
        <motion.polyline points={`0,${h * 0.6} 20,${h * 0.3} 40,${h * 0.45} 60,${h * 0.2} 80,${h * 0.4} ${w},${h * 0.6}`}
          fill="none" stroke={color} strokeWidth="1.5" animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 8, repeat: Infinity }}
        />
        <rect x="0" y={h * 0.6} width={w} height={h * 0.4} fill={`${color}08`} />
        {/* Stars */}
        {[15, 45, 70, 95].map((x, i) => (
          <motion.circle key={i} cx={x} cy={8 + i * 3} r="1" fill={color}
            animate={{ opacity: [0.2, 0.8, 0.2] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
          />
        ))}
      </svg>
    ),
    MEDIUM: () => (
      <svg width={w} height={h}>
        <motion.g animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 6, repeat: Infinity }}>
          <circle cx={w / 2} cy={h * 0.3} r="10" fill="none" stroke={color} strokeWidth="1.5" />
          <line x1={w / 2} y1={h * 0.45} x2={w / 2} y2={h * 0.85} stroke={color} strokeWidth="1.5" />
          <line x1={w / 2 - 15} y1={h * 0.6} x2={w / 2 + 15} y2={h * 0.6} stroke={color} strokeWidth="1.5" />
        </motion.g>
        {/* Frame markers */}
        <motion.rect x="5" y="5" width="15" height="15" fill="none" stroke={color} strokeWidth="0.5"
          animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.rect x={w - 20} y="5" width="15" height="15" fill="none" stroke={color} strokeWidth="0.5"
          animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
        />
      </svg>
    ),
    "CLOSE-UP": () => (
      <svg width={w} height={h}>
        <motion.circle
          cx={w / 2}
          cy={h / 2}
          r="24"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          animate={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        <motion.circle cx={w / 2 - 7} cy={h / 2 - 3} r="2.5" fill={color} animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} />
        <motion.circle cx={w / 2 + 7} cy={h / 2 - 3} r="2.5" fill={color} animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }} />
      </svg>
    ),
    "EXTREME CU": () => (
      <svg width={w} height={h}>
        <motion.circle cx={w / 2} cy={h / 2} r="28" fill="none" stroke={color} strokeWidth="2"
          animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 5, repeat: Infinity }}
        />
        <motion.circle
          cx={w / 2}
          cy={h / 2}
          r="10"
          fill={color}
          opacity="0.2"
          animate={{ opacity: [0.15, 0.35, 0.15] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        {/* Scan lines */}
        <motion.line x1={w / 2 - 28} y1={h / 2} x2={w / 2 + 28} y2={h / 2} stroke={color} strokeWidth="0.5" opacity="0.3" />
        <motion.line x1={w / 2} y1={h / 2 - 28} x2={w / 2} y2={h / 2 + 28} stroke={color} strokeWidth="0.5" opacity="0.3" />
      </svg>
    ),
    POV: () => (
      <svg width={w} height={h}>
        <motion.g animate={{ opacity: [0.4, 0.9, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>
          <line x1={w / 2} y1="5" x2={w / 2} y2={h - 5} stroke={color} strokeWidth="0.5" />
          <line x1="5" y1={h / 2} x2={w - 5} y2={h / 2} stroke={color} strokeWidth="0.5" />
          <circle cx={w / 2} cy={h / 2} r="14" fill="none" stroke={color} strokeWidth="1" />
          <circle cx={w / 2} cy={h / 2} r="5" fill="none" stroke={color} strokeWidth="0.5" />
          {/* Corner brackets */}
          <polyline points="8,8 8,18" fill="none" stroke={color} strokeWidth="1" />
          <polyline points="8,8 18,8" fill="none" stroke={color} strokeWidth="1" />
          <polyline points={`${w - 8},8 ${w - 8},18`} fill="none" stroke={color} strokeWidth="1" />
          <polyline points={`${w - 8},8 ${w - 18},8`} fill="none" stroke={color} strokeWidth="1" />
          <polyline points={`8,${h - 8} 8,${h - 18}`} fill="none" stroke={color} strokeWidth="1" />
          <polyline points={`8,${h - 8} 18,${h - 8}`} fill="none" stroke={color} strokeWidth="1" />
          <polyline points={`${w - 8},${h - 8} ${w - 8},${h - 18}`} fill="none" stroke={color} strokeWidth="1" />
          <polyline points={`${w - 8},${h - 8} ${w - 18},${h - 8}`} fill="none" stroke={color} strokeWidth="1" />
        </motion.g>
      </svg>
    ),
    "BIRDS EYE": () => (
      <svg width={w} height={h}>
        {Array.from({ length: 6 }, (_, i) => (
          <motion.line key={`h${i}`} x1="10" y1={10 + i * 9} x2={w - 10} y2={10 + i * 9} stroke={color} strokeWidth="0.5"
            animate={{ opacity: [0.15, 0.45, 0.15] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
          />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <motion.line key={`v${i}`} x1={10 + i * 13} y1="10" x2={10 + i * 13} y2={h - 10} stroke={color} strokeWidth="0.5"
            animate={{ opacity: [0.15, 0.45, 0.15] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
          />
        ))}
        <motion.circle
          cx={w / 2}
          cy={h / 2}
          r="4"
          fill={color}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      </svg>
    ),
    TRACKING: () => (
      <svg width={w} height={h}>
        <motion.line x1="10" y1={h / 2} x2={w - 10} y2={h / 2} stroke={color} strokeWidth="0.5" strokeDasharray="4 4"
          animate={{ strokeDashoffset: [0, -20] }} transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
        <motion.circle cx="0" cy={h / 2} r="5" fill={color}
          animate={{ cx: [15, w - 15, 15] }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
        <motion.rect x="0" y={h / 2 - 10} width="20" height="20" fill="none" stroke={color} strokeWidth="1"
          animate={{ x: [5, w - 25, 5] }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
      </svg>
    ),
    ESTABLISHING: () => (
      <svg width={w} height={h}>
        <motion.g animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 4, repeat: Infinity }}>
          <rect x="10" y={h * 0.4} width="10" height={h * 0.6} fill={`${color}30`} stroke={color} strokeWidth="0.5" />
          <rect x="25" y={h * 0.25} width="12" height={h * 0.75} fill={`${color}30`} stroke={color} strokeWidth="0.5" />
          <rect x="42" y={h * 0.5} width="9" height={h * 0.5} fill={`${color}30`} stroke={color} strokeWidth="0.5" />
          <rect x="56" y={h * 0.15} width="14" height={h * 0.85} fill={`${color}30`} stroke={color} strokeWidth="0.5" />
          <rect x="75" y={h * 0.35} width="11" height={h * 0.65} fill={`${color}30`} stroke={color} strokeWidth="0.5" />
          <rect x="91" y={h * 0.45} width="16" height={h * 0.55} fill={`${color}30`} stroke={color} strokeWidth="0.5" />
        </motion.g>
        {/* Animated windows */}
        {[30, 62, 98].map((x, i) => (
          <motion.rect key={i} x={x} y={h * 0.35 + i * 5} width="3" height="3" fill={color}
            animate={{ opacity: [0, 0.8, 0] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.7 }}
          />
        ))}
      </svg>
    ),
    OTS: () => (
      <svg width={w} height={h}>
        <motion.g animate={{ opacity: [0.4, 0.7, 0.4] }} transition={{ duration: 2.5, repeat: Infinity }}>
          {/* Background figure (shoulder) */}
          <rect x="5" y={h * 0.3} width="30" height={h * 0.7} fill={`${color}15`} stroke={color} strokeWidth="0.5" />
          {/* Foreground subject */}
          <circle cx={w * 0.65} cy={h * 0.4} r="10" fill="none" stroke={color} strokeWidth="1" />
          <line x1={w * 0.65} y1={h * 0.55} x2={w * 0.65} y2={h * 0.9} stroke={color} strokeWidth="1" />
        </motion.g>
      </svg>
    ),
    "LOW ANGLE": () => (
      <svg width={w} height={h}>
        <motion.g animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 3, repeat: Infinity }}>
          <line x1={w * 0.3} y1={h} x2={w * 0.45} y2="5" stroke={color} strokeWidth="1" />
          <line x1={w * 0.7} y1={h} x2={w * 0.55} y2="5" stroke={color} strokeWidth="1" />
          <line x1={w * 0.45} y1="5" x2={w * 0.55} y2="5" stroke={color} strokeWidth="1" />
          {/* Perspective lines */}
          <line x1="0" y1={h} x2={w * 0.5} y2="0" stroke={color} strokeWidth="0.3" opacity="0.3" />
          <line x1={w} y1={h} x2={w * 0.5} y2="0" stroke={color} strokeWidth="0.3" opacity="0.3" />
        </motion.g>
      </svg>
    ),
    "HIGH ANGLE": () => (
      <svg width={w} height={h}>
        <motion.g animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 3, repeat: Infinity }}>
          <circle cx={w / 2} cy={h * 0.65} r="12" fill="none" stroke={color} strokeWidth="1" />
          <circle cx={w / 2} cy={h * 0.65} r="4" fill={`${color}30`} />
          <line x1={w * 0.5} y1="0" x2={w * 0.5} y2={h * 0.5} stroke={color} strokeWidth="0.5" strokeDasharray="3 3" opacity="0.4" />
          <motion.circle
            cx={w / 2}
            cy={h * 0.65}
            r="18"
            fill="none"
            stroke={color}
            strokeWidth="0.5"
            animate={{ opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.g>
      </svg>
    ),
    DUTCH: () => (
      <svg width={w} height={h}>
        <motion.g animate={{ opacity: [0.4, 0.7, 0.4] }} transition={{ duration: 2.5, repeat: Infinity }}>
          <rect x={w * 0.15} y={h * 0.1} width={w * 0.7} height={h * 0.8} fill="none" stroke={color} strokeWidth="1"
            transform={`rotate(15, ${w / 2}, ${h / 2})`} />
          <line x1={w * 0.5} y1={h * 0.1} x2={w * 0.5} y2={h * 0.9} stroke={color} strokeWidth="0.3" opacity="0.3"
            transform={`rotate(15, ${w / 2}, ${h / 2})`} />
          <line x1={w * 0.15} y1={h * 0.5} x2={w * 0.85} y2={h * 0.5} stroke={color} strokeWidth="0.3" opacity="0.3"
            transform={`rotate(15, ${w / 2}, ${h / 2})`} />
        </motion.g>
      </svg>
    ),
  };

  const defaultViz = () => (
    <svg width={w} height={h}>
      <motion.rect x="10" y="10" width={w - 20} height={h - 20} fill="none" stroke={color} strokeWidth="0.5"
        animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 2, repeat: Infinity }}
      />
      <motion.line x1="10" y1="10" x2={w - 10} y2={h - 10} stroke={color} strokeWidth="0.5" opacity="0.3" />
      <motion.line x1={w - 10} y1="10" x2="10" y2={h - 10} stroke={color} strokeWidth="0.5" opacity="0.3" />
    </svg>
  );

  const Viz = vizMap[shotType] || defaultViz;
  return <Viz />;
}
