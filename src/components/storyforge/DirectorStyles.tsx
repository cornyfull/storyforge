// ─── Director Style Database ─────────────────────────────────────────────────
// Rich director profiles used for AI idea generation lens and storyboard tone

export interface DirectorStyle {
  name: string;
  color: string;
  signature: string;
  visualTrademarks: string[];
  narrativeStyle: string;
  lensDescription: string;
  keyFilms: string[];
}

export const DIRECTOR_STYLE_DB: DirectorStyle[] = [
  {
    name: "WES ANDERSON",
    color: "#ffcc44",
    signature: "Symmetrical compositions, pastel palettes, deadpan humor",
    visualTrademarks: ["centered framing", "flat staging", "miniature diorama aesthetic", "title cards", "lateral tracking shots", "pastel color palettes"],
    narrativeStyle: "Whimsical melancholy with ensemble casts, nostalgic detail, and stories about found families and eccentric outcasts.",
    lensDescription: "Every frame is a meticulously composed diorama. Colors are muted pastels. Characters speak with flat affect masking deep emotion. The camera moves laterally. Symmetry is sacred. Miniatures and handmade details are everywhere.",
    keyFilms: ["The Grand Budapest Hotel", "Moonrise Kingdom", "The Royal Tenenbaums", "Fantastic Mr. Fox", "Asteroid City"],
  },
  {
    name: "CHRISTOPHER NOLAN",
    color: "#aaaaff",
    signature: "Non-linear timelines, practical effects, IMAX grandeur",
    visualTrademarks: ["nested timelines", "IMAX scale", "ticking clock tension", "practical stunts", "cold blue-grey palette", "Hans Zimmer drones"],
    narrativeStyle: "Puzzle-box structures exploring time, memory, and obsession. Cerebral blockbusters with emotional cores hidden beneath layers of complexity.",
    lensDescription: "Time is a weapon and a prison. Every scene carries the weight of a countdown. Scale is enormous — IMAX frames filled with real explosions and real stunts. The color palette runs cold: steel blues, concrete greys, deep blacks. Emotion is earned through structure, not sentiment.",
    keyFilms: ["Interstellar", "Inception", "Tenet", "The Dark Knight", "Memento", "Oppenheimer"],
  },
  {
    name: "DENIS VILLENEUVE",
    color: "#ffcc44",
    signature: "Atmospheric dread, vast scale, cerebral pacing",
    visualTrademarks: ["vast negative space", "fog and dust", "monolithic architecture", "desaturated earth tones", "slow reveals", "silence as tension"],
    narrativeStyle: "Patient, atmospheric storytelling that lets dread build through environment. Characters are dwarfed by impossible scale. Every revelation is earned through silence.",
    lensDescription: "The world is vast and indifferent. Architecture dwarfs humanity. Fog rolls across everything. Sound design does more work than dialogue. Colors are desaturated earth tones punctuated by a single accent. Pacing is glacial and hypnotic. Scale is overwhelming.",
    keyFilms: ["Blade Runner 2049", "Arrival", "Dune", "Sicario", "Enemy", "Prisoners"],
  },
  {
    name: "RIDLEY SCOTT",
    color: "#ff6644",
    signature: "Industrial grit, lived-in futures, atmospheric horror",
    visualTrademarks: ["steam and smoke", "industrial textures", "rain-soaked neon", "blue-collar space", "claustrophobic corridors", "backlit silhouettes"],
    narrativeStyle: "Worlds that feel used and real. Futures where technology is dirty, corporate, and dangerous. Characters are working-class heroes navigating systems designed to crush them.",
    lensDescription: "Everything is wet, industrial, and slightly broken. Corridors drip with condensation. Technology looks like it was maintained by overworked mechanics. Light cuts through steam and smoke. The future isn't clean — it's a factory floor. Characters are defined by their labor.",
    keyFilms: ["Alien", "Blade Runner", "Gladiator", "The Martian", "Black Hawk Down"],
  },
  {
    name: "DAVID LYNCH",
    color: "#ff00aa",
    signature: "Dream logic, uncanny dread, identity dissolution",
    visualTrademarks: ["red curtains", "flickering lights", "uncanny silence", "doppelgangers", "diner scenes", "industrial drone soundscapes", "ordinary spaces made wrong"],
    narrativeStyle: "Narratives that dissolve identity and fracture causality. The mundane becomes nightmarish through subtle wrongness. Dreams and reality are indistinguishable.",
    lensDescription: "Reality has a crack in it. Suburban normalcy hides cosmic wrongness. Lights flicker before something terrible. Faces are too still. Rooms are too quiet. The camera holds too long. Sound design drones with industrial menace. Identity is a hall of mirrors.",
    keyFilms: ["Mulholland Drive", "Twin Peaks", "Blue Velvet", "Eraserhead", "Lost Highway", "Inland Empire"],
  },
  {
    name: "STANLEY KUBRICK",
    color: "#ffffff",
    signature: "Cold precision, one-point perspective, human madness",
    visualTrademarks: ["one-point perspective", "symmetrical corridors", "cold lighting", "the Kubrick stare", "classical music against violence", "geometric compositions"],
    narrativeStyle: "Clinical dissection of human nature. Characters descend into madness within perfectly ordered environments. Every frame is mathematically composed. Emotion is observed, never solicited.",
    lensDescription: "The camera is God — cold, distant, observing with terrifying objectivity. Corridors converge to a vanishing point. Characters stare directly into the lens with unhinged intensity. Music is ironic — waltzes during violence, silence during beauty. Everything is clean, ordered, and deeply wrong.",
    keyFilms: ["2001: A Space Odyssey", "The Shining", "A Clockwork Orange", "Full Metal Jacket", "Eyes Wide Shut"],
  },
  {
    name: "ANDREI TARKOVSKY",
    color: "#66aaff",
    signature: "Spiritual sci-fi, memory, elemental poetry",
    visualTrademarks: ["long takes over water", "rain indoors", "decaying architecture", "natural light", "dreams within dreams", "levitation", "fire and water coexisting"],
    narrativeStyle: "Meditative explorations of memory, faith, and the human soul through landscapes that breathe. Time moves like water. Narrative is felt, not explained.",
    lensDescription: "The camera breathes with the Earth. Water drips through ceilings. Wind moves through abandoned rooms. Light is natural, grey, sacred. Shots hold for minutes, letting the viewer enter a meditative state. Architecture decays but retains spiritual weight. Time is a river, not a line.",
    keyFilms: ["Stalker", "Solaris", "Mirror", "Andrei Rublev", "Nostalghia", "The Sacrifice"],
  },
  {
    name: "HAYAO MIYAZAKI",
    color: "#44cc88",
    signature: "Hand-animated wonder, ecological themes, flight",
    visualTrademarks: ["lush hand-painted landscapes", "flying scenes", "detailed food", "quiet contemplation moments", "nature as character", "machines that breathe"],
    narrativeStyle: "Stories of young protagonists finding courage in worlds where nature has agency, technology is ambivalent, and evil is rarely absolute. Quiet moments of wonder between adventures.",
    lensDescription: "The wind is visible. Clouds are painted with individual brushstrokes. Characters pause to eat, to breathe, to look at something beautiful. Nature is alive and has opinions. Machines are organic, imperfect, lovingly detailed. Villains have reasons. Children are brave in quiet ways.",
    keyFilms: ["Spirited Away", "Princess Mononoke", "Nausicaa", "Howl's Moving Castle", "The Wind Rises", "My Neighbor Totoro"],
  },
  {
    name: "GUILLERMO DEL TORO",
    color: "#ff8844",
    signature: "Dark fairy tales, baroque horror beauty, monster empathy",
    visualTrademarks: ["amber and teal palette", "clockwork mechanisms", "monstrous beauty", "fairy tale architecture", "Catholic imagery", "rain and shadow"],
    narrativeStyle: "Dark fairy tales where monsters are more human than humans. Beauty and horror coexist in baroque, tactile worlds. Empathy for the outsider, the broken, the monstrous.",
    lensDescription: "Monsters are rendered with heartbreaking beauty. Clockwork ticks behind ornate walls. The color palette is amber gold against midnight teal. Architecture is fairy-tale gothic — arches, staircases, hidden rooms. Tactile textures dominate: leather, bone, brass, wet stone. Every creature has sad eyes.",
    keyFilms: ["Pan's Labyrinth", "The Shape of Water", "Crimson Peak", "The Devil's Backbone", "Pacific Rim", "Pinocchio"],
  },
  {
    name: "JAMES CAMERON",
    color: "#00aaff",
    signature: "Technical revolution, survival spectacle, strong women",
    visualTrademarks: ["deep blue underwater shots", "bioluminescence", "military hardware detail", "practical-digital hybrid", "countdown sequences", "blue and orange contrast"],
    narrativeStyle: "Spectacle-driven stories anchored by determined protagonists (often women) fighting impossible odds. Technology is both threat and salvation. Scale breaks records.",
    lensDescription: "The camera goes where cameras shouldn't go — into the abyss, into the explosion, into the alien world rendered in impossible detail. Blue light dominates. Water is everywhere. Hardware is lovingly detailed. The countdown never stops. Heroes are competent, determined, and pushed past every limit.",
    keyFilms: ["Aliens", "Terminator 2", "Titanic", "Avatar", "The Abyss", "True Lies"],
  },
  {
    name: "SPIKE JONZE",
    color: "#ffaa66",
    signature: "Tender absurdism, emotional technology, intimate scale",
    visualTrademarks: ["warm natural lighting", "intimate handheld", "technology as emotional metaphor", "quiet spaces", "soft focus", "lived-in apartments"],
    narrativeStyle: "Absurd premises explored with devastating emotional sincerity. Technology and fantasy are metaphors for loneliness, identity, and connection. Small stories with universal resonance.",
    lensDescription: "Warm light fills small rooms. The camera is intimate, handheld, close to faces. Technology exists to make loneliness visible. Spaces feel lived-in, messy, real. Characters say profound things in ordinary moments. The absurd premise is played completely straight, with total emotional commitment.",
    keyFilms: ["Her", "Being John Malkovich", "Adaptation", "Where the Wild Things Are"],
  },
  {
    name: "TERRENCE MALICK",
    color: "#88cc44",
    signature: "Cosmic wonder, magic hour, whispered voiceover",
    visualTrademarks: ["magic hour lighting", "wide-angle nature", "whispered voiceover", "hands touching grass/water", "cosmic intercut", "Steadicam wandering"],
    narrativeStyle: "Philosophical meditations on grace, nature, and time told through sensory montage rather than plot. Characters drift through landscapes that dwarf them. Voiceover asks questions that have no answers.",
    lensDescription: "The camera wanders like a child discovering the world. Every shot is bathed in magic hour gold. Nature is cathedral-scale. Hands reach for light, for water, for each other. Voiceover whispers existential questions. Narrative dissolves into pure sensation. The cosmos is always visible between the trees.",
    keyFilms: ["The Tree of Life", "The Thin Red Line", "Badlands", "Days of Heaven", "A Hidden Life"],
  },
];

export function getDirectorStyle(name: string): DirectorStyle | undefined {
  return DIRECTOR_STYLE_DB.find(d => d.name === name);
}

export function getDirectorLensPrompt(name: string): string {
  const style = getDirectorStyle(name);
  if (!style) return "";
  return `\n\nDIRECTOR LENS — ${style.name}:\n${style.lensDescription}\nVisual Trademarks: ${style.visualTrademarks.join(", ")}\nNarrative Approach: ${style.narrativeStyle}\nReference Films: ${style.keyFilms.join(", ")}`;
}
