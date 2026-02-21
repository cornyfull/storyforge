import { motion } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";

interface RetroLayoutProps {
  children: ReactNode;
}

export function RetroLayout({ children }: RetroLayoutProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  return (
    <div
      className="h-screen relative overflow-hidden"
      style={{
        background: "radial-gradient(ellipse at center, #121620 0%, #0B0E14 60%, #05070A 100%)",
        fontFamily: "'Departure Mono', 'Courier New', monospace",
      }}
    >
      {/* CRT Power-On Flash */}
      {mounted && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-[60]"
          style={{ background: "#58CC02" }}
          initial={{ opacity: 0.3 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        />
      )}

      {/* CRT Scanlines Overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-50"
        style={{
          background: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 255, 100, 0.015) 2px,
            rgba(0, 255, 100, 0.015) 4px
          )`,
        }}
      />

      {/* Horizontal Scan Line */}
      <motion.div
        className="fixed left-0 right-0 h-[2px] pointer-events-none z-50"
        style={{ background: "linear-gradient(90deg, transparent, rgba(88,204,2,0.12), transparent)", filter: "blur(1px)" }}
        animate={{ top: ["-2px", "100vh", "-2px"] }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      />

      {/* Vignette */}
      <div
        className="fixed inset-0 pointer-events-none z-50"
        style={{
          background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6) 100%)",
        }}
      />

      {/* Ambient Glow - Green */}
      <motion.div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(0,255,100,0.05) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
        animate={{ opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 5, repeat: Infinity }}
      />

      {/* Ambient Glow - Magenta */}
      <motion.div
        className="fixed bottom-0 right-0 w-[500px] h-[300px] pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(255,0,255,0.03) 0%, transparent 70%)",
          filter: "blur(80px)",
        }}
        animate={{ opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 7, repeat: Infinity, delay: 2 }}
      />

      {/* Ambient Glow - Cyan */}
      <motion.div
        className="fixed top-1/3 left-0 w-[400px] h-[400px] pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(0,255,255,0.025) 0%, transparent 70%)",
          filter: "blur(70px)",
        }}
        animate={{ opacity: [0.15, 0.4, 0.15] }}
        transition={{ duration: 9, repeat: Infinity, delay: 4 }}
      />

      {/* Content */}
      <div className="relative z-10 h-full">
        {children}
      </div>
    </div>
  );
}

// Reusable retro panel wrapper
export function RetroPanel({
  children,
  title,
  color = "#58CC02",
  className = "",
}: {
  children: ReactNode;
  title?: string;
  color?: string;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`border rounded-xl relative overflow-hidden ${className}`}
      style={{
        borderColor: `${color}33`,
        background: `linear-gradient(180deg, rgba(28,33,46,0.9) 0%, rgba(18,22,32,0.95) 100%)`,
        backdropFilter: "blur(12px)",
        boxShadow: `0 8px 32px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)`,
      }}
    >
      {title && (
        <div
          className="border-b px-6 py-4 flex items-center gap-3"
          style={{ borderColor: `${color}33` }}
        >
          <motion.div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}66` }}
            animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.1, 0.9] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className="tracking-widest" style={{ color, fontSize: "1.1rem", textShadow: `0 0 10px ${color}44` }}>{title}</span>
        </div>
      )}
      <div className="p-6">{children}</div>
    </motion.div>
  );
}

// Retro button
export function RetroButton({
  children,
  onClick,
  color = "#58CC02",
  variant = "outline",
  className = "",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  color?: string;
  variant?: "outline" | "filled";
  className?: string;
  disabled?: boolean;
}) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={`px-7 py-3.5 tracking-wider border rounded-xl transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${className}`}
      style={{
        borderColor: variant === "filled" ? "transparent" : `${color}66`,
        color: variant === "filled" ? "#000" : color,
        backgroundColor: variant === "filled" ? color : "rgba(28,33,46,0.5)",
        textShadow: variant === "outline" ? `0 0 10px ${color}44` : "none",
        boxShadow: variant === "filled" ? `0 4px 15px ${color}66` : "none",
        fontSize: "1.1rem",
        fontWeight: variant === "filled" ? "600" : "normal",
      }}
      whileHover={disabled ? {} : {
        scale: 1.02,
        boxShadow: variant === "filled"
          ? `0 8px 25px ${color}88`
          : `0 0 15px ${color}44, inset 0 0 10px ${color}22`,
        borderColor: variant === "filled" ? "transparent" : color,
        backgroundColor: variant === "filled" ? color : `rgba(88,204,2,0.1)`,
      }}
      whileTap={disabled ? {} : { scale: 0.97 }}
    >
      {children}
    </motion.button>
  );
}