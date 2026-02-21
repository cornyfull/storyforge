// ─── AI Service ──────────────────────────────────────────────────────────────
// Dual-mode: tries Supabase edge function first (server-side key),
// falls back to direct OpenAI if local key is configured.

import { projectId, publicAnonKey } from "../../utils/supabase/info";
import type { StoryIdea, Panel } from "./StoryForgeStore";

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-f99fea67`;
const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
// Current OpenAI models — gpt-4.1 family is the primary tier (released 2025)
const OPENAI_MODELS = ["gpt-4.1-mini", "gpt-4.1-nano", "gpt-4.1", "gpt-4o-mini", "gpt-4o"];
// Map old names → current equivalents so saved settings never break
const LEGACY_MODEL_MAP: Record<string, string> = {
  "gpt-4-turbo": "gpt-4.1",
  "gpt-4-turbo-preview": "gpt-4.1",
};

function normalizeModel(model?: string): string {
  if (!model) return OPENAI_MODELS[0];
  const mapped = LEGACY_MODEL_MAP[model] || model;
  return OPENAI_MODELS.includes(mapped) ? mapped : OPENAI_MODELS[0];
}

// ─── Settings ─────────────────────────────────────────────────────────────────

const SETTINGS_KEY = "storyforge_ai_settings";

export interface AISettings {
  // Local OpenAI key (client-side fallback)
  openaiApiKey: string;
  openaiModel: string;
  enableImageGen: boolean;
  enableDeepScriptMode: boolean;
  // UI preferences
  mode: "ai" | "curated";
  lastGenreFilter: string;
  lastDirector: string;
}

const ENV_KEY = String((import.meta as { env?: Record<string, unknown> })?.env?.VITE_OPENAI_API_KEY || "");
const ENV_SERVER_ADMIN_TOKEN = String((import.meta as { env?: Record<string, unknown> })?.env?.VITE_STORYFORGE_ADMIN_TOKEN || "");

const DEFAULT_SETTINGS: AISettings = {
  openaiApiKey: ENV_KEY,
  openaiModel: "gpt-4.1-mini",
  enableImageGen: true,
  enableDeepScriptMode: true,
  mode: "ai",
  lastGenreFilter: "",
  lastDirector: "",
};

export function loadAISettings(): AISettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Strip legacy Gemini / provider fields if present
      const { geminiApiKey: _a, geminiModel: _b, provider: _c, puterModel, ...rest } = parsed;
      return {
        ...DEFAULT_SETTINGS,
        ...rest,
        openaiModel: normalizeModel(String(rest.openaiModel || puterModel || DEFAULT_SETTINGS.openaiModel)),
        // Environment key should win when present so local stale keys do not break generation.
        openaiApiKey: String(ENV_KEY || rest.openaiApiKey || DEFAULT_SETTINGS.openaiApiKey || ""),
      };
    }
  } catch { /* ignore */ }
  return {
    ...DEFAULT_SETTINGS,
    openaiApiKey: String(ENV_KEY || DEFAULT_SETTINGS.openaiApiKey || ""),
  };
}

export function saveAISettings(settings: Partial<AISettings>) {
  const current = loadAISettings();
  const merged: AISettings = {
    ...current,
    ...settings,
    openaiModel: normalizeModel(String(settings.openaiModel || current.openaiModel)),
    openaiApiKey: settings.openaiApiKey !== undefined
      ? String(settings.openaiApiKey || "")
      : current.openaiApiKey,
  };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AIGenerationConfig {
  genre?: string;
  director?: string;
  mood?: string;
  themes?: string[];
  count?: number;
  freeformPrompt?: string;
  researchSignals?: string;
}

export interface SeedStoryboardRequest {
  premise: string;
  genre: string;
  director: string;
  panelCount?: number;
}

export interface SeedStoryboardResult {
  title: string;
  description: string;
  panels: Partial<Panel>[];
}

export interface RuntimeExpansionResult {
  expandedPremise: string;
  actStructure: string[];
  panels: Partial<Panel>[];
}

export interface AINextShotSuggestion {
  shotType: string;
  description: string;
  action: string;
  dialogue: string;
  duration: string;
  notes: string;
  reasoning: string;
}

export interface AINextShotContext {
  title: string;
  genre: string;
  directorStyle?: string;
  description?: string;
  productionFormat?: string;
  formatContext?: {
    formatLabel?: string;
    shotRecommendations?: string[];
    pacingProfile?: { establishing: number; action: number; dialogue: number; transition: number; montage: number };
    actStructure?: Array<{ name: string; percentage: number; description: string }>;
    notes?: string;
  };
  totalRuntimeSeconds?: number;
  elapsedSeconds?: number;
  existingPanels: Array<{
    shotType: string;
    description: string;
    action: string;
    dialogue: string;
    duration: string;
    notes: string;
  }>;
}

export interface APIKeyStatus {
  configured: boolean;
  source: "environment" | "user" | "none" | "local";
  writable?: boolean;
  requiresAdminToken?: boolean;
  healthReason?: string;
}

export interface AdaptToFormatResult {
  panels: Array<{
    shotType: string;
    description: string;
    action: string;
    dialogue: string;
    duration: string;
    notes: string;
  }>;
  adaptationNotes: string;
}

export interface KlingPromptRequest {
  title: string;
  genre: string;
  directorStyle?: string;
  description?: string;
  panels: Array<{
    shotType: string;
    description: string;
    action: string;
    dialogue: string;
    duration: string;
    notes: string;
  }>;
  nativeAudio: boolean;
  mode: "single" | "multishot";
}

export interface KlingPromptResult {
  singlePrompts?: string[];
  multiShotPrompt?: string;
}

// ─── Local OpenAI helpers ─────────────────────────────────────────────────────

interface OpenAIChatResponse {
  choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }>;
  error?: { message?: string };
}

function extractText(payload: OpenAIChatResponse): string {
  const first = payload.choices?.[0]?.message?.content;
  if (typeof first === "string") return first;
  if (Array.isArray(first)) return first.map((p) => (typeof p?.text === "string" ? p.text : "")).join("").trim();
  return "";
}

function buildModelChain(preferred: string): string[] {
  const normalized = normalizeModel(preferred);
  return [normalized, ...OPENAI_MODELS.filter((m) => m !== normalized)];
}

async function openAIChat(system: string, user: string, settings: AISettings): Promise<string> {
  const apiKey = settings.openaiApiKey?.trim();
  if (!apiKey) throw new Error("OpenAI API key missing. Add it in Settings.");

  const messages = [
    { role: "system", content: system + "\n\nIMPORTANT: Respond with valid JSON only. No markdown, no code blocks." },
    { role: "user", content: user },
  ];

  const chain = buildModelChain(settings.openaiModel);
  let lastErr: Error | null = null;

  for (const model of chain) {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 45000);
    try {
      const res = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages, temperature: 0.9 }),
        signal: ctrl.signal,
      });
      const payload = (await res.json()) as OpenAIChatResponse;
      if (!res.ok) {
        const msg = payload.error?.message || `HTTP ${res.status}`;
        const fatal = res.status === 401 || res.status === 403;
        throw new Error(`${fatal ? "[fatal]" : "[retry]"} OpenAI ${model}: ${msg}`);
      }
      const text = extractText(payload);
      if (!text) throw new Error(`[retry] OpenAI ${model}: empty response`);
      return text;
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      if (lastErr.message.includes("[fatal]")) throw new Error(lastErr.message.replace("[fatal] ", ""));
    } finally {
      window.clearTimeout(timer);
    }
  }
  throw new Error(lastErr?.message.replace("[retry] ", "") || "OpenAI request failed");
}

// ─── JSON parsing helpers (ported from old AIService) ─────────────────────────

function parseJSON<T>(text: string): T {
  const cleaned = text
    .replace(/[\x00-\x1F\x7F]/g, (ch) => (ch === "\n" || ch === "\r" || ch === "\t" ? ch : ""))
    .trim();
  try { return JSON.parse(cleaned); } catch { }
  const mdMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (mdMatch) { try { return JSON.parse(mdMatch[1].trim()); } catch { } }
  const tryFix = (s: string): T | null => {
    try { return JSON.parse(s); } catch { }
    const fixed = s.replace(/,\s*([}\]])/g, "$1");
    try { return JSON.parse(fixed); } catch { }
    const opens = (s.match(/[{[]/g) || []).length;
    const closes = (s.match(/[}\]]/g) || []).length;
    if (opens > closes) {
      let a = fixed;
      for (let i = 0; i < opens - closes; i++) a += a.lastIndexOf("{") > a.lastIndexOf("[") ? "}" : "]";
      try { return JSON.parse(a); } catch { }
    }
    return null;
  };
  const objStart = cleaned.indexOf("{");
  const arrStart = cleaned.indexOf("[");
  const first = objStart === -1 ? arrStart : arrStart === -1 ? objStart : Math.min(objStart, arrStart);
  if (first !== -1) {
    const r = tryFix(cleaned.slice(first));
    if (r !== null) return r;
  }
  throw new Error("Failed to parse AI response as JSON");
}

function ensureArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const vals = Object.values(data as Record<string, unknown>);
    for (const v of vals) if (Array.isArray(v) && v.length > 0) return v as T[];
    for (const v of vals) if (Array.isArray(v)) return v as T[];
    if (Object.keys(data as object).length >= 2) return [data as T];
  }
  throw new Error("Expected array in AI response");
}

// ─── Supabase API call with local OpenAI fallback ─────────────────────────────

async function apiCall<T>(
  endpoint: string,
  body: Record<string, unknown>,
  localFallback?: () => Promise<T>
): Promise<T> {
  const normalizeApiResponse = (payload: unknown): T => {
    if (endpoint === "/ai/generate-ideas" && payload && typeof payload === "object") {
      const ideas = (payload as { ideas?: unknown }).ideas;
      if (Array.isArray(ideas)) return ideas as T;
    }
    if (endpoint === "/ai/suggest-next-shot" && payload && typeof payload === "object") {
      const suggestion = (payload as { suggestion?: unknown }).suggestion;
      if (suggestion && typeof suggestion === "object") return suggestion as T;
    }
    if (
      (endpoint === "/ai/generate-panel-prompt" || endpoint === "/ai/generate-kling-panel-prompt")
      && payload && typeof payload === "object"
    ) {
      const prompt = (payload as { prompt?: unknown }).prompt;
      if (typeof prompt === "string") return prompt as T;
    }
    return payload as T;
  };

  const preferLocal = !!localFallback && isOpenAIConfigured();

  // In local-key mode, stay local-only. Do not bounce to server with stale/invalid server keys.
  if (preferLocal && localFallback) {
    return localFallback();
  }

  // Try Supabase edge function
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${publicAnonKey}` },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data = await res.json();
      return normalizeApiResponse(data);
    }
    console.warn(`[AIService] Supabase ${endpoint} returned ${res.status}, trying local fallback`);
  } catch (e) {
    console.warn(`[AIService] Supabase ${endpoint} unreachable:`, e);
  }

  // Fall back to local OpenAI
  if (localFallback) return localFallback();
  throw new Error("AI service unavailable. Configure an OpenAI key in Settings.");
}

// ─── Settings API (Supabase server-side key management) ───────────────────────

export async function getAPIKeyStatus(): Promise<APIKeyStatus> {
  const localConfigured = !!loadAISettings().openaiApiKey?.trim();
  let serverStatus: APIKeyStatus | null = null;

  try {
    const res = await fetch(`${API_BASE}/settings/api-key/status`, {
      headers: { Authorization: `Bearer ${publicAnonKey}` },
    });
    if (res.ok) serverStatus = await res.json() as APIKeyStatus;
  } catch { /* server unreachable */ }

  if (localConfigured) {
    return {
      ...(serverStatus || {}),
      configured: true,
      source: "local",
    };
  }

  return serverStatus || { configured: false, source: "none" };
}

function getServerKeyWriteHeaders(): Record<string, string> {
  return ENV_SERVER_ADMIN_TOKEN ? { "x-storyforge-admin-token": ENV_SERVER_ADMIN_TOKEN } : {};
}

export async function saveAPIKey(apiKey: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/settings/api-key`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${publicAnonKey}`,
        ...getServerKeyWriteHeaders(),
      },
      body: JSON.stringify({ apiKey }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || "Failed to save API key" };
    return { success: true };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

export async function deleteAPIKey(): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/settings/api-key`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${publicAnonKey}`, ...getServerKeyWriteHeaders() },
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || "Failed to delete API key" };
    return { success: true };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

// ─── Local OpenAI diagnostics ─────────────────────────────────────────────────

export function isOpenAIConfigured(): boolean {
  return !!(ENV_KEY.trim() || loadAISettings().openaiApiKey?.trim());
}

export async function testOpenAIConnection(): Promise<
  "untested" | "testing" | "configured" | "chat_ok" | "error"
> {
  const settings = loadAISettings();
  const apiKey = settings.openaiApiKey?.trim();
  if (!apiKey) return "error";
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(OPENAI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: normalizeModel(settings.openaiModel),
        messages: [{ role: "user", content: "Reply with just the word OK." }],
        max_tokens: 5,
        temperature: 0,
      }),
      signal: ctrl.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) return "chat_ok";
    if (res.status === 401 || res.status === 403) return "error";
    return "configured";
  } catch {
    return "error";
  }
}

// ─── Pollinations image generation (free, no key) ─────────────────────────────

export function generatePanelImageUrl(description: string, genre?: string): string {
  const prompt = encodeURIComponent(
    `cinematic storyboard panel, ${genre ? genre + " film, " : ""}${description}, film grain, dramatic lighting, professional cinematography`
  );
  return `https://image.pollinations.ai/prompt/${prompt}?width=512&height=288&nologo=true&model=flux`;
}

// ─── AI Health check ──────────────────────────────────────────────────────────

export async function checkAIHealth(): Promise<boolean> {
  // Local key takes priority — no server needed
  if (isOpenAIConfigured()) return true;

  // Try Supabase
  try {
    const res = await fetch(`${API_BASE}/ai/health`, {
      headers: { Authorization: `Bearer ${publicAnonKey}` },
    });
    const data = await res.json();
    return data?.available === true;
  } catch {
    return false;
  }
}

// ─── Generate story ideas ──────────────────────────────────────────────────────

export async function generateAIIdeas(config: AIGenerationConfig): Promise<StoryIdea[]> {
  return apiCall<StoryIdea[]>(
    "/ai/generate-ideas",
    config as Record<string, unknown>,
    async () => {
      const settings = loadAISettings();
      const system = `You are a creative story development assistant. Generate ${config.count || 6} unique story ideas.
Never produce near-duplicates of each other. Vary premise logic, conflicts, settings, and thematic vectors.
Return a JSON array of objects with these exact fields:
- title (string): punchy, evocative title
- logline (string): one-sentence hook
- premise (string): 2-3 sentence story premise that implies an ending
- genre (string): one of Action, Drama, Horror, Sci-Fi, Comedy, Romance, Mystery, Fantasy, Adventure, Thriller
- mood (string): emotional tone (e.g. "tense and claustrophobic")
- visualTone (string): cinematographic style (e.g. "neon-soaked neo-noir")
- themes (array of strings): 2-3 thematic keywords
- hookQuestion (string): the "what if?" question driving the story
- suggestedDirector (string): a director whose style would suit this story`;

      const user = [
        config.genre && config.genre !== "All" ? `Genre: ${config.genre}` : "",
        config.director ? `Director style: ${config.director}` : "",
        config.mood ? `Mood: ${config.mood}` : "",
        config.freeformPrompt ? `Creative direction: ${config.freeformPrompt}` : "",
        config.researchSignals ? `Silent context:\n${config.researchSignals}` : "",
        `Generate ${config.count || 6} ideas.`,
      ].filter(Boolean).join("\n");

      const raw = await openAIChat(system, user, settings);
      const parsed = parseJSON<unknown>(raw);
      return ensureArray<StoryIdea>(parsed);
    }
  );
}

// ─── Generate storyboard seed from premise ───────────────────────────────────

export async function generateSeedStoryboard(request: SeedStoryboardRequest): Promise<SeedStoryboardResult> {
  const panelCount = Math.max(3, Math.min(12, request.panelCount || 6));
  return apiCall<SeedStoryboardResult>(
    "/ai/generate-seed-storyboard",
    { ...request, panelCount },
    async () => {
      const settings = loadAISettings();
      const system = `You are a professional storyboard artist. Generate a cinematic storyboard from a short premise.
Return ONLY valid JSON — no markdown, no code fences, no extra text.
{
  "title": "Punchy 3-5 word title in all caps",
  "description": "One sentence logline",
  "panels": [
    {
      "shotType": "WIDE|MEDIUM|CLOSE-UP|EXTREME CU|OTS|POV|BIRDS EYE|LOW ANGLE|HIGH ANGLE|DUTCH|TRACKING|ESTABLISHING",
      "description": "What we see visually",
      "action": "Character action",
      "dialogue": "Spoken line or [silence]",
      "duration": "e.g. 4s",
      "notes": "Director note"
    }
  ]
}

Generate exactly ${panelCount} panels.`;

      const user = [
        `Premise: ${request.premise}`,
        `Genre: ${request.genre}`,
        `Director style: ${request.director}`,
        `Panel count: ${panelCount}`,
      ].join("\n");

      const raw = await openAIChat(system, user, settings);
      const parsed = parseJSON<Record<string, unknown>>(raw);
      const panels = Array.isArray(parsed.panels) ? parsed.panels as Partial<Panel>[] : [];
      return {
        title: String(parsed.title || "UNTITLED STORY"),
        description: String(parsed.description || request.premise),
        panels: panels.slice(0, panelCount),
      };
    }
  );
}

// ─── Expand idea for runtime ───────────────────────────────────────────────────

export async function expandIdeaForRuntime(
  idea: StoryIdea,
  runtimeMinutes: number,
  panelCount: number,
  formatContext?: {
    formatLabel?: string;
    shotRecommendations?: string[];
    pacingProfile?: { establishing: number; action: number; dialogue: number; transition: number; montage: number };
    actStructure?: Array<{ name: string; percentage: number; description: string }>;
    notes?: string;
  }
): Promise<RuntimeExpansionResult> {
  return apiCall<RuntimeExpansionResult>(
    "/ai/expand-runtime",
    { idea, runtimeMinutes, panelCount, formatContext },
    async () => {
      const settings = loadAISettings();

      const actInfo = formatContext?.actStructure
        ? formatContext.actStructure.map((a) => `${a.name} (${a.percentage}%): ${a.description}`).join("\n")
        : "";

      const system = `You are a professional screenwriter and storyboard artist. Expand a story idea into a ${panelCount}-panel storyboard outline for a ${runtimeMinutes}-minute ${formatContext?.formatLabel || "production"}.

Return JSON with:
{
  "expandedPremise": "2-3 sentence expanded premise",
  "actStructure": ["Act 1 description", "Act 2 description", ...],
  "panels": [
    {
      "shotType": "Wide Shot|Medium Shot|Close-Up|Extreme Close-Up|Over the Shoulder|POV|Bird's Eye|Low Angle|High Angle|Dutch Angle|Tracking|Establishing",
      "description": "visual description of what we see",
      "action": "what characters are doing",
      "dialogue": "spoken lines or [silence]",
      "duration": "e.g. 8s or 2m30s",
      "notes": "director/technical notes"
    }
  ]
}`;

      const user = [
        `Title: ${idea.title}`,
        `Premise: ${idea.premise}`,
        `Genre: ${idea.genre}`,
        `Mood: ${idea.mood || ""}`,
        `Visual tone: ${idea.visualTone || ""}`,
        idea.suggestedDirector ? `Director style: ${idea.suggestedDirector}` : "",
        `Runtime: ${runtimeMinutes} minutes`,
        `Panel count: ${panelCount}`,
        formatContext?.formatLabel ? `Format: ${formatContext.formatLabel}` : "",
        actInfo ? `Act structure:\n${actInfo}` : "",
        formatContext?.notes ? `Production notes: ${formatContext.notes}` : "",
      ].filter(Boolean).join("\n");

      const raw = await openAIChat(system, user, settings);
      return parseJSON<RuntimeExpansionResult>(raw);
    }
  );
}

// ─── Suggest next shot ────────────────────────────────────────────────────────

export async function suggestNextShot(context: AINextShotContext): Promise<AINextShotSuggestion> {
  return apiCall<AINextShotSuggestion>(
    "/ai/suggest-next-shot",
    context as unknown as Record<string, unknown>,
    async () => {
      const settings = loadAISettings();
      const system = `You are a cinematographer and storyboard artist. Suggest the next panel for a storyboard.
Return JSON: { "suggestion": { "shotType": "...", "description": "...", "action": "...", "dialogue": "...", "duration": "...", "notes": "...", "reasoning": "..." } }`;

      const existing = context.existingPanels
        .map((p, i) => `Panel ${i + 1}: ${p.shotType} — ${p.description}`)
        .join("\n");

      const user = [
        `Story: "${context.title}" (${context.genre})`,
        context.directorStyle ? `Director style: ${context.directorStyle}` : "",
        `Existing panels:\n${existing}`,
        "Suggest the next panel that continues the story logically and cinematically.",
      ].filter(Boolean).join("\n");

      const raw = await openAIChat(system, user, settings);
      const parsed = parseJSON<{ suggestion: AINextShotSuggestion }>(raw);
      return parsed.suggestion;
    }
  );
}

// ─── Generate art prompt ──────────────────────────────────────────────────────

export async function generatePanelPrompt(
  panel: { shotType: string; description: string; action: string; dialogue: string; duration: string; notes: string },
  storyContext: { title: string; genre: string; directorStyle?: string; description?: string }
): Promise<string> {
  return apiCall<string>(
    "/ai/generate-panel-prompt",
    { panel, storyContext },
    async () => {
      const settings = loadAISettings();
      const system = `You are a visual effects supervisor and concept artist. Generate a detailed image prompt for a storyboard panel.
Return JSON: { "prompt": "detailed Midjourney/DALL-E style prompt" }`;

      const user = `Story: "${storyContext.title}" (${storyContext.genre})
${storyContext.directorStyle ? `Director style: ${storyContext.directorStyle}` : ""}
Panel: ${panel.shotType}
Description: ${panel.description}
Action: ${panel.action}
${panel.notes ? `Notes: ${panel.notes}` : ""}
Generate a cinematic image prompt.`;

      const raw = await openAIChat(system, user, settings);
      const parsed = parseJSON<{ prompt: string }>(raw);
      return parsed.prompt;
    }
  );
}

// ─── Generate audio prompt ────────────────────────────────────────────────────

export async function generateAudioPrompt(
  panel: { shotType: string; description: string; action: string; dialogue: string; duration: string; notes: string },
  storyContext: { title: string; genre: string; directorStyle?: string; description?: string }
): Promise<string> {
  return apiCall<string>(
    "/ai/generate-audio-prompt",
    { panel, storyContext },
    async () => {
      const settings = loadAISettings();
      const system = `You are a supervising sound editor. Generate a sound design profile for a storyboard panel.
Return JSON: { "prompt": "Ambient Soundscape: [describe atmosphere] | Key Foley: [1-2 specific sound effects]" }`;

      const user = `Story: "${storyContext.title}" (${storyContext.genre})
${storyContext.directorStyle ? `Director style: ${storyContext.directorStyle}` : ""}
Panel: ${panel.shotType}
Description: ${panel.description}
Action: ${panel.action}
Dialogue: ${panel.dialogue}
Generate the audio profile for this moment.`;

      const raw = await openAIChat(system, user, settings);
      const parsed = parseJSON<{ prompt: string }>(raw);
      return parsed.prompt;
    }
  );
}

// ─── Adapt storyboard to format ───────────────────────────────────────────────

export async function adaptToFormat(
  storyboard: {
    title: string; genre: string; directorStyle?: string; description?: string;
    panels: Array<{ shotType: string; description: string; action: string; dialogue: string; duration: string; notes: string }>;
  },
  formatContext: {
    formatLabel: string; shotRecommendations: string[];
    pacingProfile: { establishing: number; action: number; dialogue: number; transition: number; montage: number };
    actStructure: Array<{ name: string; percentage: number; description: string }>;
    notes: string; runtimeRange: [number, number];
  }
): Promise<AdaptToFormatResult> {
  return apiCall<AdaptToFormatResult>(
    "/ai/adapt-to-format",
    { storyboard, formatContext },
    async () => {
      const settings = loadAISettings();
      const system = `You are a storyboard supervisor. Adapt an existing storyboard to a new production format.
Return JSON: { "panels": [...same panel fields...], "adaptationNotes": "what changed and why" }`;

      const user = `Story: "${storyboard.title}" (${storyboard.genre})
Format: ${formatContext.formatLabel}
Existing panels: ${storyboard.panels.length}
Adapt to fit the ${formatContext.formatLabel} format (${formatContext.notes}).`;

      const raw = await openAIChat(system, user, settings);
      return parseJSON<AdaptToFormatResult>(raw);
    }
  );
}

// ─── Kling video prompts ──────────────────────────────────────────────────────

export async function generateKlingPrompts(request: KlingPromptRequest): Promise<KlingPromptResult> {
  return apiCall<KlingPromptResult>(
    "/ai/generate-kling-prompt",
    request as unknown as Record<string, unknown>,
    async () => {
      const settings = loadAISettings();
      const system = `You are a video director creating Kling AI VIDEO 3.0 prompts.
Return JSON: { "singlePrompts": ["prompt per panel"], "multiShotPrompt": "combined prompt" }`;

      const panelList = request.panels
        .map((p, i) => `Panel ${i + 1}: ${p.shotType} — ${p.description} — ${p.action}`)
        .join("\n");

      const user = `Story: "${request.title}" (${request.genre})
${request.directorStyle ? `Director style: ${request.directorStyle}` : ""}
Mode: ${request.mode}, Native audio: ${request.nativeAudio}
Panels:\n${panelList}
Generate Kling VIDEO 3.0 prompts.`;

      const raw = await openAIChat(system, user, settings);
      return parseJSON<KlingPromptResult>(raw);
    }
  );
}

export async function generateKlingPanelPrompt(
  panel: { shotType: string; description: string; action: string; dialogue: string; duration: string; notes: string },
  storyContext: { title: string; genre: string; directorStyle?: string; description?: string }
): Promise<string> {
  return apiCall<string>(
    "/ai/generate-kling-panel-prompt",
    { panel, storyContext },
    async () => {
      const settings = loadAISettings();
      const system = `You are a video director. Generate a Kling AI VIDEO 3.0 prompt for a single panel.
Return JSON: { "prompt": "kling prompt" }`;

      const user = `Story: "${storyContext.title}" (${storyContext.genre})
Panel: ${panel.shotType} — ${panel.description} — ${panel.action}
Generate a Kling VIDEO 3.0 prompt.`;

      const raw = await openAIChat(system, user, settings);
      const parsed = parseJSON<{ prompt: string }>(raw);
      return parsed.prompt;
    }
  );
}

// ─── Runtime → Panel Count mapping ───────────────────────────────────────────

export function runtimeToPanelCount(minutes: number): number {
  if (minutes <= 8) return 4;
  if (minutes <= 20) return 6;
  if (minutes <= 45) return 8;
  if (minutes <= 90) return 10;
  return 12;
}

export const RUNTIME_PRESETS = [
  { label: "SHORT FILM", minutes: 8, panels: 4 },
  { label: "MEDIUM", minutes: 20, panels: 6 },
  { label: "TV EPISODE", minutes: 45, panels: 8 },
  { label: "FEATURE", minutes: 90, panels: 10 },
  { label: "EPIC", minutes: 150, panels: 12 },
] as const;
