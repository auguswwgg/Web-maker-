# VIBE CITY: LEONIA, Volume 4

*Characters, Animation and Physics. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 12. Character Anatomy
- Chapter 13. Clothing and Customization
- Chapter 14. Animation
- Chapter 15. Physics

---

# Chapter 12. Character Anatomy

## SYS-23. Human mesh, skin and condition

**1. Exact Mechanics & Inputs**

Every human uses an anatomically continuous mesh; blocky forms and mannequin joints are rejected. Hero meshes target 95,000-140,000 triangles including head, or a virtualised equivalent; secondary cast 45,000, close crowd 18,000 and far crowd 2,500 or impostor. Heroes use 340 body joints, 72 facial action shapes, 24 muscle groups and 18 soft-tissue zones. Skin uses 4K hero face, 2K body and tiled 0.15 mm pore detail. Layers include oil, veins, flush, sweat, water, dust, mud, soot, blood, bruise and scar.

**2. States & Transitions**

DRY becomes DAMP, SWEATING or WET. Water dries in 8-24 minutes based on heat and wind. Dust starts at 20 m of travel, mud from material contact. Bruises move red, purple, green and faded over 7 days. Wounds are FRESH, DRESSED, HEALING and SCAR. Ageing adjusts folds, tissue and hair over campaign time without changing identity.

**3. Edge Cases & Failure Modes**

Clothing covers muscle and nudity correctly under every camera. If a body texture is missing, a neutral skin material replaces it, never a grey mannequin. Soft-tissue movement clamps to 4 cm and disables at low tiers. Children use separate simple health behaviour with no damage or intimate customisation. Nudity follows the player's display setting without changing consent or access rules.

**4. Persistence & World Impact**

Scars, body composition, stains and wetness save by body region. Seven game years of possible ageing create at most 12 percent facial change. Washing removes matter but not healing wounds.

**5. Contextual HUD/UI Rules**

Condition is primarily visible. A mirror permits inspection. Medical warnings follow SYS-12. No skin overlay covers the camera unless distortion settings permit it.

**Acceptance checks**

- [ ] Heroes remain anatomically continuous at 0.5 m view
- [ ] Every mark stays on the correct body region after save and tier changes
- [ ] Skin tones receive correct exposure in noon, club and moonlight test scenes

---

# Chapter 13. Clothing and Customization

## SYS-24. Wardrobe

**1. Exact Mechanics & Inputs**

Each outfit has 15 slots: underlayer, upper, middle, outer, lower, socks, shoes, gloves, hat, eyes, mask, bag, watch, jewellery and ankle. Shops permit walking around while trying items. Save 40 named outfits per character. Materials define heat, water, noise, cover, formality, recognition and movement. Hero cloth uses up to 12,000 simulated points on high tier; distant clothing is skinned.

**2. States & Transitions**

OWNED, WORN, STORED, SENT TO TAILOR, DAMAGED and LOST. Wetness increases weight 5-22 percent; tears grow only on impact; a wash takes 2 h. Quick changes require shelter. Venue rules evaluate formality 0-100 and visible weapons.

**3. Edge Cases & Failure Modes**

Layer compatibility prevents impossible combinations. Skeletal retargeting has six body bands plus fitted corrections. If simulation exceeds stretch limits, it returns to its skinned pose. Shared clothing requires a compatible size and explicit transfer. Hidden weapons obey pocket volume.

**4. Persistence & World Impact**

Dirt, water, blood, tears, tailoring, colour and owner persist. NPCs compare clothing with crimes and earlier meetings. Donated garments may appear on residents after 3 days. Destroyed unique clothes can be bought back from photographs once.

**5. Contextual HUD/UI Rules**

Wardrobe opens only at storage or shops. It shows heat, formality, concealment and recognition. On the street, condition is visual and mission-critical clothing gives one contextual prompt.

**Acceptance checks**

- [ ] Every garment supports six body bands without exposed gaps
- [ ] Wet, dirty and torn states survive a save
- [ ] Clothing changes recognition by the exact authored value

| Wardrobe family | Distinct original line | Simulation | Recognition / main use |
|---|---|---|---|
| Casual | Vero Porch pastel cotton | Loose sleeves, sun fading | 12 / low suspicion |
| Luxury | Maison Solène sculpted silk | Layered drape | 28 / formality 85 |
| Streetwear | Overcast oversize graphics | Hood and pocket weight | 24 / urban access |
| Original designer | House of Marrow bone seams | Rigid plus cloth | 48 / memorable events |
| Swimwear | Tideglass recycled knit | Wet cling without mesh loss | 20 / water |
| Beachwear | Salt & Linen gauze | Wind and wetness | 15 / heat |
| Clubwear | Perihelion mesh and sequins | Light-reactive strands | 42 / dance venues |
| Stage outfit | Ninth Curtain harness, bikini and cape sets | Fringe and secure support | 55 / performance only |
| VIP outfit | Meridian black enamel set | Structured fabric | 38 / private status 70 |
| Suit | Belmonte House cut | Lapel and trouser break | 25 / social trust |
| Formal | Eleven Rains gown and dinner jacket | Long hem | 35 / gala |
| Workwear | Berth Six canvas | Wear at knees | 14 / job disguise |
| Tactical | Calder field layers | Strap and plate motion | 45 / danger |
| Motorcycle | Rust & Sermon waxed armour | Abrasion | 34 / crash protection |
| Sportswear | Baseline Kin mesh | Sweat response | 13 / stamina heat |
| Mask | Null Parade folded face | Breath flutter | 5 at rave, 40 in bank |
| Disguise | Two Coats reversible set | Two-state cloth | Building dependent |
| Accessory | Orris glove and scarf range | Hand contact | 4-18 |
| Watch | Tidal Chrono blue bezel | Rigid contact | 5 / dive timing |
| Jewellery | Bright Vein name chain | Collision against neck | 10 / named association |
| Footwear | Kin mud boot, city trainer, dance heel | Sole wear and prints | Surface dependent |

## SYS-25. Face, hair, tattoos and grooming

**1. Exact Mechanics & Inputs**

Adjust 34 facial shapes within identity limits, height within 6 cm of the canonical height, body frame, skin details, eyes, brows, makeup, nails, piercings, scars and hair. Hair grows 1.2 cm per 30 days. Tattoos use projected layers with body position, rotation, 20-200 percent scale, colour, opacity and order. Limits are 64 layers per character and 12 at one skin point.

**2. States & Transitions**

DESIGN, CONSENTED, APPLIED, HEALING, SETTLED and REMOVED. Healing lasts 5 days and swimming in the first 24 h lowers quality by 5 percent. Hair moves between growth ranges naturally. Laser removal needs three visits seven days apart. Hero facial changes made after the prologue require a mirror scene.

**3. Edge Cases & Failure Modes**

Tattoos wrap around seams and muscle, disappear under clothing and avoid eyes. Offensive shared designs are filtered. Hair penetrating clothes selects collision strands or a tied variant. Severe body-shape changes regenerate projections, not positions. Undo is free before payment.

**4. Persistence & World Impact**

Artist, date, ageing, sun fading, hair length and removal traces save. Prison, club and family marks carry faction meaning. Police use visible tattoos as confidence 12-35 evidence.

**5. Contextual HUD/UI Rules**

The studio shows a free 3D preview, exact price and visibility with worn outfits. Applied customisation has no gameplay overlay.

**Acceptance checks**

- [ ] Tattoo position error is below 2 mm on hero tiers
- [ ] Layers render in saved order beneath clothing
- [ ] Cancelled designs create no charge or mark

---

# Chapter 14. Animation

## SYS-26. Procedural animation

**1. Exact Mechanics & Inputs**

Motion matching selects locomotion from pose, speed, terrain and intention, with blend trees on lower tiers. Foot IK handles 45 cm height variation, hand IK handles doors, wheels, reloads and guards. Turning preserves momentum. Interactions use reach, contact, hold and release markers. Facial speech layers viseme, eye focus, emotion and breath. Each weapon category has draw, aim, reload, obstruction and injured variants.

**2. States & Transitions**

LOCOMOTION, UPPER ACTION, FULL ACTION, REACTION, BALANCE and RAGDOLL use explicit priority. A reload may be cancelled before 72 percent without ammunition gain. A stumble has a 0.35 s recovery input. Limp blends from 0 to 1 by leg injury. Door and vehicle actions reserve their contact points.

**3. Edge Cases & Failure Modes**

IK turns off above 35 degrees or 0.55 m correction. Missing clips use the same category's safe clip. Two-person action aborts if separation exceeds 25 cm. Animation events are advisory; damage and inventory are committed by gameplay code. Clothing corrects shoulder and thigh volume.

**4. Persistence & World Impact**

Injury, fitness, emotion, age, footwear and weapon familiarity influence movement. Personal gestures develop with relationships. Pose is not saved; safe state and action completion are.

**5. Contextual HUD/UI Rules**

Animation conveys effort before interface. A failed interaction returns hands naturally and gives one short reason only when unclear.

**Acceptance checks**

- [ ] Foot slide stays below 3 cm on hero characters
- [ ] Reload, door and vehicle interruptions cannot duplicate state
- [ ] Every injury has traversal and interaction coverage

| Motion family | Required set |
|---|---|
| Ground | Idle, walk, jog, run, sprint, crouch, stealth, slope, stairs, starts, stops and turns |
| Air and height | Jump, short landing, roll, hard landing, fall, chain-link climb, ledge, ladder and vault |
| Water | Wade, swim, dive, breath distress, boat reach and exit |
| Balance and hurt | Stumble, catch, shoulder hit, left limp, right limp, ribs, dizziness and assisted walk |
| Vehicle | Four door types, bike mount, boat board, airboat climb, passenger, eject and injured exit |
| Contact | Register, handle, bag, carry, body support, wheel push, boat push, pet and shared meal |
| Social | Listen, interrupt, embrace with consent, refuse, dance, pay, comfort, lie and grieve |

---

# Chapter 15. Physics

## SYS-27. Physical interaction and active ragdoll

**1. Exact Mechanics & Inputs**

Physics runs at 60 Hz with 120 Hz vehicle and character-contact substeps where available. Pushing requires a valid surface and stance; steady rhythm changes force from 120 to 850 N by strength. Mud and sand resistance come from surface state. Active ragdoll matches a recovery pose with muscle strength 0-1. Balance uses centre of mass, foot support, load, intoxication and wind.

**2. States & Transitions**

STABLE, OFF BALANCE, CATCHING, FALLING, LIMP and RECOVERING. Recovery starts when body speed stays below 0.6 m/s for 0.5 s. PUSHING begins only when force exceeds resistance or can create useful movement. A partner adds force but cannot occupy the player's footing.

**3. Edge Cases & Failure Modes**

Maximum contact impulse prevents launches. Fast vehicles use continuous collision. Bodies never recover inside geometry. A pushed object stops at road, cliff and mission safety barriers. Sleeping objects wake on damage, water or nearby motion. Low tiers use animation-led falls.

**4. Persistence & World Impact**

Mission props, stuck owned vehicles, broken barriers and body positions save when important. Ordinary debris remains for 1-3 game hours within its area budget. Strength and mud alter effort across later actions.

**5. Contextual HUD/UI Rules**

Pushing uses body angle, sound and one effort arc. Impossible weight gives "Too heavy" once. Ragdoll recovery has no button-mash requirement.

**Acceptance checks**

- [ ] The same push at 30 and 120 fps differs by less than 5 percent
- [ ] No impact launches a standing human beyond the authored maximum
- [ ] Boats and vehicles can be freed from every recoverable mud volume
