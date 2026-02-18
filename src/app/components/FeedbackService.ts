
import { loadAISettings, StoryIdea } from "./AIService";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

export async function refineStoryIdea(
    originalIdea: StoryIdea,
    feedback: string,
    mode: "tweak" | "rewrite" = "tweak"
): Promise<StoryIdea> {
    const settings = loadAISettings();
    if (!settings.openaiApiKey) throw new Error("API Key required");

    const systemPrompt = `You are a professional story editor.
  Your goal is to refine a story concept based on specific producer notes.
  
  ORIGINAL CONCEPT:
  Title: ${originalIdea.title}
  Premise: ${originalIdea.premise}
  Genre: ${originalIdea.genre}
  Tone: ${originalIdea.visualTone}
  
  PRODUCER FEEDBACK:
  "${feedback}"
  
  TASK:
  ${mode === "tweak"
            ? "Keep the core concept but adjust specific details to address the feedback."
            : "Reimagine the concept entirely while keeping the original spirit, heavily pivoted by the feedback."
        }
  
  OUTPUT:
  Return a single JSON object matching this structure (no markdown):
  {
    "title": "new title",
    "logline": "new logline",
    "premise": "new premise...",
    "genre": "updated genre",
    "themes": ["theme1", "theme2"],
    "mood": "updated mood",
    "visualTone": "updated visual tone",
    "suggestedDirectorId": "${originalIdea.suggestedDirectorId}",
    "suggestedDirectorReason": "updated reason"
  }
  `;

    const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${settings.openaiApiKey}`,
        },
        body: JSON.stringify({
            model: settings.openaiModel,
            messages: [{ role: "system", content: systemPrompt }],
            temperature: 0.8,
        }),
    });

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON found");
        return JSON.parse(jsonMatch[0]);
    } catch (e) {
        console.error("Refinement failed", e);
        throw new Error("Failed to parse refinement");
    }
}
