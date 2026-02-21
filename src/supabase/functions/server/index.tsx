import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js@2'
import * as kv from './kv_store.tsx'

const app = new Hono()

app.use('*', cors())
app.use('*', logger(console.log))

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

const PREFIX = '/make-server-f99fea67'
const OPENAI_MODELS_URL = 'https://api.openai.com/v1/models/gpt-4o-mini'
const HEALTH_CACHE_TTL_MS = 60_000

// ═══════════════════════════════════════════════════════════════════════════════
// SETTINGS — API KEY MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

const KV_OPENAI_KEY = 'storyforge-settings-openai-key'
const SETTINGS_ADMIN_TOKEN = Deno.env.get('STORYFORGE_ADMIN_TOKEN') || Deno.env.get('STORYFORGE_SETTINGS_TOKEN') || ''
let openAIHealthCache: { available: boolean; reason: string; checkedAt: number } | null = null

// Get the OpenAI key: check env var first, then KV store fallback
async function getOpenAIKeyAsync(): Promise<string | null> {
  const envKey = Deno.env.get('OPENAI_API_KEY')
  if (envKey) return envKey
  try {
    const stored = await kv.get(KV_OPENAI_KEY) as string | null
    return stored || null
  } catch {
    return null
  }
}

function requireSettingsWriteAuth(c: any) {
  if (!SETTINGS_ADMIN_TOKEN) {
    return c.json({ error: 'Server key writes disabled. Set STORYFORGE_ADMIN_TOKEN to enable.' }, 503)
  }
  const provided = c.req.header('x-storyforge-admin-token') || c.req.header('x-admin-token') || ''
  if (provided !== SETTINGS_ADMIN_TOKEN) {
    return c.json({ error: 'Unauthorized server settings write.' }, 403)
  }
  return null
}

async function probeOpenAIHealth(): Promise<{ available: boolean; reason: string }> {
  const apiKey = await getOpenAIKeyAsync()
  if (!apiKey) return { available: false, reason: 'missing_api_key' }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8_000)
  try {
    const res = await fetch(OPENAI_MODELS_URL, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
    })
    if (res.ok) return { available: true, reason: 'ok' }
    if (res.status === 401 || res.status === 403) return { available: false, reason: 'invalid_api_key' }
    return { available: false, reason: `openai_http_${res.status}` }
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error))
    return { available: false, reason: err.name === 'AbortError' ? 'timeout' : 'network_error' }
  } finally {
    clearTimeout(timer)
  }
}

app.get(`${PREFIX}/settings/api-key/status`, async (c) => {
  try {
    const envKey = !!Deno.env.get('OPENAI_API_KEY')
    let kvKey = false
    try {
      const stored = await kv.get(KV_OPENAI_KEY) as string | null
      kvKey = !!stored && stored.length > 0
    } catch { /* ignore */ }
    return c.json({
      configured: envKey || kvKey,
      source: envKey ? 'environment' : kvKey ? 'user' : 'none',
      writable: !!SETTINGS_ADMIN_TOKEN,
      requiresAdminToken: true,
    })
  } catch (error) {
    console.log(`Settings status error: ${error.message}`)
    return c.json({ error: 'Failed to check settings', details: error.message }, 500)
  }
})

app.post(`${PREFIX}/settings/api-key`, async (c) => {
  try {
    const authError = requireSettingsWriteAuth(c)
    if (authError) return authError

    const { apiKey } = await c.req.json()
    if (!apiKey || typeof apiKey !== 'string' || !apiKey.startsWith('sk-')) {
      return c.json({ error: 'Invalid API key format. Must start with sk-' }, 400)
    }
    await kv.set(KV_OPENAI_KEY, apiKey)
    openAIHealthCache = null
    console.log('OpenAI API key saved to KV store')
    return c.json({ success: true, source: 'user' })
  } catch (error) {
    console.log(`Save API key error: ${error.message}`)
    return c.json({ error: 'Failed to save API key', details: error.message }, 500)
  }
})

app.delete(`${PREFIX}/settings/api-key`, async (c) => {
  try {
    const authError = requireSettingsWriteAuth(c)
    if (authError) return authError

    await kv.del(KV_OPENAI_KEY)
    openAIHealthCache = null
    console.log('OpenAI API key removed from KV store')
    return c.json({ success: true })
  } catch (error) {
    console.log(`Delete API key error: ${error.message}`)
    return c.json({ error: 'Failed to remove API key', details: error.message }, 500)
  }
})

// ═══════════════════════════════════════════════════════════════════════════════
// AI IDEA GENERATION
// ═══════════════════════════════════════════════════════════════════════════════

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions'

// Note: getOpenAIKey is now getOpenAIKeyAsync() defined above in SETTINGS section

// Build the system prompt for idea generation
function buildIdeaSystemPrompt(config: {
  genre?: string
  director?: string
  mood?: string
  themes?: string[]
  count?: number
  freeformPrompt?: string
  researchSignals?: string
}): string {
  const count = config.count || 6

  let system = `You are StoryForge, an elite AI story concept generator specializing in cinematic, psychologically rich, visually distinctive story ideas for storyboard creation.

Generate exactly ${count} original, deeply inventive story concepts. Each must be genuinely unique — not variations on a theme.

OUTPUT FORMAT: Return a JSON array. Each element must have these exact fields:
{
  "title": "UPPERCASE TITLE (2-3 words, punchy, evocative)",
  "logline": "One compelling sentence that sells the concept",
  "premise": "3-5 sentences expanding the logline into a vivid setup. Include character names, specific details, and a hook that makes the reader need to know what happens next",
  "genre": "ONE of: SCI-FI, HORROR, MYSTERY, FANTASY, DRAMA, COMEDY, THRILLER, ROMANCE, ACTION, NOIR",
  "mood": "2-3 word emotional tone descriptor",
  "visualTone": "Specific visual/cinematographic description — reference real techniques, color palettes, composition styles",
  "themes": ["theme1", "theme2", "theme3"],
  "hookQuestion": "A question that makes the reader unable to stop thinking about this story",
  "suggestedDirector": "ONE of: WES ANDERSON, CHRISTOPHER NOLAN, DENIS VILLENEUVE, RIDLEY SCOTT, DAVID LYNCH, STANLEY KUBRICK, ANDREI TARKOVSKY, HAYAO MIYAZAKI, GUILLERMO DEL TORO, JAMES CAMERON, SPIKE JONZE, TERRENCE MALICK"
}

QUALITY STANDARDS:
- Premises must include specific character names, locations, and details
- Visual tones must reference concrete cinematic techniques
- Hook questions should be genuinely haunting or fascinating
- Avoid cliches: no "chosen ones", no "waking up with amnesia", no generic "AI uprising"
- Each idea should feel like a pitch for an A24/Neon/Focus Features film
- Themes should be psychologically rich, not surface-level
- Directors should match the aesthetic, not be random`

  if (config.genre) {
    system += `\n\nGENRE CONSTRAINT: All ${count} ideas must be in the ${config.genre} genre.`
  }

  if (config.director) {
    system += `\n\nDIRECTOR LENS — ${config.director}:
All ideas should feel like they belong in this director's filmography. Match their:
- Visual language and composition style
- Thematic obsessions
- Narrative structure preferences
- Tonal range and emotional register
Set suggestedDirector to "${config.director}" for all ideas.`
  }

  if (config.mood) {
    system += `\n\nMOOD DIRECTION: Lean toward "${config.mood}" emotional tones.`
  }

  if (config.themes && config.themes.length > 0) {
    system += `\n\nTHEMATIC SEEDS: Incorporate these themes: ${config.themes.join(', ')}`
  }

  if (config.freeformPrompt) {
    system += `\n\nUSER CREATIVE DIRECTION: "${config.freeformPrompt}"`
  }

  if (config.researchSignals) {
    system += config.researchSignals
  }

  system += `\n\nReturn ONLY the JSON array. No markdown, no wrapping, no explanation.`

  return system
}

// Build system prompt for runtime expansion
function buildExpansionSystemPrompt(runtimeMinutes: number, panelCount: number, formatContext?: {
  formatLabel?: string
  shotRecommendations?: string[]
  pacingProfile?: { establishing: number, action: number, dialogue: number, transition: number, montage: number }
  actStructure?: Array<{ name: string, percentage: number, description: string }>
  notes?: string
}): string {
  let prompt = `You are StoryForge, an expert storyboard architect. You take a story concept and expand it into a runtime-specific storyboard outline.

TARGET RUNTIME: ${runtimeMinutes} minutes
PANEL COUNT: ${panelCount} panels`

  if (formatContext?.formatLabel) {
    prompt += `\nPRODUCTION FORMAT: ${formatContext.formatLabel}`
  }

  if (formatContext?.shotRecommendations && formatContext.shotRecommendations.length > 0) {
    prompt += `\n\nSHOT VOCABULARY — Prioritize these shot types for this format: ${formatContext.shotRecommendations.join(', ')}`
  }

  if (formatContext?.pacingProfile) {
    const p = formatContext.pacingProfile
    prompt += `\n\nPACING PROFILE (distribute panels roughly as):
- Establishing shots: ~${p.establishing}%
- Action beats: ~${p.action}%
- Dialogue moments: ~${p.dialogue}%
- Transitions: ~${p.transition}%
- Montage sequences: ~${p.montage}%`
  }

  if (formatContext?.actStructure && formatContext.actStructure.length > 0) {
    prompt += `\n\nACT STRUCTURE — Distribute panels across these acts:`
    formatContext.actStructure.forEach(act => {
      const actPanels = Math.max(1, Math.round(panelCount * (act.percentage / 100)))
      prompt += `\n  ${act.name} (~${act.percentage}%, ~${actPanels} panels): ${act.description}`
    })
  }

  if (formatContext?.notes) {
    prompt += `\n\nFORMAT NOTES: ${formatContext.notes}`
  }

  prompt += `\n\nDURATION CONSTRAINT: All panel durations must sum to approximately ${runtimeMinutes * 60} seconds total. Distribute duration across panels to match the target runtime — shorter panels for fast cuts, longer for dramatic moments.

Expand the story idea into a structured storyboard outline. Return JSON with these fields:
{
  "expandedPremise": "A fuller 5-8 sentence version of the premise, structured for the target runtime with clear act breaks",
  "actStructure": ["ACT 1: description", "ACT 2: description", ...],
  "panels": [
    {
      "shotType": "ONE OF: WIDE, MEDIUM, CLOSE-UP, EXTREME CU, OTS, POV, BIRDS EYE, LOW ANGLE, HIGH ANGLE, DUTCH, TRACKING, ESTABLISHING",
      "description": "What we see in this panel — specific visual description",
      "action": "What happens in this moment",
      "dialogue": "Key dialogue if any, or empty string",
      "duration": "Estimated duration like 3s, 5s, 8s — MUST fit within the total runtime"
    }
  ]
}

Generate exactly ${panelCount} panels. Vary shot types for visual rhythm.
Return ONLY the JSON. No markdown, no wrapping.`

  return prompt
}

// Call OpenAI
async function callOpenAI(systemPrompt: string, userMessage: string, temperature = 0.9): Promise<string> {
  const apiKey = await getOpenAIKeyAsync()
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not configured')
  }

  const response = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature,
      max_tokens: 4096,
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    console.log(`OpenAI API error [${response.status}]: ${err}`)
    throw new Error(`OpenAI API error: ${response.status} - ${err}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}

// Parse JSON from AI response (handles markdown wrapping)
function parseAIJSON(raw: string): unknown {
  let cleaned = raw.trim()
  // Strip markdown code fences
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '')
  }
  return JSON.parse(cleaned)
}

// ─── AI Routes ───────────────────────────────────────────────────────────────

app.get(`${PREFIX}/ai/health`, async (c) => {
  const now = Date.now()
  if (openAIHealthCache && now - openAIHealthCache.checkedAt < HEALTH_CACHE_TTL_MS) {
    return c.json({
      available: openAIHealthCache.available,
      healthReason: openAIHealthCache.reason,
      checkedAt: openAIHealthCache.checkedAt,
      timestamp: now,
      cached: true,
    })
  }

  const probe = await probeOpenAIHealth()
  openAIHealthCache = { ...probe, checkedAt: now }
  return c.json({
    available: probe.available,
    healthReason: probe.reason,
    checkedAt: now,
    timestamp: now,
    cached: false,
  })
})

app.post(`${PREFIX}/ai/generate-ideas`, async (c) => {
  try {
    const config = await c.req.json()
    console.log(`AI idea generation request: genre=${config.genre || 'any'}, director=${config.director || 'none'}, count=${config.count || 6}`)

    const systemPrompt = buildIdeaSystemPrompt(config)
    const userMessage = config.freeformPrompt
      ? `Generate story concepts with this creative direction: "${config.freeformPrompt}"`
      : `Generate ${config.count || 6} original, psychologically rich story concepts.${config.genre ? ` Genre: ${config.genre}.` : ''}${config.director ? ` Director lens: ${config.director}.` : ''}`

    const raw = await callOpenAI(systemPrompt, userMessage)
    const ideas = parseAIJSON(raw)

    if (!Array.isArray(ideas)) {
      throw new Error('AI response was not an array of ideas')
    }

    // Validate each idea has required fields
    const validated = ideas.map((idea: Record<string, unknown>) => ({
      title: String(idea.title || 'UNTITLED'),
      logline: String(idea.logline || ''),
      premise: String(idea.premise || ''),
      genre: String(idea.genre || 'SCI-FI'),
      mood: String(idea.mood || ''),
      visualTone: String(idea.visualTone || ''),
      themes: Array.isArray(idea.themes) ? idea.themes.map(String) : [],
      hookQuestion: String(idea.hookQuestion || ''),
      suggestedDirector: String(idea.suggestedDirector || ''),
    }))

    console.log(`AI generated ${validated.length} ideas successfully`)
    return c.json({ ideas: validated })
  } catch (error) {
    console.log(`AI idea generation error: ${error.message}`)
    return c.json({ error: 'AI idea generation failed', details: error.message }, 500)
  }
})

app.post(`${PREFIX}/ai/generate-seed-storyboard`, async (c) => {
  try {
    const { premise, genre, director, panelCount } = await c.req.json()
    const targetPanels = Math.max(3, Math.min(12, Number(panelCount) || 6))
    console.log(`AI seed storyboard request: genre=${genre || 'SCI-FI'}, director=${director || 'none'}, panels=${targetPanels}`)

    const systemPrompt = `You are StoryForge, a professional storyboard artist.
Generate a compact cinematic storyboard from a short premise.

Return ONLY valid JSON (no markdown, no code fences) in this exact shape:
{
  "title": "PUNCHY 3-5 WORD TITLE IN ALL CAPS",
  "description": "One sentence logline",
  "panels": [
    {
      "shotType": "WIDE|MEDIUM|CLOSE-UP|EXTREME CU|OTS|POV|BIRDS EYE|LOW ANGLE|HIGH ANGLE|DUTCH|TRACKING|ESTABLISHING",
      "description": "What we see visually",
      "action": "Character action",
      "dialogue": "Spoken line or [silence]",
      "duration": "e.g. 4s",
      "notes": "Director note"
    }
  ]
}

Generate exactly ${targetPanels} panels.`

    const userMessage = [
      `Premise: ${premise || ''}`,
      `Genre: ${genre || 'SCI-FI'}`,
      `Director style: ${director || 'none'}`,
      `Panel count: ${targetPanels}`,
    ].join('\n')

    const raw = await callOpenAI(systemPrompt, userMessage, 0.85)
    const parsed = parseAIJSON(raw) as Record<string, unknown>
    const rawPanels = Array.isArray(parsed.panels) ? parsed.panels : []

    const shotWhitelist = new Set([
      'WIDE', 'MEDIUM', 'CLOSE-UP', 'EXTREME CU', 'OTS', 'POV',
      'BIRDS EYE', 'LOW ANGLE', 'HIGH ANGLE', 'DUTCH', 'TRACKING', 'ESTABLISHING',
    ])

    const normalizedPanels = rawPanels.slice(0, targetPanels).map((panel: unknown, i: number) => {
      const p = (panel || {}) as Record<string, unknown>
      const rawShot = String(p.shotType || 'MEDIUM').toUpperCase()
      const shotType = shotWhitelist.has(rawShot) ? rawShot : 'MEDIUM'
      return {
        shotType,
        description: String(p.description || `Panel ${i + 1} visual beat`),
        action: String(p.action || ''),
        dialogue: String(p.dialogue || ''),
        duration: String(p.duration || '4s'),
        notes: String(p.notes || ''),
      }
    })

    while (normalizedPanels.length < targetPanels) {
      normalizedPanels.push({
        shotType: 'MEDIUM',
        description: `Panel ${normalizedPanels.length + 1} visual beat`,
        action: '',
        dialogue: '',
        duration: '4s',
        notes: '',
      })
    }

    const title = String(parsed.title || 'UNTITLED STORY')
    const description = String(parsed.description || premise || '')

    return c.json({ title, description, panels: normalizedPanels })
  } catch (error) {
    console.log(`AI seed storyboard error: ${error.message}`)
    return c.json({ error: 'AI seed storyboard generation failed', details: error.message }, 500)
  }
})

app.post(`${PREFIX}/ai/expand-runtime`, async (c) => {
  try {
    const { idea, runtimeMinutes, panelCount, formatContext } = await c.req.json()
    console.log(`AI runtime expansion: "${idea.title}" for ${runtimeMinutes}min, ${panelCount} panels`)

    const systemPrompt = buildExpansionSystemPrompt(runtimeMinutes, panelCount, formatContext)
    const userMessage = `Expand this story concept into a ${runtimeMinutes}-minute storyboard:

TITLE: ${idea.title}
GENRE: ${idea.genre}
LOGLINE: ${idea.logline}
PREMISE: ${idea.premise}
MOOD: ${idea.mood}
VISUAL TONE: ${idea.visualTone}
THEMES: ${(idea.themes || []).join(', ')}
DIRECTOR STYLE: ${idea.suggestedDirector || 'none specified'}`

    const raw = await callOpenAI(systemPrompt, userMessage, 0.7)
    const result = parseAIJSON(raw)

    console.log(`AI expansion complete: ${(result as Record<string, unknown[]>).panels?.length || 0} panels generated`)
    return c.json(result)
  } catch (error) {
    console.log(`AI runtime expansion error: ${error.message}`)
    return c.json({ error: 'AI expansion failed', details: error.message }, 500)
  }
})

// ─── AI Generate Art Prompt for a Panel ──────────────────────────────────────

app.post(`${PREFIX}/ai/generate-panel-prompt`, async (c) => {
  try {
    const { panel, storyContext } = await c.req.json()
    console.log(`AI panel prompt generation: [${panel.shotType}] "${panel.description?.substring(0, 40)}..."`)

    const systemPrompt = `You are StoryForge's Art Director AI. Given a storyboard panel's details and story context, generate a highly detailed visual art prompt suitable for AI image generation (Midjourney, DALL-E, Stable Diffusion).

The prompt must be:
- Visually specific: include camera angle, lighting, color palette, composition
- Atmospheric: convey the mood and emotion of the scene
- Cinematic: reference real film techniques, lens choices, depth of field
- Style-aware: match the director's visual language if specified
- Technically formatted: include aspect ratio and style parameters
- 2-4 sentences, all on a SINGLE LINE (no line breaks within the prompt text)

OUTPUT: Return ONLY the raw prompt text. No JSON wrapping, no markdown, no quotes around it, no explanation. Just the prompt string itself.`

    const userMessage = `Generate an art prompt for this storyboard panel:

SHOT TYPE: ${panel.shotType || 'MEDIUM'}
DESCRIPTION: ${panel.description || 'No description'}
ACTION: ${panel.action || 'No action specified'}
DIALOGUE: ${panel.dialogue || 'None'}
DURATION: ${panel.duration || '5s'}
NOTES: ${panel.notes || 'None'}

STORY CONTEXT:
TITLE: ${storyContext?.title || 'Untitled'}
GENRE: ${storyContext?.genre || 'SCI-FI'}
DIRECTOR STYLE: ${storyContext?.directorStyle || 'none'}
DESCRIPTION: ${storyContext?.description || 'No description'}`

    const raw = await callOpenAI(systemPrompt, userMessage, 0.8)
    // The AI now returns raw text, not JSON. Clean up any accidental wrapping.
    let prompt = raw.trim()
    // Strip markdown fences if present
    if (prompt.startsWith('```')) {
      prompt = prompt.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '')
    }
    // If the AI still returned JSON, extract the prompt field
    if (prompt.startsWith('{')) {
      try {
        const parsed = JSON.parse(prompt)
        prompt = String(parsed.prompt || prompt)
      } catch {
        // Try to extract prompt value via regex as fallback
        const match = prompt.match(/"prompt"\s*:\s*"((?:[^"\\]|\\.)*)"/s)
        if (match) {
          prompt = match[1].replace(/\\n/g, ' ').replace(/\\"/g, '"')
        }
      }
    }
    // Strip surrounding quotes if the AI wrapped it
    if (prompt.startsWith('"') && prompt.endsWith('"')) {
      prompt = prompt.slice(1, -1)
    }

    console.log(`AI panel prompt generated: ${prompt.substring(0, 60)}...`)
    return c.json({ prompt })
  } catch (error) {
    console.log(`AI panel prompt generation error: ${error.message}`)
    return c.json({ error: 'AI prompt generation failed', details: error.message }, 500)
  }
})

// ─── AI Kling VIDEO 3.0 Prompt Generation ────────────────────────────────────

app.post(`${PREFIX}/ai/generate-kling-prompt`, async (c) => {
  try {
    const { title, genre, directorStyle, description, panels, nativeAudio, mode } = await c.req.json()
    console.log(`Kling prompt generation: "${title}", ${panels?.length || 0} panels, mode=${mode}, audio=${nativeAudio}`)

    const shotMap: Record<string, string> = {
      'WIDE': 'wide shot',
      'MEDIUM': 'medium shot',
      'CLOSE-UP': 'close-up',
      'EXTREME CU': 'extreme close-up macro shot',
      'OTS': 'over-the-shoulder shot',
      'POV': 'first-person POV',
      'BIRDS EYE': 'high-angle bird\'s eye wide shot',
      'LOW ANGLE': 'low-angle shot',
      'HIGH ANGLE': 'high-angle shot',
      'DUTCH': 'dutch angle tilted shot',
      'TRACKING': 'tracking shot following the subject',
      'ESTABLISHING': 'establishing wide shot',
    }

    const panelSummary = (panels || []).map((p: Record<string, string>, i: number) => {
      const cam = shotMap[p.shotType] || 'medium shot'
      return `Panel ${i + 1}: Camera: ${cam} | Duration: ${p.duration} | Scene: ${p.description || 'No description'} | Action: ${p.action || 'No action'} | Dialogue: ${p.dialogue || 'None'} | Notes: ${p.notes || 'None'}`
    }).join('\n')

    const systemPrompt = `You are a Kling VIDEO 3.0 prompt engineer. You take storyboard panel descriptions and convert them into highly optimized Kling AI video generation prompts.

KLING VIDEO 3.0 KEY CAPABILITIES:
- Multi-Shot: "Shot 1, [camera] [description]. Shot 2, [camera] [description]." format for Custom Multi-Shot mode
- Native Audio: Include dialogue inline as "the character says '...'" — Kling auto-matches lip sync
- Multi-character dialogue: specify each speaker: "the woman says '...', the man replies '...'"
- Supported languages: Chinese, English, Japanese, Korean, Spanish (plus dialects/accents)
- Duration: 3-15 seconds per generation (flexible)
- Element Consistency: subjects remain stable across camera movements when bound
- Camera language: Kling understands cinematic terminology — wide shot, tracking, dolly, orbit, push-in, pull-back, etc.

PROMPTING RULES:
1. Be specific about camera angle and movement using cinematic language
2. Describe what is VISIBLE: characters, setting, lighting, colors, textures
3. Include character actions with physical detail (gestures, expressions, body language)
4. For dialogue: write it naturally inline — "the woman turns and says 'Hello'"
5. Add atmospheric details: lighting, time of day, weather, ambient sounds
6. Reference cinematic styles if a director style is specified
7. Keep prompts dense but clear — every word should paint the visual
8. For multi-shot: use "Shot 1, ... Shot 2, ..." format with natural flow between shots
9. Do NOT describe editing or post-production — only what the camera sees and hears
10. Aim for vivid, producible descriptions that Kling can interpret literally

STORY CONTEXT:
Title: ${title || 'Untitled'}
Genre: ${genre || 'SCI-FI'}
${directorStyle ? `Director Style: ${directorStyle}` : ''}
${description ? `Story: ${description}` : ''}
Native Audio: ${nativeAudio ? 'ON — include dialogue inline' : 'OFF — visual only, no dialogue'}

STORYBOARD PANELS:
${panelSummary}

${mode === 'multishot' ? `OUTPUT MODE: MULTI-SHOT
Generate a single combined Kling Custom Multi-Shot prompt that weaves all panels into one cohesive "Shot 1, ... Shot 2, ..." sequence. Total duration must not exceed 15 seconds. If panels exceed 15s, focus on the most impactful shots.

Return a JSON object:
{
  "multiShotPrompt": "Shot 1, [full cinematic description]. Shot 2, [full cinematic description]. ..."
}` : `OUTPUT MODE: SINGLE SHOTS
Generate one optimized Kling prompt per panel. Each prompt should be a standalone single-shot description.

Return a JSON object:
{
  "singlePrompts": ["prompt for panel 1", "prompt for panel 2", ...]
}`}

Return ONLY the JSON. No markdown, no wrapping.`

    const userMessage = mode === 'multishot'
      ? `Convert these ${panels?.length || 0} storyboard panels into one Kling VIDEO 3.0 Custom Multi-Shot prompt. Make it cinematic, vivid, and production-ready.`
      : `Convert each of these ${panels?.length || 0} storyboard panels into individual Kling VIDEO 3.0 prompts. Make each one cinematic, vivid, and production-ready.`

    const raw = await callOpenAI(systemPrompt, userMessage, 0.75)
    const result = parseAIJSON(raw) as Record<string, unknown>

    console.log(`Kling prompts generated: mode=${mode}, ${mode === 'multishot' ? 'combined prompt' : `${(result.singlePrompts as string[])?.length || 0} prompts`}`)
    return c.json(result)
  } catch (error) {
    console.log(`Kling prompt generation error: ${error.message}`)
    return c.json({ error: 'Kling prompt generation failed', details: error.message }, 500)
  }
})

// ─── AI Kling VIDEO 3.0 Per-Panel Prompt ─────────────────────────────────────

app.post(`${PREFIX}/ai/generate-kling-panel-prompt`, async (c) => {
  try {
    const { panel, storyContext } = await c.req.json()
    console.log(`Kling panel prompt: [${panel?.shotType}] for "${storyContext?.title}"`)

    const shotMap: Record<string, string> = {
      'WIDE': 'wide shot',
      'MEDIUM': 'medium shot',
      'CLOSE-UP': 'close-up',
      'EXTREME CU': 'extreme close-up macro shot',
      'OTS': 'over-the-shoulder shot',
      'POV': 'first-person POV',
      'BIRDS EYE': "high-angle bird's eye wide shot",
      'LOW ANGLE': 'low-angle shot',
      'HIGH ANGLE': 'high-angle shot',
      'DUTCH': 'dutch angle tilted shot',
      'TRACKING': 'tracking shot following the subject',
      'ESTABLISHING': 'establishing wide shot',
    }

    const camDesc = shotMap[panel?.shotType] || 'medium shot'

    const systemPrompt = `You are a Kling VIDEO 3.0 prompt specialist. You convert a single storyboard panel into a production-ready Kling AI video generation prompt.

KLING VIDEO 3.0 CAPABILITIES:
- Generates 3-15 second video clips from text prompts
- Native Audio: include dialogue inline as "the character says '...'" for automatic lip-sync
- Supports cinematic camera language: wide shot, tracking, dolly, orbit, push-in, pull-back, crane, etc.
- Element Consistency: subjects stay stable across camera movements when bound
- Multilingual dialogue: Chinese, English, Japanese, Korean, Spanish (plus dialects/accents)
- Text preservation from reference images (signs, logos, captions)
- Understands director styles and cinematic references

PROMPTING RULES:
1. Start with the camera angle/movement using precise cinematic terminology
2. Describe the VISIBLE scene: characters, setting, lighting, colors, atmosphere, textures
3. Include character actions with physical detail — gestures, expressions, body language, movement
4. If there's dialogue, write it naturally inline: "the character turns and says 'the line here'"
5. Add atmospheric details: lighting direction, time of day, weather, ambient elements
6. Use the director style to influence visual language (if specified)
7. Keep it dense but clear — every word should paint something the camera can see or the mic can hear
8. Do NOT describe editing, cuts, or post-production — only what the camera captures in one continuous take
9. End with any special notes about mood, pacing, or visual texture
10. Aim for 50-150 words — enough detail for Kling to render a rich scene

STORY CONTEXT:
Title: ${storyContext?.title || 'Untitled'}
Genre: ${storyContext?.genre || 'DRAMA'}
${storyContext?.directorStyle ? `Director Style: ${storyContext.directorStyle}` : ''}
${storyContext?.description ? `Story: ${storyContext.description}` : ''}

PANEL DATA:
Camera: ${camDesc} (${panel?.shotType || 'MEDIUM'})
Duration: ${panel?.duration || '5s'}
Scene: ${panel?.description || 'No description provided'}
Action: ${panel?.action || 'No action specified'}
Dialogue: ${panel?.dialogue || 'None'}
Notes: ${panel?.notes || 'None'}

Generate a single Kling VIDEO 3.0 prompt for this panel. Return ONLY the raw prompt text — no JSON wrapping, no markdown, no labels. Just the prompt itself, ready to paste into Kling.`

    const userMessage = `Write a cinematic Kling VIDEO 3.0 prompt for this ${camDesc} panel. Make it vivid, specific, and production-ready.`

    const raw = await callOpenAI(systemPrompt, userMessage, 0.8)

    // Clean up — strip any accidental markdown or quotes
    let prompt = raw.trim()
    if (prompt.startsWith('"') && prompt.endsWith('"')) prompt = prompt.slice(1, -1)
    if (prompt.startsWith('```')) prompt = prompt.replace(/```\w*\n?/g, '').trim()

    console.log(`Kling panel prompt generated: ${prompt.substring(0, 80)}...`)
    return c.json({ prompt })
  } catch (error) {
    console.log(`Kling panel prompt generation error: ${error.message}`)
    return c.json({ error: 'Kling panel prompt generation failed', details: error.message }, 500)
  }
})

// ─── AI Suggest Next Shot ───────────────────────────────────────────────────

function buildSuggestNextShotPrompt(context: {
  title: string
  genre: string
  directorStyle?: string
  description?: string
  productionFormat?: string
  formatContext?: {
    formatLabel?: string
    shotRecommendations?: string[]
    pacingProfile?: { establishing: number, action: number, dialogue: number, transition: number, montage: number }
    actStructure?: Array<{ name: string, percentage: number, description: string }>
    notes?: string
  }
  totalRuntimeSeconds?: number
  elapsedSeconds?: number
  existingPanels: Array<{
    shotType: string
    description: string
    action: string
    dialogue: string
    duration: string
    notes: string
  }>
}): string {
  const shotList = context.existingPanels.map((p, i) => {
    let line = `Panel ${i + 1} [${p.shotType}] ${p.duration}: ${p.description}`
    if (p.action) line += ` | ACTION: ${p.action}`
    if (p.dialogue) line += ` | DIALOGUE: "${p.dialogue}"`
    if (p.notes) line += ` | NOTES: ${p.notes}`
    return line
  }).join('\n')

  let formatBlock = ''
  if (context.formatContext?.formatLabel) {
    formatBlock += `\nProduction Format: ${context.formatContext.formatLabel}`
  } else if (context.productionFormat) {
    formatBlock += `\nFormat: ${context.productionFormat}`
  }
  if (context.formatContext?.shotRecommendations && context.formatContext.shotRecommendations.length > 0) {
    formatBlock += `\n\nFORMAT-PREFERRED SHOTS: Prioritize these shot types: ${context.formatContext.shotRecommendations.join(', ')}`
  }
  if (context.formatContext?.pacingProfile) {
    const p = context.formatContext.pacingProfile
    formatBlock += `\n\nFORMAT PACING PROFILE — balance the overall storyboard toward:
- Establishing shots: ~${p.establishing}%
- Action beats: ~${p.action}%
- Dialogue moments: ~${p.dialogue}%
- Transitions: ~${p.transition}%
- Montage sequences: ~${p.montage}%
Consider which category is under-represented in the existing panels and lean toward filling that gap.`
  }
  if (context.formatContext?.actStructure && context.formatContext.actStructure.length > 0) {
    const totalPanels = context.existingPanels.length
    formatBlock += `\n\nFORMAT ACT STRUCTURE — the panels should follow this arc:`
    context.formatContext.actStructure.forEach(act => {
      formatBlock += `\n  ${act.name} (~${act.percentage}%): ${act.description}`
    })
    formatBlock += `\nWith ${totalPanels} existing panels, consider where the story is in this structure and what the next act beat should be.`
  }
  if (context.formatContext?.notes) {
    formatBlock += `\n\nFORMAT DIRECTOR NOTES: ${context.formatContext.notes}`
  }

  // ─── Time Budget Awareness ───────────────────────────────────────────
  let timingBlock = ''
  if (context.totalRuntimeSeconds && context.totalRuntimeSeconds > 0) {
    const total = context.totalRuntimeSeconds
    const elapsed = context.elapsedSeconds || 0
    const remaining = Math.max(0, total - elapsed)
    const percentUsed = Math.round((elapsed / total) * 100)
    const formatLabel = context.formatContext?.formatLabel || context.productionFormat || 'this format'

    timingBlock += `\n\n⏱ TIME BUDGET:
- Total runtime: ${total}s (${Math.round(total / 60 * 10) / 10} min)
- Time used by existing panels: ${Math.round(elapsed)}s
- Time remaining: ${Math.round(remaining)}s
- Progress: ${percentUsed}% of runtime used`

    if (remaining <= 0) {
      timingBlock += `\n\n🚨 RUNTIME EXCEEDED — The existing panels already fill or exceed the target runtime for ${formatLabel}. The next panel should ONLY be suggested if it's a critical missing beat (title card, CTA, final frame). Keep it very short (1-2s) or suggest the storyboard is complete.`
    } else if (percentUsed >= 80) {
      timingBlock += `\n\n🔴 CLOSING TIME — Only ~${Math.round(remaining)}s left. This is the final stretch for ${formatLabel}. The next shot should be a CONCLUSION, RESOLUTION, or CALL-TO-ACTION. For ads: product shot + CTA. For trailers: title card / release date. For shorts: final emotional beat. For skits: punchline. Do NOT suggest more build-up — it's time to land the plane.`
    } else if (percentUsed >= 60) {
      timingBlock += `\n\n🟡 PAST MIDPOINT — ${Math.round(remaining)}s remaining. The story should be heading toward its climax or resolution for ${formatLabel}. Start thinking about the ending. Suggest shots that drive toward the conclusion, not new subplots.`
    } else if (percentUsed >= 30) {
      timingBlock += `\n\n🟢 MID-STORY — ${Math.round(remaining)}s remaining. Good runway. The story should be developing its core conflict or message. Keep building momentum.`
    } else {
      timingBlock += `\n\n🟢 EARLY — Plenty of runtime budget. Establish world, characters, and tone.`
    }
  }

  return `You are StoryForge, an expert cinematographer and storyboard artist. You analyze existing storyboard panels and suggest the ideal NEXT shot to continue the visual narrative.

STORYBOARD CONTEXT:
Title: ${context.title}
Genre: ${context.genre}
${context.directorStyle ? `Director Style: ${context.directorStyle}` : ''}
${context.description ? `Description: ${context.description}` : ''}
${formatBlock}
${timingBlock}

EXISTING PANELS:
${shotList || '(No panels yet — suggest an establishing shot)'}

RULES:
- Analyze the shot rhythm: avoid repeating the same shot type twice in a row unless dramatically justified
- Consider the 180-degree rule and visual continuity
- Match the director's visual language if specified
- If the story is building tension, suggest tighter shots; if revealing scope, suggest wider shots
- Include specific, vivid visual descriptions — not generic
- Dialogue should only be included if the scene naturally calls for it
- Duration should match the emotional weight of the moment AND respect the remaining time budget
- The suggested panel should advance the story, not repeat what came before
- CRITICAL: If a production format is specified, your suggestion MUST feel appropriate for that format. A commercial panel should sell product; a trailer panel should build hype; a documentary panel should inform.
- CRITICAL: If a TIME BUDGET is specified, respect the remaining time. If time is almost up, suggest a closing/conclusion shot — do NOT keep building. The duration of your suggested panel MUST fit within the remaining time.

OUTPUT FORMAT: Return a single JSON object:
{
  "shotType": "ONE OF: WIDE, MEDIUM, CLOSE-UP, EXTREME CU, OTS, POV, BIRDS EYE, LOW ANGLE, HIGH ANGLE, DUTCH, TRACKING, ESTABLISHING",
  "description": "Specific visual description of what we see",
  "action": "What happens in this moment",
  "dialogue": "Key dialogue if any, or empty string",
  "duration": "Estimated duration like 3s, 5s, 8s",
  "notes": "Brief cinematographer's note explaining why this shot works here",
  "reasoning": "One sentence on how this shot advances the visual narrative"
}

Return ONLY the JSON object. No markdown, no wrapping.`
}

app.post(`${PREFIX}/ai/suggest-next-shot`, async (c) => {
  try {
    const body = await c.req.json()
    const { title, genre, directorStyle, description, productionFormat, formatContext, totalRuntimeSeconds, elapsedSeconds, existingPanels } = body
    console.log(`AI suggest next shot: "${title}" with ${existingPanels?.length || 0} existing panels, elapsed=${elapsedSeconds || 0}s / total=${totalRuntimeSeconds || '?'}s`)

    const systemPrompt = buildSuggestNextShotPrompt({
      title: title || 'Untitled',
      genre: genre || 'SCI-FI',
      directorStyle,
      description,
      productionFormat,
      formatContext,
      totalRuntimeSeconds,
      elapsedSeconds,
      existingPanels: existingPanels || [],
    })

    const userMessage = existingPanels?.length > 0
      ? `Based on the ${existingPanels.length} existing panels above, suggest the next shot that creates the best visual rhythm and narrative momentum. Study every panel's description, action, dialogue, and notes carefully — your suggestion must build on the specific story beats, characters, and visual language already established. Do not repeat or contradict what came before.`
      : `This is a new storyboard. Suggest a strong opening shot that establishes the world and tone.`

    const raw = await callOpenAI(systemPrompt, userMessage, 0.85)
    const result = parseAIJSON(raw) as Record<string, unknown>

    // Validate
    const suggestion = {
      shotType: String(result.shotType || 'MEDIUM'),
      description: String(result.description || ''),
      action: String(result.action || ''),
      dialogue: String(result.dialogue || ''),
      duration: String(result.duration || '5s'),
      notes: String(result.notes || ''),
      reasoning: String(result.reasoning || ''),
    }

    console.log(`AI suggested: [${suggestion.shotType}] ${suggestion.description.substring(0, 60)}...`)
    return c.json({ suggestion })
  } catch (error) {
    console.log(`AI suggest next shot error: ${error.message}`)
    return c.json({ error: 'AI suggestion failed', details: error.message }, 500)
  }
})

// ─── AI Adapt Panels to New Format ───────────────────────────────────────────

app.post(`${PREFIX}/ai/adapt-to-format`, async (c) => {
  try {
    const { storyboard, formatContext } = await c.req.json()
    const panelCount = storyboard.panels?.length || 6
    console.log(`AI adapt-to-format: "${storyboard.title}" -> ${formatContext.formatLabel}, ${panelCount} panels`)

    let systemPrompt = `You are StoryForge, an expert storyboard architect specializing in format adaptation. You take an existing storyboard and REWRITE its panels to perfectly match a new production format.

CRITICAL TASK: You are converting this storyboard to the "${formatContext.formatLabel}" format. The content, story beats, and narrative must be REINTERPRETED through the lens of this format. This is NOT a minor edit — this is a fundamental restructuring.

TARGET FORMAT: ${formatContext.formatLabel}`

    if (formatContext.shotRecommendations?.length > 0) {
      systemPrompt += `\n\nSHOT VOCABULARY — Use primarily these shot types: ${formatContext.shotRecommendations.join(', ')}`
    }

    if (formatContext.pacingProfile) {
      const p = formatContext.pacingProfile
      systemPrompt += `\n\nPACING PROFILE:
- Establishing shots: ~${p.establishing}%
- Action beats: ~${p.action}%
- Dialogue moments: ~${p.dialogue}%
- Transitions: ~${p.transition}%
- Montage sequences: ~${p.montage}%`
    }

    if (formatContext.actStructure?.length > 0) {
      systemPrompt += `\n\nACT STRUCTURE — Map panels to these acts:`
      formatContext.actStructure.forEach((act: { name: string, percentage: number, description: string }) => {
        const actPanels = Math.max(1, Math.round(panelCount * (act.percentage / 100)))
        systemPrompt += `\n  ${act.name} (~${act.percentage}%, ~${actPanels} panels): ${act.description}`
      })
    }

    if (formatContext.notes) {
      systemPrompt += `\n\nFORMAT NOTES: ${formatContext.notes}`
    }

    if (formatContext.runtimeRange) {
      systemPrompt += `\n\nRUNTIME RANGE: ${formatContext.runtimeRange[0]}s - ${formatContext.runtimeRange[1]}s. Panel durations must sum to fit within this range.`
    }

    systemPrompt += `\n\nFORMAT-SPECIFIC BEHAVIOR:
- COMMERCIAL/AD: Every panel must serve the message. Hook → Story → CTA. Tight durations. Product focus.
- TRAILER: Sell the feeling, not the plot. Build tension through montage. End with a money shot + title card.
- SKIT/SOCIAL: Setup → Escalation → Punchline. Hook in first 2 seconds. Fast cuts.
- MUSIC VIDEO: Visual rhythm, cut to the beat, performance + narrative interweaving.
- SHOWREEL: Best work first, showcase variety, end strong with CTA.
- SHORT FILM: Full narrative arc. Every scene earns its place. Setup → Confrontation → Resolution.
- PILOT: Cold open hook, introduce world + characters, end on a cliffhanger question.
- FEATURE: Three-act structure with midpoint. Board key beats, not every shot.
- SERIES: Episode-specific arc + season thread advancement. Recap → New conflict → Resolution → Tease.
- DOCUMENTARY: Interviews + B-roll rhythm. Hook question → Context → Investigation → Revelation.

OUTPUT: Return a JSON object with:
{
  "panels": [
    {
      "shotType": "ONE OF: WIDE, MEDIUM, CLOSE-UP, EXTREME CU, OTS, POV, BIRDS EYE, LOW ANGLE, HIGH ANGLE, DUTCH, TRACKING, ESTABLISHING",
      "description": "What we see — rewritten for the new format",
      "action": "What happens — adapted for the format's pacing and purpose",
      "dialogue": "Rewritten dialogue appropriate for the format, or empty string",
      "duration": "Duration adjusted for format's runtime expectations",
      "notes": "Why this panel works in this format"
    }
  ],
  "adaptationNotes": "2-3 sentences explaining what changed and why"
}

Generate exactly ${panelCount} panels. Return ONLY the JSON. No markdown, no wrapping.`

    const existingPanelsSummary = (storyboard.panels || []).map((p: Record<string, string>, i: number) =>
      `Panel ${i + 1} [${p.shotType}] ${p.duration}: ${p.description || 'No description'}${p.action ? ' | ACTION: ' + p.action : ''}${p.dialogue ? ' | DIALOGUE: "' + p.dialogue + '"' : ''}${p.notes ? ' | NOTES: ' + p.notes : ''}`
    ).join('\n')

    const userMessage = `Adapt this "${storyboard.genre || 'SCI-FI'}" storyboard titled "${storyboard.title}" to the ${formatContext.formatLabel} format.
${storyboard.directorStyle ? `Director Style: ${storyboard.directorStyle}` : ''}
${storyboard.description ? `Story: ${storyboard.description}` : ''}

EXISTING PANELS TO ADAPT:
${existingPanelsSummary || '(No existing panels)'}

Rewrite ALL panels to feel native to the ${formatContext.formatLabel} format. Change shot types, durations, descriptions, and dialogue as needed.`

    const raw = await callOpenAI(systemPrompt, userMessage, 0.75)
    const result = parseAIJSON(raw) as Record<string, unknown>

    console.log(`AI format adaptation complete: ${(result.panels as unknown[])?.length || 0} panels adapted, notes: ${String(result.adaptationNotes || '').substring(0, 80)}...`)
    return c.json(result)
  } catch (error) {
    console.log(`AI adapt-to-format error: ${error.message}`)
    return c.json({ error: 'AI format adaptation failed', details: error.message }, 500)
  }
})

// ═══════════════════════════════════════════════════════════════════════════════
// SHAREABLE STORYBOARDS
// ═══════════════════════════════════════════════════════════════════════════════

function generateShareId(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789'
  let id = ''
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)]
  }
  return id
}

app.post(`${PREFIX}/storyboards/share`, async (c) => {
  try {
    const { storyboard } = await c.req.json()
    if (!storyboard || !storyboard.id) {
      return c.json({ error: 'Missing storyboard data' }, 400)
    }

    const shareId = generateShareId()
    const kvKey = `shared-sb-${shareId}`

    // Strip thumbnailData to keep size reasonable
    const stripped = {
      ...storyboard,
      panels: (storyboard.panels || []).map((p: Record<string, unknown>) => ({
        ...p,
        thumbnailData: '', // Don't store canvas data in KV
      })),
      sharedAt: new Date().toISOString(),
      shareId,
    }

    await kv.set(kvKey, stripped)
    console.log(`Storyboard shared: ${storyboard.title} -> ${shareId}`)

    return c.json({ shareId, success: true })
  } catch (error) {
    console.log(`Share storyboard error: ${error.message}`)
    return c.json({ error: 'Failed to share storyboard', details: error.message }, 500)
  }
})

app.get(`${PREFIX}/storyboards/shared/:shareId`, async (c) => {
  try {
    const shareId = c.req.param('shareId')
    const kvKey = `shared-sb-${shareId}`

    const data = await kv.get(kvKey)
    if (!data) {
      return c.json({ error: 'Shared storyboard not found' }, 404)
    }

    console.log(`Shared storyboard loaded: ${shareId}`)
    return c.json({ storyboard: data })
  } catch (error) {
    console.log(`Load shared storyboard error: ${error.message}`)
    return c.json({ error: 'Failed to load shared storyboard', details: error.message }, 500)
  }
})


// ═══════════════════════════════════════════════════════════════════════════════
// LEGACY RETRO UI (kept for backward compat)
// ═══════════════════════════════════════════════════════════════════════════════

const retroThemes = [
  {
    name: 'alien_specimen',
    prompts: [
      'retro sci-fi alien plant analysis terminal interface, green phosphor screen, pixelated graphics, specimen data readouts',
      'vintage computer analyzing alien mineral samples, amber monochrome display, technical diagrams, data streams',
      'cyberpunk alien creature examination interface, cyan and magenta colors, holographic displays, warning messages'
    ]
  },
  {
    name: 'space_radar',
    prompts: [
      'retro space radar interface, green circular sweeping display, spacecraft blips, coordinate readouts',
      'vintage satellite tracking system, amber CRT monitor, orbital paths, technical specifications',
      'cyberpunk deep space scanner, neon purple interface, asteroid fields, threat assessments'
    ]
  },
  {
    name: 'system_diagnostics',
    prompts: [
      'retro computer system diagnostics, green text on black background, memory usage bars, CPU temperature',
      'vintage mainframe status terminal, amber phosphor display, process lists, error logs',
      'cyberpunk system monitor interface, neon blue and pink, network traffic graphs, security alerts'
    ]
  },
  {
    name: 'arcade_stats',
    prompts: [
      'retro arcade game statistics screen, pixelated interface, high scores, player stats in bright colors',
      'vintage gaming terminal, 8-bit style graphics, level progression charts, achievement unlocks',
      'cyberpunk gaming interface, holographic displays, player rankings, tournament brackets'
    ]
  },
  {
    name: 'data_analysis',
    prompts: [
      'retro data analysis terminal, green matrix-style code scrolling, statistical graphs, processing status',
      'vintage laboratory computer interface, amber scientific readouts, chemical formulas, test results',
      'cyberpunk data mining interface, neon visualizations, network graphs, AI analysis results'
    ]
  }
];

app.post(`${PREFIX}/generate-retro-ui`, async (c) => {
  try {
    console.log('Starting retro UI generation...');
    const theme = retroThemes[Math.floor(Math.random() * retroThemes.length)];
    const uiData = generateUIComponentData(theme.name);
    const uiId = `retro-ui-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    await kv.set(uiId, { theme: theme.name, uiData, timestamp: Date.now() });
    return c.json({ success: true, theme: theme.name, uiData });
  } catch (error) {
    console.log(`Server error: ${error.message}`);
    return c.json({ error: 'Internal server error', details: error.message }, 500);
  }
});

function generateUIComponentData(theme: string) {
  const baseColors: Record<string, Record<string, string>> = {
    alien_specimen: { primary: '#00ff00', secondary: '#00ffff', accent: '#ff00ff', warning: '#ff0000' },
    space_radar: { primary: '#00ff00', secondary: '#ffff00', accent: '#ffffff', warning: '#ff6600' },
    system_diagnostics: { primary: '#00ff00', secondary: '#00ffff', accent: '#ffffff', warning: '#ff0000' },
    arcade_stats: { primary: '#ff00ff', secondary: '#00ffff', accent: '#ffff00', warning: '#ff0000' },
    data_analysis: { primary: '#00ffff', secondary: '#00ff00', accent: '#ffffff', warning: '#ff6600' }
  };
  const titles: Record<string, string[]> = {
    alien_specimen: ['XENOBIOLOGY LAB', 'SPECIMEN ANALYSIS', 'ALIEN FLORA STUDY', 'BIOFORM SCANNER'],
    space_radar: ['DEEP SPACE RADAR', 'ORBITAL TRACKER', 'NAVIGATION GRID', 'SENSOR ARRAY'],
    system_diagnostics: ['SYSTEM STATUS', 'DIAGNOSTICS PANEL', 'MAINFRAME MONITOR', 'CORE SYSTEMS'],
    arcade_stats: ['PLAYER STATS', 'GAME TERMINAL', 'SCORE MATRIX', 'ARCADE SYSTEM'],
    data_analysis: ['DATA PROCESSOR', 'ANALYSIS TERMINAL', 'RESEARCH GRID', 'INFO MATRIX']
  };
  const randomTitle = titles[theme][Math.floor(Math.random() * titles[theme].length)];
  const colors = baseColors[theme];
  return {
    title: randomTitle, colors,
    panels: Math.floor(Math.random() * 3) + 2,
    hasParticles: Math.random() > 0.3,
    hasRadar: theme === 'space_radar' || Math.random() > 0.7,
    hasBarChart: Math.random() > 0.4,
    hasLineGraph: Math.random() > 0.5,
    hasHeatMap: Math.random() > 0.6,
    animationSpeed: Math.random() * 2 + 1,
    particleCount: Math.floor(Math.random() * 20) + 10
  };
}

app.get(`${PREFIX}/health`, (c) => {
  return c.json({ status: 'healthy', timestamp: Date.now() });
});

Deno.serve(app.fetch);
