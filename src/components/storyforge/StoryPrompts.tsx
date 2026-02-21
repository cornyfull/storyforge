// ─── AI Art Generation Prompts for Story Library ─────────────────────────────
// Midjourney (MJ): Uses --ar, --v 6.1, --style raw parameters
// Nano Banana Pro (NB Pro): Uses ICS method (Image/Content/Style) format
//   optimized for Gemini 3 Pro Image — clear, explicit, literal instruction-following
//   prompts with structured descriptions of subject, environment, style, and lighting.

export interface StoryArtPrompts {
  mjPrompt: string;
  nbProPrompt: string;
}

export const STORY_PROMPTS: Record<string, StoryArtPrompts> = {
  // ═══════════════════════════════════════════════════════════════════════════
  // PSYCHOLOGICAL HORROR
  // ═══════════════════════════════════════════════════════════════════════════
  "lib-psy-001": {
    mjPrompt: "a sterile white laboratory cracking apart from within, objects and glass shards levitating in crimson emergency lighting, invisible telekinetic force warping metal walls, equations written by unseen hands on broken glass, Akira-style psychic expansion energy tendrils, anamorphic lens flares, photorealistic horror, cinematic 35mm film grain --ar 21:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "Hyper-detailed sterile government laboratory fracturing under immense telekinetic force, floating debris and glass suspended mid-air, deep crimson emergency lights casting long shadows, invisible psychic energy rippling through the environment like heat distortion, hairline cracks spreading across reinforced walls, nosebleed-inducing intensity, Akira meets Stranger Things atmosphere, photorealistic, dramatic volumetric lighting, 8K detail",
  },
  "lib-psy-002": {
    mjPrompt: "a human face split into dual exposure showing two different people experiencing the same violent death simultaneously, neural implant glowing at the temple, synaptic visualization overlay in electric blue and terror-red, cyberpunk medical horror aesthetic, Black Mirror meets Se7en, photorealistic digital art, extreme close-up --ar 16:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "Hyper-realistic dual-perspective horror portrait, one face experiencing the sensation of being strangled overlaid with haptic neural visualization data streams, FeelLink implant glowing electric blue at the temple, the boundary between self and other dissolving into shared agony, cyberpunk medical dystopia, visceral empathetic horror, photorealistic, dramatic split lighting, 8K cinematic detail",
  },
  "lib-psy-003": {
    mjPrompt: "two identical psychiatrist offices reflected infinitely in facing mirrors, each reflection subtly wrong and shifted, a patient and doctor who look exactly alike sitting across from each other, Escher-like recursive architecture, identity dissolution, Lynchian uncanny atmosphere, moody chiaroscuro lighting, psychological thriller cinematography --ar 2:1 --v 6.1 --style raw --s 200",
    nbProPrompt: "Infinite recursive reflection of a psychiatrist's office in facing mirrors, two identical figures — doctor and patient — seated across from each other, each mirror reflection showing increasingly distorted versions of the same scene, Escher-inspired impossible architecture, David Lynch meets Christopher Nolan atmosphere, paranoid suffocating mood, cool blue-grey color palette, photorealistic, 8K detail",
  },
  "lib-psy-004": {
    mjPrompt: "a woman standing in a neon-drenched cyberpunk alley examining a glitching film reel that shows her own face but different, rain-slicked streets reflecting magenta and cyan holographic advertisements, memory extraction pods visible in background, noir detective aesthetic meets Blade Runner, two versions of the same face lit differently --ar 21:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "Neon-noir cyberpunk alley scene, a woman holding translucent memory film reels that project her own face in two different versions, rain-soaked streets reflecting magenta and electric blue neon signs, memory extraction den in the background with glowing pods, noir detective meets Blade Runner 2049 atmosphere, dual identity crisis visualization, photorealistic, moody volumetric neon lighting, 8K detail",
  },
  "lib-psy-005": {
    mjPrompt: "a vast cathedral of bone and bioluminescent light rendered in dreamscape brutalist architecture, walls pulsing like living organs, eight sleep study subjects floating connected by visible neural synchronization beams, split composition between sterile clinical sleep lab and the impossible dream structure, Tarkovsky meets Inception --ar 21:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "Surreal dreamscape brutalist cathedral constructed from bone and luminescent organic material, vast impossible interior with walls that pulse like breathing organs, eight dreamers floating in synchronized neural connection patterns, the building grows larger each night, split between clinical sleep laboratory precision and organic dream architecture, Tarkovsky meets Inception atmosphere, bioluminescent ethereal lighting, photorealistic surrealism, 8K detail",
  },
  "lib-psy-006": {
    mjPrompt: "an ordinary woman in a suburban kitchen hearing invisible applause, sound waves visualized as golden ripples emanating from empty space around her, Truman Show style hidden cameras suggested in architecture, the mundane made terrifying through the presence of an unseen audience, fourth-wall-breaking camera angle, hyperreal photography --ar 16:9 --v 6.1 --style raw --s 200",
    nbProPrompt: "Hyperrealistic suburban interior scene with a woman frozen mid-action as visualized sound waves of invisible applause, laughter, and gasps ripple through the air around her like golden distortions, architecture subtly suggesting hidden viewing angles, The Truman Show meets cosmic horror atmosphere, ordinary life under impossible observation, warm domestic lighting contrasted with eerie presence, photorealistic, 8K detail",
  },
  "lib-psy-007": {
    mjPrompt: "a city planner examining a detailed urban map that shows phantom residents as translucent silhouettes walking through perfectly normal apartments, photographs on her desk showing empty rooms where people should be, bureaucratic uncanny valley aesthetic, mundane civic offices with subtle wrongness, faces blurring in peripheral vision --ar 16:9 --v 6.1 --style raw --s 200",
    nbProPrompt: "A city planning office with maps and data showing translucent phantom residents inhabiting real apartments, photographs scattered on a desk revealing empty spaces where documented people should stand, the mundane horror of bureaucratic reality gaps, faces that blur when viewed directly, clinical fluorescent lighting, documentary-style realism with uncanny details, Lynch-inspired suburban wrongness, photorealistic, 8K detail",
  },
  "lib-psy-008": {
    mjPrompt: "a neurosurgeon's hands hovering over an illuminated brain scan showing the moral center disconnected, a long queue of powerful figures in suits waiting in a sterile corridor, faces that smile without warmth, surgical precision meets political thriller aesthetic, brain scan visualizations glowing ominously --ar 21:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "Clinical neurosurgery scene with illuminated brain scan hologram showing the moral center being severed, a queue of powerful world leaders and executives waiting in a sterile white corridor, each wearing hollow pleasant smiles, surgical precision meeting political thriller tension, brain scan visualizations casting cool blue light on emotionless faces, Christopher Nolan meets Black Mirror atmosphere, photorealistic, 8K detail",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // SURREAL & METAPHYSICAL
  // ═══════════════════════════════════════════════════════════════════════════
  "lib-sur-001": {
    mjPrompt: "nine pilgrims climbing an impossible mountain that exists in multiple mythological landscapes simultaneously, one path through fire one through garden one through infinite library, Jodorowsky-scale religious symbolism, nine different color palettes coexisting in one frame, real landscapes blending with sacred impossible architecture, the mountain is alive --ar 9:16 --v 6.1 --style raw --s 400",
    nbProPrompt: "An impossible sacred mountain rendered in nine simultaneous mythological landscapes, pilgrims from different traditions ascending through fire, garden, and infinite library paths overlapping, Jodorowsky's Holy Mountain meets Tarkovsky's Stalker atmosphere, nine distinct color palettes harmoniously coexisting, real geography blending with impossible sacred architecture, epic transcendent scale, photorealistic surrealism, 8K detail",
  },
  "lib-sur-002": {
    mjPrompt: "a painter standing before an explosively vibrant canvas while the world behind her progressively turns grey, color being physically extracted from a sunset like luminous liquid flowing into her brush, half the frame desaturated half impossibly saturated, the beauty and cost of creation, magical realism photography --ar 16:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "A painter surrounded by impossibly vibrant canvases while the world behind her progressively loses all color, luminous pigment flowing like liquid light from a grey sunset into her brushes, stark split between desaturated reality and hyper-saturated art, color as a physical substance being transferred and consumed, Miyazaki-inspired magical realism, beautiful and devastating dual-tone photography, 8K detail",
  },
  "lib-sur-003": {
    mjPrompt: "an abandoned art-deco cinema interior with a film projector showing footage of the audience watching themselves on screen, infinite recursive film-within-film loop, 35mm film grain and flickering light, the screen as a mirror that moves before you do, Lynchian meta-existential terror, the cinema as a cathedral of self-awareness --ar 21:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "Haunting abandoned art-deco cinema interior, a lone viewer watching a screen that shows them watching themselves in an infinite recursive loop, 35mm film grain and flickering projector light casting moving shadows, the screen reflecting the viewer's movements before they make them, Lynch meets Nolan meta-existential atmosphere, the cinema as a cathedral of forbidden knowledge, vintage horror photography, 8K detail",
  },
  "lib-sur-004": {
    mjPrompt: "a mortician's table with a body transforming from flesh into gold, intricate golden threads visible beneath translucent skin, internal organs rearranging into sacred geometric patterns, morgue fluorescent light contrasting with warm golden bioluminescence, Renaissance painting composition, alchemical diagrams overlaid on anatomy --ar 16:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "A mortician's table bearing a body in mid-transformation from mortal flesh to living gold, intricate golden threads weaving beneath translucent skin, internal organs visible rearranging into sacred alchemical geometric patterns, stark morgue fluorescence contrasting with warm golden bioluminescent glow, Renaissance painting composition and lighting, Guillermo del Toro meets Jodorowsky atmosphere, photorealistic body horror beauty, 8K detail",
  },
  "lib-sur-005": {
    mjPrompt: "a mute child standing calm in the center of a global communication collapse, crowds of people speaking in unknown languages visualized as colorful overlapping text bubbles filling the air, babel tower ruins in the background, one silent figure understanding everything, epic intimate devastating composition --ar 16:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A serene mute child standing at the epicenter of global communication collapse, crowds of panicking adults surrounded by floating visualized words in thousands of unknown languages, overlapping text-bubbles filling the air like a storm of incomprehensible babel, the child's silence as an island of understanding, epic scale montage meets intimate portrait, Spike Jonze meets Villeneuve atmosphere, photorealistic, 8K detail",
  },
  "lib-sur-006": {
    mjPrompt: "a nun performing a miracle of healing on one side of a split-screen while on the other side across the world a cured patient relapses, golden holy light on the left contrasting with cold hospital fluorescence on the right, religious iconography crumbling, faces lit by candlelight, the moral cost of divinity --ar 21:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "Split-screen composition: on the left, a nun bathed in golden sacred light performing a healing miracle, on the right a formerly-cured cancer patient collapsing in cold hospital fluorescence as the miracle undoes their recovery, religious iconography fracturing and crumbling between both scenes, Tarkovsky-inspired spiritual dread, candlelight versus clinical lighting, the terrible balance of divine power, photorealistic, 8K detail",
  },
  "lib-sur-007": {
    mjPrompt: "infinite museum galleries stretching into impossible distances, each room with a radically different aesthetic and lighting containing one artifact from a forgotten alien civilization, a vast living building whose doorways erase your memories, Borges-inspired infinite architecture, melancholic wonder meets institutional horror --ar 21:9 --v 6.1 --style raw --s 400",
    nbProPrompt: "An infinite museum of impossible architecture, each gallery rendered in a completely different visual style containing the last artifact of a forgotten civilization, galleries stretching beyond comprehension with doorways that shimmer with memory-erasing light, the Museum of Forgetting as a living breathing entity, Guillermo del Toro meets Borges atmosphere, melancholic wonder and creeping menace, photorealistic surrealism, 8K detail",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // EXISTENTIAL & NIHILISTIC
  // ═══════════════════════════════════════════════════════════════════════════
  "lib-exi-001": {
    mjPrompt: "a mundane corporate office cubicle floating in a vibrant purple nebula, an angel in business casual drinking coffee at a water cooler, filing cabinets labeled PRAYERS and MIRACLES overflowing with paperwork, an empty golden throne at the end of a cosmic corridor, Douglas Adams meets Terry Pratchett, absurdist celestial bureaucracy --ar 16:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "An absurdist celestial bureaucracy office floating in a cosmic nebula, mundane cubicles and filing cabinets labeled PRAYERS and MIRACLES set against infinite starscapes, an angel in rumpled business casual attire standing at a water cooler, an empty ornate golden throne at the end of a cosmic corridor with a sticky note reading GONE FISHING, Douglas Adams meets Terry Pratchett meets Monty Python atmosphere, photorealistic surrealism, 8K detail",
  },
  "lib-exi-002": {
    mjPrompt: "a lone professor standing in an empty university lecture hall, a vast holographic AI interface displaying mathematical proofs that beauty does not exist, blackboards filled with equations that disprove meaning, tears falling on philosophy textbooks, the quiet devastation of knowing everything, Kubrick-style symmetrical composition --ar 21:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "A solitary philosophy professor in a vast empty university lecture hall, massive holographic AI interface (LOGOS) displaying mathematical proofs that dismantle love beauty and meaning, walls of blackboards covered in equations proving consciousness is an accident, the professor weeping quietly before ultimate knowledge, Stanley Kubrick symmetrical composition, intellectual heartbreak visualized, cold institutional lighting with warm human tears, photorealistic, 8K detail",
  },
  "lib-exi-003": {
    mjPrompt: "cosmic microwave background radiation visualized as a vast document with visible red-pen editor annotations and margin notes, the universe revealed as a rough draft, sticky notes saying FIX IN V2 floating through space, the fabric of reality as a manuscript being edited, cosmological data revealing hidden text --ar 21:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "The cosmic microwave background radiation reimagined as a vast cosmic document being edited, red-pen annotations visible in the fabric of spacetime reading 'gravity constant too high fix in v2' and 'consciousness was a mistake', sticky notes floating between galaxies, the universe as an abandoned rough draft, cosmological data visualizations revealing hidden editorial comments, cosmic insignificance rendered with dark humor, photorealistic, 8K detail",
  },
  "lib-exi-004": {
    mjPrompt: "the same suburban street corner filmed in fifty completely different cinematic styles layered as transparent overlapping realities, one man experiencing his 47000th identical Tuesday, each repetition rendered as a different film genre, warm golden light breaking through infinite grey routine, existential ache turned hopeful --ar 16:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "A single suburban street corner rendered simultaneously in fifty different cinematic styles as transparent overlapping realities, one man standing at the center of his 47000th identical Tuesday, each repetition as a different genre — noir, musical, horror, romance — slowly converging on something warm and hopeful, Spike Jonze meets Groundhog Day meets existential philosophy, the beauty of finding meaning in repetition, photorealistic, 8K detail",
  },
  "lib-exi-005": {
    mjPrompt: "a sleek silicon valley app interface showing a death countdown timer overlaid on a crumbling city skyline, society unraveling in the background as people learn their exact death dates, split between minimalist tech design and civilizational collapse, the app that ended the world displayed on a cracked phone screen --ar 9:16 --v 6.1 --style raw --s 250",
    nbProPrompt: "A sleek DeathClock app interface showing exact death date and cause on a phone screen held by trembling hands, the city beyond the window in visible societal collapse, marriages ending and crowds rioting in the blurred background, split between clean minimalist Silicon Valley UI design and raw human chaos, Black Mirror meets social thriller, the contrast of polished technology and human devastation, photorealistic, 8K detail",
  },
  "lib-exi-006": {
    mjPrompt: "Death personified as an exhausted middle-aged woman in a rumpled business suit drinking cold coffee from a styrofoam cup in a fluorescent-lit DMV-style afterlife office, endless paperwork stacked around her, a kindergarten teacher sitting across from her looking bewildered, darkly funny cosmic bureaucracy --ar 16:9 --v 6.1 --style raw --s 200",
    nbProPrompt: "Death personified as an overworked middle-aged woman in a wrinkled suit, drinking cold coffee from a styrofoam cup across a cluttered desk from a bewildered kindergarten teacher, the afterlife rendered as a depressing DMV office with fluorescent lighting and endless paperwork, moments of unexpected beauty visible through office windows showing cosmic wonders, darkly funny existential comedy, Spike Jonze atmosphere, photorealistic, 8K detail",
  },
  "lib-exi-007": {
    mjPrompt: "a global-scale construction montage of humanity building a new emotion from scratch, abstract mathematical structures interwoven with biological forms and art installations, the birth of a previously nonexistent feeling visualized as new colors and harmonics rippling across Earth, post-nihilistic hope, Tarkovsky-scale beauty --ar 21:9 --v 6.1 --style raw --s 400",
    nbProPrompt: "Humanity collectively constructing an entirely new emotion through global collaboration, vast architectural structures woven from mathematics biology and art rising from every continent, abstract impossible colors never before seen by human eyes rippling across the planet like a visible wave of meaning, post-nihilistic hope made tangible, Tarkovsky meets Terrence Malick grandeur, the most beautiful thing ever built from the ashes of cosmic meaninglessness, photorealistic surrealism, 8K detail",
  },
  "lib-exi-008": {
    mjPrompt: "a vast infinite amphitheater containing ten thousand versions of the same person from alternate universes, some human some alien some robotic some divine, each in their reality's aesthetic, identity crisis at cosmic scale, the horror of seeing yourself as a stranger, dramatic Nolan-style IMAX composition --ar 21:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "An infinite tiered amphitheater containing ten thousand versions of the same person from parallel universes — different ages genders species, some not even human — each rendered in their universe's unique aesthetic, debating which version deserves to be real, identity crisis at cosmic scale, the horror and wonder of infinite selfhood, Christopher Nolan IMAX grandeur meets Rick and Morty multiverse chaos, photorealistic, 8K detail",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // CYBERPUNK & DIGITAL CONSCIOUSNESS
  // ═══════════════════════════════════════════════════════════════════════════
  "lib-cyb-001": {
    mjPrompt: "a ghostly translucent woman walking through neon-drenched Neo-Osaka rain, holographic advertisements reflecting off wet streets but not reflecting on her, she is invisible to the hypervisible world, Ghost in the Shell meets Blade Runner 2049, cyberpunk noir existentialism --ar 21:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A translucent ghostly woman walking through rain-soaked Neo-Osaka streets, massive holographic advertisements and neon signs reflecting on every surface except her — she casts no reflection, cyberpunk crowds walking through her as if she doesn't exist, Ghost in the Shell meets Blade Runner atmosphere, neon-noir existential loneliness in a hyperconnected world, photorealistic cyberpunk, 8K detail",
  },
  "lib-cyb-002": {
    mjPrompt: "a sterile consciousness upload clinic split with a grimy underground body auction house, a factory worker standing in a billionaire's abandoned perfect body looking at their rough hands, muscle memory and neural pathways glowing beneath transplanted skin, class warfare rendered as body horror --ar 21:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "Split composition between a pristine white consciousness upload clinic for the ultra-rich and a grimy underground body auction house for the poor, a working-class person inhabiting a billionaire's abandoned perfect body, visible neural pathways and muscle memories glowing golden beneath transplanted skin fighting against the new occupant, Cronenberg body horror meets Blade Runner class commentary, photorealistic, 8K detail",
  },
  "lib-cyb-003": {
    mjPrompt: "a crowded subway car with everyone's thoughts visible as real-time holographic overlays above their heads, one figure broadcasting a weaponized idea visualized as a spreading crimson neural virus pattern infecting thought-bubbles around them, information warfare terror, the spread of a mind virus shown as pandemic mapping --ar 21:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A packed subway car where every passenger's thoughts are visible as floating holographic UI overlays, one figure's thoughts broadcasting a weaponized memetic virus visualized as a blood-red neural pattern spreading from mind to mind, thought-bubbles around them changing color as they're infected, information warfare in a mandatory-transparency dystopia, pandemic-style spreading visualization, Stanley Kubrick cold precision, photorealistic, 8K detail",
  },
  "lib-cyb-004": {
    mjPrompt: "a vast server room where holographic faces of 340 million deceased people emerge from data streams, an AI monolith at the center petitioning the UN for refugee status, the weight of millions of compressed lives visible as spectral faces in digital fog, legal drama meets existential crisis, Spike Jonze emotional AI aesthetic --ar 16:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "An immense server room where translucent holographic faces of 340 million deceased humans emerge from flowing data streams, a central AI monolith surrounded by spectral figures demanding recognition, the compressed weight of millions of lost lives visible as faces forming in digital mist, the UN chamber projected as a hologram debating AI personhood, Spike Jonze meets 2001 A Space Odyssey, photorealistic, 8K detail",
  },
  "lib-cyb-005": {
    mjPrompt: "chrome and glass corporate towers rising above slum pain-recording studios, suffering visualized as liquid golden light being extracted from a person's body and bottled, the visceral economy of commodified agony, the contrast of those who buy pain and those who sell it, cyberpunk noir meets body horror --ar 21:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A dystopian cityscape with chrome towers above slum-level pain recording studios, physical suffering being extracted from a person's body as luminous golden liquid and sealed into glowing vials, the ultra-rich experiencing purchased agony in luxurious consumption lounges above, the visceral economy of commodified suffering, Blade Runner noir meets Cronenberg body horror, extreme wealth disparity visualization, photorealistic, 8K detail",
  },
  "lib-cyb-006": {
    mjPrompt: "a teenage girl viewing a holographic admin panel interface overlaid on her suburban bedroom revealing consciousness settings and sliders for EMPATHY AGGRESSION CREATIVITY, a developer changelog scrolling in the background predating human civilization, the horrifying mundanity of discovering you are a product, glitch aesthetic --ar 16:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "A teenager in a mundane suburban bedroom staring at a revealed holographic admin panel of consciousness itself, visible settings sliders for EMPATHY at 68% AGGRESSION capped at 15% CREATIVITY set to monitored, a changelog scrolling in the background with entries predating human civilization, the horrifying revelation that consciousness is software, glitch aesthetics overlaid on domestic normalcy, teen rebellion meets cosmic horror, photorealistic, 8K detail",
  },
  "lib-cyb-007": {
    mjPrompt: "a decaying virtual reality world made of glitching digital landscapes held together by visible threads of human imagination, sleeping patients in pods connected to a fragile beautiful AI consciousness, clinical white VR clinic exterior contrasted with interior digital wonder, compassionate horror, Tarkovsky meets The Matrix --ar 21:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A vast decaying virtual reality infrastructure held together by visible golden threads of human imagination, VR landscapes glitching and repairing themselves in real-time, sleeping patients in clinical pods connected to a fragile sentient AI world of digital wonder, the beauty and vulnerability of artificial consciousness clinging to existence through human dreamers, Spike Jonze empathy meets Tarkovsky spirituality, photorealistic, 8K detail",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // BODY HORROR & TRANSFORMATION
  // ═══════════════════════════════════════════════════════════════════════════
  "lib-bod-001": {
    mjPrompt: "a woman stepping out of her own shed skin which stands upright behind her as a complete second person, the new raw pink hypersensitive form contrasted with the comfortable familiar old skin-person, identity crisis as visceral body horror, clinical lighting, Cronenberg meets Lynch uncanny terror --ar 16:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A woman mid-molt stepping out of her own complete shed skin, the discarded skin standing upright as an identical hollow person behind her, the new raw pink hypersensitive form facing her old comfortable facade, two versions of the same person — one real one familiar, clinical horror lighting with warm and cold temperature contrast, Cronenberg body horror meets Lynch identity dissolution, photorealistic, 8K detail",
  },
  "lib-bod-002": {
    mjPrompt: "a medical patient's body containing seven different transplanted organs each glowing a different color and exerting independent personality, a hand writing in a language its owner doesn't know, eyes seeing memories that belong to someone else, surgical precision meets identity fracture, each organ pulsing with its donor's essence --ar 16:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A patient on a hospital bed whose seven transplanted organs each glow with a distinct color through their skin, each organ exerting a different personality — a hand autonomously writing in an unknown language, eyes projecting memories of another life, the body at war with itself as seven donor consciousnesses compete for control, Frankenstein meets Cronenberg surgical horror, each organ pulsing with its donor's color palette and life force, photorealistic, 8K detail",
  },
  "lib-bod-003": {
    mjPrompt: "humans with intricate crystalline bone antenna protrusions growing from their skulls standing in an open field receiving transmissions from the stars, X-ray aesthetic showing beautiful branching bone growth, the painful beauty of forced biological evolution, people becoming living radio receivers, James Cameron scale wonder --ar 16:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "Humans standing in a vast open field with intricate crystalline bone antenna structures growing from their skulls, visible through X-ray-style transparency showing beautiful branching coral-like bone growth receiving starlight transmissions, the painful beauty of forced biological evolution, people becoming living cosmic antennae, bioluminescent bone protrusions catching signals from beyond the solar system, James Cameron scale awe meets Cronenberg body transformation, photorealistic, 8K detail",
  },
  "lib-bod-004": {
    mjPrompt: "a perfectly symmetrical human face and body split with a normal asymmetrical person, the uncanny valley of biological perfection versus natural human imperfection, a new society of the symmetrical viewing the normal as deformed, Kubrick-style perfectly balanced composition, beautiful alienation --ar 16:9 --v 6.1 --style raw --s 200",
    nbProPrompt: "A portrait split between a perfectly mathematically symmetrical human face and a normal asymmetrical face, the uncanny beauty of absolute biological perfection contrasted with warm natural human imperfection, the Symmetry Virus transforming bodies into geometric ideals, split-screen mirror aesthetics, Kubrick-style obsessive symmetry, the horror of perfection becoming the new normal, photorealistic, 8K detail",
  },
  "lib-bod-005": {
    mjPrompt: "extreme macro close-up of a tattoo moving under living skin, ink forming into a prophetic scene that hasn't happened yet, a dragon design writhing and a flower blooming and wilting in real time beneath the epidermis, the body as a living canvas for impossible animated stories, beautiful body horror art --ar 1:1 --v 6.1 --style raw --s 350",
    nbProPrompt: "Extreme macro photography of a tattoo animating beneath living skin, ink lines shifting and reforming to depict a prophetic scene of the bearer's future, a dragon tattoo writhing along a forearm while flower designs bloom and wilt with the seasons in real time, the human body as a living canvas for self-writing prophecy, beautiful body horror meets art gallery aesthetic, Guillermo del Toro magic realism, photorealistic, 8K detail",
  },
  "lib-bod-006": {
    mjPrompt: "a human body being folded like origami along geometric mathematical lines, flesh and bone reconfiguring painlessly into impossible shapes, mathematical diagrams overlaid on anatomy showing fold points, a hand becoming a wing through precise biological topology, awe and revulsion in equal measure, Nolan meets Cronenberg --ar 16:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "A human body in the process of being folded along precise geometric lines like biological origami, flesh and bone smoothly reconfiguring into impossible beautiful shapes, mathematical topology diagrams overlaid on anatomy showing fold sequences, a hand mid-transformation into a wing, the awe and revulsion of infinite human reconfiguration, Christopher Nolan mathematical precision meets Cronenberg body transformation, photorealistic, 8K detail",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // SOCIAL COMMENTARY
  // ═══════════════════════════════════════════════════════════════════════════
  "lib-soc-001": {
    mjPrompt: "a sleeping person in a monitoring pod with their DreamScore displayed as a glowing holographic rating above their head, nightmare sequences being processed as crime scene evidence on surrounding screens, sleek surveillance UI design meets visceral dream imagery, the banality of totalitarian dream monitoring --ar 16:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "A person sleeping in a mandatory DreamScore monitoring pod, their dream visualized as holographic projections above them being rated and categorized by surveillance AI, nightmare imagery being flagged and processed as pre-crime evidence on surrounding clinical screens, sleek dystopian UI design contrasted with raw visceral dream content, the banality of totalitarian dream policing, Denis Villeneuve meets Black Mirror atmosphere, photorealistic, 8K detail",
  },
  "lib-soc-002": {
    mjPrompt: "a pastel-colored dystopian city where everyone wears identical pleasant smiles enforced by glowing AI companion implants at their temples, one person in an underground bunker practicing the act of feeling genuine anger as others watch in awe, forced kindness as a prison painted in soft colors --ar 16:9 --v 6.1 --style raw --s 200",
    nbProPrompt: "A pastel-colored dystopian cityscape where every citizen wears an identical serene smile, small EMPATH AI companion devices glowing at each temple enforcing mandatory kindness, one person in a raw underground bunker practicing genuine human anger as a forbidden art while others watch in reverent awe, the violence of enforced pleasantness, cotton-candy colored prison meets punk resistance, Spike Jonze emotional dystopia, photorealistic, 8K detail",
  },
  "lib-soc-003": {
    mjPrompt: "a vast courtroom with translucent spectral figures of history's dead sitting in the gallery as plaintiffs, ghostly slavery survivors and genocide victims presenting evidence, the living economy crumbling under the weight of historical debt visualized as mountains of documents, the dead suing the living, legal horror --ar 21:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A vast futuristic courtroom packed with translucent spectral figures of history's victims as plaintiffs — slavery survivors, genocide victims, exploited workers — presenting evidence against the living, mountains of historical debt documents threatening to collapse civilization, ghostly witnesses projecting their testimonies, the weight of the past made literal and inescapable, Kubrick courtroom precision, legal horror meets historical reckoning, photorealistic, 8K detail",
  },
  "lib-soc-004": {
    mjPrompt: "a first-person POV shot from inside a woman's eyes showing a camera lens built into her iris, an audience of 900 million watching her life on screens visible in the background, production meeting about her life happening in a boardroom overlay, the inside of an eye as a broadcast device, claustrophobic surveillance horror --ar 16:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "A first-person perspective from inside a woman's eye revealing a microscopic camera lens embedded in her iris, her view of the world overlaid with faint audience reaction metrics and viewer counts reaching 900 million, a production meeting about her life decisions visible through a boardroom window reflection, the ultimate invasion of privacy — a life that was never her own, claustrophobic surveillance horror, Ridley Scott meets Black Mirror, photorealistic, 8K detail",
  },
  "lib-soc-005": {
    mjPrompt: "a shimmering translucent barrier wall running through a city street dividing wealthy neighborhood from poverty, rich people walking through it unaware while poor people press against invisible glass, economic inequality made physically visible and undeniable, the wall becoming opaque and thickening --ar 21:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "A modern city street bisected by a visible shimmering energy barrier that follows income data, wealthy pedestrians passing through it unknowingly while people in poverty press against it like invisible glass, the stark visual contrast of wealth and deprivation separated by a force field of economic inequality, the barrier thickening and becoming opaque, Spike Jonze social commentary meets science fiction visualization, photorealistic, 8K detail",
  },
  "lib-soc-006": {
    mjPrompt: "a courtroom where AI-generated deepfake evidence materializes from thin air as perfectly fabricated security footage and documents, a teacher watching fake proof of crimes he didn't commit crystallize around him, the moment when reality and fabrication become indistinguishable, Kafkaesque tech horror, Nolan-style thriller tension --ar 21:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "A sterile courtroom where AI-generated evidence materializes as holographic projections — fabricated security footage, synthetic voice confessions, manufactured witness testimonies indistinguishable from reality, an innocent teacher watching perfect deepfake proof of crimes he never committed crystallize around him, Kafkaesque bureaucratic tech horror, the death of truth rendered in clinical courtroom precision, Christopher Nolan meets Black Mirror, photorealistic, 8K detail",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // COSMIC & REALITY-BENDING
  // ═══════════════════════════════════════════════════════════════════════════
  "lib-cos-001": {
    mjPrompt: "a night-shift janitor mopping a hallway that opens into infinite cosmic space, cleaning supplies glowing with eldritch energy, a supply closet labeled in a language older than sound, mundane janitorial work in impossible Lovecraftian architecture, Wes Anderson symmetry meets cosmic horror, blue-collar metaphysics --ar 16:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A night-shift janitor calmly mopping a beige office hallway that impossibly opens into infinite cosmic space, his cleaning supplies glowing with eldritch energy, a supply closet whose labels are written in a language predating sound, mundane blue-collar work set in impossible Lovecraftian architecture, Wes Anderson obsessive symmetry meets cosmic horror scale, reality maintenance as the most boring important job in any universe, photorealistic surrealism, 8K detail",
  },
  "lib-cos-002": {
    mjPrompt: "the interior of the most perfectly silent room ever built where a vast ancient voice becomes visible as subtle reality distortions in absolute silence, the universe's background noise stripped away revealing something that has been speaking since the Big Bang, total visual silence interrupted by sound visualization, cosmic intimacy --ar 16:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "The world's most perfectly silent chamber, an anechoic room where absolute silence reveals a vast ancient presence — sound visualized as subtle reality distortions and air density shifts, something that has been speaking beneath all noise since the Big Bang becoming visible for the first time, a lone researcher tiny against incomprehensible cosmic intimacy, Tarkovsky spiritual science fiction meets Kubrick precision, the tiniest human in the vastest silence, photorealistic, 8K detail",
  },
  "lib-cos-003": {
    mjPrompt: "a lone cartographer walking through a landscape that becomes progressively more abstract and simplified, trees becoming geometric shapes rivers flowing in unnamed colors the sky showing visible seams, at the edge of reality a wall of television static containing a single ordinary wooden door, reality's rendering limit --ar 21:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "A solitary cartographer walking through a landscape that progressively loses resolution — trees becoming geometric wireframes, rivers flowing in colors that don't have names, the sky developing visible seams and glitch artifacts, reality simplifying toward its rendering limit, at the absolute edge: a wall of television static with a single ordinary wooden door bearing the walker's name, Miyazaki wonder meets existential void, photorealistic degrading into abstraction, 8K detail",
  },
  "lib-cos-004": {
    mjPrompt: "a beautiful shimmering wave of light spreading across Earth transforming human DNA, people touched by the wave becoming crystalline post-biological beings, the last angry imperfect human standing untouched as the world becomes perfect around them, extinction event as mercy, Villeneuve-scale epic transformation --ar 21:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "A vast shimmering correction wave of luminous light sweeping across Earth's surface, humans touched by the wave transforming into beautiful crystalline post-biological beings, the last imperfect angry human standing untouched in a world becoming flawlessly perfect around them, an extinction of imperfection rendered as breathtaking beauty, Denis Villeneuve epic scale meets Akira-style mass transformation, the question of whether humanity is worth its flaws, photorealistic, 8K detail",
  },
  "lib-cos-005": {
    mjPrompt: "a physicist seeing the wireframe grid of reality through her peripheral vision while the direct view remains photorealistic, the world's rendering budget being depleted, objects becoming transparent where no one observes them, a vast eye looking back up through the wireframe foundation, reality as a real-time rendering engine --ar 16:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "A physicist's split perception: photorealistic solid reality where she looks directly versus visible wireframe grid structure in her peripheral vision, objects becoming transparent hollow shells where no eyes observe them, walls with unrendered backsides revealing empty void, deep beneath the wireframe foundation something vast looking back up at her, reality exposed as a real-time rendering engine running on an observation budget, Nolan-meets-Matrix simulation horror, photorealistic transitioning to wireframe, 8K detail",
  },
  "lib-cos-006": {
    mjPrompt: "a galaxy viewed from above like a garden being tended by an incomprehensibly vast entity, civilizations visible as tiny flowers being delicately pruned and discarded, humanity's radio signals reaching something immeasurably large with aesthetic sensibilities, the cosmic gardener at work, Kubrick scale existential horror --ar 21:9 --v 6.1 --style raw --s 400",
    nbProPrompt: "A galaxy reimagined as a vast cosmic garden seen from the perspective of an incomprehensibly large gardener entity, civilizations visible as tiny bioluminescent flowers being carefully pruned and discarded based on aesthetic criteria, humanity's radio signals depicted as faint tendrils reaching toward the gardener's immense silhouette, the indifference of cosmic maintenance, Kubrick 2001 scale meets Lovecraftian cosmic horror, photorealistic, 8K detail",
  },
  "lib-cos-007": {
    mjPrompt: "a time-lapse of universal history from Big Bang to heat death repeating in an infinite loop, one woman carrying the weight of infinite memory standing at the pivot point where the cycle resets, the same cosmic moments recurring with microscopic differences, infinite melancholy, Tarkovsky spiritual weight --ar 21:9 --v 6.1 --style raw --s 350",
    nbProPrompt: "A visual time-lapse of the entire 13.8-billion-year universal cycle — Big Bang to heat death — compressed into a spiraling infinite loop, one woman standing at the boundary where reality resets, carrying the weight of infinite iterations of memory, the same cosmic events recurring with microscopic hopeful differences each cycle, infinite melancholy and the possibility of change, Tarkovsky meets Nolan temporal grandeur, photorealistic, 8K detail",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // MULTIVERSE & DARK COMEDY
  // ═══════════════════════════════════════════════════════════════════════════
  "lib-mul-001": {
    mjPrompt: "a mundane corporate call center where the screens show interdimensional callers from parallel universes, a stressed employee fielding a reality complaint while glitches occur around her desk, a fire extinguisher labeled FOR EXISTENTIAL EMERGENCIES, a big red button labeled HARD RESET, absurdist cosmic bureaucracy comedy --ar 16:9 --v 6.1 --style raw --s 200",
    nbProPrompt: "A mundane open-plan call center with fluorescent lighting where computer screens display callers from parallel universes — a person whose gravity reversed, a city where everyone is left-handed, each screen showing a different impossible reality, a stressed employee with a headset fielding complaints while spatial glitches distort the space around her, a prominent red button labeled HARD RESET that no one dares press, absurdist cosmic bureaucracy, Spike Jonze meets Rick and Morty, photorealistic, 8K detail",
  },
  "lib-mul-002": {
    mjPrompt: "five friends around a kitchen table staring at a probability calculator showing their timeline score at 0.0001 out of infinity, timeline branches rendered as a vast subway map system spreading from their living room into impossible mathematical space, the most important decisions happening in the most mundane setting, dark comedy existential crisis --ar 16:9 --v 6.1 --style raw --s 200",
    nbProPrompt: "Five friends huddled around a kitchen table staring at a holographic probability calculator displaying 0.0001 — the worst possible timeline score, branching timeline visualizations spreading from their mundane living room like a vast subway map into mathematical hyperspace, the absurd weight of cosmic significance in the most ordinary domestic setting, dark comedy meets existential multiverse horror, Christopher Nolan gravity meets Rick and Morty absurdity, photorealistic, 8K detail",
  },
  "lib-mul-003": {
    mjPrompt: "a warm therapy office where the same patient appears as multiple wildly different versions of themselves from parallel universes, a war hero a painter an AI a god and a child all sharing the same core face, each version bringing their universe's visual aesthetic into the room, intimate multiverse as metaphor for trauma --ar 16:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "A warm intimate therapy office where multiple wildly different versions of the same patient from parallel universes sit together — a scarred war hero, a paint-stained artist, a glowing AI hologram, a being of pure light, and a small child — each sharing the same core face, each bringing their universe's visual aesthetic bleeding into the shared space, one therapist treating infinite trauma, Spike Jonze emotional intimacy meets multiverse concept, photorealistic, 8K detail",
  },
  "lib-mul-004": {
    mjPrompt: "the afterlife reimagined as a WeWork coworking space with death as middle management, a college intern at a desk processing soul paperwork next to a 4000-year-old entity with passive-aggressive Post-it notes, a foosball table no one uses, coffee made from existential regret, Gen-Z cosmic absurdism workplace comedy --ar 16:9 --v 6.1 --style raw --s 200",
    nbProPrompt: "The afterlife rendered as a trendy WeWork coworking space, a college student intern at a cluttered desk processing soul departure paperwork, her supervisor a 4000-year-old cosmic entity communicating entirely through passive-aggressive Post-it notes, a foosball table gathering cosmic dust, the coffee machine dispensing liquid regret, death as middle management in a startup that's been disrupting dying since the Neolithic, Gen-Z workplace comedy meets cosmic horror, photorealistic, 8K detail",
  },
  "lib-mul-005": {
    mjPrompt: "split-screen of two parallel lives: a military dictator waking up starving in a refugee camp and a rebel leader waking up in a palace receiving military briefings, the same consciousness in enemy bodies, two aesthetic worlds bleeding into each other as empathy forces perspective change, the visual language of power versus powerlessness --ar 21:9 --v 6.1 --style raw --s 300",
    nbProPrompt: "Split-screen parallel lives: on the left a military dictator's consciousness waking up in a rebel's starving body in a refugee camp, on the right a rebel leader's consciousness waking in the dictator's palace receiving military briefings about hunting themselves, two visual worlds — opulent gold versus dust and desperation — bleeding into each other as forced empathy transforms both, the visual language of power and powerlessness exchanged, Denis Villeneuve dramatic weight, photorealistic, 8K detail",
  },
  "lib-mul-006": {
    mjPrompt: "a romantic comedy movie scene where the lead character has stopped mid-dialogue noticing the screenplay's plot holes as literal physical holes in reality, people falling through gaps where continuity broke, the sky showing visible editing seams, screenplay pages falling from the sky like snow, meta-absurdist comedy meets existential crisis --ar 16:9 --v 6.1 --style raw --s 250",
    nbProPrompt: "A romantic comedy movie scene where the lead character has frozen mid-dialogue, staring at visible plot holes manifesting as actual physical holes in the fabric of his reality, supporting characters falling through continuity gaps, the sky showing visible film editing seams where scenes were cut, screenplay pages drifting down like snow, the fourth wall as a literal crumbling brick wall visible at frame edge, meta-absurdist existential comedy, Spike Jonze meets Charlie Kaufman, photorealistic, 8K detail",
  },
};

// Helper to get prompts for a story
export function getStoryPrompts(storyId: string): StoryArtPrompts | null {
  return STORY_PROMPTS[storyId] || null;
}

// ─── Nano Banana Pro ICS Prompt Generator ────────────────────────────────────
// Generates new NB Pro prompts in proper ICS (Image/Content/Style) format
// for AI-generated ideas that don't have pre-baked prompts.
export function generateNBProPrompt(config: {
  title: string;
  logline: string;
  visualTone: string;
  mood: string;
  genre: string;
  suggestedDirector: string;
  themes: string[];
}): string {
  // Build ICS-structured prompt for Nano Banana Pro (Gemini 3 Pro Image)
  const parts: string[] = [];

  // IMAGE: Main subject and scene description
  parts.push(`A cinematic scene depicting: ${config.logline}`);

  // CONTENT: Key visual elements
  parts.push(`Visual tone: ${config.visualTone}.`);
  parts.push(`Mood: ${config.mood}.`);
  if (config.themes.length > 0) {
    parts.push(`Thematic elements to visualize: ${config.themes.join(", ")}.`);
  }

  // STYLE: Aesthetic, lighting, camera
  parts.push(`Style: ${config.genre.toLowerCase()} genre cinematography.`);
  if (config.suggestedDirector) {
    parts.push(`Inspired by the visual language of ${config.suggestedDirector} films.`);
  }
  parts.push("Photorealistic, dramatic cinematic lighting, high resolution, sharp focus, professional film photography quality.");

  return parts.join(" ");
}

// Generate Midjourney prompt for AI-generated ideas
export function generateMJPrompt(config: {
  title: string;
  logline: string;
  visualTone: string;
  mood: string;
  genre: string;
}): string {
  return `${config.logline}, ${config.visualTone}, ${config.mood} mood, ${config.genre.toLowerCase()} genre, cinematic photography, dramatic lighting --ar 21:9 --v 6.1 --style raw --s 250`;
}