import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Copy,
  ChevronDown,
  GripVertical,
  Film,
  Clock,
  MessageSquare,
  Clapperboard,
  FileText,
  Check,
  Pen,
  Play,
  Download,
  ChevronLeft,
  ChevronRight,
  Layers,
  StickyNote,
  Camera,
  X,
  Sparkles,
  Wand2,
  Lightbulb,
  RefreshCw,
  Settings,
  Loader2,
  ImagePlus,
  Terminal,
  ChevronUp,
  ClipboardCopy,
  Heart,
  Zap,
  Eye,
  Printer,
} from "lucide-react";
import { useStoryboards, type Panel } from "./StoryboardStore";
import { exportStoryboardToJSON, printStoryboardToPDF } from "./ExportService";
import { generateNextPanelIdeas, type PanelIdea } from "./StoryGenerator";
import { generateImageOptions, loadAISettings, type SuggestionMode, SUGGESTION_MODE_INFO, getLastUsedProvider } from "./AIService";
import { AISettingsModal } from "./AISettingsModal";
import { getDirectorById } from "./DirectorStyles";
import { generatePrompts, type GeneratedPrompts } from "./PromptGenerator";
import { toast } from "sonner";

export function StoryboardEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const {
    getStoryboard,
    updateStoryboard,
    addPanel,
    addPanelWithData,
    updatePanel,
    deletePanel,
    duplicatePanel,
    reorderPanels,
    shotTypes,
  } = useStoryboards();

  const storyboard = getStoryboard(id || "");
  const [selectedPanelId, setSelectedPanelId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(storyboard?.title || "");
  const [showShotDropdown, setShowShotDropdown] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const titleRef = useRef<HTMLInputElement>(null);

  // Idea generator state
  const [showIdeaPanel, setShowIdeaPanel] = useState(false);
  const [showModePicker, setShowModePicker] = useState(false);
  const [suggestionMode, setSuggestionMode] = useState<SuggestionMode>("free");
  const [ideas, setIdeas] = useState<PanelIdea[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedIdea, setExpandedIdea] = useState<number | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [resolvedProvider, setResolvedProvider] = useState<string>("OpenAI");
  const [refinementContext, setRefinementContext] = useState<string>("");

  // Image generation state
  const [showImageGen, setShowImageGen] = useState(false);
  const [imageOptions, setImageOptions] = useState<{ url: string; label: string }[]>([]);
  const [imageLoading, setImageLoading] = useState<Record<number, boolean>>({});

  // Settings
  const [showSettings, setShowSettings] = useState(false);

  // Prompt generator state
  const [showPrompts, setShowPrompts] = useState(false);
  const [promptTab, setPromptTab] = useState<"midjourney" | "niji" | "nanobanana">("midjourney");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const selectedPanel = storyboard?.panels.find((p) => p.id === selectedPanelId) || null;
  const selectedPanelIndex = storyboard?.panels.findIndex((p) => p.id === selectedPanelId) ?? -1;

  useEffect(() => {
    if (storyboard && !selectedPanelId && storyboard.panels.length > 0) {
      setSelectedPanelId(storyboard.panels[0].id);
    }
  }, [storyboard, selectedPanelId]);

  useEffect(() => {
    if (editingTitle && titleRef.current) {
      titleRef.current.focus();
      titleRef.current.select();
    }
  }, [editingTitle]);

  const handleTitleSave = useCallback(() => {
    if (id && titleValue.trim()) {
      updateStoryboard(id, { title: titleValue.trim() });
    }
    setEditingTitle(false);
  }, [id, titleValue, updateStoryboard]);

  const handlePanelField = useCallback(
    (field: keyof Panel, value: string) => {
      if (id && selectedPanelId) {
        updatePanel(id, selectedPanelId, { [field]: value });
      }
    },
    [id, selectedPanelId, updatePanel]
  );

  const handleAddPanel = useCallback(() => {
    if (id) addPanel(id, selectedPanelId || undefined);
  }, [id, selectedPanelId, addPanel]);

  const handleDeletePanel = useCallback(() => {
    if (id && selectedPanelId && storyboard && storyboard.panels.length > 1) {
      const idx = storyboard.panels.findIndex((p) => p.id === selectedPanelId);
      deletePanel(id, selectedPanelId);
      const nextPanel = storyboard.panels[idx + 1] || storyboard.panels[idx - 1];
      setSelectedPanelId(nextPanel?.id || null);
    }
  }, [id, selectedPanelId, storyboard, deletePanel]);

  const handleDuplicatePanel = useCallback(() => {
    if (id && selectedPanelId) duplicatePanel(id, selectedPanelId);
  }, [id, selectedPanelId, duplicatePanel]);

  // Open the mode picker (first step of "Suggest Next")
  const handleOpenModePicker = useCallback(() => {
    if (!selectedPanel || !storyboard) return;
    setShowModePicker(true);
    setShowIdeaPanel(false);
    setShowImageGen(false);
  }, [selectedPanel, storyboard]);

  // AI idea generation with mode
  const handleGenerateIdeas = useCallback(async (mode?: SuggestionMode, refine?: string) => {
    if (!selectedPanel || !storyboard) return;
    const useMode = mode || suggestionMode;
    const useRefinement = refine !== undefined ? refine : refinementContext;
    setSuggestionMode(useMode);
    setIsGenerating(true);
    setShowIdeaPanel(true);
    setShowModePicker(false);
    setExpandedIdea(null);
    setGenerationError(null);
    try {
      const newIdeas = await generateNextPanelIdeas(
        selectedPanel,
        storyboard.genre,
        selectedPanelIndex,
        storyboard.panels.length,
        storyboard.panels,
        storyboard.directorId,
        useMode,
        useRefinement || undefined
      );
      setIdeas(newIdeas);
      const { provider, model } = getLastUsedProvider();
      setResolvedProvider(provider === "openai" ? `OpenAI (${model})` : `${provider} (${model})`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed. Please try again.";
      setGenerationError(message);
    } finally {
      setIsGenerating(false);
    }
  }, [selectedPanel, storyboard, selectedPanelIndex, suggestionMode, refinementContext]);

  const handleUseIdea = useCallback(
    (idea: PanelIdea) => {
      if (!id || !selectedPanelId) return;
      addPanelWithData(
        id,
        {
          shotType: idea.shotType,
          description: idea.description,
          action: idea.action,
          dialogue: idea.dialogue,
          duration: idea.duration,
          notes: idea.notes,
          imageUrl: "",
          bgColor: ["#1e293b", "#334155", "#0f172a", "#1a1a2e", "#16213e", "#0d1b2a"][
            Math.floor(Math.random() * 6)
          ],
        },
        selectedPanelId
      );
      setShowIdeaPanel(false);
    },
    [id, selectedPanelId, addPanelWithData]
  );

  // Image generation
  const handleGenerateImages = useCallback(() => {
    if (!selectedPanel || !storyboard) return;
    const settings = loadAISettings();
    if (!settings.enableImageGen) return;
    const options = generateImageOptions(
      selectedPanel.description,
      selectedPanel.shotType,
      storyboard.genre
    );
    setImageOptions(options);
    setShowImageGen(true);
    setImageLoading({ 0: true, 1: true, 2: true });
  }, [selectedPanel, storyboard]);

  const handleSelectImage = useCallback(
    (url: string) => {
      if (id && selectedPanelId) {
        updatePanel(id, selectedPanelId, { imageUrl: url });
        setShowImageGen(false);
      }
    },
    [id, selectedPanelId, updatePanel]
  );

  // Drag handlers
  const handleDragStart = (index: number) => setDragIndex(index);
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== index && id) {
      reorderPanels(id, dragIndex, index);
      setDragIndex(index);
    }
  };
  const handleDragEnd = () => setDragIndex(null);

  if (!storyboard) {
    return (
      <div className="min-h-screen bg-[#0c0c14] flex items-center justify-center">
        <div className="text-center">
          <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400" style={{ fontWeight: 600 }}>Storyboard not found</p>
          <button
            onClick={() => navigate("/dashboard")}
            className="mt-4 text-[#58CC02] cursor-pointer hover:underline"
            style={{ fontWeight: 600 }}
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  // ─── Preview mode ──────────────────────────────────────────────
  if (previewMode) {
    const panel = storyboard.panels[previewIndex];
    return (
      <div className="min-h-screen bg-[#08080e] flex flex-col">
        <header className="flex items-center justify-between px-4 sm:px-6 py-4 gap-3">
          <button
            onClick={() => setPreviewMode(false)}
            className="text-white/60 hover:text-white transition-colors cursor-pointer flex items-center gap-2"
          >
            <X className="w-5 h-5" />
            <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Exit Preview</span>
          </button>
          <span className="text-white/40" style={{ fontSize: "0.85rem" }}>
            {previewIndex + 1} / {storyboard.panels.length}
          </span>
        </header>
        <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-4">
          <AnimatePresence mode="wait">
            {panel && (
              <motion.div
                key={panel.id}
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60 }}
                transition={{ duration: 0.35 }}
                className="w-full max-w-4xl"
              >
                <div
                  className="aspect-video rounded-2xl overflow-hidden relative mb-6"
                  style={{ backgroundColor: panel.bgColor }}
                >
                  {panel.imageUrl ? (
                    <img src={panel.imageUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Film className="w-20 h-20 text-white/10" />
                    </div>
                  )}
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span
                      className="px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-sm text-white"
                      style={{ fontSize: "0.8rem", fontWeight: 700 }}
                    >
                      #{previewIndex + 1}
                    </span>
                    <span
                      className="px-3 py-1.5 rounded-full bg-[#1CB0F6]/80 backdrop-blur-sm text-white"
                      style={{ fontSize: "0.8rem", fontWeight: 600 }}
                    >
                      {panel.shotType}
                    </span>
                  </div>
                  <div className="absolute bottom-4 right-4">
                    <span
                      className="px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-sm text-white/80 flex items-center gap-1.5"
                      style={{ fontSize: "0.8rem" }}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {panel.duration}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  {panel.description && (
                    <div>
                      <span className="text-white/40 uppercase block mb-1.5" style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em" }}>Description</span>
                      <p className="text-white/80" style={{ fontSize: "0.95rem", lineHeight: 1.5 }}>{panel.description}</p>
                    </div>
                  )}
                  {panel.action && (
                    <div>
                      <span className="text-white/40 uppercase block mb-1.5" style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em" }}>Action</span>
                      <p className="text-white/80" style={{ fontSize: "0.95rem", lineHeight: 1.5 }}>{panel.action}</p>
                    </div>
                  )}
                  {panel.dialogue && (
                    <div>
                      <span className="text-white/40 uppercase block mb-1.5" style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em" }}>Dialogue</span>
                      <p className="text-white/80 italic" style={{ fontSize: "0.95rem", lineHeight: 1.5 }}>{panel.dialogue}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="flex items-center justify-center gap-4 pb-8">
          <button
            onClick={() => setPreviewIndex((i) => Math.max(0, i - 1))}
            disabled={previewIndex === 0}
            className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 cursor-pointer transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-1.5">
            {storyboard.panels.map((_, i) => (
              <button
                key={i}
                onClick={() => setPreviewIndex(i)}
                className={`w-2.5 h-2.5 rounded-full cursor-pointer transition-all ${i === previewIndex ? "bg-white scale-125" : "bg-white/30 hover:bg-white/50"
                  }`}
              />
            ))}
          </div>
          <button
            onClick={() => setPreviewIndex((i) => Math.min(storyboard.panels.length - 1, i + 1))}
            disabled={previewIndex === storyboard.panels.length - 1}
            className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 cursor-pointer transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  // ─── Main editor ───────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0c0c14] flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#111119] border-b border-white/[0.06] px-3 sm:px-4 md:px-6 py-3 flex items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <button
            onClick={() => navigate("/dashboard")}
            className="p-2 rounded-xl hover:bg-white/[0.06] text-gray-400 hover:text-gray-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <div className="w-8 h-8 bg-gradient-to-br from-[#58CC02] to-[#46a302] rounded-lg flex items-center justify-center">
              <Pen className="w-4 h-4 text-white" />
            </div>
            {editingTitle ? (
              <input
                ref={titleRef}
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                onBlur={handleTitleSave}
                onKeyDown={(e) => e.key === "Enter" && handleTitleSave()}
                className="px-2 py-1 rounded-lg border border-[#58CC02]/50 bg-[#58CC02]/10 text-gray-100 focus:outline-none min-w-0"
                style={{ fontWeight: 700, fontSize: "1.05rem" }}
              />
            ) : (
              <button
                onClick={() => { setTitleValue(storyboard.title); setEditingTitle(true); }}
                className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer min-w-0"
              >
                <span className="text-gray-100 truncate" style={{ fontWeight: 700, fontSize: "1.05rem", maxWidth: "min(42vw, 280px)" }}>{storyboard.title}</span>
                <Pen className="w-3.5 h-3.5 text-gray-500" />
              </button>
            )}
          </div>
          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-white/[0.06] text-gray-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>{storyboard.genre}</span>
          {storyboard.directorId && (() => {
            const dir = getDirectorById(storyboard.directorId);
            return dir ? (
              <span className="hidden md:inline-flex px-2.5 py-1 rounded-full items-center gap-1.5" style={{ fontSize: "0.75rem", fontWeight: 600, backgroundColor: dir.accentColor + "20", color: dir.accentColor }}>
                <Clapperboard className="w-3 h-3" />
                {dir.name}
              </span>
            ) : null;
          })()}
          <span className="hidden md:flex items-center gap-1 text-gray-500" style={{ fontSize: "0.8rem" }}>
            <Layers className="w-3.5 h-3.5" />{storyboard.panels.length} panels
          </span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-xl border border-white/10 text-gray-500 hover:text-gray-300 hover:bg-white/[0.04] cursor-pointer transition-all"
            title="AI Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            onClick={handleOpenModePicker}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400 hover:bg-violet-500/15 cursor-pointer transition-all"
            style={{ fontSize: "0.85rem", fontWeight: 600 }}
          >
            <Wand2 className="w-4 h-4" />
            <span className="hidden sm:inline">Suggest Next</span>
          </button>
          <button
            onClick={() => { setPreviewIndex(0); setPreviewMode(true); }}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl border border-white/10 text-gray-300 hover:bg-white/[0.04] cursor-pointer transition-all"
            style={{ fontSize: "0.85rem", fontWeight: 600 }}
          >
            <Play className="w-4 h-4" />
            <span className="hidden sm:inline">Preview</span>
          </button>
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-white cursor-pointer transition-all hover:brightness-110"
              style={{ fontSize: "0.85rem", fontWeight: 700, background: "#58CC02", boxShadow: "0 3px 0 #46a302" }}
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${showExportMenu ? "rotate-180" : ""}`} />
            </button>
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-2 bg-[#1a1a28] border border-white/10 rounded-xl shadow-xl py-1 z-50 min-w-[160px]" onClick={() => setShowExportMenu(false)}>
                <button
                  onClick={() => exportStoryboardToJSON(storyboard)}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-gray-300 hover:bg-white/[0.06] hover:text-white cursor-pointer transition-colors text-left"
                  style={{ fontSize: "0.85rem" }}
                >
                  <Download className="w-4 h-4" />
                  <span>Download JSON</span>
                </button>
                <button
                  onClick={printStoryboardToPDF}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-gray-300 hover:bg-white/[0.06] hover:text-white cursor-pointer transition-colors text-left"
                  style={{ fontSize: "0.85rem" }}
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / PDF</span>
                </button>
              </div>
            )}
            {/* Overlay to close menu */}
            {showExportMenu && <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden flex-col xl:flex-row">
        {/* Panels Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 max-w-5xl mx-auto">
            {storyboard.panels.map((panel, idx) => (
              <motion.div
                key={panel.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e as unknown as React.DragEvent, idx)}
                onDragEnd={handleDragEnd}
                onClick={() => { setSelectedPanelId(panel.id); setShowIdeaPanel(false); setShowImageGen(false); setShowModePicker(false); }}
                className={`rounded-2xl overflow-hidden border-2 cursor-pointer transition-all hover:shadow-lg hover:shadow-black/20 ${selectedPanelId === panel.id
                    ? "border-[#58CC02] shadow-lg shadow-emerald-500/10"
                    : "border-white/[0.06] hover:border-white/[0.12]"
                  } ${dragIndex === idx ? "opacity-50" : ""}`}
              >
                <div className="aspect-video relative overflow-hidden" style={{ backgroundColor: panel.bgColor }}>
                  {panel.imageUrl ? (
                    <img src={panel.imageUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Film className="w-10 h-10 text-white/10" />
                    </div>
                  )}
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-black/50 backdrop-blur-sm text-white" style={{ fontSize: "0.7rem", fontWeight: 700 }}>{idx + 1}</span>
                    <span className="px-2 py-0.5 rounded-md bg-[#1CB0F6]/80 backdrop-blur-sm text-white" style={{ fontSize: "0.65rem", fontWeight: 600 }}>{panel.shotType}</span>
                  </div>
                  <div className="absolute top-2 right-2">
                    <div className="p-1 rounded-md bg-black/30 backdrop-blur-sm text-white/70 cursor-grab active:cursor-grabbing">
                      <GripVertical className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  {panel.duration && (
                    <div className="absolute bottom-2 right-2">
                      <span className="px-2 py-0.5 rounded-md bg-black/50 backdrop-blur-sm text-white/70 flex items-center gap-1" style={{ fontSize: "0.65rem" }}>
                        <Clock className="w-3 h-3" />{panel.duration}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3 bg-[#151520]">
                  <p className="text-gray-300 line-clamp-2" style={{ fontSize: "0.8rem", lineHeight: 1.4 }}>
                    {panel.description || <span className="text-gray-600 italic">No description...</span>}
                  </p>
                  {panel.dialogue && (
                    <p className="text-violet-400 mt-1 line-clamp-1 flex items-center gap-1" style={{ fontSize: "0.75rem" }}>
                      <MessageSquare className="w-3 h-3 shrink-0" />
                      <span className="italic truncate">{panel.dialogue}</span>
                    </p>
                  )}
                </div>
              </motion.div>
            ))}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAddPanel}
              className="border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#58CC02]/40 hover:bg-[#58CC02]/5 transition-all min-h-[170px] sm:min-h-[200px]"
            >
              <div className="w-10 h-10 bg-emerald-500/15 rounded-xl flex items-center justify-center">
                <Plus className="w-5 h-5 text-[#58CC02]" />
              </div>
              <span className="text-gray-500" style={{ fontWeight: 600, fontSize: "0.85rem" }}>Add Panel</span>
            </motion.button>
          </div>
        </div>

        {/* Right Sidebar */}
        <AnimatePresence>
          {(selectedPanel || showIdeaPanel || showModePicker) && (
            <motion.aside
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={{ type: "spring", damping: 24, stiffness: 280 }}
              className="w-full xl:w-80 bg-[#111119] border-t xl:border-t-0 xl:border-l border-white/[0.06] overflow-y-auto shrink-0 max-h-[56vh] xl:max-h-none"
            >
              <div className="p-5">
                {/* ─── Suggestion Mode Picker ─── */}
                {showModePicker && selectedPanel && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center">
                          <Wand2 className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-gray-100" style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                          How to Suggest?
                        </span>
                      </div>
                      <button
                        onClick={() => setShowModePicker(false)}
                        className="p-1.5 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Current shot analysis preview */}
                    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Eye className="w-3.5 h-3.5 text-[#1CB0F6]" />
                        <span className="text-[#1CB0F6] uppercase" style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.08em" }}>
                          Analyzing Panel {selectedPanelIndex + 1}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400" style={{ fontSize: "0.65rem", fontWeight: 700 }}>{selectedPanel.shotType}</span>
                          {selectedPanel.duration && <span className="text-gray-500 flex items-center gap-1" style={{ fontSize: "0.65rem" }}><Clock className="w-3 h-3" />{selectedPanel.duration}</span>}
                        </div>
                        {selectedPanel.description ? (
                          <p className="text-gray-300" style={{ fontSize: "0.75rem", lineHeight: 1.4 }}>
                            {selectedPanel.description.slice(0, 120)}{selectedPanel.description.length > 120 ? "..." : ""}
                          </p>
                        ) : (
                          <p className="text-gray-600 italic" style={{ fontSize: "0.75rem" }}>No description yet — AI will infer from context</p>
                        )}
                        {selectedPanel.dialogue && (
                          <p className="text-violet-400 italic flex items-start gap-1" style={{ fontSize: "0.72rem" }}>
                            <MessageSquare className="w-3 h-3 shrink-0 mt-0.5" />
                            {selectedPanel.dialogue.slice(0, 80)}{selectedPanel.dialogue.length > 80 ? "..." : ""}
                          </p>
                        )}
                        {selectedPanel.action && (
                          <p className="text-amber-400/70 flex items-start gap-1" style={{ fontSize: "0.72rem" }}>
                            <Clapperboard className="w-3 h-3 shrink-0 mt-0.5" />
                            {selectedPanel.action.slice(0, 80)}{selectedPanel.action.length > 80 ? "..." : ""}
                          </p>
                        )}
                        {selectedPanel.notes && (
                          <p className="text-gray-500 flex items-start gap-1" style={{ fontSize: "0.68rem" }}>
                            <StickyNote className="w-3 h-3 shrink-0 mt-0.5" />
                            {selectedPanel.notes.slice(0, 80)}{selectedPanel.notes.length > 80 ? "..." : ""}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Mode selection */}
                    <p className="text-gray-400 mb-3" style={{ fontSize: "0.75rem" }}>
                      Choose how the AI should approach the next shot:
                    </p>

                    <div className="space-y-2">
                      {(Object.entries(SUGGESTION_MODE_INFO) as [SuggestionMode, typeof SUGGESTION_MODE_INFO[SuggestionMode]][]).map(([mode, info]) => {
                        // Hide "Director's Eye" if no director is assigned
                        if (mode === "director" && !storyboard.directorId) return null;
                        const ModeIcon = mode === "director" ? Clapperboard
                          : mode === "genre" ? Film
                            : mode === "flow" ? Camera
                              : mode === "emotional" ? Heart
                                : mode === "contrast" ? Zap
                                  : Sparkles;
                        const directorInfo = mode === "director" && storyboard.directorId ? getDirectorById(storyboard.directorId) : null;
                        return (
                          <motion.button
                            key={mode}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleGenerateIdeas(mode)}
                            className="w-full flex items-start gap-3 p-3 rounded-xl border border-white/[0.06] hover:border-opacity-100 cursor-pointer transition-all text-left group"
                            style={{ "--mode-color": info.color } as React.CSSProperties}
                          >
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all group-hover:scale-110"
                              style={{ backgroundColor: info.color + "20" }}
                            >
                              <ModeIcon className="w-4 h-4" style={{ color: info.color }} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-gray-200 group-hover:text-white transition-colors" style={{ fontWeight: 700, fontSize: "0.82rem" }}>
                                  {info.label}
                                </span>
                                {directorInfo && (
                                  <span className="px-1.5 py-0.5 rounded-full text-white/70" style={{ fontSize: "0.6rem", fontWeight: 600, backgroundColor: directorInfo.accentColor + "30", color: directorInfo.accentColor }}>
                                    {directorInfo.name.split(" ").pop()}
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-500 group-hover:text-gray-400 transition-colors" style={{ fontSize: "0.72rem", lineHeight: 1.3 }}>
                                {info.description}
                              </p>
                            </div>
                            <Wand2 className="w-3.5 h-3.5 text-gray-600 group-hover:text-gray-400 shrink-0 mt-1.5 transition-colors" />
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/[0.06]" />
                  </div>
                )}

                {/* ─── Idea Generator Panel ─── */}
                {showIdeaPanel && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center">
                          <Wand2 className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-gray-100" style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                          AI Suggestions
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setShowIdeaPanel(false); setShowModePicker(true); }}
                          className="p-1.5 rounded-lg hover:bg-violet-500/10 text-violet-400 cursor-pointer transition-colors"
                          title="Change suggestion mode"
                        >
                          <Settings className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleGenerateIdeas()}
                          className="p-1.5 rounded-lg hover:bg-violet-500/10 text-violet-400 cursor-pointer transition-colors"
                          title="Regenerate with same mode"
                        >
                          <RefreshCw className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`} />
                        </button>
                        <button
                          onClick={() => setShowIdeaPanel(false)}
                          className="p-1.5 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Mode + Provider badge */}
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span
                        className="px-2 py-0.5 rounded-full flex items-center gap-1"
                        style={{ fontSize: "0.65rem", fontWeight: 600, backgroundColor: SUGGESTION_MODE_INFO[suggestionMode].color + "20", color: SUGGESTION_MODE_INFO[suggestionMode].color }}
                      >
                        {suggestionMode === "director" ? <Clapperboard className="w-3 h-3" />
                          : suggestionMode === "genre" ? <Film className="w-3 h-3" />
                            : suggestionMode === "flow" ? <Camera className="w-3 h-3" />
                              : suggestionMode === "emotional" ? <Heart className="w-3 h-3" />
                                : suggestionMode === "contrast" ? <Zap className="w-3 h-3" />
                                  : <Sparkles className="w-3 h-3" />}
                        {SUGGESTION_MODE_INFO[suggestionMode].label}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full flex items-center gap-1 ${resolvedProvider.startsWith("OpenAI")
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-violet-500/15 text-violet-400"
                          }`}
                        style={{ fontSize: "0.65rem", fontWeight: 600 }}
                      >
                        <Sparkles className="w-3 h-3" />
                        {isGenerating ? "Generating..." : resolvedProvider}
                      </span>
                    </div>

                    {selectedPanel && (
                      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2 mb-4 flex items-start gap-2" style={{ fontSize: "0.75rem" }}>
                        <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span className="text-gray-400">
                          Based on panel {selectedPanelIndex + 1}:{" "}
                          <span className="text-gray-300" style={{ fontWeight: 600 }}>
                            {selectedPanel.description?.slice(0, 60) || "current scene"}
                            {(selectedPanel.description?.length || 0) > 60 ? "..." : ""}
                          </span>
                        </span>
                      </div>
                    )}

                    {generationError && (
                      <div className="bg-amber-500/10 border border-amber-500/15 rounded-xl px-3 py-2 mb-3 text-amber-400" style={{ fontSize: "0.75rem" }}>
                        {generationError}
                      </div>
                    )}

                    {/* Top-level shot analysis (from first idea) */}
                    {!isGenerating && ideas.length > 0 && ideas[0].shotAnalysis && (
                      <div className="bg-[#1CB0F6]/8 border border-[#1CB0F6]/15 rounded-xl p-3 mb-4">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Eye className="w-3.5 h-3.5 text-[#1CB0F6]" />
                          <span className="text-[#1CB0F6] uppercase" style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.08em" }}>
                            AI Shot Analysis
                          </span>
                        </div>
                        <p className="text-[#1CB0F6]/70" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
                          {ideas[0].shotAnalysis}
                        </p>
                      </div>
                    )}

                    {isGenerating ? (
                      <div className="space-y-3">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.15 }}
                            className="rounded-xl border border-white/[0.06] p-4"
                          >
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-16 h-4 bg-white/[0.06] rounded-full animate-pulse" />
                              <div className="w-12 h-4 bg-white/[0.06] rounded-full animate-pulse" />
                            </div>
                            <div className="space-y-2">
                              <div className="w-full h-3 bg-white/[0.06] rounded animate-pulse" />
                              <div className="w-4/5 h-3 bg-white/[0.06] rounded animate-pulse" />
                            </div>
                          </motion.div>
                        ))}
                        <div className="text-center py-2">
                          <span className="flex items-center justify-center gap-2" style={{ fontSize: "0.8rem", fontWeight: 600, color: SUGGESTION_MODE_INFO[suggestionMode].color }}>
                            <Sparkles className="w-4 h-4 animate-pulse" />
                            Analyzing shot & generating {SUGGESTION_MODE_INFO[suggestionMode].label}...
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {ideas.map((idea, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={`rounded-xl border cursor-pointer transition-all overflow-hidden ${expandedIdea === i
                                ? "border-violet-500/30 bg-violet-500/5 shadow-sm"
                                : "border-white/[0.06] hover:border-violet-500/20 hover:bg-white/[0.02]"
                              }`}
                            onClick={() => setExpandedIdea(expandedIdea === i ? null : i)}
                          >
                            <div className="p-3.5">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-400" style={{ fontSize: "0.7rem", fontWeight: 700 }}>{idea.shotType}</span>
                                <span className="px-2 py-0.5 rounded-md bg-white/[0.06] text-gray-400" style={{ fontSize: "0.65rem", fontWeight: 600 }}>{idea.duration}</span>
                                <span className="ml-auto text-violet-400" style={{ fontSize: "0.65rem", fontWeight: 600 }}>Idea {i + 1}</span>
                              </div>
                              <p className={`text-gray-300 ${expandedIdea === i ? "" : "line-clamp-2"}`} style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>
                                {idea.description}
                              </p>

                              <AnimatePresence>
                                {expandedIdea === i && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                  >
                                    {/* Shot Analysis — what the AI saw */}
                                    {idea.shotAnalysis && (
                                      <div className="mt-2.5 bg-[#1CB0F6]/8 border border-[#1CB0F6]/15 rounded-lg px-2.5 py-2 flex items-start gap-1.5">
                                        <Eye className="w-3 h-3 text-[#1CB0F6] shrink-0 mt-0.5" />
                                        <div>
                                          <span className="text-[#1CB0F6] uppercase block mb-0.5" style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.08em" }}>Shot Analysis</span>
                                          <p className="text-[#1CB0F6]/70" style={{ fontSize: "0.72rem", lineHeight: 1.4 }}>{idea.shotAnalysis}</p>
                                        </div>
                                      </div>
                                    )}
                                    {idea.action && (
                                      <div className="mt-2.5">
                                        <span className="text-gray-500 uppercase" style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.08em" }}>Action</span>
                                        <p className="text-gray-400 mt-0.5" style={{ fontSize: "0.78rem", lineHeight: 1.4 }}>{idea.action}</p>
                                      </div>
                                    )}
                                    {idea.dialogue && (
                                      <div className="mt-2">
                                        <span className="text-gray-500 uppercase" style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.08em" }}>Dialogue</span>
                                        <p className="text-violet-400 italic mt-0.5" style={{ fontSize: "0.78rem" }}>{idea.dialogue}</p>
                                      </div>
                                    )}
                                    {idea.notes && (
                                      <div className="mt-2">
                                        <span className="text-gray-500 uppercase" style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.08em" }}>Mood / Notes</span>
                                        <p className="text-gray-500 mt-0.5" style={{ fontSize: "0.72rem", lineHeight: 1.4 }}>{idea.notes}</p>
                                      </div>
                                    )}
                                    <div className="mt-2.5 bg-amber-500/10 border border-amber-500/10 rounded-lg px-2.5 py-2 flex items-start gap-1.5">
                                      <Lightbulb className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                                      <p className="text-amber-300/70" style={{ fontSize: "0.72rem", lineHeight: 1.4 }}>{idea.reasoning}</p>
                                    </div>
                                    <button
                                      onClick={(e) => { e.stopPropagation(); handleUseIdea(idea); }}
                                      className="w-full mt-3 flex items-center justify-center gap-2 py-2.5 rounded-xl text-white cursor-pointer transition-all hover:brightness-110 active:translate-y-0.5"
                                      style={{ fontWeight: 700, fontSize: "0.8rem", background: "linear-gradient(135deg, #8B5CF6, #7C3AED)", boxShadow: "0 3px 0 #6D28D9" }}
                                    >
                                      <Sparkles className="w-3.5 h-3.5" />Use This Idea
                                    </button>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}

                    {/* Refinement input */}
                    {!isGenerating && (
                      <div className="mt-4">
                        <div className="flex items-center gap-1.5 mb-2">
                          <MessageSquare className="w-3.5 h-3.5 text-violet-400" />
                          <span className="text-gray-400" style={{ fontSize: "0.72rem", fontWeight: 600 }}>
                            Refine suggestions
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={refinementContext}
                            onChange={(e) => setRefinementContext(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && refinementContext.trim()) {
                                handleGenerateIdeas(suggestionMode, refinementContext);
                              }
                            }}
                            placeholder='e.g. "make it darker" or "no dialogue, more action"'
                            className="flex-1 px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-all"
                            style={{ fontSize: "0.78rem" }}
                          />
                          <button
                            onClick={() => { if (refinementContext.trim()) handleGenerateIdeas(suggestionMode, refinementContext); }}
                            disabled={!refinementContext.trim()}
                            className="px-3 py-2 rounded-xl text-white cursor-pointer transition-all hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                            style={{ background: "linear-gradient(135deg, #8B5CF6, #7C3AED)", fontSize: "0.78rem", fontWeight: 600 }}
                            title="Regenerate with this direction"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {refinementContext.trim() && (
                          <button
                            onClick={() => setRefinementContext("")}
                            className="mt-1.5 text-gray-600 hover:text-gray-400 transition-colors"
                            style={{ fontSize: "0.68rem" }}
                          >
                            × clear refinement
                          </button>
                        )}
                      </div>
                    )}

                    <div className="mt-4 pt-4 border-t border-white/[0.06]" />
                  </div>
                )}

                {/* ─── Image Generation Panel ─── */}
                {showImageGen && selectedPanel && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                          <ImagePlus className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-gray-100" style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                          AI Generated Images
                        </span>
                      </div>
                      <button
                        onClick={() => setShowImageGen(false)}
                        className="p-1.5 rounded-lg hover:bg-white/[0.06] text-gray-500 cursor-pointer transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400" style={{ fontSize: "0.65rem", fontWeight: 600 }}>FREE</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 flex items-center gap-1" style={{ fontSize: "0.65rem", fontWeight: 600 }}>
                        <Sparkles className="w-3 h-3" /> Pollinations AI
                      </span>
                    </div>

                    <p className="text-gray-400 mb-3" style={{ fontSize: "0.75rem" }}>
                      Generated from: <span className="text-gray-300" style={{ fontWeight: 600 }}>"{selectedPanel.description?.slice(0, 50) || "panel description"}..."</span>
                    </p>

                    <div className="space-y-3">
                      {imageOptions.map((opt, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="rounded-xl border border-white/[0.06] overflow-hidden hover:border-violet-500/20 transition-all group"
                        >
                          <div className="aspect-video bg-white/[0.03] relative overflow-hidden">
                            {imageLoading[i] && (
                              <div className="absolute inset-0 flex items-center justify-center bg-white/[0.03] z-10">
                                <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
                              </div>
                            )}
                            <img
                              src={opt.url}
                              alt={opt.label}
                              className="w-full h-full object-cover"
                              onLoad={() => setImageLoading((prev) => ({ ...prev, [i]: false }))}
                              onError={() => setImageLoading((prev) => ({ ...prev, [i]: false }))}
                            />
                          </div>
                          <div className="flex items-center justify-between p-2.5 bg-[#151520]">
                            <span className="text-gray-300" style={{ fontSize: "0.78rem", fontWeight: 600 }}>{opt.label}</span>
                            <button
                              onClick={() => handleSelectImage(opt.url)}
                              className="px-3 py-1.5 rounded-lg bg-violet-500 text-white hover:bg-violet-600 cursor-pointer transition-all flex items-center gap-1"
                              style={{ fontSize: "0.72rem", fontWeight: 700 }}
                            >
                              <Check className="w-3 h-3" />Use
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <button
                      onClick={handleGenerateImages}
                      className="w-full mt-3 flex items-center justify-center gap-2 py-2 rounded-xl border border-white/10 text-gray-400 hover:bg-white/[0.04] cursor-pointer transition-all"
                      style={{ fontSize: "0.78rem", fontWeight: 600 }}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />Regenerate Images
                    </button>

                    <div className="mt-4 pt-4 border-t border-white/[0.06]" />
                  </div>
                )}

                {/* ─── Panel Properties ─── */}
                {selectedPanel && (
                  <>
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-[#58CC02] text-white flex items-center justify-center" style={{ fontSize: "0.75rem", fontWeight: 700 }}>
                          {selectedPanelIndex + 1}
                        </span>
                        <span className="text-gray-100" style={{ fontWeight: 700, fontSize: "0.95rem" }}>Panel Properties</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={handleDuplicatePanel} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-gray-500 hover:text-gray-300 cursor-pointer transition-colors" title="Duplicate">
                          <Copy className="w-4 h-4" />
                        </button>
                        <button onClick={handleDeletePanel} disabled={storyboard.panels.length <= 1} className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 cursor-pointer transition-colors disabled:opacity-30" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* AI action buttons */}
                    {!showIdeaPanel && !showImageGen && !showModePicker && (
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        <button
                          onClick={handleOpenModePicker}
                          className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-dashed border-violet-500/20 text-violet-400 hover:bg-violet-500/10 hover:border-violet-500/30 cursor-pointer transition-all"
                          style={{ fontSize: "0.75rem", fontWeight: 600 }}
                        >
                          <Wand2 className="w-3.5 h-3.5" />
                          Suggest Next
                        </button>
                        <button
                          onClick={handleGenerateImages}
                          className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-dashed border-amber-500/20 text-amber-400 hover:bg-amber-500/10 hover:border-amber-500/30 cursor-pointer transition-all"
                          style={{ fontSize: "0.75rem", fontWeight: 600 }}
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          Generate Image
                        </button>
                      </div>
                    )}

                    {/* Shot Type */}
                    <div className="mb-4">
                      <label className="flex items-center gap-1.5 text-gray-500 mb-1.5" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                        <Camera className="w-3.5 h-3.5" />SHOT TYPE
                      </label>
                      <div className="relative">
                        <button
                          onClick={() => setShowShotDropdown(!showShotDropdown)}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 hover:border-white/20 cursor-pointer transition-all"
                          style={{ fontSize: "0.85rem", fontWeight: 600 }}
                        >
                          {selectedPanel.shotType}
                          <ChevronDown className="w-4 h-4 text-gray-500" />
                        </button>
                        {showShotDropdown && (
                          <div className="absolute top-full left-0 right-0 mt-1 bg-[#1a1a28] border border-white/10 rounded-xl shadow-lg py-1 z-10 max-h-48 overflow-y-auto">
                            {shotTypes.map((type) => (
                              <button
                                key={type}
                                onClick={() => { handlePanelField("shotType", type); setShowShotDropdown(false); }}
                                className={`w-full text-left px-3 py-2 hover:bg-white/[0.04] cursor-pointer transition-colors flex items-center justify-between ${selectedPanel.shotType === type ? "text-[#58CC02]" : "text-gray-300"}`}
                                style={{ fontSize: "0.85rem", fontWeight: selectedPanel.shotType === type ? 700 : 400 }}
                              >
                                {type}
                                {selectedPanel.shotType === type && <Check className="w-4 h-4 text-[#58CC02]" />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Duration */}
                    <div className="mb-4">
                      <label className="flex items-center gap-1.5 text-gray-500 mb-1.5" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                        <Clock className="w-3.5 h-3.5" />DURATION
                      </label>
                      <input
                        type="text" value={selectedPanel.duration} onChange={(e) => handlePanelField("duration", e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 focus:outline-none focus:border-[#58CC02]/50 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                        style={{ fontSize: "0.85rem" }} placeholder="e.g. 3s"
                      />
                    </div>

                    {/* Description */}
                    <div className="mb-4">
                      <label className="flex items-center gap-1.5 text-gray-500 mb-1.5" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                        <FileText className="w-3.5 h-3.5" />DESCRIPTION
                      </label>
                      <textarea
                        value={selectedPanel.description} onChange={(e) => handlePanelField("description", e.target.value)} rows={3}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 focus:outline-none focus:border-[#58CC02]/50 focus:ring-2 focus:ring-emerald-500/15 transition-all resize-none"
                        style={{ fontSize: "0.85rem", lineHeight: 1.5 }} placeholder="Describe what's happening in this scene..."
                      />
                    </div>

                    {/* Action */}
                    <div className="mb-4">
                      <label className="flex items-center gap-1.5 text-gray-500 mb-1.5" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                        <Clapperboard className="w-3.5 h-3.5" />ACTION / CAMERA
                      </label>
                      <textarea
                        value={selectedPanel.action} onChange={(e) => handlePanelField("action", e.target.value)} rows={2}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 focus:outline-none focus:border-[#58CC02]/50 focus:ring-2 focus:ring-emerald-500/15 transition-all resize-none"
                        style={{ fontSize: "0.85rem", lineHeight: 1.5 }} placeholder="Camera movement, character actions..."
                      />
                    </div>

                    {/* Dialogue */}
                    <div className="mb-4">
                      <label className="flex items-center gap-1.5 text-gray-500 mb-1.5" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                        <MessageSquare className="w-3.5 h-3.5" />DIALOGUE
                      </label>
                      <textarea
                        value={selectedPanel.dialogue} onChange={(e) => handlePanelField("dialogue", e.target.value)} rows={2}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 focus:outline-none focus:border-[#58CC02]/50 focus:ring-2 focus:ring-emerald-500/15 transition-all resize-none"
                        style={{ fontSize: "0.85rem", lineHeight: 1.5 }} placeholder={'"Character dialogue..."'}
                      />
                    </div>

                    {/* Notes */}
                    <div className="mb-4">
                      <label className="flex items-center gap-1.5 text-gray-500 mb-1.5" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                        <StickyNote className="w-3.5 h-3.5" />NOTES
                      </label>
                      <textarea
                        value={selectedPanel.notes} onChange={(e) => handlePanelField("notes", e.target.value)} rows={2}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 focus:outline-none focus:border-[#58CC02]/50 focus:ring-2 focus:ring-emerald-500/15 transition-all resize-none"
                        style={{ fontSize: "0.85rem", lineHeight: 1.5 }} placeholder="Sound effects, mood, lighting..."
                      />
                    </div>

                    {/* Image URL */}
                    <div className="mb-4">
                      <label className="flex items-center gap-1.5 text-gray-500 mb-1.5" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                        <Film className="w-3.5 h-3.5" />REFERENCE IMAGE URL
                      </label>
                      <input
                        type="text" value={selectedPanel.imageUrl} onChange={(e) => handlePanelField("imageUrl", e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 focus:outline-none focus:border-[#58CC02]/50 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                        style={{ fontSize: "0.85rem" }} placeholder="Paste an image URL..."
                      />
                    </div>

                    {/* Background Color */}
                    <div className="mb-4">
                      <label className="flex items-center gap-1.5 text-gray-500 mb-2" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em" }}>PANEL COLOR</label>
                      <div className="flex flex-wrap gap-2">
                        {["#1e293b", "#334155", "#0f172a", "#1a1a2e", "#16213e", "#0d1b2a", "#2d3436", "#1b2631", "#7f1d1d", "#713f12", "#14532d", "#1e3a5f"].map((color) => (
                          <button
                            key={color}
                            onClick={() => handlePanelField("bgColor", color)}
                            className={`w-7 h-7 rounded-lg cursor-pointer transition-all ${selectedPanel.bgColor === color ? "ring-2 ring-[#58CC02] ring-offset-2 ring-offset-[#111119] scale-110" : "hover:scale-110"}`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* ─── Image Gen Prompts ─── */}
                    <div className="mt-2 pt-4 border-t border-white/[0.06]">
                      <button
                        onClick={() => setShowPrompts(!showPrompts)}
                        className="w-full flex items-center justify-between py-2 cursor-pointer group"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                            <Terminal className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-gray-200 group-hover:text-white transition-colors" style={{ fontWeight: 700, fontSize: "0.85rem" }}>
                            Image Prompts
                          </span>
                          <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400" style={{ fontSize: "0.6rem", fontWeight: 700 }}>
                            MJ + Niji + NB
                          </span>
                        </div>
                        {showPrompts ? (
                          <ChevronUp className="w-4 h-4 text-gray-500" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-500" />
                        )}
                      </button>

                      <AnimatePresence>
                        {showPrompts && (() => {
                          const prompts = generatePrompts(
                            selectedPanel,
                            storyboard.genre,
                            storyboard.directorId
                          );

                          const handleCopy = (text: string, field: string) => {
                            // Use fallback copy since Clipboard API may be blocked by permissions policy
                            const copyFallback = (str: string): boolean => {
                              try {
                                const ta = document.createElement('textarea');
                                ta.value = str;
                                ta.style.position = 'fixed';
                                ta.style.left = '-9999px';
                                ta.style.top = '-9999px';
                                ta.style.opacity = '0';
                                document.body.appendChild(ta);
                                ta.focus();
                                ta.select();
                                const ok = document.execCommand('copy');
                                document.body.removeChild(ta);
                                return ok;
                              } catch { return false; }
                            };

                            const doCopy = async () => {
                              try {
                                await navigator.clipboard.writeText(text);
                                return true;
                              } catch {
                                return copyFallback(text);
                              }
                            };

                            doCopy().then((ok) => {
                              if (ok) {
                                setCopiedField(field);
                                toast.success("Prompt copied to clipboard!");
                                setTimeout(() => setCopiedField(null), 2000);
                              } else {
                                toast.error("Copy failed — select and copy manually");
                              }
                            });
                          };

                          return (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              {/* Tab switcher */}
                              <div className="flex gap-1 mt-3 mb-3 p-1 rounded-lg bg-white/[0.03]">
                                <button
                                  onClick={() => setPromptTab("midjourney")}
                                  className={`flex-1 py-1.5 rounded-md cursor-pointer transition-all flex items-center justify-center gap-1.5 ${promptTab === "midjourney"
                                      ? "bg-cyan-500/15 text-cyan-400"
                                      : "text-gray-500 hover:text-gray-300"
                                    }`}
                                  style={{ fontSize: "0.72rem", fontWeight: 700 }}
                                >
                                  MJ V7
                                </button>
                                <button
                                  onClick={() => setPromptTab("niji")}
                                  className={`flex-1 py-1.5 rounded-md cursor-pointer transition-all flex items-center justify-center gap-1.5 ${promptTab === "niji"
                                      ? "bg-yellow-500/15 text-yellow-400"
                                      : "text-gray-500 hover:text-gray-300"
                                    }`}
                                  style={{ fontSize: "0.72rem", fontWeight: 700 }}
                                >
                                  Niji 7
                                </button>
                                <button
                                  onClick={() => setPromptTab("nanobanana")}
                                  className={`flex-1 py-1.5 rounded-md cursor-pointer transition-all flex items-center justify-center gap-1.5 ${promptTab === "nanobanana"
                                      ? "bg-emerald-500/15 text-emerald-400"
                                      : "text-gray-500 hover:text-gray-300"
                                    }`}
                                  style={{ fontSize: "0.72rem", fontWeight: 700 }}
                                >
                                  NB
                                </button>
                              </div>

                              {/* Midjourney V7 Tab */}
                              {promptTab === "midjourney" && (
                                <div className="space-y-3">
                                  <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="text-cyan-400 uppercase" style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                                        /imagine prompt (V7)
                                      </span>
                                      <button
                                        onClick={() => handleCopy(prompts.midjourney, "mj-main")}
                                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-all ${copiedField === "mj-main"
                                            ? "bg-emerald-500/15 text-emerald-400"
                                            : "text-gray-500 hover:text-cyan-400 hover:bg-cyan-500/10"
                                          }`}
                                        style={{ fontSize: "0.65rem", fontWeight: 600 }}
                                      >
                                        {copiedField === "mj-main" ? (
                                          <><Check className="w-3 h-3" /> Copied</>
                                        ) : (
                                          <><ClipboardCopy className="w-3 h-3" /> Copy</>
                                        )}
                                      </button>
                                    </div>
                                    <div
                                      className="p-2.5 rounded-lg bg-[#0c0c14] border border-white/[0.06] cursor-pointer hover:border-cyan-500/20 transition-all"
                                      onClick={() => handleCopy(prompts.midjourney, "mj-main")}
                                    >
                                      <p className="text-gray-300 break-words" style={{ fontSize: "0.72rem", lineHeight: 1.5, fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
                                        {prompts.midjourney}
                                      </p>
                                    </div>
                                  </div>
                                  <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="text-red-400/70 uppercase" style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                                        Negative
                                      </span>
                                      <button
                                        onClick={() => handleCopy(prompts.midjourneyNegative, "mj-neg")}
                                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-all ${copiedField === "mj-neg"
                                            ? "bg-emerald-500/15 text-emerald-400"
                                            : "text-gray-500 hover:text-cyan-400 hover:bg-cyan-500/10"
                                          }`}
                                        style={{ fontSize: "0.65rem", fontWeight: 600 }}
                                      >
                                        {copiedField === "mj-neg" ? (
                                          <><Check className="w-3 h-3" /> Copied</>
                                        ) : (
                                          <><ClipboardCopy className="w-3 h-3" /> Copy</>
                                        )}
                                      </button>
                                    </div>
                                    <div
                                      className="p-2 rounded-lg bg-[#0c0c14] border border-white/[0.06] cursor-pointer hover:border-red-500/20 transition-all"
                                      onClick={() => handleCopy(prompts.midjourneyNegative, "mj-neg")}
                                    >
                                      <p className="text-gray-500 break-words" style={{ fontSize: "0.68rem", lineHeight: 1.4, fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
                                        {prompts.midjourneyNegative}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Niji 7 Tab */}
                              {promptTab === "niji" && (
                                <div className="space-y-3">
                                  <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="text-yellow-400 uppercase" style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                                        /imagine prompt (Niji 7)
                                      </span>
                                      <button
                                        onClick={() => handleCopy(prompts.niji, "nb-main")}
                                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-all ${copiedField === "nb-main"
                                            ? "bg-emerald-500/15 text-emerald-400"
                                            : "text-gray-500 hover:text-yellow-400 hover:bg-yellow-500/10"
                                          }`}
                                        style={{ fontSize: "0.65rem", fontWeight: 600 }}
                                      >
                                        {copiedField === "nb-main" ? (
                                          <><Check className="w-3 h-3" /> Copied</>
                                        ) : (
                                          <><ClipboardCopy className="w-3 h-3" /> Copy</>
                                        )}
                                      </button>
                                    </div>
                                    <div
                                      className="p-2.5 rounded-lg bg-[#0c0c14] border border-white/[0.06] cursor-pointer hover:border-yellow-500/20 transition-all"
                                      onClick={() => handleCopy(prompts.niji, "nb-main")}
                                    >
                                      <p className="text-gray-300 break-words" style={{ fontSize: "0.72rem", lineHeight: 1.5, fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
                                        {prompts.niji}
                                      </p>
                                    </div>
                                  </div>
                                  <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="text-red-400/70 uppercase" style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                                        Negative prompt
                                      </span>
                                      <button
                                        onClick={() => handleCopy(prompts.nijiNegative, "nb-neg")}
                                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-all ${copiedField === "nb-neg"
                                            ? "bg-emerald-500/15 text-emerald-400"
                                            : "text-gray-500 hover:text-yellow-400 hover:bg-yellow-500/10"
                                          }`}
                                        style={{ fontSize: "0.65rem", fontWeight: 600 }}
                                      >
                                        {copiedField === "nb-neg" ? (
                                          <><Check className="w-3 h-3" /> Copied</>
                                        ) : (
                                          <><ClipboardCopy className="w-3 h-3" /> Copy</>
                                        )}
                                      </button>
                                    </div>
                                    <div
                                      className="p-2 rounded-lg bg-[#0c0c14] border border-white/[0.06] cursor-pointer hover:border-red-500/20 transition-all"
                                      onClick={() => handleCopy(prompts.nijiNegative, "nb-neg")}
                                    >
                                      <p className="text-gray-500 break-words" style={{ fontSize: "0.68rem", lineHeight: 1.4, fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
                                        {prompts.nijiNegative}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* NanoBanana Tab */}
                              {promptTab === "nanobanana" && (
                                <div className="space-y-3">
                                  {/* NB Flash */}
                                  <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="text-emerald-400 uppercase" style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                                        NanoBanana (Flash)
                                      </span>
                                      <button
                                        onClick={() => handleCopy(prompts.nanoBanana, "nb-flash")}
                                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-all ${copiedField === "nb-flash"
                                            ? "bg-emerald-500/15 text-emerald-400"
                                            : "text-gray-500 hover:text-emerald-400 hover:bg-emerald-500/10"
                                          }`}
                                        style={{ fontSize: "0.65rem", fontWeight: 600 }}
                                      >
                                        {copiedField === "nb-flash" ? (
                                          <><Check className="w-3 h-3" /> Copied</>
                                        ) : (
                                          <><ClipboardCopy className="w-3 h-3" /> Copy</>
                                        )}
                                      </button>
                                    </div>
                                    <div
                                      className="p-2.5 rounded-lg bg-[#0c0c14] border border-white/[0.06] cursor-pointer hover:border-emerald-500/20 transition-all"
                                      onClick={() => handleCopy(prompts.nanoBanana, "nb-flash")}
                                    >
                                      <p className="text-gray-300 break-words whitespace-pre-wrap" style={{ fontSize: "0.72rem", lineHeight: 1.5, fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
                                        {prompts.nanoBanana}
                                      </p>
                                    </div>
                                  </div>

                                  {/* NB Pro */}
                                  <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="text-emerald-300 uppercase flex items-center gap-1.5" style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                                        NanoBanana Pro
                                        <span className="px-1 py-0.5 rounded bg-emerald-500/15 text-emerald-400 normal-case" style={{ fontSize: "0.55rem" }}>
                                          Hi-Fi
                                        </span>
                                      </span>
                                      <button
                                        onClick={() => handleCopy(prompts.nanoBananaPro, "nb-pro")}
                                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-all ${copiedField === "nb-pro"
                                            ? "bg-emerald-500/15 text-emerald-400"
                                            : "text-gray-500 hover:text-emerald-400 hover:bg-emerald-500/10"
                                          }`}
                                        style={{ fontSize: "0.65rem", fontWeight: 600 }}
                                      >
                                        {copiedField === "nb-pro" ? (
                                          <><Check className="w-3 h-3" /> Copied</>
                                        ) : (
                                          <><ClipboardCopy className="w-3 h-3" /> Copy</>
                                        )}
                                      </button>
                                    </div>
                                    <div
                                      className="p-2.5 rounded-lg bg-[#0c0c14] border border-emerald-500/10 cursor-pointer hover:border-emerald-500/20 transition-all"
                                      onClick={() => handleCopy(prompts.nanoBananaPro, "nb-pro")}
                                    >
                                      <p className="text-gray-300 break-words whitespace-pre-wrap" style={{ fontSize: "0.72rem", lineHeight: 1.5, fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
                                        {prompts.nanoBananaPro}
                                      </p>
                                    </div>
                                  </div>

                                  {/* NB Tips */}
                                  {prompts.nanoBananaTips.length > 0 && (
                                    <div className="mt-2">
                                      <span className="text-gray-500 uppercase block mb-2" style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.08em" }}>
                                        NanoBanana Tips
                                      </span>
                                      <div className="space-y-1.5">
                                        {prompts.nanoBananaTips.map((tip, i) => (
                                          <div
                                            key={i}
                                            className="flex items-start gap-2 p-2 rounded-lg bg-white/[0.02] border border-white/[0.04]"
                                          >
                                            <Lightbulb className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                                            <p className="text-gray-400" style={{ fontSize: "0.68rem", lineHeight: 1.4 }}>
                                              {tip}
                                            </p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Tips (MJ/Niji only) */}
                              {promptTab !== "nanobanana" && prompts.tips.length > 0 && (
                                <div className="mt-3">
                                  <span className="text-gray-500 uppercase block mb-2" style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.08em" }}>
                                    Prompting Tips
                                  </span>
                                  <div className="space-y-1.5">
                                    {prompts.tips.map((tip, i) => (
                                      <div
                                        key={i}
                                        className="flex items-start gap-2 p-2 rounded-lg bg-white/[0.02] border border-white/[0.04]"
                                      >
                                        <Lightbulb className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                                        <p className="text-gray-400" style={{ fontSize: "0.68rem", lineHeight: 1.4 }}>
                                          {tip}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Copy All button */}
                              <button
                                onClick={() => {
                                  const full = promptTab === "midjourney"
                                    ? `PROMPT:\n${prompts.midjourney}\n\nNEGATIVE:\n${prompts.midjourneyNegative}`
                                    : promptTab === "niji"
                                      ? `PROMPT:\n${prompts.niji}\n\nNEGATIVE PROMPT:\n${prompts.nijiNegative}`
                                      : `NANOBANANA (FLASH):\n${prompts.nanoBanana}\n\nNANOBANANA PRO:\n${prompts.nanoBananaPro}`;
                                  handleCopy(full, "all");
                                }}
                                className={`w-full mt-3 mb-2 py-2.5 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 ${copiedField === "all"
                                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                                    : "border border-cyan-500/20 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/15"
                                  }`}
                                style={{ fontSize: "0.78rem", fontWeight: 700 }}
                              >
                                {copiedField === "all" ? (
                                  <><Check className="w-3.5 h-3.5" /> Copied Both Prompts!</>
                                ) : (
                                  <><ClipboardCopy className="w-3.5 h-3.5" /> Copy {promptTab === "midjourney" ? "MJ" : promptTab === "niji" ? "Niji" : "NB"} {promptTab === "nanobanana" ? "Flash + Pro" : "Prompt + Negative"}</>
                                )}
                              </button>
                            </motion.div>
                          );
                        })()}
                      </AnimatePresence>
                    </div>
                  </>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Timeline Strip */}
      <div className="bg-[#111119] border-t border-white/[0.06] px-6 py-3 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto">
          {storyboard.panels.map((panel, idx) => (
            <button
              key={panel.id}
              onClick={() => setSelectedPanelId(panel.id)}
              className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer transition-all ${selectedPanelId === panel.id ? "border-[#58CC02]/50 bg-[#58CC02]/10" : "border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.03]"
                }`}
            >
              <div className="w-12 h-8 rounded-md overflow-hidden shrink-0" style={{ backgroundColor: panel.bgColor }}>
                {panel.imageUrl && <img src={panel.imageUrl} alt="" className="w-full h-full object-cover" />}
              </div>
              <div className="text-left min-w-0">
                <span className={`block truncate max-w-[100px] ${selectedPanelId === panel.id ? "text-[#58CC02]" : "text-gray-400"}`} style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                  {idx + 1}. {panel.shotType}
                </span>
                <span className="text-gray-500 block" style={{ fontSize: "0.65rem" }}>{panel.duration}</span>
              </div>
            </button>
          ))}
          <button
            onClick={handleAddPanel}
            className="shrink-0 w-10 h-10 rounded-xl border-2 border-dashed border-white/10 flex items-center justify-center text-gray-500 hover:border-[#58CC02]/40 hover:text-[#58CC02] cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* AI Settings Modal */}
      <AISettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
