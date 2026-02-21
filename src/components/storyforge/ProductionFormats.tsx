// ─── Production Format System ────────────────────────────────────────────────
// Defines all production formats with smart panel/budget/crew calculators.
// Each format encodes runtime ranges, act structures, shot vocabularies,
// pacing profiles, and budget tiers. Used by RuntimeModal and StoryboardEditor.

export interface PacingProfile {
  establishing: number;  // % of panels
  action: number;
  dialogue: number;
  transition: number;
  montage: number;
}

export interface ActStructure {
  name: string;
  percentage: number;   // % of total runtime
  description: string;
}

export interface ProductionFormat {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;          // emoji for quick recognition
  color: string;
  description: string;
  runtimeRange: [number, number];    // min, max in seconds
  runtimeLabel: string;
  panelRange: [number, number];
  defaultRuntime: number;            // seconds
  pacing: PacingProfile;
  acts: ActStructure[];
  budgetTier: string;
  budgetRange: string;
  crewRange: string;
  shotRecommendations: string[];
  notes: string;
}

export const PRODUCTION_FORMATS: ProductionFormat[] = [
  {
    id: "commercial",
    label: "COMMERCIAL / AD",
    shortLabel: "AD",
    icon: "📺",
    color: "#ffcc00",
    description: "Product-focused micro-narrative with instant hook and clear CTA",
    runtimeRange: [15, 60],
    runtimeLabel: "15-60 SEC",
    panelRange: [4, 10],
    defaultRuntime: 30,
    pacing: { establishing: 10, action: 30, dialogue: 20, transition: 10, montage: 30 },
    acts: [
      { name: "HOOK", percentage: 20, description: "Grab attention in 3 seconds" },
      { name: "STORY", percentage: 50, description: "Emotional or problem/solution arc" },
      { name: "CTA", percentage: 30, description: "Brand reveal and call to action" },
    ],
    budgetTier: "VARIABLE",
    budgetRange: "$5K - $500K",
    crewRange: "5-30 CREW",
    shotRecommendations: ["CLOSE-UP", "EXTREME CU", "TRACKING", "WIDE"],
    notes: "Every second costs money. Cut anything that doesn't serve the message.",
  },
  {
    id: "trailer",
    label: "TRAILER / TEASER",
    shortLabel: "TRAILER",
    icon: "🎬",
    color: "#ff4444",
    description: "High-impact montage designed to sell the full project",
    runtimeRange: [30, 180],
    runtimeLabel: "30 SEC - 3 MIN",
    panelRange: [6, 20],
    defaultRuntime: 90,
    pacing: { establishing: 15, action: 35, dialogue: 15, transition: 15, montage: 20 },
    acts: [
      { name: "WORLD", percentage: 25, description: "Establish tone and world" },
      { name: "TENSION", percentage: 40, description: "Escalating conflict montage" },
      { name: "HOOK", percentage: 20, description: "Peak moment / money shot" },
      { name: "TAG", percentage: 15, description: "Title card, release date" },
    ],
    budgetTier: "DERIVED",
    budgetRange: "$2K - $50K (edit only)",
    crewRange: "3-10 CREW",
    shotRecommendations: ["WIDE", "EXTREME CU", "TRACKING", "DUTCH", "LOW ANGLE"],
    notes: "Trailers lie beautifully. Sell the feeling, not the plot. Cut on beats.",
  },
  {
    id: "skit",
    label: "SKIT / SOCIAL",
    shortLabel: "SKIT",
    icon: "📱",
    color: "#88ff00",
    description: "Short-form comedy or social media content. Punch fast, land hard.",
    runtimeRange: [15, 180],
    runtimeLabel: "15 SEC - 3 MIN",
    panelRange: [4, 15],
    defaultRuntime: 60,
    pacing: { establishing: 5, action: 25, dialogue: 40, transition: 5, montage: 25 },
    acts: [
      { name: "SETUP", percentage: 30, description: "Premise established immediately" },
      { name: "ESCALATION", percentage: 40, description: "Comedy builds or situation worsens" },
      { name: "PUNCHLINE", percentage: 30, description: "Payoff — unexpected turn or reveal" },
    ],
    budgetTier: "MICRO",
    budgetRange: "$0 - $5K",
    crewRange: "1-5 CREW",
    shotRecommendations: ["MEDIUM", "CLOSE-UP", "POV", "OTS"],
    notes: "Hook in first 2 seconds or lose the scroll. Vertical format for socials.",
  },
  {
    id: "music_video",
    label: "MUSIC VIDEO",
    shortLabel: "MV",
    icon: "🎵",
    color: "#ff00ff",
    description: "Rhythm-driven visual storytelling synced to a track",
    runtimeRange: [150, 360],
    runtimeLabel: "2.5 - 6 MIN",
    panelRange: [12, 30],
    defaultRuntime: 240,
    pacing: { establishing: 10, action: 25, dialogue: 5, transition: 15, montage: 45 },
    acts: [
      { name: "VERSE 1", percentage: 25, description: "Introduce visual concept" },
      { name: "CHORUS", percentage: 20, description: "Visual peak / hook" },
      { name: "VERSE 2", percentage: 20, description: "Develop or contrast" },
      { name: "BRIDGE", percentage: 15, description: "Visual break or twist" },
      { name: "FINALE", percentage: 20, description: "Climactic visual payoff" },
    ],
    budgetTier: "VARIABLE",
    budgetRange: "$2K - $200K",
    crewRange: "5-40 CREW",
    shotRecommendations: ["TRACKING", "WIDE", "CLOSE-UP", "LOW ANGLE", "DUTCH"],
    notes: "Cut to the beat. Every shot change should feel musical. Performance + narrative.",
  },
  {
    id: "showreel",
    label: "SHOWREEL / DEMO",
    shortLabel: "REEL",
    icon: "✨",
    color: "#00ffff",
    description: "Portfolio highlight reel showcasing best work or capabilities",
    runtimeRange: [30, 180],
    runtimeLabel: "30 SEC - 3 MIN",
    panelRange: [6, 18],
    defaultRuntime: 90,
    pacing: { establishing: 5, action: 30, dialogue: 5, transition: 20, montage: 40 },
    acts: [
      { name: "HOOK", percentage: 15, description: "Best shot first — grab attention" },
      { name: "RANGE", percentage: 55, description: "Showcase variety and skill" },
      { name: "CLOSER", percentage: 30, description: "End with strongest work + CTA" },
    ],
    budgetTier: "EDIT ONLY",
    budgetRange: "$500 - $5K (edit only)",
    crewRange: "1-3 CREW",
    shotRecommendations: ["WIDE", "CLOSE-UP", "TRACKING", "ESTABLISHING"],
    notes: "Start strong, end stronger. Curate ruthlessly. 90 seconds is ideal.",
  },
  {
    id: "short_film",
    label: "SHORT FILM",
    shortLabel: "SHORT",
    icon: "🎞️",
    color: "#ffaa00",
    description: "Complete narrative arc in compressed form. Festival-ready storytelling.",
    runtimeRange: [300, 2400],
    runtimeLabel: "5 - 40 MIN",
    panelRange: [15, 60],
    defaultRuntime: 900,
    pacing: { establishing: 15, action: 25, dialogue: 30, transition: 10, montage: 20 },
    acts: [
      { name: "SETUP", percentage: 25, description: "World, character, inciting incident" },
      { name: "CONFRONTATION", percentage: 50, description: "Rising tension, obstacles, midpoint" },
      { name: "RESOLUTION", percentage: 25, description: "Climax and denouement" },
    ],
    budgetTier: "LOW",
    budgetRange: "$5K - $100K",
    crewRange: "10-30 CREW",
    shotRecommendations: ["ESTABLISHING", "MEDIUM", "CLOSE-UP", "OTS", "WIDE", "TRACKING"],
    notes: "Every scene must earn its runtime. Short films can't afford filler.",
  },
  {
    id: "pilot",
    label: "PILOT EPISODE",
    shortLabel: "PILOT",
    icon: "📡",
    color: "#aa66ff",
    description: "Series opener that sells the world, characters, and hook for more",
    runtimeRange: [1320, 3600],
    runtimeLabel: "22 - 60 MIN",
    panelRange: [30, 80],
    defaultRuntime: 2700,
    pacing: { establishing: 20, action: 20, dialogue: 35, transition: 10, montage: 15 },
    acts: [
      { name: "COLD OPEN", percentage: 10, description: "Hook the audience before titles" },
      { name: "ACT 1", percentage: 20, description: "Introduce world and protagonist" },
      { name: "ACT 2", percentage: 25, description: "First complication, deepen stakes" },
      { name: "ACT 3", percentage: 25, description: "Escalation, midpoint twist" },
      { name: "ACT 4", percentage: 15, description: "Crisis and resolution" },
      { name: "TAG", percentage: 5, description: "Cliffhanger or hook for episode 2" },
    ],
    budgetTier: "HIGH",
    budgetRange: "$100K - $5M",
    crewRange: "30-100 CREW",
    shotRecommendations: ["ESTABLISHING", "MEDIUM", "OTS", "CLOSE-UP", "WIDE", "TRACKING"],
    notes: "The pilot must make the audience need episode 2. End on a question, not an answer.",
  },
  {
    id: "feature",
    label: "FEATURE FILM",
    shortLabel: "FEATURE",
    icon: "🎥",
    color: "#ff6600",
    description: "Full theatrical narrative with three-act structure and complete character arcs",
    runtimeRange: [4800, 10800],
    runtimeLabel: "80 - 180 MIN",
    panelRange: [60, 200],
    defaultRuntime: 6600,
    pacing: { establishing: 15, action: 25, dialogue: 30, transition: 10, montage: 20 },
    acts: [
      { name: "ACT 1", percentage: 25, description: "Setup — world, character, inciting incident" },
      { name: "ACT 2A", percentage: 25, description: "Rising action — fun & games, B-story" },
      { name: "MIDPOINT", percentage: 5, description: "False victory or false defeat" },
      { name: "ACT 2B", percentage: 20, description: "Complications — stakes rise, all is lost" },
      { name: "ACT 3", percentage: 25, description: "Climax, resolution, new equilibrium" },
    ],
    budgetTier: "THEATRICAL",
    budgetRange: "$500K - $200M",
    crewRange: "50-500 CREW",
    shotRecommendations: ["ESTABLISHING", "WIDE", "MEDIUM", "CLOSE-UP", "OTS", "TRACKING", "POV", "BIRDS EYE"],
    notes: "Feature storyboards focus on key sequences. You don't board every shot — board every beat.",
  },
  {
    id: "series",
    label: "SERIES (PER EPISODE)",
    shortLabel: "SERIES",
    icon: "📺",
    color: "#44aaff",
    description: "Episodic structure with recurring elements and seasonal arc threading",
    runtimeRange: [1800, 3600],
    runtimeLabel: "30 - 60 MIN / EP",
    panelRange: [25, 70],
    defaultRuntime: 2700,
    pacing: { establishing: 15, action: 25, dialogue: 35, transition: 10, montage: 15 },
    acts: [
      { name: "PREVIOUSLY", percentage: 5, description: "Recap of relevant threads" },
      { name: "ACT 1", percentage: 20, description: "Episode-specific setup" },
      { name: "ACT 2", percentage: 30, description: "Complication and escalation" },
      { name: "ACT 3", percentage: 25, description: "Crisis and episode climax" },
      { name: "ACT 4", percentage: 15, description: "Resolution + arc advancement" },
      { name: "NEXT", percentage: 5, description: "Tease for next episode" },
    ],
    budgetTier: "HIGH",
    budgetRange: "$200K - $15M / EP",
    crewRange: "40-200 CREW",
    shotRecommendations: ["MEDIUM", "OTS", "CLOSE-UP", "ESTABLISHING", "TRACKING"],
    notes: "Each episode must work alone AND advance the season arc. Reuse establishing shots.",
  },
  {
    id: "documentary",
    label: "DOCUMENTARY",
    shortLabel: "DOC",
    icon: "🔍",
    color: "#66cc88",
    description: "Real-world storytelling blending interviews, B-roll, and archival footage",
    runtimeRange: [1200, 7200],
    runtimeLabel: "20 - 120 MIN",
    panelRange: [20, 80],
    defaultRuntime: 4200,
    pacing: { establishing: 20, action: 10, dialogue: 40, transition: 10, montage: 20 },
    acts: [
      { name: "HOOK", percentage: 10, description: "Compelling opening question or scene" },
      { name: "CONTEXT", percentage: 20, description: "Background and setup" },
      { name: "INVESTIGATION", percentage: 35, description: "Core exploration and interviews" },
      { name: "REVELATION", percentage: 20, description: "Key findings or turning point" },
      { name: "REFLECTION", percentage: 15, description: "Impact, meaning, call to action" },
    ],
    budgetTier: "VARIABLE",
    budgetRange: "$10K - $2M",
    crewRange: "3-30 CREW",
    shotRecommendations: ["MEDIUM", "CLOSE-UP", "WIDE", "ESTABLISHING", "BIRDS EYE"],
    notes: "Board the visual transitions between interview segments. B-roll is king.",
  },
];

// ─── Smart Calculator ────────────────────────────────────────────────────────

export interface ProductionEstimate {
  format: ProductionFormat;
  runtimeSeconds: number;
  runtimeLabel: string;
  panelCount: number;
  panelBreakdown: { type: string; count: number }[];
  actBreakdown: { name: string; panels: number; duration: number }[];
  budgetTier: string;
  budgetRange: string;
  crewRange: string;
  pacingNotes: string;
}

export function calculateProductionEstimate(
  formatId: string,
  runtimeSeconds?: number,
  storyContext?: { genre?: string; mood?: string; director?: string }
): ProductionEstimate | null {
  const format = PRODUCTION_FORMATS.find(f => f.id === formatId);
  if (!format) return null;

  const runtime = runtimeSeconds || format.defaultRuntime;
  const clampedRuntime = Math.max(format.runtimeRange[0], Math.min(format.runtimeRange[1], runtime));

  // Calculate panel count based on runtime and format
  const runtimeRatio = (clampedRuntime - format.runtimeRange[0]) / (format.runtimeRange[1] - format.runtimeRange[0] || 1);
  let panelCount = Math.round(format.panelRange[0] + runtimeRatio * (format.panelRange[1] - format.panelRange[0]));

  // Adjust for story context
  if (storyContext?.genre) {
    const actionGenres = ["ACTION", "THRILLER", "HORROR"];
    const slowGenres = ["DRAMA", "ROMANCE", "MYSTERY"];
    if (actionGenres.includes(storyContext.genre)) panelCount = Math.round(panelCount * 1.15);
    if (slowGenres.includes(storyContext.genre)) panelCount = Math.round(panelCount * 0.9);
  }

  if (storyContext?.director) {
    const fastDirectors = ["JAMES CAMERON", "RIDLEY SCOTT"];
    const slowDirectors = ["ANDREI TARKOVSKY", "TERRENCE MALICK", "DENIS VILLENEUVE"];
    if (fastDirectors.includes(storyContext.director)) panelCount = Math.round(panelCount * 1.1);
    if (slowDirectors.includes(storyContext.director)) panelCount = Math.round(panelCount * 0.85);
  }

  panelCount = Math.max(format.panelRange[0], Math.min(format.panelRange[1], panelCount));

  // Panel type breakdown from pacing
  const panelBreakdown = [
    { type: "ESTABLISHING", count: Math.max(1, Math.round(panelCount * format.pacing.establishing / 100)) },
    { type: "ACTION", count: Math.max(1, Math.round(panelCount * format.pacing.action / 100)) },
    { type: "DIALOGUE", count: Math.max(1, Math.round(panelCount * format.pacing.dialogue / 100)) },
    { type: "TRANSITION", count: Math.max(0, Math.round(panelCount * format.pacing.transition / 100)) },
    { type: "MONTAGE", count: Math.max(0, Math.round(panelCount * format.pacing.montage / 100)) },
  ];

  // Act breakdown
  const actBreakdown = format.acts.map(act => ({
    name: act.name,
    panels: Math.max(1, Math.round(panelCount * act.percentage / 100)),
    duration: Math.round(clampedRuntime * act.percentage / 100),
  }));

  // Runtime label
  let runtimeLabel: string;
  if (clampedRuntime < 60) {
    runtimeLabel = `${clampedRuntime}s`;
  } else if (clampedRuntime < 3600) {
    const mins = Math.floor(clampedRuntime / 60);
    const secs = clampedRuntime % 60;
    runtimeLabel = secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  } else {
    const hrs = Math.floor(clampedRuntime / 3600);
    const mins = Math.floor((clampedRuntime % 3600) / 60);
    runtimeLabel = mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  }

  // Pacing notes based on context
  let pacingNotes = format.notes;
  if (storyContext?.director === "WES ANDERSON") {
    pacingNotes += " Anderson style: Add title cards between acts. Lateral tracking shots dominate.";
  } else if (storyContext?.director === "DAVID LYNCH") {
    pacingNotes += " Lynch style: Allow shots to hold uncomfortably. Silence is a character.";
  } else if (storyContext?.director === "HAYAO MIYAZAKI") {
    pacingNotes += " Miyazaki style: Include quiet contemplation beats. Food scenes are mandatory.";
  }

  return {
    format,
    runtimeSeconds: clampedRuntime,
    runtimeLabel,
    panelCount,
    panelBreakdown,
    actBreakdown,
    budgetTier: format.budgetTier,
    budgetRange: format.budgetRange,
    crewRange: format.crewRange,
    pacingNotes,
  };
}

// Format runtime from seconds to display
export function formatRuntime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}min`;
  }
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function getFormatById(id: string): ProductionFormat | undefined {
  return PRODUCTION_FORMATS.find(f => f.id === id);
}
