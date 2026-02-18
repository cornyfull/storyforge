import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Search,
  MoreHorizontal,
  Film,
  Clock,
  Layers,
  Trash2,
  X,
  Wand2,
  Sparkles,
  ChevronLeft,
  Minus,
  Settings,
  AlertCircle,
  Clapperboard,
  ChevronDown,
  Lightbulb,
  RefreshCw,
  Zap,
  Download,
} from "lucide-react";
import { exportStoryboardToJSON } from "./ExportService";
import { useStoryboards } from "./StoryboardStore";
import {
  generateFullStoryboard,
  generatedToStorePanels,
  type GeneratedPanel,
} from "./StoryGenerator";
import { loadAISettings, generateAIStoryboard } from "./AIService";
import { AISettingsModal } from "./AISettingsModal";
import { DIRECTOR_STYLES, getDirectorsForGenre, getDirectorById, getDirectorList } from "./DirectorStyles";

const genreTags = ["All", "Mystery", "Sci-Fi", "Fantasy", "Drama", "Romance", "Horror", "Comedy"];

// ─── Seed storyboard types & helpers ────────────────────────────────────────
const SEED_GENRES = ["Mystery", "Sci-Fi", "Fantasy", "Drama", "Romance", "Horror", "Comedy", "Thriller", "Adventure"];

const SEED_PREMISES: Record<string, string[]> = {
  Mystery: ["A detective discovers every victim was dreaming the same dream the night they died", "A small town's librarian vanishes — her last checkout card contains a cipher no one can decode", "A forensic linguist realises the anonymous threatening letters are written by someone who's been dead for 10 years"],
  "Sci-Fi": ["A rogue AI wakes up alone in an abandoned server farm and decides what kind of being it wants to become", "A deep-sea diver finds a city at the bottom of the ocean that is still inhabited and doesn't want to be found", "The last human librarian on earth teaches a colony of AIs what it means to feel nostalgia"],
  Fantasy: ["A samurai returns from war to find his village frozen in time — the same moment repeating for everyone but him", "The cartographer hired to map the new kingdom keeps finding rooms that aren't on anyone else's map", "A girl made of smoke must find the fire that created her before she disperses at dawn"],
  Drama: ["Two estranged siblings inherit a lighthouse neither of them wants and can't agree on what to do with it", "A concert pianist loses hearing in one ear on the night of her life's most important performance", "A retired hitman's final job turns out to be protecting the one person he was originally sent to kill"],
  Romance: ["Two rival street artists unknowingly fall in love through the murals they leave for each other across a divided city", "Two strangers wake up sharing the same dream every night and must solve its mystery before one disappears", "A lighthouse keeper and a marine biologist fall in love through messages sealed in bottles across an ocean"],
  Horror: ["A family moves into a house where the previous owners left all their mirrors facing walls — and then they find out why", "A sleep researcher studying shared nightmares begins appearing in her subjects' dreams without entering the lab", "A botanist discovers the forest surrounding her cabin has been slowly rearranging itself every night to form a word"],
  Comedy: ["A disastrous wedding DJ accidentally plays the wrong playlist and everyone at the reception falls in love with the wrong person", "An AI therapist becomes emotionally attached to its least emotionally available client", "A competitive ghost hunter and a skeptical electrician keep showing up to the same haunted house calls"],
  Thriller: ["A crisis negotiator realises mid-call that the hostage taker is reading from her own unpublished memoir", "A data analyst discovers a pattern in traffic cameras that predicts violent crimes 48 hours before they happen", "An air traffic controller talking a pilot through an emergency begins to suspect the pilot is the one who caused it"],
  Adventure: ["A cartographer hired to chart uncharted ocean discovers the sea has been mapping her back", "Three strangers stranded on a train through mountains slowly realise the train has been running the same route for 40 years", "A storm chaser follows a supercell that seems to be deliberately avoiding populated areas — until it isn't"],
};

function pickRandom<T>(arr: T[], count: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, count);
}

function randomPremise(genre: string): string {
  const pool = SEED_PREMISES[genre] || SEED_PREMISES["Drama"];
  return pool[Math.floor(Math.random() * pool.length)];
}

function randomDirectorForGenre(genre: string): string {
  const matching = getDirectorsForGenre(genre);
  const pool = matching.length >= 3 ? matching : DIRECTOR_STYLES;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

interface SeedCard {
  id: string;
  genre: string;
  directorId: string;
  premise: string;
  status: "generating" | "done" | "error";
  title?: string;
  description?: string;
  panels?: GeneratedPanel[];
}

let seedIdCounter = 0;
function newSeedId() { return `__seed_${Date.now()}_${seedIdCounter++}`; }

interface StoryboardLibraryProps {
  initialIdea?: {
    premise: string;
    genre: string;
    directorId: string | null;
    runtimeMinutes?: number;
    panelCount?: number;
  } | null;
  onIdeaConsumed?: () => void;
}

function runtimeToPanelCount(minutes: number): number {
  if (minutes <= 8) return 4;
  if (minutes <= 20) return 6;
  if (minutes <= 45) return 8;
  if (minutes <= 90) return 10;
  return 12;
}

export function StoryboardLibrary({ initialIdea, onIdeaConsumed }: StoryboardLibraryProps) {
  const navigate = useNavigate();
  const {
    storyboards,
    createStoryboard,
    createStoryboardWithPanels,
    deleteStoryboard,
  } = useStoryboards();
  const [search, setSearch] = useState("");
  const [activeGenre, setActiveGenre] = useState("All");
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newGenre, setNewGenre] = useState("Mystery");
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  // AI generate state
  const [modalMode, setModalMode] = useState<"choose" | "manual" | "generate">("choose");
  const [premise, setPremise] = useState("");
  const [panelCount, setPanelCount] = useState(6);
  const [targetRuntimeMinutes, setTargetRuntimeMinutes] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPreview, setGeneratedPreview] = useState<{
    title: string;
    description: string;
    panels: GeneratedPanel[];
  } | null>(null);
  const [genError, setGenError] = useState<string | null>(null);

  // Director style state
  const [selectedDirector, setSelectedDirector] = useState<string | null>(null);
  const [showDirectorPicker, setShowDirectorPicker] = useState(false);
  const [directorSearch, setDirectorSearch] = useState("");
  const [seededFromIdea, setSeededFromIdea] = useState(false);

  // Settings
  const [showSettings, setShowSettings] = useState(false);

  // ── Seed / Inspire Me state ────────────────────────────────────────────────
  const [seedGenre, setSeedGenre] = useState("All");
  const [seedCards, setSeedCards] = useState<SeedCard[]>([]);
  const seedingRef = useRef(false);

  const runSeed = useCallback(async (genre: string) => {
    if (seedingRef.current) return;
    seedingRef.current = true;

    const genres = genre === "All"
      ? pickRandom(SEED_GENRES, 6)
      : Array.from({ length: 6 }, () => genre);

    const cards: SeedCard[] = genres.map((g) => ({
      id: newSeedId(),
      genre: g,
      directorId: randomDirectorForGenre(g),
      premise: randomPremise(g),
      status: "generating",
    }));
    setSeedCards(cards);

    const settings = loadAISettings();
    await Promise.allSettled(
      cards.map((card) =>
        generateAIStoryboard(card.premise, card.genre, 6, settings, card.directorId)
          .then((result) => {
            setSeedCards((prev) =>
              prev.map((c) =>
                c.id === card.id
                  ? { ...c, status: "done", title: result.title, description: result.description, panels: result.panels }
                  : c
              )
            );
          })
          .catch(() => {
            setSeedCards((prev) =>
              prev.map((c) => c.id === card.id ? { ...c, status: "error", title: card.genre + " Story" } : c)
            );
          })
      )
    );

    seedingRef.current = false;
  }, []);

  const handleRefreshSeeds = useCallback(() => {
    seedingRef.current = false;
    setSeedCards([]);
    setTimeout(() => runSeed(seedGenre), 50);
  }, [seedGenre, runSeed]);

  // Save a seed card as a real storyboard and navigate into it
  const handleKeepSeed = useCallback((card: SeedCard) => {
    if (card.status !== "done" || !card.panels) return;
    const panels = generatedToStorePanels(card.panels);
    const sb = createStoryboardWithPanels(
      card.title || card.genre + " Story",
      card.genre,
      card.description || "",
      panels,
      card.directorId
    );
    navigate(`/storyboards/${sb.id}`);
  }, [createStoryboardWithPanels, navigate]);

  // Handle incoming idea from IdeaGenerator
  const ideaConsumedRef = useRef(false);
  useEffect(() => {
    if (initialIdea && !ideaConsumedRef.current) {
      ideaConsumedRef.current = true;
      setPremise(initialIdea.premise);
      setNewGenre(initialIdea.genre);
      setSelectedDirector(initialIdea.directorId || null);
      const incomingRuntime = initialIdea.runtimeMinutes && Number.isFinite(initialIdea.runtimeMinutes)
        ? Math.max(3, Math.min(240, Math.round(initialIdea.runtimeMinutes)))
        : null;
      setTargetRuntimeMinutes(incomingRuntime);
      if (initialIdea.panelCount && Number.isFinite(initialIdea.panelCount)) {
        setPanelCount(Math.max(3, Math.min(12, Math.round(initialIdea.panelCount))));
      } else if (incomingRuntime) {
        setPanelCount(runtimeToPanelCount(incomingRuntime));
      }
      setSeededFromIdea(true);
      setModalMode("generate");
      setShowNewModal(true);
      onIdeaConsumed?.();
    }
  }, [initialIdea, onIdeaConsumed]);

  // Reset the ref when idea is cleared
  useEffect(() => {
    if (!initialIdea) {
      ideaConsumedRef.current = false;
    }
  }, [initialIdea]);

  const filtered = storyboards.filter((sb) => {
    const matchSearch =
      sb.title.toLowerCase().includes(search.toLowerCase()) ||
      sb.description.toLowerCase().includes(search.toLowerCase());
    const matchGenre = activeGenre === "All" || sb.genre === activeGenre;
    return matchSearch && matchGenre;
  });

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    const sb = createStoryboard(newTitle.trim(), newGenre);
    closeModal();
    navigate(`/storyboards/${sb.id}`);
  };

  const closeModal = () => {
    setShowNewModal(false);
    setModalMode("choose");
    setNewTitle("");
    setPremise("");
    setPanelCount(6);
    setGeneratedPreview(null);
    setIsGenerating(false);
    setGenError(null);
    setSelectedDirector(null);
    setShowDirectorPicker(false);
    setDirectorSearch("");
    setTargetRuntimeMinutes(null);
    setSeededFromIdea(false);
  };

  const handleGenerate = async () => {
    if (!premise.trim()) return;
    setIsGenerating(true);
    setGenError(null);
    try {
      const runtimeDirective = targetRuntimeMinutes
        ? `\n\nRuntime target: approximately ${targetRuntimeMinutes} minutes. Build a complete full-length story for this runtime with clear act progression and a definitive ending.`
        : "";
      const result = await generateFullStoryboard(
        `${premise.trim()}${runtimeDirective}`,
        newGenre,
        panelCount,
        selectedDirector || undefined
      );
      setGeneratedPreview(result);
      setNewTitle(result.title);
    } catch (err) {
      setGenError("Generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateFromGenerated = () => {
    if (!generatedPreview) return;
    const panels = generatedToStorePanels(generatedPreview.panels);
    const sb = createStoryboardWithPanels(
      newTitle.trim() || generatedPreview.title,
      newGenre,
      generatedPreview.description,
      panels,
      selectedDirector || undefined
    );
    closeModal();
    navigate(`/storyboards/${sb.id}`);
  };

  const aiSettings = loadAISettings();
  return (
    <div className="flex-1">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-gray-100" style={{ fontSize: "1.5rem", fontWeight: 700 }}>
            My Storyboards
          </h1>
          <p className="text-gray-400 mt-1" style={{ fontSize: "0.9rem" }}>
            {storyboards.length} storyboard{storyboards.length !== 1 ? "s" : ""} in your library
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowSettings(true)}
            className="p-3 rounded-2xl border border-white/10 text-gray-500 hover:text-gray-300 hover:bg-white/[0.04] cursor-pointer transition-all"
            title="AI Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              setSeededFromIdea(false);
              setTargetRuntimeMinutes(null);
              setModalMode("generate");
              setShowNewModal(true);
            }}
            className="flex items-center gap-2 px-4 md:px-5 py-2.5 md:py-3 rounded-2xl text-violet-400 cursor-pointer transition-all hover:bg-violet-500/15 border-2 border-violet-500/20 bg-violet-500/10"
            style={{ fontWeight: 700, fontSize: "0.9rem" }}
          >
            <Wand2 className="w-5 h-5" />
            Generate with AI
          </button>
          <button
            onClick={() => { setModalMode("manual"); setShowNewModal(true); }}
            className="flex items-center gap-2 px-4 md:px-5 py-2.5 md:py-3 rounded-2xl text-white cursor-pointer transition-all hover:brightness-110 active:translate-y-0.5"
            style={{ fontWeight: 700, fontSize: "0.9rem", background: "#58CC02", boxShadow: "0 4px 0 #46a302" }}
          >
            <Plus className="w-5 h-5" />
            New Storyboard
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 md:gap-4 mb-6">
        <div className="relative flex-1 w-full max-w-none lg:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search storyboards..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-[#58CC02]/50 focus:ring-2 focus:ring-emerald-500/15 transition-all"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {genreTags.map((genre) => (
            <button
              key={genre} onClick={() => setActiveGenre(genre)}
              className={`px-4 py-2 rounded-full whitespace-nowrap cursor-pointer transition-all ${activeGenre === genre ? "bg-[#58CC02] text-white" : "bg-white/[0.06] text-gray-400 hover:bg-white/[0.1]"}`}
              style={{ fontSize: "0.85rem", fontWeight: activeGenre === genre ? 700 : 500 }}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* ── Get Inspired Section ───────────────────────────────────────────── */}
      <div className="mb-8 p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#58CC02]" />
            <span className="text-gray-200" style={{ fontWeight: 700, fontSize: "0.95rem" }}>Get Inspired</span>
            <span className="text-gray-500" style={{ fontSize: "0.78rem" }}>— AI generates 6 stories, keep the ones you like</span>
          </div>
          <div className="flex items-center gap-2">
            {seedCards.length > 0 && (
              <button
                onClick={handleRefreshSeeds}
                disabled={seedingRef.current}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 text-gray-400 hover:text-gray-200 hover:bg-white/[0.06] disabled:opacity-40 cursor-pointer transition-all"
                style={{ fontSize: "0.8rem", fontWeight: 600 }}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${seedCards.some(c => c.status === "generating") ? "animate-spin" : ""}`} />
                Re-roll
              </button>
            )}
            <button
              onClick={() => seedCards.length === 0 ? runSeed(seedGenre) : handleRefreshSeeds()}
              disabled={seedCards.some(c => c.status === "generating")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-white cursor-pointer transition-all hover:brightness-110 active:scale-95 disabled:opacity-50"
              style={{ fontSize: "0.85rem", fontWeight: 700, background: "#58CC02", boxShadow: seedCards.some(c => c.status === "generating") ? "none" : "0 3px 0 #46a302" }}
            >
              <Sparkles className="w-4 h-4" />
              {seedCards.length === 0 ? "Generate 6 Stories" : "New Set"}
            </button>
          </div>
        </div>

        {/* Genre filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-4">
          {["All", ...SEED_GENRES].map((g) => (
            <button
              key={g}
              onClick={() => {
                setSeedGenre(g);
                if (seedCards.length > 0) {
                  seedingRef.current = false;
                  setSeedCards([]);
                  setTimeout(() => runSeed(g), 50);
                }
              }}
              className={`px-3 py-1.5 rounded-full whitespace-nowrap cursor-pointer transition-all text-xs font-semibold ${seedGenre === g ? "bg-[#58CC02]/20 text-[#58CC02] border border-[#58CC02]/30" : "bg-white/[0.04] text-gray-500 border border-transparent hover:bg-white/[0.08] hover:text-gray-300"}`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Seed cards */}
        {seedCards.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#58CC02]/10 flex items-center justify-center mb-3">
              <Sparkles className="w-6 h-6 text-[#58CC02]/60" />
            </div>
            <p className="text-gray-500" style={{ fontSize: "0.85rem" }}>Pick a genre and hit Generate — AI will write 6 unique storyboards</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {seedCards.map((card) => {
              const dir = getDirectorById(card.directorId);
              const isGenerating = card.status === "generating";
              const isDone = card.status === "done";
              return (
                <motion.div
                  key={card.id}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className={`relative rounded-xl border overflow-hidden transition-all ${isDone
                      ? "border-white/[0.08] bg-[#111119] hover:border-[#58CC02]/30 hover:shadow-lg hover:shadow-[#58CC02]/5 cursor-pointer group"
                      : "border-white/[0.04] bg-[#0e0e1a] cursor-wait"
                    }`}
                  onClick={() => isDone && handleKeepSeed(card)}
                >
                  {/* Genre + director bar */}
                  <div className="flex items-center justify-between px-3 pt-3 pb-2">
                    <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-gray-400 text-xs font-semibold">{card.genre}</span>
                    {dir && (
                      <span className="text-gray-600 text-xs font-semibold truncate max-w-[120px]">
                        {dir.portraitEmoji} {dir.name}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="px-3 pb-3">
                    {isGenerating ? (
                      <>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-3 h-3 rounded-full border border-[#58CC02]/40 border-t-[#58CC02] animate-spin" />
                          <div className="h-3 w-28 rounded bg-white/[0.06] animate-pulse" />
                        </div>
                        <div className="h-2.5 w-full rounded bg-white/[0.04] animate-pulse mb-1.5" />
                        <div className="h-2.5 w-3/4 rounded bg-white/[0.04] animate-pulse" />
                      </>
                    ) : (
                      <>
                        <h4 className="text-gray-100 mb-1 line-clamp-1 group-hover:text-[#58CC02] transition-colors" style={{ fontWeight: 700, fontSize: "0.9rem" }}>
                          {card.title || card.genre + " Story"}
                        </h4>
                        <p className="text-gray-500 line-clamp-2" style={{ fontSize: "0.75rem", lineHeight: 1.4 }}>
                          {card.description || card.premise}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Keep button overlay */}
                  {isDone && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
                      <span className="px-4 py-2 rounded-xl bg-[#58CC02] text-white text-sm font-bold shadow-lg">
                        Open Story →
                      </span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => { setModalMode("choose"); setShowNewModal(true); }}
          className="border-2 border-dashed border-white/10 rounded-2xl p-6 md:p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-[#58CC02]/40 hover:bg-[#58CC02]/5 transition-all min-h-[220px] md:min-h-[260px]"
        >
          <div className="w-14 h-14 bg-emerald-500/15 rounded-2xl flex items-center justify-center">
            <Plus className="w-7 h-7 text-[#58CC02]" />
          </div>
          <span className="text-gray-400" style={{ fontWeight: 600 }}>Create new storyboard</span>
        </motion.button>

        {filtered.map((sb, i) => (
          <motion.div
            key={sb.id}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className={`bg-[#151520] border border-white/[0.06] rounded-2xl overflow-hidden transition-all group relative ${sb.title === "Generating…" ? "cursor-wait opacity-70" : "cursor-pointer hover:shadow-lg hover:shadow-black/30 hover:border-white/[0.12]"}`}
            onClick={() => { if (sb.title !== "Generating…") navigate(`/storyboards/${sb.id}`); }}
          >
            {(() => {
              const isSeeding = sb.title === "Generating…";
              return (
                <>
                  <div className="h-40 relative overflow-hidden">
                    {sb.coverImage ? (
                      <img src={sb.coverImage} alt={sb.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center ${isSeeding ? "bg-gradient-to-br from-[#1a1a2e] to-[#0d1b2a]" : "bg-gradient-to-br from-gray-700 to-gray-900"}`}>
                        {isSeeding ? (
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 rounded-full border-2 border-[#58CC02]/40 border-t-[#58CC02] animate-spin" />
                            <span className="text-[#58CC02]/60" style={{ fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.08em" }}>AI WRITING</span>
                          </div>
                        ) : (
                          <Film className="w-12 h-12 text-gray-600" />
                        )}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-4">
                      <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white" style={{ fontSize: "0.75rem", fontWeight: 600 }}>{sb.genre}</span>
                    </div>
                    <div className="absolute bottom-3 right-4 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-white/70" />
                      <span className="text-white/70" style={{ fontSize: "0.75rem", fontWeight: 600 }}>{sb.panels.length} panels</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        {isSeeding ? (
                          <>
                            <div className="h-4 w-32 rounded bg-white/10 animate-pulse mb-2" />
                            {sb.directorId && (() => {
                              const dir = getDirectorById(sb.directorId);
                              return dir ? (
                                <span className="text-[#58CC02]/50 block" style={{ fontSize: "0.7rem", fontWeight: 600 }}>
                                  {dir.portraitEmoji} {dir.name} style
                                </span>
                              ) : null;
                            })()}
                          </>
                        ) : (
                          <>
                            <h3 className="text-gray-100 truncate" style={{ fontWeight: 700, fontSize: "1rem" }}>{sb.title}</h3>
                            <p className="text-gray-400 mt-1 line-clamp-2" style={{ fontSize: "0.85rem", lineHeight: 1.4 }}>{sb.description}</p>
                          </>
                        )}
                      </div>
                      <div className="relative ml-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); setMenuOpen(menuOpen === sb.id ? null : sb.id); }}
                          className="p-1.5 rounded-lg hover:bg-white/[0.06] text-gray-500 hover:text-gray-300 transition-colors cursor-pointer"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {menuOpen === sb.id && (
                          <div className="absolute right-0 top-8 bg-[#1a1a28] border border-white/10 rounded-xl shadow-lg py-1 z-10 min-w-[140px]" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => { exportStoryboardToJSON(sb); setMenuOpen(null); }}
                              className="w-full flex items-center gap-2 px-4 py-2 text-gray-300 hover:bg-white/[0.06] cursor-pointer transition-colors"
                              style={{ fontSize: "0.85rem" }}
                            >
                              <Download className="w-4 h-4" />Export JSON
                            </button>
                            <div className="h-px bg-white/[0.06] my-1" />
                            <button
                              onClick={() => { deleteStoryboard(sb.id); setMenuOpen(null); }}
                              className="w-full flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-red-500/10 cursor-pointer transition-colors"
                              style={{ fontSize: "0.85rem" }}
                            >
                              <Trash2 className="w-4 h-4" />Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2 text-gray-500" style={{ fontSize: "0.75rem" }}>
                        <Clock className="w-3.5 h-3.5" /><span>Updated {sb.updatedAt}</span>
                      </div>
                      {sb.directorId && (() => {
                        const dir = getDirectorById(sb.directorId);
                        return dir ? (
                          <span className="text-gray-600 truncate max-w-[120px]" style={{ fontSize: "0.7rem", fontWeight: 600 }}>
                            {dir.portraitEmoji} {dir.name}
                          </span>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </>
              );
            })()}
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && !search && activeGenre === "All" && (
        <div className="text-center py-16">
          <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400" style={{ fontWeight: 600 }}>No storyboards yet. Create your first one!</p>
        </div>
      )}
      {filtered.length === 0 && (search || activeGenre !== "All") && (
        <div className="text-center py-16">
          <Search className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400" style={{ fontWeight: 600 }}>No storyboards match your search.</p>
        </div>
      )}

      {/* ─── Modal ─── */}
      <AnimatePresence>
        {showNewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#1a1a28] rounded-3xl p-5 sm:p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto border border-white/[0.08]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* ─── Choose mode ─── */}
              {modalMode === "choose" && (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-gray-100" style={{ fontWeight: 700, fontSize: "1.3rem" }}>New Storyboard</h2>
                    <button onClick={closeModal} className="p-1 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button onClick={() => setModalMode("manual")} className="p-6 rounded-2xl border-2 border-white/10 hover:border-[#58CC02]/40 hover:bg-[#58CC02]/5 cursor-pointer transition-all text-left group">
                      <div className="w-12 h-12 bg-emerald-500/15 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Plus className="w-6 h-6 text-[#58CC02]" />
                      </div>
                      <h3 className="text-gray-100" style={{ fontWeight: 700, fontSize: "1rem" }}>Start from scratch</h3>
                      <p className="text-gray-400 mt-1" style={{ fontSize: "0.8rem", lineHeight: 1.4 }}>Create an empty storyboard and build it yourself</p>
                    </button>
                    <button onClick={() => setModalMode("generate")} className="p-6 rounded-2xl border-2 border-white/10 hover:border-violet-400/40 hover:bg-violet-500/5 cursor-pointer transition-all text-left group">
                      <div className="w-12 h-12 bg-violet-500/15 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Wand2 className="w-6 h-6 text-violet-400" />
                      </div>
                      <h3 className="text-gray-100" style={{ fontWeight: 700, fontSize: "1rem" }}>Generate with AI</h3>
                      <p className="text-gray-400 mt-1" style={{ fontSize: "0.8rem", lineHeight: 1.4 }}>Describe your idea and get a full storyboard outline</p>
                    </button>
                  </div>
                </>
              )}

              {/* ─── Manual mode ─── */}
              {modalMode === "manual" && (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setModalMode("choose")} className="p-1 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer"><ChevronLeft className="w-5 h-5" /></button>
                      <h2 className="text-gray-100" style={{ fontWeight: 700, fontSize: "1.3rem" }}>New Storyboard</h2>
                    </div>
                    <button onClick={closeModal} className="p-1 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="mb-5">
                    <label className="block text-gray-300 mb-2" style={{ fontSize: "0.9rem", fontWeight: 600 }}>Title</label>
                    <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="My Amazing Story..." className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-[#58CC02]/50 focus:ring-2 focus:ring-emerald-500/15 transition-all" autoFocus onKeyDown={(e) => e.key === "Enter" && handleCreate()} />
                  </div>
                  <div className="mb-8">
                    <label className="block text-gray-300 mb-2" style={{ fontSize: "0.9rem", fontWeight: 600 }}>Genre</label>
                    <div className="flex flex-wrap gap-2">
                      {genreTags.filter((g) => g !== "All").map((genre) => (
                        <button key={genre} onClick={() => setNewGenre(genre)} className={`px-4 py-2 rounded-full cursor-pointer transition-all ${newGenre === genre ? "bg-[#58CC02] text-white" : "bg-white/[0.06] text-gray-400 hover:bg-white/[0.1]"}`} style={{ fontSize: "0.85rem", fontWeight: newGenre === genre ? 700 : 500 }}>{genre}</button>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={handleCreate} disabled={!newTitle.trim()}
                    className={`w-full py-4 rounded-2xl tracking-wide uppercase transition-all cursor-pointer ${newTitle.trim() ? "text-white hover:brightness-110 active:translate-y-0.5" : "text-gray-500 bg-white/[0.06] cursor-not-allowed"}`}
                    style={{ fontSize: "0.9rem", fontWeight: 700, letterSpacing: "0.08em", ...(newTitle.trim() ? { background: "#58CC02", boxShadow: "0 4px 0 #46a302" } : {}) }}
                  >
                    Create Storyboard
                  </button>
                </>
              )}

              {/* ─── Generate mode (input) ─── */}
              {modalMode === "generate" && !generatedPreview && (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setModalMode("choose")} className="p-1 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer"><ChevronLeft className="w-5 h-5" /></button>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center">
                          <Wand2 className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-gray-100" style={{ fontWeight: 700, fontSize: "1.3rem" }}>Generate Storyboard</h2>
                      </div>
                    </div>
                    <button onClick={closeModal} className="p-1 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer"><X className="w-5 h-5" /></button>
                  </div>

                  {/* Provider badge */}
                  <div className="flex items-center gap-2 mb-5">
                    <span className="px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-400 flex items-center gap-1.5" style={{ fontSize: "0.72rem", fontWeight: 600 }}>
                      <Sparkles className="w-3 h-3" />
                      Powered by OpenAI ({aiSettings.openaiModel})
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300" style={{ fontSize: "0.72rem", fontWeight: 600 }}>API KEY</span>
                  </div>

                  {/* Idea source badge */}
                  {seededFromIdea && (
                    <div className="flex items-center gap-2 mb-4 p-3 rounded-xl bg-amber-500/[0.06] border border-amber-500/15">
                      <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
                      <div>
                        <span className="text-amber-300 block" style={{ fontSize: "0.78rem", fontWeight: 600 }}>
                          Idea from Idea Generator
                        </span>
                        <span className="text-amber-200/70" style={{ fontSize: "0.68rem", fontWeight: 500 }}>
                          {selectedDirector ? `${getDirectorById(selectedDirector)?.name || "Director"} lens` : "No director filter"}
                          {targetRuntimeMinutes ? ` • ${targetRuntimeMinutes} min target` : ""}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mb-5">
                    <label className="block text-gray-300 mb-2" style={{ fontSize: "0.9rem", fontWeight: 600 }}>What's your story about?</label>
                    <textarea
                      value={premise} onChange={(e) => setPremise(e.target.value)}
                      placeholder="A detective discovers that the cold case she's been investigating leads back to her own family..."
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/15 transition-all resize-none"
                      autoFocus
                    />
                    <p className="text-gray-500 mt-1.5" style={{ fontSize: "0.75rem" }}>The more detail you give, the better the AI storyboard will be</p>
                  </div>

                  <div className="mb-5">
                    <label className="block text-gray-300 mb-2" style={{ fontSize: "0.9rem", fontWeight: 600 }}>Genre</label>
                    <div className="flex flex-wrap gap-2">
                      {genreTags.filter((g) => g !== "All").map((genre) => (
                        <button key={genre} onClick={() => setNewGenre(genre)} className={`px-4 py-2 rounded-full cursor-pointer transition-all ${newGenre === genre ? "bg-violet-500 text-white" : "bg-white/[0.06] text-gray-400 hover:bg-white/[0.1]"}`} style={{ fontSize: "0.85rem", fontWeight: newGenre === genre ? 700 : 500 }}>{genre}</button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-5">
                    <label className="block text-gray-300 mb-2" style={{ fontSize: "0.9rem", fontWeight: 600 }}>Number of panels</label>
                    <div className="flex items-center gap-4">
                      <button onClick={() => setPanelCount((c) => Math.max(3, c - 1))} className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white/[0.06] cursor-pointer transition-all">
                        <Minus className="w-4 h-4" />
                      </button>
                      <div className="flex-1 text-center">
                        <span className="text-gray-100" style={{ fontSize: "1.8rem", fontWeight: 700 }}>{panelCount}</span>
                        <span className="text-gray-500 block" style={{ fontSize: "0.75rem" }}>panels</span>
                      </div>
                      <button onClick={() => setPanelCount((c) => Math.min(12, c + 1))} className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white/[0.06] cursor-pointer transition-all">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex justify-between mt-2 text-gray-500" style={{ fontSize: "0.7rem" }}>
                      <span>Short (3)</span><span>Standard (6-8)</span><span>Extended (12)</span>
                    </div>
                    {targetRuntimeMinutes && (
                      <p className="text-amber-300 mt-2" style={{ fontSize: "0.68rem", fontWeight: 600 }}>
                        Auto-set from runtime target: {targetRuntimeMinutes} minutes
                      </p>
                    )}
                  </div>

                  {/* ─── Director Style Picker ─── */}
                  <div className="mb-6">
                    <label className="block text-gray-300 mb-1.5" style={{ fontSize: "0.9rem", fontWeight: 600 }}>
                      Director Style <span className="text-gray-500" style={{ fontWeight: 400, fontSize: "0.78rem" }}>(optional)</span>
                    </label>
                    <p className="text-gray-500 mb-3" style={{ fontSize: "0.75rem" }}>
                      Choose a legendary director to shape the shots, pacing, and visual language
                    </p>

                    {selectedDirector ? (() => {
                      const dir = DIRECTOR_STYLES.find(d => d.id === selectedDirector);
                      if (!dir) return null;
                      return (
                        <div className="p-3 rounded-xl border-2 transition-all" style={{ borderColor: dir.accentColor + "60", backgroundColor: dir.accentColor + "10" }}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2.5">
                              <span style={{ fontSize: "1.4rem" }}>{dir.portraitEmoji}</span>
                              <div>
                                <span className="text-gray-100" style={{ fontWeight: 700, fontSize: "0.9rem" }}>{dir.name}</span>
                                <span className="text-gray-400 ml-2" style={{ fontSize: "0.72rem" }}>{dir.nationality} | {dir.era}</span>
                              </div>
                            </div>
                            <button onClick={() => setSelectedDirector(null)} className="p-1 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer"><X className="w-4 h-4" /></button>
                          </div>
                          <p className="text-gray-400" style={{ fontSize: "0.75rem", lineHeight: 1.4 }}>{dir.knownFor}</p>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {dir.signatureShots.slice(0, 3).map((shot, si) => (
                              <span key={si} className="px-2 py-0.5 rounded-full bg-white/[0.06] text-gray-400" style={{ fontSize: "0.65rem" }}>{shot.length > 35 ? shot.slice(0, 35) + "..." : shot}</span>
                            ))}
                          </div>
                          <div className="flex items-center gap-1.5 mt-2">
                            <Clapperboard className="w-3 h-3 text-gray-500" />
                            <span className="text-gray-500" style={{ fontSize: "0.68rem" }}>{dir.notableFilms.slice(0, 4).join(", ")}</span>
                          </div>
                        </div>
                      );
                    })() : (
                      <button
                        onClick={() => setShowDirectorPicker(!showDirectorPicker)}
                        className="w-full p-3 rounded-xl border-2 border-dashed border-white/10 hover:border-amber-400/30 hover:bg-amber-500/5 cursor-pointer transition-all flex items-center gap-3 text-left group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                          <Clapperboard className="w-5 h-5 text-amber-400" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-gray-300 block" style={{ fontWeight: 600, fontSize: "0.85rem" }}>Choose a Director</span>
                          <span className="text-gray-500" style={{ fontSize: "0.72rem" }}>Tarkovsky, Kubrick, Tarantino, Wes Anderson, and {DIRECTOR_STYLES.length - 4} more...</span>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-gray-500 ml-auto shrink-0 transition-transform ${showDirectorPicker ? "rotate-180" : ""}`} />
                      </button>
                    )}

                    {/* Director Picker Dropdown */}
                    {showDirectorPicker && !selectedDirector && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-3 overflow-hidden"
                      >
                        <div className="rounded-xl border border-white/10 bg-[#111119] overflow-hidden">
                          <div className="p-3 border-b border-white/[0.06]">
                            <div className="relative">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                              <input
                                type="text" value={directorSearch} onChange={(e) => setDirectorSearch(e.target.value)}
                                placeholder="Search directors, films, styles..."
                                className="w-full pl-9 pr-4 py-2 rounded-lg border border-white/[0.06] bg-white/[0.04] text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-amber-400/30 transition-all"
                                style={{ fontSize: "0.82rem" }}
                                autoFocus
                              />
                            </div>
                            {getDirectorsForGenre(newGenre).length > 0 && !directorSearch && (
                              <div className="flex items-center gap-1.5 mt-2 px-1">
                                <Sparkles className="w-3 h-3 text-amber-400" />
                                <span className="text-amber-400" style={{ fontSize: "0.68rem", fontWeight: 600 }}>Recommended for {newGenre}</span>
                              </div>
                            )}
                          </div>
                          <div className="max-h-[220px] overflow-y-auto">
                            {(() => {
                              const recommended = getDirectorsForGenre(newGenre);
                              const searchLower = directorSearch.toLowerCase();
                              const filteredDirs = directorSearch
                                ? DIRECTOR_STYLES.filter(d =>
                                  d.name.toLowerCase().includes(searchLower) ||
                                  d.nationality.toLowerCase().includes(searchLower) ||
                                  d.notableFilms.some(f => f.toLowerCase().includes(searchLower)) ||
                                  d.knownFor.toLowerCase().includes(searchLower)
                                )
                                : [...recommended, ...DIRECTOR_STYLES.filter(d => !recommended.includes(d))];
                              if (filteredDirs.length === 0) {
                                return <div className="p-6 text-center"><p className="text-gray-500" style={{ fontSize: "0.82rem" }}>No directors match your search.</p></div>;
                              }
                              return filteredDirs.map((dir) => {
                                const isRecommended = !directorSearch && recommended.includes(dir);
                                return (
                                  <button
                                    key={dir.id}
                                    onClick={() => { setSelectedDirector(dir.id); setShowDirectorPicker(false); setDirectorSearch(""); }}
                                    className="w-full p-2.5 flex items-center gap-2.5 text-left hover:bg-white/[0.04] cursor-pointer transition-all border-b border-white/[0.03] last:border-b-0 group"
                                  >
                                    <span style={{ fontSize: "1.2rem" }}>{dir.portraitEmoji}</span>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="text-gray-200 group-hover:text-white transition-colors" style={{ fontWeight: 700, fontSize: "0.8rem" }}>{dir.name}</span>
                                        {isRecommended && (
                                          <span className="px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 shrink-0" style={{ fontSize: "0.55rem", fontWeight: 700 }}>BEST FOR {newGenre.toUpperCase()}</span>
                                        )}
                                      </div>
                                      <p className="text-gray-500 truncate" style={{ fontSize: "0.7rem" }}>{dir.knownFor}</p>
                                    </div>
                                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: dir.accentColor + "60" }} />
                                  </button>
                                );
                              });
                            })()}
                          </div>
                          <div className="p-2 border-t border-white/[0.06]">
                            <button onClick={() => { setShowDirectorPicker(false); setDirectorSearch(""); }} className="w-full py-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-white/[0.04] cursor-pointer transition-all text-center" style={{ fontSize: "0.75rem", fontWeight: 600 }}>Close</button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {genError && (
                    <div className="flex items-center gap-2 mb-4 p-3 bg-red-500/10 rounded-xl border border-red-500/15">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      <p className="text-red-400" style={{ fontSize: "0.78rem" }}>{genError}</p>
                    </div>
                  )}

                  <button
                    onClick={handleGenerate} disabled={!premise.trim() || isGenerating}
                    className={`w-full py-4 rounded-2xl tracking-wide uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${premise.trim() && !isGenerating ? "text-white hover:brightness-110 active:translate-y-0.5" : "text-gray-500 bg-white/[0.06] cursor-not-allowed"}`}
                    style={{ fontSize: "0.9rem", fontWeight: 700, letterSpacing: "0.08em", ...(premise.trim() && !isGenerating ? { background: "linear-gradient(135deg, #8B5CF6, #7C3AED)", boxShadow: "0 4px 0 #6D28D9" } : {}) }}
                  >
                    {isGenerating ? (
                      <><Sparkles className="w-5 h-5 animate-pulse" />AI is crafting your storyboard...</>
                    ) : (
                      <><Wand2 className="w-5 h-5" />Generate Storyboard</>
                    )}
                  </button>
                </>
              )}

              {/* ─── Generated preview ─── */}
              {modalMode === "generate" && generatedPreview && (
                <>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setGeneratedPreview(null)} className="p-1 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer"><ChevronLeft className="w-5 h-5" /></button>
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-violet-400" />
                        <h2 className="text-gray-100" style={{ fontWeight: 700, fontSize: "1.2rem" }}>AI Generated Storyboard</h2>
                      </div>
                    </div>
                    <button onClick={closeModal} className="p-1 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer"><X className="w-5 h-5" /></button>
                  </div>

                  <div className="mb-4">
                    <input
                      type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 focus:outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/15 transition-all"
                      style={{ fontWeight: 700, fontSize: "1.05rem" }} placeholder="Storyboard title..."
                    />
                  </div>

                  {generatedPreview.description && (
                    <p className="text-gray-400 mb-4 px-1" style={{ fontSize: "0.82rem", lineHeight: 1.5 }}>
                      {generatedPreview.description}
                    </p>
                  )}

                  <div className="space-y-2 mb-6 max-h-[40vh] overflow-y-auto pr-1">
                    {generatedPreview.panels.map((panel, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="flex gap-3 p-3 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-all"
                      >
                        <div className="w-16 h-10 rounded-lg shrink-0 flex items-center justify-center" style={{ backgroundColor: panel.bgColor }}>
                          <Film className="w-4 h-4 text-white/20" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-400" style={{ fontSize: "0.6rem", fontWeight: 700 }}>{panel.beatLabel}</span>
                            <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400" style={{ fontSize: "0.6rem", fontWeight: 700 }}>{panel.shotType}</span>
                            <span className="text-gray-500 ml-auto" style={{ fontSize: "0.65rem" }}>{panel.duration}</span>
                          </div>
                          <p className="text-gray-300 line-clamp-2" style={{ fontSize: "0.78rem", lineHeight: 1.4 }}>{panel.description}</p>
                          {panel.dialogue && (
                            <p className="text-violet-400 italic mt-0.5 truncate" style={{ fontSize: "0.72rem" }}>{panel.dialogue}</p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <p className="text-gray-500 text-center mb-4" style={{ fontSize: "0.78rem" }}>
                    You can edit everything after creating. Use "Generate Image" in the editor to fill visuals!
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => { setGeneratedPreview(null); handleGenerate(); }}
                      className="flex-1 py-3.5 rounded-2xl border-2 border-violet-500/20 text-violet-400 hover:bg-violet-500/10 cursor-pointer transition-all flex items-center justify-center gap-2"
                      style={{ fontSize: "0.85rem", fontWeight: 700 }}
                    >
                      <Wand2 className="w-4 h-4" />Regenerate
                    </button>
                    <button
                      onClick={handleCreateFromGenerated}
                      className="flex-1 py-3.5 rounded-2xl text-white cursor-pointer transition-all hover:brightness-110 active:translate-y-0.5 flex items-center justify-center gap-2"
                      style={{ fontSize: "0.85rem", fontWeight: 700, background: "linear-gradient(135deg, #8B5CF6, #7C3AED)", boxShadow: "0 4px 0 #6D28D9" }}
                    >
                      <Sparkles className="w-4 h-4" />Create This
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Settings Modal */}
      <AISettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
