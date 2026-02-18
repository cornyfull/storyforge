import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bookmark,
  Trash2,
  ArrowRight,
  ChevronDown,
  Palette,
  Film,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { getDirectorById } from "./DirectorStyles";
import type { SavedIdea } from "./SavedIdeasStore";

const genreFilters = ["All", "Mystery", "Sci-Fi", "Fantasy", "Drama", "Romance", "Horror", "Comedy"];

interface SavedIdeasProps {
  savedIdeas: SavedIdea[];
  onRemove: (savedId: string) => void;
  onClearAll: () => void;
  onUseIdea: (
    premise: string,
    genre: string,
    directorId: string | null,
    options?: { runtimeMinutes?: number; panelCount?: number }
  ) => void;
}

export function SavedIdeas({ savedIdeas, onRemove, onClearAll, onUseIdea }: SavedIdeasProps) {
  const [search, setSearch] = useState("");
  const [activeGenre, setActiveGenre] = useState("All");
  const [expandedIdea, setExpandedIdea] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filtered = savedIdeas.filter((idea) => {
    const matchSearch =
      !search ||
      idea.title.toLowerCase().includes(search.toLowerCase()) ||
      idea.logline.toLowerCase().includes(search.toLowerCase()) ||
      idea.premise.toLowerCase().includes(search.toLowerCase());
    const matchGenre =
      activeGenre === "All" ||
      idea.genre === activeGenre ||
      idea.sourceGenre === activeGenre;
    return matchSearch && matchGenre;
  });

  const handleUse = useCallback(
    (idea: SavedIdea) => {
      const directorId =
        idea.sourceDirectorId || idea.suggestedDirectorId || null;
      onUseIdea(idea.premise, idea.genre || idea.sourceGenre, directorId);
    },
    [onUseIdea]
  );

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="flex-1">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h1
              className="text-gray-100"
              style={{ fontSize: "1.5rem", fontWeight: 700 }}
            >
              Saved Ideas
            </h1>
            <p
              className="text-gray-400"
              style={{ fontSize: "0.85rem" }}
            >
              {savedIdeas.length} idea{savedIdeas.length !== 1 ? "s" : ""}{" "}
              bookmarked for later
            </p>
          </div>
          {savedIdeas.length > 0 && (
            <div className="relative self-start sm:self-auto">
              {showClearConfirm ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="text-gray-400"
                    style={{ fontSize: "0.78rem" }}
                  >
                    Clear all?
                  </span>
                  <button
                    onClick={() => {
                      onClearAll();
                      setShowClearConfirm(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 cursor-pointer transition-all"
                    style={{ fontSize: "0.78rem", fontWeight: 600 }}
                  >
                    Yes, clear
                  </button>
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="px-3 py-1.5 rounded-lg bg-white/[0.06] text-gray-400 hover:bg-white/[0.1] cursor-pointer transition-all"
                    style={{ fontSize: "0.78rem", fontWeight: 600 }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 cursor-pointer transition-all"
                  style={{ fontSize: "0.78rem", fontWeight: 600 }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear All
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Empty state */}
      {savedIdeas.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-500/10 to-pink-500/10 border border-rose-500/20 flex items-center justify-center mb-5">
            <Bookmark className="w-10 h-10 text-rose-400/40" />
          </div>
          <p
            className="text-gray-400 text-center mb-1"
            style={{ fontWeight: 600, fontSize: "1rem" }}
          >
            No saved ideas yet
          </p>
          <p
            className="text-gray-500 text-center max-w-sm"
            style={{ fontSize: "0.82rem", lineHeight: 1.5 }}
          >
            When you generate ideas, click the bookmark icon to save
            them here for later. Saved ideas persist across sessions.
          </p>
        </div>
      )}

      {savedIdeas.length > 0 && (
        <>
          {/* Search & Filter */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 md:gap-4 mb-6">
            <div className="relative flex-1 w-full max-w-none lg:max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved ideas..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-rose-400/50 focus:ring-2 focus:ring-rose-500/15 transition-all"
                style={{ fontSize: "0.85rem" }}
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {genreFilters.map((genre) => (
                <button
                  key={genre}
                  onClick={() => setActiveGenre(genre)}
                  className={`px-3.5 py-1.5 rounded-full whitespace-nowrap cursor-pointer transition-all ${
                    activeGenre === genre
                      ? "bg-rose-500 text-white"
                      : "bg-white/[0.06] text-gray-400 hover:bg-white/[0.1]"
                  }`}
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: activeGenre === genre ? 700 : 500,
                  }}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Results count */}
          {(search || activeGenre !== "All") && (
            <div className="flex items-center gap-2 mb-4">
              <span
                className="text-gray-500"
                style={{ fontSize: "0.82rem" }}
              >
                {filtered.length} result{filtered.length !== 1 ? "s" : ""}
              </span>
              {(search || activeGenre !== "All") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveGenre("All");
                  }}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.06] text-gray-400 hover:bg-white/[0.1] cursor-pointer transition-all"
                  style={{ fontSize: "0.72rem", fontWeight: 600 }}
                >
                  <X className="w-3 h-3" />
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* Ideas list */}
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((idea) => {
                const isExpanded = expandedIdea === idea.savedId;
                const suggestedDir = idea.suggestedDirectorId
                  ? getDirectorById(idea.suggestedDirectorId)
                  : null;
                const sourceDir = idea.sourceDirectorId
                  ? getDirectorById(idea.sourceDirectorId)
                  : null;

                return (
                  <motion.div
                    key={idea.savedId}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`rounded-2xl border overflow-hidden cursor-pointer transition-all ${
                      isExpanded
                        ? "border-rose-500/30 bg-rose-500/[0.04]"
                        : "border-white/[0.06] bg-[#151520] hover:border-white/[0.12] hover:bg-[#1a1a28]"
                    }`}
                    onClick={() =>
                      setExpandedIdea(isExpanded ? null : idea.savedId)
                    }
                  >
                    {/* Header */}
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center"
                          style={{
                            background: `linear-gradient(135deg, ${
                              suggestedDir?.accentColor || "#F43F5E"
                            }30, ${
                              suggestedDir?.accentColor || "#E11D48"
                            }15)`,
                          }}
                        >
                          <span style={{ fontSize: "1.2rem" }}>
                            {suggestedDir?.portraitEmoji || "💡"}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3
                            className="text-gray-100 mb-0.5"
                            style={{
                              fontWeight: 700,
                              fontSize: "0.95rem",
                            }}
                          >
                            {idea.title}
                          </h3>
                          <p
                            className="text-gray-300"
                            style={{
                              fontSize: "0.82rem",
                              lineHeight: 1.5,
                            }}
                          >
                            {idea.logline}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className="text-gray-600"
                            style={{ fontSize: "0.68rem" }}
                          >
                            {formatDate(idea.savedAt)}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-gray-500 transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        <span
                          className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400"
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 600,
                          }}
                        >
                          {idea.genre}
                        </span>
                        {idea.themes.map((theme, ti) => (
                          <span
                            key={ti}
                            className="px-2 py-0.5 rounded-full bg-white/[0.06] text-gray-400"
                            style={{
                              fontSize: "0.65rem",
                              fontWeight: 500,
                            }}
                          >
                            {theme}
                          </span>
                        ))}
                        {idea.mood && (
                          <span
                            className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400"
                            style={{
                              fontSize: "0.65rem",
                              fontWeight: 500,
                            }}
                          >
                            {idea.mood}
                          </span>
                        )}
                        {sourceDir && (
                          <span
                            className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400"
                            style={{
                              fontSize: "0.65rem",
                              fontWeight: 500,
                            }}
                          >
                            {sourceDir.portraitEmoji} {sourceDir.name}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Expanded */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-0 border-t border-white/[0.04]">
                            {/* Premise */}
                            <div className="mt-3 mb-3">
                              <label
                                className="text-gray-500 block mb-1"
                                style={{
                                  fontSize: "0.68rem",
                                  fontWeight: 600,
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                }}
                              >
                                Premise
                              </label>
                              <p
                                className="text-gray-300"
                                style={{
                                  fontSize: "0.82rem",
                                  lineHeight: 1.6,
                                }}
                              >
                                {idea.premise}
                              </p>
                            </div>

                            {/* Hook question */}
                            {idea.hookQuestion && (
                              <div className="mb-3 p-3 rounded-xl bg-rose-500/[0.06] border border-rose-500/15">
                                <p
                                  className="text-rose-300 italic"
                                  style={{
                                    fontSize: "0.82rem",
                                    lineHeight: 1.5,
                                  }}
                                >
                                  "{idea.hookQuestion}"
                                </p>
                              </div>
                            )}

                            {/* Visual tone */}
                            {idea.visualTone && (
                              <div className="mb-3 flex items-start gap-2">
                                <Palette className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
                                <div>
                                  <span
                                    className="text-gray-500"
                                    style={{
                                      fontSize: "0.68rem",
                                      fontWeight: 600,
                                    }}
                                  >
                                    VISUAL TONE{" "}
                                  </span>
                                  <span
                                    className="text-gray-400"
                                    style={{ fontSize: "0.78rem" }}
                                  >
                                    {idea.visualTone}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Suggested director */}
                            {suggestedDir && (
                              <div className="mb-4 flex items-start gap-2">
                                <Film className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
                                <div>
                                  <span
                                    className="text-gray-500"
                                    style={{
                                      fontSize: "0.68rem",
                                      fontWeight: 600,
                                    }}
                                  >
                                    SUGGESTED DIRECTOR{" "}
                                  </span>
                                  <span
                                    className="text-gray-300"
                                    style={{ fontSize: "0.78rem" }}
                                  >
                                    {suggestedDir.portraitEmoji}{" "}
                                    {suggestedDir.name}
                                  </span>
                                  {idea.suggestedDirectorReason && (
                                    <span
                                      className="text-gray-500 ml-1"
                                      style={{ fontSize: "0.72rem" }}
                                    >
                                      — {idea.suggestedDirectorReason}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Action buttons */}
                            <div className="flex gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemove(idea.savedId);
                                }}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/10 cursor-pointer transition-all"
                                style={{
                                  fontSize: "0.82rem",
                                  fontWeight: 600,
                                }}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Remove
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUse(idea);
                                }}
                                className="flex-1 py-2.5 rounded-xl text-white cursor-pointer transition-all hover:brightness-110 active:translate-y-0.5 flex items-center justify-center gap-2"
                                style={{
                                  fontWeight: 700,
                                  fontSize: "0.85rem",
                                  background: "#58CC02",
                                  boxShadow: "0 3px 0 #46a302",
                                }}
                              >
                                <ArrowRight className="w-4 h-4" />
                                Use This Idea in Storyboard Generator
                              </button>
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

          {/* No results for filter */}
          {filtered.length === 0 && (search || activeGenre !== "All") && (
            <div className="flex flex-col items-center justify-center py-16">
              <Search className="w-12 h-12 text-gray-600 mb-4" />
              <p
                className="text-gray-400"
                style={{ fontWeight: 600 }}
              >
                No saved ideas match your filters.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
