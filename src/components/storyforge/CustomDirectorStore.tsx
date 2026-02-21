// CustomDirectorStore.tsx
// Persists custom director profiles to localStorage.
// Uses the same key as the old storyforge app to preserve existing custom directors.

import { useEffect, useState } from "react";
import type { RichDirectorProfile } from "./CustomDirectorService";
import { DIRECTOR_STYLE_DB } from "./DirectorStyles";

const STORAGE_KEY = "storyforge_custom_directors_v1";

export type { RichDirectorProfile };

export interface CustomDirectorStore {
  directors: RichDirectorProfile[];
  addDirector: (director: RichDirectorProfile) => void;
  removeDirector: (id: string) => void;
}

// Simple event bus for cross-component updates
const listeners = new Set<(directors: RichDirectorProfile[]) => void>();

function notifyListeners(directors: RichDirectorProfile[]) {
  listeners.forEach((l) => l(directors));
  syncToDirectorDB(directors);
}

// Merge custom directors into the global DIRECTOR_STYLE_DB array so IdeaGenerator can see them
function syncToDirectorDB(directors: RichDirectorProfile[]) {
  // Remove any previously injected custom directors
  const cleaned = DIRECTOR_STYLE_DB.filter(
    (d) => !(d as { isCustom?: boolean }).isCustom
  );

  // Map RichDirectorProfile → Figtron DirectorStyle shape and push
  const mapped = directors.map((d) => ({
    name: d.name.toUpperCase(),
    color: d.color || d.accentColor || "#00ffff",
    signature: d.signature || d.knownFor || "",
    visualTrademarks: d.visualTrademarks || d.signatureShots || [],
    narrativeStyle: d.narrativeStyle || "",
    lensDescription: d.lensDescription || d.aiPromptInstructions || "",
    keyFilms: d.keyFilms || d.notableFilms || [],
    isCustom: true,
  }));

  // Mutate in-place so existing references stay valid
  DIRECTOR_STYLE_DB.length = 0;
  DIRECTOR_STYLE_DB.push(...cleaned, ...mapped);
}

export function loadCustomDirectors(): RichDirectorProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveDirectors(directors: RichDirectorProfile[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(directors));
    notifyListeners(directors);
  } catch (err) {
    console.error("Failed to save custom directors:", err);
  }
}

// Initialize sync on module load so directors appear immediately
syncToDirectorDB(loadCustomDirectors());

export function useCustomDirectors(): CustomDirectorStore {
  const [directors, setDirectors] = useState<RichDirectorProfile[]>(
    loadCustomDirectors
  );

  useEffect(() => {
    const handler = (updated: RichDirectorProfile[]) => setDirectors(updated);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  const addDirector = (director: RichDirectorProfile) => {
    const current = loadCustomDirectors();
    // Prevent duplicates by ID
    if (current.some((d) => d.id === director.id)) {
      // Update existing instead of silently ignoring
      const updated = current.map((d) => (d.id === director.id ? director : d));
      saveDirectors(updated);
      return;
    }
    saveDirectors([director, ...current]);
  };

  const removeDirector = (id: string) => {
    const current = loadCustomDirectors();
    saveDirectors(current.filter((d) => d.id !== id));
  };

  return { directors, addDirector, removeDirector };
}
