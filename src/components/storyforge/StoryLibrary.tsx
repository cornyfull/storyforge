import {
  Brain,
  Eye,
  Skull,
  Zap,
  AlertTriangle,
  Globe,
  Sparkles,
  Layers,
  Library,
  ChevronDown,
  Search,
  Filter,
  X,
  BookmarkCheck,
  Bookmark,
  ArrowRight,
  Copy,
  Check,
  Image,
  Wand2,
  Leaf,
  Clock,
  Moon,
  Flame,
  Home,
  Cpu,
  Pickaxe,
  Ear,
  Dna,
  Telescope,
  Swords,
  Cloud,
  KeyRound,
  GitBranch,
  Heart,
  Footprints,
  Film,
  CircuitBoard,
  TreePine,
  DoorOpen,
  Plus,
  User,
  Trash2,
  Infinity as InfinityIcon,
  RefreshCw,
} from "lucide-react";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner@2.0.3";
import {
  STORY_COLLECTIONS,
  INFLUENCES,
  INTENSITY_LABELS,
  type LibraryStory,
  type StoryCollection,
  filterLibraryStories,
  getLibraryStoryCount,
  registerExpansionCollections,
  loadUserStories,
  saveUserStory,
  removeUserStory,
} from "./StoryLibraryData";
import { EXPANSION_COLLECTIONS } from "./StoryLibraryDataExpansion";
import { EXPANSION_COLLECTIONS_2 } from "./StoryLibraryDataExpansion2";
import { EXPANSION_COLLECTIONS_3 } from "./StoryLibraryDataExpansion3";
import { getStoryPrompts, generateNBProPrompt, generateMJPrompt } from "./StoryPrompts";
import { useStoryForge, type StoryIdea } from "./StoryForgeStore";
import { GENRES, DIRECTOR_STYLES } from "./StoryForgeStore";
import { RetroButton } from "./RetroLayout";
import { AmbientVisualizer } from "./AmbientVisualizer";
import { getInfiniteVaultSeeds, regenerateVault, getTotalPossibleCombinations, type GeneratedSeed } from "./StoryTemplateEngine";

const ALL_COLLECTIONS = [...STORY_COLLECTIONS, ...EXPANSION_COLLECTIONS, ...EXPANSION_COLLECTIONS_2, ...EXPANSION_COLLECTIONS_3];

// Register expansions so filter/count helpers work
registerExpansionCollections([...EXPANSION_COLLECTIONS, ...EXPANSION_COLLECTIONS_2, ...EXPANSION_COLLECTIONS_3]);

const COLLECTION_ICONS: Record<string, typeof Brain> = {
  psychological: Brain,
  surreal: Eye,
  existential: Skull,
  cyberpunk: Zap,
  body_horror: AlertTriangle,
  social: Globe,
  cosmic: Sparkles,
  multiverse: Layers,
  // Expansion 1
  ecological: Leaf,
  temporal: Clock,
  noir: Moon,
  fairytale: Flame,
  intimate: Home,
  machines: Cpu,
  deeptime: Pickaxe,
  sensory: Ear,
  // Expansion 2
  posthuman: Dna,
  cosmic_mythos: Telescope,
  resistance: Swords,
  dream_architecture: Cloud,
  forbidden: KeyRound,
  parallel: GitBranch,
  love_extremis: Heart,
  last_kind: Footprints,
  // Expansion 3 — Studio DNA
  a24_dread: Film,
  a24_absurd: Sparkles,
  neon_class: CircuitBoard,
  neon_body: Flame,
  ghibli_nature: TreePine,
  ghibli_threshold: DoorOpen,
};

// Intensity bar visualization
function IntensityBar({ level, size = "md" }: { level: number; size?: "sm" | "md" }) {
  const colors = ["#44ff44", "#aaff00", "#ffcc00", "#ff6600", "#ff0044"];
  const h = size === "sm" ? 6 : 10;
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: 5 }, (_, i) => (
        <motion.div
          key={i}
          style={{
            width: size === "sm" ? 12 : 18,
            height: h,
            background: i < level ? colors[level - 1] : "rgba(255,255,255,0.06)",
            boxShadow: i < level ? `0 0 6px ${colors[level - 1]}44` : "none",
          }}
          animate={i < level ? { opacity: [0.7, 1, 0.7] } : {}}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
      {size === "md" && (
        <span className="ml-2" style={{ color: colors[level - 1], fontSize: "0.95rem" }}>
          {INTENSITY_LABELS[level]}
        </span>
      )}
    </div>
  );
}

// Influence tag pill
function InfluenceTag({ influenceId, small = false }: { influenceId: string; small?: boolean }) {
  const inf = INFLUENCES.find(i => i.id === influenceId);
  if (!inf) return null;
  return (
    <span
      className={small ? "px-2 py-0.5" : "px-3 py-1"}
      style={{
        color: inf.color,
        background: `${inf.color}15`,
        border: `1px solid ${inf.color}33`,
        fontSize: small ? "0.85rem" : "0.95rem",
        whiteSpace: "nowrap",
      }}
    >
      {inf.label}
    </span>
  );
}

// Collection header card
function CollectionCard({
  collection,
  isActive,
  onClick,
  count,
}: {
  collection: StoryCollection;
  isActive: boolean;
  onClick: () => void;
  count: number;
}) {
  const Icon = COLLECTION_ICONS[collection.id] || Library;
  return (
    <motion.button
      onClick={onClick}
      className="border cursor-pointer text-left transition-all w-full"
      style={{
        borderColor: isActive ? `${collection.color}88` : `${collection.color}22`,
        background: isActive
          ? `linear-gradient(135deg, ${collection.color}18 0%, transparent 100%)`
          : `${collection.color}05`,
        boxShadow: isActive ? `0 0 20px ${collection.color}22, inset 0 0 20px ${collection.color}08` : "none",
      }}
      whileHover={{
        borderColor: `${collection.color}66`,
        boxShadow: `0 0 15px ${collection.color}15`,
      }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-center gap-3 mb-2">
          <motion.div
            animate={isActive ? { opacity: [0.6, 1, 0.6] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Icon className="w-5 h-5" style={{ color: collection.color }} />
          </motion.div>
          <span
            className="tracking-wider truncate"
            style={{
              color: isActive ? collection.color : `${collection.color}bb`,
              fontSize: "1rem",
              textShadow: isActive ? `0 0 10px ${collection.color}33` : "none",
            }}
          >
            {collection.name}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span style={{ color: `${collection.color}55`, fontSize: "0.85rem" }}>
            {collection.tagline}
          </span>
          <span
            className="px-2 py-0.5"
            style={{
              color: isActive ? collection.color : `${collection.color}77`,
              background: isActive ? `${collection.color}20` : `${collection.color}0a`,
              fontSize: "0.9rem",
            }}
          >
            {count}
          </span>
        </div>
      </div>
    </motion.button>
  );
}

// Story card (collapsed & expanded)
function StoryCard({
  story,
  onSave,
  onUse,
  isSaved,
  index,
}: {
  story: LibraryStory;
  onSave: () => void;
  onUse: () => void;
  isSaved: boolean;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const [copiedMj, setCopiedMj] = useState(false);
  const [copiedNb, setCopiedNb] = useState(false);
  const collection = ALL_COLLECTIONS.find(c => c.id === story.collectionId);
  const color = collection?.color || "#00ff00";
  const bakedPrompts = getStoryPrompts(story.id);
  // Fallback: generate prompts dynamically for expansion stories
  const prompts = bakedPrompts || {
    mjPrompt: generateMJPrompt(story),
    nbProPrompt: generateNBProPrompt(story),
  };

  const copyPrompt = (text: string, type: "mj" | "nb") => {
    navigator.clipboard.writeText(text).then(() => {
      if (type === "mj") {
        setCopiedMj(true);
        setTimeout(() => setCopiedMj(false), 2000);
        toast.success("MJ PROMPT COPIED", { description: story.title });
      } else {
        setCopiedNb(true);
        setTimeout(() => setCopiedNb(false), 2000);
        toast.success("NB PRO PROMPT COPIED", { description: story.title });
      }
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      className="border transition-all"
      style={{
        borderColor: expanded ? `${color}55` : `${color}22`,
        background: expanded
          ? `linear-gradient(180deg, ${color}08 0%, transparent 100%)`
          : `${color}03`,
      }}
    >
      {/* Header */}
      <div
        className="p-5 sm:p-6 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-4">
          <div className="flex-1 min-w-0">
            {/* Title row */}
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <span
                className="tracking-wide"
                style={{
                  color,
                  fontSize: "1.15rem",
                  textShadow: `0 0 8px ${color}22`,
                }}
              >
                {story.title}
              </span>
              <span
                className="px-2.5 py-0.5"
                style={{
                  color: "#ff00ffbb",
                  background: "rgba(255,0,255,0.08)",
                  fontSize: "0.9rem",
                }}
              >
                {story.genre}
              </span>
              <span
                className="px-2.5 py-0.5"
                style={{
                  color: `${color}88`,
                  background: `${color}0a`,
                  fontSize: "0.9rem",
                  border: `1px solid ${color}15`,
                }}
              >
                {story.subGenre}
              </span>
            </div>

            {/* Logline */}
            <p
              className={expanded ? "" : "line-clamp-2"}
              style={{ color: "#88ffbbcc", lineHeight: 1.8, fontSize: "1.1rem" }}
            >
              {story.logline}
            </p>

            {/* Meta row */}
            <div className="flex items-center gap-4 mt-3 flex-wrap">
              <IntensityBar level={story.intensity} size="sm" />
              <div className="flex gap-1.5">
                {story.influences.map(inf => (
                  <InfluenceTag key={inf} influenceId={inf} small />
                ))}
              </div>
            </div>
          </div>

          {/* Expand chevron */}
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="shrink-0 mt-1"
          >
            <ChevronDown className="w-5 h-5" style={{ color: `${color}55` }} />
          </motion.div>
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div
              className="px-5 sm:px-6 pb-6 border-t"
              style={{ borderColor: `${color}15` }}
            >
              {/* Premise */}
              <div className="mt-5 mb-6">
                <div className="mb-2 tracking-widest" style={{ color: "#ffdd66bb", fontSize: "1rem" }}>
                  PREMISE
                </div>
                <p style={{ color: "#88ffbbdd", lineHeight: 2, fontSize: "1.1rem" }}>
                  {story.premise}
                </p>
              </div>

              {/* Visual Tone */}
              <div className="mb-6">
                <div className="mb-2 tracking-widest" style={{ color: "#ffdd66bb", fontSize: "1rem" }}>
                  VISUAL TONE
                </div>
                <p style={{ color: "#88ccffcc", lineHeight: 1.8, fontSize: "1.05rem" }}>
                  {story.visualTone}
                </p>
              </div>

              {/* Mood & Director */}
              <div className="flex flex-wrap gap-6 mb-6">
                <div>
                  <span style={{ color: "#66ffaa66", fontSize: "0.95rem" }}>MOOD: </span>
                  <span style={{ color: "#88ffbbcc", fontSize: "1.05rem" }}>{story.mood}</span>
                </div>
                <div>
                  <span style={{ color: "#66ffaa66", fontSize: "0.95rem" }}>DIRECTOR: </span>
                  <span
                    className="px-3 py-1"
                    style={{
                      borderColor: "#ff880055",
                      color: "#ff8800",
                      fontSize: "1rem",
                      border: "1px solid #ff880044",
                      textShadow: "0 0 6px rgba(255,136,0,0.2)",
                    }}
                  >
                    {story.suggestedDirector}
                  </span>
                </div>
              </div>

              {/* Hook Question */}
              <motion.div
                className="border px-5 py-4 mb-6"
                style={{ borderColor: `${color}22`, background: `${color}05` }}
                animate={{ borderColor: [`${color}15`, `${color}33`, `${color}15`] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <p className="italic" style={{ color: "#ff88cccc", fontSize: "1.1rem", lineHeight: 1.7 }}>
                  "{story.hookQuestion}"
                </p>
              </motion.div>

              {/* Themes */}
              <div className="flex items-center gap-2 flex-wrap mb-6">
                <span style={{ color: "#66ffaa55", fontSize: "0.95rem" }}>THEMES:</span>
                {story.themes.map(theme => (
                  <span
                    key={theme}
                    className="px-3 py-1"
                    style={{
                      color: "#66ffaa99",
                      background: "rgba(0,255,0,0.04)",
                      fontSize: "0.95rem",
                    }}
                  >
                    {theme.toUpperCase()}
                  </span>
                ))}
              </div>

              {/* Intensity */}
              <div className="flex items-center gap-4 mb-6">
                <span style={{ color: "#66ffaa55", fontSize: "0.95rem" }}>INTENSITY:</span>
                <IntensityBar level={story.intensity} />
              </div>

              {/* AI Art Prompts */}
              {prompts && (
                <div className="mb-6 space-y-4">
                  {/* MJ Prompt */}
                  <div
                    className="border"
                    style={{
                      borderColor: "#00ccff33",
                      background: "linear-gradient(135deg, rgba(0,204,255,0.04) 0%, transparent 100%)",
                    }}
                  >
                    <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: "#00ccff15" }}>
                      <div className="flex items-center gap-3">
                        <Image className="w-4 h-4" style={{ color: "#00ccff" }} />
                        <span className="tracking-widest" style={{ color: "#00ccffcc", fontSize: "0.95rem" }}>
                          MIDJOURNEY PROMPT
                        </span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); copyPrompt(prompts.mjPrompt, "mj"); }}
                        className="flex items-center gap-2 px-3 py-1.5 border cursor-pointer transition-all"
                        style={{
                          borderColor: copiedMj ? "#44ff4466" : "#00ccff33",
                          color: copiedMj ? "#44ff44" : "#00ccffaa",
                          background: copiedMj ? "rgba(68,255,68,0.08)" : "transparent",
                          fontSize: "0.85rem",
                        }}
                      >
                        {copiedMj ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedMj ? "COPIED" : "COPY"}
                      </button>
                    </div>
                    <div className="px-5 py-4">
                      <p
                        className="select-all"
                        style={{
                          color: "#88ccffcc",
                          lineHeight: 1.9,
                          fontSize: "0.95rem",
                          wordBreak: "break-word",
                        }}
                      >
                        {prompts.mjPrompt}
                      </p>
                    </div>
                  </div>

                  {/* NB Pro Prompt */}
                  <div
                    className="border"
                    style={{
                      borderColor: "#ff880033",
                      background: "linear-gradient(135deg, rgba(255,136,0,0.04) 0%, transparent 100%)",
                    }}
                  >
                    <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: "#ff880015" }}>
                      <div className="flex items-center gap-3">
                        <Wand2 className="w-4 h-4" style={{ color: "#ff8800" }} />
                        <span className="tracking-widest" style={{ color: "#ff8800cc", fontSize: "0.95rem" }}>
                          NANO BANANA PRO PROMPT
                        </span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); copyPrompt(prompts.nbProPrompt, "nb"); }}
                        className="flex items-center gap-2 px-3 py-1.5 border cursor-pointer transition-all"
                        style={{
                          borderColor: copiedNb ? "#44ff4466" : "#ff880033",
                          color: copiedNb ? "#44ff44" : "#ff8800aa",
                          background: copiedNb ? "rgba(68,255,68,0.08)" : "transparent",
                          fontSize: "0.85rem",
                        }}
                      >
                        {copiedNb ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedNb ? "COPIED" : "COPY"}
                      </button>
                    </div>
                    <div className="px-5 py-4">
                      <p
                        className="select-all"
                        style={{
                          color: "#ffbb66cc",
                          lineHeight: 1.9,
                          fontSize: "0.95rem",
                          wordBreak: "break-word",
                        }}
                      >
                        {prompts.nbProPrompt}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-4" onClick={e => e.stopPropagation()}>
                <RetroButton
                  onClick={onSave}
                  color={isSaved ? "#ff00ff" : "#ffdd66"}
                  className="!py-3"
                >
                  {isSaved ? (
                    <><BookmarkCheck className="w-5 h-5 inline mr-2" /> SAVED</>
                  ) : (
                    <><Bookmark className="w-5 h-5 inline mr-2" /> SAVE IDEA</>
                  )}
                </RetroButton>
                <RetroButton
                  onClick={onUse}
                  color="#00ff00"
                  variant="filled"
                  className="!py-3 flex-1"
                >
                  <ArrowRight className="w-5 h-5 inline mr-2" /> USE IN STORYBOARD
                </RetroButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Add Idea Modal ──────────────────────────────────────────────────────────

function AddIdeaModal({ onClose, onAdd }: { onClose: () => void; onAdd: (story: LibraryStory) => void }) {
  const [title, setTitle] = useState("");
  const [logline, setLogline] = useState("");
  const [premise, setPremise] = useState("");
  const [genre, setGenre] = useState(GENRES[0]);
  const [mood, setMood] = useState("");
  const [visualTone, setVisualTone] = useState("");
  const [themes, setThemes] = useState("");
  const [hookQuestion, setHookQuestion] = useState("");
  const [director, setDirector] = useState(DIRECTOR_STYLES[0]);
  const [intensity, setIntensity] = useState(2);

  const canSubmit = title.trim() && logline.trim();

  const handleSubmit = () => {
    if (!canSubmit) return;
    const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const story: LibraryStory = {
      id,
      title: title.trim().toUpperCase(),
      logline: logline.trim(),
      premise: premise.trim() || logline.trim(),
      genre: genre,
      mood: mood.trim() || "Unspecified",
      visualTone: visualTone.trim() || "Cinematic, atmospheric",
      themes: themes.split(",").map(t => t.trim()).filter(Boolean),
      hookQuestion: hookQuestion.trim() || `What if ${logline.trim().toLowerCase()}`,
      suggestedDirector: director,
      intensity,
      influences: [],
      subGenre: "USER IDEA",
      collectionId: "user_vault",
    };
    onAdd(story);
  };

  const inputStyle = {
    borderColor: "#ffaa0033",
    color: "#88ffbb",
    fontFamily: "'Departure Mono', monospace",
    fontSize: "1.05rem",
  };

  const labelStyle = { color: "#ffaa00bb", fontSize: "0.9rem" };

  return (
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
        className="w-full max-w-2xl border max-h-[90vh] overflow-y-auto"
        style={{ background: "#080c08", borderColor: "#ffaa0044", boxShadow: "0 0 40px rgba(255,170,0,0.08)" }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-7 py-5 border-b" style={{ borderColor: "#ffaa0022" }}>
          <div className="flex items-center gap-4">
            <Plus className="w-6 h-6" style={{ color: "#ffaa00" }} />
            <h3 className="tracking-widest" style={{ color: "#ffaa00", fontFamily: "'Departure Mono', monospace", fontSize: "1.15rem" }}>
              ADD IDEA TO LIBRARY
            </h3>
          </div>
          <button onClick={onClose} className="p-2 cursor-pointer hover:opacity-70" style={{ color: "#666" }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-7 py-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block mb-2 tracking-widest" style={labelStyle}>TITLE *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="YOUR STORY TITLE"
              className="w-full px-5 py-3.5 border bg-transparent outline-none"
              style={inputStyle}
              autoFocus
            />
          </div>

          {/* Logline */}
          <div>
            <label className="block mb-2 tracking-widest" style={labelStyle}>LOGLINE *</label>
            <textarea
              value={logline}
              onChange={e => setLogline(e.target.value)}
              placeholder="ONE-SENTENCE HOOK..."
              className="w-full px-5 py-3.5 border bg-transparent outline-none resize-none"
              style={{ ...inputStyle, lineHeight: 1.8 }}
              rows={2}
            />
          </div>

          {/* Premise */}
          <div>
            <label className="block mb-2 tracking-widest" style={labelStyle}>PREMISE</label>
            <textarea
              value={premise}
              onChange={e => setPremise(e.target.value)}
              placeholder="EXPAND THE STORY... (OPTIONAL)"
              className="w-full px-5 py-3.5 border bg-transparent outline-none resize-none"
              style={{ ...inputStyle, lineHeight: 1.8 }}
              rows={4}
            />
          </div>

          {/* Genre + Director */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block mb-2 tracking-widest" style={labelStyle}>GENRE</label>
              <select
                value={genre}
                onChange={e => setGenre(e.target.value)}
                className="w-full px-5 py-3.5 border bg-transparent outline-none cursor-pointer"
                style={{ ...inputStyle, background: "#080c08" }}
              >
                {GENRES.map(g => <option key={g} value={g} style={{ background: "#0a0f0a" }}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block mb-2 tracking-widest" style={labelStyle}>DIRECTOR LENS</label>
              <select
                value={director}
                onChange={e => setDirector(e.target.value)}
                className="w-full px-5 py-3.5 border bg-transparent outline-none cursor-pointer"
                style={{ ...inputStyle, background: "#080c08" }}
              >
                {DIRECTOR_STYLES.map(d => <option key={d} value={d} style={{ background: "#0a0f0a" }}>{d}</option>)}
              </select>
            </div>
          </div>

          {/* Mood + Visual Tone */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block mb-2 tracking-widest" style={labelStyle}>MOOD</label>
              <input
                type="text"
                value={mood}
                onChange={e => setMood(e.target.value)}
                placeholder="E.G. EERIE, CONTEMPLATIVE"
                className="w-full px-5 py-3.5 border bg-transparent outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block mb-2 tracking-widest" style={labelStyle}>VISUAL TONE</label>
              <input
                type="text"
                value={visualTone}
                onChange={e => setVisualTone(e.target.value)}
                placeholder="E.G. COLD BLUE, NEON NOIR"
                className="w-full px-5 py-3.5 border bg-transparent outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Themes + Hook */}
          <div>
            <label className="block mb-2 tracking-widest" style={labelStyle}>THEMES (COMMA-SEPARATED)</label>
            <input
              type="text"
              value={themes}
              onChange={e => setThemes(e.target.value)}
              placeholder="ISOLATION, MEMORY, TRANSFORMATION"
              className="w-full px-5 py-3.5 border bg-transparent outline-none"
              style={inputStyle}
            />
          </div>
          <div>
            <label className="block mb-2 tracking-widest" style={labelStyle}>HOOK QUESTION</label>
            <input
              type="text"
              value={hookQuestion}
              onChange={e => setHookQuestion(e.target.value)}
              placeholder="WHAT IF...?"
              className="w-full px-5 py-3.5 border bg-transparent outline-none"
              style={inputStyle}
            />
          </div>

          {/* Intensity */}
          <div>
            <label className="block mb-2 tracking-widest" style={labelStyle}>INTENSITY: {INTENSITY_LABELS[intensity]}</label>
            <input
              type="range"
              min={1}
              max={5}
              value={intensity}
              onChange={e => setIntensity(parseInt(e.target.value))}
              className="w-full"
              style={{ accentColor: "#ffaa00" }}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-2">
            <RetroButton onClick={onClose} color="#999" className="!py-3.5 flex-1">
              CANCEL
            </RetroButton>
            <RetroButton
              onClick={handleSubmit}
              color="#ffaa00"
              variant="filled"
              className="!py-3.5 flex-[2]"
              disabled={!canSubmit}
            >
              <Plus className="w-5 h-5 inline mr-2" /> ADD TO LIBRARY
            </RetroButton>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function StoryLibrary({ onUseIdea }: { onUseIdea: (idea: StoryIdea) => void }) {
  const { saveIdea, isIdeaSaved } = useStoryForge();
  const [activeCollection, setActiveCollection] = useState("ALL");
  const [activeInfluence, setActiveInfluence] = useState("");
  const [search, setSearch] = useState("");
  const [intensityFilter, setIntensityFilter] = useState<[number, number]>([1, 5]);
  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [userStories, setUserStories] = useState<LibraryStory[]>(() => loadUserStories());
  const [showInfiniteVault, setShowInfiniteVault] = useState(false);
  const [generatedSeeds, setGeneratedSeeds] = useState<GeneratedSeed[]>(() => getInfiniteVaultSeeds(30));

  const totalCount = getLibraryStoryCount() + userStories.length;

  const filtered = useMemo(() => {
    return filterLibraryStories({
      collection: activeCollection === "ALL" ? undefined : activeCollection,
      influence: activeInfluence || undefined,
      minIntensity: intensityFilter[0],
      maxIntensity: intensityFilter[1],
      search: search || undefined,
    });
  }, [activeCollection, activeInfluence, search, intensityFilter]);

  const handleSave = (story: LibraryStory) => {
    if (isIdeaSaved(story.title)) {
      toast.info("ALREADY SAVED", { description: story.title });
      return;
    }
    const idea: StoryIdea = {
      title: story.title,
      logline: story.logline,
      premise: story.premise,
      genre: story.genre,
      mood: story.mood,
      visualTone: story.visualTone,
      themes: story.themes,
      hookQuestion: story.hookQuestion,
      suggestedDirector: story.suggestedDirector,
    };
    saveIdea(idea);
    toast.success("IDEA SAVED TO COLLECTION", { description: story.title });
  };

  const handleUse = (story: LibraryStory) => {
    const idea: StoryIdea = {
      title: story.title,
      logline: story.logline,
      premise: story.premise,
      genre: story.genre,
      mood: story.mood,
      visualTone: story.visualTone,
      themes: story.themes,
      hookQuestion: story.hookQuestion,
      suggestedDirector: story.suggestedDirector,
    };
    onUseIdea(idea);
  };

  const clearFilters = () => {
    setActiveCollection("ALL");
    setActiveInfluence("");
    setSearch("");
    setIntensityFilter([1, 5]);
  };

  const hasActiveFilters = activeCollection !== "ALL" || activeInfluence || search || intensityFilter[0] > 1 || intensityFilter[1] < 5;

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-5">
          <motion.div
            className="w-14 h-14 border flex items-center justify-center"
            style={{ borderColor: "#8800ff55", boxShadow: "0 0 15px rgba(136,0,255,0.1)" }}
            animate={{
              boxShadow: [
                "0 0 12px rgba(136,0,255,0.08)",
                "0 0 22px rgba(136,0,255,0.2)",
                "0 0 12px rgba(136,0,255,0.08)",
              ],
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Library className="w-7 h-7" style={{ color: "#8800ff" }} />
          </motion.div>
          <div>
            <h2
              className="tracking-widest"
              style={{
                color: "#66ffaa",
                fontFamily: "'Departure Mono', monospace",
                fontSize: "1.4rem",
                textShadow: "0 0 10px rgba(0,255,0,0.2)",
              }}
            >
              STORY LIBRARY [{totalCount}]
            </h2>
            <p style={{ color: "#66ffaa66", fontSize: "1.05rem", marginTop: "4px" }}>
              CURATED COLLECTIONS &bull; {ALL_COLLECTIONS.length} GENRES &bull; {totalCount} STORIES &bull; 12 DIRECTORS
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-5">
          <AmbientVisualizer color="#8800ff22" size="sm" />
        </div>
      </div>

      {/* Add Idea + User Vault Banner */}
      {(userStories.length > 0 || true) && (
        <div className="flex items-center gap-4 mb-6">
          <RetroButton
            onClick={() => setShowAddModal(true)}
            color="#ffaa00"
            className="!py-3"
          >
            <Plus className="w-5 h-5 inline mr-2" /> ADD IDEA TO LIBRARY
          </RetroButton>
          {userStories.length > 0 && (
            <button
              onClick={() => setActiveCollection(activeCollection === "user_vault" ? "ALL" : "user_vault")}
              className="px-5 py-3 border cursor-pointer transition-all hover:bg-white/5 flex items-center gap-3"
              style={{
                borderColor: activeCollection === "user_vault" ? "#ffaa0088" : "#ffaa0033",
                color: activeCollection === "user_vault" ? "#ffaa00" : "#ffaa0099",
                background: activeCollection === "user_vault" ? "rgba(255,170,0,0.08)" : "transparent",
                fontSize: "1rem",
              }}
            >
              <User className="w-4 h-4" /> YOUR IDEAS ({userStories.length})
            </button>
          )}
        </div>
      )}

      {/* User Vault Stories (when active) */}
      <AnimatePresence>
        {activeCollection === "user_vault" && userStories.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6"
          >
            <div className="border px-6 py-4 flex items-center gap-4 mb-4" style={{ borderColor: "#ffaa0033", background: "linear-gradient(90deg, rgba(255,170,0,0.05) 0%, transparent 100%)" }}>
              <User className="w-6 h-6" style={{ color: "#ffaa00" }} />
              <div>
                <span className="tracking-wider" style={{ color: "#ffaa00", fontSize: "1.15rem" }}>YOUR IDEAS</span>
                <span className="ml-4" style={{ color: "#ffaa0088", fontSize: "1rem" }}>— USER-SUBMITTED STORIES</span>
              </div>
              <span className="ml-auto" style={{ color: "#ffaa0066", fontSize: "1rem" }}>{userStories.length} STORIES</span>
            </div>
            <div className="space-y-3">
              {userStories.map((story, idx) => (
                <div key={story.id} className="relative">
                  <StoryCard
                    story={story}
                    index={idx}
                    isSaved={isIdeaSaved(story.title)}
                    onSave={() => handleSave(story)}
                    onUse={() => handleUse(story)}
                  />
                  <button
                    onClick={() => {
                      removeUserStory(story.id);
                      setUserStories(loadUserStories());
                      toast.success("IDEA REMOVED FROM LIBRARY", { description: story.title });
                    }}
                    className="absolute top-3 right-3 p-2 border cursor-pointer hover:bg-red-900/20 transition-all z-10"
                    style={{ borderColor: "#ff444433", color: "#ff444488" }}
                    title="Remove from library"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Idea Modal */}
      <AnimatePresence>
        {showAddModal && (
          <AddIdeaModal
            onClose={() => setShowAddModal(false)}
            onAdd={(story) => {
              saveUserStory(story);
              setUserStories(loadUserStories());
              setShowAddModal(false);
              toast.success("IDEA ADDED TO LIBRARY", { description: story.title });
            }}
          />
        )}
      </AnimatePresence>

      {/* Search bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search
            className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6"
            style={{ color: "#66ffaa44" }}
          />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="SEARCH STORIES, THEMES, INFLUENCES..."
            className="w-full pl-14 pr-6 py-4 border bg-transparent outline-none"
            style={{
              borderColor: "#8800ff33",
              color: "#88ffbb",
              fontFamily: "'Departure Mono', monospace",
              fontSize: "1.1rem",
            }}
          />
        </div>
        <RetroButton
          onClick={() => setShowFilters(!showFilters)}
          color={showFilters ? "#ff00ff" : "#8800ff"}
          className="!py-3 shrink-0"
        >
          <Filter className="w-5 h-5 inline mr-2" />
          FILTERS {hasActiveFilters ? `(${filtered.length})` : ""}
        </RetroButton>
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden mb-6"
          >
            <div
              className="border p-5 sm:p-6"
              style={{
                borderColor: "#8800ff33",
                background: "rgba(136,0,255,0.03)",
              }}
            >
              {/* Influence Tags */}
              <div className="mb-5">
                <div className="mb-3 tracking-widest" style={{ color: "#ffdd66bb", fontSize: "1rem" }}>
                  INFLUENCES
                </div>
                <div className="flex flex-wrap gap-2">
                  {INFLUENCES.map(inf => (
                    <button
                      key={inf.id}
                      onClick={() => setActiveInfluence(activeInfluence === inf.id ? "" : inf.id)}
                      className="px-4 py-2 border cursor-pointer transition-all"
                      style={{
                        borderColor: activeInfluence === inf.id ? inf.color : `${inf.color}33`,
                        color: activeInfluence === inf.id ? "#000" : inf.color,
                        background: activeInfluence === inf.id ? inf.color : "transparent",
                        fontSize: "0.95rem",
                        textShadow: activeInfluence === inf.id ? "none" : `0 0 6px ${inf.color}33`,
                      }}
                    >
                      {inf.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Intensity Filter */}
              <div className="mb-5">
                <div className="mb-3 tracking-widest" style={{ color: "#ffdd66bb", fontSize: "1rem" }}>
                  PSYCHOLOGICAL INTENSITY
                </div>
                <div className="flex items-center gap-3">
                  {[1, 2, 3, 4, 5].map(level => {
                    const isActive = level >= intensityFilter[0] && level <= intensityFilter[1];
                    const colors = ["#44ff44", "#aaff00", "#ffcc00", "#ff6600", "#ff0044"];
                    return (
                      <button
                        key={level}
                        onClick={() => {
                          if (intensityFilter[0] === level && intensityFilter[1] === level) {
                            setIntensityFilter([1, 5]);
                          } else if (intensityFilter[0] === 1 && intensityFilter[1] === 5) {
                            setIntensityFilter([level, 5]);
                          } else {
                            setIntensityFilter([
                              Math.min(intensityFilter[0], level),
                              Math.max(intensityFilter[1], level),
                            ]);
                          }
                        }}
                        className="flex flex-col items-center gap-1 cursor-pointer px-3 py-2 border transition-all"
                        style={{
                          borderColor: isActive ? colors[level - 1] : "transparent",
                          background: isActive ? `${colors[level - 1]}12` : "transparent",
                        }}
                      >
                        <div
                          className="w-6 h-6 flex items-center justify-center"
                          style={{
                            color: isActive ? colors[level - 1] : "#666",
                            fontSize: "1.1rem",
                            fontWeight: "bold",
                          }}
                        >
                          {level}
                        </div>
                        <span
                          style={{
                            color: isActive ? `${colors[level - 1]}cc` : "#444",
                            fontSize: "0.7rem",
                          }}
                        >
                          {INTENSITY_LABELS[level]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clear */}
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 px-5 py-2 border cursor-pointer"
                  style={{ borderColor: "#99999944", color: "#aaa", fontSize: "1rem" }}
                >
                  <X className="w-4 h-4" /> CLEAR ALL FILTERS
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collection Grid */}
      <div className="mb-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* ALL button */}
          <motion.button
            onClick={() => setActiveCollection("ALL")}
            className="border cursor-pointer text-left transition-all w-full"
            style={{
              borderColor: activeCollection === "ALL" ? "#00ff0088" : "#00ff0022",
              background: activeCollection === "ALL"
                ? "linear-gradient(135deg, rgba(0,255,0,0.08) 0%, transparent 100%)"
                : "rgba(0,255,0,0.02)",
              boxShadow: activeCollection === "ALL" ? "0 0 20px rgba(0,255,0,0.12)" : "none",
            }}
            whileHover={{
              borderColor: "#00ff0066",
              boxShadow: "0 0 15px rgba(0,255,0,0.1)",
            }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-3 mb-2">
                <Library className="w-5 h-5" style={{ color: "#00ff00" }} />
                <span
                  className="tracking-wider"
                  style={{
                    color: activeCollection === "ALL" ? "#00ff00" : "#00ff00bb",
                    fontSize: "1rem",
                    textShadow: activeCollection === "ALL" ? "0 0 10px rgba(0,255,0,0.3)" : "none",
                  }}
                >
                  ALL STORIES
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: "#00ff0055", fontSize: "0.85rem" }}>FULL CATALOG</span>
                <span
                  className="px-2 py-0.5"
                  style={{
                    color: activeCollection === "ALL" ? "#00ff00" : "#00ff0077",
                    background: activeCollection === "ALL" ? "rgba(0,255,0,0.15)" : "rgba(0,255,0,0.05)",
                    fontSize: "0.9rem",
                  }}
                >
                  {totalCount}
                </span>
              </div>
            </div>
          </motion.button>

          {/* Collection cards */}
          {ALL_COLLECTIONS.map(col => (
            <CollectionCard
              key={col.id}
              collection={col}
              isActive={activeCollection === col.id}
              onClick={() => setActiveCollection(activeCollection === col.id ? "ALL" : col.id)}
              count={col.stories.length}
            />
          ))}
        </div>
      </div>

      {/* Active Collection Description */}
      <AnimatePresence mode="wait">
        {activeCollection !== "ALL" && (
          <motion.div
            key={activeCollection}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mb-6"
          >
            {(() => {
              const col = ALL_COLLECTIONS.find(c => c.id === activeCollection);
              if (!col) return null;
              const Icon = COLLECTION_ICONS[col.id] || Library;
              return (
                <div
                  className="border px-6 py-4 flex items-center gap-4"
                  style={{
                    borderColor: `${col.color}33`,
                    background: `linear-gradient(90deg, ${col.color}08 0%, transparent 100%)`,
                  }}
                >
                  <Icon className="w-6 h-6 shrink-0" style={{ color: col.color }} />
                  <div>
                    <span
                      className="tracking-wider"
                      style={{
                        color: col.color,
                        fontSize: "1.15rem",
                        textShadow: `0 0 10px ${col.color}33`,
                      }}
                    >
                      {col.name}
                    </span>
                    <span className="ml-4" style={{ color: `${col.color}88`, fontSize: "1rem" }}>
                      — {col.tagline}
                    </span>
                  </div>
                  <span className="ml-auto" style={{ color: `${col.color}66`, fontSize: "1rem" }}>
                    {col.stories.length} STORIES
                  </span>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results count */}
      {hasActiveFilters && (
        <div className="flex items-center gap-4 mb-5">
          <span style={{ color: "#66ffaa99", fontSize: "1.05rem" }}>
            {filtered.length} RESULT{filtered.length !== 1 ? "S" : ""}
          </span>
          {activeInfluence && (
            <span className="flex items-center gap-2">
              <span style={{ color: "#66ffaa55", fontSize: "0.95rem" }}>INFLUENCE:</span>
              <InfluenceTag influenceId={activeInfluence} />
              <button
                onClick={() => setActiveInfluence("")}
                className="cursor-pointer"
                style={{ color: "#999" }}
              >
                <X className="w-4 h-4" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Empty State */}
      {filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24"
        >
          <motion.div
            className="w-24 h-24 border flex items-center justify-center mb-6"
            style={{ borderColor: "#8800ff22" }}
            animate={{ borderColor: ["#8800ff15", "#8800ff33", "#8800ff15"] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Search className="w-12 h-12" style={{ color: "#8800ff33" }} />
          </motion.div>
          <p style={{ color: "#66ffaa88", fontSize: "1.15rem" }}>NO STORIES MATCH YOUR FILTERS</p>
          <button
            onClick={clearFilters}
            className="mt-5 px-5 py-3 border cursor-pointer"
            style={{ borderColor: "#99999944", color: "#aaa", fontSize: "1rem" }}
          >
            CLEAR FILTERS
          </button>
        </motion.div>
      )}

      {/* Story Cards */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((story, idx) => (
            <StoryCard
              key={story.id}
              story={story}
              index={idx}
              isSaved={isIdeaSaved(story.title)}
              onSave={() => handleSave(story)}
              onUse={() => handleUse(story)}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* ─── Infinite Vault Section ─── */}
      <div className="mt-12 border-t pt-8" style={{ borderColor: "#00ffff15" }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <motion.div
              className="w-10 h-10 border flex items-center justify-center"
              style={{ borderColor: "#00ffff44" }}
              animate={{ boxShadow: ["0 0 8px rgba(0,255,255,0.05)", "0 0 16px rgba(0,255,255,0.15)", "0 0 8px rgba(0,255,255,0.05)"] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <InfinityIcon className="w-5 h-5" style={{ color: "#00ffff" }} />
            </motion.div>
            <div>
              <h3 className="tracking-widest" style={{ color: "#00ffff", fontFamily: "'Departure Mono', monospace", fontSize: "1.2rem" }}>
                INFINITE VAULT
              </h3>
              <p style={{ color: "#66ffaa55", fontSize: "0.9rem" }}>
                {getTotalPossibleCombinations().toLocaleString()} POSSIBLE COMBINATIONS — PROCEDURALLY GENERATED
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RetroButton
              onClick={() => {
                const newSeeds = regenerateVault();
                setGeneratedSeeds(newSeeds);
                toast.success("VAULT RESHUFFLED", { description: `${newSeeds.length} NEW SEEDS GENERATED` });
              }}
              color="#00ffff"
              className="!py-2.5"
            >
              <RefreshCw className="w-4 h-4 inline mr-2" /> RESHUFFLE
            </RetroButton>
            <RetroButton
              onClick={() => setShowInfiniteVault(!showInfiniteVault)}
              color={showInfiniteVault ? "#ff00ff" : "#00ffff"}
              variant={showInfiniteVault ? "filled" : undefined}
              className="!py-2.5"
            >
              {showInfiniteVault ? "COLLAPSE" : `SHOW ${generatedSeeds.length} SEEDS`}
            </RetroButton>
          </div>
        </div>

        <AnimatePresence>
          {showInfiniteVault && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="space-y-3">
                {generatedSeeds.map((seed, idx) => (
                  <StoryCard
                    key={seed.story.id}
                    story={seed.story}
                    index={idx}
                    isSaved={isIdeaSaved(seed.story.title)}
                    onSave={() => handleSave(seed.story)}
                    onUse={() => handleUse(seed.story)}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}