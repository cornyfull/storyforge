import { DIRECTOR_STYLES, getDirectorById } from "./DirectorStyles";

interface WikidataSearchItem {
  id: string;
  label: string;
  description?: string;
}

interface WikidataSearchResponse {
  search?: WikidataSearchItem[];
}

interface WikidataEntityDataResponse {
  entities?: Record<string, { sitelinks?: { enwiki?: { title?: string } } }>;
}

interface SparqlBindingValue {
  value: string;
}

interface SparqlBinding {
  workLabel?: SparqlBindingValue;
  firstDate?: SparqlBindingValue;
  genres?: SparqlBindingValue;
  instances?: SparqlBindingValue;
}

interface SparqlResponse {
  results?: {
    bindings?: SparqlBinding[];
  };
}

interface ResearchWork {
  title: string;
  year: number | null;
  genres: string[];
  instances: string[];
}

interface CachedPrompt {
  ts: number;
  prompt: string;
}

type CacheMap = Record<string, CachedPrompt>;

const CACHE_KEY = "storyforge_director_web_research_cache_v2";
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
const FETCH_TIMEOUT_MS = 9000;

async function fetchJson<T>(url: string, timeoutMs: number = FETCH_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

function loadCache(): CacheMap {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as CacheMap) : {};
  } catch {
    return {};
  }
}

function saveCache(cache: CacheMap) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore cache failures
  }
}

function normalizeTitle(input: string): string {
  return input
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function splitPipeList(input: string | undefined): string[] {
  if (!input) return [];
  return input
    .split("|")
    .map((x) => x.trim())
    .filter(Boolean)
    .filter((x, i, arr) => arr.indexOf(x) === i);
}

function parseYear(input: string | undefined): number | null {
  if (!input || input.length < 4) return null;
  const n = Number(input.slice(0, 4));
  return Number.isFinite(n) ? n : null;
}

function pickBestEntity(candidates: WikidataSearchItem[], directorName: string): WikidataSearchItem | null {
  if (candidates.length === 0) return null;

  const directorTerms = ["director", "filmmaker", "animator", "screenwriter", "producer", "mangaka"];
  const normalizedName = directorName.toLowerCase();

  const scored = candidates.map((item) => {
    const label = item.label.toLowerCase();
    const description = (item.description || "").toLowerCase();

    const exactLabel = label === normalizedName ? 3 : 0;
    const startsWith = label.startsWith(normalizedName) ? 1 : 0;
    const roleScore = directorTerms.some((term) => description.includes(term)) ? 2 : 0;

    return {
      item,
      score: exactLabel + startsWith + roleScore,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.item || null;
}

async function searchDirectorEntityId(directorName: string): Promise<string | null> {
  const params = new URLSearchParams({
    action: "wbsearchentities",
    format: "json",
    language: "en",
    type: "item",
    limit: "8",
    origin: "*",
    search: directorName,
  });

  const url = `https://www.wikidata.org/w/api.php?${params.toString()}`;
  const data = await fetchJson<WikidataSearchResponse>(url);
  const candidates = data.search || [];
  const best = pickBestEntity(candidates, directorName);
  return best?.id || null;
}

async function fetchWikipediaSummaryFromQid(qid: string): Promise<string> {
  try {
    const entityUrl = `https://www.wikidata.org/wiki/Special:EntityData/${encodeURIComponent(qid)}.json`;
    const entityData = await fetchJson<WikidataEntityDataResponse>(entityUrl);
    const title = entityData.entities?.[qid]?.sitelinks?.enwiki?.title;
    if (!title) return "";

    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const summary = await fetchJson<{ extract?: string }>(summaryUrl);
    return summary.extract ? summary.extract.trim() : "";
  } catch {
    return "";
  }
}

async function fetchPersonWorksByRole(
  qid: string,
  roleProperty: "P57" | "P58",
  limit: number = 120
): Promise<ResearchWork[]> {
  const query = `
SELECT ?work ?workLabel (MIN(?date) AS ?firstDate)
       (GROUP_CONCAT(DISTINCT ?genreLabel; separator="|") AS ?genres)
       (GROUP_CONCAT(DISTINCT ?instanceLabel; separator="|") AS ?instances)
WHERE {
  ?work wdt:${roleProperty} wd:${qid} .
  OPTIONAL { ?work wdt:P577 ?date. }
  OPTIONAL {
    ?work wdt:P136 ?genre .
    ?genre rdfs:label ?genreLabel .
    FILTER(LANG(?genreLabel) = "en")
  }
  OPTIONAL {
    ?work wdt:P31 ?instance .
    ?instance rdfs:label ?instanceLabel .
    FILTER(LANG(?instanceLabel) = "en")
  }
  SERVICE wikibase:label {
    bd:serviceParam wikibase:language "en" .
    ?work rdfs:label ?workLabel .
  }
}
GROUP BY ?work ?workLabel
ORDER BY DESC(?firstDate)
LIMIT ${limit}`;

  const params = new URLSearchParams({
    format: "json",
    query,
  });

  const url = `https://query.wikidata.org/sparql?${params.toString()}`;
  const data = await fetchJson<SparqlResponse>(url, 12000);
  const rows = data.results?.bindings || [];

  const dedup = new Map<string, ResearchWork>();

  for (const row of rows) {
    const title = row.workLabel?.value?.trim();
    if (!title) continue;

    const key = normalizeTitle(title);
    if (!key) continue;

    const year = parseYear(row.firstDate?.value);
    const genres = splitPipeList(row.genres?.value);
    const instances = splitPipeList(row.instances?.value);

    const existing = dedup.get(key);
    if (!existing) {
      dedup.set(key, { title, year, genres, instances });
      continue;
    }

    // Keep the earliest known year if one entry is missing.
    const mergedYear = existing.year ?? year;
    const mergedGenres = [...existing.genres, ...genres].filter((g, i, arr) => arr.indexOf(g) === i);
    const mergedInstances = [...existing.instances, ...instances].filter((x, i, arr) => arr.indexOf(x) === i);
    dedup.set(key, {
      title: existing.title,
      year: mergedYear,
      genres: mergedGenres,
      instances: mergedInstances,
    });
  }

  const works = Array.from(dedup.values());
  works.sort((a, b) => {
    const ay = a.year ?? -1;
    const by = b.year ?? -1;
    if (ay !== by) return by - ay;
    return a.title.localeCompare(b.title);
  });

  return works;
}

async function fetchDirectorWorks(qid: string): Promise<ResearchWork[]> {
  return fetchPersonWorksByRole(qid, "P57", 140);
}

async function fetchScreenwriterWorks(qid: string): Promise<ResearchWork[]> {
  return fetchPersonWorksByRole(qid, "P58", 140);
}

function classifyMedium(instances: string[]): "film" | "tv" | "anime" | "short" | "other" {
  const merged = instances.join(" ").toLowerCase();
  if (merged.includes("anime")) return "anime";
  if (merged.includes("television") || merged.includes("tv series")) return "tv";
  if (merged.includes("short film")) return "short";
  if (merged.includes("film")) return "film";
  return "other";
}

function formatWorks(works: ResearchWork[], maxCount: number): string {
  return works
    .slice(0, maxCount)
    .map((w) => (w.year ? `${w.title} (${w.year})` : w.title))
    .join("; ");
}

function getTopGenres(works: ResearchWork[], maxCount: number = 6): string[] {
  const genreCounts = new Map<string, number>();
  for (const work of works) {
    for (const g of work.genres) {
      const k = g.trim();
      if (!k) continue;
      genreCounts.set(k, (genreCounts.get(k) || 0) + 1);
    }
  }
  return Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxCount)
    .map(([g]) => g);
}

function getAdjacentRecommendations(directorId: string, genre: string): string[] {
  const current = getDirectorById(directorId);
  if (!current) return [];

  const currentGenres = new Set(current.bestGenres);
  const related = DIRECTOR_STYLES
    .filter((d) => d.id !== directorId)
    .map((d) => {
      const overlap = d.bestGenres.filter((g) => currentGenres.has(g)).length;
      const genreBoost = d.bestGenres.includes(genre) ? 1 : 0;
      const score = overlap * 2 + genreBoost;
      return { director: d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const picks = related.flatMap((x) => x.director.notableFilms.slice(0, 2));
  return picks.filter((title, i, arr) => arr.indexOf(title) === i).slice(0, 8);
}

function buildPromptBlock(
  directorId: string,
  genre: string,
  summary: string,
  works: ResearchWork[],
  screenplayWorks: ResearchWork[]
): string {
  const director = getDirectorById(directorId);
  if (!director) return "";

  const worksWithYears = works.filter((w) => w.year !== null);
  const sortedByYearAsc = [...worksWithYears].sort((a, b) => (a.year || 0) - (b.year || 0));
  const careerStart = sortedByYearAsc[0]?.year;
  const careerEnd = sortedByYearAsc[sortedByYearAsc.length - 1]?.year;

  const notableIndex = new Map(works.map((w) => [normalizeTitle(w.title), w]));
  const canonical = director.notableFilms
    .map((title) => notableIndex.get(normalizeTitle(title)) || { title, year: null, genres: [], instances: [] })
    .slice(0, 8);

  const canonicalKeys = new Set(canonical.map((w) => normalizeTitle(w.title)));
  const discovered = works.filter((w) => !canonicalKeys.has(normalizeTitle(w.title))).slice(0, 10);

  const topGenres = getTopGenres(works, 6);

  const directedKeys = new Set(works.map((w) => normalizeTitle(w.title)));
  const screenplayOverlap = screenplayWorks
    .filter((w) => directedKeys.has(normalizeTitle(w.title)))
    .slice(0, 8);
  const screenplayAdditional = screenplayWorks
    .filter((w) => !directedKeys.has(normalizeTitle(w.title)))
    .slice(0, 10);
  const screenplayTopGenres = getTopGenres(screenplayWorks, 6);
  const screenplayYears = screenplayWorks.filter((w) => w.year !== null).map((w) => w.year as number);
  screenplayYears.sort((a, b) => a - b);
  const screenplayStart = screenplayYears[0];
  const screenplayEnd = screenplayYears[screenplayYears.length - 1];

  const mediumCounts = works.reduce(
    (acc, work) => {
      const medium = classifyMedium(work.instances);
      acc[medium] += 1;
      return acc;
    },
    { film: 0, tv: 0, anime: 0, short: 0, other: 0 }
  );

  const adjacent = getAdjacentRecommendations(directorId, genre);

  const summaryLine = summary
    ? `- Web biography snapshot: ${summary.slice(0, 340).replace(/\s+/g, " ")}`
    : "";

  const lines = [
    "",
    "WEB RESEARCH CONTEXT (Wikidata/Wikipedia synthesis):",
    careerStart && careerEnd ? `- Career span in discovered directed works: ${careerStart}-${careerEnd}` : "",
    `- Medium mix: films ${mediumCounts.film}, TV ${mediumCounts.tv}, anime ${mediumCounts.anime}, shorts ${mediumCounts.short}`,
    summaryLine,
    canonical.length > 0 ? `- Canonical works: ${formatWorks(canonical, 8)}` : "",
    discovered.length > 0 ? `- Additional discovered works: ${formatWorks(discovered, 10)}` : "",
    topGenres.length > 0 ? `- Frequent genres in discovered catalog: ${topGenres.join(", ")}` : "",
    screenplayStart && screenplayEnd ? `- Screenplay credit span (discovered): ${screenplayStart}-${screenplayEnd}` : "",
    screenplayOverlap.length > 0 ? `- Wrote + directed overlap: ${formatWorks(screenplayOverlap, 8)}` : "",
    screenplayAdditional.length > 0 ? `- Additional screenwriting credits: ${formatWorks(screenplayAdditional, 10)}` : "",
    screenplayTopGenres.length > 0 ? `- Frequent genres in screenplay credits: ${screenplayTopGenres.join(", ")}` : "",
    adjacent.length > 0 ? `- Adjacent inspiration picks (similar vibe): ${adjacent.join("; ")}` : "",
    "Use this to improve era-accuracy, shot specificity, stylistic references, and screenplay-level scene construction.",
  ].filter(Boolean);

  return lines.join("\n");
}

export async function getDirectorWebResearchPrompt(directorId: string, genre: string): Promise<string> {
  if (typeof window === "undefined") return "";

  const director = getDirectorById(directorId);
  if (!director) return "";

  const cacheKey = `${directorId}::${genre.toLowerCase()}`;
  const cache = loadCache();
  const cached = cache[cacheKey];

  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.prompt;
  }

  try {
    const qid = await searchDirectorEntityId(director.name);
    if (!qid) {
      return "";
    }

    const [summary, works, screenplayWorks] = await Promise.all([
      fetchWikipediaSummaryFromQid(qid),
      fetchDirectorWorks(qid),
      fetchScreenwriterWorks(qid),
    ]);

    const prompt = buildPromptBlock(directorId, genre, summary, works, screenplayWorks);

    if (prompt) {
      cache[cacheKey] = {
        ts: Date.now(),
        prompt,
      };
      saveCache(cache);
    }

    return prompt;
  } catch (err) {
    console.warn("[DirectorWebResearch] Failed to build web context:", err);
    return "";
  }
}

import { OFFLINE_DIRECTOR_DATA } from "./offline_directors";

export async function fetchDirectorBioByName(directorName: string): Promise<string> {
  try {
    const qid = await searchDirectorEntityId(directorName);

    // If no QID found, check offline data immediately
    if (!qid) {
      if (OFFLINE_DIRECTOR_DATA[directorName]) {
        console.log(`[DirectorWebResearch] Using offline data for ${directorName}`);
        return `OFFLINE FALLBACK DATA: ${OFFLINE_DIRECTOR_DATA[directorName]}`;
      }
      return "";
    }

    const [summary, works, screenplayWorks] = await Promise.all([
      fetchWikipediaSummaryFromQid(qid),
      fetchDirectorWorks(qid),
      fetchScreenwriterWorks(qid),
    ]);

    // Reuse the existing prompt block logic but with a placeholder ID/Genre
    return buildPromptBlock("custom-placeholder", "General", summary, works, screenplayWorks);
  } catch (err) {
    console.warn("Failed to fetch bio by name:", err);
    // Fallback on error
    if (OFFLINE_DIRECTOR_DATA[directorName]) {
      return `OFFLINE FALLBACK DATA: ${OFFLINE_DIRECTOR_DATA[directorName]}`;
    }
    return "";
  }
}
