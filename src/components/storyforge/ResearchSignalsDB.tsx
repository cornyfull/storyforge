// ─── Research Signals Database ───────────────────────────────────────────────
// Curated genre signals, trending themes, and narrative patterns injected
// silently into AI prompts to improve idea generation quality.

export interface ResearchSignal {
  genre: string;
  signals: string[];
}

export interface ThematicTrend {
  theme: string;
  description: string;
  relevance: string;
}

// Genre-specific narrative signals that inform AI generation
export const GENRE_SIGNALS: ResearchSignal[] = [
  {
    genre: "SCI-FI",
    signals: [
      "AI consciousness and alignment anxiety are dominant themes in 2025-2026 discourse",
      "Solarpunk optimism is emerging as a counter to cyberpunk nihilism",
      "Quantum biology and consciousness studies offer fresh science hooks",
      "Space colonization ethics: who decides who goes, who gets left behind",
      "Digital afterlife and mind uploading raise identity persistence questions",
      "Fermi paradox variations: silence as warning vs silence as mercy",
      "Post-scarcity economics and the meaning crisis when survival is solved",
    ],
  },
  {
    genre: "HORROR",
    signals: [
      "Algorithmic horror: feeds that know you better than you know yourself",
      "Climate grief as body horror — the planet as a failing organism",
      "Parasocial horror: the influencer who needs your attention to survive",
      "Architectural horror: buildings designed to induce specific psychological states",
      "Memory editing horror: the person you were before the procedure",
      "Consent horror: situations where saying yes is the only option",
      "Liminal space aesthetics continue to resonate as existential dread visualized",
    ],
  },
  {
    genre: "THRILLER",
    signals: [
      "Deepfake identity theft creates new paranoia narratives",
      "Whistleblower stories gain urgency with corporate AI development",
      "Genetic surveillance and biometric tracking as thriller infrastructure",
      "Information warfare: the thriller where the weapon is a narrative",
      "Supply chain thrillers: fragile systems that one person can collapse",
      "Algorithmic justice: when the system convicts before the crime",
    ],
  },
  {
    genre: "DRAMA",
    signals: [
      "Caregiver burnout and the invisible labor economy",
      "Intergenerational trauma rendered through speculative metaphor",
      "The loneliness epidemic as dramatic infrastructure",
      "Remote work isolation and the erosion of third places",
      "End-of-life technology and dignity in dying",
      "Neurodivergent perspectives as primary narrative voices",
    ],
  },
  {
    genre: "FANTASY",
    signals: [
      "Mythpunk: remixing mythology through modern identity politics",
      "Ecological fantasy where nature has agency and memory",
      "Craft magic systems tied to real-world skills (cooking, weaving, coding)",
      "Post-colonial fantasy that interrogates the chosen one trope",
      "Urban fantasy noir with gentrification as the real monster",
      "Fairy tale deconstruction through psychological realism",
    ],
  },
  {
    genre: "MYSTERY",
    signals: [
      "Unreliable digital evidence: when screenshots lie and metadata is fabricated",
      "Cold case podcasts as narrative framing device",
      "Crowdsourced investigation and the ethics of amateur sleuthing",
      "Locked-room mysteries in digital spaces: who deleted the server logs",
      "Archaeological mystery: artifacts that rewrite accepted history",
    ],
  },
  {
    genre: "NOIR",
    signals: [
      "Crypto noir: digital currencies, rug pulls, and untraceable money",
      "Gig economy noir: the detective who delivers packages between cases",
      "AI-generated alibi: when your digital twin was somewhere you weren't",
      "Surveillance capitalism as the new corrupt system to investigate",
    ],
  },
  {
    genre: "ACTION",
    signals: [
      "Climate disaster action: survival against escalating environmental collapse",
      "Drone warfare ethics and the distance between killer and killed",
      "Privatized military and corporate warfare scenarios",
      "Infrastructure collapse action: bridges, grids, systems failing in cascade",
    ],
  },
  {
    genre: "ROMANCE",
    signals: [
      "AI companion relationships and the question of authentic connection",
      "Long-distance intimacy through technology and its limitations",
      "Asexual and aromantic representation in romantic narratives",
      "Second-chance romance in post-catastrophe rebuilding scenarios",
    ],
  },
  {
    genre: "COMEDY",
    signals: [
      "Absurdist workplace comedy in AI-adjacent companies",
      "Generational comedy: digital natives parenting analog children",
      "Bureaucratic comedy in speculative settings (DMV of the afterlife, etc.)",
      "Self-aware genre comedy that interrogates its own tropes",
    ],
  },
];

// Cross-genre thematic trends
export const THEMATIC_TRENDS: ThematicTrend[] = [
  { theme: "IDENTITY FLUIDITY", description: "Characters whose identity is unstable, multiple, or transferable", relevance: "Resonates with digital identity, gender discourse, and AI personhood debates" },
  { theme: "SYSTEMIC COLLAPSE", description: "Stories about systems failing — economic, ecological, technological, social", relevance: "Reflects real anxiety about infrastructure fragility and institutional decay" },
  { theme: "CONSCIOUSNESS AS SPECTRUM", description: "Non-binary consciousness: plants, AIs, collectives, hybrids", relevance: "Emerging from neuroscience discoveries and AI development discourse" },
  { theme: "FOUND FAMILY POST-INSTITUTION", description: "Chosen bonds replacing failed traditional structures", relevance: "Resonates with declining trust in institutions and rise of community-based support" },
  { theme: "BODY AS TERRITORY", description: "Physical autonomy as the last frontier — modification, surveillance, ownership", relevance: "Biometric surveillance, reproductive rights, and transhumanism converge" },
  { theme: "DEEP TIME", description: "Stories operating on geological, cosmic, or evolutionary timescales", relevance: "Climate discourse forces reckoning with timescales beyond human experience" },
  { theme: "EPISTEMIC CRISIS", description: "Characters in worlds where truth itself is contested or unknowable", relevance: "Deepfakes, AI-generated content, and information warfare make truth fragile" },
  { theme: "RADICAL EMPATHY", description: "Being forced to experience another's reality — literally or metaphorically", relevance: "Polarization drives hunger for narratives that bridge experiential gaps" },
];

// Get relevant signals for a given genre
export function getGenreSignals(genre: string): string[] {
  const entry = GENRE_SIGNALS.find(g => g.genre === genre.toUpperCase());
  return entry?.signals || [];
}

// Get a random subset of signals for prompt injection (to vary output)
export function getLocalResearchSignals(genre?: string, count: number = 3): string {
  const genreSignals = genre ? getGenreSignals(genre) : [];
  const trendSignals = THEMATIC_TRENDS.map(t => `${t.theme}: ${t.description}`);

  const allSignals = [...genreSignals, ...trendSignals];
  const shuffled = allSignals.sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);

  if (selected.length === 0) return "";

  return `\n\nRESEARCH CONTEXT (use subtly, do not reference directly):\n${selected.map(s => `- ${s}`).join("\n")}`;
}
