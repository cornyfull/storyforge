import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";

const STORAGE_KEY = "cwb_storyboards";

function loadFromStorage(): Storyboard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Migration: remove legacy auto-seeded cards from older app versions.
    const cleaned = parsed.filter((item) => {
      if (!item || typeof item !== "object") return false;
      const id = String((item as { id?: unknown }).id || "");
      return !id.startsWith("sb-seed-");
    });

    return cleaned as Storyboard[];
  } catch {
    return [];
  }
}

function saveToStorage(storyboards: Storyboard[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storyboards));
  } catch (e) {
    console.warn("[StoryboardStore] Failed to save to localStorage:", e);
  }
}

export interface Panel {
  id: string;
  shotType: string;
  description: string;
  action: string;
  dialogue: string;
  duration: string;
  notes: string;
  imageUrl: string;
  bgColor: string;
}

export interface Storyboard {
  id: string;
  title: string;
  genre: string;
  description: string;
  directorId?: string;
  createdAt: string;
  updatedAt: string;
  panels: Panel[];
  coverImage: string;
}

const SHOT_TYPES = [
  "Wide Shot",
  "Medium Shot",
  "Close-Up",
  "Extreme Close-Up",
  "Over the Shoulder",
  "POV",
  "Bird's Eye",
  "Low Angle",
  "High Angle",
  "Dutch Angle",
  "Tracking",
  "Establishing",
];

const BG_COLORS = [
  "#1e293b",
  "#334155",
  "#0f172a",
  "#1a1a2e",
  "#16213e",
  "#0d1b2a",
  "#2d3436",
  "#1b2631",
  "#212529",
  "#2c3e50",
];

function genId() {
  return Math.random().toString(36).substring(2, 10);
}

function createPanel(overrides?: Partial<Panel>): Panel {
  return {
    id: genId(),
    shotType: "Wide Shot",
    description: "",
    action: "",
    dialogue: "",
    duration: "3s",
    notes: "",
    imageUrl: "",
    bgColor: BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)],
    ...overrides,
  };
}

interface StoryboardContextType {
  storyboards: Storyboard[];
  getStoryboard: (id: string) => Storyboard | undefined;
  createStoryboard: (title: string, genre: string, directorId?: string) => Storyboard;
  createStoryboardWithPanels: (
    title: string,
    genre: string,
    description: string,
    panels: Omit<Panel, "id">[],
    directorId?: string
  ) => Storyboard;
  updateStoryboard: (id: string, updates: Partial<Storyboard>) => void;
  deleteStoryboard: (id: string) => void;
  addPanel: (storyboardId: string, afterPanelId?: string) => void;
  addPanelWithData: (storyboardId: string, data: Omit<Panel, "id">, afterPanelId?: string) => void;
  updatePanel: (storyboardId: string, panelId: string, updates: Partial<Panel>) => void;
  deletePanel: (storyboardId: string, panelId: string) => void;
  duplicatePanel: (storyboardId: string, panelId: string) => void;
  reorderPanels: (storyboardId: string, fromIndex: number, toIndex: number) => void;
  shotTypes: string[];
}

const StoryboardContext = createContext<StoryboardContextType | null>(null);

export function useStoryboards() {
  const ctx = useContext(StoryboardContext);
  if (!ctx) throw new Error("useStoryboards must be used within StoryboardProvider");
  return ctx;
}

export function StoryboardProvider({ children }: { children: ReactNode }) {
  const [storyboards, setStoryboards] = useState<Storyboard[]>(() => loadFromStorage());

  // Persist every change to localStorage automatically
  useEffect(() => {
    saveToStorage(storyboards);
  }, [storyboards]);

  const getStoryboard = useCallback(
    (id: string) => storyboards.find((sb) => sb.id === id),
    [storyboards]
  );

  const createStoryboard = useCallback((title: string, genre: string, directorId?: string) => {
    const now = new Date().toISOString().split("T")[0];
    const newSb: Storyboard = {
      id: `sb-${genId()}`,
      title,
      genre,
      description: "",
      directorId,
      createdAt: now,
      updatedAt: now,
      coverImage: "",
      panels: [createPanel({ shotType: "Establishing", description: "Opening scene..." })],
    };
    setStoryboards((prev) => [newSb, ...prev]);
    return newSb;
  }, []);

  const createStoryboardWithPanels = useCallback(
    (title: string, genre: string, description: string, panels: Omit<Panel, "id">[], directorId?: string) => {
      const now = new Date().toISOString().split("T")[0];
      const newSb: Storyboard = {
        id: `sb-${genId()}`,
        title,
        genre,
        description,
        directorId,
        createdAt: now,
        updatedAt: now,
        coverImage: "",
        panels: panels.map((p) => createPanel(p)),
      };
      setStoryboards((prev) => [newSb, ...prev]);
      return newSb;
    },
    []
  );

  const updateStoryboard = useCallback((id: string, updates: Partial<Storyboard>) => {
    setStoryboards((prev) =>
      prev.map((sb) =>
        sb.id === id
          ? { ...sb, ...updates, updatedAt: new Date().toISOString().split("T")[0] }
          : sb
      )
    );
  }, []);

  const deleteStoryboard = useCallback((id: string) => {
    setStoryboards((prev) => prev.filter((sb) => sb.id !== id));
  }, []);

  const addPanel = useCallback((storyboardId: string, afterPanelId?: string) => {
    setStoryboards((prev) =>
      prev.map((sb) => {
        if (sb.id !== storyboardId) return sb;
        const newPanel = createPanel();
        if (afterPanelId) {
          const idx = sb.panels.findIndex((p) => p.id === afterPanelId);
          const panels = [...sb.panels];
          panels.splice(idx + 1, 0, newPanel);
          return { ...sb, panels, updatedAt: new Date().toISOString().split("T")[0] };
        }
        return {
          ...sb,
          panels: [...sb.panels, newPanel],
          updatedAt: new Date().toISOString().split("T")[0],
        };
      })
    );
  }, []);

  const addPanelWithData = useCallback(
    (storyboardId: string, data: Omit<Panel, "id">, afterPanelId?: string) => {
      setStoryboards((prev) =>
        prev.map((sb) => {
          if (sb.id !== storyboardId) return sb;
          const newPanel = createPanel(data);
          if (afterPanelId) {
            const idx = sb.panels.findIndex((p) => p.id === afterPanelId);
            const panels = [...sb.panels];
            panels.splice(idx + 1, 0, newPanel);
            return { ...sb, panels, updatedAt: new Date().toISOString().split("T")[0] };
          }
          return {
            ...sb,
            panels: [...sb.panels, newPanel],
            updatedAt: new Date().toISOString().split("T")[0],
          };
        })
      );
    },
    []
  );

  const updatePanel = useCallback(
    (storyboardId: string, panelId: string, updates: Partial<Panel>) => {
      setStoryboards((prev) =>
        prev.map((sb) => {
          if (sb.id !== storyboardId) return sb;
          return {
            ...sb,
            panels: sb.panels.map((p) => (p.id === panelId ? { ...p, ...updates } : p)),
            updatedAt: new Date().toISOString().split("T")[0],
          };
        })
      );
    },
    []
  );

  const deletePanel = useCallback((storyboardId: string, panelId: string) => {
    setStoryboards((prev) =>
      prev.map((sb) => {
        if (sb.id !== storyboardId) return sb;
        return {
          ...sb,
          panels: sb.panels.filter((p) => p.id !== panelId),
          updatedAt: new Date().toISOString().split("T")[0],
        };
      })
    );
  }, []);

  const duplicatePanel = useCallback((storyboardId: string, panelId: string) => {
    setStoryboards((prev) =>
      prev.map((sb) => {
        if (sb.id !== storyboardId) return sb;
        const idx = sb.panels.findIndex((p) => p.id === panelId);
        if (idx === -1) return sb;
        const dup = { ...sb.panels[idx], id: genId() };
        const panels = [...sb.panels];
        panels.splice(idx + 1, 0, dup);
        return { ...sb, panels, updatedAt: new Date().toISOString().split("T")[0] };
      })
    );
  }, []);

  const reorderPanels = useCallback(
    (storyboardId: string, fromIndex: number, toIndex: number) => {
      setStoryboards((prev) =>
        prev.map((sb) => {
          if (sb.id !== storyboardId) return sb;
          const panels = [...sb.panels];
          const [moved] = panels.splice(fromIndex, 1);
          panels.splice(toIndex, 0, moved);
          return { ...sb, panels, updatedAt: new Date().toISOString().split("T")[0] };
        })
      );
    },
    []
  );

  return (
    <StoryboardContext.Provider
      value={{
        storyboards,
        getStoryboard,
        createStoryboard,
        createStoryboardWithPanels,
        updateStoryboard,
        deleteStoryboard,
        addPanel,
        addPanelWithData,
        updatePanel,
        deletePanel,
        duplicatePanel,
        reorderPanels,
        shotTypes: SHOT_TYPES,
      }}
    >
      {children}
    </StoryboardContext.Provider>
  );
}
