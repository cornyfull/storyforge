import { getDirectorById } from "./DirectorStyles";

interface WikiSearchItem {
  title: string;
  snippet?: string;
}

interface WikiSearchResponse {
  query?: {
    search?: WikiSearchItem[];
  };
}

interface WikiExtractPage {
  extract?: string;
}

interface WikiExtractResponse {
  query?: {
    pages?: Record<string, WikiExtractPage>;
  };
}

interface CachedPrompt {
  ts: number;
  prompt: string;
}

interface WorkScriptEvidence {
  title: string;
  sources: string[];
  quotes: string[];
  sceneHeadings: string[];
  dialogueBeats: string[];
}

type CacheMap = Record<string, CachedPrompt>;

const CACHE_KEY = "storyforge_director_screenplay_research_cache_v1";
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
const FETCH_TIMEOUT_MS = 9000;

function normalizeWhitespace(input: string): string {
  return input.replace(/\s+/g, " ").trim();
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
    // ignore cache errors
  }
}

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

function scoreWikiTitle(candidate: WikiSearchItem, workTitle: string): number {
  const target = workTitle.toLowerCase().trim();
  const title = candidate.title.toLowerCase().trim();
  const snippet = (candidate.snippet || "").toLowerCase();

  const exact = title === target ? 8 : 0;
  const starts = title.startsWith(target) ? 4 : 0;
  const includes = title.includes(target) ? 2 : 0;
  const mediaBoost = /(film|anime|movie|television|series|screenplay|script)/.test(snippet) ? 2 : 0;
  const disambiguationPenalty = /(disambiguation|album|song|novel)/.test(snippet) ? -3 : 0;

  return exact + starts + includes + mediaBoost + disambiguationPenalty;
}

async function searchWikiTitle(apiBase: string, query: string, workTitle: string): Promise<string | null> {
  const params = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: query,
    srlimit: "8",
    utf8: "1",
    format: "json",
    origin: "*",
  });

  const url = `${apiBase}?${params.toString()}`;
  const data = await fetchJson<WikiSearchResponse>(url);
  const hits = data.query?.search || [];
  if (hits.length === 0) return null;

  const ranked = [...hits].sort((a, b) => scoreWikiTitle(b, workTitle) - scoreWikiTitle(a, workTitle));
  return ranked[0]?.title || null;
}

async function fetchWikiExtract(apiBase: string, pageTitle: string): Promise<string> {
  const params = new URLSearchParams({
    action: "query",
    prop: "extracts",
    explaintext: "1",
    exlimit: "1",
    titles: pageTitle,
    format: "json",
    origin: "*",
  });

  const url = `${apiBase}?${params.toString()}`;
  const data = await fetchJson<WikiExtractResponse>(url);
  const pages = data.query?.pages || {};
  const firstPage = Object.values(pages)[0];
  return firstPage?.extract ? String(firstPage.extract) : "";
}

function extractQuoteLines(text: string): string[] {
  const lines = text
    .split("\n")
    .map((line) => normalizeWhitespace(line))
    .filter(Boolean)
    .filter((line) => line.length >= 24 && line.length <= 180)
    .filter((line) => /[.!?]/.test(line))
    .filter((line) => !/^(references|external links|see also|quotes about|cast|notes)$/i.test(line))
    .filter((line) => !/^==/.test(line));

  const dedup = lines.filter((line, i, arr) => arr.indexOf(line) === i);
  return dedup.slice(0, 14);
}

function extractSceneHeadings(text: string): string[] {
  const matches = text.match(/^(?:INT\.|EXT\.|INT\/EXT\.|EST\.)[^\n]{3,96}$/gim) || [];
  const cleaned = matches
    .map((line) => normalizeWhitespace(line).toUpperCase())
    .filter((line) => line.length >= 8 && line.length <= 100);
  const dedup = cleaned.filter((line, i, arr) => arr.indexOf(line) === i);
  return dedup.slice(0, 10);
}

function extractDialogueBeats(text: string): string[] {
  const lines = text.split("\n").map((line) => normalizeWhitespace(line)).filter(Boolean);
  const beats: string[] = [];

  for (let i = 0; i < lines.length - 1; i += 1) {
    const speaker = lines[i];
    const dialogue = lines[i + 1];

    const looksLikeSpeaker = /^[A-Z][A-Z0-9 .'\-]{1,26}$/.test(speaker) && !/^(INT|EXT|EST)\./.test(speaker);
    const looksLikeDialogue =
      dialogue.length >= 14 &&
      dialogue.length <= 140 &&
      /[a-z]/.test(dialogue) &&
      /\s/.test(dialogue);

    if (looksLikeSpeaker && looksLikeDialogue) {
      beats.push(`${speaker}: ${dialogue}`);
    }
  }

  const dedup = beats.filter((line, i, arr) => arr.indexOf(line) === i);
  return dedup.slice(0, 10);
}

function truncateWords(text: string, maxWords: number): string {
  const words = normalizeWhitespace(text).split(" ");
  if (words.length <= maxWords) return words.join(" ");
  return `${words.slice(0, maxWords).join(" ")}...`;
}

function summarizeDialogueMetrics(lines: string[]): string {
  if (lines.length === 0) return "";

  const wordCounts = lines.map((line) => normalizeWhitespace(line).split(" ").filter(Boolean).length);
  const avgWords = Math.round(wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length);
  const questionCount = lines.filter((line) => line.includes("?")).length;
  const exclamationCount = lines.filter((line) => line.includes("!")).length;
  const ellipsisCount = lines.filter((line) => line.includes("...")).length;

  const descriptors: string[] = [`avg line length ~${avgWords} words`];
  if (questionCount >= Math.ceil(lines.length / 3)) descriptors.push("question-forward");
  if (ellipsisCount >= 2) descriptors.push("pause-heavy");
  if (exclamationCount >= Math.ceil(lines.length / 3)) descriptors.push("high-intensity punctuation");
  if (descriptors.length === 1) descriptors.push("balanced declarative rhythm");

  return descriptors.join(", ");
}

async function getEvidenceForWork(workTitle: string): Promise<WorkScriptEvidence> {
  const sources: string[] = [];
  const quotes: string[] = [];
  const sceneHeadings: string[] = [];
  const dialogueBeats: string[] = [];

  // 1) Wikisource: public-domain screenplay pages when available.
  try {
    const sourceTitle =
      (await searchWikiTitle("https://en.wikisource.org/w/api.php", `${workTitle} screenplay`, workTitle)) ||
      (await searchWikiTitle("https://en.wikisource.org/w/api.php", `${workTitle} script`, workTitle));

    if (sourceTitle) {
      const extract = await fetchWikiExtract("https://en.wikisource.org/w/api.php", sourceTitle);
      if (extract) {
        sources.push("Wikisource");
        sceneHeadings.push(...extractSceneHeadings(extract));
        dialogueBeats.push(...extractDialogueBeats(extract));
        quotes.push(...extractQuoteLines(extract));
      }
    }
  } catch {
    // ignore per-source failures
  }

  // 2) Wikiquote: legally reusable quote snippets (CC BY-SA).
  try {
    const quoteTitle =
      (await searchWikiTitle("https://en.wikiquote.org/w/api.php", `${workTitle} film`, workTitle)) ||
      (await searchWikiTitle("https://en.wikiquote.org/w/api.php", workTitle, workTitle));

    if (quoteTitle) {
      const extract = await fetchWikiExtract("https://en.wikiquote.org/w/api.php", quoteTitle);
      if (extract) {
        sources.push("Wikiquote");
        quotes.push(...extractQuoteLines(extract));
      }
    }
  } catch {
    // ignore per-source failures
  }

  return {
    title: workTitle,
    sources: sources.filter((s, i, arr) => arr.indexOf(s) === i),
    quotes: quotes.filter((q, i, arr) => arr.indexOf(q) === i).slice(0, 4),
    sceneHeadings: sceneHeadings.filter((h, i, arr) => arr.indexOf(h) === i).slice(0, 4),
    dialogueBeats: dialogueBeats.filter((d, i, arr) => arr.indexOf(d) === i).slice(0, 3),
  };
}

function buildPrompt(
  directorName: string,
  evidences: WorkScriptEvidence[]
): string {
  const usable = evidences.filter(
    (item) => item.quotes.length > 0 || item.sceneHeadings.length > 0 || item.dialogueBeats.length > 0
  );

  if (usable.length === 0) return "";

  const sourceSet = new Set<string>();
  const allQuotes: string[] = [];
  const allSceneHeadings: string[] = [];
  const allDialogueBeats: string[] = [];

  for (const item of usable) {
    item.sources.forEach((source) => sourceSet.add(source));
    allQuotes.push(...item.quotes.map((quote) => `${item.title}: ${quote}`));
    allSceneHeadings.push(...item.sceneHeadings);
    allDialogueBeats.push(...item.dialogueBeats.map((beat) => `${item.title} -> ${beat}`));
  }

  const dedupQuotes = allQuotes.filter((line, i, arr) => arr.indexOf(line) === i).slice(0, 8);
  const dedupSceneHeadings = allSceneHeadings.filter((line, i, arr) => arr.indexOf(line) === i).slice(0, 8);
  const dedupDialogueBeats = allDialogueBeats.filter((line, i, arr) => arr.indexOf(line) === i).slice(0, 6);

  const quoteOnlyText = dedupQuotes.map((line) => line.split(": ").slice(1).join(": ")).filter(Boolean);
  const rhythmSummary = summarizeDialogueMetrics(quoteOnlyText);

  const lines = [
    "",
    "DEEP SCRIPT MODE (web screenplay and dialogue evidence):",
    `- Director focus: ${directorName}`,
    sourceSet.size > 0 ? `- Sources used: ${Array.from(sourceSet).join(", ")} (legally available/public-domain or CC text)` : "",
    rhythmSummary ? `- Dialogue rhythm profile: ${rhythmSummary}` : "",
    dedupSceneHeadings.length > 0
      ? `- Scene heading patterns seen in script-style text: ${dedupSceneHeadings.map((h) => truncateWords(h, 12)).join("; ")}`
      : "",
    dedupDialogueBeats.length > 0
      ? `- Dialogue beat patterns (speaker/action shape): ${dedupDialogueBeats.map((d) => truncateWords(d, 16)).join("; ")}`
      : "",
    dedupQuotes.length > 0
      ? `- Short dialogue texture references: ${dedupQuotes.map((q) => `"${truncateWords(q, 14)}"`).join(" | ")}`
      : "",
    "Use this for cadence, subtext density, scene transitions, and screenplay-level pacing.",
    "Do not copy existing lines verbatim; generate original dialogue and scenes.",
  ].filter(Boolean);

  return lines.join("\n");
}

export async function getDirectorScreenplayResearchPrompt(directorId: string, genre: string): Promise<string> {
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
    const targets = director.notableFilms.slice(0, 5);
    const evidences = await Promise.all(targets.map((title) => getEvidenceForWork(title)));
    const prompt = buildPrompt(director.name, evidences);

    if (prompt) {
      cache[cacheKey] = {
        ts: Date.now(),
        prompt,
      };
      saveCache(cache);
    }

    return prompt;
  } catch (err) {
    console.warn("[DirectorScreenplayResearch] Failed to build screenplay context:", err);
    return "";
  }
}
