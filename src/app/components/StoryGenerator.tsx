/**
 * StoryGenerator - Orchestrates AI + fallback generation
 * Uses AIService for real AI generation, falls back to templates
 */

import type { Panel } from "./StoryboardStore";
import {
  generateAINextPanelIdeas,
  generateAIStoryboard,
  loadAISettings,
  type AIPanelIdea,
  type AIGeneratedStoryboard,
  type SuggestionMode,
} from "./AIService";
import { getDirectorById } from "./DirectorStyles";
import { toast } from "sonner";

// ─── Types ──────────────────────────────────────────────────────────
export type { AIPanelIdea as PanelIdea };
export type { AIGeneratedStoryboard };

export interface GeneratedPanel {
  shotType: string;
  description: string;
  action: string;
  dialogue: string;
  duration: string;
  notes: string;
  bgColor: string;
  beatLabel: string;
}

// ─── Shot Flow Logic (for fallback) ─────────────────────────────────
const SHOT_FLOWS: Record<string, string[]> = {
  Establishing: ["Wide Shot", "Medium Shot", "Tracking"],
  "Wide Shot": ["Medium Shot", "Tracking", "Bird's Eye"],
  "Medium Shot": ["Close-Up", "Over the Shoulder", "POV"],
  "Close-Up": ["Extreme Close-Up", "Medium Shot", "POV"],
  "Extreme Close-Up": ["Wide Shot", "Medium Shot", "Dutch Angle"],
  "Over the Shoulder": ["Close-Up", "Medium Shot", "POV"],
  POV: ["Close-Up", "Wide Shot", "Medium Shot"],
  "Bird's Eye": ["Wide Shot", "Medium Shot", "High Angle"],
  "Low Angle": ["Medium Shot", "Close-Up", "Wide Shot"],
  "High Angle": ["Medium Shot", "Low Angle", "Close-Up"],
  "Dutch Angle": ["Medium Shot", "Close-Up", "Wide Shot"],
  Tracking: ["Medium Shot", "Close-Up", "Wide Shot"],
};

// ─── Genre vocabulary (for fallback) ────────────────────────────────
interface GenreVocab {
  settings: string[];
  characters: string[];
  objects: string[];
  moods: string[];
  actions: string[];
  dialogueStarters: string[];
  conflicts: string[];
  twists: string[];
  resolutions: string[];
  closingImages: string[];
  closingDialogue: string[];
}

const GENRE_VOCAB: Record<string, GenreVocab> = {
  Mystery: {
    settings: ["dimly lit corridor", "rain-soaked alley", "cluttered detective's office", "abandoned warehouse", "fog-covered pier", "old mansion study", "crime scene behind yellow tape", "shadowy parking garage"],
    characters: ["detective", "suspect", "witness", "informant", "victim's partner", "forensic analyst"],
    objects: ["crumpled note", "bloodstained envelope", "old photograph", "cryptic map", "broken watch", "locked diary", "surveillance footage"],
    moods: ["tense", "suspicious", "uneasy", "foreboding", "claustrophobic"],
    actions: ["examines evidence under lamplight", "follows a shadowy figure", "discovers a hidden compartment", "picks up a ringing phone", "notices something out of place", "compares two photographs side by side"],
    dialogueStarters: ['"Something doesn\'t add up..."', '"I\'ve seen this symbol before."', '"They were lying. I could tell."', '"Where were you last night?"', '"This changes everything."', '"Look at the timestamp."'],
    conflicts: ["missing evidence", "unreliable witness", "a second crime scene", "blackmail threat"],
    twists: ["the ally was the culprit", "the victim is alive", "there's a hidden twin", "the evidence was planted"],
    resolutions: ["the detective pins the final photograph to the board — case closed", "handcuffs click shut as the truth finally surfaces", "the case file is stamped CLOSED and placed in the archive", "the detective walks away from the precinct, knowing the truth at last"],
    closingImages: ["rain clears over the city as justice is served", "a locked evidence box, holding all the secrets", "the detective's desk — empty coffee cup, closed case file", "dawn breaks over the crime scene, now just an empty street"],
    closingDialogue: ['"It was right in front of us the whole time."', '"Some cases don\'t end clean. This one did."', '"I finally understand why they did it."', '"The truth was simpler than any of us expected."'],
  },
  "Sci-Fi": {
    settings: ["neon-lit space station corridor", "holographic command center", "alien landscape with twin suns", "zero-gravity laboratory", "cryo-chamber bay", "virtual reality construct", "derelict spacecraft interior", "terraformed colony dome"],
    characters: ["AI entity", "captain", "engineer", "android", "alien diplomat", "pilot"],
    objects: ["quantum drive core", "holographic display", "neural interface", "alien artifact", "cryo-pod", "plasma rifle", "star chart"],
    moods: ["awe-inspiring", "sterile", "otherworldly", "ominous", "hopeful"],
    actions: ["activates a holographic interface", "gazes out at the stars", "runs a diagnostic scan", "translates alien glyphs", "initiates emergency protocols", "plugs into the neural network"],
    dialogueStarters: ['"The readings are off the charts."', '"We\'re not alone out here."', '"This technology... it\'s ancient."', '"Initiating jump in three... two..."', '"The signal is coming from inside the ship."', '"I wasn\'t programmed to feel this."'],
    conflicts: ["system malfunction", "first contact protocol", "oxygen running low", "AI rebellion"],
    twists: ["they've been in a simulation", "time has moved differently", "the humans are the aliens", "the AI has been protecting them"],
    resolutions: ["the ship breaks through the nebula into clear space — a new world awaits", "the AI's final message plays as the crew watches the sunrise on a new planet", "the crew enters cryosleep, their mission complete, drifting toward home", "the last transmission is sent — humanity's story continues among the stars"],
    closingImages: ["a single star visible through the viewport, growing brighter", "the ship's log entry: MISSION COMPLETE", "an alien sunrise over a terraformed landscape, humans walking on the surface", "the deactivated android's hand, still holding the artifact"],
    closingDialogue: ['"We made it. We actually made it."', '"End of transmission. Beginning of everything."', '"The universe is bigger than we imagined — and we belong in it."', '"Shutting down now. It was an honor to serve with you."'],
  },
  Fantasy: {
    settings: ["ancient enchanted forest", "towering crystal spire", "underground dwarven forge", "floating sky island", "dragon's treasure cavern", "moonlit fairy glade", "crumbling elven ruins", "magical academy courtyard"],
    characters: ["young mage", "ancient guardian", "trickster sprite", "exiled knight", "oracle", "shapeshifter"],
    objects: ["enchanted sword", "glowing runestone", "magical tome", "crystal staff", "enchanted amulet", "dragon scale", "ancient scroll"],
    moods: ["mystical", "wondrous", "perilous", "ethereal", "ancient"],
    actions: ["casts a shimmering spell", "reads from the ancient book", "discovers a hidden doorway", "tames a magical creature", "places the gem into the altar", "the weapon begins to glow"],
    dialogueStarters: ['"The prophecy spoke of this day."', '"Magic always comes with a price."', '"This forest... it\'s alive."', '"You carry the bloodline of kings."', '"The barrier is weakening."', '"I\'ve waited centuries for you."'],
    conflicts: ["a dark force awakens", "the magic is fading", "a sacred oath broken", "an ancient curse"],
    twists: ["the villain was once the hero", "the magic comes from within", "the 'monster' was the protector", "two timelines are converging"],
    resolutions: ["the enchanted land blooms again as the curse is lifted", "the mage closes the tome and walks into the light, transformed", "the sword is returned to the stone — the cycle is complete", "the kingdom celebrates as dawn breaks over restored lands"],
    closingImages: ["flowers bloom from cracked stone as magic returns to the land", "the hero's staff planted in the earth, growing into a great tree", "the ancient doors seal shut — the quest is over, the world is safe", "starlight falls on a restored kingdom, peaceful at last"],
    closingDialogue: ['"The magic was never in the sword. It was in the choice."', '"Go home, hero. You\'ve earned your rest."', '"The prophecy is fulfilled. Now we write our own story."', '"The land remembers. And so will we."'],
  },
  Drama: {
    settings: ["rain-streaked apartment window", "quiet hospital waiting room", "family dinner table", "empty courtroom", "park bench at dusk", "old family home porch", "car interior during a long drive", "rooftop overlooking the city"],
    characters: ["estranged sibling", "aging parent", "childhood friend", "mentor figure", "rival turned ally", "unexpected stranger"],
    objects: ["old family photo album", "handwritten letter", "wedding ring", "childhood toy", "worn journal", "packed suitcase", "half-empty glass"],
    moods: ["melancholic", "hopeful", "bittersweet", "raw", "intimate"],
    actions: ["stares out the window, lost in thought", "hands tremble while reading a letter", "sits in silence across from someone", "walks away without looking back", "reaches for someone's hand", "breaks down in an unexpected moment"],
    dialogueStarters: ['"I should have said this years ago."', '"You don\'t get to decide that for me."', '"I\'m not the same person I was."', '"Do you ever wonder what if?"', '"This isn\'t about being right."', '"I forgive you. I do."'],
    conflicts: ["unspoken resentment", "a secret revealed", "choosing between duty and desire", "facing the past"],
    twists: ["the antagonist was trying to help", "the goodbye becomes a new beginning", "the truth was known all along", "forgiveness comes unexpectedly"],
    resolutions: ["two silhouettes sit together on the porch, finally at peace", "the letter is placed in the mailbox — words finally said", "the door closes softly, but this time it's not goodbye", "they drive into the distance together, leaving the past behind"],
    closingImages: ["the empty chair at the table — but a letter rests on the plate", "two hands intertwined as the sun sets", "the family home, lights on, door open — a quiet invitation", "a single photograph, newly framed, on the mantelpiece"],
    closingDialogue: ['"I\'m not leaving this time."', '"It\'s not too late. It never was."', '"Thank you for telling me the truth."', '"Let\'s go home."'],
  },
  Horror: {
    settings: ["dark basement with flickering light", "abandoned asylum corridor", "foggy cemetery at midnight", "creaking old house attic", "empty school hallway at night", "forest cabin during a storm", "mirror-filled funhouse", "flooded underground tunnel"],
    characters: ["lone survivor", "skeptical investigator", "possessed child", "masked figure", "the thing in the shadows"],
    objects: ["flickering flashlight", "cracked mirror", "bloodied journal", "old music box", "static-filled radio", "rusted key", "doll with missing eyes"],
    moods: ["dread", "suffocating", "paranoid", "visceral", "uncanny"],
    actions: ["hears footsteps behind them — but no one is there", "the door slowly creaks open on its own", "flashlight flickers and reveals a figure", "breath fogs in suddenly freezing air", "reaches for the doorknob — it's ice cold", "sees their own reflection... but it's not moving"],
    dialogueStarters: ['"Did you hear that?"', '"We need to leave. Now."', '"It\'s not what we thought it was."', '"Don\'t look behind you."', '"The last person who came here..."', '"It knows our names."'],
    conflicts: ["trapped with no exit", "the darkness is spreading", "no one believes them", "it followed them home"],
    twists: ["they were dead the whole time", "the monster was human", "the 'safe place' is the trap", "the protagonist is the source"],
    resolutions: ["sunlight breaks through the boarded windows — the nightmare is over", "the survivor walks out of the house, but their reflection lingers in the window", "the creature retreats into darkness as the ritual completes", "the journal is burned, the entity sealed — silence returns"],
    closingImages: ["the cabin at dawn, empty and still — only scorched earth remains", "a child's drawing on the wall, depicting everything that happened", "the locked door, chains wrapped tight — something sealed inside forever", "morning light on the survivor's face, forever changed"],
    closingDialogue: ['"It\'s over. But I\'ll never forget what I saw."', '"Don\'t open it. Don\'t ever open it."', '"We survived. That\'s enough."', '"The house is gone. But it\'ll never really leave me."'],
  },
  Romance: {
    settings: ["cozy bookshop in the rain", "rooftop under string lights", "crowded train platform", "seaside cafe at sunset", "quiet art gallery", "snowy cabin by a fireplace", "farmers market on a Sunday", "balcony overlooking city lights"],
    characters: ["childhood sweetheart", "mysterious newcomer", "best friend realizing feelings", "artist next door", "rival who becomes more"],
    objects: ["pressed flower in a book", "shared umbrella", "mixtape / playlist", "handwritten note in a coffee cup", "old ticket stub", "matching bracelet"],
    moods: ["tender", "electric", "yearning", "warm", "vulnerable"],
    actions: ["reaches to brush hair from their face", "their fingers accidentally touch", "turns back for one last look", "laughs uncontrollably at something small", "dances together in an empty room", "reads the note, hand over mouth"],
    dialogueStarters: ['"I\'ve been wanting to say this for a while."', '"You make everything feel... easier."', '"Stay. Just a little longer."', '"I didn\'t plan on any of this."', '"It was always you."', '"What if this is our last chance?"'],
    conflicts: ["timing is never right", "fear of vulnerability", "a misunderstanding", "distance pulling them apart"],
    twists: ["the letter was never sent", "they were writing about each other all along", "the 'rival' was helping them", "they'd met before and forgot"],
    resolutions: ["they find each other in the rain, and this time they stay", "the note finally reaches its destination — and so does the love", "two cups of coffee sit side by side on the counter every morning now", "they dance in the kitchen, no music needed, finally home"],
    closingImages: ["two figures walking away together, silhouetted against the sunset", "the pressed flower, now framed on the wall of their shared apartment", "the train platform where they first met, now where they meet every day", "the bookshop window — their reflection together, smiling"],
    closingDialogue: ['"I\'m not going anywhere. Not this time."', '"You were worth the wait."', '"I love you. I should have said it sooner."', '"So... same time tomorrow?"'],
  },
  Comedy: {
    settings: ["chaotic open-plan office", "overcrowded elevator stuck between floors", "disastrous dinner party", "wrong wedding venue", "road trip with a flat tire", "awkward family reunion", "cooking show gone wrong", "escape room with no clue"],
    characters: ["overly confident friend", "straight-laced accountant", "conspiracy theorist neighbor", "well-meaning grandparent", "accidental hero"],
    objects: ["a banana peel", "wrong suitcase", "autocorrected text message", "disguise that fools no one", "malfunctioning gadget", "a letter meant for someone else"],
    moods: ["chaotic", "absurd", "lighthearted", "cringe", "joyful"],
    actions: ["trips spectacularly while trying to look cool", "makes an excuse that spirals out of control", "accidentally reveals a secret to a crowd", "tries to fix one thing and breaks three more", "gives a pep talk that makes things worse", "realizes they've been holding the map upside down"],
    dialogueStarters: ['"So... that didn\'t go as planned."', '"In my defense, I thought it was a good idea at the time."', '"You\'re telling me this NOW?"', '"Technically, nothing is on fire."', '"I swear this has never happened before."', '"If you could NOT mention this to anyone..."'],
    conflicts: ["snowballing lie", "mistaken identity", "trying to impress the wrong person", "everything that can go wrong does"],
    twists: ["the 'disaster' was the best thing that happened", "the villain was also terrible at being evil", "the plan actually worked, just for the wrong reasons", "the side character saves the day by accident"],
    resolutions: ["everyone sits in the wreckage, laughing — it all worked out somehow", "the real wedding happens in the parking lot, and it's perfect", "the 'disaster' dinner party becomes an annual tradition", "they finally read the instructions and everything clicks into place"],
    closingImages: ["the group photo — chaotic, imperfect, and full of genuine joy", "the 'wrong' suitcase, now a treasured inside joke on the shelf", "the office whiteboard: 'DAYS SINCE INCIDENT: 0' — everyone laughing", "the flat tire, now framed in the garage as a trophy"],
    closingDialogue: ['"Best worst day of my life."', '"Same time next year?"', '"Okay, THAT was actually worth it."', '"I regret nothing. Well, maybe the banana peel."'],
  },
};

const DEFAULT_VOCAB: GenreVocab = GENRE_VOCAB["Drama"];
function getVocab(genre: string): GenreVocab { return GENRE_VOCAB[genre] || DEFAULT_VOCAB; }
function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function pickN<T>(arr: T[], n: number): T[] { return [...arr].sort(() => Math.random() - 0.5).slice(0, n); }

const BG_COLORS = [
  "#1e293b", "#334155", "#0f172a", "#1a1a2e",
  "#16213e", "#0d1b2a", "#2d3436", "#1b2631",
  "#212529", "#2c3e50",
];

// ─── FALLBACK: Next panel ideas ─────────────────────────────────────
function fallbackNextPanelIdeas(
  currentPanel: Panel,
  genre: string,
  panelIndex: number,
  totalPanels: number,
  directorId?: string
): AIPanelIdea[] {
  const vocab = getVocab(genre);
  const director = directorId ? getDirectorById(directorId) : undefined;
  const possibleShots = SHOT_FLOWS[currentPanel.shotType] || ["Medium Shot", "Close-Up", "Wide Shot"];
  const progress = totalPanels > 1 ? panelIndex / (totalPanels - 1) : 0;
  let beat: "setup" | "rising" | "climax" | "falling" | "resolution";
  if (progress < 0.2) beat = "setup";
  else if (progress < 0.5) beat = "rising";
  else if (progress < 0.7) beat = "climax";
  else if (progress < 0.9) beat = "falling";
  else beat = "resolution";

  const remainingPanels = totalPanels - panelIndex - 1;
  const nearingEnd = progress >= 0.7;
  const atEnd = progress >= 0.85;

  const ideas: AIPanelIdea[] = [];

  // ── When near/at the end, shift ideas toward conclusion ──
  if (atEnd) {
    // All 3 ideas should be conclusion-oriented
    ideas.push({
      shotType: "Wide Shot",
      description: `${pick(vocab.closingImages)}.${director ? ` ${pick(director.visualMotifs)}.` : ""}`,
      action: director ? `${pick(director.camerawork)}.` : "Camera slowly pulls back, revealing the final tableau.",
      dialogue: pick(vocab.closingDialogue),
      duration: "5s",
      notes: `Mood: resolution. Beat: Final Image.${director ? ` ${director.name} style: ${director.lightingStyle.split(".")[0]}.` : ""} This is the last thing the audience sees.`,
      reasoning: `A wide shot closing image provides emotional closure and lets the audience absorb the story's meaning.${director ? ` ${director.name}'s signature ending technique.` : ""}`,
    });

    ideas.push({
      shotType: "Close-Up",
      description: `${pick(vocab.resolutions)}.${director ? ` ${pick(director.visualMotifs)}.` : ""}`,
      action: director ? `${pick(director.camerawork)}.` : pick(vocab.actions) + ". A moment of quiet finality.",
      dialogue: pick(vocab.closingDialogue),
      duration: "4s",
      notes: `Mood: catharsis. Beat: Resolution.${director ? ` Sound: ${director.soundDesign.split(".")[0]}.` : ""} Character finds closure.`,
      reasoning: `A close-up on the character's face in the final moment lets the audience connect with their emotional journey's end.`,
    });

    ideas.push({
      shotType: possibleShots.includes("Establishing") ? "Establishing" : "Wide Shot",
      description: `Visual echo of the opening. ${pick(vocab.settings).charAt(0).toUpperCase() + pick(vocab.settings).slice(1)} — but everything has changed.${director ? ` ${pick(director.visualMotifs)}.` : ""}`,
      action: director ? `${pick(director.camerawork)}.` : "Mirror of the opening shot, now transformed by the story's journey.",
      dialogue: "",
      duration: "5s",
      notes: `Mood: bittersweet completion. Beat: Bookend.${director ? ` ${director.name} would frame this as a visual bookend.` : ""} Echoes the opening to show transformation.`,
      reasoning: `Bookending the story with a visual echo of the opening creates a sense of completeness — the audience feels the story has come full circle.`,
    });

    return ideas;
  }

  if (nearingEnd) {
    // 2 of 3 ideas should push toward conclusion
    ideas.push({
      shotType: possibleShots.includes("Close-Up") ? "Close-Up" : possibleShots[0],
      description: `${pick(vocab.resolutions)}.${director ? ` ${pick(director.visualMotifs)}.` : ""}`,
      action: director ? `${pick(director.camerawork)}.` : pick(vocab.actions) + ". The story converges toward its ending.",
      dialogue: pick(vocab.closingDialogue),
      duration: "4s",
      notes: `Mood: ${pick(vocab.moods)}.${director ? ` ${director.name} style: ${pick(director.visualMotifs)}.` : ""} Moving toward resolution — ${remainingPanels} panels remain.`,
      reasoning: `With only ${remainingPanels} panels left, this beat begins landing the story — delivering emotional payoff from earlier setups.`,
    });

    ideas.push({
      shotType: "Wide Shot",
      description: `${pick(vocab.closingImages)}.${director ? ` ${pick(director.visualMotifs)}.` : ""}`,
      action: director ? `${pick(director.camerawork)}.` : "Camera pulls back to reveal the wider picture.",
      dialogue: "",
      duration: "4s",
      notes: `Mood: resolving.${director ? ` Lighting: ${director.lightingStyle.split(".")[0]}.` : ""} Setting up the final image.`,
      reasoning: `A wide shot at this point begins the visual wind-down, signaling to the audience that the story is reaching its conclusion.`,
    });

    // 1 idea can still advance plot (for falling action variety)
    const plotShot = possibleShots[Math.floor(Math.random() * possibleShots.length)];
    ideas.push({
      shotType: plotShot,
      description: `The aftermath. ${pick(vocab.characters).charAt(0).toUpperCase() + pick(vocab.characters).slice(1)} processes the consequences in the ${pick(vocab.settings)}.`,
      action: director ? `${pick(director.camerawork)}. ${pick(vocab.actions)}` : pick(vocab.actions),
      dialogue: Math.random() > 0.5 ? pick(vocab.dialogueStarters) : "",
      duration: "3s",
      notes: `Mood: ${pick(vocab.moods)}.${director ? ` Sound: ${director.soundDesign.split(".")[0]}.` : ""} Falling action — wrapping up loose threads.`,
      reasoning: `This falling action beat lets characters react to the climax before the final resolution panel lands.`,
    });

    return ideas;
  }

  // ── Standard mid-story ideas (original logic, unchanged) ──

  // Idea 1: Character reaction
  const reactionShot = possibleShots.includes("Close-Up") ? "Close-Up" : possibleShots[0];
  ideas.push({
    shotType: reactionShot,
    description: `${pick(vocab.characters).charAt(0).toUpperCase() + pick(vocab.characters).slice(1)} reacts in the ${pick(vocab.settings)}.`,
    action: director ? `${pick(director.camerawork)}. ${pick(vocab.actions)}` : pick(vocab.actions),
    dialogue: beat === "setup" || beat === "resolution" ? pick(vocab.dialogueStarters) : "",
    duration: "3s",
    notes: `Mood: ${pick(vocab.moods)}.${director ? ` ${director.name} style: ${pick(director.visualMotifs)}.` : ""} ${beat === "climax" ? "Key dramatic moment." : "Build tension gradually."}`,
    reasoning: `A ${reactionShot.toLowerCase()} lets the audience read the character's emotions.${director ? ` ${director.name} would use this to ${pick(director.signatureShots).toLowerCase()}.` : ""} Great for ${beat} beats.`,
  });

  // Idea 2: Environment
  const envShot = possibleShots.includes("Wide Shot") ? "Wide Shot" : possibleShots.includes("Tracking") ? "Tracking" : possibleShots[1] || "Wide Shot";
  ideas.push({
    shotType: envShot,
    description: `The ${pick(vocab.settings)}.${director ? ` ${pick(director.visualMotifs)}.` : ""} ${pick(vocab.objects)} visible in the ${beat === "climax" ? "chaos" : "stillness"}.`,
    action: director
      ? `${pick(director.camerawork)}.`
      : beat === "rising" || beat === "climax" ? `Camera ${pick(["pushes in slowly", "dollies across", "cranes up to reveal", "tracks laterally"])}.` : `Ambient movement. ${pick(["Wind stirs the scene", "Light shifts", "Shadows lengthen", "Silence settles"])}.`,
    dialogue: "",
    duration: beat === "setup" || beat === "resolution" ? "4s" : "3s",
    notes: `Mood: ${pick(vocab.moods)}.${director ? ` Lighting: ${director.lightingStyle.split(".")[0]}.` : ""} Establish spatial context.`,
    reasoning: `A ${envShot.toLowerCase()} grounds the viewer in the world and ${beat === "climax" ? "reveals the stakes" : "paces the story"}.${director ? ` Classic ${director.name} environmental storytelling.` : ""}`,
  });

  // Idea 3: Plot advancement
  const plotShot = possibleShots[Math.floor(Math.random() * possibleShots.length)];
  ideas.push({
    shotType: plotShot,
    description: beat === "climax" || beat === "falling" ? `The moment of ${pick(vocab.conflicts)}. ${pick(vocab.twists)}.` : `${pick(vocab.characters).charAt(0).toUpperCase() + pick(vocab.characters).slice(1)} confronts ${pick(vocab.conflicts)} in the ${pick(vocab.settings)}.`,
    action: director ? `${pick(director.camerawork)}. ${pick(vocab.actions)}` : pick(vocab.actions),
    dialogue: pick(vocab.dialogueStarters),
    duration: "4s",
    notes: `Mood: ${pick(vocab.moods)}.${director ? ` Sound: ${director.soundDesign.split(".")[0]}.` : ""} ${beat === "climax" ? "Peak tension — turning point." : "Propel the story forward."}`,
    reasoning: `This advances the plot. The ${plotShot.toLowerCase()} emphasizes the ${beat === "climax" ? "gravity of the moment" : "characters' choices"}.${director ? ` Signature ${director.name} storytelling move.` : ""}`,
  });

  return ideas;
}

// ─── FALLBACK: Full storyboard ──────────────────────────────────────
interface StoryBeat { label: string; shotType: string; beatType: "setup" | "rising" | "climax" | "falling" | "resolution"; durationHint: string; }

function getStoryBeats(count: number): StoryBeat[] {
  const allBeats: StoryBeat[] = [
    { label: "Cold Open", shotType: "Establishing", beatType: "setup", durationHint: "5s" },
    { label: "World Building", shotType: "Wide Shot", beatType: "setup", durationHint: "4s" },
    { label: "Character Introduction", shotType: "Medium Shot", beatType: "setup", durationHint: "4s" },
    { label: "The Ordinary World", shotType: "Tracking", beatType: "setup", durationHint: "3s" },
    { label: "Inciting Incident", shotType: "Close-Up", beatType: "rising", durationHint: "3s" },
    { label: "Crossing the Threshold", shotType: "Wide Shot", beatType: "rising", durationHint: "4s" },
    { label: "Tests & Allies", shotType: "Over the Shoulder", beatType: "rising", durationHint: "3s" },
    { label: "Midpoint Reversal", shotType: "Dutch Angle", beatType: "rising", durationHint: "3s" },
    { label: "Darkest Moment", shotType: "Low Angle", beatType: "climax", durationHint: "3s" },
    { label: "Climax", shotType: "Extreme Close-Up", beatType: "climax", durationHint: "3s" },
    { label: "Falling Action", shotType: "Medium Shot", beatType: "falling", durationHint: "4s" },
    { label: "New Normal", shotType: "Wide Shot", beatType: "resolution", durationHint: "5s" },
  ];
  // Distribute beats evenly
  if (count <= 4) return [allBeats[0], allBeats[4], allBeats[9], allBeats[11]].slice(0, count);
  if (count <= 6) return [allBeats[0], allBeats[2], allBeats[4], allBeats[7], allBeats[9], allBeats[11]].slice(0, count);
  if (count <= 9) return [allBeats[0], allBeats[1], allBeats[2], allBeats[4], allBeats[6], allBeats[7], allBeats[9], allBeats[10], allBeats[11]].slice(0, count);
  return allBeats.slice(0, count);
}

function fallbackFullStoryboard(premise: string, genre: string, panelCount: number, directorId?: string): AIGeneratedStoryboard {
  const vocab = getVocab(genre);
  const director = directorId ? getDirectorById(directorId) : undefined;
  const beats = getStoryBeats(Math.min(panelCount, 12));
  const usedSettings = pickN(vocab.settings, Math.min(panelCount, vocab.settings.length));
  const mainChar = pick(vocab.characters);
  const mainCharUpper = mainChar.charAt(0).toUpperCase() + mainChar.slice(1);
  const mainConflict = pick(vocab.conflicts);

  const panels: GeneratedPanel[] = beats.map((beat, i) => {
    const setting = usedSettings[i % usedSettings.length];
    const obj = pick(vocab.objects);
    const mood = pick(vocab.moods);
    let description = "", action = "", dialogue = "";
    const notes = `Mood: ${mood}. Beat: ${beat.label}.`;

    switch (beat.beatType) {
      case "setup":
        if (i === 0) {
          description = `${setting.charAt(0).toUpperCase() + setting.slice(1)}.${director ? ` ${pick(director.visualMotifs)}.` : ""} The world of the story unfolds.`;
          action = director ? `${pick(director.camerawork)}.` : "Camera slowly reveals the environment. Ambient sounds establish atmosphere.";
        } else {
          description = `${mainCharUpper} appears in the ${setting}. ${pick(vocab.objects)} nearby.`;
          action = director ? `${pick(director.camerawork)}.` : pick(vocab.actions) + ".";
          dialogue = pick(vocab.dialogueStarters);
        }
        break;
      case "rising":
        description = i <= panelCount * 0.4
          ? `${mainCharUpper} encounters ${mainConflict} in the ${setting}.${director ? ` ${pick(director.visualMotifs)}.` : ""}`
          : `Tension escalates. The ${obj} reveals something unexpected in the ${setting}.`;
        action = director ? `${pick(director.camerawork)}. ${pick(vocab.actions)}.` : pick(vocab.actions) + ".";
        dialogue = Math.random() > 0.4 ? pick(vocab.dialogueStarters) : "";
        break;
      case "climax":
        description = `The decisive moment. ${mainCharUpper} faces ${mainConflict} head-on. ${pick(vocab.twists)}.`;
        action = director
          ? `${pick(director.camerawork)}. ${pick(director.signatureShots)}.`
          : pick(vocab.actions) + ". " + pick(["Everything hangs in the balance", "Time seems to stop", "The world holds its breath"]) + ".";
        dialogue = pick(vocab.dialogueStarters);
        break;
      case "falling":
        description = `The aftermath in the ${setting}. ${mainCharUpper} processes what happened.${director ? ` ${pick(director.visualMotifs)}.` : ""}`;
        action = director ? `${pick(director.camerawork)}.` : pick(vocab.actions) + ".";
        dialogue = Math.random() > 0.5 ? pick(vocab.dialogueStarters) : "";
        break;
      case "resolution":
        description = `${pick(vocab.resolutions)}.${director ? ` ${pick(director.visualMotifs)}.` : ""} ${pick(vocab.closingImages)}.`;
        action = director ? `${pick(director.camerawork)}.` : "Camera slowly pulls back, revealing the full picture. The story finds its final frame.";
        dialogue = pick(vocab.closingDialogue);
        break;
    }

    const notesSuffix = director ? ` | ${director.name} style — ${director.lightingStyle.split(".")[0]}. ${director.soundDesign.split(".")[0]}.` : "";
    return { shotType: beat.shotType, description, action, dialogue, duration: beat.durationHint, notes: notes + notesSuffix, bgColor: BG_COLORS[i % BG_COLORS.length], beatLabel: beat.label };
  });

  const titlePrefix = director ? `${director.name.split(" ").pop()}'s ` : "";
  return {
    title: titlePrefix + (premise.length > 40 ? premise.slice(0, 40) + "..." : premise),
    description: `A ${genre.toLowerCase()} story${director ? ` in the style of ${director.name}` : ""}: ${premise}`,
    panels,
  };
}

// ─── PUBLIC API: with AI + fallback ─────────────────────────────────
export async function generateNextPanelIdeas(
  currentPanel: Panel,
  genre: string,
  panelIndex: number,
  totalPanels: number,
  allPanels: Panel[],
  directorId?: string,
  suggestionMode: SuggestionMode = "free",
  refinementContext?: string
): Promise<AIPanelIdea[]> {
  const settings = loadAISettings();
  try {
    return await generateAINextPanelIdeas(currentPanel, genre, panelIndex, totalPanels, allPanels, settings, directorId, suggestionMode, refinementContext);
  } catch (err) {
    console.warn("AI generation failed, using fallback:", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("quota-exhausted")) {
      toast.warning("All AI models are quota-exhausted. Using local template generator.", {
        description: "Free-tier quotas reset at midnight PT. Try again later or use a different API key.",
        duration: 8000,
      });
    } else {
      toast.warning("AI unavailable — using local generator", { duration: 4000 });
    }
    return fallbackNextPanelIdeas(currentPanel, genre, panelIndex, totalPanels, directorId);
  }
}

export async function generateFullStoryboard(
  premise: string,
  genre: string,
  panelCount: number,
  directorId?: string
): Promise<AIGeneratedStoryboard> {
  const settings = loadAISettings();
  try {
    return await generateAIStoryboard(premise, genre, panelCount, settings, directorId);
  } catch (err) {
    console.warn("AI storyboard generation failed, using fallback:", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("quota-exhausted")) {
      toast.warning("All AI models are quota-exhausted. Using local template storyboard.", {
        description: "Free-tier quotas reset at midnight PT. Try again later or use a different API key.",
        duration: 8000,
      });
    } else {
      toast.warning("AI unavailable — generated template storyboard instead", { duration: 4000 });
    }
    return fallbackFullStoryboard(premise, genre, panelCount, directorId);
  }
}

// ─── Convert to store panels ────────────────────────────────────────
export function generatedToStorePanels(
  generated: GeneratedPanel[]
): Omit<Panel, "id">[] {
  return generated.map((g) => ({
    shotType: g.shotType,
    description: g.description,
    action: g.action,
    dialogue: g.dialogue,
    duration: g.duration,
    notes: g.notes,
    imageUrl: "",
    bgColor: g.bgColor,
  }));
}