import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import {
  Lightbulb, Bookmark, LayoutGrid, Clapperboard, Library, Settings
} from "lucide-react";
import { Toaster } from "sonner@2.0.3";
import { toast } from "sonner@2.0.3";
import { RetroLayout } from "./RetroLayout";
import { useStoryForge, type StoryIdea } from "./StoryForgeStore";
import { AmbientVisualizer } from "./AmbientVisualizer";
import { IdeaGenerator } from "./IdeaGenerator";
import { SavedIdeas } from "./SavedIdeas";
import { StoryboardLibrary } from "./StoryboardLibrary";
import { StoryLibrary } from "./StoryLibrary";
import { RuntimeModal } from "./RuntimeModal";
import { SettingsModal } from "./SettingsModal";
import { expandIdeaForRuntime, runtimeToPanelCount, checkAIHealth } from "./AIService";
import { PRODUCTION_FORMATS } from "./ProductionFormats";

const tabs = [
  { id: "ideas", label: "IDEAS", icon: Lightbulb, color: "#58CC02" },
  { id: "library", label: "LIBRARY", icon: Library, color: "#58CC02" },
  { id: "saved", label: "SAVED", icon: Bookmark, color: "#58CC02" },
  { id: "storyboards", label: "BOARDS", icon: LayoutGrid, color: "#58CC02" },
];

export function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("ideas");
  const { savedCount, useIdeaForStoryboard, createStoryboardWithPanels, storyboards } = useStoryForge();

  // Runtime modal state
  const [pendingIdea, setPendingIdea] = useState<StoryIdea | null>(null);
  const [showRuntimeModal, setShowRuntimeModal] = useState(false);
  const [isExpanding, setIsExpanding] = useState(false);

  // Settings modal state
  const [showSettings, setShowSettings] = useState(false);

  const handleUseIdea = async (idea: StoryIdea) => {
    // Check if AI is available for runtime expansion
    const aiAvailable = await checkAIHealth();

    if (aiAvailable) {
      // Show runtime modal for AI-powered expansion
      setPendingIdea(idea);
      setShowRuntimeModal(true);
    } else {
      // Direct storyboard creation (no AI expansion)
      const sb = useIdeaForStoryboard(idea);
      toast.success("STORYBOARD CREATED", { description: `"${idea.title}" — ${idea.genre}` });
      navigate(`/storyboards/${sb.id}`);
    }
  };

  const handleRuntimeConfirm = async (runtimeMinutes: number, panelCount: number, formatId?: string) => {
    if (!pendingIdea) return;

    setIsExpanding(true);
    try {
      // Build format context for AI if a format was selected
      const selectedFormat = formatId ? PRODUCTION_FORMATS.find(f => f.id === formatId) : null;
      const formatContext = selectedFormat ? {
        formatLabel: selectedFormat.label,
        shotRecommendations: selectedFormat.shotRecommendations,
        pacingProfile: selectedFormat.pacing,
        actStructure: selectedFormat.acts,
        notes: selectedFormat.notes,
      } : undefined;

      const result = await expandIdeaForRuntime(pendingIdea, runtimeMinutes, panelCount, formatContext);

      // Create storyboard with AI-generated panels
      const sb = createStoryboardWithPanels(
        pendingIdea.title,
        pendingIdea.genre,
        pendingIdea.suggestedDirector,
        result.expandedPremise || pendingIdea.premise,
        result.panels || []
      );

      // Set production format if provided
      if (formatId) {
        sb.productionFormat = formatId;
      }

      toast.success("AI STORYBOARD GENERATED", {
        description: `"${pendingIdea.title}" — ${panelCount} panels for ${runtimeMinutes}min runtime`,
      });

      setShowRuntimeModal(false);
      setPendingIdea(null);
      navigate(`/storyboards/${sb.id}`);
    } catch (err) {
      console.error("Runtime expansion failed:", err);
      toast.error("AI EXPANSION FAILED", { description: "Creating basic storyboard instead" });

      // Fallback to basic creation
      const sb = useIdeaForStoryboard(pendingIdea);
      setShowRuntimeModal(false);
      setPendingIdea(null);
      navigate(`/storyboards/${sb.id}`);
    } finally {
      setIsExpanding(false);
    }
  };

  const handleRuntimeClose = () => {
    if (!isExpanding) {
      // Quick-create without AI expansion
      if (pendingIdea) {
        const sb = useIdeaForStoryboard(pendingIdea);
        toast.success("STORYBOARD CREATED", { description: `"${pendingIdea.title}" — ${pendingIdea.genre}` });
        navigate(`/storyboards/${sb.id}`);
      }
      setShowRuntimeModal(false);
      setPendingIdea(null);
    }
  };

  return (
    <RetroLayout>
      <Toaster
        theme="dark"
        position="bottom-center"
        toastOptions={{
          style: {
            background: "#0a0f0a",
            border: "1px solid rgba(0,255,0,0.25)",
            color: "#66ffaa",
            fontFamily: "'Departure Mono', monospace",
            fontSize: "1.1rem",
          },
        }}
      />

      {/* Runtime Modal */}
      {pendingIdea && (
        <RuntimeModal
          idea={pendingIdea}
          open={showRuntimeModal}
          onClose={handleRuntimeClose}
          onConfirm={handleRuntimeConfirm}
          isExpanding={isExpanding}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />

      <div className="h-screen flex flex-col md:flex-row overflow-hidden">
        {/* Sidebar - Desktop */}
        <aside
          className="hidden md:flex w-72 flex-col fixed left-0 top-0 bottom-0 z-20 border-r"
          style={{
            background: "#0B0E14",
            borderColor: "rgba(88,204,2,0.1)",
          }}
        >
          {/* Logo */}
          <div className="p-7 pb-6">
            <div className="flex items-center gap-3.5">
              <motion.div
                className="w-12 h-12 border flex items-center justify-center"
                style={{ borderColor: "#00ff0055", boxShadow: "0 0 15px rgba(0,255,0,0.12)" }}
                whileHover={{ boxShadow: "0 0 25px rgba(0,255,0,0.3)" }}
              >
                <Clapperboard className="w-7 h-7" style={{ color: "#00ff00" }} />
              </motion.div>
              <span
                className="tracking-widest"
                style={{
                  color: "#66ffaa",
                  fontFamily: "'Departure Mono', monospace",
                  fontSize: "1.2rem",
                  textShadow: "0 0 15px rgba(0,255,0,0.3)",
                }}
              >
                STORYFORGE
              </span>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 mt-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="w-full flex items-center gap-4 px-6 py-4 mb-1.5 cursor-pointer transition-all text-left rounded-xl"
                  style={{
                    color: isActive ? tab.color : "#aaa",
                    background: isActive ? `${tab.color}12` : "transparent",
                    borderLeft: isActive ? `3px solid ${tab.color}` : "3px solid transparent",
                    textShadow: isActive ? `0 0 10px ${tab.color}33` : "none",
                  }}
                  whileHover={{
                    background: `${tab.color}0a`,
                    boxShadow: !isActive ? `0 0 15px -5px ${tab.color}33` : "none"
                  }}
                >
                  <Icon className="w-6 h-6" style={{ strokeWidth: isActive ? 2.5 : 2 }} />
                  <span className="tracking-wider" style={{ fontFamily: "'Departure Mono', monospace", fontSize: "1.1rem" }}>
                    {tab.label}
                  </span>
                  {tab.id === "saved" && savedCount > 0 && (
                    <motion.span
                      className="ml-auto px-3 py-1"
                      style={{
                        color: isActive ? tab.color : "#888",
                        background: isActive ? `${tab.color}20` : "rgba(255,255,255,0.05)",
                        fontSize: "1rem",
                        boxShadow: isActive ? `0 0 8px ${tab.color}22` : "none",
                        opacity: isActive ? 1 : 0.8
                      }}
                    >
                      {savedCount}
                    </motion.span>
                  )}
                  {tab.id === "storyboards" && storyboards.length > 0 && (
                    <motion.span
                      className="ml-auto px-3 py-1"
                      style={{
                        color: isActive ? tab.color : "#888",
                        background: isActive ? `${tab.color}20` : "rgba(255,255,255,0.05)",
                        fontSize: "1rem",
                      }}
                    >
                      {storyboards.length}
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </nav>

          {/* Sidebar ambient viz */}
          <div className="px-5 mb-5">
            <AmbientVisualizer color="#00ff0033" size="md" />
          </div>

          {/* Settings Button */}
          <div className="px-3 mb-3">
            <motion.button
              onClick={() => setShowSettings(true)}
              className="w-full flex items-center gap-4 px-6 py-4 cursor-pointer transition-all text-left rounded-xl"
              style={{
                color: "#58CC02",
                background: "transparent",
                borderLeft: "3px solid transparent",
              }}
              whileHover={{
                background: "rgba(88,204,2,0.06)",
                boxShadow: "0 0 15px -5px rgba(88,204,2,0.3)"
              }}
            >
              <Settings className="w-6 h-6" />
              <span className="tracking-wider" style={{ fontFamily: "'Departure Mono', monospace", fontSize: "1.1rem" }}>
                SETTINGS
              </span>
            </motion.button>
          </div>

          {/* Sidebar footer */}
          <div className="p-5 mx-3 mb-5 border" style={{ borderColor: "#00ff0015", background: "rgba(0,255,0,0.01)" }}>
            <p style={{ color: "#66ffaa55", lineHeight: 1.9, fontSize: "1rem" }}>
              AI-POWERED STORYBOARD SYSTEM. BRAINSTORM IDEAS, GENERATE STORYBOARDS, REFINE WITH DIRECTOR STYLES.
            </p>
          </div>
        </aside>

        {/* Mobile Header */}
        <header
          className="md:hidden fixed top-0 inset-x-0 z-30 border-b"
          style={{
            background: "rgba(11,14,20,0.85)",
            borderColor: "rgba(88,204,2,0.1)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div className="px-5 py-4 flex items-center gap-3.5">
            <div className="w-10 h-10 border flex items-center justify-center" style={{ borderColor: "#00ff0055" }}>
              <Clapperboard className="w-6 h-6" style={{ color: "#00ff00" }} />
            </div>
            <span
              className="tracking-widest"
              style={{ color: "#66ffaa", fontFamily: "'Departure Mono', monospace", fontSize: "1.15rem" }}
            >
              STORYFORGE
            </span>
            <div className="flex-1" />
            <motion.button
              onClick={() => setShowSettings(true)}
              className="p-2.5 cursor-pointer rounded-xl"
              style={{ color: "rgba(88,204,2,0.6)" }}
              whileHover={{
                color: "#58CC02",
                scale: 1.1,
                boxShadow: "0 0 15px -5px rgba(88,204,2,0.3)"
              }}
              whileTap={{ scale: 0.9 }}
            >
              <Settings className="w-5 h-5" />
            </motion.button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 md:ml-72 pt-16 md:pt-0 flex flex-col min-h-0">
          {/* Top Status Bar */}
          <div
            className="shrink-0 border-b px-6 sm:px-8 md:px-12 py-5 sticky top-0 md:static z-20"
            style={{
              background: "rgba(18,22,32,0.85)",
              borderColor: "rgba(88,204,2,0.1)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="flex items-center justify-between max-w-7xl mx-auto">
              <div className="flex items-center gap-4">
                <motion.div
                  className="w-3 h-3 rounded-full"
                  style={{ background: "#00ff00", boxShadow: "0 0 8px rgba(0,255,0,0.5)", opacity: 0.8 }}
                />
                <span className="tracking-widest" style={{ color: "#66ffaa", fontFamily: "'Departure Mono', monospace", fontSize: "1.2rem", textShadow: "0 0 10px rgba(0,255,0,0.2)" }}>
                  {activeTab === "ideas" ? "IDEA GENERATOR" : activeTab === "library" ? "STORY LIBRARY" : activeTab === "saved" ? `SAVED IDEAS [${savedCount}]` : `STORYBOARDS [${storyboards.length}]`}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-5">
                <AmbientVisualizer color="#00ff0022" size="sm" />
                <motion.span
                  style={{ color: "#66ffaa44", fontSize: "1rem" }}
                >
                  SYS.STATUS: ONLINE
                </motion.span>
              </div>
            </div>
          </div>

          {/* Tab Content */}
          <div className={`flex-1 min-h-0 ${activeTab === "ideas" ? "overflow-hidden" : "overflow-y-auto"} px-6 sm:px-8 md:px-10 py-6 md:py-8`}>
            <div className="w-full h-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  className="h-full"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === "ideas" && <IdeaGenerator onUseIdea={handleUseIdea} />}
                  {activeTab === "library" && <StoryLibrary onUseIdea={handleUseIdea} />}
                  {activeTab === "saved" && <SavedIdeas onUseIdea={handleUseIdea} />}
                  {activeTab === "storyboards" && <StoryboardLibrary />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </main>

        {/* Mobile Bottom Nav */}
        <nav
          className="md:hidden fixed inset-x-0 z-30 border-t px-2 py-2.5"
          style={{
            background: "rgba(11,14,20,0.85)",
            borderColor: "rgba(88,204,2,0.1)",
            backdropFilter: "blur(12px)",
            bottom: 0,
          }}
        >
          <div className="grid grid-cols-4 gap-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={`mobile-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className="relative py-3.5 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all"
                  style={{
                    color: isActive ? tab.color : "#888",
                    background: isActive ? `${tab.color}10` : "transparent",
                  }}
                >
                  <Icon className="w-6 h-6" />
                  <span style={{ fontSize: "0.95rem", fontFamily: "'Departure Mono', monospace" }}>{tab.label}</span>
                  {tab.id === "saved" && savedCount > 0 && (
                    <span
                      className="absolute top-2 right-5 px-2"
                      style={{ color: tab.color, background: `${tab.color}20`, fontSize: "0.85rem" }}
                    >
                      {savedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </RetroLayout>
  );
}
