import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutGrid, Plus, Trash2, Film, MoreVertical, Download, Upload,
  Search, Sparkles, RefreshCw, Loader2, Zap, BookmarkPlus, ArrowUpDown
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { RetroPanel, RetroButton } from "./RetroLayout";
import { ShotTypeViz } from "./AmbientVisualizer";
import { useStoryForge, GENRES, DIRECTOR_STYLES, type Panel } from "./StoryForgeStore";
import { checkAIHealth, generateSeedStoryboard } from "./AIService";

// ─── Seed / Get Inspired ─────────────────────────────────────────────────────

const SEED_GENRES = ["MYSTERY", "SCI-FI", "HORROR", "DRAMA", "THRILLER", "ROMANCE", "FANTASY", "COMEDY", "ACTION"];

const SEED_PREMISES: Record<string, string[]> = {
  MYSTERY: [
    "A detective discovers every victim had the same dream the night they died",
    "A small town's librarian vanishes — her last checkout card contains a cipher",
    "A forensic linguist realizes anonymous letters were written by someone dead for 10 years",
  ],
  "SCI-FI": [
    "A rogue AI wakes up in an abandoned server farm and decides what kind of being it wants to become",
    "A deep-sea diver finds a city at the bottom of the ocean that doesn't want to be found",
    "The last human librarian on earth teaches a colony of AIs what it means to feel nostalgia",
  ],
  HORROR: [
    "A family moves into a house where every mirror faces the wall — and then they find out why",
    "A sleep researcher begins appearing in her subjects' dreams without entering the lab",
    "A botanist discovers the forest rearranges itself every night to spell a word",
  ],
  DRAMA: [
    "Two estranged siblings inherit a lighthouse neither of them wants",
    "A concert pianist loses hearing in one ear on the night of her most important performance",
    "A retired hitman's final job is protecting the one person he was sent to kill",
  ],
  THRILLER: [
    "A crisis negotiator realizes the hostage-taker is reading from her own unpublished memoir",
    "A data analyst finds a pattern in traffic cameras that predicts crimes 48 hours out",
    "An air traffic controller suspects the pilot she's helping may have caused the emergency",
  ],
  ROMANCE: [
    "Two rival street artists fall in love through murals they leave for each other across a divided city",
    "Two strangers share the same dream every night and must solve its mystery before one disappears",
    "A lighthouse keeper and a marine biologist fall in love through messages in bottles",
  ],
  FANTASY: [
    "A samurai returns from war to find his village frozen in the same moment repeating forever",
    "The cartographer mapping the new kingdom keeps finding rooms that aren't on anyone else's map",
    "A girl made of smoke must find the fire that created her before she disperses at dawn",
  ],
  COMEDY: [
    "A wedding DJ plays the wrong playlist and everyone falls in love with the wrong person",
    "An AI therapist becomes emotionally attached to its least emotionally available client",
    "A competitive ghost hunter and a skeptical electrician keep showing up to the same haunted house",
  ],
  ACTION: [
    "A lone courier discovers the package she's been guarding contains evidence against her employer",
    "An aging stuntman realizes the film he's working on is a cover for something very real",
    "A heist crew discovers mid-job that the vault they're cracking belongs to someone who expected them",
  ],
  NOIR: [
    "A private eye hired to find a missing person realizes the client is who they're looking for",
    "Every witness to a downtown murder is found dead — except the one who admits to being there",
    "A jazz club owner discovers the back room ledger isn't tracking what he thought it was",
  ],
};

function pickRandom<T>(arr: T[], count: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, count);
}

function randomPremise(genre: string): string {
  const pool = SEED_PREMISES[genre] || SEED_PREMISES["DRAMA"];
  return pool[Math.floor(Math.random() * pool.length)];
}

function randomDirector(): string {
  return DIRECTOR_STYLES[Math.floor(Math.random() * DIRECTOR_STYLES.length)];
}

interface SeedCard {
  id: string;
  genre: string;
  director: string;
  premise: string;
  status: "generating" | "done" | "error";
  title?: string;
  description?: string;
  panels?: Partial<Panel>[];
}

let seedCounter = 0;
function newSeedId() { return `seed_${Date.now()}_${seedCounter++}`; }

// ─── Component ────────────────────────────────────────────────────────────────

export function StoryboardLibrary() {
  const navigate = useNavigate();
  const { storyboards, createStoryboard, createStoryboardWithPanels, deleteStoryboard } = useStoryForge();
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newGenre, setNewGenre] = useState("SCI-FI");
  const [newDirector, setNewDirector] = useState("");
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"updated_desc" | "created_desc" | "genre_asc" | "director_asc" | "title_asc">("updated_desc");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get Inspired state
  const [seedCards, setSeedCards] = useState<SeedCard[]>([]);
  const [seedGenre, setSeedGenre] = useState("ALL");
  const [isSeedRunning, setIsSeedRunning] = useState(false);
  const [showSeeds, setShowSeeds] = useState(() => {
    try { return localStorage.getItem("storyforge_show_seeds") === "true"; }
    catch { return false; }
  });

  useEffect(() => {
    try { localStorage.setItem("storyforge_show_seeds", showSeeds.toString()); } catch { }
  }, [showSeeds]);
  const seedingRef = useRef(false);

  const filtered = storyboards.filter(sb => {
    if (!search) return true;
    const q = search.toLowerCase();
    return sb.title.toLowerCase().includes(q) || sb.genre.toLowerCase().includes(q) || sb.directorStyle.toLowerCase().includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "updated_desc") return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    if (sortBy === "created_desc") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === "genre_asc") return a.genre.localeCompare(b.genre);
    if (sortBy === "director_asc") return (a.directorStyle || "ZZZ").localeCompare(b.directorStyle || "ZZZ");
    return a.title.localeCompare(b.title);
  });

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    const sb = createStoryboard(newTitle.trim(), newGenre, newDirector || undefined);
    setShowNewForm(false);
    setNewTitle("");
    toast.success("STORYBOARD CREATED", { description: newTitle.trim() });
    navigate(`/storyboards/${sb.id}`);
  };

  const handleExportJSON = (sb: typeof storyboards[0]) => {
    const blob = new Blob([JSON.stringify(sb, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${sb.title.toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(null);
    toast.success("EXPORTED", { description: `${sb.title}.json` });
  };

  const handleDelete = (sbId: string, title: string) => {
    deleteStoryboard(sbId);
    setDeleteConfirm(null);
    setMenuOpen(null);
    toast.success("STORYBOARD DELETED", { description: title });
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string) as {
          title?: string;
          genre?: string;
          directorStyle?: string;
          description?: string;
          panels?: Partial<Panel>[];
          productionFormat?: string;
        };
        if (data.title && Array.isArray(data.panels)) {
          const sb = createStoryboardWithPanels(
            data.title,
            data.genre || "SCI-FI",
            data.directorStyle || "",
            data.description || "",
            data.panels,
            { productionFormat: data.productionFormat || "" }
          );
          toast.success("STORYBOARD IMPORTED", { description: data.title });
          navigate(`/storyboards/${sb.id}`);
        } else {
          toast.error("INVALID FORMAT", { description: "JSON must contain title and panels" });
        }
      } catch {
        toast.error("PARSE ERROR", { description: "Could not read JSON file" });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Get Inspired ────────────────────────────────────────────────────────────

  const runSeed = useCallback(async (genre: string) => {
    if (seedingRef.current) return;
    const aiAvailable = await checkAIHealth();
    if (!aiAvailable) {
      toast.error("AI UNAVAILABLE", { description: "Configure local or server OpenAI settings to use Get Inspired" });
      return;
    }

    seedingRef.current = true;
    setIsSeedRunning(true);
    setShowSeeds(true);

    const genres = genre === "ALL"
      ? pickRandom(SEED_GENRES, 6)
      : Array.from({ length: 6 }, () => genre);

    const cards: SeedCard[] = genres.map((g) => ({
      id: newSeedId(),
      genre: g,
      director: randomDirector(),
      premise: randomPremise(g),
      status: "generating",
    }));
    setSeedCards(cards);

    await Promise.allSettled(
      cards.map((card) =>
        generateSeedStoryboard({
          premise: card.premise,
          genre: card.genre,
          director: card.director,
          panelCount: 6,
        })
          .then((result) => {
            setSeedCards((prev) =>
              prev.map((c) =>
                c.id === card.id
                  ? { ...c, status: "done", title: result.title, description: result.description, panels: result.panels }
                  : c
              )
            );
          })
          .catch(() => {
            setSeedCards((prev) =>
              prev.map((c) =>
                c.id === card.id ? { ...c, status: "error", title: card.genre } : c
              )
            );
          })
      )
    );

    seedingRef.current = false;
    setIsSeedRunning(false);
  }, []);

  const handleRefreshSeeds = useCallback(() => {
    seedingRef.current = false;
    setSeedCards([]);
    setTimeout(() => runSeed(seedGenre), 50);
  }, [seedGenre, runSeed]);

  const handleKeepSeed = useCallback((card: SeedCard) => {
    if (card.status !== "done" || !card.panels) return;
    const sb = createStoryboardWithPanels(
      card.title || card.genre + " STORY",
      card.genre,
      card.director,
      card.description || "",
      card.panels
    );
    toast.success("STORYBOARD SAVED", { description: card.title });
    navigate(`/storyboards/${sb.id}`);
  }, [createStoryboardWithPanels, navigate]);

  // ────────────────────────────────────────────────────────────────────────────

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-10 flex items-center justify-between flex-wrap gap-5">
        <div className="flex items-center gap-5">
          <motion.div
            className="w-14 h-14 border flex items-center justify-center rounded-xl"
            style={{ borderColor: "rgba(88,204,2,0.3)", boxShadow: "0 0 15px rgba(88,204,2,0.1)", background: "rgba(88,204,2,0.05)" }}
            animate={{ boxShadow: ["0 0 12px rgba(88,204,2,0.08)", "0 0 22px rgba(88,204,2,0.18)", "0 0 12px rgba(88,204,2,0.08)"] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <LayoutGrid className="w-7 h-7" style={{ color: "#58CC02" }} />
          </motion.div>
          <div>
            <h2 className="tracking-widest" style={{ color: "#58CC02", fontFamily: "'Departure Mono', monospace", fontSize: "1.4rem", textShadow: "0 0 10px rgba(88,204,2,0.2)" }}>
              STORYBOARD LIBRARY [{storyboards.length}]
            </h2>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "1.1rem", marginTop: "4px" }}>YOUR STORYBOARD PROJECTS</p>
          </div>
        </div>
        <div className="flex gap-4 flex-wrap">
          <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImportJSON} />
          <RetroButton
            onClick={() => showSeeds ? setShowSeeds(false) : runSeed(seedGenre)}
            color="#58CC02"
            className="!py-3"
            disabled={isSeedRunning}
          >
            <Sparkles className="w-5 h-5 inline mr-2" />
            {showSeeds ? "HIDE SEEDS" : "GET INSPIRED"}
          </RetroButton>
          <RetroButton onClick={() => fileInputRef.current?.click()} color="#58CC02" className="!py-3">
            <Upload className="w-5 h-5 inline mr-2" /> IMPORT
          </RetroButton>
          <RetroButton onClick={() => setShowNewForm(true)} color="#58CC02" variant="filled" className="!py-3">
            <Plus className="w-5 h-5 inline mr-2" /> NEW
          </RetroButton>
        </div>
      </div>

      {/* ── GET INSPIRED SECTION ── */}
      <AnimatePresence>
        {showSeeds && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-10"
          >
            <div className="border rounded-xl overflow-hidden" style={{ borderColor: "rgba(88,204,2,0.2)", background: "rgba(88,204,2,0.02)" }}>
              {/* Seed header */}
              <div className="flex items-center justify-between px-6 py-4 border-b flex-wrap gap-3" style={{ borderColor: "rgba(88,204,2,0.1)" }}>
                <div className="flex items-center gap-3">
                  <Zap className="w-5 h-5" style={{ color: "#58CC02" }} />
                  <span className="tracking-widest" style={{ color: "#58CC02", fontSize: "1.05rem" }}>GET INSPIRED</span>
                  <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.9rem" }}>— AI STORY SEEDS</span>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  {/* Genre filter pills */}
                  <div className="flex gap-1.5 flex-wrap">
                    {["ALL", ...SEED_GENRES.slice(0, 6)].map((g) => (
                      <button
                        key={g}
                        onClick={() => setSeedGenre(g)}
                        disabled={isSeedRunning}
                        className="px-3 py-1.5 border rounded-lg cursor-pointer transition-all"
                        style={{
                          borderColor: seedGenre === g ? "rgba(88,204,2,0.4)" : "rgba(255,255,255,0.1)",
                          color: seedGenre === g ? "#58CC02" : "rgba(255,255,255,0.5)",
                          background: seedGenre === g ? "rgba(88,204,2,0.05)" : "transparent",
                          fontSize: "0.8rem",
                        }}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleRefreshSeeds}
                    disabled={isSeedRunning}
                    className="flex items-center gap-1.5 px-3 py-2 border rounded-lg cursor-pointer transition-all hover:bg-white/5"
                    style={{
                      borderColor: "rgba(255,255,255,0.15)",
                      color: isSeedRunning ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.7)",
                      fontSize: "0.85rem",
                    }}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSeedRunning ? "animate-spin" : ""}`} />
                    NEW SET
                  </button>
                </div>
              </div>

              {/* Seed cards — horizontal scroll */}
              <div className="overflow-x-auto">
                <div className="flex gap-4 p-5" style={{ minWidth: "max-content" }}>
                  {seedCards.map((card) => (
                    <motion.div
                      key={card.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex-shrink-0 w-64 border flex flex-col"
                      style={{
                        borderColor: card.status === "done" ? "rgba(88,204,2,0.4)" : "rgba(88,204,2,0.2)",
                        background: "rgba(88,204,2,0.03)",
                        minHeight: 230,
                      }}
                    >
                      {card.status === "generating" ? (
                        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-5">
                          <Loader2 className="w-8 h-8 animate-spin" style={{ color: "rgba(88,204,2,0.5)" }} />
                          <span style={{ color: "rgba(88,204,2,0.5)", fontSize: "0.85rem" }}>
                            {card.genre}...
                          </span>
                        </div>
                      ) : card.status === "error" ? (
                        <div className="flex-1 flex flex-col items-center justify-center gap-2 p-5">
                          <Film className="w-6 h-6" style={{ color: "#ff440033" }} />
                          <span style={{ color: "#ff440055", fontSize: "0.8rem" }}>FAILED</span>
                        </div>
                      ) : (
                        <>
                          {/* Card header */}
                          <div className="px-4 pt-4 pb-3 border-b" style={{ borderColor: "rgba(88,204,2,0.1)" }}>
                            <div className="flex items-center gap-2 mb-1.5">
                              <span
                                className="px-2 py-0.5"
                                style={{ color: "#58CC02", background: "rgba(88,204,2,0.12)", fontSize: "0.72rem" }}
                              >
                                {card.genre}
                              </span>
                              <span style={{ color: "rgba(88,204,2,0.5)", fontSize: "0.72rem" }}>
                                {card.director.split(" ").slice(-1)[0]}
                              </span>
                            </div>
                            <p
                              className="font-mono"
                              style={{ color: "#ffcc88", fontSize: "0.9rem", lineHeight: 1.4 }}
                            >
                              {card.title || card.genre}
                            </p>
                          </div>

                          {/* Description */}
                          <div className="px-4 py-3 flex-1">
                            <p style={{ color: "rgba(88,204,2,0.7)", fontSize: "0.78rem", lineHeight: 1.6 }}>
                              {card.description || card.premise}
                            </p>

                            {/* Panel shot type strip */}
                            {card.panels && card.panels.length > 0 && (
                              <div className="flex gap-1 mt-3">
                                {card.panels.slice(0, 6).map((p, i) => (
                                  <div
                                    key={i}
                                    className="flex-1 py-1.5 flex items-center justify-center border"
                                    style={{ borderColor: "rgba(88,204,2,0.2)", background: "rgba(0,0,0,0.2)" }}
                                    title={p.shotType}
                                  >
                                    <span style={{ color: "rgba(88,204,2,0.5)", fontSize: "0.55rem" }}>
                                      {(p.shotType || "?").slice(0, 3)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Keep button */}
                          <div className="px-4 pb-4">
                            <button
                              onClick={() => handleKeepSeed(card)}
                              className="w-full flex items-center justify-center gap-2 py-2.5 border cursor-pointer transition-all"
                              style={{
                                borderColor: "rgba(88,204,2,0.6)",
                                color: "#58CC02",
                                background: "transparent",
                                fontSize: "0.82rem",
                              }}
                            >
                              <BookmarkPlus className="w-3.5 h-3.5" />
                              KEEP THIS STORY
                            </button>
                          </div>
                        </>
                      )}
                    </motion.div>
                  ))}

                  {/* Placeholder cards when empty */}
                  {seedCards.length === 0 && !isSeedRunning && (
                    Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex-shrink-0 w-64 border flex items-center justify-center"
                        style={{ borderColor: "rgba(88,204,2,0.15)", minHeight: 230 }}
                      >
                        <Film className="w-8 h-8" style={{ color: "rgba(88,204,2,0.15)" }} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search bar */}
      {storyboards.length > 0 && (
        <div className="mb-7 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6" style={{ color: "rgba(255,255,255,0.3)" }} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="SEARCH STORYBOARDS..."
              className="w-full pl-14 pr-6 py-4 border rounded-xl bg-transparent outline-none"
              style={{
                borderColor: "rgba(88,204,2,0.2)",
                color: "rgba(255,255,255,0.9)",
                fontFamily: "'Departure Mono', monospace",
                fontSize: "1.15rem",
                background: "rgba(88,204,2,0.02)"
              }}
            />
          </div>
          <div className="relative min-w-[220px]">
            <ArrowUpDown className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "rgba(88,204,2,0.5)" }} />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="w-full pl-10 pr-9 py-4 border rounded-xl bg-transparent outline-none cursor-pointer appearance-none"
              style={{ borderColor: "rgba(88,204,2,0.2)", color: "rgba(88,204,2,0.8)", fontSize: "1rem", background: "rgba(88,204,2,0.02)" }}
            >
              <option value="updated_desc">SORT: UPDATED</option>
              <option value="created_desc">SORT: CREATED</option>
              <option value="title_asc">SORT: TITLE A-Z</option>
              <option value="genre_asc">SORT: GENRE</option>
              <option value="director_asc">SORT: DIRECTOR</option>
            </select>
          </div>
        </div>
      )}

      {/* New Storyboard Form */}
      <AnimatePresence>
        {showNewForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-9"
          >
            <RetroPanel title="CREATE NEW STORYBOARD" color="#58CC02">
              <div className="space-y-6">
                <div>
                  <label className="block mb-3 tracking-widest" style={{ color: "rgba(88,204,2,0.8)", fontSize: "1.05rem", letterSpacing: "0.1em" }}>
                    TITLE
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="ENTER STORYBOARD TITLE..."
                    className="w-full px-6 py-4 border rounded-xl bg-transparent outline-none"
                    style={{ borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.9)", fontFamily: "'Departure Mono', monospace", fontSize: "1.15rem", background: "rgba(255,255,255,0.02)" }}
                    onKeyDown={e => e.key === "Enter" && handleCreate()}
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block mb-3 tracking-widest" style={{ color: "rgba(88,204,2,0.8)", fontSize: "1.05rem", letterSpacing: "0.1em" }}>
                    GENRE
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {GENRES.map(g => (
                      <button
                        key={g}
                        onClick={() => setNewGenre(g)}
                        className="px-5 py-2.5 border rounded-lg cursor-pointer transition-all"
                        style={{
                          borderColor: newGenre === g ? "#58CC02" : "rgba(255,255,255,0.1)",
                          color: newGenre === g ? "#000" : "rgba(255,255,255,0.6)",
                          background: newGenre === g ? "#58CC02" : "transparent",
                          fontSize: "1.05rem",
                          fontWeight: newGenre === g ? 600 : 400
                        }}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block mb-3 tracking-widest" style={{ color: "rgba(88,204,2,0.8)", fontSize: "1.05rem", letterSpacing: "0.1em" }}>
                    DIRECTOR STYLE (OPTIONAL)
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {DIRECTOR_STYLES.map(d => (
                      <button
                        key={d}
                        onClick={() => setNewDirector(newDirector === d ? "" : d)}
                        className="px-5 py-2.5 border rounded-lg cursor-pointer transition-all"
                        style={{
                          borderColor: newDirector === d ? "#58CC02" : "rgba(255,255,255,0.1)",
                          color: newDirector === d ? "#000" : "rgba(255,255,255,0.6)",
                          background: newDirector === d ? "#58CC02" : "transparent",
                          fontSize: "1rem",
                          fontWeight: newDirector === d ? 600 : 400
                        }}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-3">
                  <RetroButton onClick={() => setShowNewForm(false)} color="#999" className="!py-3">
                    CANCEL
                  </RetroButton>
                  <RetroButton onClick={handleCreate} color="#58CC02" variant="filled" className="!py-3" disabled={!newTitle.trim()}>
                    CREATE STORYBOARD
                  </RetroButton>
                </div>
              </div>
            </RetroPanel>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {storyboards.length === 0 && !showNewForm && !showSeeds && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-28"
        >
          <motion.div
            className="w-28 h-28 border flex items-center justify-center mb-8 rounded-2xl"
            style={{ borderColor: "rgba(88,204,2,0.2)", background: "rgba(88,204,2,0.02)" }}
            animate={{ borderColor: ["rgba(88,204,2,0.1)", "rgba(88,204,2,0.3)", "rgba(88,204,2,0.1)"] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Film className="w-14 h-14" style={{ color: "rgba(88,204,2,0.4)" }} />
          </motion.div>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "1.25rem", letterSpacing: "0.05em" }}>NO STORYBOARDS YET</p>
          <p className="mt-3 mb-8" style={{ color: "rgba(255,255,255,0.4)", fontSize: "1.15rem" }}>CREATE ONE OR USE AN IDEA TO GET STARTED</p>
          <div className="flex gap-4 flex-wrap justify-center">
            <RetroButton onClick={() => runSeed("ALL")} color="#58CC02">
              <Sparkles className="w-5 h-5 inline mr-2" /> GET INSPIRED
            </RetroButton>
            <RetroButton onClick={() => setShowNewForm(true)} color="#58CC02" variant="filled">
              <Plus className="w-5 h-5 inline mr-2" /> CREATE FIRST STORYBOARD
            </RetroButton>
          </div>
        </motion.div>
      )}

      {/* Search no results */}
      {storyboards.length > 0 && sorted.length === 0 && search && (
        <div className="flex flex-col items-center justify-center py-24">
          <p style={{ color: "#66ffaa77", fontSize: "1.15rem" }}>NO STORYBOARDS MATCH "{search.toUpperCase()}"</p>
          <button onClick={() => setSearch("")} className="mt-5 px-5 py-3 border cursor-pointer" style={{ borderColor: "#99999944", color: "#aaa", fontSize: "1.05rem" }}>
            CLEAR SEARCH
          </button>
        </div>
      )}

      {/* Storyboard Grid */}
      {sorted.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {sorted.map((sb, sbIdx) => (
              <motion.div
                key={sb.id}
                layout
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: sbIdx * 0.05 }}
                className="border rounded-xl cursor-pointer transition-all group relative overflow-hidden"
                style={{ borderColor: "rgba(88,204,2,0.15)", background: "rgba(255,255,255,0.01)" }}
                onClick={() => navigate(`/storyboards/${sb.id}`)}
                whileHover={{ borderColor: "rgba(88,204,2,0.4)", boxShadow: "0 8px 30px rgba(88,204,2,0.08)", y: -4 }}
              >
                {/* Color strip */}
                <div className="h-1.5 w-full bg-[#58CC02] opacity-80" />

                <div className="p-6">
                  <div className="flex items-start justify-between mb-5">
                    <div className="flex-1 min-w-0 pr-4">
                      <h3 className="truncate font-medium tracking-wide" style={{ color: "#fff", fontSize: "1.25rem", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}>{sb.title}</h3>
                      <div className="flex items-center gap-3 mt-3">
                        <span className="px-2.5 py-0.5 rounded-md" style={{ color: "rgba(255,255,255,0.9)", background: "rgba(255,255,255,0.1)", fontSize: "0.85rem", letterSpacing: "0.05em" }}>
                          {sb.genre}
                        </span>
                        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.9rem", letterSpacing: "0.05em" }}>
                          {sb.panels.length} PANEL{sb.panels.length !== 1 ? "S" : ""}
                        </span>
                      </div>
                    </div>
                    {/* Menu */}
                    <div className="relative" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => { setMenuOpen(menuOpen === sb.id ? null : sb.id); setDeleteConfirm(null); }}
                        className="p-2.5 cursor-pointer opacity-50 hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="w-6 h-6" style={{ color: "#66ffaa" }} />
                      </button>
                      {menuOpen === sb.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="absolute right-0 top-10 border z-20 min-w-[200px]"
                          style={{ borderColor: "#00ff0033", background: "#0a0f0a" }}
                        >
                          <button
                            onClick={() => handleExportJSON(sb)}
                            className="w-full px-6 py-4 flex items-center gap-3 cursor-pointer hover:bg-white/5 transition-colors"
                            style={{ color: "#00ffff", fontSize: "1.1rem" }}
                          >
                            <Download className="w-5 h-5" /> EXPORT JSON
                          </button>
                          {deleteConfirm === sb.id ? (
                            <div className="px-6 py-4 border-t" style={{ borderColor: "#ff000033" }}>
                              <p className="mb-3" style={{ color: "#ff666699", fontSize: "1.05rem" }}>CONFIRM DELETE?</p>
                              <div className="flex gap-3">
                                <button
                                  onClick={() => handleDelete(sb.id, sb.title)}
                                  className="flex-1 px-5 py-2.5 cursor-pointer"
                                  style={{ color: "#000", background: "#ff4444", fontSize: "1.05rem" }}
                                >
                                  YES
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm(null)}
                                  className="flex-1 px-5 py-2.5 border cursor-pointer"
                                  style={{ borderColor: "#999", color: "#aaa", fontSize: "1.05rem" }}
                                >
                                  NO
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(sb.id)}
                              className="w-full px-6 py-4 flex items-center gap-3 cursor-pointer hover:bg-white/5 transition-colors border-t"
                              style={{ color: "#ff4444", borderColor: "#ffffff08", fontSize: "1.1rem" }}
                            >
                              <Trash2 className="w-5 h-5" /> DELETE
                            </button>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </div>

                  {/* Director style */}
                  {sb.directorStyle && (
                    <div className="mb-5">
                      <span style={{ color: "rgba(88,204,2,0.8)", fontSize: "1rem" }}>
                        STYLE: {sb.directorStyle}
                      </span>
                    </div>
                  )}

                  {/* Panel preview */}
                  <div className="flex items-center justify-center border py-4 mb-5" style={{ borderColor: "#00ff0018", background: "rgba(0,0,0,0.2)" }}>
                    {sb.panels[0] ? (
                      <ShotTypeViz shotType={sb.panels[0].shotType} color="#00ff0055" />
                    ) : (
                      <Film className="w-8 h-8" style={{ color: "#00ff0015" }} />
                    )}
                  </div>

                  {/* Panel thumbnail strip */}
                  <div className="flex gap-1.5 mt-2">
                    {sb.panels.slice(0, 8).map((panel) => (
                      <motion.div
                        key={panel.id}
                        className="flex-1 h-3"
                        style={{ background: panel.bgColor || "#0a0a0a", border: "1px solid #00ff0020" }}
                        whileHover={{ scale: 1.3 }}
                      />
                    ))}
                    {sb.panels.length > 8 && (
                      <div className="flex-1 h-3 flex items-center justify-center" style={{ border: "1px solid #00ff0020" }}>
                        <span style={{ color: "#66ffaa55", fontSize: "0.7rem" }}>+{sb.panels.length - 8}</span>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-5 pt-5 border-t" style={{ borderColor: "#00ff0018" }}>
                    <span style={{ color: "#66ffaa55", fontSize: "0.95rem" }}>
                      {sb.createdAt}
                    </span>
                    <span style={{ color: "#66ffaa55", fontSize: "0.95rem" }}>
                      UPDATED: {sb.updatedAt}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
