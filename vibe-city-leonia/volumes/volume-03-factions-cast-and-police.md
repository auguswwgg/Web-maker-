# VIBE CITY: LEONIA, Volume 3

*Factions, Cast and Police. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 9. Criminal Organizations
- Chapter 10. NPC Cast
- Chapter 11. Police Intelligence

---

# Chapter 9. Criminal Organizations

## SYS-18. Faction standing and territory

**1. Exact Mechanics & Inputs**

Standing ranges from -100 to 100. Missions, favours, harm, trade and public choices change it. A district has influence shares totalling 100, resident loyalty and stability. Influence changes by contracts, businesses and events, never by capturing a floating marker. Tribute appears at 40 percent influence and stability 50.

**2. States & Transitions**

ENEMY -100 to -50, HOSTILE -49 to -15, WARY -14 to 14, FRIEND 15 to 49 and ALLY 50 to 100. Territory is STABLE, CONTESTED within 10 influence points, CONFLICT after three hostile events, or TREATY. Conflicts resolve daily and visible events occur only near the player.

**3. Edge Cases & Failure Modes**

Standing with allied groups gains 25 percent and rivals lose 25 percent once, preventing recursive changes. Truce protects civilians and required meetings. If all leaders die, a named deputy inherits; if none survive, influence becomes community or unowned. No more than two hostile world attacks happen each day.

**4. Persistence & World Impact**

Businesses, clothing, patrols, prices, murals and dialogue use controlling influence. Dead members leave empty roles or trained replacements after 14 days. A treaty and all shares save.

**5. Contextual HUD/UI Rules**

Territories appear only on the open map's Influence layer. A contact message explains standing changes. Rival warning uses nearby behaviour before text.

**Acceptance checks**

- [ ] District influence always sums to 100
- [ ] A faction death cannot revive its old leader
- [ ] Required missions remain available through neutral, hostile and allied meetings

### F01. Tidewater Nine

- **Type:** Street crew
- **Symbol:** A wave folded into the numeral 9
- **Colours:** Teal and cream
- **Territory:** Overtown (D10), Ocean Beach (D01), Little Haiti (D08)
- **Headquarters:** Rehearsal room above the Lyric Palm theatre, Overtown
- **Leadership:** Marcus Odom (N001)
- **Members:** Marcus Odom "Tally" (N001), leader; Renata Odom "Encore" (N002), enforcer; Dante Pruett "Snap" (N003), phone thief; Opal Jeantin "Hymn" (N004), lookout captain; Cyrus Bell "Ledge" (N005), second-storey thief
- **Recruitment:** Neighbourhood friends vouched for by two members; no one under 21
- **Financial operations:** Ticket touting, stolen phones, unlicensed parties
- **Vehicles:** Kestrel Dart, Ombra Pike
- **Clothing:** Bowling shirts, cream trainers, teal bandana on the left wrist
- **Weapons:** Concealed sidearms, bats
- **Rivals:** Aegis Sable (F07), Casa Belmonte (F03)
- **Allies:** The Loose Change (F11), Null Parade (F06)
- **Police relationship:** Two sympathetic desk officers; hostile to Major Crimes
- **Mission involvement:** Corner Prices (I02), Nobody's Ninth (II05), Evacuation Order (V09)
- **Repeatable faction activity:** Eyes on Lyric Row (A101)
- **Daily routine:** Noon meal at the theatre, corner posts 16:00-02:00, Sunday church with families
- **World events:** Block party, phone-snatch relay, eviction stand-off
- **Relationship consequences:** Friendly: street lookouts give 20 s of police warning. Hostile: parked cars in D10 are stripped after 10 minutes

### F02. Iron Pelicans MC

- **Type:** Motorcycle club
- **Symbol:** Pelican skull carrying a chain
- **Colours:** Rust and black
- **Territory:** Port Gellhorn (D16), Ambrosia (D17), Cypress Junction (D31)
- **Headquarters:** The Roost clubhouse, a former cannery in Port Gellhorn
- **Leadership:** Greta Stroud (N006)
- **Members:** Greta Stroud "Mother" (N006), president; Wendell Karr "Tax" (N007), treasurer; Lourdes Pike "Kickstand" (N008), road captain; Jonah Stroud "Prospect" (N009), prospect; Bastian Rook "Vesper" (N010), arms keeper
- **Recruitment:** One-year prospect period with escort duties
- **Financial operations:** Cargo theft, bike parts, bar protection
- **Vehicles:** Halvard Longhorn, Halvard Drifter 88
- **Clothing:** Waxed waistcoats, rust patches, engineer boots
- **Weapons:** Shotguns, chains, revolvers
- **Rivals:** Blue Manifest (F04), Redline Communion (F08)
- **Allies:** Sawgrass Kin (F09)
- **Police relationship:** Sheriff's deputies paid monthly until Act V
- **Mission involvement:** Pelican Crossing (II04), Night Freight (III05), Apex Predators (IV05)
- **Repeatable faction activity:** Chrome Funeral (A102)
- **Daily routine:** Workshop 11:00-17:00, road ride at dusk, clubhouse vote Thursday
- **World events:** Bike week, highway escort, funeral procession
- **Relationship consequences:** Friendly: roadside repair anywhere outside the metro. Hostile: two riders shadow the player on the highway

### F03. Casa Belmonte

- **Type:** Organized criminal family
- **Symbol:** A bell inside a laurel ring
- **Colours:** Burgundy and gold
- **Territory:** Vice Point (D04), Cutler Shade (D28), Little Havana (D07)
- **Headquarters:** Belmonte's restaurant, Vice Point
- **Leadership:** Ottavia Belmonte (N011)
- **Members:** Ottavia Belmonte "La Direttrice" (N011), head of family; Raffaele Belmonte "Rafe" (N012), heir; Santo Vieri "The Linen" (N013), logistics; Desmond Calloway "Dez" (N014), betrayer; Ines Carrow "Sommelier" (N015), assassin
- **Recruitment:** Blood relatives, in-laws and staff with ten years of service
- **Financial operations:** Restaurants, linen, construction tenders, loans
- **Vehicles:** Aurelio Regent, Aurelio Corsa V12
- **Clothing:** Tailored suits, burgundy pocket squares
- **Weapons:** Sidearms, compact firearms
- **Rivals:** Tidewater Nine (F01), The Meridian Circle (F05)
- **Allies:** Blue Manifest (F04)
- **Police relationship:** A captain on retainer; judges as dinner guests
- **Mission involvement:** Sunday Best (I06), Double Booking (I08), Paradise Tax (I10), A Seat for Ottavia (III09)
- **Repeatable faction activity:** Linen Day (A103)
- **Daily routine:** Family lunch 13:30, collections Tuesday, opera nights
- **World events:** Wedding convoy, restaurant opening, internal feud
- **Relationship consequences:** Friendly: fence rate +8 points on jewellery. Hostile: ambush by two sedans once every 48 game hours

### F04. Blue Manifest

- **Type:** Port smuggling network
- **Symbol:** A shipping stamp with a missing corner
- **Colours:** Navy and white
- **Territory:** Port Vibe (D12), Haulover (D03), The Keys (D15)
- **Headquarters:** Harbour pilot house, Port Vibe
- **Leadership:** Anselm Krog (N016)
- **Members:** Anselm Krog "The Pilot" (N016), leader; Mirela Danso "Tare" (N017), scale master; Pavel Lindqvist "Hook" (N018), dock boss; Yusra Haddam "Slack Tide" (N019), boat racer; Emmett Sloane "Stamp" (N020), forger
- **Recruitment:** Dock workers with debts, approached by the shift office
- **Financial operations:** Untaxed cargo, stolen vehicles for export, berth bribes
- **Vehicles:** Brandt Hauler 9, Seaforge Lancer
- **Clothing:** High-visibility vests, navy caps
- **Weapons:** Compact firearms, flare guns
- **Rivals:** Iron Pelicans MC (F02), Sawgrass Kin (F09)
- **Allies:** Casa Belmonte (F03), The Meridian Circle (F05)
- **Police relationship:** Port authority sergeant falsifies manifests
- **Mission involvement:** Dry Dock (P03), Low Tide (I07), Salt in the Engine (II01), Container Forty-Nine (II10), Paradise Lost (II12), Keys to the Keys (III10)
- **Repeatable faction activity:** Moonless Berth (A104)
- **Daily routine:** Shift handovers 06:00, 14:00, 22:00; boat runs on moonless nights
- **World events:** Night landing, crane sabotage, dock strike
- **Relationship consequences:** Friendly: overseas vehicle sales pay +12 percent. Hostile: dock gates close to the player

### F05. The Meridian Circle

- **Type:** Luxury criminal circle
- **Symbol:** A gold line crossing a black disc
- **Colours:** Black and gold
- **Territory:** The Islands (D11), Brickell (D06)
- **Headquarters:** Van Aubrey estate, The Islands
- **Leadership:** Celeste Van Aubrey (N021)
- **Members:** Celeste Van Aubrey "Meridian" (N021), leader; Lucien Oyelaran "The Appraiser" (N022), art broker; Bianca Thorne "Ribbon" (N023), event director; Hugo Falkenrath "Ballast" (N024), yacht master; Sabine Marlowe "Clause" (N025), lawyer
- **Recruitment:** Invitation by two members and a financial secret held as security
- **Financial operations:** Art fraud, shell property, storm-bond fraud
- **Vehicles:** Aurelio Seraph, Corvane Sovereign yacht
- **Clothing:** Couture eveningwear, black enamel ring
- **Weapons:** Bodyguards carry concealed sidearms
- **Rivals:** Casa Belmonte (F03), Null Parade (F06)
- **Allies:** Blue Manifest (F04), Aegis Sable (F07), Harrow Point Group (F12)
- **Police relationship:** Senator Ashcombe blocks inquiries
- **Mission involvement:** Guest List (IV01), Overbid (IV04), Gala Zero (IV09), Meridian Falls (IV11), The Compact (V11)
- **Repeatable faction activity:** The Better Lie (A105)
- **Daily routine:** Tennis 09:00, gallery lunch, yacht dinner 20:00
- **World events:** Charity gala, regatta, private auction
- **Relationship consequences:** Friendly: VIP entry citywide. Hostile: banks add 24 h holds to deposits

### F06. Null Parade

- **Type:** Cybercrime group
- **Symbol:** A marching row of empty squares
- **Colours:** Violet and grey
- **Territory:** Wynwood (D09), Coral Pines Suburbs (D21), International Airport (D13)
- **Headquarters:** Server room behind the Blank Canvas gallery, Wynwood
- **Leadership:** Priya Nandakumar (N026)
- **Members:** Priya Nandakumar "Glasshouse" (N026), leader; Felix Osterberg "Mothball" (N027), hardware; Kaya Whitlock "Echo" (N028), voice actor and social engineer; Tobias Finch "Watermark" (N029), document faker; Unknown "Sixteen" (N030), mole
- **Recruitment:** Puzzle posted on the social feed; anonymous trial tasks
- **Financial operations:** Data brokerage, ticket fraud, camera outages for hire
- **Vehicles:** Voltra Mote, Voltra Hush
- **Clothing:** Grey hoodies with reflective violet piping, dazzle makeup
- **Weapons:** Stun devices, jammers
- **Rivals:** The Meridian Circle (F05), Aegis Sable (F07)
- **Allies:** Tidewater Nine (F01), The Loose Change (F11)
- **Police relationship:** Wanted by the State Bureau cyber desk; no patrol contacts
- **Mission involvement:** Glass House (II06), Ghost Ledger (III04), Blind Eyes (IV06), Kiki Goes Live (IV08), Countdown (V07)
- **Repeatable faction activity:** Square Hunt (A106)
- **Daily routine:** Awake 14:00-06:00; food truck run at 02:00
- **World events:** Billboard hijack, camera blackout, data auction
- **Relationship consequences:** Friendly: camera loops cost 30 percent less. Hostile: phone battery drains and ads cover the map edge

### F07. Aegis Sable

- **Type:** Corrupt private security
- **Symbol:** A black shield with a closed eye
- **Colours:** Charcoal and lime
- **Territory:** Downtown (D05), Brickell (D06), Overtown (D10)
- **Headquarters:** Aegis Tower levels 31-34, Brickell
- **Leadership:** Conrad Vail (N031)
- **Members:** Conrad Vail "Closed Eye" (N031), leader; Bryce Tolland "Baton" (N032), field commander; Noor Castellane "Polygraph" (N033), analyst; Gideon Marsh "Payload" (N034), armoured car chief; Adrienne Vail "Heir Apparent" (N035), drone operator
- **Recruitment:** Dismissed officers and debt-bound guards
- **Financial operations:** Guard contracts, badge data, evictions
- **Vehicles:** Brandt Warden, Vantor Citadel
- **Clothing:** Charcoal polo, lime radio, body armour
- **Weapons:** Rifles, stun batons
- **Rivals:** Tidewater Nine (F01), Null Parade (F06), Cellblock Covenant (F10), The Loose Change (F11)
- **Allies:** The Meridian Circle (F05), Harrow Point Group (F12)
- **Police relationship:** Shares dispatch data with Commander Pruitt
- **Mission involvement:** The Long Shift (II07), Safe Deposit (III08), Blind Eyes (IV06), Skyline Exit (IV10), The Compact (V11)
- **Repeatable faction activity:** Badge Sale (A107)
- **Daily routine:** Three shifts, armoured car runs 10:00 and 16:00
- **World events:** Eviction, armoured car route, lobby lockdown
- **Relationship consequences:** Friendly: lobby guards ignore minor trespass. Hostile: recognition by guards is shared within 60 s

### F08. Redline Communion

- **Type:** Underground racing organization
- **Symbol:** A tachometer needle through a halo
- **Colours:** Crimson and pearl
- **Territory:** North Vibe (D02), Vibe Speedway (D26), Cypress Junction (D31)
- **Headquarters:** Pearl Garage, North Vibe
- **Leadership:** Tomasin Reyes-Holt (N036)
- **Members:** Tomasin Reyes-Holt "Apex" (N036), leader; Kenji Arlo "Torque" (N037), head mechanic; Sol Whitaker "Daybreak" (N038), street racer; Beatrix Lund "Odds" (N039), bookmaker; Imelda Arlo "Ghostplate" (N040), vehicle rebirth specialist
- **Recruitment:** Win three sanctioned night races without injuring a bystander
- **Financial operations:** Race stakes, tuning, stolen-car rebirths
- **Vehicles:** Ishikari Kaze R, Dravik Volta S
- **Clothing:** Pearl racing jackets, crimson gloves
- **Weapons:** Melee tools only
- **Rivals:** Iron Pelicans MC (F02)
- **Allies:** The Loose Change (F11)
- **Police relationship:** Traffic unit hunts them; one officer races masked
- **Mission involvement:** Borrowed Chrome (I03), Speed Trap (III07), Apex Predators (IV05)
- **Repeatable faction activity:** Clean Hands Cup (A108)
- **Daily routine:** Tuning 15:00-22:00, races 01:00-04:00
- **World events:** Pop-up drag meet, bridge run, memorial cruise
- **Relationship consequences:** Friendly: nitro refills at cost. Hostile: refused at tuning shops and rammed in races

### F09. Sawgrass Kin

- **Type:** Rural criminal network
- **Symbol:** A gar fish biting its tail
- **Colours:** Moss and ochre
- **Territory:** Grassrivers (D14), Ambrosia (D17), Homeland Flats (D29)
- **Headquarters:** Yoakum fish camp, Grassrivers
- **Leadership:** Delmar Yoakum (N041)
- **Members:** Delmar Yoakum "Old Gar" (N041), leader; Ruthanne Yoakum "Kettle" (N042), quartermaster; Clement Dufresne "Mudbank" (N043), airboat pilot; Harlan Voss "Tin Star" (N044), marksman; Juniper Yoakum "June" (N045), drone scout
- **Recruitment:** Kinship or five seasons of work
- **Financial operations:** Fuel theft, moonlit cargo, poaching rings
- **Vehicles:** Gator Marsh Skimmer, Brandt Mule
- **Clothing:** Waders, sun-bleached shirts, ochre hat cord
- **Weapons:** Shotguns, precision weapons
- **Rivals:** Blue Manifest (F04), Harrow Point Group (F12)
- **Allies:** Iron Pelicans MC (F02)
- **Police relationship:** Rangers respect a no-wildlife-slaughter pact
- **Mission involvement:** Wet Ground (II02), Flood Stage (II08), Sugar Burn (III06), Floodgate (V10)
- **Repeatable faction activity:** Low Water Oath (A109)
- **Daily routine:** Traps 05:00, fish fry Friday, runs after midnight
- **World events:** Airboat race, swamp funeral, poacher hunt
- **Relationship consequences:** Friendly: hidden docks and mud rescue. Hostile: rope traps on levee tracks

### F10. Cellblock Covenant

- **Type:** Prison gang
- **Symbol:** Four bars crossed by a candle
- **Colours:** White and iron grey
- **Territory:** Leonia State Prison (D22)
- **Headquarters:** Chapel wing, Leonia State Prison
- **Leadership:** Ruth Amberly (N046)
- **Members:** Ruth Amberly "Deacon" (N046), leader; Tess Marrow "Needle" (N047), tattooist; Omar Quist "Ledger Line" (N048), debt keeper outside; Faye Donnelly "Commissary" (N049), smuggler; Isaac Thorn "Bell" (N050), message carrier
- **Recruitment:** Protection offered in the first week of a sentence
- **Financial operations:** Commissary credit, messages, outside debts
- **Vehicles:** Brandt Courier van run by released members
- **Clothing:** Grey thermals, candle tattoo on the wrist
- **Weapons:** Improvised melee
- **Rivals:** Aegis Sable (F07)
- **Allies:** The Loose Change (F11)
- **Police relationship:** Two officers carry messages; the warden denies it
- **Mission involvement:** Gate Time (P02), Visiting Hours (II09), Prison Weather (V06)
- **Repeatable faction activity:** Candle Mail (A110)
- **Daily routine:** Counts, yard at 14:00, vespers 19:00
- **World events:** Hunger strike, lockdown, release-day welcome
- **Relationship consequences:** Friendly: arrested player keeps 25 percent more cash. Hostile: attacked in custody scenes

### F11. The Loose Change

- **Type:** Independent thieves
- **Symbol:** A coin standing on its edge
- **Colours:** Copper and sky blue
- **Territory:** Little Havana (D07), Downtown (D05)
- **Headquarters:** Doble Nueve domino club, Little Havana
- **Leadership:** Esteban Fonte (N051)
- **Members:** Esteban Fonte "Abuelo" (N051), leader; Coralie Banks "Dustcover" (N052), cat burglar; Winston Achterberg "Locksmith" (N053), lock expert; Mina Solberg "Two Coats" (N054), quick-change artist; Percy Ndiaye "Metronome" (N055), planner
- **Recruitment:** Audition theft returned undamaged to its owner
- **Financial operations:** Shared fence, 10 percent guild fund for bail
- **Vehicles:** Pomelo Bee, Ishikari Sora
- **Clothing:** Work uniforms chosen for the job; copper coin
- **Weapons:** None on jobs by rule
- **Rivals:** Aegis Sable (F07), Harrow Point Group (F12)
- **Allies:** Tidewater Nine (F01), Null Parade (F06), Redline Communion (F08), Cellblock Covenant (F10)
- **Police relationship:** Detective Croft was once Esteban's neighbour
- **Mission involvement:** Gate Time (P02), Curfew Math (I01), The Concierge (I04), The Appraiser (III03), The Witness (V04)
- **Repeatable faction activity:** Audition (A111)
- **Daily routine:** Coffee 07:00, planning at dominoes 16:00, jobs midweek
- **World events:** Pickpocket contest, guild trial, charity return
- **Relationship consequences:** Friendly: job tips weekly. Hostile: fences lower rates by 10 points

### F12. Harrow Point Group

- **Type:** Private military contractor
- **Symbol:** A mountain cut by a vertical line
- **Colours:** Sand and graphite
- **Territory:** Mount Kalaga (D18), Fort Calder Military Base (D23), Opal Ridge (D33)
- **Headquarters:** Quarry compound, Mount Kalaga
- **Leadership:** Silas Harrow (N056)
- **Members:** Silas Harrow "The Colonel" (N056), leader; Magda Kessler "Topline" (N057), second in command; Ivo Brannigan "Culvert" (N058), demolition; Theo Maddox "Longview" (N059), sniper; Dana Whitcombe "Rotor" (N060), pilot
- **Recruitment:** Veterans screened for debts and silence
- **Financial operations:** Federal contracts, diverted stock, private raids
- **Vehicles:** Vantor Bastion, Rotary H7 Osprey
- **Clothing:** Plain field clothing, graphite plate carriers
- **Weapons:** Rifles, precision weapons, heavy weapons
- **Rivals:** Sawgrass Kin (F09), The Loose Change (F11)
- **Allies:** The Meridian Circle (F05), Aegis Sable (F07)
- **Police relationship:** Operates under a state emergency licence
- **Mission involvement:** High Ground (V01), Range Day (V02), Inside Man (V05), Old Stones (V08), The Compact (V11), Peak (V12)
- **Repeatable faction activity:** See mission involvement
- **Daily routine:** Drill 05:30, range 10:00, patrol pairs at night
- **World events:** Convoy, helicopter exercise, trail closure
- **Relationship consequences:** Always hostile after V01; bribed patrols ignore the player for 10 minutes at $6000

---

# Chapter 10. NPC Cast

The cast contains 60 named criminal members, five in each faction, and 12 civilians, officials and supporting characters. Ages, schedules and relationships are initial campaign values. "Behaviour" governs stress, combat or refusal.

## SYS-19. Named character lifecycle

**1. Exact Mechanics & Inputs**

Talk, assist, trade, invite, threaten or follow according to context. Named NPCs use trust 0-100, fear 0-100 and individual memories with source and confidence. They keep physical schedules within the loaded world and event-based schedules elsewhere. Gifts reflect preferences and cannot be repeated weekly.

**2. States & Transitions**

ROUTINE, BUSY, ALERT, INJURED, HIDING, CUSTODY, LEFT and DEAD. Injury lasts at least 3 days and can cancel a job. Custody follows a hearing calendar. Hidden characters contact trusted people by safe phone or messenger.

**3. Edge Cases & Failure Modes**

Critical NPCs disengage at 15 health unless a mission authorises death. If killed through an unsupported exploit, the action becomes severe injury and the mission resumes after recovery. An NPC never reveals knowledge without a memory source. Schedule collisions use a story priority list.

**4. Persistence & World Impact**

Death, address, trust, clothing, occupation and learned skills save. Others attend memorials, inherit work or express relief according to actual relationships. New replacements never use the dead person's face or name.

**5. Contextual HUD/UI Rules**

Names appear after introduction. Trust and private facts stay in Contacts. An important missed call remains as one phone item, not a repeated banner.

**Acceptance checks**

- [ ] No dead character appears alive outside a labelled memory replay
- [ ] Each cast member has valid home, work and emergency states
- [ ] Dialogue cannot expose an unlearned fact

## Tidewater Nine

### N001. Marcus Odom

- **Known as:** Tally
- **Age and role:** 38; Leader
- **Appearance:** Tall, shaved head, cream linen shirt, calculator watch
- **Personality:** Patient, numerate, allergic to waste
- **Background:** Accountant for a theatre closed by the expressway
- **Relationships:** Brother of Renata Odom (N002); distrusts Conrad Vail (N031)
- **Gameplay role:** Territory quest giver; sells lookout network
- **Schedule:** Theatre 12:00-02:00
- **Behaviour under stress:** Negotiates first; retreats if family is present

### N002. Renata Odom

- **Known as:** Encore
- **Age and role:** 34; Enforcer
- **Appearance:** Box braids, teal boxing wraps, scar through left eyebrow
- **Personality:** Blunt, loyal, laughs in fights
- **Background:** Former amateur boxing champion
- **Relationships:** Sister of Marcus Odom (N001); spars with Jordan
- **Gameplay role:** Melee tutor for tier-3 combos
- **Schedule:** Gym 06:00, theatre nights
- **Behaviour under stress:** Fights unarmed; never leaves an ally down

### N003. Dante Pruett

- **Known as:** Snap
- **Age and role:** 24; Phone thief
- **Appearance:** Wiry, silver tooth, orange cap
- **Personality:** Boastful, quick to panic
- **Background:** Bicycle courier fired for a crash he did not cause
- **Relationships:** Admires Luciana; owes Desmond Calloway (N014)
- **Gameplay role:** Sells unlocked phones; chase tutorial
- **Schedule:** Ocean Beach 15:00-23:00
- **Behaviour under stress:** Runs at first shout; drops goods after 12 s

### N004. Opal Jeantin

- **Known as:** Hymn
- **Age and role:** 45; Lookout captain
- **Appearance:** Grey locs, choir robe or tracksuit
- **Personality:** Observant, dry-humoured
- **Background:** Choir director who watched blocks cleared
- **Relationships:** Aunt figure to Dante Pruett (N003)
- **Gameplay role:** Provides police warning perk
- **Schedule:** Church and stoop, dawn to dusk
- **Behaviour under stress:** Never flees; whistles codes

### N005. Cyrus Bell

- **Known as:** Ledge
- **Age and role:** 29; Second-storey thief
- **Appearance:** Lean, rooftop-scuffed trainers, teal beanie
- **Personality:** Restless, romantic
- **Background:** Window washer blacklisted by Aegis Sable
- **Relationships:** Dating Kaya Whitlock (N028)
- **Gameplay role:** Rooftop route guide
- **Schedule:** Rooftops 20:00-04:00
- **Behaviour under stress:** Climbs to escape; uses smoke

## Iron Pelicans MC

### N006. Greta Stroud

- **Known as:** Mother
- **Age and role:** 58; President
- **Appearance:** Silver plait, rust-patched waistcoat, prosthetic left hand
- **Personality:** Maternal, unforgiving about lies
- **Background:** Cannery union steward turned club founder
- **Relationships:** Widowed; adopted Jonah Stroud (N009)
- **Gameplay role:** Highway network contact
- **Schedule:** Roost 10:00-01:00
- **Behaviour under stress:** Gives one warning; second offence means a vote

### N007. Wendell Karr

- **Known as:** Tax
- **Age and role:** 49; Treasurer
- **Appearance:** Heavy, reading glasses on a chain
- **Personality:** Pedantic, secretly generous
- **Background:** Insolvent garage owner
- **Relationships:** Feuds with Pavel Lindqvist (N018)
- **Gameplay role:** Runs parts market
- **Schedule:** Office 09:00-18:00
- **Behaviour under stress:** Hides behind counter; pays ransoms

### N008. Lourdes Pike

- **Known as:** Kickstand
- **Age and role:** 33; Road captain
- **Appearance:** Sunburnt, cropped hair, knee braces
- **Personality:** Fearless, competitive
- **Background:** Former speedway rider
- **Relationships:** Rival of Tomasin Reyes-Holt (N036)
- **Gameplay role:** Convoy missions; motorcycle races
- **Schedule:** Road 16:00-00:00
- **Behaviour under stress:** Flanks from the right; breaks off below 30 percent health

### N009. Jonah Stroud

- **Known as:** Prospect
- **Age and role:** 22; Prospect
- **Appearance:** Oversized waistcoat, nervous smile
- **Personality:** Eager, conscience-stricken
- **Background:** Taken in by Greta at 15 after Odalys
- **Relationships:** Adopted son of Greta Stroud (N006)
- **Gameplay role:** Can be saved in II04; later ally
- **Schedule:** Clubhouse chores 08:00-22:00
- **Behaviour under stress:** Freezes under fire for 3 s

### N010. Bastian Rook

- **Known as:** Vesper
- **Age and role:** 41; Arms keeper
- **Appearance:** Pale, tattooed throat, always gloved
- **Personality:** Quiet, precise
- **Background:** Prop master for closed film studio
- **Relationships:** Trades with Harlan Voss (N044)
- **Gameplay role:** Sells heavy category weapons
- **Schedule:** Workshop 12:00-20:00
- **Behaviour under stress:** Fires from cover; never pursues

## Casa Belmonte

### N011. Ottavia Belmonte

- **Known as:** La Direttrice
- **Age and role:** 63; Head of family
- **Appearance:** White bob, burgundy suit, cane
- **Personality:** Courteous, exact, grieving
- **Background:** Inherited the family after two brothers died
- **Relationships:** Mother of Raffaele Belmonte (N012); hates Celeste Van Aubrey (N021)
- **Gameplay role:** Act III succession questline
- **Schedule:** Restaurant 12:00-23:00
- **Behaviour under stress:** Bodyguards act; she remains seated

### N012. Raffaele Belmonte

- **Known as:** Rafe
- **Age and role:** 35; Heir
- **Appearance:** Gold watch, sculpted beard, open collar
- **Personality:** Vain, impulsive, charming
- **Background:** Failed developer
- **Relationships:** Son of Ottavia Belmonte (N011); employer of Desmond Calloway (N014)
- **Gameplay role:** Act I antagonist
- **Schedule:** Vice Point 14:00-03:00
- **Behaviour under stress:** Escalates in public; flees when alone

### N013. Santo Vieri

- **Known as:** The Linen
- **Age and role:** 52; Logistics
- **Appearance:** Thin moustache, spotless cuffs
- **Personality:** Fussy, reliable
- **Background:** Laundry foreman
- **Relationships:** Loyal to Ottavia Belmonte (N011)
- **Gameplay role:** Laundry vans carry disguises
- **Schedule:** Laundry 05:00-15:00
- **Behaviour under stress:** Calls help within 5 s

### N014. Desmond Calloway

- **Known as:** Dez
- **Age and role:** 33; Betrayer
- **Appearance:** Easy grin, burn scar on forearm
- **Personality:** Likeable, cowardly, in debt
- **Background:** Luciana's getaway driver on the night of Odalys
- **Relationships:** Ex-friend of Luciana; brother-in-law of Anselm Krog (N016)
- **Gameplay role:** Prologue betrayal; fate chosen in I10
- **Schedule:** Bars 17:00-02:00
- **Behaviour under stress:** Bargains; lies when health is above 50 percent

### N015. Ines Carrow

- **Known as:** Sommelier
- **Age and role:** 40; Assassin
- **Appearance:** Black waiter's uniform, perfect posture
- **Personality:** Attentive, literal
- **Background:** Competitive fencer
- **Relationships:** Secretly protects Ottavia Belmonte (N011) from Raffaele Belmonte (N012)
- **Gameplay role:** Boss encounter in III09
- **Schedule:** Restaurant evenings
- **Behaviour under stress:** Uses decoys; surrenders if N011 orders

## Blue Manifest

### N016. Anselm Krog

- **Known as:** The Pilot
- **Age and role:** 56; Leader
- **Appearance:** Weathered, white beard, navy coat
- **Personality:** Genial, transactional
- **Background:** Harbour pilot who knows each berth
- **Relationships:** Brother-in-law of Desmond Calloway (N014); sells to Celeste Van Aubrey (N021)
- **Gameplay role:** Act II betrayer
- **Schedule:** Pilot house 05:00-20:00
- **Behaviour under stress:** Leaves by launch at first alarm

### N017. Mirela Danso

- **Known as:** Tare
- **Age and role:** 37; Scale master
- **Appearance:** Orange overalls, vitiligo, headset
- **Personality:** Honest within crime
- **Background:** Customs weigher underpaid for years
- **Relationships:** Wants out; contacts Teo Marchand (N065)
- **Gameplay role:** Supplies ledger piece 3
- **Schedule:** Weighbridge 06:00-14:00
- **Behaviour under stress:** Drops flat; never shoots

### N018. Pavel Lindqvist

- **Known as:** Hook
- **Age and role:** 44; Dock boss
- **Appearance:** Broken nose, forearm like cable
- **Personality:** Bullying, superstitious
- **Background:** Crane operator
- **Relationships:** Feuds with Wendell Karr (N007)
- **Gameplay role:** Loud-branch boss in II10
- **Schedule:** Docks 14:00-22:00
- **Behaviour under stress:** Uses crane loads as weapons

### N019. Yusra Haddam

- **Known as:** Slack Tide
- **Age and role:** 30; Boat racer
- **Appearance:** Sun-lightened curls, dry-suit
- **Personality:** Playful, risk-loving
- **Background:** Coast rescue volunteer
- **Relationships:** Flirts with Sol Whitaker (N038)
- **Gameplay role:** Boat races and Keys routes
- **Schedule:** Haulover 18:00-04:00
- **Behaviour under stress:** Escapes by water; throws flares

### N020. Emmett Sloane

- **Known as:** Stamp
- **Age and role:** 61; Forger
- **Appearance:** Ink-stained fingers, half-moon glasses
- **Personality:** Proud craftsman
- **Background:** Government printer
- **Relationships:** Mentor of Tobias Finch (N029)
- **Gameplay role:** Sells permits and plates
- **Schedule:** Print shop 10:00-19:00
- **Behaviour under stress:** Burns papers when raided

## The Meridian Circle

### N021. Celeste Van Aubrey

- **Known as:** Meridian
- **Age and role:** 54; Leader
- **Appearance:** Black hair with one white streak, gold-line necklace
- **Personality:** Serene, contemptuous
- **Background:** Heiress who shorted storm land
- **Relationships:** Partner in the Compact with Conrad Vail (N031), Silas Harrow (N056), Wade Pruitt (N061), Lyle Ashcombe (N062)
- **Gameplay role:** Main antagonist, Acts IV-V
- **Schedule:** Estate and yacht; events by calendar
- **Behaviour under stress:** Never runs; pays others to fight

### N022. Lucien Oyelaran

- **Known as:** The Appraiser
- **Age and role:** 47; Art broker
- **Appearance:** Bespoke green suit, monocle loupe
- **Personality:** Witty, corruptible
- **Background:** Museum curator dismissed for forgery
- **Relationships:** Client of Esteban Fonte (N051)
- **Gameplay role:** High-end fence after III03
- **Schedule:** Gallery 11:00-18:00
- **Behaviour under stress:** Trades information for safety

### N023. Bianca Thorne

- **Known as:** Ribbon
- **Age and role:** 39; Event director
- **Appearance:** Red gown, earpiece, clipboard
- **Personality:** Controlling, perfectionist
- **Background:** Hotel concierge
- **Relationships:** Employs Santo Vieri (N013)'s vans
- **Gameplay role:** Grants or revokes guest lists
- **Schedule:** Venues 17:00-02:00
- **Behaviour under stress:** Alerts guards silently

### N024. Hugo Falkenrath

- **Known as:** Ballast
- **Age and role:** 50; Yacht master
- **Appearance:** White uniform, sunburnt neck
- **Personality:** Drunk, sentimental
- **Background:** Navy officer discharged for smuggling
- **Relationships:** Old friend of Anselm Krog (N016)
- **Gameplay role:** Yacht layout intel
- **Schedule:** Marina 08:00-22:00
- **Behaviour under stress:** Surrenders; scuttles boat if cornered

### N025. Sabine Marlowe

- **Known as:** Clause
- **Age and role:** 36; Lawyer
- **Appearance:** Grey suit, silver cane
- **Personality:** Icy, brilliant
- **Background:** Won Luciana's prosecution as a private consultant
- **Relationships:** Rival of Simone Achebe (N067)
- **Gameplay role:** Financial-hold antagonist
- **Schedule:** Brickell 08:00-20:00
- **Behaviour under stress:** Uses injunctions: freezes one property for 24 h

## Null Parade

### N026. Priya Nandakumar

- **Known as:** Glasshouse
- **Age and role:** 31; Leader
- **Appearance:** Violet undercut, dazzle makeup, wheelchair with custom rims
- **Personality:** Sardonic, principled
- **Background:** Exposed a camera contract and was sued
- **Relationships:** Ex-colleague of Noor Castellane (N033)
- **Gameplay role:** Camera services; Act II recruit
- **Schedule:** Gallery 14:00-06:00
- **Behaviour under stress:** Locks doors remotely; never physical

### N027. Felix Osterberg

- **Known as:** Mothball
- **Age and role:** 27; Hardware
- **Appearance:** Lanky, soldering burns, moth pin
- **Personality:** Gentle, obsessive
- **Background:** Theme-park animatronics technician
- **Relationships:** Best friend of Kaya Whitlock (N028)
- **Gameplay role:** Builds gadgets
- **Schedule:** Workshop 12:00-04:00
- **Behaviour under stress:** Hides; triggers sound decoys

### N028. Kaya Whitlock

- **Known as:** Echo
- **Age and role:** 26; Voice actor and social engineer
- **Appearance:** Silver hoops, changing wigs
- **Personality:** Theatrical, warm
- **Background:** Audiobook narrator
- **Relationships:** Dating Cyrus Bell (N005)
- **Gameplay role:** Impersonation support calls
- **Schedule:** Feed streams 21:00
- **Behaviour under stress:** Talks guards into leaving

### N029. Tobias Finch

- **Known as:** Watermark
- **Age and role:** 25; Document faker
- **Appearance:** Cardigan, ink tattoos
- **Personality:** Shy, precise
- **Background:** Art student
- **Relationships:** Apprentice of Emmett Sloane (N020)
- **Gameplay role:** Disguise credentials
- **Schedule:** Studio 11:00-23:00
- **Behaviour under stress:** Faints at gunfire

### N030. Agent Sixteen

- **Known as:** Sixteen
- **Age and role:** 42; Mole
- **Appearance:** Plain, forgettable, grey raincoat
- **Personality:** Flat, watchful
- **Background:** Former Aegis Sable analyst Carla Venn
- **Relationships:** Reports to Conrad Vail (N031) until exposed
- **Gameplay role:** Mole hunt in IV06
- **Schedule:** Rail platforms 18:00-20:00
- **Behaviour under stress:** Vanishes into crowds

## Aegis Sable

### N031. Conrad Vail

- **Known as:** Closed Eye
- **Age and role:** 51; Leader
- **Appearance:** Grey crop, charcoal suit, tinted glasses
- **Personality:** Controlled, prejudiced by data
- **Background:** Police intelligence chief dismissed quietly
- **Relationships:** Compact member; father of Adrienne Vail (N035)
- **Gameplay role:** Boss of IV10 and V11
- **Schedule:** Tower 07:00-21:00
- **Behaviour under stress:** Uses cameras; fights only behind guards

### N032. Bryce Tolland

- **Known as:** Baton
- **Age and role:** 36; Field commander
- **Appearance:** Square jaw, taped knuckles
- **Personality:** Cruel, performative
- **Background:** Dismissed deputy
- **Relationships:** Enemy of Renata Odom (N002)
- **Gameplay role:** Eviction boss
- **Schedule:** Overtown 09:00-17:00
- **Behaviour under stress:** Charges; exposes back

### N033. Noor Castellane

- **Known as:** Polygraph
- **Age and role:** 38; Analyst
- **Appearance:** Navy hijab, grey blazer, tablet
- **Personality:** Ethical, frightened
- **Background:** Data scientist
- **Relationships:** Ex-colleague of Priya Nandakumar (N026)
- **Gameplay role:** Potential defector
- **Schedule:** Tower 08:00-18:00
- **Behaviour under stress:** Complies; leaves clues

### N034. Gideon Marsh

- **Known as:** Payload
- **Age and role:** 45; Armoured car chief
- **Appearance:** Moustache, knee supports
- **Personality:** By-the-book, tired
- **Background:** Bank guard for 20 years
- **Relationships:** Bowls with Walt Prosser (N063)
- **Gameplay role:** Armoured car activity
- **Schedule:** Routes 10:00 and 16:00
- **Behaviour under stress:** Will not die for money: surrenders at suppression 80

### N035. Adrienne Vail

- **Known as:** Heir Apparent
- **Age and role:** 28; Drone operator
- **Appearance:** Platinum bob, flight jacket
- **Personality:** Reckless, needs approval
- **Background:** Drone racing champion
- **Relationships:** Daughter of Conrad Vail (N031)
- **Gameplay role:** Drone boss phase
- **Schedule:** Roof 16:00-02:00
- **Behaviour under stress:** Keeps 60 m distance

## Redline Communion

### N036. Tomasin Reyes-Holt

- **Known as:** Apex
- **Age and role:** 32; Leader
- **Appearance:** Pearl jacket, crimson gloves, freckled
- **Personality:** Calm, exacting
- **Background:** Racing licence revoked after reporting a rigged race
- **Relationships:** Rival of Lourdes Pike (N008); friend of Jordan
- **Gameplay role:** Race ladder
- **Schedule:** Pearl Garage 15:00-04:00
- **Behaviour under stress:** Refuses to ram civilians

### N037. Kenji Arlo

- **Known as:** Torque
- **Age and role:** 40; Head mechanic
- **Appearance:** Greying ponytail, burn sleeves
- **Personality:** Grumbling, brilliant
- **Background:** Aerospace machinist
- **Relationships:** Ex-husband of Imelda Arlo (N040)
- **Gameplay role:** Unlocks stage-3 tuning
- **Schedule:** Garage 10:00-23:00
- **Behaviour under stress:** Disables vehicles rather than people

### N038. Sol Whitaker

- **Known as:** Daybreak
- **Age and role:** 27; Street racer
- **Appearance:** Bleached fade, mirrored shades
- **Personality:** Flirtatious, vain
- **Background:** Stunt driver
- **Relationships:** Flirts with Yusra Haddam (N019)
- **Gameplay role:** Rival in 9 races
- **Schedule:** Races 01:00-04:00
- **Behaviour under stress:** Brakes late; crashes at 12 percent chance

### N039. Beatrix Lund

- **Known as:** Odds
- **Age and role:** 46; Bookmaker
- **Appearance:** Fur-collar coat in all weather
- **Personality:** Superstitious, fair
- **Background:** Casino pit boss
- **Relationships:** Creditor of Desmond Calloway (N014)
- **Gameplay role:** Betting system
- **Schedule:** Speedway infield, race nights
- **Behaviour under stress:** Closes book when police near

### N040. Imelda Arlo

- **Known as:** Ghostplate
- **Age and role:** 39; Vehicle rebirth specialist
- **Appearance:** Paint-flecked overalls
- **Personality:** Impatient, funny
- **Background:** Body-shop owner
- **Relationships:** Ex-wife of Kenji Arlo (N037)
- **Gameplay role:** Registers stolen vehicles
- **Schedule:** Shop 08:00-17:00
- **Behaviour under stress:** Shuts shutters in 4 s

## Sawgrass Kin

### N041. Delmar Yoakum

- **Known as:** Old Gar
- **Age and role:** 67; Leader
- **Appearance:** White beard, ochre hat, missing finger
- **Personality:** Slow-spoken, shrewd
- **Background:** Fourth-generation fish-camp owner
- **Relationships:** Grandfather of Juniper Yoakum (N045)
- **Gameplay role:** Wetland questline
- **Schedule:** Fish camp dawn to 22:00
- **Behaviour under stress:** Uses terrain; never shoots first

### N042. Ruthanne Yoakum

- **Known as:** Kettle
- **Age and role:** 44; Quartermaster
- **Appearance:** Freckled, waders, rolled sleeves
- **Personality:** Practical, suspicious
- **Background:** Nurse at a closed clinic
- **Relationships:** Daughter of Delmar Yoakum (N041); mother of Juniper Yoakum (N045)
- **Gameplay role:** Rural healer
- **Schedule:** Camp 06:00-20:00
- **Behaviour under stress:** Treats enemies after fights

### N043. Clement Dufresne

- **Known as:** Mudbank
- **Age and role:** 50; Airboat pilot
- **Appearance:** Deaf in left ear, bright shirts
- **Personality:** Exuberant, profane
- **Background:** Tour guide
- **Relationships:** Teaches Jordan airboats
- **Gameplay role:** Airboat races
- **Schedule:** Trails 08:00-17:00
- **Behaviour under stress:** Sprays water to blind pursuers

### N044. Harlan Voss

- **Known as:** Tin Star
- **Age and role:** 48; Marksman
- **Appearance:** Gaunt, veil hat
- **Personality:** Solitary, moral code about animals
- **Background:** Ranger dismissed for confronting poachers
- **Relationships:** Trades with Bastian Rook (N010)
- **Gameplay role:** Hunting mentor
- **Schedule:** Tree stands 04:00-10:00
- **Behaviour under stress:** One warning shot then hits

### N045. Juniper Yoakum

- **Known as:** June
- **Age and role:** 23; Drone scout
- **Appearance:** Dyed green hair, patched denim
- **Personality:** Curious, wants city life
- **Background:** Engineering student on leave
- **Relationships:** Granddaughter of Delmar Yoakum (N041)
- **Gameplay role:** Scouting perk; relocates to D09 if helped
- **Schedule:** Camp; feed at 23:00
- **Behaviour under stress:** Hides in water using reed cover

## Cellblock Covenant

### N046. Ruth Amberly

- **Known as:** Deacon
- **Age and role:** 60; Leader
- **Appearance:** Close-cropped white hair, candle tattoo
- **Personality:** Pastoral, ruthless
- **Background:** Convicted of killing an abusive partner
- **Relationships:** Protected Luciana inside
- **Gameplay role:** II09 and V06 anchor
- **Schedule:** Prison counts
- **Behaviour under stress:** Stops fights with a word

### N047. Tess Marrow

- **Known as:** Needle
- **Age and role:** 35; Tattooist
- **Appearance:** Half-sleeve, squint
- **Personality:** Artistic, bitter
- **Background:** Studio owner framed for fraud
- **Relationships:** Friend of Luciana
- **Gameplay role:** Unlocks prison-style tattoos
- **Schedule:** Yard 14:00; later D09 studio if freed
- **Behaviour under stress:** Stays neutral

### N048. Omar Quist

- **Known as:** Ledger Line
- **Age and role:** 43; Debt keeper outside
- **Appearance:** Neat beard, cheap suit
- **Personality:** Polite menace
- **Background:** Released bookkeeper
- **Relationships:** Reports to Ruth Amberly (N046)
- **Gameplay role:** Collections contracts
- **Schedule:** Bus station 10:00-18:00
- **Behaviour under stress:** Follows debtors silently

### N049. Faye Donnelly

- **Known as:** Commissary
- **Age and role:** 29; Smuggler
- **Appearance:** Gap teeth, quick hands
- **Personality:** Cheerful, indiscreet
- **Background:** Serial shoplifter
- **Relationships:** Cellmate of Luciana
- **Gameplay role:** Custody item shop
- **Schedule:** Prison; release in Act IV
- **Behaviour under stress:** Distracts guards

### N050. Isaac Thorn

- **Known as:** Bell
- **Age and role:** 55; Message carrier
- **Appearance:** Orderly's whites, limp
- **Personality:** Silent, loyal
- **Background:** Hospital orderly
- **Relationships:** Brother of Ruth Amberly (N046)
- **Gameplay role:** Delivers prison letters
- **Schedule:** Clinic 07:00-15:00
- **Behaviour under stress:** Walks away from violence

## The Loose Change

### N051. Esteban Fonte

- **Known as:** Abuelo
- **Age and role:** 71; Leader
- **Appearance:** Guayabera, copper coin, cane he does not need
- **Personality:** Playful, exact about ethics
- **Background:** Stage magician turned thief
- **Relationships:** Mentor of Luciana; neighbour of Imani Croft (N064)
- **Gameplay role:** Stealth tutor; dies in V04 unless protected
- **Schedule:** Domino club 07:00-22:00
- **Behaviour under stress:** Uses misdirection; never armed

### N052. Coralie Banks

- **Known as:** Dustcover
- **Age and role:** 36; Cat burglar
- **Appearance:** Librarian glasses, grey dress
- **Personality:** Bookish, thrill-hungry
- **Background:** Archivist
- **Relationships:** Rival of Cyrus Bell (N005)
- **Gameplay role:** Museum and villa jobs
- **Schedule:** Library 09:00-17:00
- **Behaviour under stress:** Hides in plain sight

### N053. Winston Achterberg

- **Known as:** Locksmith
- **Age and role:** 57; Lock expert
- **Appearance:** Leather apron, magnifier
- **Personality:** Patient, deaf to flattery
- **Background:** Third-generation locksmith
- **Relationships:** Teaches Luciana
- **Gameplay role:** Lock tools vendor
- **Schedule:** Shop 08:00-18:00
- **Behaviour under stress:** Closes shop when followed

### N054. Mina Solberg

- **Known as:** Two Coats
- **Age and role:** 28; Quick-change artist
- **Appearance:** Different outfit in each meeting
- **Personality:** Unserious, brave
- **Background:** Theatre dresser
- **Relationships:** Sister of Simone Achebe (N067)'s clerk
- **Gameplay role:** Disguise vendor
- **Schedule:** Boutique 11:00-20:00
- **Behaviour under stress:** Swaps identity in 6 s

### N055. Percy Ndiaye

- **Known as:** Metronome
- **Age and role:** 33; Planner
- **Appearance:** Three watches, slim build
- **Personality:** Anxious, exact
- **Background:** Railway timetabler
- **Relationships:** Works with Esteban Fonte (N051)
- **Gameplay role:** Heist timeline service
- **Schedule:** Station 06:00-12:00
- **Behaviour under stress:** Aborts if 10 s late

## Harrow Point Group

### N056. Silas Harrow

- **Known as:** The Colonel
- **Age and role:** 59; Leader
- **Appearance:** Weather-lined, graphite plate carrier
- **Personality:** Stoic, self-justifying
- **Background:** Ordered the diverted relief convoy
- **Relationships:** Compact member; commanded Jordan
- **Gameplay role:** Final antagonist
- **Schedule:** Quarry 05:30-22:00
- **Behaviour under stress:** Retreats to prepared positions

### N057. Magda Kessler

- **Known as:** Topline
- **Age and role:** 42; Second in command
- **Appearance:** Blond braid, facial burn scar
- **Personality:** Professional, doubting
- **Background:** Convoy survivor
- **Relationships:** Saved Jordan once
- **Gameplay role:** Can defect in V08
- **Schedule:** Range 10:00-16:00
- **Behaviour under stress:** Calls regroup; spares surrendering foes

### N058. Ivo Brannigan

- **Known as:** Culvert
- **Age and role:** 38; Demolition
- **Appearance:** Hearing aids, patient smile
- **Personality:** Curious, amoral
- **Background:** Mining engineer
- **Relationships:** Placed charges on the floodgate
- **Gameplay role:** V10 boss
- **Schedule:** Quarry 08:00-18:00
- **Behaviour under stress:** Traps routes

### N059. Theo Maddox

- **Known as:** Longview
- **Age and role:** 34; Sniper
- **Appearance:** Ghillie, chewing gum
- **Personality:** Chatty over radio, lonely
- **Background:** Biathlete
- **Relationships:** Rival of Harlan Voss (N044)
- **Gameplay role:** V01 duel
- **Schedule:** Ridge posts at night
- **Behaviour under stress:** Relocates after 2 shots

### N060. Dana Whitcombe

- **Known as:** Rotor
- **Age and role:** 45; Pilot
- **Appearance:** Silver aviators, short grey hair
- **Personality:** Cynical, mercenary
- **Background:** Medical helicopter pilot
- **Relationships:** Paid by contract
- **Gameplay role:** Can be bought for $80000 in V11
- **Schedule:** Helipad 09:00-19:00
- **Behaviour under stress:** Leaves when fuel or money ends

## Law and supervision

### N061. Wade Pruitt

- **Known as:** Commander
- **Age and role:** 57; Corrupt sheriff-commander
- **Appearance:** Broad, silver star, toothpick
- **Personality:** Folksy, vindictive
- **Background:** Closed the convoy case
- **Relationships:** Compact member; enemy of Imani Croft (N064)
- **Gameplay role:** Controls sheriff response until V11
- **Schedule:** County HQ 08:00-19:00
- **Behaviour under stress:** Orders loud raids

### N064. Imani Croft

- **Known as:** Detective
- **Age and role:** 44; Major Crimes detective
- **Appearance:** Natural hair, tan coat, notebook
- **Personality:** Methodical, fair
- **Background:** Investigated the convoy alone
- **Relationships:** Neighbour of Esteban Fonte (N051); distrusts Wade Pruitt (N061)
- **Gameplay role:** Persistent investigator; ending C
- **Schedule:** Downtown 08:00-20:00
- **Behaviour under stress:** Collects evidence; prefers arrest

### N066. Nadia Brandt

- **Known as:** PO Brandt
- **Age and role:** 48; Supervision officer
- **Appearance:** Grey cardigan, reading glasses
- **Personality:** Strict, humane
- **Background:** Social worker
- **Relationships:** Monitors Luciana
- **Gameplay role:** Monitor permissions
- **Schedule:** Office 09:00-17:00
- **Behaviour under stress:** Rewards honesty

## Civilians and professionals

### N062. Lyle Ashcombe

- **Known as:** Senator
- **Age and role:** 60; State senator
- **Appearance:** Seersucker suit, practised smile
- **Personality:** Persuasive, hollow
- **Background:** Sponsor of the Storm Recovery Fund
- **Relationships:** Compact member
- **Gameplay role:** Gala target; testifies in ending C
- **Schedule:** Capitol days, gala nights
- **Behaviour under stress:** Seeks cameras, then exits

### N063. Walt Prosser

- **Known as:** Walt
- **Age and role:** 64; Motel owner and landlord
- **Appearance:** Cardigan, dog called Biscuit
- **Personality:** Kind, nosy
- **Background:** Lost his first motel to a Compact buyout
- **Relationships:** Friend of both protagonists
- **Gameplay role:** First safehouse
- **Schedule:** Reception 07:00-22:00
- **Behaviour under stress:** Warns by phone when police visit

### N065. Teo Marchand

- **Known as:** Byline
- **Age and role:** 37; Investigative journalist
- **Appearance:** Rumpled linen, recorder
- **Personality:** Brave, sleep-deprived
- **Background:** Little Haiti radio host
- **Relationships:** Source: Mirela Danso (N017)
- **Gameplay role:** Publishes ledger; ending A
- **Schedule:** Radio 22:00-01:00
- **Behaviour under stress:** Hides copies of evidence

### N067. Simone Achebe

- **Known as:** Counsel
- **Age and role:** 50; Defence lawyer
- **Appearance:** Bright headwraps, briefcase
- **Personality:** Relentless, funny
- **Background:** Reopened 14 convictions
- **Relationships:** Rival of Sabine Marlowe (N025)
- **Gameplay role:** Legal clearance questline
- **Schedule:** Downtown 08:00-19:00
- **Behaviour under stress:** Visits player in custody

### N068. Beatrice Okafor

- **Known as:** Bea
- **Age and role:** 36; Jordan's former sergeant
- **Appearance:** Tall, cane, pilot jacket
- **Personality:** Wry, loyal, compromised
- **Background:** Medical debt owned by Harrow
- **Relationships:** Friend of Jordan
- **Gameplay role:** Pilot support; betrayal in V05
- **Schedule:** Airfield 08:00-17:00
- **Behaviour under stress:** Confesses if bond choice allows

### N069. Marisol Varela

- **Known as:** Mami
- **Age and role:** 59; Luciana's mother
- **Appearance:** Seamstress, silver bun
- **Personality:** Proud, wounded, warm
- **Background:** Raised Luciana above a tailor shop
- **Relationships:** Mother of Luciana
- **Gameplay role:** Family scenes; tailoring vendor
- **Schedule:** Shop 09:00-18:00
- **Behaviour under stress:** Refuses dirty money above $5000

### N070. Kiki Solano

- **Known as:** Kiki
- **Age and role:** 27; Celebrity streamer
- **Appearance:** Neon nails, LED jacket
- **Personality:** Impulsive, cleverer than she looks
- **Background:** Child actor turned influencer
- **Relationships:** Fan of Sol Whitaker (N038)
- **Gameplay role:** Feed amplification
- **Schedule:** Clubs 22:00-03:00
- **Behaviour under stress:** Films first; helps later

### N071. Hollis Wren

- **Known as:** Doc
- **Age and role:** 52; Off-book doctor
- **Appearance:** Hawaiian shirt, steady hands
- **Personality:** Gentle, exhausted
- **Background:** Lost licence protesting triage orders during Odalys
- **Relationships:** Friend of Ruthanne Yoakum (N042)
- **Gameplay role:** Injury recovery without police record
- **Schedule:** Clinic 20:00-06:00
- **Behaviour under stress:** Refuses to treat during active pursuit

### N072. Ingrid Falk

- **Known as:** Barometer
- **Age and role:** 46; Storm scientist
- **Appearance:** Windburnt, yellow anorak
- **Personality:** Obsessive, candid
- **Background:** Proved the floodgates were opened by hand
- **Relationships:** Source for Teo Marchand (N065)
- **Gameplay role:** Weather forecasts; V09
- **Schedule:** Marlin Shoals lab 07:00-23:00
- **Behaviour under stress:** Stays in the storm unless escorted

---

# Chapter 11. Police Intelligence

## SYS-20. Evidence and identification

**1. Exact Mechanics & Inputs**

Observers create facts with source, place, time, visibility and confidence. Nine categories exist: CCTV, clothing, face, solo or duo, vehicle, plate, visible weapon, witness and associated evidence. Confidence combines independent facts as 1 - product(1 - confidence), but copies of one source count once. A person needs 70 percent confidence and at least two categories, or a 90 percent clear face, to be identified.

**2. States & Transitions**

Facts move from UNSEEN to OBSERVED, REPORTED, PROCESSED, LINKED, DISPUTED and EXPIRED. Calls take 8-35 s, CCTV retrieval 40 s to 12 minutes, laboratory traces 1-4 days. Clothing halves in value after 6 h, vehicles after 24 h, plates after 3 days and witness memory after 5 days. Faces do not expire but can be disputed.

**3. Edge Cases & Failure Modes**

Police never read player position directly. A repainted car keeps plate and damage facts. A stolen plate points to its owner. Two similar outfits can cause mistaken identity; the resulting innocent stop can be corrected. Corrupt officers may add false evidence, but it remains traceable. Camera outages prevent future footage and do not erase uploaded copies.

**4. Persistence & World Impact**

Cases, facts and suspects save separately for Luciana, Jordan and vehicles. Evidence removal leaves its own access trace. Clean alibis and corrected statements lower confidence. Croft reviews three strongest open cases every seven days.

**5. Contextual HUD/UI Rules**

The normal player sees behaviour: radio words, pointing, calls and changed patrols. The case page lists only facts the protagonist could know. There are no permanent officer markers.

**Acceptance checks**

- [ ] Below-threshold evidence never names a protagonist
- [ ] One duplicated camera clip cannot raise confidence twice
- [ ] Changing appearance, vehicle and company reduces only relevant facts

| Intelligence | Base confidence | Best conditions | Player counter |
|---|---|---|---|
| CCTV sighting | 25 | Below 18 m, light, clear line | Learn angles, umbrella crowd, outage service |
| Clothing | 20 | Unusual garment and full view | Change out of sight; choose common clothes |
| Facial recognition | 15-90 | Uncovered, frontal, below 12 m | Plausible mask, light angle, appeal bad match |
| Solo or duo | 15 | Repeated relationship and gait | Separate by 120 m or blend with others |
| Vehicle | 25 | Rare model, colour, damage | Change vehicle or repair and repaint |
| Plate | 55 | Below 25 m, clean, over 1.2 s | Dirt, cover legally, avoid angle, replace after ownership |
| Visible weapon | 10, danger +30 | Raised or carried openly | Holster, bag or trunk |
| Witness | 10-45 | Calm person who knows suspect | Time, distance, misdirection, real alibi |
| Crime-scene evidence | 10-60 | Unique contact and fast processing | Avoid contact; clean only what was touched |
| Known association | 15 | Repeated documented meeting | Meet indoors, vary company, relationship discretion |

## SYS-21. Six-star response

**1. Exact Mechanics & Inputs**

Stars represent present response, while cases represent long investigation. Heat points come from confirmed reports: minor assault 12, armed threat 20, vehicle theft 16, shooting 32, serious injury 38, death 55, officer death 85, bank robbery 70 and explosion 75. Thresholds are 10, 35, 75, 130, 210 and 320. Threat distance, casualties and mission context modify points.

**2. States & Transitions**

CLEAR, INVESTIGATE, PURSUIT, SEARCH, STAND DOWN and CASE OPEN. Escalation needs a new fact or 60 s unresolved danger. Losing sight changes PURSUIT to SEARCH after 4 s. A completed search removes current response, but cases remain. Each star falls when its recovery conditions pass.

**3. Edge Cases & Failure Modes**

Civilian fear alone cannot create five or six stars. A police collision caused by an officer adds no player points. Unavailable units follow actual travel times and geography. Surrender stops lethal fire after 1 s for all units except explicitly criminal Harrow soldiers. Mission-forced stars state their exit rule.

**4. Persistence & World Impact**

Lost officers and vehicles reduce local availability for 3-10 days. High force damages community trust. Repeated responses make officers cautious in the district. Bail, sentence and case progress save.

**5. Contextual HUD/UI Rules**

Stars show for 5 s on change, on request and while within pursuit sight. SEARCH uses a dim last-known circle only after the police announce that place. No live unit dots appear.

**Acceptance checks**

- [ ] Each level needs confirmed heat points or a declared mission rule
- [ ] Units travel from valid locations
- [ ] Breaking sight long enough changes actual police behaviour

| Star | Exact normal entry | Units and arrival target | Search and pursuit | Disengagement and recovery |
|---|---|---|---|---|
| 1 | 10-34 points | 1 patrol car or 2 on foot, 45-120 s | 80 m circle, questions, handcuffs; no shooting unless threatened | No sighting for 45 s; clears after 60 s |
| 2 | 35-74 | 3 cars, supervisor, plate check, 35-90 s | 180 m; exits watched, box-in below 90 km/h | 90 s unseen; clears after 120 s |
| 3 | 75-129 | 5 cars, tactical pair, K9, 2 roadblocks, 30-100 s | 350 m; buildings checked, stop strips on empty road | Change identity or leave area; 180 s unseen and 150 s fade |
| 4 | 130-209 | 8 cars, helicopter in 75-160 s, tactical team | 700 m; air light, district cordon, K9 relay | Leave air sight, then 260 s; 240 s fade |
| 5 | 210-319 | 12 cars, 2 armoured vehicles, 2 helicopters, tactical teams | 1.4 km; bridges controlled, intelligence desk active | Break two identity types or pass cordon; 420 s and 300 s fade |
| 6 | 320+, or armed base breach / 3 officer deaths plus active danger | State units, marine and air teams, emergency command; 60-240 s | Citywide cases, 2.5 km moving search, protected exits | Major identity change or safe contact; 600 s and 420 s fade; special case lasts 14 days |

## SYS-22. Search, pursuit and custody

**1. Exact Mechanics & Inputs**

Officers share last-known position, direction and descriptions by radio. Sight uses cone, lighting, weather, posture and obstruction. Hearing uses sound level and materials. K9 follows contact scent for 12 minutes, halved by rain and broken by moving water. Helicopters see exposed people, but trees, roofs, smoke and crowds matter. A safehouse is searched only when its trace reaches 60 percent.

**2. States & Transitions**

OBSERVE becomes CHALLENGE, CHASE, CONTAIN, SEARCH, ARREST or WITHDRAW. Search area grows at 1.2 m/s for a walker and 9 m/s for a likely driver, then narrows to credible facts. Surrender by holstering and holding interaction for 1 s. Custody offers bail, lawyer, plea, limited escape and case consequences.

**3. Edge Cases & Failure Modes**

Roadblocks never spawn within 180 m or in sight and always leave emergency access. Police vehicles cannot pass locked gates without a unit. K9 may lose a mixed trail. Partner recognition does not reveal a partner's location. If the player falls into a nonwalkable place, arrest waits at an exit. Entering a property during sight adds 30 trace.

**4. Persistence & World Impact**

Arrest removes illegal carried weapons, 20 percent of cash up to $15,000 and current loot. Stashed items remain. Custody lasts 4 h to 7 days according to charges. Known safehouses can cool down 5 percent per quiet day. K9 names and injuries persist.

**5. Contextual HUD/UI Rules**

Sight pressure uses edge shape and sound within 20 m. The last-known circle is approximate. Surrender is shown only when officers can accept it. The custody screen lists every loss before a choice.

**Acceptance checks**

- [ ] Officers cannot see through solid geometry
- [ ] K9 loses scent under specified water and time conditions
- [ ] Surrender is accepted at every star outside declared combatant scenes
