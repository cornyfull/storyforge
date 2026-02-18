/**
 * AIService - AI integration for StoryForge
 *
 * Provider: OpenAI API
 * Images: Pollinations AI (completely free, no API key)
 */

import type { Panel } from "./StoryboardStore";
import { buildDirectorPrompt, buildDirectorContextPrompt, getDirectorById } from "./DirectorStyles";
import { getDirectorWebResearchPrompt } from "./DirectorWebResearch";
import { getDirectorScreenplayResearchPrompt } from "./DirectorScreenplayResearch";
import { toast } from "sonner";

// ─── Settings ───────────────────────────────────────────────────────
const STORAGE_KEY = "storyforge_ai_settings";

export interface AISettings {
  enableImageGen: boolean;
  enableDeepScriptMode: boolean;
  openaiApiKey: string;
  openaiModel: string;
}

const ENV_OPENAI_KEY = String((import.meta as { env?: Record<string, unknown> })?.env?.VITE_OPENAI_API_KEY || "");

const defaultSettings: AISettings = {
  enableImageGen: true,
  enableDeepScriptMode: true,
  openaiApiKey: ENV_OPENAI_KEY,
  openaiModel: "gpt-4.1-mini",
};

export function loadAISettings(): AISettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Migration: strip old Gemini/provider fields, keep only what we need
      const {
        geminiApiKey: _a,
        geminiModel: _b,
        enablePuterFallback: _c,
        provider: _d,
        puterModel,
        ...rest
      } = parsed;

      return {
        ...defaultSettings,
        ...rest,
        openaiModel: String(rest.openaiModel || puterModel || defaultSettings.openaiModel),
        openaiApiKey: String(rest.openaiApiKey || defaultSettings.openaiApiKey || ""),
      };
    }
  } catch { }
  return defaultSettings;
}

export function saveAISettings(settings: AISettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

// ─── Clean up old state from previous Gemini-based versions ─────────
try { localStorage.removeItem("storyforge_gemini_breaker"); } catch { }

// ─── Types ──────────────────────────────────────────────────────────
export interface AIPanelIdea {
  shotType: string;
  description: string;
  action: string;
  dialogue: string;
  duration: string;
  notes: string;
  reasoning: string;
  shotAnalysis?: string; // AI's analysis of the current shot that led to this suggestion
}

export interface AIGeneratedPanel {
  shotType: string;
  description: string;
  action: string;
  dialogue: string;
  duration: string;
  notes: string;
  bgColor: string;
  beatLabel: string;
}

export interface AIGeneratedStoryboard {
  title: string;
  description: string;
  panels: AIGeneratedPanel[];
}

// ─── Shot types reference ───────────────────────────────────────────
const VALID_SHOTS = [
  "Wide Shot", "Medium Shot", "Close-Up", "Extreme Close-Up",
  "Over the Shoulder", "POV", "Bird's Eye", "Low Angle",
  "High Angle", "Dutch Angle", "Tracking", "Establishing",
];

const BG_COLORS = [
  "#1e293b", "#334155", "#0f172a", "#1a1a2e",
  "#16213e", "#0d1b2a", "#2d3436", "#1b2631",
  "#212529", "#2c3e50",
];

const WEB_RESEARCH_TIMEOUT_MS = 2800;
const SCRIPT_RESEARCH_TIMEOUT_MS = 4200;


// ─── Last-used provider tracking ────────────────────────────────────
// Allows the UI to show which provider/model actually handled the request.
let _lastUsedProvider = "openai";
let _lastUsedModel = defaultSettings.openaiModel;

export function getLastUsedProvider(): { provider: string; model: string } {
  return { provider: _lastUsedProvider, model: _lastUsedModel };
}

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const OPENAI_MODELS = ["gpt-4.1-mini", "gpt-4o-mini", "gpt-4o", "gpt-4.1"];

interface OpenAIChatResponse {
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
  error?: {
    message?: string;
  };
}

function extractOpenAIText(payload: OpenAIChatResponse): string {
  const first = payload.choices?.[0]?.message?.content;
  if (typeof first === "string") return first;
  if (Array.isArray(first)) {
    const text = first
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .join("")
      .trim();
    if (text) return text;
  }
  return "";
}

function buildOpenAIModelChain(preferredModel: string): string[] {
  if (!preferredModel) return OPENAI_MODELS;
  if (!OPENAI_MODELS.includes(preferredModel)) {
    return [preferredModel, ...OPENAI_MODELS];
  }
  return [preferredModel, ...OPENAI_MODELS.filter((m) => m !== preferredModel)];
}

async function openAIChat(
  systemPrompt: string,
  userPrompt: string,
  settings: AISettings
): Promise<string> {
  const apiKey = settings.openaiApiKey?.trim();
  if (!apiKey) {
    throw new Error("OpenAI API key missing. Add it in AI Settings.");
  }

  const messages = [
    {
      role: "system",
      content:
        systemPrompt +
        "\n\nIMPORTANT: Respond with valid JSON only. No markdown, no code blocks, no explanation — just the raw JSON.",
    },
    { role: "user", content: userPrompt },
  ];

  const modelChain = buildOpenAIModelChain(settings.openaiModel);
  let lastErr: Error | null = null;

  for (const model of modelChain) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 45000);

    try {
      const res = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.9,
        }),
        signal: controller.signal,
      });

      const payload = (await res.json()) as OpenAIChatResponse;
      if (!res.ok) {
        const errMsg = payload.error?.message || `HTTP ${res.status}`;
        const fatal = res.status === 401 || res.status === 403;
        throw new Error(`${fatal ? "[fatal]" : "[retry]"} OpenAI ${model}: ${errMsg}`);
      }

      const text = extractOpenAIText(payload);
      if (!text) {
        throw new Error(`[retry] OpenAI ${model}: empty response`);
      }

      _lastUsedProvider = "openai";
      _lastUsedModel = model;
      return text;
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      if (lastErr.message.includes("[fatal]")) {
        throw new Error(lastErr.message.replace("[fatal] ", ""));
      }
      // Retry with next model
    } finally {
      window.clearTimeout(timeout);
    }
  }

  throw new Error(lastErr?.message.replace("[retry] ", "") || "OpenAI request failed");
}

// ─── Smart AI call — OpenAI primary ────────────────────────────────
async function smartAICall(
  systemPrompt: string,
  userPrompt: string,
  settings: AISettings
): Promise<string> {
  console.info(`[SmartAI] Calling OpenAI (preferred: ${settings.openaiModel})...`);
  try {
    const result = await openAIChat(systemPrompt, userPrompt, settings);
    console.info(`[SmartAI] ✅ OpenAI succeeded with ${_lastUsedModel}`);
    return result;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[SmartAI] ❌ OpenAI failed:", msg.slice(0, 200));
    try {
      toast.error("AI request failed", {
        description: msg.slice(0, 150),
        duration: 6000,
      });
    } catch { }
    throw new Error(`OpenAI failed: ${msg}`);
  }
}

// ─── Parse JSON safely ─────────────────────────────────────────────
function parseJSON<T>(text: string): T {
  // Clean common issues before parsing
  const cleaned = text
    .replace(/[\x00-\x1F\x7F]/g, (ch) => ch === '\n' || ch === '\r' || ch === '\t' ? ch : '') // strip control chars
    .trim();

  // Try direct parse
  try { return JSON.parse(cleaned); } catch { }

  // Try extracting JSON from markdown code blocks
  const match = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (match) {
    try { return JSON.parse(match[1].trim()); } catch { }
  }

  // Try finding { and [ — attempt both positions if parsing from the first one fails
  const objStart = cleaned.indexOf("{");
  const arrStart = cleaned.indexOf("[");
  // Try whichever comes first
  const first = objStart === -1 ? arrStart : arrStart === -1 ? objStart : Math.min(objStart, arrStart);
  const second = objStart === -1 || arrStart === -1 ? -1 : Math.max(objStart, arrStart);

  // Helper: try parsing and auto-fix trailing commas / truncation
  const tryParse = (str: string): T | null => {
    try { return JSON.parse(str); } catch { }
    // Fix trailing commas before } or ]
    const fixed = str.replace(/,\s*([}\]])/g, "$1");
    try { return JSON.parse(fixed); } catch { }
    // Try to close truncated JSON (add missing brackets)
    const opens = (str.match(/[{[]/g) || []).length;
    const closes = (str.match(/[}\]]/g) || []).length;
    if (opens > closes) {
      let attempt = fixed;
      for (let i = 0; i < opens - closes; i++) {
        // Add the right bracket type
        const lastOpen = attempt.lastIndexOf("{") > attempt.lastIndexOf("[") ? "}" : "]";
        attempt += lastOpen;
      }
      try { return JSON.parse(attempt); } catch { }
    }
    return null;
  };

  if (first !== -1) {
    const result = tryParse(cleaned.slice(first));
    if (result !== null) return result;
  }
  // If first position failed, try the other position
  if (second !== -1 && second !== first) {
    const result = tryParse(cleaned.slice(second));
    if (result !== null) return result;
  }
  throw new Error("Failed to parse AI response as JSON");
}

// Ensure the parsed result is an array — if the AI returned a wrapper
// object like { "ideas": [...] } or { "panels": [...] }, dig it out.
function ensureArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    const values = Object.values(obj);

    // Look for the first array property (prefer non-empty, but accept empty)
    let firstEmptyArray: unknown[] | null = null;
    for (const val of values) {
      if (Array.isArray(val)) {
        if (val.length > 0) return val as T[];
        if (!firstEmptyArray) firstEmptyArray = val;
      }
    }

    // Check one level deeper for nested arrays
    for (const val of values) {
      if (val && typeof val === "object" && !Array.isArray(val)) {
        const inner = Object.values(val as Record<string, unknown>);
        for (const innerVal of inner) {
          if (Array.isArray(innerVal) && innerVal.length > 0) return innerVal as T[];
        }
      }
    }

    // Return empty array if we found one
    if (firstEmptyArray) return firstEmptyArray as T[];

    // Last resort: the object itself might be a single item — wrap it
    // (e.g. AI returned one idea as { title: "...", logline: "..." } instead of [{ ... }])
    const keys = Object.keys(obj);
    if (keys.length >= 2) {
      return [data as T];
    }
  }
  throw new Error("Expected array in AI response but got: " + typeof data);
}

async function loadDirectorWebContext(directorId: string | undefined, genre: string): Promise<string> {
  if (!directorId) return "";
  try {
    return await Promise.race([
      getDirectorWebResearchPrompt(directorId, genre),
      new Promise<string>((resolve) => {
        window.setTimeout(() => resolve(""), WEB_RESEARCH_TIMEOUT_MS);
      }),
    ]);
  } catch {
    return "";
  }
}

async function loadDirectorScriptContext(
  directorId: string | undefined,
  genre: string,
  settings: AISettings
): Promise<string> {
  if (!settings.enableDeepScriptMode || !directorId) return "";
  try {
    return await Promise.race([
      getDirectorScreenplayResearchPrompt(directorId, genre),
      new Promise<string>((resolve) => {
        window.setTimeout(() => resolve(""), SCRIPT_RESEARCH_TIMEOUT_MS);
      }),
    ]);
  } catch {
    return "";
  }
}

// ─── NEXT PANEL IDEAS ───────────────────────────────────────────────
export async function generateAINextPanelIdeas(
  currentPanel: Panel,
  genre: string,
  panelIndex: number,
  totalPanels: number,
  allPanels: Panel[],
  settings: AISettings,
  directorId?: string,
  suggestionMode: SuggestionMode = "free",
  refinementContext?: string
): Promise<AIPanelIdea[]> {
  const directorWebContext = await loadDirectorWebContext(directorId, genre);
  const directorScriptContext = await loadDirectorScriptContext(directorId, genre, settings);
  const context = allPanels.map((p, i) =>
    `Panel ${i + 1} [${p.shotType}]${i === panelIndex ? " ← CURRENT" : ""}: ${p.description}${p.action ? ` | Action: ${p.action}` : ""}${p.dialogue ? ` | Dialogue: ${p.dialogue}` : ""}${p.notes ? ` | Notes: ${p.notes}` : ""}`
  ).join("\n");

  const directorContext = directorId ? buildDirectorContextPrompt(directorId) : "";
  const directorFullContext = [directorContext, directorWebContext, directorScriptContext].filter(Boolean).join("\n");
  const directorName = directorId ? getDirectorById(directorId)?.name : undefined;
  const director = directorId ? getDirectorById(directorId) : undefined;

  // Calculate where we are in the narrative arc
  const progress = totalPanels > 1 ? (panelIndex + 1) / totalPanels : 0;
  const nearingEnd = progress >= 0.7;
  const atEnd = progress >= 0.85;
  const remainingPanels = totalPanels - panelIndex - 1;

  const endingGuidance = atEnd
    ? `\n\nCRITICAL — ENDING ZONE: This is panel ${panelIndex + 1} of ${totalPanels}. There are only ${remainingPanels} panel(s) left. You MUST suggest ideas that CONCLUDE the story. Every suggestion should work as a final beat — a definitive resolution, emotional payoff, or closing image. Do NOT introduce new conflicts or subplots. The story needs to LAND.`
    : nearingEnd
      ? `\n\nENDING APPROACH: This is panel ${panelIndex + 1} of ${totalPanels} (${remainingPanels} panels remain). The story must begin converging toward its conclusion. At least 1-2 of your suggestions should actively move toward resolution.`
      : "";

  // ─── Mode-specific analysis instructions ───────────────────────────
  const buildModeInstructions = (): string => {
    const baseAnalysis = `
MANDATORY SHOT ANALYSIS — Before generating suggestions, you MUST deeply analyze the current panel:
1. COMPOSITION: What is the shot type telling us? Why did the creator choose a ${currentPanel.shotType}? What does this framing emphasize or hide?
2. CONTENT: What specific elements are described? Characters, objects, environment, lighting, atmosphere. Be precise — read every word.
3. EMOTIONAL STATE: What emotion is this panel conveying? What is the character feeling? What is the audience supposed to feel?
4. NARRATIVE POSITION: Where are we in the story? What tension exists? What questions remain unanswered?
5. VISUAL MOMENTUM: What direction is the visual energy flowing? Is it static, building, releasing, or transitioning?

Your suggestions MUST directly respond to and build upon this analysis. Each idea must feel like a NATURAL AND INEVITABLE continuation of THIS specific panel — not a generic next-shot. Reference specific elements from the current panel in your reasoning.`;

    switch (suggestionMode) {
      case "director":
        if (!director) return baseAnalysis;
        return `${baseAnalysis}

SUGGESTION MODE: DIRECTOR'S EYE — ${director.name}
You are ${director.name}. Think EXACTLY as they would. Ask yourself:
- "I just shot this ${currentPanel.shotType}. What would I cut to next?"
- "How would my signature style respond to what's happening in this panel?"
- "Which of my signature shots (${director.signatureShots.slice(0, 3).join("; ")}) would create the most powerful continuation?"
- "How do my visual motifs (${director.visualMotifs.slice(0, 4).join("; ")}) enhance or contrast with what's currently on screen?"
- "What would my lighting do next? (${director.lightingStyle.split(".")[0]})"
- "How does my pacing philosophy apply here? (${director.pacingNotes.slice(0, 150)})"

Every suggestion must be something ${director.name} would genuinely compose. Use their specific camera techniques: ${director.camerawork.slice(0, 3).join("; ")}. Reference their color palette: ${director.colorPalette.join(", ")}.
${directorFullContext}`;

      case "genre":
        return `${baseAnalysis}

SUGGESTION MODE: GENRE INSTINCT — ${genre}
Think like a ${genre} genre master. Ask yourself:
- "What does the ${genre} audience EXPECT to see after this panel?"
- "What genre conventions should I honor, twist, or subvert here?"
- "What tropes from classic ${genre} stories would resonate here?"
- "Is this the right moment for a ${genre}-specific beat (reveal, scare, twist, romance beat, comedic payoff, etc.)?"
- "What iconic ${genre} films had a similar moment — what did THEY do next?"

Each suggestion should demonstrate deep understanding of ${genre} storytelling grammar. Reference specific genre techniques.
${directorFullContext}`;

      case "flow":
        return `${baseAnalysis}

SUGGESTION MODE: SHOT LOGIC — Cinematographic Flow
Think like a pure cinematographer. Focus ENTIRELY on visual grammar:
- "A ${currentPanel.shotType} naturally flows into what? What creates the best visual rhythm?"
- "What shot size change creates the most impact? Should we push in, pull out, match, or jump?"
- "What's the 180-degree rule situation? Where should the camera move?"
- "What editing technique (match cut, J-cut, L-cut, jump cut, dissolve) best connects this to the next?"
- "Is the visual pacing accelerating, decelerating, or sustaining? What does the rhythm demand?"
- "What lens choice follows this moment? Wide to telephoto? Static to handheld?"

Each suggestion should be justified by cinematographic logic — shot flow, visual rhythm, and editing grammar. This is about the CRAFT of visual storytelling.
${directorFullContext}`;

      case "emotional":
        return `${baseAnalysis}

SUGGESTION MODE: EMOTIONAL BEAT
Think like an actor/director focused purely on emotional truth:
- "What is the character FEELING right now in this panel? What do they need to feel next?"
- "What emotional note should the audience experience? Build tension? Release? Surprise? Intimacy? Dread?"
- "What's the emotional gap between this moment and where the story needs to go? How do we bridge it?"
- "Is this a moment that needs breathing room (held wide, silence) or acceleration (rapid cutting, close-ups)?"
- "What specific human emotion hasn't been explored yet that this scene demands?"
- "What would make the audience LEAN IN? What would make them hold their breath?"

Each suggestion should be driven by emotional logic. The shot type should serve the feeling, not the other way around.
${directorFullContext}`;

      case "contrast":
        return `${baseAnalysis}

SUGGESTION MODE: SUBVERT & SURPRISE
Think like a bold, unconventional filmmaker who wants to BREAK expectations:
- "What would the audience EXPECT after this panel? NOW DO THE OPPOSITE."
- "What's the most surprising shot type, angle, or framing that would create tension or intrigue?"
- "Can we shatter the visual rhythm? Jump from wide to extreme close-up? From static to chaotic?"
- "What tonal shift would be most powerful? Serious to absurd? Calm to violent? Beautiful to ugly?"
- "What would make someone rewind and watch this transition again?"
- "What if we deny the audience what they want — delay the reveal, cut away at the peak, show the reaction instead of the action?"

Each suggestion should be BOLD and unexpected. Justify the subversion — great surprises feel inevitable in retrospect.
${directorFullContext}`;

      case "free":
      default:
        return `${baseAnalysis}

SUGGESTION MODE: FREE CREATIVE
Combine ALL of your knowledge — cinematography, genre, emotion, pacing, and directorial vision. Each of your 3 suggestions should emphasize a different creative priority:
- Idea 1: The most CINEMATICALLY logical next shot (pure visual flow)
- Idea 2: The most EMOTIONALLY impactful next beat (character/audience feeling)
- Idea 3: The most CREATIVELY bold choice (unexpected but justified)
${directorName ? `\nFilter everything through ${directorName}'s sensibility.` : ""}${directorFullContext}`;
    }
  };

  const modeInstructions = buildModeInstructions();
  const modeLabel = SUGGESTION_MODE_INFO[suggestionMode]?.label || "Free Creative";

  const systemPrompt = `You are a professional storyboard artist and cinematographer.${directorName ? ` You are channeling the EXACT visual style and techniques of ${directorName}.` : ""} You help create compelling visual stories with expert knowledge of shot composition, pacing, and narrative structure.

CORE PRINCIPLE — "Begin with the end in mind": Every storyboard should feel like a COMPLETE story.

The user has selected "${modeLabel}" as their suggestion approach. Follow the mode instructions PRECISELY.
${modeInstructions}

Given the current storyboard context, generate exactly 3 creative ideas for the NEXT panel (after panel ${panelIndex + 1}).

Valid shot types: ${VALID_SHOTS.join(", ")}

Respond with a JSON array of exactly 3 objects with these fields:
- shotAnalysis: your deep analysis of the current panel — what you see, what's happening, what it means (2-3 sentences). This PROVES you actually studied the shot before suggesting.
- shotType: one of the valid shot types
- description: vivid scene description that DIRECTLY continues from the current panel's specific content (1-2 sentences)
- action: camera movement and character actions
- dialogue: character dialogue if appropriate (can be empty string)
- duration: suggested duration like "3s" or "4s"
- notes: mood, lighting, sound design notes
- reasoning: why this specific shot follows THIS specific panel — reference concrete elements from the current shot (2-3 sentences)

CRITICAL: Your suggestions must prove you analyzed the current shot. Generic suggestions that could follow ANY panel are unacceptable. Reference specific characters, objects, emotions, dialogue, and visual elements from the current panel.${endingGuidance}`;


  const nextPanel = panelIndex < totalPanels - 1 ? allPanels[panelIndex + 1] : null;
  const bridgingContext = nextPanel ? `
══════════════════════════════════════
⚠️ CONTEXT: INSERTION MODE
You are generating a panel that will be inserted BETWEEN the current panel and the following panel:
Target Panel (Story continues here): [${nextPanel.shotType}] ${nextPanel.description}
${nextPanel.action ? `Action: ${nextPanel.action}` : ""}
${nextPanel.dialogue ? `Dialogue: ${nextPanel.dialogue}` : ""}

CRITICAL: Your suggestion must logically BRIDGE the gap between the current panel and this target panel. Ensure visual and narrative continuity.
══════════════════════════════════════
` : "";

  const userPrompt = `Genre: ${genre}
Suggestion Mode: ${modeLabel}
Current storyboard (${totalPanels} panels total):
${context}

══════════════════════════════════════
CURRENT PANEL TO ANALYZE (Panel ${panelIndex + 1} of ${totalPanels}):
══════════════════════════════════════
Shot Type: ${currentPanel.shotType}
Description: ${currentPanel.description || "[empty — user hasn't written a description yet, infer from context]"}
Action/Camera: ${currentPanel.action || "[empty]"}
Dialogue: ${currentPanel.dialogue || "[none]"}
Duration: ${currentPanel.duration || "3s"}
Notes: ${currentPanel.notes || "[none]"}
══════════════════════════════════════
${bridgingContext}${refinementContext ? `
🎯 DIRECTOR'S NOTE — USER REFINEMENT REQUEST:
"${refinementContext}"
This is the filmmaker's specific creative direction. You MUST incorporate this feedback into all 3 suggestions. It overrides default assumptions. Treat it as a director's note on set — non-negotiable.
══════════════════════════════════════
` : ""}
DEEPLY analyze this panel, then generate 3 "${modeLabel}" suggestions for what should come NEXT.`;

  const responseText = await smartAICall(systemPrompt, userPrompt, settings);

  const parsed = ensureArray<AIPanelIdea>(parseJSON(responseText));
  // Validate and sanitize
  return parsed.slice(0, 3).map((idea) => ({
    shotType: VALID_SHOTS.includes(idea.shotType) ? idea.shotType : "Medium Shot",
    description: String(idea.description || ""),
    action: String(idea.action || ""),
    dialogue: String(idea.dialogue || ""),
    duration: String(idea.duration || "3s"),
    notes: String(idea.notes || ""),
    reasoning: String(idea.reasoning || ""),
    shotAnalysis: String(idea.shotAnalysis || ""),
  }));
}

// ─── FULL STORYBOARD GENERATION ─────────────────────────────────────
export async function generateAIStoryboard(
  premise: string,
  genre: string,
  panelCount: number,
  settings: AISettings,
  directorId?: string
): Promise<AIGeneratedStoryboard> {
  const directorWebContext = await loadDirectorWebContext(directorId, genre);
  const directorScriptContext = await loadDirectorScriptContext(directorId, genre, settings);
  const directorPrompt = directorId ? buildDirectorPrompt(directorId) : "";
  const fullDirectorPrompt = [directorPrompt, directorWebContext, directorScriptContext].filter(Boolean).join("\n");
  const directorName = directorId ? getDirectorById(directorId)?.name : undefined;

  const systemPrompt = `You are a master storyboard artist and screenwriter.${directorName ? ` You are working in the EXACT STYLE of ${directorName}. Every shot, camera movement, lighting choice, color palette decision, and pacing beat must authentically reflect ${directorName}'s signature filmmaking approach. Study their techniques deeply and apply them specifically.` : ""} You create compelling visual narratives with expert cinematography.

CORE PRINCIPLE — "Begin with the end in mind": Before generating any panels, FIRST decide how the story ENDS. What is the final image? What is the emotional payoff? What truth does the protagonist discover? Then work BACKWARDS to ensure every panel — from the opening frame to the last — serves that ending. The audience should feel the ending was inevitable. A storyboard without a satisfying conclusion is just a collection of pretty shots — it's NOT a story.

Given a story premise, genre, and panel count, generate a complete storyboard outline.

Valid shot types: ${VALID_SHOTS.join(", ")}
Valid bgColor values: ${BG_COLORS.join(", ")}

Respond with a JSON object:
{
  "title": "concise story title (2-5 words)",
  "description": "one-line story summary that implies how the story resolves",
  "panels": [
    {
      "shotType": "one of the valid shot types",
      "description": "vivid scene description (1-2 sentences)",
      "action": "camera movement and character actions",
      "dialogue": "character dialogue if appropriate (can be empty)",
      "duration": "3s to 6s",
      "notes": "mood, lighting, sound design notes",
      "bgColor": "one of the valid hex colors",
      "beatLabel": "story beat name (e.g. Opening, Inciting Incident, Climax, Resolution)"
    }
  ]
}

Rules:
- Generate exactly ${panelCount} panels
- ALWAYS follow a COMPLETE story arc: setup → rising action → climax → falling action → RESOLUTION
- The LAST panel MUST be a definitive conclusion — not a cliffhanger, not an open question, not "to be continued". It should deliver emotional closure: a final image that encapsulates the story's meaning, a last line of dialogue that recontextualizes everything, or a visual echo of the opening that shows how things have changed
- The SECOND-TO-LAST panel should be the climax or immediate aftermath — the moment of highest intensity right before the resolution lands
- Allocate panels wisely: ~25% setup, ~35% rising action, ~15% climax, ~25% falling action + resolution. For short storyboards (3-4 panels), compress but NEVER skip the ending
- Vary shot types for visual interest (don't repeat the same shot 3+ times in a row)
- Include dialogue in 40-60% of panels
- Match the genre's tone and conventions
- Each panel should advance the story toward the predetermined ending
- Use vivid, specific descriptions (not generic)
- Camera directions should be practical and cinematic
- Plant setup details early that PAY OFF in the climax or resolution (Chekhov's gun principle)${fullDirectorPrompt}`;

  const shortFilmNote = panelCount <= 6
    ? `\n\nSHORT FILM NOTE: This is a ${panelCount}-panel micro-storyboard — treat it like a 30-second short film. Every single panel must be essential. No filler. The story must feel COMPLETE: a beginning that hooks, a middle that escalates, and an ending that lands with emotional weight. Panel ${panelCount} is the CONCLUSION — it must resolve everything and leave the audience with a final image or line that makes the whole story click into place.`
    : "";

  const userPrompt = `Genre: ${genre}
Number of panels: ${panelCount}
Story premise: ${premise}${shortFilmNote}

Generate the complete storyboard.`;

  const responseText = await smartAICall(systemPrompt, userPrompt, settings);

  const parsed = parseJSON<AIGeneratedStoryboard>(responseText);

  // Validate and sanitize
  const sanitizedPanels = (parsed.panels || []).slice(0, panelCount);
  const lastIdx = sanitizedPanels.length - 1;
  return {
    title: String(parsed.title || premise.slice(0, 40)),
    description: String(parsed.description || `A ${genre} story`),
    panels: sanitizedPanels.map((p, i) => ({
      shotType: VALID_SHOTS.includes(p.shotType) ? p.shotType : "Medium Shot",
      description: String(p.description || ""),
      action: String(p.action || ""),
      dialogue: String(p.dialogue || ""),
      duration: String(p.duration || "3s"),
      notes: String(p.notes || ""),
      bgColor: BG_COLORS.includes(p.bgColor) ? p.bgColor : BG_COLORS[i % BG_COLORS.length],
      // Always force the last panel to be tagged as Resolution
      beatLabel: i === lastIdx ? "Resolution" : String(p.beatLabel || `Panel ${i + 1}`),
    })),
  };
}

// ─── IMAGE GENERATION ───────────────────────────────────────────────
// Uses Pollinations image API (completely free, no key needed)
export function generatePanelImageUrl(
  description: string,
  shotType: string,
  genre: string,
  style: "cinematic" | "storyboard" | "illustration" = "cinematic",
  directorId?: string
): string {
  const directorName = directorId ? getDirectorById(directorId)?.name : undefined;
  const directorSuffix = directorName ? `, in the visual style of ${directorName}` : "";

  const styleMap = {
    cinematic: "cinematic film still, dramatic lighting, high contrast, movie scene",
    storyboard: "storyboard sketch, pencil drawing, professional storyboard panel, clean lines",
    illustration: "digital illustration, concept art, detailed, vibrant colors",
  };

  const prompt = `${styleMap[style]}, ${shotType} shot, ${genre} genre: ${description}${directorSuffix}`;
  const encoded = encodeURIComponent(prompt);
  return `https://image.pollinations.ai/prompt/${encoded}?width=768&height=432&model=flux&nologo=true&seed=${Math.floor(Math.random() * 100000)}`;
}

// ─── IMAGE SEARCH (Pexels-style via Pollinations) ───────────────────
// Generate multiple image options for a panel
export function generateImageOptions(
  description: string,
  shotType: string,
  genre: string,
  directorId?: string
): { url: string; label: string }[] {
  return [
    {
      url: generatePanelImageUrl(description, shotType, genre, "cinematic", directorId),
      label: "Cinematic",
    },
    {
      url: generatePanelImageUrl(description, shotType, genre, "storyboard", directorId),
      label: "Storyboard Sketch",
    },
    {
      url: generatePanelImageUrl(description, shotType, genre, "illustration", directorId),
      label: "Illustration",
    },
  ];
}

// ─── STORY IDEA GENERATION ─────────────────────────────────────────
export interface StoryIdea {
  title: string;
  logline: string;
  premise: string;
  genre: string;
  themes: string[];
  mood: string;
  visualTone: string;
  suggestedDirectorId: string;
  suggestedDirectorReason: string;
  hookQuestion: string;
}

const DIRECTION_STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "your", "you",
  "about", "have", "has", "will", "would", "should", "must", "make", "more",
  "less", "very", "story", "ideas", "idea", "through", "using", "genre", "style",
  "tone", "mood", "visual", "creative", "direction", "inspiration", "include",
  "set", "like", "than", "then", "when", "where", "what", "which", "while", "over",
  "under", "across", "between", "their", "them", "they", "into", "just",
]);

function extractDirectionKeywords(direction: string): string[] {
  if (!direction.trim()) return [];
  const tokens = direction
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 4 && !DIRECTION_STOP_WORDS.has(token));
  return Array.from(new Set(tokens)).slice(0, 10);
}

function isDirectionAligned(idea: StoryIdea, keywords: string[]): boolean {
  if (keywords.length === 0) return true;
  const haystack = `${idea.title} ${idea.logline} ${idea.premise} ${idea.visualTone} ${idea.mood}`.toLowerCase();
  let hits = 0;
  for (const keyword of keywords) {
    if (haystack.includes(keyword)) hits += 1;
    if (hits >= Math.min(2, keywords.length)) return true;
  }
  return false;
}

export async function generateStoryIdeas(
  genre: string,
  directorId: string | null,
  sparkPrompt: string,
  count: number = 4,
  settings: AISettings
): Promise<StoryIdea[]> {
  const directorWebContext = await loadDirectorWebContext(directorId || undefined, genre);
  const directorScriptContext = await loadDirectorScriptContext(directorId || undefined, genre, settings);
  const directorName = directorId ? getDirectorById(directorId)?.name : undefined;
  const directorContext = directorId ? buildDirectorContextPrompt(directorId) : "";
  const directorFullContext = [directorContext, directorWebContext, directorScriptContext].filter(Boolean).join("\n");
  const creativeDirection = sparkPrompt.trim();
  const hasCreativeDirection = creativeDirection.length > 0;
  const directionKeywords = extractDirectionKeywords(creativeDirection);

  const systemPrompt = `You are a world-class creative story consultant and screenplay idea generator. You help filmmakers, writers, and visual storytellers brainstorm compelling, original story concepts.

Given a genre${directorName ? ` and the cinematic style of ${directorName}` : ""}, generate exactly ${count} unique, compelling story ideas.

IMPORTANT — "Begin with the end in mind": Every story idea must have a CLEAR ENDING implied in the premise. Not a vague "and then things happen" — but a specific, satisfying conclusion the story is driving toward. The premise should make the reader understand both the JOURNEY and the DESTINATION. Great stories are defined by their endings.

CRITICAL CREATIVE-DIRECTION COMPLIANCE:
- If the user provides creative direction, treat it as NON-NEGOTIABLE constraints.
- Every idea must concretely and visibly incorporate that direction in the logline, premise, and visual tone.
- Do not return generic ideas that could exist without the provided direction.
- If the direction includes specific setting, character type, object, era, or stylistic cue, weave those exact details into every idea.

Each idea should be fresh, specific, and instantly evocative — NOT generic or cliché.

Respond with a JSON array of exactly ${count} objects with these fields:
- title: short, evocative title (2-5 words)
- logline: one-sentence hook that makes someone NEED to know more (max 30 words)
- premise: 2-3 sentence story summary with specific details, characters, and setting. The LAST sentence MUST describe or strongly imply how the story concludes — what the protagonist realizes, what changes, what is lost or gained
- genre: the primary genre
- themes: array of 2-3 thematic keywords (e.g. "identity", "isolation", "redemption")
- mood: one phrase describing the emotional atmosphere (e.g. "melancholic wonder", "paranoid tension")
- visualTone: brief description of the visual style/look (e.g. "neon-soaked rain", "sun-bleached pastoral")
- suggestedDirectorId: the ID of a director from this list whose style best fits this idea: tarkovsky, kubrick, tarantino, anderson-wes, lynch, hitchcock, kurosawa, scorsese, spielberg, villeneuve, nolan, fincher, wongkarwai, malick, ridley-scott, park-chanwook, coen-brothers, deltoro, sofia-coppola, pta, leone, miyazaki, spike-lee, bergman, fellini, bong, peele, gerwig, campion, zhao, denis, satoshi-kon, shinkai, anno, hosoda, watanabe, oshii, takahata, yuasa, tartakovsky, rebecca-sugar, pendleton-ward, brad-bird, pete-docter, imaishi
- suggestedDirectorReason: one sentence explaining why this director's style fits
- hookQuestion: a provocative "What if...?" question that encapsulates the idea

Rules:
- Each idea should be COMPLETELY DIFFERENT in tone, setting, and concept
- Be specific — use real-sounding character names, specific locations, concrete details
- Avoid clichés — no "chosen ones", no "it was all a dream" unless you subvert them brilliantly
- Each idea should feel like it could be a real film pitch
- The ideas should range from intimate to epic in scope${directorFullContext}`;

  const userPrompt = `Genre: ${genre}
${hasCreativeDirection
      ? `CREATIVE DIRECTION (MANDATORY - APPLY TO EVERY IDEA):
${creativeDirection}`
      : "Generate diverse, surprising ideas"}
${directorName ? `Style influence: ${directorName}` : ""}

Generate ${count} story ideas.`;

  const parseIdeas = (responseText: string): StoryIdea[] => {
    const parsed = ensureArray<StoryIdea>(parseJSON(responseText));
    return parsed.slice(0, count).map((idea) => ({
      title: String(idea.title || "Untitled Concept"),
      logline: String(idea.logline || ""),
      premise: String(idea.premise || ""),
      genre: String(idea.genre || genre),
      themes: Array.isArray(idea.themes) ? idea.themes.map(String) : [],
      mood: String(idea.mood || ""),
      visualTone: String(idea.visualTone || ""),
      suggestedDirectorId: String(idea.suggestedDirectorId || ""),
      suggestedDirectorReason: String(idea.suggestedDirectorReason || ""),
      hookQuestion: String(idea.hookQuestion || ""),
    }));
  };

  let responseText = await smartAICall(systemPrompt, userPrompt, settings);
  let ideas = parseIdeas(responseText);

  if (hasCreativeDirection && directionKeywords.length > 0) {
    const alignedCount = ideas.filter((idea) => isDirectionAligned(idea, directionKeywords)).length;
    const minimumAligned = Math.max(2, Math.ceil(ideas.length * 0.6));
    if (alignedCount < minimumAligned) {
      const retryPrompt = `${userPrompt}

RETRY: The previous output did not obey creative direction strongly enough.
Regenerate all ${count} ideas. For EACH idea, include at least 2 concrete elements from this direction:
${creativeDirection}

Output only JSON.`;
      responseText = await smartAICall(systemPrompt, retryPrompt, settings);
      ideas = parseIdeas(responseText);
    }
  }

  return ideas.map((idea) => ({
    title: String(idea.title || "Untitled Concept"),
    logline: String(idea.logline || ""),
    premise: String(idea.premise || ""),
    genre: String(idea.genre || genre),
    themes: Array.isArray(idea.themes) ? idea.themes.map(String) : [],
    mood: String(idea.mood || ""),
    visualTone: String(idea.visualTone || ""),
    suggestedDirectorId: String(idea.suggestedDirectorId || ""),
    suggestedDirectorReason: String(idea.suggestedDirectorReason || ""),
    hookQuestion: String(idea.hookQuestion || ""),
  }));
}

function runtimeMinutesToPanelCount(minutes: number): number {
  if (minutes <= 8) return 4;
  if (minutes <= 20) return 6;
  if (minutes <= 45) return 8;
  if (minutes <= 90) return 10;
  return 12;
}

function formatRuntimeLabel(minutes: number): string {
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${minutes}m`;
}

export interface RuntimeExpansionPlan {
  expandedPremise: string;
  panelCount: number;
  beatOutline: string[];
  runtimeMinutes: number;
}

interface RuntimeExpansionResponse {
  expandedPremise?: string;
  beatOutline?: string[];
  panelCount?: number;
}

export async function expandIdeaForRuntime(
  idea: StoryIdea,
  runtimeMinutes: number,
  genre: string,
  directorId: string | null,
  settings: AISettings
): Promise<RuntimeExpansionPlan> {
  const clampedRuntime = Math.max(3, Math.min(240, Math.round(runtimeMinutes || 12)));
  const suggestedPanelCount = runtimeMinutesToPanelCount(clampedRuntime);
  const directorName = directorId ? getDirectorById(directorId)?.name : undefined;
  const directorContext = directorId ? buildDirectorContextPrompt(directorId) : "";
  const [directorWebContext, directorScriptContext] = await Promise.all([
    loadDirectorWebContext(directorId || undefined, genre),
    loadDirectorScriptContext(directorId || undefined, genre, settings),
  ]);
  const directorFullContext = [directorContext, directorWebContext, directorScriptContext].filter(Boolean).join("\n");

  const systemPrompt = `You are a senior screenwriter helping turn short concepts into complete film-ready story blueprints.

Given a base idea and a target runtime, expand it into a FULL-LENGTH story concept that can directly feed storyboard generation.

Respond with a JSON object:
{
  "expandedPremise": "5-9 sentences that map setup, escalation, midpoint shift, crisis, climax, and definitive resolution",
  "beatOutline": ["8-12 concise beats in order, each one sentence"],
  "panelCount": number
}

Rules:
- The ending must be explicit and emotionally complete (no vague cliffhanger).
- Keep character names and world details specific.
- Keep the original concept's DNA while scaling it to the requested runtime.
- "panelCount" must be an integer between 3 and 12, tuned for storyboard preview density.
- The expanded premise must include what changes in the protagonist by the end.
- Do not include markdown.${directorFullContext ? `\n${directorFullContext}` : ""}`;

  const userPrompt = `Target runtime: ${clampedRuntime} minutes (${formatRuntimeLabel(clampedRuntime)})
Target genre: ${genre}
Target storyboard panel suggestion: ${suggestedPanelCount}
${directorName ? `Director style influence: ${directorName}` : "Director style influence: none"}

Base idea:
Title: ${idea.title}
Logline: ${idea.logline}
Premise: ${idea.premise}
Themes: ${idea.themes.join(", ")}
Mood: ${idea.mood}
Visual tone: ${idea.visualTone}
Hook question: ${idea.hookQuestion}

Expand this into a complete, full-length story plan for the specified runtime.`;

  const responseText = await smartAICall(systemPrompt, userPrompt, settings);
  const parsed = parseJSON<RuntimeExpansionResponse>(responseText);

  const parsedPanelCount = Number(parsed.panelCount);
  const panelCount = Number.isFinite(parsedPanelCount)
    ? Math.max(3, Math.min(12, Math.round(parsedPanelCount)))
    : suggestedPanelCount;

  const beatOutline = Array.isArray(parsed.beatOutline)
    ? parsed.beatOutline
      .map((beat) => String(beat || "").replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .slice(0, 12)
    : [];

  const expandedCore = String(parsed.expandedPremise || "").trim() || idea.premise;
  const beatBlock = beatOutline.length > 0
    ? `\n\nBeat roadmap:\n${beatOutline.map((beat, idx) => `${idx + 1}. ${beat}`).join("\n")}`
    : "";

  return {
    expandedPremise: `${expandedCore}

Runtime target: approximately ${clampedRuntime} minutes.
Storyboard panel target: ${panelCount} panels.${beatBlock}`,
    panelCount,
    beatOutline,
    runtimeMinutes: clampedRuntime,
  };
}

// ─── Suggestion Modes ───────────────────────────────────────────────
export type SuggestionMode =
  | "director"    // Channel the assigned director's style
  | "genre"       // Follow genre conventions and tropes
  | "flow"        // Pure cinematographic shot logic
  | "emotional"   // Emotional arc and character beats
  | "contrast"    // Subvert expectations deliberately
  | "free";       // AI's combined best judgment

export const SUGGESTION_MODE_INFO: Record<SuggestionMode, { label: string; description: string; icon: string; color: string }> = {
  director: { label: "Director's Eye", description: "How would your director shoot this?", icon: "clapperboard", color: "#E040FB" },
  genre: { label: "Genre Instinct", description: "Follow genre conventions & tropes", icon: "drama", color: "#FF9800" },
  flow: { label: "Shot Logic", description: "Cinematographic flow — what shot follows?", icon: "camera", color: "#1CB0F6" },
  emotional: { label: "Emotional Beat", description: "What does the audience NEED to feel next?", icon: "heart", color: "#F44336" },
  contrast: { label: "Subvert & Surprise", description: "Do the opposite of what's expected", icon: "zap", color: "#FFD600" },
  free: { label: "Free Creative", description: "AI's best judgment — all factors combined", icon: "sparkles", color: "#58CC02" },
};

// ─── OpenAI Diagnostics ─────────────────────────────────────────────
// Exported for the Settings UI to test and display OpenAI status.

export type OpenAIStatus =
  | { state: "untested" }
  | { state: "testing" }
  | { state: "configured"; detail: string }
  | { state: "chat_ok"; detail: string; model: string }
  | { state: "error"; detail: string; reason: "network" | "timeout" | "auth" | "config" | "chat" | "unknown" };

/**
 * Probes OpenAI connectivity and returns a status snapshot.
 * Does NOT cache — each call re-tests so the UI always shows live state.
 */
export async function testOpenAIConnection(settings: AISettings): Promise<OpenAIStatus> {
  const apiKey = settings.openaiApiKey?.trim();
  if (!apiKey) {
    return {
      state: "error",
      detail: "Missing OpenAI API key.",
      reason: "config",
    };
  }

  const modelChain = buildOpenAIModelChain(settings.openaiModel);
  const model = modelChain[0];
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(OPENAI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Reply with exactly: OK" }],
        temperature: 0,
        max_tokens: 8,
      }),
      signal: controller.signal,
    });

    const payload = (await res.json()) as OpenAIChatResponse;

    if (!res.ok) {
      const msg = payload.error?.message || `HTTP ${res.status}`;
      const reason = res.status === 401 || res.status === 403 ? "auth" : "network";
      return { state: "error", detail: msg.slice(0, 200), reason };
    }

    const text = extractOpenAIText(payload) || "OK";
    return { state: "chat_ok", detail: `OpenAI chat succeeded (${text.length} chars)`, model };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const reason = msg.includes("abort") || msg.includes("timeout") ? "timeout" : "unknown";
    return { state: "error", detail: msg.slice(0, 200), reason };
  } finally {
    window.clearTimeout(timeout);
  }
}

export function isOpenAIConfigured(settings: AISettings): boolean {
  return Boolean(settings.openaiApiKey?.trim());
}
