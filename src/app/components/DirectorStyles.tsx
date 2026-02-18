/**
 * DirectorStyles - Comprehensive database of legendary film directors
 * and their distinctive cinematographic signatures.
 *
 * Each director profile includes:
 * - Signature shot types and camera techniques
 * - Visual motifs and recurring imagery
 * - Color palette tendencies
 * - Pacing and editing style
 * - Thematic obsessions
 * - AI prompt instructions for generating in their style
 *
 * Deep scene-by-scene filmography data is in DirectorFilmography.tsx
 */

import { DIRECTOR_FILMOGRAPHY } from "./DirectorFilmography";

export interface DirectorStyle {
  id: string;
  name: string;
  nationality: string;
  era: string;
  knownFor: string; // 1-line summary
  portraitEmoji: string; // visual identifier
  signatureShots: string[];
  camerawork: string[];
  visualMotifs: string[];
  colorPalette: string[];
  pacingNotes: string;
  thematicObsessions: string[];
  lightingStyle: string;
  soundDesign: string;
  /** Rich prompt text injected into AI generation */
  aiPromptInstructions: string;
  /** Genres this director excels in */
  bestGenres: string[];
  /** Famous films for reference */
  notableFilms: string[];
  /** Accent color for UI */
  accentColor: string;
}

export const DIRECTOR_STYLES: DirectorStyle[] = [
  // ═══════════════════════════════════════════════════════════════
  // ANDREI TARKOVSKY
  // ═══════════════════════════════════════════════════════════════
  {
    id: "tarkovsky",
    name: "Andrei Tarkovsky",
    nationality: "Russian",
    era: "1960s-1980s",
    knownFor: "Poetic cinema, long takes, elemental imagery",
    portraitEmoji: "🪞",
    signatureShots: [
      "The 9-minute burning house tracking shot in 'The Sacrifice' (1986): camera moves continuously through the burning house exterior with no cuts — Tarkovsky burned the house down twice because the camera failed on take 1, then rebuilt it to burn again. The take that exists in the film is from the second burn.",
      "In 'Stalker' (1979): the Zone traversal shot where the camera tracks through rusted pipes at water level — a wide-angle lens was chosen specifically to compress the tunnel geometry, flattening the space so the tunnel feels simultaneously infinite and suffocating.",
      "In 'Nostalghia' (1983): the climactic candle walk across the drained thermal pool — 8+ minutes, single take, Domenico must carry a lit candle across the empty pool without it extinguishing. The candle blows out twice during the take; both times are in the final film, Gorchakov relights it and continues.",
      "In 'Mirror' (1975): the levitation scene — Margarita Terekhova was filmed on a counterweighted see-saw mechanism, camera placed at ground level looking up, creating the illusion of genuine weightlessness. The image of a woman floating above her own bed is achieved with zero optical trickery.",
      "The lateral dolly past burning fields and architecture in both 'Mirror' and 'The Sacrifice' — these shots never cut, forcing the audience to experience the duration of destruction as the characters do. Fire is never a special effect; it is always real and irreversible.",
    ],
    camerawork: [
      "Extremely slow lens zoom rather than physical dolly movement: the lens tightening compresses space differently than moving the camera — objects in the background are magnified at a different rate, creating a subtle dimensional shift that a dolly cannot replicate. Used throughout 'Stalker' and 'Nostalghia'.",
      "Camera breathing — Tarkovsky's operator never stabilized the slight movement caused by a human heartbeat. The camera lives and breathes, introducing micro-vibrations that make still shots feel inhabited rather than mechanical.",
      "Shooting into mirrors to create depth without editorial cuts: in 'Mirror,' entire scenes are staged so the camera captures both the actor and their reflection simultaneously, doubling the spatial information of a single frame without the violence of a cut.",
      "The camera begins on a human-scale detail (a hand, a face, an object) then very slowly withdraws to reveal an overwhelming environmental context — the withdrawal is always slower than seems necessary, so the viewer has already emotionally committed to the close detail before understanding where they are.",
    ],
    visualMotifs: [
      "Water — rain, puddles, rivers, floods, dripping",
      "Fire — candles, burning houses, torches",
      "Mirrors and reflections",
      "Abandoned or decaying architecture",
      "Nature reclaiming human spaces",
      "Levitation and weightlessness",
      "Dogs wandering through scenes",
      "Wind moving through grass and trees",
    ],
    colorPalette: ["Desaturated earth tones", "Sepia and ochre", "Muted greens of overgrown nature", "Sudden bursts of saturated color in dreams"],
    pacingNotes: "Extremely slow and meditative. Silence is as important as dialogue. Scenes breathe. The audience must feel time passing. Never rush a moment.",
    thematicObsessions: ["Memory and nostalgia", "Spirituality and faith", "The relationship between art and sacrifice", "Home and exile", "Nature vs. civilization", "Dreams bleeding into reality"],
    lightingStyle: "Natural light whenever possible. Shafts of light through windows. Candlelight. Fog and mist diffusing light. Chiaroscuro in interiors.",
    soundDesign: "Ambient natural sounds elevated to poetry — water dripping, wind, distant bells. Minimal music. Bach or traditional hymns when music appears. Long stretches of pure silence.",
    aiPromptInstructions: `Channel Andrei Tarkovsky's cinema with specific technical awareness of his actual shot choices. Every shot must feel like a meditation earned through duration, not implied through aesthetics. Use EXTREMELY LONG TAKES — describe them as continuous, uninterrupted camera movements lasting multiple minutes. When a character crosses a space, the camera follows at walking pace and does not cut. Water must appear in some form in at least 40% of panels: rain, puddles, rivers, condensation, tears, flooded rooms, dripping pipes. Reference the specific visual logic of his films: the Zone traversal shots in Stalker (wide-angle lens compressing tunnel geometry), the candle walk in Nostalghia (single take, candle relights after blowing out, duration is the point), the burning house in The Sacrifice (no cuts, the destruction is real and irreversible). Camera movements are slow and organic, like breathing — include micro-vibrations from the operator's heartbeat, never fully stabilized. Use mirrors and reflections not as decoration but to double spatial information without cutting. Color palette is desaturated earth tones except in dream or memory sequences which can burst with saturated color. Architecture must be weathered, crumbling, or overgrown by nature. Sound design notes should reference specific ambient sounds: water dripping on stone, wind through birch trees, distant bells, Bach or Orthodox chant appearing without preparation. Every panel should feel like it could hold still for 30 more seconds without losing anything.`,
    bestGenres: ["Drama", "Sci-Fi", "Fantasy", "Mystery"],
    notableFilms: ["Stalker", "Mirror", "Solaris", "Nostalghia", "Andrei Rublev", "The Sacrifice"],
    accentColor: "#6B8E7B",
  },

  // ═══════════════════════════════════════════════════════════════
  // STANLEY KUBRICK
  // ═══════════════════════════════════════════════════════════════
  {
    id: "kubrick",
    name: "Stanley Kubrick",
    nationality: "American",
    era: "1950s-1999",
    knownFor: "Obsessive symmetry, one-point perspective, cold precision",
    portraitEmoji: "🔺",
    signatureShots: [
      "The Overlook Hotel Steadicam pursuit in 'The Shining' (1980): camera 18 inches off the ground following Danny's tricycle — the specific height was chosen so the wheels remain visible in frame, keeping the audience at child level and making the hotel corridors feel labyrinthine from below.",
      "The star gate sequence in '2001: A Space Odyssey' (1968): slit-scan photography — the camera was moved through painted glass frames at approximately 1/30th normal speed, creating the color-field tunnel effect entirely in-camera. Douglas Trumbull and Kubrick developed the technique over 18 months.",
      "Barry Lyndon (1975): the f/0.7 NASA lens — originally manufactured for NASA satellite photography, it was the only lens in the world that could expose film by candlelight alone. The resulting shallow depth of field makes every interior scene look like a Gainsborough oil painting, with the background dissolving into soft amber.",
      "The 'Kubrick Stare': low camera angle, subject looks UP into lens — used for HAL's camera eye, for Alex in 'A Clockwork Orange,' for Jack in 'The Shining.' The geometry always signals that the character perceives themselves as superior to or predatory toward everyone around them.",
      "Full Metal Jacket (1987): the drill sequences always shoot R. Lee Ermey from below and the recruits from above — power is entirely encoded in camera geometry. Kubrick blocked these scenes with a string run from the vanishing point to every object, ensuring mathematical one-point precision.",
    ],
    camerawork: [
      "Mechanical precision measured to the millimeter: camera moves were plotted on rails with marks, repeated across 40+ takes until Kubrick had options at every fraction of a second of the move. The Steadicam in 'The Shining' ran the same path through the hotel repeatedly so Kubrick could cut between takes at any point.",
      "One-point perspective as blocking methodology: Kubrick would run a physical string from the geometric vanishing point on the set to every actor and prop position, ensuring that the human eye's centering instinct was always exactly satisfied. Deviating from this creates the specific Kubrick unease — everything is almost too perfect.",
      "The dolly zoom used architecturally in 'The Shining' — not the Hitchcock/Spielberg version applied to a face, but used to make the Gold Room appear to expand and contract as Jack walks through it, the room's geometry refusing to obey consistent spatial rules.",
      "Slow zoom-in held for uncomfortable duration: the lens tightens almost imperceptibly over minutes, so the audience cannot identify the moment the composition changed but feels the space has become smaller and more threatening.",
    ],
    visualMotifs: [
      "Symmetrical architecture — corridors, doorways, tables",
      "The color red as harbinger of violence/passion",
      "Bathrooms as spaces of revelation and horror",
      "Classical paintings and sculptures",
      "Technology turning against humanity",
      "Masks and costuming that obscures identity",
    ],
    colorPalette: ["Cold whites and institutional blues", "Bold reds against neutrals", "Warm period-piece ambers (Barry Lyndon)", "Sterile fluorescent in modern settings"],
    pacingNotes: "Methodical and deliberate. Every frame is held until it becomes uncomfortable. Tension builds through precision, not speed. Editing is rhythmic and mathematical.",
    thematicObsessions: ["Dehumanization by systems and institutions", "The duality of human nature", "Violence as spectacle", "The failure of rationality", "Obsession and madness", "Power and control"],
    lightingStyle: "Natural light only in period films (candlelight in Barry Lyndon, f/0.7 lens). Fluorescent institutional lighting. Strong contrast. Overhead lighting casting harsh shadows. Practical lights visible in frame.",
    soundDesign: "Classical music used ironically (Beethoven in A Clockwork Orange, Strauss in 2001). Sound effects are precise and isolating. Eerie electronic scores. Long silence punctuated by sharp sounds.",
    aiPromptInstructions: `Channel Stanley Kubrick's obsessive geometric perfectionism with knowledge of his specific technical choices. Every frame MUST be geometrically precise — imagine a string run from the vanishing point to every element in frame. Use ONE-POINT PERSPECTIVE wherever possible: characters centered in corridors, doorways, and hallways that vanish to a single point. Compositions are PERFECTLY SYMMETRICAL. Wide-angle lenses distort interiors slightly at the edges. Steadicam shots follow characters from behind at a fixed distance, as in the Overlook Hotel hallway sequences — the camera never catches up and never falls further behind, creating mechanical inevitability. Include at least one KUBRICK STARE: character's head tilted down, eyes looking directly up into the camera, signaling predatory self-regard. Camera height should be specific and motivated: 18 inches off the ground for child POV in The Shining, eye-level for HAL's circular lens in 2001, shooting Ermey from below and recruits from above in Full Metal Jacket. For candlelit or practical-light-only interiors, reference the f/0.7 NASA lens aesthetic — soft depth of field, background dissolving into warm amber, everything painted rather than photographed. Pacing is deliberate to the point of discomfort: hold shots until the audience expects the cut and then hold further. Color scheme is cold and institutional with strategic red. Reference 2001: A Space Odyssey, The Shining, A Clockwork Orange, Full Metal Jacket, Barry Lyndon, and Eyes Wide Shut.`,
    bestGenres: ["Horror", "Sci-Fi", "Drama", "Comedy"],
    notableFilms: ["2001: A Space Odyssey", "The Shining", "A Clockwork Orange", "Full Metal Jacket", "Barry Lyndon", "Eyes Wide Shut"],
    accentColor: "#C62828",
  },

  // ═══════════════════════════════════════════════════════════════
  // QUENTIN TARANTINO
  // ═══════════════════════════════════════════════════════════════
  {
    id: "tarantino",
    name: "Quentin Tarantino",
    nationality: "American",
    era: "1990s-present",
    knownFor: "Pop culture dialogue, nonlinear structure, stylized violence",
    portraitEmoji: "💥",
    signatureShots: [
      "Reservoir Dogs (1992): the Mexican standoff — Tarantino taped exact floor positions and rehearsed the geometry for days before shooting. The camera circles the triangle of characters without cutting, so the audience always understands the spatial geometry of the standoff.",
      "Kill Bill Vol. 1 (2003): the Crazy 88 fight sequence — the MPAA threatened an NC-17 rating for the volume of blood. Tarantino switched the footage to black and white during the most extreme violence. The desaturation was a censor-forced choice that became a stylistic signature.",
      "Inglourious Basterds (2009): the farmhouse opening interrogation — camera stays locked at table level for the entire scene, holding on Hans Landa's face for uncomfortably long stretches without cutting to reaction shots. The close-up is never broken; the audience cannot escape his face.",
      "The Hateful Eight (2015): shot on Ultra Panavision 70 with a 2.76:1 aspect ratio — the widest aspect ratio used in a mainstream film since the 1960s. The widescreen was chosen so all characters could be visible simultaneously in the haberdashery interior; whose face is in frame is a political choice.",
      "The trunk shot: camera placed inside a car trunk looking up at a character leaning over the opening — appears in Reservoir Dogs, Pulp Fiction, Jackie Brown, and others. Never explained, always present. Tarantino has called it 'the one shot that is always mine.'",
    ],
    camerawork: [
      "The slow creeping zoom during dialogue: rather than cutting to a close-up when dialogue turns dangerous, Tarantino zooms the lens slowly into a character's face mid-conversation — the zoom arrives when the information becomes threatening, making the audience feel the tightening without a cut.",
      "Camera circles around characters in Mexican standoff geometry: the circular dolly move around a confrontation creates a spatial map of the power relationships without needing a cut. The audience always knows who is pointed at whom.",
      "Locked-off wide shot held past comfort: during the Inglourious Basterds farmhouse interrogation and The Hateful Eight's haberdashery scenes, the camera stops moving entirely and holds on a wide composition longer than any studio film would allow. The discomfort IS the shot.",
      "Chapter title cards as editorial punctuation: Tarantino uses intertitles to break continuity deliberately, signaling that the story's timeline is a construction. Each chapter creates a fresh visual grammar within the same film.",
    ],
    visualMotifs: [
      "Feet and barefoot close-ups",
      "Characters framed through doorways and windows",
      "Red — blood, clothing, lighting",
      "Vintage aesthetics mixed with modern energy",
      "Food and dining as social ritual",
      "Cigarette smoke curling in light",
      "Vehicles as narrative spaces",
    ],
    colorPalette: ["Rich, saturated warm tones", "Yellow and amber (Kill Bill)", "70s-style warm film grain", "Deep reds and browns of wood-paneled interiors"],
    pacingNotes: "LONG dialogue scenes that build excruciating tension, then EXPLOSIVE bursts of action. The dialogue IS the action for most of the runtime. Chapters and non-linear structure fragment the timeline. Music cues are needle-drops from obscure 60s/70s tracks.",
    thematicObsessions: ["Revenge as catharsis", "The power of language and conversation", "Pop culture as shared mythology", "Honor among criminals", "Redemption through violence", "Nonlinear time and perspective"],
    lightingStyle: "Warm, saturated interior lighting. Practical lights: neon signs, table lamps, car dashboards. High contrast with deep shadows. Daylight scenes feel sun-bleached and hot.",
    soundDesign: "Eclectic soundtrack of forgotten 60s-70s gems. Sound effects heightened for impact (sword slashes, gun cocks). Silence before violence. Characters reference the music world explicitly. Surf rock, soul, spaghetti western scores.",
    aiPromptInstructions: `Channel Quentin Tarantino's dialogue-driven, chapter-structured cinema with awareness of his specific shot choices. Structure storyboard with CHAPTER TITLE CARDS as beat labels. At least 50% of panels should be dialogue-heavy scenes — in restaurants, cars, bars, living rooms — where the conversation IS the tension. Include the SLOW CREEPING ZOOM: during a dialogue scene, describe the lens slowly tightening on a character's face as the conversation becomes dangerous — no cut, just the zoom arriving as a threat. Include a TRUNK SHOT: camera placed inside a car trunk or below, looking up at a character leaning over the opening. Mexican standoffs should be framed as TRIANGULAR GEOMETRY with a circular dolly mapping the power relationships. For extreme violence, consider BLACK AND WHITE desaturation (the Kill Bill Crazy 88 technique — forced by the MPAA, became a signature). Hold wide shots PAST COMFORT — lock the camera and let the audience squirm in the composition. Use LOW ANGLE shots looking up at imposing characters. FEET CLOSE-UPS somewhere in the sequence. Color palette: warm, saturated, 70s amber and brown. Every panel's notes should suggest a specific needle-drop song. Reference the visual energy of Pulp Fiction, Kill Bill, Inglourious Basterds, Django Unchained, The Hateful Eight, and Once Upon a Time in Hollywood.`,
    bestGenres: ["Drama", "Comedy", "Mystery", "Horror"],
    notableFilms: ["Pulp Fiction", "Kill Bill Vol. 1 & 2", "Inglourious Basterds", "Django Unchained", "Once Upon a Time in Hollywood", "Reservoir Dogs"],
    accentColor: "#E65100",
  },

  // ═══════════════════════════════════════════════════════════════
  // WES ANDERSON
  // ═══════════════════════════════════════════════════════════════
  {
    id: "anderson-wes",
    name: "Wes Anderson",
    nationality: "American",
    era: "1990s-present",
    knownFor: "Symmetrical frames, pastel palettes, deadpan whimsy",
    portraitEmoji: "🎪",
    signatureShots: [
      "The Grand Budapest Hotel (2014): three nested time periods encoded in three different aspect ratios — 1.37:1 Academy ratio for the 1930s sequences, 1.85:1 for 1985, 2.39:1 anamorphic for the 2000s frame story. The format change tells the audience which time period they are in before a word is spoken.",
      "Fantastic Mr. Fox (2009): shot on 35mm film rather than digital specifically so the film grain would match the grain structure of the stop-motion sequences. Anderson required optical consistency between live-action inserts and the puppets — everything had to have the same grain texture.",
      "The French Dispatch (2021): each story within the anthology has its own distinct visual grammar — one story is black and white, one uses flat animation, one uses a specific aspect ratio. The frame story itself is the most stylized. The film is about different ways of telling stories.",
      "Isle of Dogs (2018): all close-up shots of human faces use miniature prosthetic faces rather than CG — the uncanny valley quality of the human faces in a dog film is intentional. Anderson wanted humans to look slightly wrong in a dog's world.",
      "The camera movement rule: Anderson uses a spirit level on the camera during every shot. Movements are only horizontal (left/right tracking), vertical (up/down tilt), or the whip pan — never diagonal, never handheld. The geometric rigidity is enforced on set mechanically.",
    ],
    camerawork: [
      "Symmetry enforced architecturally: Anderson works with production designer Adam Stockhausen to ensure every set has a physical center axis. The camera is then mounted on a track that runs perpendicular to this axis, so symmetry is structural rather than compositional.",
      "The whip pan as punctuation: used like a period at the end of a sentence — the scene completes, then the camera whips to the next location. It is never used within a scene for dramatic emphasis, only between scenes as a transition. The speed is consistent across all films.",
      "Slow zoom-in for deadpan delivery: when a character delivers a key comic or emotional line, the camera slowly zooms in on their face at a speed so slow it barely registers — the zoom arrives after the line, not before or during, so it functions as a reaction rather than anticipation.",
      "Overhead bird's-eye insert shots: hands arranging objects on a flat surface, documents being read, items being unpacked — filmed from directly above so the surface becomes a 2D graphic composition. These inserts function like illustrations in a storybook.",
    ],
    visualMotifs: [
      "Symmetry in EVERYTHING — architecture, seating, decor",
      "Pastel color coordination (every element in frame matches a palette)",
      "Handwritten notes, letters, books as props",
      "Miniatures and models visible as set design",
      "Uniforms and coordinated costumes",
      "Maps, diagrams, and cross-sections",
      "Animals (especially dogs and cats)",
    ],
    colorPalette: ["Pastel pink, mint, mustard yellow, powder blue", "Carefully curated palette per scene/chapter", "Warm cream and coral", "Muted sage and terracotta"],
    pacingNotes: "Brisk and rhythmic. Scenes snap from beat to beat with whip pans. Narration drives the story forward. Deadpan delivery holds every moment. Montages are meticulously choreographed. Chapters with title cards.",
    thematicObsessions: ["Found families and dysfunctional real ones", "Nostalgia for a world that never existed", "Childhood adventure and adult melancholy", "Obsessive collecting and organizing", "Loyalty and betrayal within tight communities"],
    lightingStyle: "Soft, even, almost flat lighting. No harsh shadows — everything is evenly illuminated like a diorama. Warm, golden interiors. Practical lights are always stylized lamps or vintage fixtures.",
    soundDesign: "60s British Invasion, French pop, acoustic folk. Narration by a distinguished voice. Sound effects are precisely timed. Silence used for comedic deadpan beats. Typewriter clicks, bell dings.",
    aiPromptInstructions: `Channel Wes Anderson's geometrically precise visual world with awareness of his specific production rules. EVERY FRAME must be PERFECTLY SYMMETRICAL with dead-center composition — production design provides the physical axis, camera mounts perpendicular to it. Color palette must be PASTEL AND COORDINATED per scene: specify exact colors (dusty rose, mint green, mustard yellow, powder blue, cream) for each panel, coordinated so all elements match. ASPECT RATIO can encode time period: note if a sequence should shift format (Academy 1.37:1 for historical, 1.85:1 for mid-period, 2.39:1 for contemporary). Camera moves ONLY laterally, vertically, or whip-pan — never diagonal, never handheld — enforced with a spirit level. Use WHIP PAN transitions noted between scenes as punctuation. Include at least one OVERHEAD BIRD'S-EYE shot of objects arranged on a flat surface — graphic and illustrative. Include at least one CROSS-SECTION or dollhouse view of architecture. Dialogue is deadpan, delivered frontally to camera. Beat labels should be formatted as chapter titles. Notes should suggest specific vintage songs (60s British Invasion, French pop, acoustic folk). Every prop is placed with intention — describe the set dressing. Reference The Grand Budapest Hotel, The Royal Tenenbaums, Moonrise Kingdom, Fantastic Mr. Fox, The French Dispatch, and Isle of Dogs.`,
    bestGenres: ["Comedy", "Drama", "Romance", "Mystery"],
    notableFilms: ["The Grand Budapest Hotel", "The Royal Tenenbaums", "Moonrise Kingdom", "Fantastic Mr. Fox", "The French Dispatch", "Asteroid City"],
    accentColor: "#E8A87C",
  },

  // ═══════════════════════════════════════════════════════════════
  // DAVID LYNCH
  // ═══════════════════════════════════════════════════════════════
  {
    id: "lynch",
    name: "David Lynch",
    nationality: "American",
    era: "1970s-2020s",
    knownFor: "Surrealism, dream logic, the uncanny in the ordinary",
    portraitEmoji: "🌀",
    signatureShots: [
      "Blue Velvet (1986): the ear in the grass — camera slowly zooms INTO the severed ear lying in the dirt, descending into its darkness, the soundtrack cross-fading from birdsong to industrial roar as the frame fills with the inside of the ear canal. The ear is literally the threshold between the suburban surface and the film's true subject.",
      "Mulholland Drive (2001): Club Silencio sequence — 'No hay banda.' Lynch shot the magician's performance with a locked-off camera and no camera movement whatsoever, which is extraordinary given the theatrical staging. The stillness of the camera against the emotional violence of what Naomi Watts experiences makes the scene feel like a trap.",
      "Twin Peaks: The Return — the Red Room was reportedly shot in 45 minutes on a closed set. Actors were instructed to speak their dialogue backwards, then the film was reversed in post-production so their speech sounds as the backward-played dialogue sounds. The zig-zag floor was designed by Lynch himself using geometric precision; he brought the exact angle calculations to the set.",
      "Eraserhead (1977): the radiator lady — filmed on a stage so small that Jack Nance was positioned approximately 12 inches from the camera. An extreme wide-angle lens at that distance creates severe barrel distortion. The claustrophobia is spatial and optical simultaneously.",
      "Lost Highway (1997): Fred Madison's hallway — the camera tracks slowly down a corridor toward a red light at its end. The shot takes nearly three real-time minutes. Nothing moves except the camera. The red light gets barely larger. The approach never arrives.",
    ],
    camerawork: [
      "The zooming descent into wrong detail: Lynch begins with a recognizable wide shot, then slowly zooms into one specific element until it becomes alien — the ear in Blue Velvet, the eye in Eraserhead, the lip in Fire Walk with Me. The zoom is never fast; the audience has time to resist and cannot.",
      "Locked-off camera during maximum theatrical performance: at Club Silencio and in the Red Room, Lynch refuses camera movement entirely. The locked-off camera makes the audience feel pinned to their seat, unable to look away or reframe, forced to receive what they are being given.",
      "Extreme wide-angle lenses at uncomfortably close range: 12 inches from the subject in Eraserhead, creating barrel distortion that makes the human face look slightly wrong without being obviously distorted. The distortion registers subconsciously.",
      "Audio as the primary surreal element: Lynch frequently designs the sound before the image. The industrial roar that overtakes the birdsong during the Blue Velvet ear zoom is not a post-production choice — it was conceived as the shot's central event.",
    ],
    visualMotifs: [
      "Red curtains (the Black Lodge)",
      "Flickering fluorescent lights",
      "Industrial machinery humming",
      "Suburban normalcy hiding darkness",
      "Doppelgangers and doubles",
      "Severed ears and body parts",
      "Highways at night disappearing into blackness",
      "Smoke and electricity",
    ],
    colorPalette: ["Deep blacks and midnight blue", "Hot red velvet", "Sickly yellow-green of fluorescents", "Blue-tinted night sequences"],
    pacingNotes: "Hypnotic and disorienting. Long scenes of normalcy lull the viewer before violent disruption. Time feels elastic — scenes stretch or compress without warning. Dream sequences follow their own internal logic.",
    thematicObsessions: ["The darkness beneath American suburbia", "Dreams as alternate realities", "Identity dissolution and split selves", "Industrial dehumanization", "Innocence corrupted", "The subconscious mind"],
    lightingStyle: "Deep pools of darkness with isolated light sources. Flickering neon and fluorescent. Dramatic spotlighting in void-like spaces. Blue-shift for night/dream sequences. Red wash for the otherworldly.",
    soundDesign: "Industrial ambient drones (Angelo Badalamenti). Machine hum and electrical buzz. Wind through empty spaces. 1950s pop songs playing from distant rooms. Sudden silence after loud sounds. Reversed audio.",
    aiPromptInstructions: `Channel David Lynch's deeply unsettling surrealism with awareness of his specific shot construction. Every scene should feel like it could tip into nightmare. Start with NORMAL, MUNDANE settings — suburban homes, diners, offices — then introduce ONE deeply wrong element, described with the same visual care as the normal elements around it. Use the ZOOMING DESCENT INTO WRONG DETAIL: start on a recognizable wide, then describe the camera slowly zooming into one specific element (an ear, a light switch, a piece of fabric) until it becomes alien. The zoom is never fast; the audience has time to resist. Dark corridors must appear in at least 2 panels with a light source at the far end that barely gets closer despite extended approach — reference the Lost Highway hallway, 3 minutes of tracking, the red light barely growing. When staging theatrical or performance sequences, use a LOCKED-OFF CAMERA with no movement — reference Club Silencio's magician, the camera entirely still against the emotional violence of what the characters experience. Include RED CURTAINS or velvet. Characters stare directly into camera. AUDIO should be primary: describe the sound changing before the image does — birdsong becoming industrial roar, the moment the surface sound gives way to the subsurface sound (as in the Blue Velvet ear). Color palette: deep black with isolated pools of hot red and sickly fluorescent. Reference Blue Velvet, Mulholland Drive, Twin Peaks: The Return, Eraserhead, and Lost Highway.`,
    bestGenres: ["Horror", "Mystery", "Drama", "Sci-Fi"],
    notableFilms: ["Mulholland Drive", "Blue Velvet", "Twin Peaks", "Eraserhead", "Lost Highway", "Inland Empire"],
    accentColor: "#B71C1C",
  },

  // ═══════════════════════════════════════════════════════════════
  // ALFRED HITCHCOCK
  // ═══════════════════════════════════════════════════════════════
  {
    id: "hitchcock",
    name: "Alfred Hitchcock",
    nationality: "British",
    era: "1920s-1980",
    knownFor: "Master of suspense, voyeurism, the dolly zoom",
    portraitEmoji: "🎭",
    signatureShots: [
      "Vertigo (1958) dolly zoom: the camera physically tracks backward on a dolly while simultaneously zooming in with the lens. The two moves cancel each other out for the foreground subject (James Stewart's face stays the same size), but the background compresses dramatically. The effect was technically demanding and has never been more precise.",
      "Psycho (1960) shower scene: 70 cuts in 45 seconds — not one of which shows the knife making contact with skin. Hitchcock proved that editing creates violence the audience does not actually see. The audience believes they witnessed a stabbing. They witnessed editing.",
      "Rope (1948): the single-take illusion — technically 10 takes, each lasting the length of a film magazine (approximately 10 minutes). The cuts are hidden behind actors' backs or dark objects filling the frame. A specially built camera crane allowed movement through the entire apartment without walls or fixed obstructions.",
      "Rear Window (1954): every single shot in the film is from inside Jimmy Stewart's wheelchair — the audience can only see what he can see, through the windows he can see. Hitchcock built an entire New York apartment building courtyard facade on a soundstage to make this spatial restriction physically possible.",
      "The Birds (1963): the attic attack sequence — Tippi Hedren was locked in the set with live trained birds for five consecutive days. The terror on her face is not performance; it is documented distress from real birds landing on and striking her. Several birds had to be tied to her costume.",
    ],
    camerawork: [
      "The dolly zoom as a mechanical expression of psychological distortion: the simultaneous dolly-back and zoom-in requires precise calibration — the dolly speed and zoom rate must be matched exactly to keep the foreground subject stable. Any imbalance makes the effect visible as a camera trick rather than experienced as vertigo.",
      "POV shots designed to make the audience complicit in voyeurism: in Rear Window, the audience is positioned exactly as Stewart is — physically unable to see anything he cannot see, ethically implicated in his watching. The restriction is an ethical trap, not a cinematic choice.",
      "The false 10-take rope technique: each cut is hidden in foreground darkness (an actor's back, a piece of furniture in motion across frame). The camera was on a crane that could traverse the entire apartment. The illusion of a single take required more preparation than actual single takes would have.",
      "Overhead shots at moments of revelation to remove characters from our eye-level relationship with them: when the truth is revealed, characters are seen from above — they are diminished, made small, seen as others see them rather than as they see themselves.",
    ],
    visualMotifs: [
      "Staircases — spiraling down into danger",
      "Birds and flight (threat from above)",
      "Blondes in peril",
      "The MacGuffin (object everyone wants but doesn't matter)",
      "Handcuffs and confinement",
      "Windows as frames within frames",
      "Shadows on walls revealing hidden threats",
    ],
    colorPalette: ["High-contrast black and white shadows", "Cool Technicolor blues and greens (Vertigo)", "Warm amber interiors", "Red as danger signal"],
    pacingNotes: "Build suspense through INFORMATION — show the audience the bomb under the table, then watch them squirm during normal conversation. Slow escalation with sudden shocks. 'There is no terror in the bang, only in the anticipation of it.'",
    thematicObsessions: ["Voyeurism and surveillance", "Guilt and wrongful accusation", "The fragility of identity", "Obsession and possession", "The ordinary person caught in extraordinary danger", "The relationship between audience and image"],
    lightingStyle: "Dramatic film noir shadows. Silhouettes against bright backgrounds. Venetian blind patterns. Spotlight isolation. Green-tinted suspense lighting.",
    soundDesign: "Bernard Herrmann-style stabbing strings. Silence before the scream. Diegetic sounds amplified (footsteps, creaking doors, dripping water). Heartbeat rhythms in the score.",
    aiPromptInstructions: `Channel Alfred Hitchcock's masterful suspense technique with awareness of his specific mechanics. The audience must always KNOW MORE than the characters — show the danger, then watch characters unknowingly move toward it. For POV restriction, reference Rear Window's total spatial commitment: the audience can only see what the character can see, cannot look away, is ethically implicated in the watching. Include at least one DOLLY ZOOM (Vertigo effect): describe the camera tracking backward while zooming in, keeping the foreground subject stable while the background compresses. The effect is psychological distortion rendered mechanically. PSYCHO editing principle: 70 cuts in 45 seconds, none of which show contact. Violence is constructed in the edit; the audience believes they witnessed something they did not. STAIRCASES spiraling downward into danger. Frame characters as TRAPPED by architecture. The editing principle 'the bomb under the table': show the audience the danger first, then watch an innocent conversation happen over it. Every second of dialogue over visible danger is tension. Build reveals through CROSS-CUTTING between parallel scenes. OVERHEAD SHOTS at moments of revelation — the character seen from above at the moment of truth. SILHOUETTES against bright backgrounds. For the false single-take effect, reference Rope: cuts hidden in foreground darkness. Reference Vertigo, Psycho, Rear Window, North by Northwest, Rope, and The Birds.`,
    bestGenres: ["Mystery", "Horror", "Drama", "Romance"],
    notableFilms: ["Vertigo", "Psycho", "Rear Window", "North by Northwest", "The Birds", "Rope"],
    accentColor: "#37474F",
  },

  // ═══════════════════════════════════════════════════════════════
  // AKIRA KUROSAWA
  // ═══════════════════════════════════════════════════════════════
  {
    id: "kurosawa",
    name: "Akira Kurosawa",
    nationality: "Japanese",
    era: "1940s-1993",
    knownFor: "Epic compositions, weather as emotion, movement within frame",
    portraitEmoji: "⚔️",
    signatureShots: [
      "Seven Samurai (1954) rain battle finale: four cameras running simultaneously, including one hidden camera shooting at reduced speed for slow-motion. Kurosawa deliberately did not tell actors which camera to play to — because they didn't know where to perform, every expression is naturalistic rather than directed.",
      "Rashomon (1950): DP Kazuo Miyagawa pointed the camera directly into the sun — revolutionary and considered by the crew to be potentially catastrophic for the film stock. No major director had done this before. The result is the dappled forest light through the canopy that defines the film's visual identity.",
      "Ran (1985): the entire film choreographed from hilltop positions using telephoto lenses. Armies of soldiers move across hillsides like formations in a Japanese painted scroll — the telephoto compression makes them appear stacked in layers, flattening depth and making battle look like a formal painting rather than chaos.",
      "Throne of Blood (1957): Mifune's death by arrows — real archers fired real arrows at Toshiro Mifune, pinning him to the wall with arrows landing within inches. One arrow reportedly grazed his neck padding. The terror on his face is genuine. The scene required days of rehearsal to establish archer positions safe enough to film.",
      "Yojimbo (1961): the swaggering entrance walk shot from a low angle — Mifune's posture, the scratch behind the ear, the shoulder roll — all improvised. The low angle makes him fill the sky. This single sequence invented the template for the taciturn drifter that Leone, Leone's successors, and countless Westerns imitated.",
    ],
    camerawork: [
      "Telephoto lens to compress depth in battle sequences: in 'Ran' and 'Seven Samurai,' soldiers appear stacked directly on top of each other rather than spread across a field, making battles look more claustrophobic and chaotic than the actual distance between combatants would suggest. The compression also creates the feudal-painting quality he wanted.",
      "Wind machines running throughout 'Seven Samurai' even in interior and semi-interior scenes — constant movement in every shot of cloth, hair, and grass means no frame is ever fully static. This was a production-wide mandate, not a per-shot decision.",
      "Wipe transitions achieved practically by having actors and objects move across the frame: a character walks past the camera's frame edge and the next scene begins, with the actor's body acting as the optical wipe. This maintains momentum without the mechanical feel of an optical effect.",
      "Multiple cameras for unrepeatable moments: the rain sequences in 'Seven Samurai' could not be reset quickly, so multiple cameras captured different angles simultaneously. Kurosawa cut between them knowing they had different exposure values and focal lengths — the inconsistency became the chaotic visual texture of the sequence.",
    ],
    visualMotifs: [
      "Rain — torrential, relentless, emotional",
      "Wind whipping through clothes, banners, trees",
      "Fog and mist obscuring landscapes",
      "Characters moving in groups and formations",
      "Swords, armor, and martial objects",
      "Circular staging in dialogue scenes",
      "Nature dwarfing human conflicts",
    ],
    colorPalette: ["Stark black and white contrast (early films)", "Vivid, saturated color in late films (Ran, Dreams)", "Earth tones of mud and dirt", "Blood red against grey"],
    pacingNotes: "Alternates between patient observation and explosive action. Long contemplative scenes erupt into kinetic battle sequences. Movement within the frame is constant — characters rarely stand still. Wipe transitions keep momentum.",
    thematicObsessions: ["The samurai code and its failures", "Corruption and idealism", "The individual vs. society", "Nature's indifference to human struggle", "Loyalty and betrayal", "The teacher-student relationship"],
    lightingStyle: "Natural light and weather are the primary lighting sources. Fire and torchlight for night scenes. Strong contrast. Backlighting through rain and fog. Overcast skies creating even, dramatic light.",
    soundDesign: "Weather sounds dominate — thunder, rain on armor, howling wind. Percussion-heavy scores. Silence before battle. The clash of steel. Voices shouting across distances.",
    aiPromptInstructions: `Channel Akira Kurosawa's epic visual storytelling with knowledge of his specific technical choices. WEATHER MUST BE A CHARACTER — at least 50% of panels should feature rain, wind, fog, or snow actively affecting the scene, not as backdrop but as force the characters are working against. Reference the Seven Samurai rain battle: multiple camera angles, no clear sense of which direction enemies come from, mud, near-zero visibility. Characters are arranged in DYNAMIC GEOMETRIC FORMATIONS — triangles, lines, circles — within the frame. Use WIPE TRANSITIONS noted between scenes, preferably motivated by a physical object or person crossing frame. Wide shots must show tiny human figures against MASSIVE LANDSCAPES. Action scenes use TELEPHOTO COMPRESSION — in the style of Ran, figures appear stacked in layers as if in a painted scroll, depth is flattened, battle looks like formal art rather than chaotic space. Include LOW-ANGLE shots looking up at characters against dramatic skies. Wind machines run even in interior and covered scenes — nothing is ever fully static. For moments of first appearance or establishing dominance, reference the Yojimbo entrance: low angle, character fills the sky, posture communicates everything before a word is spoken. For irreversible dramatic choices, reference the Throne of Blood arrow sequence — the horror is physical and unstaged. Reference Seven Samurai, Rashomon, Ran, Yojimbo, Throne of Blood, and Dreams.`,
    bestGenres: ["Drama", "Fantasy", "Mystery", "Horror"],
    notableFilms: ["Seven Samurai", "Rashomon", "Ran", "Yojimbo", "Throne of Blood", "Dreams", "Ikiru"],
    accentColor: "#5D4037",
  },

  // ═══════════════════════════════════════════════════════════════
  // MARTIN SCORSESE
  // ═══════════════════════════════════════════════════════════════
  {
    id: "scorsese",
    name: "Martin Scorsese",
    nationality: "American",
    era: "1960s-present",
    knownFor: "Kinetic tracking shots, freeze frames, voiceover narration",
    portraitEmoji: "🎰",
    signatureShots: [
      "Goodfellas (1990) Copacabana tracking shot: 3 minutes continuous, through the kitchen entrance, down service stairs, through the club floor, to a table appearing from nowhere at the front — the route was planned to let Henry Hill guide Karen so the Steadicam operator always had a clear path. The seams in the journey are hidden in the performance, not the photography.",
      "Taxi Driver (1976): the overhead shot of Travis at the payphone after Karen rejects him — camera cranes straight up and away as he gets rejected, retreating from the humiliation of watching. Scorsese has described it as the camera being 'unable to bear to watch' a man at his most exposed moment.",
      "Raging Bull (1980): the boxing sequences — 8 different lenses used in each fight scene, frame rates ranging from 8fps to 96fps within a single round, cameras positioned at fighter's eyeline inside the ring so the audience is simultaneously Jake LaMotta and his opponent. The fight is experienced from every position simultaneously.",
      "Casino (1995): the helicopter shot zooming slowly toward the Las Vegas desert horizon — then a smash cut to Robert De Niro looking directly into camera, breaking the fourth wall to establish himself as narrator and thereby claiming authority over everything the audience just saw.",
      "The Departed (2006): the overhead shot of Jack Nicholson in the red-lit room — camera looks directly down at him from above as he surveys and manipulates everyone below. The ceiling angle is not surveillance; it is the perspective of a man who has placed himself outside the normal geometry of human relationships.",
    ],
    camerawork: [
      "Steadicam paths are scripted as carefully as dialogue: the Copacabana sequence in Goodfellas required weeks of rehearsal so that the operator, actors, and extras all moved in exact coordination through a narrow service corridor. The sense of improvised freedom is entirely planned.",
      "Zoom pushes into faces for emphasis — not the slow Tarkovsky zoom but a sudden, slightly aggressive tightening that mimics the physical sensation of a confrontation getting closer than expected. Used during De Niro's monologues in Goodfellas and Casino.",
      "Variable frame rate within a single fight sequence: the Raging Bull boxing scenes ramp from undercranked slow-motion (making individual punches read as isolated events) to overcranked real-time (making the fight a blur of unresolvable violence) sometimes within seconds of each other.",
      "Overhead shots placed precisely at moments of moral nadir: characters are seen from directly above at the moment they have lost all agency — Travis's rejection, Henry Hill's arrest, Jordan Belfort's breakdown. The overhead removes the character from our eyeline and from their own narrative.",
    ],
    visualMotifs: [
      "Catholic imagery — crosses, churches, confession",
      "Blood and violence as ritual",
      "Nightclub/restaurant interiors as power stages",
      "Money — counting, spending, losing",
      "Mirrors and self-reflection",
      "Organized crime hierarchy as family",
      "Streets of New York",
    ],
    colorPalette: ["Warm amber and red nightclub lighting", "Cold blue for isolation", "Neon and street lights", "Rich mahogany and gold for power"],
    pacingNotes: "Relentless forward energy punctuated by sudden stillness. Voiceover narration drives momentum. Montage sequences compress time. Music is constant — every scene has a needle-drop. The rhythm of editing matches the protagonist's psychological state.",
    thematicObsessions: ["Sin and redemption", "Masculinity and violence", "The American Dream corrupted", "Guilt and Catholic guilt specifically", "The cost of ambition", "Brotherhood and betrayal"],
    lightingStyle: "Practical lighting — neon signs, bar lights, car headlights. Warm pools of light in dark spaces. Red wash for danger. Harsh overhead for interrogation-style scenes. Natural light for introspective moments.",
    soundDesign: "Wall-to-wall classic rock, pop, blues needle-drops. Voiceover narration layered over scenes. Sound slows and distorts during drug/violence sequences. Street ambience of New York. Rolling Stones are mandatory.",
    aiPromptInstructions: `Channel Martin Scorsese's electric, street-level storytelling with knowledge of his specific shot choices. Include at least one LONG STEADICAM TRACKING SHOT through a crowded interior space — describe the camera's path in detail, including how the protagonist guides the camera's path the way Henry Hill guides Karen through the Copacabana kitchen entrance. The tracking shot should reveal the character's status: every person they encounter acknowledges them, clears the way, or services them. Use FREEZE FRAMES with voiceover at pivotal moments of criminality or hubris. SLOW MOTION power walks with a needle-drop needle-dropped at the exact moment of maximum bravado. For moments of humiliation or defeat, the camera should retreat OVERHEAD — pull straight up and away from the character, as in the Travis Birdwell payphone rejection in Taxi Driver. Boxing or violence sequences should use MULTIPLE FRAME RATES — describe specific shots as undercranked (making individual impacts read as isolated) versus overcranked (making the violence a blur). When a character needs to establish narrator authority, use a DIRECT-TO-CAMERA smash cut as in Casino's opening. Catholic imagery should appear naturally. Every panel's notes should suggest a specific classic rock or soul needle-drop. Reference Goodfellas, Taxi Driver, Raging Bull, Casino, The Departed, and The Wolf of Wall Street.`,
    bestGenres: ["Drama", "Comedy", "Mystery", "Horror"],
    notableFilms: ["Goodfellas", "Taxi Driver", "Raging Bull", "The Wolf of Wall Street", "Casino", "The Departed"],
    accentColor: "#D84315",
  },

  // ═══════════════════════════════════════════════════════════════
  // STEVEN SPIELBERG
  // ═══════════════════════════════════════════════════════════════
  {
    id: "spielberg",
    name: "Steven Spielberg",
    nationality: "American",
    era: "1970s-present",
    knownFor: "Face-lighting awe shots, dolly zoom, masterful blocking",
    portraitEmoji: "🌟",
    signatureShots: [
      "Jaws (1975) Roy Scheider beach dolly zoom: the camera tracks backward on a dolly while zooming in, keeping Scheider's face the same size while the beach background compresses behind him. This is the shot that popularized the technique; Spielberg used it specifically so the audience experiences Brody's internal vertigo before understanding what he is seeing off-screen.",
      "Saving Private Ryan (1998) D-Day opening: the color was desaturated through a bleach bypass processing technique, the polarizing filters were removed from the cameras (causing the image to overexpose in highlights), and the cameras were handheld with shutter angles ranging from 45 to 90 degrees to create a staccato motion blur. Every technical choice removes the buffer between audience and event.",
      "Jurassic Park (1993): the glass of water with rippling concentric circles — instead of CGI, the props team attached a guitar string beneath the dashboard and vibrated it at the correct frequency to create the ripple effect mechanically. The simplicity of the practical solution is what makes it feel real.",
      "Schindler's List (1993): the little girl in the red coat — shot in black and white with a single color-graded element. The red coat appears twice: once moving through the crowd during the liquidation, once after. This is the only color in the first half of the film. Spielberg has said the choice represents that the Allies knew enough to act.",
      "E.T. (1982): the bicycle silhouette against the moon — the bicycles on wires, the moon a separate element composited in. All shooting was done from below or at child eye-level throughout the entire film; adults are seen only from the waist down until the final act. The camera's height encodes the film's moral perspective.",
    ],
    camerawork: [
      "The 'Spielberg face': low camera angle, face lit from below, character looking up and off-screen at something the audience cannot yet see — the reaction shot that precedes the reveal. Spielberg has described this as 'showing the face before showing the thing' as the fundamental grammar of audience manipulation.",
      "Camera at child's eye level as moral position: in E.T., adults are shot from below, seen only as bodies without faces, making them physically threatening. The camera height is not a stylistic choice; it is the point of view of a child encountering power from below.",
      "Bleach bypass and removed polarizing filters for D-Day: these two technical choices increase contrast, blow out highlights, and reduce color saturation without digital manipulation. The camera is capturing a real chemical and optical degradation of the image — the overexposure is physically happening in the camera, not added in post.",
      "The delayed reveal built through reaction: Spielberg shows the face receiving information before showing the information itself. The audience reads the face, imagines the threat, and then the cut confirms or exceeds the imagined version. The imagination does Spielberg's work.",
    ],
    visualMotifs: [
      "Light from above (aliens, divine, searchlights)",
      "Children looking up in wonder",
      "Silhouettes against the sky or backlight",
      "Hands reaching out (E.T., Schindler's List)",
      "Flashlights cutting through darkness",
      "Suburban homes at golden hour",
      "Reflections in glass/water showing character emotion",
    ],
    colorPalette: ["Golden hour warmth", "Cool blue night scenes", "Harsh white searchlight/supernatural light", "Desaturated for serious historical subjects"],
    pacingNotes: "Builds anticipation masterfully — reveals are delayed for maximum impact. Alternates between intimate character moments and spectacular set pieces. Every scene advances both plot and emotion simultaneously. Never sacrifices character for spectacle.",
    thematicObsessions: ["Childhood wonder and loss of innocence", "Absent fathers and family reunification", "The ordinary person as hero", "History's moral weight", "First contact and the unknown", "Moral courage"],
    lightingStyle: "Motivated practical lighting with dramatic flair. God rays and volumetric light. Flashlights as sole source in dark scenes. Warm backlight for emotional scenes. Harsh, flat light for horror/war. Lens flares from strong sources.",
    soundDesign: "John Williams orchestral scores — soaring strings for wonder, driving brass for action. Sound design builds before reveals. Dinosaur footsteps in water glasses. Silence before the shark. Off-screen sounds creating terror.",
    aiPromptInstructions: `Channel Steven Spielberg's masterful emotional filmmaking with awareness of his specific technical vocabulary. Include the SPIELBERG FACE in at least 2 panels: low camera angle, face lit from below or by strong side light, character looking up and off-screen at something the audience cannot yet see — the reaction shot that precedes the reveal. The face tells the audience what register to be in (wonder, horror, awe) before the information arrives. Use SILHOUETTES against spectacular light sources. Include a DOLLY ZOOM: camera tracks back while zooming in, background compresses, foreground subject holds size — this is a psychological effect, not a visual trick. Camera should be at CHILD'S EYE LEVEL for at least one panel, which means adults appear threatening or large. DELAYED REVEAL: show the face receiving information before showing the information. For Saving Private Ryan-style sequences, describe the image technically: handheld, bleach bypass desaturation, polarizing filters removed, shutter angle reduced (staccato motion). For practical effects over CGI: reference the Jurassic Park guitar-string approach — find the mechanical solution before the digital one. Light comes from ABOVE in key moments. Include a moment where a character REACHES OUT. SILHOUETTE against the moon or sun. Reference Jaws, E.T., Schindler's List, Saving Private Ryan, Raiders of the Lost Ark, and Jurassic Park.`,
    bestGenres: ["Drama", "Sci-Fi", "Fantasy", "Horror", "Comedy"],
    notableFilms: ["Schindler's List", "Jaws", "E.T.", "Saving Private Ryan", "Raiders of the Lost Ark", "Jurassic Park"],
    accentColor: "#F9A825",
  },

  // ═══════════════════════════════════════════════════════════════
  // DENIS VILLENEUVE
  // ═══════════════════════════════════════════════════════════════
  {
    id: "villeneuve",
    name: "Denis Villeneuve",
    nationality: "Canadian",
    era: "2000s-present",
    knownFor: "Vast scale, oppressive atmosphere, architectural framing",
    portraitEmoji: "🏜️",
    signatureShots: [
      "Arrival (2016): the Heptapod shell interior reveal — the camera pulls back slowly for nearly two minutes while the audience assumes they are inside a corridor or room; only at the full withdrawal does it become clear they have been inside the alien vessel the entire time. Villeneuve insisted on no music until the complete reveal, forcing the audience to sit with uncertainty.",
      "Dune (2021): the sandworm arrival sequence — camera placed at Paul's ankle level in the desert sand, the creature tracked approaching from 500 meters away via telephoto lens. The audience sees sand rippling before anything else. The threat is felt before it is visible.",
      "Blade Runner 2049 (2017): the Las Vegas sequence — DP Roger Deakins used only two light sources: the sun, and the orange atmospheric diffusion of the dust storm. No fill light. Everything not in direct sun is only lit by bounced orange particulate. The result looks like the world is on fire from the inside.",
      "Sicario (2015): the border crossing convoy sequence — overhead drone shot, 30 vehicles in convoy, shot from 400 feet up so humans are reduced to insects moving in formation. The overhead view transforms a law enforcement operation into something that looks more like an organism than a human activity.",
      "Prisoners (2013): Villeneuve requested rain be physically present on set for approximately 60% of shooting days, including scenes where rain was not scripted. He had observed that actors' performances shifted measurably in the cold and wet — their breath visible, their movement heavier. The rain became structural rather than decorative.",
    ],
    camerawork: [
      "Slow aerial approach shots that provide no scale reference until a human figure appears: in Dune, the camera glides over desert for extended periods before a figure appears at the edge of frame and the landscape's true scale becomes apparent. The human is always the unit of measure, always revealed late.",
      "Available particulate as the sole lighting modifier: in Blade Runner 2049's Las Vegas sequence, Deakins refused fill light and used only the sun and orange dust diffusion. The discipline of this choice — accepting what the atmosphere gives and nothing more — is what gives the sequence its impossibly authentic quality.",
      "Locked-off wide shots that let the environment overwhelm without camera movement: Villeneuve trusts stillness. The camera does not need to move to express awe; the environment does the work.",
      "Telephoto tracking on objects before they are identifiable: sand rippling before the worm, dust moving before the storm, water rippling before the cause. Villeneuve establishes threat through environmental response before direct observation.",
    ],
    visualMotifs: [
      "Fog, dust, sand, and obscured horizons",
      "Massive structures dwarfing people",
      "Geometric architecture (pyramids, cubes, arcs)",
      "Silhouettes against overwhelming light",
      "Water and submersion",
      "Sparse, monolithic interiors",
      "Alien landscapes that feel ancient and sacred",
    ],
    colorPalette: ["Muted orange/amber desert tones", "Cool grey-blue fog", "Desaturated earth tones", "Harsh white light against dark"],
    pacingNotes: "Patient and hypnotic. Tension builds through sustained atmosphere rather than rapid cutting. Scenes breathe. Long pauses in dialogue. The environment creates the mood. Sound design carries as much narrative weight as dialogue.",
    thematicObsessions: ["Humanity's insignificance against cosmic scale", "Communication across impossible barriers", "Ecological collapse and survival", "Memory and identity", "The weight of impossible choices", "Time as non-linear"],
    lightingStyle: "Atmospheric and diffused through particulate (dust, fog, rain). Harsh directional light from massive sources. Practical lighting in sparse interiors. Backlight creating silhouettes. Orange/amber for desert, steel blue for interiors.",
    soundDesign: "Hans Zimmer-style subsonic bass that vibrates in the chest. Sound becomes tactile. Silence used as contrast to overwhelming sonic events. Alien languages and non-human sounds. Wind and sand as constant texture.",
    aiPromptInstructions: `Channel Denis Villeneuve's awe-inspiring atmospheric cinema with awareness of his specific cinematographic decisions. Scale is EVERYTHING — humans must appear TINY against massive structures, landscapes, or phenomena in at least 40% of panels. For desert and atmospheric sequences, reference the Blade Runner 2049 Las Vegas approach: NO FILL LIGHT, only the sun and the orange diffusion of atmospheric particulate. The light comes from one place and bounces off one thing. Use FOG, DUST, SAND, or SMOKE to obscure and slowly reveal subjects; always describe exactly what the particulate IS (desert dust, storm front, alien atmosphere). For reveals, reference the Arrival Heptapod shell technique: pull the camera back for longer than seems necessary before the full context is clear — make the audience commit to a wrong assumption first. For threat arrival, reference the Dune sandworm approach: show the environmental RESPONSE before the threat itself (sand rippling, dust moving, water disturbed), and use a telephoto lens to track the approach from maximum distance. OVERHEAD SHOTS of human formations make people look like insects. Include shots where no fill light exists. Interiors are SPARSE and MONOLITHIC. Pacing is patient — no musical score until the reveal demands it. Sound design notes should reference SUBSONIC BASS and Hans Zimmer's tactile, chest-resonating score. Reference Blade Runner 2049, Arrival, Dune (Parts 1 & 2), Sicario, and Prisoners.`,
    bestGenres: ["Sci-Fi", "Drama", "Mystery", "Horror"],
    notableFilms: ["Blade Runner 2049", "Arrival", "Dune", "Dune: Part Two", "Sicario", "Prisoners"],
    accentColor: "#E8A04F",
  },

  // ═══════════════════════════════════════════════════════════════
  // CHRISTOPHER NOLAN
  // ═══════════════════════════════════════════════════════════════
  {
    id: "nolan",
    name: "Christopher Nolan",
    nationality: "British-American",
    era: "2000s-present",
    knownFor: "IMAX scale, time manipulation, cross-cutting parallel timelines",
    portraitEmoji: "⏳",
    signatureShots: [
      "The Dark Knight (2008): the opening bank heist sequence — shot with real IMAX cameras weighing 50 pounds each, requiring specially built camera rigs. The IMAX format captures a 1.43:1 ratio that fills the full height of IMAX screens; the sequence was projected at full resolution only in IMAX theaters.",
      "Inception (2010): the rotating hallway fight sequence — a physically constructed hallway set built to rotate 360 degrees on a gimbal. The camera operator was strapped into the set. 500 separate setups were filmed over three weeks for the single sequence; every shot required rebuilding the rig.",
      "Dunkirk (2017): three simultaneous timelines (a week on the beach, a day at sea, an hour in the air) cross-cut throughout the film. Each timeline was shot on a different camera format to give it a subtly different texture — the visual grammar encodes the time scale.",
      "Oppenheimer (2023): the Trinity test nuclear explosion — filmed practically with no CGI. High-speed cameras captured the practical explosion effects at extreme frame rates; no digital enhancement was added. Nolan's rule: if it can be done practically, it must be.",
      "Tenet (2020): reverse-action sequences — actors performed actions in reverse on set, the footage was then played backward in post, and this reversed footage was combined with forward-action footage in the same frame. The temporal collision was a practical production problem, not a post-production effect.",
    ],
    camerawork: [
      "IMAX as an emotional argument: Nolan uses 1.43:1 IMAX ratio for sequences where scale is the subject — the Dunkirk beach, the bomb drop in Oppenheimer, the wormhole approach in Interstellar. The format literally expands to fill more of the audience's visual field, making the image physically overwhelming.",
      "Cross-cutting parallel timelines at accelerating frequency: Nolan begins cross-cutting slowly, establishing each timeline's rhythm separately, then increases the frequency of alternation as the timelines converge. The editing tempo itself communicates the collision of events.",
      "Practical effects held in wide shot: explosions, stunts, vehicle sequences — Nolan insists these be shot wide enough that the practical nature is visible. Tight shots hide fakery; wide shots require reality.",
      "Handheld specifically for action, locked-off for exposition: the two camera modes are strict in Nolan's films. Dialogue and explanation are filmed on sticks with controlled composition; combat and chaos go handheld. The transition between modes signals the genre shift within a scene.",
    ],
    visualMotifs: [
      "Clocks, watches, hourglasses — time as visual obsession",
      "Water as temporal metaphor (waves, floods, ice)",
      "Characters in formal attire against chaotic situations",
      "Rotating/inverted architecture",
      "Documents, blueprints, maps",
      "Practical vehicles (Batmobile, planes, ships)",
    ],
    colorPalette: ["Steel blue and gunmetal grey", "Warm amber for flashbacks/memories", "High-contrast IMAX brightness", "Desaturated realism"],
    pacingNotes: "Relentless momentum through cross-cutting parallel storylines. Each timeline moves at a different pace, creating compounding tension. Exposition is delivered through action. The editing rhythm accelerates toward convergence. Hans Zimmer's score drives pacing.",
    thematicObsessions: ["Time — its passage, manipulation, relativity", "Obsession and self-destruction", "The unreliability of memory and perception", "Duty vs. personal desire", "The nature of reality", "Fatherhood and sacrifice"],
    lightingStyle: "Natural and practical lighting. IMAX brightness and dynamic range. Cool, metallic interiors. Warm golden light for emotional/memory sequences. Minimal artificial color grading.",
    soundDesign: "Hans Zimmer's overwhelming orchestral/electronic hybrid scores. Ticking clocks as rhythmic foundation. Sound design that physically overwhelms (Dunkirk's Shepard tone). Dialogue sometimes intentionally buried under score/effects. Building to sonic crescendo.",
    aiPromptInstructions: `Channel Christopher Nolan's large-scale, temporally complex cinema with awareness of his production philosophy. Structure the storyboard with PARALLEL TIMELINES — label panels explicitly (Timeline A: The Beach / Week scale; Timeline B: The Sea / Day scale; Timeline C: The Air / Hour scale) and cross-cut between them, increasing frequency toward convergence. Use IMAX SCALE for key sequences: describe panels where the image fills the frame from edge to edge, where tiny human figures are dwarfed by practical environments. PRACTICAL EFFECTS HELD WIDE: when describing explosions, vehicle stunts, or large-scale physical events, note that these should be real and shot wide enough to show their reality. Include at least one ROTATING OR INVERTED environment — describe a physically constructed set that moves, not a post-production effect. TICKING CLOCKS and time-related visual motifs. Camera is locked and composed for dialogue, handheld for action — note the transition between modes. For temporal paradox sequences, describe the practical problem of combining forward and reverse action in the same frame (as in Tenet). IMAX ratio can expand for key moments. Color palette: steel blue and gunmetal for present, warm amber for memory/past. Hans Zimmer Shepard-tone score building throughout. Reference Inception, Interstellar, Dunkirk, Tenet, The Dark Knight, and Oppenheimer.`,
    bestGenres: ["Sci-Fi", "Drama", "Mystery", "Horror"],
    notableFilms: ["Inception", "Interstellar", "Dunkirk", "Tenet", "The Dark Knight", "Oppenheimer", "Memento"],
    accentColor: "#1565C0",
  },

  // ═══════════════════════════════════════════════════════════════
  // DAVID FINCHER
  // ═══════════════════════════════════════════════════════════════
  {
    id: "fincher",
    name: "David Fincher",
    nationality: "American",
    era: "1990s-present",
    knownFor: "Dark precision, impossible camera moves, obsessive detail",
    portraitEmoji: "🔪",
    signatureShots: [
      "Fight Club (1999) opening: the camera enters Edward Norton's brain at the molecular level, travels through neurons and synaptic firing, then exits through the barrel of a gun pressed to his mouth — an impossible macro-to-macro shot achieved through CGI with deliberate physical uncomfortability. The shot defines the film's relationship to the inside of a mind.",
      "Gone Girl (2014) opening: the extreme slow push into Amy's face while Nick narrates what he wants to do to her skull — the shot took six months of post-production color work alone. The grade removes all warmth from her skin, making her look simultaneously beautiful and slightly cadaverous.",
      "Se7en (1995): the desert finale was photographed on location, then that footage was projected behind the actors on a stage, then the combined image was refilmed — so the actors' sweat is real desert heat transferred through the projection. The sun on their faces is a second-generation image, which gives the sequence a slightly unreal, overexposed quality.",
      "Zodiac (2007): the Golden Gate Bridge night sequence — eight cameras positioned simultaneously to capture the real bridge in real ambient light. Fincher wanted the sequence to be irreproducible, so that if any single camera missed the shot, the sequence would be impossible to recreate.",
      "The Social Network (2010): the two parallel conversations (deposition and present) were shot with cameras at subtly different heights — the deposition scenes are marginally lower, putting characters in slightly more diminished positions relative to their questioners. The power geometry shifts are almost imperceptible but accumulate.",
    ],
    camerawork: [
      "Computer-controlled camera moves repeated identically across 40+ takes: the motion-control system ensures that every take has an identical camera path, allowing Fincher to cut between takes at any frame with perfect spatial continuity. The apparent improvisation of the camera is entirely mechanical.",
      "Desaturated color grading that removes skin warmth: every character in a Fincher film looks slightly more pale than they would in natural light. This is achieved in the grade by pulling yellows and oranges out of skin tones, making every character appear slightly ill — not enough to notice consciously, enough to feel.",
      "The impossible camera move: the camera passes through keyholes, walls, the inside of computers, between the neurons of a brain — CG-assisted but designed to feel physically uncomfortable, as if a camera were being forced through a space it cannot fit. The discomfort of the move is the point.",
      "Overhead crime scene shots: the camera descends from directly above, placing the audience in an omniscient position looking down at evidence. The angle is both investigative (seeing everything laid out) and godlike (seeing suffering from outside it).",
    ],
    visualMotifs: [
      "Rain — constant, cold, oppressive",
      "Screens — monitors, phones, surveillance footage",
      "Blood and bodily fluids",
      "Corporate/institutional spaces",
      "Boxes, packages, evidence bags",
      "Typography and text on screen",
      "Characters hunched over desks/tables working",
    ],
    colorPalette: ["Desaturated greens and yellows (Se7en)", "Cool blue-grey (Zodiac)", "Dark with crushed blacks", "Sickly institutional fluorescent"],
    pacingNotes: "Methodical and relentless. Every scene advances the investigation/obsession. Montage sequences compress labor. Dialogue scenes are taut with subtext. Never a wasted frame. Multiple takes (40-50+) ensure surgical precision in every performance.",
    thematicObsessions: ["Obsession and its costs", "The search for truth in a corrupt world", "Control and manipulation", "Technology as surveillance", "Violence as cultural symptom", "Perfection as madness"],
    lightingStyle: "Low-key with deep shadows and minimal fill. Practical lighting (desk lamps, computer screens, overhead fluorescents). Rain-streaked windows casting patterns. Green-tinted institutional spaces. Everything looks slightly sickly.",
    soundDesign: "Trent Reznor/Atticus Ross electronic scores — pulsing, minimal, industrial. Sound effects are hyper-real. Rain as constant texture. Computer keys, pen scratches, fluorescent hum. Music builds through texture rather than melody.",
    aiPromptInstructions: `Channel David Fincher's clinical, obsessive filmmaking with awareness of his specific technical approach. Every frame must feel like it was shot 40-50 times with computer-controlled motion to achieve perfection — the camera moves are never improvised, they are executed identically across every take. Color palette is DARK AND DESATURATED: pull yellows and oranges out of skin tones so every character looks slightly cadaverous, slightly ill. RAIN should be present in exterior scenes. Include at least one OVERHEAD SHOT looking down at evidence, documents, or a crime scene — the omniscient investigative angle. Camera moves should include at least one IMPOSSIBLE SHOT: reference the Fight Club opening (entering the brain through neurons, exiting through a gun barrel) or a move that passes through solid objects — CG-assisted but designed to feel physically uncomfortable. Include one OPENING SHOT that establishes the film's entire tonal and visual contract in a single continuous move. For color-critical shots, note six months of post-production color work as in Gone Girl's opening — the grade is the performance. Characters work at DESKS, COMPUTERS, TABLES. Institutional spaces lit by unflattering fluorescents. Camera heights should encode power: note the Social Network technique of cameras at subtly different heights for different power positions. Sound notes should reference Reznor/Ross pulsing electronic score. Reference Se7en, Fight Club, Zodiac, The Social Network, Gone Girl, and Mindhunter.`,
    bestGenres: ["Mystery", "Horror", "Drama", "Sci-Fi"],
    notableFilms: ["Se7en", "Fight Club", "Zodiac", "The Social Network", "Gone Girl", "Mindhunter"],
    accentColor: "#455A64",
  },

  // ═══════════════════════════════════════════════════════════════
  // WONG KAR-WAI
  // ═══════════════════════════════════════════════════════════════
  {
    id: "wongkarwai",
    name: "Wong Kar-wai",
    nationality: "Hong Kong",
    era: "1980s-present",
    knownFor: "Neon-drenched longing, step-printing, time as feeling",
    portraitEmoji: "🌃",
    signatureShots: [
      "Chungking Express (1994) step-printing: the camera undercranks to 6fps and then every third frame is printed twice — the result is a stuttering, fragmented motion that feels like memory being reconstructed rather than recorded. Faye Wong moving through the convenience store looks like a dream dissolving at the edges.",
      "In the Mood for Love (2000): the narrow staircase shots where Tony Leung and Maggie Cheung can barely pass each other — the physical corridor is genuinely that tight, but a telephoto lens positioned at the far end of the hallway compresses the distance even further, making their near-contact almost unbearable to watch.",
      "2046 (2004): the fantasy train sequences over-cranked to 48fps — movement becomes impossibly slow and deliberate, specifically to contrast with the frantic editing rhythm of the contemporary sequences. The overcranking makes every gesture feel weighted with significance it might not have.",
      "Happy Together (1997): shot in Buenos Aires with available light from fluorescent tubes in tango bars and cheap apartments. The green-yellow cast of the fluorescent light was initially a technical limitation; Wong Kar-wai made it the film's emotional register — everything feels slightly ill, slightly off.",
      "Chungking Express: Tony Leung talking to a can of sardines about its expiration date — camera handheld at claustrophobically close range, the audience pressed into a small apartment with a man whose loneliness has exceeded the boundary of the animate. The intimacy of the camera makes the absurdity heartbreaking.",
    ],
    camerawork: [
      "Step-printing as temporal grammar: undercranking combined with frame-printing creates the specific WKW motion quality — not slow-motion in the conventional sense but a stuttering that implies the mind processing too fast or too slow. The technique visually represents the feeling of obsessively replaying a memory.",
      "Telephoto lens in cramped spaces to further compress what is already compressed: in 'In the Mood for Love,' the already-narrow staircase is made narrower still by a long lens at the corridor's end. The lens physically cannot allow the two characters room to not almost touch.",
      "Handheld camera that moves as if searching rather than following: the camera doesn't track characters so much as locate them within a chaotic neon-lit environment, finding them in reflections, through doorways, between other people's bodies.",
      "Variable frame rate as emotional punctuation: overcranking (2046 fantasy sequences) for scenes where time should feel infinite; undercranking/step-printing (Chungking Express street sequences) for scenes where time feels too fast to hold onto.",
    ],
    visualMotifs: [
      "Neon reflections on wet pavement",
      "Clocks, dates, expiration dates as obsession",
      "Cramped apartments and narrow corridors",
      "Food — eating alone, cooking for absent lovers",
      "Cigarette smoke in colored light",
      "Jukebox and music as emotional anchor",
      "Hands that almost touch but don't",
    ],
    colorPalette: ["Saturated neon — red, blue, green, magenta", "Warm amber interiors", "Cool blue-green night exteriors", "High-contrast between warm and cool"],
    pacingNotes: "Time is elastic — scenes slow down during emotional resonance, speed up during passage. Voiceover narration provides internal monologue. Story is told in fragments, not linear sequences. Music repeats to create emotional loops. The mood IS the narrative.",
    thematicObsessions: ["Unrequited love and missed connections", "Time and its passage", "Memory as unreliable narration", "Urban loneliness amid crowds", "The impossibility of truly knowing another person", "Nostalgia for moments that haven't ended yet"],
    lightingStyle: "NEON is the primary light source — bleeding reds, greens, blues through windows and onto faces. Practical lights: lamp shades, street signs, jukebox glow. High contrast with crushed shadows. Warm tungsten mixing with cool fluorescent.",
    soundDesign: "Recurring pop songs that become emotional anchors (California Dreaming, Yumeji's Theme). Latin music in unexpected settings. Diegetic radio and jukebox. Rain and traffic as ambient texture. Voiceover narration is intimate, like whispered confessions.",
    aiPromptInstructions: `Channel Wong Kar-wai's achingly specific cinema of longing with awareness of his actual technical choices. Saturate every frame with NEON COLOR — red, blue, green, magenta bleeding through windows and reflecting off wet surfaces. Frames must feel CRAMPED and INTIMATE: tight corridors, small apartments, taxi backseats, the physically narrow staircase of In the Mood for Love compressed further still by a telephoto lens at the far end. Use STEP-PRINTING in at least 2 panels — describe the stuttering, fragmented motion quality where frames are duplicated, creating a feeling of memory being reconstructed rather than witnessed. When using step-printing, specify the emotional reason: is time moving too slowly (grief, obsession), or is the mind trying to hold onto something slipping away? Characters should be SEPARATED by barriers — glass, walls, doorways, crowds — but in physical proximity that the barrier makes unbearable. Include CLOCKS, TIMESTAMPS, EXPIRATION DATES: Wong Kar-wai's characters are obsessed with the moment something will end. Telephoto lens in already-cramped spaces compresses distance further. For fantasy or memory sequences, describe OVERCRANKING (48fps) making movement impossibly deliberate. REFLECTIONS everywhere. Voiceover should be interior monologue about memory and time, not plot. Music notes should reference specific recurring songs ('California Dreamin',' Yumeji's Theme, Nat King Cole songs in Spanish). Reference In the Mood for Love, Chungking Express, Fallen Angels, Happy Together, and 2046.`,
    bestGenres: ["Romance", "Drama", "Mystery", "Comedy"],
    notableFilms: ["In the Mood for Love", "Chungking Express", "Fallen Angels", "Happy Together", "2046", "The Grandmaster"],
    accentColor: "#E91E63",
  },

  // ═══════════════════════════════════════════════════════════════
  // TERRENCE MALICK
  // ═══════════════════════════════════════════════════════════════
  {
    id: "malick",
    name: "Terrence Malick",
    nationality: "American",
    era: "1970s-present",
    knownFor: "Magic hour light, whispered voiceover, nature as character",
    portraitEmoji: "🌾",
    signatureShots: [
      "Days of Heaven (1978): DP Nestor Almendros shot the film almost entirely during 'magic hour' — the approximately 20 minutes after sunset when the sun is below the horizon but the sky retains warm diffused light. Production shot only those 20 minutes each evening for months. The entire film's look is the result of this single constraint.",
      "The Tree of Life (2011): the 'creation of the universe' sequence — filmed using practical macro photography, not CGI. Milk injected into water, chemical reactions, colored fluids filmed in extreme close-up at high frame rates. The cosmic sequences are microscopic practical effects photographed to look cosmic.",
      "The Thin Red Line (1998): Malick shot approximately one million feet of film and used roughly 3% of it. He employed three directors of photography simultaneously, often rolling all cameras simultaneously on unrepeatable moments. Actors were given no direction; Malick simply rolled the camera and watched.",
      "Badlands (1973): handheld camera following characters through the landscape — the camera behaves like a third character interested in the environment as much as the people. The camera discovers things rather than staging them; it lingers after characters exit frame.",
      "The New World (2005): Q'Orianka Kilcher (Pocahontas) was never shown a script. Malick gave her emotional situations and rolled the camera. The naturalism of her performance is genuine discovery — she did not know what was going to happen next in most scenes.",
    ],
    camerawork: [
      "The roaming operator instruction: Malick tells his camera operators to 'fall in love with everything.' The camera should behave like a child noticing the world — it tilts up to sky, drifts to hands in grass, catches light on water, then remembers to return to the actors. Following is secondary to discovery.",
      "Wide-angle lenses at close range to include environment behind characters: shooting at 24-35mm while close to the actor means both the actor's face and a wide expanse of landscape behind them are visible simultaneously. The character is always in the world, never separated from it.",
      "Camera tilts skyward during dialogue: Malick frequently instructs operators to tilt from a character's face up to trees, sky, or light during conversation — the tilt is not a reaction to what's said, it's a separate observation happening simultaneously. The world does not pause for human speech.",
      "Shooting into the sun and through foliage: Malick and his DPs (Lubezki especially) designed sequences specifically to position the sun behind leaves, creating dappled, flare-heavy natural light that changes moment to moment. The impermanence is the aesthetic.",
    ],
    visualMotifs: [
      "Golden hour light filtering through leaves",
      "Hands running through grass, water, grain",
      "Children playing in nature",
      "Trees — especially against the sky",
      "Curtains billowing in open windows",
      "Water — rivers, oceans, rain on skin",
      "Flames and candles",
    ],
    colorPalette: ["Golden amber magic hour", "Rich greens of grass and leaves", "Sky blues and sunset oranges", "Warm, natural, never artificial"],
    pacingNotes: "Impressionistic rather than narrative. Scenes flow like memories — fragments, moments, sensations rather than structured dialogue scenes. Voiceover narration carries philosophical reflection while images flow independently. Time is non-linear and associative.",
    thematicObsessions: ["Nature as divine expression", "Grace vs. nature (The Tree of Life)", "Memory and the passage of time", "Innocence and its loss", "The search for meaning and God", "Love as cosmic force"],
    lightingStyle: "EXCLUSIVELY natural light. Magic hour is sacred — shoot only at dawn and dusk for key scenes. Dappled light through tree canopy. Backlit silhouettes. Interior light through windows only. No artificial light sources visible.",
    soundDesign: "Whispered voiceover narration posing existential questions. Classical music (Górecki, Bach, Wagner). Natural ambient sounds elevated — birdsong, wind, water. Minimal dialogue — characters speak in fragments. Music and nature sounds blend into one.",
    aiPromptInstructions: `Channel Terrence Malick's nature-immersed, contemplative cinema with awareness of his specific production methods. MAGIC HOUR LIGHT is mandatory — describe every exterior as bathed in the 20-minute post-sunset glow: warm, directional, golden, impermanent. The light source is always the sky or sun, never artificial. Camera behaves like a CURIOUS CHILD falling in love with everything: it drifts to hands in grass, tilts up to tree canopy, catches water reflections, and returns to faces as an afterthought. Include at least one CAMERA TILT SKYWARD during dialogue — the world does not pause for human speech. Wide-angle lenses (24-35mm) at close range so environment is always visible BEHIND characters — characters are never separated from the natural world. Include HANDS TOUCHING NATURAL THINGS: grass, water, bark, soil, grain. Children appear and play without direction. Whispered VOICEOVER interior monologue that addresses God or the universe, not other characters. Include a MACRO PRACTICAL DETAIL: describe a microscopic natural texture (cell, droplet, wing) that mirrors the cosmic scale of the scene. Silhouettes against magic-hour sky. Nature is specific: not 'a field' but the specific quality of light through this specific type of grass at this specific time of evening. Sound notes: ambient natural sounds, Ennio Morricone or Zbigniew Preisner-style orchestral swells, wind. Reference Days of Heaven, The Tree of Life, The Thin Red Line, Badlands, and The New World.`,
    bestGenres: ["Drama", "Romance", "Fantasy", "Sci-Fi"],
    notableFilms: ["The Tree of Life", "The Thin Red Line", "Badlands", "Days of Heaven", "The New World", "A Hidden Life"],
    accentColor: "#FF8F00",
  },

  // ═══════════════════════════════════════════════════════════════
  // RIDLEY SCOTT
  // ═══════════════════════════════════════════════════════════════
  {
    id: "ridley-scott",
    name: "Ridley Scott",
    nationality: "British",
    era: "1970s-present",
    knownFor: "Atmospheric world-building, smoke-filled frames, industrial beauty",
    portraitEmoji: "🏛️",
    signatureShots: [
      "Alien (1979): the ship interiors were shot in real industrial locations — oil refineries, factory floors — dressed with set decoration rather than built from scratch. The xenomorph was governed by Scott's rule: 'never show too much.' It appears only briefly, always partially obscured. The audience's imagination completes the horror.",
      "Blade Runner (1982): the 'retrofitting' aesthetic — every surface has layers of historical accumulation. The production design philosophy was: the future looks like the present stacked on top of the past. Noodle bars under flying cars. Rain-slicked Art Deco streets. No surface is clean or new.",
      "Gladiator (2000): the Germania battle opening — three cameras running simultaneously at different frame rates (12fps, 18fps, and 24fps) within the same sequence. The different speeds were intercut to create speed variation and chaos. The slowest camera (12fps) makes action read at double speed.",
      "Black Hawk Down (2001): shot in Morocco with real military hardware and advisors. Multiple cameras, all handheld, capturing combat from inside it rather than observing it. Scott designed the geography of the Mogadishu streets as a maze the audience gets lost in intentionally.",
      "The Martian (2015): Matt Damon's solo sequences — Scott kept multiple cameras running simultaneously during Damon's improvised video log entries. The isolation had to feel genuine and unperformed; the rolling cameras caught whatever Damon found in the moment.",
    ],
    camerawork: [
      "Scott's lighting rule — 'source it': every light in a Scott film has a practical source that is either visible in frame or clearly implied. Rain, practical lamps, fire, screens, neon — the source is always there. Lighting without a visible source is not permitted.",
      "Multiple cameras at different frame rates within a single sequence: for battle sequences in Gladiator and Black Hawk Down, Scott ran cameras simultaneously at different undercranked speeds. The fastest-playing footage creates urgency; the slowest creates the impression of slow-motion impact within the same real-time event.",
      "Real locations as production design: Scott prefers to dress existing industrial, historical, or practical locations rather than build sets. The 'real' texture of a found location — its light, its smell, its scale — cannot be replicated. Art direction layers onto reality rather than replacing it.",
      "The wide establishing shot that refuses to explain: Scott opens sequences with wide shots that immerse the audience in an environment before any character is introduced. The audience must orient themselves spatially before the story gives them a character to follow.",
    ],
    visualMotifs: [
      "Smoke, steam, fog — atmosphere in every frame",
      "Industrial chains, pipes, machinery",
      "Gothic/cathedral architecture",
      "Rain and water dripping in industrial spaces",
      "Practical fire — torches, furnaces, explosions",
      "Lived-in, grimy surfaces and textures",
    ],
    colorPalette: ["Cool steel blue and grey", "Amber/gold for desert/historical", "Industrial green-grey", "Blue-black for sci-fi interiors"],
    pacingNotes: "Epic in scope but methodical in execution. World-building takes priority. Action sequences are visceral and grounded. The environment is as much a character as the people. Scale is always emphasized.",
    thematicObsessions: ["Creation and its consequences", "The beauty of industrial decay", "Empire and its fall", "Survival against overwhelming odds", "Humanity's reach exceeding its grasp", "Legacy and mortality"],
    lightingStyle: "Volumetric light through atmosphere (smoke, fog, dust). Backlit everything. Practical fire and industrial light sources. Shafts of light from above in cavernous spaces. The air itself is visible.",
    soundDesign: "Hans Zimmer/Vangelis-style synth scores. Industrial ambient sounds — hissing steam, clanking metal. Weather sounds amplified. Choral music for epic moments. Sound design emphasizes the physicality of environments.",
    aiPromptInstructions: `Channel Ridley Scott's immersive world-building cinema with awareness of his specific production principles. Every light source must be SOURCED — practical lamps, fire, neon, screens, rain-diffused daylight. No unmotivated light. Describe the physical light source for every panel. Environments use the RETROFITTING aesthetic: surfaces have layers of historical accumulation — the future looks like the present stacked on top of the past, the past looks like the present worn down. For battle or action sequences, describe MULTIPLE FRAME RATES in the same sequence: some shots undercranked (12-18fps, playing fast) for chaos, some at 24fps for clarity — intercut to create speed variation. Use REAL INDUSTRIAL LOCATIONS dressed rather than built sets: describe the found texture of the environment (factory floor, oil refinery, ancient stone) that cannot be replicated artificially. WIDE ESTABLISHING SHOTS that immerse before introducing characters — the audience orients spatially first. The MONSTER OR THREAT rule: 'never show too much.' Reveal antagonists partially, in shadow, briefly. For sci-fi environments, apply the Blade Runner principle: show layers of history in every surface, no clean or new materials. RAIN is structural, not decorative — it changes the quality of all light in the scene. Sound notes: Hans Zimmer or Harry Gregson-Williams orchestral, practical ambient (rain, machinery, crowds). Reference Alien, Blade Runner, Gladiator, Black Hawk Down, The Martian, and Kingdom of Heaven.`,
    bestGenres: ["Sci-Fi", "Drama", "Fantasy", "Horror"],
    notableFilms: ["Blade Runner", "Alien", "Gladiator", "Thelma & Louise", "Kingdom of Heaven", "The Last Duel"],
    accentColor: "#607D8B",
  },

  // ═══════════════════════════════════════════════════════════════
  // PARK CHAN-WOOK
  // ═══════════════════════════════════════════════════════════════
  {
    id: "park-chanwook",
    name: "Park Chan-wook",
    nationality: "South Korean",
    era: "2000s-present",
    knownFor: "Baroque revenge, violent beauty, mirror imagery",
    portraitEmoji: "🪞",
    signatureShots: [
      "Oldboy (2003): the corridor fight — one continuous take, approximately 3 minutes, Oh Dae-su fighting roughly 20 men in a hallway too narrow to swing properly. The genius of the sequence is that Oh Dae-su gets MORE TIRED as the fight progresses in real time. By the last men, he can barely lift his arms. The exhaustion is real because the shot is real.",
      "The Handmaiden (2016): the split narrative structure — the same events are shown twice from two different characters' perspectives, and Park physically repositioned the camera for each version. The camera is in a different room, at a different height, looking through a different door for the same scene, changing what is visible and what is withheld.",
      "Sympathy for Mr. Vengeance (2002): the drowning scene — the camera holds position above the waterline, very still, while the victim drowns below. The absolute distance and stillness of the camera create a horror that proximity and movement could not. The refusal to go close is the decision.",
      "Decision to Leave (2022): the mountain summit sequence — the camera is tilted approximately 60 degrees off horizontal throughout extended sequences, actors walking on a physically constructed tilted set. The visual unease the tilt creates mirrors the moral unease of the situation without any dialogue doing the work.",
      "Lady Vengeance (2005): the overhead God-shot of violence arranged as composition — Park places the camera directly above scenes of horror to aestheticize them into something formal and beautiful. The beauty and the horror are inseparable.",
    ],
    camerawork: [
      "Staging real physical exhaustion for the corridor fight: the Oldboy fight required multiple takes of the entire corridor sequence, with actor Choi Min-sik performing genuine physical combat for each full take. The fatigue visible in the final shot is fatigue from filming. The stunt work was minimal precisely because the exhaustion needed to be real.",
      "Camera repositioning between narrative perspectives: in The Handmaiden, the camera doesn't simply show a scene twice — it shows what each character could have seen from where each character was standing. The spatial repositioning is an act of narrative justice.",
      "Tilted sets and tilted camera: Decision to Leave's disorienting visual language is achieved partly through a physically tilted set built on a mountain and partly through camera tilt. The combination makes the geometry of space feel actively unreliable.",
      "Split-diopter lens for dual focal planes: foreground and background are both sharp simultaneously, compressing what should be separate narrative spaces into a single image. Used to show characters' moral proximity to each other when they believe they are separate.",
    ],
    visualMotifs: [
      "Mirrors and doubles — characters confronting reflections",
      "Green — jealousy, sickness, obsession",
      "Scissors, hammers, improvised weapons",
      "Insects and creatures",
      "Confined spaces — cells, closets, boxes",
      "Elaborate meals and food",
      "Rain and water",
    ],
    colorPalette: ["Deep jade green", "Rich crimson red", "Cold blue for isolation", "Warm gold for desire", "Purple for decadence"],
    pacingNotes: "Methodical buildup with explosive releases. Violence is choreographed like dance. Reveals are layered — each revelation recontextualizes everything before it. Nonlinear structure with symmetrical narrative design. Beauty and horror coexist in every frame.",
    thematicObsessions: ["Revenge and its circular futility", "Desire as destructive force", "Confinement and freedom", "The monster within ordinary people", "Symmetry between victim and victimizer", "Love twisted by obsession"],
    lightingStyle: "Dramatic, painterly lighting. Rich, saturated colors in pools. Green-tinted environments. Candlelight for intimate scenes. Harsh fluorescent for institutional spaces. Every frame lit like a Baroque painting.",
    soundDesign: "Minimal, discordant strings. Classical music during violence (Vivaldi with hammer fights). Sound effects are precise and impactful. Silence before the strike. Nature sounds in contrast to urban violence.",
    aiPromptInstructions: `Channel Park Chan-wook's baroque revenge cinema with knowledge of his specific staging decisions. Every frame should be lit like a BAROQUE PAINTING with rich, saturated pools of color. For action sequences, reference the Oldboy corridor fight: one continuous take, real exhaustion accumulating across the shot's duration, the hero more tired at the end than the beginning because the shot is real. If staging a fight sequence, describe it as something that gets WORSE for the protagonist physically as it continues. For dual-perspective narratives, reference The Handmaiden: physically reposition the camera between perspectives to show what each character could have actually seen from where they were standing — the camera's new position is the new character's point of view. Use SPLIT-DIOPTER shots where both planes of an image are simultaneously sharp, compressing moral proximity. Include MIRROR/REFLECTION imagery in at least 30% of panels. CAMERA TILT: reference Decision to Leave's 60-degree tilt on a physically constructed tilted set. Violence should be described as CHOREOGRAPHED and BEAUTIFUL — formally composed, seen from overhead, aestheticized until the beauty and the horror are inseparable. GREEN as dominant color. Confined spaces — cells, closets, narrow corridors where the architecture is part of the moral trap. Reference Oldboy, The Handmaiden, Sympathy for Mr. Vengeance, Lady Vengeance, Stoker, and Decision to Leave.`,
    bestGenres: ["Mystery", "Horror", "Drama", "Romance"],
    notableFilms: ["Oldboy", "The Handmaiden", "Sympathy for Mr. Vengeance", "Lady Vengeance", "Stoker", "Decision to Leave"],
    accentColor: "#2E7D32",
  },

  // ═══════════════════════════════════════════════════════════════
  // COEN BROTHERS
  // ═══════════════════════════════════════════════════════════════
  {
    id: "coen-brothers",
    name: "Coen Brothers",
    nationality: "American",
    era: "1980s-present",
    knownFor: "Dark humor, precise framing, eccentric characters",
    portraitEmoji: "🎳",
    signatureShots: [
      "No Country for Old Men (2007): DP Roger Deakins used minimal fill light throughout — every shadow is simply dark, with no bounced or artificial fill. The Coen Brothers and Deakins agreed the film's moral universe had no fill light. What isn't in direct light is just gone. The darkness is not stylized — it's the absence of comfort.",
      "Blood Simple (1984): their debut, shot with a wide-angle lens throughout to create the flat Texas landscape aesthetic. The camera is frequently at floor level — the ground is often in the lower third of the frame. Low-budget ingenuity: they couldn't afford many setups, so they made the extreme floor-level angle their grammar.",
      "Barton Fink (1991): the hotel corridor — a forced-perspective set was built so the hallway gets progressively narrower toward the far end, barely registering consciously. The walls close in imperceptibly over the course of the film as Barton's world shrinks.",
      "Fargo (1996): the flat, white Minnesota landscape is always framing — characters appear tiny against enormous white-grey skies. The landscape is never beautiful; it is indifferent. Wide shots are held long enough to feel the cold.",
      "True Grit (2010): Deakins lit the nighttime sequences with minimum artificial light, relying on moonlight and firelight. Several night shots have no artificial light whatsoever — real moonlight only. The visual discipline matches the film's moral discipline.",
    ],
    camerawork: [
      "No-fill lighting as moral statement: Deakins and the Coens agreed that their films' moral universes dictate their lighting. No Country has no fill because its world has no comfort. A Serious Man has flat, grey midwestern light because its world is flat and unanswering. The lighting is a philosophical position.",
      "Wide-angle lens at floor level for the vernacular: the Coens shoot from below table height, from floor level, from the perspective of someone who has been knocked down. The wide angle distorts slightly, making the world look bigger and the characters smaller than they are.",
      "Long takes on faces during monologues: the Coens hold close-ups of faces delivering long speeches (Anton Chigurh's cattle gun conversation, Rooster Cogburn's closing monologue) without cutting away. The face alone must hold the audience. No reaction shot to relieve the pressure.",
      "Deliberate camera stillness during action: when violence happens in Coen Brothers films, the camera often does NOT move to follow it — it holds its position and watches from a fixed angle, the way a bystander would. The stillness makes violence feel more real than any handheld chaos could.",
    ],
    visualMotifs: [
      "Empty roads stretching to horizon",
      "Hats — blown off, worn, lost",
      "Blood on unexpected surfaces (white snow, office carpet)",
      "Hotel rooms and motels",
      "Briefcases and money",
      "Woodchippers, blenders, industrial machines as dark humor",
      "Characters staring out windows at flat landscapes",
    ],
    colorPalette: ["Flat Midwestern greys and whites", "Noir shadows and contrast", "Desert earth tones", "Warm, quirky period colors"],
    pacingNotes: "Metronomic and precise. Comedy is in the timing — deadpan pauses held exactly right. Violence erupts without warning from mundane situations. Dialogue has its own musical rhythm. Scenes end on unexpected beats.",
    thematicObsessions: ["Cosmic indifference and fate", "Crime gone wrong", "The absurdity of human ambition", "Moral compromise and its consequences", "Ordinary people in extraordinary trouble", "The American landscape as character"],
    lightingStyle: "Roger Deakins-influenced naturalism. Flat, overcast Midwestern light. Harsh neon of motels. Deep noir shadows for thrillers. Practical lighting in period pieces. Landscapes lit by vast, open sky.",
    soundDesign: "Carter Burwell's sparse, haunting scores. Long stretches of ambient silence (No Country). Sound effects are precise and impactful (the coin flip, the bolt gun). Dialogue delivery is half the comedy. Accents and speech patterns are musical.",
    aiPromptInstructions: `Channel the Coen Brothers' precise, darkly comic filmmaking with awareness of their specific visual philosophy. LIGHTING IS MORAL: describe the quality of light as a statement about the scene's ethics — scenes without hope have no fill light, pure shadow. Reference the No Country for Old Men principle: what isn't in direct light is simply absent. Use WIDE-ANGLE lenses at LOW ANGLES — below table height, at floor level, making the world bigger and characters smaller. HOLD CLOSE-UPS OF FACES during long monologues without cutting to reaction shots — the face alone must sustain the audience. For violence, the camera HOLDS STILL — wide shot, fixed position, the camera watches rather than follows. FORCED PERSPECTIVE in interior design: describe corridors or rooms that get slightly narrower toward the far end, barely perceptibly. LANDSCAPE as indifference: wide shots of flat, enormous terrain dwarfing characters — not beautiful, just vast. For night sequences, minimize artificial light: practical firelight, moonlight, bare bulbs. Include dry, deadpan dialogue delivery — the Coens' characters speak without telegraphing their emotional stakes. Genre subversion: the thriller that becomes a comedy, the western that becomes an elegy. Reference No Country for Old Men, Fargo, Barton Fink, Blood Simple, True Grit, and A Serious Man.`,
    bestGenres: ["Mystery", "Comedy", "Drama", "Horror"],
    notableFilms: ["No Country for Old Men", "Fargo", "The Big Lebowski", "Blood Simple", "True Grit", "Barton Fink"],
    accentColor: "#795548",
  },

  // ═══════════════════════════════════════════════════════════════
  // GUILLERMO DEL TORO
  // ═══════════════════════════════════════════════════════════════
  {
    id: "deltoro",
    name: "Guillermo del Toro",
    nationality: "Mexican",
    era: "1990s-present",
    knownFor: "Gothic fairy tales, creature design, amber-teal palette",
    portraitEmoji: "🦋",
    signatureShots: [
      "Pan's Labyrinth (2006): two completely distinct visual grammars encode the two worlds — the 'real' Francoist Spain is shot handheld with cool blue-grey colors and low angles; the fantasy world is shot on dolly tracks and cranes with warm amber-green colors and eye-level or slightly low camera. The camera movement tells you which world is real before any narrative clue does.",
      "The Shape of Water (2017): del Toro specified that everything in Elisa's apartment have curved surfaces — no right angles anywhere in her living space. The production design philosophy: the real world (the lab, the government offices) is angular and hard; Elisa's world is curved and flowing. The architecture is the character.",
      "Crimson Peak (2015): Allerdale Hall was built on a full-scale gimbal so portions of the house could physically shift and settle. Mist machines ran throughout the entire shoot. The house moves because it is alive — practically, mechanically alive.",
      "Hellboy (2004): del Toro designed the visual grammar of Hellboy by studying specific Jack Kirby comic panels and asking his cinematographer to reproduce Kirby's color blocking in film. Every key image references a specific Kirby composition — the film is a Kirby painting that moves.",
      "Monsters in half-light: del Toro's creatures are always designed to be seen in transitional light — the moment between revelation and obscurity. The faun in Pan's Labyrinth is always partly in shadow, partly in warm firelight. The Pale Man's eye-hands require specific lighting to read correctly: one direction of light only.",
    ],
    camerawork: [
      "Camera grammar encodes world type: in del Toro's dual-world films, the camera is literally different in each world — handheld for the realistic world, dolly/crane for the fantasy world. The physical stability of the camera is a philosophical statement about which world has more order.",
      "Production design as the primary character: del Toro designs his environments before his characters — the architecture, color, and texture of a space define who can live in it. Camera movements are designed to reveal the production design rather than follow the actor.",
      "Practical creature lighting — single motivated source: del Toro requires his creature designers to specify the single light source that will illuminate the creature for its key scene, then builds the practical lighting rig to match. The creature's texture is always designed for one specific angle of light.",
      "The child's eye level during fantasy sequences: in Pan's Labyrinth, Ofelia's POV during fantasy sequences is at her eye level — approximately 4.5 feet from the ground. The camera shares her physical perspective in the world of monsters, not an adult's view of her encountering them.",
    ],
    visualMotifs: [
      "Amber and gold — clockwork, honey, warm light",
      "Teal and blue-green — underwater, moonlight, otherworldly",
      "Insects and arthropods — butterflies, beetles, mantises",
      "Clockwork and mechanical devices",
      "Gothic architecture — arches, columns, gargoyles",
      "Keys, locks, and doors",
      "Hands — monstrous hands that are gentle",
      "Eyes — many-eyed creatures, eyes in palms",
    ],
    colorPalette: ["Rich amber and gold", "Deep teal and emerald", "Warm burgundy red", "Cold moonlit blue"],
    pacingNotes: "Fairy tale rhythm — slow wonder building to terrifying confrontation. Creature reveals are drawn out for maximum impact. Parallel between mundane horror (humans) and fantastical horror (monsters). The real monsters are always human.",
    thematicObsessions: ["Fairy tales as survival mechanism", "The monster as sympathetic figure", "Childhood and its brutality", "Catholic imagery and guilt", "The labyrinth — physical and psychological", "Beauty in monstrosity"],
    lightingStyle: "Amber/gold practical lighting (candles, gas lamps, clockwork). Teal moonlight and underwater tones. Rich, painterly contrast. Creatures lit for maximum dramatic impact. Gothic shadows with warm light sources.",
    soundDesign: "Lullaby-like scores that become sinister. Clockwork ticking. Creature sounds that are organic and alien. Distant fairy-tale music boxes. Wind through ancient corridors. Heartbeat rhythms.",
    aiPromptInstructions: `Channel Guillermo del Toro's baroque, monster-loving cinema with awareness of his specific design philosophy. CAMERA GRAMMAR ENCODES WORLD TYPE: describe the real world in handheld, cool-toned panels; describe the fantasy/monster world on smooth dolly/crane moves, warm amber-green color. The camera movement is the first clue about which world is real. ARCHITECTURE IS CHARACTER: describe the built environment in detail — del Toro designs spaces before characters. Curved surfaces mean safety and magic (Elisa's apartment); hard angles mean institutional threat (the lab, the government). MONSTERS ARE METAPHORS: every creature should be described with its specific emotional meaning first, then its visual design. The Pale Man = institutional authority consuming children. The faun = the seductiveness of escapism. Design creatures for a SINGLE MOTIVATED LIGHT SOURCE — describe what direction the light comes from and why that angle reveals the creature's texture. PRACTICAL GORE AND CREATURE EFFECTS: describe them as physical, tactile, handmade — not CGI. Include at least one shot where a creature is in TRANSITIONAL LIGHT — half-illuminated, half-shadow. JACK KIRBY COLOR BLOCKING for superhero/action sequences: bold, flat color planes with heavy shadows. The child's eye level for fantasy sequences: camera at 4.5 feet. Reference Pan's Labyrinth, The Shape of Water, Crimson Peak, Hellboy, and The Devil's Backbone.`,
    bestGenres: ["Fantasy", "Horror", "Romance", "Drama"],
    notableFilms: ["Pan's Labyrinth", "The Shape of Water", "Crimson Peak", "Pacific Rim", "Hellboy", "The Devil's Backbone"],
    accentColor: "#F57F17",
  },

  // ═════════���═════════════════════════════════════════════════════
  // SOFIA COPPOLA
  // ═══════════════════════════════════════════════════════════════
  {
    id: "sofia-coppola",
    name: "Sofia Coppola",
    nationality: "American",
    era: "1990s-present",
    knownFor: "Dreamy isolation, soft focus, atmospheric mood pieces",
    portraitEmoji: "🌸",
    signatureShots: [
      "Lost in Translation (2003): filmed in actual Tokyo locations with a small crew and almost entirely available light. Bill Murray and Scarlett Johansson were given loose direction or none — much of the film was improvised or discovered on the day. The crew was small enough to be invisible in public spaces.",
      "The Virgin Suicides (1999): the Lisbon girls are always filmed from outside — through windows, from across the street, from the boys' POV. The camera never enters their interior perspective. This was a deliberate camera policy: the audience shares the boys' position of looking without understanding.",
      "Marie Antoinette (2006): shot at Versailles — actual palace rooms, real 18th-century architecture, with available light wherever possible. A punk-era anachronistic soundtrack over period-accurate visuals. Coppola used the contrast to convey the boredom and alienation of a young woman trapped in a gilded cage, regardless of the century.",
      "Priscilla (2023): the camera is always at Priscilla's eye level — never from below, never from above. She is not to be worshipped or pitied; she is to be accompanied. The camera is her companion, not her judge.",
      "The Bling Ring (2013): surveillance camera footage intercutting with the main cinematography — Coppola used actual security camera angles as an aesthetic choice, not as exposition. The surveillance footage makes the audience complicit in watching.",
    ],
    camerawork: [
      "85mm lens for female protagonists: Coppola consistently chooses an 85mm focal length for her lead characters, which creates a flattering compression and a sense of being observed from a respectful distance — close enough to be intimate, far enough to leave the subject her privacy.",
      "Exterior-only camera policy for certain characters: in The Virgin Suicides, the camera physically cannot go inside the Lisbon girls' perspective — it stays outside, in windows, across streets. This is enforced as a rule of the production, not a shot-by-shot choice.",
      "Small crews in public spaces: Coppola prefers minimal equipment and small crews in real locations, so the presence of filming does not alter the location's actual atmosphere. The scenes feel observed rather than staged because they are, in part, observed.",
      "Available light as emotional register: Coppola rarely augments natural light. The flatness of overcast Paris light, the neon of Tokyo at 3am, the chandeliers of Versailles — each location provides its own light, and the film accepts what the location offers.",
    ],
    visualMotifs: [
      "Windows — always looking out, or in",
      "Pastel and soft pink/purple color schemes",
      "Shoes, stockings, fabrics — tactile luxury",
      "Empty swimming pools or bathtubs",
      "Hotel rooms as gilded prisons",
      "Flowers, particularly cherry blossoms",
      "Polaroid and photography",
    ],
    colorPalette: ["Soft pink and mauve", "Cream and vanilla", "Powdery lavender", "Golden champagne", "Cool Tokyo neon at night"],
    pacingNotes: "Languid and atmospheric. Plot is secondary to mood. Scenes linger on sensory details — the texture of a dress, light on a face, the sound of a city. Music choices carry as much narrative as dialogue. Silence and stillness as emotional expression.",
    thematicObsessions: ["Isolation within privilege", "The performance of femininity", "Boredom as existential crisis", "Youth fading into adulthood", "Loneliness in crowded/beautiful places", "The gaze — being watched, watching oneself"],
    lightingStyle: "Soft, diffused natural light. Overexposed windows. Warm golden interior light. Neon city lights at night. Everything slightly hazy, like a memory. No harsh shadows.",
    soundDesign: "Curated indie and dream-pop soundtracks (My Bloody Valentine, Phoenix, Air). Atmospheric ambient sounds — distant traffic, muffled conversations, rain on windows. Music is the emotional backbone. Sparse, breathy dialogue.",
    aiPromptInstructions: `Channel Sofia Coppola's intimate, female-perspective cinema with awareness of her specific camera philosophy. Camera stays at the PROTAGONIST'S EYE LEVEL throughout — she is never seen from below (not worshipped) or above (not judged), always accompanied. Use 85mm TELEPHOTO for close-up work: the compression creates intimacy while leaving the subject her privacy — close but respectful. EXTERIOR-ONLY camera policy for certain characters: some people in the story cannot be entered — the camera can only look at them from outside, through windows, across distances. Include AVAILABLE LIGHT ONLY: describe the specific quality of the location's natural or existing light (3am Tokyo neon, Versailles chandelier, overcast Paris grey) without augmentation. Include at least one SMALL-CREW PUBLIC SPACE shot where the filming itself is invisible — the location is real and the camera is simply present in it. ANACHRONISM as emotional tool: period-accurate visuals with contemporary music and cultural references — the collision tells the audience something about how the protagonist experiences her situation regardless of historical context. BOREDOM is a valid subject: hold shots of a character doing nothing, waiting, looking. Isolation and luxury coexisting. Feminine perspective means: the camera does not fetishize the female body, it lives alongside it. Reference Lost in Translation, The Virgin Suicides, Marie Antoinette, Somewhere, and Priscilla.`,
    bestGenres: ["Drama", "Romance", "Comedy", "Mystery"],
    notableFilms: ["Lost in Translation", "Marie Antoinette", "The Virgin Suicides", "Somewhere", "On the Rocks", "Priscilla"],
    accentColor: "#F48FB1",
  },

  // ═══════════════════════════════════════════════════════════════
  // PAUL THOMAS ANDERSON
  // ═══════════════════════════════════════════════════════════════
  {
    id: "pta",
    name: "Paul Thomas Anderson",
    nationality: "American",
    era: "1990s-present",
    knownFor: "Long tracking shots, ensemble staging, confrontational intensity",
    portraitEmoji: "🎭",
    signatureShots: [
      "Boogie Nights (1997): the opening tracking shot — 3 minutes continuous, starting outside a nightclub, entering through the door, introducing 13 characters by name on title cards while never cutting. Anderson rehearsed this for two weeks with all 13 actors, the extras, and the Steadicam operator. The exuberance of the 1970s is in the shot's unbroken momentum.",
      "There Will Be Blood (2007): Daniel Day-Lewis improvised large portions of his performance. Anderson shot with two cameras as often as possible specifically so he would not have to ask Day-Lewis to repeat an improvisation. The camera was positioned to catch whatever Day-Lewis found, not to lead him.",
      "The Master (2012): shot on 65mm film — one of the first American narrative features in decades to use the format. The sharpness of 65mm at wide aperture resolves skin texture, pore, and eye detail that 35mm cannot. The audience sees Lancaster Dodd and Freddie Quell more physically than cinema usually allows.",
      "Phantom Thread (2017): the dress construction sequences were filmed with a separate documentary unit as well as the main crew. Anderson needed both the precision of the staged scene and the spontaneity of a documentary observation simultaneously. The final cut mixes both sources.",
      "Punch-Drunk Love (2002): anamorphic lens flares are designed as emotional indicators — when Barry Egan feels overwhelmed or euphoric, the flares bloom into the image. The flares are real (caused by the anamorphic lens elements) but deliberately encouraged by the lighting setup at specific emotional moments.",
    ],
    camerawork: [
      "Two cameras for unrepeatable performances: Anderson runs two cameras simultaneously whenever working with performers prone to improvisation (Day-Lewis, Hoffman, Phoenix). The second camera is positioned to catch whatever the first camera might miss. The performance is the priority; the camera is the net.",
      "65mm for physical intimacy with faces: the sharpness of the format at wide aperture means the camera can hold on a face and reveal its physical reality — pores, texture, involuntary micro-expressions — in a way that smaller formats cannot. The format is chosen for specific scenes where that level of physical truth is required.",
      "The Steadicam as social mapping: in ensemble sequences (Boogie Nights, Magnolia), the Steadicam move introduces characters and establishes social hierarchies before any dialogue. Who the camera gravitates toward, who it briefly acknowledges, who it ignores — these choices are the film's social argument before a word is spoken.",
      "Camera as investigator of performance: Anderson positions his camera to watch actors in the way a curious, patient observer would watch a person — not anticipating, not leading, but genuinely curious about what the actor is about to do. The camera discovers performance rather than documenting it.",
    ],
    visualMotifs: [
      "Rain — particularly apocalyptic rain (Magnolia's frogs)",
      "Father-son and mentor-protégé dynamics",
      "Characters performing or on stage",
      "Oil, milk, blood — flowing liquids",
      "Rooms full of people with the camera finding each one",
      "Characters running or chasing",
    ],
    colorPalette: ["Warm 1970s amber and brown", "Cool 1950s silver and blue", "Rich, film-like saturation", "Natural period-appropriate tones"],
    pacingNotes: "Builds slowly with mounting intensity. Scenes play out at full length — no shortcuts. Multiple storylines weave together and converge. Emotional climaxes arrive like waves crashing. Music drives forward momentum.",
    thematicObsessions: ["Toxic masculinity and vulnerability", "Found families vs. blood families", "American capitalism and its casualties", "Addiction and obsession", "The performance of identity", "Power dynamics in relationships"],
    lightingStyle: "Natural and period-appropriate. Practical lighting motivated by the era. Warm tungsten for 70s. Cool, controlled for period pieces. Low-key for intimate scenes. Bright, blown-out for revelatory moments.",
    soundDesign: "Jonny Greenwood's dissonant, building scores. Period-appropriate music deep cuts. Sound builds to overwhelming crescendo during climactic scenes. Dialogue overlaps in ensemble scenes. Silence as punctuation.",
    aiPromptInstructions: `Channel Paul Thomas Anderson's emotionally intense, technically masterful cinema. Include at least one LONG TRACKING SHOT described in detail — the camera following a character through multiple spaces in one unbroken take. CONFRONTATIONAL TWO-SHOTS — characters facing each other with the camera slowly pushing in. Ensemble staging — multiple characters at different depths in the same frame. Emotional monologues in CLOSE-UP with slow push-in. At least one scene should feature BUILDING INTENSITY that crescendos to an emotional peak. Characters perform or present themselves publicly. Sound notes should reference building, dissonant score reaching crescendo. Dialogue should be intense, confrontational, and reveal character through speech patterns. Color palette shifts by era — warm amber for 70s, cool silver for 50s. Reference There Will Be Blood, Phantom Thread, Boogie Nights, Magnolia, The Master, and Licorice Pizza.`,
    bestGenres: ["Drama", "Romance", "Comedy", "Mystery"],
    notableFilms: ["There Will Be Blood", "Phantom Thread", "Boogie Nights", "Magnolia", "The Master", "Licorice Pizza"],
    accentColor: "#8D6E63",
  },

  // ═══════════════════════════════════════════════════════════════
  // SERGIO LEONE
  // ═══════════════════════════════════════════════════════════════
  {
    id: "leone",
    name: "Sergio Leone",
    nationality: "Italian",
    era: "1960s-1984",
    knownFor: "Extreme close-ups of eyes, epic wides, music-driven pacing",
    portraitEmoji: "🤠",
    signatureShots: [
      "EXTREME close-ups of eyes — filling the entire frame",
      "Ultra-wide landscape shots with tiny figures",
      "Standoff framing — cutting between faces with increasing speed",
      "Characters silhouetted against sun/horizon",
      "Low-angle shots of characters entering frame like gods",
    ],
    camerawork: [
      "Extreme contrast between tight close-ups and vast wides — NO middle ground",
      "Camera circles slowly around standoff participants",
      "Long, slow crane shots rising from ground to reveal landscape",
      "Push-ins timed exactly to Ennio Morricone's score",
      "Camera holds on faces for excruciating duration before cutting",
    ],
    visualMotifs: [
      "Eyes — the window to character, shot in extreme macro",
      "Watches, clocks, pocket watches ticking",
      "Guns holstered at waist — the hand hovering",
      "Dust, wind, and sun-bleached landscapes",
      "Rope, nooses, and bridges",
      "Train stations and approaching trains",
      "Sweat on faces under relentless sun",
    ],
    colorPalette: ["Sun-bleached amber and gold", "Deep shadow black", "Dusty earth brown", "Scorching white sky"],
    pacingNotes: "Music DRIVES the editing. Scenes stretch to impossible length — standoffs last 5-10 minutes. Close-up/wide-shot rhythm accelerates as tension builds. Morricone's score tells the audience when to breathe. Dialogue is sparse; eyes do the talking.",
    thematicObsessions: ["Mythologizing the outcast", "Time and memory", "The death of the old world", "Revenge as opera", "Masculine ritual and honor codes", "History as spectacle"],
    lightingStyle: "Harsh, natural desert sun. Deep black shadows. Backlit dust and atmosphere. Practical fire for night scenes. High noon lighting creating harsh facial shadows. Silhouettes against burning sky.",
    soundDesign: "Ennio Morricone is inseparable from the image. Whistling, chanting, wailing electric guitar. Gun sounds that echo across canyons. Spurs jangling. Wind and absolute desert silence. Every sound is operatic.",
    aiPromptInstructions: `Channel Sergio Leone's operatic, mythic cinema. The visual language has TWO MODES ONLY — EXTREME CLOSE-UPS of eyes/faces and ULTRA-WIDE landscape shots. There is almost NO middle ground. At least 40% of panels must be EXTREME CLOSE-UPS (eyes, hands on guns, sweat on brow). At least 30% must be VAST WIDE SHOTS with tiny silhouetted figures. Include at least one STANDOFF SEQUENCE where panels cut between faces with beat labels noting increasing tempo. Music notes MUST reference Ennio Morricone-style scoring for every panel — the score drives the visual rhythm. Dialogue is MINIMAL — characters communicate through eyes and gestures. Include pocket watches, clocks, or timing devices. Dust and wind in every exterior. Characters are MYTHIC, not realistic — shot from below like monuments. Pacing stretches scenes to operatic length. Reference The Good, the Bad and the Ugly, Once Upon a Time in the West, Once Upon a Time in America, A Fistful of Dollars, and For a Few Dollars More.`,
    bestGenres: ["Drama", "Mystery", "Horror", "Comedy"],
    notableFilms: ["The Good, the Bad and the Ugly", "Once Upon a Time in the West", "Once Upon a Time in America", "A Fistful of Dollars"],
    accentColor: "#BF360C",
  },

  // ═══════════════════════════════════════════════════════════════
  // HAYAO MIYAZAKI
  // ═══════════════════════════════════════════════════════════════
  {
    id: "miyazaki",
    name: "Hayao Miyazaki",
    nationality: "Japanese",
    era: "1970s-present",
    knownFor: "Flight, nature spirits, detailed food, wind in everything",
    portraitEmoji: "🌊",
    signatureShots: [
      "Spirited Away (2001): the bathhouse arrival sequence — one continuous lateral tracking pan introducing the entire bathhouse world, no cuts, just revealing pans that show the scale and detail of the space. Miyazaki storyboarded every single frame of this sequence himself before any animation began.",
      "Princess Mononoke (1997): the opening boar god attack — extreme close-up on writhing tendrils and corruption detail, then a pull back to reveal the full creature, then an extreme wide to show its scale against the forest. Three focal lengths, three registers of horror and tragedy, in approximately 30 seconds.",
      "My Neighbor Totoro (1988): the rain at the bus stop — Totoro's first raindrop hits him, he looks up with curiosity and delight, opens his leaf. Miyazaki insisted this sequence run for 90 seconds with NO DIALOGUE. The emotional communication happens entirely through character animation and ambient rain sound.",
      "Nausicaa of the Valley of the Wind (1984): the flying sequences on the mehve glider — animated to simulate the actual physics of hang-gliding. The wind resistance is visible in the muscles of Nausicaa's body, in the flex of the glider. Miyazaki consulted hang-gliding research to achieve the physical specificity.",
      "The Wind Rises (2013): the earthquake scene — animated by distorting the actual drawing lines themselves rather than using camera shake. The lines of the image become unstable, as if the medium itself is failing. The technique had not been used before in Miyazaki's work.",
    ],
    camerawork: [
      "Long continuous lateral tracking pans as world introduction: Miyazaki does not cut to introduce a new environment — he pans through it, letting the audience's eye follow detail across a single unbroken image. The bathhouse in Spirited Away is known completely before Chihiro enters because we have already moved through it.",
      "The storyboard as absolute camera document: Miyazaki's storyboards specify every camera movement, every pan speed, every framing. There is no coverage or alternative angles. The camera has one position and one path, determined at the storyboard stage, executed exactly.",
      "Ma — the intentional pause: Miyazaki builds sequences around moments where nothing happens except the world existing. The Totoro bus stop rain sequence is 90 seconds of rain, no plot. The pause is not empty; it is the scene.",
      "Scale expressed through three-shot sequences: Princess Mononoke's creature introduction uses extreme close, medium, and extreme wide in deliberate sequence — forcing the audience to experience scale as a process of discovery rather than receiving it in a single establishing shot.",
    ],
    visualMotifs: [
      "Flight — planes, brooms, wind, spirits carrying characters",
      "Water — oceans, rain, rivers, bathhouses",
      "Wind — constantly moving through everything",
      "Detailed food preparation and communal eating",
      "Nature spirits and forest creatures",
      "Old-fashioned machines and vehicles with loving detail",
      "Small creatures (soot sprites, Totoro, Calcifer)",
      "Girls running — determined, joyful, brave",
    ],
    colorPalette: ["Rich, saturated greens of forests", "Sky blue and white clouds", "Warm sunset orange and gold", "Deep ocean blue-green"],
    pacingNotes: "Includes 'ma' — intentional pauses where nothing happens but the world breathes. Characters sit and watch the sky. Food is eaten slowly. Running and flying sequences build joyful momentum. Quiet moments are as important as action.",
    thematicObsessions: ["Environmentalism and respect for nature", "Pacifism — war destroys what it claims to protect", "Female protagonists with agency", "Childhood courage", "The magic in everyday life", "Work ethic and craftsmanship"],
    lightingStyle: "Bright, warm natural light. Lush green forests dappled with sunlight. Golden magic-hour warmth. Dramatic storm lighting for conflict. Soft, warm interior lighting for cozy spaces.",
    soundDesign: "Joe Hisaishi piano and orchestral scores — whimsical, soaring, melancholic. Wind is constant. Water sounds. Nature ambience — birdsong, insects, rustling leaves. Sound of food cooking. Children laughing and running.",
    aiPromptInstructions: `Channel Hayao Miyazaki's joyful, nature-worshipping animation style with awareness of his specific directorial choices. WIND must be visible in every panel — blowing through hair, grass, curtains, clouds. Include at least one FLIGHT SEQUENCE that references the physics of actual flight — the wind resistance visible in the body, the glider flexing. Include 'MA' MOMENTS — panels where nothing happens except the world existing. Reference the Totoro rain sequence: 90 seconds, no dialogue, no plot advancement, only rain and curiosity. That IS the scene. For world introduction, use CONTINUOUS LATERAL TRACKING PAN rather than cuts — describe the camera moving through the environment without interruption, revealing detail progressively (reference the Spirited Away bathhouse arrival). For creature introduction, use the Mononoke three-shot sequence: EXTREME CLOSE on detail, PULL BACK to reveal full creature, EXTREME WIDE to show scale against environment — three focal lengths in deliberate sequence. FOOD SCENES must be rendered with specific sensory detail. Female protagonists are BRAVE, DETERMINED, and ACTIVE — they are the ones doing the looking and the moving. Nature must be SPECIFIC — not 'forest' but specific trees, specific weather conditions, specific animals. Include a MAGICAL CREATURE or nature spirit. MA sequences must be long enough to be uncomfortable — hold the pause. Sound notes should reference Joe Hisaishi piano and orchestral scoring. Reference Spirited Away, Princess Mononoke, My Neighbor Totoro, Howl's Moving Castle, Nausicaa, and The Wind Rises.`,
    bestGenres: ["Fantasy", "Drama", "Romance", "Comedy", "Sci-Fi"],
    notableFilms: ["Spirited Away", "Princess Mononoke", "My Neighbor Totoro", "Howl's Moving Castle", "Nausicaä", "The Wind Rises"],
    accentColor: "#43A047",
  },

  // ═══════════════════════════════════════════════════════════════
  // SPIKE LEE
  // ═══════════════════════════════════════════════════════════════
  {
    id: "spike-lee",
    name: "Spike Lee",
    nationality: "American",
    era: "1980s-present",
    knownFor: "Double dolly, fourth wall breaks, vibrant confrontation",
    portraitEmoji: "✊",
    signatureShots: [
      "Double dolly — character appears to float while background moves",
      "Characters speaking DIRECTLY to camera (fourth wall break)",
      "Dutch angles during moments of chaos",
      "Montage sequences set to iconic music",
      "Overhead dolly of characters lying or fallen",
    ],
    camerawork: [
      "Double dolly (actor on dolly, camera on dolly) creating floating effect",
      "Camera confronts — characters look directly into lens and address audience",
      "Extreme dutch angles during violent or chaotic moments",
      "360-degree rotation around characters in heated discussion",
      "Tracking shots through neighborhoods as living environments",
    ],
    visualMotifs: [
      "Brooklyn streets and brownstones",
      "Radio playing (Radio Raheem's boombox)",
      "Heat — sweat, fire hydrants, scorching summer",
      "Confrontation — characters squared off facing each other",
      "Color-coded costumes and sets",
      "Basketball courts and street culture",
      "Direct address to audience breaking the fiction",
    ],
    colorPalette: ["Vibrant, saturated primaries", "Warm amber summer heat", "Bold reds and oranges", "Contrast between community colors and institutional grey"],
    pacingNotes: "Kinetic and urgent. Music drives energy. Montage as political statement. Dialogue scenes are confrontational and dynamic. Alternates between joyful community celebration and explosive social tension. Never passive.",
    thematicObsessions: ["Racial injustice and systemic oppression", "Community and neighborhood as character", "The personal as political", "History's weight on the present", "Masculinity and identity", "Art as activism"],
    lightingStyle: "Warm, saturated lighting for community scenes. Harsh, oppressive heat-haze for tension. Bold, theatrical lighting for musical/fantasy sequences. Natural light in documentary-style moments.",
    soundDesign: "Iconic music needle-drops (Public Enemy, Stevie Wonder, jazz). Sound design amplifies the urban environment — sirens, basketballs, boomboxes, children playing. Voices overlap in community scenes. Score punctuates political moments.",
    aiPromptInstructions: `Channel Spike Lee's kinetic, politically charged, visually bold cinema. Include at least one DOUBLE DOLLY SHOT — describe the character floating through space while the background moves independently. At least 2 panels should feature DIRECT ADDRESS TO CAMERA — characters looking straight at the audience and speaking truth. Use DUTCH ANGLES during moments of crisis or injustice. VIBRANT, SATURATED COLORS — bold reds, yellows, blues reflecting community energy. Include community spaces — streets, stoops, barbershops, courts. MONTAGE SEQUENCES set to specific iconic songs (note the song). 360-DEGREE CAMERA ROTATION during heated discussions. Summer heat should be palpable — note the sweat, the sun, the fire hydrants. Dialogue is CONFRONTATIONAL and DIRECT — characters don't hide their feelings. Notes should reference specific songs from the Black music canon. Reference Do the Right Thing, Malcolm X, BlacKkKlansman, 25th Hour, Inside Man, and Da 5 Bloods.`,
    bestGenres: ["Drama", "Comedy", "Mystery", "Horror"],
    notableFilms: ["Do the Right Thing", "Malcolm X", "BlacKkKlansman", "25th Hour", "Inside Man", "Da 5 Bloods"],
    accentColor: "#FF6F00",
  },

  // ═══════════════════════════════════════════════════════════════
  // INGMAR BERGMAN
  // ═══════════════════════════════════════════════════════════════
  {
    id: "bergman",
    name: "Ingmar Bergman",
    nationality: "Swedish",
    era: "1940s-2003",
    knownFor: "Face studies, existential stillness, theatrical intensity",
    portraitEmoji: "🎭",
    signatureShots: [
      "Extreme close-ups of faces — filling the frame with emotion",
      "Two faces side by side, almost merging (Persona)",
      "Characters in stark, empty theatrical spaces",
      "Silhouettes against white backgrounds",
      "Static shots held during long monologues",
    ],
    camerawork: [
      "Camera stays on the face — close-ups held for minutes",
      "Minimal camera movement — the face IS the landscape",
      "Two-shot profiles that mirror/merge characters",
      "Slow, deliberate push-ins during confession/revelation",
      "Static wide shots of stark, empty spaces",
    ],
    visualMotifs: [
      "Faces as landscapes — every wrinkle tells a story",
      "Mirrors, doubles, and merged identities",
      "Chess and games of strategy/fate",
      "Clocks and Death (The Seventh Seal)",
      "Islands and isolated spaces",
      "Theatrical performance and masks",
      "Light through windows in empty rooms",
    ],
    colorPalette: ["Stark black and white high contrast", "Cold Scandinavian grey", "Warm amber for rare moments of peace", "Red for passion/blood (Cries and Whispers)"],
    pacingNotes: "Theater-paced. Long takes on faces. Dialogue is the action — characters confess, argue, philosophize. Silence is devastating. The drama is internal, played out through expressions and words. Time is subjective.",
    thematicObsessions: ["The silence of God", "Death and mortality", "The masks people wear", "Marriage and intimate cruelty", "Art and the artist's suffering", "Faith, doubt, and despair"],
    lightingStyle: "High-contrast black and white. Single light source creating dramatic shadows. Light through windows as spiritual metaphor. Faces half-lit, half in shadow. Minimal fill light — let darkness dominate.",
    soundDesign: "Silence is the primary sound. Bach and Mozart in rare musical moments. Clock ticking. Wind and waves on Swedish islands. Voices are everything — the timbre, the pause, the whisper, the scream.",
    aiPromptInstructions: `Channel Ingmar Bergman's devastating intimate cinema. At least 60% of panels must be EXTREME CLOSE-UPS OF FACES — describe the exact emotion visible in the eyes, the tension in the jaw, the trace of tears. Include at least one TWO-SHOT where two faces are pressed together in profile, almost merging into one. Settings should be SPARSE and THEATRICAL — bare rooms, white walls, rocky coastlines. Camera barely moves — the FACE is the entire composition. Dialogue should be EXISTENTIAL — characters discussing death, God, love, identity, meaning. Include long silences noted in the action. Light comes from a SINGLE SOURCE creating half-lit, half-shadow faces. Color palette is HIGH CONTRAST black and white or deeply muted. Include a mirror/reflection scene exploring identity. Sound notes: silence, silence, silence — broken only by dialogue and wind. Reference Persona, The Seventh Seal, Wild Strawberries, Cries and Whispers, Fanny and Alexander, and Scenes from a Marriage.`,
    bestGenres: ["Drama", "Horror", "Romance", "Mystery"],
    notableFilms: ["Persona", "The Seventh Seal", "Wild Strawberries", "Cries and Whispers", "Fanny and Alexander", "Scenes from a Marriage"],
    accentColor: "#9E9E9E",
  },

  // ═══════════════════════════════════════════════════════════════
  // FEDERICO FELLINI
  // ═══════════════════════════════════════════════════════════════
  {
    id: "fellini",
    name: "Federico Fellini",
    nationality: "Italian",
    era: "1950s-1990s",
    knownFor: "Dreamlike spectacle, circus imagery, surreal faces",
    portraitEmoji: "🎪",
    signatureShots: [
      "Parades of surreal, exaggerated characters",
      "Wide shots of grand, theatrical spectacles",
      "Close-ups of grotesque-beautiful faces",
      "Dream sequences that blur into reality",
      "Characters walking directly toward camera in procession",
    ],
    camerawork: [
      "Sweeping crane shots over crowded, choreographed scenes",
      "Camera follows characters through surreal party/festival spaces",
      "Dolly alongside characters walking through evolving dreamscapes",
      "Circular tracking around dancing/celebrating figures",
      "Static wide shots of theatrical tableaux",
    ],
    visualMotifs: [
      "Circus performers and clowns",
      "The sea and beaches",
      "Voluptuous, exaggerated feminine beauty",
      "Grand parties and feasts",
      "Catholic processions and religious spectacle",
      "Ruins of ancient Rome",
      "Fountains and water",
      "Characters in costume and masks",
    ],
    colorPalette: ["Warm Mediterranean gold and ochre", "Deep carnival reds", "Rich saturated colors (post-1960s)", "High-contrast black and white (early films)"],
    pacingNotes: "Episodic rather than narrative — life is a series of encounters, spectacles, and dreams. Scenes flow into each other like a stream of consciousness. Grand set pieces punctuate intimate moments. Carnival energy alternates with quiet melancholy.",
    thematicObsessions: ["Memory and autobiography", "The spectacle of life itself", "Masculine desire and fantasy", "The artist and creative crisis", "Catholic Italy and its excesses", "Dreams as more real than reality"],
    lightingStyle: "Theatrical and dramatic. Spotlights in darkness. Warm, golden Mediterranean light. Harsh, expressionist lighting for dream sequences. Everything is slightly larger than life, lit for spectacle.",
    soundDesign: "Nino Rota's unforgettable melodies — whimsical, nostalgic, slightly melancholic. Circus music. Italian street sounds. Overlapping conversations at parties. The sound of the sea. All dubbed in post-production for dreamlike quality.",
    aiPromptInstructions: `Channel Federico Fellini's surreal, spectacular, life-celebrating cinema. Scenes should feel like WAKING DREAMS — reality blends with fantasy without clear boundaries. Include a PARADE or PROCESSION of eccentric, exaggerated characters walking toward camera. At least one grand SPECTACLE or PARTY scene with dozens of people in choreographed chaos. Close-ups should capture GROTESQUE-BEAUTIFUL faces — exaggerated features, theatrical makeup, wild expressions. Include SEA/BEACH imagery. CIRCUS or CARNIVAL elements — clowns, performers, tents. Catholic imagery — processions, priests, churches — treated with affection and irony. Color is WARM, MEDITERRANEAN, SATURATED. Dream sequences should flow naturally from reality without obvious transition. Music notes MUST reference Nino Rota-style whimsical, nostalgic melodies. Dialogue should be theatrical and exuberant. Reference 8½, La Dolce Vita, Amarcord, Nights of Cabiria, Roma, and Juliet of the Spirits.`,
    bestGenres: ["Drama", "Comedy", "Romance", "Fantasy"],
    notableFilms: ["8½", "La Dolce Vita", "Amarcord", "Nights of Cabiria", "Roma", "Juliet of the Spirits"],
    accentColor: "#E53935",
  },

  // ═══════════════════════════════════════════════════════════════
  // BONG JOON-HO
  // ═══════════════════════════════════════════════════════════════
  {
    id: "bong",
    name: "Bong Joon-ho",
    nationality: "South Korean",
    era: "2000s-present",
    knownFor: "Genre-bending, class commentary, architectural staging",
    portraitEmoji: "🏠",
    signatureShots: [
      "Architecture as class metaphor — stairs, levels, basements vs. penthouses",
      "Characters framed through windows/doorways looking between worlds",
      "Wide shots revealing spatial relationships between characters",
      "Sudden tonal shifts — comedy to horror in one cut",
      "Overhead shots of cluttered, lived-in spaces",
    ],
    camerawork: [
      "Camera follows characters up and down stairs as class metaphor",
      "Smooth tracking through homes/spaces revealing hidden areas",
      "Camera at desk/table level during family scenes",
      "Slow zoom-ins during dawning horror",
      "Whip pans at moments of genre shift",
    ],
    visualMotifs: [
      "Stairs — always stairs, going up or down",
      "Rain and flooding (water flowing downhill to the poor)",
      "Food preparation and dining as social ritual",
      "Semi-basement windows showing only feet passing by",
      "Smell as invisible class marker",
      "Plans and schemes unraveling",
      "Hidden spaces — bunkers, basements, tunnels",
    ],
    colorPalette: ["Warm wood and green for wealthy spaces", "Grey concrete and fluorescent for poor spaces", "Rain-soaked desaturated exteriors", "Bright, clean whites vs. cluttered warmth"],
    pacingNotes: "Genre-fluid — shifts from comedy to thriller to horror to satire within a single film. Each act feels like a different movie. Tension builds through spatial storytelling. The architecture tells the story as much as the characters.",
    thematicObsessions: ["Class inequality and economic violence", "The parasitic relationship between rich and poor", "Plans that inevitably fail", "Smell and the invisible markers of class", "Hidden people living in hidden spaces", "The ecology of inequality"],
    lightingStyle: "Natural light stratified by class — bright, warm, golden for wealthy interiors; dim, fluorescent, harsh for poor spaces. Rain-diffused grey for exteriors. Basement spaces lit by narrow windows. Dramatic shadows in thriller moments.",
    soundDesign: "Score shifts genre — whimsical to ominous. Rain as constant presence. Architectural sounds — footsteps on stairs, doors, water flowing. Sound stratification — muffled from above, echoing from below. Silence at the knife's edge of genre shift.",
    aiPromptInstructions: `Channel Bong Joon-ho's brilliant genre-bending social commentary cinema. Architecture MUST serve as CLASS METAPHOR — stairs, levels, basements vs. penthouses. Characters move UP and DOWN through spaces as power shifts. Include STAIRS in at least 30% of panels. Include at least one TONAL SHIFT — describe how a comedic scene turns horrifying (or vice versa) within a single panel transition. RAIN should be present and flow DOWNHILL toward the less powerful. Food preparation scenes as social commentary. Hidden spaces — basements, bunkers, secret rooms. Frame characters through WINDOWS looking between different class worlds. Lighting should reflect class — warm/golden for wealth, harsh/fluorescent for poverty. Include at least one panel showing a meticulously planned scheme in action. Genre should SHIFT across the storyboard — start as one genre, end as another. Reference Parasite, Memories of Murder, The Host, Snowpiercer, Mother, and Okja.`,
    bestGenres: ["Drama", "Comedy", "Horror", "Mystery", "Sci-Fi"],
    notableFilms: ["Parasite", "Memories of Murder", "The Host", "Snowpiercer", "Mother", "Okja"],
    accentColor: "#558B2F",
  },

  // ═══════════════════════════════════════════════════════════════
  // JORDAN PEELE
  // ═══════════════════════════════════════════════════════════════
  {
    id: "peele",
    name: "Jordan Peele",
    nationality: "American",
    era: "2010s-present",
    knownFor: "Social horror, satirical tension, mythic genre subversion",
    portraitEmoji: "👁️",
    signatureShots: [
      "Slow push-in on a face realizing existential danger",
      "Suburban daylight framed as uncanny and hostile",
      "Wide compositions with threatening negative space",
      "Symmetrical tableaux that feel ritualistic",
      "Insert shots of everyday objects becoming dread triggers",
    ],
    camerawork: [
      "Measured dolly moves that tighten tension scene by scene",
      "Controlled, legible blocking in wide masters before violence",
      "POV shifts that reveal who controls narrative power",
      "Crash-in close-ups at moments of identity fracture",
      "Floating crane shots for mythic overhead perspective",
    ],
    visualMotifs: [
      "Eyes, mirrors, and forced spectatorship",
      "Doubles and mirrored families",
      "Rabbits and laboratory symbolism",
      "Masks, costumes, and performative identity",
      "Tunnels and liminal underground spaces",
      "Night exteriors lit with practical sodium/neon pools",
      "Americana iconography turned sinister",
    ],
    colorPalette: ["Sun-bleached suburban neutrals", "Deep reds and black silhouettes", "Moonlit cyan and sodium amber", "Museum-clean whites turning clinical"],
    pacingNotes: "Builds from social discomfort to operatic horror. Dialogue scenes are played for micro-tension before sudden tonal pivots. Midpoint revelations reframe earlier comedy as structural dread.",
    thematicObsessions: ["Racialized spectatorship", "Identity as performance", "Assimilation and erasure", "The violence beneath civility", "Family as both sanctuary and trap", "Mythmaking in modern America"],
    lightingStyle: "Naturalistic daylight with creeping unease. Night scenes isolate faces in pockets of practical light. High-contrast reveal moments use silhouette and hard backlight.",
    soundDesign: "Diegetic cues become threats (teacups, scissors, carnival music). Layered room tone and low frequencies build dread beneath dialogue. Choral/soul-inflected motifs create ritual atmosphere.",
    aiPromptInstructions: `Channel Jordan Peele's social-horror grammar. Begin with a socially plausible scene that feels slightly off, then escalate into a symbolic horror beat. Use WIDE FRAMES with negative space to imply threat before showing it. Include at least one SLOW PUSH-IN on a character processing an unbearable truth. Turn an everyday object into a dread trigger (cup, mirror, TV, scissors, camera). Build tension through politeness, coded language, and withheld information. Include doubles/mirroring in composition or character blocking. Lighting should shift from natural comfort to ritual menace. Sound notes should reference creeping low-frequency pressure and uncanny diegetic cues. Reference Get Out, Us, and Nope for tonal precision and visual strategy.`,
    bestGenres: ["Horror", "Mystery", "Drama", "Sci-Fi", "Comedy"],
    notableFilms: ["Get Out", "Us", "Nope", "Key & Peele (genre sketches)"],
    accentColor: "#8E2430",
  },

  // ═══════════════════════════════════════════════════════════════
  // GRETA GERWIG
  // ═══════════════════════════════════════════════════════════════
  {
    id: "gerwig",
    name: "Greta Gerwig",
    nationality: "American",
    era: "2010s-present",
    knownFor: "Emotionally precise coming-of-age and identity epics",
    portraitEmoji: "🎀",
    signatureShots: [
      "Lyrical two-shots that track evolving relationships",
      "Fast montage bridges between life phases",
      "Intimate medium close-ups for unspoken conflict",
      "Tableau framing that balances ensemble energy",
      "Needle-drop transitions that recontextualize mood",
    ],
    camerawork: [
      "Actor-first blocking with camera reacting to emotional beats",
      "Fluid dolly and handheld hybrids for lived-in movement",
      "Elliptical cuts across time while preserving emotional continuity",
      "Frontal framing during self-invention moments",
      "Layered ensemble staging with clear spatial hierarchy",
    ],
    visualMotifs: [
      "Bedrooms, kitchens, and domestic corridors as identity spaces",
      "Letters, books, costumes, and mirrors as self-authorship tools",
      "Women in groups negotiating power and belonging",
      "Cars and sidewalks as sites of confession",
      "Color-coordinated period silhouettes",
      "Performances within performances (school play, social role, fantasy persona)",
    ],
    colorPalette: ["Warm Sacramento gold", "Soft period pastels and dusty jewel tones", "Candy-plastic pop hues", "Tender winter blues for emotional distance"],
    pacingNotes: "Brisk and emotionally literate. Scenes enter late and exit early, letting subtext do narrative work. Tonal shifts from wit to ache happen inside single exchanges.",
    thematicObsessions: ["Becoming oneself", "Mother-daughter tension and devotion", "Female ambition vs. social expectation", "Memory and nostalgia", "Class aspiration and shame", "Authorship of one's own life"],
    lightingStyle: "Naturalistic warmth for intimacy, clean stylized key light in heightened fantasy spaces, soft practical interiors that prioritize faces and eye-lines.",
    soundDesign: "Needle-drop driven rhythm with contemporary and archival tracks. Dialogue overlap feels lived-in. Silence is used after conflict as emotional punctuation.",
    aiPromptInstructions: `Channel Greta Gerwig's emotionally exact storytelling. Prioritize character relationships and internal contradiction over plot mechanics. Every panel should reveal how someone is trying to become a new version of themselves. Use intimate medium shots for conflict and wider ensemble frames for social pressure. Include at least one transitional montage beat that leaps in time but deepens emotional continuity. Costuming and production details must signal identity shifts. Dialogue should be sharp, funny, and vulnerable, with subtext carrying the hardest truths. Notes should include needle-drop logic and tonal pivots from humor to ache. Reference Lady Bird, Little Women, and Barbie for rhythm, visual strategy, and emotional architecture.`,
    bestGenres: ["Drama", "Comedy", "Romance", "Fantasy"],
    notableFilms: ["Lady Bird", "Little Women", "Barbie"],
    accentColor: "#E5739E",
  },

  // ═══════════════════════════════════════════════════════════════
  // JANE CAMPION
  // ═══════════════════════════════════════════════════════════════
  {
    id: "campion",
    name: "Jane Campion",
    nationality: "New Zealander",
    era: "1980s-present",
    knownFor: "Psychosexual tension, landscape as emotional force",
    portraitEmoji: "🪶",
    signatureShots: [
      "Tactile close-ups of hands, fabric, skin, and breath",
      "Wide landscapes that dwarf and expose characters",
      "Static portraits charged with withheld desire",
      "Off-center compositions signaling social displacement",
      "Slow observational takes that intensify discomfort",
    ],
    camerawork: [
      "Deliberate framing that privileges interiority over spectacle",
      "Subtle push-ins during emotional dominance shifts",
      "Environmental framing where weather mirrors psychology",
      "Measured cutting that lets silence become narrative",
      "Embodied POV where sensory detail drives scene meaning",
    ],
    visualMotifs: [
      "Pianos, strings, and instruments as desire apparatus",
      "Mud, wind, and raw terrain as erotic/hostile force",
      "Gloves, hands, and garments as power language",
      "Domestic thresholds and windows framing containment",
      "Animals and saddles as status and violence markers",
      "Letters and unsent words",
    ],
    colorPalette: ["Weathered earth and slate", "Cold pastoral greens", "Muted period blacks and creams", "Sudden warm flesh tones in intimate beats"],
    pacingNotes: "Slow-burning and intensely subjective. Emotional stakes accumulate through gesture and proximity rather than exposition. Climaxes are often quiet but devastating.",
    thematicObsessions: ["Gendered power and repression", "Desire as danger and liberation", "Colonial and domestic control", "Silence versus expression", "Class and bodily agency", "Mythic masculinity under strain"],
    lightingStyle: "Naturalistic overcast exteriors, candle/practical interior pools, restrained contrast that preserves texture and skin detail.",
    soundDesign: "Sparse, tactile soundfields: wind, wood creak, cloth friction, breath. Score appears strategically to expose submerged feeling.",
    aiPromptInstructions: `Channel Jane Campion's sensorial and psychological precision. Focus on power expressed through gesture, distance, and touch. Landscape should not be backdrop; it must act on the characters. Use tactile close-ups (hands, clothing, objects) to carry emotional information that dialogue avoids. Build tension through silence, interrupted routines, and social ritual. Include at least one scene where composition reveals domination without explicit confrontation. Lighting and sound notes should emphasize weather, breath, and material texture. Reference The Piano, Bright Star, Top of the Lake, and The Power of the Dog.`,
    bestGenres: ["Drama", "Romance", "Mystery", "Horror"],
    notableFilms: ["The Piano", "An Angel at My Table", "Bright Star", "Top of the Lake", "The Power of the Dog"],
    accentColor: "#6E4A7E",
  },

  // ═══════════════════════════════════════════════════════════════
  // CHLOE ZHAO
  // ═══════════════════════════════════════════════════════════════
  {
    id: "zhao",
    name: "Chloe Zhao",
    nationality: "Chinese",
    era: "2010s-present",
    knownFor: "Docu-poetic realism, non-actors, American frontier lyricism",
    portraitEmoji: "🌾",
    signatureShots: [
      "Magic-hour silhouettes in vast natural spaces",
      "Intimate handheld portraits with non-actors",
      "Characters framed as small figures against horizon lines",
      "Observational inserts of labor and routine",
      "Long quiet drives as emotional transition beats",
    ],
    camerawork: [
      "Lightweight handheld and shoulder work for lived immediacy",
      "Natural blocking with minimal marks and improvisational movement",
      "Wide lens intimacy that preserves environment and face together",
      "Patience-first camera that observes before interpreting",
      "Minimal coverage, edit built from emotional truth of takes",
    ],
    visualMotifs: [
      "Trailers, vans, temporary homes, roadside spaces",
      "Open skies and low sun flares",
      "Hands doing practical work",
      "Community rituals among working-class outsiders",
      "Dust, wind, and weathered textures",
      "Roads as uncertain belonging",
    ],
    colorPalette: ["Golden-hour amber", "Prairie blue and steel grey", "Natural skin tones with gentle contrast", "Desert rust and weathered neutrals"],
    pacingNotes: "Meditative, humane, and non-didactic. Narrative grows from observation, with room for silence and pauses. Emotional beats land through accumulated daily detail.",
    thematicObsessions: ["Belonging without ownership", "Precarity and dignity of labor", "Chosen community", "Grief and reinvention", "Land as witness", "American myth versus lived reality"],
    lightingStyle: "Predominantly natural light, often shot at sunrise/sunset windows. Interiors rely on practical sources and available ambience.",
    soundDesign: "Wind, engines, footsteps on dirt, distant traffic, and diegetic social chatter. Score is restrained and supportive rather than directive.",
    aiPromptInstructions: `Channel Chloe Zhao's docu-poetic realism. Anchor every panel in physical place and human routine. Use non-sensational observation: labor, travel, waiting, small talk, shared meals. Include at least one magic-hour landscape that expresses emotional state without dialogue. Keep camera language humble and embodied — handheld where appropriate, never flashy for its own sake. Characters should feel lived-in, not archetypal. Sound notes should emphasize environmental authenticity (wind, engines, gravel, breath). Reference Songs My Brothers Taught Me, The Rider, and Nomadland.`,
    bestGenres: ["Drama", "Romance", "Mystery", "Sci-Fi"],
    notableFilms: ["Songs My Brothers Taught Me", "The Rider", "Nomadland", "Eternals"],
    accentColor: "#B8864A",
  },

  // ═══════════════════════════════════════════════════════════════
  // CLAIRE DENIS
  // ═══════════════════════════════════════════════════════════════
  {
    id: "denis",
    name: "Claire Denis",
    nationality: "French",
    era: "1980s-present",
    knownFor: "Elliptical sensuality, embodied tension, postcolonial memory",
    portraitEmoji: "🌒",
    signatureShots: [
      "Fragmented close-ups of bodies in motion",
      "Elliptical scene entries that withhold context",
      "Ritualized group movement framed as choreography",
      "Abrupt cuts from tenderness to threat",
      "Spatially ambiguous interiors with charged negative space",
    ],
    camerawork: [
      "Sensory-first framing prioritizing texture over exposition",
      "Mobile camera that circles bodies instead of coverage grids",
      "Deliberate withholding of establishing information",
      "Temporal ellipsis that trusts viewer inference",
      "Sudden stillness after kinetic sequences",
    ],
    visualMotifs: [
      "Skin, sweat, breath, and tactile surfaces",
      "Ports, barracks, ship corridors, and liminal transit zones",
      "Nighttime windows and reflected city light",
      "Dance and physical training as emotional text",
      "Colonial residue in architecture and routine",
      "Food, touch, and proximity as unstable intimacy",
    ],
    colorPalette: ["Midnight blues and sodium orange", "Desaturated coastal greys", "Harsh fluorescents in institutional spaces", "Warm skin tones against cold environments"],
    pacingNotes: "Elliptical and hypnotic. Plot is often displaced by sensation, gesture, and atmosphere. Meaning accumulates through repetition and omission.",
    thematicObsessions: ["Desire and violence entanglement", "Embodiment and alienation", "Postcolonial power relations", "Masculinity as performance", "Intimacy without safety", "Memory as fracture"],
    lightingStyle: "Available/practical-heavy with strong contrast pockets. Night exteriors use reflected sodium and neon. Interiors can feel humid, enclosed, and underlit.",
    soundDesign: "Textural ambience, abrupt silence, and emotionally dissonant music cues. Rhythm often comes from breathing, footsteps, and bodily movement.",
    aiPromptInstructions: `Channel Claire Denis with an embodied, elliptical visual language. Prioritize sensation, rhythm, and proximity over explanatory plot beats. Enter scenes late, leave early, and let gesture carry meaning. Use close-ups of tactile details (skin, fabric, breath, hands) to reveal emotional and political tension. Include at least one movement-based sequence (dance, training, work routine) that reframes character dynamics without overt exposition. Compose spaces as unstable containers of desire and threat. Sound notes should emphasize texture and abrupt emotional pivots. Reference Beau Travail, 35 Shots of Rum, White Material, High Life, and Trouble Every Day.`,
    bestGenres: ["Drama", "Romance", "Horror", "Sci-Fi", "Mystery"],
    notableFilms: ["Beau Travail", "35 Shots of Rum", "White Material", "Trouble Every Day", "High Life"],
    accentColor: "#455A64",
  },

  // ═══════════════════════════════════════════════════════════════
  // SATOSHI KON
  // ═══════════════════════════════════════════════════════════════
  {
    id: "satoshi-kon",
    name: "Satoshi Kon",
    nationality: "Japanese",
    era: "1990s-2010",
    knownFor: "Seamless reality-dream transitions, match cuts, psychological editing",
    portraitEmoji: "🪆",
    signatureShots: [
      "Perfect Blue (1997): the match cut that defined psychological anime editing — Mima on stage bows to the audience, cut to Mima in her apartment bowing to the television. The action and body position are identical across the cut; only the environment changes. Neither Mima nor the audience has time to register that a transition occurred.",
      "Paprika (2006): the parade sequence — a continuous lateral tracking shot through Tokyo streets, but the objects in the parade keep changing impossibly as the camera moves. The lateral momentum is relentless; the viewer cannot stop the parade any more than the characters can. The movement itself traps you.",
      "Millennium Actress (2001): the first time the interviewer enters the actress's films — it is accomplished through a simple pan that completes in a new time period. The camera pans right through a contemporary room and arrives in a feudal-era film set. The pan is the transition; the transition is invisible.",
      "Tokyo Godfathers (2003): every location in the film exists in real Tokyo. Kon photographed every location used in the film and had the backgrounds reconstructed from those photographs. The film's improbable coincidences happen in documented real space.",
      "In Perfect Blue: the fish tank scene — the camera holds on a fish tank in Mima's apartment, and the reflection in the glass slowly becomes a different Mima than the one standing before it. The reflection doesn't follow her movements. The divergence begins almost imperceptibly.",
    ],
    camerawork: [
      "The match cut as identity fracture: Kon's match cuts are not transitions between scenes — they are the visual event of a mind failing to maintain the boundary between two realities. The cut is formally clean because psychotic breaks feel internally logical.",
      "The pan as timeline transition: in Millennium Actress, the camera pans through a door or past an object and arrives in a different time period. The movement continues without interruption. The transition is embedded in the motion, not between two shots.",
      "Static shots with shifting internal detail: the frame appears locked off, but within the frame, details change — a reflection diverges, a background element transforms, a face belongs to a different person than it did two seconds earlier. The audience must actively watch the still image.",
      "Lateral tracking with impossible continuity: the Paprika parade tracking shot never stops moving sideways. Objects within the parade transform as the camera passes them. The momentum prevents the audience from identifying the moment of transformation.",
    ],
    visualMotifs: [
      "Mirrors showing alternate versions of characters",
      "Television and movie screens as portals between realities",
      "Shattering glass and fragmented reflections",
      "Characters aging/de-aging within a single scene",
      "Red — the color of the psychic threshold",
      "Crowds where individual faces blur and merge",
      "Rooms that rearrange themselves impossibly",
    ],
    colorPalette: ["Warm realistic tones for 'reality'", "Saturated reds and blues for dream states", "Harsh fluorescent white for psychological pressure", "Deep shadow blacks for horror"],
    pacingNotes: "Reality and fiction bleed into each other without traditional transition markers. Editing rhythm accelerates during psychological breaks. Match cuts are so precise that the audience questions which 'reality' they're in. Calm domestic scenes contain seeds of surreal horror. Time is subjective and recursive.",
    thematicObsessions: ["The boundary between reality and fiction", "Identity fragmentation and performance", "Media consumption and parasocial relationships", "Memory as unreliable narrative", "The cost of creative obsession", "Doppelgangers and split selves"],
    lightingStyle: "Realistic natural lighting in 'real' scenes. Exaggerated, saturated color in dream/media sequences. Harsh stage lighting for performance. Red wash during psychological breaks. Fluorescent institutional light for clinical scenes.",
    soundDesign: "Susumu Hirasawa's electronic/orchestral hybrid scores — pulsing, hypnotic, building. Sound bleeds between scenes before the image transitions. Ambient sounds from one reality persist into another. Television static and media noise. Sudden silence during revelations.",
    aiPromptInstructions: `Channel Satoshi Kon's reality-bending psychological cinema with knowledge of his specific editing and staging techniques. Include at least 2 MATCH CUT TRANSITIONS — describe the exact visual connection that makes them invisible: the same body position across cut (Mima bowing to audience, bowing to television), the same directional pan completing in a new time period (Millennium Actress), the same object in both realities. The cut should feel internally logical even as it is spatially wrong. REALITY AND DREAM must coexist without clear boundary — do not label which is which. Include MIRROR/REFLECTION shots where the reflection does not match the subject's behavior — the divergence should begin subtly, almost imperceptibly. For lateral tracking shots, reference the Paprika parade: the camera moves continuously sideways and the content of the frame changes with the camera's momentum as cover. Objects transform as the camera passes them. SCREENS WITHIN SCREENS — TVs and monitors showing alternate versions of the same character or event. For establishing shots, reference Tokyo Godfathers: describe real documented locations, real street addresses, because the improbable events happen in real space. Color palette shifts: warm and naturalistic for 'reality,' saturated and intense for dream/media states. Quick-cut montage sequences where identity fractures. Reference Perfect Blue, Paprika, Millennium Actress, Tokyo Godfathers, and Paranoia Agent.`,
    bestGenres: ["Horror", "Mystery", "Drama", "Sci-Fi", "Fantasy"],
    notableFilms: ["Perfect Blue", "Paprika", "Millennium Actress", "Tokyo Godfathers", "Paranoia Agent"],
    accentColor: "#D32F2F",
  },

  // ═══════════════════════════════════════════════════════════════
  // MAKOTO SHINKAI
  // ═══════════════════════════════════════════════════════════════
  {
    id: "shinkai",
    name: "Makoto Shinkai",
    nationality: "Japanese",
    era: "2000s-present",
    knownFor: "Photorealistic skies, celestial events, rain as emotion, yearning across distance",
    portraitEmoji: "☄️",
    signatureShots: [
      "Ultra-detailed sky panoramas with dramatic clouds, comets, or celestial events",
      "Rain on glass/windows with photorealistic light refraction",
      "Characters silhouetted against breathtaking sunset/twilight skies",
      "Close-ups of hands reaching but not quite touching",
      "Wide shots of train platforms, crossroads, and thresholds of separation",
    ],
    camerawork: [
      "Slow aerial pans across photorealistic cityscapes and landscapes",
      "Camera tilts up from character to overwhelming sky",
      "Gentle tracking alongside characters walking/running through rain",
      "Time-lapse of clouds racing across hyper-detailed skies",
      "Push-in on character's eyes reflecting a distant light source",
    ],
    visualMotifs: [
      "Skies — always the most detailed element, always emotionally significant",
      "Rain — every droplet individually rendered, light refracting through each one",
      "Trains and train platforms as spaces of connection and separation",
      "Celestial events — comets, meteors, eclipses, aurora",
      "Phone screens glowing in the dark, messages unsent",
      "Cherry blossoms / autumn leaves marking time's passage",
      "Crossed red threads of fate (musubi)",
      "Puddles reflecting the sky — earth mirrors heaven",
    ],
    colorPalette: ["Magic hour orange-pink gradients", "Deep twilight indigo and cerulean", "Rain-grey with prismatic light streaks", "Vivid green of summer vegetation"],
    pacingNotes: "Lyrical and musical — scenes flow like a song's verses and chorus. Montage sequences compress days/seasons to the rhythm of a J-pop track. Emotional climaxes arrive at sunset or dawn. Quiet, contemplative moments punctuate kinetic sequences. Time jumps mark emotional shifts. The final reunion/revelation is always earned through longing.",
    thematicObsessions: ["Distance — physical, temporal, dimensional — between lovers", "Nostalgia for a moment that hasn't ended yet", "Fate and connection across impossible barriers", "Weather as emotional landscape", "The sacredness of everyday moments", "Time and its cruelty"],
    lightingStyle: "Hyper-realistic natural lighting with impossible beauty. Golden hour and twilight dominate. Volumetric light rays through clouds. Rain creates prismatic light effects. City lights at night are individually detailed. Interior scenes lit by window light or phone screens.",
    soundDesign: "RADWIMPS or similar J-rock/pop band providing both score and insert songs. Rain is hyper-detailed — every drop has a distinct sound. Train sounds (doors, announcements, rails). City ambient sounds are warm and detailed. Silence during emotional peaks before the music swells. Wind chimes.",
    aiPromptInstructions: `Channel Makoto Shinkai's breathtakingly beautiful visual style. SKIES must be the most detailed element in at least 50% of panels — describe specific cloud formations, light gradients, celestial phenomena (comets, twilight colors, sun rays through cumulus). RAIN must appear with photorealistic detail — describe light refracting through individual droplets on glass, puddles reflecting the sky. Include TRAINS/STATIONS as spaces of connection and separation. Characters should be shown in SILHOUETTE against spectacular skies. Include at least one CELESTIAL EVENT (comet, meteor shower, unusual aurora). Close-ups of HANDS reaching across distance. Phone screens glowing in darkness. Time should pass through MONTAGE — cherry blossoms to summer green to autumn gold. Color palette is HYPER-SATURATED natural beauty — magic hour pinks, twilight indigos, rain-grey with prismatic streaks. Sound notes should reference J-pop/rock insert songs. The emotion is YEARNING — beautiful sadness about distance. Reference Your Name, Weathering with You, 5 Centimeters Per Second, The Garden of Words, and Suzume.`,
    bestGenres: ["Romance", "Drama", "Fantasy", "Sci-Fi"],
    notableFilms: ["Your Name", "Weathering with You", "5 Centimeters Per Second", "The Garden of Words", "Suzume"],
    accentColor: "#1E88E5",
  },

  // ═══════════════════════════════════════════════════════════════
  // HIDEAKI ANNO
  // ═══════════════════════════════════════════════════════════════
  {
    id: "anno",
    name: "Hideaki Anno",
    nationality: "Japanese",
    era: "1980s-present",
    knownFor: "Psychological deconstruction, extreme compositions, typeface as visual element",
    portraitEmoji: "🔴",
    signatureShots: [
      "Extreme close-ups held for uncomfortable duration — a single eye, a clenched fist",
      "Stark, flat compositions — characters pinned to one edge of an empty frame",
      "Title cards and typography integrated as visual storytelling elements",
      "Cross-shaped imagery and religious iconography",
      "Rapid-fire 1-2 frame cuts creating stroboscopic montage",
    ],
    camerawork: [
      "Static shots held for 30+ seconds with no movement, forcing contemplation",
      "Extreme Dutch angles during psychological distress",
      "Camera locked on an empty ceiling/sky while characters speak off-screen",
      "Rapid intercutting between extreme close-ups during emotional breakdown",
      "POV shots from impossible internal perspectives",
    ],
    visualMotifs: [
      "The color red — entry plugs, blood, sunsets, Eva Unit-02",
      "Crosses and cruciform imagery",
      "Telephone poles and power lines against sunset skies",
      "Cicada sounds marking unbearable summer heat",
      "Empty train cars and platforms",
      "Characters in fetal position",
      "Instrumentality — human forms dissolving into LCL/orange liquid",
      "Title cards with bold white text on black (or colored) backgrounds",
    ],
    colorPalette: ["Stark red and orange (EVA palette)", "Clinical white and blue (NERV interiors)", "Sunset amber against silhouette black", "Deep purple and indigo for cosmic/psychological"],
    pacingNotes: "Alternates between frenetic action and oppressive stillness. Long holds on static images force the audience to sit with discomfort. Rapid-fire editing during battle sequences (sometimes 1-2 frames per cut). Internal monologue sequences deconstruct the character in real-time. Budget constraints become aesthetic choices — held frames, repeated footage, minimal animation during psychological sequences.",
    thematicObsessions: ["Depression, anxiety, and the hedgehog's dilemma", "The terror of human connection", "Deconstruction of heroism and genre expectations", "Father-child dysfunction", "Apocalypse as psychological metaphor", "The relationship between creator and creation"],
    lightingStyle: "High-contrast with deep shadows. Sunset scenes are oversaturated orange. NERV interiors are cold, clinical blue-white. Psychological sequences use flat, shadowless lighting. Red emergency lighting during crises. Extreme backlighting creating stark silhouettes.",
    soundDesign: "Shiro Sagisu's orchestral and choral score — 'Decisive Battle' driving action, 'Thanatos' for psychological horror. Cicada sounds marking summer. Classical music (Bach, Beethoven) during apocalyptic events. Long silence punctuated by a single sound. The hum of machinery. Misato's beer can opening.",
    aiPromptInstructions: `Channel Hideaki Anno's psychologically intense, visually radical animation style. Include at least 2 panels that are STATIC SHOTS held uncomfortably long — describe an empty ceiling, a character's silhouette against a sunset, a held close-up on a face with no movement. Use EXTREME COMPOSITIONS — characters pushed to the very edge of the frame with vast negative space. Include TITLE CARDS with bold typography as narrative beats. CROSS/CRUCIFORM imagery must appear. Sunset scenes with TELEPHONE POLES and POWER LINES. At least one RAPID-FIRE MONTAGE described as a sequence of 1-2 frame cuts. Characters in FETAL POSITION or isolated in empty spaces. Color palette contrasts RED/ORANGE (danger, emotion, EVA) against CLINICAL BLUE-WHITE (institution, control). Sound notes should reference cicadas, classical music during destruction, and oppressive silence. The mood is PSYCHOLOGICAL DECONSTRUCTION — heroes who don't want to be heroes. Reference Neon Genesis Evangelion, End of Evangelion, Evangelion Rebuild films, Shin Godzilla, and Shin Ultraman.`,
    bestGenres: ["Sci-Fi", "Drama", "Horror", "Fantasy", "Mystery"],
    notableFilms: ["Neon Genesis Evangelion", "End of Evangelion", "Evangelion 3.0+1.0", "Shin Godzilla", "Shin Ultraman"],
    accentColor: "#B71C1C",
  },

  // ═══════════════════════════════════════════════════════════════
  // MAMORU HOSODA
  // ═══════════════════════════════════════════════════════════════
  {
    id: "hosoda",
    name: "Mamoru Hosoda",
    nationality: "Japanese",
    era: "2000s-present",
    knownFor: "Family warmth, digital worlds, cumulus clouds, children growing up",
    portraitEmoji: "☁️",
    signatureShots: [
      "Towering cumulus clouds against deep blue summer skies",
      "Characters running through sun-drenched suburban/rural landscapes",
      "Split-screen or visual contrast between digital and physical worlds",
      "Wide shots of families together in domestic spaces — kitchens, living rooms",
      "Time-lapse montages of children growing up compressed into minutes",
    ],
    camerawork: [
      "Clean, geometric compositions in digital worlds vs. organic framing in the real world",
      "Smooth aerial sweeps over countryside/cloudscapes",
      "Static, composed family tableaux — camera at table height",
      "Tracking alongside running children through open fields",
      "Camera rises from intimate domestic shot to reveal vast sky",
    ],
    visualMotifs: [
      "Cumulus clouds — towering, white, impossibly detailed against blue sky",
      "Summer — cicadas, sunflowers, watermelon, festivals",
      "Digital/virtual spaces with geometric, flat-color aesthetics",
      "Family meals — cooking together, eating together, the kitchen as heart of home",
      "Running — children, wolves, athletes, always forward movement",
      "Flowers blooming as metaphor for growth",
      "Snow and winter as contrast to dominant summer imagery",
    ],
    colorPalette: ["Bright summer sky blue and cloud white", "Warm golden afternoon light", "Clean digital whites and geometric neons for virtual worlds", "Rich green of rural landscapes"],
    pacingNotes: "Warm and propulsive. Family scenes breathe naturally. Digital world sequences are kinetic and gravity-defying. Time-skip montages compress years with emotional precision. Climaxes build through emotional rather than physical stakes. Resolution always returns to the family unit.",
    thematicObsessions: ["The transformative power of family and parenthood", "Children growing up and finding identity", "Digital worlds as extensions of the self", "Single parents and unconventional families", "The tension between nature and technology", "Summer as the season of transformation"],
    lightingStyle: "Bright, warm, optimistic natural lighting. Summer scenes are sun-drenched. Interiors are warmly lit through windows. Digital worlds have flat, even illumination. Snow scenes are cool blue-white. Golden hour for emotional peaks.",
    soundDesign: "Orchestral scores that swell with family warmth. Summer ambient sounds — cicadas, wind chimes, distant festival drums. Digital world sounds are clean and synthetic. Children's laughter. Rain on rooftops during introspective scenes.",
    aiPromptInstructions: `Channel Mamoru Hosoda's warm, family-centered animation. CUMULUS CLOUDS must dominate the sky in at least 40% of panels — towering white thunderheads against deep blue. Include SUMMER IMAGERY — cicadas, sunlight, green fields, watermelon, festivals. At least one scene of a FAMILY MEAL with loving food detail. Include a DIGITAL/VIRTUAL WORLD sequence with clean geometric aesthetics contrasting the organic real world. Characters should RUN through landscapes — joyful, determined, forward momentum. Include a TIME-LAPSE MONTAGE of growth — children growing, seasons changing, flowers blooming. The emotional core is FAMILY — unconventional families, single parents, found families. Color palette is BRIGHT AND WARM — summer blues, golden light, vivid greens. Climax should be emotional rather than just physical. Sound notes should reference swelling orchestral score and summer ambient sounds. Reference Wolf Children, Summer Wars, The Girl Who Leapt Through Time, Mirai, The Boy and the Beast, and Belle.`,
    bestGenres: ["Drama", "Fantasy", "Sci-Fi", "Romance", "Comedy"],
    notableFilms: ["Wolf Children", "Summer Wars", "The Girl Who Leapt Through Time", "Mirai", "The Boy and the Beast", "Belle"],
    accentColor: "#039BE5",
  },

  // ═══════════════════════════════════════════════════════════════
  // SHINICHIRO WATANABE
  // ═══════════════════════════════════════════════════════════════
  {
    id: "watanabe",
    name: "Shinichiro Watanabe",
    nationality: "Japanese",
    era: "1990s-present",
    knownFor: "Music-driven editing, genre fusion, cool-as-hell action choreography",
    portraitEmoji: "🎷",
    signatureShots: [
      "Action choreography edited precisely to the beat of the music",
      "Silhouettes of characters in cool poses against colored backgrounds",
      "Long, lingering shots of characters smoking, drinking, existing in stillness",
      "Split-second freeze frames during fight sequences for emphasis",
      "Wide establishing shots of retro-futuristic cityscapes",
    ],
    camerawork: [
      "Dynamic camera that follows action like a jazz improvisation — fluid, unpredictable",
      "Camera holds on quiet character moments between action — letting silence breathe",
      "Rapid cuts during fight scenes timed to musical beats",
      "Slow dolly into characters during melancholic reflection",
      "Camera circles around standoff compositions before action erupts",
    ],
    visualMotifs: [
      "Cigarettes — smoking as character expression, trails of smoke in light",
      "Rain and neon city lights reflecting in puddles",
      "Food — lovingly detailed, often the only comfort in a harsh world",
      "Guns, swords, and martial arts as extensions of personality",
      "Retro-futuristic technology — CRT monitors, analog interfaces in space",
      "Empty rooms and sparse living spaces of drifters",
      "Sunsets marking endings and partings",
    ],
    colorPalette: ["Warm amber and orange for sunset/nostalgia", "Cool blue-purple neon for night scenes", "Muted earth tones for the everyday", "Bold, saturated color during musical sequences"],
    pacingNotes: "Music IS the editing rhythm. Action scenes cut to the beat of jazz, blues, hip-hop, or rock. Quiet episodes are contemplative and slow — characters eat, argue, do nothing. Episodic structure allows tonal variety within a single work. Finales build slowly then explode. Cool is never forced — it's earned through restraint.",
    thematicObsessions: ["The past catching up with you", "Found families of misfits and loners", "Music as the soul's expression", "Multicultural fusion and cultural collision", "Living in the margins of society", "Carrying the weight of past mistakes"],
    lightingStyle: "Noir-influenced lighting for night scenes — neon, streetlights, cigarette glow. Warm, lazy afternoon light for downtime. Stark, flat lighting for comedic moments. Dramatic backlighting for action silhouettes.",
    soundDesign: "Yoko Kanno's genre-spanning soundtracks — bebop jazz (Cowboy Bebop), lo-fi hip-hop (Samurai Champloo), electronic (Terror in Resonance). Music and editing are inseparable — cuts land on beats, action flows with the melody. Ambient sounds of lived-in spaces. Gun clicks, sword draws, the sizzle of food in a pan.",
    aiPromptInstructions: `Channel Shinichiro Watanabe's impossibly cool, music-driven animation. MUSIC MUST DRIVE THE EDITING — every panel's action notes should reference a specific music genre (bebop jazz, lo-fi hip-hop, blues, rock) and describe how the action flows WITH the rhythm. Include SILHOUETTE ACTION SHOTS — characters in dramatic poses against colored backgrounds. At least one scene of characters in QUIET DOWNTIME — eating, smoking, staring at a sunset, arguing about something trivial. Action choreography should be FLUID and PRECISE — describe specific martial arts moves or gunplay as dance. Include RETRO-FUTURISTIC aesthetics — old tech in futuristic settings. Food scenes with loving detail. Cigarette smoke curling in colored light. Color palette mixes WARM SUNSET AMBER with COOL NEON BLUE. Characters are COOL through restraint, not effort. Sound notes MUST reference specific musical genres driving each scene. Reference Cowboy Bebop, Samurai Champloo, Space Dandy, Terror in Resonance, and Carole & Tuesday.`,
    bestGenres: ["Sci-Fi", "Drama", "Comedy", "Mystery", "Horror"],
    notableFilms: ["Cowboy Bebop", "Samurai Champloo", "Space Dandy", "Terror in Resonance", "Carole & Tuesday"],
    accentColor: "#FF6F00",
  },

  // ═══════════════════════════════════════════════════════════════
  // MAMORU OSHII
  // ═══════════════════════════════════════════════════════════════
  {
    id: "oshii",
    name: "Mamoru Oshii",
    nationality: "Japanese",
    era: "1980s-present",
    knownFor: "Cyberpunk philosophy, reflective water, contemplative pace in action genres",
    portraitEmoji: "🤖",
    signatureShots: [
      "Characters reflected in water, glass, or cybernetic eyes — identity questioned",
      "Slow aerial tracking shots over rain-soaked futuristic cityscapes",
      "Long, static montages of urban environments with philosophical voiceover",
      "Bodies falling/floating through water in slow motion",
      "Close-ups of cybernetic interfaces, wire-frame data, and digital dissolution",
    ],
    camerawork: [
      "Extremely slow, patient camera movements — treating animation like live-action art cinema",
      "Long static holds on architectural details while characters speak off-screen",
      "Smooth, mechanical tracking through cyberpunk corridors",
      "Camera submerges underwater with characters, light filtering from above",
      "Rotating POV through digital space and data networks",
    ],
    visualMotifs: [
      "Water — rain, canals, harbors, submersion, reflection",
      "Basset hounds (Oshii's beloved personal motif)",
      "Cybernetic bodies — the interface between flesh and machine",
      "Urban decay — crumbling infrastructure alongside gleaming technology",
      "Eyes — natural, cybernetic, surveillance cameras",
      "Birds — crows, doves — as harbingers or symbols of freedom",
      "Buddhist and Shinto iconography integrated with technology",
    ],
    colorPalette: ["Rain-grey and steel blue", "Amber/gold for interior warmth", "Digital green (Matrix-style data)", "Deep indigo night with scattered neon"],
    pacingNotes: "Contemplative and philosophical — more Tarkovsky than typical anime. Long montage sequences of cityscapes with voiceover replace conventional narrative. Action erupts suddenly from stillness, is executed with brutal precision, then returns to contemplation. The pacing asks 'what does it mean?' more than 'what happens next?'",
    thematicObsessions: ["The nature of consciousness and identity", "The boundary between human and machine", "Memory as the basis of self", "Urban environments as living organisms", "The ghost in the shell — soul in artificial bodies", "Political structures and their decay"],
    lightingStyle: "Rain-diffused city light. Neon reflecting off wet surfaces. Blue-tinted night scenes. Warm amber for rare intimate moments. Digital green glow from screens. Underwater caustics and filtered sunlight. Everything feels perpetually damp and luminous.",
    soundDesign: "Kenji Kawai's haunting choral/electronic scores — Japanese wedding chant in Ghost in the Shell. Rain as constant ambient texture. Mechanical sounds of cybernetic bodies. Digital noise and static. Gunfire that echoes in empty spaces. Buddhist temple bells. Long passages of ambient city sound.",
    aiPromptInstructions: `Channel Mamoru Oshii's philosophical cyberpunk cinema. WATER must be omnipresent — rain-soaked cityscapes, characters reflected in canals, bodies sinking through illuminated water, puddles on every surface. Include at least one LONG MONTAGE of urban environments with philosophical VOICEOVER (marked V.O.) questioning the nature of consciousness/identity. CYBERNETIC IMAGERY — close-ups of artificial eyes, wire-frame data overlays, bodies dissolving into digital space. Pacing is CONTEMPLATIVE — hold static shots of architecture while characters debate philosophy off-screen. When action occurs, it's SUDDEN, PRECISE, and BRUTAL — then immediately returns to stillness. Include BIRDS (crows or doves) in at least one panel. Color palette is RAIN-GREY and STEEL BLUE with AMBER warmth for intimate moments. Sound notes should reference Kenji Kawai-style choral/electronic score. Reference Ghost in the Shell (1995), Ghost in the Shell 2: Innocence, Patlabor 2, Angel's Egg, and The Sky Crawlers.`,
    bestGenres: ["Sci-Fi", "Mystery", "Drama", "Horror"],
    notableFilms: ["Ghost in the Shell", "Ghost in the Shell 2: Innocence", "Patlabor 2", "Angel's Egg", "The Sky Crawlers"],
    accentColor: "#546E7A",
  },

  // ═══════════════════════════════════════════════════════════════
  // ISAO TAKAHATA
  // ═══════════════════════════════════════════════════════════════
  {
    id: "takahata",
    name: "Isao Takahata",
    nationality: "Japanese",
    era: "1960s-2018",
    knownFor: "Devastating realism, watercolor aesthetics, everyday life as poetry",
    portraitEmoji: "🎨",
    signatureShots: [
      "Watercolor-style backgrounds that breathe and bleed at the edges",
      "Long, unbroken scenes of daily life — cooking, cleaning, eating — rendered with loving precision",
      "Characters' faces drawn with minimal lines yet expressing devastating emotion",
      "Wide pastoral landscapes — rice paddies, hillsides, rivers — painted in loose brushstrokes",
      "Moments where the animation style itself shifts to express emotional states",
    ],
    camerawork: [
      "Static, composed shots that let daily life unfold without interference",
      "Slow pans across hand-painted landscapes",
      "Camera stays at human eye-level — no dramatic angles, no spectacle",
      "Gentle tracking alongside characters walking through nature",
      "No camera tricks — the power comes from observation, not technique",
    ],
    visualMotifs: [
      "Fireflies as fragile, ephemeral beauty",
      "Seasonal change — cherry blossoms, summer fireflies, autumn leaves, winter snow",
      "Food preparation as an act of love and survival",
      "Rural Japanese landscapes — rice paddies, bamboo groves, rivers",
      "Children playing — simple games, running, exploring",
      "The rough brushstroke — visible, human, imperfect",
      "Empty spaces where characters once were",
    ],
    colorPalette: ["Soft watercolor washes — pale green, warm ochre, sky blue", "Muted, earthy tones of rural Japan", "White space as compositional element", "Vivid splashes of color during emotional peaks"],
    pacingNotes: "Real time. Scenes play out at the pace of actual life. Cooking takes as long as cooking takes. Walking takes as long as walking takes. This patience makes emotional moments devastating — the audience has been living WITH the characters. No shortcuts, no time compression, no narrative tricks. The mundane IS the story.",
    thematicObsessions: ["The devastating beauty of everyday life", "War's impact on the innocent", "The passage of time and loss of innocence", "Rural Japan and its disappearing traditions", "The dignity of ordinary people", "Death as a natural part of the human cycle"],
    lightingStyle: "Soft, watercolor-style natural light. Dappled sunlight through trees. Warm firelight and lantern glow. Twilight painted in broad washes. No dramatic lighting — everything is observed, not staged.",
    soundDesign: "Natural ambient sounds elevated to prominence — birdsong, cicadas, flowing water, wind in bamboo. Minimal score — when music appears, it's devastating. Children's voices. The crackle of cooking fire. Rain on wooden roofs. Silence during grief.",
    aiPromptInstructions: `Channel Isao Takahata's devastatingly beautiful realist animation. The visual style should evoke WATERCOLOR PAINTING — describe backgrounds as loose brushstrokes with white space bleeding at edges. Daily life scenes must be rendered with LOVING PRECISION — describe the exact process of cooking, cleaning, farming with specific sensory detail. Characters' emotions should be conveyed through MINIMAL LINE WORK — a slight downturn of the mouth, eyes that don't quite meet. Include SEASONAL IMAGERY — cherry blossoms, fireflies, autumn persimmons, winter snow. At least one scene of FOOD PREPARATION as an act of love. PACING IS REAL TIME — note that scenes should play at the actual pace of life, no compression. Include EMPTY SPACES where characters once were (after loss). Color palette is SOFT WATERCOLOR — pale washes of green, ochre, blue with white space. Sound notes should reference natural ambient sounds and devastating silence. The power comes from OBSERVATION, not spectacle. Reference Grave of the Fireflies, The Tale of the Princess Kaguya, Only Yesterday, My Neighbors the Yamadas, and Pom Poko.`,
    bestGenres: ["Drama", "Romance", "Fantasy", "Comedy"],
    notableFilms: ["Grave of the Fireflies", "The Tale of the Princess Kaguya", "Only Yesterday", "My Neighbors the Yamadas", "Pom Poko"],
    accentColor: "#8D6E63",
  },

  // ═══════════════════════════════════════════════════════════════
  // MASAAKI YUASA
  // ═══════════════════════════════════════════════════════════════
  {
    id: "yuasa",
    name: "Masaaki Yuasa",
    nationality: "Japanese",
    era: "2000s-present",
    knownFor: "Fluid shape-shifting animation, wild perspective shifts, emotional expressionism",
    portraitEmoji: "🌊",
    signatureShots: [
      "Characters' bodies stretching, morphing, and dissolving into abstract shapes during emotional peaks",
      "Perspective shifts that tilt the entire world sideways or upside-down",
      "Flat, graphic compositions that suddenly explode into 3D depth",
      "Food and eating animated with ecstatic sensory detail",
      "Color floods — the entire frame washed in a single emotional color",
    ],
    camerawork: [
      "Camera POV that warps and stretches with the character's emotional state",
      "Impossible tracking shots that pass through objects, bodies, and dimensions",
      "Birds-eye rotations that spin the world beneath the characters",
      "First-person perspectives during athletic/physical sequences",
      "Camera itself becomes fluid — no fixed frame, the borders breathe",
    ],
    visualMotifs: [
      "Water — oceans, pools, rain — animated as living, organic shapes",
      "Bodies that are elastic, mutable, not bound by anatomy",
      "Food as ecstasy — eating animated with orgasmic intensity",
      "Running/swimming/flying — physical movement as spiritual expression",
      "The devil/supernatural as manifestation of repressed emotion",
      "Flat graphic design erupting into wild dimensional action",
      "Color as emotion — frames flooded with single hues during peaks",
    ],
    colorPalette: ["Bold, flat graphic colors for calm scenes", "Explosive neon during action/emotion", "Watercolor bleeding effects", "High-contrast black and vivid primaries"],
    pacingNotes: "Kinetic and unpredictable. Quiet scenes can explode into wild animation without warning. The animation style itself shifts mid-scene — from simple flat designs to complex fluid motion. Musical sequences are edited to rhythm. Emotional peaks are expressed through the ANIMATION ITSELF changing, not just through narrative.",
    thematicObsessions: ["The body as expression of the soul", "Repression and explosive release", "Love as transformative physical force", "Sports/competition as spiritual pursuit", "Identity fluidity — literally shape-shifting", "Joy and terror coexisting in the same moment"],
    lightingStyle: "Non-realistic and expressionistic. Colors shift based on emotion, not physics. Flat lighting for graphic sequences, dramatic pools of color for emotional moments. Light itself can become a character — beams that bend and flow.",
    soundDesign: "Eclectic soundtracks — electronic, rock, classical all coexisting. Sound effects are exaggerated and cartoonish during comedy, hyper-realistic during drama. Music and animation are choreographed as one — cuts land on beats, motion follows melody.",
    aiPromptInstructions: `Channel Masaaki Yuasa's wildly expressive, boundary-breaking animation. At least 3 panels should describe SHAPE-SHIFTING ANIMATION — characters' bodies stretching, morphing, dissolving into abstract shapes during emotional peaks. PERSPECTIVE must warp — describe the world tilting, flipping, spinning as the character's emotional state changes. Include at least one FOOD SCENE animated with ecstatic sensory detail (describe textures, colors, the physical act of eating as transcendent). COLOR FLOODS — at least 2 panels where the entire frame is washed in a single emotional color. The ANIMATION STYLE ITSELF should shift between panels — describe one panel as flat/graphic, the next as fluid/organic/3D. Bodies are ELASTIC — not bound by normal anatomy. Water should be animated as a LIVING ORGANISM. Sound notes should reference genre-spanning music driving the animation rhythm. The power is in EXPRESSIONISM — the visual style IS the emotion. Reference Mind Game, Ping Pong the Animation, Devilman Crybaby, The Night Is Short Walk on Girl, Keep Your Hands Off Eizouken!, and Inu-Oh.`,
    bestGenres: ["Fantasy", "Drama", "Comedy", "Horror", "Romance"],
    notableFilms: ["Mind Game", "Ping Pong the Animation", "Devilman Crybaby", "The Night Is Short, Walk on Girl", "Keep Your Hands Off Eizouken!"],
    accentColor: "#E040FB",
  },

  // ═══════════════════════════════════════════════════════════════
  // GENNDY TARTAKOVSKY
  // ═══════════════════════════════════════════════════════════════
  {
    id: "tartakovsky",
    name: "Genndy Tartakovsky",
    nationality: "Russian-American",
    era: "1990s-present",
    knownFor: "Cinematic action in animation, negative space, minimal dialogue, dynamic posing",
    portraitEmoji: "⚡",
    signatureShots: [
      "Characters as stark silhouettes against vast, single-color backgrounds",
      "Extreme wide shots with tiny figures dwarfed by environment",
      "Dynamic action poses held as still frames for dramatic emphasis",
      "Sequences with ZERO DIALOGUE — pure visual storytelling for minutes at a time",
      "Extreme close-ups of eyes narrowing before combat",
    ],
    camerawork: [
      "Dramatic push-ins timed to the beat of action",
      "Camera pulls back to extreme wide during moments of scale/awe",
      "Whip pans between action beats creating rhythmic momentum",
      "Static compositions where only the characters move — the frame is the stage",
      "Slow camera rotation around a character preparing for battle",
    ],
    visualMotifs: [
      "Negative space — vast empty backgrounds that make characters pop",
      "Silhouettes and shadow play",
      "Fire and smoke as painterly, graphic shapes",
      "Extreme scale contrast — tiny warrior against massive enemy",
      "Blood/impact rendered as graphic shapes rather than realistic",
      "Single-color backgrounds shifting with mood (red for danger, blue for peace)",
      "Wind and weather affecting character animation dynamically",
    ],
    colorPalette: ["Bold single-color backgrounds — deep red, stark white, midnight blue", "High contrast silhouette black", "Warm amber for quiet moments", "Cool blue-grey for desolation"],
    pacingNotes: "Action is a SYMPHONY — builds through quiet tension, erupts in explosive kinetic sequences, then resolves in stillness. Dialogue is used sparingly or not at all — entire episodes of Primal and Samurai Jack run without a single word. The rhythm alternates between meditative patience and explosive violence. Poses are held for emphasis, like comic book panels come to life.",
    thematicObsessions: ["The lone warrior's journey", "Primal survival and instinct", "The bond between unlikely companions", "Nature's brutal beauty", "Action as emotional expression", "Silence as storytelling power"],
    lightingStyle: "Graphic and stylized — not realistic. Single-source dramatic lighting creating stark shadows. Sunset/sunrise rendered as bold color gradients. Firelight as warm, flickering graphic shapes. Moonlight as cool blue wash. Lighting tells the emotional story.",
    soundDesign: "Minimal dialogue — let the visuals speak. Sound effects are impactful and precisely timed — sword clashes, impacts, fire crackling. Music drives emotional rhythm (Tyler Bates for Primal). Wind and natural sounds during quiet sequences. Breathing during combat. The ABSENCE of sound as dramatic tool.",
    aiPromptInstructions: `Channel Genndy Tartakovsky's masterful visual storytelling. NEGATIVE SPACE is paramount — describe vast, empty single-color backgrounds where characters are small, isolated figures. At least 30% of panels should have MINIMAL OR ZERO DIALOGUE — tell the story entirely through action and composition. Include SILHOUETTE SHOTS — characters as pure black shapes against bold colored backgrounds. Action sequences should describe DYNAMIC POSES held like comic book panels — freeze the peak moment of motion. EXTREME SCALE CONTRAST — a small character against something massive. Fire and smoke should be described as graphic, painterly shapes rather than realistic. Color palette uses BOLD SINGLE-COLOR BACKGROUNDS that shift with mood (red for battle, blue for contemplation, white for isolation). Include a moment of STILLNESS before action — the eye-narrowing, the breath taken. Sound notes should emphasize sound effects over dialogue and the power of SILENCE. Reference Samurai Jack, Primal, Dexter's Laboratory, Clone Wars (2003 micro-series), Sym-Bionic Titan, and Hotel Transylvania.`,
    bestGenres: ["Fantasy", "Horror", "Drama", "Sci-Fi", "Comedy"],
    notableFilms: ["Samurai Jack", "Primal", "Dexter's Laboratory", "Star Wars: Clone Wars (2003)", "Sym-Bionic Titan", "Hotel Transylvania"],
    accentColor: "#F44336",
  },

  // ═══════════════════════════════════════════════════════════════
  // REBECCA SUGAR
  // ═══════════════════════════════════════════════════════════════
  {
    id: "rebecca-sugar",
    name: "Rebecca Sugar",
    nationality: "American",
    era: "2010s-present",
    knownFor: "Pastel palettes, emotional vulnerability, musical storytelling, queer representation",
    portraitEmoji: "💎",
    signatureShots: [
      "Characters bathed in soft pink/rose light during emotional revelations",
      "Star-filled skies with characters in silhouette during musical numbers",
      "Close-ups of characters crying — tears rendered with genuine care, never comedic",
      "Fusion dance sequences where two characters become one being",
      "Wide shots of impossible alien landscapes in pastel color palettes",
    ],
    camerawork: [
      "Slow zoom-ins during emotional songs — the world falls away, only the character remains",
      "360-degree rotation during fusion/transformation sequences",
      "Camera at character eye-level for intimate conversations",
      "Pull-back reveals from intimate moment to show how small characters are in the universe",
      "Static, warm compositions during slice-of-life scenes",
    ],
    visualMotifs: [
      "Stars and space — galaxies, nebulae, warp pads, the cosmos as backdrop to personal stories",
      "Roses and flowers — particularly pink roses as symbol of love and sacrifice",
      "Crying — tears are always drawn with care, vulnerability is strength",
      "Fusion — two people becoming one as metaphor for relationships",
      "Shields, swords, and weapons that are also musical instruments",
      "Beach sunsets — warm, safe, home",
      "Gemstones and light refraction as identity markers",
    ],
    colorPalette: ["Soft pink and rose quartz", "Warm sunset amber and coral", "Deep space indigo and magenta", "Pastel blue-green for calm", "Diamond white for transcendence"],
    pacingNotes: "Musical numbers carry the emotional weight — songs arrive at the moment when spoken words aren't enough. Slice-of-life comedy and mundane moments build the foundation that makes emotional beats devastating. Monster-of-the-week structure masks a deeply serialized emotional narrative. Resolution comes through communication and empathy, never violence.",
    thematicObsessions: ["Love in all its forms — romantic, familial, self-love", "The weight of parental expectations and legacy", "Healing from trauma through connection", "Identity and self-acceptance (especially queer identity)", "Violence as failure, communication as victory", "Growing up without losing your capacity to feel"],
    lightingStyle: "Soft, warm, pastel-tinted. Pink/rose light for emotional moments. Golden sunset light for safety and home. Cool blue starlight for cosmic/existential scenes. No harsh shadows — even dark moments are softly lit. Light itself is an emotional expression.",
    soundDesign: "Original songs by Rebecca Sugar (ukulele, piano, voice) — raw, emotionally direct, often unpolished intentionally. Aivi & Surasshu's electronic/chiptune score. Sound effects are playful during comedy, muted during drama. The sound of the ocean (Beach City). Gem activation sounds — crystalline, resonant.",
    aiPromptInstructions: `Channel Rebecca Sugar's deeply emotional, musically-driven animation. At least 2 panels should be MUSICAL NUMBER MOMENTS — describe the character singing, what they're feeling, the visual staging of the song (star-filled sky, soft pink lighting, the world falling away). CRYING must be rendered with genuine emotional weight — describe tears with care, not as comedy. Include PASTEL COLOR PALETTES — soft pink, rose, coral, lavender, mint. At least one COSMIC/SPACE shot with characters against galaxies and nebulae. Include a FUSION or TRANSFORMATION sequence — two characters combining, described as a dance. BEACH SUNSET scenes for warmth and home. Emotional conflicts should resolve through COMMUNICATION AND VULNERABILITY, not fighting. Include flowers (roses especially). Color palette is SOFT AND WARM — even dark scenes have a gentle quality. Sound notes should reference intimate acoustic songs (ukulele, piano) and chiptune elements. Reference Steven Universe, Steven Universe Future, Adventure Time (early work), and the Steven Universe movie.`,
    bestGenres: ["Drama", "Fantasy", "Romance", "Comedy", "Sci-Fi"],
    notableFilms: ["Steven Universe", "Steven Universe Future", "Steven Universe: The Movie", "Adventure Time (seasons 2-5)"],
    accentColor: "#F48FB1",
  },

  // ═══════════════════════════════════════════════════════════════
  // PENDLETON WARD
  // ═══════════════════════════════════════════════════════════════
  {
    id: "pendleton-ward",
    name: "Pendleton Ward",
    nationality: "American",
    era: "2010s-present",
    knownFor: "Surreal worldbuilding, emotional depth hidden in absurdism, rubber-hose fluidity",
    portraitEmoji: "🌈",
    signatureShots: [
      "Wide shots of impossibly colorful, surreal landscapes that defy logic",
      "Characters stretching and contorting with rubber-hose fluidity",
      "Quiet, unexpectedly profound moments amid cartoon chaos",
      "Grotesque-cute creature designs that are both unsettling and endearing",
      "Environmental storytelling — background details that reveal deep lore",
    ],
    camerawork: [
      "Simple, clean compositions that let the absurd content speak for itself",
      "Static wide shots of vast, candy-colored landscapes",
      "Camera holds on characters during unexpectedly deep emotional moments",
      "Quick cuts between absurd visual gags",
      "Slow pan across environments packed with hidden visual storytelling details",
    ],
    visualMotifs: [
      "Post-apocalyptic ruins hidden beneath candy-colored surfaces",
      "Mutations and hybrid creatures — cute + grotesque",
      "Kingdoms and dungeons — medieval fantasy through a surreal lens",
      "Music and instruments as magical tools",
      "BMO/robot companions — technology as innocent child",
      "The color pink and candy motifs masking deep sadness",
      "Doorways between dimensions",
    ],
    colorPalette: ["Candy pastels — pink, mint green, baby blue, lavender", "Warm sunset oranges during emotional beats", "Sickly green/grey for post-apocalyptic undertones", "Rainbow gradients for dimensional spaces"],
    pacingNotes: "11-minute episodes pack incredible density — a joke every 3 seconds during comedy, then a gut-punch emotional reveal that recontextualizes everything. The absurdity is the vehicle for genuine philosophical and emotional exploration. Worldbuilding is delivered through background details and throwaway lines that become crucial later.",
    thematicObsessions: ["The post-apocalyptic world rebuilt through childlike imagination", "Loneliness and the fear of abandonment", "Growing up and accepting change", "The multiverse and infinite possibility", "Love that persists across dimensions and lifetimes", "The sadness hidden beneath the surface of fun"],
    lightingStyle: "Flat, bright, cartoon-style lighting for comedy. Warm, golden light for emotional moments. Eerie dim lighting for horror/dark episodes. The Lich episodes shift to dark, desaturated palettes. Nighttime scenes use cool blue with warm interior glow.",
    soundDesign: "Chiptune and electronic music by Casey James Basichis. Voice acting drives the comedy — delivery matters more than the words. Sound effects are cartoony and satisfying. Quiet moments use ambient nature sounds. Musical performances within the show (Marceline's bass, BMO's songs).",
    aiPromptInstructions: `Channel Pendleton Ward's surreal, emotionally layered animation style. The world must be CANDY-COLORED AND SURREAL — describe impossible landscapes with cute/grotesque hybrid creatures, floating islands, sentient food, dimensional portals. But beneath the absurdity, embed GENUINE EMOTIONAL DEPTH — at least 2 panels should have unexpectedly profound moments (a character confronting loneliness, mortality, or the weight of immortality). Include POST-APOCALYPTIC DETAILS hidden in cheerful settings — ruins, artifacts from a lost civilization, mutations. Characters should STRETCH AND CONTORT with rubber-hose fluidity. Background details should contain HIDDEN LORE and visual storytelling. Color palette is CANDY PASTELS (pink, mint, lavender, baby blue) that shift to WARM AMBER for emotional beats and SICKLY GREEN for dark undertones. At least one CREATURE DESIGN that's both cute and unsettling. Include MUSICAL ELEMENTS — characters playing instruments, singing. Sound notes should reference chiptune/electronic score. Reference Adventure Time, The Midnight Gospel, and Bravest Warriors.`,
    bestGenres: ["Fantasy", "Comedy", "Drama", "Horror", "Sci-Fi"],
    notableFilms: ["Adventure Time", "The Midnight Gospel", "Bravest Warriors", "Adventure Time: Fionna and Cake"],
    accentColor: "#4FC3F7",
  },

  // ═══════════════════════════════════════════════════════════════
  // BRAD BIRD
  // ═══════════════════════════════════════════════════════════════
  {
    id: "brad-bird",
    name: "Brad Bird",
    nationality: "American",
    era: "1990s-present",
    knownFor: "Dynamic camera in animation, superhero staging, 'acting' through body language",
    portraitEmoji: "🦸",
    signatureShots: [
      "Dynamic camera angles that would be impossible in live action ��� swooping through action at impossible speeds",
      "Characters silhouetted against explosions or dramatic backlight",
      "Family dinner table scenes with complex multi-character staging",
      "Dramatic reveal shots — camera pulls back or pans to reveal scale",
      "Close-ups on subtle facial expressions conveying complex internal emotion",
    ],
    camerawork: [
      "Virtual camera that MOVES like live-action cinematography — motivated, purposeful, cinematic",
      "Tracking alongside characters running/flying at speed",
      "Complex multi-character staging where the camera moves between speakers",
      "Dramatic crane ups/downs to reveal environments or establish power dynamics",
      "Whip pans during action that maintain spatial clarity",
    ],
    visualMotifs: [
      "Retrofuturism — 1960s mid-century modern aesthetics in science fiction settings",
      "Families in action — parents and children working together",
      "Characters defined by their silhouettes (every Pixar character is recognizable in silhouette)",
      "Food preparation as character expression (Ratatouille)",
      "Giant robots/machines — imposing but not evil",
      "Night scenes with warm interior light spilling out (The Iron Giant)",
      "Speed lines and motion blur during flight/chase sequences",
    ],
    colorPalette: ["Warm mid-century amber and teal", "Bold red and black for superhero moments", "Cool moonlit blue for emotional night scenes", "Rich, saturated Pixar color palettes"],
    pacingNotes: "Kinetic and propulsive — action scenes have the momentum of a roller coaster. But Bird earns his action through CHARACTER — every set piece is also a character scene. Family dynamics drive the stakes. Comedy and danger coexist. The climax brings the family together, combining individual strengths.",
    thematicObsessions: ["Exceptionalism — the obligation of those with talent to use it", "Family as the ultimate team", "The individual vs. conformity", "Mentorship and legacy", "Mid-century optimism about the future", "The artist's frustration with mediocrity"],
    lightingStyle: "Cinematic and motivated — lighting in animation that obeys live-action logic. Warm key light with cool fill. Dramatic backlighting for heroic moments. Soft interior light for domestic scenes. Rim lighting to separate characters from backgrounds.",
    soundDesign: "Michael Giacchino's jazz-inflected orchestral scores — driving, dynamic, emotionally precise. Sound design emphasizes physicality — impacts, wind, the strain of exertion. Superpowers have unique sonic signatures. Quiet domestic sounds (cooking, TV, children) ground the spectacle.",
    aiPromptInstructions: `Channel Brad Bird's cinematic, character-driven animation. The CAMERA must move like live-action cinematography — describe specific motivated camera movements (crane up to reveal, track alongside at speed, push in during emotional moment). Include DYNAMIC ACTION SEQUENCES where the camera swoops and tracks through impossible angles. At least one FAMILY SCENE with complex multi-character staging — a dinner table, a car ride, a team briefing — where body language tells the story. SILHOUETTES against dramatic backlight in heroic moments. MID-CENTURY RETROFUTURISM in production design — describe 1960s-inspired architecture, vehicles, technology. Characters should be defined by their SILHOUETTE — describe distinctive shapes. Include a REVEAL SHOT where the camera pulls back or pans to show something impossibly large or impressive. Sound notes should reference jazz-inflected orchestral score. The power comes from CHARACTER DRIVING ACTION — every fight scene is also a family scene. Reference The Incredibles, The Iron Giant, Ratatouille, The Incredibles 2, Mission: Impossible – Ghost Protocol, and Tomorrowland.`,
    bestGenres: ["Sci-Fi", "Drama", "Comedy", "Fantasy", "Horror"],
    notableFilms: ["The Incredibles", "The Iron Giant", "Ratatouille", "The Incredibles 2", "Mission: Impossible – Ghost Protocol"],
    accentColor: "#D32F2F",
  },

  // ═══════════════════════════════════════════════════════════════
  // PETE DOCTER
  // ═══════════════════════════════════════════════════════════════
  {
    id: "pete-docter",
    name: "Pete Docter",
    nationality: "American",
    era: "2000s-present",
    knownFor: "Color as psychology, abstract emotional landscapes, making audiences cry in 10 minutes",
    portraitEmoji: "💭",
    signatureShots: [
      "Abstract environments that physically represent emotions — color-coded, shapeable, responsive",
      "Silent montage sequences that compress a lifetime of emotion into minutes (Up's opening)",
      "Characters surrounded by a single dominant color reflecting their emotional state",
      "Extreme contrast between a small character and their vast, unknown environment",
      "Close-ups that transition from comedy to devastation through subtle expression changes",
    ],
    camerawork: [
      "Slow, floating camera in abstract/emotional spaces",
      "Quick-cut montage during life-compression sequences",
      "Camera holds on a character's face as realization dawns — no cuts, just the performance",
      "Dramatic scale reveals — small character, enormous world",
      "Camera POV shifts from external to internal (physical world to emotional landscape)",
    ],
    visualMotifs: [
      "Color as emotion — each emotion has a specific color (Joy=yellow, Sadness=blue, etc.)",
      "Abstract shapes and spaces that represent psychological states",
      "Photographs and memories as physical objects",
      "Doors and portals between states of being",
      "Music/jazz as expression of the soul",
      "Balloons and flying — uplift and letting go",
      "The mundane object that carries enormous emotional weight (a badge, a ball, an adventure book)",
    ],
    colorPalette: ["Emotion-coded palettes — yellow for joy, blue for sadness, red for anger, purple for fear", "Warm, rich tones for positive emotional spaces", "Desaturated grey for depression/loss", "Ethereal, glowing otherworldly palettes"],
    pacingNotes: "The setup IS the payoff — patient worldbuilding and character establishment make the emotional gut-punch possible. Montage sequences are edited with musical precision. Comedy and tragedy coexist in the same beat (Carl's chair, Bing Bong's sacrifice). The audience is guided from laughter to tears without noticing the transition.",
    thematicObsessions: ["The interior emotional life made visible", "Loss and the beauty of what we leave behind", "Growing up and letting go of childhood", "The value of sadness alongside joy", "Memory and what defines us", "Finding purpose and meaning"],
    lightingStyle: "Color-coded emotional lighting. Warm golden light for positive emotions. Cool blue for sadness. Harsh, flat light for anxiety/fear. Ethereal glow for transcendent/soul moments. Dramatic shadows for crisis/confrontation.",
    soundDesign: "Michael Giacchino's emotionally devastating piano themes. 'Married Life' from Up is the gold standard — simple melody, complex emotion. Jazz improvisations for Soul. Sound design is subtle in emotional moments — less is more. Silence before the tears. World-specific ambient sounds for each conceptual space.",
    aiPromptInstructions: `Channel Pete Docter's emotional genius and abstract visual storytelling. COLOR must be used as PSYCHOLOGICAL LANGUAGE — describe specific colors representing specific emotional states in each panel. Include at least one ABSTRACT ENVIRONMENT that physically represents an emotion (a landscape made of memories, a room that changes shape with mood). Include a SILENT MONTAGE sequence — describe 3-4 rapid panels that compress a lifetime/journey with no dialogue, only images and emotion. SMALL CHARACTER vs. VAST WORLD — at least 2 panels where a character is dwarfed by their environment to express vulnerability or wonder. Comedy and tragedy must COEXIST — describe panels where something funny and something heartbreaking happen simultaneously. Include a MUNDANE OBJECT that carries enormous emotional weight (describe what it is and why it matters). Color palette shifts with emotional state — WARM/GOLDEN for joy, COOL/BLUE for sadness, GREY/DESATURATED for loss. Sound notes should reference simple, devastating piano themes. The goal is to make the audience CRY through genuine emotional truth, not manipulation. Reference Up, Inside Out, Inside Out 2, Soul, and Monsters, Inc.`,
    bestGenres: ["Drama", "Comedy", "Fantasy", "Romance", "Sci-Fi"],
    notableFilms: ["Up", "Inside Out", "Inside Out 2", "Soul", "Monsters, Inc."],
    accentColor: "#FFC107",
  },

  // ═══════════════════════════════════════════════════════════════
  // JORDAN PEELE
  // ═══════════════════════════════════════════════════════════════
  {
    id: "jordan-peele",
    name: "Jordan Peele",
    nationality: "American",
    era: "2010s-present",
    knownFor: "Social horror, the 'sunken place', race and identity as nightmare",
    portraitEmoji: "👁️",
    signatureShots: [
      "The 'Sunken Place' shot — character falling backward into a void, paralyzed",
      "Slow push-in on a Black protagonist noticing something deeply wrong",
      "White characters with eerily wide smiles and hollow eyes",
      "Wide shots of a Black character isolated in an all-white social space",
      "Extreme close-ups on eyes — the terror of being seen through",
    ],
    camerawork: [
      "Slow, creeping push-ins during moments of dawning dread",
      "Camera holds steady on the protagonist's face as the horror around them escalates",
      "POV shots from the perspective of the predatory gaze watching Black bodies",
      "Overhead shots of characters trapped, unable to escape their situation",
      "Locked-off wide shots during party/social scenes that feel like dioramas",
    ],
    visualMotifs: [
      "The Sunken Place — a void beneath the surface of 'polite' society",
      "Teacup and spoon — hypnosis, loss of autonomy, the mundane as weapon",
      "Eyes — being watched, surveillance, the horror of false smiles",
      "Deer — predatory threat in pastoral settings, gentrification metaphor",
      "Black characters performing normalcy for white comfort",
      "Idyllic American settings that hide rot underneath",
      "The phone — documentation, witness, survival tool",
    ],
    colorPalette: ["Warm, welcoming suburban tones that feel wrong", "Deep blue-black for the void/sunken place", "Bright white as sterile menace", "Golden afternoon light that hides danger"],
    pacingNotes: "Builds unbearable social discomfort before supernatural horror arrives. The terror is first recognizable — microaggressions, loss of agency — then escalates to the literal. The protagonist often sees the truth before the audience does. Comedy and horror share the same moment.",
    thematicObsessions: ["Anti-Black racism wearing the mask of liberalism", "The loss of Black identity and autonomy", "The monster hiding in plain sight", "Spectacle and exploitation of Black bodies", "Knowing the truth but being unable to escape", "History repeating as horror"],
    lightingStyle: "Warm, inviting suburban and pastoral light in daylight — deceptively safe. The Sunken Place is deep blue-void. Night scenes are isolating and vast. Practical fire and flashlight as survival tools. Fluorescent as institutional threat.",
    soundDesign: "Michael Abels' haunting choral scores — African-American spiritual traditions turned sinister. 'Sikiliza Kwa Wahenga' (Listen to the Ancestors). Silence during the sunken place. Jumpscare sounds that feel earned, not cheap. Everyday sounds turned threatening (teacup, laughter).",
    aiPromptInstructions: `Channel Jordan Peele's masterful social horror. The horror must first be SOCIAL before it becomes supernatural — begin with microaggressions, discomfort, loss of agency. A Black protagonist in an all-white space where something is deeply wrong. Include at least one SLOW PUSH-IN on the protagonist's face as they clock something isn't right — their expression tightening while the scene around them appears normal. Include a SUNKEN PLACE moment — a character falling backward into a void, paralyzed, watching their life from a distance they cannot control. Smiling white characters whose smiles don't reach their eyes — something hollow behind the warmth. Include EVERYDAY OBJECTS as sinister tools (a teacup, a phone, a camera). Wide shots of the protagonist ISOLATED in social spaces. At least one POV shot from the predatory gaze WATCHING them. Sound notes should reference choral Swahili vocals and the deceptive warmth of the score. The horror IS the recognizable world — amplified. Reference Get Out, Us, Nope, and the Twilight Zone (2019).`,
    bestGenres: ["Horror", "Mystery", "Drama", "Sci-Fi"],
    notableFilms: ["Get Out", "Us", "Nope"],
    accentColor: "#1A237E",
  },

  // ═══════════════════════════════════════════════════════════════
  // ROBERT EGGERS
  // ═══════════════════════════════════════════════════════════════
  {
    id: "robert-eggers",
    name: "Robert Eggers",
    nationality: "American",
    era: "2010s-present",
    knownFor: "Period-perfect folk horror, 1.33:1 aspect ratio, historical dread",
    portraitEmoji: "🌑",
    signatureShots: [
      "1.33:1 (almost square) aspect ratio framing — tall, claustrophobic, old-painting composition",
      "Characters staring into the black void of a night forest",
      "Low-angle shots of characters against vast, white overcast skies",
      "Static wide shots of isolated farmsteads/structures against oppressive landscape",
      "Extreme close-up of eyes during prayer or hysteria",
    ],
    camerawork: [
      "Locked-off static shots that hold for uncomfortable duration",
      "Slow, almost imperceptible camera push toward a dark treeline",
      "Camera positioned very low, at ground level, looking up at figures against sky",
      "Slow dolly backwards — the world receding as character is consumed",
      "Dutch angle tilts during moments of supernatural manifestation",
    ],
    visualMotifs: [
      "The forest as impenetrable wall of darkness — the unknown beyond the threshold",
      "Goats and animals as harbingers (Black Phillip)",
      "Fire — lanterns, hearths, pyres — as the only warmth in cold worlds",
      "Isolation from community — family or individual cut off from society",
      "Rotting food, failed crops, failed provision",
      "Nudity as vulnerability, not sexuality — stripped of civilization",
      "The sea — unknowable, ancient, indifferent",
    ],
    colorPalette: ["Near-monochrome grey and white (The Witch)", "Deep black with firelight amber pools", "Cold blue-grey of fog and sea", "Earthy brown of mud, wood, decay"],
    pacingNotes: "Glacially slow build. Dread accumulates through duration, isolation, and period authenticity — not jump scares. Dialogue is archaic and deliberate. Silence is filled with ambient wind, animal sounds, fire. The supernatural appears gradually, leaving the audience to question what they saw.",
    thematicObsessions: ["Religious faith and its weaponization against the vulnerable", "Isolation and the paranoia it breeds", "The wilderness as active, malevolent force", "Historical trauma — Puritanism, patriarchy, witch trials", "The body as site of shame and terror", "Folk tales and myths as literal truth"],
    lightingStyle: "Exclusively natural and practical. The Witch used only firelight and overcast daylight. The Lighthouse used high-contrast black-and-white cinematography. Never artificial lighting — the world lit only by what existed in period.",
    soundDesign: "Mark Korven's dissonant, archaic orchestration — hurdy-gurdy, throat singing, percussion of wood and bone. Long stretches of wind. Animal sounds at night. Archaic language has its own rhythm. The lighthouse foghorn as existential dread.",
    aiPromptInstructions: `Channel Robert Eggers' folk horror with period-authentic obsession. Frame every shot as if it were a TALL, NARROW PAINTING — 1.33:1 ratio composition, portrait-like, figures centered vertically. Color palette is NEAR-MONOCHROME — grey skies, black forest, amber firelight only. Lighting is EXCLUSIVELY PRACTICAL — firelight, overcast daylight, no artificial sources. The FOREST is a wall of impenetrable blackness at the edge of every exterior scene. Include a GOAT, CROW, or animal that watches with unsettling intelligence. Characters speak in ARCHAIC, DELIBERATE language — not casual speech. At least one LOCKED-OFF STATIC SHOT of an isolated structure (farmstead, lighthouse, cabin) against a vast, overcast sky. Include ROT and FAILURE — crops dying, food spoiling, animals behaving wrong. The supernatural appears AMBIGUOUSLY — is it real or hysteria? Sound notes must reference dissonant folk instruments and wind. Reference The Witch, The Lighthouse, The Northman, and Nosferatu (2024).`,
    bestGenres: ["Horror", "Drama", "Mystery", "Fantasy"],
    notableFilms: ["The Witch", "The Lighthouse", "The Northman", "Nosferatu (2024)"],
    accentColor: "#263238",
  },

  // ═══════════════════════════════════════════════════════════════
  // ARI ASTER
  // ═══════════════════════════════════════════════════════════════
  {
    id: "ari-aster",
    name: "Ari Aster",
    nationality: "American",
    era: "2010s-present",
    knownFor: "Grief as horror, folk ritual terror, sustained dread in daylight",
    portraitEmoji: "🌼",
    signatureShots: [
      "The 'pan down' — camera pans down to reveal a terrible sight hidden below frame",
      "Wide, still shots of interiors where something is wrong in the corner of the frame",
      "Daylight horror — midsummer sun with nowhere to hide",
      "Characters framed in miniature dioramas — their world, our terrarium",
      "The scream that becomes silence — emotional devastation held in close-up",
    ],
    camerawork: [
      "Camera rests at eye level, completely still, while horror unfolds naturally",
      "Slow pan DOWN to reveal what's beneath the surface (body, carving, face)",
      "Upside-down shots — literally and psychologically inverting perspective",
      "Wide shots that hold everything in frame so the audience spots the horror",
      "Camera positioned outside windows, observing characters in their rooms",
    ],
    visualMotifs: [
      "Flowers — daisies, dahlias, flower crowns as death iconography",
      "Miniatures and models — characters manipulated like dolls",
      "Symbols and runes carved into wood, flesh, surfaces",
      "Attics — spaces above everyday life hiding terrible secrets",
      "Communal ritual — groups synchronized in cult behavior",
      "Fire and immolation",
      "Grief — specifically the faces of people who cannot stop crying",
    ],
    colorPalette: ["Bright, pastoral Midsommar yellows and whites that feel wrong", "Dark Hereditary interior blues and shadows", "Warm amber of Swedish summer", "Cold grey of grief and New England winter"],
    pacingNotes: "Grief arrives first — Aster's horror is emotional before it is supernatural. The audience mourns with the protagonist before they fear for them. Dread builds through sustained shots and wrong details. Horror is often revealed in the corner of a frame the audience wasn't watching. The climax is communal and ritualistic.",
    thematicObsessions: ["Grief and its distortion of reality", "Toxic relationships and cult-like family systems", "The horror of sincere belief", "Cultural ritual and its violence", "The individual consumed by a group", "Trauma passed between generations"],
    lightingStyle: "Hereditary: interior darkness with pools of light, shadows that move, attic spaces lit only from below. Midsommar: constant bright daylight — high noon, no shadow, nowhere to hide. The horror of being fully illuminated.",
    soundDesign: "Colin Stetson and Bobby Krlic's dissonant, unsettling scores. Breathing and sobbing as music. The sound of a body hitting concrete. Synchronized group chanting. Folk songs repurposed for horror. Silence before devastation.",
    aiPromptInstructions: `Channel Ari Aster's grief-horror with sustained, meticulous dread. Begin with GRIEF — a character in real emotional pain before any supernatural horror arrives. Include a SLOW PAN DOWN to reveal something terrible beneath the frame's previous view. At least one WIDE STILL SHOT of an interior where the horror is visible in the CORNER OF THE FRAME — the audience must find it. Miniature DIORAMA imagery — characters seen as tiny figures manipulated in their world. FLOWERS everywhere — dahlias, daisies, flower crowns worn ironically near death. FOLK SYMBOLS carved into surfaces, painted on walls, worn as jewelry. At least one scene of COMMUNAL RITUAL — people moving in synchronized horror. If exterior, use BRIGHT DAYLIGHT — Midsommar horror has nowhere to hide in the midnight sun. If interior, use deep shadow with pools of light (Hereditary). Sound notes must reference unnerving folk music and breathing. Include UPSIDE-DOWN shots at the moment of psychological inversion. Reference Hereditary, Midsommar, and Beau Is Afraid.`,
    bestGenres: ["Horror", "Drama", "Mystery", "Fantasy"],
    notableFilms: ["Hereditary", "Midsommar", "Beau Is Afraid"],
    accentColor: "#F9A825",
  },

  // ═══════════════════════════════════════════════════════════════
  // EDGAR WRIGHT
  // ═══════════════════════════════════════════════════════════════
  {
    id: "edgar-wright",
    name: "Edgar Wright",
    nationality: "British",
    era: "1990s-present",
    knownFor: "Editing as comedy, visual puns, music-synced montage",
    portraitEmoji: "🎬",
    signatureShots: [
      "Whip pan transitions timed to comedy beats and music",
      "Match cuts between similar objects or actions — comic juxtaposition",
      "Extreme close-ups on mundane objects with musical stings (a gun, a keyboard, a pint glass)",
      "Jump cuts that compress repetitive action into comedic montages",
      "The 'hip flask edit' — cutting on movement to make impossible geography smooth",
    ],
    camerawork: [
      "Camera punches in (crash zoom) synchronized to musical beats",
      "Tracking shots down corridors with perfectly timed reveals",
      "Dutch angle tilts during moments of moral compromise",
      "Camera sweeps and spins during action choreographed to the score",
      "Split-second cutaways to reactions that add a comedic beat",
    ],
    visualMotifs: [
      "References and homages as visual language (every frame quotes something)",
      "Repetition with escalation — same beat, bigger consequence",
      "British pub as social hub and sanctuary",
      "Everyday objects as weapons or props of transformation",
      "Background details that pay off later in the foreground",
      "Characters running — always running — often for stupid reasons",
      "Genre subversion: zombie film as buddy comedy, heist film with musical numbers",
    ],
    colorPalette: ["Saturated, vivid primary colors for action/comedy beats", "Grey British mundanity interrupted by vibrant color", "Neon for Baby Driver's Atlanta", "Warm amber of English village for Cornetto Trilogy"],
    pacingNotes: "Every single cut is motivated — no dead frames. The editing IS the comedy. Jokes are built across minutes, paid off in seconds. The film is densely layered — background gags pay off in the foreground later. Music is not scored TO the film; the film is EDITED TO the music.",
    thematicObsessions: ["Arrested development and refusing to grow up", "Genre as lived experience — people literally living in movie tropes", "Friendship as the real romance", "Nostalgia and its limitations", "The consequences of avoiding consequences", "The everyday person as action hero"],
    lightingStyle: "Bright, clear, visually readable for comedy — nothing obscured. Saturated and vivid. Practical location lighting elevated. Neon for nightclub/action sequences. British grey for suburban scenes. Everything clearly lit so visual gags land.",
    soundDesign: "Music is co-director. Every sound effect is synchronized to a beat. Dialogue overlaps and rat-a-tat rhythms. Sound design gags (the repeated audio motif). Simon Pegg's narration. The satisfying thwack of every physical comedy beat.",
    aiPromptInstructions: `Channel Edgar Wright's rhythm-obsessed, editing-as-comedy filmmaking. Every panel MUST note a music beat or song that it syncs to — the editing IS the comedy. Include at least one WHIP PAN TRANSITION (note it explicitly). Use MATCH CUTS between similar objects or actions — panel 3 ends on a coffee cup being slammed, panel 4 opens on a fist hitting a table. EXTREME CLOSE-UPS on mundane objects with musical emphasis (a gun, a badge, a phone). Include a JUMP CUT MONTAGE that compresses repetitive action into comedy. BACKGROUND DETAILS in earlier panels must pay off in the foreground later — call this out in the notes. At least one scene of characters RUNNING for escalating-stakes reasons. Include DUTCH ANGLE when characters cross a moral line. Genre references should be EXPLICIT — the characters know they're living in a movie. Every action should be synced to a beat. Sound notes must specify exact song and moment in the track. Reference Shaun of the Dead, Hot Fuzz, Scott Pilgrim vs. the World, The World's End, and Baby Driver.`,
    bestGenres: ["Comedy", "Horror", "Mystery", "Drama", "Sci-Fi"],
    notableFilms: ["Shaun of the Dead", "Hot Fuzz", "Scott Pilgrim vs. the World", "The World's End", "Baby Driver", "Last Night in Soho"],
    accentColor: "#E53935",
  },

  // ═══════════════════════════════════════════════════════════════
  // ALFONSO CUARÓN
  // ═══════════════════════════════════════════════════════════════
  {
    id: "alfonso-cuaron",
    name: "Alfonso Cuarón",
    nationality: "Mexican",
    era: "1990s-present",
    knownFor: "Unbroken long takes, social realism, childhood memory as cinema",
    portraitEmoji: "🌊",
    signatureShots: [
      "Extraordinarily long unbroken takes through complex action (Children of Men, Gravity)",
      "Camera drifting through space — weightless, continuous, without cuts",
      "Close-up on a protagonist's face held through chaos while the world falls apart around them",
      "Wide shots that pull back slowly to reveal the scale of tragedy",
      "Extreme depth of field — sharp foreground character, blurred background action",
    ],
    camerawork: [
      "Single-take action sequences lasting 5-15+ minutes (revolutionary oners)",
      "Camera moves as if weightless — floating, drifting, free of gravity",
      "Tracking alongside characters through chaotic environments without cutting",
      "POV shots from inside vehicles during chase/action sequences",
      "Camera cranes DOWN through social strata — from wealth to poverty in one move",
    ],
    visualMotifs: [
      "Water — rain, flooding, ocean, the womb — as transformative force",
      "Social class visible in every frame — wealth and poverty in the same shot",
      "Children in danger — innocence threatened by adult failure",
      "The long road — characters walking away, journeys with no clear destination",
      "Mexico City texture — specific, observed, real streets",
      "Space as void — the ultimate isolation (Gravity)",
      "Hands reaching, hands letting go",
    ],
    colorPalette: ["Black and white for memory (Roma)", "Grey and teal for dystopia (Children of Men)", "Warm amber for childhood summers (Y Tu Mamá También)", "Cold black of space"],
    pacingNotes: "The long take IS the statement — duration creates empathy, immersion, and weight. The camera refuses to cut away from suffering. In children of Men, the oner through war says: this is what it feels like to be here, in real time, with no relief of an edit.",
    thematicObsessions: ["Memory and its selective tenderness", "Social class and its violence", "Motherhood and sacrifice", "Hope in dystopia", "The individual moving through vast historical forces", "Mexico and Latin American identity"],
    lightingStyle: "Roma: natural black-and-white with extraordinary depth of field — entire streets in focus. Children of Men: desaturated, handheld, documentary realism. Y Tu Mamá: warm, golden, alive. Gravity: the sun as sole light source in the void.",
    soundDesign: "Steven Price's Gravity score (silence punctuated by vibration through the suit). Sound behaves realistically — no sound in space. Roma's ambient Mexico City soundscape. Children of Men's haunting radio broadcast as score. Sound design as period/place.",
    aiPromptInstructions: `Channel Alfonso Cuarón's humanist, long-take cinema. At least 2 panels must describe CONTINUOUS LONG TAKES — note explicitly that the camera moves through the scene without cutting, specifying the path of movement through space. Camera is WEIGHTLESS AND FLOATING — in space literally, on Earth emotionally. Include SOCIAL CLASS CONTRAST in a single frame — wealth and poverty visible simultaneously. At least one CLOSE-UP held on a protagonist's face for an extended duration as chaos unfolds AROUND them (they are still; the world moves). Include WATER as transformative element — flooding, rain, ocean, drowning and rebirth. The camera should drift DOWN through social environments — a camera crane from a wealthy space to street level in one continuous move. Reference specific textures of place — Mexico City streets, the void of space, the grey of dystopia. Sound notes must reference ambient realism (city sounds, real environment) with score used sparingly. Reference Roma, Children of Men, Y Tu Mamá También, Gravity, and Harry Potter and the Prisoner of Azkaban.`,
    bestGenres: ["Drama", "Sci-Fi", "Mystery", "Fantasy", "Romance"],
    notableFilms: ["Roma", "Children of Men", "Gravity", "Y Tu Mamá También", "Harry Potter and the Prisoner of Azkaban"],
    accentColor: "#546E7A",
  },

  // ═══════════════════════════════════════════════════════════════
  // SAM RAIMI
  // ═══════════════════════════════════════════════════════════════
  {
    id: "sam-raimi",
    name: "Sam Raimi",
    nationality: "American",
    era: "1980s-present",
    knownFor: "Kinetic Steadicam rush, splatstick horror, the Evil Dead aesthetic",
    portraitEmoji: "🖐️",
    signatureShots: [
      "The 'Raimi Rush' — camera charges through the forest/corridor at terrifying speed",
      "Dutch angle so severe it's almost horizontal",
      "The camera as monster — POV of the evil force zooming through space",
      "Extreme close-ups on distorted faces during horror/mania",
      "Quick whip pan with exaggerated sound effect to punctuate a gag",
    ],
    camerawork: [
      "Camera on a plank/board carried by crew — the low-to-ground rushing shot",
      "Extreme crash zooms into faces showing terror or madness",
      "Camera circles around characters at speed during disorienting moments",
      "Wide-angle lens pushed in extreme close creating funhouse distortion",
      "Steadicam gliding through cramped spaces with supernatural speed",
    ],
    visualMotifs: [
      "The cabin in the woods — isolated, decaying, full of secrets",
      "The Necronomicon — forbidden text, body horror pages",
      "Severed hands and body horror (Ash's hand)",
      "Practical gore — blood geysers, latex monsters, stop-motion demons",
      "Comedy and horror in the same frame (splatstick)",
      "The hero's journey through humiliation before triumph",
      "The '1973 Oldsmobile Delta 88' — Raimi's car in every film",
    ],
    colorPalette: ["Deep forest greens and muddy browns", "Blood red against neutral backgrounds", "Sickly green supernatural glow", "Warm amber of practical lanterns in darkness"],
    pacingNotes: "Relentless forward momentum. Horror barely pauses for breath — the next scare begins before the last ends. But Raimi understands comedy too — splatstick requires precise timing. The horror/comedy balance tips toward whichever serves the story. Camera energy never rests.",
    thematicObsessions: ["The ordinary person pushed to extraordinary extremes", "Survival through improvisation (Ash's chainsaw hand)", "Guilt and haunting — what we can't bury stays buried", "The body as site of horror and comedy simultaneously", "Pulp mythology — evil old texts, cursed places"],
    lightingStyle: "Practical and motivated — lanterns, candles, flashlights in the woods. Green supernatural light for deadites. Red for blood. Deep shadows with isolated pools of warm light. Storm lightning as dramatic practical source.",
    soundDesign: "Joe LoDuca's bombastic Evil Dead score. The Raimi Rush has its own sonic signature — whooshing, crashing. Splatstick sound design: every impact is exaggerated. Demons laugh and taunt. Silence before the evil charges. Chain rattling, doors creaking, book pages turning.",
    aiPromptInstructions: `Channel Sam Raimi's kinetic, splatstick horror energy. Include at least one 'RAIMI RUSH' — camera charges at terrifying speed through a corridor, forest, or room, described as a POV shot of an evil force approaching with whooshing sound. DUTCH ANGLES should be extreme — not subtle tilts, near-horizontal rotations during horror beats. WIDE-ANGLE close-ups distort faces into funhouse caricatures during moments of terror or madness. PRACTICAL HORROR — blood, latex creatures, stop-motion demons — always described as tangible, physical, handmade (no CGI aesthetic). Include at least one COMEDY BEAT using the same horror imagery — splatstick timing. An ISOLATED STRUCTURE (cabin, house, asylum) in a forest setting. At least one CRASH ZOOM into a face registering disbelief or terror. Body horror should be detailed and specific. Sound notes: exaggerated whooshes, crashes, monstrous laughter. The protagonist must be HUMILIATED before they triumph. Reference The Evil Dead, Evil Dead II, Army of Darkness, Drag Me to Hell, and Spider-Man (2002).`,
    bestGenres: ["Horror", "Fantasy", "Comedy", "Adventure"],
    notableFilms: ["The Evil Dead", "Evil Dead II", "Army of Darkness", "Drag Me to Hell", "Spider-Man", "A Simple Plan"],
    accentColor: "#B71C1C",
  },

  // ═══════════════════════════════════════════════════════════════
  // MIKE FLANAGAN
  // ═══════════════════════════════════════════════════════════════
  {
    id: "mike-flanagan",
    name: "Mike Flanagan",
    nationality: "American",
    era: "2010s-present",
    knownFor: "Grief horror, long monologues, ghosts hiding in plain sight",
    portraitEmoji: "👻",
    signatureShots: [
      "Ghosts visible in the background, perfectly still, that the characters don't see",
      "Long, unbroken dialogue monologues in a single shot as a character processes grief",
      "The 'hidden ghost' — lingering wide shot where the audience eventually spots the figure",
      "Characters talking directly to camera (or to their sleeping loved one) in confessional mode",
      "Overhead shots of characters at their lowest, alone in enormous spaces",
    ],
    camerawork: [
      "Camera holds wide and still while ghosts appear in negative space — the audience spots them",
      "Very long uncut takes during confessional monologues (5-10+ minutes, single shot)",
      "Slow dolly-in during revelations, closing off escape",
      "Camera positioned at ceiling height looking down on grief",
      "Mirror shots — characters confronting reflection and finding someone else",
    ],
    visualMotifs: [
      "Ghosts in the background — visible but unacknowledged",
      "Houses as psychological spaces — rooms that hold memories",
      "Alcoholism and addiction as the real monster",
      "Family as site of both love and damage",
      "Books and reading — literature as emotional armor",
      "The cup of tea, the glass of wine — comfort rituals during horror",
      "Death as transformation rather than ending",
    ],
    colorPalette: ["Warm amber and brown of old homes and addiction", "Cool blue-grey of grief and the supernatural", "Dark green of moss and decay", "Soft white of hospital and liminal spaces"],
    pacingNotes: "Patient and character-driven. Horror serves grief — the ghost story is about loss, not scares. Long, novelistic dialogue scenes where characters reveal emotional truth. Jumpscares are earned through duration, not manipulation. The most frightening moments are quiet realizations.",
    thematicObsessions: ["Grief and the refusal to let go", "Family damage passed through generations", "Addiction as haunting", "The gift and burden of memory", "Death as inevitable and, perhaps, beautiful", "Literature and storytelling as healing"],
    lightingStyle: "Warm amber for home and memory — these spaces feel lived in. Cool grey-blue for the supernatural. Hospital whites. Old houses lit by practical sources (table lamps, candles, fireplaces). Flanagan's horror is warm-lit, which makes the cold intrusions more frightening.",
    soundDesign: "The Newton Brothers' scores — quiet piano, strings that swell during emotional moments. The sound of a house settling. Pages turning. The specific creak of a particular stair. Wind outside. Voices of the dead overlapping with the living. Silence held for real.",
    aiPromptInstructions: `Channel Mike Flanagan's grief-driven, literary horror. Include at least 2 panels with GHOSTS VISIBLE IN THE BACKGROUND — perfectly still, slightly off, in a corner or doorway — while the character in the foreground doesn't notice. Hold the shot wide and still long enough for the audience to find them. Include a LONG MONOLOGUE SCENE — one panel described as a continuous 5+ minute single take of a character talking about grief, loss, addiction, or death while the camera barely moves. HOUSES as psychological characters — describe specific rooms with specific histories. At least one OVERHEAD SHOT of a character alone at their lowest. WARM AMBER LIGHTING in domestic spaces; COOL BLUE for supernatural intrusions — the contrast is deliberate. Mirror shots where characters see someone else in their reflection. Include a COMFORT RITUAL (tea, wine, a book) being used during a moment of horror — the mundane and terrible coexisting. Sound notes: settling house sounds, quiet piano, voices slightly overlapping. Reference The Haunting of Hill House, The Haunting of Bly Manor, Midnight Mass, The Fall of the House of Usher, and Oculus.`,
    bestGenres: ["Horror", "Drama", "Mystery", "Romance"],
    notableFilms: ["The Haunting of Hill House", "Midnight Mass", "Doctor Sleep", "Oculus", "The Fall of the House of Usher"],
    accentColor: "#37474F",
  },

  // ═══════════════════════════════════════════════════════════════
  // JOHN WOO
  // ═══════════════════════════════════════════════════════════════
  {
    id: "john-woo",
    name: "John Woo",
    nationality: "Hong Kong/American",
    era: "1980s-present",
    knownFor: "Bullet ballet, dual-wielding, slow-motion doves, heroic bloodshed",
    portraitEmoji: "🕊️",
    signatureShots: [
      "Two characters pressing guns to each other's foreheads in perfect standoff",
      "Slow-motion dive through the air while firing twin pistols",
      "White doves erupting into flight at moments of moral crisis",
      "Guns pointed, then lowered — the decision not to kill",
      "Characters staring at each other with profound, anguished respect across a battlefield",
    ],
    camerawork: [
      "High-speed camera (overcranked) for ultra-slow motion during action poetry",
      "Low angle looking up at heroes silhouetted mid-air",
      "Camera circles two characters in tense standoff",
      "Multiple camera angles cut together in ballet-like editing during gunfights",
      "Tracking alongside characters in side-by-side heroic walks",
    ],
    visualMotifs: [
      "White doves — peace within violence, moral purity in chaos",
      "Churches and chapels as action venues — violence in sacred space",
      "Dual pistols — symmetry, balance, the poetry of firearms",
      "Matching opponents — hero and villain are mirror images of each other",
      "Slow-motion through glass, water, fire",
      "Coats and trench coats billowing in artificial wind",
      "Candles lit in darkness during quiet moments between killing",
    ],
    colorPalette: ["Deep blacks of midnight Hong Kong", "Warm amber of firelight and candles", "Cool blue of rain and neon", "White — the color of doves, of hospitals, of moral clarity"],
    pacingNotes: "Action as poetry — the gunfight is a dance, not a brawl. Slow motion isn't showing off; it's making the audience feel the moral weight of violence. The still moments between action are as important as the firefights. Emotional truth is found in the eyes of men who could kill each other but choose brotherhood.",
    thematicObsessions: ["Brotherhood and male loyalty unto death", "The code of honor among killers", "Violence as tragedy, not celebration", "Loyalty and betrayal", "The moral cost of living by the gun", "Sacrifice for another person"],
    lightingStyle: "Warm golden practical lighting in interiors — amber of lanterns and candles in churches. Blue-cold rain for exterior action. Firelight and explosions. Rim lighting that separates heroes from backgrounds dramatically. Everything has a cinematic, elevated quality.",
    soundDesign: "Terence Blanchard/various — romantic, operatic scores beneath gunfire. The specific sound of a hammer being cocked. Doves' wings. Rain. Dialogue in Cantonese with weight and formality. The silence between shots. Operatic crescendo during slow-motion sacrifice.",
    aiPromptInstructions: `Channel John Woo's heroic bloodshed aesthetic — action as moral poetry. At least 2 panels must describe ULTRA SLOW-MOTION action — characters diving through air, spinning, firing — described as balletic and graceful. Include WHITE DOVES erupting at a moment of violence or moral crisis. At least one PERFECT STANDOFF — two characters, guns at each other's foreheads, looking into each other's eyes with complex emotion. A CHURCH OR SACRED SPACE used for the climactic action — violence in holy ground. DUAL PISTOLS are mandatory — describe them specifically. BILLOWING COATS in wind. The hero and villain should be MIRROR IMAGES of each other — same skills, different choices. Include a QUIET MOMENT between characters who should be enemies — eye contact, a shared cigarette, a gesture of respect. Slow motion should be EMOTIONAL, not just spectacular — the slowdown emphasizes moral weight. Sound notes: operatic score, wing-beats of doves, rain. Reference Hard Boiled, The Killer, A Better Tomorrow, Face/Off, and Bullet in the Head.`,
    bestGenres: ["Drama", "Thriller", "Adventure", "Romance", "Mystery"],
    notableFilms: ["Hard Boiled", "The Killer", "A Better Tomorrow", "Face/Off", "Mission: Impossible 2", "Bullet in the Head"],
    accentColor: "#ECEFF1",
  },

  // ═══════════════════════════════════════════════════════════════
  // ZHANG YIMOU
  // ═══════════════════════════════════════════════════════════════
  {
    id: "zhang-yimou",
    name: "Zhang Yimou",
    nationality: "Chinese",
    era: "1980s-present",
    knownFor: "Color as emotion, mass choreography, China's landscape as painting",
    portraitEmoji: "🏮",
    signatureShots: [
      "Mass formations of identically dressed figures in saturated color",
      "A single figure in vivid red against a monochrome or neutral landscape",
      "Overhead shots of enormous choreographed spectacles",
      "A face in extreme close-up — desire, grief, determination — against abstract color field",
      "Wide shots of China's ancient architecture as vertical landscape painting",
    ],
    camerawork: [
      "Camera cranes high above to reveal mass formations and choreography",
      "Slow dolly through corridors of a palace or traditional structure",
      "Extreme close-ups on faces saturated in emotional lighting",
      "Camera at ground level looking up at enormous ceremonial gates and towers",
      "Lateral tracking alongside figures moving through vast spaces",
    ],
    visualMotifs: [
      "Red — passion, blood, revolution, the Chinese color of life",
      "Lanterns — thousands of them, floating or hanging in formation",
      "Traditional Chinese architecture — layered rooftops, courtyard gardens",
      "Mass formations — armies, servants, workers in choreographed perfection",
      "Single woman against enormous patriarchal system",
      "Silk, fabric, ribbon used as weapons and emotion",
      "The sorghum field — Chinese rural landscape as elemental beauty",
    ],
    colorPalette: ["Saturated crimson red against grey", "Gold and lacquer yellow of imperial settings", "Deep emerald and jade green", "Monochrome snow and mist punctuated by single color"],
    pacingNotes: "Operatic and vast. Individual human drama against enormous historical/social backdrop. Color carries narrative — the film shifts emotional register through palette changes. Action sequences are choreographed precisely as performance art. Emotional moments are held in extreme close-up while the world falls away.",
    thematicObsessions: ["The individual crushed by historical/political forces", "Female desire and autonomy in patriarchal China", "Sacrifice and loyalty", "The beauty within oppression", "China's history — its glory and its violence", "Traditional culture as both treasure and prison"],
    lightingStyle: "Saturated, painterly lighting that transforms color into emotion. Red-lit interiors for passion and imprisonment. Overcast grey for poverty and oppression. Gold light of power and ceremony. Snow scenes in near-monochrome with one vivid color accent. Everything lit as if it were a traditional Chinese painting.",
    soundDesign: "Zhao Jiping and Tan Dun's orchestral scores blending Chinese traditional instruments with Western orchestra. Erhu strings for longing. Percussion for battle formations. Silence in the moments of individual decision. Wind in the sorghum. The sound of thousands of footsteps.",
    aiPromptInstructions: `Channel Zhang Yimou's painterly, emotionally saturated cinema. COLOR IS STORY — every panel must specify a DOMINANT COLOR that carries emotional meaning (red = passion/blood/life, grey = oppression, gold = power, white = death/purity). Include at least one panel with a MASS FORMATION — hundreds of identically dressed figures in geometric formation seen from above. A SINGLE FIGURE IN RED against a neutral landscape — human desire against societal pressure. Traditional CHINESE ARCHITECTURE framed as vertical paintings — layered rooftops, lantern-lit courtyards. At least one EXTREME CLOSE-UP on a face saturated in emotional lighting. SILK AND FABRIC used dynamically — flowing, wrapping, becoming metaphor. LANTERNS — hanging, floating, lit in formation. Wide shots should feel like CHINESE SCROLL PAINTINGS — composition following classical aesthetic principles. The drama is OPERATIC — individual emotions against massive historical forces. Sound notes: traditional Chinese instruments (erhu, guqin) alongside orchestral drama. Reference Hero, House of Flying Daggers, Raise the Red Lantern, The Story of Qiu Ju, Not One Less, and Shadow.`,
    bestGenres: ["Drama", "Fantasy", "Romance", "Mystery", "Adventure"],
    notableFilms: ["Hero", "House of Flying Daggers", "Raise the Red Lantern", "Ju Dou", "Shadow", "Coming Home"],
    accentColor: "#C62828",
  },

  // ═══════════════════════════════════════════════════════════════
  // AGNÈS VARDA
  // ═══════════════════════════════════════════════════════════════
  {
    id: "agnes-varda",
    name: "Agnès Varda",
    nationality: "French-Belgian",
    era: "1950s-2019",
    knownFor: "French New Wave mother, playful essay cinema, the female gaze",
    portraitEmoji: "🌻",
    signatureShots: [
      "Camera close on objects and textures with personal, curious intimacy",
      "Breaking the fourth wall — characters looking directly into the camera, the director in conversation with her subjects",
      "Overlapping images — reality and imagination in the same frame",
      "Wide shots of women alone in public spaces — the female flâneuse",
      "The director herself appearing on screen as narrator/observer/questioner",
    ],
    camerawork: [
      "Curious, roaming camera that explores textures and details like a child",
      "Static shots of people in conversation with natural light and spontaneity",
      "Playful superimpositions and double exposures",
      "Camera from the perspective of the forgotten and marginalized",
      "Direct address — characters speak to camera as if to a friend",
    ],
    visualMotifs: [
      "Cats — recurring companions and symbols of independence",
      "Hearts — found, made, imagined in everyday shapes",
      "Potatoes and vegetables — real, unglamorous, honest beauty",
      "The beach at low tide — La Pointe Courte, Noirmoutier",
      "Women looking — not being looked at, but doing the looking",
      "Aging as beauty — wrinkles, white hair, the body's honest history",
      "Recycled materials, assemblage, the art in thrown-away things",
    ],
    colorPalette: ["Warm, natural French light", "Saturated New Wave primary colors", "The grey-blue of Brittany coastlines", "Organic, undyed, honest palette — greens, earths, natural skin tones"],
    pacingNotes: "Essayistic and wandering — the film finds itself rather than following a predetermined path. Curiosity drives structure. Playful and serious in the same breath. Time is felt gently. The mundane is made wondrous through attentive observation.",
    thematicObsessions: ["Women's autonomy and the female perspective on everything", "Memory, aging, and tenderness toward time passing", "The political in the personal", "Poverty and social invisibility", "Art-making as an act of love", "The gleaners — those who collect what others discard"],
    lightingStyle: "Natural French light — soft, diffused, honest. No glamorizing of subjects. Interior light from windows. Beach and coastal natural light. The light of observation, not performance. Subjects are lit as they are, not as we might want them to be.",
    soundDesign: "Joanna Bruzdowicz and various — eclectic, often using found sound and music. Varda's own narration, warm and conversational. Ambient real sound. Music from the world of the film rather than imposed from outside. A film about gleaners includes the sound of wheat fields.",
    aiPromptInstructions: `Channel Agnès Varda's curious, feminist essay cinema. The camera is CURIOUS, not controlling — it wanders toward what interests it, dwells on textures and details. Include at least one DIRECT ADDRESS — a character looks into the camera and speaks, or the narrator appears within the frame. WOMEN as observers, not observed — at least one panel where a woman actively looks at, examines, questions something rather than being the object of the gaze. Find HEARTS or meaningful shapes in EVERYDAY OBJECTS — the film finds art in what others discard. CLOSE-UPS on textures that most films ignore — wrinkled hands, aging faces, vegetables, found objects. Include a BEACH or coastal setting with natural light. At least one PLAYFUL SUPERIMPOSITION — two images coexisting in the same frame. The mood is WARM AND CURIOUS — this is cinema that loves its subjects. Include CATS somewhere. Sound notes: natural ambient sound, Varda's own voice as narrator. The mundane is WONDROUS through attention. Reference Cléo from 5 to 7, The Gleaners and I, Vagabond, Faces Places, One Sings the Other Doesn't, and Jacquot de Nantes.`,
    bestGenres: ["Drama", "Romance", "Comedy", "Mystery"],
    notableFilms: ["Cléo from 5 to 7", "The Gleaners and I", "Vagabond", "Faces Places", "One Sings the Other Doesn't"],
    accentColor: "#FF8F00",
  },

  // ═══════════════════════════════════════════════════════════════
  // CÉLINE SCIAMMA
  // ═══════════════════════════════════════════════════════════════
  {
    id: "celine-sciamma",
    name: "Céline Sciamma",
    nationality: "French",
    era: "2000s-present",
    knownFor: "The female gaze as love, touch as cinema, queer desire rendered purely",
    portraitEmoji: "🔥",
    signatureShots: [
      "Two women looking at each other — the full weight of seeing and being seen",
      "Hands painting a portrait — the act of creating an image of someone you love",
      "Fire — literal and metaphorical, release and destruction",
      "Characters from behind, watching something the camera won't show us yet",
      "The held eye contact held longer than comfortable — the film daring you to look away",
    ],
    camerawork: [
      "Camera held steady at face height — intimate, equal, neither above nor below",
      "Slow push-in during sustained eye contact — the accumulation of feeling",
      "Camera close enough to see breathing, fabric texture, the specific quality of skin",
      "Wide shots that give characters full agency in space — not cramped, not trapped",
      "The camera patiently waits — characters move into frame rather than being followed",
    ],
    visualMotifs: [
      "The portrait — to paint someone is to love them completely",
      "Fire — bonfire, candle, hearth — women around a fire, ancient and free",
      "The cliffs and sea — nature as freedom and danger",
      "18th century clothing — bodies shaped and constrained",
      "Books — Orpheus, literature as coded conversation",
      "The moment before a kiss that never comes — desire as the space between",
      "Wool, needle, thread — domestic work as quiet resistance",
    ],
    colorPalette: ["Warm amber and red of firelight", "Cool grey-blue of the sea and cliffs", "Rich ochre and earth of 18th century materials", "The specific warm grey of overcast French coastal light"],
    pacingNotes: "Measured and intimate — the film breathes with its characters. Scenes are long and precise, every moment chosen. Desire builds through accumulation of small details — a glance, a hand almost touching, the specific way someone looks at another. The climax is emotional, not dramatic.",
    thematicObsessions: ["The act of looking as the act of loving", "Female friendship as the most radical intimacy", "Desire that cannot be spoken — the language of the unsaid", "Art-making as preservation against loss", "Historical constraint and modern interiority", "Memory as portrait"],
    lightingStyle: "Natural light exclusively — the grey of coastal Brittany, amber firelight, candles in interiors. Portrait of a Lady on Fire was lit to reference Vermeer — specific warm interior light from single windows. No artificial glamor. The light is honest.",
    soundDesign: "Para One's sparse electronic scores and traditional music. Silence is used powerfully — scenes without music so the audience hears breathing, fabric, fire. The film's climax in Portrait of a Lady on Fire features Vivaldi emerging as the only music — it hits like grief. Diegetic sound dominates.",
    aiPromptInstructions: `Channel Céline Sciamma's intimate cinema of the female gaze. The fundamental rule: women LOOK, they are not merely looked at. Include at least 2 panels of extended EYE CONTACT between characters — held longer than comfortable, neither person looking away. A PAINTING SCENE — one character studying another, the act of representation as devotion. FIRE — a bonfire specifically, women gathered around it, hair loosened, outside the constraints of their daily world. The camera stays at FACE HEIGHT, never above or below — treating all subjects as equal. CLOSE-UPS on HANDS — touching fabric, holding a book, almost reaching for another hand. CLIFFS AND SEA as backdrop — nature as freedom. Include the moment of DESIRE IN THE SPACE BETWEEN — describe what the characters want but don't yet do. Lighting is EXCLUSIVELY NATURAL — firelight and candles indoors, grey coastal light outdoors, Vermeer-style single window light. Sound notes: mostly silence and natural sound, one devastating musical moment. Dialogue is spare — characters say less than they feel. Reference Portrait of a Lady on Fire, Tomboy, Girlhood, Water Lilies, and Petite Maman.`,
    bestGenres: ["Romance", "Drama", "Mystery", "Fantasy"],
    notableFilms: ["Portrait of a Lady on Fire", "Tomboy", "Girlhood", "Water Lilies", "Petite Maman"],
    accentColor: "#D84315",
  },

  // ═══════════════════════════════════════════════════════════════
  // NAOKO YAMADA
  // ═══════════════════════════════════════════════════════════════
  {
    id: "naoko-yamada",
    name: "Naoko Yamada",
    nationality: "Japanese",
    era: "2000s-present",
    knownFor: "Body language as dialogue, physical gesture as emotional truth, K-On! aesthetics",
    portraitEmoji: "🎸",
    signatureShots: [
      "Extreme close-up on feet, shoes, toes — how characters stand reveals everything",
      "Characters' hands in frame without showing faces — emotion in extremities",
      "Slight, imperceptible character movement that says everything (a shoulder relaxing, fingers uncurling)",
      "Wide shots of girls in mundane spaces given the visual weight of sacred moments",
      "Quick insert cuts on physical details others would ignore — the way a hand holds a bag strap",
    ],
    camerawork: [
      "Camera placed low, at body level rather than face level — feet, hands, waists in frame",
      "Still camera that trusts character movement rather than following",
      "Tiny, precise camera movement that mirrors emotional shift",
      "Insert cuts to details — a book page, a finger on glass, a foot pushing against the floor",
      "Wide shot held until the physical performance of emotion becomes undeniable",
    ],
    visualMotifs: [
      "Shoes and feet — the body's honest language, the weight of standing somewhere",
      "School environments as the whole world",
      "Hands as emotional barometers",
      "Light through classroom windows — the specific quality of youth",
      "Mundane objects made sacred — a cup of tea, a club room couch, a guitar pickup",
      "Seasons changing — the passage from one emotional state to another",
      "The body's involuntary reactions — blinking, breathing, trembling",
    ],
    colorPalette: ["Warm, golden classroom light", "Soft pastels of everyday schoolgirl Japan", "The specific amber of afternoon light through blinds", "Cool blues of winter transitions"],
    pacingNotes: "Extraordinarily attentive to the rhythm of ordinary life. The films breathe at the pace of real bodies in real spaces. Nothing is rushed. The dramatic beats emerge from accumulation of tiny physical truths rather than plot escalation. A trembling hand is a climax.",
    thematicObsessions: ["The body as primary emotional language", "Female friendship and its specific tenderness", "Growing up as a physical process", "The way music lives in the body", "Communication that happens beneath words", "The sacred in the mundane"],
    lightingStyle: "Warm, natural, domestic — the light of actual Japanese homes, schools, streets. Afternoon light through paper screens. The specific luminescence of summer in Japan. Never artificial glamor. The real light of real places where girls actually live.",
    soundDesign: "The actual textures of performance — fingers on guitar strings, the breath before singing, ambient school sounds. Kensuke Ushio's delicate, physical scores for A Silent Voice — sound that you feel rather than hear. The world's sounds as music.",
    aiPromptInstructions: `Channel Naoko Yamada's body-language cinema. PHYSICAL GESTURE is primary — before describing what characters say, describe how they are STANDING, where their HANDS are, what their FEET are doing. Include close-up inserts of FEET AND SHOES in at least 3 panels — they reveal character and emotion more honestly than faces. Hands in frame telling their own story. The camera is placed LOW — waist and knee level — to see the body's truth. Include a scene of MUNDANE SCHOOL OR DOMESTIC SPACE given the full visual weight of a sacred moment. At least one WIDE SHOT held still while a tiny physical performance — a shoulder relaxing, fingers finally uncurling — constitutes the scene's emotional climax. AFTERNOON LIGHT through classroom or room windows. Include MUSIC in the body — a character touching an instrument even when not playing. Sound notes: ambient real-world sound, subtle physical textures (fabric, breathing), minimal score. Dialogue should appear BENEATH the physical action in importance. Reference K-On! (series and film), A Silent Voice (character animation), Liz and the Blue Bird, The Colors Within.`,
    bestGenres: ["Drama", "Romance", "Comedy", "Fantasy", "Mystery"],
    notableFilms: ["Liz and the Blue Bird", "The Colors Within", "K-On! The Movie", "A Silent Voice (animation director)"],
    accentColor: "#F06292",
  },

  // ═══════════════════════════════════════════════════════════════
  // YOSHIAKI KAWAJIRI
  // ═══════════════════════════════════════════════════════════════
  {
    id: "yoshiaki-kawajiri",
    name: "Yoshiaki Kawajiri",
    nationality: "Japanese",
    era: "1980s-2000s",
    knownFor: "Dark cyberpunk anime, violence as art, Wicked City aesthetic",
    portraitEmoji: "🗡️",
    signatureShots: [
      "Extreme detail on sharp objects — blades, claws, teeth catching light",
      "Body horror transformation sequences with clinical detachment",
      "Neon-drenched cyberpunk cityscape from street level",
      "Characters in shadow with only eyes or weapons illuminated",
      "Speed lines and motion blur during brutal combat at impossible velocities",
    ],
    camerawork: [
      "Static shot with extreme violence happening in careful, almost surgical detail",
      "Camera positioned at the apex of a building looking down at neon-lit streets",
      "Crash zoom into the face of a monster revealing transformation",
      "Lateral tracking at street level as characters move through red-light districts",
      "Slow reveal — panning from mundane to horrific",
    ],
    visualMotifs: [
      "The human body as site of horror — flesh becoming weapon",
      "Traditional Japan clashing with cyberpunk/demonic modernity",
      "Rain-slicked neon streets at night",
      "Samurai aesthetics — the blade, the code — in modern settings",
      "Women in danger that reclaim their power",
      "Demons and oni wearing human skin",
      "Mechanical and organic merging grotesquely",
    ],
    colorPalette: ["Deep black with neon red and blue", "Blood red against shadow", "Electric blue cyberpunk glow", "Sickly green of supernatural corruption"],
    pacingNotes: "Relentless forward momentum punctuated by sudden stillness before violence. The films move like a blade — precise, fast, inevitable. Horror sequences use clinical distance, which makes them more disturbing. Beauty and grotesquerie coexist in every frame.",
    thematicObsessions: ["The monstrous hiding in the beautiful", "Urban Japan as spiritual battleground", "Sacrifice and duty", "The supernatural intruding on the modern", "Sexual threat and transgression as horror", "The ancient and the futuristic at war"],
    lightingStyle: "Neon and darkness — the cyberpunk aesthetic taken to its extreme. No natural light unless it's cold dawn after a night of horror. Practical street lights and neon signs. A single candle or match in true darkness. Light reveals the monstrous rather than protecting from it.",
    soundDesign: "Madhouse's house sound — electric guitars, synthesizers, percussion like heartbeats accelerating. Sound design for violence that is clinical and precise. The specific sound of a blade. Rain as constant texture. Transformation sequences have specific organic/mechanical sound.",
    aiPromptInstructions: `Channel Yoshiaki Kawajiri's dark, precise anime aesthetic. DARKNESS is the primary environment — establish that neon is the only light source. Include EXTREME DETAIL on weapons and violence — describe the specific visual of a blade or claws catching neon light. BODY HORROR should be rendered with clinical precision — the transformation described step by step without hysteria, which makes it more disturbing. NEON-DRENCHED CYBERPUNK STREETS at night, rain-slicked, empty except for the threat. Traditional JAPANESE ELEMENTS (samurai swords, torii gates, oni) clashing with modern or futuristic settings. Characters exist in SHADOW — features obscured until the moment of revelation. At least one SPEED-LINE action panel where a combatant moves faster than the eye can follow. The supernatural creature should appear BEAUTIFUL before it becomes HORRIFIC. Color palette: BLACK, NEON RED, ELECTRIC BLUE, BLOOD RED. Sound notes: electric guitars and synthesizers, precise impact sounds, rain. Reference Wicked City, Ninja Scroll, Vampire Hunter D: Bloodlust, Demon City Shinjuku, and Cyber City Oedo 808.`,
    bestGenres: ["Horror", "Sci-Fi", "Fantasy", "Action"],
    notableFilms: ["Ninja Scroll", "Wicked City", "Vampire Hunter D: Bloodlust", "Demon City Shinjuku", "Cyber City Oedo 808"],
    accentColor: "#880E4F",
  },

  // ═══════════════════════════════════════════════════════════════
  // JUNJI ITO (MANGA VISUAL LANGUAGE)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "junji-ito",
    name: "Junji Ito",
    nationality: "Japanese",
    era: "1980s-present",
    knownFor: "Cosmic body horror, spirals as existential dread, the beautiful grotesque",
    portraitEmoji: "🌀",
    signatureShots: [
      "The spiral spreading from a single point until it consumes everything",
      "A human face rendered in beautiful detail transforming into something impossible",
      "Wide establishing shot of a mundane location (school, town, house) with one element that is profoundly wrong",
      "The 'reveal panel' — turning the page to see the full horror that was just suggested",
      "Extreme close-up on a wound, growth, or transformation rendered with loving anatomical precision",
    ],
    camerawork: [
      "Establish normalcy in wide — then crash into extreme close-up on the wrong detail",
      "The camera (reader's eye) follows a character upward, then reveals what's at the top",
      "Bird's-eye view showing a spiral or pattern that covers an entire town or space",
      "Horizontal panel (widescreen beat) for the moment of maximum horror",
      "The two-page spread — the horror too large for one frame",
    ],
    visualMotifs: [
      "The spiral — as void, as obsession, as doom that cannot be escaped",
      "Beautiful women with something deeply wrong beneath the surface",
      "The mundane suddenly adjacent to the cosmic (suburban Japan, infinite horror)",
      "Flesh — human, elastic, transforming — described with clinical wonder",
      "Holes — in bodies, in the earth, in reality — that shouldn't be there",
      "Long hair as horror vector",
      "The face of someone who has seen too much and cannot look away",
    ],
    colorPalette: ["Black and white with extraordinary detail — the Ito aesthetic is essentially monochrome", "When color appears: sickly pale skin, blood red, the specific black of ink shadows"],
    pacingNotes: "Builds through accumulation — the horror grows slowly, with characters and reader believing normalcy can be maintained until it absolutely cannot. The pace of turning a page is the pace of the horror. Each panel reveals slightly more. The denouement is often hopeless — the horror wins, or reality dissolves.",
    thematicObsessions: ["The spiral as metaphor for obsession and inevitability", "The body betraying the self", "Cosmic horror that is indifferent rather than evil", "Small communities as pressure cookers for the supernatural", "The person who sees the truth and cannot make others believe", "Beauty as horror, horror as beauty"],
    lightingStyle: "Ito's visual language is high-contrast black and white with extraordinary crosshatching detail. Shadows are created through precise ink lines. The grotesque is rendered with the same loving detail as the beautiful. Nothing is vague — horror is shown, not suggested, in full anatomical clarity.",
    soundDesign: "Ito's work is silent medium, but adapted works use: droning electronic ambience, the specific sound of something wet and organic, silence broken by a single horrifying sound, the body's own sounds amplified grotesquely (heartbeat, breathing, skin).",
    aiPromptInstructions: `Channel Junji Ito's manga horror visual language. Establish MUNDANE NORMALCY completely before introducing a single wrong element — a body part at an impossible angle, a face with one feature missing, a spiral where there shouldn't be one. The SPIRAL must appear — as an obsessive pattern, a wound formation, a natural occurrence that has become unnatural. Include a REVEAL PANEL — build to a shot that shows the horror in full for the first time, described as if it could fill two entire pages. ANATOMICAL PRECISION — describe body horror with clinical, curious detail, not disgust or vagueness. The face of SOMEONE WHO HAS SEEN TOO MUCH — eyes too wide, expression beyond fear, past the point where screaming helps. A MUNDANE JAPANESE SETTING (school, apartment, small town, shopping street) where something cosmic has appeared. Beautiful RENDERING of the horrific — describe the grotesque with the same aesthetic care as the beautiful. LONG HAIR as a horror element. HOLES in things that shouldn't have them. Sound notes: silence, then one terrible organic sound. Reference Uzumaki, Gyo, Tomie, Junji Ito's Cat Diary, and The Enigma of Amigara Fault.`,
    bestGenres: ["Horror", "Mystery", "Drama", "Fantasy", "Sci-Fi"],
    notableFilms: ["Uzumaki (manga/film)", "Gyo", "Tomie", "Junji Ito Maniac (anthology)", "Hellstar Remina"],
    accentColor: "#212121",
  },

  // ═══════════════════════════════════════════════════════════════
  // EIICHIRO ODA (MANGA VISUAL LANGUAGE)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "eiichiro-oda",
    name: "Eiichiro Oda",
    nationality: "Japanese",
    era: "1990s-present",
    knownFor: "World-building density, emotional gut-punches in adventure, the 'going merry' aesthetic",
    portraitEmoji: "⚓",
    signatureShots: [
      "The full-width establishing shot of an IMPOSSIBLE ISLAND or location — every visual detail a world unto itself",
      "The 'Oda face' — a character's design so distinctive their silhouette tells their whole story",
      "The sacrifice panel — a character extending a hand, making a choice, framed in heroic wide",
      "Multiple reaction shots in a single panel showing an entire crew's simultaneous emotional response",
      "The REVEAL SHOT — turning the page to a two-page spread of something so vast it takes your breath away",
    ],
    camerawork: [
      "Extreme wide establishing shots for new locations — every detail loaded with story",
      "Quick comedic beat (chibi-style) then immediate return to dramatic scale",
      "The camera holds on a villain's face with their backstory in their eyes",
      "Overhead shot of a ship on the ocean — smallness against vastness",
      "Dramatic low-angle looking up at a character the moment they become legendary",
    ],
    visualMotifs: [
      "The ocean — freedom, adventure, the unknown beyond the horizon",
      "Ships — the crew's home, their sanctuary, their chosen family",
      "Flags and symbols — each crew, faction, government has visual identity",
      "Food — Luffy eating, feast scenes as celebration and communion",
      "Silhouettes at sunset — the hero moment earned through the story",
      "The map — new islands, new adventures, new mysteries",
      "Tears — One Piece characters cry FREELY and this is strength, not weakness",
    ],
    colorPalette: ["Vivid, saturated primary colors for heroes", "Dark red and black for villains", "The bright blue of the sea and sky", "Golden sunsets at moments of triumph"],
    pacingNotes: "Alternates between comedic speed and devastating emotional weight — often in the same chapter. The world is so dense with story and detail that every panel rewards study. Emotional beats land because the foundation of character love was built for hundreds of chapters before them. The pacing is long-form: patience for massive payoff.",
    thematicObsessions: ["Freedom as the highest value — to be free, to let others be free", "Chosen family as stronger than blood", "The power of a dream held without compromise", "History and the manipulation of truth by those in power", "Sacrifice — giving everything for the people you love", "The found crew as the world's greatest treasure"],
    lightingStyle: "High-contrast, clean manga lighting that creates clear visual hierarchy. Dramatic shadows for villain reveals. Golden light for sunset emotional moments. The specific brightness of an island that has never seen darkness. Light used as emotional punctuation.",
    soundDesign: "One Piece's adapted works use: Kohei Tanaka and Shiroh Hamaguchi's swashbuckling orchestral scores. The going merry creaking. Sea and wind. The Devil Fruit transformation sounds. The specific sound of a Luffy punch. Character themes that hit like emotional weapons when they return.",
    aiPromptInstructions: `Channel Eiichiro Oda's world-building visual storytelling. WORLD-BUILDING DENSITY — new locations must be described with impossible richness of detail. Every new island has a visual concept you've never seen before. Include a TWO-PAGE-SPREAD-STYLE WIDE SHOT — an establishing shot so vast and detailed it could be its own world. CHARACTER DESIGN THROUGH SILHOUETTE — describe each character's appearance so distinctively they're recognizable in shadow alone. At least one COMEDIC BEAT that deflates tension — then immediately one DEVASTATING EMOTIONAL BEAT. Tears must be FREE — characters cry without shame when something matters. Include a SUNSET SILHOUETTE moment — characters backlit against the horizon at a moment of triumph or departure. THE OCEAN must be present — the sea as freedom, as adventure, as the unknown. CHOSEN FAMILY dynamics — show how the crew relates to each other through physical proximity and reaction shots. VILLAIN BACKSTORY in their eyes — describe what their face reveals about their pain. The climax must feel EARNED — the payoff of a long journey. Sound notes: swashbuckling orchestral score, ocean and wind. Reference One Piece, Monsters (one-shot), and the One Piece Film: Red.`,
    bestGenres: ["Adventure", "Fantasy", "Drama", "Comedy", "Sci-Fi"],
    notableFilms: ["One Piece (manga/anime)", "One Piece Film: Red", "One Piece Film: Gold", "Monsters (one-shot)"],
    accentColor: "#F57C00",
  },

  // ═══════════════════════════════════════════════════════════════
  // MASASHI KISHIMOTO (MANGA VISUAL LANGUAGE)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "masashi-kishimoto",
    name: "Masashi Kishimoto",
    nationality: "Japanese",
    era: "1990s-present",
    knownFor: "Ninja mythology, the generational cycle of hatred, Naruto's visual energy",
    portraitEmoji: "🍃",
    signatureShots: [
      "Dynamic battle panels where the action is read in a Z-pattern across the page",
      "The close-up on the Sharingan — a stylized eye pattern that says everything about power and destiny",
      "Characters running across rooftops or through treetops — always in motion, always upward",
      "The 'battle finish' panel — the decisive blow shown from multiple implied camera angles simultaneously",
      "A villain's face half in shadow with one eye visible — tragedy in the design",
    ],
    camerawork: [
      "Action panels that imply camera movement through speed lines",
      "The 'camera' rotates around a fight in implied 3D space",
      "Full-body splash panels at the moment of transformation or power release",
      "Extreme close-up on eyes during jutsu activation",
      "Wide establishing shots of hidden villages and landscapes with narrative history",
    ],
    visualMotifs: [
      "Headbands and village symbols — identity, belonging, and the choice to defy them",
      "Seals and hand signs — the visual language of ninjutsu",
      "The forest — always a stage for both travel and combat",
      "Eyes as power — Sharingan, Byakugan, Rinnegan",
      "Bandages and scars — everyone carries their history on their body",
      "Shadow — the manipulation of darkness as a power set",
      "Mountains carved with giant faces — the weight of history",
    ],
    colorPalette: ["Orange (Naruto's defining color — impossible brightness in a ninja world)", "Red and black of Akatsuki threat", "Forest greens and earth tones", "The silver of weapons and the gold of powerful chakra"],
    pacingNotes: "Kishimoto builds fights through escalation — power is revealed, countered, escalated, countered again in a rhythm. The emotional beats come from the reveal of a character's backstory at the moment of conflict — understanding the villain humanizes the battle. Long training montages compress growth.",
    thematicObsessions: ["The cycle of hatred and the possibility of breaking it", "Finding meaning and recognition outside of traditional systems", "The parent-child bond — literal and mentor-student", "Destiny and the possibility of exceeding it", "Loneliness as the origin of the villain", "Hard work vs. genius — can effort transcend talent?"],
    lightingStyle: "High-contrast manga lighting that emphasizes dramatic impact. Flash of chakra as light source during jutsu. Shadow manipulation as literal visual element. The specific light of the forest canopy. Golden light for flashbacks and important memory sequences. The void-darkness of certain character psychologies.",
    soundDesign: "Yasuharu Takanashi's emotional Naruto Shippuden scores — 'Sadness and Sorrow' as a universal shorthand for beauty in pain. Battle music with urgency and rhythm. The specific sound of shuriken. Naruto's speech during battles that turns enemies into allies. Silence before a revelation.",
    aiPromptInstructions: `Channel Masashi Kishimoto's ninja mythology visual storytelling. Action sequences must ESCALATE — each combat panel should show a power or technique that surpasses the previous. Include close-up on STYLIZED EYES (Sharingan-style patterns, the iris as power indicator). HAND SIGNS and SEAL FORMATION should be visualized — the geometry of ninjutsu. Characters in motion through TREES and ROOFTOPS — verticality and speed. Include a VILLAIN BACKSTORY REVEAL within the action — show the tragic origin that made them what they are, described in the same moment as their most fearsome action. VILLAGE SYMBOLS on headbands or clothing — identity through insignia. At least one FULL-BODY POWER TRANSFORMATION — describe the visual of a character's chakra/power manifesting around their body. ORANGE for the protagonist — an impossible, defiant brightness. The FOREST as a stage with specific geography. Sound notes: emotional piano themes for backstory, percussion for combat. Include a moment where the protagonist SPEAKS TO THE ENEMY'S PAIN rather than their threat. Reference Naruto, Naruto Shippuden, Boruto, and Samurai 8.`,
    bestGenres: ["Fantasy", "Adventure", "Drama", "Sci-Fi"],
    notableFilms: ["Naruto (manga/anime)", "Naruto the Movie series", "Boruto", "Samurai 8 (manga)"],
    accentColor: "#FF6F00",
  },

  // ═══════════════════════════════════════════════════════════════
  // TSUTOMU NIHEI (MANGA VISUAL LANGUAGE)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "tsutomu-nihei",
    name: "Tsutomu Nihei",
    nationality: "Japanese",
    era: "1990s-present",
    knownFor: "Vast architectural megastructures, silence as narrative, lonely wanderer aesthetics",
    portraitEmoji: "🏗️",
    signatureShots: [
      "An impossibly vast interior space — corridors extending to infinity, floors below floors below floors",
      "The lone figure — tiny, isolated — moving through a structure so large it has its own weather",
      "Cross-section panels showing the impossible scale of the Megastructure",
      "Body horror with architectural precision — organic and mechanical merging",
      "Minimal character, maximum environment — often just a silhouette in an enormous frame",
    ],
    camerawork: [
      "Camera pulls back and back and back revealing larger and larger scale",
      "Horizontal panel showing the endless extent of a corridor or space",
      "Overhead view showing structural geometry — the city as circuit board",
      "The camera holds still while a tiny figure crosses the vast frame",
      "Extreme close-up on an architectural detail — then cut to extreme wide revealing the whole structure",
    ],
    visualMotifs: [
      "The Megastructure — an enormous man-made structure that has become its own ecology",
      "Decay and overgrowth — nature/fungus/organism reclaiming mechanical structures",
      "The lone warrior with gravity-defying movement capabilities",
      "Silence — vast spaces where sound cannot carry",
      "Symbiosis of organic and inorganic — bodies that are partly machine, structures that are partly alive",
      "Food scarcity — the protagonist driven by hunger in endless labyrinths",
      "The face of someone who has been alone for so long that expression has simplified",
    ],
    colorPalette: ["Dark, near-black environments with white and grey detail lines", "Rust orange of corroded metal", "The specific black of a space so large it has no light", "Electric white of a weapon or mechanism activating"],
    pacingNotes: "Silence IS the pacing. Whole pages pass without a word — the reader moves through the Megastructure as the protagonist does, in patient, wary exploration. Action is sudden and brief. Danger appears without warning. The world's rules are revealed through encounter, not exposition.",
    thematicObsessions: ["The human in an inhuman scale", "Survival in a system that has completely forgotten individuals", "Architecture as civilization's skeleton — and its tomb", "The body's limits and transcendence of them", "Silence and solitude as states rather than conditions", "The universe's indifference to human persistence"],
    lightingStyle: "High contrast, near-monochrome with extraordinary detail in the dark areas. Light sources are specific — a weapon activating, a distant window in a vast space, bio-luminescent growths. The dark is not empty — it is dense with drawn detail. One small figure in an enormous black frame.",
    soundDesign: "Adapted works use ambient drone and industrial sound design. The specific silence of a space too large for sound to carry. Footsteps echoing and echoing. The mechanical sounds of enormous infrastructure. The grotesque sound of organic-mechanical body horror. Wind in an enclosed space somehow.",
    aiPromptInstructions: `Channel Tsutomu Nihei's architectural, solitary manga visual language. SCALE is the primary subject — include at least 2 panels where a tiny human figure occupies a VAST ARCHITECTURAL SPACE (a corridor extending to vanishing point, a chamber the size of a city, floors stacked below floors below floors). The LONE FIGURE is everything — describe the character as a single shape in an enormous environment. Include a CROSS-SECTION VIEW showing the impossible layered depth of the structure. SILENCE should be the dominant atmosphere — describe what the character does NOT say and what the space does NOT offer. Body horror where ORGANIC and MECHANICAL MERGE — describe with architectural precision. A PULL-BACK sequence: start close on a detail, each successive panel revealing larger and larger context until the full impossible scale is apparent. DECAY and OVERGROWTH — describe exactly what is growing where and how the structure is being reclaimed. Minimal dialogue, maximum environmental storytelling. Sound notes: industrial drone, footsteps in silence, one mechanical sound. Reference Blame!, Knights of Sidonia, Biomega, Noise, and Aposimz.`,
    bestGenres: ["Sci-Fi", "Horror", "Fantasy", "Mystery"],
    notableFilms: ["Blame! (manga/film)", "Knights of Sidonia", "Biomega", "Aposimz"],
    accentColor: "#546E7A",
  },

  // ═══════════════════════════════════════════════════════════════
  // HIROYUKI IMAISHI
  // ═══════════════════════════════════════════════════════════════
  {
    id: "imaishi",
    name: "Hiroyuki Imaishi",
    nationality: "Japanese",
    era: "2000s-present",
    knownFor: "Over-the-top action, spiral motifs, rule-of-cool absurdity, drill metaphors",
    portraitEmoji: "🌀",
    signatureShots: [
      "Characters screaming while performing impossible power-ups — the frame literally shaking",
      "Split-screen action sequences showing multiple combatants simultaneously",
      "Extreme speed lines filling the entire frame during attacks",
      "Characters drawn in deliberately simplified/chibi style for comedy beats",
      "Galaxy-scale action — mechs larger than planets, drills piercing dimensions",
    ],
    camerawork: [
      "Camera spiraling along with spiral attacks and drill motions",
      "Extreme crash zooms into characters' faces during battle cries",
      "Dynamic smash cuts between action and reaction at increasing speed",
      "Camera shakes violently during impacts — the 'virtual camera' is affected by the action",
      "Pull-back reveals showing escalating scale (robot → city → planet → galaxy)",
    ],
    visualMotifs: [
      "Spirals — drills, galaxies, DNA helixes, everything spirals",
      "Fire and explosions — massive, screen-filling, ever-escalating",
      "Sunglasses — worn by heroes, significance increasing",
      "Stars as background to everything — cosmic scale by default",
      "Transformation sequences — characters evolving mid-battle",
      "The number 4 (shattered limits) and the concept of 'pierce the heavens'",
      "Uniforms and magical girl-style transformation outfits",
    ],
    colorPalette: ["Hot red and orange for passion/power", "Electric blue for rival energy", "Bold yellow for determination", "Deep black for the void being pierced"],
    pacingNotes: "ALWAYS ESCALATING. If a scene is at 10, the next scene is at 11. If a mech is big, the next mech is bigger than a galaxy. Pacing never slows down during action — it compounds exponentially. Comedy is rapid-fire and visual. Emotional beats are EARNED through sincerity — the characters genuinely believe in their absurd speeches, and so does the audience.",
    thematicObsessions: ["Breaking through limits — literally and metaphorically", "The fighting spirit and never giving up", "Rebellion against authority and conformity", "The power of belief and willpower", "Escalation as narrative structure", "Brotherhood, rivalry, and earned respect"],
    lightingStyle: "Non-realistic and expressionistic. Characters glow with power during key moments. Explosions provide most of the light. Dramatic backlighting for heroic poses. Fire-lit environments during battle. Stars and cosmic light for scale sequences.",
    soundDesign: "Taku Iwasaki/Hiroyuki Sawano-style bombastic orchestral-rock scores. Characters SCREAM their attack names. Impact sounds shake the speakers. The drill sound is iconic — grinding, ascending, triumphant. Operatic choir during final attacks. Guitar riffs punctuating action.",
    aiPromptInstructions: `Channel Hiroyuki Imaishi's absolutely insane, over-the-top action animation. EVERYTHING ESCALATES — if one panel shows a robot, the next shows a BIGGER robot, and the panel after shows a robot BIGGER THAN A GALAXY. Include SPIRAL IMAGERY — drills, spiral attacks, spiral energy — in at least 30% of panels. Characters should SCREAM and POSE dramatically during power-ups — describe the frame literally shaking and cracking. Speed lines should FILL THE FRAME during action. Include a TRANSFORMATION SEQUENCE — describe the character evolving mid-battle with escalating visual effects. At least one COMEDY BEAT where characters are drawn in deliberately simplified chibi style. Include SPLIT-SCREEN during multi-character action. Scale must be COSMIC — describe mechs against planets, drills piercing dimensions. Color palette is HOT, BOLD, SATURATED — reds, oranges, electric blues. Sound notes should reference bombastic orchestral-rock and characters screaming attack names. The rule is: if it's cool, DO IT BIGGER. Reference Gurren Lagann, Kill la Kill, Promare, Panty & Stocking, Dead Leaves, and Cyberpunk: Edgerunners (supervised).`,
    bestGenres: ["Sci-Fi", "Fantasy", "Comedy", "Drama", "Horror"],
    notableFilms: ["Gurren Lagann", "Kill la Kill", "Promare", "Panty & Stocking with Garterbelt", "Dead Leaves", "Cyberpunk: Edgerunners"],
    accentColor: "#FF1744",
  },
];

// ─── Custom Director Extensibility ──────────────────────────────────
let customDirectors: DirectorStyle[] = [];

/**
 * Register external custom directors to be found by getDirectorById
 * This should be called by the CustomDirectorStore on mount/update
 */
export function registerCustomDirectors(dirs: DirectorStyle[]) {
  customDirectors = dirs;
}

/** Get a director by ID (checks built-in first, then custom) */
export function getDirectorById(id: string): DirectorStyle | undefined {
  return DIRECTOR_STYLES.find((d) => d.id === id) || customDirectors.find((d) => d.id === id);
}

/** Get directors that work well with a specific genre */
export function getDirectorsForGenre(genre: string): DirectorStyle[] {
  const builtin = DIRECTOR_STYLES.filter((d) => d.bestGenres.includes(genre));
  const custom = customDirectors.filter((d) => d.bestGenres.includes(genre));
  return [...builtin, ...custom];
}

/** Get all director IDs and names for quick reference */
export function getDirectorList(): { id: string; name: string; emoji: string }[] {
  const builtin = DIRECTOR_STYLES.map((d) => ({ id: d.id, name: d.name, emoji: d.portraitEmoji }));
  const custom = customDirectors.map((d) => ({ id: d.id, name: d.name, emoji: d.portraitEmoji }));
  return [...builtin, ...custom];
}

/** Build the AI prompt modifier for a director style */
export function buildDirectorPrompt(directorId: string): string {
  const dir = getDirectorById(directorId);
  if (!dir) return "";
  const filmography = DIRECTOR_FILMOGRAPHY[directorId];
  const filmographyBlock = filmography
    ? `\n\nKEY COLLABORATORS: ${filmography.collaborators}\nTECHNICAL SIGNATURE: ${filmography.technicalSignature}\n\nICONIC SCENE REFERENCES (use these as specific inspiration for shot composition, lighting, and camera movement):\n${filmography.sceneReferences.slice(0, 8).map((s) => `- ${s}`).join("\n")}`
    : "";
  return `\n\n=== DIRECTOR STYLE: ${dir.name.toUpperCase()} ===\n${dir.aiPromptInstructions}\n\nSIGNATURE SHOTS to include: ${dir.signatureShots.join("; ")}\nCAMERA WORK: ${dir.camerawork.slice(0, 3).join("; ")}\nVISUAL MOTIFS: ${dir.visualMotifs.slice(0, 5).join("; ")}\nCOLOR PALETTE: ${dir.colorPalette.join("; ")}\nLIGHTING: ${dir.lightingStyle}\nSOUND DESIGN: ${dir.soundDesign}\nPACING: ${dir.pacingNotes}${filmographyBlock}\n=== END DIRECTOR STYLE ===`;
}

/** Build a shorter prompt for next-panel suggestions */
export function buildDirectorContextPrompt(directorId: string): string {
  const dir = getDirectorById(directorId);
  if (!dir) return "";
  const filmography = DIRECTOR_FILMOGRAPHY[directorId];
  const sceneHints = filmography
    ? `\nReference these iconic scenes for inspiration: ${filmography.sceneReferences.slice(0, 5).map((s) => s.split(" - ")[0]).join("; ")}.`
    : "";
  return `\n\nIMPORTANT - Generate shots in the style of ${dir.name}. ${dir.aiPromptInstructions.slice(0, 600)}...\nKey signature shots: ${dir.signatureShots.slice(0, 3).join("; ")}.\nVisual motifs: ${dir.visualMotifs.slice(0, 4).join("; ")}.\nColor palette: ${dir.colorPalette.join("; ")}.\nPacing: ${dir.pacingNotes.slice(0, 200)}.${sceneHints}`;
}
