import { Outlet } from "react-router";
import { RetroLayout } from "./RetroLayout";
import { motion } from "motion/react";
import { Clapperboard, Settings } from "lucide-react";
import { Toaster } from "sonner@2.0.3";
import { AmbientVisualizer } from "./AmbientVisualizer";
import { SettingsModal } from "./SettingsModal";
import { useState } from "react";

export function EditorShell() {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <RetroLayout>
      <Toaster
        theme="dark"
        position="bottom-center"
        toastOptions={{
          style: {
            background: "#0a0f0a",
            border: "1px solid rgba(0,255,0,0.25)",
            color: "#66ffaa",
            fontFamily: "'Departure Mono', monospace",
            fontSize: "1.1rem",
          },
        }}
      />

      {/* Settings Modal */}
      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />

      <div className="min-h-screen" style={{ paddingBottom: "40px" }}>
        {/* Editor top bar */}
        <div
          className="sticky top-0 z-30 border-b px-6 sm:px-8 md:px-12 py-5"
          style={{
            background: "rgba(5,8,5,0.95)",
            borderColor: "#00ff0018",
            backdropFilter: "blur(10px)",
          }}
        >
          <div className="flex items-center gap-5 max-w-7xl mx-auto">
            <motion.div
              className="w-11 h-11 border flex items-center justify-center"
              style={{ borderColor: "#00ff0055", boxShadow: "0 0 12px rgba(0,255,0,0.1)" }}
              animate={{ boxShadow: ["0 0 10px rgba(0,255,0,0.08)", "0 0 18px rgba(0,255,0,0.15)", "0 0 10px rgba(0,255,0,0.08)"] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Clapperboard className="w-6 h-6" style={{ color: "#00ff00" }} />
            </motion.div>
            <span
              className="tracking-widest"
              style={{ color: "#66ffaa", fontFamily: "'Departure Mono', monospace", fontSize: "1.15rem", textShadow: "0 0 10px rgba(0,255,0,0.2)" }}
            >
              STORYFORGE
            </span>
            <motion.div
              className="w-3 h-3 rounded-full ml-2"
              style={{ background: "#00ff00", boxShadow: "0 0 8px rgba(0,255,0,0.5)" }}
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.1, 0.9] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span style={{ color: "#ff880088", fontSize: "1.05rem" }}>
              EDITOR MODE
            </span>
            <span className="hidden sm:block" style={{ color: "#66ffaa33", fontSize: "0.95rem" }}>
              CTRL+Z UNDO &bull; CTRL+SHIFT+Z REDO
            </span>
            <div className="flex-1" />
            <motion.button
              onClick={() => setShowSettings(true)}
              className="p-2.5 cursor-pointer"
              style={{ color: "#00ffff88" }}
              whileHover={{ color: "#00ffff", scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </motion.button>
            <div className="hidden sm:block">
              <AmbientVisualizer color="#00ff0022" size="sm" />
            </div>
          </div>
        </div>

        {/* Editor Content */}
        <div className="px-6 sm:px-8 md:px-12 py-10 md:py-12">
          <Outlet />
        </div>
      </div>
    </RetroLayout>
  );
}