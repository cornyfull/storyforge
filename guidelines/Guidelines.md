# Corn's World Builder — Project Memory

## App Identity
- **Name**: Corn's World Builder
- **Tagline**: "Idea to storyboard, powered by AI"
- **Author**: Corn
- **Package name**: `corns-world-builder`
- **App ID**: `com.corns-world-builder.app`
- **Primary brand color**: `#58CC02` (Duolingo green) — used for active states, logo, badges
- **Background**: `#0c0c14` (near-black), sidebar: `#111119`, card/modal: `#1a1a28`

---

## Tech Stack
- **Framework**: React 18 + TypeScript + Vite
- **Routing**: `createHashRouter` (react-router) — hash routing required for Electron file:// compat
- **Styling**: Tailwind CSS (utility classes inline, no separate CSS modules)
- **Animation**: `motion/react` (Framer Motion)
- **Icons**: `lucide-react`
- **Toasts**: `sonner`
- **AI (text)**: OpenAI API — key stored in localStorage, set via AI Settings modal or `VITE_OPENAI_API_KEY` env var
- **AI (images)**: Pollinations AI — completely free, no key needed, generates images from panel descriptions
- **State**: React Context + useState (no Redux/Zustand)
- **Persistence**: `localStorage` (see Storage Keys below)

---

## Storage Keys (localStorage)
| Key | Purpose |
|-----|---------|
| `cwb_storyboards` | All user storyboards (JSON array of `Storyboard` objects) |
| `storyforge_ai_settings` | AI settings: `{ openaiApiKey, openaiModel, enableImageGen, enableDeepScriptMode }` |
| `cwb_saved_ideas` | Saved idea cards from the Idea Generator |

---

## AI Provider Details
- **Provider**: OpenAI API
- **Default model**: `gpt-4.1-mini`
- **Available models**: `gpt-4.1-mini`, `gpt-4o-mini`, `gpt-4o`, `gpt-4.1`
- **Model fallback chain**: If preferred model fails, tries the next one down the chain automatically
- **Images**: Pollinations AI (`https://image.pollinations.ai/prompt/...`) — free, injected into panel `imageUrl` field
- **Deep Script Mode**: When enabled, pulls additional screenplay/quote research prompts from `DirectorWebResearch.tsx` and `DirectorScreenplayResearch.tsx` into the AI system prompt

---

## App Structure / Routing
```
/ (Welcome page)     → Welcome.tsx
/dashboard           → Dashboard.tsx (main shell)
/storyboard/:id      → StoryboardShell.tsx → StoryboardEditor.tsx
```

### Dashboard Tabs (sidebar + mobile bottom nav)
1. **Ideas** — `IdeaGenerator.tsx` — Generate story premises with genre + director style
2. **Saved** — `SavedIdeas.tsx` — Bookmarked idea cards from Idea Generator
3. **Storyboards** — `StoryboardLibrary.tsx` — Library of all storyboards + "Get Inspired" seed section
4. **Settings** (modal, not a tab) — `AISettingsModal.tsx`

---

## Key Components

### `StoryboardStore.tsx`
- React Context providing storyboard CRUD
- Auto-persists every state change to `cwb_storyboards` via `useEffect`
- `loadFromStorage()` filters out legacy `sb-seed-` prefixed IDs (migration)
- Key exports: `useStoryboards()`, `StoryboardProvider`, `Panel`, `Storyboard` interfaces
- Shot types: Wide Shot, Medium Shot, Close-Up, Extreme Close-Up, Over the Shoulder, POV, Bird's Eye, Low Angle, High Angle, Dutch Angle, Tracking, Establishing

### `AIService.tsx`
- **`generateAIStoryboard(premise, genre, panelCount, settings, directorId?)`** — Full storyboard generation, used by Get Inspired section
- **`generateFullStoryboard(...)`** — Alias used by StoryboardEditor for on-demand generation
- **`generateAINextPanelIdeas(...)`** — Single-panel idea refinement for the editor; accepts `refinementContext` (director's note)
- **Short film enforcement**: When `panelCount <= 6`, injects a "SHORT FILM NOTE" telling the AI to structure as a complete micro-story ending at panel N
- **Resolution enforcement**: Last panel is always force-tagged `beatLabel: "Resolution"` in the AI parser regardless of AI output
- **Image generation**: `generatePanelImage(description, directorId?)` calls Pollinations API
- **Settings**: `loadAISettings()`, `saveAISettings()`, `testOpenAIConnection()`, `isOpenAIConfigured()`

### `DirectorStyles.tsx`
- **THE most important AI context file** — contains all director knowledge
- Currently ~2061 lines, 40 directors
- Expansion in progress: target ~5000+ lines, 55-60 directors
- Key exports: `DIRECTOR_STYLES` (array), `getDirectorById(id)`, `getDirectorList()`, `getDirectorsForGenre(genre)`, `buildDirectorPrompt(director)`, `buildDirectorContextPrompt(director)`
- **Director object shape**:
  ```ts
  {
    id: string,              // kebab-case e.g. "stanley-kubrick"
    name: string,
    emoji: string,           // shown on cards e.g. "🎬"
    style: string,           // short descriptor e.g. "Geometric Precision"
    era: string,             // e.g. "1960s–2000s"
    genres: string[],        // used for genre-matching
    description: string,     // brief bio
    visualSignatures: string[],
    colorPalette: string[],
    shotTypes: string[],
    lightingApproach: string[],
    soundDesign: string[],
    editingStyle: string[],
    narrativeStructure: string[],
    characterFraming: string[],
    influencedBy: string[],
    keyFilms: string[],
    promptModifiers: string[], // injected into AI prompts
    sceneApproach: string,
    dialogueStyle: string,
  }
  ```
- **Manga/anime directors added** (or in progress): Naoko Yamada, Yoshiaki Kawajiri, Masashi Kishimoto, Eiichiro Oda, Junji Ito, Tsutomu Nihei
- **Horror/indie directors**: Jordan Peele, Robert Eggers, Ari Aster, Mike Flanagan, Sam Raimi
- **Action/world cinema**: John Woo, Zhang Yimou, Alfonso Cuarón, Edgar Wright, Claire Denis, Agnès Varda, Céline Sciamma

### `DirectorFilmography.tsx`
- Companion to DirectorStyles — scene-by-scene film references for deeper AI context
- Exports `getDirectorWebResearchPrompt()` used when Deep Script Mode is on

### `DirectorWebResearch.tsx` / `DirectorScreenplayResearch.tsx`
- Additional research prompt builders for Deep Script Mode
- Injected into AI system prompt when `settings.enableDeepScriptMode === true`

### `StoryboardLibrary.tsx`
- Main "Storyboards" tab — lists all saved storyboards, lets user create/delete/open
- **"Get Inspired" section** — key feature:
  - Genre pills: Mystery, Sci-Fi, Fantasy, Drama, Romance, Horror, Comedy, Thriller, Adventure
  - Generates 6 seed cards in parallel using `generateAIStoryboard()`
  - Each card picks a random director matched to the selected genre via `getDirectorsForGenre()`
  - Seed cards are **transient** (not in store until user clicks to keep)
  - Cards show spinner while generating, director credit top-right (emoji + name)
  - "Re-roll" button regenerates all 6 for same genre
  - "New Set" button picks a random different genre
  - Clicking a done card saves it via `createStoryboardWithPanels()` and navigates into editor
  - `SeedCard` interface: `{ id, genre, directorId, premise, status: "generating"|"done"|"error", title?, description?, panels? }`
  - `SEED_PREMISES`: curated premise pool per genre (3 per genre), randomly picked on each generation

### `StoryboardEditor.tsx`
- Full storyboard editing interface
- Panel cards with shot type selector, description, action, dialogue, duration, notes fields
- AI "Next Panel Ideas" sidebar — generates 3 suggestions based on current story context
- Director's Note refinement — user can type a note, AI uses it as `🎯 DIRECTOR'S NOTE` context
- Drag-to-reorder panels
- Image generation per panel (calls Pollinations)
- Export functionality

### `IdeaGenerator.tsx`
- Brainstorm tab — generates story premise ideas
- Genre + tone selectors
- "Save" button bookmarks to `cwb_saved_ideas`
- "Use Idea" button pre-loads premise + genre + director into storyboard generation and navigates to Storyboards tab

### `SavedIdeas.tsx` / `SavedIdeasStore.tsx`
- Saved idea cards management
- `useSavedIdeas()` hook from `SavedIdeasStore.tsx`
- Count badge shown in sidebar nav

### `AISettingsModal.tsx`
- Slide-up modal accessed from Settings button (sidebar and mobile header)
- Sections:
  1. OpenAI API key input (password field with show/hide toggle)
  2. Model selector (4 models)
  3. AI Image Generation toggle
  4. Deep Script Mode toggle
  5. Connection diagnostics (Test Connection button → live API ping)
  6. Privacy note
  7. Save button

---

## Design System

### Colors
- Brand green: `#58CC02` (active, logo, badges)
- Green shadow: `#46a302`
- Background: `#0c0c14`
- Sidebar: `#111119`
- Card/modal bg: `#1a1a28`
- Border: `white/[0.06]` or `white/10`
- Text primary: `gray-100`
- Text secondary: `gray-400`
- Text muted: `gray-500`
- Active nav item: `bg-[#58CC02]/10 text-[#58CC02]`
- Violet accent (settings): `violet-500`, `violet-400`
- Amber accent (saved): `amber-400`, `rose-500`

### Layout
- Desktop: fixed left sidebar (w-64) + main content (ml-64)
- Mobile: fixed top header + fixed bottom nav (3 tabs) + scrollable main
- Max content width: `max-w-6xl mx-auto`
- Standard padding: `px-4 sm:px-6 md:px-8 py-5 md:py-8`

### Nav items (sidebar)
- Ideas, Saved (with count badge), Storyboards — tab nav items
- Settings — opens modal (not a tab)
- Mobile bottom nav: Ideas, Saved, Storyboards (3 items, no Settings tab — it's in mobile header)

---

## Storyboard Data Model
```ts
interface Panel {
  id: string;
  shotType: string;      // from SHOT_TYPES list
  description: string;   // scene description
  action: string;        // what's happening physically
  dialogue: string;      // spoken lines
  duration: string;      // e.g. "3s", "5s"
  notes: string;         // director notes
  imageUrl: string;      // Pollinations-generated image URL
  bgColor: string;       // random dark color for card bg
}

interface Storyboard {
  id: string;            // prefixed "sb-{genId()}"
  title: string;
  genre: string;
  description: string;
  directorId?: string;   // links to DIRECTOR_STYLES entry
  createdAt: string;     // ISO date YYYY-MM-DD
  updatedAt: string;
  panels: Panel[];
  coverImage: string;
}
```

---

## AI Prompt Architecture

### Full Storyboard Generation
1. Load director by `directorId` → call `buildDirectorPrompt(director)` → detailed style paragraph injected into system prompt
2. If `enableDeepScriptMode`, also inject `getDirectorWebResearchPrompt()` + `getDirectorScreenplayResearchPrompt()`
3. If `panelCount <= 6`, inject SHORT FILM NOTE (treat as complete micro-story, end definitively at panel N)
4. AI returns JSON array of panels
5. Parser force-tags last panel's `beatLabel` as `"Resolution"` regardless of AI output

### Panel Idea Refinement (editor sidebar)
1. `generateAINextPanelIdeas(refinementContext?)` — passes current story context
2. If `refinementContext` provided → prefixed as `🎯 DIRECTOR'S NOTE: {note}` in prompt
3. Returns 3 `AIPanelIdea` objects with `shotType`, `description`, `action`, `dialogue`, `reasoning`

### Director Context
- `buildDirectorPrompt(director)` → long-form style paragraph for generation
- `buildDirectorContextPrompt(director)` → shorter context for refinement
- Genre matching: `getDirectorsForGenre(genre)` → filters directors whose `genres[]` includes the genre

---

## Features Summary

| Feature | Status | Notes |
|---------|--------|-------|
| Storyboard CRUD | ✅ Done | Full create/edit/delete/reorder panels |
| localStorage persistence | ✅ Done | Auto-saves on every state change |
| AI full storyboard generation | ✅ Done | OpenAI, with director style injection |
| AI panel idea refinement | ✅ Done | In editor sidebar, with director's note |
| Director styles system | ✅ Done | 40 directors, expansion in progress |
| Image generation (Pollinations) | ✅ Done | Free, per-panel, toggleable |
| Deep Script Mode | ✅ Done | Adds screenplay research to prompts |
| Get Inspired section | ✅ Done | 6 parallel seeds, genre filter, re-roll |
| Saved Ideas | ✅ Done | Bookmark + reuse from Idea Generator |
| Mobile responsive | ✅ Done | Bottom nav, fixed header |
| AI Settings modal | ✅ Done | Key, model, image toggle, connection test |
| Manga/anime directors | 🔄 In progress | Agent expanding DirectorStyles.tsx |
| Horror/world cinema directors | 🔄 In progress | Same agent |

---

## Coding Rules for This Project
- Use Tailwind for all styling — no separate CSS files
- Use `motion/react` (not `framer-motion`) for animations
- All localStorage access wrapped in try/catch
- `createHashRouter` — never switch to `createBrowserRouter` (breaks Electron)
- Director IDs are kebab-case strings — always consistent with `DIRECTOR_STYLES` array
- New directors go in `DirectorStyles.tsx` — follow the full object shape exactly
- `generateAIStoryboard` and `generateFullStoryboard` are both valid entry points — don't consolidate without checking both call sites
- Keep file sizes manageable — split large new features into their own files
- Sonner `toast` for user-facing errors/successes
- No Redux, no Zustand — stick with React Context + useState

---

## What Was Changed From Original StoryForge
1. App renamed everywhere to "Corn's World Builder"
2. AI provider switched from Google Gemini → OpenAI API (with Puter.js as an intermediate step)
3. Added full localStorage persistence for storyboards
4. Removed auto-seeding from StoryboardStore — moved to StoryboardLibrary as opt-in "Get Inspired" feature
5. Get Inspired: 6 AI-generated seed cards, genre-filtered, director-attributed, parallel generation
6. Short film enforcement (≤6 panels = complete micro-story with Resolution ending)
7. Resolution tag always force-applied to last panel
8. Director attribution on all generated storyboard cards
9. Director expansion (ongoing): deeply researching all directors + adding manga/anime/horror/world cinema
10. Deep Script Mode toggle for enhanced screenplay research
11. Image generation via Pollinations (free, no key)
