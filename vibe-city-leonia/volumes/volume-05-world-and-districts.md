# VIBE CITY: LEONIA, Volume 5

*World and Districts. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 16. World Map
- Chapter 17. District Specifications

---

# Chapter 16. World Map

Leonia is a fictional peninsula on a 24 by 30 km grid. X increases east and Y increases north. The Atlantic-facing metro occupies the east, wetlands fill the southwest, the Keys cross the south, farms and refinery land occupy the west and centre, and Mount Kalaga closes the north. Space between district bounds contains connecting roads, conservation land, canals and open water.

**Schematic.** Each pair is one square kilometre and shows the district number; dots are connecting land or water. Districts narrower than a cell can be hidden here, so the table is authoritative.

```text
29 ·· ·· ·· ·· ·· ·· ·· ·· 18 18 18 18 18 18 18 ·· ·· ·· ·· ·· ·· ·· ·· ··
28 ·· ·· ·· ·· 20 20 20 ·· 18 18 18 18 18 18 18 ·· ·· ·· ·· ·· ·· ·· ·· ··
27 ·· ·· ·· ·· 20 20 20 ·· 18 18 18 18 18 18 18 19 19 ·· ·· ·· ·· ·· ·· ··
26 ·· ·· ·· ·· 20 20 20 ·· 18 18 18 18 18 18 18 19 19 ·· ·· ·· ·· ·· ·· ··
25 ·· ·· 23 23 23 23 ·· ·· 18 18 18 18 18 18 18 ·· ·· ·· ·· ·· ·· ·· ·· ··
24 ·· ·· 23 23 23 23 ·· ·· 33 33 33 33 33 ·· ·· ·· ·· ·· 27 27 27 ·· ·· ··
23 ·· ·· 23 23 23 23 ·· ·· 33 33 33 33 33 ·· ·· ·· ·· ·· 27 27 27 ·· ·· ··
22 ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· 27 27 27 ·· ·· ··
21 ·· 16 16 16 16 30 30 30 30 30 ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ··
20 ·· 16 16 16 16 30 30 30 30 30 ·· ·· ·· 31 31 31 31 ·· 32 32 32 ·· ·· ··
19 ·· 16 16 16 16 30 30 30 30 30 ·· 25 25 31 31 31 31 ·· 32 32 32 ·· ·· ··
18 ·· 16 16 16 16 ·· 17 17 17 17 17 25 25 31 31 31 31 ·· ·· ·· ·· ·· ·· ··
17 ·· ·· ·· ·· ·· ·· 17 17 17 17 17 ·· ·· ·· ·· ·· ·· ·· ·· ·· 03 ·· ·· ··
16 ·· ·· ·· ·· ·· ·· 17 17 17 17 17 ·· 21 21 21 21 21 ·· ·· ·· 02 ·· ·· ··
15 ·· ·· ·· ·· ·· ·· 17 17 17 17 17 ·· 21 21 21 21 21 08 08 ·· 02 ·· ·· ··
14 ·· ·· ·· ·· ·· ·· ·· ·· 22 22 ·· ·· 21 21 21 21 21 09 09 ·· 01 ·· ·· ··
13 ·· ·· ·· ·· ·· ·· ·· ·· 22 22 ·· ·· 13 13 13 ·· ·· 09 09 11 01 ·· ·· ··
12 ·· ·· ·· 14 14 14 14 14 14 14 14 14 13 13 13 10 10 05 05 11 01 ·· ·· ··
11 ·· ·· ·· 14 14 14 14 14 14 14 14 14 13 13 13 07 07 06 06 11 04 ·· ·· ··
10 ·· ·· ·· 14 14 14 14 14 14 14 14 14 ·· ·· ·· 07 07 06 06 12 04 ·· ·· ··
 9 ·· ·· ·· 14 14 14 14 14 14 14 14 14 ·· ·· 28 28 28 28 ·· ·· ·· ·· ·· ··
 8 ·· ·· ·· 14 14 14 14 14 14 14 14 14 24 24 28 28 28 28 ·· ·· ·· ·· ·· ··
 7 ·· ·· ·· 14 14 14 14 14 14 14 14 14 24 24 26 26 29 29 29 ·· ·· ·· ·· ··
 6 ·· ·· ·· 14 14 14 14 14 14 14 14 14 ·· ·· 26 26 29 29 29 ·· ·· ·· ·· ··
 5 ·· ·· ·· 14 14 14 14 14 14 14 14 14 ·· ·· ·· ·· 29 29 29 ·· ·· ·· ·· ··
 4 ·· ·· ·· 14 14 14 14 14 14 14 14 14 ·· ·· ·· ·· 29 29 29 ·· ·· ·· ·· ··
 3 ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· ··
 2 ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· 15 15 15 15 15 15 15 15 15 15 ·· ·· ·· ··
 1 ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· 15 15 15 15 15 15 15 15 15 15 ·· ·· ·· ··
 0 ·· ·· ·· ·· ·· ·· ·· ·· ·· ·· 15 15 15 15 15 15 15 15 15 15 ·· ·· ·· ··
   00 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21 22 23
```

| ID | District | East-west km | South-north km | Area |
|---|---|---|---|---|
| D01 | Ocean Beach | 20-21 | 12-15 | 3.0 km² |
| D02 | North Vibe | 20-21 | 15-17 | 2.0 km² |
| D03 | Haulover | 20-21 | 17-18.5 | 1.5 km² |
| D04 | Vice Point | 20-21 | 10-12 | 2.0 km² |
| D05 | Downtown | 17-19 | 12-13.5 | 3.0 km² |
| D06 | Brickell | 17-19 | 10.5-12 | 3.0 km² |
| D07 | Little Havana | 15-17 | 10.5-12.5 | 4.0 km² |
| D08 | Little Haiti | 17-19 | 15-16.5 | 3.0 km² |
| D09 | Wynwood | 17-19 | 13.5-15 | 3.0 km² |
| D10 | Overtown | 15.5-17 | 12.5-13.5 | 1.5 km² |
| D11 | The Islands | 19-20 | 11.5-14 | 2.5 km² |
| D12 | Port Vibe | 19-20 | 10-11.5 | 1.5 km² |
| D13 | International Airport | 12-15 | 11-14 | 9.0 km² |
| D14 | Grassrivers | 3-12 | 4-13 | 81.0 km² |
| D15 | The Keys | 10-20 | 0-3 | 30.0 km² |
| D16 | Port Gellhorn | 1-5 | 18-22 | 16.0 km² |
| D17 | Ambrosia | 6-11 | 15-19 | 20.0 km² |
| D18 | Mount Kalaga | 8-15 | 25-30 | 35.0 km² |
| D19 | Ancient Ruins of Tequa | 15-17 | 26-28 | 4.0 km² |
| D20 | Meteorite Craters | 4-7 | 26.5-29 | 7.5 km² |
| D21 | Coral Pines Suburbs | 12-17 | 14-17 | 15.0 km² |
| D22 | Leonia State Prison | 8-10 | 13.2-14.6 | 2.8 km² |
| D23 | Fort Calder Military Base | 2-6 | 23-26 | 12.0 km² |
| D24 | Vibe Zoo | 12-14 | 7.5-9 | 3.0 km² |
| D25 | Marvelwake Theme Park | 11-13.5 | 18-20 | 5.0 km² |
| D26 | Vibe Speedway | 14-16 | 6-8 | 4.0 km² |
| D27 | Cape Leonia Space Center | 18-21 | 22-25 | 9.0 km² |
| D28 | Cutler Shade | 14-18 | 8-10 | 8.0 km² |
| D29 | Homeland Flats | 16-19 | 4-8 | 12.0 km² |
| D30 | Lake Tamsin | 5-10 | 19.5-22.5 | 15.0 km² |
| D31 | Cypress Junction | 13.5-17 | 18-21 | 10.5 km² |
| D32 | Marlin Shoals | 18-21 | 19-21.5 | 7.5 km² |
| D33 | Opal Ridge | 8-13 | 22.6-24.9 | 11.5 km² |

## SYS-28. World continuity and streaming space

**1. Exact Mechanics & Inputs**

The map uses 128 m ground cells and separate building interiors connected by loaded portals. Walking, driving, flying and boating are continuous. A travel predictor loads 1.2 km ahead on foot, 3.5 km in a car and 8 km in aircraft at reduced detail. Fast travel plays a service journey and advances real schedules.

**2. States & Transitions**

UNLOADED, DATA, FAR, NEAR, ACTIVE and RETAINED. Events run statistically in DATA and individually in ACTIVE. Player-built and mission areas stay RETAINED. High-speed travel uses broad ground and landmarks before small props.

**3. Edge Cases & Failure Modes**

If ground is not ready, vehicle speed is reduced below its safe streaming limit by plausible traffic, wind or assisted braking before an invisible stop is allowed. Falling below the world returns the player to a road, dock or landing area with no item loss. Bridges own both ends as one navigation unit.

**4. Persistence & World Impact**

Local cell changes use deltas for doors, damage, stock, tracks and important objects. Statistical weather, crowds and territory keep their time on revisit.

**5. Contextual HUD/UI Rules**

No loading bar appears in ordinary travel. A slow device can show a small journey line after 4 s. The map says when a closed road is an actual world event.

**Acceptance checks**

- [ ] Boundary loops at top car speed reveal no missing ground
- [ ] A door, vehicle and damaged object keep identity after unload
- [ ] Bridge and tunnel navigation connects in every loading order

| Route | Connection | Distance target | Purpose and possible interruption |
|---|---|---|---|
| Coastal One | D15-D12-D01-D03-D32-D27 | 31 km | Scenic spine; bridge crash, surge or launch gate |
| Palmetto Freight | D12-D05-D13-D31-D17-D16 | 27 km | Freight and city escape; tunnel, tolls or cane fire |
| Heron Road | D07-D14-D16 | 21 km | Wetland crossing; water depth or wildlife |
| Kalaga Highway | D31-D33-D18-D19 | 19 km | Mountain route; rockfall, fog or snow |
| Lake Ring | D17-D30-D33 | 13 km | Dyke and farm loop; gate inspection |
| Causeway West | D11-D05-D06 | 6 km | Rich island and business link; gate queue |
| Homeland Cut | D06-D28-D29-D26-D15 | 18 km | Farms, race days and Keys; surface flood |
| Intracoastal Waterway | D15-D12-D11-D03-D32 | 28 km | Boat travel; tide, speed zones and storms |
| Space Causeway | D32-D27 | 5 km | Launch traffic and beach views; security hold |
| Base Road | D16-D23-D20 | 11 km | Restricted convoys and observatory; checkpoint |

---

# Chapter 17. District Specifications

Each profile combines authored conditions with its actual linked businesses and activities. Bounds are west, east, south and north kilometres on the master grid. Population density is active pedestrians per square kilometre at noon and at 23:00, before device scaling.

## SYS-29. District simulation

**1. Exact Mechanics & Inputs**

A district updates population, traffic, spending, supply, mood, power, water, crime, police, loyalty and stability every 10 game minutes. Player actions add source-linked changes. Clothes, radio, language and prices reflect local conditions. Reputation is learned through residents and services.

**2. States & Transitions**

ORDINARY, FESTIVAL, STRESSED, EMERGENCY, EVACUATED and REBUILDING. Emergency begins from hazards or two failed core services. Rebuilding consumes money, labour and days. Ownership and mood can differ.

**3. Edge Cases & Failure Modes**

Economy values clamp within 0.65-1.55 of base prices so a district cannot become free or impossible. Residents who evacuate have a destination. No repeated crime can earn loyalty by creating the problem and solving it. Named landmarks cannot all close through one minor event.

**4. Persistence & World Impact**

Property, buildings, casualties, shops, murals, prices, influence and conditions save. Each important act ages from headline to memory over 14 days. Rebuilding states create new work and visible materials.

**5. Contextual HUD/UI Rules**

The world communicates its state through sound, light, crowd and signage. Map detail shows known mood, services and roads only after selection.

**Acceptance checks**

- [ ] Each district has unique ambient, traffic, architecture and routine sets
- [ ] Prices remain in range after 60 simulated days
- [ ] Evacuated residents never remain in two places

### D01. Ocean Beach

- **Map footprint:** X 20-21 km, Y 12-15 km (3.0 km²)
- **Architectural identity:** Three-storey pastel streamline hotels with curved corners, porthole windows and rooftop neon fins; coral-stone sea wall
- **Road layout:** One-way beachfront drive, a two-way service avenue behind it and nine cross streets ending at dune walkovers
- **Population density:** 5,200 per km² by day; 6,800 by night
- **Traffic profile:** Convertibles, scooters, taxis; 25 km/h crawl after 20:00
- **Economic profile:** Tourism; prices 1.3x city average
- **NPC routines:** Joggers 06:00-09:00, families 10:00-17:00, club queues 22:00-03:00
- **Police presence:** 4 foot patrols, 2 bicycle pairs, 1 ATV; response 55 s
- **Criminal presence:** Tidewater Nine pickpocket teams; rental-scooter scams
- **Shops and services:** Salt & Linen (B001); Tidal Chrono (B015); Moon Anchor Ink (B026); Palm Motorhead (B053); Marlow Hotel (B064); Sea Grape Motel (B067); Atlas on the Sand (B072); Palm & Pump (B103); Neon Corner Cash (B119)
- **Restaurants:** Pastel Plate (B038); Bao Boardwalk (B042)
- **Activities:** Neon Mile (A001); Sunday Postcard (A027); Sand Triathlon (A054); Leaky Paradise (A061); Last Call Convoy (A079); Morning Comb (A084)
- **Hidden location:** Sealed speakeasy under the Marlow Hotel, opened by ringing three doorbells in neon-flicker order
- **Environmental and world events:** Sandcastle contest on Saturday; power dip that kills one block of neon
- **Weather behaviour:** Sea breeze drops heat 3 C; surge floods the drive at tide +1.4 m
- **Day and night:** Whitewashed glare by day; pink-cyan reflections and doubled crowds by night

### D02. North Vibe

- **Map footprint:** X 20-21 km, Y 15-17 km (2.0 km²)
- **Architectural identity:** Mid-century motels, slab condominiums and a band-shell plaza with terrazzo floors
- **Road layout:** Four-lane avenue with bus lanes and a canal frontage road
- **Population density:** 2,900 per km² by day; 1,700 by night
- **Traffic profile:** Buses, retirees' sedans, delivery vans; steady 45 km/h
- **Economic profile:** Rental housing and family diners; 0.9x prices
- **NPC routines:** Dominoes in the plaza 09:00-12:00, bakery queue 07:00, quiet by 23:00
- **Police presence:** 2 cars, 1 foot patrol; response 70 s
- **Criminal presence:** Redline Communion garage meets behind the band shell
- **Shops and services:** Condo Curl Club (B023); Pearl Two-Wheel (B087); Halloran Performance (B094); Pearl Garage (B099); Moonlight Pharmacy (B107); Biscuit's Pantry (B149)
- **Restaurants:** La Ventanita Azul (B046)
- **Activities:** Bench Ladder (A051); Mini-Golf Odalys (A092)
- **Hidden location:** A drained motel pool whose tiles map the city's storm drains
- **Environmental and world events:** Open-air orchestra on Thursday; condominium evacuation drill
- **Weather behaviour:** Salt haze reduces visibility to 1.2 km at dawn
- **Day and night:** Pastel calm by day; isolated pools of orange light at night

### D03. Haulover

- **Map footprint:** X 20-21 km, Y 17-18.5 km (1.5 km²)
- **Architectural identity:** Dune parkland, marina sheds and a concrete inlet bridge
- **Road layout:** One coastal road, two paid car parks and a pedestrian tunnel to the sand
- **Population density:** 1,400 per km² by day; 150 by night
- **Traffic profile:** Parking-search loops at weekends
- **Economic profile:** Marina fees, kite rentals, food trucks
- **NPC routines:** Adult sunbathers inside the signed zone 09:00-18:00; kite flyers in the park
- **Police presence:** 1 ranger, 1 marine unit; response 95 s
- **Criminal presence:** Blue Manifest night landings in the inlet
- **Shops and services:** Longtail Marine (B095)
- **Restaurants:** Sandbar Skillet (B184)
- **Activities:** Inlet Slalom (A014); Tide Table (A071); Moonless Berth (A104)
- **Hidden location:** A wreck in the inlet, visible only at slack tide
- **Environmental and world events:** Kite festival; rip-current warning flags
- **Weather behaviour:** Strong onshore wind; sand drifts onto the road above 45 km/h
- **Day and night:** Crowded, relaxed beach by day; closed park and lantern fishing at night

### D04. Vice Point

- **Map footprint:** X 20-21 km, Y 10-12 km (2.0 km²)
- **Architectural identity:** Glass condominium towers, a cruise-view park and stone jetty
- **Road layout:** Curved resort streets with gated ramps and valet loops
- **Population density:** 3,300 per km² by day; 4,100 by night
- **Traffic profile:** Luxury cars and limousines; valet queues at 21:00
- **Economic profile:** High-end dining and condominium sales; 1.8x prices
- **NPC routines:** Dog walkers 07:00, lunch meetings 13:00, yacht parties 18:00-02:00
- **Police presence:** 3 cars, 1 marine unit; response 45 s
- **Criminal presence:** Casa Belmonte owns three restaurants and the linen contract
- **Shops and services:** Maison Solène (B005); Club Perihelion (B049); Azure Room (B050); Golden Hourglass (B060); Halcyon Bay (B063); Aurelio Leonia (B091); Resort Rx (B109); Tidehouse Realty (B127)
- **Restaurants:** Belmonte's (B029)
- **Activities:** Valet Blitz (A024); Wedding Cake Physics (A076); Doorway Doctrine (A097)
- **Hidden location:** Lift shaft in an unfinished tower leading to a private art store
- **Environmental and world events:** Cruise ship departure at 17:00; fireworks on the last Saturday of the month
- **Weather behaviour:** Waterspouts visible offshore in July and August
- **Day and night:** Sail-white towers by day; coloured facade lighting at night

### D05. Downtown

- **Map footprint:** X 17-19 km, Y 12-13.5 km (3.0 km²)
- **Architectural identity:** Banking towers, a neoclassical courthouse and an elevated people-mover
- **Road layout:** Tight one-way grid, two river drawbridges and an expressway spine
- **Population density:** 7,800 per km² by day; 2,600 by night
- **Traffic profile:** Rush hours at 08:00 and 17:30; drawbridge stops of 4 minutes
- **Economic profile:** Finance, courts, wholesale jewellery
- **NPC routines:** Office tide in at 08:00 and out at 18:00; food carts at noon
- **Police presence:** 6 cars, 4 foot patrols, HQ here; response 40 s
- **Criminal presence:** Aegis Sable guards lobbies and sells badge data
- **Shops and services:** Harcourt & Lisle (B009); Second Chance Time (B014); The Senator's Chair (B020); Skin Archive (B028); Velvet Meridian (B059); Blink Mart 7 (B079); Loop & Lens (B084); First Leonia Trust (B116); County Steps Cash (B121); Elsewhere Desk (B131); Podium Lab (B146); Needle Weather (B162); Vibe Central (B172)
- **Restaurants:** Courthouse Grounds (B035); Cluck Meridian (B041)
- **Activities:** Drawbridge Dash (A002); Night Architecture (A031); Stair King (A055); Velvet Roster (A057); Armoured Appetite (A067); Paper Tiger (A068); Flooded Classics (A082); Audition (A111)
- **Hidden location:** Abandoned people-mover platform with a working phone
- **Environmental and world events:** Protest marches; drawbridge jam
- **Weather behaviour:** Street canyons raise wind 20 percent; underpasses pond at 30 mm/h
- **Day and night:** Suit crowds by day; empty lobbies and street cleaners at night

### D06. Brickell

- **Map footprint:** X 17-19 km, Y 10.5-12 km (3.0 km²)
- **Architectural identity:** Mirrored high-rises with pool decks, banyan-shaded side streets
- **Road layout:** Boulevard with six lanes, parking podium ramps and a bay promenade
- **Population density:** 6,100 per km² by day; 4,900 by night
- **Traffic profile:** Rideshare stacking, exotic cars; 30 km/h at 19:00
- **Economic profile:** Private banking and luxury flats; 1.6x prices
- **NPC routines:** Gym at 06:00, brunch at weekends, rooftop bars 19:00-01:00
- **Police presence:** 4 cars; response 45 s
- **Criminal presence:** Aegis Sable headquarters; Meridian Circle shell offices
- **Shops and services:** Orris & Vale (B006); Meridian Hour (B013); Atelier Nocturne (B024); Cloud Ledger (B057); Solace Residence Hotel (B065); Stratos Health (B073); Cellar Eleven (B078); Volt Common (B093); Meridian Private (B118); Room Tone (B163); Gateway Exchange (B176)
- **Restaurants:** Glassfish (B032)
- **Activities:** Tower Thread (A018); Rooftop Yoga (A053); Rooms with Stories (A063); Quiet Passenger (A078); Rooftop Set (A100); Badge Sale (A107)
- **Hidden location:** A podium car park level missing from the lift panel
- **Environmental and world events:** Window-washer rescue; rooftop film shoot
- **Weather behaviour:** King tides push water through drains into garages
- **Day and night:** Reflected sun glare blinds westbound drivers at 17:00; blue office glow at night

### D07. Little Havana

- **Map footprint:** X 15-17 km, Y 10.5-12.5 km (4.0 km²)
- **Architectural identity:** Low stucco shopfronts, tiled arcades, painted roosters and walk-up coffee windows
- **Road layout:** Two one-way main streets and a fine residential grid
- **Population density:** 3,900 per km² by day; 2,400 by night
- **Traffic profile:** Double-parked vans, classic cars on Sunday
- **Economic profile:** Family commerce, cigars, music venues; 0.85x prices
- **NPC routines:** Ventanita coffee from 06:00, dominoes until 22:00, live son at weekends
- **Police presence:** 2 cars, 2 foot patrols; response 60 s
- **Criminal presence:** The Loose Change meet in a domino club
- **Shops and services:** Bright Vein (B011); Doble Filo (B018); The Fair Exchange (B112); Banco Alameda (B115); Son de Marfil (B161)
- **Restaurants:** Coin Return (B040); Café Medianoche (B045)
- **Activities:** Postino Cup (A013); Copper Coins (A032); Medianoche Rush (A056); Domino Friday (A091); Sunday Table (A093)
- **Hidden location:** Hand-rolled cigar room behind a refrigerator door
- **Environmental and world events:** Last-Friday street party; neighbourhood parade
- **Weather behaviour:** Afternoon thunderheads arrive 20 minutes before the coast
- **Day and night:** Coffee, radio and awnings by day; brass bands and string lights at night

### D08. Little Haiti

- **Map footprint:** X 17-19 km, Y 15-16.5 km (3.0 km²)
- **Architectural identity:** Gingerbread-trim cottages, mural walls, a market hall with a steep tin roof
- **Road layout:** Narrow grid, a freight track and one north-south avenue
- **Population density:** 3,300 per km² by day; 1,500 by night
- **Traffic profile:** Jitneys, bicycles, box trucks
- **Economic profile:** Bookshops, record shops, produce market; 0.8x prices
- **NPC routines:** Market 07:00-15:00, choir rehearsal 19:00, block football at dusk
- **Police presence:** 1 car, community officer Odette Prosper; response 85 s
- **Criminal presence:** Tidewater Nine tries to tax the market and is resisted
- **Shops and services:** Miss Odette's Crown (B022); Little River Produce (B077); Mapou Remedies (B108); Pilgrim Lines (B133); Pressed Sunday (B159)
- **Restaurants:** Tin Roof Table (B030)
- **Activities:** Night Tapes (A035); Hot Plates (A072)
- **Hidden location:** A record shop basement holding a pirate transmitter
- **Environmental and world events:** Kompa night; art walk
- **Weather behaviour:** Tin roofs amplify rain audio by 6 dB
- **Day and night:** Vivid market colour by day; music from porches at night

### D09. Wynwood

- **Map footprint:** X 17-19 km, Y 13.5-15 km (3.0 km²)
- **Architectural identity:** Single-storey warehouses covered in commissioned murals, courtyards with containers
- **Road layout:** Grid with loading alleys and roundabouts
- **Population density:** 4,200 per km² by day; 5,400 by night
- **Traffic profile:** Rideshare, food trucks, freight before 10:00
- **Economic profile:** Galleries, breweries, start-ups; 1.25x prices
- **NPC routines:** Gallery openings on second Saturday, co-working 10:00-18:00
- **Police presence:** 2 cars, camera-dense; response 60 s
- **Criminal presence:** Null Parade runs relay servers behind galleries
- **Shops and services:** Overcast (B003); House of Marrow (B007); Foil Theory (B021); Needle & Nerve (B025); Subfloor Signal (B051); Violet Logic (B083); Silent Spokes (B090); Rib Cage Customs (B102); Foundry Lane Cash (B120); Pinworks (B136); City of Tents (B157); Chorus & Wire (B160)
- **Restaurants:** Common Ground (B033); Café Contrabajo (B048)
- **Activities:** Mural Map (A039); Four on the Floor (A096); Square Hunt (A106)
- **Hidden location:** A mural whose ultraviolet layer is a street map
- **Environmental and world events:** Projection night; paint-spill chase
- **Weather behaviour:** Asphalt heat shimmer from 12:00 to 16:00
- **Day and night:** Photo crowds by day; warehouse bass and projection light at night

### D10. Overtown

- **Map footprint:** X 15.5-17 km, Y 12.5-13.5 km (1.5 km²)
- **Architectural identity:** Historic theatre marquee, brick walk-ups and expressway pillars painted by local artists
- **Road layout:** Streets severed by the expressway; pedestrian underpasses
- **Population density:** 3,600 per km² by day; 2,100 by night
- **Traffic profile:** Buses and local cars; through-traffic overhead
- **Economic profile:** Soul-food kitchens, barber shops, rehearsal rooms; 0.75x prices
- **NPC routines:** Church on Sunday, basketball at dusk, theatre on Friday
- **Police presence:** 2 cars, low trust; response 90 s
- **Criminal presence:** Tidewater Nine home ground; Aegis Sable eviction crews
- **Shops and services:** Tía Rosa Thrift (B004); Lyric Row Barbers (B017); Last Good Idea (B055); Eastbell Boxing (B071); Mercy Mart (B081); Quick Mercy Loans (B113); Commons Housing Desk (B129); Lyric Palm Theatre (B137); Cornerweight (B145); The Second Leash (B147); Southbound Coach (B175)
- **Restaurants:** Abuela's Clock (B047)
- **Activities:** Faces of the Block (A030); Odalys Bricks (A034); Renata's Rounds (A052); Front Row (A059); Choir Substitute (A095); Eyes on Lyric Row (A101)
- **Hidden location:** Backstage tunnel from the Lyric Palm theatre
- **Environmental and world events:** Block party; eviction protest
- **Weather behaviour:** Expressway deck shelters rain but floods at drain inlets
- **Day and night:** Porch life by day; marquee and expressway hum at night

### D11. The Islands

- **Map footprint:** X 19-20 km, Y 11.5-14 km (2.5 km²)
- **Architectural identity:** Walled waterfront mansions, private docks and guard booths
- **Road layout:** Single causeway, looped lanes with gates
- **Population density:** 420 per km² by day; 260 by night
- **Traffic profile:** Estate cars, contractors; gate check for each visitor
- **Economic profile:** Private wealth; 2.4x prices
- **NPC routines:** Landscapers 07:00-15:00, dinner boats at 19:00
- **Police presence:** Private guards plus 1 marine unit; response 35 s
- **Criminal presence:** Meridian Circle estates
- **Shops and services:** Vantage Island (B008); The Ninth Curtain (B052); Corvane Afloat (B096); Island Collateral (B114)
- **Restaurants:** No permanent kitchen; residents eat at home or travel to Downtown (D05)
- **Activities:** Causeway Crown (A005); Regatta Runner (A017); Quiet Return (A065); The Better Lie (A105)
- **Hidden location:** A dry dock beneath the Van Aubrey estate
- **Environmental and world events:** Charity regatta; peacock on the causeway
- **Weather behaviour:** Bay fog at winter dawn
- **Day and night:** Manicured silence by day; lit pools and private parties at night

### D12. Port Vibe

- **Map footprint:** X 19-20 km, Y 10-11.5 km (1.5 km²)
- **Architectural identity:** Container stacks, gantry cranes, cruise terminals and customs sheds
- **Road layout:** Truck-only loops, a tunnel and rail spur
- **Population density:** 2,100 per km² by day; 1,300 by night
- **Traffic profile:** Articulated trucks 24 hours; tunnel queues
- **Economic profile:** Freight and cruise; dock wages set district income
- **NPC routines:** Shift changes at 06:00, 14:00 and 22:00
- **Police presence:** Port authority 5 cars, 2 boats; response 40 s
- **Criminal presence:** Blue Manifest controls two berths
- **Shops and services:** Carat Current (B012); Harbour Clipper (B019); FreshPort Market (B075); Harbour Workers Credit (B117); Cold Harbor Lockup (B124); Barge & Beam (B169)
- **Restaurants:** No permanent kitchen; residents eat at home or travel to Vice Point (D04)
- **Activities:** Forklift Waltz (A026); The Goliath (A045); Berth Broker (A058); Berth Fourteen (A069); Oil Watch (A086)
- **Hidden location:** A container flat complete with a garden
- **Environmental and world events:** Crane fault; strike picket
- **Weather behaviour:** Crane work stops above 62 km/h wind
- **Day and night:** Diesel and steel by day; sodium light and ship horns at night

### D13. International Airport

- **Map footprint:** X 12-15 km, Y 11-14 km (9.0 km²)
- **Architectural identity:** Horseshoe terminal, cargo village, private aviation hangars
- **Road layout:** Ring road, cell-phone lot and perimeter track
- **Population density:** 5,600 per km² by day; 3,100 by night
- **Traffic profile:** Shuttles, taxis, tugs; curbside dwell limit 3 minutes
- **Economic profile:** Aviation, cargo, hotels
- **NPC routines:** Waves of passengers at 06:00, 13:00 and 19:00
- **Police presence:** Airport police 8 units; response 30 s
- **Criminal presence:** Null Parade ticket fraud; Meridian private flights
- **Shops and services:** Cinder Garden (B061); Runway Pines (B066); Horseshoe Terminal (B171)
- **Restaurants:** No permanent kitchen; residents eat at home or travel to Overtown (D10)
- **Activities:** Baggage Beast (A025); Meter Running (A077)
- **Hidden location:** A lost-luggage maze below concourse C
- **Environmental and world events:** Runway change; go-around
- **Weather behaviour:** Crosswind above 55 km/h closes the short runway
- **Day and night:** Heat ripples and tail fins by day; taxiway blue at night

### D14. Grassrivers

- **Map footprint:** X 3-12 km, Y 4-13 km (81.0 km²)
- **Architectural identity:** Stilt cabins, tin roadside stands, ranger towers
- **Road layout:** One raised highway, levee tracks, airboat trails
- **Population density:** 45 per km² by day; 20 by night
- **Traffic profile:** Trailers, swamp buggies; 90 km/h highway
- **Economic profile:** Tours, frogging, sugar levees; barter pricing
- **NPC routines:** Guides 08:00-17:00, frog hunters after dark
- **Police presence:** 2 ranger units, 1 airboat; response 240 s
- **Criminal presence:** Sawgrass Kin moves cargo along flooded trails
- **Shops and services:** Heron Rest (B070); Marsh Motion (B098); Last Dry Gallon (B104); Low Water Lures (B152); Mangrove Mile (B156)
- **Restaurants:** Cypress Ladle (B031)
- **Activities:** Marsh Mail (A016); Wild Lens (A028); Lost Convoy (A040); Python Patrol (A047); Night Prescription (A073); Low Water Oath (A109)
- **Hidden location:** A downed relief aircraft from Hurricane Odalys under a cypress dome
- **Environmental and world events:** Sheet-flood pulse; controlled burn
- **Weather behaviour:** Rain raises water 1 cm per 6 mm; fog before dawn
- **Day and night:** Birdsong and glare by day; frog chorus and eye-shine at night

### D15. The Keys

- **Map footprint:** X 10-20 km, Y 0-3 km (30.0 km²)
- **Architectural identity:** Conch cottages, bait shacks, a chain of long bridges
- **Road layout:** Single two-lane highway with bridge pull-offs
- **Population density:** 900 per km² by day; 500 by night
- **Traffic profile:** Boats on trailers; one crash blocks the chain
- **Economic profile:** Fishing, diving, bars; 1.1x prices
- **NPC routines:** Charter departures 06:00, sunset square 19:00
- **Police presence:** 2 cars, 2 boats; response 150 s
- **Criminal presence:** Blue Manifest drop points; Dry Dock repo crews
- **Shops and services:** Pearl Atlas (B010); Tiki Mercy (B056); Reefer Stop (B080); Island Signal (B086); Blue Water Permits (B132); Bait of Yesterday (B151); Tideworn (B166); Keys Water Station (B174)
- **Restaurants:** No permanent kitchen; residents eat at home or travel to Vibe Speedway (D26)
- **Activities:** Seven Span (A015); Paper Boats (A033); The Pilot's Lie (A038); Bridge Tarpon (A041); Lionfish Cull (A044); Ice Before Noon (A075); Repo Honest (A080); Tiki Memory (A098)
- **Hidden location:** A flooded railway pier with a sealed baggage car
- **Environmental and world events:** Lobster season opening; bridge fishing derby
- **Weather behaviour:** Squalls arrive with 6 minutes of warning; storm surge isolates islands
- **Day and night:** Turquoise flats by day; tiki torches and stars at night

### D16. Port Gellhorn

- **Map footprint:** X 1-5 km, Y 18-22 km (16.0 km²)
- **Architectural identity:** Faded seaside motels, bait warehouses, a rusted pier funfair
- **Road layout:** Highway strip, truck stops, sand lanes
- **Population density:** 1,100 per km² by day; 900 by night
- **Traffic profile:** Pickups and motorcycles; speeding at night
- **Economic profile:** Seasonal tourism in decline; 0.7x prices
- **NPC routines:** Shrimp boats 04:00, bar shift 18:00-02:00
- **Police presence:** 2 sheriff cars; response 130 s
- **Criminal presence:** Iron Pelicans clubhouse and chop shops
- **Shops and services:** The Pelican Mark (B027); The Roost (B054); Pelican Rose (B062); Gulf Star (B068); Rust & Sermon (B088); Old Tarp Boats (B097); Second Tide Pawn (B111); Ghost Train of Gellhorn (B140)
- **Restaurants:** No permanent kitchen; residents eat at home or travel to Fort Calder Military Base (D23)
- **Activities:** Pelican Hundred (A010); Pier Plank (A012); Chop Before Dawn (A081); Closing Time (A099); Chrome Funeral (A102)
- **Hidden location:** The funfair's locked ghost train, still powered
- **Environmental and world events:** Bike week; red tide
- **Weather behaviour:** Gulf squalls blow sand over the strip
- **Day and night:** Sun-bleached emptiness by day; bar neon and engine noise at night

### D17. Ambrosia

- **Map footprint:** X 6-11 km, Y 15-19 km (20.0 km²)
- **Architectural identity:** Sugar refinery stacks, company houses, grain elevators
- **Road layout:** Section roads, cane tracks and refinery gate
- **Population density:** 700 per km² by day; 300 by night
- **Traffic profile:** Cane trucks, tractors, refinery buses
- **Economic profile:** Sugar monoculture; one employer pays 40 percent of wages
- **NPC routines:** Shift siren at 05:30 and 17:30; church supper Wednesday
- **Police presence:** 1 sheriff car plus company guards; response 200 s
- **Criminal presence:** Sawgrass Kin fuel theft; Iron Pelicans distribution
- **Shops and services:** Cane Corner (B082); Company Care (B110)
- **Restaurants:** Company Spoon (B039)
- **Activities:** Cane Cutter (A006); Hog Nights (A048)
- **Hidden location:** A cane-field maze around a buried rail wagon
- **Environmental and world events:** Cane burn; refinery wage strike
- **Weather behaviour:** Ash fall during burns cuts visibility to 300 m
- **Day and night:** Dust and steam by day; refinery flare at night

### D18. Mount Kalaga

- **Map footprint:** X 8-15 km, Y 25-30 km (35.0 km²)
- **Architectural identity:** Fire towers, timber lodges and quarry works
- **Road layout:** Switchback road, logging tracks, chairlift
- **Population density:** 120 per km² by day; 40 by night
- **Traffic profile:** Campers, logging trucks; rockfall closures
- **Economic profile:** Timber, tourism, quarry
- **NPC routines:** Hikers 07:00-16:00; lodge fires at 20:00
- **Police presence:** 1 ranger truck, 1 helicopter pad; response 300 s
- **Criminal presence:** Harrow Point Group training site
- **Shops and services:** Quarry Tap (B058); Ridgecraft (B155)
- **Restaurants:** Miner's Ladle (B187)
- **Activities:** Logging Line (A009); Cloud Needle (A021); Cold Stream (A046); Track, Don't Take (A049); False Column (A112)
- **Hidden location:** Cave behind the second waterfall with a survivalist library
- **Environmental and world events:** Rockslide; elk rut
- **Weather behaviour:** Temperature falls 6.5 C per 1000 m; snow above 1400 m in January
- **Day and night:** Long views by day; true darkness at night

### D19. Ancient Ruins of Tequa

- **Map footprint:** X 15-17 km, Y 26-28 km (4.0 km²)
- **Architectural identity:** Limestone terraces, a carved ball court and a stepped observatory of the fictional Tequa culture
- **Road layout:** Gravel access road, boardwalk
- **Population density:** 260 per km² by day; 10 by night
- **Traffic profile:** Tour coaches 09:00-16:00
- **Economic profile:** Heritage tickets and research grants
- **NPC routines:** Archaeologists 08:00-17:00; night guard Amos Leek
- **Police presence:** 1 heritage warden; response 280 s
- **Criminal presence:** Relic thieves supplying the Meridian Circle
- **Shops and services:** Tequa Visitor House (B141)
- **Restaurants:** Echo Garden Café (B183)
- **Activities:** Tequa Echoes (A036)
- **Hidden location:** An alignment chamber opened by sunlight at 17:40 on clear days
- **Environmental and world events:** Equinox gathering; dig collapse
- **Weather behaviour:** Mist pools in the ball court below 12 C
- **Day and night:** School of light and shadow by day; guarded silence at night

### D20. Meteorite Craters

- **Map footprint:** X 4-7 km, Y 26.5-29 km (7.5 km²)
- **Architectural identity:** Concentric rims, an observatory dome, a closed glass mine
- **Road layout:** Rim road and mine ramp
- **Population density:** 60 per km² by day; 90 by night
- **Traffic profile:** Astronomy buses at dusk
- **Economic profile:** Research station and rock shops
- **NPC routines:** Geologists by day; star parties by night
- **Police presence:** 1 ranger shared with D18; response 320 s
- **Criminal presence:** Smugglers use the mine as cold storage
- **Shops and services:** Redlamp Sky (B158)
- **Restaurants:** Rim Light Diner (B182)
- **Activities:** Crater Rim Raid (A007); Skydive Constellation (A022)
- **Hidden location:** A crater lake that glows blue after rain
- **Environmental and world events:** Meteor shower; ground tremor
- **Weather behaviour:** Radiative cooling drops nights by 14 C
- **Day and night:** Bleached rock by day; telescopes and red lamps at night

### D21. Coral Pines Suburbs

- **Map footprint:** X 12-17 km, Y 14-17 km (15.0 km²)
- **Architectural identity:** Ranch houses, screened pools, gated crescents, a mall
- **Road layout:** Curving cul-de-sacs off three arterials
- **Population density:** 1,900 per km² by day; 500 by night
- **Traffic profile:** School run 07:30 and 15:00; mall traffic Saturday
- **Economic profile:** Retail and services; 1.0x prices
- **NPC routines:** Lawn mowing, football practice, barbecues at 18:00
- **Police presence:** 3 cars; response 110 s
- **Criminal presence:** Home-office fraud run by Null Parade affiliates
- **Shops and services:** Coral Pines Outfitters (B002); Sunhat Foods (B076); Mall of Static (B085); Coral Crown Fuel (B106); Little Boxes (B123); Doorstep Louis (B128); Marquee 6 (B135); Baseline Kin (B143); Scales & Tails (B148); Knock-Down City (B165); Nailhouse Prime (B168)
- **Restaurants:** Taco Orbitador (B044)
- **Activities:** Milk Run (A023); Viewing Day (A062); Bad Tenant (A066); Cinema Heckle (A094)
- **Hidden location:** A model home where the show family is real thieves
- **Environmental and world events:** Yard-sale Saturday; escaped iguana chase
- **Weather behaviour:** Sprinklers and rain flood gutters at 35 mm/h
- **Day and night:** Sprinkler calm by day; porch lights and barking dogs at night

### D22. Leonia State Prison

- **Map footprint:** X 8-10 km, Y 13.2-14.6 km (2.8 km²)
- **Architectural identity:** Concrete cell houses, twin fences, watchtowers
- **Road layout:** Single guarded road, perimeter patrol loop
- **Population density:** 1,500 per km² by day; 1,500 by night
- **Traffic profile:** Visitor cars at weekends, supply trucks 05:00
- **Economic profile:** State employment; commissary
- **NPC routines:** Counts at 06:00, 12:00, 17:00 and 21:00; yard 14:00-16:00
- **Police presence:** 22 officers, 2 K9; response 10 s inside
- **Criminal presence:** Cellblock Covenant
- **Shops and services:** No permanent shop; supplies arrive by mobile vendor from the nearest served district
- **Restaurants:** Count Time Canteen (B179)
- **Activities:** Candle Mail (A110)
- **Hidden location:** A bricked-up chapel cellar with escape plans from 1961
- **Environmental and world events:** Lockdown; visitor day
- **Weather behaviour:** Fog triggers tower doubling
- **Day and night:** Siren routine by day; sweeping searchlights at night

### D23. Fort Calder Military Base

- **Map footprint:** X 2-6 km, Y 23-26 km (12.0 km²)
- **Architectural identity:** Hangars, bunkers, obstacle ranges
- **Road layout:** Checkpoint road, tank trails, runway
- **Population density:** 1,300 per km² by day; 800 by night
- **Traffic profile:** Convoys at 05:00; checkpoint waits
- **Economic profile:** Federal payroll
- **NPC routines:** Reveille 06:00, range 09:00-16:00
- **Police presence:** Military police; lethal-force warning; response 15 s
- **Criminal presence:** Harrow Point Group contractors divert stock
- **Shops and services:** Company Iron (B074)
- **Restaurants:** Commissary Nine (B186)
- **Activities:** Free-roam events listed below
- **Hidden location:** A mock town used for urban drills
- **Environmental and world events:** Live-fire day; open day airshow in May
- **Weather behaviour:** Lightning halts range operations
- **Day and night:** Drills by day; floodlit perimeter at night

### D24. Vibe Zoo

- **Map footprint:** X 12-14 km, Y 7.5-9 km (3.0 km²)
- **Architectural identity:** Moated habitats, aviary dome, monorail
- **Road layout:** Visitor loop and keeper service road
- **Population density:** 2,100 per km² by day; 30 by night
- **Traffic profile:** Coaches and strollers; monorail
- **Economic profile:** Tickets, breeding programme
- **NPC routines:** Feeding talks 11:00 and 15:00
- **Police presence:** 2 guards; response 120 s
- **Criminal presence:** Exotic-animal traffickers target the nursery
- **Shops and services:** No permanent shop; supplies arrive by mobile vendor from the nearest served district
- **Restaurants:** Flamingo Fork (B180)
- **Activities:** Dart Duty (A050)
- **Hidden location:** A keeper tunnel linking the reptile house to the canal
- **Environmental and world events:** Animal escape; birth announcement
- **Weather behaviour:** Animals retreat indoors above 36 C or in thunder
- **Day and night:** Crowds by day; keepers and roars at night

### D25. Marvelwake Theme Park

- **Map footprint:** X 11-13.5 km, Y 18-20 km (5.0 km²)
- **Architectural identity:** Four themed lands around a lagoon, coaster loops, forced-perspective castle
- **Road layout:** Monorail, tram and staff underpasses
- **Population density:** 6,500 per km² by day; 2,800 by night
- **Traffic profile:** Tram convoys; exit surge at 22:00
- **Economic profile:** Tickets, hotels, merchandise; 1.9x prices
- **NPC routines:** Parade 15:00, fireworks 21:30
- **Police presence:** Park security 12; response 60 s
- **Criminal presence:** Costumed pickpocket pair called the Mittens
- **Shops and services:** Marvelwake Gate (B138)
- **Restaurants:** Sir Loin's Moat (B043)
- **Activities:** Balloon Freight (A074)
- **Hidden location:** Retired animatronics performing in a sealed theatre
- **Environmental and world events:** Ride stoppage; mascot dispute
- **Weather behaviour:** Lightning closes coasters within 90 seconds
- **Day and night:** Queue noise by day; projection show at night

### D26. Vibe Speedway

- **Map footprint:** X 14-16 km, Y 6-8 km (4.0 km²)
- **Architectural identity:** Banked tri-oval, pit garages, grandstand and drag strip
- **Road layout:** Circuit, infield road course, tunnel
- **Population density:** 300 per km² by day; 200 by night
- **Traffic profile:** Race days bring 9000 vehicles
- **Economic profile:** Race events and tuning shops
- **NPC routines:** Track days Tuesday; race Sunday 14:00
- **Police presence:** 4 cars on race day; response 100 s
- **Criminal presence:** Redline Communion betting pits
- **Shops and services:** No permanent shop; supplies arrive by mobile vendor from the nearest served district
- **Restaurants:** Pit Lane Grill (B181)
- **Activities:** Clean Hands Cup (A108)
- **Hidden location:** A buried 1958 banking section usable off-road
- **Environmental and world events:** Race weekend; oil spill on turn three
- **Weather behaviour:** Track grip falls 35 percent when wet
- **Day and night:** Tyre smoke by day; floodlit drag racing at night

### D27. Cape Leonia Space Center

- **Map footprint:** X 18-21 km, Y 22-25 km (9.0 km²)
- **Architectural identity:** Assembly building, two launch pads, rocket garden
- **Road layout:** Crawlerway, causeway with checkpoints
- **Population density:** 1,200 per km² by day; 600 by night
- **Traffic profile:** Launch days gridlock the causeway
- **Economic profile:** Aerospace jobs and visitor centre
- **NPC routines:** Shift buses 07:00; launch crowd on beaches
- **Police presence:** Center security 14; response 25 s
- **Criminal presence:** Data brokers seek satellite access
- **Shops and services:** Rocket Garden (B139); Moon Pool Suites (B178)
- **Restaurants:** T-Minus Coffee (B188)
- **Activities:** Free-roam events listed below
- **Hidden location:** A decommissioned blockhouse with a working periscope
- **Environmental and world events:** Rocket launch every ninth day; scrub
- **Weather behaviour:** Launch scrubbed above 50 km/h wind or lightning within 18 km
- **Day and night:** White concrete by day; floodlit pad at night

### D28. Cutler Shade

- **Map footprint:** X 14-18 km, Y 8-10 km (8.0 km²)
- **Architectural identity:** Mango groves, 1920s estates, nursery greenhouses
- **Road layout:** Canopy roads with roots lifting asphalt
- **Population density:** 800 per km² by day; 250 by night
- **Traffic profile:** Landscapers' trucks; peacocks cause stops
- **Economic profile:** Nurseries and private schools; 1.2x prices
- **NPC routines:** Nursery opening 06:30; stables at 16:00
- **Police presence:** 1 car; response 120 s
- **Criminal presence:** Casa Belmonte safe estate
- **Shops and services:** Clockwork Mercy (B016); Mango Motor Works (B100); Old Mission Vaults (B125); Aviary Row (B150)
- **Restaurants:** No permanent kitchen; residents eat at home or travel to Little Havana (D07)
- **Activities:** Canopy Run (A003); Linen Day (A103)
- **Hidden location:** A coral-rock cistern linked to the bay
- **Environmental and world events:** Mango festival; fallen banyan
- **Weather behaviour:** Canopy lowers temperature 4 C and blocks light rain
- **Day and night:** Green tunnels by day; unlit lanes at night

### D29. Homeland Flats

- **Map footprint:** X 16-19 km, Y 4-8 km (12.0 km²)
- **Architectural identity:** Packing sheds, trailer courts, fruit stands
- **Road layout:** Section grid with drainage canals
- **Population density:** 500 per km² by day; 200 by night
- **Traffic profile:** Farm trucks, buses of pickers
- **Economic profile:** Winter vegetables; 0.7x prices
- **NPC routines:** Field crews 05:00-13:00; flea market Sunday
- **Police presence:** 1 sheriff car; response 180 s
- **Criminal presence:** Sawgrass Kin buys stolen farm machinery
- **Shops and services:** Mudmother Cycles (B089); Levee & Loam (B130); Porch Republic (B164); Hammer & High Water (B167)
- **Restaurants:** No permanent kitchen; residents eat at home or travel to Vibe Speedway (D26)
- **Activities:** Crop Letter (A019); Harvest Books (A060); Owl Hour (A089)
- **Hidden location:** A hurricane shelter with a mural of the lost convoy
- **Environmental and world events:** Flea market; frost alarm
- **Weather behaviour:** Fields flood first in tropical storms
- **Day and night:** Row-crop geometry by day; packing-shed light at night

### D30. Lake Tamsin

- **Map footprint:** X 5-10 km, Y 19.5-22.5 km (15.0 km²)
- **Architectural identity:** Fishing lodges, dyke road, houseboats
- **Road layout:** Dyke loop with gates, boat ramps
- **Population density:** 130 per km² by day; 60 by night
- **Traffic profile:** Bass boats on trailers
- **Economic profile:** Bass fishing and water authority
- **NPC routines:** Dawn anglers; dyke inspectors 10:00
- **Police presence:** 1 sheriff boat; response 220 s
- **Criminal presence:** Compact-owned pump stations
- **Shops and services:** Tides of Tamsin (B142); Tamsin Tackle Co-op (B154)
- **Restaurants:** Dyke Kettle (B185)
- **Activities:** Tamsin's Bell (A037); Bass at Reveille (A042); Manatee Census (A088); Crane Dance (A090)
- **Hidden location:** Drowned village of Old Tamsin, visible in drought
- **Environmental and world events:** Bass tournament; dyke seep
- **Weather behaviour:** Waves above 1 m at 50 km/h wind
- **Day and night:** Silver water by day; houseboat lamps at night

### D31. Cypress Junction

- **Map footprint:** X 13.5-17 km, Y 18-21 km (10.5 km²)
- **Architectural identity:** Interchange town: outlets, truck stop, rail yard
- **Road layout:** Expressway cloverleaf, frontage roads
- **Population density:** 1,200 per km² by day; 800 by night
- **Traffic profile:** Freight day and night; tolls
- **Economic profile:** Logistics and outlets; 0.85x prices
- **NPC routines:** Truckers rest 22:00-06:00; outlet crowd Saturday
- **Police presence:** 3 state patrol cars; response 90 s
- **Criminal presence:** Iron Pelicans cargo theft
- **Shops and services:** Cloverleaf Court (B069); Honest Hal's (B092); Junction 24 (B101); Junction Volt (B105); Junction U-Keep (B126); Cypress Freight Hall (B173)
- **Restaurants:** Halfway Halo (B037)
- **Activities:** Interchange Ghost (A004); A Man Owes (A070); Tracker Tennis (A083)
- **Hidden location:** A dead motel inside the cloverleaf loop
- **Environmental and world events:** Pile-up; outlet flash sale
- **Weather behaviour:** Spray from trucks halves visibility in rain
- **Day and night:** Retail boxes by day; reefers idling at night

### D32. Marlin Shoals

- **Map footprint:** X 18-21 km, Y 19-21.5 km (7.5 km²)
- **Architectural identity:** Surf shacks, a fishing pier, turtle hatchery
- **Road layout:** Coastal highway and boardwalk
- **Population density:** 1,300 per km² by day; 600 by night
- **Traffic profile:** Vans with boards, bicycles
- **Economic profile:** Surf tourism; 0.95x prices
- **NPC routines:** Dawn patrol surfers; pier anglers; hatchery walks 21:00
- **Police presence:** 1 car, 1 lifeguard truck; response 120 s
- **Criminal presence:** Small independent burglars
- **Shops and services:** Shoals Cash Hut (B122); Breakwater Boards (B144); Pier Line Supply (B153)
- **Restaurants:** The Reading Tide (B034)
- **Activities:** Dune Chain (A008); Storm Chaser (A029); Pier Social (A043); Hurricane Shutters (A064); Dog and Net (A085); Hatch Night (A087)
- **Hidden location:** A sea cave reachable at low tide with a pirate-radio mast
- **Environmental and world events:** Surf contest; turtle hatch
- **Weather behaviour:** Swell doubles 24 hours before a hurricane
- **Day and night:** Wax and salt by day; red turtle-safe lights at night

### D33. Opal Ridge

- **Map footprint:** X 8-13 km, Y 22.6-24.9 km (11.5 km²)
- **Architectural identity:** Foothill orchards, trailhead village, wind farm
- **Road layout:** Two-lane ridge road, gravel spurs
- **Population density:** 350 per km² by day; 150 by night
- **Traffic profile:** Touring motorcycles at weekends
- **Economic profile:** Orchards, cider, wind power
- **NPC routines:** Farmers' market Saturday; choir Sunday
- **Police presence:** 1 sheriff car; response 210 s
- **Criminal presence:** Harrow Point Group safe houses
- **Shops and services:** Summit Passport (B134); Ridge Hardware (B170); Coyote Civic Motors (B177)
- **Restaurants:** Prop Wash (B036)
- **Activities:** Switchback Hymn (A011); Lights Out Landing (A020)
- **Hidden location:** A wind turbine with a climber's logbook at the top
- **Environmental and world events:** Orchard harvest; turbine fire
- **Weather behaviour:** Fog in valleys while ridge is clear
- **Day and night:** Rows of blossom by day; blinking turbine lamps at night

## SYS-30. International airport

**1. Exact Mechanics & Inputs**

The player can travel, work, meet or infiltrate at D13. Check in, submit bags, walk through terminals and board accessible aircraft. Ground vehicles service 28 commercial stands and 14 private bays. Air traffic uses flight plans, runway slots and weather. Six commercial and nine private aircraft interiors are accessible across several schedules.

**2. States & Transitions**

Flights move SCHEDULED, BOARDING, TAXI, CLEARED, DEPARTED, HOLD, APPROACH, LANDED or DIVERTED. Below 120 m, an approach goes around if runway occupied, crosswind over 55 km/h, visibility below 550 m or alignment over 3 degrees. After two failed approaches it diverts. Boarding closes 10 minutes before departure.

**3. Edge Cases & Failure Modes**

Aircraft cannot collide without a player-caused, physically valid event. A blocked runway triggers holds and emergency vehicles. Passenger and bag transactions remain unique. If a mission aircraft leaves early, the last checkpoint restores the actual flight state.

**4. Persistence & World Impact**

Delays move named NPCs, supplies and hotel demand. Runway damage closes one runway for 4 h to 5 days. An owned aircraft keeps bay, fuel and wear. Tickets and boarding history persist.

**5. Contextual HUD/UI Rules**

A boarding pass and gate direction appear in the phone after purchase. Tower instructions are captioned when heard. No radar marker shows aircraft unless the player opens navigation.

**Acceptance checks**

- [ ] Aircraft never land on an occupied runway in 1,000 simulated arrivals
- [ ] Storm conditions trigger stated holds and go-arounds
- [ ] Every ticketed passenger ends at a valid location

## SYS-31. Grassrivers

**1. Exact Mechanics & Inputs**

Water level is an 8 m resolution depth field supplied by rain, tides and gates. Mud has moisture 0-100, depth 0-1.4 m and strength. Airboats use throttle, rudder and speed-based glide. Tracks, tools, shelter and local guides reveal routes. Settlements use boat mail and radio visits.

**2. States & Transitions**

DRY 0-5 cm, WET 6-30, SHALLOW 31-90, DEEP 91-220 and FLOOD above 220. Vehicles become STUCK when wheel demand exceeds mud strength for 3 s. Wildlife uses individual alert and territory states. Cold begins after 15 minutes wet below 14 C.

**3. Edge Cases & Failure Modes**

Navigation changes when depth changes by 15 cm. Boats do not spawn on dry roads. A stranded player can signal, build a raft, wait or call Clement. Predators keep a 12 s space between coordinated attacks. Seasonal water cannot make every exit deadly.

**4. Persistence & World Impact**

Rope lines, camps, vehicle position, fish, animals and water survive seasons. II08 damage changes safe routes. Gate choices alter D14, D17, D29 and D30 water balance.

**5. Contextual HUD/UI Rules**

Water level is read from marker posts and body height. Trusted residents add routes to the open map. Danger uses animal posture, birds and sound before a warning.

**Acceptance checks**

- [ ] Every recoverable island has at least one exit at current water level
- [ ] Boat, foot and road paths update after flood change
- [ ] Airboat grounding and rescue work in all depth states

| Detail | Trigger | Behaviour | Connected system |
|---|---|---|---|
| Thermal shimmer on hot metal | Surface above 48 C in direct sun | Heat distortion to 1.2 m, stronger over dark bonnets; hands flinch on contact | Vehicle temperature and weather |
| Expired diner certificates | Authored on eight diners until exposed | Readable date and grade; cautious customers turn away | III02 `coyle_exposed` corrects them |
| Overfilled recycling bins | Missed collection or strike | Lids lift, gulls and raccoons spread items within 6 m | District services and wildlife |
| Fuel and oil sheen on water | Leaking boats, crashes, storms | Rainbow film drifts with current and lasts 2-9 h | Oil Watch activity and fish health |
| Fish kills | Oxygen below threshold after heat or spill | Dead fish strand, smell draws birds, beach closes | Beaches, feed and fishing prices |
| Defective purple streetlights | Ageing lamp coating; 3 percent of lamps | Violet light changes colour reading of cars and clothes | Witness colour confidence -10 |
| Flexing antennas | Speed, wind and potholes | Whip motion with damped sway; snaps in low garages | Radio reception weakens |
| Dynamic sunset lighting | Sun below 8 degrees | Colour depends on humidity, smoke and storm distance | Photography score |
| Long nights | 20:00-06:00 | Street use changes in four phases: evening, club, empty, bakery | NPC schedules |
| Tropical storm preparation | Watch issued | Shutters, tape, queues for water and fuel | Prices and evacuation |
| Hurricane passage | Seven authored phases | Signs tear, transformers flash, rain moves sideways, the eye is silent | Persistence and rescue |
| Flooding | Drain capacity exceeded | Water rises from low kerbs, lifts bins, stalls cars | Vehicle and route systems |
| Water accumulation | Rain above 12 mm/h | Puddles follow actual road shape and drain by grate | Grip and footprints |
| Damaged infrastructure | Storm, crash or neglect | Hanging signals, temporary lights, crews and detours | Traffic and district mood |
