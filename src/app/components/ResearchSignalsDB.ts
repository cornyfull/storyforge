import { getDirectorById } from "./DirectorStyles";
import { DIRECTOR_FILMOGRAPHY } from "./DirectorFilmography";

const GENRE_SIGNAL_BANK: Record<string, string[]> = {
  Mystery: [
    "Anchor the story around hidden information revealed in phases.",
    "Let each new clue force a costlier decision.",
    "Use location geography to hide and reveal truth strategically.",
    "Build to a final reveal that reframes the opening beat.",
    "Prefer moral ambiguity over simple villain logic.",
  ],
  "Sci-Fi": [
    "Tie speculative ideas to emotional stakes, not just mechanics.",
    "Show system rules through action, then break one at midpoint.",
    "Treat technology as a character with consequences.",
    "Use world-building detail that affects scene blocking and dialogue.",
    "End with a human choice, not just concept exposition.",
  ],
  Fantasy: [
    "Define magic cost clearly and pay that cost on-screen.",
    "Blend mythic scale with personal character vulnerability.",
    "Use symbolic objects that evolve across acts.",
    "Give lore through conflict, not monologue.",
    "Close on an image that reflects transformed belief.",
  ],
  Drama: [
    "Build scenes around subtext and power imbalance shifts.",
    "Track one emotional lie the protagonist must abandon.",
    "Escalate through choices, not coincidence.",
    "Use recurring spaces to show character change over time.",
    "Land the ending on earned emotional consequence.",
  ],
  Romance: [
    "Design tension between desire and fear of vulnerability.",
    "Give each lead a conflicting need, not just attraction.",
    "Use recurring motifs (letters, places, songs) for payoff.",
    "Escalate intimacy through specific actions, not declarations.",
    "End with a choice that proves emotional growth.",
  ],
  Horror: [
    "Delay full monster explanation; reveal through traces.",
    "Use sound cues and negative space as active threats.",
    "Build dread with pattern repetition and violation.",
    "Escalate from personal fear to existential consequence.",
    "Let survival cost something irreversible.",
  ],
  Comedy: [
    "Run one central comic premise into increasingly specific situations.",
    "Escalate embarrassment with clear status stakes.",
    "Pair character contradiction with visual payoff.",
    "Use reversals every 1-2 beats to keep momentum.",
    "End with emotional resolution hidden inside the laugh.",
  ],
};

const GENRE_KEYWORDS: Record<string, string[]> = {
  Mystery: ["detective", "crime", "investigation", "suspect", "evidence", "secret"],
  "Sci-Fi": ["future", "space", "technology", "ai", "signal", "alien"],
  Fantasy: ["magic", "kingdom", "myth", "dragon", "curse", "prophecy"],
  Drama: ["family", "relationship", "identity", "grief", "betrayal", "forgiveness"],
  Romance: ["love", "relationship", "heart", "yearning", "desire", "intimacy"],
  Horror: ["fear", "blood", "dark", "killer", "haunt", "nightmare"],
  Comedy: ["absurd", "chaos", "awkward", "misunderstanding", "status", "ridiculous"],
};

function firstSentence(input: string): string {
  const text = input.replace(/\s+/g, " ").trim();
  const idx = text.search(/[.!?](\s|$)/);
  if (idx === -1) return text;
  return text.slice(0, idx + 1).trim();
}

function cleanLine(input: string, maxLen: number = 170): string {
  const text = input.replace(/\s+/g, " ").trim();
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 3).trim()}...`;
}

function dedupe(lines: string[]): string[] {
  return lines.filter((line, idx, arr) => line.length > 0 && arr.indexOf(line) === idx);
}

function pickSceneSignals(sceneRefs: string[], genre: string, count: number): string[] {
  const keywords = GENRE_KEYWORDS[genre] || [];
  const ranked = sceneRefs
    .map((ref) => {
      const low = ref.toLowerCase();
      let score = 0;
      for (const key of keywords) {
        if (low.includes(key)) score += 1;
      }
      return { ref, score };
    })
    .sort((a, b) => b.score - a.score);

  return ranked.slice(0, count).map((item) => cleanLine(item.ref, 160));
}

export function getLocalResearchSignals(
  directorId: string | null,
  genre: string,
  limit: number = 8
): string[] {
  const genreSignals = GENRE_SIGNAL_BANK[genre] || [
    "Define a clear protagonist need and opposing force.",
    "Escalate stakes every 1-2 beats.",
    "Use visual motifs for thematic payoff.",
    "End on decisive emotional transformation.",
  ];

  if (!directorId) {
    return dedupe([
      ...genreSignals.slice(0, 4),
      "Design one recurring motif and evolve it across acts.",
      "Build each concept around a concrete ending image.",
    ]).slice(0, limit);
  }

  const director = getDirectorById(directorId);
  if (!director) {
    return dedupe(genreSignals).slice(0, limit);
  }

  const filmography = DIRECTOR_FILMOGRAPHY[directorId];
  const sceneSignals = filmography?.sceneReferences
    ? pickSceneSignals(filmography.sceneReferences, genre, 2)
    : [];

  const lines = dedupe([
    `Genre playbook (${genre}): ${genreSignals[0] || "Escalate stakes with clear consequences."}`,
    `Style anchor: ${director.name} favors ${director.signatureShots.slice(0, 2).join(" + ")}.`,
    `Camera behavior: ${director.camerawork.slice(0, 2).join(" / ")}.`,
    `Visual motifs: ${director.visualMotifs.slice(0, 3).join(", ")}.`,
    `Pacing cue: ${cleanLine(firstSentence(director.pacingNotes), 150)}`,
    `Lighting cue: ${cleanLine(firstSentence(director.lightingStyle), 150)}`,
    `Sound cue: ${cleanLine(firstSentence(director.soundDesign), 150)}`,
    `Reference titles: ${director.notableFilms.slice(0, 3).join(", ")}.`,
    filmography?.technicalSignature
      ? `Technical signature: ${cleanLine(firstSentence(filmography.technicalSignature), 160)}`
      : "",
    ...sceneSignals.map((scene, idx) => `Scene signal ${idx + 1}: ${scene}`),
  ]);

  return lines.slice(0, limit);
}

