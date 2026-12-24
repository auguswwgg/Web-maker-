# VIBE CITY: LEONIA, Volume 10

*Technology, Quality and Production. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 34. Graphics
- Chapter 35. Audio
- Chapter 36. Engineering
- Chapter 37. Multiplayer
- Chapter 38. Accessibility
- Chapter 39. QA and Acceptance Testing
- Chapter 40. Production Roadmap

---

# Chapter 34. Graphics

## SYS-61. Rendering and scalability

**1. Exact Mechanics & Inputs**

Physically based materials use measured roughness, reflection and thickness. Skin uses dual reflection and subsurface light. Lighting combines real-time global illumination, ray-traced or screen-space reflections, dynamic shadows, volumetric fog and local lights. Water has spectrum waves, foam, depth colour, material wetness and fuel film. Vegetation responds to wind. Streaming detail and upscaling use a dynamic resolution target.

**2. States & Transitions**

Tiers are ULTRA, HIGH, CONSOLE QUALITY, CONSOLE PERFORMANCE, MOBILE HIGH and MOBILE BASE. Resolution scaler changes in 2 percent steps within set limits. Quality changes at safe boundaries. Interior exposure transitions in 0.8-2.2 s. Night does not lift dark areas without a light source or accessibility request.

**3. Edge Cases & Failure Modes**

A failed material uses neutral physically plausible fallback. Reflections never reveal hidden people when the device lacks them. If memory reaches 92 percent, distant texture pages leave first. Particle density changes while gameplay visibility stays equal. Flash reduction replaces rapid strobe with a gradual light change.

**4. Persistence & World Impact**

Weather, damage, body state, time and owned custom materials save; shader quality does not. Photo results retain camera but may recompute higher visual quality on stronger hardware.

**5. Contextual HUD/UI Rules**

Settings explain visual change and measured performance effect. A graphics benchmark runs a fixed scene and never uses personal campaign data. No rendering diagnostic appears in normal play.

**Acceptance checks**

- [ ] Each tier passes its full comparison scene without changing gameplay visibility
- [ ] Lighting has no flicker above 5 percent in the static camera test
- [ ] Every visual option can be reduced or disabled safely

| Feature | PC Ultra / High | Console Quality / Performance | Mobile High / Base |
|---|---|---|---|
| Geometry | Virtualised hero and city detail | Virtualised near geometry | Authored detail levels |
| Global illumination | Hardware / software dynamic | Software dynamic at half resolution | Baked plus local probes |
| Reflections | Ray traced water and glass / mixed | Mixed / screen-space | Planar key water / probes |
| Direct shadows | 4K virtual / 2K | 2K / 1.5K clipmap | 1024 / 512 cascades |
| Strand hair | Hero 100K / 45K points | 32K / cards nearby | Cards / simplified cards |
| Volumetrics | 1/4 resolution / 1/6 | 1/8 / 1/12 | Analytic with key volumes / distance fog |
| Water | Near shore interaction and wide spectrum | Reduced interaction | Two wave bands / one |
| Destruction | 1,500 active nearby pieces / 900 | 600 / 350 | 100 / 40, authored result |
| Actors visible | 240 / 170 | 150 / 110 | 48 / 28 |
| Texture pool | 6 GB / 4 GB | 3.2 / 2.8 GB | 900 / 550 MB |

**Compromise rule.** Tiers alter fidelity and simultaneous complexity, never evidence range, controls, critical cues, mission outcome or accessibility. No platform claim assumes that every feature runs at maximum simultaneously.

---

# Chapter 35. Audio

## SYS-62. Spatial audio and dynamic mix

**1. Exact Mechanics & Inputs**

Sound uses distance, direction, material, occlusion, weather and room response. Clubs simulate direct speakers, room sound and heavy wall filtering. Vehicle audio combines engine, intake, exhaust, tyres, road, wind, fittings and damage. Dialogue remains understandable during action. Volumes separate master, dialogue, music, effects, ambience, vehicles, interface and radio.

**2. States & Transitions**

EXPLORE, CONVERSATION, DRIVE, COMBAT, CLUB, UNDERWATER, STORM and CINEMATIC. Mix transitions in 150-900 ms. Radio continues from its actual programme when changing vehicle. Earbuds keep the phone route and reduce but never remove important world cues. Shell shock lasts no more than 4 s.

**3. Edge Cases & Failure Modes**

The voice budget reserves dialogue, nearby danger, companion and navigation. Occlusion never makes a speaking mission person impossible to hear. If music is missing or licensed access is unavailable, original replacement plays at the same transition. Mono preserves direction through captions.

**4. Persistence & World Impact**

Playlist, station position, voice volume, learned radio facts and vehicle sound changes save. NPC radio reports react to only confirmed local news. An owned club retains sound adjustment and complaint history.

**5. Contextual HUD/UI Rules**

Captions name voice, tone, important sound and direction. Radio information appears on change for 3 s. Streamer mode swaps all copyright-risk player imports and personal names.

**Acceptance checks**

- [ ] Important speech intelligibility exceeds 95 percent in the listening test
- [ ] Every critical sound has caption or haptic equivalent
- [ ] No station or cue jumps when driving between areas

## SYS-63. Voices and cinematic performance

**1. Exact Mechanics & Inputs**

Luciana and Jordan have quiet, normal, shouted, injured, winded, cold, intoxicated and emotional recording groups. Core cast has distinct vocabulary, rhythm and silence. Scenes prepare eye lines, breathing, props and body rhythm before lines. Players can choose replies without filming every person in a single alternating shot.

**2. States & Transitions**

APPROACH, CONVERSATION, CHOICE, INTERRUPTION, PERFORMANCE and RETURN. A choice waits at least 8 s, or has no time limit through accessibility. Interruption has its own response. Return hands movement back while a natural final gesture finishes.

**3. Edge Cases & Failure Modes**

Dialogue does not repeat previous explanation; tags choose what a speaker knows. If a face or voice asset is absent, reviewed local performance or subtitle-only alternative runs without fake generated impersonation. Clothing, wound, time, weather and props match actual state. A dead or absent character never appears in ordinary scene.

**4. Persistence & World Impact**

Heard lines, topics, promises, body state and learned facts save. Campaign journals can replay subtitles and audio. Significant bystanders can refer to actual events they knew.

**5. Contextual HUD/UI Rules**

Subtitles name and position the speaker. Choices describe intention in under seven words and add tone if needed. Cinematic borders are off by default to preserve viewport.

**Acceptance checks**

- [ ] Props, time, weather and outfit match before and after scenes
- [ ] Every choice and interruption has a finished response
- [ ] Speaker captions remain correct when several people speak

**Stations**

| Station | Genre | Host | Identity | Schedule |
|---|---|---|---|---|
| Porchlight 88.1 | Soul and slow funk | Miss Opal Reed | Retired bus driver who dedicates songs to stops | 05:00 Commute Soul; 12:00 Kitchen Hour; 20:00 Low Lamp; 01:00 instrumentals |
| Neon Tide 91.7 | Synthwave and house | DJ Osei Vale | Speaks like a lighthouse with a crush | 10:00 Pool Steps; 18:00 Convertible; 23:00 Perihelion live; 05:00 Fade |
| Radio Medianoche 94.3 | Son, bolero and tropical fusion | Benito Paz | Tells one true story and one better one | 06:00 Cafecito; 13:00 Family Table; 21:00 Live from Contrabajo |
| Mapou FM 96.9 | Kompa and Caribbean jazz | Odessa Prosper | Community news before every chart | 07:00 Market Prices; 15:00 School's Out; 19:00 Kompa Night; 22:00 Marchand After Dark |
| Rust 101.5 | Southern rock and garage | Vic Orme | Former preacher, current mechanic | 09:00 Engine Block; 17:00 Highway Mass; 00:00 Dead Riders' Requests |
| Overpass 103.3 | Hip-hop | Snap and Ledge | Two friends who disagree on every ranking | 11:00 Lunch Bars; 16:00 Freestyle Line; 21:00 New Concrete |
| Square Wave 105.0 | Experimental electronic | No host; numbered voices | Puzzles hidden in the sequence | 00:00-24:00 blocks of 47 minutes; code at 03:12 |
| Sawgrass AM 740 | Country and folk | Mabel Yoakum | Weather, bait and heartbreak | 04:30 Trapline; 12:00 Swap Shop; 18:00 Porch Singers |
| Peak Classical 98.2 | Orchestral and piano | Dr. Sol Avenda | Whispers during quiet passages by accident | 06:00 Mist; 14:00 Rehearsal Tapes; 20:00 Full Concert |
| Leonia Talk 610 | Talk radio | Grant Mulvaney and Trish Cole | Outrage and the producer who corrects it | 07:00 Morning Verdict; 11:00 Ask a Lawyer; 16:00 Traffic Rage; 21:00 Repeats |
| Coastline News 89.9 | News, traffic and weather | Hollis Grady | Never raises his voice, even in V09 | Bulletins at :00 and :30; traffic :10; weather :20 with Ingrid Falk |
| Marvelwake Magic 107.9 | Theme-park pop | Captain Wink | Contractually cheerful, privately tired | 09:00 Gate Party; 15:00 Parade Mix; 22:00 Captain Wink Unscripted |

**Original tracks**

| No. | Title | Fictional artist | Station | Key and tempo | Main use |
|---|---|---|---|---|---|
| 1 | Room Nine | The Sea Grapes | Porchlight 88.1 | D minor, 78 | Bond theme; motel scenes |
| 2 | Last Bus With Lights On | Opal Jeantin Choir | Porchlight 88.1 | A-flat major, 84 | D10 evenings |
| 3 | Borrowed Sugar | Clyde & Sons | Porchlight 88.1 | F major, 96 | Diner scenes |
| 4 | High Water Mark | Renny Fields | Porchlight 88.1 | C minor, 72 | After II12 |
| 5 | Copper Stairs | Osei Vale | Neon Tide 91.7 | E minor, 122 | Club Perihelion |
| 6 | Glass Causeway | Laguna 24 | Neon Tide 91.7 | B minor, 108 | Night driving |
| 7 | Your Face in the Windscreen | Voltra Hearts | Neon Tide 91.7 | F-sharp minor, 116 | Race lobby |
| 8 | Pastel Emergency | Mint Condition Blue | Neon Tide 91.7 | G major, 128 | Azure Room |
| 9 | Cortadito | Trío Alameda | Radio Medianoche 94.3 | A minor, 104 | D07 morning |
| 10 | La Costura | Marisol y el Barrio | Radio Medianoche 94.3 | D minor, 92 | Marisol's theme |
| 11 | Doble Nueve | Benito Paz Quinteto | Radio Medianoche 94.3 | G minor, 126 | Domino Friday |
| 12 | No Me Esperes a las Nueve | Vera Cruz | Radio Medianoche 94.3 | E minor, 88 | Curfew scenes |
| 13 | Tin Roof Weather | Jean Cadet Band | Mapou FM 96.9 | B-flat major, 118 | Kompa night |
| 14 | Market Before Seven | Mireille & the Scales | Mapou FM 96.9 | F major, 112 | D08 day |
| 15 | Porch to Porch | Lakay Horns | Mapou FM 96.9 | C major, 124 | III11 escape |
| 16 | Cannery Bell | The Prospects | Rust 101.5 | E major, 132 | Iron Pelicans theme |
| 17 | Bad Bridge, Good Brakes | Kickstand Pike | Rust 101.5 | A major, 148 | Bike races |
| 18 | Two Lanes to Gellhorn | Halvard County | Rust 101.5 | D major, 120 | D16 highway |
| 19 | Four Percent Grade | Mother Stroud | Rust 101.5 | G minor, 98 | II04 ride |
| 20 | Overpass Theory | Ledge | Overpass 103.3 | C minor, 90 | D10 day |
| 21 | Rent Due Riddim | Snap Pruett | Overpass 103.3 | F minor, 142 | I02 chase |
| 22 | Calculator Watch | Tally's Nephew | Overpass 103.3 | B minor, 86 | Business montage |
| 23 | Forty-One Houses | Lyric Row All-Stars | Overpass 103.3 | E-flat minor, 94 | After II05 |
| 24 | Empty Squares | Null | Square Wave 105.0 | Atonal, 100 | II06 puzzle |
| 25 | Fan Noise Cycle | Server Hall C | Square Wave 105.0 | D drone, 60 | Hacking tension |
| 26 | 03:12 | Unnumbered | Square Wave 105.0 | F-sharp, 133 | Hidden code |
| 27 | Ask How It Was Yesterday | Old Gar & June | Sawgrass AM 740 | G major, 76 | Grassrivers theme |
| 28 | Swap Shop Waltz | The Trapline Three | Sawgrass AM 740 | D major, 3/4 at 108 | Rural driving |
| 29 | Prop Wash | Clement Dufresne | Sawgrass AM 740 | A major, 138 | Airboat races |
| 30 | The Gate at 03:17 | Leonia Chamber Players | Peak Classical 98.2 | C-sharp minor, 54 | V10 |
| 31 | Observatory Variations | Avenda | Peak Classical 98.2 | E major, 66 | D20 night |
| 32 | Above the First Order | Leonia Chamber Players | Peak Classical 98.2 | D minor, 70 | V12 climb |
| 33 | Wink and Wave! | The Marvelwake Band | Marvelwake Magic 107.9 | C major, 140 | Theme park gate |
| 34 | Everybody's Favourite Queue | Captain Wink | Marvelwake Magic 107.9 | F major, 126 | Park rides |
| 35 | Captain Wink Is Tired | Captain Wink | Marvelwake Magic 107.9 | A minor, 68 | Night programme |
| 36 | Last Light | The Sea Grapes | Porchlight 88.1 | D major, 74 | E05 credits; answers track 1 |

**Podcasts.** *Who Moved the Water?* presents Teo and Ingrid's eight-part investigation; episodes unlock through actual evidence. *Two Chairs, One Mug* is a six-part comedy about people reviewing abandoned furniture. *Soft Launch* follows cape workers through five launch stories. Each episode lasts 7-12 minutes, can pause at any point and has a transcript.

**Dynamic news.** Every bulletin has opening, confirmed event, local effect, correction where required, traffic and weather. Police scanner speech uses names only when SYS-20 permits identification.

---

# Chapter 36. Engineering

## SYS-64. Runtime and content architecture

**1. Exact Mechanics & Inputs**

Unreal Engine 5, locked to one tested production release, is the recommended base because world partitioning, virtualised geometry, dynamic lighting, large crowds and networking are available in one tool set. C++ owns simulation and transactions; Blueprints own presentation; mission beats use validated graphs. Data tables use stable IDs from the supplied JSON source. Mobile uses the same rules and separately cooked geometry, lighting and interiors.

**2. States & Transitions**

SOURCE, IMPORTED, VALIDATED, BUILT, TESTED, RELEASED and RETIRED. Content moves only after its schema, references, access, performance and accessibility checks. Runtime uses BOOT, PROFILE, STREAM, PLAY, SUSPEND and SHUTDOWN with a clear owner for each transition.

**3. Edge Cases & Failure Modes**

Unsupported platform features select a declared fallback at build time. A corrupt data table refuses the build and identifies its row. Slow asynchronous work never blocks the save thread. Engine update tests run in a separate branch. No asset can enter without source, rights, owner and approved age rating.

**4. Persistence & World Impact**

Global services are Save, Clock, Economy, Evidence, Weather, District, Relationship and Mission. Every mutation enters one transaction or event record, which other systems consume. Definitions are separate from changing campaign data. Tools show which content depends on an item.

**5. Contextual HUD/UI Rules**

Debug screens show IDs, state, budget and event source only in development builds. Players see plain recovery messages without internal terms.

**Acceptance checks**

- [ ] Build stops on duplicate, missing or out-of-range IDs
- [ ] All service boundaries have replaceable tests
- [ ] Release packages contain no unavailable or development-only content

| Architecture area | Production solution | Main interface and boundary |
|---|---|---|
| World streaming | World Partition cells, landmark HLOD, room portals and saved deltas | ReadyForPlayer, ReadyForVehicle and CriticalReady |
| Rendering | Shared material parents, separate mobile renderer content | Visual quality never owns gameplay visibility |
| Physics | Fixed solver steps, islands, continuous collision for vehicles | Contact events sent to gameplay for damage |
| Animation | Motion matching, layered graphs, IK and facial rig | Gameplay owns money, damage and ownership commits |
| AI | Utility planner, authored behaviours, crowd entities and schedule database | Observation events only; no player hidden-state query |
| Save | Versioned record store, immutable content IDs, append journal and atomic swap | Transactions with one writer |
| Audio | Event-based middleware or native metasounds after comparison test | Semantic events and category priority |
| Mission | Beat graph, gate rules, actor reservations and rollback snapshot | CommitChoice, CommitReward and Recover |
| UI | Unified state broker with common controller and touch navigation | RequestCue and ReleaseCue, never direct permanent widgets |
| Vehicles | Component data, tyre-surface solver, damage and identity records | Input intent, condition and transaction events |
| Environment | Region weather, local depth cells, surface state and power graph | Changes published to eight dependent systems |
| Data pipeline | Pipe source files, JSON export, schema validation and engine import | Stable IDs; localised display names |
| Assets | Version control, dependency graph, automated naming, rights record and budgets | Reviewed submit, reproducible build |
| Online | Host-authoritative simulation, encrypted session and state deltas | One story owner; server-validated rewards |

**Frame budgets (milliseconds)**

| Work | PC High 60 fps | Console Performance 60 fps | Console Quality 30 fps | Mobile High 30 fps |
|---|---|---|---|---|
| CPU gameplay and AI | 4.2 | 4.4 | 7.5 | 7.0 |
| CPU physics and vehicles | 2.4 | 2.6 | 4.2 | 4.4 |
| CPU animation | 2.0 | 2.1 | 4.0 | 3.8 |
| CPU streaming, audio, network and UI | 2.6 | 2.8 | 5.0 | 5.2 |
| CPU reserve | 2.3 | 2.0 | 5.0 | 5.0 |
| CPU frame total | 13.5 | 13.9 | 25.7 | 25.4 |
| GPU geometry and shadows | 4.8 | 5.0 | 9.0 | 8.5 |
| GPU light, reflections and effects | 5.8 | 5.5 | 12.0 | 8.0 |
| GPU materials, post and interface | 3.6 | 3.7 | 7.2 | 8.0 |
| GPU frame total | 14.2 | 14.2 | 28.2 | 24.5 |

CPU rows describe the critical path after parallel work, not total core time. The remaining interval absorbs operating system, synchronisation and spikes.

| Target | Hardware class | Resolution and speed | System / graphics memory budget | Initial load / switch / restart |
|---|---|---|---|---|
| PC Ultra | 8 modern cores, 32 GB, 16 GB graphics, NVMe | 4K upscaled at 60 fps | 20 / 13 GB | 15 / 4 / 5 s |
| PC High | 6 modern cores, 16 GB, 8 GB graphics, SSD | 1440p upscaled at 60 fps | 12 / 7 GB | 25 / 6 / 7 s |
| Console Quality | Current full-power console | 1440-1800p dynamic at 30 fps | 12.5 GB shared | 18 / 4 / 5 s |
| Console Performance | Current full-power console | 1080-1440p dynamic at 60 fps | 11.5 GB shared | 18 / 4 / 5 s |
| Mobile High | 2024-class flagship or tablet, 12 GB RAM | 720-1080p upscaled at 30 fps | 4.2 GB shared | 35 / 8 / 10 s |
| Mobile Base | 8 GB device from supported list | 540-720p upscaled at 30 fps | 3.0 GB shared | 50 / 10 / 14 s |

Lower-memory current consoles need a separate budget test before approval. Mobile installs districts and high-detail interiors as optional packages; all required story content remains available. Continuous 20-minute heat tests determine approved settings, not a short peak benchmark.

---

# Chapter 37. Multiplayer

## SYS-65. Optional two-player co-op

**1. Exact Mechanics & Inputs**

The session host owns one campaign or activity world. Host chooses Luciana or Jordan; guest receives the other. Invite friend, choose privacy and drop in at a safe location. Driver, passenger, navigator, cover, access, crane and social roles use physical positions and character skills. Each can revive twice per mission. Shared missions require both approval at permanent choices.

**2. States & Transitions**

INVITED, CONNECTING, SYNCHRONISING, TOGETHER, APART, INTERRUPTED, HOST HANDOVER and SEPARATED. Free roam supports the full state; missions maintain 600 m unless the beat permits more. Guest joins a mission at a checkpoint within 45 s. Host migration applies only to activities, not canonical campaigns.

**3. Edge Cases & Failure Modes**

Movement predicts locally and corrects smoothly; shots, money and loot require authoritative confirmation. Lag above 180 ms shows a warning, above 350 ms disables competitive reward and 8 s interruption starts recovery. Reserved seats and items prevent conflict. Friendly control cannot remove a partner's choice. Anti-cheat combines validated state, impossible-value checks, sanctions and appeal; it does not inspect unrelated files.

**4. Persistence & World Impact**

Host campaign choices persist for host. Guest receives personal skill, cosmetic, money allowance capped at 25 percent of mission base, and an activity completion mark if qualified. Host property stays with host. Disconnection creates a verified checkpoint and lets AI continue the partner.

**5. Contextual HUD/UI Rules**

Partner name appears only at session start, request, distance or danger. A map request displays the partner. Decision screen shows both answers and explains disagreement. Voice chat is optional, moderated and off in cinematics unless both choose otherwise.

**Acceptance checks**

- [ ] Ten minutes at 150 ms and 2 percent packet loss produces no duplicate reward
- [ ] Guest exit never blocks a mission
- [ ] Single-player starts, saves and completes with no online service

---

# Chapter 38. Accessibility

## SYS-66. Accessibility and player settings

**1. Exact Mechanics & Inputs**

Adjust subtitles for size, background, name, tone and direction; separate colour modes for text, map and markers; UI scale 80-200 percent; full input remapping; hold or toggle; aim magnet 0-100; steering and lane support; driving speed limits; timing windows up to 250 percent; navigation tones; camera and sensitivity; mono audio; haptics; reduced flashing; and simple one-stick play. Screen-reader menus include all essential pages.

**2. States & Transitions**

Presets are STANDARD, LOW VISION, HEARING, MOTOR, COGNITIVE and COMFORT. A preset creates editable values and does not name the player. Difficulty is Story, Balanced, Skilled or Relentless with separate combat, police, economy and driving settings. Changes apply after confirmation and can revert automatically after 15 s for risky settings.

**3. Edge Cases & Failure Modes**

Conflicts explain the affected inputs. Remapping always reserves an accessible reset. High-contrast mode works in fog, smoke and Focus. No puzzle depends only on colour or sound. Reduced mechanics can skip repetitive precision but not hide content or story outcome. Critical fast choices can pause.

**4. Persistence & World Impact**

Preferences save on device and in cloud, with controller-specific mappings. They never appear in world profile or lower rewards. A new character inherits comfort settings unless the player asks for separate ones.

**5. Contextual HUD/UI Rules**

Accessibility appears in first launch before story and in all pause menus. A practice space previews audio, driving, combat, dialogue and navigation. Assistance messages are brief and dismissible.

**Acceptance checks**

- [ ] Story completes using keyboard only, one controller and touch only
- [ ] Critical content passes contrast and flash test sets
- [ ] Every preference persists independently of campaign loading

| Setting | Story | Balanced | Skilled | Relentless |
|---|---|---|---|---|
| Incoming damage | 0.45x | 1.0x | 1.2x | 1.45x |
| Enemy reaction | 700-950 ms | 450-700 ms | 330-550 ms | 260-460 ms |
| Aim assistance | High, editable | Medium, editable | Low, editable | Off by default, editable |
| Driving assistance | Stability, braking and return | Stability | Reduced | Off by default |
| Economy pressure | 0.75x costs | 1.0x | 1.1x | 1.2x |
| Mission retry | Any calm checkpoint | Checkpoint | Checkpoint | Same access; fewer automatic supplies |

---

# Chapter 39. QA and Acceptance Testing

The acceptance checks printed inside each system are mandatory. The matrix below adds twelve test types for every major subsystem group. Shared infrastructure does not replace a system-specific check. Targets marked as tests are planned verification; this specification does not claim that a game build has already passed them.

### Camera, movement and controls (SYS-01-03)

| Test type | Required case |
|---|---|
| Unit | Target score picks nearest valid object in 40 layouts |
| Integration | Weapon, vehicle and panel states swap without overlap |
| Gameplay | New player opens a door, drives and exits in 3 minutes |
| Performance | Input to motion below 90 ms at 60 fps |
| Persistence | Bindings survive campaign deletion |
| Save/load | Load in crouch, water and seat |
| NPC behaviour | NPC moves aside when the player waits 2 s |
| Collision | 10,000 camera poses, no wall entry |
| Mission branch | Mission camera returns control after skip |
| Multiplayer | Two players cannot reserve one door |
| Accessibility | One-stick preset completes test course |
| Exploit | Prompt cannot be used through walls |

### Protagonists and progression (SYS-04-14)

| Test type | Required case |
|---|---|
| Unit | Monitor, profile and needs thresholds match tables |
| Integration | Switch updates clothing, money and evidence together |
| Gameplay | Player explains both characters' strengths after 1 hour |
| Performance | Remote switch below 6 s |
| Persistence | Both histories survive 30 days |
| Save/load | Load during violation countdown |
| NPC behaviour | Inactive partner follows a valid day |
| Collision | Switch never lands inside geometry |
| Mission branch | II11 creates one monitor state |
| Multiplayer | Focus does not slow the network world |
| Accessibility | Timing windows extend to 250 percent |
| Exploit | Skill repetition stops at the daily rule |

### Relationships (SYS-15-16)

| Test type | Required case |
|---|---|
| Unit | Weekly gain cap holds at 18 |
| Integration | Date uses weather, venue and schedule |
| Gameplay | Friendship route feels complete in review |
| Performance | Dialogue loads below 300 ms |
| Persistence | Memories persist to epilogue |
| Save/load | Load mid-date and resume |
| NPC behaviour | Staff recognise repeat visits |
| Collision | Dance and embrace keep safe distance |
| Mission branch | All bond bands reach an ending |
| Multiplayer | Partner choice needs both players |
| Accessibility | Dates work without sound |
| Exploit | Gifts cannot farm bond |

### Campaign (SYS-17)

| Test type | Required case |
|---|---|
| Unit | Beat graph has no dead end |
| Integration | Flags reach every later reader |
| Gameplay | Each act understood without a wiki |
| Performance | Mission start hitch below 50 ms |
| Persistence | Committed branch remains after replay |
| Save/load | Reload at each checkpoint |
| NPC behaviour | Actors recover from blocked paths |
| Collision | Mission doors and lifts clear bodies |
| Mission branch | Stealth, loud and optional paths complete |
| Multiplayer | Guest leaves at each beat |
| Accessibility | All objectives readable and spoken |
| Exploit | Abort cannot repeat a payout |

### Factions and cast (SYS-18-19)

| Test type | Required case |
|---|---|
| Unit | Influence sums to 100 |
| Integration | Standing changes prices, dialogue and patrols |
| Gameplay | Players name three factions by behaviour |
| Performance | District tick below 1 ms average |
| Persistence | Deaths and heirs persist |
| Save/load | Load during a territory conflict |
| NPC behaviour | 72 cast members complete 14 days |
| Collision | Convoys pass narrow roads |
| Mission branch | Hostile standing keeps missions reachable |
| Multiplayer | Standing belongs to host only |
| Accessibility | Faction marks use shape and text |
| Exploit | Alliance loops cannot recurse |

### Police (SYS-20-22)

| Test type | Required case |
|---|---|
| Unit | Confidence formula and thresholds match table |
| Integration | Clothing, vehicle and plate facts change independently |
| Gameplay | Players explain why they were found |
| Performance | Five-star scene within frame budget |
| Persistence | Cases age by listed duration |
| Save/load | Save during search restores last-known area |
| NPC behaviour | Officers investigate only known places |
| Collision | Roadblocks leave a passable exit |
| Mission branch | Forced-star missions release correctly |
| Multiplayer | Partner identified separately |
| Accessibility | Sight pressure has visual and haptic form |
| Exploit | Safehouse door does not clear stars in view |

### Characters and clothing (SYS-23-26)

| Test type | Required case |
|---|---|
| Unit | Slot rules reject impossible layers |
| Integration | Wetness affects skin, cloth, animation and warmth |
| Gameplay | Outfit choice understood at venues |
| Performance | Two heroes with full cloth within budget |
| Persistence | Tattoos, dirt and scars persist |
| Save/load | Reload each body band |
| NPC behaviour | NPCs react to recognised clothing |
| Collision | Hair and cloth do not enter torso |
| Mission branch | Forced outfits restore the old one |
| Multiplayer | Both players see the same outfit |
| Accessibility | Creator readable at 200 percent |
| Exploit | Clothes cannot be sold while worn twice |

### Physics and destruction (SYS-27, 53)

| Test type | Required case |
|---|---|
| Unit | Impulse caps hold |
| Integration | Broken wall updates cover and navigation |
| Gameplay | Pushing a boat feels effortful, not random |
| Performance | Largest collapse within piece budget |
| Persistence | Named damage persists |
| Save/load | Load beside unstable object |
| NPC behaviour | NPCs avoid unsafe zones |
| Collision | Bodies recover outside geometry |
| Mission branch | Loud entry changes only stated walls |
| Multiplayer | Both players push the same object |
| Accessibility | Push needs no rapid tapping |
| Exploit | Debris cannot launch the player over gates |

### World and businesses (SYS-28-34)

| Test type | Required case |
|---|---|
| Unit | Hours crossing midnight resolve |
| Integration | Supply, price and customers respond to port closure |
| Gameplay | Tester spends 3 hours without a mission |
| Performance | Boundary travel at 380 km/h has no missing ground |
| Persistence | Stock and damage persist |
| Save/load | Load inside each of 188 interiors |
| NPC behaviour | Staff arrive, work and leave |
| Collision | Every aisle fits a wheelchair route |
| Mission branch | Story closures reopen on time |
| Multiplayer | Both players may shop at once |
| Accessibility | Signs have readable transcription |
| Exploit | One register pays once per cycle |

### Wildlife and dogs (SYS-35-36)

| Test type | Required case |
|---|---|
| Unit | Population never negative |
| Integration | Pollution alters fish, birds and beach |
| Gameplay | Observers learn a warning sign |
| Performance | Largest flock below 0.8 ms |
| Persistence | Tagged animals keep identity |
| Save/load | Load during rescue |
| NPC behaviour | Animals react to people and weather |
| Collision | Birds avoid wires and glass |
| Mission branch | Optional animal goals never block story |
| Multiplayer | Dog follows its owner only |
| Accessibility | Tracking has non-colour cues |
| Exploit | Unique animals cannot be farmed |

### Nightlife and social (SYS-37-40)

| Test type | Required case |
|---|---|
| Unit | 28 tip reactions resolve |
| Integration | Camera ban blocks feed and evidence photo |
| Gameplay | Refusal is respected and understood |
| Performance | Full club stays within frame budget |
| Persistence | Bans and tips persist |
| Save/load | Load in queue and in booth lobby |
| NPC behaviour | Staff breaks and rotations occur |
| Collision | Dancers keep clear stage space |
| Mission branch | IV01 and IV03 outcomes change access |
| Multiplayer | Guest conduct affects guest only |
| Accessibility | No strobe in reduced-flash mode |
| Exploit | Refund cannot create money |

### Economy (SYS-41-44)

| Test type | Required case |
|---|---|
| Unit | Double-entry ledger balances |
| Integration | Front capacity reads real sales |
| Gameplay | Player can explain three money types |
| Performance | 10,000 transactions below 2 s in test |
| Persistence | Frozen funds return by category |
| Save/load | Interrupt each transfer step |
| NPC behaviour | Auditors use known records only |
| Collision | Bags cannot fall through floors |
| Mission branch | Ending audits read one source |
| Multiplayer | Guest reward cap holds |
| Accessibility | Money risk is text and shape |
| Exploit | Buy-sell loops lose value |

### Vehicles and combat (SYS-45-49)

| Test type | Required case |
|---|---|
| Unit | 108 cars, boats and aircraft match calibration |
| Integration | Weather, tyre and damage alter handling |
| Gameplay | New driver finishes a safe route |
| Performance | Sixty nearby vehicles within budget |
| Persistence | Trunk contents persist |
| Save/load | Load while parked, towed and impounded |
| NPC behaviour | Traffic yields to emergencies |
| Collision | High-speed impacts do not tunnel |
| Mission branch | Vehicle loss leaves mission recoverable |
| Multiplayer | Seats and trunk transactions stay unique |
| Accessibility | Drive and aim assistance complete tests |
| Exploit | Insurance cannot duplicate a vehicle |

### Property and transport (SYS-50-51)

| Test type | Required case |
|---|---|
| Unit | Bills occur once per week |
| Integration | Closed road changes bus, commuters and shops |
| Gameplay | Player completes a day without a car |
| Performance | Train interior streams below budget |
| Persistence | Furniture and tickets persist |
| Save/load | Load on moving train and ferry |
| NPC behaviour | Passengers board and alight |
| Collision | Doors never crush actors |
| Mission branch | II12 moves unique items safely |
| Multiplayer | Two players ride together |
| Accessibility | Stops announced in text and speech |
| Exploit | Fare skip charges once |

### Weather and persistence (SYS-52, 54)

| Test type | Required case |
|---|---|
| Unit | Water volume balances by region |
| Integration | Storm changes power, animals, roads and shops |
| Gameplay | Players prepare from world cues |
| Performance | Hurricane scene within frame budget |
| Persistence | Repairs persist 90 days |
| Save/load | Kill process at 1,000 write points |
| NPC behaviour | People shelter and return home |
| Collision | Floating objects respect boundaries |
| Mission branch | V10 water choice reaches epilogue |
| Multiplayer | Host owns weather and time |
| Accessibility | Storm warnings captioned |
| Exploit | Clock change grants nothing |

### AI, activities and navigation (SYS-55-60)

| Test type | Required case |
|---|---|
| Unit | Activity scores and router costs match |
| Integration | Flood updates every travel mode |
| Gameplay | Discovery works without icons |
| Performance | Crowd simulation within CPU budget |
| Persistence | Scores and known roads persist |
| Save/load | Pause and resume 112 activities |
| NPC behaviour | One citizen has one place |
| Collision | Paths clear stairs and kerbs |
| Mission branch | Ended characters give replacement activities |
| Multiplayer | Shared waypoint is optional |
| Accessibility | Map works with screen reader |
| Exploit | Repeat rewards decline as listed |

### Presentation (SYS-61-63)

| Test type | Required case |
|---|---|
| Unit | Fallback materials and voices load |
| Integration | Scenes match outfit, weather and time |
| Gameplay | Dialogue understood over a storm |
| Performance | Every tier passes five stress scenes |
| Persistence | Heard-topic state persists |
| Save/load | Load before a choice |
| NPC behaviour | Speakers face listeners |
| Collision | Props stay in hands |
| Mission branch | Every choice has a response |
| Multiplayer | Voice chat ducks correctly |
| Accessibility | Captions name direction |
| Exploit | Streamer mode hides player names |

### Platform and delivery (SYS-64-68)

| Test type | Required case |
|---|---|
| Unit | Schema refuses a bad row |
| Integration | Build imports every data table |
| Gameplay | Vertical slice review passes |
| Performance | Four-hour soak keeps memory within 5 percent |
| Persistence | Migrations keep value |
| Save/load | Cloud conflict shows both saves |
| NPC behaviour | Nightly 60-day simulation completes |
| Collision | Automated walk visits every cell |
| Mission branch | All endings finish in automation |
| Multiplayer | 150 ms and 2 percent loss is stable |
| Accessibility | Three-hour access journeys pass |
| Exploit | Impossible rewards rejected by host |

## SYS-67. Release testing and defect control

**1. Exact Mechanics & Inputs**

Every change runs static validation, unit tests, two short world simulations and affected acceptance checks. Nightly builds run 60 game days, 200 mission branch paths, save interruption, traffic, stream loops and access journeys. Weekly human review covers fun, dialogue, humour, sensitivity, motion, performance and difficulty. Defects contain build, data IDs, seed and recovery result.

**2. States & Transitions**

NEW, REPRODUCED, FIXED, VERIFIED, REOPENED and CLOSED. Severity 0 is safety, privacy or save loss; 1 blocks campaign or core access; 2 damages major feature; 3 affects minor behaviour. Alpha permits no open severity 0, beta no severity 0 or 1, release no severity 0 or 1 and an approved limit of severity 2.

**3. Edge Cases & Failure Modes**

A failed random test retains seed and state. Tests are not disabled to reach a milestone. If a fix changes another system, linked checks rerun. Exploit rewards are repaired without erasing honest progress. Performance reports use sustained worst conditions, not average alone.

**4. Persistence & World Impact**

Test evidence, approved waivers, schema versions, narrative branch coverage and device results remain with each release. Waivers have owner, reason and expiry. Player crash data requires consent and removes personal material.

**5. Contextual HUD/UI Rules**

Development tools display test status and linked failure. Public release notes explain only fixes that affect players. An error page gives recovery first and code second.

**Acceptance checks**

- [ ] 100 percent of mandatory IDs load, start or display through automated checks
- [ ] All four endings complete from uninterrupted and reloaded campaigns
- [ ] Release candidates pass every platform and access gate below

| Release gate | Required measurable result |
|---|---|
| Campaign | 67 missions, all entry gates, stealth and loud paths and all endings pass |
| State integrity | 10,000 switches, transactions and forced interruptions show zero loss or duplication |
| Performance | 99th-percentile frame time is below 22 ms at 60 fps or 40 ms at 30 fps in five stress scenes |
| Memory | Four-hour city, water, race and nightlife run ends within 5 percent of stable memory |
| World | Every district, business, listed vehicle, species and property opens in the validation world |
| Police | 500 insufficient-evidence cases never identify an innocent or undiscovered protagonist |
| Controls | All context transitions and valid ranges pass at three frame rates and four input methods |
| Save | 1,000 interrupted writes and all supported migrations recover a valid campaign |
| Adult content | Age, consent, camera and refusal rules pass each venue and named performer |
| Access | Six representative access journeys finish a three-hour mission set without external help |
| Co-op | Four-hour two-player session completes missions and recovery at stated network targets |

---

# Chapter 40. Production Roadmap

## SYS-68. Production delivery and scope control

**1. Exact Mechanics & Inputs**

Build one complete quality slice before broad world production. The first public-quality slice contains D01 and D07, one connected 2 km route, 12 real interiors, eight vehicles, 20 named people, five activities and missions P02, P04 and I01-I04. Each milestone includes playable, stable and accessible results. Every named content row owns a designer, producer estimate and test record.

**2. States & Transitions**

DISCOVERY, PROTOTYPE, VERTICAL SLICE, PREPRODUCTION, PRODUCTION, ALPHA, BETA, CERTIFICATION and RELEASE. A gate moves only when acceptance evidence passes. New scope enters after capacity review and must identify what it replaces or delays.

**3. Edge Cases & Failure Modes**

If content estimates exceed capacity by 10 percent, activity variation, statistical population and mobile optional interiors reduce first. Main missions, required locations, accessibility, save integrity and character quality remain. A central technology failure uses its proven fallback. Crunch is not an accepted capacity plan.

**4. Persistence & World Impact**

Decisions, budgets, content IDs, source rights and completed tests stay linked. Names may change through localisation keys without changing IDs. After release, fixes and performance updates take priority over additional districts.

**5. Contextual HUD/UI Rules**

The team dashboard shows blocked work, test evidence, cost and responsible person. Players receive dates only after a gate gives supported evidence.

**Acceptance checks**

- [ ] No production milestone counts a grey-box room as complete
- [ ] The vertical slice proves evidence, switching, business, save, combat and co-op together
- [ ] Every approved name has rights, sensitivity and trademark review

| Phase | Planned duration | Main deliverable | Exit condition |
|---|---|---|---|
| Discovery | 4 months | Scale tests, tone reel, rights review and core prototype | Movement and driving retain interest without missions |
| Core prototype | 8 months | Streaming, switching, police facts, one business and saves | 30-minute continuous test with no critical loss |
| Vertical slice | 10 months | D01-D07 slice at target quality | Six selected missions, all inputs and performance target pass |
| Preproduction | 8 months | Tools, budgets, full scripts and district proxies | Every content family has one final example and measured cost |
| Production 1 | 14 months | Metro, prologue and Acts I-II | Complete playable first half |
| Production 2 | 16 months | Remaining districts, Acts III-V and activity breadth | All content enters from its real gate |
| Alpha | 7 months | Complete game, replacement of temporary production assets | No missing path; all features operational |
| Beta | 7 months | Optimisation, languages and sustained testing | No severity 0-1 defect |
| Certification and release | 4 months | Platform builds, launch services and support | Every release gate signed |

Total planning case: 78 months. A capable team would vary from about 35 people in discovery to 420 at peak, with external art, audio and testing partners. This is a planning assumption, not a quotation. Tests from the vertical slice must revise schedule and cost before full production approval.

| Production pod | Primary ownership | Vertical-slice responsibility |
|---|---|---|
| Core play | Camera, movement, controls, combat, interaction | Smooth foot, weapon, vehicle and return transitions |
| World and environment | Districts, streaming, water, weather, businesses | D01-D07 route and 12 interiors |
| Characters and story | Mesh, animation, writing, voice, missions | Both protagonists and six missions |
| Society and enforcement | AI, evidence, economy, relationships | Named schedule, two witnesses and one full case |
| Vehicles and transport | Vehicles, traffic, garage, aviation, boats | Eight vehicles and one bus route |
| Presentation | UI, audio, animation, access | Clear HUD and complete access journey |
| Technology and online | Save, tools, co-op, performance, release | Atomic state and two-player recovery |
| Quality and production | Testing, planning, research, cultural review | Slice evidence, realistic full cost and trademark review |

**Highest risks**

| Risk | Early signal | Prepared response |
|---|---|---|
| City scale reduces quality | One interior exceeds its budget by 20 percent | Reuse construction elements while keeping individual layout and story; reduce noncritical volume |
| Systems contradict one another | Same event produces two truths | One event ledger and nightly 60-day simulation |
| Mobile limits compromise design | Heat drops below 30 fps after 12 minutes | Mobile cooked world, actor budget and streamed interior packages |
| Adult content loses dignity or platform approval | Review finds unclear refusal or age state | Remove the scene until rules and presentation pass |
| Animation workload expands | Interactions need many unique clips | Contact-point system plus authored story exceptions |
| Mission branches multiply cost | Shared beat becomes three full missions | Keep separate world result and restrict unique geometry |
| Name or resemblance conflict | Trademark or creative review flags a term | Change display names through localisation; IDs and data remain |
