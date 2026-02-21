import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bookmark, Trash2, ArrowRight, Search, ChevronDown, X } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { RetroButton } from "./RetroLayout";
import { useStoryForge, GENRES, type StoryIdea } from "./StoryForgeStore";

export function SavedIdeas({ onUseIdea }: { onUseIdea: (idea: StoryIdea) => void }) {
  const { savedIdeas, removeIdea, clearAllIdeas } = useStoryForge();
  const [search, setSearch] = useState("");
  const [activeGenre, setActiveGenre] = useState("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filtered = savedIdeas.filter(idea => {
    const matchSearch = !search ||
      idea.title.toLowerCase().includes(search.toLowerCase()) ||
      idea.logline.toLowerCase().includes(search.toLowerCase());
    const matchGenre = activeGenre === "ALL" || idea.genre === activeGenre;
    return matchSearch && matchGenre;
  });

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    if (diffMins < 1) return "JUST NOW";
    if (diffMins < 60) return `${diffMins}M AGO`;
    if (diffHours < 24) return `${diffHours}H AGO`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
  };

  const handleRemove = (savedId: string, title: string) => {
    removeIdea(savedId);
    toast.success("IDEA REMOVED", { description: title });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-10 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-5">
          <motion.div
            className="w-14 h-14 border flex items-center justify-center rounded-xl"
            style={{ borderColor: "rgba(88,204,2,0.3)", boxShadow: "0 0 15px rgba(88,204,2,0.1)", background: "rgba(88,204,2,0.05)" }}
            whileHover={{ boxShadow: "0 0 20px rgba(88,204,2,0.15)" }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Bookmark className="w-7 h-7" style={{ color: "#58CC02" }} />
          </motion.div>
          <div>
            <h2 className="tracking-widest" style={{ color: "#58CC02", fontFamily: "'Departure Mono', monospace", fontSize: "1.4rem", textShadow: "0 0 10px rgba(88,204,2,0.2)" }}>
              SAVED IDEAS [{savedIdeas.length}]
            </h2>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "1.1rem", marginTop: "4px" }}>BOOKMARKED CONCEPTS FOR LATER USE</p>
          </div>
        </div>
        {savedIdeas.length > 0 && (
          <div>
            {showClearConfirm ? (
              <div className="flex items-center gap-4">
                <span style={{ color: "#ff666699", fontSize: "1.1rem" }}>CLEAR ALL?</span>
                <RetroButton onClick={() => { clearAllIdeas(); setShowClearConfirm(false); toast.success("ALL IDEAS CLEARED"); }} color="#ff4444" className="!py-2.5 !px-5">
                  YES
                </RetroButton>
                <RetroButton onClick={() => setShowClearConfirm(false)} color="#999" className="!py-2.5 !px-5">
                  NO
                </RetroButton>
              </div>
            ) : (
              <RetroButton onClick={() => setShowClearConfirm(true)} color="#ff444466" className="!py-3">
                <Trash2 className="w-5 h-5 inline mr-2" /> CLEAR ALL
              </RetroButton>
            )}
          </div>
        )}
      </div>

      {/* Empty State */}
      {savedIdeas.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-28"
        >
          <motion.div
            className="w-28 h-28 border flex items-center justify-center mb-8 rounded-2xl"
            style={{ borderColor: "rgba(88,204,2,0.2)", background: "rgba(88,204,2,0.02)" }}
            whileHover={{ borderColor: "rgba(88,204,2,0.3)" }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Bookmark className="w-14 h-14" style={{ color: "rgba(88,204,2,0.4)" }} />
          </motion.div>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "1.25rem", letterSpacing: "0.05em" }}>NO SAVED IDEAS</p>
          <p className="mt-3" style={{ color: "rgba(255,255,255,0.4)", fontSize: "1.15rem", letterSpacing: "0.02em" }}>BOOKMARK IDEAS FROM THE GENERATOR TO SEE THEM HERE</p>
        </motion.div>
      )}

      {savedIdeas.length > 0 && (
        <>
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-9">
            <div className="relative flex-1">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6" style={{ color: "rgba(255,255,255,0.3)" }} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="SEARCH IDEAS..."
                className="w-full pl-14 pr-6 py-4 border rounded-xl bg-transparent outline-none"
                style={{
                  borderColor: "rgba(88,204,2,0.2)",
                  color: "rgba(255,255,255,0.9)",
                  fontFamily: "'Departure Mono', monospace",
                  fontSize: "1.15rem",
                  background: "rgba(88,204,2,0.02)"
                }}
              />
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1 items-center">
              <button
                onClick={() => setActiveGenre("ALL")}
                className="px-5 py-3 border rounded-xl whitespace-nowrap cursor-pointer transition-all"
                style={{
                  borderColor: activeGenre === "ALL" ? "#58CC02" : "rgba(255,255,255,0.1)",
                  color: activeGenre === "ALL" ? "#000" : "rgba(255,255,255,0.6)",
                  background: activeGenre === "ALL" ? "#58CC02" : "rgba(255,255,255,0.02)",
                  fontSize: "1.05rem",
                  fontWeight: activeGenre === "ALL" ? 600 : 400
                }}
              >
                ALL
              </button>
              {GENRES.map(genre => (
                <button
                  key={genre}
                  onClick={() => setActiveGenre(genre)}
                  className="px-5 py-3 border rounded-xl whitespace-nowrap cursor-pointer transition-all"
                  style={{
                    borderColor: activeGenre === genre ? "#58CC02" : "rgba(255,255,255,0.1)",
                    color: activeGenre === genre ? "#000" : "rgba(255,255,255,0.6)",
                    background: activeGenre === genre ? "#58CC02" : "rgba(255,255,255,0.02)",
                    fontSize: "1.05rem",
                    fontWeight: activeGenre === genre ? 600 : 400
                  }}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Results count */}
          {(search || activeGenre !== "ALL") && (
            <div className="flex items-center gap-4 mb-6">
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "1.1rem", letterSpacing: "0.05em" }}>
                {filtered.length} RESULT{filtered.length !== 1 ? "S" : ""}
              </span>
              <button
                onClick={() => { setSearch(""); setActiveGenre("ALL"); }}
                className="flex items-center gap-2 px-5 py-2 border rounded-lg cursor-pointer hover:bg-white/5 transition-colors"
                style={{ borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)", fontSize: "1.05rem", background: "rgba(255,255,255,0.02)" }}
              >
                <X className="w-4 h-4" /> CLEAR
              </button>
            </div>
          )}

          {/* Ideas List */}
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filtered.map(idea => {
                const isExpanded = expandedId === idea.savedId;
                return (
                  <motion.div
                    key={idea.savedId}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="border rounded-xl cursor-pointer transition-all"
                    style={{
                      borderColor: isExpanded ? "rgba(88,204,2,0.4)" : "rgba(88,204,2,0.15)",
                      background: isExpanded ? "rgba(88,204,2,0.03)" : "rgba(255,255,255,0.01)",
                    }}
                    onClick={() => setExpandedId(isExpanded ? null : idea.savedId)}
                  >
                    {/* Header row */}
                    <div className="p-6 flex items-start gap-5">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-4 mb-2.5">
                          <span style={{ color: "#58CC02", fontSize: "1.2rem", textShadow: "0 0 8px rgba(88,204,2,0.2)", fontWeight: 500 }}>{idea.title}</span>
                          <span className="px-3 py-1 rounded-md" style={{ color: "rgba(255,255,255,0.8)", background: "rgba(255,255,255,0.08)", fontSize: "0.9rem", letterSpacing: "0.05em" }}>
                            {idea.genre}
                          </span>
                        </div>
                        <p className="truncate" style={{ color: "rgba(255,255,255,0.6)", fontSize: "1.1rem", fontWeight: 300 }}>{idea.logline}</p>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.95rem", letterSpacing: "0.05em" }}>{formatDate(idea.savedAt)}</span>
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown className="w-6 h-6" style={{ color: "rgba(255,255,255,0.4)" }} />
                        </motion.div>
                      </div>
                    </div>

                    {/* Expanded Content */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-6 border-t" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                            <div className="mt-6 mb-6">
                              <div className="mb-2.5 tracking-widest" style={{ color: "rgba(88,204,2,0.6)", fontSize: "0.9rem", letterSpacing: "0.1em" }}>PREMISE</div>
                              <p style={{ color: "rgba(255,255,255,0.8)", lineHeight: 1.8, fontSize: "1.1rem", fontWeight: 300 }}>{idea.premise}</p>
                            </div>

                            {idea.hookQuestion && (
                              <motion.div
                                className="border rounded-xl px-5 py-4 mb-6 relative overflow-hidden"
                                style={{ borderColor: "rgba(88,204,2,0.15)", background: "rgba(88,204,2,0.02)" }}
                                animate={{ borderColor: ["rgba(88,204,2,0.1)", "rgba(88,204,2,0.25)", "rgba(88,204,2,0.1)"] }}
                                transition={{ duration: 4, repeat: Infinity }}
                              >
                                <p className="italic relative z-10" style={{ color: "rgba(255,255,255,0.85)", fontSize: "1.1rem", fontWeight: 300 }}>"{idea.hookQuestion}"</p>
                              </motion.div>
                            )}

                            <div className="flex items-center gap-4 mb-6">
                              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.95rem", letterSpacing: "0.05em" }}>VISUAL TONE:</span>
                              <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "1.05rem" }}>{idea.visualTone}</span>
                            </div>

                            <div className="flex gap-4 mt-6" onClick={e => e.stopPropagation()}>
                              <RetroButton onClick={() => handleRemove(idea.savedId, idea.title)} color="#ff4444" className="!py-3">
                                <Trash2 className="w-5 h-5 inline mr-2" /> REMOVE
                              </RetroButton>
                              <RetroButton onClick={() => onUseIdea(idea)} color="#58CC02" variant="filled" className="!py-3 flex-1">
                                <ArrowRight className="w-5 h-5 inline mr-2" /> USE IN STORYBOARD
                              </RetroButton>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
