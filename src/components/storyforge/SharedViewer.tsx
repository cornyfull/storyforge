// ─── Shared Storyboard Viewer ────────────────────────────────────────────────
// Read-only viewer for storyboards loaded from Supabase KV via share links.

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Film, ArrowLeft, Layers, Clock, AlertTriangle, Loader2, Eye } from "lucide-react";
import { RetroLayout } from "./RetroLayout";
import { RetroButton } from "./RetroLayout";
import { ShotTypeViz } from "./AmbientVisualizer";
import { projectId, publicAnonKey } from "../../utils/supabase/info";
import type { Storyboard } from "./StoryForgeStore";

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-f99fea67`;

export function SharedViewer() {
  const { shareId } = useParams<{ shareId: string }>();
  const navigate = useNavigate();
  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!shareId) return;

    async function loadShared() {
      try {
        const res = await fetch(`${API_BASE}/storyboards/shared/${shareId}`, {
          headers: { Authorization: `Bearer ${publicAnonKey}` },
        });
        if (!res.ok) {
          if (res.status === 404) {
            setError("SHARED STORYBOARD NOT FOUND");
          } else {
            setError("TRANSMISSION ERROR");
          }
          return;
        }
        const data = await res.json();
        setStoryboard(data.storyboard);
      } catch (err) {
        console.error("Failed to load shared storyboard:", err);
        setError("SIGNAL LOST — COULD NOT REACH SERVER");
      } finally {
        setLoading(false);
      }
    }

    loadShared();
  }, [shareId]);

  if (loading) {
    return (
      <RetroLayout>
        <div className="min-h-screen flex items-center justify-center">
          <motion.div
            className="flex flex-col items-center gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Loader2 className="w-12 h-12 animate-spin" style={{ color: "#00ffff" }} />
            <p className="tracking-widest" style={{ color: "#00ffff88", fontFamily: "'Departure Mono', monospace", fontSize: "1.2rem" }}>
              LOADING SHARED STORYBOARD...
            </p>
            <motion.div
              className="w-64 h-1"
              style={{ background: "#00ffff22" }}
            >
              <motion.div
                className="h-full"
                style={{ background: "#00ffff" }}
                animate={{ width: ["0%", "100%"] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>
          </motion.div>
        </div>
      </RetroLayout>
    );
  }

  if (error || !storyboard) {
    return (
      <RetroLayout>
        <div className="min-h-screen flex items-center justify-center">
          <motion.div
            className="flex flex-col items-center gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <AlertTriangle className="w-16 h-16" style={{ color: "#ff4444" }} />
            </motion.div>
            <p style={{ color: "#ff4444", fontSize: "1.3rem", textShadow: "0 0 10px rgba(255,0,0,0.3)" }}>
              {error || "STORYBOARD NOT FOUND"}
            </p>
            <p style={{ color: "#ff444477", fontSize: "1.05rem" }}>
              THE SHARE LINK MAY HAVE EXPIRED OR THE STORYBOARD WAS REMOVED.
            </p>
            <RetroButton onClick={() => navigate("/")} color="#00ff00" className="mt-4">
              GO TO STORYFORGE
            </RetroButton>
          </motion.div>
        </div>
      </RetroLayout>
    );
  }

  const totalDuration = storyboard.panels.reduce((sum, p) => {
    const num = parseFloat(p.duration);
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  return (
    <RetroLayout>
      <div className="min-h-screen" style={{ paddingBottom: "140px" }}>
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10"
          >
            <div className="flex items-center gap-5 mb-5 flex-wrap">
              <RetroButton onClick={() => navigate("/dashboard")} color="#66ffaa77" className="!py-3 !px-5">
                <ArrowLeft className="w-6 h-6" />
              </RetroButton>

              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5" style={{ color: "#00ffff66" }} />
                <span className="px-3 py-1 border" style={{ borderColor: "#00ffff33", color: "#00ffff88", fontSize: "0.95rem" }}>
                  SHARED VIEW
                </span>
              </div>

              <h2
                className="tracking-widest"
                style={{ color: "#00ffff", fontFamily: "'Departure Mono', monospace", fontSize: "1.5rem", textShadow: "0 0 12px rgba(0,255,255,0.2)" }}
              >
                {storyboard.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <span className="px-5 py-2 border" style={{ borderColor: "#ff00ff44", color: "#ff00ff", fontSize: "1.1rem" }}>
                {storyboard.genre}
              </span>
              {storyboard.directorStyle && (
                <span className="px-5 py-2 border" style={{ borderColor: "#ff880033", color: "#ff880099", fontSize: "1.1rem" }}>
                  STYLE: {storyboard.directorStyle}
                </span>
              )}
              <span style={{ color: "#66ffaa77", fontSize: "1.1rem" }}>
                <Layers className="w-4 h-4 inline mr-2" />
                {storyboard.panels.length} PANEL{storyboard.panels.length !== 1 ? "S" : ""}
              </span>
              <span style={{ color: "#00ffff55", fontSize: "1.05rem" }}>
                <Clock className="w-4 h-4 inline mr-2" />
                ~{totalDuration.toFixed(1)}s TOTAL
              </span>
            </div>
          </motion.div>

          {/* Description */}
          {storyboard.description && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-9 border px-6 py-5"
              style={{ borderColor: "#00ff0018", background: "rgba(0,255,0,0.01)" }}
            >
              <p style={{ color: "#66ffaa88", lineHeight: 1.9, fontSize: "1.15rem" }}>{storyboard.description}</p>
            </motion.div>
          )}

          {/* Panels Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {storyboard.panels.map((panel, index) => (
              <motion.div
                key={panel.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="border"
                style={{
                  borderColor: "#00ff0025",
                  background: panel.bgColor || "#0a0a0a",
                }}
              >
                {/* Panel Header */}
                <div
                  className="flex items-center justify-between px-6 py-4 border-b"
                  style={{ borderColor: "#00ff0022", background: "rgba(0,0,0,0.5)" }}
                >
                  <div className="flex items-center gap-4">
                    <span style={{ color: "#66ffaabb", fontSize: "1.1rem" }}>
                      #{index + 1}
                    </span>
                    <span
                      className="px-4 py-2 border"
                      style={{ borderColor: "#00ffff44", color: "#00ffff", fontSize: "1rem" }}
                    >
                      {panel.shotType}
                    </span>
                    <span style={{ color: "#ff880066", fontSize: "1rem" }}>
                      {panel.duration}
                    </span>
                  </div>
                </div>

                {/* Panel Content */}
                <div className="px-6 py-5" style={{ background: "rgba(0,0,0,0.3)" }}>
                  <div className="h-20 flex items-center justify-center border mb-4" style={{ borderColor: "#00ff0018" }}>
                    <ShotTypeViz shotType={panel.shotType} color="#00ff0055" />
                  </div>
                  {panel.description && (
                    <p style={{ color: "#88ffbb99", fontSize: "1.05rem", lineHeight: 1.7, marginBottom: 8 }}>
                      {panel.description}
                    </p>
                  )}
                  {panel.action && (
                    <p style={{ color: "#88ccff88", fontSize: "1rem", lineHeight: 1.7, marginBottom: 8 }}>
                      <span style={{ color: "#ff880066" }}>ACTION:</span> {panel.action}
                    </p>
                  )}
                  {panel.dialogue && (
                    <p className="italic" style={{ color: "#ff88cc77", fontSize: "1rem" }}>
                      &ldquo;{panel.dialogue}&rdquo;
                    </p>
                  )}
                  {panel.notes && (
                    <p className="mt-2" style={{ color: "#99999966", fontSize: "0.95rem" }}>
                      NOTE: {panel.notes}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 text-center"
          >
            <p style={{ color: "#66ffaa33", fontSize: "1rem" }}>
              SHARED FROM STORYFORGE &bull; {storyboard.createdAt}
            </p>
            <RetroButton onClick={() => navigate("/dashboard")} color="#00ff00" variant="filled" className="mt-6 !py-3.5">
              <Film className="w-5 h-5 inline mr-2" /> OPEN STORYFORGE
            </RetroButton>
          </motion.div>
        </div>
      </div>
    </RetroLayout>
  );
}
