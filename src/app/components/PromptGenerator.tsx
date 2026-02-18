/**
 * PromptGenerator — Generates optimized image-generation prompts
 * for Midjourney V7, Niji 7, and NanoBanana (Flash + Pro),
 * based on storyboard panel data, genre, and director style.
 *
 * ═══ MIDJOURNEY V7 RULES ═══
 * Structure: SUBJECT + SCENE + STYLE + COMPOSITION + PARAMETERS
 * Parameters at end: --ar, --quality, --chaos, --seed, --sref, --sw, --v 7
 * Multi-prompts with weights: dragon::2 castle::1
 * Draft Mode for quick sketches, Enhance for final outputs
 * No more --style raw in V7
 *
 * ═══ NIJI 7 RULES ═══
 * Append --niji 7 at end (replaces --v 7)
 * Be literal and specific — model obeys precisely
 * Include "anime screenshot", "cel-shaded" etc. to lock style
 * Use --sref <code> and --sw <number> for consistent aesthetic
 *
 * ═══ NANOBANANA (Gemini 2.5 Flash) ═══
 * Instruction-following, natural language. No special syntax.
 * ICS method: IMAGE (what) → CONTENT (elements) → STYLE (aesthetic)
 * Be explicit and literal. If it's not described, it may be omitted.
 * Faster, good for drafts, ideation, iteration.
 *
 * ═══ NANOBANANA PRO (Gemini 3 Pro) ═══
 * Same principles as NB but optimized for fidelity, complex scenes,
 * accurate text rendering, multi-object compositions.
 * Can include resolution/quality requests, precise text instructions.
 */

import type { Panel } from "./StoryboardStore";
import { getDirectorById, type DirectorStyle } from "./DirectorStyles";

// ─── Shot Type → Camera Language Mappings ────────────────────────────

interface CameraLanguage {
  /** Midjourney V7 phrasing — concise, keyword-driven */
  mj: string;
  /** Niji 7 phrasing — literal, anime-aware */
  niji: string;
  lens: string;
  focalLength: string;
}

const SHOT_CAMERA_MAP: Record<string, CameraLanguage> = {
  "Wide Shot": {
    mj: "wide shot, full scene visible",
    niji: "wide shot, full environment visible, detailed background",
    lens: "wide angle lens",
    focalLength: "24mm",
  },
  "Medium Shot": {
    mj: "medium shot, waist-up framing",
    niji: "medium shot, character from waist up, clear facial features",
    lens: "standard lens",
    focalLength: "50mm",
  },
  "Close-Up": {
    mj: "close-up shot, face filling frame",
    niji: "close-up, face filling the frame, detailed eyes, expressive",
    lens: "portrait lens",
    focalLength: "85mm",
  },
  "Extreme Close-Up": {
    mj: "extreme close-up, macro detail",
    niji: "extreme close-up, single feature detail, blurred background",
    lens: "macro lens",
    focalLength: "100mm macro",
  },
  "Over the Shoulder": {
    mj: "over-the-shoulder shot, OTS framing",
    niji: "over-the-shoulder perspective, one character in foreground silhouette",
    lens: "standard lens",
    focalLength: "50mm",
  },
  "POV": {
    mj: "POV shot, first-person perspective, subjective camera",
    niji: "first-person POV, as seen through the character's eyes, hands visible",
    lens: "wide angle lens",
    focalLength: "28mm",
  },
  "Bird's Eye": {
    mj: "bird's eye view, directly overhead, top-down",
    niji: "bird's eye view, top-down angle, characters seen from above",
    lens: "wide angle lens",
    focalLength: "18mm",
  },
  "Low Angle": {
    mj: "low angle shot, camera looking up, imposing",
    niji: "low angle, looking up at the character, powerful imposing presence",
    lens: "wide angle lens",
    focalLength: "24mm",
  },
  "High Angle": {
    mj: "high angle shot, camera looking down",
    niji: "high angle, looking down at the character, sense of smallness",
    lens: "standard lens",
    focalLength: "35mm",
  },
  "Dutch Angle": {
    mj: "dutch angle, tilted camera, canted frame",
    niji: "dutch angle, tilted horizon, creating unease and tension",
    lens: "wide angle lens",
    focalLength: "28mm",
  },
  "Tracking": {
    mj: "tracking shot, camera following subject, dynamic motion",
    niji: "dynamic tracking shot, character in motion, speed lines",
    lens: "standard lens",
    focalLength: "35mm",
  },
  "Establishing": {
    mj: "establishing shot, wide vista, scene-setting",
    niji: "establishing shot, sweeping landscape, detailed environment",
    lens: "anamorphic lens",
    focalLength: "21mm anamorphic",
  },
};

// ─── Genre → Aesthetic Mappings ─────────────────────────────────────

interface GenreAesthetic {
  colorGrading: string;
  atmosphere: string;
  filmStock: string;
  /** V7 style keywords — concise */
  mjStyle: string;
  /** Niji 7 anime genre equivalent */
  nijiStyle: string;
  /** Chaos value for this genre (0-100) */
  chaos: number;
}

const GENRE_AESTHETICS: Record<string, GenreAesthetic> = {
  Mystery: {
    colorGrading: "desaturated cool tones, teal and amber",
    atmosphere: "moody, atmospheric, fog and shadow",
    filmStock: "Kodak Vision3 500T",
    mjStyle: "neo-noir, atmospheric mystery, chiaroscuro",
    nijiStyle: "mystery anime, dark atmospheric, noir-influenced anime aesthetic",
    chaos: 10,
  },
  "Sci-Fi": {
    colorGrading: "cool blue-silver with neon accents",
    atmosphere: "futuristic, otherworldly, vast scale",
    filmStock: "ARRI Alexa digital",
    mjStyle: "science fiction, futuristic, sleek technology",
    nijiStyle: "mecha anime, cyberpunk anime aesthetic, detailed sci-fi machinery",
    chaos: 15,
  },
  Fantasy: {
    colorGrading: "rich warm golds and deep forest greens",
    atmosphere: "magical, ethereal, painterly light",
    filmStock: "Kodak Vision3 250D",
    mjStyle: "high fantasy, magical realism, ethereal",
    nijiStyle: "fantasy anime, magical girl aesthetic, enchanted world, cel-shaded",
    chaos: 20,
  },
  Drama: {
    colorGrading: "naturalistic, muted earth tones",
    atmosphere: "intimate, grounded, emotionally resonant",
    filmStock: "Kodak Vision3 200T",
    mjStyle: "dramatic, emotionally charged, naturalistic",
    nijiStyle: "slice-of-life anime, emotional drama, detailed character acting",
    chaos: 5,
  },
  Romance: {
    colorGrading: "warm golden tones, soft pastels",
    atmosphere: "warm, tender, golden hour glow",
    filmStock: "Fujifilm Eterna Vivid 500",
    mjStyle: "romantic, warm tones, soft focus, golden light",
    nijiStyle: "shoujo anime, romantic anime aesthetic, soft pastel palette, sparkle effects",
    chaos: 10,
  },
  Horror: {
    colorGrading: "desaturated with sickly greens and deep blacks",
    atmosphere: "dread, claustrophobic, unsettling",
    filmStock: "pushed Kodak 5219, high grain",
    mjStyle: "horror, dark, unsettling, high contrast, deep shadows",
    nijiStyle: "horror anime, Junji Ito style, unsettling detailed linework, dark atmosphere",
    chaos: 25,
  },
  Comedy: {
    colorGrading: "bright, saturated, clean midtones",
    atmosphere: "vibrant, energetic, well-lit",
    filmStock: "Kodak Vision3 250D",
    mjStyle: "bright, vibrant colors, well-lit, comedic energy",
    nijiStyle: "comedy anime, chibi expressions, bright saturated palette, fun exaggerated poses",
    chaos: 15,
  },
  Action: {
    colorGrading: "high contrast, warm highlights, cool shadows",
    atmosphere: "intense, kinetic, explosive energy",
    filmStock: "ARRI Alexa digital",
    mjStyle: "action, explosive, dynamic composition, high energy",
    nijiStyle: "shonen anime, dynamic action lines, impact frames, intense battle scene",
    chaos: 20,
  },
  Thriller: {
    colorGrading: "cold steel blue with amber highlights",
    atmosphere: "tense, paranoid, edge-of-seat",
    filmStock: "Kodak Vision3 500T",
    mjStyle: "thriller, tense, paranoid atmosphere, stark lighting",
    nijiStyle: "psychological anime, intense close-ups, dramatic shadow play, suspense anime",
    chaos: 10,
  },
};

// ─── Director → Prompt Flavor ───────────────────────────────────────

function getDirectorMjFlavor(dir: DirectorStyle): string {
  const parts: string[] = [];

  parts.push(`in the visual style of ${dir.name}`);

  if (dir.lightingStyle) {
    parts.push(dir.lightingStyle.toLowerCase());
  }

  if (dir.colorPalette.length > 0) {
    parts.push(dir.colorPalette.slice(0, 2).join(", ").toLowerCase());
  }

  if (dir.visualMotifs.length > 0) {
    const motif = dir.visualMotifs[0];
    if (motif.length < 50) {
      parts.push(motif.toLowerCase());
    }
  }

  return parts.join(", ");
}

/** Niji 7: translate director's aesthetic into anime-compatible language */
function getDirectorNijiFlavor(dir: DirectorStyle): string {
  const parts: string[] = [];

  // Anime-ify the director reference
  const animeDirectorMap: Record<string, string> = {
    miyazaki: "Studio Ghibli style, hand-painted backgrounds, Miyazaki character design",
    tarkovsky: "atmospheric anime, slow-paced contemplative mood, detailed water and nature",
    kubrick: "symmetrical composition, one-point perspective, geometric anime framing",
    "anderson-wes": "flat pastel color palette, perfectly centered composition, dollhouse aesthetic",
    wong: "neon-soaked urban night, motion blur, melancholic anime mood",
    fincher: "dark desaturated anime, clinical framing, unsettling calm",
    nolan: "grand-scale cinematic anime, IMAX-like vast compositions, sharp detail",
    lynch: "surreal dreamlike anime, unsettling juxtaposition, dark whimsy",
    villeneuve: "vast desolate landscapes, tiny figures, epic scale anime",
    spielberg: "warm nostalgic anime, adventure feel, Amblin-style wonder",
    scorsese: "gritty urban anime, intense character close-ups, kinetic editing feel",
    tarantino: "stylized violence, bold color blocking, retro anime aesthetic",
    bong: "social contrast composition, shifting tone from comedy to horror",
    aster: "folk horror anime, unsettling pastoral, symmetrical dread",
    peele: "psychological horror anime, suburban uncanny, hidden menace",
    gerwig: "coming-of-age anime with emotional ensemble framing, vivid costume storytelling",
    campion: "sensual period anime, windswept landscapes, tactile close-up intimacy",
    zhao: "natural-light anime realism, open-road melancholy, golden-hour horizons",
    denis: "elliptical art-house anime, body-language storytelling, humid nocturnal tension",
  };

  const animeRef = animeDirectorMap[dir.id];
  if (animeRef) {
    parts.push(animeRef);
  } else {
    parts.push(`anime interpretation of ${dir.name}'s visual style`);
  }

  if (dir.colorPalette.length > 0) {
    parts.push(dir.colorPalette[0].toLowerCase());
  }

  return parts.join(", ");
}

function getDirectorDPReference(dir: DirectorStyle): string {
  const dpMap: Record<string, string> = {
    tarkovsky: "cinematography by Vadim Yusov",
    kubrick: "cinematography by John Alcott",
    spielberg: "cinematography by Janusz Kaminski",
    nolan: "cinematography by Hoyte van Hoytema",
    villeneuve: "cinematography by Roger Deakins",
    fincher: "cinematography by Jeff Cronenweth",
    "park-chanwook": "cinematography by Chung Chung-hoon",
    scorsese: "cinematography by Robert Richardson",
    coppola: "cinematography by Gordon Willis",
    "anderson-wes": "cinematography by Robert Yeoman",
    tarantino: "cinematography by Robert Richardson",
    kurosawa: "cinematography by Asakazu Nakai",
    lynch: "cinematography by Peter Deming",
    wong: "cinematography by Christopher Doyle",
    "ridley-scott": "cinematography by Dariusz Wolski",
    terrence: "cinematography by Emmanuel Lubezki",
    hitchcock: "cinematography by Robert Burks",
    miyazaki: "art direction by Studio Ghibli",
    bong: "cinematography by Hong Kyung-pyo",
    gerwig: "cinematography by Rodrigo Prieto",
    aster: "cinematography by Pawel Pogorzelski",
    peele: "cinematography by Michael Gioulakis",
    zhao: "cinematography by Joshua James Richards",
    campion: "cinematography by Ari Wegner",
    denis: "cinematography by Agnès Godard",
    lee: "cinematography by Ernest Dickerson",
  };
  return dpMap[dir.id] || "";
}

// ─── Multi-prompt weight helper (V7 feature) ────────────────────────

function buildMultiPrompt(
  subject: string,
  style: string,
  subjectWeight: number = 2,
  styleWeight: number = 1
): string {
  return `${subject}::${subjectWeight} ${style}::${styleWeight}`;
}

// ─── Main Prompt Generation Functions ───────────────────────────────

export interface GeneratedPrompts {
  midjourney: string;
  midjourneyNegative: string;
  niji: string;
  nijiNegative: string;
  /** NanoBanana (Gemini 2.5 Flash) — fast draft, natural language ICS */
  nanoBanana: string;
  /** NanoBanana Pro (Gemini 3 Pro) — high fidelity, detailed ICS */
  nanoBananaPro: string;
  /** NanoBanana-specific tips */
  nanoBananaTips: string[];
  tips: string[];
}

export function generatePrompts(
  panel: Panel,
  genre: string,
  directorId?: string
): GeneratedPrompts {
  const dir = directorId ? getDirectorById(directorId) ?? null : null;
  const genreAesthetic = GENRE_AESTHETICS[genre] || GENRE_AESTHETICS["Drama"];
  const camera = SHOT_CAMERA_MAP[panel.shotType] || SHOT_CAMERA_MAP["Wide Shot"];

  // ═══════════════════════════════════════════════════════════════════
  // MIDJOURNEY V7 — SUBJECT + SCENE + STYLE + COMPOSITION + PARAMS
  // ═══════════════════════════════════════════════════════════════════

  // SUBJECT — what's in the frame (highest priority, leftmost)
  const subjectParts: string[] = [];
  if (panel.description) {
    subjectParts.push(panel.description.replace(/\.$/, ""));
  }
  if (panel.dialogue) {
    const emotion = dialogueToEmotion(panel.dialogue);
    if (emotion) subjectParts.push(emotion);
  }
  const subject = subjectParts.join(", ") || "cinematic scene";

  // SCENE — environment, setting, atmosphere
  const sceneParts: string[] = [];
  sceneParts.push(genreAesthetic.atmosphere);
  if (panel.notes) {
    const noteVisual = notesToVisual(panel.notes);
    if (noteVisual) sceneParts.push(noteVisual);
  }
  sceneParts.push(genreAesthetic.colorGrading);
  const scene = sceneParts.join(", ");

  // STYLE — visual treatment, film reference, director
  const styleParts: string[] = [];
  styleParts.push("cinematic film still");
  styleParts.push(`shot on ${genreAesthetic.filmStock}`);
  styleParts.push(genreAesthetic.mjStyle);
  if (dir) {
    styleParts.push(getDirectorMjFlavor(dir));
    const dpRef = getDirectorDPReference(dir);
    if (dpRef) styleParts.push(dpRef);
  }
  styleParts.push("photorealistic, volumetric lighting, depth of field");
  const style = styleParts.join(", ");

  // COMPOSITION — camera angle, lens, framing
  const compParts: string[] = [];
  compParts.push(camera.mj);
  compParts.push(`${camera.focalLength} ${camera.lens}`);
  if (panel.action) {
    const actionVisual = actionToVisual(panel.action);
    if (actionVisual) compParts.push(actionVisual);
  }
  const composition = compParts.join(", ");

  // Decide whether to use multi-prompt weighting
  // Use it when there's a strong director style to balance against subject
  let mjBody: string;
  if (dir && panel.description && panel.description.length > 20) {
    // Subject gets higher weight, style+director gets secondary weight
    mjBody = buildMultiPrompt(
      `${subject}, ${scene}`,
      `${style}, ${composition}`,
      2,
      1
    );
  } else {
    mjBody = `${subject}, ${scene}, ${style}, ${composition}`;
  }

  // PARAMETERS — always at the end
  const mjParams: string[] = [];
  mjParams.push("--ar 16:9");
  mjParams.push("--quality 2");

  // Chaos: genre-based baseline, adjusted by director
  let chaos = genreAesthetic.chaos;
  if (dir) {
    const wildDirs = ["lynch", "tarkovsky", "wong", "aster"];
    const controlledDirs = ["fincher", "nolan", "kubrick", "villeneuve", "anderson-wes"];
    if (wildDirs.includes(dir.id)) chaos = Math.min(chaos + 15, 50);
    if (controlledDirs.includes(dir.id)) chaos = Math.max(chaos - 5, 0);
  }
  mjParams.push(`--chaos ${chaos}`);

  // Stylize
  let stylize = 250;
  if (dir) {
    const artisticDirs = ["tarkovsky", "lynch", "wong", "anderson-wes", "miyazaki", "terrence"];
    const realisticDirs = ["fincher", "nolan", "villeneuve", "ridley-scott"];
    if (artisticDirs.includes(dir.id)) stylize = 500;
    if (realisticDirs.includes(dir.id)) stylize = 150;
  }
  mjParams.push(`--s ${stylize}`);

  mjParams.push("--v 7");

  const mjPrompt = `${mjBody} ${mjParams.join(" ")}`;

  // V7 negative: use --no
  const mjNegative = "--no text, watermark, logo, signature, blurry, out of focus, low quality, deformed, disfigured, amateur, ugly";

  // ═══════════════════════════════════════════════════════════════════
  // NIJI 7 — Literal, specific, anime-locked prompts
  // ═══════════════════════════════════════════════════════════════════

  const nijiParts: string[] = [];

  // Lock anime style first — Niji 7 obeys precisely
  nijiParts.push("anime screenshot, cel-shaded, detailed anime illustration");

  // Subject — be literal and descriptive
  if (panel.description) {
    nijiParts.push(panel.description.replace(/\.$/, ""));
  }

  // Camera/composition in anime terms
  nijiParts.push(camera.niji);

  // Action (anime-adapted)
  if (panel.action) {
    const actionVisual = actionToVisualAnime(panel.action);
    if (actionVisual) nijiParts.push(actionVisual);
  }

  // Genre anime style
  nijiParts.push(genreAesthetic.nijiStyle);

  // Atmosphere & color
  nijiParts.push(genreAesthetic.atmosphere);
  nijiParts.push(genreAesthetic.colorGrading);

  // Director → anime translation
  if (dir) {
    nijiParts.push(getDirectorNijiFlavor(dir));
  }

  // Dialogue → character expression (anime-specific)
  if (panel.dialogue) {
    const emotion = dialogueToEmotionAnime(panel.dialogue);
    if (emotion) nijiParts.push(emotion);
  }

  // Notes → visual atmosphere
  if (panel.notes) {
    const noteVisual = notesToVisual(panel.notes);
    if (noteVisual) nijiParts.push(noteVisual);
  }

  // Quality
  nijiParts.push("highly detailed, sharp linework, beautiful color");

  // Niji 7 parameters
  const nijiParams: string[] = [];
  nijiParams.push("--niji 7");
  nijiParams.push("--ar 16:9");

  // Use chaos sparingly for Niji — it obeys literally
  const nijiChaos = Math.min(Math.round(chaos * 0.6), 30);
  if (nijiChaos > 0) {
    nijiParams.push(`--chaos ${nijiChaos}`);
  }

  // Stylize for Niji
  const nijiStylize = Math.round(stylize * 0.8);
  nijiParams.push(`--s ${nijiStylize}`);

  const nijiPrompt = `${nijiParts.join(", ")} ${nijiParams.join(" ")}`;

  // Niji negative
  const nijiNegative = "--no text, watermark, logo, blurry, low quality, bad anatomy, extra fingers, poorly drawn hands, poorly drawn face, deformed, disfigured, realistic photo, 3D render";

  // ═ NANOBANANA (Gemini 2.5 Flash) ═══
  // ═══════════════════════════════════════════════════════════════════
  // NANOBANANA (Gemini 2.5 Flash) — Natural language ICS method
  // Concise but explicit. Good for drafts and iteration.
  // ═══════════════════════════════════════════════════════════════════

  const nanoBananaPrompt = buildNanoBananaPrompt(panel, genre, genreAesthetic, camera, dir, false);

  // ═══════════════════════════════════════════════════════════════════
  // NANOBANANA PRO (Gemini 3 Pro) — Detailed ICS, quality/fidelity
  // More verbose, precise spatial instructions, quality requests.
  // ═══════════════════════════════════════════════════════════════════

  const nanoBananaProPrompt = buildNanoBananaPrompt(panel, genre, genreAesthetic, camera, dir, true);

  // ═══ NANOBANANA TIPS ═══
  const nanoBananaTips = generateNanoBananaTips(panel, dir, genre);

  // ═══ TIPS ═══
  const tips: string[] = [];

  // V7-specific shot tips
  if (panel.shotType === "Establishing") {
    tips.push("V7: Try '--ar 21:9' for ultra-wide cinematic establishing shots. Use multi-prompt: landscape::2 sky detail::1");
  }
  if (panel.shotType === "Close-Up" || panel.shotType === "Extreme Close-Up") {
    tips.push("V7: Close-ups benefit from lower --chaos (0-5). Niji 7: Add 'detailed eyes, sharp linework' for anime close-ups");
  }
  if (panel.shotType === "Dutch Angle") {
    tips.push("Both: Dutch angles pair well with high contrast lighting and diagonal composition lines for maximum visual tension");
  }
  if (panel.shotType === "Tracking") {
    tips.push("V7: Add 'motion blur on edges, sharp center subject' for tracking shots. Niji 7: Use 'speed lines, dynamic breeze'");
  }

  // Director-specific V7 tips
  if (dir) {
    if (dir.id === "tarkovsky") {
      tips.push("V7: Use multi-prompt: water reflection, decaying architecture::2 Tarkovsky style::1 — raise --s to 500+ for painterly quality");
    }
    if (dir.id === "anderson-wes") {
      tips.push("V7: Add 'perfectly symmetrical composition, pastel palette, centered framing' — use --s 600 for Wes Anderson's maximalist style");
    }
    if (dir.id === "fincher") {
      tips.push("V7: Use --chaos 0 --s 100 for Fincher's clinical precision. Multi-prompt: subject::2 dark desaturated minimal::1");
    }
    if (dir.id === "nolan") {
      tips.push("V7: Add 'IMAX film, ultra sharp detail, practical effects' — use low --chaos and --s 100 for Nolan's photographic realism");
    }
    if (dir.id === "wong") {
      tips.push("V7: Add 'step-printed motion, neon-lit rain, saturated color, Christopher Doyle cinematography'. Niji: 'neon rain, melancholic eyes'");
    }
    if (dir.id === "kubrick") {
      tips.push("V7: Add 'one-point perspective, symmetrical composition, wide angle distortion' — multi-prompt: architecture::2 geometric precision::1");
    }
    if (dir.id === "villeneuve") {
      tips.push("V7: Use --s 150 --chaos 5 for Villeneuve. Multi-prompt: vast landscape, tiny figure::2 Deakins lighting::1");
    }
    if (dir.id === "miyazaki") {
      tips.push("Niji 7 is ideal for Miyazaki! Add 'Studio Ghibli, hand-painted background, lush nature, flying scene'. Use --sref for consistency");
    }
  }

  // Genre tips
  if (genre === "Horror") {
    tips.push("V7: Describe negative space and what's hidden for dread. Multi-prompt: dark empty corridor::2 barely visible figure in shadow::1");
  }
  if (genre === "Sci-Fi") {
    tips.push("V7: Multi-prompt works great for sci-fi: futuristic city::2 concept art matte painting::1. Niji: Add 'mecha, holographic UI' for anime sci-fi");
  }
  if (genre === "Fantasy") {
    tips.push("Niji 7 excels at fantasy — add 'magical particles, glowing runes, ethereal light'. V7: Use --chaos 20-30 for more magical variation");
  }

  // General V7 + Niji tips
  if (!panel.description || panel.description.length < 30) {
    tips.push("Add more detail to the description — V7 is literal and precise. Include colors, textures, spatial relationships, and subject details");
  }
  if (!panel.notes) {
    tips.push("Add notes about lighting and mood — both V7 and Niji 7 respond well to explicit lighting direction (e.g., 'golden hour', 'neon-lit')");
  }

  // Consistency tip
  if (tips.length < 3) {
    tips.push("Use --sref with an image URL or code to lock visual style across panels. Pair with --sw 100-300 to control style influence strength");
  }

  if (tips.length === 0) {
    tips.push("V7: Use /describe on a reference image to discover prompt vocabulary. Niji 7: Use --sref codes for consistent character design across shots");
  }

  return {
    midjourney: mjPrompt,
    midjourneyNegative: mjNegative,
    niji: nijiPrompt,
    nijiNegative: nijiNegative,
    nanoBanana: nanoBananaPrompt,
    nanoBananaPro: nanoBananaProPrompt,
    nanoBananaTips,
    tips,
  };
}

// ─── Helper: Convert action text to visual language ─────────────────

function actionToVisual(action: string): string {
  const lower = action.toLowerCase();
  const visuals: string[] = [];

  if (lower.includes("push") || lower.includes("dolly") || lower.includes("move")) {
    visuals.push("dynamic camera movement");
  }
  if (lower.includes("pan") || lower.includes("sweep")) {
    visuals.push("sweeping panoramic motion");
  }
  if (lower.includes("tilt")) {
    visuals.push("vertical camera tilt");
  }
  if (lower.includes("handheld") || lower.includes("shake")) {
    visuals.push("handheld camera feel, slight motion blur");
  }
  if (lower.includes("steadicam") || lower.includes("smooth")) {
    visuals.push("smooth steadicam movement");
  }
  if (lower.includes("zoom")) {
    visuals.push("zoom effect, compressed perspective");
  }
  if (lower.includes("slow") || lower.includes("slowly")) {
    visuals.push("slow deliberate pacing");
  }
  if (lower.includes("fast") || lower.includes("quick") || lower.includes("rush")) {
    visuals.push("dynamic motion, motion blur");
  }
  if (lower.includes("reveal")) {
    visuals.push("dramatic reveal composition");
  }
  if (lower.includes("turn") || lower.includes("look")) {
    visuals.push("character mid-movement, caught in action");
  }
  if (lower.includes("run") || lower.includes("chase")) {
    visuals.push("kinetic energy, motion blur, dynamic action");
  }
  if (lower.includes("walk") || lower.includes("approach")) {
    visuals.push("character in motion, approaching camera");
  }

  if (visuals.length === 0 && action.length > 10) {
    return action.length > 80 ? action.slice(0, 80).trim() + "..." : action;
  }

  return visuals.join(", ");
}

/** Anime-adapted action language for Niji 7 */
function actionToVisualAnime(action: string): string {
  const lower = action.toLowerCase();
  const visuals: string[] = [];

  if (lower.includes("run") || lower.includes("chase")) {
    visuals.push("running pose, speed lines, dynamic breeze");
  }
  if (lower.includes("fight") || lower.includes("attack") || lower.includes("strike")) {
    visuals.push("action pose, impact frame, energy burst");
  }
  if (lower.includes("slow") || lower.includes("pause") || lower.includes("still")) {
    visuals.push("contemplative still moment, gentle wind");
  }
  if (lower.includes("turn") || lower.includes("look")) {
    visuals.push("dramatic turn, hair flowing, intense gaze");
  }
  if (lower.includes("walk") || lower.includes("approach")) {
    visuals.push("walking silhouette, atmospheric approach");
  }
  if (lower.includes("fly") || lower.includes("jump") || lower.includes("leap")) {
    visuals.push("mid-air pose, dynamic leap, floating hair and clothing");
  }
  if (lower.includes("reveal") || lower.includes("enter")) {
    visuals.push("dramatic entrance, light burst, silhouette reveal");
  }

  if (visuals.length === 0 && action.length > 10) {
    return action.length > 80 ? action.slice(0, 80).trim() + "..." : action;
  }

  return visuals.join(", ");
}

// ─── Helper: Convert dialogue to visual emotion cues ────────────────

function dialogueToEmotion(dialogue: string): string {
  const lower = dialogue.toLowerCase();

  if (lower.includes("!") && (lower.includes("no") || lower.includes("stop"))) {
    return "expression of shock and distress, tense facial muscles";
  }
  if (lower.includes("?")) {
    return "questioning expression, subtle furrowed brow, curious gaze";
  }
  if (lower.includes("!")) {
    return "intense emotional expression, animated face, dramatic moment";
  }
  if (lower.includes("whisper") || lower.includes("quietly") || lower.includes("softly")) {
    return "intimate whispered expression, leaning close, quiet intensity";
  }
  if (lower.includes("laugh") || lower.includes("smile") || lower.includes("happy")) {
    return "warm genuine expression, joy visible in the eyes";
  }
  if (lower.includes("cry") || lower.includes("tear") || lower.includes("sad")) {
    return "tearful expression, glistening eyes, emotional vulnerability";
  }
  if (lower.includes("angry") || lower.includes("furious") || lower.includes("rage")) {
    return "fierce angry expression, clenched jaw, burning intensity";
  }

  if (dialogue.trim().length > 0) {
    return "character mid-dialogue, expressive face, dramatic moment";
  }

  return "";
}

/** Anime-specific emotion language for Niji 7 */
function dialogueToEmotionAnime(dialogue: string): string {
  const lower = dialogue.toLowerCase();

  if (lower.includes("!") && (lower.includes("no") || lower.includes("stop"))) {
    return "shocked wide eyes, screaming, sweat drops, dramatic impact lines";
  }
  if (lower.includes("?")) {
    return "tilted head, question mark effect, curious large eyes";
  }
  if (lower.includes("!")) {
    return "intense expression, glowing eyes, dramatic wind, exclamation effect";
  }
  if (lower.includes("whisper") || lower.includes("quietly") || lower.includes("softly")) {
    return "soft blush, gentle close-up, quiet intimate moment";
  }
  if (lower.includes("laugh") || lower.includes("smile") || lower.includes("happy")) {
    return "bright smile, sparkle eyes, warm expression, happy tears";
  }
  if (lower.includes("cry") || lower.includes("tear") || lower.includes("sad")) {
    return "streaming tears, glistening eyes, melancholic expression, rain imagery";
  }
  if (lower.includes("angry") || lower.includes("furious") || lower.includes("rage")) {
    return "rage expression, sharp teeth, vein pop, burning aura, intense eyes";
  }

  if (dialogue.trim().length > 0) {
    return "speaking pose, open mouth, expressive anime face";
  }

  return "";
}

// ─── Helper: Convert notes to visual cues ───────────────────────────

function notesToVisual(notes: string): string {
  const lower = notes.toLowerCase();
  const visuals: string[] = [];

  if (lower.includes("rain") || lower.includes("storm")) {
    visuals.push("rain-soaked atmosphere, wet surfaces, reflections on wet ground");
  }
  if (lower.includes("wind")) {
    visuals.push("wind-swept elements, fabric and hair in motion");
  }
  if (lower.includes("silence") || lower.includes("quiet")) {
    visuals.push("still and silent atmosphere, frozen moment");
  }
  if (lower.includes("music") || lower.includes("score")) {
    visuals.push("emotionally charged atmosphere");
  }
  if (lower.includes("tension") || lower.includes("suspense")) {
    visuals.push("tense atmosphere, dramatic shadows, high contrast");
  }
  if (lower.includes("golden hour") || lower.includes("sunset")) {
    visuals.push("golden hour lighting, warm amber tones, long shadows");
  }
  if (lower.includes("night") || lower.includes("dark")) {
    visuals.push("nighttime, low-key lighting, deep shadows");
  }
  if (lower.includes("neon")) {
    visuals.push("neon lighting, colorful light spill, urban glow");
  }
  if (lower.includes("candlelight") || lower.includes("candle")) {
    visuals.push("warm candlelight, flickering shadows, intimate glow");
  }
  if (lower.includes("moonlight") || lower.includes("moon")) {
    visuals.push("cool moonlight, blue-silver ambient, night exterior");
  }
  if (lower.includes("fog") || lower.includes("mist")) {
    visuals.push("atmospheric fog, diffused light, reduced visibility");
  }
  if (lower.includes("bright") || lower.includes("daylight")) {
    visuals.push("bright natural daylight, clean shadows");
  }
  if (lower.includes("eerie") || lower.includes("creepy")) {
    visuals.push("eerie unsettling atmosphere, uncanny feeling");
  }
  if (lower.includes("romantic") || lower.includes("intimate")) {
    visuals.push("warm intimate atmosphere, soft bokeh");
  }
  if (lower.includes("epic") || lower.includes("grand")) {
    visuals.push("epic grand scale, awe-inspiring composition");
  }
  if (lower.includes("snow") || lower.includes("winter")) {
    visuals.push("snow-covered environment, cold breath visible, icy blue tones");
  }
  if (lower.includes("fire") || lower.includes("flame")) {
    visuals.push("fire glow, warm orange rim lighting, flickering light");
  }
  if (lower.includes("underwater") || lower.includes("ocean")) {
    visuals.push("underwater caustic lighting, blue-green refracted light, bubbles");
  }

  return visuals.join(", ");
}

// ─── Tips Generator ─────────────────────────────────────────────────

function generateTips(
  panel: Panel,
  dir: DirectorStyle | null,
  genre: string,
  chaos: number,
  stylize: number
): string[] {
  const tips: string[] = [];

  // V7-specific shot tips
  if (panel.shotType === "Establishing") {
    tips.push("V7: Try '--ar 21:9' for ultra-wide cinematic establishing shots. Use multi-prompt: landscape::2 sky detail::1");
  }
  if (panel.shotType === "Close-Up" || panel.shotType === "Extreme Close-Up") {
    tips.push("V7: Close-ups benefit from lower --chaos (0-5). Niji 7: Add 'detailed eyes, sharp linework' for anime close-ups");
  }
  if (panel.shotType === "Dutch Angle") {
    tips.push("Both: Dutch angles pair well with high contrast lighting and diagonal composition lines for maximum visual tension");
  }
  if (panel.shotType === "Tracking") {
    tips.push("V7: Add 'motion blur on edges, sharp center subject' for tracking shots. Niji 7: Use 'speed lines, dynamic breeze'");
  }

  // Director-specific V7 tips
  if (dir) {
    if (dir.id === "tarkovsky") {
      tips.push("V7: Use multi-prompt: water reflection, decaying architecture::2 Tarkovsky style::1 — raise --s to 500+ for painterly quality");
    }
    if (dir.id === "anderson-wes") {
      tips.push("V7: Add 'perfectly symmetrical composition, pastel palette, centered framing' — use --s 600 for Wes Anderson's maximalist style");
    }
    if (dir.id === "fincher") {
      tips.push("V7: Use --chaos 0 --s 100 for Fincher's clinical precision. Multi-prompt: subject::2 dark desaturated minimal::1");
    }
    if (dir.id === "nolan") {
      tips.push("V7: Add 'IMAX film, ultra sharp detail, practical effects' — use low --chaos and --s 100 for Nolan's photographic realism");
    }
    if (dir.id === "wong") {
      tips.push("V7: Add 'step-printed motion, neon-lit rain, saturated color, Christopher Doyle cinematography'. Niji: 'neon rain, melancholic eyes'");
    }
    if (dir.id === "kubrick") {
      tips.push("V7: Add 'one-point perspective, symmetrical composition, wide angle distortion' — multi-prompt: architecture::2 geometric precision::1");
    }
    if (dir.id === "villeneuve") {
      tips.push("V7: Use --s 150 --chaos 5 for Villeneuve. Multi-prompt: vast landscape, tiny figure::2 Deakins lighting::1");
    }
    if (dir.id === "miyazaki") {
      tips.push("Niji 7 is ideal for Miyazaki! Add 'Studio Ghibli, hand-painted background, lush nature, flying scene'. Use --sref for consistency");
    }
  }

  // Genre tips
  if (genre === "Horror") {
    tips.push("V7: Describe negative space and what's hidden for dread. Multi-prompt: dark empty corridor::2 barely visible figure in shadow::1");
  }
  if (genre === "Sci-Fi") {
    tips.push("V7: Multi-prompt works great for sci-fi: futuristic city::2 concept art matte painting::1. Niji: Add 'mecha, holographic UI' for anime sci-fi");
  }
  if (genre === "Fantasy") {
    tips.push("Niji 7 excels at fantasy — add 'magical particles, glowing runes, ethereal light'. V7: Use --chaos 20-30 for more magical variation");
  }

  // General V7 + Niji tips
  if (!panel.description || panel.description.length < 30) {
    tips.push("Add more detail to the description — V7 is literal and precise. Include colors, textures, spatial relationships, and subject details");
  }
  if (!panel.notes) {
    tips.push("Add notes about lighting and mood — both V7 and Niji 7 respond well to explicit lighting direction (e.g., 'golden hour', 'neon-lit')");
  }

  // Consistency tip
  if (tips.length < 3) {
    tips.push("Use --sref with an image URL or code to lock visual style across panels. Pair with --sw 100-300 to control style influence strength");
  }

  if (tips.length === 0) {
    tips.push("V7: Use /describe on a reference image to discover prompt vocabulary. Niji 7: Use --sref codes for consistent character design across shots");
  }

  return tips.slice(0, 4);
}

// ─── Quick format for compact display ──────────────────────────────

export function getPromptPreview(prompt: string, maxLen: number = 120): string {
  if (prompt.length <= maxLen) return prompt;
  return prompt.slice(0, maxLen).trim() + "...";
}

// ─── Helper: Build NanoBanana Prompt ──────────────────────────────
// NanoBanana uses the ICS method: IMAGE → CONTENT → STYLE
// Natural language prose — no special syntax, no parameters.
// The model follows instructions literally. Clarity beats cleverness.

function buildNanoBananaPrompt(
  panel: Panel,
  genre: string,
  genreAesthetic: GenreAesthetic,
  camera: CameraLanguage,
  dir: DirectorStyle | null,
  isPro: boolean
): string {
  const sections: string[] = [];

  // ── IMAGE: What is being depicted visually ──
  const imageParts: string[] = [];

  // Shot type as natural language camera direction
  const shotDesc = nbShotDescription(panel.shotType, camera);
  imageParts.push(shotDesc);

  // Core scene description
  if (panel.description) {
    imageParts.push(panel.description.replace(/\.$/, ""));
  } else {
    imageParts.push("a cinematic scene");
  }

  // Action as visual motion description
  if (panel.action) {
    imageParts.push(panel.action);
  }

  // Character expression from dialogue
  if (panel.dialogue) {
    const emotion = dialogueToNBEmotion(panel.dialogue);
    if (emotion) imageParts.push(emotion);
  }

  sections.push(imageParts.join(". ") + ".");

  // ── CONTENT: Key elements that must be present ──
  const contentParts: string[] = [];

  // Atmosphere and environment
  contentParts.push(`The atmosphere is ${genreAesthetic.atmosphere}`);

  // Notes as environmental details
  if (panel.notes) {
    const noteVisual = notesToNBContent(panel.notes);
    if (noteVisual) contentParts.push(noteVisual);
  }

  // Director-specific visual motifs (natural language)
  if (dir) {
    const dirContent = directorToNBContent(dir);
    if (dirContent) contentParts.push(dirContent);
  }

  if (contentParts.length > 0) {
    sections.push(contentParts.join(". ") + ".");
  }

  // ── STYLE: How the image should look ──
  const styleParts: string[] = [];

  styleParts.push(`Photorealistic cinematic still in the ${genre.toLowerCase()} genre`);

  // Lighting
  if (dir && dir.lightingStyle) {
    styleParts.push(`Lighting: ${dir.lightingStyle.toLowerCase()}`);
  } else {
    styleParts.push("Cinematic lighting with volumetric depth");
  }

  // Camera/lens
  styleParts.push(`Camera: ${panel.shotType.toLowerCase()} framed with a ${camera.focalLength} ${camera.lens}`);

  // Color grading
  styleParts.push(`Color grading: ${genreAesthetic.colorGrading}`);

  // Director style reference
  if (dir) {
    styleParts.push(`Visual style inspired by the films of ${dir.name}`);
    const dpRef = getDirectorDPReference(dir);
    if (dpRef) styleParts.push(dpRef.charAt(0).toUpperCase() + dpRef.slice(1));
  }

  // Quality — Pro gets extra fidelity instructions
  if (isPro) {
    styleParts.push("High resolution, ultra-detailed, 4K quality, sharp focus, professional color grading");
    styleParts.push("Ensure accurate spatial relationships between all elements and precise visual fidelity");
  } else {
    styleParts.push("Detailed, sharp focus, cinematic quality");
  }

  sections.push(styleParts.join(". ") + ".");

  return sections.join("\n\n");
}

/** Shot type → natural language camera instruction for NanoBanana */
function nbShotDescription(shotType: string, camera: CameraLanguage): string {
  const map: Record<string, string> = {
    "Wide Shot": "A wide shot capturing the full scene and environment",
    "Medium Shot": "A medium shot framing the subject from the waist up",
    "Close-Up": "A close-up shot with the subject's face filling the frame",
    "Extreme Close-Up": "An extreme close-up showing fine detail with a very shallow depth of field",
    "Over the Shoulder": "An over-the-shoulder shot with a foreground figure slightly out of focus and the subject in sharp focus beyond",
    "POV": "A first-person point-of-view shot, as if seen through the character's own eyes",
    "Bird's Eye": "A bird's eye view looking straight down from above",
    "Low Angle": "A low-angle shot looking upward at the subject, creating an imposing powerful feel",
    "High Angle": "A high-angle shot looking down at the subject, creating a sense of vulnerability",
    "Dutch Angle": "A dutch angle shot with the horizon tilted, creating visual tension and unease",
    "Tracking": "A tracking shot following the subject through the scene, with subtle motion blur on the edges",
    "Establishing": "A sweeping establishing shot that sets the scene with a wide vista",
  };
  return map[shotType] || `A ${shotType.toLowerCase()} of`;
}

/** Dialogue → natural language emotion for NanoBanana */
function dialogueToNBEmotion(dialogue: string): string {
  const lower = dialogue.toLowerCase();

  if (lower.includes("!") && (lower.includes("no") || lower.includes("stop"))) {
    return "The character's face shows shock and distress, with tense muscles and wide eyes";
  }
  if (lower.includes("?")) {
    return "The character has a questioning expression with a subtly furrowed brow";
  }
  if (lower.includes("!")) {
    return "The character's face is animated with intense emotion, caught mid-exclamation";
  }
  if (lower.includes("whisper") || lower.includes("quietly") || lower.includes("softly")) {
    return "The character is leaning in with an intimate, whispered expression";
  }
  if (lower.includes("laugh") || lower.includes("smile") || lower.includes("happy")) {
    return "The character shows a warm, genuine expression with joy visible in their eyes";
  }
  if (lower.includes("cry") || lower.includes("tear") || lower.includes("sad")) {
    return "The character has glistening, tearful eyes and an expression of emotional vulnerability";
  }
  if (lower.includes("angry") || lower.includes("furious") || lower.includes("rage")) {
    return "The character's face shows fierce anger with a clenched jaw and burning intensity";
  }

  if (dialogue.trim().length > 0) {
    return "The character is caught mid-dialogue with an expressive, dramatic look";
  }

  return "";
}

/** Notes → natural language content for NanoBanana */
function notesToNBContent(notes: string): string {
  const lower = notes.toLowerCase();
  const details: string[] = [];

  if (lower.includes("rain") || lower.includes("storm")) {
    details.push("Rain falls across the scene, creating wet reflective surfaces on the ground");
  }
  if (lower.includes("wind")) {
    details.push("Wind sweeps through the scene, moving fabric and hair");
  }
  if (lower.includes("silence") || lower.includes("quiet")) {
    details.push("The scene conveys a sense of deep, frozen stillness");
  }
  if (lower.includes("tension") || lower.includes("suspense")) {
    details.push("The atmosphere is thick with tension, emphasized by dramatic shadows");
  }
  if (lower.includes("golden hour") || lower.includes("sunset")) {
    details.push("The scene is bathed in golden hour light with warm amber tones and long shadows");
  }
  if (lower.includes("night") || lower.includes("dark")) {
    details.push("The scene takes place at night with low-key lighting and deep shadows");
  }
  if (lower.includes("neon")) {
    details.push("Neon lights spill colorful glows across the scene");
  }
  if (lower.includes("candlelight") || lower.includes("candle")) {
    details.push("Warm candlelight flickers, casting intimate dancing shadows");
  }
  if (lower.includes("moonlight") || lower.includes("moon")) {
    details.push("Cool blue-silver moonlight illuminates the exterior scene");
  }
  if (lower.includes("fog") || lower.includes("mist")) {
    details.push("Atmospheric fog diffuses the light and reduces visibility");
  }
  if (lower.includes("snow") || lower.includes("winter")) {
    details.push("Snow covers the environment with icy blue tones and visible cold breath");
  }
  if (lower.includes("fire") || lower.includes("flame")) {
    details.push("Firelight creates warm orange rim lighting with flickering shadows");
  }
  if (lower.includes("eerie") || lower.includes("creepy")) {
    details.push("An eerie, unsettling quality pervades the scene");
  }
  if (lower.includes("romantic") || lower.includes("intimate")) {
    details.push("The scene feels warm and intimate with soft background bokeh");
  }
  if (lower.includes("epic") || lower.includes("grand")) {
    details.push("The scene has an epic, awe-inspiring sense of grand scale");
  }

  return details.join(". ");
}

/** Director → natural language content description for NanoBanana */
function directorToNBContent(dir: DirectorStyle): string {
  const parts: string[] = [];

  // Visual motifs
  if (dir.visualMotifs.length > 0) {
    const motifs = dir.visualMotifs.slice(0, 2);
    parts.push(`The composition incorporates ${motifs.join(" and ").toLowerCase()}`);
  }

  // Camerawork
  if (dir.camerawork.length > 0) {
    const technique = dir.camerawork[0];
    if (technique.length < 80) {
      parts.push(technique);
    }
  }

  // Color palette
  if (dir.colorPalette.length > 0) {
    parts.push(`The color palette leans toward ${dir.colorPalette.slice(0, 2).join(" and ").toLowerCase()}`);
  }

  return parts.join(". ");
}

// ─── Helper: Generate NanoBanana Tips ──────────────────────────────

function generateNanoBananaTips(
  panel: Panel,
  dir: DirectorStyle | null,
  genre: string
): string[] {
  const tips: string[] = [];

  // ICS structure reminder
  tips.push("NanoBanana follows instructions literally. If something isn't described, it may be omitted. Be explicit about every visual element you want");

  // Flash vs Pro guidance
  tips.push("Use Flash (NB) for quick drafts and iteration. Switch to Pro (NB Pro) for final high-fidelity outputs with better text rendering and complex scenes");

  // Shot-specific
  if (panel.shotType === "Close-Up" || panel.shotType === "Extreme Close-Up") {
    tips.push("For close-ups, explicitly describe facial features, expression details, and depth-of-field blur. Pro handles skin texture and eye detail better");
  }
  if (panel.shotType === "Establishing" || panel.shotType === "Wide Shot") {
    tips.push("For wide shots, describe the relative sizes and positions of elements. State what should be in foreground, midground, and background");
  }

  // Iterative refinement tip
  tips.push("NanoBanana supports iterative editing. Generate first, then refine with follow-up instructions like 'make the lighting more dramatic' or 'move the figure to the left'");

  // Director-specific
  if (dir) {
    tips.push(`Pro tip: Describe ${dir.name}'s visual style in concrete terms rather than just naming them. Mention specific lighting, composition, and color choices`);
  }

  // Genre-specific
  if (genre === "Horror") {
    tips.push("For horror, describe what ISN'T visible and use negative space. NanoBanana responds well to explicit mood instructions like 'create a feeling of dread'");
  }
  if (genre === "Sci-Fi") {
    tips.push("Pro is better for sci-fi — it handles complex multi-object scenes, detailed tech surfaces, and text on displays more accurately than Flash");
  }

  // Missing data
  if (!panel.description || panel.description.length < 30) {
    tips.push("Add more detail to the description. NanoBanana is instruction-following — more specificity produces better results");
  }
  if (!panel.notes) {
    tips.push("Add notes about lighting and mood. Explicitly state lighting direction, color temperature, and atmosphere for best results");
  }

  return tips.slice(0, 4);
}
