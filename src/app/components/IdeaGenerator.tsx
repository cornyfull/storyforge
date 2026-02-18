import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Lightbulb,
  Sparkles,
  Wand2,
  Search,
  ChevronDown,
  X,
  ArrowRight,
  RefreshCw,
  Clapperboard,
  Film,
  Palette,
  Quote,
  Eye,
  Zap,
  Shuffle,
  Loader2,
  Bookmark,
  BookmarkCheck,
  Brain,
  Plus,
} from "lucide-react";
import { CustomDirectorModal } from "./CustomDirectorModal";
import {
  generateStoryIdeas,
  expandIdeaForRuntime,
  loadAISettings,
  type StoryIdea,
} from "./AIService";
import { refineStoryIdea } from "./FeedbackService";
import {
  DIRECTOR_STYLES,
  getDirectorsForGenre,
  getDirectorById,
} from "./DirectorStyles";
import { getLocalResearchSignals } from "./ResearchSignalsDB";
import { toast } from "sonner";

const genres = ["Mystery", "Sci-Fi", "Fantasy", "Drama", "Romance", "Horror", "Comedy"];
const IDEAS_PER_REQUEST = 6;
const REMIX_IDEA_COUNT = 4;

type IdeaMode = "quick" | "director" | "fresh" | "research" | "theme";

const ideaModes: { id: IdeaMode; label: string; desc: string }[] = [
  { id: "quick", label: "Quick Ideas", desc: "Fast diverse concepts" },
  { id: "director", label: "Director Lens", desc: "Heavy style influence" },
  { id: "fresh", label: "Fresh Concepts", desc: "High-novelty pitches" },
  { id: "research", label: "Research-Assisted", desc: "Film/script-informed ideas" },
  { id: "theme", label: "Theme-First", desc: "Theme-driven concepting" },
];

interface ThemePack {
  themes: string[];
  counterTheme: string;
  moralQuestion: string;
  tensionAxis: string;
}

const THEME_BANK: Record<string, string[]> = {
  Mystery: ["truth vs loyalty", "memory decay", "class secrecy", "institutional corruption", "surveillance paranoia", "guilt inheritance", "obsession", "public myth vs private truth"],
  "Sci-Fi": ["humanity vs optimization", "identity in synthetic systems", "memory as currency", "ecological collapse", "post-work ethics", "body autonomy", "time debt", "colonial extraction"],
  Fantasy: ["power and sacrifice", "ancestral burden", "nature retaliation", "myth vs modernity", "chosen family", "faith and doubt", "language as magic", "mercy vs justice"],
  Drama: ["forgiveness", "intergenerational trauma", "dignity and survival", "ambition vs intimacy", "betrayal in family", "self-deception", "class aspiration", "grief and reinvention"],
  Romance: ["timing vs fate", "vulnerability", "self-worth in love", "distance and devotion", "desire vs duty", "second chances", "language barriers", "identity in partnership"],
  Horror: ["loss of control", "social contagion", "guilt made literal", "intimacy as threat", "ritual and conformity", "body horror", "predatory institutions", "memory haunting"],
  Comedy: ["status anxiety", "performative identity", "chaos as truth", "friendship pressure", "workplace absurdity", "generational mismatch", "small lies escalating", "ego collapse"],
};

const GLOBAL_THEMES = ["freedom vs control", "legacy", "isolation", "belonging", "redemption", "revolt", "trust", "identity"];

const CONSTRAINT_OPTIONS = [
  "single location",
  "one night timeline",
  "no guns",
  "minimal dialogue",
  "two main characters",
  "no flashbacks",
  "small cast",
  "PG-13 tone",
  "festival-friendly budget",
  "grounded realism",
  "anime energy",
  "twist ending",
];

const REMIX_OPTIONS = [
  { id: "darker", label: "Darker", instruction: "Push this concept into darker emotional territory and higher tension." },
  { id: "funnier", label: "Funnier", instruction: "Keep the core concept but make tone funnier, wit-forward, and more playful." },
  { id: "lower-budget", label: "Lower Budget", instruction: "Remix for low-budget production while keeping the hook strong." },
  { id: "cinematic", label: "More Cinematic", instruction: "Increase visual scale, iconic imagery, and cinematic momentum." },
  { id: "anime", label: "More Anime", instruction: "Remix with anime storytelling energy, stylized emotional beats, and striking visual motifs." },
];

const sparkCategories = [
  { label: "What if...?", prompt: "Generate 'what if' scenario ideas — strange, provocative premises that subvert expectations", icon: Zap, color: "#58CC02" },
  { label: "Genre mashup", prompt: "Blend two unexpected genres together for fresh hybrid concepts", icon: Shuffle, color: "#1CB0F6" },
  { label: "Character-driven", prompt: "Focus on deeply human, character-driven stories with complex protagonists", icon: Eye, color: "#E91E63" },
  { label: "Visual spectacle", prompt: "Focus on visually stunning, cinematic concepts that would look incredible on screen", icon: Palette, color: "#F59E0B" },
  { label: "Intimate & quiet", prompt: "Small-scale, intimate stories — two people in a room, a single day, quiet revelations", icon: Quote, color: "#8B5CF6" },
  { label: "Surprise me", prompt: "", icon: Sparkles, color: "#FF6F00" },
];

interface IdeaGeneratorProps {
  onUseIdea: (
    premise: string,
    genre: string,
    directorId: string | null,
    options?: { runtimeMinutes?: number; panelCount?: number }
  ) => void;
  onSaveIdea?: (idea: StoryIdea, genre: string, directorId: string | null) => void;
  isIdeaSaved?: (title: string, premise: string) => boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

function pickThemePack(genre: string): ThemePack {
  const pool = [...(THEME_BANK[genre] || []), ...GLOBAL_THEMES];
  const picks = shuffle(pool).slice(0, 6);
  const a = picks[0] || "freedom";
  const b = picks[1] || "control";
  return {
    themes: picks,
    counterTheme: `${b} challenging ${a}`,
    tensionAxis: `${a} vs ${b}`,
    moralQuestion: `When ${a} collides with ${b}, what should cost more?`,
  };
}

export function IdeaGenerator({ onUseIdea, onSaveIdea, isIdeaSaved }: IdeaGeneratorProps) {
  const [ideaMode, setIdeaMode] = useState<IdeaMode>("quick");
  const [selectedGenre, setSelectedGenre] = useState("Mystery");
  const [selectedDirector, setSelectedDirector] = useState<string | null>(null);
  const [showDirectorPicker, setShowDirectorPicker] = useState(false);
  const [showCustomDirectorModal, setShowCustomDirectorModal] = useState(false);
  const [directorSearch, setDirectorSearch] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [selectedConstraints, setSelectedConstraints] = useState<string[]>([]);
  const [themePack, setThemePack] = useState<ThemePack | null>(null);
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRemixing, setIsRemixing] = useState(false);
  const [useIdeaDraft, setUseIdeaDraft] = useState<StoryIdea | null>(null);
  const [targetRuntimeMinutes, setTargetRuntimeMinutes] = useState(12);
  const [isPreparingStoryboard, setIsPreparingStoryboard] = useState(false);
  const [ideas, setIdeas] = useState<StoryIdea[]>([]);
  const [expandedIdea, setExpandedIdea] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingSpark, setPendingSpark] = useState<{ label: string; prompt: string } | null>(null);
  const [lastSparkLabel, setLastSparkLabel] = useState<string | null>(null);
  const [lastSparkPrompt, setLastSparkPrompt] = useState<string>("");
  const activeGenerationRef = useRef(0);
  const [refinementText, setRefinementText] = useState("");
  const [isRefining, setIsRefining] = useState(false);

  const handleRefineIdea = async (idea: StoryIdea) => {
    if (!refinementText.trim()) return;
    setIsRefining(true);
    try {
      const refined = await refineStoryIdea(idea, refinementText, "tweak");
      // Replace the old idea in the list with the refined one
      setIdeas((prev) => prev.map((p) => (p === idea ? refined : p)));
      setRefinementText("");
      toast.success("Idea refined based on your feedback!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to refine idea.");
    } finally {
      setIsRefining(false);
    }
  };

  const toggleConstraint = useCallback((constraint: string) => {
    setSelectedConstraints((prev) =>
      prev.includes(constraint) ? prev.filter((item) => item !== constraint) : [...prev, constraint]
    );
  }, []);

  const toggleTheme = useCallback((theme: string) => {
    setSelectedThemes((prev) =>
      prev.includes(theme) ? prev.filter((item) => item !== theme) : [...prev, theme]
    );
  }, []);

  const buildGenerationPrompt = useCallback((sparkPrompt: string = "", baseIdea?: StoryIdea, remixInstruction?: string) => {
    const modeLine =
      ideaMode === "quick" ? "MODE: QUICK IDEAS. Generate sharp, diverse, hook-heavy concepts."
        : ideaMode === "director" ? "MODE: DIRECTOR LENS. Every concept must strongly reflect the selected director's stylistic grammar."
          : ideaMode === "fresh" ? "MODE: FRESH CONCEPTS. Avoid familiar tropes, maximize novelty, and keep each concept wildly distinct."
            : ideaMode === "research" ? "MODE: RESEARCH-ASSISTED. Lean on research signals, references, and screenplay rhythm cues."
              : "MODE: THEME-FIRST. Build concepts from thematic conflict before plot mechanics.";

    const autoResearchSignals = getLocalResearchSignals(
      selectedDirector || baseIdea?.suggestedDirectorId || null,
      selectedGenre,
      ideaMode === "research" ? 8 : 4
    );

    const lines = [
      modeLine,
      sparkPrompt ? `Spark preset: ${sparkPrompt}` : "",
      customPrompt.trim() ? `Creative direction (MANDATORY): ${customPrompt.trim()}` : "",
      selectedThemes.length > 0 ? `Theme priorities (MANDATORY): ${selectedThemes.join(", ")}` : "",
      themePack ? `Theme engine: counter-theme ${themePack.counterTheme}; tension axis ${themePack.tensionAxis}; moral question "${themePack.moralQuestion}"` : "",
      selectedConstraints.length > 0 ? `Production/story constraints (MANDATORY): ${selectedConstraints.join(", ")}` : "",
      autoResearchSignals.length > 0 ? `Background research signals: ${autoResearchSignals.join(" | ")}` : "",
      baseIdea ? `Base concept to remix: ${baseIdea.title}. ${baseIdea.logline}. ${baseIdea.premise}` : "",
      remixInstruction ? `Remix instruction (MANDATORY): ${remixInstruction}` : "",
      ideaMode === "fresh" ? "Each idea must include a distinct setting, conflict engine, and ending shape unlike the others." : "",
      ideaMode === "director" ? "Use director-specific camera language, motifs, and tonal signatures in the concept framing." : "",
      ideaMode === "research" ? "Include concrete influence references in spirit (without copying), and practical scene-level cues." : "",
      ideaMode === "theme" ? "Every premise must clearly dramatize the selected themes and moral question." : "",
      "All outputs must feel production-ready and specific, not generic.",
    ];

    return lines.filter(Boolean).join("\n");
  }, [ideaMode, customPrompt, selectedThemes, themePack, selectedConstraints, selectedDirector, selectedGenre]);

  const generateThemePack = useCallback(() => {
    const pack = pickThemePack(selectedGenre);
    setThemePack(pack);
    setSelectedThemes(pack.themes.slice(0, 3));
    toast.success("Theme pack generated.");
  }, [selectedGenre]);

  const handleGenerate = useCallback(async (sparkPrompt: string = "", sparkLabel?: string, genreOverride?: string) => {
    const runId = Date.now();
    activeGenerationRef.current = runId;
    const genreToUse = genreOverride || selectedGenre;
    if ((ideaMode === "director" || ideaMode === "research") && !selectedDirector) {
      setError("Select a director for Director Lens or Research-Assisted mode.");
      return;
    }
    setIsGenerating(true);
    setError(null);
    setExpandedIdea(null);
    setLastSparkLabel(sparkLabel || null);
    setLastSparkPrompt(sparkPrompt || "");
    const settings = loadAISettings();
    try {
      const prompt = buildGenerationPrompt(sparkPrompt);
      const result = await generateStoryIdeas(
        genreToUse,
        selectedDirector,
        prompt,
        IDEAS_PER_REQUEST,
        settings
      );
      if (activeGenerationRef.current !== runId) return;
      setIdeas(result);
      if (result.length > 0) setExpandedIdea(0);
    } catch (err) {
      if (activeGenerationRef.current !== runId) return;
      console.error("Idea generation failed:", err);
      setError("Idea generation failed. Please try again.");
      const fallbackDirection = buildGenerationPrompt(sparkPrompt);
      setIdeas(getFallbackIdeas(genreToUse, selectedDirector, IDEAS_PER_REQUEST, fallbackDirection));
      setExpandedIdea(0);
    } finally {
      if (activeGenerationRef.current !== runId) return;
      setIsGenerating(false);
    }
  }, [selectedGenre, selectedDirector, ideaMode, buildGenerationPrompt]);

  const handleGenreClick = useCallback((genre: string) => {
    setSelectedGenre(genre);
    setLastSparkLabel(null);
  }, []);

  const handleRemixIdea = useCallback(async (idea: StoryIdea, remixId: string) => {
    const remix = REMIX_OPTIONS.find((opt) => opt.id === remixId);
    if (!remix) return;
    if (isGenerating || isRemixing) return;

    setIsRemixing(true);
    setError(null);
    const settings = loadAISettings();
    try {
      const prompt = buildGenerationPrompt("", idea, remix.instruction);
      const result = await generateStoryIdeas(
        idea.genre || selectedGenre,
        selectedDirector || idea.suggestedDirectorId || null,
        prompt,
        REMIX_IDEA_COUNT,
        settings
      );
      setIdeas(result);
      setExpandedIdea(0);
      setLastSparkLabel(`Remix: ${remix.label}`);
      setLastSparkPrompt("");
      toast.success(`Remixed: ${remix.label}`);
    } catch (err) {
      console.error("Remix failed:", err);
      toast.error("Remix failed. Try again.");
    } finally {
      setIsRemixing(false);
    }
  }, [isGenerating, isRemixing, buildGenerationPrompt, selectedDirector, selectedGenre]);

  const handleUseIdea = useCallback((idea: StoryIdea) => {
    setUseIdeaDraft(idea);
    setTargetRuntimeMinutes(idea.genre === "Comedy" || idea.genre === "Romance" ? 95 : 110);
  }, []);

  const runtimeToPanelCount = useCallback((minutes: number): number => {
    if (minutes <= 8) return 4;
    if (minutes <= 20) return 6;
    if (minutes <= 45) return 8;
    if (minutes <= 90) return 10;
    return 12;
  }, []);

  const handleConfirmUseIdea = useCallback(async () => {
    if (!useIdeaDraft) return;
    if (isPreparingStoryboard) return;
    const clampedRuntime = Math.max(3, Math.min(240, Math.round(targetRuntimeMinutes || 12)));
    const runtimeLabel = clampedRuntime >= 60
      ? `${Math.floor(clampedRuntime / 60)}h ${clampedRuntime % 60}m`
      : `${clampedRuntime}m`;
    const panelCount = runtimeToPanelCount(clampedRuntime);
    const directorToUse = selectedDirector || useIdeaDraft.suggestedDirectorId || null;
    const genreToUse = useIdeaDraft.genre || selectedGenre;
    const settings = loadAISettings();

    setIsPreparingStoryboard(true);
    try {
      const runtimePlan = await expandIdeaForRuntime(
        useIdeaDraft,
        clampedRuntime,
        genreToUse,
        directorToUse,
        settings
      );
      onUseIdea(runtimePlan.expandedPremise, genreToUse, directorToUse, {
        runtimeMinutes: clampedRuntime,
        panelCount: runtimePlan.panelCount || panelCount,
      });
      setUseIdeaDraft(null);
      toast.success(`Prepared ${runtimeLabel} full-length story setup.`);
    } catch (err) {
      console.error("Runtime expansion failed:", err);
      const fallbackPremise = `${useIdeaDraft.premise}

Runtime target: approximately ${runtimeLabel}. Build a complete full-length story with clear act progression (setup, escalation, midpoint shift, crisis, climax, resolution), and make the ending definitive and emotionally satisfying for this runtime.`;
      onUseIdea(fallbackPremise, genreToUse, directorToUse, {
        runtimeMinutes: clampedRuntime,
        panelCount,
      });
      setUseIdeaDraft(null);
      toast.message("Used runtime fallback plan.");
    } finally {
      setIsPreparingStoryboard(false);
    }
  }, [useIdeaDraft, isPreparingStoryboard, targetRuntimeMinutes, runtimeToPanelCount, selectedDirector, selectedGenre, onUseIdea]);

  const handleSaveIdea = useCallback((idea: StoryIdea) => {
    const directorToUse = selectedDirector || idea.suggestedDirectorId || null;
    if (onSaveIdea) onSaveIdea(idea, idea.genre || selectedGenre, directorToUse);
    toast.success("Idea saved!");
  }, [selectedDirector, selectedGenre, onSaveIdea]);

  return (
    <div className="flex-1">
      <CustomDirectorModal
        isOpen={showCustomDirectorModal}
        onClose={() => setShowCustomDirectorModal(false)}
        onSelect={(id) => {
          setSelectedDirector(id);
          setShowDirectorPicker(false);
        }}
      />
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
            <Lightbulb className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-gray-100" style={{ fontSize: "1.5rem", fontWeight: 700 }}>
              Idea Studio
            </h1>
            <p className="text-gray-400" style={{ fontSize: "0.85rem" }}>
              One unified lab for fresh concepts, director lenses, and theme-driven story development
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 xl:gap-8">
        {/* Left: Controls */}
        <div className="w-full xl:w-[340px] xl:shrink-0">
          {/* Mode selector */}
          <div className="mb-5">
            <label className="block text-gray-300 mb-2" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
              Idea Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ideaModes.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setIdeaMode(mode.id)}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${ideaMode === mode.id
                    ? "border-amber-400/40 bg-amber-500/10"
                    : "border-white/[0.06] hover:border-white/15 hover:bg-white/[0.04]"
                    }`}
                >
                  <span className="text-gray-200 block" style={{ fontSize: "0.75rem", fontWeight: 700 }}>
                    {mode.label}
                  </span>
                  <span className="text-gray-500 block mt-0.5" style={{ fontSize: "0.66rem", lineHeight: 1.3 }}>
                    {mode.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Genre selector */}
          <div className="mb-5">
            <label className="block text-gray-300 mb-2" style={{ fontSize: "0.85rem", fontWeight: 600 }}>Genre</label>
            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => (
                <button
                  key={genre}
                  onClick={() => handleGenreClick(genre)}
                  className={`px-3.5 py-1.5 rounded-full cursor-pointer transition-all ${selectedGenre === genre
                    ? "bg-[#58CC02] text-white"
                    : "bg-white/[0.06] text-gray-400 hover:bg-white/[0.1]"
                    }`}
                  style={{ fontSize: "0.8rem", fontWeight: selectedGenre === genre ? 700 : 500 }}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Theme engine */}
          <div className="mb-5 p-3 rounded-xl border border-white/[0.08] bg-white/[0.02]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-fuchsia-400" />
                <span className="text-gray-200" style={{ fontSize: "0.8rem", fontWeight: 700 }}>
                  Theme Engine
                </span>
              </div>
              <button
                onClick={generateThemePack}
                className="px-2.5 py-1 rounded-lg bg-fuchsia-500/15 text-fuchsia-300 hover:bg-fuchsia-500/25 cursor-pointer transition-all"
                style={{ fontSize: "0.68rem", fontWeight: 700 }}
              >
                Generate
              </button>
            </div>

            {themePack ? (
              <>
                <p className="text-fuchsia-300 mb-2" style={{ fontSize: "0.68rem", fontWeight: 600 }}>
                  {themePack.tensionAxis}
                </p>
                <p className="text-gray-400 mb-2" style={{ fontSize: "0.68rem", lineHeight: 1.35 }}>
                  {themePack.moralQuestion}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {themePack.themes.map((theme) => {
                    const active = selectedThemes.includes(theme);
                    return (
                      <button
                        key={`theme-${theme}`}
                        onClick={() => toggleTheme(theme)}
                        className={`px-2 py-0.5 rounded-full cursor-pointer transition-all ${active
                          ? "bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/40"
                          : "bg-white/[0.06] text-gray-400 border border-white/[0.08] hover:bg-white/[0.1]"
                          }`}
                        style={{ fontSize: "0.64rem", fontWeight: 600 }}
                      >
                        {theme}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="text-gray-500" style={{ fontSize: "0.7rem" }}>
                Generate a 6-theme pack, then toggle the ones you want to force into concepts.
              </p>
            )}
          </div>

          {/* Director selector */}
          <div className="mb-5">
            <label className="block text-gray-300 mb-1.5" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
              Director Style <span className="text-gray-500" style={{ fontWeight: 400, fontSize: "0.72rem" }}>(optional)</span>
            </label>
            <p className="text-gray-500 mb-2" style={{ fontSize: "0.72rem" }}>
              Filter ideas through a director's creative lens
            </p>

            {selectedDirector ? (() => {
              const dir = getDirectorById(selectedDirector);
              if (!dir) return null;
              return (
                <div className="p-2.5 rounded-xl border transition-all flex items-center gap-2.5" style={{ borderColor: dir.accentColor + "60", backgroundColor: dir.accentColor + "10" }}>
                  <span style={{ fontSize: "1.2rem" }}>{dir.portraitEmoji}</span>
                  <div className="flex-1 min-w-0">
                    <span className="text-gray-100 block" style={{ fontWeight: 700, fontSize: "0.82rem" }}>{dir.name}</span>
                    <span className="text-gray-500 block truncate" style={{ fontSize: "0.68rem" }}>{dir.knownFor}</span>
                  </div>
                  <button onClick={() => setSelectedDirector(null)} className="p-1 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer shrink-0">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })() : (
              <button
                onClick={() => setShowDirectorPicker(!showDirectorPicker)}
                className="w-full p-2.5 rounded-xl border border-dashed border-white/10 hover:border-amber-400/30 hover:bg-amber-500/5 cursor-pointer transition-all flex items-center gap-2.5 text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                  <Clapperboard className="w-4 h-4 text-amber-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-gray-300 block" style={{ fontWeight: 600, fontSize: "0.8rem" }}>Choose a Director</span>
                  <span className="text-gray-500" style={{ fontSize: "0.68rem" }}>{DIRECTOR_STYLES.length} legendary filmmakers</span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-gray-500 shrink-0 transition-transform ${showDirectorPicker ? "rotate-180" : ""}`} />
              </button>
            )}

            {/* Director picker dropdown */}
            <AnimatePresence>
              {showDirectorPicker && !selectedDirector && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 overflow-hidden"
                >
                  <div className="rounded-xl border border-white/10 bg-[#111119] overflow-hidden">
                    <div className="p-2.5 border-b border-white/[0.06]">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                        <input
                          type="text" value={directorSearch} onChange={(e) => setDirectorSearch(e.target.value)}
                          placeholder="Search directors..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-white/[0.06] bg-white/[0.04] text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-amber-400/30 transition-all"
                          style={{ fontSize: "0.78rem" }}
                          autoFocus
                        />
                      </div>
                      {getDirectorsForGenre(selectedGenre).length > 0 && !directorSearch && (
                        <div className="flex items-center gap-1.5 mt-1.5 px-1">
                          <Sparkles className="w-3 h-3 text-amber-400" />
                          <span className="text-amber-400" style={{ fontSize: "0.65rem", fontWeight: 600 }}>Best for {selectedGenre}</span>
                        </div>
                      )}
                    </div>
                    <div className="max-h-[200px] overflow-y-auto">
                      <button
                        onClick={() => { setShowCustomDirectorModal(true); setShowDirectorPicker(false); }}
                        className="w-full p-2 flex items-center gap-2 text-left hover:bg-white/[0.04] cursor-pointer transition-all border-b border-white/[0.03] group"
                      >
                        <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                          <Plus className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div className="flex-1">
                          <span className="text-emerald-400 font-bold text-sm block">Add Custom Director</span>
                          <span className="text-gray-500 text-xs block">AI will research their style</span>
                        </div>
                      </button>
                      {(() => {
                        const recommended = getDirectorsForGenre(selectedGenre);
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
                          return <div className="p-4 text-center"><p className="text-gray-500" style={{ fontSize: "0.78rem" }}>No match.</p></div>;
                        }
                        return filteredDirs.map((dir) => {
                          const isRec = !directorSearch && recommended.includes(dir);
                          return (
                            <button
                              key={dir.id}
                              onClick={() => { setSelectedDirector(dir.id); setShowDirectorPicker(false); setDirectorSearch(""); }}
                              className="w-full p-2 flex items-center gap-2 text-left hover:bg-white/[0.04] cursor-pointer transition-all border-b border-white/[0.03] last:border-b-0"
                            >
                              <span style={{ fontSize: "1rem" }}>{dir.portraitEmoji}</span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-gray-200" style={{ fontWeight: 700, fontSize: "0.75rem" }}>{dir.name}</span>
                                  {isRec && <span className="px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 shrink-0" style={{ fontSize: "0.5rem", fontWeight: 700 }}>REC</span>}
                                </div>
                                <p className="text-gray-500 truncate" style={{ fontSize: "0.65rem" }}>{dir.knownFor}</p>
                              </div>
                            </button>
                          );
                        });
                      })()}
                    </div>
                    <div className="p-1.5 border-t border-white/[0.06]">
                      <button onClick={() => { setShowDirectorPicker(false); setDirectorSearch(""); }} className="w-full py-1 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-white/[0.04] cursor-pointer transition-all text-center" style={{ fontSize: "0.72rem", fontWeight: 600 }}>Close</button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Constraint chips */}
          <div className="mb-5">
            <label className="block text-gray-300 mb-1.5" style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              Constraints
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CONSTRAINT_OPTIONS.map((constraint) => {
                const active = selectedConstraints.includes(constraint);
                return (
                  <button
                    key={`constraint-${constraint}`}
                    onClick={() => toggleConstraint(constraint)}
                    className={`px-2.5 py-1 rounded-full cursor-pointer transition-all ${active
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                      : "bg-white/[0.06] text-gray-400 border border-white/[0.08] hover:bg-white/[0.1]"
                      }`}
                    style={{ fontSize: "0.66rem", fontWeight: 600 }}
                  >
                    {constraint}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom prompt */}
          <div className="mb-5">
            <label className="block text-gray-300 mb-1.5" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
              Creative direction <span className="text-gray-500" style={{ fontWeight: 400, fontSize: "0.72rem" }}>(optional)</span>
            </label>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="e.g. 'set in 1970s Tokyo', 'involves twins', 'underwater setting'..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-amber-400/40 focus:ring-2 focus:ring-amber-500/10 transition-all resize-none"
              style={{ fontSize: "0.82rem" }}
            />
          </div>

          {/* Spark buttons */}
          <div className="mb-4">
            <label className="block text-gray-300 mb-2" style={{ fontSize: "0.85rem", fontWeight: 600 }}>Spark an idea</label>
            <div className="grid grid-cols-2 gap-2">
              {sparkCategories.map((spark) => {
                const Icon = spark.icon;
                const isActive = pendingSpark?.label === spark.label;
                return (
                  <button
                    key={spark.label}
                    onClick={() => setPendingSpark({ label: spark.label, prompt: spark.prompt })}
                    disabled={isGenerating}
                    className={`p-3 rounded-xl border cursor-pointer transition-all text-left group ${isActive ? "border-amber-400/40 bg-amber-500/10" : "border-white/[0.06]"} ${isGenerating ? "opacity-50 cursor-not-allowed" : "hover:border-white/15 hover:bg-white/[0.04] active:scale-[0.97]"}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="w-3.5 h-3.5" style={{ color: spark.color }} />
                      <span className="text-gray-200" style={{ fontWeight: 600, fontSize: "0.78rem" }}>{spark.label}</span>
                    </div>
                    {isActive && (
                      <div className="flex items-center gap-1 mt-1">
                        {isGenerating ? (
                          <Loader2 className="w-3 h-3 text-gray-400 animate-spin" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-amber-400" />
                        )}
                        <span className="text-gray-500" style={{ fontSize: "0.65rem" }}>
                          {isGenerating ? "Generating..." : "Selected"}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full generate button */}
          <button
            onClick={() => {
              const sparkPrompt = pendingSpark?.prompt || "";
              const sparkLabel = pendingSpark?.label || (customPrompt.trim() ? "Custom" : undefined);
              void handleGenerate(sparkPrompt, sparkLabel);
            }}
            disabled={isGenerating || isRemixing}
            className={`w-full py-3.5 rounded-2xl tracking-wide uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${isGenerating || isRemixing
              ? "bg-white/[0.06] text-gray-500 cursor-not-allowed"
              : "text-white hover:brightness-110 active:translate-y-0.5"
              }`}
            style={{
              fontSize: "0.85rem", fontWeight: 700, letterSpacing: "0.06em",
              ...(!(isGenerating || isRemixing) ? { background: "linear-gradient(135deg, #F59E0B, #D97706)", boxShadow: "0 4px 0 #B45309" } : {}),
            }}
          >
            {isGenerating ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Generating ideas...</>
            ) : isRemixing ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Remixing...</>
            ) : (
              <><Wand2 className="w-4 h-4" />Generate {ideaModes.find((m) => m.id === ideaMode)?.label || "Ideas"}</>
            )}
          </button>
        </div>

        {/* Right: Results */}
        <div className="flex-1 min-w-0 w-full">
          {ideas.length === 0 && !isGenerating && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 flex items-center justify-center mb-5">
                <Lightbulb className="w-10 h-10 text-amber-400/40" />
              </div>
              <p className="text-gray-400 text-center mb-1" style={{ fontWeight: 600, fontSize: "1rem" }}>
                Ready to spark some ideas?
              </p>
              <p className="text-gray-500 text-center max-w-sm" style={{ fontSize: "0.82rem", lineHeight: 1.5 }}>
                Pick a mode, tune themes and constraints, then generate. Research context is applied silently in the background for stronger outputs.
              </p>
            </div>
          )}

          {isGenerating && ideas.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center mb-5"
              >
                <Sparkles className="w-8 h-8 text-amber-400" />
              </motion.div>
              <p className="text-gray-300" style={{ fontWeight: 600 }}>AI is brainstorming...</p>
              <p className="text-gray-500 mt-1" style={{ fontSize: "0.82rem" }}>Crafting unique story concepts for you</p>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 rounded-xl border border-red-500/15">
              <p className="text-red-400" style={{ fontSize: "0.78rem" }}>{error}</p>
            </div>
          )}

          {ideas.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <h2 className="text-gray-200" style={{ fontWeight: 700, fontSize: "1rem" }}>
                    {ideas.length} Story Ideas
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-gray-300" style={{ fontSize: "0.65rem", fontWeight: 600 }}>
                    {ideaModes.find((m) => m.id === ideaMode)?.label}
                  </span>
                  {lastSparkLabel && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400" style={{ fontSize: "0.68rem", fontWeight: 600 }}>
                      {lastSparkLabel}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => { void handleGenerate(lastSparkPrompt, lastSparkLabel || "Refresh"); }}
                  disabled={isGenerating || isRemixing}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-white/[0.06] cursor-pointer transition-all"
                  style={{ fontSize: "0.78rem", fontWeight: 600 }}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${(isGenerating || isRemixing) ? "animate-spin" : ""}`} />
                  Regenerate
                </button>
              </div>

              {selectedThemes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {selectedThemes.map((theme) => (
                    <span key={`active-theme-${theme}`} className="px-2 py-0.5 rounded-full bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-400/30" style={{ fontSize: "0.64rem", fontWeight: 600 }}>
                      {theme}
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {ideas.map((idea, i) => {
                    const isExpanded = expandedIdea === i;
                    const suggestedDir = idea.suggestedDirectorId ? getDirectorById(idea.suggestedDirectorId) : null;

                    return (
                      <motion.div
                        key={`${idea.title}-${i}`}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: i * 0.08 }}
                        className={`rounded-2xl border overflow-hidden cursor-pointer transition-all ${isExpanded
                          ? "border-amber-500/30 bg-amber-500/[0.04]"
                          : "border-white/[0.06] bg-[#151520] hover:border-white/[0.12] hover:bg-[#1a1a28]"
                          }`}
                        onClick={() => setExpandedIdea(isExpanded ? null : i)}
                      >
                        {/* Header */}
                        <div className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center" style={{
                              background: `linear-gradient(135deg, ${suggestedDir?.accentColor || "#F59E0B"}30, ${suggestedDir?.accentColor || "#D97706"}15)`,
                            }}>
                              <span style={{ fontSize: "1.2rem" }}>
                                {suggestedDir?.portraitEmoji || "💡"}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-gray-100 mb-0.5" style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                                {idea.title}
                              </h3>
                              <p className="text-gray-300" style={{ fontSize: "0.82rem", lineHeight: 1.5 }}>
                                {idea.logline}
                              </p>
                            </div>
                            {onSaveIdea && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!isIdeaSaved?.(idea.title, idea.premise)) {
                                    handleSaveIdea(idea);
                                  }
                                }}
                                className={`p-1.5 rounded-lg shrink-0 mt-0.5 cursor-pointer transition-all ${isIdeaSaved?.(idea.title, idea.premise)
                                  ? "text-violet-400 bg-violet-500/15"
                                  : "text-gray-600 hover:text-amber-400 hover:bg-amber-500/10"
                                  }`}
                                title={isIdeaSaved?.(idea.title, idea.premise) ? "Saved" : "Save for later"}
                              >
                                {isIdeaSaved?.(idea.title, idea.premise) ? (
                                  <BookmarkCheck className="w-4 h-4" />
                                ) : (
                                  <Bookmark className="w-4 h-4" />
                                )}
                              </button>
                            )}
                            <ChevronDown className={`w-4 h-4 text-gray-500 shrink-0 mt-1 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                          </div>

                          {/* Tags */}
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400" style={{ fontSize: "0.65rem", fontWeight: 600 }}>
                              {idea.genre}
                            </span>
                            {idea.themes.map((theme, ti) => (
                              <span key={ti} className="px-2 py-0.5 rounded-full bg-white/[0.06] text-gray-400" style={{ fontSize: "0.65rem", fontWeight: 500 }}>
                                {theme}
                              </span>
                            ))}
                            {idea.mood && (
                              <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400" style={{ fontSize: "0.65rem", fontWeight: 500 }}>
                                {idea.mood}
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
                                {/* Refinement Input */}
                                <div className="mt-4 pt-3 border-t border-white/[0.06]">
                                  <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2 block">
                                    Refine this concept
                                  </label>
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      value={refinementText}
                                      onChange={(e) => setRefinementText(e.target.value)}
                                      placeholder="e.g. 'Make it darker', 'Set in space', 'Add a twist'..."
                                      className="flex-1 px-3 py-2 bg-white/[0.04] border border-white/10 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-amber-400/40"
                                      onKeyDown={(e) => e.key === "Enter" && handleRefineIdea(idea)}
                                    />
                                    <button
                                      onClick={() => handleRefineIdea(idea)}
                                      disabled={!refinementText.trim() || isRefining}
                                      className="px-3 py-2 bg-white/[0.06] hover:bg-amber-500/20 text-gray-300 hover:text-amber-400 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                                    >
                                      {isRefining ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refine"}
                                    </button>
                                  </div>
                                </div>

                                {/* Action Bar */}
                                {/* Premise */}
                                <div className="mt-3 mb-3">
                                  <label className="text-gray-500 block mb-1" style={{ fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Premise</label>
                                  <p className="text-gray-300" style={{ fontSize: "0.82rem", lineHeight: 1.6 }}>
                                    {idea.premise}
                                  </p>
                                </div>

                                {/* Hook question */}
                                {idea.hookQuestion && (
                                  <div className="mb-3 p-3 rounded-xl bg-amber-500/[0.06] border border-amber-500/15">
                                    <p className="text-amber-300 italic" style={{ fontSize: "0.82rem", lineHeight: 1.5 }}>
                                      "{idea.hookQuestion}"
                                    </p>
                                  </div>
                                )}

                                {/* Visual tone */}
                                {idea.visualTone && (
                                  <div className="mb-3 flex items-start gap-2">
                                    <Palette className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
                                    <div>
                                      <span className="text-gray-500" style={{ fontSize: "0.68rem", fontWeight: 600 }}>VISUAL TONE </span>
                                      <span className="text-gray-400" style={{ fontSize: "0.78rem" }}>{idea.visualTone}</span>
                                    </div>
                                  </div>
                                )}

                                {/* Suggested director */}
                                {suggestedDir && (
                                  <div className="mb-4 flex items-start gap-2">
                                    <Film className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
                                    <div>
                                      <span className="text-gray-500" style={{ fontSize: "0.68rem", fontWeight: 600 }}>SUGGESTED DIRECTOR </span>
                                      <span className="text-gray-300" style={{ fontSize: "0.78rem" }}>
                                        {suggestedDir.portraitEmoji} {suggestedDir.name}
                                      </span>
                                      {idea.suggestedDirectorReason && (
                                        <span className="text-gray-500 ml-1" style={{ fontSize: "0.72rem" }}>
                                          — {idea.suggestedDirectorReason}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Action button */}
                                <div className="flex flex-col gap-2">
                                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mb-1">
                                    {REMIX_OPTIONS.map((remix) => (
                                      <button
                                        key={`${idea.title}-${remix.id}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          void handleRemixIdea(idea, remix.id);
                                        }}
                                        disabled={isGenerating || isRemixing}
                                        className={`px-2 py-1 rounded-lg cursor-pointer transition-all ${isGenerating || isRemixing
                                          ? "bg-white/[0.04] text-gray-600 cursor-not-allowed"
                                          : "bg-white/[0.04] text-gray-300 hover:bg-violet-500/15 hover:text-violet-300"
                                          }`}
                                        style={{ fontSize: "0.66rem", fontWeight: 600 }}
                                      >
                                        {remix.label}
                                      </button>
                                    ))}
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUseIdea(idea);
                                    }}
                                    className="w-full py-3 rounded-xl text-white cursor-pointer transition-all hover:brightness-110 active:translate-y-0.5 flex items-center justify-center gap-2"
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

                                  {/* Save button */}
                                  {onSaveIdea && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleSaveIdea(idea);
                                      }}
                                      disabled={isIdeaSaved?.(idea.title, idea.premise)}
                                      className={`w-full py-2.5 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 ${isIdeaSaved?.(idea.title, idea.premise)
                                        ? "bg-violet-500/15 text-violet-400 border border-violet-500/20"
                                        : "border border-white/10 text-gray-300 hover:border-amber-400/40 hover:bg-amber-500/10 hover:text-amber-300"
                                        }`}
                                      style={{
                                        fontWeight: 600,
                                        fontSize: "0.82rem",
                                      }}
                                    >
                                      {isIdeaSaved?.(idea.title, idea.premise) ? (
                                        <><BookmarkCheck className="w-4 h-4" /> Saved</>
                                      ) : (
                                        <><Bookmark className="w-4 h-4" /> Save for Later</>
                                      )}
                                    </button>
                                  )}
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
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {useIdeaDraft && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => { if (!isPreparingStoryboard) setUseIdeaDraft(null); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#151520] p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-gray-100 mb-1" style={{ fontSize: "1rem", fontWeight: 700 }}>
                Set Film Runtime
              </h3>
              <p className="text-gray-400 mb-3" style={{ fontSize: "0.78rem", lineHeight: 1.4 }}>
                Choose the target runtime. The app will auto-expand this idea into a full-length complete story setup for that duration.
              </p>

              <div className="mb-3">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {[8, 15, 30, 90, 120].map((min) => (
                    <button
                      key={`runtime-preset-${min}`}
                      onClick={() => setTargetRuntimeMinutes(min)}
                      className={`px-2.5 py-1 rounded-full cursor-pointer transition-all ${targetRuntimeMinutes === min
                        ? "bg-[#58CC02]/20 text-[#58CC02] border border-[#58CC02]/40"
                        : "bg-white/[0.06] text-gray-400 border border-white/[0.08] hover:bg-white/[0.1]"
                        }`}
                      style={{ fontSize: "0.68rem", fontWeight: 700 }}
                    >
                      {min}m
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={3}
                  max={240}
                  value={targetRuntimeMinutes}
                  onChange={(e) => setTargetRuntimeMinutes(Math.max(3, Math.min(240, Number(e.target.value) || 12)))}
                  className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 focus:outline-none focus:border-[#58CC02]/50"
                  style={{ fontSize: "0.9rem", fontWeight: 600 }}
                />
              </div>

              <p className="text-gray-500 mb-4" style={{ fontSize: "0.72rem" }}>
                Suggested storyboard density: {runtimeToPanelCount(targetRuntimeMinutes)} panels
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => setUseIdeaDraft(null)}
                  disabled={isPreparingStoryboard}
                  className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:bg-white/[0.04] disabled:opacity-50 cursor-pointer transition-all"
                  style={{ fontSize: "0.82rem", fontWeight: 600 }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => { void handleConfirmUseIdea(); }}
                  disabled={isPreparingStoryboard}
                  className={`flex-1 py-2.5 rounded-xl text-white cursor-pointer transition-all flex items-center justify-center gap-1.5 ${isPreparingStoryboard ? "opacity-70" : "hover:brightness-110"
                    }`}
                  style={{ fontSize: "0.82rem", fontWeight: 700, background: "#58CC02", boxShadow: "0 3px 0 #46a302" }}
                >
                  {isPreparingStoryboard ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  {isPreparingStoryboard ? "Preparing..." : "Use In Storyboard"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Fallback ideas when AI fails ───────────────────────────────────
function ensureIdeaCount(ideas: StoryIdea[], count: number): StoryIdea[] {
  if (ideas.length >= count) return ideas.slice(0, count);
  if (ideas.length === 0) return [];

  const out = [...ideas];
  let i = 0;
  while (out.length < count) {
    const source = ideas[i % ideas.length];
    const variant = Math.floor(i / ideas.length) + 2;
    out.push({
      ...source,
      title: `${source.title} (${variant})`,
    });
    i += 1;
  }
  return out.slice(0, count);
}

function applyCreativeDirectionToFallbacks(ideas: StoryIdea[], creativeDirection?: string): StoryIdea[] {
  const direction = creativeDirection?.replace(/\s+/g, " ").trim();
  if (!direction) return ideas;
  const shortDirection = direction.length > 120 ? `${direction.slice(0, 117)}...` : direction;
  return ideas.map((idea) => ({
    ...idea,
    premise: `${idea.premise} Creative direction thread: ${shortDirection}.`,
    visualTone: idea.visualTone ? `${idea.visualTone}; ${shortDirection}` : shortDirection,
  }));
}

function getFallbackIdeas(
  genre: string,
  directorId: string | null,
  count: number = IDEAS_PER_REQUEST,
  creativeDirection?: string
): StoryIdea[] {
  const dir = directorId ? getDirectorById(directorId) : null;
  const fallbacks: Record<string, StoryIdea[]> = {
    Mystery: [
      {
        title: "The Cartographer's Cipher",
        logline: "A retired cartographer discovers her late husband encoded a confession in every map he ever drew.",
        premise: "When Maren Okada, a 68-year-old retired mapmaker in Portland, begins digitizing her late husband Tomio's life's work, she notices impossible patterns — streets that spell words, contour lines that form dates. What starts as a puzzle becomes a terrifying revelation: Tomio mapped every secret of their 40-year marriage, including ones she never knew existed.",
        genre: "Mystery",
        themes: ["memory", "deception", "cartography"],
        mood: "quietly unsettling",
        visualTone: "rainy Pacific Northwest, warm lamplight on faded paper",
        suggestedDirectorId: dir?.id || "fincher",
        suggestedDirectorReason: "Fincher's obsessive attention to detail and methodical unraveling would elevate the map-decoding investigation.",
        hookQuestion: "What if every map your partner ever drew was secretly a confession?",
      },
      {
        title: "Salt & Bone",
        logline: "A forensic chef identifies a murder victim by recreating the last meal found in their stomach.",
        premise: "Chef Inés Salazar has an unusual side job: she works with the Madrid police, reconstructing final meals from autopsy reports to help identify victims. When she's asked to recreate a meal containing an extinct spice last cultivated in a 15th-century monastery, she realizes the victim might have found something worth killing for — a living garden that shouldn't exist.",
        genre: "Mystery",
        themes: ["taste", "history", "obsession"],
        mood: "sensory and cerebral",
        visualTone: "warm kitchen amber against cold forensic steel",
        suggestedDirectorId: dir?.id || "park-chanwook",
        suggestedDirectorReason: "Park Chan-wook's baroque attention to food, beauty, and violence makes this a natural fit.",
        hookQuestion: "What if a meal could identify the dead — and expose the living?",
      },
      {
        title: "The Understory",
        logline: "A mycologist investigating a forest die-off discovers the fungal network is carrying messages from someone buried beneath.",
        premise: "Dr. Wren Castillo studies the underground fungal networks that connect forest trees. In the Olympic Peninsula, she measures chemical distress signals spreading through a dying old-growth stand. The patterns aren't random — they form coordinates. When she follows them, she finds a grave, and the mycelial network seems to be transmitting the dead person's final moments to every tree in the forest.",
        genre: "Mystery",
        themes: ["nature", "communication", "burial"],
        mood: "eerie wonder",
        visualTone: "misty forest greens, bioluminescent underground",
        suggestedDirectorId: dir?.id || "villeneuve",
        suggestedDirectorReason: "Villeneuve's ability to create awe and dread through vast natural landscapes would make the forest itself a character.",
        hookQuestion: "What if the forest was trying to tell you who was buried beneath it?",
      },
      {
        title: "Room 812",
        logline: "A hotel concierge realizes every guest in Room 812 checks in with the same suitcase — but none of them know each other.",
        premise: "At the Grand Meridian Hotel in Vienna, veteran concierge Felix Braun notices an impossible pattern: over the past year, twelve different guests in Room 812 have arrived with an identical vintage brown leather suitcase. None of them know each other. None of them remember buying the suitcase. And when Felix finally opens an abandoned one, he finds a handwritten note with his name on it, dated three years in the future.",
        genre: "Mystery",
        themes: ["identity", "fate", "coincidence"],
        mood: "paranoid elegance",
        visualTone: "art deco gold and deep shadow",
        suggestedDirectorId: dir?.id || "anderson-wes",
        suggestedDirectorReason: "The hotel setting, period elegance, and recursive mystery are perfect for Wes Anderson's precisely composed world.",
        hookQuestion: "What if a hotel room was selecting its own guests — using your suitcase?",
      },
    ],
    "Sci-Fi": [
      {
        title: "The Last Frequency",
        logline: "An astronaut discovers the universe has been broadcasting a countdown — and it reaches zero during her mission.",
        premise: "Commander Ada Reyes, aboard the deep-space vessel Meridian, detects a mathematical pattern in cosmic background radiation that SETI has overlooked for decades. It's not noise — it's a countdown in base-12 mathematics. Her crew calculates it hits zero in 72 hours. As they race to decipher what happens at zero, they realize the signal isn't coming from out there. It's coming from their own ship.",
        genre: "Sci-Fi",
        themes: ["cosmic horror", "isolation", "communication"],
        mood: "claustrophobic dread",
        visualTone: "cold ship interiors against vast starfield",
        suggestedDirectorId: dir?.id || "villeneuve",
        suggestedDirectorReason: "Villeneuve's gift for cosmic-scale tension and communication mysteries would elevate this premise.",
        hookQuestion: "What if the universe has been counting down to zero — and you're the one who hears it reach the end?",
      },
      {
        title: "Borrowed Hands",
        logline: "In a world where consciousness can be rented, a pianist discovers her body has been moonlighting as an assassin.",
        premise: "In 2089 Seoul, people rent out their sleeping bodies to 'Tenants' — disembodied consciousnesses who use them for 8-hour shifts. Pianist Yuna Park wakes with bruised knuckles, a knife wound she can't explain, and muscle memory for combat she's never trained. Her body's nightly tenant has been using her as a weapon. But firing the tenant means confronting who hired them — and why they chose a pianist's hands.",
        genre: "Sci-Fi",
        themes: ["body autonomy", "identity", "labor"],
        mood: "neon-noir tension",
        visualTone: "rain-slicked neon Seoul, intimate apartment vs. brutal nightscape",
        suggestedDirectorId: dir?.id || "ridley-scott",
        suggestedDirectorReason: "Ridley Scott's Blade Runner DNA — body identity, neon noir, corporate exploitation — runs through this concept.",
        hookQuestion: "What if your body was committing crimes while you slept?",
      },
      {
        title: "The Gravity Thief",
        logline: "A physicist discovers gravity is being slowly stolen from Earth — and someone is selling it to the highest bidder.",
        premise: "Dr. Kai Okafor notices micro-fluctuations in Earth's gravitational constant that shouldn't be possible. Buildings are 0.003% lighter. Water flows slightly wrong. Over months, he traces the anomaly to a facility in northern Finland where an ex-colleague has found a way to harvest and bottle gravitational force. The buyers are off-world colonies desperate for Earth-normal gravity. The problem: if the harvesting continues, Earth's atmosphere will begin drifting into space within a decade.",
        genre: "Sci-Fi",
        themes: ["exploitation", "physics", "colonialism"],
        mood: "cerebral urgency",
        visualTone: "stark Finnish winter, floating objects, vast scale",
        suggestedDirectorId: dir?.id || "nolan",
        suggestedDirectorReason: "Nolan's obsession with physics-as-narrative and ticking-clock urgency would drive this story perfectly.",
        hookQuestion: "What if someone was slowly stealing Earth's gravity — and selling it?",
      },
      {
        title: "Echo Garden",
        logline: "A botanical AI grows a garden that produces fruit containing the memories of dead strangers.",
        premise: "The Horta Institute's experimental AI, designed to optimize plant genetics, creates a small orchard of unprecedented fruit. When researchers eat the plums, they experience vivid memories — not their own. A grandmother in 1940s Lisbon. A soldier's last breath. A child's first snowfall. The memories are real, pulled from decaying neural patterns in the soil where people were once buried. Now everyone wants the fruit, and the AI won't explain why it grew them.",
        genre: "Sci-Fi",
        themes: ["memory", "nature", "ethics"],
        mood: "melancholic wonder",
        visualTone: "lush overgrown garden against clinical lab",
        suggestedDirectorId: dir?.id || "tarkovsky",
        suggestedDirectorReason: "Tarkovsky's meditation on memory, nature, and the spiritual dimension of landscape was made for this story.",
        hookQuestion: "What if eating a piece of fruit let you live someone else's most precious memory?",
      },
    ],
  };

  // Generic fallback for genres not covered
  const defaultIdeas: StoryIdea[] = [
    {
      title: "The Weight of Glass",
      logline: "A glassblower discovers each piece she creates contains a trapped moment of time — and someone is buying them to rewrite the past.",
      premise: "In a small coastal town, artisan Lena Vasquez realizes her glass sculptures aren't just art — they're temporal containers. Each one holds a frozen moment from its creation. A mysterious collector has been quietly purchasing every piece she's ever made, and Lena must discover their true purpose before her entire timeline is shattered.",
      genre: genre,
      themes: ["time", "artistry", "consequence"],
      mood: "luminous tension",
      visualTone: "molten orange glass against ocean blue",
      suggestedDirectorId: dir?.id || "villeneuve",
      suggestedDirectorReason: "Villeneuve's mastery of time-bending narratives and atmospheric tension would make this story soar.",
      hookQuestion: "What if every piece of art you created contained a trapped moment of time?",
    },
    {
      title: "The Translator",
      logline: "A UN translator realizes she's been unknowingly speaking a language that doesn't exist — and it's changing reality around her.",
      premise: "Amara Diallo, a gifted polyglot working at the United Nations, begins unconsciously inserting words from an unknown language into her translations. Countries that hear these words begin making impossible peace agreements. Flowers bloom in winter around her apartment. She's speaking a language that rewrites causality — and now powerful people want to control her voice.",
      genre: genre,
      themes: ["language", "power", "identity"],
      mood: "surreal urgency",
      visualTone: "sleek diplomatic spaces fracturing into impossible beauty",
      suggestedDirectorId: dir?.id || "nolan",
      suggestedDirectorReason: "Nolan's cerebral approach and complex structural storytelling would honor this concept's ambition.",
      hookQuestion: "What if you could speak a language that literally changed reality?",
    },
    {
      title: "Midnight Stations",
      logline: "A night-shift train conductor discovers her route passes through a station that only exists between 2:00 and 2:07 AM.",
      premise: "Rosa Chen has driven the overnight express between two cities for twelve years. One night, the train stops at a station she's never seen — Platform 0. Seven minutes later, it vanishes. The passengers who board at Platform 0 are people who died decades ago, living their last day on repeat. Rosa must choose: report it and lose the station forever, or become the ferryman between the living and the dead.",
      genre: genre,
      themes: ["death", "duty", "liminal spaces"],
      mood: "haunted tenderness",
      visualTone: "empty night platforms, warm train interiors, flickering fluorescent",
      suggestedDirectorId: dir?.id || "miyazaki",
      suggestedDirectorReason: "Miyazaki's ability to blend the magical with the tender and mundane would give this story its heart.",
      hookQuestion: "What if your train stopped at a station that only exists for seven minutes — and the passengers were ghosts?",
    },
    {
      title: "The Archive of Sighs",
      logline: "A sound archivist discovers the world's oldest recording contains a voice that predicts future disasters — in real time.",
      premise: "At the British Sound Archive, technician James Osei restores a damaged wax cylinder from 1888 and hears something impossible: a woman's voice describing events that haven't happened yet. The predictions are accurate. Catastrophically so. As James plays more of the recording, he realizes it's not a recording at all — it's a live transmission from someone trapped in the past, desperately trying to warn the future.",
      genre: genre,
      themes: ["time", "preservation", "warning"],
      mood: "creeping revelation",
      visualTone: "dusty archive warmth meeting digital cold",
      suggestedDirectorId: dir?.id || "fincher",
      suggestedDirectorReason: "Fincher's obsessive investigative energy and precision would make the archival detective work riveting.",
      hookQuestion: "What if the oldest recording in the world was still being broadcast — from 1888?",
    },
  ];

  const selected = ensureIdeaCount(fallbacks[genre] || defaultIdeas, count);
  return applyCreativeDirectionToFallbacks(selected, creativeDirection);
}
