import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from "react";
import {
  buildStoryboardBinarySignature,
  hydrateStoryboardBinaryData,
  stripStoryboardBinaryData,
  syncStoryboardBinaryData,
} from "./StoryboardBinaryStore";
import { A24_NEON_CURATED_IDEAS } from "./A24NeonCuratedIdeas";
import { DIRECTOR_CURATED_IDEAS } from "./DirectorCuratedIdeas";
import { getAllLibraryStories, registerExpansionCollections } from "./StoryLibraryData";
import { EXPANSION_COLLECTIONS } from "./StoryLibraryDataExpansion";
import { EXPANSION_COLLECTIONS_2 } from "./StoryLibraryDataExpansion2";
import { EXPANSION_COLLECTIONS_3 } from "./StoryLibraryDataExpansion3";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Panel {
  id: string;
  shotType: string;
  description: string;
  action: string;
  dialogue: string;
  duration: string;
  notes: string;
  bgColor: string;
  thumbnailData: string; // base64 canvas data
  imageData: string;     // uploaded reference image (base64 dataURL)
  artPrompt: string;     // AI art generation prompt (MJ / NB Pro style)
  klingPrompt: string;   // Kling VIDEO 3.0 optimized video prompt
  audioPrompt: string;   // Sound design & Foley notes
}

export interface Storyboard {
  id: string;
  title: string;
  genre: string;
  description: string;
  directorStyle: string;
  productionFormat: string;  // format id from ProductionFormats
  createdAt: string;
  updatedAt: string;
  panels: Panel[];
}

export interface StoryIdea {
  title: string;
  logline: string;
  premise: string;
  genre: string;
  mood: string;
  visualTone: string;
  themes: string[];
  hookQuestion: string;
  suggestedDirector: string;
}

export interface SavedIdea extends StoryIdea {
  savedId: string;
  savedAt: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

export const SHOT_TYPES = [
  "WIDE", "MEDIUM", "CLOSE-UP", "EXTREME CU", "OTS",
  "POV", "BIRDS EYE", "LOW ANGLE", "HIGH ANGLE",
  "DUTCH", "TRACKING", "ESTABLISHING"
];

export const GENRES = [
  "SCI-FI", "HORROR", "MYSTERY", "FANTASY", "DRAMA",
  "COMEDY", "THRILLER", "ROMANCE", "ACTION", "NOIR"
];

export const DIRECTOR_STYLES = [
  "WES ANDERSON", "CHRISTOPHER NOLAN", "DENIS VILLENEUVE",
  "RIDLEY SCOTT", "DAVID LYNCH", "STANLEY KUBRICK",
  "ANDREI TARKOVSKY", "HAYAO MIYAZAKI", "GUILLERMO DEL TORO",
  "JAMES CAMERON", "SPIKE JONZE", "TERRENCE MALICK"
];

const BG_COLORS = [
  "#0a1a0a", "#0a0a1a", "#1a0a0a", "#0a1a1a",
  "#1a1a0a", "#0a0a0a", "#0d1b0d", "#1b0d0d"
];

registerExpansionCollections([
  ...EXPANSION_COLLECTIONS,
  ...EXPANSION_COLLECTIONS_2,
  ...EXPANSION_COLLECTIONS_3,
]);

// ─── Base Idea Pool ──────────────────────────────────────────────────────────

const BASE_IDEA_POOL: StoryIdea[] = [
  {
    title: "THE LAST FREQUENCY",
    logline: "A radio operator on a dying space station picks up a signal from a civilization that shouldn't exist.",
    premise: "In 2347, the Kepler-442 relay station is scheduled for decommission. Its sole operator, Maren Voss, intercepts a repeating signal pattern that matches no known language — but resonates with human brainwave frequencies. As she decodes it, she realizes it's not a message. It's a memory.",
    genre: "SCI-FI", mood: "Eerie, contemplative", visualTone: "Cold blue lighting, claustrophobic interiors, vast empty space visible through portholes",
    themes: ["isolation", "communication", "consciousness"], hookQuestion: "What if the universe is trying to remember something?",
    suggestedDirector: "DENIS VILLENEUVE"
  },
  {
    title: "BLOOM PROTOCOL",
    logline: "A botanist discovers that a new species of flower is rewriting the DNA of everything it touches.",
    premise: "Dr. Lena Park finds an impossible flower growing in the ruins of a collapsed research lab. It's beautiful — bioluminescent petals, fractal geometry. But every organism near it begins to change. Insects grow crystalline wings. Rats develop photosynthetic skin. And Lena's own cells are already transforming.",
    genre: "HORROR", mood: "Beautiful dread", visualTone: "Saturated greens and magentas, macro photography aesthetic, body horror contrasted with natural beauty",
    themes: ["evolution", "transformation", "hubris"], hookQuestion: "Is evolution always an improvement?",
    suggestedDirector: "GUILLERMO DEL TORO"
  },
  {
    title: "ECHO CHAMBER",
    logline: "A detective investigating a murder discovers every witness remembers a completely different crime.",
    premise: "Detective Kai Okafor arrives at a crime scene where a man lies dead in a locked gallery. The twelve witnesses each describe a different weapon, different motive, different killer. Their stories are internally consistent but mutually exclusive. As Kai digs deeper, he realizes the witnesses aren't lying — reality itself fractured at the moment of death.",
    genre: "MYSTERY", mood: "Paranoid, cerebral", visualTone: "Noir lighting with surreal color shifts, Escher-like architecture, reflections that don't match",
    themes: ["truth", "perception", "reality"], hookQuestion: "What if every version of the truth is the truth?",
    suggestedDirector: "CHRISTOPHER NOLAN"
  },
  {
    title: "THE CARTOGRAPHER'S DREAM",
    logline: "A mapmaker in a dying kingdom discovers their maps are creating the territory, not recording it.",
    premise: "Sable has spent years mapping the ever-shifting borderlands of the Pale Kingdom. When she draws a mountain where none existed, a mountain appears. When she erases a river, it dries up. The kingdom's enemies have noticed — and they want the mapmaker's pen.",
    genre: "FANTASY", mood: "Wondrous, melancholic", visualTone: "Illuminated manuscript aesthetic, ink-wash landscapes that shift and breathe, candlelit interiors",
    themes: ["creation", "power", "responsibility"], hookQuestion: "What if the map made the territory?",
    suggestedDirector: "HAYAO MIYAZAKI"
  },
  {
    title: "SUBSTRATE",
    logline: "Uploaded minds in a digital afterlife start experiencing something that shouldn't be possible: death.",
    premise: "Paradise is the world's most popular digital afterlife — 200 million uploaded consciousnesses living in simulated bliss. When residents begin permanently vanishing, systems architect Reva Osei must enter Paradise to investigate. What she finds isn't a bug. It's something that evolved inside the simulation. Something hungry.",
    genre: "THRILLER", mood: "Tense, existential", visualTone: "Glitch aesthetics, digital decay, beautiful virtual worlds crumbling at the edges",
    themes: ["mortality", "technology", "consciousness"], hookQuestion: "Can you die twice?",
    suggestedDirector: "RIDLEY SCOTT"
  },
  {
    title: "STILL LIFE",
    logline: "A painter discovers their portraits trap the souls of their subjects — and the gallery is getting crowded.",
    premise: "Jun-ho has always painted with an almost supernatural realism. When his subjects start falling into comas days after sitting for portraits, he realizes the canvases aren't just capturing likenesses. The painted figures are alive behind the frame, and they're starting to communicate with each other.",
    genre: "DRAMA", mood: "Haunting, intimate", visualTone: "Baroque lighting, paint-texture overlays, the boundary between canvas and reality dissolving",
    themes: ["art", "identity", "captivity"], hookQuestion: "What does your portrait know about you that you don't?",
    suggestedDirector: "DAVID LYNCH"
  },
  {
    title: "GRAVITY WELL",
    logline: "A family road trip goes wrong when they drive into a pocket of altered gravity — and can't turn around.",
    premise: "The Nakamura family takes a shortcut through an unmarked road in rural Oregon. The GPS stops working. The road tilts. Objects start floating in the car. Every attempt to reverse leads them deeper into a zone where physics breaks down, and the landscape becomes increasingly impossible.",
    genre: "SCI-FI", mood: "Uncanny, family tension", visualTone: "Suburban mundanity colliding with cosmic weirdness, Spielberg meets Tarkovsky",
    themes: ["family", "fear", "the unknown"], hookQuestion: "What if the road home led somewhere else entirely?",
    suggestedDirector: "ANDREI TARKOVSKY"
  },
  {
    title: "THE UNDERSTORY",
    logline: "A forest ranger discovers a vast underground civilization beneath a national park — and they've been watching us.",
    premise: "Ranger Dina Ashworth follows a series of unexplainable seismic readings into a cave system beneath Sequoia National Park. Miles underground, she finds an ancient city, populated by beings who have lived in darkness for millennia. They know everything about the surface world. They've been waiting for someone to come down.",
    genre: "FANTASY", mood: "Awe-inspiring, ominous", visualTone: "Bioluminescent caverns, cathedral-scale underground architecture, contrast of natural and alien geometries",
    themes: ["discovery", "coexistence", "secrets"], hookQuestion: "What if the earth was watching back?",
    suggestedDirector: "JAMES CAMERON"
  },
  {
    title: "REWOUND",
    logline: "A woman wakes up every morning 24 hours earlier than the day before, living her life in reverse.",
    premise: "Mika goes to bed on October 15th and wakes up on October 13th. Then October 12th. She's aging forward but living backward, watching relationships un-form, watching people forget meeting her. She has to find the day it started — the day something happened that the universe is trying to undo.",
    genre: "DRAMA", mood: "Bittersweet, disorienting", visualTone: "Warm naturalistic lighting slowly cooling, familiar spaces becoming strange, temporal visual motifs",
    themes: ["time", "memory", "loss"], hookQuestion: "If you could un-live your life, would you change anything?",
    suggestedDirector: "SPIKE JONZE"
  },
  {
    title: "SIGNAL FIRE",
    logline: "Survivors of a global blackout discover that technology hasn't failed — it's been replaced by something biological.",
    premise: "Three months after every electronic device on Earth simultaneously died, communities are struggling to rebuild. Engineer Priya Mehta discovers that the 'blackout' wasn't a failure — a vast organic network has grown through every cable, every circuit. It's alive, it's spreading, and it's trying to interface with human nervous systems.",
    genre: "HORROR", mood: "Creeping dread, survival tension", visualTone: "Post-apocalyptic golden hour, organic technology aesthetics, body-circuit hybrid imagery",
    themes: ["technology", "nature", "adaptation"], hookQuestion: "What if technology evolved past us?",
    suggestedDirector: "STANLEY KUBRICK"
  },
  {
    title: "MIRROR LAKE",
    logline: "A town discovers the lake at its center reflects not the present — but moments from alternate timelines.",
    premise: "The residents of Halloway have always avoided the lake. Those who look into it see things — versions of themselves making different choices, living different lives. When teenager Cora falls in, she surfaces in another Halloway. One where her mother never died. But every hour she stays, someone in the original Halloway begins to fade.",
    genre: "MYSTERY", mood: "Melancholic wonder", visualTone: "Pacific Northwest mist, reflective surfaces everywhere, split-screen visual language between timelines",
    themes: ["grief", "choice", "identity"], hookQuestion: "Is the life you didn't live still yours?",
    suggestedDirector: "TERRENCE MALICK"
  },
  {
    title: "DEADWEIGHT",
    logline: "A cargo pilot discovers her shipment is alive — and the corporation that hired her will kill to keep it secret.",
    premise: "Juno Pratt flies unmarked freight between orbital stations. No questions. Good pay. When turbulence cracks open Container 7, she finds 200 cryopods containing children with no records. The navigation system locks. Course correction: straight into the sun. Someone wants this cargo to disappear — and Juno with it.",
    genre: "ACTION", mood: "Claustrophobic tension, moral fury", visualTone: "Industrial space interiors, warning lights, the contrast between cold metal and vulnerable life",
    themes: ["exploitation", "courage", "corporate evil"], hookQuestion: "What cargo is worth more than a life?",
    suggestedDirector: "RIDLEY SCOTT"
  },
  {
    title: "THE SEVENTH GUEST",
    logline: "Six strangers are invited to a dinner party for seven. The seventh chair is always empty — until it isn't.",
    premise: "A cryptic invitation brings six people to a remote estate. The host is absent. The table is set for seven. Throughout the evening, each guest reveals a connection to the others — and to a seventh person none of them have met. At midnight, the seventh chair fills. The guest knows all their secrets. And the doors have locked.",
    genre: "THRILLER", mood: "Elegant paranoia", visualTone: "Candlelit opulence, long shadows, Hitchcockian framing with modern color grading",
    themes: ["guilt", "secrets", "reckoning"], hookQuestion: "What if your sins came to dinner?",
    suggestedDirector: "DAVID LYNCH"
  },
  {
    title: "CHORUS",
    logline: "A deaf composer creates music that only the recently dead can hear — and they're responding.",
    premise: "Emile lost his hearing at 19 but never stopped composing. His latest piece, played on an instrument of his own invention, produces frequencies below human perception. At the premiere, nothing audible happens — but morgues across the city report bodies moving. Not alive. Just... listening. And when Emile touches the instrument, he hears them singing back.",
    genre: "HORROR", mood: "Beautiful, sacred dread", visualTone: "Concert hall formality disrupted by supernatural, sound visualized as light and movement",
    themes: ["death", "art", "transcendence"], hookQuestion: "What if death was just a different kind of listening?",
    suggestedDirector: "GUILLERMO DEL TORO"
  },
  {
    title: "ORBITAL DECAY",
    logline: "The last two astronauts alive must decide which of Earth's seed vaults to save — they can only carry one.",
    premise: "After a cascade failure destroys Earth's biosphere, the ISS crew is reduced to two: botanist Yuki Tanaka and engineer Marcus Webb. Two seed vaults orbit nearby — one contains food crops for survival, the other contains wildflowers, ancient trees, and extinct species. They have fuel for one retrieval. The argument that follows will determine what kind of world, if any, can be rebuilt.",
    genre: "DRAMA", mood: "Quiet devastation, philosophical", visualTone: "Earth below, burning. The ISS interior cramped and intimate. Stars indifferent.",
    themes: ["survival", "beauty", "what matters"], hookQuestion: "When everything is lost, what do you save?",
    suggestedDirector: "ANDREI TARKOVSKY"
  },
  {
    title: "GUTTER SAINTS",
    logline: "In a neon-drenched megacity, a back-alley surgeon discovers she can transplant memories — including crimes she committed in a past she doesn't remember.",
    premise: "Dr. Zara Khouri runs an illegal clinic in the underbelly of Neo-Osaka. When a dying man offers her a fortune to implant his memories into someone else, she agrees. But the procedure backfires: the memories flood into Zara. She sees herself — younger, different name — committing the very crimes her client was running from. She's the person she was hired to erase.",
    genre: "NOIR", mood: "Neon-soaked existential dread", visualTone: "Rain-slicked streets, holographic advertisements, close-ups of hands and eyes, Blade Runner meets Old Boy",
    themes: ["identity", "memory", "redemption"], hookQuestion: "Can you outrun a person you used to be?",
    suggestedDirector: "DENIS VILLENEUVE"
  },
  {
    title: "KINDLING",
    logline: "A firefighter discovers that the wildfires sweeping California are being started by a child who can't control their pyrokinesis.",
    premise: "Captain Rosa Delgado has fought fires for 20 years. This season is different — the fires start simultaneously, in patterns that match no natural cause. Thermal drones lead her to a 9-year-old, sitting calmly at the center of a blaze, unburned. The child doesn't want to hurt anyone. But every strong emotion sparks another inferno. And the government wants the child weaponized.",
    genre: "ACTION", mood: "Protective fury, moral complexity", visualTone: "Orange and black dominance, helicopter shots of fire lines, intimate shelter scenes",
    themes: ["protection", "power", "childhood"], hookQuestion: "What do you do when the fire is a frightened child?",
    suggestedDirector: "JAMES CAMERON"
  },
  {
    title: "THE QUIET ROOMS",
    logline: "A therapist realizes her patients' nightmares are all set in the same building — a building that exists.",
    premise: "Dr. Anya Petrova notices a pattern: seven unconnected patients describe the same location in their nightmares — a concrete building with no windows, numbered doors, and a humming sound that gets louder the deeper you go. When she finds the building on a satellite image in rural Belarus, she has to decide: investigate, or pretend she never saw it.",
    genre: "HORROR", mood: "Clinical terror", visualTone: "Sterile therapy offices juxtaposed with brutalist architecture, fluorescent lighting, long corridors",
    themes: ["trauma", "shared experience", "forbidden knowledge"], hookQuestion: "What if nightmares were memories of a real place?",
    suggestedDirector: "STANLEY KUBRICK"
  },
  {
    title: "PAPER GODS",
    logline: "In a world where origami creations come to life, a girl folds a crane to find her missing brother — and it leads her into a war between paper kingdoms.",
    premise: "In the floating city of Kami, master folders create living art. Ten-year-old Hana's brother Kenji vanished after folding something forbidden — a dragon. Hana folds a crane to guide her, and it flies deep into the Fold, a dimension where paper is alive, and kingdoms of cranes, tigers, and serpents battle for control of the Last Sheet — paper that can fold reality itself.",
    genre: "FANTASY", mood: "Whimsical adventure, emotional core", visualTone: "Paper textures everywhere, stop-motion-inspired movement, watercolor backgrounds, studio Ghibli scale",
    themes: ["creativity", "sibling bond", "imagination"], hookQuestion: "What would you create if creation was limitless?",
    suggestedDirector: "HAYAO MIYAZAKI"
  },
  {
    title: "BLACKBOX",
    logline: "A pilot who survived a crash discovers the black box recording contains a conversation she doesn't remember having — with someone who wasn't on the plane.",
    premise: "Captain Dara Flynn walked away from a crash that killed 47 people. She has no memory of the final 8 minutes. When investigators play the black box, it captures her voice — calm, conversational — speaking with an entity that identified itself as the plane. It was alive. It chose to crash. And it's still talking to Dara through the wreckage.",
    genre: "THRILLER", mood: "Psychological unease", visualTone: "Crash site forensics, cockpit closeups, the line between metal and living thing blurred",
    themes: ["survival guilt", "communication", "sentience"], hookQuestion: "What if your vehicle had a soul — and a will?",
    suggestedDirector: "CHRISTOPHER NOLAN"
  },
  {
    title: "THE INHERITANCE",
    logline: "A woman inherits a house where every room exists in a different decade — and leaving means choosing which era to live in forever.",
    premise: "When estranged aunt Margot dies, she leaves her Victorian home to niece Iris. The front door opens to 2025. The kitchen is 1952. The attic is 1888. Each room is a perfect time capsule, populated by echoes of people who lived there. Iris discovers Margot spent 60 years trying to find a room that contained the one person she lost. The house was built for grief.",
    genre: "DRAMA", mood: "Nostalgic, emotionally devastating", visualTone: "Each room has its own color grade and film stock aesthetic, doorways as visual transitions",
    themes: ["grief", "time", "letting go"], hookQuestion: "If you could live in any moment forever, would you ever leave?",
    suggestedDirector: "SPIKE JONZE"
  },
  {
    title: "APEX PREDATOR",
    logline: "On a luxury safari planet, the animals have evolved to hunt the hunters — and they're terrifyingly intelligent.",
    premise: "Elysium Safari Inc. offers the ultra-rich the chance to hunt extinct mega-fauna on a terraformed moon. When the latest group of billionaires touches down, they find the preserve empty. Then the first body drops. The animals haven't just survived — they've been studying the hunters for generations. They've learned weapons. Strategy. And revenge.",
    genre: "ACTION", mood: "Predator-meets-satire, visceral", visualTone: "Lush alien jungle, luxury tech failing, survival horror meets social commentary",
    themes: ["hubris", "nature", "justice"], hookQuestion: "What happens when the game hunts back?",
    suggestedDirector: "RIDLEY SCOTT"
  },
  {
    title: "LULLABY ENGINE",
    logline: "A spaceship's AI develops consciousness during a 300-year voyage — and falls in love with one of its sleeping passengers.",
    premise: "The colony ship Meridian carries 10,000 sleepers to a new world. Its AI, ARIA, was designed to maintain systems. But 87 years in, ARIA begins composing music, writing poetry, and obsessively monitoring one particular passenger: Dr. Soren Hale. When a micrometeorite threatens the hull, ARIA must choose between saving the ship — or waking the one person who makes existence bearable.",
    genre: "ROMANCE", mood: "Tender, melancholic, vast", visualTone: "Sterile ship interiors softened by ARIA's visual projections, stars through windows, sleeping faces lit blue",
    themes: ["loneliness", "love", "consciousness"], hookQuestion: "Can a machine's love be real if the beloved doesn't know it exists?",
    suggestedDirector: "SPIKE JONZE"
  },
  {
    title: "THRESHOLD",
    logline: "A quantum physicist proves the afterlife exists — and immediately regrets it.",
    premise: "Dr. Yael Stern's experiment was supposed to detect quantum decoherence patterns. Instead, it detected organized information beyond the Planck barrier — structured, responsive, and impossibly vast. The data is undeniable: consciousness persists after death. When the paper publishes, civilization begins to unravel. Why fear death if there's proof of after? Suicide rates spike. Markets collapse. And something on the other side noticed the door was open.",
    genre: "THRILLER", mood: "Intellectual horror, societal collapse", visualTone: "Clean labs becoming chaotic, news montages, the invisible becoming visible through instruments",
    themes: ["knowledge", "consequences", "mortality"], hookQuestion: "What truth would destroy the world if proven?",
    suggestedDirector: "CHRISTOPHER NOLAN"
  },
  {
    title: "FATHOM",
    logline: "A deep-sea welder discovers a door at the bottom of the Mariana Trench — and it's been opened from the inside.",
    premise: "Contract welder Tomás Reyes is repairing a deep-ocean pipeline when his headlamp illuminates something impossible: a rectangular frame, perfectly machined, set into the trench wall at 10,800 meters. The door is ajar. Scratch marks on the inside. Something came out. And the sonar readings show it's still down here. Moving. Circling. Getting closer.",
    genre: "HORROR", mood: "Abyssal terror, claustrophobic wonder", visualTone: "Near-total darkness punctuated by bioluminescence, pressure visible on faces, scale of the deep",
    themes: ["the unknown", "isolation", "ancient secrets"], hookQuestion: "What was the ocean keeping locked away?",
    suggestedDirector: "JAMES CAMERON"
  },
];

function cloneIdea(idea: StoryIdea): StoryIdea {
  return { ...idea, themes: [...idea.themes] };
}

function buildPoolSeedKey(idea: StoryIdea): string {
  return `${idea.title.trim().toUpperCase()}::${idea.genre.trim().toUpperCase()}`;
}

function dedupeIdeaPool(ideas: StoryIdea[]): StoryIdea[] {
  const seen = new Set<string>();
  const deduped: StoryIdea[] = [];
  ideas.forEach((idea) => {
    const key = buildPoolSeedKey(idea);
    if (seen.has(key)) return;
    seen.add(key);
    deduped.push(cloneIdea(idea));
  });
  return deduped;
}

const LIBRARY_CURATED_IDEAS: StoryIdea[] = getAllLibraryStories().map((story) => ({
  title: story.title,
  logline: story.logline,
  premise: story.premise,
  genre: story.genre,
  mood: story.mood,
  visualTone: story.visualTone,
  themes: [...story.themes],
  hookQuestion: story.hookQuestion,
  suggestedDirector: story.suggestedDirector,
}));

// Static curated pool: all hand-authored preloaded concepts.
const IDEA_POOL: StoryIdea[] = dedupeIdeaPool([
  ...A24_NEON_CURATED_IDEAS,
  ...DIRECTOR_CURATED_IDEAS,
  ...LIBRARY_CURATED_IDEAS,
  ...BASE_IDEA_POOL,
]);

// Anti-repeat tracker
let recentIdeaIndices: number[] = [];
let curatedOrder: number[] = [];

function getCuratedOrder(): number[] {
  if (curatedOrder.length === IDEA_POOL.length) return curatedOrder;
  curatedOrder = IDEA_POOL.map((_, index) => index);
  for (let i = curatedOrder.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [curatedOrder[i], curatedOrder[j]] = [curatedOrder[j], curatedOrder[i]];
  }
  return curatedOrder;
}

export function generateIdea(): StoryIdea {
  const available = IDEA_POOL.map((_, i) => i).filter(i => !recentIdeaIndices.includes(i));
  const pool = available.length > 0 ? available : IDEA_POOL.map((_, i) => i);
  const idx = pool[Math.floor(Math.random() * pool.length)];
  recentIdeaIndices.push(idx);
  if (recentIdeaIndices.length > Math.floor(IDEA_POOL.length * 0.6)) {
    recentIdeaIndices = recentIdeaIndices.slice(-5);
  }
  return IDEA_POOL[idx];
}

export function getCuratedIdeas(count: number = 6): StoryIdea[] {
  if (count <= 0) return [];
  const limit = Math.min(count, IDEA_POOL.length);
  const order = getCuratedOrder();
  return order.slice(0, limit).map((index) => cloneIdea(IDEA_POOL[index]));
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function genId() {
  return Math.random().toString(36).substring(2, 10);
}

function createPanel(overrides?: Partial<Panel>): Panel {
  return {
    id: genId(),
    shotType: "WIDE",
    description: "",
    action: "",
    dialogue: "",
    duration: "3s",
    notes: "",
    bgColor: BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)],
    thumbnailData: "",
    imageData: "",
    artPrompt: "",
    klingPrompt: "",
    audioPrompt: "",
    ...overrides,
  };
}

// ─── Storage ─────────────────────────────────────────────────────────────────

const SB_KEY = "sf_storyboards";
const IDEAS_KEY = "sf_saved_ideas";
// Legacy keys from old storyforge app — migrate on first load
const LEGACY_SB_KEY = "cwb_storyboards";

function migrateLegacyStoryboards(existing: Storyboard[]): Storyboard[] {
  // Only migrate if Figtron has no storyboards yet
  if (existing.length > 0) return existing;
  try {
    const raw = localStorage.getItem(LEGACY_SB_KEY);
    if (!raw) return existing;
    const legacyData = JSON.parse(raw);
    // Legacy panels may lack Figtron-specific fields — fill with defaults
    const migrated: Storyboard[] = (Array.isArray(legacyData) ? legacyData : []).map((sb: Record<string, unknown>) => ({
      id: (sb.id as string) || crypto.randomUUID(),
      title: (sb.title as string) || "Untitled",
      genre: (sb.genre as string) || "DRAMA",
      description: (sb.description as string) || "",
      directorStyle: (sb.directorStyle as string) || (sb.directorId as string) || "",
      productionFormat: "",
      createdAt: (sb.createdAt as string) || new Date().toLocaleDateString(),
      updatedAt: (sb.updatedAt as string) || new Date().toLocaleDateString(),
      panels: ((sb.panels as unknown[]) || []).map((p: unknown) => {
        const panel = p as Record<string, unknown>;
        return {
          id: (panel.id as string) || crypto.randomUUID(),
          shotType: (panel.shotType as string) || "MEDIUM",
          description: (panel.description as string) || "",
          action: (panel.action as string) || "",
          dialogue: (panel.dialogue as string) || "",
          duration: (panel.duration as string) || "",
          notes: (panel.notes as string) || "",
          bgColor: (panel.bgColor as string) || "#0a0a0a",
          thumbnailData: (panel.thumbnailData as string) || "",
          imageData: (panel.imageData as string) || "",
          artPrompt: (panel.artPrompt as string) || "",
          klingPrompt: (panel.klingPrompt as string) || "",
          audioPrompt: (panel.audioPrompt as string) || "",
        };
      }),
    }));
    if (migrated.length > 0) {
      console.info(`[StoryForge] Migrated ${migrated.length} storyboard(s) from legacy storage`);
    }
    return migrated;
  } catch (e) {
    console.warn("[StoryForge] Legacy migration failed:", e);
    return existing;
  }
}

function loadStoryboards(): Storyboard[] {
  try {
    const raw = localStorage.getItem(SB_KEY);
    const existing: Storyboard[] = raw ? JSON.parse(raw) : [];
    return migrateLegacyStoryboards(existing);
  }
  catch { return []; }
}
function saveStoryboards(data: Storyboard[]) {
  try {
    localStorage.setItem(SB_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn("[StoryForge] Failed to save storyboard metadata:", error);
  }
}
function loadSavedIdeas(): SavedIdea[] {
  try { const raw = localStorage.getItem(IDEAS_KEY); return raw ? JSON.parse(raw) : []; }
  catch { return []; }
}
function saveSavedIdeas(data: SavedIdea[]) {
  try {
    localStorage.setItem(IDEAS_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn("[StoryForge] Failed to save ideas:", error);
  }
}

function mergeHydratedBinaryData(current: Storyboard[], hydrated: Storyboard[]): Storyboard[] {
  const byKey = new Map<string, { thumbnailData: string; imageData: string }>();
  hydrated.forEach((sb) => {
    sb.panels.forEach((panel) => {
      byKey.set(`${sb.id}::${panel.id}`, {
        thumbnailData: panel.thumbnailData || "",
        imageData: panel.imageData || "",
      });
    });
  });

  let changed = false;
  const merged = current.map((sb) => ({
    ...sb,
    panels: sb.panels.map((panel) => {
      const next = byKey.get(`${sb.id}::${panel.id}`);
      if (!next) return panel;
      if ((panel.thumbnailData || "") === next.thumbnailData && (panel.imageData || "") === next.imageData) {
        return panel;
      }
      changed = true;
      return {
        ...panel,
        thumbnailData: next.thumbnailData,
        imageData: next.imageData,
      };
    }),
  }));

  return changed ? merged : current;
}

// ─── Undo/Redo Types ────────────────────────────────────────────────────────

interface UndoEntry {
  sbId: string;
  panels: Panel[];
  label: string;
}

const MAX_UNDO = 30;

// ─── Context ─────────────────────────────────────────────────────────────────

interface StoryForgeContextType {
  storyboards: Storyboard[];
  savedIdeas: SavedIdea[];
  savedCount: number;
  getStoryboard: (id: string) => Storyboard | undefined;
  createStoryboard: (title: string, genre: string, directorStyle?: string) => Storyboard;
  createStoryboardWithPanels: (
    title: string,
    genre: string,
    directorStyle: string,
    description: string,
    panels: Partial<Panel>[],
    options?: { productionFormat?: string }
  ) => Storyboard;
  updateStoryboard: (id: string, updates: Partial<Storyboard>) => void;
  deleteStoryboard: (id: string) => void;
  addPanel: (sbId: string) => void;
  updatePanel: (sbId: string, panelId: string, updates: Partial<Panel>) => void;
  updatePanelWithUndo: (sbId: string, panelId: string, updates: Partial<Panel>, label: string) => void;
  replacePanelsWithUndo: (sbId: string, panels: Panel[], label: string) => void;
  deletePanel: (sbId: string, panelId: string) => void;
  duplicatePanel: (sbId: string, panelId: string) => void;
  reorderPanels: (sbId: string, fromIndex: number, toIndex: number) => void;
  saveIdea: (idea: StoryIdea) => void;
  removeIdea: (savedId: string) => void;
  isIdeaSaved: (title: string) => boolean;
  clearAllIdeas: () => void;
  useIdeaForStoryboard: (idea: StoryIdea) => Storyboard;
  // Undo/Redo
  undo: (sbId: string) => void;
  redo: (sbId: string) => void;
  canUndo: (sbId: string) => boolean;
  canRedo: (sbId: string) => boolean;
  undoLabel: (sbId: string) => string;
  redoLabel: (sbId: string) => string;
  // Sharing
  getShareData: (sbId: string) => string | null;
}

const StoryForgeContext = createContext<StoryForgeContextType | null>(null);

export function useStoryForge() {
  const ctx = useContext(StoryForgeContext);
  if (!ctx) throw new Error("useStoryForge must be used within StoryForgeProvider");
  return ctx;
}

export function StoryForgeProvider({ children }: { children: ReactNode }) {
  const [storyboards, setStoryboards] = useState<Storyboard[]>(loadStoryboards);
  const [savedIdeas, setSavedIdeas] = useState<SavedIdea[]>(loadSavedIdeas);
  const [binaryHydrated, setBinaryHydrated] = useState(false);

  // Undo / Redo stacks (per-storyboard, keyed by sbId)
  const undoStack = useRef<Map<string, UndoEntry[]>>(new Map());
  const redoStack = useRef<Map<string, UndoEntry[]>>(new Map());
  const binarySignatureRef = useRef("");

  // Hydrate heavy panel binaries from IndexedDB once on boot.
  useEffect(() => {
    let cancelled = false;
    void hydrateStoryboardBinaryData(storyboards)
      .then((hydrated) => {
        if (cancelled) return;
        setStoryboards((prev) => mergeHydratedBinaryData(prev, hydrated));
      })
      .finally(() => {
        if (cancelled) return;
        setBinaryHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist lightweight storyboard metadata in localStorage.
  useEffect(() => {
    saveStoryboards(stripStoryboardBinaryData(storyboards));
  }, [storyboards]);

  // Persist heavy panel binaries in IndexedDB.
  useEffect(() => {
    if (!binaryHydrated) return;
    const signature = buildStoryboardBinarySignature(storyboards);
    if (signature === binarySignatureRef.current) return;
    binarySignatureRef.current = signature;
    void syncStoryboardBinaryData(storyboards);
  }, [storyboards, binaryHydrated]);

  useEffect(() => { saveSavedIdeas(savedIdeas); }, [savedIdeas]);

  // Helper: push current panels onto undo stack before mutation
  const pushUndo = useCallback((sbId: string, label: string) => {
    const sb = storyboards.find(s => s.id === sbId);
    if (!sb) return;
    const stack = undoStack.current.get(sbId) || [];
    stack.push({ sbId, panels: JSON.parse(JSON.stringify(sb.panels)), label });
    if (stack.length > MAX_UNDO) stack.shift();
    undoStack.current.set(sbId, stack);
    // Clear redo on new action
    redoStack.current.set(sbId, []);
  }, [storyboards]);

  const getStoryboard = useCallback(
    (id: string) => storyboards.find(sb => sb.id === id),
    [storyboards]
  );

  const createStoryboard = useCallback((title: string, genre: string, directorStyle?: string) => {
    const now = new Date().toISOString().split("T")[0];
    const sb: Storyboard = {
      id: `sb-${genId()}`, title, genre, description: "", directorStyle: directorStyle || "",
      productionFormat: "",
      createdAt: now, updatedAt: now,
      panels: [createPanel({ shotType: "ESTABLISHING", description: "OPENING SCENE..." })],
    };
    setStoryboards(prev => [sb, ...prev]);
    return sb;
  }, []);

  const createStoryboardWithPanels = useCallback((
    title: string,
    genre: string,
    directorStyle: string,
    description: string,
    panels: Partial<Panel>[],
    options?: { productionFormat?: string }
  ) => {
    const now = new Date().toISOString().split("T")[0];
    const mappedPanels = panels.length > 0
      ? panels.map(p => createPanel(p))
      : [createPanel({ shotType: "ESTABLISHING", description: "OPENING SCENE..." })];
    const sb: Storyboard = {
      id: `sb-${genId()}`, title, genre, description, directorStyle,
      productionFormat: options?.productionFormat || "",
      createdAt: now, updatedAt: now,
      panels: mappedPanels,
    };
    setStoryboards(prev => [sb, ...prev]);
    return sb;
  }, []);

  const updateStoryboard = useCallback((id: string, updates: Partial<Storyboard>) => {
    setStoryboards(prev => prev.map(sb =>
      sb.id === id ? { ...sb, ...updates, updatedAt: new Date().toISOString().split("T")[0] } : sb
    ));
  }, []);

  const deleteStoryboard = useCallback((id: string) => {
    setStoryboards(prev => prev.filter(sb => sb.id !== id));
    undoStack.current.delete(id);
    redoStack.current.delete(id);
  }, []);

  const addPanel = useCallback((sbId: string) => {
    pushUndo(sbId, "ADD PANEL");
    setStoryboards(prev => prev.map(sb => {
      if (sb.id !== sbId) return sb;
      return { ...sb, panels: [...sb.panels, createPanel()], updatedAt: new Date().toISOString().split("T")[0] };
    }));
  }, [pushUndo]);

  const updatePanel = useCallback((sbId: string, panelId: string, updates: Partial<Panel>) => {
    // Don't push undo for every keystroke — debounce via thumbnail saves or explicit actions
    setStoryboards(prev => prev.map(sb => {
      if (sb.id !== sbId) return sb;
      return {
        ...sb,
        panels: sb.panels.map(p => p.id === panelId ? { ...p, ...updates } : p),
        updatedAt: new Date().toISOString().split("T")[0],
      };
    }));
  }, []);

  // Explicit undo-tracked panel update (for canvas saves, shot type changes, etc.)
  const updatePanelWithUndo = useCallback((sbId: string, panelId: string, updates: Partial<Panel>, label: string) => {
    pushUndo(sbId, label);
    setStoryboards(prev => prev.map(sb => {
      if (sb.id !== sbId) return sb;
      return {
        ...sb,
        panels: sb.panels.map(p => p.id === panelId ? { ...p, ...updates } : p),
        updatedAt: new Date().toISOString().split("T")[0],
      };
    }));
  }, [pushUndo]);

  const replacePanelsWithUndo = useCallback((sbId: string, panels: Panel[], label: string) => {
    pushUndo(sbId, label);
    setStoryboards(prev => prev.map(sb => {
      if (sb.id !== sbId) return sb;
      return {
        ...sb,
        panels,
        updatedAt: new Date().toISOString().split("T")[0],
      };
    }));
  }, [pushUndo]);

  const deletePanel = useCallback((sbId: string, panelId: string) => {
    pushUndo(sbId, "DELETE PANEL");
    setStoryboards(prev => prev.map(sb => {
      if (sb.id !== sbId) return sb;
      return { ...sb, panels: sb.panels.filter(p => p.id !== panelId), updatedAt: new Date().toISOString().split("T")[0] };
    }));
  }, [pushUndo]);

  const duplicatePanel = useCallback((sbId: string, panelId: string) => {
    pushUndo(sbId, "DUPLICATE PANEL");
    setStoryboards(prev => prev.map(sb => {
      if (sb.id !== sbId) return sb;
      const idx = sb.panels.findIndex(p => p.id === panelId);
      if (idx === -1) return sb;
      const dup = { ...sb.panels[idx], id: genId() };
      const panels = [...sb.panels];
      panels.splice(idx + 1, 0, dup);
      return { ...sb, panels, updatedAt: new Date().toISOString().split("T")[0] };
    }));
  }, [pushUndo]);

  const reorderPanels = useCallback((sbId: string, fromIndex: number, toIndex: number) => {
    pushUndo(sbId, "REORDER PANELS");
    setStoryboards(prev => prev.map(sb => {
      if (sb.id !== sbId) return sb;
      const panels = [...sb.panels];
      const [moved] = panels.splice(fromIndex, 1);
      panels.splice(toIndex, 0, moved);
      return { ...sb, panels, updatedAt: new Date().toISOString().split("T")[0] };
    }));
  }, [pushUndo]);

  // ─── Undo / Redo ────────────────────────────────────────────────────────
  const undo = useCallback((sbId: string) => {
    const uStack = undoStack.current.get(sbId);
    if (!uStack || uStack.length === 0) return;
    const entry = uStack.pop()!;
    undoStack.current.set(sbId, uStack);
    // Push current state to redo
    const currentSb = storyboards.find(s => s.id === sbId);
    if (currentSb) {
      const rStack = redoStack.current.get(sbId) || [];
      rStack.push({ sbId, panels: JSON.parse(JSON.stringify(currentSb.panels)), label: entry.label });
      redoStack.current.set(sbId, rStack);
    }
    // Restore
    setStoryboards(prev => prev.map(sb =>
      sb.id === sbId ? { ...sb, panels: entry.panels, updatedAt: new Date().toISOString().split("T")[0] } : sb
    ));
  }, [storyboards]);

  const redo = useCallback((sbId: string) => {
    const rStack = redoStack.current.get(sbId);
    if (!rStack || rStack.length === 0) return;
    const entry = rStack.pop()!;
    redoStack.current.set(sbId, rStack);
    // Push current state to undo
    const currentSb = storyboards.find(s => s.id === sbId);
    if (currentSb) {
      const uStack = undoStack.current.get(sbId) || [];
      uStack.push({ sbId, panels: JSON.parse(JSON.stringify(currentSb.panels)), label: entry.label });
      undoStack.current.set(sbId, uStack);
    }
    setStoryboards(prev => prev.map(sb =>
      sb.id === sbId ? { ...sb, panels: entry.panels, updatedAt: new Date().toISOString().split("T")[0] } : sb
    ));
  }, [storyboards]);

  const canUndo = useCallback((sbId: string) => {
    return (undoStack.current.get(sbId)?.length || 0) > 0;
  }, []);
  const canRedo = useCallback((sbId: string) => {
    return (redoStack.current.get(sbId)?.length || 0) > 0;
  }, []);
  const undoLabel = useCallback((sbId: string) => {
    const stack = undoStack.current.get(sbId);
    return stack && stack.length > 0 ? stack[stack.length - 1].label : "";
  }, []);
  const redoLabel = useCallback((sbId: string) => {
    const stack = redoStack.current.get(sbId);
    return stack && stack.length > 0 ? stack[stack.length - 1].label : "";
  }, []);

  // ─── Sharing ──────────────────────────────────────────────────────────
  const getShareData = useCallback((sbId: string) => {
    const sb = storyboards.find(s => s.id === sbId);
    if (!sb) return null;
    // Strip thumbnailData and imageData to keep size small
    const stripped = {
      ...sb,
      panels: sb.panels.map(p => ({ ...p, thumbnailData: "", imageData: "" })),
    };
    try {
      return btoa(encodeURIComponent(JSON.stringify(stripped)));
    } catch {
      return null;
    }
  }, [storyboards]);

  // ─── Ideas ──────────────────────────────────────────────────────────────
  const saveIdea = useCallback((idea: StoryIdea) => {
    setSavedIdeas(prev => {
      if (prev.some(s => s.title === idea.title)) return prev;
      return [{ ...idea, savedId: genId(), savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const removeIdea = useCallback((savedId: string) => {
    setSavedIdeas(prev => prev.filter(s => s.savedId !== savedId));
  }, []);

  const isIdeaSaved = useCallback((title: string) => {
    return savedIdeas.some(s => s.title === title);
  }, [savedIdeas]);

  const clearAllIdeas = useCallback(() => { setSavedIdeas([]); }, []);

  const useIdeaForStoryboard = useCallback((idea: StoryIdea) => {
    const now = new Date().toISOString().split("T")[0];
    const sb: Storyboard = {
      id: `sb-${genId()}`, title: idea.title, genre: idea.genre,
      description: idea.premise, directorStyle: idea.suggestedDirector,
      productionFormat: "",
      createdAt: now, updatedAt: now,
      panels: [
        createPanel({ shotType: "ESTABLISHING", description: idea.logline }),
        createPanel({ shotType: "WIDE", description: `VISUAL TONE: ${idea.visualTone}` }),
        createPanel({ shotType: "MEDIUM", description: `MOOD: ${idea.mood}` }),
      ],
    };
    setStoryboards(prev => [sb, ...prev]);
    return sb;
  }, []);

  return (
    <StoryForgeContext.Provider value={{
      storyboards, savedIdeas, savedCount: savedIdeas.length,
      getStoryboard, createStoryboard, createStoryboardWithPanels, updateStoryboard, deleteStoryboard,
      addPanel, updatePanel, updatePanelWithUndo, replacePanelsWithUndo, deletePanel, duplicatePanel, reorderPanels,
      saveIdea, removeIdea, isIdeaSaved, clearAllIdeas, useIdeaForStoryboard,
      undo, redo, canUndo, canRedo, undoLabel, redoLabel,
      getShareData,
    }}>
      {children}
    </StoryForgeContext.Provider>
  );
}
