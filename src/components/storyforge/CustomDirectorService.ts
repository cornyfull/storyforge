// CustomDirectorService.ts
// Generates a full director profile using direct OpenAI API call
// Works with Figtron's AIService settings (same localStorage key)

import { loadAISettings } from "./AIService";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

export interface RichDirectorProfile {
  // Compatible with Figtron's DirectorStyle
  id: string;
  name: string;
  color: string;
  signature: string;
  visualTrademarks: string[];
  narrativeStyle: string;
  lensDescription: string;
  keyFilms: string[];
  // Extended fields for rich display
  portraitEmoji: string;
  nationality: string;
  era: string;
  knownFor: string;
  signatureShots: string[];
  camerawork: string[];
  visualMotifs: string[];
  colorPalette: string[];
  pacingNotes: string;
  thematicObsessions: string[];
  lightingStyle: string;
  soundDesign: string;
  aiPromptInstructions: string;
  bestGenres: string[];
  notableFilms: string[];
  accentColor: string;
  isCustom: true;
}

async function generateDirectorProfile(
  directorName: string,
  apiKey: string,
  model: string
): Promise<RichDirectorProfile> {
  const systemPrompt = `You are a film historian and expert in cinematic style analysis.
You are analyzing the director: "${directorName}".

Your task is to synthesize your knowledge into a structured JSON profile that captures their unique visual and narrative signature.

Respond with ONLY a JSON object matching this TypeScript interface — no markdown, no code fences, just raw JSON:

{
  "id": "kebab-case-slug-of-name",
  "name": "Full Name",
  "color": "#hexcolor",
  "signature": "One line describing their signature style (max 60 chars)",
  "visualTrademarks": ["4-5 specific visual signatures"],
  "narrativeStyle": "2-3 sentences on story structure and themes",
  "lensDescription": "Dense paragraph for AI prompts — how to replicate their visual language",
  "keyFilms": ["3-5 most famous films"],
  "portraitEmoji": "single emoji",
  "nationality": "Nationality",
  "era": "decade range e.g. 1990s-present",
  "knownFor": "One-line signature contribution",
  "signatureShots": ["4-5 shot types they favor"],
  "camerawork": ["4-5 camera movement behaviors"],
  "visualMotifs": ["4-5 recurring visual elements"],
  "colorPalette": ["3-4 specific color descriptions"],
  "pacingNotes": "2-3 sentences on editing rhythm",
  "thematicObsessions": ["4-5 core themes"],
  "lightingStyle": "2-3 sentences on lighting approach",
  "soundDesign": "2-3 sentences on soundscape",
  "aiPromptInstructions": "Dense rich paragraph for AI image generator to replicate their style",
  "bestGenres": ["3-4 genres they excel in"],
  "notableFilms": ["3-5 most famous works"],
  "accentColor": "#hexcolor matching their visual vibe",
  "isCustom": true
}

IMPORTANT:
- Be specific. Not "good lighting" — say "high-contrast chiaroscuro with sodium-vapor orange and cool shadow fill".
- The color field should be a bright hex that represents their signature aesthetic.
- Ensure the JSON is valid. No trailing commas.`;

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Generate the complete director profile for: ${directorName}`,
        },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => response.statusText);
    throw new Error(`OpenAI API error: ${response.status} — ${errText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "";

  // Extract JSON from response (handle possible markdown wrapping)
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No JSON found in AI response");

  try {
    const profile = JSON.parse(jsonMatch[0]) as RichDirectorProfile;
    // Ensure required fields have fallbacks
    if (!profile.id) profile.id = directorName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    if (!profile.color) profile.color = profile.accentColor || "#00ffff";
    if (!profile.isCustom) profile.isCustom = true;
    return profile;
  } catch (e) {
    console.error("Failed to parse director profile JSON:", e, "\nRaw content:", content);
    throw new Error("Failed to parse AI response — try again");
  }
}

export async function createCustomDirector(
  directorName: string
): Promise<RichDirectorProfile> {
  const settings = loadAISettings();

  if (!settings.openaiApiKey) {
    throw new Error(
      "OpenAI API key is required to create custom directors. Add your key in Settings."
    );
  }

  return generateDirectorProfile(
    directorName,
    settings.openaiApiKey,
    settings.openaiModel || "gpt-4.1-mini"
  );
}
