# VIBE CITY: LEONIA, Volume 9

*Properties, World Simulation and Interface. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 26. Properties
- Chapter 27. Transportation
- Chapter 28. Weather
- Chapter 29. Persistence
- Chapter 30. Artificial Intelligence
- Chapter 31. Side Activities
- Chapter 32. Navigation
- Chapter 33. HUD and UI

---

# Chapter 26. Properties

## SYS-50. Homes, safehouses and commercial property

**1. Exact Mechanics & Inputs**

Buy, rent, inherit or restore a listed property after viewing. Sleep, cook, clean, store, invite, furnish, work and change protagonist inside. Furniture uses a 10 cm grid or free placement with collision checks. Privacy lowers search trace, comfort improves rest and storage controls physical volume.

**2. States & Transitions**

LISTED, VIEWED, RENTED, OWNED, SHARED, SEARCHED, DAMAGED, REPOSSESSION NOTICE and LOST BY STORY. Trace rises when seen entering or using a known vehicle and falls 5 percent per quiet day. A safe search starts at 60. The II12 loss of Room 9 is mandatory.

**3. Edge Cases & Failure Modes**

Characters and unique items are safely moved before a property becomes unusable. Furniture cannot block every exit. Shared owners approve sales. If all homes are unavailable, Walt or a district contact offers a bed. Invited NPCs respect travel and closing times.

**4. Persistence & World Impact**

Interiors, ownership, bills, damage, guests, stash and use history save. Property affects neighbourhood friendship and police suspicion. A treated injury heals faster in comfortable homes. Commercial buildings run through SYS-32.

**5. Contextual HUD/UI Rules**

Purchase page lists cost, weekly cost, privacy, storage, comfort and route. Search trace appears only after a protagonist finds a clue. Bills use one weekly message.

**Acceptance checks**

- [ ] Every listed property has sleep, save, storage and character switching except shared public-event periods
- [ ] Owned items survive property loss
- [ ] Bills change once and never repeat on load

### Motels (1)

**PR01. Sea Grape Motel Room 9**, Ocean Beach (D01). One room, two beds, humming fridge, sea-grape curtain.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $0 | $70 | 40 | 1 | 1 | 35 | 25 |

**Customisation:** Posters, lamp, bedspread. **Visitors:** Walt with mail; Biscuit the dog.

### Apartments (3)

**PR02. Domino Club Loft**, Little Havana (D07). Attic bed over the card room, copper mirror.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $18,000 | $60 | 55 | 0 | 2 | 60 | 38 |

**Customisation:** Rugs, bed, record player. **Visitors:** Esteban and Marisol.

**PR05. North Vibe 4C**, North Vibe (D02). Terrazzo studio with band-shell view.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $84,000 | $180 | 90 | 1 | 2 | 45 | 55 |

**Customisation:** Three palettes, fold bed. **Visitors:** Plaza neighbours.

**PR06. Lyric Row Walk-up**, Overtown (D10). Brick front room, porch, shared stair.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $62,000 | $120 | 85 | 0 | 2 | 50 | 52 |

**Customisation:** Porch furniture, kitchen. **Visitors:** Renata and Opal.

### Garages (4)

**PR03. Dry Dock Trailer**, The Keys (D15). Aluminium trailer and boat rack.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $22,000 | $45 | 80 | 2 | 1 | 55 | 30 |

**Customisation:** Awning, bunk, tools. **Visitors:** Beatrice and Yusra.

**PR22. Pearl Garage Annex**, North Vibe (D02). Eight-car room, dyno and sofa.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $275,000 | $480 | 260 | 8 | 3 | 52 | 40 |

**Customisation:** Lights, lifts, trophy wall. **Visitors:** Tomasin and Kenji.

**PR23. Pier Garage**, Port Gellhorn (D16). Six bays below the closed carousel.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $128,000 | $210 | 210 | 6 | 2 | 66 | 35 |

**Customisation:** Bike racks, carousel lights. **Visitors:** Lourdes and Jonah.

**PR24. Apron Hangar 5**, International Airport (D13). Aircraft hall, bunk and office.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $1,450,000 | $3,300 | 900 | 12 | 4 | 63 | 48 |

**Customisation:** Aircraft paint, office. **Visitors:** Beatrice.

### Underground facilities (3)

**PR04. Polar Crown Ice Plant**, Wynwood (D09). Cold vault, workshop, dormitory, planning floor.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $0 | $240 | 600 | 6 | 4 | 78 | 45 |

**Customisation:** Room modules and murals. **Visitors:** Crew and residents.

**PR27. Marlow Speakeasy**, Ocean Beach (D01). Drained pool, bar, secret stairs.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $690,000 | $1,200 | 310 | 0 | 4 | 90 | 74 |

**Customisation:** Stage, bar, meeting room. **Visitors:** Club performers and allies.

**PR28. Rim Mine Shelter**, Meteorite Craters (D20). Ore room, observatory cable, bunk.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $240,000 | $260 | 720 | 4 | 3 | 97 | 33 |

**Customisation:** Radio, garden, workshop. **Visitors:** Elias if safe.

### Luxury apartments (3)

**PR07. Solace Penthouse 58**, Brickell (D06). Two floors, plunge pool, art wall.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $3,200,000 | $7,800 | 400 | 4 | 5 | 42 | 96 |

**Customisation:** Six design themes, sound sweeps. **Visitors:** Kiki and private chef.

**PR08. Bayline 22B**, Brickell (D06). Glass living room, wine wall.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $890,000 | $2,100 | 240 | 2 | 4 | 48 | 82 |

**Customisation:** Finishes, balcony garden. **Visitors:** Noor and concierge.

**PR09. Courthouse Lofts 7**, Downtown (D05). Former archive with iron shelves.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $620,000 | $1,600 | 300 | 2 | 4 | 64 | 75 |

**Customisation:** Library, studio, office. **Visitors:** Simone.

### Beach houses (2)

**PR10. Pelican Porch**, Marlin Shoals (D32). Wood cottage, outdoor shower, surf room.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $410,000 | $750 | 180 | 2 | 2 | 58 | 70 |

**Customisation:** Hammock, boards, stove. **Visitors:** Ingrid and surfers.

**PR11. Railway House**, The Keys (D15). Stilt house with a boat hoist.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $760,000 | $980 | 260 | 2 | 3 | 80 | 78 |

**Customisation:** Dock, bridge telescope. **Visitors:** Yusra.

### Mansions (3)

**PR12. Casa Marejada**, Vice Point (D04). Nine rooms, indoor garden, jetty.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $5,400,000 | $12,500 | 700 | 8 | 5 | 55 | 98 |

**Customisation:** Wings, pool, staff. **Visitors:** Faction leaders.

**PR13. Van Aubrey Estate**, The Islands (D11). Ballroom, gallery, hidden dry dock.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $14,800,000 | $29,000 | 1200 | 14 | 5 | 88 | 100 |

**Customisation:** Public museum or private home after ending B. **Visitors:** Curators or remaining Circle.

**PR14. Mango House**, Cutler Shade (D28). Coral-stone rooms, veranda, cistern.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $2,650,000 | $5,100 | 580 | 6 | 3 | 82 | 88 |

**Customisation:** Orchard, stable, music room. **Visitors:** Marisol and Ottavia's heir.

### Rural houses (5)

**PR15. Yoakum Stilt Cabin**, Grassrivers (D14). One room, screened sleeping porch, radio.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $68,000 | $90 | 130 | 1 | 1 | 92 | 42 |

**Customisation:** Boat hook, stove, nets. **Visitors:** June and Delmar.

**PR16. Cane Company House 14**, Ambrosia (D17). Four rooms, pump sink, swing.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $47,000 | $75 | 140 | 2 | 1 | 70 | 40 |

**Customisation:** Paint, garden, workshop. **Visitors:** Alma and shift workers.

**PR17. Opal Ridge Cider House**, Opal Ridge (D33). Loft above presses and stone fireplace.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $285,000 | $320 | 320 | 3 | 2 | 76 | 73 |

**Customisation:** Orchard press, tasting room. **Visitors:** Growers and Magda.

**PR18. Lake Tamsin Houseboat**, Lake Tamsin (D30). Two cabins, painted deck.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $96,000 | $140 | 110 | 0 | 1 | 84 | 56 |

**Customisation:** Mooring, roof garden. **Visitors:** Water inspector.

**PR32. Shoals Lighthouse**, Marlin Shoals (D32). Four round rooms below the lamp.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $540,000 | $290 | 120 | 1 | 2 | 94 | 66 |

**Customisation:** Lamp, bookcase, bed. **Visitors:** Ingrid.

### Industrial warehouses (3)

**PR19. Berth Six Warehouse**, Port Vibe (D12). Freight bay, office, hoist.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $540,000 | $1,350 | 1500 | 10 | 3 | 46 | 28 |

**Customisation:** Loading robots, walls. **Visitors:** Mirela and dock workers.

**PR20. Junction Shed 11**, Cypress Junction (D31). Rail-side shed with sleeping office.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $330,000 | $720 | 1300 | 12 | 2 | 60 | 24 |

**Customisation:** Dock doors, paint room. **Visitors:** Percy and truckers.

**PR21. Homeland Packing House**, Homeland Flats (D29). Refrigerated bay and conveyor.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $215,000 | $410 | 1150 | 9 | 2 | 68 | 22 |

**Customisation:** Cold storage, field office. **Visitors:** Pickers' cooperative.

### Boathouses (2)

**PR25. Inlet Boathouse**, Haulover (D03). Two wet slips, loft, workshop.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $360,000 | $540 | 240 | 1 | 2 | 71 | 58 |

**Customisation:** Boat lift, lamps. **Visitors:** Yusra and rangers.

**PR26. Tamsin Dyke Boathouse**, Lake Tamsin (D30). One slip and dyke access.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $118,000 | $160 | 150 | 2 | 1 | 83 | 36 |

**Customisation:** Bait room, bunk. **Visitors:** Anglers.

### Commercial buildings (3)

**PR29. Café Medianoche**, Little Havana (D07). Café, kitchen and upstairs office.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $165,000 | $390 | 180 | 1 | 2 | 38 | 50 |

**Customisation:** Menu, tiles, stage. **Visitors:** Customers and Marisol.

**PR30. Velvet Meridian**, Downtown (D05). Three rooms, office, dressing rooms.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $1,250,000 | $4,600 | 280 | 3 | 4 | 34 | 68 |

**Customisation:** Lighting, policy, staff room. **Visitors:** Valentina and staff.

**PR31. Lyric Palm Theatre**, Overtown (D10). Auditorium, rehearsal room, tunnel.

| Price | Weekly cost | Storage | Parking | Security 0-5 | Privacy | Comfort |
|---|---|---|---|---|---|---|
| $480,000 | $1,100 | 350 | 2 | 2 | 44 | 62 |

**Customisation:** Seats, marquee, programme. **Visitors:** Marcus and choir.

---

# Chapter 27. Transportation

## SYS-51. Public and hired transport

**1. Exact Mechanics & Inputs**

Read a timetable, buy a ticket, wait, board, sit, talk and leave. City buses, rail, taxis, rideshare, ferry, water taxi, airport travel and rental cars run physically. Route changes alter real passengers. The player may watch the journey, use a phone or skip once per safe stop after all passengers settle.

**2. States & Transitions**

SCHEDULED, DELAYED, BOARDING, MOVING, HOLDING, DIVERTED, INCIDENT and CLOSED. Buses wait 8-20 s per stop; trains 35-75 s; ferries 4 minutes. A 15-minute delay informs passengers and gives a free transfer. Weather suspends individual modes.

**3. Edge Cases & Failure Modes**

Tickets pay once and cover interruption. The player cannot be ejected into traffic. Weapons and high notoriety can lead to conversation or driver refusal, not instant omniscience. A hijacked vehicle interrupts its schedule and requires staff recovery. Passengers keep destinations after transfer.

**4. Persistence & World Impact**

Named commuters recognise regular seats. Damaged routes affect work, commerce and evacuation. Pass balances, tickets, luggage and interruptions save. Taxi drivers remember conversations but have imperfect memory.

**5. Contextual HUD/UI Rules**

Timetable, platform and ticket state appear at the station or phone only. Destination announcements have captions. Skip shows actual fare and arrival time.

**Acceptance checks**

- [ ] Every service completes a normal and interrupted cycle
- [ ] Tickets, passengers and luggage have one final state
- [ ] Skip arrival equals simulated service time within 30 seconds

| Service | Route and hours | Headway / fare | NPC and interruption specification |
|---|---|---|---|
| Bus 1 Neon | D04-D01-D03-D02, 24 h | 10 min / $2 | Tourists by day, clubs by night; surge diverts to D05 |
| Bus 7 Mango | D05-D07-D28-D29, 05:00-01:00 | 15 min / $2 | Workers and nursery visitors; fallen trees shorten route |
| Bus 9 Pines | D13-D21-D10, 24 h | 14 min / $2 | Airport and suburbs; school rush uses added buses |
| Coach Kalaga | D31-D33-D18-D19, 06:00-19:00 | 90 min / $16 | Hikers; rockfall terminates at D33 |
| Metro Arc | D28-D06-D05-D09-D08, 05:00-01:30 | 6-12 min / $3 | Office waves; power loss stops at next platform |
| Freight West | D12-D05-D13-D31-D17, 24 h | 6 daily; no passengers | III05 has a separate Aegis consist; strike blocks loads |
| Intercity Tide | D05-D31-D32-D27, 05:30-23:00 | 60 min / $24 | Launch visitors; crosswind reduces speed |
| Taxi | Metro and airport, 24 h | Demand / $4 plus $2.10 per km | Driver hears public news; may refuse visible danger |
| Rideshare Lift & Co. | Statewide except base, prison and craters | 3-28 min / dynamic, cap 2.2x | Rated drivers; storm asks for safe pickup |
| Bay Water Taxi | D12-D11-D01-D03, 07:00-01:00 | 20 min / $9 | Commuters and VIP guests; closed above 38 km/h wind |
| Keys Ferry | D12-D15, 06:00-21:00 | 120 min / $24, car $44 | Walkable deck; tide or surge cancels |
| Air Leonia | D13-D33 or out-of-region counters | 08:00, 14:00, 19:00 / from $190 | Go-around, hold or diversion follows SYS-30 |
| Tideline Rentals | D13, D01, D15 and D31, 06:00-23:00 | $48-420 daily plus deposit | Return anywhere for $35; mobile recovery after breakdown |

---

# Chapter 28. Weather

## SYS-52. Dynamic weather and flood

**1. Exact Mechanics & Inputs**

Pressure, heat, humidity, wind and sea state form regional fronts. Forecast is 92 percent accurate at 1 hour, 78 at 6 and 61 at 24. Rain changes surfaces continuously. Flooding combines drains, elevation, rainfall and tide. Heat, storms and mountains influence clothes, vehicles, power and people.

**2. States & Transitions**

CLEAR, HUMID, HOT, RAIN, THUNDERSTORM, TROPICAL STORM, HURRICANE, FLOOD, FOG and MOUNTAIN SNOW. Front transitions take 8-40 minutes. Hurricane phases are Watch 36 h, Warning 18 h, Outer Bands, Eyewall, Eye 14 minutes, Rear Wall and Recovery. A normal hurricane occurs no more than once each 80 days; V09-V11 uses Perpetua.

**3. Edge Cases & Failure Modes**

Mission storms override future weather but smooth current conditions. If scalability reduces particles, wind and water remain simulated. Tide cannot teleport. Flood drains only through available capacity. Lightning protects unavoidable player areas and warns with thunder. Storms do not erase important items.

**4. Persistence & World Impact**

Water, damage, debris, power, supplies, homes, wildlife and prices persist. A repaired drain changes the next storm. Named NPCs prepare according to resources. Tropical storms generate useful missions and rescues.

**5. Contextual HUD/UI Rules**

Sky, animals, trees, radio and people warn first. The phone supplies forecast and flood map on request. A direct evacuation warning appears once and can be repeated in settings.

**Acceptance checks**

- [ ] Weather affects vehicle, NPC, water, power and wildlife systems together
- [ ] Save during any phase resumes the same front
- [ ] Critical evacuation always has a possible route

| Condition | Visibility | People and traffic | Wildlife and water | Special opportunity |
|---|---|---|---|---|
| Clear | 18 km | Normal; outdoor tables full | Usual pattern | Photography and flying |
| Humid | 12 km | Slower walking; +10 percent drinks | Mosquitoes +20 percent | Rusted props reveal clues |
| Heat above 34 C | 15 km with shimmer | Shade use, vehicles overheat 8 percent more | Dogs and birds seek water | Ice delivery |
| Rain | 5-9 km | Umbrellas; traffic -12 percent | Frogs rise, drains fill | Footprints revealed |
| Thunderstorm | 2-6 km | Outdoor sites empty, crashes +18 percent | Dogs hide, fish feed early | Camera gaps, storm photos |
| Tropical storm | 0.8-3 km | Shops shorten hours; traffic -48 percent | Birds leave; levels +0.8 m | Boat rescue |
| Hurricane | 80-800 m | Evacuation and shelter | Surge up to 4 m | Restricted emergency work |
| Flood | Rain dependent | Roads reroute, basements close | Fish enter streets | Recovery contracts |
| Fog | 60-500 m | Low speed and more horns | Whales call, panthers cross | Stealth and rail |
| Mountain snow | 0.2-4 km | Tyre checks and closures | Tracks remain clearly | Cold skills and rescue |

## SYS-53. Destruction and recovery

**1. Exact Mechanics & Inputs**

Marked nonstructural material can crack, burn, splinter, bend, puncture or wash away. Glass, crops, signs, wood, thin walls, streetlights, coral-friendly docks and vehicles use separate layers. Repair needs materials, labour and time. Large landmarks change only through authored or storm events.

**2. States & Transitions**

INTACT, WORN, DAMAGED, BROKEN, UNSTABLE, SAFEGUARDED, REBUILDING and REPLACED. Unstable areas receive a barrier within 4 minutes. Homes and shops leave an actual scar or new part. Fire spreads by fuel, wind and wetness but stops at world firebreaks.

**3. Edge Cases & Failure Modes**

Break limits protect navigation. Debris moves away from doors, controls and people after a safe interval. Each district limits active simulated pieces by platform. Critical bridges have alternate transport before closing. Destroyed cover updates the navigation system within 500 ms.

**4. Persistence & World Impact**

Damage records material, extent, cause and remaining work. Normal broken glass clears in 1-4 h; storefront repair 2-8 days; major houses 14-40 days. Volunteers, business owners and contractors appear. Unique art keeps its harm.

**5. Contextual HUD/UI Rules**

Tape, supports, sound and visible cracks indicate danger. The player sees repair price and time before contribution. Off-screen rebuilding is described on site, not as a constant message.

**Acceptance checks**

- [ ] Breakage does not trap the player or required NPC
- [ ] Every critical closure has a functioning alternative
- [ ] A saved crack remains the same crack at the same site

---

# Chapter 29. Persistence

## SYS-54. Save, consequence and migration

**1. Exact Mechanics & Inputs**

Autosave commits after travel settles, transaction, chapter, rest or major consequence. Manual saves offer 20 slots; rolling autosaves keep 6; mission saves keep 1 full and 1 beat record. The database stores base IDs plus changed values. A session journal can recover the last verified transaction after a crash.

**2. States & Transitions**

CLEAN, DIRTY, SNAPSHOT, WRITING, VERIFIED and COMMITTED. New data writes to a separate file, checks integrity and then swaps. Failure leaves the older verified file. Cloud conflict shows time, act, location and changed days before choosing.

**3. Edge Cases & Failure Modes**

No manual save during unsafe falling, unresolved money or active network handover; the reason and next possible time are shown. If a content item disappears after an update, migration maps it, replaces it with an equivalent or returns its value. Corrupt slots can export a diagnostic copy. Clock change never grants daily rewards.

**4. Persistence & World Impact**

Persist character location, clothing, injury, body, money, evidence, criminal profile, vehicle, property, business, faction, mission, NPC, district, investigation, environment, feed and settings. Generic pedestrians persist as aggregate patterns unless they become relevant. World state is versioned.

**5. Contextual HUD/UI Rules**

A save mark appears for at most 1.5 s. The load page describes the latest important consequence. Recovery states exactly what was preserved.

**Acceptance checks**

- [ ] Forced process stop at any write point leaves one valid save
- [ ] Every schema migration passes earlier-version samples
- [ ] One item and one dollar retain one owner after load

| Changed thing | Persistence duration |
|---|---|
| Story choice, important death, property and unique object | Campaign lifetime |
| Vehicle damage, owned interior and body mark | Until repaired, removed or healed |
| Ordinary shop inventory | Until sale, theft or regular restock |
| Investigation facts | Listed evidence lifetime; proven case until resolved |
| Important NPC encounter | 14 days to campaign lifetime by importance |
| Generic witness memory | 5 days, then statistical reputation |
| Footprints and scattered rubbish | Tide, weather, collection or 4 h |
| District event | 14-60 days, plus permanent flagged outcome |
| Social post | Archive for campaign, visible trend 2 h-7 days |

---

# Chapter 30. Artificial Intelligence

## SYS-55. Civilian identity and routine

**1. Exact Mechanics & Inputs**

A civilian has generated identity, adult or minor age range, occupation, home zone, schedule, five daily destinations, personality traits, social links, budget, stress, fear, memory and recognition skill. Utility choices consider time, need, plan and local condition. They walk, drive, work, shop, eat, exercise, sleep, visit friends and use legal age-appropriate venues.

**2. States & Transitions**

SLEEP, HOME, COMMUTE, WORK, ERRAND, SOCIAL, LEISURE, UNWELL, AFRAID and EMERGENCY. Schedules change for illness, weather, bills and closures. Commute transfers may fail and create a visible choice. A memorable person can be promoted from the crowd and keep identity.

**3. Edge Cases & Failure Modes**

No child enters combat simulation; they leave a danger area with an adult or shelter. Every homeless resident has relationships, routine and dignity rather than a hostile role. Generated names avoid living public people. NPCs cannot commute to closed homes or work twice. A missing path selects another real purpose.

**4. Persistence & World Impact**

Promoted people keep face, home and memory. Generic patterns save by neighbourhood. Harm removes their schedule and informs related people. Player generosity cannot instantly erase fear.

**5. Contextual HUD/UI Rules**

The world gives name and occupation only through conversation or permitted information. Thoughts are spoken naturally or seen through posture. No overhead meters exist.

**Acceptance checks**

- [ ] One citizen has only one physical place at a time
- [ ] Schedules remain valid after 60 days and time skip
- [ ] Every adult venue contains adults only

## SYS-56. Witnesses, traffic and crowd emergencies

**1. Exact Mechanics & Inputs**

NPCs see, hear or learn from another person. Stress from danger, unfamiliar sounds and prior experience selects calm, watch, help, flee, freeze, hide or report. A brave person may assist within competence. Traffic follows lanes, signals and local customs. The crowd manager reserves exits and routes.

**2. States & Transitions**

UNAWARE, CURIOUS, CONCERNED, AFRAID, PANICKED, SHELTERED and RECOVERING. An observer needs 8-35 s and a safe place to call. Stress falls 2-8 per minute. Vehicle queues reroute after 60 s. Trauma memories last 5-60 days according to closeness.

**3. Edge Cases & Failure Modes**

Panicked crowds use personal space and maximum stair flow, avoiding crush. Drivers never aim at a pedestrian unless a named hostile action. Someone facing away cannot testify to a face. False or unclear information keeps low confidence. Emergency exits work from inside.

**4. Persistence & World Impact**

Reports, relationships, wounds, property loss and changed routine persist. A repeated threat makes a person move or refuse service. Successful rescue may create a friend. Emergency workers carry real injured people to working facilities.

**5. Contextual HUD/UI Rules**

Audible phone calls and body language warn the player. Reports do not show a countdown unless the caller is audible. Low-stress accessibility reduces panic audio and grouping.

**Acceptance checks**

- [ ] Emergency exits clear a full test venue in under 90 seconds
- [ ] Witness content is limited to actual observation
- [ ] Traffic recovers after removal of an obstruction

## SYS-57. Scalable agent simulation

**1. Exact Mechanics & Inputs**

Tier A has full physical minds for 32-80 nearby important people. Tier B uses reduced decisions for 80-220 active people. Tier C moves crowd flow and vehicles as grouped agents. Tier D updates named people through schedule events and districts through statistics. Attention, story relevance and recent interaction determine tier.

**2. States & Transitions**

STATISTICAL becomes GROUPED, REDUCED, FULL and RETAINED. Tier transition passes identity, clothes, goals and emotion. Recent companions, witnesses and injured people are retained. Budget pressure reduces unseen planning frequency before population variety.

**3. Edge Cases & Failure Modes**

No visible person changes face during promotion. Two hundred similar outfits are replaced by palette and garment rules, not duplicate models. If full mind slots are full, active conversation and safety win. Statistical injury or death cannot happen to a named core character.

**4. Persistence & World Impact**

Agent source, crowd memory, event resolution and random seed save. District population shortages are real and do not silently refill after a catastrophe. New arrivals have travel sources.

**5. Contextual HUD/UI Rules**

No HUD exists for AI detail. The accessibility crowd setting reduces visual density but keeps essential people and equivalent challenge.

**Acceptance checks**

- [ ] Ten in-and-out transitions preserve the same named person
- [ ] Critical actors keep full reactions on every tier
- [ ] Simulation time stays below its platform budget

---

# Chapter 31. Side Activities

## SYS-58. Activity framework

**1. Exact Mechanics & Inputs**

Discover activities through a person, place, sound, advertisement or phone contact. Conditions and approximate reward are stated before commitment. All 112 activities own their start, goal, score, reward, failure and replay seed. Completion bands are Bronze 40, Silver 65 and Gold 85 unless a race or collection uses its listed result.

**2. States & Transitions**

UNKNOWN, KNOWN, READY, ACTIVE, PAUSED, SUCCESS, PARTIAL, FAILED and COOLDOWN. Partial success pays 20-70 percent only where a scoring value exists. Repeating within one day pays 60, then 35 and 15 percent of the first repeat reward. Unique treasure pays once.

**3. Edge Cases & Failure Modes**

Closed weather or location gives an alternate time. An activity never blocks a necessary story NPC. Loading before an ending uses the same random seed. Rewards are blocked if an item was sold or replaced outside its result. Accessibility assistance does not lower a tier by itself.

**4. Persistence & World Impact**

Best score, seed, unique reward, story memory and world effect save. Discovered shortcuts and collected items remain. The end of a business or person can end an activity and produce a permitted replacement story.

**5. Contextual HUD/UI Rules**

Start gives location and one goal. Activity-specific score is visible only when it guides action. No map icon appears for a secret before discovery.

**Acceptance checks**

- [ ] All 112 activities have a verified starting state and end
- [ ] Rewards match score, daily rule and unique state
- [ ] Closing and reopening resumes without duplicate payout

### Street races (5)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A001 | Neon Mile | Ocean Beach | 01:00-04:00, class C car | 3 laps of the beach grid | Position and clean corners | $2500, Redline +2 | Wrecked or 30 s behind | Nightly traffic seed |
| A002 | Drawbridge Dash | Downtown | Bridge timer visible | Cross before the second opening | Position; jump bonus 200 | $6000 | Missing the bridge twice | New bridge cycle |
| A003 | Canopy Run | Cutler Shade | Night, sports car | 7 km under banyans | Time and root impacts | $4800, amber fog lamps | Leaving canopy 10 s | Reverse direction |
| A004 | Interchange Ghost | Cypress Junction | A001 won | Five cloverleaf levels in order | Time; near-miss multiplier | $7500 | Wrong level twice | Level order changes |
| A005 | Causeway Crown | The Islands | Status 40 | Sprint with gate checks | Position | $14000 | Guard stop | Weekly rival |

### Off-road races (4)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A006 | Cane Cutter | Ambrosia | Harvest season | 12 rally gates through cane | Time minus crop damage | $3200 | Stuck 45 s | Fields regrow into a new maze |
| A007 | Crater Rim Raid | Meteorite Craters | Off-road rating 300 | Two rim circuits | Position | $5500, dust paint | Fall below rim | Day or meteor night |
| A008 | Dune Chain | Marlin Shoals | Low tide | Ride 8 dune crests | Airtime and landing | $2100 | Turtle zone entered | Tide changes dunes |
| A009 | Logging Line | Mount Kalaga | Snow line below 900 m | Descend with timber trailer | Load percentage and time | $6900 | Load below 40 percent | Weather variant |

### Motorcycle races (4)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A010 | Pelican Hundred | Port Gellhorn | Any cruiser | 100 km loop in pairs | Average speed, partner distance | $8000, patch | Partner lost 2 minutes | Partner rotates |
| A011 | Switchback Hymn | Opal Ridge | Sport bike | 22 mountain turns | Lean and time | $6200 | Two falls | Rain mode |
| A012 | Pier Plank | Port Gellhorn | Dirt bike | Balance course on old pier | Time and board breakage | $1900 | Fall into water | Broken boards persist a day |
| A013 | Postino Cup | Little Havana | Scooter under $5000 | Deliver 5 coffees while racing | Time and coffee left | $1300, enamel cup | Three spilled cups | Order changes |

### Boat races (4)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A014 | Inlet Slalom | Haulover | Any speedboat | 18 buoys in current | Time and buoy contacts | $3600 | Hull at 0 | Tide state |
| A015 | Seven Span | The Keys | Fuel above half | Run beneath seven bridges | Position | $9200 | Skipping a span | Wind direction |
| A016 | Marsh Mail | Grassrivers | Airboat | Six mail drops through flooded trails | Time and dry parcels | $2700, ochre rudder | Three wet parcels | Water map changes |
| A017 | Regatta Runner | The Islands | Sunday 14:00 | Tactical sail around islands | Position and fair turns | $18000, status 6 | Two penalties | Wind seed |

### Air challenges (5)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A018 | Tower Thread | Brickell | Helicopter lessons 2 | Fly 9 rooftop gates | Accuracy and noise | $7800 | Below 8 m near people | Dusk or rain |
| A019 | Crop Letter | Homeland Flats | Cropstar | Draw a requested smoke symbol | Shape score | $4400 | Drift above 25 percent | Player-made symbol sharing |
| A020 | Lights Out Landing | Opal Ridge | Pilot II | Land with six lamps | Centreline and descent | $6000 | Hard landing over 5 m/s | Crosswind change |
| A021 | Cloud Needle | Mount Kalaga | Saetta aircraft | 12 cloud rings | Style and time | $9500, white smoke | Stall below 150 m | Thermals vary |
| A022 | Skydive Constellation | Meteorite Craters | Parachute | Join glowing figures in air | Formation seconds | $2200 | Collision over 12 m/s | New constellation |

### Time trials (4)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A023 | Milk Run | Coral Pines Suburbs | 06:30 | Return 14 empty bottles | Time and breakage | $700 | Five broken | Seasonal route |
| A024 | Valet Blitz | Vice Point | 21:00-23:00 | Park 9 cars by owner preference | Time and paint | $2600, status 2 | Any total loss | Guest car deck |
| A025 | Baggage Beast | International Airport | Airport job shift | Connect 6 dollies and reach gates | On-time bags | $1800 | Two missed flights | Flight wave |
| A026 | Forklift Waltz | Port Vibe | Port pass | Stack 12 crates by balance | Time and symmetry | $2100 | Three fallen crates | Weight labels vary |

### Photography (5)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A027 | Sunday Postcard | Ocean Beach | Camera | Photograph 7 requested contrasts | Composition, truth to caption | $900, followers 500 | None; score below 40 pays nothing | Weekly brief |
| A028 | Wild Lens | Grassrivers | Camera and patience 20 | Photograph behaviour of 5 species | Behaviour rarity and distance | $1900, long lens | Baiting animals | Season |
| A029 | Storm Chaser | Marlin Shoals | Thunderstorm | Capture 4 cloud structures | Timing and safety | $5400 | Incapacitated | Every storm |
| A030 | Faces of the Block | Overtown | Resident consent | Portraits of 8 residents | Trust and light | $1100, exhibition | Photo without consent | New portraits yearly |
| A031 | Night Architecture | Downtown | Tripod | Six long exposures | Sharpness and traffic line | $1600 | Tripod theft | Lighting calendar |

### Collectibles (5)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A032 | Copper Coins | Little Havana | Meet Esteban | Find 71 hidden standing coins | Count | Trick coin; $7100 total | None | Magician layout in New Game Plus |
| A033 | Paper Boats | The Keys | Any boat | Find 40 messages in bottles | Count and story order | Railway House letter set | None | Storms return bottles once |
| A034 | Odalys Bricks | Overtown | After II05 | Recover 33 named theatre bricks | Count | Marquee restored | None | Not repeatable; wall remains |
| A035 | Night Tapes | Little Haiti | After III11 | Find 24 lost broadcasts | Count | Archive channel | None | Mixtape order |
| A036 | Tequa Echoes | Ancient Ruins of Tequa | Museum pass | Record 18 stone tones | Pitch match | Chamber guide | Touching fragile stone | New harmony puzzle |

### Treasure hunts (4)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A037 | Tamsin's Bell | Lake Tamsin | Lake at drought level | Follow old street names underwater | Clues solved | Bell worth $26000 | Air loss | One treasure; dive remains |
| A038 | The Pilot's Lie | The Keys | Three false charts | Find the honest error | Clue efficiency | $31000 cargo | Hull loss | Chart permutations |
| A039 | Mural Map | Wynwood | Ultraviolet lamp | Match five murals to drains | Time | Guild cache $8800 | Rain washes one clue; wait a day | Annual mural |
| A040 | Lost Convoy | Grassrivers | After V02 | Recover 77 relief manifests | Manifests and families told | Memorial and truck key | None | One-time, persistent memorial |

### Fishing (6)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A041 | Bridge Tarpon | The Keys | Heavy rod | Land and release a 60 kg tarpon | Weight and release health | $2400 | Line break ends attempt | Moon phase |
| A042 | Bass at Reveille | Lake Tamsin | 05:00 | Best five bass | Total kg | $5000, gold spinner | Boat number missing | Monthly tournament |
| A043 | Pier Social | Marlin Shoals | Any rod | Catch while keeping three conversations | Catch and friendship | $350, recipe | Leaving mid-story | Regulars change topics |
| A044 | Lionfish Cull | The Keys | Dive permit | Remove 12 invasive fish | Count and reef care | $2900 | Coral damage over 10 | Reef population |
| A045 | The Goliath | Port Vibe | Three clue fish | Photograph and release a giant grouper | Fight smoothness | $4000, diver respect | Keeping it brings fine $5000 | Yearly individual |
| A046 | Cold Stream | Mount Kalaga | Fly rod | Catch five trout with matching insects | Presentation | $1200, hand-tied fly | Spooked pool | Season insects |

### Hunting (4)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A047 | Python Patrol | Grassrivers | Licence | Remove tagged invasive pythons | Length and humane result | $200 per m | Protected snake harmed | Population-led |
| A048 | Hog Nights | Ambrosia | Farm invitation | Remove 8 crop-raiding hogs | Accuracy and safety | $2300 | Shot toward homes | Farm damage state |
| A049 | Track, Don't Take | Mount Kalaga | Voss lesson | Follow an elk for 40 minutes | Sign reading | Hunting perk | Animal flees thrice | Season |
| A050 | Dart Duty | Vibe Zoo | Dr. approval | Tag 5 roaming animals | Dose and stress | $2600 | Wrong dose | Escape event |

### Gym challenges (5)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A051 | Bench Ladder | North Vibe | Fatigue below 50 | Rhythm lift at five weights | Form and weight | Strength experience | Form below 25 | Body condition |
| A052 | Renata's Rounds | Overtown | After I02 | Six boxing rounds | Hits, guard, breath | Melee moves | Knockdown thrice | Opponent styles |
| A053 | Rooftop Yoga | Brickell | Dawn | Hold balance through wind | Stability and calm | Fatigue -15 | Three falls | Sequence cards |
| A054 | Sand Triathlon | Ocean Beach | Endurance 30 | Swim, cycle and run | Time | $3000, medal | Exhaustion | Monthly heat |
| A055 | Stair King | Downtown | 06:00-08:00 | Climb 58 floors | Pulse zone and time | Stamina experience | Pulse red for 20 s | Weekly tower |

### Business management (5)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A056 | Medianoche Rush | Little Havana | Own café | Serve 32 guests | Accuracy, warmth and time | Revenue plus $600 | Reputation below 20 | Menu and guest set |
| A057 | Velvet Roster | Downtown | Own or partner in Velvet Meridian | Make a fair weekly roster | Safety, wage and demand | Venue bonus 8 percent | Two staff refuse work | Weekly |
| A058 | Berth Broker | Port Vibe | Own Berth Six | Match cargo to berth and truck | Throughput | $7000 clean | Three late ships | Tide and strike |
| A059 | Front Row | Overtown | Own Lyric Palm | Book a programme and sell seats | Audience and artist pay | $4200, district +3 | Empty house | Artist pool |
| A060 | Harvest Books | Homeland Flats | Own Packing House | Assign crews and cold rooms | Waste and pay | $3800 | Food spoils above 30 percent | Season |

### Property activities (4)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A061 | Leaky Paradise | Ocean Beach | Any home there | Find five leaks by sound and stain | Damage prevented | Repair skill | Flooded room | After heavy rain |
| A062 | Viewing Day | Coral Pines Suburbs | Estate agent job | Match 3 families to homes | Needs discovered | $2200 commission | Two mismatches | New clients |
| A063 | Rooms with Stories | Brickell | Own home | Furnish to a guest's memory | Story relevance | Relationship +5 | Budget exceeded | Guest pool |
| A064 | Hurricane Shutters | Marlin Shoals | Storm watch | Secure 6 houses | Order and vulnerable residents | $1500, trust | Storm arrives with two open | Each warning |

### Criminal contracts (7)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A065 | Quiet Return | The Islands | Loose Change +10 | Return an item without being noticed | Alert level 0 | $9000 | Any witness | Villa rotation |
| A066 | Bad Tenant | Coral Pines Suburbs | Null Parade +15 | Identify the thieves in a model home | Correct evidence | $6500 | Wrong family accused | Suspects rotate |
| A067 | Armoured Appetite | Downtown | After II07 | Intercept one Aegis truck | Method and harm | $18000-42000 loot | Truck reaches depot | Route calendar |
| A068 | Paper Tiger | Downtown | Tobias contact | Replace an incriminating file | Plausibility | $5200 | Alarm twice | Office layout |
| A069 | Berth Fourteen | Port Vibe | Blue Manifest +20 | Move a sealed crate through inspection | Risk meter below 60 | $12000 dirty | Crate seized | Inspection cards |
| A070 | A Man Owes | Cypress Junction | Covenant +10 | Persuade or excuse a debtor | Debt, harm and truth | $1000-5000 | Debtor dies | Debtor stories |
| A071 | Tide Table | Haulover | Moonless night | Collect a drifting cache before patrol | Light and noise | $8500 dirty | Patrol contact | Current simulation |

### Delivery jobs (5)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A072 | Hot Plates | Little Haiti | Any vehicle | Deliver 5 meals by temperature | Heat and spills | $450 | Three cold meals | Restaurant set |
| A073 | Night Prescription | Grassrivers | Clinic open | Bring cold medicine through marsh | Temperature and time | $1700, clinic trust | Box above 9 C | Patient calendar |
| A074 | Balloon Freight | Marvelwake Theme Park | Van | Deliver a giant balloon | Pops and overhead clearance | $800, tiny balloon | Balloon lost | Shape |
| A075 | Ice Before Noon | The Keys | D09 ice plant | Carry melting ice south | Remaining kg | $2600 | Below 25 percent | Traffic |
| A076 | Wedding Cake Physics | Vice Point | Bakery contract | Deliver a five-tier cake | Tilt and decoration | $1900 | Collapse | Cake design |

### Taxi activities (3)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A077 | Meter Running | International Airport | Taxi licence $400 | Complete 8 fares | Tip, route and mood | Fare + tips | Three complaints | Passenger stories |
| A078 | Quiet Passenger | Brickell | Taxi rank 3 | Infer destination from behaviour | Inference and discretion | $1400 | Lost trust | Twelve passengers |
| A079 | Last Call Convoy | Ocean Beach | 02:00-05:00 | Return impaired guests safely | Safety and patience | $1100, venue status | Passenger ill twice | Nightlife state |

### Vehicle recovery (4)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A080 | Repo Honest | The Keys | After P03 | Recover 3 boats lawfully | Damage and calm owners | $2300 clean | Assault | Owner hardship choices |
| A081 | Chop Before Dawn | Port Gellhorn | Pelicans +10 | Find a stolen van among parts | Parts recovered | $4700 | Crusher completes | Yard layout |
| A082 | Flooded Classics | Downtown | After flood | Tow 4 classics from garage | Water damage | $9100, workshop discount | Water at 1.6 m | Flood event |
| A083 | Tracker Tennis | Cypress Junction | Scanner upgrade | Move a tracker to decoys | Distance from real car | $6000 | Tracker reports home | Signal pattern |

### Beach cleanup (3)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A084 | Morning Comb | Ocean Beach | 05:30-08:00 | Sort 60 items by type | Correct sorting and nests | $240, beach health +2 | Nest damaged | Tide deposits |
| A085 | Dog and Net | Marlin Shoals | Friendly dog | Clear fishing net with dog | Entanglement and teamwork | $300, dog trust | Dog distressed | Dog and tide |
| A086 | Oil Watch | Port Vibe | Fuel spill | Place 9 booms by current | Shore protected | $2800 | Slick reaches mangroves | Leak events |

### Wildlife observation (4)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A087 | Hatch Night | Marlin Shoals | Nesting season | Guide 80 hatchlings by dimming lights | Hatchlings reaching sea | Hatchery badge | White lamp for 5 s | Individual nests |
| A088 | Manatee Census | Lake Tamsin | Below 18 C | Count animals by scar patterns | Accuracy | $900, sanctuary map | Boat contact | Winter population |
| A089 | Owl Hour | Homeland Flats | Sunset | Identify 6 owl calls | Correct calls | $500, headlamp | Three wrong | Night calls |
| A090 | Crane Dance | Lake Tamsin | Pair at dawn | Film dance from 30 m | Stillness | Followers 1500 | Birds leave | Mating season |

### Social activities (5)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A091 | Domino Friday | Little Havana | Esteban introduction | Win best of five | Points and table manners | Pot $500, gossip | Cheating discovered | Regular rivals |
| A092 | Mini-Golf Odalys | North Vibe | $18 per player | 18 storm-damaged holes | Strokes | Tiny trophy | Ball lost ten times | Weather moves obstacles |
| A093 | Sunday Table | Little Havana | Marisol 40 | Cook a family dish by memory | Timing and stories | Buff and Marisol +4 | Burned twice | Recipe grows |
| A094 | Cinema Heckle | Coral Pines Suburbs | Evening showing | Trade quiet comments with partner | Timing and audience tolerance | Bond +3 | Usher warning twice | Three short films |
| A095 | Choir Substitute | Overtown | Opal invitation | Sing harmony in one of four parts | Pitch and blend | District +2 | Audience falls below 50 percent | Songbook |

### Nightlife challenges (5)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A096 | Four on the Floor | Wynwood | Rave open | Dance with changing rhythms | Timing and style | Dance outfit, $700 | Exhaustion | DJ set |
| A097 | Doorway Doctrine | Vice Point | Work with a host | Judge 20 guests by policy | Fairness and safety | $1200, host respect | Unsafe guest admitted twice | Dress code and stories |
| A098 | Tiki Memory | The Keys | Bar trial | Mix 10 nonstandard orders | Recipe and pace | $480, signature drink | Four wrong | Ingredient cards |
| A099 | Closing Time | Port Gellhorn | 03:30 | Calm a bar without violence | Mood and breakage | $650, F02 +2 | Three fights | Guest combinations |
| A100 | Rooftop Set | Brickell | Music skill 2 | Maintain a DJ crowd for 9 minutes | Energy, transition and requests | $3500, followers | Floor below 15 percent | Crowd taste |

### Faction missions (12)

| ID | Activity | District | Starting condition | Objective | Scoring | Reward | Failure | Replay variation |
|---|---|---|---|---|---|---|---|---|
| A101 | Eyes on Lyric Row | Overtown | F01 +15 | Watch 4 routes and call patterns | Correct calls | $1600, F01 +3 | Raid missed | Police pattern |
| A102 | Chrome Funeral | Port Gellhorn | F02 +20 | Protect a memorial ride | Spacing and respect | F02 +6 | Procession splits | Deceased member story |
| A103 | Linen Day | Cutler Shade | F03 +15 | Swap hidden notes in laundry route | Correct household | $4100, F03 +4 | Wrong recipient | Note cipher |
| A104 | Moonless Berth | Haulover | F04 +20 | Guide 3 boats without lights | Hull and radar level | $9800 dirty, F04 +4 | Two boats seen | Weather |
| A105 | The Better Lie | The Islands | F05 +15 | Create a rumour with true parts | Credibility | $11000, status 5 | Source exposed | Guest set |
| A106 | Square Hunt | Wynwood | F06 +10 | Solve a city camera puzzle | Clues and privacy | $3900, F06 +4 | Trace meter 100 | Puzzle seeds |
| A107 | Badge Sale | Brickell | F07 known | Sting a data broker | Evidence and harm | $7700 | Broker tipped off | Broker identities |
| A108 | Clean Hands Cup | Vibe Speedway | F08 +15 | Three races with no collision | Clean points | F08 +8, tuning part | One pedestrian hit | New tracks |
| A109 | Low Water Oath | Grassrivers | F09 +20 | Move families and stock before a flood | People first, then goods | F09 +8, hidden dock | Resident lost | Rainfall |
| A110 | Candle Mail | Leonia State Prison | F10 +15 | Deliver 6 letters by coded marks | Correct and unread letters | F10 +6 | Letter opened | Letters persist |
| A111 | Audition | Downtown | F11 +10 | Take and return a museum pen | Undetected actions | F11 +6, lock tool | Object damaged | Object changes |
| A112 | False Column | Mount Kalaga | After V01 | Mislead one Harrow convoy | Distance and no contact | $16000 supplies | Convoy contacts base | Three routes |

---

# Chapter 32. Navigation

## SYS-59. Interactive map and contextual GPS

**1. Exact Mechanics & Inputs**

Open a complete statewide map, pan, zoom, search and filter. Layers are District boundaries, Streets, Highways, Waterways, Businesses, Homes and garages, Activities, Missions, Transit, Wildlife, Restricted areas, Influence and Known hazards. Route modes are car, motorcycle, heavy vehicle, boat, foot and accessible foot. Known information controls secrets.

**2. States & Transitions**

UNKNOWN, SEEN, VISITED, KNOWN CLOSED and UPDATED. Route becomes CALCULATING, ACTIVE, DELAYED, BLOCKED and ARRIVED. The router uses distance, travel speed, traffic, wear, safety preference, water depth, height, width and current permission. A new route is considered every 20 s or after a relevant change.

**3. Edge Cases & Failure Modes**

Boat depth includes tide; motorcycles cannot use protected trails; trucks use bridge and height limits. If no route exists, the map says which gate, water or road blocks it. A waypoint inside a building chooses the correct accessible door. The route does not jump repeatedly between equal roads because a new route needs 12 percent advantage.

**4. Persistence & World Impact**

Seen areas, personal marks, shared marks, road closures and route preference save. The feed or a local can update a known closure. A road rebuilt after a storm restores its actual connection.

**5. Contextual HUD/UI Rules**

Map covers the screen only while open. On the road, choose voice, wheel cue, world light or small turn text. Navigation never draws a permanent minimap; it is optional. Closing the map restores the live viewport immediately.

**Acceptance checks**

- [ ] Each mode receives a legal and physically possible path
- [ ] Flood and closed roads change current routes
- [ ] Closing the map returns the exact previous camera and input

---

# Chapter 33. HUD and UI

## SYS-60. HUD, menus and interface state

**1. Exact Mechanics & Inputs**

The interface requests elements from systems with reason, priority, duration and safe area. The display manager permits one critical message, one contextual cue and essential vehicle or combat information. Phone, map, inventory, garage, wardrobe and settings share one modal owner. Text uses at least 18 px at 1080p reference and scales to 200 percent.

**2. States & Transitions**

WORLD, INTERACTION, DRIVING, COMBAT, MODAL and CINEMATIC. A modal stores its previous world state, captures input, then returns it after close. Elements fade in 120 ms and out 180 ms; urgent safety messages do not fade out while still true, but remain at low size.

**3. Edge Cases & Failure Modes**

The interface cannot open a second full-screen panel. Subtitles override low-priority cues in position. If translations exceed space, text wraps and never reduces below the chosen size. Phone cutouts and television overscan use safe margins. A failed interface restores world input after 2 s.

**4. Persistence & World Impact**

Text, layout, captions, scale and visual preferences save globally. World notifications do not create a persistent badge except direct unread phone items. A mission summary can be reviewed after leaving it.

**5. Contextual HUD/UI Rules**

World default is empty except the required touch joystick. On-foot health and stamina appear when useful. Driving speed, condition, energy, steering, nitro and exit follow driving rules. Combat weapon, ammunition, health and tactical signs appear only when armed or threatened.

**Acceptance checks**

- [ ] Empty play state leaves the 3D viewport clear apart from permitted touch movement
- [ ] No two modal owners or overlapping controls occur
- [ ] Every essential cue is available through sight, sound or haptic alternative

| Information | Show | Change or hide |
|---|---|---|
| Health | Hurt, armed, or inspected | Fade 4 s after health is safe |
| Stamina | Below 95 percent | Fade 2 s after recovery |
| Objective | New task, request or lost target | Fade after 6 s |
| Smart interaction | Valid target and stated range | Disappear on range, sight or target loss |
| Speed | Driving above 3 km/h | Numeral or gauge preference; hide on exit |
| Fuel or charge | Below 25 percent or on request | Reserve warning at 8 percent |
| Vehicle damage | Below 70 percent | Specific failed system below 40 |
| Nitro | Fitted while driving | Ghost at zero, no input accepted |
| Weapon and ammunition | Drawn, switched, reloading or inspected | Fade 3 s after holster |
| Stars | Changed, visible pursuit or requested | Hide outside active response |
| Need or injury | Low, serious or inspected | Phone and body cues below high urgency |
| Money and inventory | Purchase, bank, trunk or storage | Never permanent |
