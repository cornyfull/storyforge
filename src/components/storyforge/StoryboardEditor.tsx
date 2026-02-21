import { useState, useCallback, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft, Plus, Trash2, Copy, Save,
  ChevronDown, ChevronUp, GripVertical, Download, AlertTriangle,
  ArrowUpDown, Undo2, Redo2, Share2, Paintbrush, ClipboardCopy, Globe, Loader2,
  Sparkles, Wand2, ImagePlus, FileText, ClipboardCheck, RefreshCw, Video, Volume2
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { RetroButton } from "./RetroLayout";
import { useStoryForge, SHOT_TYPES, type Panel } from "./StoryForgeStore";
import { ShotTypeViz } from "./AmbientVisualizer";
import { PanelCanvas } from "./PanelCanvas";
import { PRODUCTION_FORMATS, getFormatById } from "./ProductionFormats";
import { suggestNextShot, generatePanelPrompt, adaptToFormat, generateKlingPanelPrompt, generateKlingPrompts, generateAudioPrompt, type AINextShotSuggestion } from "./AIService";
import { projectId, publicAnonKey } from "../../utils/supabase/info";

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-f99fea67`;
type DebouncedField = "description" | "action" | "dialogue" | "duration" | "notes" | "artPrompt" | "klingPrompt" | "audioPrompt";

const SHOT_TYPE_TOOLTIPS: Record<string, { desc: string; example: string }> = {
  WIDE: { desc: "Shows subject and environment together.", example: "Use for geography and emotional distance." },
  MEDIUM: { desc: "Frames waist-up for readable performance.", example: "Default dialogue coverage with context." },
  "CLOSE-UP": { desc: "Focuses on face detail and emotion.", example: "Use at emotional turns or reveals." },
  "EXTREME CU": { desc: "Isolates a small detail for impact.", example: "An eye twitch, key turning, trigger squeeze." },
  OTS: { desc: "Over-the-shoulder framing for perspective.", example: "Conversation tension and power dynamics." },
  POV: { desc: "Represents what a character sees.", example: "Immersion, threat, or disorientation." },
  "BIRDS EYE": { desc: "Top-down view flattening space.", example: "Pattern, vulnerability, surveillance feel." },
  "LOW ANGLE": { desc: "Camera looks up to add dominance.", example: "Hero moments, intimidation, scale." },
  "HIGH ANGLE": { desc: "Camera looks down to diminish subject.", example: "Isolation, weakness, tactical overview." },
  DUTCH: { desc: "Tilted horizon creates instability.", example: "Psychological rupture, panic, altered reality." },
  TRACKING: { desc: "Camera moves with subject/action.", example: "Momentum, pursuit, kinetic world-building." },
  ESTABLISHING: { desc: "Introduces location, tone, and stakes.", example: "Scene opener before tighter coverage." },
};

export function StoryboardEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getStoryboard, updateStoryboard, addPanel, updatePanel, updatePanelWithUndo, replacePanelsWithUndo,
    deletePanel, duplicatePanel, reorderPanels,
    undo, redo, canUndo, canRedo, undoLabel, redoLabel,
    getShareData
  } = useStoryForge();

  const sb = getStoryboard(id || "");
  const storyboardId = sb?.id || "";
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(sb?.title || "");
  const [expandedPanel, setExpandedPanel] = useState<string | null>(null);
  const [showShotMenu, setShowShotMenu] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showCanvas, setShowCanvas] = useState<string | null>(null);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedShareId, setPublishedShareId] = useState<string | null>(null);
  const [showFormatMenu, setShowFormatMenu] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // AI Suggest Next Shot
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<AINextShotSuggestion | null>(null);
  const [generatingPromptFor, setGeneratingPromptFor] = useState<string | null>(null);

  // Format adaptation
  const [showAdaptPrompt, setShowAdaptPrompt] = useState<string | null>(null); // format id to adapt to
  const [isAdapting, setIsAdapting] = useState(false);
  const [adaptationNotes, setAdaptationNotes] = useState<string | null>(null);

  // Kling VIDEO 3.0 per-panel prompt generation
  const [generatingKlingFor, setGeneratingKlingFor] = useState<string | null>(null);
  const [isGeneratingAllKling, setIsGeneratingAllKling] = useState(false);
  const [showKlingLab, setShowKlingLab] = useState(false);
  const [hoveredShotType, setHoveredShotType] = useState<string | null>(null);

  // Audio generation
  const [generatingAudioFor, setGeneratingAudioFor] = useState<string | null>(null);

  // Debounced text edits
  const [panelDrafts, setPanelDrafts] = useState<Record<string, Partial<Record<DebouncedField, string>>>>({});
  const panelDraftTimers = useRef<Map<string, number>>(new Map());
  const panelDraftsRef = useRef<Record<string, Partial<Record<DebouncedField, string>>>>({});
  const previousStoryboardIdRef = useRef(storyboardId);
  const currentStoryboardIdRef = useRef(storyboardId);

  // Drag and drop
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const dragCounter = useRef(0);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    if (!sb) return;
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        if (canUndo(sb.id)) {
          undo(sb.id);
          toast.success("UNDONE", { description: undoLabel(sb.id) });
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && e.shiftKey) {
        e.preventDefault();
        if (canRedo(sb.id)) {
          redo(sb.id);
          toast.success("REDONE", { description: redoLabel(sb.id) });
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault();
        if (canRedo(sb.id)) {
          redo(sb.id);
          toast.success("REDONE", { description: redoLabel(sb.id) });
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [sb, canUndo, canRedo, undo, redo, undoLabel, redoLabel]);

  const clearDebounceTimer = useCallback((panelId: string, field: DebouncedField) => {
    const key = `${panelId}:${field}`;
    const timer = panelDraftTimers.current.get(key);
    if (timer) {
      window.clearTimeout(timer);
      panelDraftTimers.current.delete(key);
    }
  }, []);

  const clearDraftField = useCallback((panelId: string, field: DebouncedField) => {
    setPanelDrafts(prev => {
      const panelDraft = prev[panelId];
      if (!panelDraft || panelDraft[field] === undefined) return prev;
      const nextPanelDraft = { ...panelDraft };
      delete nextPanelDraft[field];
      if (Object.keys(nextPanelDraft).length === 0) {
        const next = { ...prev };
        delete next[panelId];
        return next;
      }
      return { ...prev, [panelId]: nextPanelDraft };
    });
  }, []);

  const queuePanelFieldUpdate = useCallback((panelId: string, field: DebouncedField, value: string, delay = 300) => {
    setPanelDrafts(prev => ({
      ...prev,
      [panelId]: {
        ...(prev[panelId] || {}),
        [field]: value,
      },
    }));

    clearDebounceTimer(panelId, field);
    const timer = window.setTimeout(() => {
      if (!storyboardId) return;
      updatePanel(storyboardId, panelId, { [field]: value } as Partial<Panel>);
      clearDraftField(panelId, field);
      panelDraftTimers.current.delete(`${panelId}:${field}`);
    }, delay);
    panelDraftTimers.current.set(`${panelId}:${field}`, timer);
  }, [storyboardId, updatePanel, clearDebounceTimer, clearDraftField]);

  const flushPanelFieldUpdate = useCallback((panelId: string, field: DebouncedField) => {
    const value = panelDrafts[panelId]?.[field];
    if (value === undefined || !storyboardId) return;
    clearDebounceTimer(panelId, field);
    updatePanel(storyboardId, panelId, { [field]: value } as Partial<Panel>);
    clearDraftField(panelId, field);
  }, [panelDrafts, storyboardId, updatePanel, clearDebounceTimer, clearDraftField]);

  const getPanelFieldValue = useCallback((panel: Panel, field: DebouncedField) => {
    const draft = panelDrafts[panel.id]?.[field];
    return draft !== undefined ? draft : panel[field];
  }, [panelDrafts]);

  const flushAllPanelDrafts = useCallback(() => {
    if (!storyboardId) return;
    const pending = Object.entries(panelDrafts);
    if (pending.length === 0) return;

    pending.forEach(([panelId, draft]) => {
      const fields = Object.keys(draft) as DebouncedField[];
      fields.forEach((field) => clearDebounceTimer(panelId, field));
      updatePanel(storyboardId, panelId, draft as Partial<Panel>);
    });

    setPanelDrafts({});
  }, [storyboardId, panelDrafts, updatePanel, clearDebounceTimer]);

  useEffect(() => {
    panelDraftsRef.current = panelDrafts;
  }, [panelDrafts]);

  useEffect(() => {
    currentStoryboardIdRef.current = storyboardId;
  }, [storyboardId]);

  useEffect(() => {
    return () => {
      const pending = Object.entries(panelDraftsRef.current);
      const activeStoryboardId = currentStoryboardIdRef.current;
      if (activeStoryboardId && pending.length > 0) {
        pending.forEach(([panelId, draft]) => {
          const fields = Object.keys(draft) as DebouncedField[];
          fields.forEach((field) => clearDebounceTimer(panelId, field));
          updatePanel(activeStoryboardId, panelId, draft as Partial<Panel>);
        });
      }
      panelDraftTimers.current.forEach((timer) => window.clearTimeout(timer));
      panelDraftTimers.current.clear();
    };
  }, [updatePanel, clearDebounceTimer]);

  useEffect(() => {
    const previousStoryboardId = previousStoryboardIdRef.current;
    if (previousStoryboardId && previousStoryboardId !== storyboardId) {
      const pending = Object.entries(panelDraftsRef.current);
      pending.forEach(([panelId, draft]) => {
        const fields = Object.keys(draft) as DebouncedField[];
        fields.forEach((field) => clearDebounceTimer(panelId, field));
        updatePanel(previousStoryboardId, panelId, draft as Partial<Panel>);
      });
    }
    previousStoryboardIdRef.current = storyboardId;
    setPanelDrafts({});
    panelDraftTimers.current.forEach((timer) => window.clearTimeout(timer));
    panelDraftTimers.current.clear();
  }, [storyboardId, updatePanel, clearDebounceTimer]);

  if (!sb) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-28"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <AlertTriangle className="w-14 h-14 mb-6" style={{ color: "#ff4444" }} />
        </motion.div>
        <p className="mb-4" style={{ color: "#ff4444", fontSize: "1.3rem", textShadow: "0 0 10px rgba(255,0,0,0.3)" }}>ERROR: STORYBOARD NOT FOUND</p>
        <p className="mb-10" style={{ color: "#ff444477", fontSize: "1.15rem" }}>THE REQUESTED STORYBOARD DOES NOT EXIST OR HAS BEEN DELETED.</p>
        <RetroButton onClick={() => navigate("/dashboard")} color="#00ff00">
          RETURN TO DASHBOARD
        </RetroButton>
      </motion.div>
    );
  }

  const handleTitleSave = () => {
    if (titleValue.trim()) {
      updateStoryboard(sb.id, { title: titleValue.trim() });
      toast.success("TITLE UPDATED", { description: titleValue.trim() });
    }
    setEditingTitle(false);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(sb, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${sb.title.toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("EXPORTED", { description: `${sb.title}.json downloaded` });
  };

  const handleCopySummary = () => {
    const totalDuration = sb.panels.reduce((sum, p) => {
      const num = parseFloat(p.duration);
      return sum + (isNaN(num) ? 0 : num);
    }, 0);
    const formatInfo = sb.productionFormat ? getFormatById(sb.productionFormat) : null;
    const summary = [
      `STORYBOARD: ${sb.title}`,
      `GENRE: ${sb.genre}${sb.directorStyle ? ` | STYLE: ${sb.directorStyle}` : ""}${formatInfo ? ` | FORMAT: ${formatInfo.label}` : ""}`,
      `PANELS: ${sb.panels.length} | DURATION: ~${totalDuration.toFixed(1)}s`,
      sb.description ? `\n${sb.description}` : "",
      "",
      ...sb.panels.map((p, i) =>
        `  #${i + 1} [${p.shotType}] ${p.duration}\n` +
        (p.description ? `     ${p.description}\n` : "") +
        (p.action ? `     ACTION: ${p.action}\n` : "") +
        (p.dialogue ? `     DIALOGUE: "${p.dialogue}"\n` : "") +
        (p.notes ? `     NOTES: ${p.notes}\n` : "")
      ),
      "",
      `Generated by StoryForge`
    ].join("\n");
    navigator.clipboard.writeText(summary);
    toast.success("SUMMARY COPIED TO CLIPBOARD");
    setShowShareMenu(false);
  };

  const handleCopyShareLink = () => {
    if (publishedShareId) {
      const url = `${window.location.origin}/shared/${publishedShareId}`;
      navigator.clipboard.writeText(url);
      toast.success("SHARE LINK COPIED", { description: "Anyone with this link can view the storyboard" });
    } else {
      toast.info("PUBLISH FIRST", { description: "Use PUBLISH to create a shareable link" });
    }
    setShowShareMenu(false);
  };

  const handleAddPanel = () => {
    addPanel(sb.id);
    toast.success("PANEL ADDED", { description: `Panel #${sb.panels.length + 1} created` });
  };

  const handleDuplicate = (panelId: string, index: number) => {
    duplicatePanel(sb.id, panelId);
    toast.success("PANEL DUPLICATED", { description: `Panel #${index + 1} copied` });
  };

  const handleDeletePanel = (panelId: string) => {
    deletePanel(sb.id, panelId);
    setExpandedPanel(null);
    setShowDeleteConfirm(null);
    toast.success("PANEL DELETED");
  };

  const handleUndo = () => {
    if (canUndo(sb.id)) {
      const label = undoLabel(sb.id);
      undo(sb.id);
      toast.success("UNDONE", { description: label });
    }
  };

  const handleRedo = () => {
    if (canRedo(sb.id)) {
      const label = redoLabel(sb.id);
      redo(sb.id);
      toast.success("REDONE", { description: label });
    }
  };

  // ─── Drag & Drop ────────────────────────────────────────────────────────
  const handleDragStart = useCallback((e: React.DragEvent, index: number) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
    if (e.currentTarget instanceof HTMLElement) e.currentTarget.style.opacity = "0.5";
  }, []);

  const handleDragEnd = useCallback((e: React.DragEvent) => {
    if (e.currentTarget instanceof HTMLElement) e.currentTarget.style.opacity = "1";
    setDragIndex(null);
    setDragOverIndex(null);
    dragCounter.current = 0;
  }, []);

  const handleDragEnter = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    dragCounter.current++;
    setDragOverIndex(index);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) setDragOverIndex(null);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    dragCounter.current = 0;
    const fromIndex = dragIndex;
    if (fromIndex !== null && fromIndex !== toIndex) {
      reorderPanels(sb.id, fromIndex, toIndex);
      toast.success("PANEL REORDERED", { description: `Moved #${fromIndex + 1} → #${toIndex + 1}` });
    }
    setDragIndex(null);
    setDragOverIndex(null);
  }, [dragIndex, sb.id, reorderPanels]);

  const movePanel = (fromIndex: number, direction: "up" | "down") => {
    const toIndex = direction === "up" ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= sb.panels.length) return;
    reorderPanels(sb.id, fromIndex, toIndex);
  };

  const totalDuration = sb.panels.reduce((sum, p) => {
    const num = parseFloat(p.duration);
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  const handleCopyAllKlingPrompts = () => {
    const entries = sb.panels
      .map((panel, i) => ({ i, panel }))
      .filter(({ panel }) => (panel.klingPrompt || "").trim().length > 0);

    if (entries.length === 0) {
      toast.info("NO KLING PROMPTS", { description: "Generate panel prompts first." });
      return;
    }

    const payload = entries
      .map(({ i, panel }) => `PANEL ${i + 1} [${panel.shotType}]\n${panel.klingPrompt.trim()}`)
      .join("\n\n---\n\n");
    navigator.clipboard.writeText(payload);
    toast.success("KLING PROMPTS COPIED", { description: `${entries.length} panel prompt(s)` });
  };

  const handleGenerateAllKlingPrompts = async () => {
    flushAllPanelDrafts();
    setIsGeneratingAllKling(true);
    try {
      const result = await generateKlingPrompts({
        title: sb.title,
        genre: sb.genre,
        directorStyle: sb.directorStyle || undefined,
        description: sb.description || undefined,
        panels: sb.panels.map((p) => ({
          shotType: p.shotType,
          description: p.description,
          action: p.action,
          dialogue: p.dialogue,
          duration: p.duration,
          notes: p.notes,
        })),
        nativeAudio: true,
        mode: "single",
      });

      const prompts = result.singlePrompts || [];
      if (prompts.length === 0) throw new Error("No prompts returned");

      const updatedPanels = sb.panels.map((panel, i) => ({
        ...panel,
        klingPrompt: prompts[i] || panel.klingPrompt || "",
      }));
      replacePanelsWithUndo(sb.id, updatedPanels, "GENERATE KLING PROMPTS");
      toast.success("KLING PROMPTS READY", { description: `${Math.min(prompts.length, sb.panels.length)} panel prompts generated` });
    } catch (error) {
      console.error("Generate all Kling prompts error:", error);
      toast.error("KLING BATCH FAILED", { description: error instanceof Error ? error.message : "AI service error" });
    } finally {
      setIsGeneratingAllKling(false);
    }
  };

  const handlePublish = async () => {
    flushAllPanelDrafts();
    setIsPublishing(true);
    try {
      const res = await fetch(`${API_BASE}/storyboards/share`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ storyboard: sb }),
      });
      const data = await res.json();
      if (data.shareId) {
        setPublishedShareId(data.shareId);
        const shareUrl = `${window.location.origin}/shared/${data.shareId}`;
        navigator.clipboard.writeText(shareUrl);
        toast.success("PUBLISHED & LINK COPIED", {
          description: shareUrl,
        });
      } else {
        toast.error("PUBLISH FAILED", { description: data.error || "Unknown error" });
      }
    } catch (error) {
      console.error("Publish error:", error);
      toast.error("PUBLISH FAILED", { description: "Could not reach server" });
    } finally {
      setIsPublishing(false);
      setShowShareMenu(false);
    }
  };

  // ─── AI Suggest Next Shot ──────────────────────────────────────────────
  const handleAISuggest = async () => {
    flushAllPanelDrafts();
    setIsSuggesting(true);
    setAiSuggestion(null);
    try {
      const formatInfo = sb.productionFormat ? getFormatById(sb.productionFormat) : null;

      // Calculate elapsed time from existing panel durations
      const elapsedSeconds = sb.panels.reduce((sum, p) => {
        const match = p.duration.match(/(\d+(?:\.\d+)?)/);
        return sum + (match ? parseFloat(match[1]) : 5);
      }, 0);
      const totalRuntimeSeconds = formatInfo?.defaultRuntime || undefined;

      const suggestion = await suggestNextShot({
        title: sb.title,
        genre: sb.genre,
        directorStyle: sb.directorStyle || undefined,
        description: sb.description || undefined,
        productionFormat: formatInfo?.label || undefined,
        formatContext: formatInfo ? {
          formatLabel: formatInfo.label,
          shotRecommendations: formatInfo.shotRecommendations,
          pacingProfile: formatInfo.pacing,
          actStructure: formatInfo.acts,
          notes: formatInfo.notes,
        } : undefined,
        totalRuntimeSeconds,
        elapsedSeconds,
        existingPanels: sb.panels.map(p => ({
          shotType: p.shotType,
          description: p.description,
          action: p.action,
          dialogue: p.dialogue,
          duration: p.duration,
          notes: p.notes,
        })),
      });
      setAiSuggestion(suggestion);
      toast.success("AI SHOT SUGGESTED", { description: `[${suggestion.shotType}] — ${suggestion.reasoning.substring(0, 60)}...` });
    } catch (error) {
      console.error("AI suggest error:", error);
      toast.error("AI SUGGESTION FAILED", { description: error instanceof Error ? error.message : "Could not reach AI service" });
    } finally {
      setIsSuggesting(false);
    }
  };

  // ─── Adapt Panels to Format ────────────────────────────────────────────
  const handleAdaptToFormat = async () => {
    if (!showAdaptPrompt) return;
    flushAllPanelDrafts();
    const fmt = getFormatById(showAdaptPrompt);
    if (!fmt) return;
    setIsAdapting(true);
    setAdaptationNotes(null);
    try {
      const result = await adaptToFormat(
        {
          title: sb.title,
          genre: sb.genre,
          directorStyle: sb.directorStyle || undefined,
          description: sb.description || undefined,
          panels: sb.panels.map(p => ({
            shotType: p.shotType, description: p.description, action: p.action,
            dialogue: p.dialogue, duration: p.duration, notes: p.notes,
          })),
        },
        {
          formatLabel: fmt.label, shotRecommendations: fmt.shotRecommendations,
          pacingProfile: fmt.pacing, actStructure: fmt.acts,
          notes: fmt.notes, runtimeRange: fmt.runtimeRange,
        }
      );
      const adaptedPanels = sb.panels.map((existingPanel, i) => {
        const adapted = result.panels[i];
        if (!adapted) return existingPanel;
        return {
          ...existingPanel,
          shotType: adapted.shotType || existingPanel.shotType,
          description: adapted.description || existingPanel.description,
          action: adapted.action || existingPanel.action,
          dialogue: adapted.dialogue ?? existingPanel.dialogue,
          duration: adapted.duration || existingPanel.duration,
          notes: adapted.notes || existingPanel.notes,
        };
      });
      replacePanelsWithUndo(sb.id, adaptedPanels as Panel[], `ADAPT TO ${fmt.shortLabel}`);
      setAdaptationNotes(result.adaptationNotes || null);
      toast.success("PANELS ADAPTED", { description: `${sb.panels.length} panels re-forged for ${fmt.shortLabel}` });
    } catch (error) {
      console.error("Adapt to format error:", error);
      toast.error("ADAPTATION FAILED", { description: error instanceof Error ? error.message : "AI service error" });
    } finally {
      setIsAdapting(false);
      setShowAdaptPrompt(null);
    }
  };

  const handleAcceptSuggestion = () => {
    if (!aiSuggestion) return;
    // Build the AI panel manually and append with undo support.
    const newPanel = {
      id: Math.random().toString(36).substring(2, 10),
      shotType: aiSuggestion.shotType as typeof SHOT_TYPES[number],
      description: aiSuggestion.description,
      action: aiSuggestion.action,
      dialogue: aiSuggestion.dialogue,
      duration: aiSuggestion.duration,
      notes: aiSuggestion.notes,
      bgColor: ["#0a0a0a", "#0a0c0a", "#080a0c", "#0c0a0a", "#0a0a0c"][Math.floor(Math.random() * 5)],
      thumbnailData: "",
      imageData: "",
      artPrompt: "",
      klingPrompt: "",
    };
    replacePanelsWithUndo(sb.id, [...sb.panels, newPanel] as Panel[], "ADD AI SUGGESTED PANEL");
    toast.success("AI PANEL ADDED", { description: `[${aiSuggestion.shotType}] Panel #${sb.panels.length + 1}` });
    setAiSuggestion(null);
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Editor Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <div className="flex items-center gap-5 mb-5">
          <RetroButton onClick={() => navigate("/dashboard")} color="#66ffaa77" className="!py-3 !px-5">
            <ArrowLeft className="w-6 h-6" />
          </RetroButton>

          {editingTitle ? (
            <div className="flex items-center gap-4 flex-1">
              <input
                type="text"
                value={titleValue}
                onChange={e => setTitleValue(e.target.value)}
                className="flex-1 px-5 py-3.5 border bg-transparent outline-none"
                style={{ borderColor: "#00ffff44", color: "#00ffff", fontFamily: "'Departure Mono', monospace", fontSize: "1.3rem" }}
                onKeyDown={e => e.key === "Enter" && handleTitleSave()}
                autoFocus
              />
              <RetroButton onClick={handleTitleSave} color="#00ff00" className="!py-3">
                <Save className="w-6 h-6" />
              </RetroButton>
            </div>
          ) : (
            <h2
              className="tracking-widest cursor-pointer hover:opacity-80 transition-opacity"
              style={{ color: "#00ffff", fontFamily: "'Departure Mono', monospace", fontSize: "1.5rem", textShadow: "0 0 12px rgba(0,255,255,0.2)" }}
              onClick={() => { setEditingTitle(true); setTitleValue(sb.title); }}
              title="Click to edit title"
            >
              {sb.title}
            </h2>
          )}
        </div>

        {/* Meta bar */}
        <div className="flex flex-wrap items-center gap-5">
          <motion.span
            className="px-5 py-2 border"
            style={{ borderColor: "#ff00ff44", color: "#ff00ff", fontSize: "1.1rem", textShadow: "0 0 6px rgba(255,0,255,0.2)" }}
            animate={{ borderColor: ["#ff00ff33", "#ff00ff66", "#ff00ff33"] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            {sb.genre}
          </motion.span>
          {sb.directorStyle && (
            <span className="px-5 py-2 border" style={{ borderColor: "#ff880033", color: "#ff880099", fontSize: "1.1rem" }}>
              STYLE: {sb.directorStyle}
            </span>
          )}
          {/* Production Format Badge */}
          <div className="relative">
            <button
              onClick={() => setShowFormatMenu(!showFormatMenu)}
              className="px-5 py-2 border cursor-pointer transition-all hover:opacity-80"
              style={{
                borderColor: sb.productionFormat ? `${getFormatById(sb.productionFormat)?.color || "#666"}44` : "#66666633",
                color: sb.productionFormat ? (getFormatById(sb.productionFormat)?.color || "#666") : "#666",
                fontSize: "1.05rem",
              }}
            >
              {sb.productionFormat
                ? `${getFormatById(sb.productionFormat)?.icon || ""} ${getFormatById(sb.productionFormat)?.shortLabel || sb.productionFormat}`
                : "SET FORMAT"}
            </button>
            <AnimatePresence>
              {showFormatMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute left-0 top-12 z-20 border min-w-[220px] max-h-[320px] overflow-y-auto"
                  style={{ borderColor: "#00ffff33", background: "#0a0f0a" }}
                >
                  {PRODUCTION_FORMATS.map(fmt => (
                    <button
                      key={fmt.id}
                      onClick={() => {
                        const hadPanelsWithContent = sb.panels.some(p => p.description || p.action || p.dialogue);
                        const isChangingFormat = sb.productionFormat && sb.productionFormat !== fmt.id;
                        updateStoryboard(sb.id, { productionFormat: fmt.id });
                        setShowFormatMenu(false);
                        if (isChangingFormat && hadPanelsWithContent) {
                          setShowAdaptPrompt(fmt.id);
                          toast.success("FORMAT SET", { description: `${fmt.label} — Adapt panels?` });
                        } else {
                          toast.success("FORMAT SET", { description: fmt.label });
                        }
                      }}
                      className="w-full px-5 py-3 text-left cursor-pointer hover:bg-white/5 transition-colors flex items-center gap-3"
                      style={{ color: sb.productionFormat === fmt.id ? fmt.color : `${fmt.color}99`, fontSize: "1rem" }}
                    >
                      <span>{fmt.icon}</span>
                      <span>{fmt.shortLabel}</span>
                      <span style={{ color: "#66ffaa44", fontSize: "0.8rem", marginLeft: "auto" }}>{fmt.runtimeLabel}</span>
                    </button>
                  ))}
                  {sb.productionFormat && (
                    <button
                      onClick={() => {
                        updateStoryboard(sb.id, { productionFormat: "" });
                        setShowFormatMenu(false);
                      }}
                      className="w-full px-5 py-3 text-left cursor-pointer hover:bg-white/5 transition-colors border-t"
                      style={{ color: "#ff444488", borderColor: "#ffffff08", fontSize: "0.95rem" }}
                    >
                      CLEAR FORMAT
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <span style={{ color: "#66ffaa77", fontSize: "1.1rem" }}>
            {sb.panels.length} PANEL{sb.panels.length !== 1 ? "S" : ""}
          </span>
          <span style={{ color: "#00ffff55", fontSize: "1.05rem" }}>
            ~{totalDuration.toFixed(1)}s TOTAL
          </span>

          <span className="hidden sm:inline-flex items-center gap-2" style={{ color: "#66ffaa44", fontSize: "1rem" }}>
            <ArrowUpDown className="w-5 h-5" /> DRAG TO REORDER
          </span>

          <div className="flex-1" />

          {/* View Mode Toggle */}
          <div className="flex bg-black/50 border rounded-lg overflow-hidden" style={{ borderColor: "#00ff0022" }}>
            <button
              onClick={() => setViewMode("grid")}
              className="px-4 py-2 flex items-center gap-2 transition-colors"
              style={{
                background: viewMode === "grid" ? "rgba(0,255,0,0.15)" : "transparent",
                color: viewMode === "grid" ? "#00ff00" : "#00ff0055",
              }}
            >
              <FileText className="w-4 h-4" /> GRID
            </button>
            <button
              onClick={() => setViewMode("list")}
              className="px-4 py-2 flex items-center gap-2 transition-colors border-l"
              style={{
                borderColor: "#00ff0022",
                background: viewMode === "list" ? "rgba(0,255,0,0.15)" : "transparent",
                color: viewMode === "list" ? "#00ff00" : "#00ff0055",
              }}
            >
              <ClipboardCheck className="w-4 h-4" /> SHOT LIST
            </button>
          </div>

          {/* Undo / Redo */}
          <div className="flex gap-2.5">
            <motion.button
              onClick={handleUndo}
              disabled={!canUndo(sb.id)}
              className="p-3 border cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed transition-all hover:bg-white/5"
              style={{ borderColor: "#66ffaa33", color: "#66ffaa" }}
              title={canUndo(sb.id) ? `Undo: ${undoLabel(sb.id)}` : "Nothing to undo"}
              whileHover={canUndo(sb.id) ? { boxShadow: "0 0 12px rgba(0,255,0,0.15)" } : {}}
            >
              <Undo2 className="w-6 h-6" />
            </motion.button>
            <motion.button
              onClick={handleRedo}
              disabled={!canRedo(sb.id)}
              className="p-3 border cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed transition-all hover:bg-white/5"
              style={{ borderColor: "#66ffaa33", color: "#66ffaa" }}
              title={canRedo(sb.id) ? `Redo: ${redoLabel(sb.id)}` : "Nothing to redo"}
              whileHover={canRedo(sb.id) ? { boxShadow: "0 0 12px rgba(0,255,0,0.15)" } : {}}
            >
              <Redo2 className="w-6 h-6" />
            </motion.button>
          </div>

          {/* Share */}
          <div className="relative">
            <RetroButton onClick={() => setShowShareMenu(!showShareMenu)} color="#ff00ff" className="!py-3">
              <Share2 className="w-5 h-5 inline mr-2" /> SHARE
            </RetroButton>
            <AnimatePresence>
              {showShareMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -5 }}
                  className="absolute right-0 top-16 border z-30 min-w-[240px]"
                  style={{ borderColor: "#ff00ff33", background: "#0a0f0a" }}
                >
                  <button
                    onClick={handleCopySummary}
                    className="w-full px-6 py-4 flex items-center gap-3.5 cursor-pointer hover:bg-white/5 transition-colors"
                    style={{ color: "#ff00ff", fontSize: "1.1rem" }}
                  >
                    <ClipboardCopy className="w-5 h-5" /> COPY SUMMARY
                  </button>
                  <button
                    onClick={handleCopyShareLink}
                    className="w-full px-6 py-4 flex items-center gap-3.5 cursor-pointer hover:bg-white/5 transition-colors border-t"
                    style={{ color: "#00ffff", borderColor: "#ffffff08", fontSize: "1.1rem" }}
                  >
                    <Share2 className="w-5 h-5" /> COPY LINK
                  </button>
                  <button
                    onClick={() => { handleExportJSON(); setShowShareMenu(false); }}
                    className="w-full px-6 py-4 flex items-center gap-3.5 cursor-pointer hover:bg-white/5 transition-colors border-t"
                    style={{ color: "#ff8800", borderColor: "#ffffff08", fontSize: "1.1rem" }}
                  >
                    <Download className="w-5 h-5" /> EXPORT JSON
                  </button>
                  <button
                    onClick={handlePublish}
                    className="w-full px-6 py-4 flex items-center gap-3.5 cursor-pointer hover:bg-white/5 transition-colors border-t"
                    style={{ color: publishedShareId ? "#00ff00" : "#00ffff", borderColor: "#ffffff08", fontSize: "1.1rem" }}
                  >
                    {isPublishing ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Globe className="w-5 h-5" />
                    )}
                    {isPublishing ? "PUBLISHING..." : publishedShareId ? "RE-PUBLISH" : "PUBLISH & SHARE"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <RetroButton onClick={handleAddPanel} color="#00ff00" variant="filled" className="!py-3">
            <Plus className="w-5 h-5 inline mr-2" /> ADD PANEL
          </RetroButton>
        </div>
      </motion.div>

      {/* Description */}
      {sb.description && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-9 border px-6 py-5"
          style={{ borderColor: "#00ff0018", background: "rgba(0,255,0,0.01)" }}
        >
          <p style={{ color: "#66ffaa88", lineHeight: 1.9, fontSize: "1.15rem" }}>{sb.description}</p>
        </motion.div>
      )}

      {/* ─── Format Adaptation Banner ─────────────────────────────── */}
      <AnimatePresence>
        {(showAdaptPrompt || isAdapting || adaptationNotes) && (() => {
          const adaptFmt = showAdaptPrompt ? getFormatById(showAdaptPrompt) : null;
          const fmtColor = adaptFmt?.color || getFormatById(sb.productionFormat)?.color || "#00ffff";
          return (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="mb-6 border overflow-hidden"
              style={{
                borderColor: `${fmtColor}44`,
                background: `linear-gradient(135deg, ${fmtColor}08 0%, rgba(0,10,5,0.95) 100%)`,
                boxShadow: `0 0 30px ${fmtColor}10`,
              }}
            >
              <div className="px-7 py-5">
                {isAdapting ? (
                  <div className="flex items-center gap-4">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}>
                      <RefreshCw className="w-6 h-6" style={{ color: fmtColor }} />
                    </motion.div>
                    <div>
                      <span className="tracking-widest" style={{ color: fmtColor, fontSize: "1.1rem", fontFamily: "'Departure Mono', monospace" }}>
                        ADAPTING PANELS...
                      </span>
                      <p style={{ color: `${fmtColor}88`, fontSize: "0.95rem", marginTop: 4 }}>
                        AI is re-forging your {sb.panels.length} panels for the new format. This may take a moment.
                      </p>
                    </div>
                  </div>
                ) : adaptationNotes ? (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Sparkles className="w-5 h-5" style={{ color: "#00ff00" }} />
                        <span className="tracking-widest" style={{ color: "#00ff00", fontSize: "1.05rem", fontFamily: "'Departure Mono', monospace" }}>
                          ADAPTATION COMPLETE
                        </span>
                      </div>
                      <button
                        onClick={() => setAdaptationNotes(null)}
                        className="p-1.5 cursor-pointer hover:opacity-70 transition-opacity"
                        style={{ color: "#666" }}
                      >
                        <Plus className="w-4 h-4 rotate-45" />
                      </button>
                    </div>
                    <p style={{ color: "#66ffaacc", fontSize: "1rem", lineHeight: 1.7 }}>{adaptationNotes}</p>
                  </div>
                ) : showAdaptPrompt && adaptFmt ? (
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <RefreshCw className="w-5 h-5" style={{ color: fmtColor }} />
                      <span className="tracking-widest" style={{ color: fmtColor, fontSize: "1.1rem", fontFamily: "'Departure Mono', monospace" }}>
                        ADAPT PANELS TO {adaptFmt.shortLabel}?
                      </span>
                    </div>
                    <p className="mb-4" style={{ color: `${fmtColor}aa`, fontSize: "0.95rem", lineHeight: 1.7 }}>
                      You changed to <strong>{adaptFmt.label}</strong>. AI can rewrite your {sb.panels.length} panels with {adaptFmt.shortLabel}-appropriate shot types, pacing ({adaptFmt.acts.map(a => a.name).join(" → ")}), and durations ({adaptFmt.runtimeLabel}).
                    </p>
                    <div className="flex gap-4">
                      <RetroButton onClick={handleAdaptToFormat} color={fmtColor} variant="filled" className="!py-3">
                        <RefreshCw className="w-5 h-5 inline mr-2" /> AI ADAPT ALL PANELS
                      </RetroButton>
                      <RetroButton onClick={() => setShowAdaptPrompt(null)} color="#666" className="!py-3">
                        KEEP AS-IS
                      </RetroButton>
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* ─── Kling Prompt Lab ────────────────────────────────────── */}
      <div className="mb-6 border" style={{ borderColor: "#ff440033", background: "rgba(255,68,0,0.03)" }}>
        <button
          onClick={() => setShowKlingLab(!showKlingLab)}
          className="w-full px-6 py-4 flex items-center gap-3 cursor-pointer transition-all hover:bg-white/5"
          style={{ color: "#ff8844", fontSize: "1.05rem" }}
        >
          <Video className="w-5 h-5" />
          <span className="tracking-widest">VIDEO PROMPTS</span>
          <span style={{ color: "#ff884488", fontSize: "0.9rem" }}>
            {sb.panels.filter(p => (p.klingPrompt || "").trim().length > 0).length}/{sb.panels.length} READY
          </span>
          <motion.div className="ml-auto" animate={{ rotate: showKlingLab ? 180 : 0 }}>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </button>
        <AnimatePresence>
          {showKlingLab && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t"
              style={{ borderColor: "#ff440022" }}
            >
              <div className="px-6 py-5">
                <div className="flex flex-wrap gap-3 mb-4">
                  <RetroButton
                    onClick={handleGenerateAllKlingPrompts}
                    color="#ff4400"
                    className="!py-2.5"
                    disabled={isGeneratingAllKling}
                  >
                    {isGeneratingAllKling ? (
                      <><Loader2 className="w-4 h-4 inline mr-2 animate-spin" /> GENERATING...</>
                    ) : (
                      <><Wand2 className="w-4 h-4 inline mr-2" /> GENERATE ALL KLING PROMPTS</>
                    )}
                  </RetroButton>
                  <RetroButton onClick={handleCopyAllKlingPrompts} color="#ff8800" className="!py-2.5">
                    <ClipboardCheck className="w-4 h-4 inline mr-2" /> COPY ALL PROMPTS
                  </RetroButton>
                </div>
                <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                  {sb.panels.map((panel, idx) => (
                    <div key={`kling-${panel.id}`} className="border px-4 py-3" style={{ borderColor: "#ff440022", background: "rgba(0,0,0,0.25)" }}>
                      <div className="flex items-center justify-between mb-2">
                        <span style={{ color: "#ffbb88", fontSize: "0.92rem" }}>
                          PANEL {idx + 1} [{panel.shotType}]
                        </span>
                        {!panel.klingPrompt && (
                          <span style={{ color: "#ff440066", fontSize: "0.78rem" }}>MISSING</span>
                        )}
                      </div>
                      <p style={{ color: panel.klingPrompt ? "#ffbb88aa" : "#ff440055", fontSize: "0.85rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                        {panel.klingPrompt || "No Kling prompt yet for this panel."}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Panels Display Area */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-32">
          <AnimatePresence>
            {sb.panels.map((panel, index) => {
              const isExpanded = expandedPanel === panel.id;
              const isDragOver = dragOverIndex === index && dragIndex !== index;
              const isCanvasOpen = showCanvas === panel.id;
              return (
                <motion.div
                  key={panel.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.03 }}
                  draggable
                  onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, index)}
                  onDragEnd={(e) => handleDragEnd(e as unknown as React.DragEvent)}
                  onDragEnter={(e) => handleDragEnter(e as unknown as React.DragEvent, index)}
                  onDragLeave={(e) => handleDragLeave(e as unknown as React.DragEvent)}
                  onDragOver={(e) => handleDragOver(e as unknown as React.DragEvent)}
                  onDrop={(e) => handleDrop(e as unknown as React.DragEvent, index)}
                  className={`border group transition-all ${isExpanded ? "md:col-span-2 xl:col-span-2" : ""}`}
                  style={{
                    borderColor: isDragOver ? "#00ffff" : isExpanded ? "#00ffff44" : "#00ff0025",
                    background: panel.bgColor || "#0a0a0a",
                    boxShadow: isDragOver ? "0 0 25px rgba(0,255,255,0.2)" : "none",
                    transform: isDragOver ? "scale(1.01)" : "scale(1)",
                  }}
                >
                  {isDragOver && (
                    <div className="h-1.5 w-full" style={{ background: "linear-gradient(90deg, #00ffff, #ff00ff, #00ffff)" }} />
                  )}

                  {/* Panel Header */}
                  <div
                    className="flex items-center justify-between px-6 py-4 border-b cursor-pointer"
                    style={{ borderColor: "#00ff0022", background: "rgba(0,0,0,0.5)" }}
                    onClick={() => setExpandedPanel(isExpanded ? null : panel.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="cursor-grab active:cursor-grabbing" title="Drag to reorder">
                        <GripVertical className="w-6 h-6" style={{ color: "#66ffaa66" }} />
                      </div>
                      <span style={{ color: "#66ffaabb", fontSize: "1.1rem" }}>
                        #{index + 1}
                      </span>
                      {/* Shot type badge */}
                      <div className="relative">
                        <button
                          onClick={e => { e.stopPropagation(); setShowShotMenu(showShotMenu === panel.id ? null : panel.id); }}
                          className="px-4 py-2 border cursor-pointer transition-all hover:opacity-80"
                          style={{ borderColor: "#00ffff44", color: "#00ffff", fontSize: "1rem" }}
                        >
                          {panel.shotType}
                        </button>
                        <AnimatePresence>
                          {showShotMenu === panel.id && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              className="absolute left-0 top-12 z-20 border min-w-[190px] max-h-[280px] overflow-y-auto"
                              style={{ borderColor: "#00ffff33", background: "#0a0f0a" }}
                              onClick={e => e.stopPropagation()}
                            >
                              {SHOT_TYPES.map(st => (
                                <button
                                  key={st}
                                  onMouseEnter={() => setHoveredShotType(st)}
                                  onMouseLeave={() => setHoveredShotType(null)}
                                  onClick={() => {
                                    updatePanelWithUndo(sb.id, panel.id, { shotType: st }, "CHANGE SHOT TYPE");
                                    setShowShotMenu(null);
                                    setHoveredShotType(null);
                                  }}
                                  className="w-full px-4 py-2.5 text-left cursor-pointer hover:bg-white/5 transition-colors"
                                  style={{ color: panel.shotType === st ? "#00ffff" : "#00ffff99", fontSize: "1rem" }}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span>{st}</span>
                                    <span style={{ color: "#00ffff55", fontSize: "0.75rem" }}>?</span>
                                  </div>
                                  <div style={{ color: "#66ffff77", fontSize: "0.74rem", marginTop: 2, lineHeight: 1.4 }}>
                                    {SHOT_TYPE_TOOLTIPS[st]?.desc || "Cinematic framing option."}
                                  </div>
                                  {hoveredShotType === st && (
                                    <div className="mt-2 border px-2 py-2" style={{ borderColor: "#00ffff22", background: "rgba(0,20,20,0.3)" }}>
                                      <div className="h-10 mb-1.5 border" style={{ borderColor: "#00ffff18", background: "rgba(0,0,0,0.25)" }}>
                                        <ShotTypeViz shotType={st} color="#00ffff66" />
                                      </div>
                                      <p style={{ color: "#66ffff88", fontSize: "0.7rem", lineHeight: 1.4 }}>
                                        {SHOT_TYPE_TOOLTIPS[st]?.example}
                                      </p>
                                    </div>
                                  )}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <span style={{ color: "#ff880066", fontSize: "1rem" }}>
                        {panel.duration}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {/* Canvas toggle */}
                      <motion.button
                        onClick={e => { e.stopPropagation(); setShowCanvas(isCanvasOpen ? null : panel.id); if (!isExpanded) setExpandedPanel(panel.id); }}
                        className="p-2 border cursor-pointer transition-all"
                        style={{
                          borderColor: isCanvasOpen ? "#ff8800" : "#ff880033",
                          color: isCanvasOpen ? "#ff8800" : "#ff880066",
                        }}
                        title="Toggle sketch canvas"
                        whileHover={{ boxShadow: "0 0 10px rgba(255,136,0,0.2)" }}
                      >
                        <Paintbrush className="w-5 h-5" />
                      </motion.button>
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-6 h-6" style={{ color: "#66ffaa66" }} />
                        ) : (
                          <ChevronDown className="w-6 h-6" style={{ color: "#66ffaa66" }} />
                        )}
                      </motion.div>
                    </div>
                  </div>

                  {/* Panel Preview */}
                  <div
                    className="px-6 py-5 cursor-pointer"
                    style={{ background: "rgba(0,0,0,0.3)" }}
                    onClick={() => setExpandedPanel(isExpanded ? null : panel.id)}
                  >
                    {/* Thumbnail / uploaded image preview or shot type viz */}
                    <div className="h-24 flex items-center justify-center border mb-4" style={{ borderColor: "#00ff0018", overflow: "hidden" }}>
                      {panel.imageData ? (
                        <img src={panel.imageData} alt="Panel reference" className="w-full h-full object-cover" />
                      ) : panel.thumbnailData ? (
                        <img src={panel.thumbnailData} alt="Panel sketch" className="w-full h-full object-contain" style={{ imageRendering: "pixelated" }} />
                      ) : (
                        <ShotTypeViz shotType={panel.shotType} color="#00ff0055" />
                      )}
                    </div>
                    {panel.description && (
                      <p className="truncate" style={{ color: "#88ffbb99", fontSize: "1.1rem" }}>
                        {panel.description}
                      </p>
                    )}
                    {panel.dialogue && (
                      <p className="truncate mt-2 italic" style={{ color: "#ff88cc77", fontSize: "1.05rem" }}>
                        "{panel.dialogue}"
                      </p>
                    )}
                    {/* Prompt indicators */}
                    {!isExpanded && (panel.artPrompt || panel.klingPrompt || panel.audioPrompt) && (
                      <div className="flex items-center gap-3 mt-2">
                        {panel.artPrompt && (
                          <div className="flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" style={{ color: "#8800ff55" }} />
                            <span style={{ color: "#8800ff55", fontSize: "0.8rem" }}>ART</span>
                          </div>
                        )}
                        {panel.klingPrompt && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setExpandedPanel(panel.id); }}
                            className="flex items-center gap-1.5 cursor-pointer"
                            title="Open panel to view/edit Kling prompt"
                          >
                            <Video className="w-3.5 h-3.5" style={{ color: "#ff440055" }} />
                            <span style={{ color: "#ff440055", fontSize: "0.8rem" }}>KLING</span>
                          </button>
                        )}
                        {panel.audioPrompt && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setExpandedPanel(panel.id); }}
                            className="flex items-center gap-1.5 cursor-pointer"
                            title="Audio profile attached"
                          >
                            <Volume2 className="w-3.5 h-3.5" style={{ color: "#44aaff55" }} />
                            <span style={{ color: "#44aaff55", fontSize: "0.8rem" }}>AUDIO</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Expanded Edit Fields */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div
                          className="px-6 pb-6 space-y-5 border-t"
                          style={{ borderColor: "#00ff0022", background: "rgba(0,0,0,0.4)" }}
                          onClick={e => e.stopPropagation()}
                        >
                          {/* Canvas */}
                          {isCanvasOpen && (
                            <div className="pt-5">
                              <div className="mb-3 tracking-widest flex items-center gap-2" style={{ color: "#ff8800aa", fontSize: "1rem" }}>
                                <Paintbrush className="w-5 h-5" /> SKETCH CANVAS
                              </div>
                              <PanelCanvas
                                initialData={panel.thumbnailData || undefined}
                                onSave={(dataUrl) => updatePanelWithUndo(sb.id, panel.id, { thumbnailData: dataUrl }, "UPDATE PANEL SKETCH")}
                              />
                            </div>
                          )}

                          {/* Move buttons */}
                          <div className="flex gap-4 pt-4">
                            <button
                              onClick={() => movePanel(index, "up")}
                              disabled={index === 0}
                              className="px-5 py-2.5 border cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed transition-all hover:bg-white/5"
                              style={{ borderColor: "#66ffaa33", color: "#66ffaa", fontSize: "1rem" }}
                            >
                              &#8593; MOVE UP
                            </button>
                            <button
                              onClick={() => movePanel(index, "down")}
                              disabled={index === sb.panels.length - 1}
                              className="px-5 py-2.5 border cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed transition-all hover:bg-white/5"
                              style={{ borderColor: "#66ffaa33", color: "#66ffaa", fontSize: "1rem" }}
                            >
                              &#8595; MOVE DOWN
                            </button>
                          </div>

                          {/* Description */}
                          <div>
                            <label className="block mb-2.5 tracking-widest" style={{ color: "#ff8800aa", fontSize: "1rem" }}>
                              DESCRIPTION
                            </label>
                            <textarea
                              value={getPanelFieldValue(panel, "description")}
                              onChange={e => queuePanelFieldUpdate(panel.id, "description", e.target.value)}
                              onBlur={() => flushPanelFieldUpdate(panel.id, "description")}
                              className="w-full px-5 py-4 border bg-transparent outline-none resize-none"
                              style={{ borderColor: "#00ff0025", color: "#88ffbb", fontFamily: "'Departure Mono', monospace", fontSize: "1.1rem", lineHeight: 1.8 }}
                              rows={2}
                              placeholder="DESCRIBE THE SHOT..."
                            />
                          </div>

                          {/* Action */}
                          <div>
                            <label className="block mb-2.5 tracking-widest" style={{ color: "#ff8800aa", fontSize: "1rem" }}>
                              ACTION
                            </label>
                            <textarea
                              value={getPanelFieldValue(panel, "action")}
                              onChange={e => queuePanelFieldUpdate(panel.id, "action", e.target.value)}
                              onBlur={() => flushPanelFieldUpdate(panel.id, "action")}
                              className="w-full px-5 py-4 border bg-transparent outline-none resize-none"
                              style={{ borderColor: "#00ff0025", color: "#88ccff", fontFamily: "'Departure Mono', monospace", fontSize: "1.1rem", lineHeight: 1.8 }}
                              rows={2}
                              placeholder="WHAT HAPPENS IN THIS SHOT..."
                            />
                          </div>

                          {/* Dialogue */}
                          <div>
                            <label className="block mb-2.5 tracking-widest" style={{ color: "#ff8800aa", fontSize: "1rem" }}>
                              DIALOGUE
                            </label>
                            <textarea
                              value={getPanelFieldValue(panel, "dialogue")}
                              onChange={e => queuePanelFieldUpdate(panel.id, "dialogue", e.target.value)}
                              onBlur={() => flushPanelFieldUpdate(panel.id, "dialogue")}
                              className="w-full px-5 py-4 border bg-transparent outline-none resize-none"
                              style={{ borderColor: "#00ff0025", color: "#ff88cc", fontFamily: "'Departure Mono', monospace", fontSize: "1.1rem", lineHeight: 1.8 }}
                              rows={2}
                              placeholder="CHARACTER DIALOGUE..."
                            />
                          </div>

                          {/* Duration & Notes */}
                          <div className="grid grid-cols-2 gap-5">
                            <div>
                              <label className="block mb-2.5 tracking-widest" style={{ color: "#ff8800aa", fontSize: "1rem" }}>
                                DURATION
                              </label>
                              <input
                                type="text"
                                value={getPanelFieldValue(panel, "duration")}
                                onChange={e => queuePanelFieldUpdate(panel.id, "duration", e.target.value)}
                                onBlur={() => flushPanelFieldUpdate(panel.id, "duration")}
                                className="w-full px-5 py-4 border bg-transparent outline-none"
                                style={{ borderColor: "#00ff0025", color: "#ff8800", fontFamily: "'Departure Mono', monospace", fontSize: "1.1rem" }}
                              />
                            </div>
                            <div>
                              <label className="block mb-2.5 tracking-widest" style={{ color: "#ff8800aa", fontSize: "1rem" }}>
                                NOTES
                              </label>
                              <input
                                type="text"
                                value={getPanelFieldValue(panel, "notes")}
                                onChange={e => queuePanelFieldUpdate(panel.id, "notes", e.target.value)}
                                onBlur={() => flushPanelFieldUpdate(panel.id, "notes")}
                                className="w-full px-5 py-4 border bg-transparent outline-none"
                                style={{ borderColor: "#00ff0025", color: "#bbb", fontFamily: "'Departure Mono', monospace", fontSize: "1.1rem" }}
                                placeholder="NOTES..."
                              />
                            </div>
                          </div>

                          {/* ─── Reference Image Upload ─── */}
                          <div>
                            <label className="block mb-2.5 tracking-widest" style={{ color: "#ff8800aa", fontSize: "1rem" }}>
                              REFERENCE IMAGE
                            </label>
                            <div className="flex gap-4 items-start">
                              {panel.imageData ? (
                                <div className="relative w-40 h-28 border flex-shrink-0" style={{ borderColor: "#00ff0025", overflow: "hidden" }}>
                                  <img src={panel.imageData} alt="Reference" className="w-full h-full object-cover" />
                                  <button
                                    onClick={() => updatePanel(sb.id, panel.id, { imageData: "" })}
                                    className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center cursor-pointer hover:opacity-80"
                                    style={{ background: "rgba(255,0,0,0.7)", color: "#fff" }}
                                  >
                                    <Plus className="w-4 h-4 rotate-45" />
                                  </button>
                                </div>
                              ) : null}
                              <label
                                className="flex items-center gap-3 px-5 py-4 border cursor-pointer transition-all hover:bg-white/5"
                                style={{ borderColor: "#8800ff33", color: "#8800ff99", fontSize: "1rem" }}
                              >
                                <ImagePlus className="w-5 h-5" />
                                {panel.imageData ? "REPLACE IMAGE" : "UPLOAD IMAGE"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={e => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    if (file.size > 2 * 1024 * 1024) {
                                      toast.error("IMAGE TOO LARGE", { description: "Max 2MB per panel" });
                                      return;
                                    }
                                    const reader = new FileReader();
                                    reader.onload = () => {
                                      updatePanel(sb.id, panel.id, { imageData: reader.result as string });
                                      toast.success("IMAGE UPLOADED", { description: `Panel #${index + 1}` });
                                    };
                                    reader.readAsDataURL(file);
                                  }}
                                />
                              </label>
                            </div>
                          </div>

                          {/* ─── Art Generation Prompt ─── */}
                          <div>
                            <div className="flex items-center justify-between mb-2.5">
                              <label className="tracking-widest flex items-center gap-2" style={{ color: "#8800ffaa", fontSize: "1rem" }}>
                                <FileText className="w-4 h-4" /> ART PROMPT
                              </label>
                              {panel.artPrompt && (
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(panel.artPrompt);
                                    toast.success("PROMPT COPIED");
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                                  style={{ color: "#8800ff88", fontSize: "0.85rem" }}
                                >
                                  <ClipboardCheck className="w-4 h-4" /> COPY
                                </button>
                              )}
                            </div>
                            <textarea
                              value={getPanelFieldValue(panel, "artPrompt") || ""}
                              onChange={e => queuePanelFieldUpdate(panel.id, "artPrompt", e.target.value)}
                              onBlur={() => flushPanelFieldUpdate(panel.id, "artPrompt")}
                              className="w-full px-5 py-4 border bg-transparent outline-none resize-none"
                              style={{ borderColor: "#8800ff22", color: "#bb88ff", fontFamily: "'Departure Mono', monospace", fontSize: "1rem", lineHeight: 1.8 }}
                              rows={3}
                              placeholder="AI art generation prompt for this panel (Midjourney / DALL-E / Stable Diffusion)..."
                            />
                            <button
                              onClick={async () => {
                                setGeneratingPromptFor(panel.id);
                                try {
                                  const panelPayload = {
                                    shotType: panel.shotType,
                                    description: getPanelFieldValue(panel, "description"),
                                    action: getPanelFieldValue(panel, "action"),
                                    dialogue: getPanelFieldValue(panel, "dialogue"),
                                    duration: getPanelFieldValue(panel, "duration"),
                                    notes: getPanelFieldValue(panel, "notes"),
                                  };
                                  const prompt = await generatePanelPrompt(
                                    panelPayload,
                                    { title: sb.title, genre: sb.genre, directorStyle: sb.directorStyle || undefined, description: sb.description || undefined }
                                  );
                                  updatePanel(sb.id, panel.id, { artPrompt: prompt });
                                  toast.success("ART PROMPT GENERATED", { description: `Panel #${index + 1}` });
                                } catch (error) {
                                  console.error("Generate prompt error:", error);
                                  toast.error("PROMPT GENERATION FAILED", { description: error instanceof Error ? error.message : "AI service error" });
                                } finally {
                                  setGeneratingPromptFor(null);
                                }
                              }}
                              disabled={generatingPromptFor === panel.id}
                              className="mt-2.5 flex items-center gap-2 px-4 py-2.5 border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:bg-white/5"
                              style={{ borderColor: "#8800ff33", color: "#8800ffcc", fontSize: "0.95rem" }}
                            >
                              {generatingPromptFor === panel.id ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> GENERATING...</>
                              ) : (
                                <><Wand2 className="w-4 h-4" /> AI GENERATE PROMPT</>
                              )}
                            </button>
                          </div>

                          {/* ─── Kling VIDEO 3.0 Prompt ─── */}
                          <div>
                            <div className="flex items-center justify-between mb-2.5">
                              <label className="tracking-widest flex items-center gap-2" style={{ color: "#ff4400aa", fontSize: "1rem" }}>
                                <Video className="w-4 h-4" /> KLING 3.0 VIDEO PROMPT
                              </label>
                              {panel.klingPrompt && (
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(panel.klingPrompt);
                                    toast.success("KLING PROMPT COPIED");
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                                  style={{ color: "#ff440088", fontSize: "0.85rem" }}
                                >
                                  <ClipboardCheck className="w-4 h-4" /> COPY
                                </button>
                              )}
                            </div>
                            <textarea
                              value={getPanelFieldValue(panel, "klingPrompt") || ""}
                              onChange={e => queuePanelFieldUpdate(panel.id, "klingPrompt", e.target.value)}
                              onBlur={() => flushPanelFieldUpdate(panel.id, "klingPrompt")}
                              className="w-full px-5 py-4 border bg-transparent outline-none resize-none"
                              style={{ borderColor: "#ff440022", color: "#ffbb88", fontFamily: "'Departure Mono', monospace", fontSize: "1rem", lineHeight: 1.8 }}
                              rows={3}
                              placeholder="Kling VIDEO 3.0 prompt — paste directly into Kling's text input..."
                            />
                            <button
                              onClick={async () => {
                                setGeneratingKlingFor(panel.id);
                                try {
                                  const panelPayload = {
                                    shotType: panel.shotType,
                                    description: getPanelFieldValue(panel, "description"),
                                    action: getPanelFieldValue(panel, "action"),
                                    dialogue: getPanelFieldValue(panel, "dialogue"),
                                    duration: getPanelFieldValue(panel, "duration"),
                                    notes: getPanelFieldValue(panel, "notes"),
                                  };
                                  const prompt = await generateKlingPanelPrompt(
                                    panelPayload,
                                    { title: sb.title, genre: sb.genre, directorStyle: sb.directorStyle || undefined, description: sb.description || undefined }
                                  );
                                  updatePanel(sb.id, panel.id, { klingPrompt: prompt });
                                  toast.success("KLING PROMPT GENERATED", { description: `Panel #${index + 1}` });
                                } catch (error) {
                                  console.error("Generate Kling prompt error:", error);
                                  toast.error("KLING PROMPT FAILED", { description: error instanceof Error ? error.message : "AI service error" });
                                } finally {
                                  setGeneratingKlingFor(null);
                                }
                              }}
                              disabled={generatingKlingFor === panel.id}
                              className="mt-2.5 flex items-center gap-2 px-4 py-2.5 border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:bg-white/5"
                              style={{ borderColor: "#ff440033", color: "#ff4400cc", fontSize: "0.95rem" }}
                            >
                              {generatingKlingFor === panel.id ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> GENERATING...</>
                              ) : (
                                <><Wand2 className="w-4 h-4" /> AI GENERATE KLING PROMPT</>
                              )}
                            </button>
                            {!panel.klingPrompt && (
                              <p className="mt-2" style={{ color: "#ff440044", fontSize: "0.8rem", lineHeight: 1.5 }}>
                                Generates a Kling VIDEO 3.0 optimized prompt with cinematic camera language, native audio dialogue, and scene detail ready to paste into Kling.
                              </p>
                            )}
                          </div>

                          {/* ─── Audio & Sound Design Prompt ─── */}
                          <div>
                            <div className="flex items-center justify-between mb-2.5">
                              <label className="tracking-widest flex items-center gap-2" style={{ color: "#44aaffaa", fontSize: "1rem" }}>
                                <Volume2 className="w-4 h-4" /> AUDIO & SOUND DESIGN
                              </label>
                              {panel.audioPrompt && (
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(panel.audioPrompt);
                                    toast.success("AUDIO PROMPT COPIED");
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                                  style={{ color: "#44aaff88", fontSize: "0.85rem" }}
                                >
                                  <ClipboardCheck className="w-4 h-4" /> COPY
                                </button>
                              )}
                            </div>
                            <textarea
                              value={getPanelFieldValue(panel, "audioPrompt") || ""}
                              onChange={e => queuePanelFieldUpdate(panel.id, "audioPrompt", e.target.value)}
                              onBlur={() => flushPanelFieldUpdate(panel.id, "audioPrompt")}
                              className="w-full px-5 py-4 border bg-transparent outline-none resize-none"
                              style={{ borderColor: "#44aaff22", color: "#88ccff", fontFamily: "'Departure Mono', monospace", fontSize: "1rem", lineHeight: 1.8 }}
                              rows={2}
                              placeholder="Describe the ambient soundscape and specific foley..."
                            />
                            <button
                              onClick={async () => {
                                setGeneratingAudioFor(panel.id);
                                try {
                                  const panelPayload = {
                                    shotType: panel.shotType,
                                    description: getPanelFieldValue(panel, "description"),
                                    action: getPanelFieldValue(panel, "action"),
                                    dialogue: getPanelFieldValue(panel, "dialogue"),
                                    duration: getPanelFieldValue(panel, "duration"),
                                    notes: getPanelFieldValue(panel, "notes"),
                                  };
                                  const prompt = await generateAudioPrompt(
                                    panelPayload,
                                    { title: sb.title, genre: sb.genre, directorStyle: sb.directorStyle || undefined, description: sb.description || undefined }
                                  );
                                  updatePanel(sb.id, panel.id, { audioPrompt: prompt });
                                  toast.success("AUDIO PROFILE GENERATED", { description: `Panel #${index + 1}` });
                                } catch (error) {
                                  console.error("Generate audio error:", error);
                                  toast.error("AUDIO GENERATION FAILED", { description: error instanceof Error ? error.message : "AI service error" });
                                } finally {
                                  setGeneratingAudioFor(null);
                                }
                              }}
                              disabled={generatingAudioFor === panel.id}
                              className="mt-2.5 flex items-center gap-2 px-4 py-2.5 border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:bg-white/5"
                              style={{ borderColor: "#44aaff33", color: "#44aaffcc", fontSize: "0.95rem" }}
                            >
                              {generatingAudioFor === panel.id ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> GENERATING...</>
                              ) : (
                                <><Wand2 className="w-4 h-4" /> AI GENERATE SOUND DESIGN</>
                              )}
                            </button>
                            {!panel.audioPrompt && (
                              <p className="mt-2" style={{ color: "#44aaff44", fontSize: "0.8rem", lineHeight: 1.5 }}>
                                Analyzes the panel's action, environment, and tone to suggest an ambient soundscape and 1-2 impactful Foley sound effects.
                              </p>
                            )}
                          </div>

                          {/* Panel Actions */}
                          <div className="flex gap-4 pt-4">
                            <RetroButton
                              onClick={() => handleDuplicate(panel.id, index)}
                              color="#00ffff"
                              className="!py-3 flex-1"
                            >
                              <Copy className="w-5 h-5 inline mr-2" /> DUPLICATE
                            </RetroButton>

                            {showDeleteConfirm === panel.id ? (
                              <div className="flex gap-4">
                                <RetroButton onClick={() => handleDeletePanel(panel.id)} color="#ff4444" variant="filled" className="!py-3">
                                  CONFIRM
                                </RetroButton>
                                <RetroButton onClick={() => setShowDeleteConfirm(null)} color="#999" className="!py-3">
                                  CANCEL
                                </RetroButton>
                              </div>
                            ) : (
                              <RetroButton
                                onClick={() => setShowDeleteConfirm(panel.id)}
                                color="#ff4444"
                                className="!py-3"
                                disabled={sb.panels.length <= 1}
                              >
                                <Trash2 className="w-5 h-5 inline mr-2" /> DELETE
                              </RetroButton>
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

          {/* Add Panel Card */}
          <motion.button
            onClick={handleAddPanel}
            className="border-2 border-dashed flex flex-col items-center justify-center py-20 cursor-pointer transition-all"
            style={{ borderColor: "#00ff0025" }}
            whileHover={{ borderColor: "#66ffaa66", background: "rgba(0,255,0,0.02)", boxShadow: "0 0 20px rgba(0,255,0,0.05)" }}
          >
            <Plus className="w-10 h-10 mb-4" style={{ color: "#66ffaa55" }} />
            <span style={{ color: "#66ffaa66", fontSize: "1.15rem" }}>ADD PANEL</span>
          </motion.button>
        </div>
      ) : (
        /* Shot List View */
        <div className="pb-32">
          <div className="border border-b-0 rounded-t-xl overflow-hidden" style={{ borderColor: "#00ff0022", background: "rgba(0,0,0,0.6)" }}>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: "#00ff0022", background: "rgba(0,255,0,0.03)" }}>
                  <th className="px-5 py-4 tracking-widest font-normal" style={{ color: "#66ffaa88", fontSize: "0.9rem" }}>SHOT</th>
                  <th className="px-5 py-4 tracking-widest font-normal" style={{ color: "#66ffaa88", fontSize: "0.9rem" }}>TYPE</th>
                  <th className="px-5 py-4 tracking-widest font-normal" style={{ color: "#66ffaa88", fontSize: "0.9rem" }}>ACTION / DESCRIPTION</th>
                  <th className="px-5 py-4 tracking-widest font-normal" style={{ color: "#66ffaa88", fontSize: "0.9rem" }}>AUDIO / DIALOGUE</th>
                  <th className="px-5 py-4 tracking-widest font-normal" style={{ color: "#66ffaa88", fontSize: "0.9rem", width: "120px" }}>DURATION</th>
                </tr>
              </thead>
              <tbody>
                {sb.panels.map((panel, index) => (
                  <tr key={panel.id} className="border-b transition-colors hover:bg-white/5 group" style={{ borderColor: "#00ff0011" }}>
                    <td className="px-5 py-5 align-top">
                      <span style={{ color: "#00ffff88", fontSize: "1.1rem", fontFamily: "'Departure Mono', monospace" }}>
                        #{index + 1}
                      </span>
                    </td>
                    <td className="px-5 py-5 align-top">
                      <span className="px-3 py-1.5 border rounded-md" style={{ borderColor: "#00ffff22", color: "#00ffff99", fontSize: "0.9rem" }}>
                        {panel.shotType}
                      </span>
                    </td>
                    <td className="px-5 py-5 align-top max-w-xs">
                      {panel.action ? (
                        <p style={{ color: "#88ccffcc", fontSize: "1.05rem", lineHeight: 1.6 }} className="mb-2">
                          <strong className="tracking-widest mr-2" style={{ color: "#88ccff77", fontSize: "0.75rem" }}>ACTION:</strong>
                          {panel.action}
                        </p>
                      ) : null}
                      {panel.description ? (
                        <p style={{ color: "#88ffbb88", fontSize: "0.95rem", lineHeight: 1.5 }}>
                          <strong className="tracking-widest mr-2" style={{ color: "#88ffbb44", fontSize: "0.75rem" }}>DESC:</strong>
                          {panel.description}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-5 py-5 align-top max-w-xs">
                      {panel.dialogue ? (
                        <p className="italic mb-2" style={{ color: "#ff88ccaa", fontSize: "1.05rem", lineHeight: 1.6 }}>
                          "{panel.dialogue}"
                        </p>
                      ) : (
                        <span className="block mb-2" style={{ color: "#ffffff22" }}>...</span>
                      )}
                      {panel.audioPrompt ? (
                        <div className="mt-3 p-3 border" style={{ borderColor: "#44aaff22", background: "rgba(0,0,0,0.2)" }}>
                          <div className="flex items-center gap-1.5 mb-1.5" style={{ color: "#44aaff88", fontSize: "0.75rem" }}>
                            <Volume2 className="w-3.5 h-3.5" /> <strong className="tracking-widest">AUDIO PROFILE</strong>
                          </div>
                          <p style={{ color: "#44aaffcc", fontSize: "0.85rem", lineHeight: 1.5 }}>
                            {panel.audioPrompt}
                          </p>
                        </div>
                      ) : null}
                    </td>
                    <td className="px-5 py-5 align-top">
                      <span style={{ color: "#ff880088", fontSize: "1rem" }}>{panel.duration}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <motion.button
            onClick={handleAddPanel}
            className="w-full border-x border-b border-dashed flex items-center justify-center py-6 cursor-pointer transition-all rounded-b-xl"
            style={{ borderColor: "#00ff0025", background: "rgba(0,0,0,0.3)" }}
            whileHover={{ borderColor: "#66ffaa66", background: "rgba(0,255,0,0.05)" }}
          >
            <Plus className="w-5 h-5 mr-3" style={{ color: "#66ffaa55" }} />
            <span className="tracking-widest" style={{ color: "#66ffaa66", fontSize: "1rem" }}>ADD PANEL TO LIST</span>
          </motion.button>
        </div>
      )}

      {/* ─── AI Suggestion Preview ───────────────────────────────────── */}
      <AnimatePresence>
        {aiSuggestion && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-0 left-0 right-0 z-40"
            style={{ background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.95) 20%)" }}
          >
            <div
              className="max-w-5xl mx-auto border-t border-l border-r px-8 py-7"
              style={{
                borderColor: "#8800ff55",
                background: "linear-gradient(135deg, rgba(136,0,255,0.08) 0%, rgba(0,20,10,0.97) 40%, rgba(0,10,5,0.99) 100%)",
                boxShadow: "0 -8px 40px rgba(136,0,255,0.15), inset 0 1px 0 rgba(136,0,255,0.2)",
                backdropFilter: "blur(12px)",
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-4">
                  <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="w-6 h-6" style={{ color: "#8800ff" }} />
                  </motion.div>
                  <span className="tracking-widest" style={{ color: "#8800ff", fontSize: "1.15rem", fontFamily: "'Departure Mono', monospace" }}>
                    AI SUGGESTS NEXT SHOT
                  </span>
                  <span className="px-4 py-1.5 border" style={{ color: "#00ffff", borderColor: "#00ffff44", fontSize: "1rem" }}>
                    {aiSuggestion.shotType}
                  </span>
                  <span style={{ color: "#ff880088", fontSize: "1rem" }}>{aiSuggestion.duration}</span>
                </div>
                <button
                  onClick={() => setAiSuggestion(null)}
                  className="p-2 cursor-pointer hover:opacity-70 transition-opacity"
                  style={{ color: "#666" }}
                >
                  <Plus className="w-5 h-5 rotate-45" />
                </button>
              </div>

              {/* Content Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div>
                  <div className="mb-1.5 tracking-widest" style={{ color: "#ff8800aa", fontSize: "0.85rem" }}>DESCRIPTION</div>
                  <p style={{ color: "#88ffbbcc", fontSize: "1.05rem", lineHeight: 1.7 }}>{aiSuggestion.description}</p>
                </div>
                <div>
                  <div className="mb-1.5 tracking-widest" style={{ color: "#ff8800aa", fontSize: "0.85rem" }}>ACTION</div>
                  <p style={{ color: "#88ccffcc", fontSize: "1.05rem", lineHeight: 1.7 }}>{aiSuggestion.action}</p>
                  {aiSuggestion.dialogue && (
                    <>
                      <div className="mb-1.5 mt-3 tracking-widest" style={{ color: "#ff8800aa", fontSize: "0.85rem" }}>DIALOGUE</div>
                      <p className="italic" style={{ color: "#ff88cccc", fontSize: "1.05rem", lineHeight: 1.7 }}>"{aiSuggestion.dialogue}"</p>
                    </>
                  )}
                </div>
                <div>
                  <div className="mb-1.5 tracking-widest" style={{ color: "#ff8800aa", fontSize: "0.85rem" }}>CINEMATOGRAPHER'S NOTE</div>
                  <p style={{ color: "#bbbbbbcc", fontSize: "1rem", lineHeight: 1.7 }}>{aiSuggestion.notes}</p>
                  <div className="mt-3 px-4 py-2.5 border" style={{ borderColor: "#8800ff22", background: "rgba(136,0,255,0.05)" }}>
                    <p className="italic" style={{ color: "#8800ffaa", fontSize: "0.95rem", lineHeight: 1.6 }}>{aiSuggestion.reasoning}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-5">
                <RetroButton
                  onClick={handleAcceptSuggestion}
                  color="#00ff00"
                  variant="filled"
                  className="!py-3.5 flex-1"
                >
                  <Sparkles className="w-5 h-5 inline mr-2" /> ACCEPT & ADD PANEL #{sb.panels.length + 1}
                </RetroButton>
                <RetroButton
                  onClick={handleAISuggest}
                  color="#8800ff"
                  className="!py-3.5"
                  disabled={isSuggesting}
                >
                  {isSuggesting ? <Loader2 className="w-5 h-5 inline mr-2 animate-spin" /> : <Wand2 className="w-5 h-5 inline mr-2" />}
                  REGENERATE
                </RetroButton>
                <RetroButton
                  onClick={() => setAiSuggestion(null)}
                  color="#666"
                  className="!py-3.5"
                >
                  DISMISS
                </RetroButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Floating AI Suggest Button ──────────────────────────────── */}
      {!aiSuggestion && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="fixed bottom-8 right-8 z-30"
        >
          <motion.button
            onClick={handleAISuggest}
            disabled={isSuggesting}
            className="flex items-center gap-3 px-7 py-4 border cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              borderColor: "#8800ff66",
              background: "linear-gradient(135deg, rgba(136,0,255,0.15) 0%, rgba(0,10,5,0.95) 100%)",
              color: "#8800ff",
              fontFamily: "'Departure Mono', monospace",
              fontSize: "1.1rem",
              boxShadow: "0 4px 30px rgba(136,0,255,0.2), inset 0 0 20px rgba(136,0,255,0.05)",
              backdropFilter: "blur(8px)",
            }}
            whileHover={{
              boxShadow: "0 4px 40px rgba(136,0,255,0.35), inset 0 0 25px rgba(136,0,255,0.1)",
              borderColor: "#8800ffaa",
            }}
            whileTap={{ scale: 0.97 }}
          >
            {isSuggesting ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>AI THINKING...</span>
              </>
            ) : (
              <>
                <motion.div
                  animate={{ rotate: [0, 15, -15, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                >
                  <Wand2 className="w-6 h-6" />
                </motion.div>
                <span>AI SUGGEST NEXT SHOT</span>
              </>
            )}
          </motion.button>
        </motion.div>
      )}

    </div>
  );
}
