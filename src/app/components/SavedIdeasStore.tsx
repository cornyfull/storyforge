/**
 * SavedIdeasStore — localStorage-backed store for bookmarked story ideas.
 */
import { useState, useCallback, useEffect } from "react";
import type { StoryIdea } from "./AIService";

const STORAGE_KEY = "storyforge_saved_ideas";

export interface SavedIdea extends StoryIdea {
  savedId: string;
  savedAt: string;
  sourceGenre: string;
  sourceDirectorId: string | null;
}

function genId() {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

function loadFromStorage(): SavedIdea[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveToStorage(ideas: SavedIdea[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
}

export function useSavedIdeas() {
  const [savedIdeas, setSavedIdeas] = useState<SavedIdea[]>(loadFromStorage);

  // Sync state to localStorage whenever it changes
  useEffect(() => {
    saveToStorage(savedIdeas);
  }, [savedIdeas]);

  const saveIdea = useCallback(
    (idea: StoryIdea, sourceGenre: string, sourceDirectorId: string | null) => {
      setSavedIdeas((prev) => {
        // Check for duplicate by title + premise
        const exists = prev.some(
          (s) => s.title === idea.title && s.premise === idea.premise
        );
        if (exists) return prev;

        const saved: SavedIdea = {
          ...idea,
          savedId: genId(),
          savedAt: new Date().toISOString(),
          sourceGenre: sourceGenre,
          sourceDirectorId: sourceDirectorId,
        };
        return [saved, ...prev];
      });
    },
    []
  );

  const removeIdea = useCallback((savedId: string) => {
    setSavedIdeas((prev) => prev.filter((s) => s.savedId !== savedId));
  }, []);

  const isIdeaSaved = useCallback(
    (title: string, premise: string) => {
      return savedIdeas.some(
        (s) => s.title === title && s.premise === premise
      );
    },
    [savedIdeas]
  );

  const clearAll = useCallback(() => {
    setSavedIdeas([]);
  }, []);

  return {
    savedIdeas,
    saveIdea,
    removeIdea,
    isIdeaSaved,
    clearAll,
    count: savedIdeas.length,
  };
}
