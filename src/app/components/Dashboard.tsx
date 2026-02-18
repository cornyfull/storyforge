import { useState } from "react";
import {
  Pen,
  LayoutGrid,
  Settings,
  Lightbulb,
  Bookmark,
} from "lucide-react";
import { StoryboardLibrary } from "./StoryboardLibrary";
import { IdeaGenerator } from "./IdeaGenerator";
import { SavedIdeas } from "./SavedIdeas";
import { AISettingsModal } from "./AISettingsModal";
import { useSavedIdeas } from "./SavedIdeasStore";

const sidebarItems = [
  { icon: Lightbulb, label: "Ideas" },
  { icon: Bookmark, label: "Saved" },
  { icon: LayoutGrid, label: "Storyboards" },
  { icon: Settings, label: "Settings" },
];

export function Dashboard() {
  const [activeTab, setActiveTab] = useState("Ideas");
  const [pendingIdea, setPendingIdea] = useState<{
    premise: string;
    genre: string;
    directorId: string | null;
    runtimeMinutes?: number;
    panelCount?: number;
  } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const { savedIdeas, saveIdea, removeIdea, isIdeaSaved, clearAll, count: savedCount } = useSavedIdeas();
  const tabItems = sidebarItems.filter((item) => item.label !== "Settings");

  return (
    <div className="min-h-screen bg-[#0c0c14] flex">
      {/* Mobile top bar */}
      <header className="md:hidden fixed top-0 inset-x-0 z-30 bg-[#111119]/95 backdrop-blur-lg border-b border-white/[0.06]">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 bg-gradient-to-br from-[#58CC02] to-[#46a302] rounded-lg flex items-center justify-center shrink-0">
              <Pen className="w-4 h-4 text-white" />
            </div>
            <span
              className="text-[#58CC02] truncate"
              style={{ fontWeight: 700, fontSize: "0.95rem" }}
            >
              Corn&apos;s World Builder
            </span>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-xl border border-white/10 text-gray-400 hover:text-gray-200 hover:bg-white/[0.04] cursor-pointer transition-all"
            title="AI Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#111119] border-r border-white/[0.06] flex-col fixed left-0 top-0 bottom-0 z-20">
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#58CC02] to-[#46a302] rounded-xl flex items-center justify-center">
              <Pen className="w-5 h-5 text-white" />
            </div>
            <span
              className="text-[#58CC02]"
              style={{ fontWeight: 700, fontSize: "1.25rem" }}
            >
              Corn's World Builder
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.label;

            if (item.label === "Settings") {
              return (
                <button
                  key={item.label}
                  onClick={() => setShowSettings(true)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 cursor-pointer transition-all text-gray-400 hover:bg-white/[0.04] hover:text-gray-200"
                >
                  <Icon className="w-5 h-5" style={{ strokeWidth: 2 }} />
                  <span style={{ fontWeight: 500 }}>{item.label}</span>
                </button>
              );
            }

            return (
              <button
                key={item.label}
                onClick={() => setActiveTab(item.label)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 cursor-pointer transition-all ${
                  isActive
                    ? "bg-[#58CC02]/10 text-[#58CC02]"
                    : "text-gray-400 hover:bg-white/[0.04] hover:text-gray-200"
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  style={{ strokeWidth: isActive ? 2.5 : 2 }}
                />
                <span style={{ fontWeight: isActive ? 700 : 500 }}>
                  {item.label}
                </span>
                {item.label === "Saved" && savedCount > 0 && (
                  <span
                    className={`ml-auto px-2 py-0.5 rounded-full ${
                      isActive
                        ? "bg-[#58CC02]/20 text-[#58CC02]"
                        : "bg-white/[0.08] text-gray-500"
                    }`}
                    style={{ fontSize: "0.68rem", fontWeight: 700, minWidth: "1.4rem", textAlign: "center" }}
                  >
                    {savedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar footer */}
        <div className="p-4 mx-3 mb-4 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
          <p className="text-gray-500" style={{ fontSize: "0.72rem", lineHeight: 1.4 }}>
            AI-powered storyboarding tool. Brainstorm ideas, generate storyboards, and refine them with director styles.
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-64 pt-[60px] md:pt-0 pb-20 md:pb-0">
        {/* Top bar */}
        <header className="sticky top-[60px] md:top-0 bg-[#0c0c14]/80 backdrop-blur-lg border-b border-white/[0.06] z-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h1
                className="text-gray-100"
                style={{ fontWeight: 700, fontSize: "1.1rem" }}
              >
                {activeTab === "Saved" ? "Saved Ideas" : activeTab}
              </h1>
              {activeTab === "Saved" && savedCount > 0 && (
                <span
                  className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400"
                  style={{ fontSize: "0.72rem", fontWeight: 700 }}
                >
                  {savedCount}
                </span>
              )}
            </div>
            <div className="hidden sm:flex items-center gap-2 md:gap-3">
              {activeTab === "Ideas" && (
                <button
                  onClick={() => setActiveTab("Storyboards")}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-gray-400 hover:bg-white/[0.04] hover:text-gray-200 cursor-pointer transition-all"
                  style={{ fontSize: "0.85rem", fontWeight: 600 }}
                >
                  <LayoutGrid className="w-4 h-4" />
                  My Storyboards
                </button>
              )}
              {activeTab === "Storyboards" && (
                <button
                  onClick={() => setActiveTab("Ideas")}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-gray-400 hover:bg-white/[0.04] hover:text-gray-200 cursor-pointer transition-all"
                  style={{ fontSize: "0.85rem", fontWeight: 600 }}
                >
                  <Lightbulb className="w-4 h-4" />
                  Idea Generator
                </button>
              )}
              {activeTab === "Saved" && (
                <button
                  onClick={() => setActiveTab("Ideas")}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-gray-400 hover:bg-white/[0.04] hover:text-gray-200 cursor-pointer transition-all"
                  style={{ fontSize: "0.85rem", fontWeight: 600 }}
                >
                  <Lightbulb className="w-4 h-4" />
                  Generate More Ideas
                </button>
              )}
            </div>
          </div>
        </header>

        {activeTab === "Storyboards" ? (
          <div className="px-4 sm:px-6 md:px-8 py-5 md:py-8">
            <StoryboardLibrary
              initialIdea={pendingIdea}
              onIdeaConsumed={() => setPendingIdea(null)}
            />
          </div>
        ) : activeTab === "Ideas" ? (
          <div className="px-4 sm:px-6 md:px-8 py-5 md:py-8">
            <IdeaGenerator
              onUseIdea={(premise, genre, directorId, options) => {
                setPendingIdea({ premise, genre, directorId, ...options });
                setActiveTab("Storyboards");
              }}
              onSaveIdea={saveIdea}
              isIdeaSaved={isIdeaSaved}
            />
          </div>
        ) : activeTab === "Saved" ? (
          <div className="px-4 sm:px-6 md:px-8 py-5 md:py-8">
            <SavedIdeas
              savedIdeas={savedIdeas}
              onUseIdea={(premise, genre, directorId, options) => {
                setPendingIdea({ premise, genre, directorId, ...options });
                setActiveTab("Storyboards");
              }}
              onRemove={removeIdea}
              onClearAll={clearAll}
            />
          </div>
        ) : null}
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#111119]/95 backdrop-blur-lg border-t border-white/[0.06] px-2 py-2">
        <div className="grid grid-cols-3 gap-1">
          {tabItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.label;
            return (
              <button
                key={`mobile-${item.label}`}
                onClick={() => setActiveTab(item.label)}
                className={`relative py-2 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                  isActive
                    ? "bg-[#58CC02]/15 text-[#58CC02]"
                    : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.04]"
                }`}
              >
                <Icon className="w-4 h-4" style={{ strokeWidth: isActive ? 2.4 : 2 }} />
                <span style={{ fontSize: "0.68rem", fontWeight: isActive ? 700 : 500 }}>
                  {item.label}
                </span>
                {item.label === "Saved" && savedCount > 0 && (
                  <span
                    className={`absolute top-1 right-6 px-1.5 py-0 rounded-full ${
                      isActive
                        ? "bg-[#58CC02]/20 text-[#58CC02]"
                        : "bg-white/[0.1] text-gray-300"
                    }`}
                    style={{ fontSize: "0.6rem", fontWeight: 700, minWidth: "1rem", textAlign: "center" }}
                  >
                    {savedCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* AI Settings Modal */}
      <AISettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
