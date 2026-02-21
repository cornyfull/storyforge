// ─── Runtime & Production Format Modal ───────────────────────────────────────
// Two-step flow: 1) Pick production format, 2) Confirm runtime & panel estimate.
// Integrates smart calculator from ProductionFormats.tsx.

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Clock, Film, Layers, Zap, X, Loader2, ChevronRight, DollarSign, Users, BarChart3 } from "lucide-react";
import { RetroButton } from "./RetroLayout";
import { PRODUCTION_FORMATS, calculateProductionEstimate, formatRuntime, type ProductionFormat } from "./ProductionFormats";

interface RuntimeModalProps {
  idea: { title: string; genre: string; suggestedDirector: string; mood?: string };
  open: boolean;
  onClose: () => void;
  onConfirm: (runtimeMinutes: number, panelCount: number, formatId: string) => void;
  isExpanding?: boolean;
}

export function RuntimeModal({ idea, open, onClose, onConfirm, isExpanding }: RuntimeModalProps) {
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  const [customSeconds, setCustomSeconds] = useState<number | null>(null);

  const format = PRODUCTION_FORMATS.find(f => f.id === selectedFormat);

  const estimate = useMemo(() => {
    if (!selectedFormat) return null;
    return calculateProductionEstimate(
      selectedFormat,
      customSeconds || undefined,
      { genre: idea.genre, mood: idea.mood, director: idea.suggestedDirector }
    );
  }, [selectedFormat, customSeconds, idea]);

  const handleConfirm = () => {
    if (estimate) {
      onConfirm(Math.ceil(estimate.runtimeSeconds / 60), estimate.panelCount, selectedFormat!);
    }
  };

  const handleBack = () => {
    setSelectedFormat(null);
    setCustomSeconds(null);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(6px)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25 }}
            className="w-full border overflow-hidden"
            style={{
              maxWidth: selectedFormat ? 640 : 720,
              background: "#080c08",
              borderColor: "#00ffff44",
              boxShadow: "0 0 40px rgba(0,255,255,0.08), 0 0 80px rgba(0,255,0,0.04)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-7 py-5 border-b" style={{ borderColor: "#00ffff22" }}>
              <div className="flex items-center gap-4">
                <motion.div
                  className="w-10 h-10 border flex items-center justify-center"
                  style={{ borderColor: "#00ffff55" }}
                  animate={{ boxShadow: ["0 0 8px rgba(0,255,255,0.1)", "0 0 16px rgba(0,255,255,0.2)", "0 0 8px rgba(0,255,255,0.1)"] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  {selectedFormat ? <BarChart3 className="w-5 h-5" style={{ color: "#00ffff" }} /> : <Film className="w-5 h-5" style={{ color: "#00ffff" }} />}
                </motion.div>
                <div>
                  <h3 className="tracking-widest" style={{ color: "#00ffff", fontFamily: "'Departure Mono', monospace", fontSize: "1.15rem" }}>
                    {selectedFormat ? "CONFIGURE PRODUCTION" : "SELECT FORMAT"}
                  </h3>
                  <p style={{ color: "#66ffaa66", fontSize: "0.95rem", marginTop: 2 }}>
                    {selectedFormat ? `${format?.label} — ADJUST RUNTIME & REVIEW ESTIMATE` : "WHAT ARE YOU MAKING?"}
                  </p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 cursor-pointer hover:opacity-70 transition-opacity" style={{ color: "#666" }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Idea Context */}
            <div className="px-7 py-4 border-b" style={{ borderColor: "#00ff0015", background: "rgba(0,255,0,0.02)" }}>
              <div className="flex items-center gap-3 flex-wrap">
                <Film className="w-4 h-4" style={{ color: "#ff880088" }} />
                <span style={{ color: "#ff8800cc", fontSize: "1.05rem" }}>{idea.title}</span>
                <span className="px-2.5 py-0.5" style={{ color: "#ff00ffaa", background: "rgba(255,0,255,0.08)", fontSize: "0.9rem" }}>
                  {idea.genre}
                </span>
                {idea.suggestedDirector && (
                  <span style={{ color: "#ff880066", fontSize: "0.9rem" }}>
                    {idea.suggestedDirector} LENS
                  </span>
                )}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {/* ─── Step 1: Format Selection ─── */}
              {!selectedFormat && (
                <motion.div
                  key="format-select"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="px-7 py-6"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {PRODUCTION_FORMATS.map((fmt) => (
                      <motion.button
                        key={fmt.id}
                        onClick={() => setSelectedFormat(fmt.id)}
                        className="border py-4 px-4 cursor-pointer transition-all text-left flex flex-col gap-2"
                        style={{
                          borderColor: `${fmt.color}33`,
                          background: "transparent",
                        }}
                        whileHover={{
                          borderColor: `${fmt.color}88`,
                          background: `${fmt.color}08`,
                          boxShadow: `0 0 15px ${fmt.color}15`,
                        }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <div className="flex items-center gap-2">
                          <span style={{ fontSize: "1.2rem" }}>{fmt.icon}</span>
                          <span style={{ color: fmt.color, fontSize: "0.95rem" }}>{fmt.shortLabel}</span>
                        </div>
                        <span style={{ color: `${fmt.color}88`, fontSize: "0.75rem", lineHeight: 1.4 }}>
                          {fmt.runtimeLabel}
                        </span>
                        <span style={{ color: "#66ffaa55", fontSize: "0.7rem", lineHeight: 1.4 }}>
                          {fmt.panelRange[0]}-{fmt.panelRange[1]} PANELS
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ─── Step 2: Configure & Estimate ─── */}
              {selectedFormat && estimate && (
                <motion.div
                  key="configure"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="px-7 py-6"
                >
                  {/* Back button */}
                  <button
                    onClick={handleBack}
                    className="flex items-center gap-2 mb-5 cursor-pointer hover:opacity-70 transition-opacity"
                    style={{ color: "#66ffaa66", fontSize: "0.9rem" }}
                  >
                    &larr; CHANGE FORMAT
                  </button>

                  {/* Runtime Slider */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="tracking-widest" style={{ color: "#ffdd66bb", fontSize: "0.95rem" }}>
                        RUNTIME
                      </span>
                      <span style={{ color: "#00ffff", fontSize: "1.3rem", fontFamily: "'Departure Mono', monospace" }}>
                        {estimate.runtimeLabel}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={format!.runtimeRange[0]}
                      max={format!.runtimeRange[1]}
                      value={customSeconds || format!.defaultRuntime}
                      onChange={e => setCustomSeconds(parseInt(e.target.value))}
                      className="w-full accent-cyan-400"
                      style={{ accentColor: format!.color }}
                    />
                    <div className="flex justify-between mt-1">
                      <span style={{ color: "#66ffaa33", fontSize: "0.75rem" }}>{formatRuntime(format!.runtimeRange[0])}</span>
                      <span style={{ color: "#66ffaa33", fontSize: "0.75rem" }}>{formatRuntime(format!.runtimeRange[1])}</span>
                    </div>
                  </div>

                  {/* Panel Count */}
                  <div className="border px-5 py-4 mb-5" style={{ borderColor: "#00ff0033", background: "rgba(0,255,0,0.03)" }}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Layers className="w-5 h-5" style={{ color: "#00ff00" }} />
                        <span className="tracking-widest" style={{ color: "#00ff00cc", fontSize: "1rem" }}>
                          STORYBOARD DENSITY
                        </span>
                      </div>
                      <span style={{ color: "#00ffff", fontSize: "1.3rem", fontFamily: "'Departure Mono', monospace" }}>
                        {estimate.panelCount} PANELS
                      </span>
                    </div>
                    <div className="flex gap-1">
                      {Array.from({ length: Math.min(estimate.panelCount, 40) }, (_, i) => (
                        <motion.div
                          key={i}
                          className="flex-1 h-2"
                          style={{ background: format!.color + "66" }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ delay: i * 0.03, duration: 0.15 }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Act Structure */}
                  <div className="mb-5">
                    <div className="mb-3 tracking-widest" style={{ color: "#ffdd66bb", fontSize: "0.9rem" }}>
                      ACT STRUCTURE
                    </div>
                    <div className="flex gap-1 h-8 mb-2">
                      {estimate.actBreakdown.map((act, i) => (
                        <motion.div
                          key={act.name}
                          className="relative flex items-center justify-center overflow-hidden"
                          style={{
                            flex: act.panels,
                            background: `${format!.color}${(20 + i * 12).toString(16).padStart(2, "0")}`,
                            border: `1px solid ${format!.color}33`,
                          }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ delay: i * 0.08 }}
                          title={`${act.name}: ${act.panels} panels, ~${formatRuntime(act.duration)}`}
                        >
                          <span style={{ color: format!.color, fontSize: "0.65rem", whiteSpace: "nowrap" }}>
                            {act.name}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                    <div className="flex gap-4 flex-wrap">
                      {estimate.actBreakdown.map(act => (
                        <span key={act.name} style={{ color: "#66ffaa55", fontSize: "0.75rem" }}>
                          {act.name}: {act.panels}P / {formatRuntime(act.duration)}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Production Estimates */}
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    <div className="border px-4 py-3" style={{ borderColor: "#ffcc0022", background: "rgba(255,204,0,0.03)" }}>
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign className="w-3.5 h-3.5" style={{ color: "#ffcc0088" }} />
                        <span style={{ color: "#ffcc0088", fontSize: "0.75rem" }}>BUDGET</span>
                      </div>
                      <span style={{ color: "#ffcc00cc", fontSize: "0.85rem" }}>{estimate.budgetRange}</span>
                    </div>
                    <div className="border px-4 py-3" style={{ borderColor: "#ff00ff22", background: "rgba(255,0,255,0.03)" }}>
                      <div className="flex items-center gap-2 mb-1">
                        <Users className="w-3.5 h-3.5" style={{ color: "#ff00ff88" }} />
                        <span style={{ color: "#ff00ff88", fontSize: "0.75rem" }}>CREW</span>
                      </div>
                      <span style={{ color: "#ff00ffcc", fontSize: "0.85rem" }}>{estimate.crewRange}</span>
                    </div>
                    <div className="border px-4 py-3" style={{ borderColor: "#00ffff22", background: "rgba(0,255,255,0.03)" }}>
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-3.5 h-3.5" style={{ color: "#00ffff88" }} />
                        <span style={{ color: "#00ffff88", fontSize: "0.75rem" }}>TYPE</span>
                      </div>
                      <span style={{ color: "#00ffffcc", fontSize: "0.85rem" }}>{estimate.budgetTier}</span>
                    </div>
                  </div>

                  {/* Pacing Notes */}
                  <div className="flex items-start gap-3 mb-6 px-1">
                    <Zap className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#ffff0066" }} />
                    <p style={{ color: "#66ffaa55", fontSize: "0.85rem", lineHeight: 1.7 }}>
                      {estimate.pacingNotes}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-4">
                    <RetroButton onClick={onClose} color="#999" className="!py-3.5 flex-1">
                      CANCEL
                    </RetroButton>
                    <RetroButton
                      onClick={handleConfirm}
                      color="#00ff00"
                      variant="filled"
                      className="!py-3.5 flex-[2]"
                      disabled={isExpanding}
                    >
                      {isExpanding ? (
                        <span className="flex items-center gap-3">
                          <Loader2 className="w-5 h-5 animate-spin" /> EXPANDING...
                        </span>
                      ) : (
                        <span className="flex items-center gap-3">
                          <ChevronRight className="w-5 h-5" /> GENERATE {estimate.panelCount}-PANEL {format!.shortLabel}
                        </span>
                      )}
                    </RetroButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
