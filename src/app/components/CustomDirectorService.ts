
import { DirectorStyle } from "./DirectorStyles";
import { getDirectorWebResearchPrompt } from "./DirectorWebResearch";
import { getDirectorScreenplayResearchPrompt } from "./DirectorScreenplayResearch";
import { loadAISettings } from "./AIService";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

async function generateDirectorProfile(
    directorName: string,
    researchData: string,
    apiKey: string,
    model: string
): Promise<DirectorStyle> {
    const systemPrompt = `You are a film historian and expert in cinematic style analysis.
  You are analyzing the director: "${directorName}".
  
  RESEARCH CONTEXT:
  ${researchData}
  
  Your task is to synthesize this research into a structured JSON profile that captures their unique visual and narrative signature.
  
  Respond with a JSON object matching this TypeScript interface:
  interface DirectorStyle {
    id: string; // use a kebab-case slug of the name (e.g. "greta-gerwig")
    name: string; // full name
    nationality: string;
    era: string; // e.g. "2010s-present"
    knownFor: string; // 1-line summary of their key contribution
    portraitEmoji: string; // a single emoji that represents their vibe
    signatureShots: string[]; // 4-5 specific shot types they use
    camerawork: string[]; // 4-5 descriptions of camera movement behaviors
    visualMotifs: string[]; // 4-5 recurring visual elements
    colorPalette: string[]; // 3-4 specific color descriptions
    pacingNotes: string; // 2-3 sentences on how they handle time/editing
    thematicObsessions: string[]; // 4-5 core themes
    lightingStyle: string; // 2-3 sentences on their lighting approach
    soundDesign: string; // 2-3 sentences on their soundscape
    aiPromptInstructions: string; // A dense, rich paragraph for an AI image generator to replicate their style
    bestGenres: string[]; // 3-4 genres they excel in
    notableFilms: string[]; // 3-5 most famous works
    accentColor: string; // A hex code that fits their visual vibe
  }
  
  IMPORTANT:
  - Be specific. Don't say "good lighting", say "high-contrast chiaroscuro with green gels".
  - Infer missing details from the provided research context and your general knowledge.
  - Ensure the JSON is valid.`;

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
                { role: "user", content: `Generate the profile for ${directorName}.` },
            ],
            temperature: 0.7,
        }),
    });

    if (!response.ok) {
        throw new Error(`OpenAI API failed: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || "";

    try {
        // Basic JSON extraction
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON found in response");
        return JSON.parse(jsonMatch[0]);
    } catch (e) {
        console.error("Failed to parse director profile JSON", e);
        throw new Error("Failed to parse AI response");
    }
}

export async function createCustomDirector(directorName: string): Promise<DirectorStyle> {
    const settings = loadAISettings();
    if (!settings.openaiApiKey) {
        throw new Error("OpenAI API Key is required to research new directors.");
    }

    // 1. Gather Research
    let researchData = "";
    try {
        const { fetchDirectorBioByName } = await import("./DirectorWebResearch");
        researchData = await fetchDirectorBioByName(directorName);
    } catch (err) {
        console.warn("Web research failed, falling back to pure LLM generation:", err);
    }

    if (!researchData) {
        researchData = "No specific web research found. Rely on your internal knowledge of this director.";
    }

    // 2. Synthesize Profile
    return generateDirectorProfile(directorName, researchData, settings.openaiApiKey, settings.openaiModel);
}
