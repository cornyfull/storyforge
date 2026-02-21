// CustomDirectorModal.tsx
// Figtron-styled modal for creating AI-generated custom director profiles.
// Uses the retro CRT terminal aesthetic with RetroPanel + RetroButton.

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Loader2, Sparkles, UserPlus, Film } from "lucide-react";
import { toast } from "sonner";
import { RetroPanel, RetroButton } from "./RetroLayout";
import { createCustomDirector } from "./CustomDirectorService";
import { useCustomDirectors } from "./CustomDirectorStore";
import type { RichDirectorProfile } from "./CustomDirectorService";

interface CustomDirectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (directorName: string) => void;
}

export function CustomDirectorModal({
  isOpen,
  onClose,
  onSelect,
}: CustomDirectorModalProps) {
  const [name, setName] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [preview, setPreview] = useState<RichDirectorProfile | null>(null);
  const { directors, addDirector, removeDirector } = useCustomDirectors();

  const handleGenerate = async () => {
    if (!name.trim()) return;
    setIsGenerating(true);
    setPreview(null);
    try {
      const profile = await createCustomDirector(name.trim());
      setPreview(profile);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast.error("GENERATION FAILED", { description: msg });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!preview) return;
    addDirector(preview);
    onSelect?.(preview.name.toUpperCase());
    toast.success("DIRECTOR ADDED", {
      description: `${preview.name} is now in your director library`,
    });
    setPreview(null);
    setName("");
    onClose();
  };

  const handleRetry = () => {
    setPreview(null);
  };

  const handleClose = () => {
    if (!isGenerating) {
      setPreview(null);
      setName("");
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(4px)" }}
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-lg overflow-hidden"
            style={{ fontFamily: "'Departure Mono', monospace" }}
          >
            <RetroPanel title="ADD CUSTOM DIRECTOR" color="#ff8800">
              {/* Close button */}
              <button
                onClick={handleClose}
                disabled={isGenerating}
                className="absolute top-4 right-4 p-1.5 transition-colors"
                style={{ color: "#ff880066" }}
              >
                <X className="w-5 h-5" />
              </button>

              {!preview ? (
                /* ── Input Phase ── */
                <div className="space-y-5">
                  <div>
                    <label
                      className="block mb-2 tracking-widest"
                      style={{ color: "#ff880088", fontSize: "0.9rem" }}
                    >
                      DIRECTOR NAME
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && !isGenerating && handleGenerate()}
                      placeholder="E.G. GEORGE MILLER, KATHRYN BIGELOW..."
                      disabled={isGenerating}
                      autoFocus
                      className="w-full px-4 py-3 bg-transparent border outline-none transition-colors"
                      style={{
                        borderColor: "#ff880055",
                        color: "#ffcc88",
                        fontSize: "1rem",
                        caretColor: "#ff8800",
                      }}
                    />
                  </div>

                  {/* Info box */}
                  <div
                    className="px-4 py-3 border"
                    style={{
                      borderColor: "#ff880022",
                      background: "rgba(255,136,0,0.04)",
                      color: "#ff880088",
                      fontSize: "0.9rem",
                      lineHeight: 1.6,
                    }}
                  >
                    <Sparkles
                      className="inline w-3.5 h-3.5 mr-2"
                      style={{ color: "#ff8800" }}
                    />
                    AI will research their filmography, visual style, and technical
                    signatures to build a custom lens profile.
                  </div>

                  <RetroButton
                    onClick={handleGenerate}
                    disabled={!name.trim() || isGenerating}
                    color="#ff8800"
                    variant="filled"
                    className="w-full !py-3.5"
                  >
                    {isGenerating ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        ANALYZING {name.toUpperCase()}...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Film className="w-4 h-4" />
                        ANALYZE &amp; CREATE PROFILE
                      </span>
                    )}
                  </RetroButton>

                  {/* Existing custom directors */}
                  {directors.length > 0 && (
                    <div>
                      <p
                        className="tracking-widest mb-3"
                        style={{ color: "#ff880066", fontSize: "0.85rem" }}
                      >
                        YOUR CUSTOM DIRECTORS
                      </p>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {directors.map((d) => (
                          <div
                            key={d.id}
                            className="flex items-center justify-between px-3 py-2 border"
                            style={{
                              borderColor: `${d.color || "#ff8800"}33`,
                              background: `${d.color || "#ff8800"}08`,
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <span style={{ fontSize: "1.1rem" }}>
                                {d.portraitEmoji || "🎬"}
                              </span>
                              <div>
                                <span
                                  style={{
                                    color: d.color || "#ff8800",
                                    fontSize: "0.9rem",
                                  }}
                                >
                                  {d.name.toUpperCase()}
                                </span>
                                <p
                                  style={{
                                    color: "#ffffff44",
                                    fontSize: "0.75rem",
                                    marginTop: 2,
                                  }}
                                >
                                  {(d.signature || d.knownFor || "").slice(0, 50)}
                                  {(d.signature || d.knownFor || "").length > 50 ? "…" : ""}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => removeDirector(d.id)}
                              className="p-1 transition-colors"
                              style={{ color: "#ff444455" }}
                              title="Remove director"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* ── Preview Phase ── */
                <div className="space-y-5">
                  {/* Director card */}
                  <div
                    className="flex items-start gap-4 p-4 border"
                    style={{
                      borderColor: `${preview.color}44`,
                      background: `${preview.color}08`,
                    }}
                  >
                    <div
                      className="flex-shrink-0 w-12 h-12 flex items-center justify-center border"
                      style={{
                        borderColor: `${preview.color}66`,
                        fontSize: "1.6rem",
                      }}
                    >
                      {preview.portraitEmoji || "🎬"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className="tracking-widest"
                        style={{ color: preview.color, fontSize: "1.05rem" }}
                      >
                        {preview.name.toUpperCase()}
                      </p>
                      <p style={{ color: "#ffffff88", fontSize: "0.85rem", marginTop: 2 }}>
                        {preview.nationality} · {preview.era}
                      </p>
                      <p
                        style={{
                          color: "#ffffff66",
                          fontSize: "0.85rem",
                          marginTop: 6,
                          lineHeight: 1.5,
                        }}
                      >
                        {preview.knownFor}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {(preview.bestGenres || []).slice(0, 3).map((g) => (
                          <span
                            key={g}
                            className="px-2 py-0.5"
                            style={{
                              color: `${preview.color}cc`,
                              background: `${preview.color}15`,
                              fontSize: "0.78rem",
                            }}
                          >
                            {g.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Pacing quote */}
                  <div
                    className="px-4 py-3 border-l-2"
                    style={{ borderColor: `${preview.color}55`, color: "#ffffff55", fontSize: "0.88rem", lineHeight: 1.6 }}
                  >
                    <span className="italic">
                      "{(preview.pacingNotes || "").slice(0, 150)}
                      {(preview.pacingNotes || "").length > 150 ? "…" : ""}"
                    </span>
                  </div>

                  {/* Visual trademarks */}
                  <div>
                    <p
                      className="tracking-widest mb-2"
                      style={{ color: "#ff880066", fontSize: "0.8rem" }}
                    >
                      VISUAL SIGNATURES
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(preview.visualTrademarks || preview.signatureShots || [])
                        .slice(0, 4)
                        .map((t) => (
                          <span
                            key={t}
                            className="px-2.5 py-1"
                            style={{
                              color: "#88ffbbaa",
                              background: "rgba(0,255,0,0.05)",
                              fontSize: "0.8rem",
                            }}
                          >
                            {t}
                          </span>
                        ))}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-3 pt-1">
                    <RetroButton
                      onClick={handleRetry}
                      color="#666666"
                      className="flex-1 !py-3"
                    >
                      RETRY
                    </RetroButton>
                    <RetroButton
                      onClick={handleSave}
                      color="#00ff88"
                      variant="filled"
                      className="flex-[2] !py-3"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <UserPlus className="w-4 h-4" />
                        USE THIS STYLE
                      </span>
                    </RetroButton>
                  </div>
                </div>
              )}
            </RetroPanel>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
