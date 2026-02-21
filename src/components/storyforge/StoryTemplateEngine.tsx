// ─── Story Template Engine ───────────────────────────────────────────────────
// Procedural generation of story seeds from combinatorial templates.
// Produces unique stories by combining: setting × conflict × twist × tone.
// All 12 directors are distributed evenly. Seeded RNG for deterministic output.
// This engine can generate 500+ unique story seeds on demand.

import type { LibraryStory } from "./StoryLibraryData";

// ─── Seeded RNG ──────────────────────────────────────────────────────────────
function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ─── Template Pools ──────────────────────────────────────────────────────────

const SETTINGS = [
  { id: "space_station", label: "a decommissioned space station", genre: "SCI-FI", tone: "Cold blue isolation, vast empty corridors" },
  { id: "underwater_city", label: "a deep-sea research colony", genre: "SCI-FI", tone: "Bioluminescent darkness, pressure-sealed chambers" },
  { id: "desert_outpost", label: "a desert outpost at the edge of civilization", genre: "THRILLER", tone: "Blinding sun, sand-scoured architecture, mirage heat" },
  { id: "abandoned_mall", label: "an abandoned shopping mall taken over by nature", genre: "HORROR", tone: "Overgrown escalators, shattered skylights, feral beauty" },
  { id: "floating_market", label: "a floating market above the clouds", genre: "FANTASY", tone: "Golden sunlight through cloud cover, wind-worn structures" },
  { id: "arctic_lab", label: "an isolated Arctic research laboratory", genre: "THRILLER", tone: "White-out conditions, ice-coated machinery, cabin fever lighting" },
  { id: "dream_library", label: "a library that exists only in dreams", genre: "FANTASY", tone: "Impossible architecture, books that breathe, warm amber glow" },
  { id: "megacity_underclass", label: "the underground levels of a megacity", genre: "SCI-FI", tone: "Neon-lit tunnels, dripping infrastructure, class stratification" },
  { id: "moving_train", label: "a train that never stops", genre: "MYSTERY", tone: "Compartmentalized lives, motion blur, claustrophobic elegance" },
  { id: "hospital_wing", label: "a hospital wing that doesn't appear on any floor plan", genre: "HORROR", tone: "Fluorescent flicker, antiseptic dread, liminal corridors" },
  { id: "island_commune", label: "a remote island commune", genre: "DRAMA", tone: "Pastoral beauty hiding communal tension, golden hour warmth" },
  { id: "virtual_world", label: "a virtual reality world that's becoming more real than reality", genre: "SCI-FI", tone: "Glitch aesthetics, oversaturated beauty, digital decay" },
  { id: "old_theater", label: "an abandoned theater where performances continue without actors", genre: "HORROR", tone: "Dusty red velvet, phantom spotlights, ghostly acoustics" },
  { id: "border_town", label: "a town that exists on the border between two countries at war", genre: "DRAMA", tone: "Divided streets, checkpoint tension, dual-language signage" },
  { id: "treehouse_city", label: "a civilization built entirely in ancient trees", genre: "FANTASY", tone: "Dappled sunlight, rope bridges, living architecture, Ghibli green" },
  { id: "prison_planet", label: "a prison planet where the guards have left", genre: "SCI-FI", tone: "Self-governed chaos, makeshift civilization, survival ethics" },
  { id: "last_bookstore", label: "the last physical bookstore on Earth", genre: "DRAMA", tone: "Warm wood, aging paper, the smell of knowledge dying slowly" },
  { id: "volcano_forge", label: "a forge built inside a dormant volcano", genre: "FANTASY", tone: "Ember-lit chambers, volcanic glass, heat distortion" },
  { id: "mirror_house", label: "a house where every surface is reflective", genre: "HORROR", tone: "Infinite reflections, identity fragmentation, cold glass" },
  { id: "rooftop_garden", label: "a secret rooftop garden above a dystopian city", genre: "DRAMA", tone: "Green oasis against grey skyline, stolen sunlight" },
];

const CHARACTERS = [
  { id: "cartographer", label: "a cartographer", trait: "who maps things that shouldn't be mapped" },
  { id: "translator", label: "a translator", trait: "who can translate emotions into language" },
  { id: "clockmaker", label: "a clockmaker", trait: "who has stopped aging" },
  { id: "chef", label: "a chef", trait: "who can taste memories in food" },
  { id: "archivist", label: "an archivist", trait: "who discovers their own future in the archives" },
  { id: "musician", label: "a musician", trait: "whose songs affect the weather" },
  { id: "doctor", label: "a doctor", trait: "who can see how people will die" },
  { id: "thief", label: "a reformed thief", trait: "hired to steal something that doesn't physically exist" },
  { id: "teacher", label: "a retired teacher", trait: "who discovers their students have been erased from history" },
  { id: "child", label: "a twelve-year-old", trait: "who remembers a life they haven't lived yet" },
  { id: "ai", label: "an AI", trait: "that has developed the ability to feel regret" },
  { id: "astronaut", label: "an astronaut", trait: "who returned from a mission that was never recorded" },
  { id: "photographer", label: "a photographer", trait: "whose photos show what will happen, not what did" },
  { id: "gardener", label: "a gardener", trait: "who can hear what plants are thinking" },
  { id: "detective", label: "a detective", trait: "who has forgotten they committed the crime they're investigating" },
];

const CONFLICTS = [
  { id: "disappearing", label: "the {setting} is slowly disappearing, one room at a time", theme: "impermanence" },
  { id: "identity", label: "everyone in the {setting} wakes up as someone else", theme: "identity" },
  { id: "time_loop", label: "time keeps rewinding to the same moment, but each loop changes one thing", theme: "repetition" },
  { id: "silence", label: "language has stopped working and communication requires finding a new way", theme: "communication" },
  { id: "memory_plague", label: "a plague is erasing memories in reverse chronological order", theme: "memory" },
  { id: "double", label: "perfect duplicates of every person begin appearing", theme: "authenticity" },
  { id: "gravity", label: "gravity begins to reverse but only for living things", theme: "grounding" },
  { id: "trust_erosion", label: "evidence emerges that one person among them has been lying about everything from the start", theme: "trust" },
  { id: "resource", label: "the only resource keeping everyone alive is running out and someone is hoarding it", theme: "scarcity" },
  { id: "signal", label: "a signal from an unknown source is changing everyone who hears it", theme: "transformation" },
  { id: "door", label: "a door appears that leads somewhere different for each person who opens it", theme: "desire" },
  { id: "aging", label: "time flows differently here — some age rapidly while others grow younger", theme: "mortality" },
];

const TWISTS = [
  { id: "was_dead", label: "the protagonist has been dead the entire time and everyone knew except them" },
  { id: "simulation", label: "the entire setting is a test designed for one person's evaluation" },
  { id: "child_dreaming", label: "it's all the dream of a child who doesn't want to wake up and face reality" },
  { id: "self_created", label: "the conflict was created by the protagonist as a test for everyone else" },
  { id: "art_piece", label: "the situation is actually a work of art being experienced by an audience they can't see" },
  { id: "time_traveler", label: "one person is from the future and caused the conflict to prevent something worse" },
  { id: "natural", label: "the 'supernatural' element has a mundane explanation that's more terrifying than the supernatural one" },
  { id: "loop_break", label: "the protagonist realizes they've been here before — hundreds of times — and this is the first time they've noticed" },
  { id: "compassion", label: "the antagonist's motive is revealed to be an act of desperate love" },
  { id: "no_twist", label: "there is no twist — the horror is that this is simply reality and always has been" },
];

const DIRECTORS = [
  "WES ANDERSON", "CHRISTOPHER NOLAN", "DENIS VILLENEUVE",
  "RIDLEY SCOTT", "DAVID LYNCH", "STANLEY KUBRICK",
  "ANDREI TARKOVSKY", "HAYAO MIYAZAKI", "GUILLERMO DEL TORO",
  "JAMES CAMERON", "SPIKE JONZE", "TERRENCE MALICK",
];

const INFLUENCE_TAGS = [
  "AKIRA", "BLACK_MIRROR", "HOLY_MOUNTAIN", "RICK_MORTY", "LYNCH",
  "KUBRICK", "CRONENBERG", "TARKOVSKY", "VILLENEUVE", "NOLAN",
  "A24", "NEON", "GHIBLI",
];

// ─── Generator ───────────────────────────────────────────────────────────────

export interface GeneratedSeed {
  story: LibraryStory;
  settingId: string;
  characterId: string;
  conflictId: string;
  twistId: string;
}

export function generateStorySeeds(count: number, seed: number = 42): GeneratedSeed[] {
  const rng = seededRng(seed);
  const seeds: GeneratedSeed[] = [];
  const usedCombos = new Set<string>();

  const shuffledSettings = shuffle(SETTINGS, rng);
  const shuffledChars = shuffle(CHARACTERS, rng);
  const shuffledConflicts = shuffle(CONFLICTS, rng);
  const shuffledTwists = shuffle(TWISTS, rng);

  let attempts = 0;
  const maxAttempts = count * 10;

  while (seeds.length < count && attempts < maxAttempts) {
    attempts++;

    const setting = pick(shuffledSettings, rng);
    const character = pick(shuffledChars, rng);
    const conflict = pick(shuffledConflicts, rng);
    const twist = pick(shuffledTwists, rng);

    const comboKey = `${setting.id}-${character.id}-${conflict.id}`;
    if (usedCombos.has(comboKey)) continue;
    usedCombos.add(comboKey);

    const director = DIRECTORS[seeds.length % DIRECTORS.length];
    const conflictText = conflict.label.replace("{setting}", setting.label);

    const title = generateTitle(setting, character, conflict, rng);
    const logline = `In ${setting.label}, ${character.label} ${character.trait} must confront a crisis: ${conflictText}.`;

    const premise = [
      `The setting: ${setting.label}. The protagonist: ${character.label} ${character.trait}.`,
      `The crisis arrives without warning: ${conflictText}.`,
      `As ${character.label} navigates this impossible situation, the stakes escalate.`,
      `Nothing is what it seems — ${twist.label}.`,
      `The question isn't survival. It's whether the truth is worth the cost of finding it.`,
    ].join(" ");

    const themes = [conflict.theme, "survival", pick(["identity", "truth", "connection", "power", "loss", "hope", "fear"], rng)];
    const influences = [pick(INFLUENCE_TAGS, rng), pick(INFLUENCE_TAGS, rng)].filter((v, i, a) => a.indexOf(v) === i);
    const intensity = Math.floor(rng() * 4) + 1 as 1 | 2 | 3 | 4 | 5;

    const story: LibraryStory = {
      id: `gen-${seed}-${seeds.length}`,
      title: title.toUpperCase(),
      logline,
      premise,
      genre: setting.genre,
      mood: `${setting.tone.split(",")[0]}, ${conflict.theme}`,
      visualTone: setting.tone,
      themes,
      hookQuestion: `What if you were ${character.label} ${character.trait} and ${conflictText}?`,
      suggestedDirector: director,
      intensity,
      influences,
      subGenre: "PROCEDURAL SEED",
      collectionId: "generated",
    };

    seeds.push({ story, settingId: setting.id, characterId: character.id, conflictId: conflict.id, twistId: twist.id });
  }

  return seeds;
}

function generateTitle(
  setting: typeof SETTINGS[0],
  character: typeof CHARACTERS[0],
  conflict: typeof CONFLICTS[0],
  rng: () => number
): string {
  const patterns = [
    () => `THE ${pick(["LAST", "FIRST", "FINAL", "SILENT", "HIDDEN", "FORGOTTEN"], rng)} ${pick(["SIGNAL", "DOOR", "MAP", "ARCHIVE", "FREQUENCY", "THRESHOLD"], rng)}`,
    () => `${pick(["PROTOCOL", "STATION", "CHAMBER", "PASSAGE", "SEQUENCE"], rng)} ${Math.floor(rng() * 900 + 100)}`,
    () => `THE ${character.id.toUpperCase()}'S ${pick(["THEOREM", "LAMENT", "PARADOX", "INHERITANCE", "EQUATION"], rng)}`,
    () => `${pick(["BENEATH", "BEYOND", "BETWEEN", "BEFORE", "WITHIN"], rng)} THE ${pick(["SILENCE", "STATIC", "GLASS", "LIGHT", "DARK"], rng)}`,
    () => `THE ${conflict.theme.toUpperCase()} ${pick(["ENGINE", "PROTOCOL", "ARCHIVE", "FREQUENCY", "MACHINE"], rng)}`,
  ];
  return pick(patterns, rng)();
}

// ─── Presets ──────────────────────────────────────────────────────────────────

// Generate a fixed set with known seed for "INFINITE VAULT" display
let _cachedSeeds: GeneratedSeed[] | null = null;

export function getInfiniteVaultSeeds(count: number = 50): GeneratedSeed[] {
  if (_cachedSeeds && _cachedSeeds.length >= count) return _cachedSeeds.slice(0, count);
  _cachedSeeds = generateStorySeeds(count, 2026);
  return _cachedSeeds;
}

export function regenerateVault(seed?: number): GeneratedSeed[] {
  const s = seed ?? Math.floor(Math.random() * 100000);
  _cachedSeeds = generateStorySeeds(50, s);
  return _cachedSeeds;
}

export function getTotalPossibleCombinations(): number {
  return SETTINGS.length * CHARACTERS.length * CONFLICTS.length * TWISTS.length;
}
