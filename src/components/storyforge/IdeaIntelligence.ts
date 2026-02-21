import { DIRECTOR_STYLE_DB } from "./DirectorStyles";
import { A24_NEON_CURATED_IDEAS } from "./A24NeonCuratedIdeas";
import { DIRECTOR_CURATED_IDEAS } from "./DirectorCuratedIdeas";
import {
  getAllLibraryStories,
  registerExpansionCollections,
  type LibraryStory,
} from "./StoryLibraryData";
import { EXPANSION_COLLECTIONS } from "./StoryLibraryDataExpansion";
import { EXPANSION_COLLECTIONS_2 } from "./StoryLibraryDataExpansion2";
import { EXPANSION_COLLECTIONS_3 } from "./StoryLibraryDataExpansion3";
import type { StoryIdea } from "./StoryForgeStore";

type StoryIdeaLite = Pick<
  StoryIdea,
  "title" | "logline" | "premise" | "genre" | "themes" | "suggestedDirector"
>;

interface KnowledgeQuery {
  genre?: string;
  directors?: string[];
  prompt?: string;
  mood?: string;
  themes?: string[];
  limit?: number;
}

interface TasteProfile {
  genres: Record<string, number>;
  directors: Record<string, number>;
  themes: Record<string, number>;
  updatedAt: string;
}

interface KnowledgeEntry {
  title: string;
  genre: string;
  director: string;
  logline: string;
  visualTone: string;
  themes: string[];
  source: "library" | "curated";
  tokens: Set<string>;
}

const TASTE_PROFILE_KEY = "sf_taste_profile_v1";

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "when", "where",
  "what", "your", "their", "about", "have", "will", "would", "could", "should",
  "while", "than", "then", "them", "they", "you", "are", "was", "were", "been",
  "being", "into", "across", "over", "under", "between", "during", "through",
  "without", "inside", "outside", "after", "before", "because", "which", "whose",
  "every", "each", "just", "only", "more", "most", "very", "real", "story",
  "film", "movie", "series", "show",
]);

registerExpansionCollections([
  ...EXPANSION_COLLECTIONS,
  ...EXPANSION_COLLECTIONS_2,
  ...EXPANSION_COLLECTIONS_3,
]);

const libraryStories = getAllLibraryStories();

const curatedKnowledgeSeed: StoryIdea[] = [
  ...A24_NEON_CURATED_IDEAS,
  ...DIRECTOR_CURATED_IDEAS,
];

const knowledgeEntries: KnowledgeEntry[] = [
  ...libraryStories.map((story) => libraryStoryToKnowledge(story)),
  ...curatedKnowledgeSeed.map((idea) => storyIdeaToKnowledge(idea, "curated")),
];

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function tokenize(value: string): string[] {
  return normalizeText(value)
    .split(" ")
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}

function tokenSet(value: string): Set<string> {
  return new Set(tokenize(value));
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let overlap = 0;
  a.forEach((token) => {
    if (b.has(token)) overlap += 1;
  });
  const union = a.size + b.size - overlap;
  return union === 0 ? 0 : overlap / union;
}

function makeIdeaTokens(idea: StoryIdeaLite): Set<string> {
  return tokenSet(
    `${idea.title} ${idea.logline} ${idea.premise} ${idea.genre} ${idea.suggestedDirector} ${idea.themes.join(" ")}`
  );
}

function storyIdeaToKnowledge(idea: StoryIdea, source: "library" | "curated"): KnowledgeEntry {
  return {
    title: idea.title,
    genre: idea.genre,
    director: idea.suggestedDirector,
    logline: idea.logline,
    visualTone: idea.visualTone,
    themes: [...idea.themes],
    source,
    tokens: tokenSet(`${idea.title} ${idea.logline} ${idea.premise} ${idea.visualTone} ${idea.themes.join(" ")}`),
  };
}

function libraryStoryToKnowledge(story: LibraryStory): KnowledgeEntry {
  return {
    title: story.title,
    genre: story.genre,
    director: story.suggestedDirector,
    logline: story.logline,
    visualTone: story.visualTone,
    themes: [...story.themes],
    source: "library",
    tokens: tokenSet(`${story.title} ${story.logline} ${story.premise} ${story.visualTone} ${story.themes.join(" ")}`),
  };
}

function trimSentence(value: string, max = 130): string {
  const compact = value.replace(/\s+/g, " ").trim();
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max - 1)}...`;
}

function incrementBucket(
  bucket: Record<string, number>,
  items: string[],
  weight = 1
) {
  items.forEach((item) => {
    if (!item) return;
    const key = item.toUpperCase();
    bucket[key] = (bucket[key] || 0) + weight;
  });
}

function pickTop(bucket: Record<string, number>, count: number): string[] {
  return Object.entries(bucket)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([label]) => label);
}

function uniqueByTitle(ideas: StoryIdea[]): StoryIdea[] {
  const seen = new Set<string>();
  const result: StoryIdea[] = [];
  ideas.forEach((idea) => {
    const key = normalizeText(idea.title);
    if (seen.has(key)) return;
    seen.add(key);
    result.push(idea);
  });
  return result;
}

function totalThemeOverlap(a: StoryIdea, b: StoryIdea): number {
  const aThemes = new Set(a.themes.map((theme) => normalizeText(theme)));
  const bThemes = new Set(b.themes.map((theme) => normalizeText(theme)));
  if (aThemes.size === 0 || bThemes.size === 0) return 0;
  let overlap = 0;
  aThemes.forEach((theme) => {
    if (bThemes.has(theme)) overlap += 1;
  });
  return overlap / Math.max(aThemes.size, bThemes.size);
}

export function ideaSimilarity(a: StoryIdeaLite, b: StoryIdeaLite): number {
  const titleMatch = normalizeText(a.title) === normalizeText(b.title) ? 1 : 0;
  const directorMatch =
    normalizeText(a.suggestedDirector) === normalizeText(b.suggestedDirector) ? 0.08 : 0;
  const genreMatch = normalizeText(a.genre) === normalizeText(b.genre) ? 0.06 : 0;
  const tokenMatch = jaccard(makeIdeaTokens(a), makeIdeaTokens(b));
  const themeMatch = totalThemeOverlap(a as StoryIdea, b as StoryIdea) * 0.4;
  return Math.min(1, titleMatch * 0.85 + tokenMatch * 0.7 + themeMatch + directorMatch + genreMatch);
}

export function isNearDuplicate(candidate: StoryIdeaLite, existing: StoryIdeaLite[], threshold = 0.56): boolean {
  return existing.some((idea) => ideaSimilarity(candidate, idea) >= threshold);
}

export function buildNoveltyDirective(existing: StoryIdeaLite[], limit = 8): string {
  if (!existing.length) return "";
  const compact = existing
    .slice(0, limit)
    .map((idea) => `- ${idea.title} (${idea.genre}) :: ${trimSentence(idea.logline, 90)}`)
    .join("\n");
  return [
    "NOVELTY GUARD (silent):",
    "Do not reuse these concepts, phrasing patterns, or near-identical premise structures:",
    compact,
    "Return materially distinct ideas with fresh stakes, setting logic, and central dilemma.",
  ].join("\n");
}

export function filterNovelIdeas(
  candidates: StoryIdea[],
  existing: StoryIdeaLite[],
  maxCount: number
): StoryIdea[] {
  const filtered = uniqueByTitle(candidates);
  const selected: StoryIdea[] = [];
  filtered.forEach((candidate) => {
    if (selected.length >= maxCount) return;
    if (isNearDuplicate(candidate, [...existing, ...selected], 0.56)) return;
    selected.push(candidate);
  });
  return selected;
}

export function diversifyIdeaBatch(candidates: StoryIdea[], count: number): StoryIdea[] {
  const pool = uniqueByTitle(candidates);
  if (pool.length <= count) return pool.slice(0, count);
  const chosen: StoryIdea[] = [];
  const usedGenres = new Set<string>();
  const usedDirectors = new Set<string>();

  while (chosen.length < count && pool.length > 0) {
    let bestIndex = 0;
    let bestScore = -Infinity;
    pool.forEach((idea, index) => {
      const noveltyPenalty = chosen.length
        ? Math.max(...chosen.map((picked) => ideaSimilarity(idea, picked)))
        : 0;
      const genreBoost = usedGenres.has(idea.genre) ? 0 : 0.22;
      const directorBoost = usedDirectors.has(idea.suggestedDirector) ? 0 : 0.16;
      const themeBoost = idea.themes.length >= 3 ? 0.06 : 0;
      const score = genreBoost + directorBoost + themeBoost - noveltyPenalty;
      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });
    const [selected] = pool.splice(bestIndex, 1);
    chosen.push(selected);
    usedGenres.add(selected.genre);
    usedDirectors.add(selected.suggestedDirector);
  }

  return chosen;
}

export function buildDirectorBlendLabel(directors: string[]): string {
  if (!directors.length) return "";
  const capped = directors.slice(0, 3);
  const weights = [50, 30, 20];
  return capped.map((name, index) => `${name} ${weights[index]}%`).join(" + ");
}

export function buildKnowledgeContext(query: KnowledgeQuery): string {
  const directors = (query.directors || []).filter(Boolean);
  const queryTokens = tokenSet(
    [query.genre || "", query.prompt || "", query.mood || "", ...(query.themes || []), ...directors].join(" ")
  );

  const ranked = knowledgeEntries
    .map((entry) => {
      let score = 0;
      if (query.genre && normalizeText(entry.genre) === normalizeText(query.genre)) score += 2.4;
      if (directors.length && directors.some((name) => normalizeText(name) === normalizeText(entry.director))) {
        score += 2.6;
      }
      const tokenOverlap = jaccard(entry.tokens, queryTokens);
      score += tokenOverlap * 2;
      return { entry, score };
    })
    .filter((item) => item.score > 0.35)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(3, Math.min(query.limit || 6, 10)));

  const contextLines: string[] = [];
  if (ranked.length > 0) {
    contextLines.push("REFERENCE DNA (silent):");
    ranked.forEach(({ entry }) => {
      contextLines.push(
        `- ${entry.title} [${entry.genre}/${entry.director}] ${trimSentence(entry.logline, 100)}`
      );
    });
  }

  if (directors.length > 0) {
    const directorLines = directors
      .map((name) => DIRECTOR_STYLE_DB.find((d) => d.name === name))
      .filter(Boolean)
      .map((style) => {
        const traits = style!.visualTrademarks.slice(0, 5).join(", ");
        return `- ${style!.name}: ${traits}`;
      });
    if (directorLines.length > 0) {
      contextLines.push("SHOT LANGUAGE (silent):");
      contextLines.push(...directorLines);
    }
  }

  const themeBucket: Record<string, number> = {};
  ranked.forEach(({ entry }) => incrementBucket(themeBucket, entry.themes, 1));
  const topThemes = pickTop(themeBucket, 5);
  if (topThemes.length > 0) {
    contextLines.push(`THEME VECTORS (silent): ${topThemes.join(", ")}`);
  }

  if (contextLines.length === 0) return "";
  return contextLines.join("\n");
}

export function loadTasteProfile(): TasteProfile {
  try {
    const raw = localStorage.getItem(TASTE_PROFILE_KEY);
    if (!raw) {
      return { genres: {}, directors: {}, themes: {}, updatedAt: new Date().toISOString() };
    }
    const parsed = JSON.parse(raw) as Partial<TasteProfile>;
    return {
      genres: parsed.genres || {},
      directors: parsed.directors || {},
      themes: parsed.themes || {},
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return { genres: {}, directors: {}, themes: {}, updatedAt: new Date().toISOString() };
  }
}

export function recordTasteSignal(idea: StoryIdea, weight = 1): void {
  const profile = loadTasteProfile();
  incrementBucket(profile.genres, [idea.genre], weight);
  incrementBucket(profile.directors, [idea.suggestedDirector], weight);
  incrementBucket(profile.themes, idea.themes, weight);
  profile.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(TASTE_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore write failures; generation still works.
  }
}

export function buildTasteDirective(profile: TasteProfile = loadTasteProfile()): string {
  const topGenres = pickTop(profile.genres, 2);
  const topDirectors = pickTop(profile.directors, 2);
  const topThemes = pickTop(profile.themes, 4);
  const blocks: string[] = [];
  if (topGenres.length > 0) blocks.push(`- Preferred genres: ${topGenres.join(", ")}`);
  if (topDirectors.length > 0) blocks.push(`- Preferred director energy: ${topDirectors.join(", ")}`);
  if (topThemes.length > 0) blocks.push(`- Preferred themes: ${topThemes.join(", ")}`);
  if (blocks.length === 0) return "";
  return ["TASTE PROFILE (silent weighting):", ...blocks].join("\n");
}
