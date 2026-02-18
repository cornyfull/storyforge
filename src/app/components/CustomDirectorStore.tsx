
import { useEffect, useState } from "react";
import { DirectorStyle, registerCustomDirectors } from "./DirectorStyles";

const STORAGE_KEY = "storyforge_custom_directors_v1";

export interface CustomDirectorStore {
    directors: DirectorStyle[];
    addDirector: (director: DirectorStyle) => void;
    removeDirector: (id: string) => void;
}

// Simple event bus for cross-component updates
const listeners = new Set<(directors: DirectorStyle[]) => void>();

function notifyListeners(directors: DirectorStyle[]) {
    listeners.forEach((l) => l(directors));
    registerCustomDirectors(directors); // Keep DirectorStyles in sync
}

function loadDirectors(): DirectorStyle[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveDirectors(directors: DirectorStyle[]) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(directors));
        notifyListeners(directors);
    } catch (err) {
        console.error("Failed to save custom directors:", err);
    }
}

// Initialize sync on module load
registerCustomDirectors(loadDirectors());

export function useCustomDirectors(): CustomDirectorStore {
    const [directors, setDirectors] = useState<DirectorStyle[]>(loadDirectors);

    useEffect(() => {
        const handler = (updated: DirectorStyle[]) => setDirectors(updated);
        listeners.add(handler);
        return () => {
            listeners.delete(handler);
        };
    }, []);

    const addDirector = (director: DirectorStyle) => {
        const current = loadDirectors();
        // Prevent duplicates by ID
        if (current.some((d) => d.id === director.id)) return;

        const updated = [director, ...current];
        saveDirectors(updated);
    };

    const removeDirector = (id: string) => {
        const current = loadDirectors();
        const updated = current.filter((d) => d.id !== id);
        saveDirectors(updated);
    };

    return { directors, addDirector, removeDirector };
}
