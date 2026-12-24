# VIBE CITY: LEONIA, Volume 6

*Businesses, Beaches and Wildlife. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 18. Businesses and Interiors
- Chapter 19. Beaches
- Chapter 20. Wildlife

---

# Chapter 18. Businesses and Interiors

There are 188 individually authored locations across the 43 requested categories. Prices are Act I base values before district modification. "Security" ranges from 0 to 5. Register and safe amounts are midday targets; actual cash changes with customers. Business net is the average daily result before player ownership.

## SYS-32. Business simulation and interior identity

**1. Exact Mechanics & Inputs**

Enter during open hours or by permitted night access. Each location owns a unique layout blueprint, navigation graph, signage kit, staff roster, stock list and sound profile. Customers join a real queue, select stock and pay. Buy, sell, talk, work, use services or inspect. Owned locations add staffing, prices and investment.

**2. States & Transitions**

CLOSED, PREPARING, OPEN, BUSY, INCIDENT, DAMAGED, RENOVATING and VACANT. Opening staff arrive 35 minutes early. Three consecutive days without cash to cover costs begins closure warning. Renovation lasts 2-14 days. Events temporarily alter hours without editing the base schedule.

**3. Edge Cases & Failure Modes**

Interior loading uses business ID, not doorway type. If staff are absent, a qualified replacement or closure note appears. Stock cannot become negative. Two customers can reserve one last item only in queue order. Fire exits open during danger. Appointment-only means a real appointment, not a locked empty shell.

**4. Persistence & World Impact**

Stock, cash, staff, damage, reputation, owner, changed objects and three visit memories save. Staff turnover preserves occupation histories. Purchased furniture keeps position with safe collision.

**5. Contextual HUD/UI Rules**

Prices appear on items, menus or face-to-face interaction. The world has no floating shop marker unless the map requests it. Closing hours are readable on doors.

**Acceptance checks**

- [ ] Every business ID loads its own layout and economy
- [ ] Midnight-crossing opening hours resolve correctly
- [ ] Stock and customer purchase conserve value

## Clothing stores

- **Shared services:** Fitting, alterations, outfit saving
- **Customer routine:** Browse 3 racks, try 1 item, 38 percent buy; Saturday peak 13:00
- **Economic persistence:** Restock Tuesday; heatwave lifts light clothing demand 15 percent

### B001. Salt & Linen

- **Location:** Ocean Beach (D01)
- **Exterior:** White porthole front with a striped awning
- **Interior:** Driftwood rails, mirror shaped like a wave, two curtain rooms
- **Opening hours:** 09:00-21:00
- **Employees:** Petra Lowe, Ian Sato
- **Merchandise, services and prices:** Linen shirt $64; sun dress $88; sandals $42
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $900 / $2,400
- **Reputation / average daily net:** 62 of 100 / $1,450
- **Opportunity and story hook:** Loose stockroom hatch faces the beach alley

### B002. Coral Pines Outfitters

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Mall unit with a plaster coral arch
- **Interior:** Four family zones around a crooked shoe tower
- **Opening hours:** 10:00-21:00
- **Employees:** Joy Mercer, Dale Finn
- **Merchandise, services and prices:** Jeans $58; school blazer $72; cap $18
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,300 / $3,600
- **Reputation / average daily net:** 55 of 100 / $1,900
- **Opportunity and story hook:** Security tags fail near the shoe tower magnet

### B003. Overcast

- **Location:** Wynwood (D09)
- **Exterior:** Black roller door with one cloud window
- **Interior:** Conveyor belt carries outfits past concrete cubes
- **Opening hours:** 11:00-22:00
- **Employees:** Mika Dorn, Sem Voss
- **Merchandise, services and prices:** Graphic tee $75; cargo set $210; rain shell $260
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,700 / $5,200
- **Reputation / average daily net:** 69 of 100 / $2,300
- **Opportunity and story hook:** Outfits can ride the belt through staff hatch

### B004. Tía Rosa Thrift

- **Location:** Overtown (D10)
- **Exterior:** Hand-painted roses on a former bank
- **Interior:** Teller windows used as fitting rooms, vault full of coats
- **Opening hours:** 08:00-18:00
- **Employees:** Rosa Beltré, Nico Tran
- **Merchandise, services and prices:** Used suit $45; work jacket $26; mystery bag $10
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $380 / $700
- **Reputation / average daily net:** 80 of 100 / $420
- **Opportunity and story hook:** A coat pocket hides a bank code clue

## Luxury fashion boutiques

- **Shared services:** Personal shopping, made-to-measure, delivery
- **Customer routine:** One host per guest, visits last 22 min, 21 percent buy
- **Economic persistence:** Prices follow D06 wealth; theft lifts prices 4 percent for 7 days

### B005. Maison Solène

- **Location:** Vice Point (D04)
- **Exterior:** Cream stone and a door without handles
- **Interior:** One garment per alcove, circular champagne salon
- **Opening hours:** 11:00-19:00
- **Employees:** Solène Aubry, Marc Delon
- **Merchandise, services and prices:** Evening gown $6400; dinner jacket $4200; clutch $1900
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $3,200 / $42,000
- **Reputation / average daily net:** 82 of 100 / $8,800
- **Opportunity and story hook:** Invitation delivery path opens the rear salon

### B006. Orris & Vale

- **Location:** Brickell (D06)
- **Exterior:** Mirrored cube reflecting traffic
- **Interior:** Glass stairs, fragrance library, tailoring bridge
- **Opening hours:** 10:00-20:00
- **Employees:** Imogen Vale, Kit Rowan
- **Merchandise, services and prices:** Silk suit $5100; perfume $340; gloves $480
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $4,100 / $36,000
- **Reputation / average daily net:** 78 of 100 / $7,600
- **Opportunity and story hook:** Fragrance ventilation masks smoke and scent trails

### B007. House of Marrow

- **Location:** Wynwood (D09)
- **Exterior:** Bone-white warehouse with a red spine beam
- **Interior:** Runway doubles as aisle; garments hang from ribs
- **Opening hours:** 12:00-21:00
- **Employees:** Uma Marrow, Teller Quin
- **Merchandise, services and prices:** Sculpted coat $7300; platform boots $1450; mask $620
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $2,800 / $18,000
- **Reputation / average daily net:** 71 of 100 / $5,200
- **Opportunity and story hook:** Runway trap access under row three

### B008. Vantage Island

- **Location:** The Islands (D11)
- **Exterior:** Boathouse with polished brass cleats
- **Interior:** Private tables on a glass floor above water
- **Opening hours:** By appointment 12:00-18:00
- **Employees:** Elodie Park, Jun Reyes
- **Merchandise, services and prices:** Resort set $3900; yacht coat $5600; swimwear $880
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $1,000 / $0
- **Reputation / average daily net:** 88 of 100 / $9,400
- **Protected status:** Unrobbable: guarded island gate and stock kept offshore overnight

## Jewelry stores

- **Shared services:** Appraisal, engraving, resizing
- **Customer routine:** Couples 16:00-18:00; displays opened one tray at a time
- **Economic persistence:** Stock value shifts with the metals index each Monday

### B009. Harcourt & Lisle

- **Location:** Downtown (D05)
- **Exterior:** Art deco grille with twin clocks
- **Interior:** Six islands, velvet room, dial safe behind ledgers
- **Opening hours:** 10:00-18:00
- **Employees:** Gerard Lisle, Hana Cole
- **Merchandise, services and prices:** Diamond band $8800; pearls $3400; brooch $12500
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $5,200 / $128,000
- **Reputation / average daily net:** 74 of 100 / $9,100
- **Opportunity and story hook:** Blue insurance tags reveal which trays are watched

### B010. Pearl Atlas

- **Location:** The Keys (D15)
- **Exterior:** Oyster-shell mosaic cottage
- **Interior:** Sorting table, shell drawers, seawater tank
- **Opening hours:** 09:00-17:00
- **Employees:** Leilani Frost, Omar Tay
- **Merchandise, services and prices:** Baroque pearl $480; anklet $96; divers' ring $310
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,200 / $14,000
- **Reputation / average daily net:** 79 of 100 / $1,700
- **Opportunity and story hook:** Tide pump code matches the wall map dates

### B011. Bright Vein

- **Location:** Little Havana (D07)
- **Exterior:** Gold-lettered narrow window
- **Interior:** Bench jewellers behind arched glass and saints' medals
- **Opening hours:** 09:30-18:30
- **Employees:** Alma Quintero, Raúl Pons
- **Merchandise, services and prices:** Name chain $220; medal $140; hoops $360
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $2,100 / $31,000
- **Reputation / average daily net:** 86 of 100 / $2,800
- **Opportunity and story hook:** Neighbourhood witnesses report twice as fast

### B012. Carat Current

- **Location:** Port Vibe (D12)
- **Exterior:** Cruise-pier kiosk like a glass boat
- **Interior:** Rotating counters, bargain mirrors, staff hatch below
- **Opening hours:** Ship days 08:00-18:00
- **Employees:** Ruth Balen, Teo Agar
- **Merchandise, services and prices:** Tanzanite-style pendant $690; charm $55; ring $1200
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $4,300 / $26,000
- **Reputation / average daily net:** 38 of 100 / $3,100
- **Opportunity and story hook:** False discount stock lowers loot value 30 percent

## Watches

- **Shared services:** Servicing, valuation, trade-in
- **Customer routine:** Collectors book ahead; tourists look at windows
- **Economic persistence:** Limited pieces gain 1-3 percent monthly

### B013. Meridian Hour

- **Location:** Brickell (D06)
- **Exterior:** Single black clock with no numerals
- **Interior:** Twelve stations arranged as a dial around a vault column
- **Opening hours:** 10:00-19:00
- **Employees:** Florian Weiss, Dee Ansel
- **Merchandise, services and prices:** Diver $5200; moonphase $18600; strap $280
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $3,700 / $184,000
- **Reputation / average daily net:** 83 of 100 / $10,800
- **Opportunity and story hook:** Vault opens for service at the third chime

### B014. Second Chance Time

- **Location:** Downtown (D05)
- **Exterior:** Arcade booth stuffed with ticking faces
- **Interior:** Three-metre room, repair hatch, walls set to different cities
- **Opening hours:** 08:00-18:00
- **Employees:** Abel Morris, Tino Shaw
- **Merchandise, services and prices:** Used automatic $420; battery $12; pocket watch $680
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $600 / $7,800
- **Reputation / average daily net:** 76 of 100 / $840
- **Opportunity and story hook:** Wall clocks encode a guild cache date

### B015. Tidal Chrono

- **Location:** Ocean Beach (D01)
- **Exterior:** Aquarium window lit blue
- **Interior:** Dive-test column and submerged display
- **Opening hours:** 11:00-22:00
- **Employees:** Mara Lunde, Ollie Khan
- **Merchandise, services and prices:** Dive watch $890; tide watch $540; bezel $75
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,600 / $19,000
- **Reputation / average daily net:** 65 of 100 / $2,400
- **Opportunity and story hook:** Water test cylinder holds the demonstration stock

### B016. Clockwork Mercy

- **Location:** Cutler Shade (D28)
- **Exterior:** Old chapel under vines
- **Interior:** Restoration pews, bell loft, stained-glass loupe light
- **Opening hours:** 10:00-16:00
- **Employees:** Sister June Bell, Pax Ito
- **Merchandise, services and prices:** Restored heirloom $2200; donation repair $0; chain $160
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $300 / $900
- **Reputation / average daily net:** 94 of 100 / $260
- **Protected status:** Unrobbable: sanctuary rule and no commercial stock on site

## Barber shops

- **Shared services:** Cuts, beard, shave, gossip
- **Customer routine:** Walk-ins wait on benches; Friday queue of 5
- **Economic persistence:** Sales depend on local employment; tips go to staff

### B017. Lyric Row Barbers

- **Location:** Overtown (D10)
- **Exterior:** Red pole tied with theatre bulbs
- **Interior:** Five chairs, chessboard, wall of civic photographs
- **Opening hours:** 08:00-20:00
- **Employees:** Clyde Mercer, Tariq Noor
- **Merchandise, services and prices:** Cut $24; shave $18; beard oil $12
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $420 / $650
- **Reputation / average daily net:** 88 of 100 / $510
- **Opportunity and story hook:** Mirror conversations reveal Aegis patrols

### B018. Doble Filo

- **Location:** Little Havana (D07)
- **Exterior:** Green tiles and a rooster weather vane
- **Interior:** Three antique chairs, radio shelf, courtyard sink
- **Opening hours:** 09:00-19:00
- **Employees:** Jorge Lima, Papo Rey
- **Merchandise, services and prices:** Fade $28; razor work $16; pomade $14
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $390 / $500
- **Reputation / average daily net:** 84 of 100 / $480
- **Opportunity and story hook:** Courtyard ladder joins the domino club roof

### B019. Harbour Clipper

- **Location:** Port Vibe (D12)
- **Exterior:** Container cut open on one side
- **Interior:** Two folding chairs and anchor-shaped mirrors
- **Opening hours:** 05:30-15:00
- **Employees:** Niko Vane, Bess Holm
- **Merchandise, services and prices:** Dock cut $15; wash $6; tobacco-free balm $9
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $260 / $0
- **Reputation / average daily net:** 70 of 100 / $290
- **Opportunity and story hook:** Shift workers leave badges on the coat rack

### B020. The Senator's Chair

- **Location:** Downtown (D05)
- **Exterior:** Walnut door below courthouse steps
- **Interior:** Private cubicles, shoe-shine throne, closed-circuit news
- **Opening hours:** 07:00-18:00
- **Employees:** Amos Pryor, Vikram Sen
- **Merchandise, services and prices:** Executive cut $95; shave $60; cologne $130
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $1,500 / $9,000
- **Reputation / average daily net:** 72 of 100 / $1,700
- **Opportunity and story hook:** Judges' appointments provide mission timing

## Hair salons

- **Shared services:** Cut, colour, extensions, makeup
- **Customer routine:** Appointments of 40-120 min; phones out
- **Economic persistence:** Events in the district add 25 percent demand

### B021. Foil Theory

- **Location:** Wynwood (D09)
- **Exterior:** Silver-wrapped façade
- **Interior:** Colour laboratory with hanging swatches
- **Opening hours:** 10:00-20:00
- **Employees:** Zadie Knox, Bram Uli
- **Merchandise, services and prices:** Colour $140; cut $65; glitter treatment $44
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $980 / $1,200
- **Reputation / average daily net:** 81 of 100 / $1,300
- **Opportunity and story hook:** Dye changes hair recognition for the full growth period

### B022. Miss Odette's Crown

- **Location:** Little Haiti (D08)
- **Exterior:** Yellow porch and tin roof
- **Interior:** Braiding circle, story wall, tea counter
- **Opening hours:** 08:00-19:00
- **Employees:** Odessa Prosper, Lynn Jean
- **Merchandise, services and prices:** Braids $120; locs care $75; scarf $18
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $650 / $800
- **Reputation / average daily net:** 93 of 100 / $920
- **Opportunity and story hook:** Long styling offers neighbourhood intelligence

### B023. Condo Curl Club

- **Location:** North Vibe (D02)
- **Exterior:** Mint front with a giant roller
- **Interior:** Hooded dryers face a soap-opera screen
- **Opening hours:** 08:00-17:00
- **Employees:** Bev Lasker, Toni Greco
- **Merchandise, services and prices:** Set $48; rinse $35; perm $90
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $540 / $1,100
- **Reputation / average daily net:** 77 of 100 / $680
- **Opportunity and story hook:** Dryer noise masks footsteps by 65 percent

### B024. Atelier Nocturne

- **Location:** Brickell (D06)
- **Exterior:** Smoked glass and one white orchid
- **Interior:** Private suites linked by a silent corridor
- **Opening hours:** 12:00-23:00
- **Employees:** Corin Vale, Mei Santos
- **Merchandise, services and prices:** Transformation $620; wig $900; stage makeup $180
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $2,200 / $8,800
- **Reputation / average daily net:** 85 of 100 / $3,900
- **Opportunity and story hook:** Client coat passages connect to hotel service lift

## Tattoo studios

- **Shared services:** Tattoo, layering, removal, piercing
- **Customer routine:** Consultation then chair; friends wait
- **Economic persistence:** Artist fame changes price by up to 40 percent

### B025. Needle & Nerve

- **Location:** Wynwood (D09)
- **Exterior:** Wall of blank skin-toned tiles
- **Interior:** Artists on balconies around a drawing pit
- **Opening hours:** 12:00-00:00
- **Employees:** Tess's apprentice Ren Ohta, Ivo Lane
- **Merchandise, services and prices:** Linework $180/h; colour $240/h; aftercare $22
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,100 / $3,500
- **Reputation / average daily net:** 87 of 100 / $1,900
- **Opportunity and story hook:** Finished work alters tattoo recognition

### B026. Moon Anchor Ink

- **Location:** Ocean Beach (D01)
- **Exterior:** Pink anchor cradling a neon moon
- **Interior:** Three open chairs, flash sheets, beach shower
- **Opening hours:** 11:00-02:00
- **Employees:** Jules Mott, Kira Bell
- **Merchandise, services and prices:** Flash $90; piercing $55; removal $160
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $900 / $1,800
- **Reputation / average daily net:** 63 of 100 / $1,500
- **Opportunity and story hook:** Drunken customers require a consent delay

### B027. The Pelican Mark

- **Location:** Port Gellhorn (D16)
- **Exterior:** Rusted shed with a pelican chain
- **Interior:** Motorcycle seat chair and black curtain
- **Opening hours:** 15:00-01:00
- **Employees:** Hollis Creed, May Sorn
- **Merchandise, services and prices:** Blackwork $140/h; club cover-up $300; balm $15
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $700 / $2,200
- **Reputation / average daily net:** 58 of 100 / $760
- **Opportunity and story hook:** Wearing a false club mark triggers hostility

### B028. Skin Archive

- **Location:** Downtown (D05)
- **Exterior:** Museum plaque beside a narrow stair
- **Interior:** White room, scanning ring, portfolio drawers
- **Opening hours:** 10:00-18:00
- **Employees:** Dr. Lena Voigt, Arlo Fitch
- **Merchandise, services and prices:** Reconstruction $320/h; UV ink $280/h; scan $40
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,300 / $6,400
- **Reputation / average daily net:** 84 of 100 / $2,100
- **Opportunity and story hook:** Archived designs help identify an unknown body part

## Restaurants

- **Shared services:** Table service, takeaway, private table
- **Customer routine:** Groups of 2-6, stay 55-90 min, peaks 13:00 and 20:00
- **Economic persistence:** Food cost follows port and farm state

### B029. Belmonte's

- **Location:** Vice Point (D04)
- **Exterior:** Burgundy awning and gold bell
- **Interior:** Oval dining room, mirrored corridor, five-course kitchen lift
- **Opening hours:** 12:00-00:00
- **Employees:** Santo Vieri, Clara Dione
- **Merchandise, services and prices:** Osso buco $46; octopus $32; tasting menu $140
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $4,800 / $36,000
- **Reputation / average daily net:** 81 of 100 / $7,200
- **Opportunity and story hook:** Family lunch closes one corridor to outsiders

### B030. Tin Roof Table

- **Location:** Little Haiti (D08)
- **Exterior:** Raised blue veranda
- **Interior:** Shared tables, open charcoal kitchen, bandstand
- **Opening hours:** 11:00-23:00
- **Employees:** Mireille Augustin, Jean Cadet
- **Merchandise, services and prices:** Griot plate $18; whole fish $27; pikliz $4
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,300 / $2,800
- **Reputation / average daily net:** 95 of 100 / $1,700
- **Opportunity and story hook:** Community protection makes robbery reputation loss triple

### B031. Cypress Ladle

- **Location:** Grassrivers (D14)
- **Exterior:** Stilt house reached by boat or boardwalk
- **Interior:** Screened deck around a communal pot
- **Opening hours:** 10:00-20:00
- **Employees:** Mabel Yoakum, Rex Teal
- **Merchandise, services and prices:** Catfish $16; gumbo $13; lime pie $7
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $620 / $900
- **Reputation / average daily net:** 89 of 100 / $760
- **Opportunity and story hook:** High water changes entry to upper windows

### B032. Glassfish

- **Location:** Brickell (D06)
- **Exterior:** Floating staircase over a pool
- **Interior:** Counter circles a live kelp tank
- **Opening hours:** 18:00-01:00
- **Employees:** Chef Ryo Nakatani, Lena Hale
- **Merchandise, services and prices:** Omakase $190; crudo $38; mineral water $12
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $3,900 / $25,000
- **Reputation / average daily net:** 79 of 100 / $6,900
- **Opportunity and story hook:** Tank maintenance gives a six-minute service window

### B180. Flamingo Fork

- **Location:** Vibe Zoo (D24)
- **Exterior:** Pink ribs leaning over a lagoon
- **Interior:** Curved deck, animal-diet kitchen window, rain grotto
- **Opening hours:** 10:00-17:00
- **Employees:** Tola Reese, Marc Finch
- **Merchandise, services and prices:** Grain bowl $15; fish sandwich $17; lemonade $5
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,700 / $3,100
- **Reputation / average daily net:** 70 of 100 / $1,800
- **Opportunity and story hook:** Keeper deliveries pass through the rain grotto

### B184. Sandbar Skillet

- **Location:** Haulover (D03)
- **Exterior:** Beached ferry with a striped sunshade
- **Interior:** Passenger benches, open griddle, wheelhouse table for two
- **Opening hours:** 08:00-20:00
- **Employees:** Hettie Sands, Paulo Reis
- **Merchandise, services and prices:** Fish tacos $14; fruit plate $9; iced tea $3
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $720 / $900
- **Reputation / average daily net:** 86 of 100 / $880
- **Opportunity and story hook:** High tide lifts one end and unlocks the bilge store

### B187. Miner's Ladle

- **Location:** Mount Kalaga (D18)
- **Exterior:** Stone hut wrapped around a chimney
- **Interior:** One long table, boot-drying wall, sleeping alcove
- **Opening hours:** 11:00-21:00
- **Employees:** Ola Brandt, Seth Ransom
- **Merchandise, services and prices:** Elk-style mushroom stew $16; trout $21; cider $7
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $540 / $800
- **Reputation / average daily net:** 89 of 100 / $690
- **Opportunity and story hook:** Drying boots reveal who has crossed the quarry

## Cafés

- **Shared services:** Coffee, pastry, laptop seating
- **Customer routine:** Queue 07:00-09:30, long stays after 11:00
- **Economic persistence:** Milk and bean price updates weekly

### B033. Common Ground

- **Location:** Wynwood (D09)
- **Exterior:** Brick front with three mismatched doors
- **Interior:** Long roasting table, train seats, courtyard
- **Opening hours:** 07:00-19:00
- **Employees:** Lou Paxton, Emi Ross
- **Merchandise, services and prices:** Flat white $6; almond bun $5; beans $18
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $560 / $700
- **Reputation / average daily net:** 76 of 100 / $690
- **Opportunity and story hook:** Freelancers leave laptops during alarm drills

### B034. The Reading Tide

- **Location:** Marlin Shoals (D32)
- **Exterior:** Old lighthouse supply shed
- **Interior:** Book ladders, wave-view stools, sleeping cat
- **Opening hours:** 06:30-18:00
- **Employees:** Noel Hart, Finn Osei
- **Merchandise, services and prices:** Coffee $4; soup $9; used book $6
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $330 / $250
- **Reputation / average daily net:** 90 of 100 / $410
- **Opportunity and story hook:** Tide table inside book seven opens a floor safe

### B035. Courthouse Grounds

- **Location:** Downtown (D05)
- **Exterior:** Bronze kiosk beside columns
- **Interior:** Standing rail, document printer, two hidden stools
- **Opening hours:** 06:00-17:00
- **Employees:** Tilda Roe, Dev Patel
- **Merchandise, services and prices:** Espresso $4; bagel $7; printing $1
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $700 / $500
- **Reputation / average daily net:** 66 of 100 / $980
- **Opportunity and story hook:** Lawyers discuss dates at 07:40

### B036. Prop Wash

- **Location:** Opal Ridge (D33)
- **Exterior:** Hangar door at the airstrip
- **Interior:** Wing-shaped counter and radio scanner
- **Opening hours:** 05:00-16:00
- **Employees:** Beth Royce, Sandy Cole
- **Merchandise, services and prices:** Eggs $11; coffee $3; map $8
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $280 / $400
- **Reputation / average daily net:** 82 of 100 / $350
- **Opportunity and story hook:** Pilot weather reports extend forecast by 2 h

### B183. Echo Garden Café

- **Location:** Ancient Ruins of Tequa (D19)
- **Exterior:** Canvas roof tied to limestone posts
- **Interior:** Listening tables, cedar counter, shaded steps
- **Opening hours:** 08:30-17:30
- **Employees:** Noemi Avenda, Rob Leek
- **Merchandise, services and prices:** Tea $4; corn cake $6; soup $10
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $240 / $300
- **Reputation / average daily net:** 87 of 100 / $340
- **Opportunity and story hook:** The echo repeats guards' talk from the ball court

### B188. T-Minus Coffee

- **Location:** Cape Leonia Space Center (D27)
- **Exterior:** Capsule-shaped kiosk with a countdown clock
- **Interior:** Curved bench, mission headset wall, launch-window counter
- **Opening hours:** 05:00-19:00
- **Employees:** Pip Alder, Hana Brooks at 06:15
- **Merchandise, services and prices:** Coffee $5; orbital bun $6; patch $8
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $650 / $700
- **Reputation / average daily net:** 84 of 100 / $920
- **Opportunity and story hook:** Shift gossip exposes the next launch hold

## Diners

- **Shared services:** All-day breakfast, counter, booths
- **Customer routine:** Shift workers at 05:00 and 23:00
- **Economic persistence:** Low margin; certificate grade changes traffic

### B037. Halfway Halo

- **Location:** Cypress Junction (D31)
- **Exterior:** Chrome box under a ring of light
- **Interior:** Counter ring, trucker showers, map ceiling
- **Opening hours:** 24 h
- **Employees:** Darla Finch, Mo Bek
- **Merchandise, services and prices:** Blue-plate meal $14; pie $6; shower $9
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,100 / $1,900
- **Reputation / average daily net:** 68 of 100 / $1,600
- **Opportunity and story hook:** Expired certificate and truck route gossip

### B038. Pastel Plate

- **Location:** Ocean Beach (D01)
- **Exterior:** Rounded pink tile and turquoise fins
- **Interior:** Horseshoe counter, jukebox booths, roof stair
- **Opening hours:** 06:00-02:00
- **Employees:** Gina Bloom, Eddie Cruz
- **Merchandise, services and prices:** Pancakes $12; melt $14; milkshake $8
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,250 / $2,100
- **Reputation / average daily net:** 73 of 100 / $1,500
- **Opportunity and story hook:** Jukebox song order reveals office code

### B039. Company Spoon

- **Location:** Ambrosia (D17)
- **Exterior:** Steam-stained brick by the refinery
- **Interior:** Two shift lines and whistle clock
- **Opening hours:** 04:30-18:30
- **Employees:** Patsy Gore, Luther May
- **Merchandise, services and prices:** Grits $6; meatloaf $10; lunch pail $8
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $480 / $600
- **Reputation / average daily net:** 85 of 100 / $430
- **Opportunity and story hook:** Strike state changes menu and guards

### B040. Coin Return

- **Location:** Little Havana (D07)
- **Exterior:** Former laundry with washing-machine windows
- **Interior:** Dryer drums hold table lamps, booths in rows
- **Opening hours:** 07:00-00:00
- **Employees:** Irene Fox, Jaime Paz
- **Merchandise, services and prices:** Burger $13; fries $5; egg cream $6
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $620 / $900
- **Reputation / average daily net:** 72 of 100 / $650
- **Opportunity and story hook:** Hidden change slots contain coin collectibles

### B179. Count Time Canteen

- **Location:** Leonia State Prison (D22)
- **Exterior:** Flat brick room outside the prison gate
- **Interior:** Numbered tables, toy-free waiting corner, voucher window
- **Opening hours:** 06:00-18:00
- **Employees:** Edwina Shaw, Lou Kemp
- **Merchandise, services and prices:** Stew $9; coffee $2; phone voucher $10
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $380 / $600
- **Reputation / average daily net:** 79 of 100 / $310
- **Protected status:** Unrobbable: prison perimeter officers respond in 10 s

### B182. Rim Light Diner

- **Location:** Meteorite Craters (D20)
- **Exterior:** Red-lamp caravan joined to a stone room
- **Interior:** Eight booths facing the crater and a star-chart ceiling
- **Opening hours:** 15:00-06:00
- **Employees:** Marta Quill, Elias Monk if safe
- **Merchandise, services and prices:** Chilli $11; cocoa $5; pie $7
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $300 / $420
- **Reputation / average daily net:** 90 of 100 / $390
- **Opportunity and story hook:** White torches anger guests and end service

### B185. Dyke Kettle

- **Location:** Lake Tamsin (D30)
- **Exterior:** Pump house with a giant copper kettle
- **Interior:** Circular counter around old valve wheels
- **Opening hours:** 04:00-15:00
- **Employees:** Bess Tully, Ira Lake
- **Merchandise, services and prices:** Bass plate $13; biscuits $6; coffee $2
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $310 / $450
- **Reputation / average daily net:** 88 of 100 / $360
- **Opportunity and story hook:** Inspectors discuss gate orders at 10:30

## Fast-food restaurants

- **Shared services:** Counter, drive-through
- **Customer routine:** Visits of 11 min; car queue up to 9
- **Economic persistence:** Volume-led; student spending peaks Friday

### B041. Cluck Meridian

- **Location:** Downtown (D05)
- **Exterior:** Yellow chicken wearing tiny glasses
- **Interior:** Glass kitchen, eight kiosks, astronomy play corner
- **Opening hours:** 09:00-02:00
- **Employees:** Manny Orr, Sue Ball
- **Merchandise, services and prices:** Orbit box $11; moon fries $4; shake $5
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,500 / $1,800
- **Reputation / average daily net:** 54 of 100 / $2,100
- **Opportunity and story hook:** Kiosk outage opens a manual cash register

### B042. Bao Boardwalk

- **Location:** Ocean Beach (D01)
- **Exterior:** Red window behind a surfboard queue
- **Interior:** Two-window kitchen and wall steamer
- **Opening hours:** 10:00-03:00
- **Employees:** Mei Fong, Cal Ruiz
- **Merchandise, services and prices:** Pork bun $6; tofu bun $5; iced tea $3
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $680 / $600
- **Reputation / average daily net:** 81 of 100 / $890
- **Opportunity and story hook:** Steam blocks alley camera every nine minutes

### B043. Sir Loin's Moat

- **Location:** Marvelwake Theme Park (D25)
- **Exterior:** Plastic castle with a real drawbridge
- **Interior:** Order gatehouse and round tables
- **Opening hours:** 10:00-22:00
- **Employees:** Knight-manager Hal Buss, Pia Lind
- **Merchandise, services and prices:** Dragon burger $16; royal soda $7; crown $9
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $2,900 / $4,800
- **Reputation / average daily net:** 47 of 100 / $3,300
- **Opportunity and story hook:** Drawbridge traps the loud exit unless lowered

### B044. Taco Orbitador

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Metal shell spinning on the roof
- **Interior:** Self-order rings around a tortilla press
- **Opening hours:** 10:00-01:00
- **Employees:** Chuy Lara, Ana Wells
- **Merchandise, services and prices:** Taco $4; elote $5; horchata $4
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $840 / $1,100
- **Reputation / average daily net:** 75 of 100 / $1,150
- **Opportunity and story hook:** Roof motor failure is a comic repair job

### B181. Pit Lane Grill

- **Location:** Vibe Speedway (D26)
- **Exterior:** Stack of tyres painted as a burger
- **Interior:** Order at pit boxes, eat beside a retired race car
- **Opening hours:** Race days 08:00-23:00; otherwise 11:00-19:00
- **Employees:** Buck Harlan, Dee Osman
- **Merchandise, services and prices:** Slick burger $13; chilli cup $7; cola $4
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,900 / $2,600
- **Reputation / average daily net:** 66 of 100 / $1,500
- **Opportunity and story hook:** Headset orders cover the count-room radio

### B186. Commissary Nine

- **Location:** Fort Calder Military Base (D23)
- **Exterior:** Low hangar annex with nine painted stars
- **Interior:** Tray line, letters table, airshow mural
- **Opening hours:** 06:00-20:00
- **Employees:** Cpl. Jen Osborn, Ray Fitch
- **Merchandise, services and prices:** Tray meal $8; shake $4; postcard $1
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $900 / $0
- **Reputation / average daily net:** 75 of 100 / $700
- **Protected status:** Unrobbable: inside military checkpoint

## Cuban cafés

- **Shared services:** Window coffee, plates, cigars where licensed
- **Customer routine:** Ventanita regulars share cups 06:00-10:00
- **Economic persistence:** Loyalty protects sales during a slump

### B045. Café Medianoche

- **Location:** Little Havana (D07)
- **Exterior:** Blue shutters and a brass window
- **Interior:** Checkerboard floor, press counter, mezzanine office
- **Opening hours:** 06:00-00:00
- **Employees:** Marisol Varela after purchase, Ernesto Gil
- **Merchandise, services and prices:** Medianoche $11; cortadito $3; flan $6
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $720 / $1,500
- **Reputation / average daily net:** 82 of 100 / $880
- **Opportunity and story hook:** Purchasable front; honest records lower scrutiny

### B046. La Ventanita Azul

- **Location:** North Vibe (D02)
- **Exterior:** Tiny blue window in a motel wall
- **Interior:** One-person kitchen behind twelve photographs
- **Opening hours:** 05:30-15:00
- **Employees:** Celia Prado, Nelson Mir
- **Merchandise, services and prices:** Cafecito $2; croqueta $2; toast $4
- **Security:** Tier 0. None needed
- **Register / safe:** $260 / $0
- **Reputation / average daily net:** 92 of 100 / $390
- **Protected status:** Unrobbable: safe community window protected by loyalty rule

### B047. Abuela's Clock

- **Location:** Overtown (D10)
- **Exterior:** Stopped clock over carved doors
- **Interior:** Round family table and pastry carousel
- **Opening hours:** 06:30-20:00
- **Employees:** Dolores Cid, Leo Banks
- **Merchandise, services and prices:** Lechón plate $16; guava pastry $3; café $3
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $540 / $800
- **Reputation / average daily net:** 91 of 100 / $640
- **Opportunity and story hook:** The stopped time is a safe hint, 04:18

### B048. Café Contrabajo

- **Location:** Wynwood (D09)
- **Exterior:** Double-bass sign and murals
- **Interior:** Tiny stage, espresso bar, cigar patio
- **Opening hours:** 16:00-02:00
- **Employees:** Ibrahim Luz, Rosa Kent
- **Merchandise, services and prices:** Picadillo $17; coffee $4; set ticket $12
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,100 / $1,800
- **Reputation / average daily net:** 86 of 100 / $1,400
- **Opportunity and story hook:** Bass case opens a tunnel during guild jobs

## Nightclubs

- **Shared services:** Entry, tables, dancing, performance
- **Customer routine:** 18+; queue, search, bar, dance floor, exit wave 03:00
- **Economic persistence:** Door policy and headliner drive income

### B049. Club Perihelion

- **Location:** Vice Point (D04)
- **Exterior:** Copper crescent and a black staircase
- **Interior:** Orbiting dance floor, suspended DJ, VIP eclipse terrace
- **Opening hours:** 22:00-05:00 Wed-Sun
- **Employees:** Bianca Thorne, DJ Osei Vale
- **Merchandise, services and prices:** Entry $80; table $1800; sparkling set $420
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $8,200 / $64,000
- **Reputation / average daily net:** 84 of 100 / $15,500
- **Opportunity and story hook:** Camera ban and status-based staff memory

### B050. Azure Room

- **Location:** Vice Point (D04)
- **Exterior:** Blue glass over the jetty
- **Interior:** Water-lit floor, mirrored office, pontoon exit
- **Opening hours:** 21:00-04:00
- **Employees:** Gio Hart, Nia Bell
- **Merchandise, services and prices:** Entry $45; cocktail $19; table $750
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $5,200 / $28,000
- **Reputation / average daily net:** 61 of 100 / $8,800
- **Opportunity and story hook:** Pontoon tide controls the rear chase route

### B051. Subfloor Signal

- **Location:** Wynwood (D09)
- **Exterior:** Unmarked freight lift
- **Interior:** Three concrete chambers with moving light walls
- **Opening hours:** Fri-Sat 00:00-08:00
- **Employees:** Felix Osterberg, DJ Runa
- **Merchandise, services and prices:** Entry $25; water $0; mixer $12
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $3,100 / $4,200
- **Reputation / average daily net:** 78 of 100 / $4,100
- **Opportunity and story hook:** Underground rave changes address after two raids

### B052. The Ninth Curtain

- **Location:** The Islands (D11)
- **Exterior:** Theatre door inside a hedge
- **Interior:** Eight velvet rooms and a moving ninth wall
- **Opening hours:** Members 21:00-04:00
- **Employees:** Vesper Shaw, Milo Grant
- **Merchandise, services and prices:** Membership $12000; cocktail $42; private table $3500
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $1,200 / $0
- **Reputation / average daily net:** 90 of 100 / $17,600
- **Protected status:** Unrobbable: cashless private VIP club under treaty

### B053. Palm Motorhead

- **Location:** Ocean Beach (D01)
- **Exterior:** Pastel cinema marquee with dancing palms
- **Interior:** Former auditorium, balcony bar, open roof
- **Opening hours:** 20:00-05:00
- **Employees:** Rae Mendoza, DJ Kilo
- **Merchandise, services and prices:** Entry $30; mojito $16; locker $5
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $4,600 / $15,500
- **Reputation / average daily net:** 67 of 100 / $7,200
- **Opportunity and story hook:** Projection booth route follows music beats

## Bars

- **Shared services:** Drinks, games, music
- **Customer routine:** 18+; regular seats remembered; peak 22:00
- **Economic persistence:** Incidents reduce sales for 5 days

### B054. The Roost

- **Location:** Port Gellhorn (D16)
- **Exterior:** Corrugated cannery with parked cruisers
- **Interior:** Conveyor bar, bike lift, memorial chain wall
- **Opening hours:** 15:00-04:00
- **Employees:** Lourdes Pike, Jonah Stroud
- **Merchandise, services and prices:** Beer $4; whiskey $7; ribs $15
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,700 / $6,200
- **Reputation / average daily net:** 60 of 100 / $1,800
- **Opportunity and story hook:** Biker bar respects seating by club rank

### B055. Last Good Idea

- **Location:** Overtown (D10)
- **Exterior:** Half-lit sign above a barred window
- **Interior:** Uneven pool table, seven stools, old telephone
- **Opening hours:** 12:00-03:00
- **Employees:** Ray Oduya, Bernie Holt
- **Merchandise, services and prices:** Draft $5; pickle $1; pool $2
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $600 / $1,100
- **Reputation / average daily net:** 75 of 100 / $720
- **Opportunity and story hook:** Telephone receives one anonymous contract nightly

### B056. Tiki Mercy

- **Location:** The Keys (D15)
- **Exterior:** Thatched raft with coloured floats
- **Interior:** Four linked decks and a rain curtain
- **Opening hours:** 11:00-02:00
- **Employees:** Yusra Haddam on Mondays, Buck Teal
- **Merchandise, services and prices:** Mercy bowl $24; fish bites $13; mocktail $8
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $1,050 / $1,600
- **Reputation / average daily net:** 84 of 100 / $1,450
- **Opportunity and story hook:** High swell unhooks one deck

### B057. Cloud Ledger

- **Location:** Brickell (D06)
- **Exterior:** Private lift to level 48
- **Interior:** Rooftop lounge, moon garden, glass edge
- **Opening hours:** 18:00-02:00
- **Employees:** Mila Crane, Dev Holland
- **Merchandise, services and prices:** Martini $26; olives $14; terrace $300
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $2,900 / $14,000
- **Reputation / average daily net:** 77 of 100 / $5,900
- **Opportunity and story hook:** Wind above 45 km/h closes the edge

### B058. Quarry Tap

- **Location:** Mount Kalaga (D18)
- **Exterior:** Timber porch overlooking floodlit rock
- **Interior:** Stone bar built around an ore cart
- **Opening hours:** 16:00-00:00
- **Employees:** Edda Holm, Pike Ransom
- **Merchandise, services and prices:** Cider $7; stew $14; pretzel $6
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $520 / $700
- **Reputation / average daily net:** 73 of 100 / $560
- **Opportunity and story hook:** Harrow guards drink here when off duty

## Strip venues

- **Shared services:** Stage shows, table drinks, paid consent-based booths
- **Customer routine:** 18+; host seating, stage viewing, tipping; cameras banned
- **Economic persistence:** Income split 60 performers, 40 house unless policy changes

### B059. Velvet Meridian

- **Location:** Downtown (D05)
- **Exterior:** Purple wave light above a discreet door
- **Interior:** Crescent stage, salon seating, eight private booths
- **Opening hours:** 20:00-05:00
- **Employees:** Valentina Cruz, Joel Amsler
- **Merchandise, services and prices:** Entry $35; drink $18; private dance $120
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $6,100 / $33,000
- **Reputation / average daily net:** 64 of 100 / $7,800
- **Opportunity and story hook:** Bikini and stage-costume venue; strict staff consent signal

### B060. Golden Hourglass

- **Location:** Vice Point (D04)
- **Exterior:** Brass hourglass turning every hour
- **Interior:** Two sand-gold stages and viewing gallery
- **Opening hours:** 21:00-05:00
- **Employees:** Aria Fontaine, host Cole Banks
- **Merchandise, services and prices:** Entry $60; table $500; dance reservation $240
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $7,400 / $51,000
- **Reputation / average daily net:** 73 of 100 / $11,200
- **Opportunity and story hook:** Topless-licensed venue; screens prevent exterior view

### B061. Cinder Garden

- **Location:** International Airport (D13)
- **Exterior:** Low black building behind bamboo
- **Interior:** Garden stage, smoke-free booths, taxi lounge
- **Opening hours:** 19:00-06:00
- **Employees:** Noelle Ember, manager Yuri Bell
- **Merchandise, services and prices:** Entry $25; drink $13; dance $90
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $4,900 / $22,000
- **Reputation / average daily net:** 59 of 100 / $5,400
- **Opportunity and story hook:** Nude-entertainment licence; no alcohol beyond the garden line

### B062. Pelican Rose

- **Location:** Port Gellhorn (D16)
- **Exterior:** Faded rose on a former motor lodge
- **Interior:** Horseshoe stage, jukebox dances, trucker supper
- **Opening hours:** 18:00-03:00
- **Employees:** Daisy Marr, bouncer Tom Voss
- **Merchandise, services and prices:** Entry $10; beer $6; dance $50
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,900 / $6,900
- **Reputation / average daily net:** 56 of 100 / $1,700
- **Opportunity and story hook:** Clubwear venue; F02 debt affects ownership

## Hotels

- **Shared services:** Rooms, laundry, concierge, parking
- **Customer routine:** Arrivals 15:00, departures 11:00, lobby waits
- **Economic persistence:** Occupancy follows tourism and storms

### B063. Halcyon Bay

- **Location:** Vice Point (D04)
- **Exterior:** Curved white tower with bronze balconies
- **Interior:** Atrium boats, grand desk, laundry ring, 31 floors
- **Opening hours:** 24 h
- **Employees:** Orrin Tate, Paula Renn
- **Merchandise, services and prices:** Room $420; suite $1800; spa $180
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $3,900 / $44,000
- **Reputation / average daily net:** 80 of 100 / $13,200
- **Opportunity and story hook:** Identity clues allow access without violence

### B064. Marlow Hotel

- **Location:** Ocean Beach (D01)
- **Exterior:** Peach deco towers and flickering fins
- **Interior:** Terrazzo lobby, service cage, speakeasy stair
- **Opening hours:** 24 h
- **Employees:** Vera Monk, Luis Keene
- **Merchandise, services and prices:** Room $165; breakfast $18; locker $12
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,450 / $7,800
- **Reputation / average daily net:** 65 of 100 / $3,800
- **Opportunity and story hook:** Neon rhythm opens an old cellar

### B065. Solace Residence Hotel

- **Location:** Brickell (D06)
- **Exterior:** Two leaning glass blades
- **Interior:** Silent lobby, private lifts, water wall
- **Opening hours:** 24 h
- **Employees:** Rosalind Ames, Greg Chan
- **Merchandise, services and prices:** Suite $980; car $160; late dinner $75
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $2,700 / $39,000
- **Reputation / average daily net:** 76 of 100 / $11,800
- **Opportunity and story hook:** Listening room affects private conversations

### B066. Runway Pines

- **Location:** International Airport (D13)
- **Exterior:** Horseshoe block aligned with landing lights
- **Interior:** Crew stairs, flight-board lobby, soundproof pods
- **Opening hours:** 24 h
- **Employees:** Mavis Cole, Reza Kahn
- **Merchandise, services and prices:** Room $110; pod $38; shuttle $0
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,300 / $5,200
- **Reputation / average daily net:** 62 of 100 / $3,200
- **Opportunity and story hook:** Crew laundry provides airport disguises

### B178. Moon Pool Suites

- **Location:** Cape Leonia Space Center (D27)
- **Exterior:** Two silver discs facing the launch pads
- **Interior:** Circular rooms, silent countdown pool, roof seats
- **Opening hours:** 24 h
- **Employees:** Astra Dean, Neil Baptiste
- **Merchandise, services and prices:** Room $240; launch view $520; dinner $36
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,900 / $9,800
- **Reputation / average daily net:** 79 of 100 / $3,900
- **Opportunity and story hook:** Launch nights alter prices, noise and sightlines

## Motels

- **Shared services:** Rooms by night, ice, parking
- **Customer routine:** Late arrivals, short talk at desk
- **Economic persistence:** Low prices rise 60 percent in evacuation

### B067. Sea Grape Motel

- **Location:** Ocean Beach (D01)
- **Exterior:** Purple sign, fourteen rooms, leaning grape tree
- **Interior:** U-shaped rooms and office with a dog gate
- **Opening hours:** 24 h desk 07:00-22:00
- **Employees:** Walt Prosser, Biscuit the dog
- **Merchandise, services and prices:** Room $62; ice $1; weekly $360
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $310 / $700
- **Reputation / average daily net:** 88 of 100 / $240
- **Protected status:** Unrobbable while a protagonist safehouse; burns in II12

### B068. Gulf Star

- **Location:** Port Gellhorn (D16)
- **Exterior:** Blue star missing one point
- **Interior:** Two rows around an empty shell-shaped pool
- **Opening hours:** 24 h
- **Employees:** Nell Drum, Al Sorn
- **Merchandise, services and prices:** Room $44; key deposit $10; map $2
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $360 / $500
- **Reputation / average daily net:** 49 of 100 / $310
- **Opportunity and story hook:** Expired sign reveals which rooms are occupied

### B069. Cloverleaf Court

- **Location:** Cypress Junction (D31)
- **Exterior:** Abandoned-looking motel trapped by ramps
- **Interior:** Six live rooms, nineteen sealed rooms, laundry office
- **Opening hours:** 18:00-10:00
- **Employees:** Gwen Sable, Otis Roe
- **Merchandise, services and prices:** Room $38; truck berth $15; coffee $1
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $280 / $1,600
- **Reputation / average daily net:** 43 of 100 / $210
- **Opportunity and story hook:** False vacancy hides a chop-shop entrance

### B070. Heron Rest

- **Location:** Grassrivers (D14)
- **Exterior:** Stilt cabins with heron silhouettes
- **Interior:** Boat check-in desk, mosquito porches, radio shelf
- **Opening hours:** 06:00-22:00
- **Employees:** Alba Crane, Moss Dean
- **Merchandise, services and prices:** Cabin $75; boat tie $8; coil $3
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $250 / $300
- **Reputation / average daily net:** 86 of 100 / $340
- **Opportunity and story hook:** Flood warning code uses heron lamps

## Gyms

- **Shared services:** Training, classes, lockers
- **Customer routine:** Peaks 06:00 and 18:00; members keep routines
- **Economic persistence:** Monthly memberships smooth income

### B071. Eastbell Boxing

- **Location:** Overtown (D10)
- **Exterior:** Brick arch and brass bell
- **Interior:** Two rings, bag alley, homework room above
- **Opening hours:** 05:30-22:00
- **Employees:** Renata Odom, Coach Emil Reed
- **Merchandise, services and prices:** Day $8; month $45; wraps $12
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $320 / $250
- **Reputation / average daily net:** 89 of 100 / $390
- **Opportunity and story hook:** Bell rhythm hides the cash-box code

### B072. Atlas on the Sand

- **Location:** Ocean Beach (D01)
- **Exterior:** Open steel frame on the beach
- **Interior:** Coral weights, salt mirrors, outdoor showers
- **Opening hours:** 06:00-20:00
- **Employees:** Bo Lin, Suri Allen
- **Merchandise, services and prices:** Day $12; month $70; rinse $2
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $290 / $0
- **Reputation / average daily net:** 72 of 100 / $460
- **Opportunity and story hook:** Public view raises witness reporting

### B073. Stratos Health

- **Location:** Brickell (D06)
- **Exterior:** Floor-lit cylinder on level 21
- **Interior:** Oxygen lounge, suspended track, silent spa
- **Opening hours:** 05:00-23:00
- **Employees:** Iris Colt, Dr. Noah Venn
- **Merchandise, services and prices:** Day $55; month $310; test $140
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $1,600 / $8,000
- **Reputation / average daily net:** 78 of 100 / $3,900
- **Opportunity and story hook:** Executives leave access bands in the plunge room

### B074. Company Iron

- **Location:** Fort Calder Military Base (D23)
- **Exterior:** Block shed with stencilled mottos
- **Interior:** Rope tower, heavy yard, sand pit
- **Opening hours:** 05:00-21:00
- **Employees:** Sgt. Ida Voss, Pete Mann
- **Merchandise, services and prices:** Service pass $0; visitor $15; shirt $20
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $100 / $0
- **Reputation / average daily net:** 71 of 100 / $180
- **Protected status:** Unrobbable: military policing and no meaningful cash

## Supermarkets

- **Shared services:** Groceries, pharmacy shelf, delivery
- **Customer routine:** Lists of 4-18 items, trolley lanes, queue choice
- **Economic persistence:** Port closure raises prices 3-9 percent

### B075. FreshPort Market

- **Location:** Port Vibe (D12)
- **Exterior:** Blue cargo doors and fruit mural
- **Interior:** Crate aisles, live price board, freezing hall
- **Opening hours:** 06:00-23:00
- **Employees:** Dina Moss, Koji Ames
- **Merchandise, services and prices:** Groceries basket $48; snapper $17; rice $8
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $3,400 / $7,600
- **Reputation / average daily net:** 70 of 100 / $2,700
- **Opportunity and story hook:** Port shutdown visibly empties aisle three

### B076. Sunhat Foods

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Giant straw hat over parking lot
- **Interior:** Twelve aisles, bakery island, pharmacy corner
- **Opening hours:** 06:00-00:00
- **Employees:** Carl Penn, Amira Jay
- **Merchandise, services and prices:** Family basket $72; cake $24; milk $4
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $4,200 / $9,200
- **Reputation / average daily net:** 67 of 100 / $3,500
- **Opportunity and story hook:** Hat ventilation offers a stealth roof drop

### B077. Little River Produce

- **Location:** Little Haiti (D08)
- **Exterior:** Painted market arches
- **Interior:** Produce boats, spice wall, communal scale
- **Opening hours:** 07:00-20:00
- **Employees:** Nadine Saint-Vil, Joel Marc
- **Merchandise, services and prices:** Mango $2; pepper sauce $7; basket $31
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $1,100 / $1,300
- **Reputation / average daily net:** 94 of 100 / $1,250
- **Opportunity and story hook:** Fair prices build D08 loyalty

### B078. Cellar Eleven

- **Location:** Brickell (D06)
- **Exterior:** Bronze stairs beneath a tower
- **Interior:** Wine tunnels, cheese clock, private shoppers
- **Opening hours:** 08:00-22:00
- **Employees:** Pascal Noor, Vicky Lam
- **Merchandise, services and prices:** Cheese $26; wine $48; basket $180
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $3,900 / $16,500
- **Reputation / average daily net:** 76 of 100 / $4,200
- **Opportunity and story hook:** Delivery lift enters residential core

## Convenience stores

- **Shared services:** Snacks, drinks, phone credit, repairs kit
- **Customer routine:** Visits of 3 min; school and shift peaks
- **Economic persistence:** Robbery changes opening hours for 6 days

### B079. Blink Mart 7

- **Location:** Downtown (D05)
- **Exterior:** Eye-shaped light that truly blinks
- **Interior:** Triangle plan, coffee island, coin locker wall
- **Opening hours:** 24 h
- **Employees:** Hassan Ali, Greta Sun
- **Merchandise, services and prices:** Water $2; sandwich $7; umbrella $16
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $820 / $1,400
- **Reputation / average daily net:** 58 of 100 / $760
- **Opportunity and story hook:** Blink cycle leaves a camera gap of 1.8 s

### B080. Reefer Stop

- **Location:** The Keys (D15)
- **Exterior:** Shark swallowing a petrol sign
- **Interior:** Three aisles, bait freezer, message board
- **Opening hours:** 06:00-00:00
- **Employees:** Kai Moreno, Fran Dodd
- **Merchandise, services and prices:** Ice $4; bait $6; sunscreen $13
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $560 / $700
- **Reputation / average daily net:** 74 of 100 / $540
- **Opportunity and story hook:** Boat messages show unattended docks

### B081. Mercy Mart

- **Location:** Overtown (D10)
- **Exterior:** Repaired window and community murals
- **Interior:** Glass counter, basement pantry, repair table
- **Opening hours:** 07:00-23:00
- **Employees:** Mr. Lee Adan, Wanda Orr
- **Merchandise, services and prices:** Bread $4; phone credit $20; soap $3
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $440 / $650
- **Reputation / average daily net:** 92 of 100 / $320
- **Opportunity and story hook:** Shoplifting harms resident trust immediately

### B082. Cane Corner

- **Location:** Ambrosia (D17)
- **Exterior:** Porch shop with a dented scale
- **Interior:** Two rooms, sweets jars, fuel ledger
- **Opening hours:** 05:00-20:00
- **Employees:** Hattie Moon, Earl Weir
- **Merchandise, services and prices:** Lunch $7; gloves $9; soda $2
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $310 / $420
- **Reputation / average daily net:** 83 of 100 / $260
- **Opportunity and story hook:** Fuel ledger reveals tanker visits

## Electronics shops

- **Shared services:** Phones, scanner, cameras, repair
- **Customer routine:** Demo table use, 24 percent buy
- **Economic persistence:** New models every 60 game days

### B083. Violet Logic

- **Location:** Wynwood (D09)
- **Exterior:** Pixel wall responding to phones
- **Interior:** Test cages, repair amphitheatre, projector ceiling
- **Opening hours:** 11:00-21:00
- **Employees:** Felix's cousin Otto Lin, Jo Park
- **Merchandise, services and prices:** Phone $780; earbuds $160; scanner chip $420
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $2,600 / $12,800
- **Reputation / average daily net:** 75 of 100 / $3,200
- **Opportunity and story hook:** Repair queue hides anonymous tasks

### B084. Loop & Lens

- **Location:** Downtown (D05)
- **Exterior:** Camera aperture doorway
- **Interior:** Lens library, darkroom, watch camera shelf
- **Opening hours:** 10:00-19:00
- **Employees:** Mireya Holt, Colin Tse
- **Merchandise, services and prices:** Camera $940; long lens $680; film $18
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,900 / $9,500
- **Reputation / average daily net:** 83 of 100 / $1,900
- **Opportunity and story hook:** Developed photos reveal concealed reflections

### B085. Mall of Static

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Old television stack
- **Interior:** Family demo room, game hill, returns cage
- **Opening hours:** 10:00-21:00
- **Employees:** Trent Bow, Asha Li
- **Merchandise, services and prices:** Television $620; game box $430; cable $15
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $2,100 / $5,400
- **Reputation / average daily net:** 53 of 100 / $2,200
- **Opportunity and story hook:** Returned laptops contain side-quest messages

### B086. Island Signal

- **Location:** The Keys (D15)
- **Exterior:** Radio mast on a pink cottage
- **Interior:** Marine radio wall, dry box room, workbench
- **Opening hours:** 08:00-17:00
- **Employees:** Skip Lange, Isla Moor
- **Merchandise, services and prices:** Marine radio $260; locator $340; dry phone case $42
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $680 / $2,100
- **Reputation / average daily net:** 85 of 100 / $690
- **Opportunity and story hook:** Radio bench decodes night boat chatter

## Motorcycle dealerships

- **Shared services:** Sales, test ride, service
- **Customer routine:** Saturday browsers and club visits
- **Economic persistence:** Used stock mirrors stolen-bike market

### B087. Pearl Two-Wheel

- **Location:** North Vibe (D02)
- **Exterior:** Tilted white cylinder
- **Interior:** Spiral display and dyno drum
- **Opening hours:** 10:00-20:00
- **Employees:** Tomasin's aunt Eva Holt, Kenji Arlo
- **Merchandise, services and prices:** Hayate 6 $18900; helmet $310; service $140
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $3,100 / $14,500
- **Reputation / average daily net:** 80 of 100 / $3,500
- **Opportunity and story hook:** Test licence links to street-race reputation

### B088. Rust & Sermon

- **Location:** Port Gellhorn (D16)
- **Exterior:** Church-shaped tin hall
- **Interior:** Cruisers as pews, parts organ, engine pulpit
- **Opening hours:** 11:00-19:00
- **Employees:** Lourdes Pike, Padre Vic Orme
- **Merchandise, services and prices:** Preacher $22600; used cruiser $6900; bars $280
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $2,200 / $8,300
- **Reputation / average daily net:** 66 of 100 / $1,800
- **Opportunity and story hook:** Pelicans mark stolen frames in the baptistery

### B089. Mudmother Cycles

- **Location:** Homeland Flats (D29)
- **Exterior:** Dirt mound over a barn roof
- **Interior:** Indoor pump track and wash bays
- **Opening hours:** 08:00-18:00
- **Employees:** Shay Boone, Cam Vale
- **Merchandise, services and prices:** Goat 250 $7400; boots $180; tune $95
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $950 / $3,700
- **Reputation / average daily net:** 78 of 100 / $980
- **Opportunity and story hook:** Test course unlocks off-road rating

### B090. Silent Spokes

- **Location:** Wynwood (D09)
- **Exterior:** Matte green tunnel
- **Interior:** Battery wall, turning floor, simulator ring
- **Opening hours:** 10:00-20:00
- **Employees:** Ravi Sorrell, Hanne Fox
- **Merchandise, services and prices:** Zip $9800; Arc $32400; charger $620
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $2,400 / $11,200
- **Reputation / average daily net:** 73 of 100 / $2,400
- **Opportunity and story hook:** Battery locks count as tier-2 tracker

## Car dealerships

- **Shared services:** Sales, finance, trade-in, test drive
- **Customer routine:** Two visits before purchase
- **Economic persistence:** Player race wins raise the maker's demand

### B091. Aurelio Leonia

- **Location:** Vice Point (D04)
- **Exterior:** Red ramp through a glass villa
- **Interior:** Four cars on staged roads, leather library
- **Opening hours:** 10:00-19:00
- **Employees:** Livia Moretti, Sean Park
- **Merchandise, services and prices:** Corsa V12 $318000; Altezza $168000; tour $0
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $2,900 / $46,000
- **Reputation / average daily net:** 86 of 100 / $18,400
- **Opportunity and story hook:** Keys rotate in unmarked velvet boxes

### B092. Honest Hal's

- **Location:** Cypress Junction (D31)
- **Exterior:** Giant inflatable thumb
- **Interior:** Dirt lot, trailer office, three hidden good cars
- **Opening hours:** 09:00-20:00
- **Employees:** Hal Pickett, Loretta May
- **Merchandise, services and prices:** Used Dart $8200; Mule $17800; warranty $600
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $2,600 / $7,800
- **Reputation / average daily net:** 34 of 100 / $1,900
- **Opportunity and story hook:** Inspection uncovers odometer and flood fraud

### B093. Volt Common

- **Location:** Brickell (D06)
- **Exterior:** Transparent battery tower
- **Interior:** Quiet theatre, charging garden, configuration wall
- **Opening hours:** 10:00-21:00
- **Employees:** Nils Arden, Zoe Hart
- **Merchandise, services and prices:** Hush $41200; Haven $59500; home charger $900
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $2,100 / $18,000
- **Reputation / average daily net:** 77 of 100 / $6,200
- **Opportunity and story hook:** Remote unlock requires tower staff presence

### B094. Halloran Performance

- **Location:** North Vibe (D02)
- **Exterior:** Angular skylight showroom
- **Interior:** Sunken display, tuning bay, tyre balcony
- **Opening hours:** 10:00-19:00
- **Employees:** Piers Halloran, Tara Quill
- **Merchandise, services and prices:** Kaze R $68500; Talon $52600; tuning $1200
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $2,700 / $22,000
- **Reputation / average daily net:** 59 of 100 / $4,300
- **Opportunity and story hook:** Closed 10 days by the loud I03 branch

### B177. Coyote Civic Motors

- **Location:** Opal Ridge (D33)
- **Exterior:** Barn painted as a yawning coyote
- **Interior:** Honest-vehicle row, stove office, back gravel test loop
- **Opening hours:** 09:00-17:00
- **Employees:** Farah Lane, Tim Ross
- **Merchandise, services and prices:** Used Homestead $16200; Badlander $48800; inspection $0
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $870 / $2,900
- **Reputation / average daily net:** 94 of 100 / $990
- **Opportunity and story hook:** Repair history is truthful, which improves used value

## Boat dealerships

- **Shared services:** Sales, rigging, sea trial
- **Customer routine:** Weekend families, weekday captains
- **Economic persistence:** Hurricane season cuts prices 12 percent

### B095. Longtail Marine

- **Location:** Haulover (D03)
- **Exterior:** Hull-shaped timber hall
- **Interior:** Suspended boats, engine pit, tidal test slip
- **Opening hours:** 08:00-18:00
- **Employees:** Yusra's friend Dana Rook, Bo Flint
- **Merchandise, services and prices:** Lancer $148000; Bayrunner $46500; propeller $620
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $3,300 / $21,000
- **Reputation / average daily net:** 82 of 100 / $4,700
- **Opportunity and story hook:** Tide allows a boat to leave by rear slip

### B096. Corvane Afloat

- **Location:** The Islands (D11)
- **Exterior:** Black mirror pavilion on pilings
- **Interior:** Scale salon, virtual bridge, tender ride
- **Opening hours:** By appointment
- **Employees:** Hugo's sister Ingrid Falkenrath, Paul Shin
- **Merchandise, services and prices:** Sovereign $6400000; design $25000; tour $0
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $0 / $0
- **Reputation / average daily net:** 91 of 100 / $24,000
- **Protected status:** Unrobbable: orders only, no yachts or cash on site

### B097. Old Tarp Boats

- **Location:** Port Gellhorn (D16)
- **Exterior:** Tarp city between palms
- **Interior:** Mud lanes, repair shed, bargaining porch
- **Opening hours:** 07:00-17:00
- **Employees:** Clive Finch, Mina Orr
- **Merchandise, services and prices:** Skiff $9100; used Bayrunner $26500; paddle $20
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $760 / $1,900
- **Reputation / average daily net:** 61 of 100 / $610
- **Opportunity and story hook:** Serial marks identify stolen hulls

### B098. Marsh Motion

- **Location:** Grassrivers (D14)
- **Exterior:** Two crossed propellers
- **Interior:** Airboat dock and wind cage
- **Opening hours:** 08:00-18:00
- **Employees:** Clement Dufresne, Ada Gill
- **Merchandise, services and prices:** Marsh Skimmer $38900; Night Heron $67200; ear guards $35
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $880 / $3,200
- **Reputation / average daily net:** 87 of 100 / $1,100
- **Opportunity and story hook:** Tests require trash collection en route

## Repair garages

- **Shared services:** Repair, tyres, tuning, tow
- **Customer routine:** Bookings plus breakdowns
- **Economic persistence:** Bad roads and storms raise demand

### B099. Pearl Garage

- **Location:** North Vibe (D02)
- **Exterior:** Pearl roller doors under a tachometer halo
- **Interior:** Eight bays, dyno trench, prayer wall for lost racers
- **Opening hours:** 10:00-04:00
- **Employees:** Kenji Arlo, Imelda Arlo
- **Merchandise, services and prices:** Repair from $80; stage 2 $8500; tow $120
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $2,900 / $18,500
- **Reputation / average daily net:** 85 of 100 / $4,600
- **Opportunity and story hook:** F08 tuning access grows by clean races

### B100. Mango Motor Works

- **Location:** Cutler Shade (D28)
- **Exterior:** Garage grown around a mango trunk
- **Interior:** Lift pits, fruit press, estate-car room
- **Opening hours:** 08:00-18:00
- **Employees:** Tess Banyan, Eli Moon
- **Merchandise, services and prices:** Classic service $260; tyre $90; juice $5
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $690 / $2,600
- **Reputation / average daily net:** 88 of 100 / $870
- **Opportunity and story hook:** Fallen fruit attracts witnesses and raccoons

### B101. Junction 24

- **Location:** Cypress Junction (D31)
- **Exterior:** Sawtooth shed with truck horns
- **Interior:** Drive-through heavy bays and tyre wall
- **Opening hours:** 24 h
- **Employees:** Mack Dillard, Rosa Imani
- **Merchandise, services and prices:** Truck repair $240; tyre $210; tow $180
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $2,100 / $7,100
- **Reputation / average daily net:** 70 of 100 / $1,900
- **Opportunity and story hook:** Night shift logs passing Aegis trucks

### B102. Rib Cage Customs

- **Location:** Wynwood (D09)
- **Exterior:** Steel ribs over bright cars
- **Interior:** Chassis gallery, pinstripe room, bass test booth
- **Opening hours:** 11:00-22:00
- **Employees:** Marlo Fisk, Hikari Dean
- **Merchandise, services and prices:** Widebody $6200; wrap $1800; sound $950
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $2,300 / $9,800
- **Reputation / average daily net:** 79 of 100 / $3,100
- **Opportunity and story hook:** Unusual paint raises vehicle recognition 12 percent

## Gas stations

- **Shared services:** Fuel, charging, air, wash, snacks
- **Customer routine:** Four-minute stops, commuter peaks
- **Economic persistence:** Pump price updates 06:00 and after port events

### B103. Palm & Pump

- **Location:** Ocean Beach (D01)
- **Exterior:** Neon palm holding a hose
- **Interior:** Glass kiosk, six pumps, photo wash tunnel
- **Opening hours:** 24 h
- **Employees:** Rico Mann, Val Shore
- **Merchandise, services and prices:** Fuel $1.09/L; wash $14; ice $4
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,400 / $2,400
- **Reputation / average daily net:** 57 of 100 / $1,600
- **Opportunity and story hook:** Wash tunnel lowers dirt recognition

### B104. Last Dry Gallon

- **Location:** Grassrivers (D14)
- **Exterior:** Raised pumps beneath an alligator sign
- **Interior:** Boat pump, levee shop, sandbag loft
- **Opening hours:** 05:00-23:00
- **Employees:** Wes Teal, Billie Dove
- **Merchandise, services and prices:** Fuel $1.24/L; bait $5; tow rope $38
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $650 / $1,100
- **Reputation / average daily net:** 80 of 100 / $720
- **Opportunity and story hook:** Flood tank gauge warns of convoy movement

### B105. Junction Volt

- **Location:** Cypress Junction (D31)
- **Exterior:** Blue wave canopy with driver garden
- **Interior:** Twelve chargers, massage chairs, quiet kiosk
- **Opening hours:** 24 h
- **Employees:** Uri Long, Safa Noor
- **Merchandise, services and prices:** Charge $0.34/kWh; coffee $4; nap pod $11
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,200 / $1,900
- **Reputation / average daily net:** 76 of 100 / $1,500
- **Opportunity and story hook:** Long charging stops create conversations

### B106. Coral Crown Fuel

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Chipped royal shell crown
- **Interior:** Four pumps, birthday supply aisle, garage hatch
- **Opening hours:** 05:30-00:00
- **Employees:** Prudence Hall, Kenny Ross
- **Merchandise, services and prices:** Fuel $1.12/L; balloons $6; oil $12
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $980 / $1,700
- **Reputation / average daily net:** 64 of 100 / $1,080
- **Opportunity and story hook:** Shell crown contains a disused camera

## Pharmacies

- **Shared services:** Medicine, first aid, advice
- **Customer routine:** Older residents in morning, emergencies at night
- **Economic persistence:** Heat and storms deplete first aid

### B107. Moonlight Pharmacy

- **Location:** North Vibe (D02)
- **Exterior:** Blue moon light beside the clinic
- **Interior:** Curved prescription wall, listening bench
- **Opening hours:** 24 h
- **Employees:** Dr. Mina Rahal, Felix Chu
- **Merchandise, services and prices:** First aid $28; rehydration $6; bandage $9
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,300 / $4,400
- **Reputation / average daily net:** 85 of 100 / $1,800
- **Opportunity and story hook:** Emergency stock refuses payment during disasters

### B108. Mapou Remedies

- **Location:** Little Haiti (D08)
- **Exterior:** Green doors beneath a painted tree
- **Interior:** Dispensary, herb history display, privacy room
- **Opening hours:** 08:00-20:00
- **Employees:** Dr. Evens Lazare, Camille Roche
- **Merchandise, services and prices:** Antiseptic $7; first aid $24; tea $5
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $640 / $1,200
- **Reputation / average daily net:** 96 of 100 / $870
- **Opportunity and story hook:** Named patients depend on daily stock

### B109. Resort Rx

- **Location:** Vice Point (D04)
- **Exterior:** White sail with a small cross
- **Interior:** Sun-care gallery, medical lift, consultation pod
- **Opening hours:** 08:00-23:00
- **Employees:** Lena Fox, Imran Shah
- **Merchandise, services and prices:** Sun gel $19; seasick pack $16; first aid $44
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,700 / $7,600
- **Reputation / average daily net:** 63 of 100 / $2,300
- **Opportunity and story hook:** Hotel deliveries contain room numbers

### B110. Company Care

- **Location:** Ambrosia (D17)
- **Exterior:** Refinery clinic side door
- **Interior:** Two shelves, burn unit, worker counter
- **Opening hours:** 06:00-18:00
- **Employees:** Nurse Alba Sharp, Gene Ott
- **Merchandise, services and prices:** Burn cream $15; inhaler $32; first aid $20
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $520 / $2,200
- **Reputation / average daily net:** 68 of 100 / $390
- **Opportunity and story hook:** Owner closes it if the III06 strike collapses

## Pawn shops

- **Shared services:** Loans, resale, small fence if trusted
- **Customer routine:** Payday repayments; collectors browse
- **Economic persistence:** Buys at 28-46 percent of value

### B111. Second Tide Pawn

- **Location:** Port Gellhorn (D16)
- **Exterior:** Three shells and a cracked balance
- **Interior:** Music wall, boat cage, silent monkey clock
- **Opening hours:** 09:00-20:00
- **Employees:** Barnaby Fitch, Lux Moreau
- **Merchandise, services and prices:** Used radio $30; Pocket Alibi $740; loan $50-5000
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $2,100 / $9,700
- **Reputation / average daily net:** 46 of 100 / $1,500
- **Opportunity and story hook:** Fence rate 35; stolen marks checked weekly

### B112. The Fair Exchange

- **Location:** Little Havana (D07)
- **Exterior:** Copper scales with equal bowls
- **Interior:** Domino counter and named shelves
- **Opening hours:** 10:00-18:00
- **Employees:** Emilia Fonte, Sol Rivera
- **Merchandise, services and prices:** Guitar $95; ring $180; storage locker $6
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,250 / $6,800
- **Reputation / average daily net:** 89 of 100 / $1,150
- **Opportunity and story hook:** F11 fence rate 46 for non-violent work

### B113. Quick Mercy Loans

- **Location:** Overtown (D10)
- **Exterior:** Yellow cage beside bus stop
- **Interior:** Two glass tunnels and hidden interest board
- **Opening hours:** 09:00-19:00
- **Employees:** Lyman Cross until I02, Dee Price
- **Merchandise, services and prices:** Phone $120; coat $40; loan $100
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,700 / $7,200
- **Reputation / average daily net:** 21 of 100 / $1,700
- **Opportunity and story hook:** Predatory notes can be returned to residents

### B114. Island Collateral

- **Location:** The Islands (D11)
- **Exterior:** Unmarked green gate
- **Interior:** Portrait room and velvet inspection lift
- **Opening hours:** By appointment
- **Employees:** Lucien Oyelaran, Greta Moss
- **Merchandise, services and prices:** Painting loan $50000; watch loan $8000; fee 9 percent
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $900 / $82,000
- **Reputation / average daily net:** 57 of 100 / $6,700
- **Opportunity and story hook:** High-end fence only through relationship

## Banks

- **Shared services:** Accounts, deposits, boxes, business service
- **Customer routine:** Salary queue on day 1 and 15
- **Economic persistence:** Confidence falls after robbery; cash limits change

### B115. Banco Alameda

- **Location:** Little Havana (D07)
- **Exterior:** Columned pale stone and painted ceiling
- **Interior:** Oval lobby, teller arcade, old vault under stained glass
- **Opening hours:** 09:00-17:00 Mon-Sat
- **Employees:** Arturo Pell, Carmen Rios
- **Merchandise, services and prices:** Transfer 0.5 percent; box $40/month; bond $1000
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $12,000 / $290,000
- **Reputation / average daily net:** 76 of 100 / $8,600
- **Opportunity and story hook:** Story vault with five entry plans

### B116. First Leonia Trust

- **Location:** Downtown (D05)
- **Exterior:** Granite tower and bronze eagles
- **Interior:** Marble cross plan, time-lock vault, gallery offices
- **Opening hours:** 09:00-17:00 Mon-Fri
- **Employees:** Ellen Voss, Martin Keel
- **Merchandise, services and prices:** Wire $25; box $90/month; account $0
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $16,000 / $420,000
- **Reputation / average daily net:** 71 of 100 / $14,200
- **Opportunity and story hook:** Time lock blocks loud access until 10:00

### B117. Harbour Workers Credit

- **Location:** Port Vibe (D12)
- **Exterior:** Two linked containers and an anchor
- **Interior:** Open desks, small vault, childcare window
- **Opening hours:** 07:00-16:00
- **Employees:** Mirela Danso, Ona Price
- **Merchandise, services and prices:** Account $0; loan 4 percent; cash cheque 1 percent
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $5,200 / $74,000
- **Reputation / average daily net:** 93 of 100 / $1,900
- **Opportunity and story hook:** Robbing wages reduces dock loyalty by 30

### B118. Meridian Private

- **Location:** Brickell (D06)
- **Exterior:** Door without a sign
- **Interior:** Four silent suites and a records vault
- **Opening hours:** Appointment 10:00-18:00
- **Employees:** Sabine Marlowe, Theo Ling
- **Merchandise, services and prices:** Minimum $1000000; fee 1.2 percent; art box $700
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $0 / $0
- **Reputation / average daily net:** 68 of 100 / $22,800
- **Protected status:** Unrobbable: paperless funds; targeted by story intrusion only

## ATMs

- **Shared services:** Withdrawal, deposit, balance
- **Customer routine:** Queues of 0-4 people; night use drops
- **Economic persistence:** Cash reserve refills on route; empty is possible

### B119. Neon Corner Cash

- **Location:** Ocean Beach (D01)
- **Exterior:** Cash machine in a flamingo mural
- **Interior:** Single alcove, mirrored roof, emergency button
- **Opening hours:** 24 h
- **Employees:** Remote technician Bo Hart
- **Merchandise, services and prices:** Withdrawal $3; limit $2500; deposit limit $5000
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $0 / $28,000
- **Reputation / average daily net:** 52 of 100 / $330
- **Opportunity and story hook:** Drunk users increase witness noise

### B120. Foundry Lane Cash

- **Location:** Wynwood (D09)
- **Exterior:** Machine built into a sculpted face
- **Interior:** Tiny art gallery vestibule
- **Opening hours:** 24 h
- **Employees:** Remote technician Ivy Dell
- **Merchandise, services and prices:** Withdrawal $2; limit $3000; deposit limit $4000
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $0 / $34,000
- **Reputation / average daily net:** 61 of 100 / $360
- **Opportunity and story hook:** Face eyes contain the camera

### B121. County Steps Cash

- **Location:** Downtown (D05)
- **Exterior:** Granite booth by courthouse
- **Interior:** Two machines behind bronze bars
- **Opening hours:** 06:00-00:00
- **Employees:** Remote technician Yann Reed
- **Merchandise, services and prices:** Withdrawal $0; limit $5000; deposit limit $10000
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $0 / $0
- **Reputation / average daily net:** 74 of 100 / $210
- **Protected status:** Unrobbable: continuous court police presence

### B122. Shoals Cash Hut

- **Location:** Marlin Shoals (D32)
- **Exterior:** Shingled hut like a lifeguard post
- **Interior:** One machine and tide notice board
- **Opening hours:** 24 h
- **Employees:** Remote technician Fern Cole
- **Merchandise, services and prices:** Withdrawal $3; limit $1200; deposit limit $1500
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $0 / $16,000
- **Reputation / average daily net:** 67 of 100 / $140
- **Opportunity and story hook:** Storm removes power and exposes maintenance door

## Storage facilities

- **Shared services:** Unit rental, truck loan
- **Customer routine:** Weekend moves and rare midnight visits
- **Economic persistence:** Auction of unpaid units every 14 days

### B123. Little Boxes

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Rows of doors in children's colours
- **Interior:** Three lanes and moving-truck court
- **Opening hours:** 06:00-22:00
- **Employees:** Connie Bell, Rob Yates
- **Merchandise, services and prices:** Small $65/month; large $190; van $45/day
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $480 / $2,800
- **Reputation / average daily net:** 63 of 100 / $960
- **Opportunity and story hook:** Unpaid unit auctions have authored stories

### B124. Cold Harbor Lockup

- **Location:** Port Vibe (D12)
- **Exterior:** Refrigerated container pyramid
- **Interior:** Iced corridors, freight lift, inspection cage
- **Opening hours:** 24 h
- **Employees:** Mirela's friend Hans Beck, Pru Dale
- **Merchandise, services and prices:** Cold unit $420/month; freight $160/day; coat $5
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $700 / $9,600
- **Reputation / average daily net:** 58 of 100 / $2,200
- **Opportunity and story hook:** Cold thickens stealth footprints

### B125. Old Mission Vaults

- **Location:** Cutler Shade (D28)
- **Exterior:** Coral walls and iron flower gate
- **Interior:** Vaulted stone cells, garden cart track
- **Opening hours:** 08:00-19:00
- **Employees:** Father Neil Orme, Sana Pike
- **Merchandise, services and prices:** Cell $110/month; archive $80; key $15
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $330 / $1,500
- **Reputation / average daily net:** 81 of 100 / $620
- **Opportunity and story hook:** Belmonte documents share one cell number

### B126. Junction U-Keep

- **Location:** Cypress Junction (D31)
- **Exterior:** Twelve silver sheds under highway noise
- **Interior:** Drive-through units and unofficial band room
- **Opening hours:** 24 h
- **Employees:** Cal Weeks, Demi Rao
- **Merchandise, services and prices:** Garage $240/month; truck $80/day; tape $7
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $620 / $3,700
- **Reputation / average daily net:** 54 of 100 / $1,300
- **Opportunity and story hook:** Pelican shipments use drummer schedules

## Real estate offices

- **Shared services:** Sales, rentals, viewings
- **Customer routine:** Appointments and open houses
- **Economic persistence:** Commission tied to real district prices

### B127. Tidehouse Realty

- **Location:** Vice Point (D04)
- **Exterior:** Miniature sand-coloured tower
- **Interior:** Scale coast table and private viewing cinema
- **Opening hours:** 09:00-18:00
- **Employees:** Helene Marsh, Bobby Lin
- **Merchandise, services and prices:** Deposit 5 percent; viewing $0; survey $900
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $600 / $11,000
- **Reputation / average daily net:** 69 of 100 / $6,100
- **Opportunity and story hook:** Storm-risk page is missing on Compact homes

### B128. Doorstep Louis

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Life-size cardboard family
- **Interior:** Model street, coffee kitchen, key wall
- **Opening hours:** 09:00-18:00
- **Employees:** Louis Grant, Penny Low
- **Merchandise, services and prices:** Rental fee $180; survey $400; house key $12
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $700 / $3,600
- **Reputation / average daily net:** 72 of 100 / $1,900
- **Opportunity and story hook:** Key wall supports the Bad Tenant contract

### B129. Commons Housing Desk

- **Location:** Overtown (D10)
- **Exterior:** Theatre foyer window
- **Interior:** Shared desks, legal aid table, home map
- **Opening hours:** 10:00-18:00
- **Employees:** Simone Achebe on Tuesdays, Ada Mills
- **Merchandise, services and prices:** Cooperative share $1200; advice $0; survey $90
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $180 / $400
- **Reputation / average daily net:** 96 of 100 / $280
- **Opportunity and story hook:** II05 changes the homes it can offer

### B130. Levee & Loam

- **Location:** Homeland Flats (D29)
- **Exterior:** Muddy cottage with a rain gauge
- **Interior:** Map barn, soil samples, porch desk
- **Opening hours:** 08:00-17:00
- **Employees:** Warren Reed, Tilly Bow
- **Merchandise, services and prices:** Field $42000; cabin $68000; flood map $20
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $410 / $1,900
- **Reputation / average daily net:** 79 of 100 / $850
- **Opportunity and story hook:** Accurate flood maps reveal bond manipulation

## Travel agencies

- **Shared services:** Tickets, cruises, visas for fiction regions
- **Customer routine:** Families plan together; travellers dash in late
- **Economic persistence:** Weather warnings shift destinations

### B131. Elsewhere Desk

- **Location:** Downtown (D05)
- **Exterior:** Rotating globe with invented islands
- **Interior:** Four desks shaped as climates
- **Opening hours:** 09:00-18:00
- **Employees:** Imani Fern, Joon Bae
- **Merchandise, services and prices:** Flight from $190; ferry $24; guide $65
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $980 / $3,200
- **Reputation / average daily net:** 77 of 100 / $1,200
- **Opportunity and story hook:** Passenger itineraries support distraction plans

### B132. Blue Water Permits

- **Location:** The Keys (D15)
- **Exterior:** Tiny customs-style booth
- **Interior:** Charter board, passport stool, radio loft
- **Opening hours:** 07:00-17:00
- **Employees:** Emmett's niece Clara Sloane, Bo Neri
- **Merchandise, services and prices:** Dive trip $95; fishing licence $30; island pass $18
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $520 / $1,200
- **Reputation / average daily net:** 82 of 100 / $890
- **Opportunity and story hook:** False permits differ by paper texture

### B133. Pilgrim Lines

- **Location:** Little Haiti (D08)
- **Exterior:** Travel posters around a violet door
- **Interior:** Community notice room and family phone booths
- **Opening hours:** 09:00-19:00
- **Employees:** Manno Duval, Lydia Paul
- **Merchandise, services and prices:** Fare plan $60; parcel $25; translation $8
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $430 / $900
- **Reputation / average daily net:** 94 of 100 / $560
- **Opportunity and story hook:** Families offer routes for people in hiding

### B134. Summit Passport

- **Location:** Opal Ridge (D33)
- **Exterior:** Carved mountain passport
- **Interior:** Equipment atlas, bus desk, trail shrine
- **Opening hours:** 08:00-16:00
- **Employees:** Tara Wynn, Milo Field
- **Merchandise, services and prices:** Bus $16; guided climb $80; permit $12
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $390 / $700
- **Reputation / average daily net:** 80 of 100 / $480
- **Opportunity and story hook:** Harrow closures appear in amended permits

## Entertainment venues

- **Shared services:** Tickets, food, games, private events
- **Customer routine:** Arrivals in show waves
- **Economic persistence:** Empty seats lower next programme budget

### B135. Marquee 6

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Six pastel boxes beneath giant ticket teeth
- **Interior:** Popcorn spine, six unlike auditoriums, projection attic
- **Opening hours:** 11:00-01:00
- **Employees:** Ida Blum, Trey Moss
- **Merchandise, services and prices:** Ticket $14; popcorn $9; private room $280
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $2,400 / $5,900
- **Reputation / average daily net:** 66 of 100 / $2,500
- **Opportunity and story hook:** Three original animated films with audience chatter

### B136. Pinworks

- **Location:** Wynwood (D09)
- **Exterior:** Bowling ball half through brick
- **Interior:** Twelve lanes, manual pin shop, quiet arcade
- **Opening hours:** 12:00-02:00
- **Employees:** Gideon Marsh Tuesdays, Mae Orton
- **Merchandise, services and prices:** Game $9; shoes $4; lane $55
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,600 / $4,100
- **Reputation / average daily net:** 81 of 100 / $1,700
- **Opportunity and story hook:** Gideon's schedule supports nonlethal armour jobs

### B137. Lyric Palm Theatre

- **Location:** Overtown (D10)
- **Exterior:** Gold palms and rebuilt bulbs
- **Interior:** Raked hall, orchestra pit, rehearsal warren
- **Opening hours:** 12:00-23:00
- **Employees:** Marcus Odom, Opal Jeantin
- **Merchandise, services and prices:** Ticket $22; lesson $10; poster $12
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $880 / $1,300
- **Reputation / average daily net:** 94 of 100 / $920
- **Protected status:** Unrobbable while F01 standing is 0 or higher

### B138. Marvelwake Gate

- **Location:** Marvelwake Theme Park (D25)
- **Exterior:** Four coloured arches around a clock
- **Interior:** Ticket rings, monorail hall, costume command
- **Opening hours:** 09:00-23:00
- **Employees:** Park director Celia Moon, Otto Clay
- **Merchandise, services and prices:** Day $74; fast entry $90; ears $22
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $14,000 / $78,000
- **Reputation / average daily net:** 62 of 100 / $41,000
- **Opportunity and story hook:** Queue flow offers noise and identity cover

## Tourist attractions

- **Shared services:** Admission, guide, souvenir
- **Customer routine:** Coach groups and wandering families
- **Economic persistence:** Reviews and weather decide visitors

### B139. Rocket Garden

- **Location:** Cape Leonia Space Center (D27)
- **Exterior:** Seven upright historic rockets
- **Interior:** Fuel-tunnel exhibits, dark launch room, café
- **Opening hours:** 09:00-18:00
- **Employees:** Hana Brooks, Guide Leo Mars
- **Merchandise, services and prices:** Admission $36; simulator $18; patch $9
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $3,600 / $12,000
- **Reputation / average daily net:** 88 of 100 / $6,100
- **Opportunity and story hook:** Launch schedule influences queues and access

### B140. Ghost Train of Gellhorn

- **Location:** Port Gellhorn (D16)
- **Exterior:** Crooked green skull over rusted rails
- **Interior:** Eleven moving rooms and a maintenance maze
- **Opening hours:** Fri-Sun 18:00-00:00
- **Employees:** Zelda Rue, Mick Dray
- **Merchandise, services and prices:** Ride $8; photo $6; charm $4
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $520 / $900
- **Reputation / average daily net:** 64 of 100 / $380
- **Opportunity and story hook:** Ride switches reveal an old smuggling tunnel

### B141. Tequa Visitor House

- **Location:** Ancient Ruins of Tequa (D19)
- **Exterior:** Low limestone crescent
- **Interior:** Echo room, dig windows, cedar garden
- **Opening hours:** 09:00-17:00
- **Employees:** Dr. Sol Avenda, Amos Leek
- **Merchandise, services and prices:** Entry $18; guide $30; craft $16
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $750 / $1,600
- **Reputation / average daily net:** 91 of 100 / $980
- **Protected status:** Unrobbable relics replicate only in displays

### B142. Tides of Tamsin

- **Location:** Lake Tamsin (D30)
- **Exterior:** Church bell above a boat shed
- **Interior:** Projected drowned streets on a wet floor
- **Opening hours:** 10:00-18:00
- **Employees:** Nora Quill, Ben Loomis
- **Merchandise, services and prices:** Entry $12; diving map $15; postcard $2
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $360 / $650
- **Reputation / average daily net:** 86 of 100 / $420
- **Opportunity and story hook:** Street projection solves the lake treasure

## Sporting goods shops

- **Shared services:** Equipment, fitting, repairs
- **Customer routine:** Teams on weekends, runners at lunch
- **Economic persistence:** Local tournaments empty matching shelves

### B143. Baseline Kin

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Tennis net stretched over glass
- **Interior:** Quarter-court floor, uniform wall, stringing cage
- **Opening hours:** 09:00-20:00
- **Employees:** Rhea Colson, Jay Park
- **Merchandise, services and prices:** Racquet $110; shoes $88; ball $5
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,200 / $3,400
- **Reputation / average daily net:** 72 of 100 / $1,280
- **Opportunity and story hook:** Team purchase order leads to local match

### B144. Breakwater Boards

- **Location:** Marlin Shoals (D32)
- **Exterior:** Three upright surfboards make the door
- **Interior:** Wax counter, repair pit, wave radio
- **Opening hours:** 07:00-20:00
- **Employees:** Kona Miles, Dot Reese
- **Merchandise, services and prices:** Surfboard $420; rental $18; wax $5
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $680 / $1,200
- **Reputation / average daily net:** 87 of 100 / $980
- **Opportunity and story hook:** Rental boards wash back with owner tags

### B145. Cornerweight

- **Location:** Overtown (D10)
- **Exterior:** Boxing glove holding balance scale
- **Interior:** Weight stacks, wrap table, club noticeboard
- **Opening hours:** 09:00-19:00
- **Employees:** Moses Tate, Quinn Bell
- **Merchandise, services and prices:** Gloves $65; dumbbells $90; tape $6
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $570 / $1,300
- **Reputation / average daily net:** 83 of 100 / $740
- **Opportunity and story hook:** Donations unlock youth-team uniforms, adults coach only

### B146. Podium Lab

- **Location:** Downtown (D05)
- **Exterior:** Three silver steps set into window
- **Interior:** Motion mat, bicycle wall, cooling chamber
- **Opening hours:** 10:00-20:00
- **Employees:** Selma Vogt, Kip Hale
- **Merchandise, services and prices:** Racing shoes $210; helmet $180; analysis $95
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,800 / $7,600
- **Reputation / average daily net:** 74 of 100 / $2,700
- **Opportunity and story hook:** Motion data can worsen gait recognition if stolen

## Pet shops

- **Shared services:** Food, grooming, adoption, vet booking
- **Customer routine:** Pets influence owner's path
- **Economic persistence:** Adoption homes persist with named animals

### B147. The Second Leash

- **Location:** Overtown (D10)
- **Exterior:** Two dogs tied to one bow
- **Interior:** Adoption lounge, wash station, small yard
- **Opening hours:** 09:00-18:00
- **Employees:** Marge Adler, Teo Finn
- **Merchandise, services and prices:** Adoption $60; food $18; wash $22
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $420 / $500
- **Reputation / average daily net:** 97 of 100 / $360
- **Protected status:** Unrobbable: shelter protection and no-harm rule

### B148. Scales & Tails

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Snake forming an ampersand
- **Interior:** Heat tunnel, fish wall, feeding theatre
- **Opening hours:** 10:00-19:00
- **Employees:** Jared Pine, Lila Moss
- **Merchandise, services and prices:** Tank $140; koi $28; heat lamp $34
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $780 / $2,300
- **Reputation / average daily net:** 61 of 100 / $1,100
- **Opportunity and story hook:** Illegal species files lead to zoo traffickers

### B149. Biscuit's Pantry

- **Location:** North Vibe (D02)
- **Exterior:** Bone-shaped retro letters
- **Interior:** Bakery counter and low tasting stools for pets
- **Opening hours:** 08:00-18:00
- **Employees:** Ellen Brisk, Joey Cobb
- **Merchandise, services and prices:** Pet cake $16; collar $24; grooming $45
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $530 / $900
- **Reputation / average daily net:** 88 of 100 / $690
- **Opportunity and story hook:** Birthday reservations create neighbourhood visits

### B150. Aviary Row

- **Location:** Cutler Shade (D28)
- **Exterior:** Whitewashed birdhouse street
- **Interior:** Mesh garden, medical nest, sound corner
- **Opening hours:** 09:00-17:00
- **Employees:** Fiona Wren, Kojo Bell
- **Merchandise, services and prices:** Rescue parrot $120; seed $14; perch $32
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $460 / $1,100
- **Reputation / average daily net:** 84 of 100 / $620
- **Opportunity and story hook:** Parrots can reveal names spoken by past owners

## Fishing stores

- **Shared services:** Bait, rods, licences, charters
- **Customer routine:** Dawn crowd, long stories
- **Economic persistence:** Live bait depends on water health

### B151. Bait of Yesterday

- **Location:** The Keys (D15)
- **Exterior:** Clock whose hands are hooks
- **Interior:** Creaking pier shop, live well, old catch wall
- **Opening hours:** 04:30-18:00
- **Employees:** Grady Knott, Pearl Stone
- **Merchandise, services and prices:** Shrimp $6; heavy rod $240; fly $4
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $590 / $1,100
- **Reputation / average daily net:** 90 of 100 / $760
- **Opportunity and story hook:** Old catch dates unlock the giant grouper clues

### B152. Low Water Lures

- **Location:** Grassrivers (D14)
- **Exterior:** Tin alligator chewing a lure
- **Interior:** Four hanging boat bays, knot table, net loft
- **Opening hours:** 05:00-19:00
- **Employees:** Boone Gill, June Yoakum
- **Merchandise, services and prices:** Spinner $9; licence $30; trap $18
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $430 / $850
- **Reputation / average daily net:** 86 of 100 / $530
- **Opportunity and story hook:** Water-level pencil marks open the lockbox

### B153. Pier Line Supply

- **Location:** Marlin Shoals (D32)
- **Exterior:** Turquoise shed at pier root
- **Interior:** Twelve rod racks, sand sink, bench store
- **Opening hours:** 05:00-22:00
- **Employees:** Mabel Crisp, Ivan Low
- **Merchandise, services and prices:** Rod $70; Net Snare $260; bait $5
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $510 / $760
- **Reputation / average daily net:** 82 of 100 / $620
- **Opportunity and story hook:** Regulars notice stolen rods within an hour

### B154. Tamsin Tackle Co-op

- **Location:** Lake Tamsin (D30)
- **Exterior:** Dyke house with a carved bass
- **Interior:** Members' lockers, weigh deck, map stove
- **Opening hours:** 04:00-17:00
- **Employees:** Ruth Lake, Orrin Tell
- **Merchandise, services and prices:** Bass rod $130; map $12; boat day $55
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $470 / $900
- **Reputation / average daily net:** 91 of 100 / $580
- **Opportunity and story hook:** Members share honest water data with allies

## Outdoor equipment stores

- **Shared services:** Packs, camping, rental, maps
- **Customer routine:** Trip parties compare gear
- **Economic persistence:** Season and road closure change stock

### B155. Ridgecraft

- **Location:** Mount Kalaga (D18)
- **Exterior:** Log frame with a real rope bridge
- **Interior:** Climbing cave, boot stream, cold chamber
- **Opening hours:** 07:00-19:00
- **Employees:** Astrid Holm, Ned Kim
- **Merchandise, services and prices:** Boots $140; coat $260; rope $75
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $950 / $3,200
- **Reputation / average daily net:** 87 of 100 / $1,550
- **Opportunity and story hook:** Cold chamber tests outfit warmth accurately

### B156. Mangrove Mile

- **Location:** Grassrivers (D14)
- **Exterior:** Canoe split into two doors
- **Interior:** Netting tunnel, mud floor, first-aid canoe
- **Opening hours:** 06:00-18:00
- **Employees:** Ty Bell, Osa Finch
- **Merchandise, services and prices:** Waders $95; repellent $11; shelter $80
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $640 / $1,400
- **Reputation / average daily net:** 85 of 100 / $930
- **Opportunity and story hook:** Tracks in the test mud foreshadow poachers

### B157. City of Tents

- **Location:** Wynwood (D09)
- **Exterior:** Bright inflated camp in a warehouse
- **Interior:** Weather theatre and nine sleeping scenes
- **Opening hours:** 10:00-20:00
- **Employees:** Cleo Dorn, Max Li
- **Merchandise, services and prices:** Tent $190; bag $110; stove $62
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,200 / $4,100
- **Reputation / average daily net:** 71 of 100 / $1,700
- **Opportunity and story hook:** Weather theatre supplies the evacuation game

### B158. Redlamp Sky

- **Location:** Meteorite Craters (D20)
- **Exterior:** Dark dome with a red lantern
- **Interior:** Star floor, warm layers, mine-gear lockers
- **Opening hours:** 14:00-02:00
- **Employees:** Elias's friend Wynn Dale, Ari Stone
- **Merchandise, services and prices:** Red lamp $24; telescope $480; blanket $38
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $710 / $2,800
- **Reputation / average daily net:** 89 of 100 / $760
- **Opportunity and story hook:** Red light keeps observatory guests calm

## Music stores

- **Shared services:** Instruments, records, lessons
- **Customer routine:** Listening stations and jams
- **Economic persistence:** Player radio playlist influences records

### B159. Pressed Sunday

- **Location:** Little Haiti (D08)
- **Exterior:** Purple records climbing a porch
- **Interior:** Listening pews, archive stair, live window
- **Opening hours:** 10:00-20:00
- **Employees:** Teo Marchand, Ines Baptiste
- **Merchandise, services and prices:** Record $24; turntable $290; radio $95
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $680 / $1,400
- **Reputation / average daily net:** 93 of 100 / $820
- **Opportunity and story hook:** Hidden pirate studio changes in III11

### B160. Chorus & Wire

- **Location:** Wynwood (D09)
- **Exterior:** Guitar strings across a loading bay
- **Interior:** Pedal maze, cable loom, soundproof bubble
- **Opening hours:** 11:00-21:00
- **Employees:** Ash Moreno, Beck Rowan
- **Merchandise, services and prices:** Guitar $620; synth $1100; cable $18
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $1,500 / $6,300
- **Reputation / average daily net:** 79 of 100 / $1,900
- **Opportunity and story hook:** Playing a phrase opens a guild message

### B161. Son de Marfil

- **Location:** Little Havana (D07)
- **Exterior:** Carved doors with safe synthetic ivory motifs
- **Interior:** Drum circle, old piano, repair courtyard
- **Opening hours:** 10:00-19:00
- **Employees:** Benito Paz, Vera Cruz
- **Merchandise, services and prices:** Conga $340; trumpet $280; lesson $35
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $750 / $1,800
- **Reputation / average daily net:** 95 of 100 / $990
- **Opportunity and story hook:** Community concert booking raises loyalty

### B162. Needle Weather

- **Location:** Downtown (D05)
- **Exterior:** Giant tonearm shows wind direction
- **Interior:** Curved vinyl corridor and listening cabins
- **Opening hours:** 11:00-20:00
- **Employees:** Mort Ellis, Suni Park
- **Merchandise, services and prices:** Rare record $180; headphones $240; sleeve $2
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $890 / $3,100
- **Reputation / average daily net:** 84 of 100 / $1,300
- **Opportunity and story hook:** Forecast records reveal lost radio frequencies

## Furniture stores

- **Shared services:** Furniture, design, delivery
- **Customer routine:** Couples test 2-5 items
- **Economic persistence:** New property sales raise orders

### B163. Room Tone

- **Location:** Brickell (D06)
- **Exterior:** Doors stacked as a tower
- **Interior:** Rooms with silence instead of music
- **Opening hours:** 11:00-20:00
- **Employees:** Anya Bell, Morten Lee
- **Merchandise, services and prices:** Sofa $3200; lamp $460; desk $1800
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $1,700 / $12,500
- **Reputation / average daily net:** 80 of 100 / $3,900
- **Opportunity and story hook:** Rooms are full demos of player-home themes

### B164. Porch Republic

- **Location:** Homeland Flats (D29)
- **Exterior:** Twenty chairs under tin roof
- **Interior:** Woodshop, paint porch, story corner
- **Opening hours:** 08:00-18:00
- **Employees:** Etta Reed, Clem Dow
- **Merchandise, services and prices:** Rocker $180; table $260; repair $40
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $580 / $1,200
- **Reputation / average daily net:** 92 of 100 / $860
- **Opportunity and story hook:** Flood timber furniture carries recovered letters

### B165. Knock-Down City

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** Flat cardboard skyline
- **Interior:** Aisles named as streets and assembly arena
- **Opening hours:** 10:00-21:00
- **Employees:** Bjorn Ames, Lacey Park
- **Merchandise, services and prices:** Bed $240; shelf $75; bolts $3
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,900 / $5,800
- **Reputation / average daily net:** 64 of 100 / $2,100
- **Opportunity and story hook:** Boxes make mobile cover until wet

### B166. Tideworn

- **Location:** The Keys (D15)
- **Exterior:** Net over blue barn
- **Interior:** Boat-wood vignettes, salt workshop, rope loft
- **Opening hours:** 09:00-17:00
- **Employees:** Salma Kent, Bobby Reef
- **Merchandise, services and prices:** Boat table $980; hammock $90; lantern $54
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $650 / $2,100
- **Reputation / average daily net:** 83 of 100 / $1,050
- **Opportunity and story hook:** Dock timber dates one lost Odalys boat

## Home improvement stores

- **Shared services:** Tools, shutters, paint, timber
- **Customer routine:** Contractors at 06:00, homeowners weekends
- **Economic persistence:** Storm watch multiplies demand by 3

### B167. Hammer & High Water

- **Location:** Homeland Flats (D29)
- **Exterior:** Oversize hammer marks flood years
- **Interior:** Tool nave, storm yard, sandbag line
- **Opening hours:** 05:00-20:00
- **Employees:** Joanne Bricker, Al Moon
- **Merchandise, services and prices:** Hammer $18; shutter $85; generator $620
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,650 / $4,700
- **Reputation / average daily net:** 88 of 100 / $1,850
- **Opportunity and story hook:** Emergency aid mode donates one shelf per player gift

### B168. Nailhouse Prime

- **Location:** Coral Pines Suburbs (D21)
- **Exterior:** House frame permanently unfinished
- **Interior:** Ten numbered rooms demonstrate repairs
- **Opening hours:** 06:00-21:00
- **Employees:** Pam Ortiz, Rick Shaw
- **Merchandise, services and prices:** Paint $34; door $140; drill $75
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $2,400 / $6,500
- **Reputation / average daily net:** 71 of 100 / $2,700
- **Opportunity and story hook:** Demo doors teach ordinary lock differences without instruction

### B169. Barge & Beam

- **Location:** Port Vibe (D12)
- **Exterior:** Timber barge moored as storefront
- **Interior:** Crane aisle, waterproof bench, tide ramp
- **Opening hours:** 06:00-18:00
- **Employees:** Lars Finch, Oona Beck
- **Merchandise, services and prices:** Timber $45; pump $160; cable $24
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,500 / $4,100
- **Reputation / average daily net:** 77 of 100 / $1,600
- **Opportunity and story hook:** Crane order can block a pursuit for 20 s

### B170. Ridge Hardware

- **Location:** Opal Ridge (D33)
- **Exterior:** Three-storey crooked mill
- **Interior:** Tool drawers, water wheel, cider corner
- **Opening hours:** 07:00-17:00
- **Employees:** Hank Moss, Gwen Lark
- **Merchandise, services and prices:** Saw $36; stove part $22; lamp $18
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $430 / $950
- **Reputation / average daily net:** 89 of 100 / $560
- **Opportunity and story hook:** Turbine keys hang behind a labelled broom

## Airports and transport hubs

- **Shared services:** Tickets, waiting, baggage, freight
- **Customer routine:** Timetable waves and delayed groups
- **Economic persistence:** Revenue follows completed trips

### B171. Horseshoe Terminal

- **Location:** International Airport (D13)
- **Exterior:** White ribs over taxi arcs
- **Interior:** Four concourses, baggage canyon, chapel, control glimpse
- **Opening hours:** 24 h
- **Employees:** June Tillman, Paul Imada
- **Merchandise, services and prices:** Economy fare $190; bag $35; private lounge $75
- **Security:** Tier 5. Continuous monitoring, guards and timed vault
- **Register / safe:** $8,600 / $0
- **Reputation / average daily net:** 73 of 100 / $26,500
- **Protected status:** Unrobbable terminal; cargo and private missions use separate zones

### B172. Vibe Central

- **Location:** Downtown (D05)
- **Exterior:** Clock tower crossing four tracks
- **Interior:** Star concourse, ticket bridge, flower tunnel
- **Opening hours:** 04:30-01:30
- **Employees:** Percy Ndiaye, Opal Reed
- **Merchandise, services and prices:** City rail $3; intercity $24; locker $8
- **Security:** Tier 3. Camera coverage, alarm and trained staff
- **Register / safe:** $4,200 / $18,000
- **Reputation / average daily net:** 82 of 100 / $7,600
- **Opportunity and story hook:** Forty-one-second reveal supports rail plans

### B173. Cypress Freight Hall

- **Location:** Cypress Junction (D31)
- **Exterior:** Long brick hall with mechanical board
- **Interior:** Eight cargo gates, dispatcher nest, bunk row
- **Opening hours:** 24 h
- **Employees:** Nora Best, Vince Doyle
- **Merchandise, services and prices:** Freight ticket $80; bunk $18; meal $11
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $2,300 / $16,500
- **Reputation / average daily net:** 69 of 100 / $4,100
- **Opportunity and story hook:** Wrong label creates diversion instead of removal

### B174. Keys Water Station

- **Location:** The Keys (D15)
- **Exterior:** Three docks under coloured flags
- **Interior:** Floating ticket shed, dive shop, storm room
- **Opening hours:** 05:00-22:00
- **Employees:** Isla Trent, Marco Vale
- **Merchandise, services and prices:** Water taxi $9; ferry $24; bike $4
- **Security:** Tier 2. Two cameras and panic button
- **Register / safe:** $1,050 / $2,600
- **Reputation / average daily net:** 84 of 100 / $1,850
- **Opportunity and story hook:** Tide sets ramp angle and boarding speed

### B175. Southbound Coach

- **Location:** Overtown (D10)
- **Exterior:** Former cinema with bus doors
- **Interior:** Seat rows below a silver screen and archive booth
- **Opening hours:** 24 h
- **Employees:** Omar Quist, Edie March
- **Merchandise, services and prices:** City $2; intercity $17; parcel $6
- **Security:** Tier 1. Lock and one camera
- **Register / safe:** $900 / $1,700
- **Reputation / average daily net:** 65 of 100 / $1,100
- **Opportunity and story hook:** Released prisoners arrive with authored needs

### B176. Gateway Exchange

- **Location:** Brickell (D06)
- **Exterior:** Stacked glass arches
- **Interior:** Metro bridge, bicycle well, rideshare bay
- **Opening hours:** 05:00-02:00
- **Employees:** Naveen Cole, Lin Sato
- **Merchandise, services and prices:** Rail $3; bike $4; day pass $10
- **Security:** Tier 4. Guard, silent alarm and reinforced room
- **Register / safe:** $1,800 / $4,200
- **Reputation / average daily net:** 78 of 100 / $3,400
- **Opportunity and story hook:** Crowd swap reduces solo recognition by 25 percent

## SYS-33. Robbery and structural damage

**1. Exact Mechanics & Inputs**

Observe, enter, control staff, open a register, seek a safe and leave. Register work takes 5-14 s; safes use SYS-10 or damage. Security 1-2 calls police in 12-20 s, 3 in 7-12 s, 4 in 3-6 s, and 5 by silent continuous monitoring. Stealth may use hours, disguise, keys, distraction and customer flow. Surrendered staff can be guided away.

**2. States & Transitions**

ORDINARY, SUSPICIOUS, SILENT ALARM, HELD UP, EVACUATING, POLICE ARRIVAL and RECOVERY. Panic grows with weapon visibility and time. A cooperative owner may lead to an authored negotiation. Robbed businesses close 8-72 h, then add one adaptive protection.

**3. Edge Cases & Failure Modes**

Explosive opening destroys 35-80 percent of paper money and 20-65 percent of fragile loot, starts evidence and can collapse nonstructural room parts. A person on the damaged side blocks detonation. Staff death stops commerce and never increases loot. Tier-0, story and safe-zone protection is honoured with its stated reason.

**4. Persistence & World Impact**

Insurance covers some stock after 3 days; reputation and trauma do not reset with goods. Damaged walls, glass and shelves are physically repaired. Frequently repeated times increase guards. Community-funded shops can remain closed.

**5. Contextual HUD/UI Rules**

Panic is visible through people. A robbery timer appears only after a character confirms an alarm. Loot bag weight appears when picking it up.

**Acceptance checks**

- [ ] Register and safe awards are separate and one-time per stock cycle
- [ ] Explosive damage always lowers fragile loot before pickup
- [ ] Unrobbable locations have a stated and functional reason

---

# Chapter 19. Beaches

| Beach | District and personality | Surface and water | Daily and night life | Services and special rule |
|---|---|---|---|---|
| Mile Marker Sands | D01, crowded public beach | Raked pale sand, moderate surf | Families and exercise by day; music circles by night | Four lifeguard towers; morning cleanup |
| Vice Crescent | D04, luxury beach | Soft imported sand, calm basin | Staffed chairs by day; private dinners by night | Public path must stay open |
| Haulover North | D03, clothing-optional and adults-only | Fine shell sand, tidal inlet | Conversation, swimming and sun by day; closed at 20:00 | 18+ signed boundary, no cameras, non-sexual conduct |
| Bandshell Beach | D02, quiet neighbourhood beach | Narrow sand and stone groynes | Chess and dogs in morning; radio benches at dusk | Shade priority for elders |
| Shoals Break | D32, surf beach | Coarse sand, strong peaks | Board schools and local crews; red lights by night | Turtle zone May-October |
| Conch Pocket | D15, quiet snorkel beach | Coral sand, clear flat water | Divers and egrets; stars at night | Reef-safe sunscreen |
| Pier Wreck Strand | D16, fishing and party beach | Dark sand, wreck bars | Anglers and bikers; bonfires at weekends | Fire bowls and debris hazard |
| Launchwatch Dunes | D27, open conservation beach | Dune crest and rough surf | Birders and launch crowds | Closed inside launch safety line |

## SYS-34. Coastal and beach life

**1. Exact Mechanics & Inputs**

Walk, swim, surf, rest, play, fish, clean and socialise. Eight beaches combine tide, sand moisture, waves and people. Surfing uses position, stand timing and carving. Lifeguards scan active swimmers and use physical rescue equipment. Haulover consent and adult zones are explained at the entrance; changing clothing happens inside that zone.

**2. States & Transitions**

OPEN, BUSY, RIP WARNING, LIGHTNING, CONTAMINATED, NESTING and CLOSED. Wave height is 0.1-3.8 m before storms. A swimmer enters fatigue, distress and rescue rather than sudden drowning. Tide moves for 6 h 12 min between extremes.

**3. Edge Cases & Failure Modes**

Clothing-optional behaviour outside its signed area creates a warning and staff response. Harassment or filming causes community reporting and removal. No minor NPC enters the zone. Lifeguards do not rescue police targets without notifying police after safety. Lost clothes have a nearby borrow box.

**4. Persistence & World Impact**

Cleanup changes species, water quality and visitor mood. Bonfires, footprints, waste and equipment follow tide or staff removal. Repeated respectful visits establish named regulars. Rescue outcomes remain.

**5. Contextual HUD/UI Rules**

Flag colour, tower number and sea sounds communicate risk. Adult zone signs use text and icon. Surf hints appear only when a board is held in water.

**Acceptance checks**

- [ ] Each beach loads distinct wave, crowd, sound and routine data
- [ ] Consent, camera and adult-zone rules work regardless of player clothing
- [ ] Cleanup changes measured local health

---

# Chapter 20. Wildlife

The state contains 174 individually listed entries in 12 management groups. Amphibians share the wetland group and the single spider shares the insect simulation group; both are marked accurately in their entries. Populations are statewide targets, not simultaneous actors.

## SYS-35. Wildlife ecology

**1. Exact Mechanics & Inputs**

Species use hunger, safety, rest, territory, breeding and curiosity. Local groups migrate with season and food. The player observes, photographs, feeds where allowed, calls, treats, tracks or hunts licensed species. Animal vision, hearing and scent are separate. Population updates every six hours with births, deaths and movement.

**2. States & Transitions**

RESTING, FEEDING, TRAVELLING, ALERT, WARNING, FLEEING, DEFENDING, INJURED and DEAD. Predators show at least one readable warning before a normal attack. Young bond to adults. Breeding pauses if habitat health falls below 35.

**3. Edge Cases & Failure Modes**

Population has a recovery floor through external migration, not instant spawning. Protected species cannot be harvested for sale. A single unique animal cannot appear twice. Boats and roads warn animals by sound. Spawn occurs outside 80 m and outside view. Fish releases retain health.

**4. Persistence & World Impact**

Local population, seasonal migration, habitat, tagged individuals and named animals save. Overfishing reduces catches for 20-60 days. Invasive removal can restore native species. Dead bodies feed scavengers and disappear naturally over 2 days.

**5. Contextual HUD/UI Rules**

Species name appears after observation, not at first glance. Tracking uses prints, scent flags and sounds. Accessibility may outline relevant tracks.

**Acceptance checks**

- [ ] Every species has valid habitat and activity time
- [ ] Population stays nonnegative and recovers from local loss through migration
- [ ] Protected and dangerous interactions show clear consequences

| Management group | Animation set | Player interaction rules | Population rule |
|---|---|---|---|
| Coastal wildlife | Tide walk, dig, retreat, crawl | Watch, gently right stranded animals, clean habitat; no souvenir removal | Tide and water quality |
| Ocean fish | School, feed, flee, jump, hooked | Photograph, licensed catch, release | Catch pressure and spawning season |
| Sharks | Patrol, turn, warn, bump, strike | Remain calm, retreat, rescue victim, photograph | Food and water depth |
| Dolphins | Travel, breathe, bow-ride, play | Quiet boat observation; no feeding or touch | Noise and fish supply |
| Marine mammals | Breathe, dive, graze, haul | Slow zone, report injury, observe distance | Protected individuals and season |
| Wetland reptiles | Bask, swim, call, guard, dart | Track, avoid, licensed relocation; protected rules named | Water, temperature and nesting |
| Birds | Forage, take-off, soar, land, call | Photograph, feeder restoration, distance | Food and storms |
| Snakes | Coil, slide, climb, warn, strike | Leave space, call handler, licensed invasive removal | Prey, cover and temperature |
| Mammals | Walk, climb, smell, sleep, startle | Observe, track, food rules, treatment | Cover, food and disturbance |
| Insects | Swarm, perch, crawl, flight | Observe, repel, pollination aid | Season and standing water |
| Mountain wildlife | Climb, forage, call, migrate | Track, photograph, licensed deer family only | Snow, browse and trails |
| Domestic animals | Approach, rest, play, guard, follow | Consent-like approach cues, pet, feed and care | Named homes and adoption |

### Coastal wildlife (12)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S001 | Sanderling | Wet sand, D01-D03 | Runs with each wave edge | Sand crabs | Day | Flies 20 m when feet approach within 4 m | Thin twick | 900 |
| S002 | Ghost crab | Dunes and dry sand | Digs, sprints sideways | Eggs, scraps | Night | Drops into burrow under light | Tiny scrape | 2,400 |
| S003 | Fiddler crab | Mudflats, D03 and D15 | Males wave one claw | Algae | Low tide | Whole colony hides in 0.6 s | Click carpet | 5,200 |
| S004 | Horseshoe crab | Quiet beaches | Spawns at spring tide | Worms | Night | Curls if turned; can be righted | Dull shell tap | 260 |
| S005 | Loggerhead turtle | D32 beach and reef | Nests in summer | Jellyfish, crabs | Night | Abandons nesting under white light | Heavy breath | 140 |
| S006 | Green turtle | Seagrass, D15 | Grazes and surfaces every 6 minutes | Seagrass | Day | Glides away from boats | Soft exhale | 210 |
| S007 | Hermit crab | Keys mangrove edge | Changes shell in queues | Detritus | Dusk | Withdraws for 12 s | Shell knock | 1,900 |
| S008 | Sea star | Jetties | Crawls 6 cm per minute | Mussels | Tide-led | Dries and dies if left ashore | None | 700 |
| S009 | Moon jelly | Bays in summer | Drifts in blooms | Plankton | All hours | Pulses away from propellers | Water hush | 3,100 |
| S010 | Portuguese man-of-war | Windward beaches | Stranded by east wind | Small fish | All hours | Sting causes 8 damage and pain blur | Bubble rub | 380 |
| S011 | Blue land crab | Coastal roads, D28 | Mass migration after rain | Leaves | Night | Raises claws toward cars | Dry leaf scuttle | 1,700 |
| S012 | Coquina clam | Surf zone | Rides swash and digs | Plankton | Tide-led | Burrows in 2 s | Fine gravel | 8,000 |

### Ocean fish (24)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S013 | Tarpon | Inlets and bridges | Rolls at surface | Mullet, crabs | Dawn | Jumps up to five times when hooked | Slap and gulp | 520 |
| S014 | Snook | Mangrove roots | Ambushes from shade | Shrimp | Dusk | Breaks toward structure | Popped water | 760 |
| S015 | Mahi-mahi | Offshore weed lines | Follows floating objects | Flying fish | Day | School follows a hooked fish | Fast splash | 680 |
| S016 | Sailfish | Offshore D01-D15 | Herds bait with raised fin | Sardines | Day | Reaches 95 km/h in bursts | Tearing water | 190 |
| S017 | Red snapper | Wrecks | Holds near bottom | Squid | Dawn | Retreats into wreck | Low thump | 830 |
| S018 | Yellowtail snapper | Reefs | Feeds in midwater | Plankton | Night | Scatters into two groups | Flutter | 1,400 |
| S019 | Nassau grouper | Reef caves | Territorial; visits cleaning shrimp | Fish | Dusk | Booms before retreat | Deep boom | 240 |
| S020 | Great barracuda | Clear flats | Hovers and follows shine | Fish | Day | Inspects shiny jewellery | Sudden swish | 430 |
| S021 | Permit | Sand flats | Tails while digging | Crabs | Tide-led | Flushes at boat shadow | Sand puff | 310 |
| S022 | Bonefish | Keys flats | Moves in ghostly schools | Worms | Low tide | Runs 100 m | Reel scream | 620 |
| S023 | Mullet | Canals | Jumps repeatedly | Algae | Dawn | School splits around paddles | Plop series | 5,200 |
| S024 | Pompano | Surf trough | Feeds in cloudy waves | Coquina | Day | Skips across surface | Skitter | 740 |
| S025 | Queen angelfish | Reef | Pairs patrol sponges | Sponge | Day | Turns sideways to divers | Faint grunt | 660 |
| S026 | Parrotfish | Reef | Scrapes coral, sleeps in mucus | Algae | Day | Keeps feeding unless approached within 2 m | Coral crunch | 980 |
| S027 | Lionfish | Wrecks; invasive | Slow, corners prey | Small fish | Dusk | Holds ground; venom slows hands | None | 540 |
| S028 | Seahorse | D15 seagrass | Anchors with tail | Plankton | Day | Turns away and stays anchored | Tiny click | 170 |
| S029 | Moray eel | Jetty holes | Opens mouth to breathe | Octopus | Night | Bites a hand in its hole | Gulp | 330 |
| S030 | Wahoo | Blue water | Single high-speed strikes | Fish | Dawn | Cuts line without leader | Hiss | 220 |
| S164 | Spotted eagle ray | Keys channels | Jumps in pairs | Shellfish | Day | Banks away from divers | Heavy slap | 260 |
| S165 | Southern stingray | Sand flats | Buries under sand | Clams | Night | Stings a direct step; shuffling avoids it | Sand burst | 520 |
| S166 | Goliath grouper | D12 pylons and wrecks | Slow giant; takes hooked fish | Crabs, fish | Day | Booms at close diver | Chest boom | 65 |
| S167 | Largemouth bass | D30 and D14 fresh water; managed with catchable fish | Ambushes near reeds | Frogs, fish | Dawn | Strikes repeated surface noise | Pop and swirl | 2,800 |
| S168 | Peacock bass | D21 canals; managed with catchable fish | Guards nest | Fish | Day | Becomes slow below 18 C | Sharp splash | 1,300 |
| S169 | Alligator gar | D14 rivers; managed with catchable fish | Gulps air | Fish | Night | Rolls when landed | Air gulp | 170 |

### Sharks (8)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S031 | Bull shark | River mouths and port | Patrols murky water | Fish | Dusk | Investigates splashing within 60 m | Water pressure pulse | 90 |
| S032 | Tiger shark | Offshore | Circles before testing | Turtles, fish | Night | Leaves after two strong strikes | Low swirl | 35 |
| S033 | Great hammerhead | Bridges and reefs | Follows tarpon | Rays, tarpon | Dawn | Ignores still divers | Heavy sweep | 42 |
| S034 | Nurse shark | Reef ledges | Rests in groups | Crustaceans | Night | Bites if tail is held | Suction pop | 260 |
| S035 | Lemon shark | Mangrove nursery | Juveniles stay in shallows | Fish | Tide-led | Turns from groups | Sand brush | 150 |
| S036 | Blacktip shark | Surf zone | Winter migration in hundreds | Mullet | Day | Leaps through schools | Breach slap | 480 |
| S037 | Mako shark | Deep ocean | Fast solitary hunter | Tuna | Day | May bump a stopped boat | Rushing strike | 22 |
| S170 | Caribbean reef shark | D15 reef | Patrols edge | Fish | Dusk | Humps back before warning pass | Soft swirl | 110 |

### Dolphins (5)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S038 | Bottlenose dolphin | Bays and boat wakes | Hunts by circling fish | Mullet | Day | Rides wakes; avoids gunfire for a day | Clicks and whistles | 320 |
| S039 | Atlantic spotted dolphin | Clear offshore water | Playful pods | Squid | Day | Matches diver circles | High whistles | 180 |
| S040 | Rough-toothed dolphin | Deep water | Synchronised pairs | Fish | Dawn | Inspects floating objects | Rasping clicks | 60 |
| S041 | Risso's dolphin | Shelf edge | Scar-covered slow pods | Squid | Night | Dives from engines | Low creaks | 48 |
| S171 | Spinner dolphin | Offshore D32 | Spins during travel | Fish | Dawn | Rests by day; crowding lowers local numbers | Whistle burst | 140 |

### Marine mammals (7)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S042 | West Indian manatee | Warm canals and springs | Grazes and gathers in winter | Seagrass | Day | Surfaces beside quiet boats; striking one is a crime | Long exhale | 230 |
| S043 | North Atlantic right whale | Winter offshore D27 | Mother and calf travel | Plankton | Day | Boat exclusion of 460 m | Low moan | 9 |
| S044 | Humpback whale | Deep offshore | Breaches in migration | Krill, fish | Day | Turns from sonar | Long song | 14 |
| S045 | Sperm whale | Far shelf | Dives for 45 minutes | Squid | All hours | Vertical rest is easily disturbed | Clicks felt in chest | 11 |
| S046 | Pilot whale | Shelf | Close family pods | Squid | Night | Pod remains near injured member | Whistle chorus | 40 |
| S047 | River otter | D14 and D30 canals | Slides and shares food | Fish, crayfish | Dawn | Barks, then dives | Chirps | 260 |
| S172 | Harbour seal stray | One winter visitor, D32 | Sleeps on ramp | Fish | Day | Rescue event if crowd exceeds 12 | Grumble | 1 |

### Wetland reptiles (12)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S048 | American alligator | D14, D30, golf ponds | Basks, ambushes, guards nests | Fish, turtles, mammals | Dusk | Hisses at 6 m; lunges at 2.5 m | Deep bellow | 1,300 |
| S049 | American crocodile | D15 saline creeks | Shy, narrow basking areas | Fish, crabs | Night | Slides into water at 25 m | Water rush | 85 |
| S050 | Snapping turtle | Muddy ponds | Waits under leaves | Carrion, fish | Night | Bites if lifted from front | Jaw clap | 390 |
| S051 | Red-bellied cooter | Canal logs | Stacks in sunlight | Plants | Day | Drops into water one by one | Plop | 1,500 |
| S052 | Florida softshell turtle | Lakes | Buries in sand | Snails | Day | Sprints on land | Snort | 720 |
| S053 | Gopher tortoise | Dry pine rises near D14 | Digs shared burrows | Grass | Day | Withdraws; burrow is protected | Shell scrape | 310 |
| S054 | Green iguana | Canals and suburbs; invasive | Basks in trees; falls stunned below 7 C | Flowers | Day | Tail whip at 1 m | Claw scratch | 2,600 |
| S055 | Brown anole | Walls and gardens | Displays orange throat | Insects | Day | Drops tail if grabbed | Tiny feet | 9,000 |
| S056 | Nile monitor | D21 canals; invasive | Raids nests | Eggs, birds | Day | Runs at 10 m | Hiss | 75 |
| S057 | Eastern newt | D33 ponds (amphibian managed in this group) | Walks between ponds after rain | Insects | Night | Freezes and shows orange belly | None | 900 |
| S058 | Green tree frog | Grassrivers windows (amphibian managed in this group) | Calls in rain | Insects | Night | Leaps to another leaf | Nasal quank | 6,200 |
| S059 | Cane toad | Suburbs (amphibian managed in this group); invasive | Gathers under lamps | Insects | Night | Toxic to dogs | Low trill | 3,100 |

### Birds (27)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S060 | Great blue heron | Canals | Stands and strikes | Fish | Day | Rises with a croak at 12 m | Harsh croak | 420 |
| S061 | Great egret | Marsh | Hunts by slow steps | Fish | Day | Flies in a wide arc | Rattle | 880 |
| S062 | Roseate spoonbill | D14 mudflats | Sweeps bill in rows | Shrimp | Dawn | Group lifts together | Grunt | 350 |
| S063 | Wood stork | Drying pools | Feeds by touch | Fish | Day | Leaves if water exceeds 40 cm | Bill clatter | 240 |
| S064 | White ibis | Parks and suburbs | Probes lawns in groups | Beetles, scraps | Day | Walks away but accepts dropped food | Honk | 2,200 |
| S065 | Anhinga | Lakes | Spears fish; dries wings | Fish | Day | Drops underwater | Clicking rattle | 460 |
| S066 | Brown pelican | Piers and coast | Plunge-dives | Fish | Day | Steals unattended catch | Wing slap | 1,100 |
| S067 | Magnificent frigatebird | Keys thermals | Steals fish in air | Fish | Day | Soars before storms | Clack | 190 |
| S068 | Osprey | Bridge poles | Hovers, then dives | Fish | Day | Defends nest within 15 m | Chirped whistle | 280 |
| S069 | Bald eagle | D30 pines | Soars; steals from osprey | Fish, carrion | Day | Nest protection is reported by rangers | Thin piping | 70 |
| S070 | Limpkin | D14 snail beds | Walks at edge | Apple snails | Night | Screams at boats | Human-like wail | 330 |
| S071 | Snail kite | Marsh | Low slow search flight | Apple snails | Day | Moves when water drops | Rasp | 95 |
| S072 | Barred owl | Swamp forest | Answers recorded calls | Rodents | Night | Turns head toward footsteps | Who-cooks rhythm | 310 |
| S073 | Burrowing owl | D29 fields and airport edge | Stands beside burrow | Insects | Day | Bobs, then enters burrow | Rattle | 260 |
| S074 | Sandhill crane | D30 meadows | Pairs dance | Seeds, frogs | Day | Attacks reflected image in shiny cars | Bugle | 280 |
| S075 | Wild turkey | D33 orchards | Forages in groups | Acorns | Day | Runs, then flies to tree | Gobble | 340 |
| S076 | Boat-tailed grackle | Car parks | Steals fries | Everything small | Day | Mocks alarms after repeated exposure | Metallic screech | 3,600 |
| S077 | Laughing gull | Beaches | Steals food | Fish, scraps | Day | Mobs a player holding fries | Laughing call | 3,000 |
| S078 | Turkey vulture | Roads | Finds carrion by smell | Carrion | Day | Circles bodies after 4 h | Hiss | 620 |
| S079 | Peacock | D28 and D11 | Displays in roads | Seeds | Day | Pecks its reflection in dark paint | Loud ay-aww | 180 |
| S080 | Monk parakeet | Power poles | Builds shared nests | Seeds | Day | Leaves transformer during blackout | Chatter | 1,700 |
| S081 | Northern mockingbird | Suburbs | Repeats ringtones and car alarms | Insects, fruit | Night | Dives at cats and faces | Copied melody | 1,300 |
| S159 | Reddish egret | D15 flats | Dances with open wings | Fish | Day | Moves to next flat | Guttural note | 120 |
| S160 | Black skimmer | D03 inlet | Skims lower bill | Fish | Dusk | Whole flock turns to face wind | Barking note | 290 |
| S161 | Belted kingfisher | D30 canals | Hovers over water | Fish | Day | Rattles at each boat | Rattle | 240 |
| S162 | Purple gallinule | D14 lilies | Walks on leaves | Seeds | Day | Hides under pads | Cackle | 310 |
| S163 | Swallow-tailed kite | D14 summer sky | Catches insects in flight | Insects | Day | Avoids airboats | Klee | 130 |

### Snakes (10)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S082 | Burmese python | D14 levees; invasive | Waits by warm roads | Mammals, birds | Night | Constricts at 1.5 m if attacked | Low hiss | 640 |
| S083 | Eastern diamondback | Pine islands | Coils under palmetto | Rodents | Dusk | Rattles at 5 m, strikes at 1.4 m | Dry rattle | 290 |
| S084 | Cottonmouth | Dark ponds | Holds ground with open mouth | Frogs, fish | Night | Strikes when blocked | Leaf vibration | 380 |
| S085 | Coral snake | Leaf litter, D28 | Rarely seen, reclusive | Snakes, lizards | Dawn | Hides head; bite is delayed poison | None | 130 |
| S086 | Corn snake | Farms | Climbs barns | Rodents | Night | Musks and escapes | Leaf slide | 760 |
| S087 | Eastern indigo snake | Tortoise burrows | Patrols large areas | Snakes | Day | Flattens neck; protected | Heavy slide | 55 |
| S088 | Green water snake | Canals | Swims at surface | Fish | Day | Dives from branches | Soft splash | 680 |
| S089 | Scarlet kingsnake | Pine bark | Nocturnal climber | Lizards | Night | Coils in a tight ball | None | 210 |
| S090 | Reticulated escapee | One hidden adult near D24 | Moves through storm drains | Rodents | Night | Fourteen-stage tracking event | Drain-scale scrape | 1 |
| S091 | Mountain ridge rattler | D18 rocks | Dens in winter | Mice | Day | Retreats uphill | Dull buzz | 160 |

### Mammals (20)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S092 | Florida panther | D14 and D17 | Avoids people, follows deer | Deer, hogs | Night | Stares for 3 s, then withdraws; attacks only if cornered | Chirp or scream | 24 |
| S093 | Black bear | D18 and D33 | Raids orchards and bins | Berries, honey | Dawn | Bluff-charges twice | Jaw pop | 150 |
| S094 | White-tailed deer | Fields and forest | Raises white tail | Leaves | Dawn | Freezes in headlights for 1.5 s | Snort | 1,400 |
| S095 | Key deer | D15 pine islands | Walks close to houses | Leaves | Dusk | Feeding it is fined $250 | Soft bleat | 180 |
| S096 | Feral hog | D17 cane | Roots fields in family groups | Roots, carrion | Night | Boar charges at 8 m | Grunt and squeal | 900 |
| S097 | Raccoon | All districts | Opens bins, washes food | Omnivore | Night | Carries stolen snack upstairs | Chitter | 2,100 |
| S098 | Virginia opossum | Suburbs | Climbs, eats ticks | Omnivore | Night | Plays dead for 40 s | Hiss | 1,200 |
| S099 | Nine-banded armadillo | Roadsides | Digs noisy holes | Insects | Night | Jumps upward when surprised | Leaf crash | 980 |
| S100 | Bobcat | Edges of D21 and D14 | Walks fence lines | Rabbits | Dusk | Runs when watched | Yowl | 210 |
| S101 | Coyote | D29 and D33 | Pairs use roads | Rodents, fruit | Night | Leads dogs away from pups | Group yips | 360 |
| S102 | Marsh rabbit | D14 and D29 | Swims from predators | Plants | Dusk | Zigzags into water | Thump | 1,500 |
| S103 | Eastern grey squirrel | Parks | Fakes burying nuts | Nuts | Day | Scolds from trunk | Chuck | 4,200 |
| S104 | Fox squirrel | D30 pines | Carries cones | Seeds | Day | Hides behind trunk | Slow bark | 430 |
| S105 | Grey fox | D28 and D33 | Climbs trees | Mice, fruit | Night | Vanishes into undergrowth | Hoarse bark | 250 |
| S106 | Mangrove bat colony | Bridge joints | Leaves at sunset | Insects | Night | Exits 20 minutes early before storm | Ultrasonic shimmer | 12,000 |
| S107 | Rhesus river troop | D30 island; introduced | Alpha tests visitors | Fruit | Day | Steals phones; exchange for fruit | Coo and bark | 70 |
| S108 | Zoo lion | D24 | Sleeps 16 h; responds to keepers | Meat | Dusk | Paces after alarms | Roar heard 5 km | 6 |
| S109 | Zoo Asian elephant | D24 | Matriarch leads three | Hay, fruit | Day | Recognises kind visitors | Rumble | 4 |
| S110 | Zoo gibbon | D24 | Dawn duet | Fruit | Dawn | Follows musical notes | Rising song | 8 |
| S111 | Zoo giraffe | D24 | Feeds from platform | Leaves | Day | Moves indoors in lightning | Night hum | 5 |

### Insects (16)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S112 | Monarch butterfly | D33 milkweed | Seasonal movement | Nectar | Day | Clusters below 13 C | None | 6,000 |
| S113 | Zebra longwing | D28 hammock | Roosts in groups | Pollen | Day | Returns to same branch | None | 2,500 |
| S114 | Dragonfly | Ponds | Holds territory | Mosquitoes | Day | Disappears before rain | Wing tick | 15,000 |
| S115 | Mosquito | Standing water | Follows breath | Nectar, blood | Dusk | Swarm raises irritation; repellent works 2 h | Whine | 90,000 |
| S116 | Lovebug | Highways in May and September | Paired slow flight | Nectar | Day | Covers windscreen until washed | Soft tapping | 70,000 |
| S117 | Cicada | Oaks | Synchronised heat chorus | Sap | Day | Stops when walked beneath | Electric buzz | 20,000 |
| S118 | Firefly | D33 meadows | Flashes in patterns | Larvae eat snails | Night | Dims near headlights | None | 12,000 |
| S119 | Honeybee | Orchards | Waggle dance | Nectar | Day | Attacks within 3 m of struck hive | Hum | 40,000 |
| S120 | Fire ant | Lawns | Forms rafts in floods | Omnivore | Day | Bites after standing 2 s on nest | None | 200,000 |
| S121 | Golden orb-weaver | Trails (arachnid managed in this group) | Web between trees | Insects | All hours | Retreats up web | Silk snap | 3,300 |
| S122 | Ghost orchid moth | D14 orchids | Visits one flower type | Nectar | Night | Attracted by ultraviolet lamp | Low flutter | 90 |
| S123 | Palmetto bug | Kitchens and drains | Flies at the worst moment | Scraps | Night | Runs from light; lowers hygiene rating | Dry scuttle | 80,000 |
| S124 | Praying mantis | Gardens | Turns head toward player | Insects | Day | Rises on forelegs | None | 2,700 |
| S125 | Blue dasher | D30 reeds | Perches with raised tail | Gnats | Day | Returns to same reed | Tick | 8,000 |
| S126 | Mole cricket | Sports lawns | Tunnels in wet ground | Roots | Night | Stops singing underfoot | Churr | 10,000 |
| S174 | Hercules beetle | D18 lower forest | Wrestles at sap | Sap | Night | Grips finger harmlessly | Wing motor | 800 |

### Mountain wildlife (14)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S127 | Elk | D18 meadow | Autumn rut | Grass | Dawn | Charges below 20 m in rut | Bugle | 160 |
| S128 | Mountain goat | D18 cliffs | Walks impossible ledges | Grass, lichen | Day | Pushes hikers near kids | Hoof on stone | 70 |
| S129 | Marmot | D18 rocks | Posts a sentry | Plants | Day | Whistles, revealing stealth | Sharp whistle | 280 |
| S130 | Pika | Scree | Collects hay piles | Grass | Day | Ducks under stone | Eep | 340 |
| S131 | Golden eagle | High thermals | Hunts marmots | Mammals | Day | Avoids helicopters for one day | Yelp | 18 |
| S132 | Peregrine falcon | Cliffs and towers | High-speed dive | Birds | Day | Dives on drones | Kak-kak | 34 |
| S133 | Raven | D18-D20 | Solves simple locks | Omnivore | Day | Remembers a player who hurts it | Deep croak | 420 |
| S134 | Mountain lion | D18 forest | Follows from above | Deer | Night | Leaves if faced and spoken to | Scream | 20 |
| S135 | Timber wolf | D18 north | Pack of six | Elk, deer | Night | Tests fleeing targets | Howl | 24 |
| S136 | Snowshoe hare | Snow line | Coat changes with season | Bark | Dawn | Freezes, then doubles back | Foot thump | 460 |
| S137 | Brook trout | D18 streams | Faces current | Insects | Dawn | Hides from shadow | Riffle splash | 1,100 |
| S138 | Timber beetle | Weak pines | Tunnels under bark | Wood | Summer | Fire raises numbers | Tapping | 30,000 |
| S139 | Mountain chickadee | Pine canopy | Stores seeds | Seeds | Day | Lands on a still open hand | Chick-a-dee | 1,500 |
| S140 | Spotted salamander | D18 pools | Walks on first warm rain | Worms | Night | Can be carried across road | None | 620 |

### Domestic animals (19)

| ID | Species | Habitat | Behaviour | Diet | Active | Reaction | Sound | Target population |
|---|---|---|---|---|---|---|---|---|
| S141 | Labrador mix | Homes and parks | Social, fetches | Dog food | Day | Approaches friendly voice | Bright bark | 1,300 |
| S142 | German shepherd | Police and homes | Guards and tracks | Dog food | All hours | Holds suspect by padded arm | Command bark | 420 |
| S143 | Beagle | Airport and suburbs | Follows scent | Dog food | Day | Sits by scented luggage | Bay | 360 |
| S144 | Island potcake | Beaches | Independent street dog | Scraps | Dusk | Trust grows over 3 meetings | Short woof | 280 |
| S145 | Chihuahua | D01 and D07 | Protects owner's bag | Dog food | Day | Barks at hats | Rapid yap | 650 |
| S146 | Greyhound rescue | D02 | Sleeps, sprints briefly | Dog food | Dawn | Afraid of loud exhausts | Whine | 110 |
| S147 | Mastiff | Junkyards | Guards a 25 m area | Dog food | Night | Gives two warnings | Chest bark | 150 |
| S148 | Swamp cur | D14 and D17 | Trees hogs and wards snakes | Dog food | Dawn | Returns to whistle | Loud chop bark | 210 |
| S149 | Street cat | D07 and D10 | Holds routes and doorways | Mice, scraps | Night | Leaves gifts for regular feeders | Meow | 2,300 |
| S150 | Siamese cat | D11 and D06 | Watches from windows | Cat food | Dusk | Complains until greeted | Long yowl | 180 |
| S151 | Horse | D28 and D17 | Grazes, bonds with rider | Hay | Day | Shies at horns | Neigh | 260 |
| S152 | Goat | D29 | Climbs parked cars | Plants | Day | Head-butts after teasing | Bleat | 330 |
| S153 | Rooster | D07 and D15 | Crows by streetlights | Seeds | Dawn | Chases below 1.5 m | Crow | 900 |
| S154 | Dairy cow | D29 | Queues for milking | Grass | Day | Blocks roads after storm | Moo | 700 |
| S155 | Pot-bellied pig | D33 | Opens gates | Vegetables | Day | Follows apple holder | Grunt | 80 |
| S156 | Parrot | Homes and bars | Repeats overheard names | Seeds | Day | May leak a mission address | Speech | 190 |
| S157 | Koi | Hotels and D11 | Gathers at footsteps | Pellets | Day | Dies if pond power fails for 8 h | Lip splash | 1,100 |
| S158 | Rabbit | D21 | Rests in hutches | Hay | Dawn | Hides from dogs | Soft thump | 430 |
| S173 | Miniature donkey | D33 market | Pulls cider cart | Hay | Day | Stops when scolded | Hee-haw | 12 |

## SYS-36. Dogs and companion trust

**1. Exact Mechanics & Inputs**

A dog offers Pet, Scold, Antagonise, Call, Stay, Guard, Follow, Walk, Fetch and Clean after suitable trust. Approach sideways and let it smell for the best response. Commands reach 18 m, or 45 m by whistle. Trained dogs search bags or scent, while beach dogs carry nets and safe rubbish. Hunting dogs only track licensed prey.

**2. States & Transitions**

UNSURE below 15 trust, FRIENDLY 15-39, BONDED 40-69 and LOYAL 70-100. Moods are playful, tired, afraid, protective and hurt. Scolding interrupts an action once; repeated scolding lowers trust. Antagonising can cause warning, chase or bite and always lowers trust.

**3. Edge Cases & Failure Modes**

A dog retreats at 25 health and cannot be killed while loyal companion protection is enabled. It never follows into unsafe water or a venue that forbids pets. Leaving a companion sends it home by a shown route. Leash physics limit force and unhook when snagged. Food theft by a dog is not charged as the player's crime.

**4. Persistence & World Impact**

Name, breed, owner, home, health, skills and three memories save. Walks become easier over weeks. Biscuit belongs to Walt and is never overwritten by adoption.

**5. Contextual HUD/UI Rules**

Ear, tail and voice show mood. Up to four commands appear through the smart button. A small paw appears when a companion is out of sight for 8 s.

**Acceptance checks**

- [ ] Petting requires a safe response
- [ ] Guard warnings precede aggression
- [ ] Leash, fetch and home routes recover from obstruction
