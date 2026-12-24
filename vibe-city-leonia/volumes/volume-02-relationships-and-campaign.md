# VIBE CITY: LEONIA, Volume 2

*Relationships and Campaign. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 6. Relationships
- Chapter 7. Six-Act Campaign
- Chapter 8. Individual Mission Specifications

---

# Chapter 6. Relationships

## SYS-15. Bond and communication

**1. Exact Mechanics & Inputs**

Luciana and Jordan have one bond value from 0 to 100, starting at 25 in P04. Calls answer in 4-12 s if schedules permit. Texts offer up to three sincere responses, including a delayed reply. Invite to join, date, rest or help. Location sharing has Never, When invited and Always settings, chosen separately by both characters. Conversations track agreement, honesty, care and conflict, not flattery alone.

**2. States & Transitions**

STRANGERS 0-19, ALLIES 20-39, FRIENDS 40-59, LOVERS 60-79 and HOME 80-100. Romance begins only through a mutual choice after I08; declining creates a deep-friendship route with equal power. A serious promise broken causes ARGUMENT, then SPACE for 1-3 days, then a repair scene. Repeating the same date within three days gives 40 percent benefit. Weekly gains cap at 18 outside missions.

**3. Edge Cases & Failure Modes**

No gift, date or money can force consent or erase a serious choice. Calls hold during pursuit unless urgent. If one is in custody or absent through an ending, memory scenes do not claim their physical presence. Contradictory partner orders cannot trap both in an argument loop.

**4. Persistence & World Impact**

Bond affects rescue time, partner accuracy, dialogue, shared purchase approval, final routes and selected animations. Below 20, the partner refuses risky requests but still completes required story duties. A relationship never lowers independent skill.

**5. Contextual HUD/UI Rules**

Bond appears only in the phone as a phrase and four recent moments. Conflict choices show tone and likely promise, not a hidden point value. Location sharing is visible to the person being shared.

**Acceptance checks**

- [ ] Romance and friendship both reach every ending with their appropriate dialogue
- [ ] No single gift changes bond above 3
- [ ] Consent can be withdrawn from every date without mission failure

## SYS-16. Dates and shared activities

**1. Exact Mechanics & Inputs**

Invite by phone or face to face. The partner evaluates mood, distance, clothing, schedule and preferences, then accepts, proposes another time or refuses. Both arrive physically. During the activity the player can lead, support or play together. Fourteen authored activities use distinct mechanics listed below.

**2. States & Transitions**

INVITED becomes PREPARING, TRAVELLING, TOGETHER, INTERRUPTED or COMPLETE. An emergency can pause it for 20 real minutes. Tardiness over 20 game minutes starts a real text reaction. The activity gives 2-7 bond with weekly limits.

**3. Edge Cases & Failure Modes**

Bad weather suggests a replacement rather than cancelling silently. A wounded partner may watch or ask to leave. Prohibited weapons stay in the vehicle. Leaving a person at sea or on a roof makes an actual rescue request. Co-op players choose their character's comfort state.

**4. Persistence & World Impact**

Photos, scores, jokes, preferred orders and unfinished conversations return later. Both possess the memory only if both attended. Venue staff recognise frequent visits.

**5. Contextual HUD/UI Rules**

A small route begins only after the invitation is accepted. Scores remain inside the game being played. A date does not display a romance meter.

**Acceptance checks**

- [ ] All fourteen activities start, pause, finish and recover from weather
- [ ] Neither character teleports in view
- [ ] Activity score never determines whether affection exists

| Activity | Input and shared mechanic | Good result | Interruption |
|---|---|---|---|
| Mini-golf | Set angle and power; partner reads slope | Private joke hole and trophy | Storm moves play under the canopy |
| Swimming pool | Match strokes or play breath games | Swim confidence | Injury changes it to conversation at edge |
| Skydiving | Link hands with balance inputs | Formation photograph | Wind above 38 km/h changes the day |
| Gym session | Spot each lift by watching form | Shared endurance gain | Fatigue changes to stretching |
| Beach visit | Walk, swim, sunscreen, chairs or shell search | Relaxation and fitness | Lightning clears the sand |
| Restaurant | Read menu, share dish, choose conversation | Favourite order memory | Closure offers takeaway |
| Nightclub | Dance by beat and personal space | Shared move | High intoxication ends dance |
| Rooftop lounge | Find a view, share quiet or meet strangers | Skyline portrait | Wind closes outdoor edge |
| Racing | Navigate or race separately | New mutual route | Crash prompts care before score |
| Boat trip | Steer and trim, or watch wildlife | Private anchorage | Squall offers shelter |
| Fishing | One rows while one casts | Cooked catch or release memory | No fish still completes the date |
| Shooting range | Safety check, breathing and target choice | Accuracy practice | Guilt state can lead to leaving |
| Cinema | Trade quiet remarks to scene timing | One line quoted later | Usher warning ends jokes, not date |
| Theme park | Queue game, ride pose and prize choice | Named soft toy | Ride stop becomes a sky conversation |

---

# Chapter 7. Six-Act Campaign

**Structure.** Prologue: 4 missions. Act I, Paradise: 10. Act II, Paradise Lost: 12. Act III, Underworld Cash: 12. Act IV, Neon Apex: 12. Act V, Peak: 12. Epilogue, What Remains: 5. Total: 67.

**The conspiracy.** During Hurricane Odalys, Silas Harrow diverted relief trucks and opened a floodgate. Celeste Van Aubrey bought storm bonds and flooded land. Senator Lyle Ashcombe controlled the recovery fund. Conrad Vail erased records. Commander Wade Pruitt closed the case. Together they call themselves the **Halcyon Compact**. Luciana robbed the courier carrying their payment ledger, so they framed her. Jordan saw the diverted convoy, so they discharged him.

| Act | Question | Turn | State of the pair |
|---|---|---|---|
| Prologue | Who left us in the water? | Dez sells them twice | Two strangers with one key each |
| I | Can we work together? | The black car has a plate | Capable partners |
| II | Who can be trusted? | Krog sells Room 9 | Homeless, tested and closer |
| III | What was stolen? | The storm itself was a business plan | Owners of a dangerous truth |
| IV | Can we enter power without becoming it? | The city goes dark | Public enemies or public legends |
| V | What does truth cost? | The gate opens again | One decision with two people inside it |
| Epilogue | What remains? | The coast wakes up | Together, apart or in memory |

**Seven ledger pieces.** L1 watch-exchange accounts (I08), L2 bond certificate (II03), L3 forged manifest (II10), L4 payment order (III08), L5 auction recording (III12), L6 donor book (IV09) and L7 archive index (V07). These seven missions are required and always provide their piece. The authenticity audit in V11 then marks each piece STRONG or DISPUTED. A wounded Noor (`noor_wounded`) disputes one piece and a dead Compact (`compact_dead`) disputes two. Swapped contracts (`contracts_swapped`), Order 77 (`order_authentic`), Elias in person (`elias_safe`) and the gate log (`gate_log`) each repair one disputed piece. The final count uses STRONG pieces, so it can range from 4 to 7.

**Croft trust** starts at 0. It gains 1 from the I09 loud branch, 1 from the II03 optional objective and 1 from the V04 stealth branch, and loses 1 from `annex_fire`.

**Gates.** Every mission also requires its act to be open. An act opens when the final mission of the previous act is complete. Missions outside the required chain remain available until the V11 decision.

| Ending | Choice in V11 | Requirements | Result |
|---|---|---|---|
| A. Open Water | Publish | 5 strong pieces, bond 60, Teo or satellite route available | Truth spreads; pair leaves together and may return under new names |
| B. Crown of Salt | Seize the Compact's assets | 4 strong pieces and three faction standings at 30, or profile 50 | Pair governs a profitable, watched coast |
| C. Quiet Ledger | Give evidence to Croft | 4 strong pieces and Croft trust 2 | Trial succeeds; one serves a reduced sentence while the other visits |
| D. What the Tide Takes | Trade the ledger, leave, or fail A-C requirements | Always available | One protagonist is lost in the mountain sequence; grief and unfinished justice shape the world |

The V11 decision screen states missing requirements before confirmation. Bond below 30 adds a voluntary departure scene in every ending. The lost character in ending D is the one not controlled during the final climb.

## SYS-17. Mission runtime and branching

**1. Exact Mechanics & Inputs**

Missions begin at a person, place or phone message after all gates pass. A beat graph owns objectives, actors and rules. Stealth and Loud are strategies that can mix. A branch becomes permanent only at its marked choice or confirmed event. Preparation can alter clothing, vehicle, crew and entry. Calm retry returns to the latest checkpoint; Full retry returns before preparation.

**2. States & Transitions**

LOCKED, AVAILABLE, OFFERED, ACTIVE, CHECKPOINT, FAILED, COMPLETE and ARCHIVED. Leaving the area gives a 20 s spoken reminder and then suspends if safe. Stars before a mission can block stealth contacts but never delete the mission. Emergency world events pause until a safe beat.

**3. Edge Cases & Failure Modes**

Critical actors have safe exit behaviour. A missing item is replaced by its story owner. Two missions cannot reserve the same named NPC. If a prerequisite flag comes from the alternative branch, the mission uses its stated alternate setup. Invalid state falls back to the last committed checkpoint and records diagnostics.

**4. Persistence & World Impact**

Commit writes payout, flags, relationships, evidence and world changes in one transaction. Failed attempts retain practice but not duplicated money. Replays are memory simulations and cannot change campaign flags; only their listed payout applies.

**5. Contextual HUD/UI Rules**

One objective of at most nine words fades after 6 s and returns on request. Optional goals appear when discovered. Branches receive no moral label. Checkpoint uses a small line for 1.5 s.

**Acceptance checks**

- [ ] Every branch reaches the next act or a declared ending
- [ ] Reload at each checkpoint preserves exactly one copy of rewards
- [ ] Replay cannot modify canonical flags
- [ ] Failure never locks the campaign

---

# Chapter 8. Individual Mission Specifications

**Reading payouts.** Clean money enters the bank, dirty money becomes cash on hand, and loot value enters a physical bag before the fence rate. A negative loot value is property lost. **Reading branches.** The two strategies end with a saved flag, shown in code style. Later text using that flag reads its actual state. If no dialogue-only branch is stated, the flag itself is the first consequence.

## Prologue: 4 missions

### P01. Landfall

Six years before the main story, Hurricane Odalys strikes. Luciana's crew robs a bank courier van while Jordan escorts relief trucks two streets away.

> Dez: "Thirty seconds, Lu. I can hold thirty seconds." He holds twenty.

- **Character requirement:** Luciana, then Jordan (forced switch)
- **Entry gates:** New game
- **Location:** D05, river underpass and Drawbridge Two
- **Supporting characters:** Desmond Calloway, Beatrice Okafor
- **Antagonists:** Bank courier guards; Silas Harrow by radio
- **Objectives:** Stop the van; take the grey bag; as Jordan, hold the convoy; witness the diversion

**Mission beats**

1. Luciana wades through a flooding underpass and learns movement.
2. Dez blocks the van with a tow truck.
3. The van lock opens with a three-pin tutorial.
4. Control passes to Jordan on the bridge.
5. Harrow orders four relief trucks away from the shelters.
6. Both see the same black car leading the trucks.
7. Dez drives off without Luciana and she is arrested.

- **Stealth branch:** Luciana disarms both guards from behind; `courier_unhurt` makes her sentence shorter in dialogue and Brandt begins lenient
- **Loud branch:** A guard is injured; `courier_hurt` makes Brandt begin strict and adds one weekly check-in in Act I
- **Optional objective:** Free the trapped motorist in the underpass within 90 s
- **Failure conditions:** Luciana drowns; the van escapes beyond 250 m; Jordan leaves the bridge
- **Checkpoints:** After the van lock; after the switch
- **Police heat:** Scripted 3 stars; no escape is possible
- **Evidence generated:** Luciana's face and clothing are recorded; the profile starts at 15 points

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Luciana receives a six-year sentence; Jordan receives a discharge without honours
- **Relationship consequences:** None yet; both store the shared memory `black_car`
- **District consequences:** The bridge scar and high-water marks remain in D05
- **Unlock rewards:** Main menu chapter replay; memory `black_car`
- **Replay:** Replayable from the phone calendar with fixed equipment; no payout

### P02. Gate Time

Luciana leaves Leonia State Prison with forty dollars, a bus voucher and an ankle monitor.

> Brandt: "The line on the map is not a suggestion. It also is not a cage. Which one it becomes is mostly paperwork."

- **Character requirement:** Luciana
- **Entry gates:** P01
- **Location:** D22 gatehouse, then a bus to D07
- **Supporting characters:** Nadia Brandt, Ruth Amberly, Esteban Fonte, Marisol Varela
- **Antagonists:** Officer Kemp, a gate guard who sells released prisoners' addresses
- **Objectives:** Collect belongings; fit the monitor; reach Little Havana before curfew

**Mission beats**

1. Choose what to say to Ruth at the last count.
2. Sign the property sheet, where one item is missing.
3. Brandt fits the monitor and explains green, amber and red boundaries.
4. Ride the bus and learn sitting, gaze and phone.
5. Find Marisol's shop closed to her.
6. Esteban offers coffee and a bed above the domino club.

- **Stealth branch:** Lift the missing ring from Kemp's desk without a camera; `ring_recovered` opens an early reconciliation scene with Marisol
- **Loud branch:** Accuse Kemp publicly; Kemp is suspended, `kemp_grudge` creates a prison guard enemy in II09
- **Optional objective:** Give the bus voucher to another released woman and walk to the next stop
- **Failure conditions:** Leave the green boundary for 120 s; miss curfew
- **Checkpoints:** After the monitor is fitted; on arrival in D07
- **Police heat:** None unless the player assaults an officer, which returns the mission to its checkpoint
- **Evidence generated:** Monitor telemetry begins recording location once per minute

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $40 | $0 | $120 |

- **Character consequences:** Luciana gains the monitor state GREEN and the skill Pocket Hands I
- **Relationship consequences:** Marisol relationship starts at 20 of 100, or 30 with the ring
- **District consequences:** D07 residents begin to recognise Luciana as Marisol's daughter
- **Unlock rewards:** Little Havana free roam; phone; contact Esteban
- **Replay:** Not replayable for reward; scene viewer only

### P03. Dry Dock

Jordan repossesses boats in the Keys and is offered a job that is slightly less legal than usual.

> Corbin: "Road's free, friend. Stopping's what costs."

- **Character requirement:** Jordan
- **Entry gates:** P02
- **Location:** D15, Dry Dock yard to Seven Span bridge
- **Supporting characters:** Beatrice Okafor, Yusra Haddam
- **Antagonists:** Deputy Lyle Corbin, a patrol officer who fines repo crews for cash
- **Objectives:** Recover the pickup and boat trailer; cross the bridges; deliver to Yusra

**Mission beats**

1. Inspect a storm-damaged marina on foot.
2. Break the steering lock on a Brandt Mule.
3. Reverse the trailer down a ramp with camera assistance.
4. Drive the bridge chain in crosswind.
5. Corbin signals a stop.
6. Pay, talk or run.
7. Yusra shows a crate stamped with the convoy number.

- **Stealth branch:** Pay or persuade Corbin; `corbin_paid` makes him a purchasable contact for the Keys
- **Loud branch:** Outrun him; `corbin_burned` places a permanent speed trap at Seven Span until Act II ends
- **Optional objective:** Deliver the boat with less than 10 percent damage
- **Failure conditions:** Trailer lost in water; vehicle destroyed; arrest
- **Checkpoints:** After the ramp; before the traffic stop; after the pursuit
- **Police heat:** 0 stealth, 1 star loud
- **Evidence generated:** Vehicle and plate if Jordan runs

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $300 | $900 | $0 |

- **Character consequences:** Jordan learns Vehicle Theft I
- **Relationship consequences:** Beatrice friendship starts at 50
- **District consequences:** Keys patrol frequency plus 10 percent after the loud branch
- **Unlock rewards:** Dry Dock garage slot; boat controls; Yusra's races
- **Replay:** Replayable as a time trial with trailer damage scoring

### P04. Two Keys

Dez finds both strangers a simple collection job, sold separately to each of them as solo work.

> Jordan: "He told me you'd be nobody." Luciana: "Funny. He told me you'd be late."

- **Character requirement:** Both; first manual switch
- **Entry gates:** P02 and P03
- **Location:** D01, Marlow Hotel service level
- **Supporting characters:** Walt Prosser, Desmond Calloway
- **Antagonists:** Desmond Calloway, two Casa Belmonte collectors
- **Objectives:** Enter the storage cage; take the case; survive the double-cross; find shelter

**Mission beats**

1. Luciana enters through the laundry.
2. Jordan enters through the loading bay.
3. They meet at the same case holding two keys.
4. Short stand-off with three replies.
5. Dez locks the gate and calls the police.
6. Cooperative escape with one switch over a wall and one while driving.
7. Walt rents them Room 9 without asking why.

- **Stealth branch:** Leave through the kitchen in uniforms; `belmonte_unaware` means the family does not know their faces until I06
- **Loud branch:** Fight the collectors; `belmonte_marked` puts one ambush in I03
- **Optional objective:** Take the hotel's guest ledger, which reveals Dez's alias
- **Failure conditions:** Either protagonist is incapacitated; police reach the loading bay after 180 s
- **Checkpoints:** At the case; at the gate; on entering the car
- **Police heat:** 1 star stealth, 2 stars loud
- **Evidence generated:** Stealth leaves uniform descriptions; loud leaves two faces on CCTV

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $1,500 | $800 |

- **Character consequences:** Both now have separate criminal profiles
- **Relationship consequences:** Bond starts at 25; the stand-off reply changes it by -5, 0 or +5
- **District consequences:** D01 hotels add one guard for 7 days
- **Unlock rewards:** Safehouse Sea Grape Motel Room 9; protagonist switching; partner phone contact
- **Replay:** Replayable; payout reduced to 40 percent

## Act I: 10 missions

### I01. Curfew Math

Esteban teaches that a good thief measures before touching anything.

> Esteban: "Everyone looks at the door. Look at who holds it."

- **Character requirement:** Luciana
- **Entry gates:** P04; monitor GREEN
- **Location:** D07, Banco Alameda street front
- **Supporting characters:** Esteban Fonte, Percy Ndiaye
- **Antagonists:** Suspicious guard Arturo Pell
- **Objectives:** Record three guard cycles; photograph two cameras; return before 21:00

**Mission beats**

1. Order coffee at the window facing the bank.
2. Time the guard with the watch interaction.
3. Follow the armoured car on foot for two blocks.
4. Photograph the alley camera.
5. Choose whether to enter the lobby.
6. Report findings on dominoes used as a floor plan.

- **Stealth branch:** Stay unseen; `bank_plan_clean` adds a preparation bonus to III08
- **Loud branch:** Trigger Pell's suspicion; `bank_alerted` adds a camera to III08 but yields his key schedule
- **Optional objective:** Return the coffee cup to earn the owner's trust
- **Failure conditions:** Curfew broken; Pell photographs Luciana
- **Checkpoints:** After each recorded cycle
- **Police heat:** None
- **Evidence generated:** Loitering entry only in the loud branch

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $400 | $0 |

- **Character consequences:** Observation I
- **Relationship consequences:** Esteban +5
- **District consequences:** Bank camera count may rise by 1
- **Unlock rewards:** Reconnaissance camera mode; Percy as contact
- **Replay:** Replayable with new guard timings

### I02. Corner Prices

Renata Odom asks for a fake protection collector to be robbed of what he stole from local shops.

> Renata: "I could do it. Then it's a war. You do it, it's weather."

- **Character requirement:** Jordan or Luciana
- **Entry gates:** P04
- **Location:** D10, five shops along Lyric Row
- **Supporting characters:** Renata Odom, Dante Pruett
- **Antagonists:** Collector Lyman Cross
- **Objectives:** Identify Cross; recover five envelopes; return or keep them

**Mission beats**

1. Speak to shop owners with one missing piece of information each.
2. Tail Cross through the underpass.
3. Take the bag by lift, trick or fight.
4. Avoid his cousin's van.
5. Decide at the theatre who receives the money.

- **Stealth branch:** Swap the bag; `cross_unaware` lets Cross lead the player to a second cache worth $1200
- **Loud branch:** Beat Cross in public; `cross_humiliated` ends the racket now but closes the cache
- **Optional objective:** Return all five envelopes personally
- **Failure conditions:** Cross dies before revealing the bag; the player hurts a shopkeeper
- **Checkpoints:** When Cross is identified; when the bag changes hands
- **Police heat:** 0 stealth, 1 star loud
- **Evidence generated:** Witness descriptions in the loud branch, weakened by local loyalty

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $1,100 | $0 |

- **Character consequences:** Returning the money lowers profile by 3 points
- **Relationship consequences:** Tidewater Nine +8 if returned, +2 if kept
- **District consequences:** D10 shop prices -5 percent for 14 days if returned
- **Unlock rewards:** Tidewater Nine lookout service; boxing gym
- **Replay:** Replayable with different route

### I03. Borrowed Chrome

Tomasin wants a rigged race car removed from its owner's showroom before it kills someone.

> Kenji: "Somebody tuned this to fail on turn three. That's not theft you did. That's first aid."

- **Character requirement:** Jordan
- **Entry gates:** P04; one tier-1 theft completed
- **Location:** D02 showroom to D26 service gate
- **Supporting characters:** Tomasin Reyes-Holt, Kenji Arlo
- **Antagonists:** Showroom owner Piers Halloran; Belmonte ambush if `belmonte_marked`
- **Objectives:** Steal the Ishikari Kaze R; deliver it below 25 percent damage

**Mission beats**

1. Scan the car and read its alarm type.
2. Enter by test drive or skylight.
3. Defeat a tier-2 immobiliser puzzle.
4. Drive 6 km while the throttle sticks.
5. Kenji exposes the tampering.
6. Decide whether to return, rebirth or crush it.

- **Stealth branch:** Complete a test drive under a false licence; `halloran_fooled` keeps the showroom open for discounts
- **Loud branch:** Drive through the glass; `halloran_ruined` closes the showroom for 10 days
- **Optional objective:** Reach 200 km/h with the faulty throttle
- **Failure conditions:** Car destroyed; delivery after 8 minutes
- **Checkpoints:** After theft; at the causeway
- **Police heat:** 1 star stealth if discovered, 2 stars loud
- **Evidence generated:** Vehicle and plate; glass-cut blood trace in the loud branch

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $2,600 | $0 |

- **Character consequences:** Vehicle Theft II becomes purchasable
- **Relationship consequences:** Tomasin +10; Partner bond +2 if Luciana supplies the licence
- **District consequences:** Night race events begin in D02
- **Unlock rewards:** Race calendar; Kenji's tuning stages 1 and 2
- **Replay:** Replayable against the clock

### I04. The Concierge

A guild job requires a guest name, not a weapon: Room 1204 of the Halcyon Bay hotel.

> Bianca: "We've never met." Luciana: "That's what you said last quarter."

- **Character requirement:** Luciana
- **Entry gates:** I01; extended curfew or a paid evening permit
- **Location:** D04, Halcyon Bay hotel
- **Supporting characters:** Mina Solberg, Kaya Whitlock
- **Antagonists:** Bianca Thorne; house detective Orrin Tate
- **Objectives:** Obtain a uniform; learn the guest's name; copy the room card; photograph a contract

**Mission beats**

1. Choose florist, inspector or guest disguise.
2. Build three facts that agree with each other.
3. Speak to reception, where a contradiction costs credibility.
4. Reach floor
12. 
5. Photograph a storm-bond contract naming Meridian Circle.
6. Leave while Tate compares the guest list.

- **Stealth branch:** Finish with credibility above 60; `thorne_favor` places Luciana on Bianca's staff list for IV01
- **Loud branch:** Pull the fire alarm; `thorne_enemy` blocks that list and requires a stolen invitation in IV01
- **Optional objective:** Fix a guest's ruined dress to gain a second identity
- **Failure conditions:** Credibility reaches 0; the contract is destroyed
- **Checkpoints:** On obtaining the uniform; at floor 12
- **Police heat:** 0 stealth, 2 stars loud
- **Evidence generated:** Clothing and voice record; the disguise separates it from Luciana unless facial confidence passes 55

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $1,800 | $1,500 |

- **Character consequences:** Social Engineering II
- **Relationship consequences:** Kaya +5; Mina +5
- **District consequences:** The hotel rotates its uniforms for 5 days
- **Unlock rewards:** Impersonation dialogue; disguise shop
- **Replay:** Replayable with another disguise

### I05. Work Release

Brandt offers an honest extension of the boundary if Luciana holds a verified job for three days.

> Marisol: "The seam doesn't care that you're sorry. Do it again."

- **Character requirement:** Luciana
- **Entry gates:** P02; no active stars
- **Location:** D07 Marisol's shop and D05 supervision office
- **Supporting characters:** Nadia Brandt, Marisol Varela, Simone Achebe
- **Antagonists:** Curfew, temptation and an anonymous complaint
- **Objectives:** Complete three shifts; answer the complaint; attend the review

**Mission beats**

1. Tailoring shift with measuring and pressing interactions.
2. Delivery route planned within the amber line.
3. Dez's associate leaves stolen goods in the parcel.
4. Return, hide or expose the goods.
5. Hearing with three selected facts.
6. The new boundary appears.

- **Stealth branch:** Report the parcel quietly; `brandt_trust` extends the boundary to all metro districts until 23:00
- **Loud branch:** Confront the associate and break curfew; `brandt_doubt` extends it only to D05 and D07 until 22:00
- **Optional objective:** Finish a wedding dress to Marisol's standard
- **Failure conditions:** Miss two shifts; test positive for intoxication
- **Checkpoints:** After each shift
- **Police heat:** None
- **Evidence generated:** Employment record that lowers patrol suspicion

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $640 | $0 | $0 |

- **Character consequences:** Profile decays by 5 points; tailoring perk
- **Relationship consequences:** Marisol +15 for the dress; Brandt +10 or -5
- **District consequences:** Marisol's shop gains two regular customers
- **Unlock rewards:** Legitimate boundary extension; tailoring alterations
- **Replay:** Shifts remain available as a side job

### I06. Sunday Best

Casa Belmonte needs waiters for a wedding, and Dez has been seen on the guest list.

> Ottavia: "My son invites wolves to watch the sheep. You two at least carry the plates."

- **Character requirement:** Both
- **Entry gates:** I04 or I05
- **Location:** D28 Belmonte estate
- **Supporting characters:** Santo Vieri, Desmond Calloway
- **Antagonists:** Raffaele Belmonte, Ines Carrow
- **Objectives:** Serve without mistakes; find Dez; copy Rafe's debt book

**Mission beats**

1. Luciana serves three tables under observation.
2. Jordan parks guests' cars and searches one.
3. Dez pretends not to know them.
4. Rafe publicly insults a servant and the player chooses a reaction.
5. Copy the debt book during the toast.
6. Ottavia speaks privately to one of them.

- **Stealth branch:** Copy without absence longer than 90 s; `ottavia_curious` opens a peaceful route in III09
- **Loud branch:** Expose Dez during the toast; `wedding_ruined` turns Rafe hostile but makes Dez easier to corner in I10
- **Optional objective:** Win the kitchen staff's card game
- **Failure conditions:** Three service mistakes; weapon seen; Dez dies
- **Checkpoints:** Before the toast; after copying
- **Police heat:** 0 stealth; private guards only in the loud branch
- **Evidence generated:** Household guards share faces with F03, not police

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $2,200 | $900 |

- **Character consequences:** Formal Service disguise permanent
- **Relationship consequences:** Bond +4 when both reach the terrace for a dance
- **District consequences:** D28 guard patrols double for 3 days in the loud branch
- **Unlock rewards:** Belmonte contact; formalwear shop
- **Replay:** Replayable from the calendar as "The Rehearsal Dinner" with different guests

### I07. Low Tide

A sunk Blue Manifest launch lies on a sandbar until the tide returns in eleven minutes.

> Yusra: "The sea gives you eleven minutes. She has never once given twelve."

- **Character requirement:** Jordan
- **Entry gates:** P03
- **Location:** D03 inlet
- **Supporting characters:** Yusra Haddam
- **Antagonists:** Pavel Lindqvist's salvage crew
- **Objectives:** Reach the launch; free the engine crate; push the skiff off sand; escape before high tide

**Mission beats**

1. Read tide direction from floats.
2. Wade while carrying a pry bar.
3. Open two hull panels under breath limits.
4. Physically push the beached skiff with timed effort.
5. Leave between swells while a rival boat approaches.

- **Stealth branch:** Use the tide to hide the skiff's wake; `lindqvist_blind` keeps the launch loss blamed on the storm
- **Loud branch:** Ram the salvage boat; `lindqvist_grudge` strengthens the boss in II10
- **Optional objective:** Rescue a stranded dolphin with Yusra
- **Failure conditions:** Crate lost; tide passes 1.1 m before departure; drowning
- **Checkpoints:** On reaching the hull; on freeing the skiff
- **Police heat:** 0 stealth, 1 star marine unit loud
- **Evidence generated:** Boat registration in the loud branch

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $3,100 | $2,400 |

- **Character consequences:** Swimming endurance +3
- **Relationship consequences:** Yusra +8
- **District consequences:** Marine patrol passes double for 4 days after the loud branch
- **Unlock rewards:** Physical push mechanic for all beached boats; personal skiff
- **Replay:** Replayable at each spring tide

### I08. Double Booking

The first planned partnership job targets a jeweller who holds two sets of accounts.

> Luciana: "Tell me that's a coincidence." Jordan: "I followed that car for two miles in the rain. That's not a coincidence. That's a plate."

- **Character requirement:** Both, simultaneous roles
- **Entry gates:** I02, I03 and I04
- **Location:** D05, Harcourt & Lisle jewellery exchange
- **Supporting characters:** Percy Ndiaye, Kaya Whitlock
- **Antagonists:** Owner Gerard Lisle; Aegis Sable guards
- **Objectives:** Control the lobby; open the safe; take the watch tray and second ledger; leave by river or street

**Mission beats**

1. Pick approach, vehicle, clothing and exit on Percy's board.
2. Luciana takes an appraisal appointment.
3. Jordan holds the alley.
4. Switch at the safe for a tactile dial puzzle.
5. The silent alarm starts a 140 s clock.
6. Escape through the arcade or by boat.
7. The ledger contains the black car's registration.

- **Stealth branch:** Closing-time entry; `lisle_silent` means Lisle never reports the ledger and L1 remains secret
- **Loud branch:** Daytime robbery; `lisle_public` puts both on the news and raises Croft's file to active
- **Optional objective:** Take only insured goods, marked by blue tags
- **Failure conditions:** Hostage killed; clock reaches 0 with both inside; ledger left behind
- **Checkpoints:** After planning; at the safe; on exit
- **Police heat:** 1 star stealth, 3 stars loud
- **Evidence generated:** Stealth leaves tool marks; loud records duo identification and clothing

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $14,000 | $22,000 |

- **Character consequences:** Each protagonist gains 1 skill point
- **Relationship consequences:** Bond +8 if nobody is hurt, +3 otherwise
- **District consequences:** Jewellery stores citywide raise security tier by 1 for 10 days
- **Unlock rewards:** Ledger piece L1; planning board; fence network
- **Replay:** Replayable through the planning board with rotated safe and guards; 35 percent payout

### I09. Croft's Table

Detective Croft invites whichever partner left more evidence for a conversation, not an arrest.

> Croft: "I don't need you to confess. I need you to notice which question scares you."

- **Character requirement:** Determined by the higher evidence score
- **Entry gates:** I08
- **Location:** D05 police headquarters
- **Supporting characters:** Simone Achebe
- **Antagonists:** Imani Croft
- **Objectives:** Survive the interview; learn what Croft knows; choose whether to hint at the convoy

**Mission beats**

1. The partner reviews outfits and alibis at home.
2. Croft lays out photographs that the player truly left behind.
3. Each answer must match world state.
4. Simone may interrupt twice.
5. Croft mentions Hurricane Odalys.
6. Leave with or without a card.

- **Stealth branch:** Consistent answers; `croft_uncertain` erases one intelligence category
- **Loud branch:** Refuse and insult Commander Pruitt's name; `croft_focused` starts a persistent case but raises Croft trust by 1
- **Optional objective:** Notice the closed convoy file on the shelf
- **Failure conditions:** Contradict three facts, which leads to a night in custody and $1500 bail, not a reload
- **Checkpoints:** Before entering
- **Police heat:** None; stars cannot begin inside
- **Evidence generated:** Removes or adds one confirmed category

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Speech checks unlock
- **Relationship consequences:** Partner outside waits: bond +2
- **District consequences:** Police HQ becomes a visitable interior
- **Unlock rewards:** Croft contact; case board in the phone
- **Replay:** Not replayable because it reads live evidence

### I10. Paradise Tax

Rafe demands forty percent of the jewellery job, and Dez is how he learned of it.

> Dez: "They paid me to leave you, Lu. They paid me more than the van had in it."

- **Character requirement:** Both
- **Entry gates:** I06, I07 and I08
- **Location:** D04 Azure Room nightclub and jetty
- **Supporting characters:** Marcus Odom or Tomasin Reyes-Holt as chosen backup
- **Antagonists:** Raffaele Belmonte, Desmond Calloway
- **Objectives:** Reach the back office; end the claim; decide Dez's fate

**Mission beats**

1. Choose the backup faction.
2. Enter as guests or through the jetty.
3. Rafe's table offers a deal.
4. The lights fail and the club empties.
5. Chase Dez along pontoons.
6. Dez reveals who hired him six years ago.
7. Release, recruit, hand over or kill him.

- **Stealth branch:** Turn Ottavia's accountant against Rafe; `rafe_disgraced` leaves F03 neutral
- **Loud branch:** Break Rafe's crew; `rafe_vendetta` starts Belmonte ambushes until III09
- **Optional objective:** Pay the bartender's tab, which later provides a witness
- **Failure conditions:** Dez dies before the reveal; civilians killed exceed 0
- **Checkpoints:** At the office; at the pontoon
- **Police heat:** 1 star stealth, 3 stars loud
- **Evidence generated:** Club policy forbids cameras, so only witness reports exist

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $9,000 | $4,000 |

- **Character consequences:** Killing Dez adds 12 profile points; sparing him adds none
- **Relationship consequences:** Bond +6 if both agree on Dez, -6 if the player overrides the partner
- **District consequences:** Azure Room closes for 6 days in the loud branch
- **Unlock rewards:** Act II; `dez_alive` or `dez_dead`; Azure Room VIP desk
- **Replay:** Replayable, with Dez replaced by a rival courier after the first completion

## Act II: 12 missions

### II01. Salt in the Engine

Anselm Krog offers steady work if the pair can move one sealed container without asking its weight.

> Mirela: "Paper says sofas. Scale says sofas don't breathe."

- **Character requirement:** Jordan
- **Entry gates:** I10
- **Location:** D12 to D31
- **Supporting characters:** Anselm Krog, Mirela Danso
- **Antagonists:** Iron Pelicans road crew
- **Objectives:** Load; pass the weighbridge; reach the rail yard; notice the wrong weight

**Mission beats**

1. Drive a Brandt Hauler 9 through tunnel traffic.
2. Mirela signals the weight is off by 900 kg.
3. Pelicans box the truck in.
4. Protect the coupling.
5. Hear knocking inside the container and choose to open it.

- **Stealth branch:** Reroute through the port service road; `pelicans_unharmed` permits negotiation in II04
- **Loud branch:** Fight on the expressway; `pelicans_bloodied` makes II04 a hostile escort
- **Optional objective:** Open the container and free a stowaway family
- **Failure conditions:** Trailer detached for 60 s; cargo damage above 50 percent
- **Checkpoints:** After the weighbridge; after the ambush
- **Police heat:** 0 stealth, 2 stars loud
- **Evidence generated:** Truck livery and plate

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $4,000 | $5,000 | $0 |

- **Character consequences:** Heavy-vehicle handling I
- **Relationship consequences:** Bond +3 if the family is freed and Luciana finds them a home
- **District consequences:** The family appears later as staff at a D08 bakery
- **Unlock rewards:** Port jobs; heavy truck class
- **Replay:** Replayable with random cargo

### II02. Wet Ground

Delmar Yoakum knows where the convoy trucks were driven and wants proof of character first.

> Delmar: "City folks ask how deep. Ask how it was yesterday."

- **Character requirement:** Jordan
- **Entry gates:** I10
- **Location:** D14
- **Supporting characters:** Delmar, Ruthanne and Juniper Yoakum, Clement Dufresne
- **Antagonists:** Poacher Rusk Tolliver; the swamp
- **Objectives:** Learn the airboat; survive a night; recover the stolen brood eggs

**Mission beats**

1. Clement teaches throttle and rudder.
2. The engine fails in saw grass.
3. Make shelter, purify water and avoid a python.
4. Track Tolliver by prop wash.
5. Recover the eggs.
6. See the drowned relief plane.

- **Stealth branch:** Take the eggs while Tolliver sleeps; `kin_respect_quiet` grants the hidden dock
- **Loud branch:** Sink his boat; `kin_respect_loud` grants a swamp-tuned engine instead
- **Optional objective:** Return without killing any animal
- **Failure conditions:** Eggs lost; hypothermia; mauling
- **Checkpoints:** At shelter; at the poacher camp
- **Police heat:** None; rangers respond only to a flare
- **Evidence generated:** None retained in the marsh for more than 6 hours

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $1,200 | $600 |

- **Character consequences:** Wetland Survival I; infection risk if wounds stay untreated
- **Relationship consequences:** Delmar +10
- **District consequences:** Alligator population rises 6 percent over the next season
- **Unlock rewards:** Airboats; Yoakum fish camp safe bed
- **Replay:** Survival night replayable

### II03. Chain of Custody

The original courier bag is still in a county evidence store and will be destroyed on Friday.

> Finnegan: "Thirty-one years. Nobody steals from Evidence. They just stop asking for it."

- **Character requirement:** Luciana
- **Entry gates:** I09
- **Location:** D05 evidence annex
- **Supporting characters:** Tobias Finch, Simone Achebe
- **Antagonists:** Commander Wade Pruitt; clerk Dolores Finnegan
- **Objectives:** Enter legally or otherwise; find box 1189; leave a believable substitute

**Mission beats**

1. Choose legal petition, cleaner disguise or roof route.
2. Learn the numbering logic.
3. Avoid motion shelves.
4. Find the box already opened.
5. Take the bond certificate missed by the first thief.
6. Pruitt arrives early.

- **Stealth branch:** Substitute the certificate; `pruitt_ignorant` delays his raid in II12 by 60 s
- **Loud branch:** Burn the aisle to hide the theft; `annex_fire` also erases three open cases against the player and harms Croft trust by 1
- **Optional objective:** Place a missing-person file on Croft's desk, which raises Croft trust by 1
- **Failure conditions:** Finnegan is injured; certificate destroyed
- **Checkpoints:** At box row 11; on leaving
- **Police heat:** 0 stealth, 3 stars loud
- **Evidence generated:** Lock and dust traces; fire removes physical evidence but creates an arson investigation

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Evidence Handling skill opens
- **Relationship consequences:** Simone +8 with the petition, -4 with fire
- **District consequences:** Annex closes for 12 days after fire and 20 local cases collapse
- **Unlock rewards:** Ledger piece L2; evidence tampering activity
- **Replay:** Not replayable; later annex contracts use a new layout

### II04. Pelican Crossing

Greta Stroud will trade passage on the highway for one escort without bloodshed inside her club.

> Greta: "I've buried better men for less. Don't make me good at it."

- **Character requirement:** Both
- **Entry gates:** II01
- **Location:** D16 to D31
- **Supporting characters:** Greta Stroud, Lourdes Pike, Jonah Stroud
- **Antagonists:** Rebel members led by Bastian Rook, only if `pelicans_bloodied`; otherwise state patrol
- **Objectives:** Protect the club convoy; discover the informant; decide Jonah's future

**Mission beats**

1. Ride in staggered formation.
2. Keep spacing to remain unnoticed.
3. A decoy stops for fuel.
4. Jonah confesses to calling the police.
5. Tell Greta, lie for him or let him leave.

- **Stealth branch:** Convince Jonah to leave with Beatrice; `jonah_free` makes him a mechanic in III01
- **Loud branch:** Hand him to the vote; `jonah_punished` grants F02 +12 but removes a mechanic
- **Optional objective:** Win the unplanned sprint to the pier
- **Failure conditions:** Greta incapacitated; convoy loses 3 riders
- **Checkpoints:** At the fuel stop; at the bridge
- **Police heat:** 1 star stealth, 2 stars loud
- **Evidence generated:** Club colours identify the convoy, not the players if helmets are worn

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $7,500 | $0 |

- **Character consequences:** Motorcycle Handling II
- **Relationship consequences:** Bond +4 for sharing one motorcycle on the final leg
- **District consequences:** D16 bar prices fall 10 percent for allies
- **Unlock rewards:** Motorcycle club contracts; pier garage
- **Replay:** Replayable with changed route

### II05. Nobody's Ninth

Aegis Sable evicts a whole block in Overtown while Tidewater Nine prepares for a fight it cannot win.

> Opal: "They brought helmets. We brought altos."

- **Character requirement:** Jordan and Luciana
- **Entry gates:** I02
- **Location:** D10 Lyric Row
- **Supporting characters:** Marcus and Renata Odom, Opal Jeantin, Simone Achebe
- **Antagonists:** Bryce Tolland
- **Objectives:** Delay the crew; find the forged deed; keep the residents safe

**Mission beats**

1. Fill sandbags or build barricades with neighbours.
2. Luciana searches the site office for the deed.
3. Jordan holds three doors using nonlethal force.
4. Opal's choir occupies the street.
5. Present the deed or defeat Tolland.

- **Stealth branch:** Serve an injunction; `block_saved_law` keeps the houses and brings a legal fund
- **Loud branch:** Beat Tolland; `block_saved_force` keeps the houses but doubles Aegis patrols for 10 days
- **Optional objective:** Protect the theatre piano
- **Failure conditions:** Any resident dies; two houses are demolished
- **Checkpoints:** After the deed; before Tolland
- **Police heat:** 0 with injunction, 2 stars loud
- **Evidence generated:** Tolland's body camera records faces unless disabled

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $1,500 | $0 | $0 |

- **Character consequences:** Profile -4 through the peaceful branch
- **Relationship consequences:** Tidewater Nine +15; Bond +4
- **District consequences:** Failure of a house removes its residents permanently; success opens a community kitchen
- **Unlock rewards:** Theatre venue; block defence world events
- **Replay:** Not replayable; smaller eviction events recur

### II06. Glass House

A row of empty squares appears on Luciana's phone and asks her to steal her own prison photograph.

> Priya: "Everyone wants to be invisible. I sell something rarer. I sell boring."

- **Character requirement:** Luciana
- **Entry gates:** I04
- **Location:** D09 Blank Canvas gallery and data centre
- **Supporting characters:** Priya Nandakumar, Felix Osterberg, Kaya Whitlock
- **Antagonists:** Aegis Sable remote team, agent Sixteen
- **Objectives:** Solve the gallery puzzle; enter the server hall; remove the photograph; copy camera access

**Mission beats**

1. Read ultraviolet marks across four paintings.
2. Align their timestamps.
3. Enter behind a delivery robot.
4. Move between cooling-fan noise cycles.
5. Choose which second person's record to delete.
6. Priya reveals the trial was real.

- **Stealth branch:** Leave no session trace; `parade_member` grants camera loops at half price
- **Loud branch:** Overload the hall; `parade_client` grants normal prices and deletes facial records for 7 days
- **Optional objective:** Delete the record of Tess Marrow
- **Failure conditions:** Coolant alarm lasts 45 s; photograph remains
- **Checkpoints:** After the puzzle; at rack C
- **Police heat:** 0 stealth, 2 stars loud
- **Evidence generated:** Electronic trace only; physical trace if Luciana touches uncovered racks

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $3,500 | $0 |

- **Character consequences:** Digital Intrusion I as a puzzle skill
- **Relationship consequences:** Priya +10
- **District consequences:** Cameras in D09 fail for 24 h after the loud branch
- **Unlock rewards:** Camera service; vehicle scanner upgrade
- **Replay:** Puzzle layouts rotate weekly

### II07. The Long Shift

Jordan accepts a uniform from the company that evicted his friends.

> Vail: "You notice exits before faces. Good. Faces lie."

- **Character requirement:** Jordan
- **Entry gates:** II05
- **Location:** D06 Aegis Tower
- **Supporting characters:** Noor Castellane, Gideon Marsh
- **Antagonists:** Conrad Vail, Bryce Tolland if not hospitalised
- **Objectives:** Work one full shift; learn patrol language; reach the archive; decide about Noor

**Mission beats**

1. Pass the interview using true facts.
2. Patrol and correct three deliberate faults.
3. Stop an actual intruder.
4. Archive entry during a drill.
5. Noor discovers Jordan.
6. Trust her, threaten her or leave.

- **Stealth branch:** Keep the job; `aegis_badge` lets Jordan enter lobbies through Act III
- **Loud branch:** Escape by window cradle; `aegis_wanted` disables badges but grants the armoured route list
- **Optional objective:** Eat lunch with Gideon, unlocking his later surrender
- **Failure conditions:** Fail four checks; draw a weapon
- **Checkpoints:** After interview; after lunch; at the archive
- **Police heat:** None while employed; 2 stars loud
- **Evidence generated:** Payroll identity in the stealth branch, face capture in the loud branch

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $480 | $0 | $0 |

- **Character consequences:** Jordan learns Guard Etiquette
- **Relationship consequences:** Noor becomes 0, 20 or 40 trust
- **District consequences:** Aegis patrol timing becomes visible on the map in owned districts
- **Unlock rewards:** Guard disguise; armoured car activity
- **Replay:** Shift available as a paid job while `aegis_badge` lasts

### II08. Flood Stage

A tropical storm raises Grassrivers and someone keeps the west gate closed.

> Ingrid: "Water doesn't stop at a gate. Somebody tells it to."

- **Character requirement:** Both
- **Entry gates:** II02
- **Location:** D14 levee and Marsh Clinic
- **Supporting characters:** Ruthanne Yoakum, Ingrid Falk
- **Antagonists:** Two Harrow contractors; rising water
- **Objectives:** Evacuate eleven patients; open the levee gate; secure proof of tampering

**Mission beats**

1. Pilot rescue trips with weight limits.
2. Switch between boat and gate house.
3. Crank the gate by hand under current.
4. Stop contractors erasing the log.
5. Choose the last trip: patients or records.

- **Stealth branch:** Take the log quietly and flood the control hut later; `gate_log` strengthens V10
- **Loud branch:** Hold the hut in a gunfight; `gate_broken` drains the marsh faster but weakens the levee for V10
- **Optional objective:** Rescue the clinic's dog
- **Failure conditions:** More than two patients lost; levee breaks
- **Checkpoints:** After four patients; after the gate
- **Police heat:** None; emergency services are overwhelmed
- **Evidence generated:** Storm destroys all external traces

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $2,500 | $0 | $0 |

- **Character consequences:** Swimming endurance +4; cold exposure injury possible
- **Relationship consequences:** Bond +8 through the shared shelter scene
- **District consequences:** Clinic stays open only if nine or more patients survive
- **Unlock rewards:** Clinic healing; storm rescue events
- **Replay:** Rescue variant returns during tropical storms

### II09. Visiting Hours

Luciana walks back into prison by the front entrance to ask Ruth who paid for her sentence.

> Ruth: "They took six years from you to save themselves an afternoon."

- **Character requirement:** Luciana
- **Entry gates:** I09; clean record of 24 h
- **Location:** D22
- **Supporting characters:** Ruth Amberly, Faye Donnelly, Tess Marrow
- **Antagonists:** Officer Kemp if `kemp_grudge`; guard Holt otherwise
- **Objectives:** Pass the search; speak to Ruth; carry a message; leave without contraband being found

**Mission beats**

1. Choose three permitted items.
2. The visit room imposes a dialogue clock.
3. Ruth asks a favour in the laundry.
4. A lockdown begins.
5. Hide the message or eat it and remember it.
6. Ruth names Sabine Marlowe.

- **Stealth branch:** Leave with the message; `covenant_debt_paid` gives an ally wing in V06
- **Loud branch:** Fight Kemp or Holt; `visit_ban` forces letters only, and V06 begins under full alert
- **Optional objective:** Bring Faye's photograph
- **Failure conditions:** Attack a visitor; contraband alarm twice
- **Checkpoints:** Before search; before lockdown
- **Police heat:** Custody response replaces stars
- **Evidence generated:** Visitor registration proves the meeting

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Anxiety condition: -10 stamina for one day, eased by contact with Jordan or Marisol
- **Relationship consequences:** Ruth +10; Bond +5 if Jordan waits outside
- **District consequences:** Prison events unlock
- **Unlock rewards:** Covenant contracts; prison tattoo style
- **Replay:** Weekly visits remain; mission itself does not

### II10. Container Forty-Nine

Mirela says container forty-nine holds weights that belong to no ship, and paper that belongs to no country.

> Pavel: "You know what a box weighs when it's empty? Same as when I drop it."

- **Character requirement:** Both
- **Entry gates:** II01 and II03
- **Location:** D12 north stack
- **Supporting characters:** Mirela Danso, Priya Nandakumar
- **Antagonists:** Pavel Lindqvist
- **Objectives:** Find the stack; lower it; open it; copy the manifest; extract Mirela

**Mission beats**

1. Climb a crane or read the yard plan.
2. Move two containers with load sway.
3. Cross the container garden.
4. Find empty weights and forged manifests.
5. Pavel swings loads at the partner.
6. Exit through rail, boat or gate.

- **Stealth branch:** Copy and reseal; `manifest_secret` keeps Krog confident and exposes his route to II12
- **Loud branch:** Drop the stack; `manifest_public` halts the port but Krog prepares his betrayal earlier
- **Optional objective:** Save the plants from the container garden
- **Failure conditions:** Mirela dies; manifest burns
- **Checkpoints:** At the crane; in the garden; after Pavel
- **Police heat:** 1 star stealth, 4 stars loud
- **Evidence generated:** Crane log unless Priya loops it

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $12,000 | $16,000 |

- **Character consequences:** Crane Operation; load physics tutorial
- **Relationship consequences:** Mirela either enters hiding with Teo or keeps working
- **District consequences:** Port traffic -40 percent for 5 days after the loud branch; shop prices +4 percent
- **Unlock rewards:** Ledger piece L3; port crane interaction
- **Replay:** Replay as a timed crane contract

### II11. Cut Line

Simone has found an error in Luciana's conviction, while Felix has found an error in the monitor.

> Brandt: "I can say she was late four times. I can also say why I know that."

- **Character requirement:** Luciana
- **Entry gates:** I05 and II03
- **Location:** D05 courthouse or D09 workshop
- **Supporting characters:** Simone Achebe, Nadia Brandt, Felix Osterberg
- **Antagonists:** Sabine Marlowe
- **Objectives:** Resolve the monitor through court or through a cloned signal

**Mission beats**

1. Hear both offers in one evening.
2. Court route: gather two affidavits and testify.
3. Clone route: keep the original signal steady during transfer.
4. Sabine offers a third choice: silence for freedom.
5. Commit; no route can be undone.

- **Stealth branch:** Court clearance; `monitor_cleared` permanently removes boundaries and curfew
- **Loud branch:** Clone the signal; `monitor_cloned` permits travel but each police scan has an 8 percent discovery chance until V04 clears it
- **Optional objective:** Persuade Brandt to speak in court
- **Failure conditions:** Transfer gap above 6 s; testimony contradicted twice; the player may retry with a new hearing in 3 days
- **Checkpoints:** Before commitment
- **Police heat:** None for court; 1 star if the clone gap exceeds 4 s
- **Evidence generated:** Court record becomes public; clone leaves a device serial

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Monitor model is removed, or remains visible with the clone
- **Relationship consequences:** Brandt +15 or -20; Bond +5 when Jordan attends
- **District consequences:** Courthouse schedule opens public hearings
- **Unlock rewards:** Unrestricted map for Luciana
- **Replay:** Not replayable

### II12. Paradise Lost

A quiet birthday at Room 9 ends when Krog sells the address to every enemy at once.

> Walt: "I've lost a motel before. I have not lost a tenant before."

- **Character requirement:** Both, separated
- **Entry gates:** II04 through II11 complete
- **Location:** D01 Sea Grape Motel, then D03 inlet
- **Supporting characters:** Walt Prosser, Yusra Haddam
- **Antagonists:** Anselm Krog, Wade Pruitt, Pavel Lindqvist if alive
- **Objectives:** Get Walt and Biscuit out; save one evidence case; reunite at the inlet

**Mission beats**

1. Decorate and give a chosen gift.
2. Biscuit growls and the lights stop.
3. Control alternates between rooms as fire spreads.
4. Choose photographs, cash or ledger case.
5. Separate escapes through flooded streets.
6. Yusra waits for four minutes.
7. The motel sign collapses.

- **Stealth branch:** Evacuate all guests before resisting; `guests_saved` preserves D01 loyalty and Walt's new motel
- **Loud branch:** Fight in the courtyard; `courtyard_battle` wounds Krog but two guest rooms burn
- **Optional objective:** Save the birthday cake photograph
- **Failure conditions:** Walt dies; both miss the boat
- **Checkpoints:** Before the fire; after the evidence choice; at the inlet
- **Police heat:** 4 stars, cannot be avoided
- **Evidence generated:** Safehouse destroyed; both identities confirmed for 72 h

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | -$6,000 |

- **Character consequences:** Smoke injury lasting 48 h; one saved possession becomes permanent
- **Relationship consequences:** Bond +10 if each waits for the other, -8 if one leaves early
- **District consequences:** Sea Grape Motel stays burned until rebuilt in E01
- **Unlock rewards:** Act III; exile outfit; hidden berth
- **Replay:** Not replayable

## Act III: 12 missions

### III01. Cold Rooms

With no address left, the pair turn an abandoned ice plant into a base.

> Jordan: "It's freezing." Luciana: "It's a freezer. Lower your standards."

- **Character requirement:** Both
- **Entry gates:** II12
- **Location:** D09 Polar Crown ice plant
- **Supporting characters:** Felix Osterberg, Jonah Stroud if `jonah_free`
- **Antagonists:** Squatter boss Cal Merritt
- **Objectives:** Negotiate for the building; restore power; choose three rooms

**Mission beats**

1. Meet the people sleeping there.
2. Restore the ammonia-free cooler through a valve puzzle.
3. Merritt demands rent for space he does not own.
4. Choose workshop, clinic, archive, dormitory or garage.
5. First night with no furniture.

- **Stealth branch:** House the residents; `plant_community` gives lookouts and slower storage growth
- **Loud branch:** Expel Merritt by force; `plant_private` gives 40 percent more storage but no lookouts
- **Optional objective:** Repair the ice machine and hold a street giveaway
- **Failure conditions:** A resident is seriously hurt; electrical fire
- **Checkpoints:** After power; after negotiation
- **Police heat:** 0 or 1 star
- **Evidence generated:** Quiet address; safehouse trace begins at 5 percent

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Recovery from exile outfit
- **Relationship consequences:** Bond +4
- **District consequences:** Ice giveaway lowers heat illness events in D09 for 7 days
- **Unlock rewards:** Ice Plant property; room upgrades
- **Replay:** Not replayable

### III02. Front of House

Dirty cash cannot buy flour. The pair need a business with real customers.

> Marisol: "If the money is dirty, wash your hands before you touch my dough."

- **Character requirement:** Luciana
- **Entry gates:** III01
- **Location:** D07 Café Medianoche
- **Supporting characters:** Marisol Varela, Omar Quist
- **Antagonists:** Health inspector Bertram Coyle, who sells failed grades
- **Objectives:** Buy the café; survive opening night; answer Coyle

**Mission beats**

1. Inspect accounts for a hidden debt.
2. Choose menu and prices.
3. Run a dinner service with five stations.
4. Coyle threatens closure.
5. Pay, expose or pass honestly.
6. Learn the capacity limit for blended revenue.

- **Stealth branch:** Pass inspection honestly; `cafe_clean` lowers investigation growth by 25 percent
- **Loud branch:** Record and expose Coyle; `coyle_exposed` corrects expired certificates across eight diners but brings two unannounced audits
- **Optional objective:** Use Marisol's recipe
- **Failure conditions:** Three walkouts; fire; bankruptcy
- **Checkpoints:** Before service; after service
- **Police heat:** None
- **Evidence generated:** Business account opens with a financial trail

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $1,800 | $0 | $0 |

- **Character consequences:** Business Sense I
- **Relationship consequences:** Marisol +10
- **District consequences:** Eight diners display corrected certificates after exposure
- **Unlock rewards:** Front business system
- **Replay:** Dinner service is a repeatable activity

### III03. The Appraiser

Lucien Oyelaran sells one painting to four collectors, and the guild wants the real one.

> Lucien: "It is only a forgery until everyone involved is happy."

- **Character requirement:** Luciana
- **Entry gates:** I08
- **Location:** D05 Oyelaran Gallery
- **Supporting characters:** Esteban Fonte, Coralie Banks
- **Antagonists:** Lucien Oyelaran
- **Objectives:** Identify the authentic painting; replace it; gain leverage

**Mission beats**

1. Compare craquelure, pigment and frame clues.
2. Attend the private viewing.
3. Disable a pressure hook by weight matching.
4. Coralie distracts the crowd with a false faint.
5. Lucien notices the exchange.
6. Offer partnership or theft.

- **Stealth branch:** Leave the forgery and a note; `lucien_partner` opens the high-end fence at 78 percent
- **Loud branch:** Snatch it through the skylight; `lucien_robbed` gives the canvas but closes that fence for 14 days
- **Optional objective:** Return the painting to its original family
- **Failure conditions:** Wrong painting; canvas damage above 15 percent
- **Checkpoints:** After identification; after exchange
- **Police heat:** 0 stealth, 3 stars loud
- **Evidence generated:** Gallery camera and paint fibres

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $48,000 |

- **Character consequences:** Appraisal skill
- **Relationship consequences:** Esteban +6
- **District consequences:** The gallery's reputation drops 20 points if the fraud becomes public
- **Unlock rewards:** Art jobs; appraisal overlay when examining goods
- **Replay:** Replayable with procedural authentication clues

### III04. Ghost Ledger

Priya can enter the Compact's accountant network for nine minutes, but someone must stand beside the machine.

> Sybil: "Seven letters. 'Taken by the tide.'" Luciana: "Salvage." Sybil: "...That does fit."

- **Character requirement:** Both
- **Entry gates:** II06
- **Location:** D05 Pell & Ransome accountancy, night
- **Supporting characters:** Priya Nandakumar, Kaya Whitlock
- **Antagonists:** Night auditor Sybil Ransome
- **Objectives:** Connect the device; protect it; follow the ghost account

**Mission beats**

1. Choose cleaner or tax-client cover.
2. Reach the server cupboard.
3. Three connection interruptions require physical fixes.
4. Sybil asks for help with a crossword.
5. The ghost account points to storm bonds.
6. Decide whether to drain it now.

- **Stealth branch:** Copy only; `ghost_copied` preserves the trail for III12 and gives L5 context
- **Loud branch:** Drain the account; `ghost_drained` pays more but Meridian moves the auction and doubles its guards
- **Optional objective:** Finish Sybil's crossword
- **Failure conditions:** Connection below 100 percent at nine minutes; Sybil calls security
- **Checkpoints:** At connection; at 50 percent
- **Police heat:** 0 stealth, 2 stars loud
- **Evidence generated:** Financial trace +15 after draining

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| Stealth $0; Loud $0 | Stealth $6,000; Loud $42,000 | Stealth $0; Loud $0 |

- **Character consequences:** Digital Intrusion II
- **Relationship consequences:** Kaya and Percy become better coordinated: support delay -20 percent
- **District consequences:** Pell & Ransome closes after public audit in Act V
- **Unlock rewards:** Account tracing contracts
- **Replay:** Not replayable

### III05. Night Freight

Aegis moves seized cash by rail through Cypress Junction, assuming nobody robs trains any more.

> Percy: "You have forty-one seconds. I'd have said forty, but I'm feeling generous."

- **Character requirement:** Both
- **Entry gates:** II04
- **Location:** D31 rail yard to D21 cut
- **Supporting characters:** Percy Ndiaye, Lourdes Pike
- **Antagonists:** Gideon Marsh; Pelican rebels if hostile
- **Objectives:** Board; uncouple the correct wagon; unload; leave no passenger harmed

**Mission beats**

1. Read the timetable to find the slow section.
2. Jordan matches train speed on a motorcycle.
3. Luciana crosses the roof under gantry warnings.
4. Identify the wagon by axle sound.
5. Uncouple during a bridge vibration.
6. Load a truck in three minutes.

- **Stealth branch:** Swap seals; `rail_mystery` leaves Aegis blaming its own staff
- **Loud branch:** Stop the train; `rail_robbery` adds guards to all freight for the rest of Act III
- **Optional objective:** Persuade Gideon to walk away if they shared lunch in II07
- **Failure conditions:** Passenger death; fall; wrong wagon twice
- **Checkpoints:** On boarding; on uncoupling
- **Police heat:** 1 star stealth, 4 stars loud
- **Evidence generated:** Train cameras; motorcycle identification

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $65,000 | $18,000 |

- **Character consequences:** Balance skill +5
- **Relationship consequences:** Lourdes +5; Bond +5
- **District consequences:** Train service delayed for one or five days
- **Unlock rewards:** Rail activities; mail wagon contracts
- **Replay:** Replayable monthly with a new timetable; 30 percent payout

### III06. Sugar Burn

The refinery owner burns fields to hide where convoy fuel is stored, and workers are on strike beside it.

> Alma: "They burn the field before harvest. This is the first year they didn't wait for us to leave it."

- **Character requirement:** Jordan
- **Entry gates:** II02
- **Location:** D17 refinery and cane
- **Supporting characters:** Delmar and Juniper Yoakum, union chair Alma Teague
- **Antagonists:** Foreman Royce Hadley
- **Objectives:** Find the tank; protect the picket; move or expose the fuel

**Mission beats**

1. Cross a cane maze with changing wind.
2. Read tyre widths to identify tankers.
3. Juniper scouts.
4. Hadley orders an early burn.
5. Guide workers through a firebreak.
6. Decide about the fuel.

- **Stealth branch:** Sabotage the ignition line; `strike_wins` raises wages and D17 spending by 12 percent
- **Loud branch:** Drive tankers through the gate; `fuel_seized` pays more but the strike collapses and the clinic closes
- **Optional objective:** Save the company horse Molasses
- **Failure conditions:** Three workers injured; tank detonates
- **Checkpoints:** At the tank; at the firebreak
- **Police heat:** 0 stealth, 3 stars loud
- **Evidence generated:** Smoke suppresses cameras; tanker plates persist

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| Stealth $0; Loud $0 | Stealth $16,000; Loud $52,000 | Stealth $0; Loud $0 |

- **Character consequences:** Heat exhaustion possible; Firebreak perk
- **Relationship consequences:** Juniper trust +10 or -10
- **District consequences:** D17 wage state is permanently changed
- **Unlock rewards:** Cane-field activities; fuel contracts
- **Replay:** Not replayable

### III07. Speed Trap

Race weekend fills the Speedway's count room, and Tomasin wants the rigged bookmaker gone.

> Beatrix: "I had you at nine to one. I took the bet anyway. I like to lose beautifully."

- **Character requirement:** Both
- **Entry gates:** I03; one race win
- **Location:** D26
- **Supporting characters:** Tomasin Reyes-Holt, Kenji Arlo, Beatrix Lund
- **Antagonists:** Speedway owner Clive Rutherford
- **Objectives:** Qualify; reach the count room; leave in the race itself

**Mission beats**

1. Jordan qualifies in the top eight.
2. Luciana enters as timing staff.
3. Pit stops hide equipment transfers.
4. Switch between lap 6 and the count room.
5. The cash leaves inside tyre stacks.
6. Finish in any position without retiring.

- **Stealth branch:** Finish the race normally; `speedway_untouched` lets the event continue every Sunday
- **Loud branch:** Exit through the grandstand tunnel; `speedway_shut` cancels racing for 15 days
- **Optional objective:** Win the race honestly
- **Failure conditions:** Car retired; spectator killed; tyre stack left behind
- **Checkpoints:** After qualifying; on lap 6; on lap 12
- **Police heat:** 0 stealth, 4 stars loud
- **Evidence generated:** Timing staff pass; car telemetry

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $25,000 | $88,000 | $0 |

- **Character consequences:** Race driving II
- **Relationship consequences:** Tomasin +10; Bond +5
- **District consequences:** Rutherford is replaced; betting odds become fair
- **Unlock rewards:** Pro race series; race car ownership
- **Replay:** Replayable each race weekend at 25 percent

### III08. Safe Deposit

Banco Alameda, measured months ago, holds a safe box registered to the black car.

> Luciana: "Six years. There's a receipt for it."

- **Character requirement:** Both plus a chosen crew of two
- **Entry gates:** I01 and III01
- **Location:** D07 Banco Alameda
- **Supporting characters:** Winston Achterberg, Coralie Banks, Dante Pruett or Renata Odom
- **Antagonists:** Conrad Vail's response team
- **Objectives:** Reach the vault; open box 212; choose whether to take other boxes; escape

**Mission beats**

1. Use old notes, corrected by one live check.
2. Assign crew.
3. Enter during a street party, by sewer or at opening.
4. Vault dial and time lock.
5. Box 212 contains the payment order that framed Luciana.
6. Aegis arrives before police.
7. Escape through the parade.

- **Stealth branch:** Sewer entry; `alameda_silent` delays discovery until Monday
- **Loud branch:** Morning robbery; `alameda_siege` creates a hostage negotiation and national news
- **Optional objective:** Leave customers' personal boxes untouched
- **Failure conditions:** Hostage or crew death; box 212 destroyed
- **Checkpoints:** At the vault; after box 212; at the exit
- **Police heat:** 0 for 36 h then an investigation, or 5 stars loud
- **Evidence generated:** Old camera from `bank_alerted`; crew behaviour; duo identification

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $140,000 | $90,000 |

- **Character consequences:** The conviction becomes contestable
- **Relationship consequences:** Esteban +8 if personal boxes are untouched, -15 otherwise
- **District consequences:** D07 savings confidence -20 percent if personal boxes are robbed; three shops close
- **Unlock rewards:** Ledger piece L4; crew hiring
- **Replay:** Planning-board replay at another bank branch

### III09. A Seat for Ottavia

Ottavia is dying, Rafe is impatient, and one dinner will decide the family.

> Ottavia: "A family is a table. My son has only ever seen a chair."

- **Character requirement:** Both
- **Entry gates:** I10 and III02
- **Location:** D04 Belmonte's restaurant
- **Supporting characters:** Santo Vieri, Ottavia Belmonte
- **Antagonists:** Raffaele Belmonte, Ines Carrow
- **Objectives:** Keep Ottavia alive through five courses; establish an heir

**Mission beats**

1. Taste, serve and watch hands.
2. Identify the altered glass.
3. Follow Ines through the kitchen lift.
4. Three candidates make their case.
5. The player gives one decisive testimony.
6. Rafe accepts or resists.

- **Stealth branch:** Expose the glass privately; `belmonte_santo` places Santo in charge and makes F03 cooperative
- **Loud branch:** Fight Rafe's men; `belmonte_broken` splits territory among D04, D07 and D28 and doubles robberies there
- **Optional objective:** Save Ines by letting Ottavia dismiss her from duty
- **Failure conditions:** Ottavia dies before the fourth course; accusation without proof
- **Checkpoints:** Between courses
- **Police heat:** 0 stealth, 2 stars loud
- **Evidence generated:** Diners are reluctant witnesses: report chance 20 percent

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $20,000 | $0 |

- **Character consequences:** Dining etiquette perk
- **Relationship consequences:** If `ottavia_curious`, Ottavia gives the pair a house key: Bond +5
- **District consequences:** F03 control changes in three districts
- **Unlock rewards:** Belmonte estate meetings; linen-van service
- **Replay:** Not replayable

### III10. Keys to the Keys

Krog hides among islands and pays every bridge tender between the pair and his launch.

> Krog: "It was never personal, son. Personal is expensive."

- **Character requirement:** Jordan
- **Entry gates:** II12
- **Location:** D15
- **Supporting characters:** Yusra Haddam, Beatrice Okafor
- **Antagonists:** Anselm Krog
- **Objectives:** Trace three false boats; cross a closing bridge; catch the pilot

**Mission beats**

1. Read fuel purchase notes.
2. Dive to a towline.
3. Jump or bargain past the bridge.
4. Chase through shallows where draft matters.
5. Krog runs aground on the railway pier.
6. Arrest, ransom or abandon him.

- **Stealth branch:** Attach a tracker and wait; `krog_followed` leads to the auction guest list for III12
- **Loud branch:** Destroy the launch; `krog_down` ends Blue Manifest control of D15 but loses the list
- **Optional objective:** Find the sealed baggage car
- **Failure conditions:** Hull below 0; Krog escapes past 900 m
- **Checkpoints:** After the tracker; after the bridge
- **Police heat:** 1 star marine, 3 stars loud
- **Evidence generated:** Boat hull colour

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $30,000 | $12,000 |

- **Character consequences:** Diving II
- **Relationship consequences:** Yusra may captain F04 if Krog falls
- **District consequences:** D15 bridge tolls end for 30 days after his fall
- **Unlock rewards:** Speedboat dealership discount; Keys contracts
- **Replay:** Chase replayable

### III11. Dead Drop Radio

Teo Marchand's midnight show hides messages in requests, and tonight a request is for his murder.

> Teo: "Dead air is how they know you're scared. Play anything. Play the weather."

- **Character requirement:** Luciana
- **Entry gates:** II03
- **Location:** D08 pirate studio
- **Supporting characters:** Teo Marchand, Odette Prosper
- **Antagonists:** Two Aegis operatives
- **Objectives:** Decode the requests; move Teo's archive; keep the broadcast alive

**Mission beats**

1. Order song titles by year to find an address.
2. Search the record shop.
3. Run the mixing desk while Teo hides tapes.
4. Listen for footsteps under music.
5. Escape across porches.
6. Agree what may be published.

- **Stealth branch:** Broadcast a false location; `teo_hidden` lets him publish a strong first report in V11
- **Loud branch:** Fight in the shop; `teo_public` makes him famous but requires permanent guards
- **Optional objective:** Let a caller finish her dedication
- **Failure conditions:** Teo dies; dead air exceeds 20 s
- **Checkpoints:** After decoding; at the desk
- **Police heat:** 0 stealth, 1 star loud
- **Evidence generated:** Voice broadcast raises recognition +5 percent if Luciana speaks

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Mixing desk interaction
- **Relationship consequences:** Teo +15
- **District consequences:** D08 community watch begins
- **Unlock rewards:** Journalist contact; tip-line quests
- **Replay:** Radio shift replayable

### III12. Underworld Cash

The city's criminals auction the future of the coast inside a drained theatre swimming pool.

> Celeste: "Nobody stole the coast. We simply waited where the water would put it."

- **Character requirement:** Both
- **Entry gates:** III04, III08, III10 and III11
- **Location:** D01 beneath the Marlow Hotel
- **Supporting characters:** Priya Nandakumar, Lucien Oyelaran if `lucien_partner`
- **Antagonists:** Celeste Van Aubrey, Silas Harrow, Conrad Vail
- **Objectives:** Enter; identify four bidders; record the Halcyon Compact; leave alive

**Mission beats**

1. Obtain a paddle through money, Lucien or theft.
2. Bid to provoke faces.
3. Jordan recognises Harrow's voice.
4. Learn that floodgates were opened to buy land cheaply.
5. The lights expose recorders.
6. Exit through the old speakeasy.

- **Stealth branch:** Lose the auction politely; `compact_unaware` leaves Act IV security one tier lower
- **Loud branch:** Win with money that does not exist; `compact_alarmed` doubles guards but freezes one bidder's assets
- **Optional objective:** Identify the masked fifth guest as Senator Ashcombe
- **Failure conditions:** Recording lost; Celeste sees both faces before minute 3
- **Checkpoints:** After seating; at the reveal
- **Police heat:** 0 police; private hunters pursue for 10 minutes in the loud branch
- **Evidence generated:** Compact members retain faces unless masks stayed on

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $75,000 | $0 |

- **Character consequences:** Jordan's guilt condition begins: Tactical Focus duration -10 percent until a bond scene resolves it
- **Relationship consequences:** Bond +/-10 depending on whether Jordan admits he obeyed Harrow's order
- **District consequences:** Storm-bond prices appear in the news
- **Unlock rewards:** Ledger piece L5; Act IV; luxury clothing tier
- **Replay:** Not replayable

## Act IV: 12 missions

### IV01. Guest List

To reach Celeste, the pair must become the kind of people doormen remember fondly.

> Kiki: "Rich isn't a dress. Rich is not checking whether the chair's there before you sit."

- **Character requirement:** Luciana
- **Entry gates:** III12
- **Location:** D04 Club Perihelion
- **Supporting characters:** Mina Solberg, Kiki Solano
- **Antagonists:** Bianca Thorne
- **Objectives:** Enter the VIP terrace; build status 60; learn Celeste's calendar

**Mission beats**

1. Use the staff list from `thorne_favor`, or steal an invitation.
2. Select outfits consistent with the invented fortune.
3. Read three guests' preferences.
4. Refuse or accept drinks without losing control.
5. Exchange favours.
6. Memorise the calendar in Bianca's reflection.

- **Stealth branch:** Leave as a friend; `perihelion_regular` grants lasting VIP access
- **Loud branch:** Start a champagne dispute; `perihelion_barred` bans one outfit identity but Kiki's video gains 40000 followers
- **Optional objective:** Help a performer end an unwanted private-booth request by calling the manager
- **Failure conditions:** Status reaches 0; intoxication above 70; use of a camera
- **Checkpoints:** On entry; on the terrace
- **Police heat:** None; ejection by staff
- **Evidence generated:** Venue forbids cameras; memories only

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $9,000 |

- **Character consequences:** VIP Presence skill
- **Relationship consequences:** Bond +3 if Jordan attends as a driver
- **District consequences:** Club Perihelion price level rises with player status
- **Unlock rewards:** VIP tables; Kiki contact
- **Replay:** Social score replay weekly

### IV02. Penthouse Weather

Every buyer in tower Solace receives a view, a concierge and a hidden microphone.

> Agent Ames: "And how did you two meet?" Both: "Work."

- **Character requirement:** Both
- **Entry gates:** IV01; $250000 total wealth or Kaya's false credentials
- **Location:** D06 Solace tower
- **Supporting characters:** Kaya Whitlock, Felix Osterberg
- **Antagonists:** Sabine Marlowe, agent Rosalind Ames
- **Objectives:** View three penthouses; find the listening room; choose one address

**Mission beats**

1. Pose as buyers with matching stories.
2. Separate on the tour.
3. Tap walls to locate empty volume.
4. Cross a window-washer rail in wind.
5. Replace recordings.
6. Buy or steal the apartment code.

- **Stealth branch:** Feed false recordings; `solace_fooled` sends guards away during IV09
- **Loud branch:** Destroy the room; `solace_silent` protects all residents and gains Noor's trust
- **Optional objective:** Buy the penthouse legally
- **Failure conditions:** Story contradiction four times; fall
- **Checkpoints:** After the first apartment; before the rail
- **Police heat:** 0 stealth, 3 stars loud
- **Evidence generated:** Voice samples if recordings remain

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $35,000 |

- **Character consequences:** Heights stress falls for both
- **Relationship consequences:** Bond +8 if their invented story uses true memories
- **District consequences:** Solace property price falls 18 percent if exposed
- **Unlock rewards:** Penthouse purchase; property listening-device sweeps
- **Replay:** Viewing remains; mission not replayable

### IV03. The Velvet Audit

Celeste's lounge pays performers late and launders bond money through their wages.

> Valentina: "Customers think they're buying us. The owners think they are too. Everyone's paying for a show."

- **Character requirement:** Luciana
- **Entry gates:** IV01 and III02
- **Location:** D05 Velvet Meridian adult lounge
- **Supporting characters:** Dancer representative Valentina Cruz, manager Joel Amsler
- **Antagonists:** Floor manager Curtis Rein
- **Objectives:** Copy the pay records; protect staff from blame; alter ownership

**Mission beats**

1. Meet Valentina outside work, as a paid consultation.
2. Compare wages with booth receipts.
3. Reach the office during a show.
4. Rein accuses a performer.
5. Produce the real ledger, bribe or fight.
6. Staff vote on the venue's future.

- **Stealth branch:** Win the staff vote; `velvet_cooperative` creates a fair venue with stable income
- **Loud branch:** Force Rein to sign; `velvet_owned` gives the player ownership, higher revenue and lower staff loyalty
- **Optional objective:** Pay all late wages: $22000
- **Failure conditions:** A staff member is blamed or injured; ledger destroyed
- **Checkpoints:** After consultation; at the office
- **Police heat:** 0 stealth, 1 star loud
- **Evidence generated:** Paper trail +5

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $18,000 | $0 |

- **Character consequences:** Business Sense II
- **Relationship consequences:** Bond unchanged; the venue is work, not a date
- **District consequences:** Staff protections spread to three venues if the cooperative wins
- **Unlock rewards:** Venue management; performer scheduling
- **Replay:** Management activity remains

### IV04. Overbid

The yacht Corvane Sovereign sells a stolen harbour survey twenty kilometres offshore.

> Celeste: "You were the best thing in that van. We should have hired you instead of charging you."

- **Character requirement:** Both
- **Entry gates:** III12
- **Location:** Offshore east of D11
- **Supporting characters:** Yusra Haddam, Hugo Falkenrath
- **Antagonists:** Celeste Van Aubrey, chief guard Anton Reiss
- **Objectives:** Board; find the survey; learn who commands the floodgates; escape before the engine fire

**Mission beats**

1. Board with catering, underwater or by personal watercraft.
2. Use ship roll to move unseen.
3. Hugo can be softened with old naval songs.
4. Copy the survey in the chart room.
5. Celeste offers Luciana a job.
6. Abandon, steal or sink the yacht.

- **Stealth branch:** Swap the survey; `survey_swapped` causes Harrow to guard the wrong gate in V10
- **Loud branch:** Take the yacht; `yacht_taken` provides an asset worth $900000 but alerts Harrow
- **Optional objective:** Rescue all crew in the loud branch
- **Failure conditions:** Survey lost; oxygen reaches 0; crew deaths exceed 0
- **Checkpoints:** On boarding; at the chart room
- **Police heat:** 0 stealth, 4 stars marine loud
- **Evidence generated:** Offshore evidence limited to crew statements

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $60,000 | $120,000 |

- **Character consequences:** Boat Handling III
- **Relationship consequences:** Refusing Celeste's job with Jordan present: Bond +6
- **District consequences:** Marina insurance +8 percent after yacht theft
- **Unlock rewards:** Yacht class; offshore activities
- **Replay:** Boarding replayable on charter yachts

### IV05. Apex Predators

Twelve hypercars run the length of Leonia, and the winner carries a key nobody may mention.

> Sol: "If I'm in your mirror, wave. If I'm not, don't bother looking."

- **Character requirement:** Jordan
- **Entry gates:** III07; vehicle rating 850
- **Location:** D15 to D18
- **Supporting characters:** Tomasin Reyes-Holt, Lourdes Pike
- **Antagonists:** Sol Whitaker, driver Magnus Thiele
- **Objectives:** Finish first or steal the key; survive 58 km of public road

**Mission beats**

1. Tune for bridges or mountains.
2. Fuel planning.
3. Storm cells cross the route.
4. Pelicans may block police.
5. Magnus rams civilians; decide whether to stop him.
6. Final switchbacks without lights.

- **Stealth branch:** Swap the key at the final fuel stop; `key_swapped` leaves the race honest and the Compact unaware
- **Loud branch:** Win and claim it; `race_champion` gives fame and doubles police vehicle recognition for 7 days
- **Optional objective:** No civilian contact
- **Failure conditions:** Car destroyed; finish below fourth without the swap
- **Checkpoints:** D13 ring; D31 interchange; D33 ridge
- **Police heat:** 2 to 4 stars from accumulated speed reports
- **Evidence generated:** Vehicle identity rises; repaint lowers it

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $150,000 | $0 |

- **Character consequences:** Race driving III
- **Relationship consequences:** Tomasin +10; Sol becomes friend or rival
- **District consequences:** Cross-state speed cameras are added afterwards
- **Unlock rewards:** Hypercar dealership; key to the Meridian vault
- **Replay:** Replayable in both directions

### IV06. Blind Eyes

Aegis wants every camera in the city to speak one language: accusation.

> Priya: "I built a hole in the wall. Vail built the wall out of holes."

- **Character requirement:** Luciana, with Jordan as driver
- **Entry gates:** II06 and II07
- **Location:** D05 camera exchange and 6 rooftop nodes
- **Supporting characters:** Priya Nandakumar, Noor Castellane, Cyrus Bell
- **Antagonists:** Conrad Vail, agent Sixteen
- **Objectives:** Disable six nodes; identify the mole; decide the network's fate

**Mission beats**

1. Plan the node order.
2. Use rooftop routes with Cyrus.
3. False orders reveal which message leaked.
4. Test three suspects by giving each a different location.
5. Confront Sixteen.
6. Erase, sell or publish the system.

- **Stealth branch:** Publish the source records; `cameras_accountable` cuts facial recognition growth by 40 percent for everyone
- **Loud branch:** Sell control to Null Parade; `cameras_owned` gives 5 free loops weekly but raises F06 power and blackmail events
- **Optional objective:** Convince Sixteen to testify
- **Failure conditions:** Accuse the wrong person; four nodes restore
- **Checkpoints:** After nodes 2, 4 and 6
- **Police heat:** 1 star stealth, 3 stars loud
- **Evidence generated:** All camera categories pause for 24 h

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $70,000 | $0 |

- **Character consequences:** Digital Intrusion III
- **Relationship consequences:** Priya -10 if sold
- **District consequences:** Camera density changes in all metro districts
- **Unlock rewards:** City camera map; mole becomes contact or enemy
- **Replay:** Not replayable

### IV07. Runway

Ashcombe's private jet will leave at 21:40 with the original bond contracts.

> Tower: "Sovereign Four, go around. I say again, go around. There is a... bowser on my runway."

- **Character requirement:** Both
- **Entry gates:** IV04
- **Location:** D13 private aviation
- **Supporting characters:** Beatrice Okafor, Rotor instructor Paul Imada
- **Antagonists:** Ashcombe's security, tower supervisor June Tillman
- **Objectives:** Board the jet; take the contract case; avoid an accident

**Mission beats**

1. Enter through catering, baggage or perimeter.
2. Luciana searches the cabin while passengers queue.
3. Jordan follows on the apron.
4. Weather triggers a go-around by another aircraft.
5. Decide whether to delay the runway.
6. Leave by service road, taxi queue or parachute.

- **Stealth branch:** Switch the case; `contracts_swapped` makes the gala proof stronger
- **Loud branch:** Block the jet with a fuel bowser; `airport_closed` grounds flights for 12 h and makes Tillman a witness
- **Optional objective:** Send a crying passenger's lost bag to the right gate
- **Failure conditions:** Aircraft collision; passenger death; jet leaves
- **Checkpoints:** On entering the apron; in the cabin
- **Police heat:** 1 star stealth, 5 stars loud
- **Evidence generated:** Airport identity records persist for 14 days

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $40,000 | $25,000 |

- **Character consequences:** Pilot licence lessons unlock
- **Relationship consequences:** Beatrice +5
- **District consequences:** Tourism -10 percent for 3 days after closure
- **Unlock rewards:** Small aircraft; air freight jobs
- **Replay:** Replay as a baggage contract

### IV08. Kiki Goes Live

Two million viewers watch Kiki accidentally film the murder of a Compact accountant.

> Kiki: "Chat, please stop voting on whether I live."

- **Character requirement:** Luciana
- **Entry gates:** IV01
- **Location:** D09 LED warehouse party
- **Supporting characters:** Kiki Solano, Felix Osterberg
- **Antagonists:** Agent Sixteen's contractors or Aegis cleaners
- **Objectives:** Protect Kiki; recover the recording; control the story

**Mission beats**

1. Trace her stream by reflected signs.
2. Cross a crowd synchronised to music.
3. Hide Kiki among six lookalikes.
4. Choose edit, delete or continue live.
5. Escape while comments reveal the route.

- **Stealth branch:** Continue with a delayed stream; `kiki_witness` creates public proof and safe misdirection
- **Loud branch:** End the stream by force; `kiki_offline` saves her but the public blames the player
- **Optional objective:** Dance a perfect 60 s sequence
- **Failure conditions:** Kiki incapacitated; recording lost
- **Checkpoints:** On finding her; at the lighting desk
- **Police heat:** 0 stealth, 3 stars loud
- **Evidence generated:** Video shows clothing; delayed video can show a decoy outfit

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $15,000 | $0 |

- **Character consequences:** Dance skill; feed followers change by +60000 or -20000
- **Relationship consequences:** Kiki +12 or -4
- **District consequences:** Warehouse parties add exits after the event
- **Unlock rewards:** Social feed influence actions
- **Replay:** Not replayable

### IV09. Gala Zero

The Storm Recovery Gala celebrates six years of missing money under eleven thousand glass raindrops.

> Harrow: "You held the bridge. Why does no one ask who told you which bridge?"

- **Character requirement:** Both
- **Entry gates:** IV02, IV03, IV05 and IV07
- **Location:** D11 Van Aubrey estate
- **Supporting characters:** Lucien Oyelaran, Noor Castellane, Hugo Falkenrath
- **Antagonists:** Celeste Van Aubrey, Lyle Ashcombe, Silas Harrow
- **Objectives:** Enter with matching identities; open the Meridian vault; copy the donor book; leave before the toast ends

**Mission beats**

1. Dress and choose a public relationship.
2. Dance, donate or debate to gain access.
3. Use the race key.
4. Vault puzzle follows storm dates.
5. Harrow speaks to Jordan alone.
6. Choose whether to shoot, listen or walk.
7. Exit by dry dock.

- **Stealth branch:** Leave the book in place; `gala_copied` provides L6 without warning Celeste
- **Loud branch:** Steal it on stage; `gala_stolen` provides L6 and collapses bond prices but starts the citywide hunt
- **Optional objective:** Speak to every convoy survivor's family
- **Failure conditions:** Jordan attacks Harrow; toast ends inside; identities contradict
- **Checkpoints:** At the ballroom; at the vault; at the dry dock
- **Police heat:** 0 stealth, 5 stars loud
- **Evidence generated:** Faces hidden by masks; dance partners remember scent, voice and dress

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $85,000 |

- **Character consequences:** If Jordan listens, guilt condition resolves
- **Relationship consequences:** Bond +10 for a truthful public answer
- **District consequences:** The Islands remain sealed for 5 days after the theft
- **Unlock rewards:** Ledger piece L6; gala formalwear
- **Replay:** Social section replayable at monthly galas

### IV10. Skyline Exit

Vail takes Noor into Aegis Tower and invites the pair to negotiate.

> Vail: "Privacy is what guilty people call absence."

- **Character requirement:** Both
- **Entry gates:** IV06 and IV09
- **Location:** D06 Aegis Tower
- **Supporting characters:** Noor Castellane, Beatrice Okafor, Renata Odom
- **Antagonists:** Conrad Vail, Adrienne Vail, Bryce Tolland
- **Objectives:** Reach level 34; free Noor; escape without a lift

**Mission beats**

1. Enter by lobby badge, cradle or helicopter.
2. Lights reveal guards only by reflections.
3. Choose the drone room or server room first.
4. Adrienne attacks across the roof garden.
5. Vail offers a list of informants.
6. Descend by cradle, stairs or parachute.

- **Stealth branch:** Noor walks out in uniform; `noor_safe` lets her testify
- **Loud branch:** Tower assault; `noor_wounded` limits testimony and destroys Aegis regional servers
- **Optional objective:** Convince Adrienne to stop
- **Failure conditions:** Noor dies; cradle falls; both incapacitated
- **Checkpoints:** Level 12; level 31; roof
- **Police heat:** 2 stars stealth, 5 stars loud
- **Evidence generated:** Tower cameras owned by Vail; he withholds them from police

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $50,000 | $30,000 |

- **Character consequences:** Parachute mastery
- **Relationship consequences:** Bond +6 for a synchronised descent
- **District consequences:** Aegis guards fall 30 percent in D05 and D06 after a loud attack
- **Unlock rewards:** Tower roof activity; stealth descent kit
- **Replay:** Descent replayable

### IV11. Meridian Falls

The Circle turns on itself, and each member offers the pair another member's throat.

> Bianca: "I have seated these people for fifteen years. I know exactly who should not be next to whom."

- **Character requirement:** Player choice
- **Entry gates:** IV09
- **Location:** D11, D06 and D04
- **Supporting characters:** Bianca Thorne, Sabine Marlowe, Lucien Oyelaran
- **Antagonists:** Anton Reiss and rival bodyguards
- **Objectives:** Broker, exploit or end the Circle; locate Celeste

**Mission beats**

1. Visit three members in any order.
2. Verify each accusation.
3. Decide who receives protection.
4. A meeting at the opera collapses into escape.
5. Celeste leaves by helicopter.
6. One member hands over her mountain address.

- **Stealth branch:** Peaceful dissolution; `circle_split` turns two members into witnesses
- **Loud branch:** Destroy the meeting; `circle_ashes` ends F05 income and creates a violent vacuum in D06
- **Optional objective:** Prevent the opera's understudy from missing her debut
- **Failure conditions:** All three informants die; false accusation accepted
- **Checkpoints:** After each member
- **Police heat:** 0 stealth, 4 stars loud
- **Evidence generated:** Opera audience offers 12 witness fragments

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $90,000 | $45,000 |

- **Character consequences:** Negotiation III
- **Relationship consequences:** Agreement with partner on protection: Bond +5
- **District consequences:** F05 territory transfers to the strongest allied faction
- **Unlock rewards:** Mountain destination; private jeweller
- **Replay:** Not replayable

### IV12. Blackout

Pruitt declares an emergency and cuts power to every district that could hide the pair.

> Pruitt, on every radio: "Go home, lock up, and let good men work in the dark."

- **Character requirement:** Both, separated
- **Entry gates:** IV10 and IV11
- **Location:** D05, D09, D10 and D31
- **Supporting characters:** All living allies, by district loyalty
- **Antagonists:** Wade Pruitt, sheriff tactical units
- **Objectives:** Restore one district; rescue the archive; escape the metro

**Mission beats**

1. Navigate by emergency lights.
2. Allies answer according to actual relationships.
3. Decide between hospital power and archive power.
4. Luciana moves through a silent crowd.
5. Jordan clears the toll plaza.
6. They leave in one of four vehicles saved by the player.

- **Stealth branch:** Move with evacuees; `metro_quiet` lets allies remain hidden
- **Loud branch:** Break the roadblock; `metro_fire` damages the interchange but inspires three districts to resist
- **Optional objective:** Restart the hospital without using archive fuel
- **Failure conditions:** Hospital reserve reaches 0; archive destroyed; both captured
- **Checkpoints:** After the power choice; before the plaza
- **Police heat:** Fixed 5 stars, decays to 3 beyond D31
- **Evidence generated:** Power loss blocks cameras and most phone reports

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Archive loss removes one minor proof, never a ledger piece
- **Relationship consequences:** Bond +8 if reunited before the toll plaza
- **District consequences:** Two districts keep rolling blackouts until V10
- **Unlock rewards:** Act V; mountain safehouse; ally summary
- **Replay:** Not replayable

## Act V: 12 missions

### V01. High Ground

Harrow owns the mountain, the road and the man watching it through a scope.

> Theo: "That one was a hello. I only have the one hello."

- **Character requirement:** Jordan
- **Entry gates:** IV12
- **Location:** D18
- **Supporting characters:** Harlan Voss, Magda Kessler by radio
- **Antagonists:** Theo Maddox
- **Objectives:** Cross the ridge; neutralise the sniper network; reach the fire tower

**Mission beats**

1. Prepare for cold.
2. Read bird flight and glints.
3. Move during cloud shadow.
4. Theo jokes on the radio while missing on purpose once.
5. Choose rockslide, duel or conversation.
6. See Harrow's convoy for the first time.

- **Stealth branch:** Reach Theo unseen; `theo_spared` makes him silent in V12
- **Loud branch:** Destroy his nest; `theo_dead` removes him but closes the chairlift
- **Optional objective:** Leave the elk herd undisturbed
- **Failure conditions:** Exposure; hypothermia; three hits
- **Checkpoints:** Tree line; saddle; tower
- **Police heat:** None; private forces only
- **Evidence generated:** None beyond footprints lasting until snow or rain

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $8,000 | $5,000 |

- **Character consequences:** Cold Survival
- **Relationship consequences:** Bond conversation at the tower: +4
- **District consequences:** Trail closures persist in the loud branch
- **Unlock rewards:** Mountain map; precision challenges
- **Replay:** Replayable as a range challenge

### V02. Range Day

The convoy's real orders remain in a military archive, and the base opens for an airshow tomorrow.

> Clerk: "They told us you deserted." Jordan: "They told me the shelters were empty."

- **Character requirement:** Both
- **Entry gates:** V01
- **Location:** D23 Fort Calder
- **Supporting characters:** Magda Kessler, Mina Solberg
- **Antagonists:** Base security chief Major Ellen Rusk
- **Objectives:** Enter with the crowd; reach the records vault; leave before inspection

**Mission beats**

1. Choose family visitor, contractor or parade identity.
2. Follow public paths until the flypast.
3. Jordan meets a clerk from his unit.
4. Order 77 confirms the diversion.
5. Magda arrives and lets five seconds pass.

- **Stealth branch:** Photograph Order 77; `order_authentic` makes military testimony possible
- **Loud branch:** Escape in a prototype truck; `order_stolen` gives the original and a restricted vehicle
- **Optional objective:** Attend the memorial wall
- **Failure conditions:** Enter a red zone for 10 s; harm a soldier
- **Checkpoints:** After identity check; at the vault
- **Police heat:** 0 stealth, 6 stars loud
- **Evidence generated:** Biometric identity if a real card is used

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $20,000 |

- **Character consequences:** Jordan can reclaim his rank in dialogue
- **Relationship consequences:** Bond +4 when Luciana reads the names aloud
- **District consequences:** Airshow cancelled next year after the loud branch
- **Unlock rewards:** Kessler contact; restricted vehicle storage
- **Replay:** Not replayable

### V03. Craterlight

Survivors of the diverted convoy were paid to disappear into an observatory town.

> Elias: "You want what I heard, or what I've told myself I heard?"

- **Character requirement:** Luciana
- **Entry gates:** V02
- **Location:** D20
- **Supporting characters:** Ingrid Falk, survivor Elias Monk
- **Antagonists:** Two Harrow collectors
- **Objectives:** Find Elias; persuade him; protect his recording

**Mission beats**

1. Recognise false names in a visitor book.
2. Attend a red-light star party.
3. Elias tests trust through one personal question.
4. Collectors cut the road.
5. Cross the mine beneath the rim.

- **Stealth branch:** Move Elias during the meteor shower; `elias_safe` provides testimony
- **Loud branch:** Collapse the mine entrance; `elias_recording` keeps only his recording and he disappears
- **Optional objective:** Name a meteor for him
- **Failure conditions:** Elias panics above 90; recording broken
- **Checkpoints:** After persuasion; in the mine
- **Police heat:** None
- **Evidence generated:** Tyre tracks and mine lamp serials

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $3,000 |

- **Character consequences:** Dark adaptation perk
- **Relationship consequences:** Phone call with Jordan: Bond +3
- **District consequences:** Star party frequency rises if Elias is safe
- **Unlock rewards:** Mine route; meteor collection
- **Replay:** Star party activity remains

### V04. The Witness

The Compact offers Esteban's address in exchange for the ledger.

> Esteban: "The trick was never the hand, niña. It's making them love the other one."

- **Character requirement:** Luciana
- **Entry gates:** II11 and V03
- **Location:** D07 domino club
- **Supporting characters:** Esteban Fonte, Imani Croft
- **Antagonists:** Omar Quist or Raffaele Belmonte, whichever is hostile
- **Objectives:** Move Esteban; decide whether to trust Croft; end the attack

**Mission beats**

1. The street behaves differently because of past choices.
2. Esteban refuses to leave without his coins.
3. Hide in a dance hall.
4. Croft arrives alone.
5. Trust increases protection but reveals a partial ledger.
6. A final sleight of hand decides who holds the bag.

- **Stealth branch:** Esteban leaves in Croft's car; `esteban_alive` and Croft trust +1; cloned monitor charges are dropped
- **Loud branch:** Defend the club; Esteban survives only if D07 loyalty is 60 or more, otherwise `esteban_dead`
- **Optional objective:** Finish the domino game
- **Failure conditions:** Civilian deaths exceed 0; ledger captured
- **Checkpoints:** Before the dance hall; when Croft arrives
- **Police heat:** 0 with Croft, 3 stars loud
- **Evidence generated:** Croft receives truthful evidence and stops one case

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Mentor's final skill in either outcome
- **Relationship consequences:** Bond +6
- **District consequences:** Domino club becomes a school or a memorial
- **Unlock rewards:** Croft trust path; copper coin charm
- **Replay:** Not replayable

### V05. Inside Man

Someone has sold Harrow every flight plan, and only Beatrice has flown them all.

> Beatrice: "I kept hoping you'd ask. It's a terrible thing, being trusted on time."

- **Character requirement:** Jordan
- **Entry gates:** V02
- **Location:** D33 airstrip
- **Supporting characters:** Magda Kessler
- **Antagonists:** Beatrice Okafor, under pressure
- **Objectives:** Find the leak; confront Beatrice; choose trust, use or exile

**Mission beats**

1. Check fuel logs against her stories.
2. Fly together while instruments show another route.
3. She admits Harrow owns her medical debt.
4. Harrow's men await below.
5. Land, jump or feed them a lie.

- **Stealth branch:** Turn her into a double agent; `bea_double` sends Harrow a false arrival time
- **Loud branch:** Break contact; `bea_gone` removes air support but destroys Harrow's Osprey
- **Optional objective:** Pay her $120000 debt
- **Failure conditions:** Aircraft crash; Beatrice killed by the player
- **Checkpoints:** Before take-off; after confession
- **Police heat:** None
- **Evidence generated:** Flight recorder stored

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Pilot II
- **Relationship consequences:** Beatrice changes to 70 or 0; Bond +4 if Luciana is consulted
- **District consequences:** Airstrip open or abandoned
- **Unlock rewards:** Air support state for V11
- **Replay:** Flight section replayable

### V06. Prison Weather

Ruth's wing is being transferred to Harrow custody, and a riot begins before the buses arrive.

> Ruth: "The door's open. That was never the hard part."

- **Character requirement:** Luciana, then both
- **Entry gates:** II09 and V04
- **Location:** D22
- **Supporting characters:** Ruth Amberly, Faye Donnelly if still held, Tess Marrow
- **Antagonists:** Warden Hal Strickland; Officer Kemp or Holt
- **Objectives:** Enter; open the chapel passage; keep hostages safe; stop the transfer

**Mission beats**

1. Enter as counsel, inmate or supply worker.
2. Navigate factions by candle signs.
3. Trade water for hostages.
4. Find the 1961 passage.
5. Jordan blocks the buses with irrigation flooding.
6. Ruth decides whether to leave.

- **Stealth branch:** Negotiated surrender; `prison_inquiry` removes Strickland and reduces custody losses by half
- **Loud branch:** Open the wall; `prison_break` frees 23 prisoners who become a world population and raises D17 crime
- **Optional objective:** Save the prison library
- **Failure conditions:** Hostage deaths exceed 1; Ruth killed
- **Checkpoints:** Chapel; laundry; buses
- **Police heat:** 0 private negotiation, 6 stars loud
- **Evidence generated:** Custody record or tunnel traces

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Luciana's anxiety condition ends
- **Relationship consequences:** Ruth's farewell; Bond +5
- **District consequences:** Prison regime changes permanently
- **Unlock rewards:** Covenant allies in V09
- **Replay:** Not replayable

### V07. Countdown

A launch will carry a communications package able to erase every copy of the Compact's records.

> Hana: "I have scrubbed for wind, for birds and for a boat. I've never scrubbed for a conscience."

- **Character requirement:** Both
- **Entry gates:** IV06 and V03
- **Location:** D27
- **Supporting characters:** Priya Nandakumar, Felix Osterberg, launch director Hana Brooks
- **Antagonists:** Compact technician Mark Delaine
- **Objectives:** Verify the package; reach the console; preserve the launch and remove the kill command

**Mission beats**

1. Join a visitor tour.
2. Match countdown holds to access windows.
3. Jordan climbs service arms while hydraulic lines move.
4. Luciana convinces Hana with evidence.
5. Use a real scrub condition or an engineered delay.
6. Copy the final index.

- **Stealth branch:** Clean patch; `launch_success` provides satellite broadcast in V11
- **Loud branch:** Emergency scrub; `launch_scrubbed` prevents deletion but costs the centre 400 jobs for 30 days
- **Optional objective:** Return a child's dropped mission badge at the visitor gate
- **Failure conditions:** Rocket damaged; access period ends; Hana arrested
- **Checkpoints:** Tour; arm level 9; console
- **Police heat:** 1 star stealth, 5 stars loud
- **Evidence generated:** Console identity assigned to Delaine if the patch is clean

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Digital Intrusion mastery
- **Relationship consequences:** Watching the launch together: Bond +6
- **District consequences:** D27 employment changes; launch calendar resumes
- **Unlock rewards:** Ledger piece L7; rocket viewing activity
- **Replay:** Launch viewing repeats

### V08. Old Stones

Magda chooses the ancient ruins to decide whether she is a soldier or an employee.

> Magda: "I followed him because he was certain. Turns out that's not a virtue. It's a volume."

- **Character requirement:** Jordan
- **Entry gates:** V02 and V05
- **Location:** D19
- **Supporting characters:** Magda Kessler, night guard Amos Leek
- **Antagonists:** Ivo Brannigan's survey team
- **Objectives:** Meet Magda; remove charges; prevent damage to the site

**Mission beats**

1. Follow the light alignment to the chamber.
2. Magda asks about the bridge.
3. Ivo's team tests charges for the floodgate.
4. Disarm by observing symbols, sound and timing in a fictional puzzle.
5. Magda chooses based on Jordan's record.

- **Stealth branch:** Clear all six charges; `magda_ally` removes one platoon from V12
- **Loud branch:** Fight among the terraces; `ruins_scarred` destroys the observatory but captures Ivo's notes
- **Optional objective:** Return relics from the smugglers' crate
- **Failure conditions:** Two charges detonate; Magda killed
- **Checkpoints:** After the chamber; after charge 3
- **Police heat:** None
- **Evidence generated:** Heritage warden files a damage report

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $14,000 |

- **Character consequences:** Fictional Device Puzzle skill
- **Relationship consequences:** Jordan may forgive himself: Bond +4
- **District consequences:** Damage to the ruins is permanent and lowers tours by half
- **Unlock rewards:** Floodgate plans; alignment chamber
- **Replay:** Not replayable

### V09. Evacuation Order

Hurricane Perpetua approaches, and the evacuation map sends the poorest districts toward the floodgate.

> Opal: "I'm not leaving." Luciana: "Then who's going to sing at us about it?"

- **Character requirement:** Both
- **Entry gates:** V06, V07 and V08
- **Location:** D01, D08, D10 and D29
- **Supporting characters:** Marcus Odom, Opal Jeantin, Odette Prosper, Walt Prosser
- **Antagonists:** False orders from Pruitt; time
- **Objectives:** Correct the route; move four districts; choose where to spend limited buses

**Mission beats**

1. Compare maps with Ingrid.
2. Broadcast through Teo.
3. Allocate 14 buses among four districts.
4. Drive one route in outer rain bands.
5. Retrieve those who will not leave.
6. Watch the last causeway close.

- **Stealth branch:** Use trusted neighbours; `evacuation_trust` moves 12 percent more people for each district at loyalty 60
- **Loud branch:** Seize the emergency channel; `evacuation_forced` moves everyone quickly but lowers loyalty by 10
- **Optional objective:** Evacuate the zoo nursery
- **Failure conditions:** More than 25 percent remain in any selected district
- **Checkpoints:** After allocation; after each district
- **Police heat:** Police suspend minor pursuit
- **Evidence generated:** Emergency broadcast voiceprint

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Exhaustion begins at 60
- **Relationship consequences:** Bond +5; Marisol joins if relationship is 50 or more
- **District consequences:** Each district's survivors and shops are calculated individually and persist
- **Unlock rewards:** Hurricane systems; shelter allies
- **Replay:** Storm evacuation activity after the epilogue

### V10. Floodgate

The same gate that ruined the coast six years ago is set to open at 03:17.

> Delmar: "Water's got to go somewhere. So does blame."

- **Character requirement:** Both
- **Entry gates:** V09
- **Location:** D14 and D30 water control
- **Supporting characters:** Delmar Yoakum, Juniper Yoakum, Ruthanne Yoakum
- **Antagonists:** Ivo Brannigan
- **Objectives:** Reach the gate; stop the charges; balance water between farmland and city

**Mission beats**

1. Cross the marsh in storm conditions.
2. Power pumps in the correct order.
3. Switch between control room and underwater grille.
4. Ivo floods the tunnel.
5. Decide how much water goes to D29, D17 or D14.

- **Stealth branch:** Manual balancing; `gate_balanced` spreads minor damage across three districts
- **Loud branch:** Break one side channel; `gate_sacrificed` saves the metro and destroys the selected rural district's harvest
- **Optional objective:** Free animals trapped on the levee
- **Failure conditions:** Metro water exceeds 3 m; both drown
- **Checkpoints:** Pump house; tunnel; 03:10
- **Police heat:** None
- **Evidence generated:** `gate_log` proves deliberate intent if retained

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Severe fatigue; one wound state
- **Relationship consequences:** Bond +8 through mutual rescue
- **District consequences:** Flood damage and repair costs persist
- **Unlock rewards:** Final approach; storm-water map
- **Replay:** Not replayable

### V11. The Compact

In the eye of the storm, the Compact gathers at Halcyon House to agree on a story.

> Ashcombe: "You think people want the truth? They want the power back on."

- **Character requirement:** Both
- **Entry gates:** V10
- **Location:** D04 Halcyon House
- **Supporting characters:** Teo Marchand, Imani Croft, Beatrice Okafor if `bea_double`, allied faction leaders
- **Antagonists:** Celeste Van Aubrey, Lyle Ashcombe, Wade Pruitt, Conrad Vail
- **Objectives:** Enter during the eye; secure members; choose the ledger's destination

**Mission beats**

1. Choose three allies by relationship.
2. Move while the eye lasts 14 minutes.
3. Each member bargains using the player's actual history.
4. Harrow flees with Celeste or without her.
5. Publish, trade, seize or surrender the ledger.
6. The rear eyewall arrives.

- **Stealth branch:** Capture without lethal force; `compact_arrested` leaves institutions functioning
- **Loud branch:** Destroy the House; `compact_dead` ends the members but loses two testimonies
- **Optional objective:** Obtain Ashcombe's confession on air
- **Failure conditions:** Eye closes with no choice; both incapacitated
- **Checkpoints:** Entrance; dining room; decision
- **Police heat:** Depends on Croft trust: 1 star at 2 or more, 6 stars otherwise
- **Evidence generated:** All retained proof is audited; required count depends on the choice

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $250,000 |

- **Character consequences:** Final profile affects dialogue
- **Relationship consequences:** Partner accepts or rejects the decision; Bond +/-15
- **District consequences:** Four districts change control
- **Unlock rewards:** Ending route A, B, C or D; V12
- **Replay:** Not replayable

### V12. Peak

Harrow waits above the clouds, where the first illegal order was given.

> Jordan: "You could still go." Luciana: "I did six years. I can do a hill."

- **Character requirement:** Both, final control chosen by bond state
- **Entry gates:** V11
- **Location:** D18 summit relay station
- **Supporting characters:** Magda Kessler if `magda_ally`; Theo Maddox silent if `theo_spared`
- **Antagonists:** Silas Harrow
- **Objectives:** Climb; break the guard; confront Harrow; resolve Luciana and Jordan's future

**Mission beats**

1. Ascend through three climates.
2. Allies remove or fail to remove obstacles.
3. Harrow collapses the bridge and separates the pair.
4. Play the same minute from both sides.
5. Decide arrest, death or abandonment.
6. Choose to climb toward the partner, accept rescue or leave.

- **Stealth branch:** Harrow is taken alive; `harrow_trial` begins a public trial in the epilogue
- **Loud branch:** Harrow dies; `harrow_dead` closes the military case without testimony
- **Optional objective:** Reach the summit without firing
- **Failure conditions:** Partner bleeds out where the ending does not call for it; fall
- **Checkpoints:** Lodge; bridge; summit
- **Police heat:** Sheriff response absent; Croft arrives after 9 minutes on route C
- **Evidence generated:** Final body camera from Magda, if allied

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Ending A: Open Water, exile together. Ending B: Crown of Salt, rule together. Ending C: Quiet Ledger, sentence reduced and one year apart. Ending D: What the Tide Takes, one protagonist is lost.
- **Relationship consequences:** Bond below 30 forces the option to leave; bond 60 or more opens the second climb
- **District consequences:** Statewide ownership table is finalised
- **Unlock rewards:** Epilogue
- **Replay:** All ending scenes can be viewed; the save keeps one canonical result

## Epilogue: 5 missions

### E01. What Remains

Forty days after Perpetua, the ending decides who comes back to the ruined motel.

> Walt: "Room Nine first. The rest is just rooms."

- **Character requirement:** Surviving or available protagonist
- **Entry gates:** V12
- **Location:** D01 Sea Grape Motel
- **Supporting characters:** Walt Prosser, Marisol Varela
- **Antagonists:** Damage, insurance agent Clyde Barrow-Finch
- **Objectives:** Clear the site; choose what to rebuild; greet returning residents

**Mission beats**

1. Read the district's actual losses.
2. Clear debris with hands and machines.
3. Choose motel, shelter or memorial garden.
4. Confront a dishonest insurance offer.
5. Place the saved possession from II12.

- **Stealth branch:** Rebuild legally; `rebuild_public` unlocks grants and slow income
- **Loud branch:** Pay in cash; `rebuild_private` finishes in 5 days but attracts an audit
- **Optional objective:** Hire people displaced by the player's choices
- **Failure conditions:** Budget falls below 0; volunteers injured twice
- **Checkpoints:** Design choice; insurance meeting
- **Police heat:** None
- **Evidence generated:** Financial evidence in the cash branch

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $20,000 | $0 | $0 |

- **Character consequences:** Post-storm outfit
- **Relationship consequences:** Dialogue reflects endings A to D
- **District consequences:** D01 receives its chosen landmark
- **Unlock rewards:** Restoration projects in all damaged districts
- **Replay:** Similar projects repeat with unique sites

### E02. House on the Water

A house, a boat and an unpaid bill arrive from someone who expected not to survive.

> Letter: "If you are reading this on the porch, sit in the bad chair. The good one was always mine."

- **Character requirement:** Either; Beatrice or Yusra replaces an absent partner
- **Entry gates:** E01
- **Location:** D15
- **Supporting characters:** Beatrice Okafor or Yusra Haddam
- **Antagonists:** Rental broker Neville Strand
- **Objectives:** Trace the property; repair the boat; decide who lives there

**Mission beats**

1. Read letters whose author depends on casualties.
2. Dive for the boat's missing part.
3. Challenge Strand's false claim.
4. Host one meal.
5. Keep, share or give away the key.

- **Stealth branch:** Settle with documents; `house_shared` creates a friends' retreat
- **Loud branch:** Scare Strand away; `house_disputed` brings one later burglary
- **Optional objective:** Catch dinner instead of buying it
- **Failure conditions:** Boat lost; Strand seriously injured
- **Checkpoints:** After the dive; before dinner
- **Police heat:** 0 or 1 star
- **Evidence generated:** Property registry

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Rest state restores 20 percent faster here
- **Relationship consequences:** Final friendship or bond scene +5
- **District consequences:** The house light becomes visible across the bay
- **Unlock rewards:** Keys house; sunset boat trips
- **Replay:** Meals and trips repeat

### E03. New Management

Territory remains, even when the people who fought for it do not.

> Claimant: "You broke the old map. Seems fair you hold the pencil."

- **Character requirement:** Available protagonist
- **Entry gates:** E01
- **Location:** Two districts with the least stable control
- **Supporting characters:** Highest-ranked surviving faction ally
- **Antagonists:** Highest-ranked hostile survivor
- **Objectives:** Settle territory; choose the kind of power that follows

**Mission beats**

1. Review a map generated from faction standing.
2. Meet two claimants.
3. Solve one local problem for each.
4. Sign, enforce or dissolve an agreement.
5. See the first new patrol or community group.

- **Stealth branch:** Negotiate; `territory_treaty` lowers violence by 30 percent and tribute by 20 percent
- **Loud branch:** Defeat a claimant; `territory_conquest` gives full tribute and recurring attacks
- **Optional objective:** Give one district no owner
- **Failure conditions:** Both claimants die; residents' trust reaches 0
- **Checkpoints:** After each claimant
- **Police heat:** 0 to 3 stars according to method
- **Evidence generated:** Uses current investigation state

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $60,000 | $0 |

- **Character consequences:** Leadership title based on criminal profile
- **Relationship consequences:** Partner's approval affects one passive bonus
- **District consequences:** New control and prices persist
- **Unlock rewards:** Endgame territory events
- **Replay:** Repeats every 30 game days if stability is below 40

### E04. Visiting Day

Someone important is now on the other side of a table that Luciana or Jordan knows well.

> Across the table: "Don't tell me it's fine out there. Tell me what the rain sounds like."

- **Character requirement:** Available protagonist
- **Entry gates:** E01
- **Location:** D22 visit hall, D07 cemetery or Croft's office by ending
- **Supporting characters:** Ruth Amberly, Simone Achebe, Imani Croft
- **Antagonists:** Regret; prosecutor Dana Ellery in ending C
- **Objectives:** Speak honestly; deliver one object; decide what comes next

**Mission beats**

1. Prepare clothes and an object.
2. Travel without fast travel.
3. A conversation uses choices from all acts.
4. Ask for forgiveness, offer it or remain silent.
5. Accept the changed schedule.

- **Stealth branch:** Tell the full truth; `visit_truth` opens monthly scenes
- **Loud branch:** Protect them with a lie; `visit_lie` keeps peace but closes one memory scene
- **Optional objective:** Bring food from Marisol
- **Failure conditions:** No permanent failure; missing the time moves it by one week
- **Checkpoints:** Before travel
- **Police heat:** None; weapons must remain outside
- **Evidence generated:** Statement can close Croft's last case

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Grief, relief or hope mood for 3 days
- **Relationship consequences:** Bond may rise above its previous cap in endings C and D as memory rather than presence
- **District consequences:** The visited place becomes part of the daily routine
- **Unlock rewards:** Visit calendar; letters
- **Replay:** Monthly in ending C; yearly memorial in ending D

### E05. Last Light

The lighthouse needs a keeper for one night, and the whole coast is visible from it.

> Ingrid: "People think the light says 'come here.' It says 'I know where you are.'"

- **Character requirement:** Available protagonist
- **Entry gates:** E02, E03 and E04
- **Location:** D32 lighthouse
- **Supporting characters:** Ingrid Falk and selected surviving allies
- **Antagonists:** None; weather only
- **Objectives:** Keep the lamp working; answer three calls; watch morning arrive

**Mission beats**

1. Climb with a lamp part.
2. Repair the rotation by hand.
3. Guide one lost boat.
4. Take calls from people whose fates are true to the save.
5. Credits play over live districts, not a fixed montage.
6. Continue in the open world.

- **Stealth branch:** Finish alone in silence; `last_light_solitude` gives a quiet version of the final scene
- **Loud branch:** Invite everyone; `last_light_gathering` fills the beach with all available allies
- **Optional objective:** Return the first copper coin to the sea
- **Failure conditions:** None after the lamp is repaired; the boat may be damaged if guidance is poor
- **Checkpoints:** After repair; before dawn
- **Police heat:** None
- **Evidence generated:** None

| Clean payout | Dirty payout | Loot-bag value |
|---|---|---|
| $0 | $0 | $0 |

- **Character consequences:** Final title and photograph
- **Relationship consequences:** All surviving relationships gain a final line
- **District consequences:** The lighthouse remains lit every night
- **Unlock rewards:** New Game Plus; full mission archive; lighthouse property
- **Replay:** Lamp-keeping can be repeated in storms

## Persistent flag register

Programmers and QA use this list as the canonical set of campaign flags. "Later readers" lists missions that name the flag or that the setting branch names as affected. A flag without a mission reader acts on the open world, as stated in its consequence.

| Flag | Set by | Branch | Consequence | Later readers |
|---|---|---|---|---|
| `courier_unhurt` | P01 | Stealth | Makes her sentence shorter in dialogue and Brandt begins lenient | World |
| `courier_hurt` | P01 | Loud | Makes Brandt begin strict and adds one weekly check-in in Act I | World |
| `black_car` | P01 | Unlocks | Set by the final choice in this mission | World |
| `ring_recovered` | P02 | Stealth | Opens an early reconciliation scene with Marisol | World |
| `kemp_grudge` | P02 | Loud | Creates a prison guard enemy in II09 | II09 |
| `corbin_paid` | P03 | Stealth | Makes him a purchasable contact for the Keys | World |
| `corbin_burned` | P03 | Loud | Places a permanent speed trap at Seven Span until Act II ends | World |
| `belmonte_unaware` | P04 | Stealth | Means the family does not know their faces until I06 | I06 |
| `belmonte_marked` | P04 | Loud | Puts one ambush in I03 | I03 |
| `bank_plan_clean` | I01 | Stealth | Adds a preparation bonus to III08 | III08 |
| `bank_alerted` | I01 | Loud | Adds a camera to III08 but yields his key schedule | III08 |
| `cross_unaware` | I02 | Stealth | Lets Cross lead the player to a second cache worth $1200 | World |
| `cross_humiliated` | I02 | Loud | Ends the racket now but closes the cache | World |
| `halloran_fooled` | I03 | Stealth | Keeps the showroom open for discounts | World |
| `halloran_ruined` | I03 | Loud | Closes the showroom for 10 days | World |
| `thorne_favor` | I04 | Stealth | Places Luciana on Bianca's staff list for IV01 | IV01 |
| `thorne_enemy` | I04 | Loud | Blocks that list and requires a stolen invitation in IV01 | IV01 |
| `brandt_trust` | I05 | Stealth | Extends the boundary to all metro districts until 23:00 | World |
| `brandt_doubt` | I05 | Loud | Extends it only to D05 and D07 until 22:00 | World |
| `ottavia_curious` | I06 | Stealth | Opens a peaceful route in III09 | III09 |
| `wedding_ruined` | I06 | Loud | Turns Rafe hostile but makes Dez easier to corner in I10 | I10 |
| `lindqvist_blind` | I07 | Stealth | Keeps the launch loss blamed on the storm | World |
| `lindqvist_grudge` | I07 | Loud | Strengthens the boss in II10 | II10 |
| `lisle_silent` | I08 | Stealth | Means Lisle never reports the ledger and L1 remains secret | World |
| `lisle_public` | I08 | Loud | Puts both on the news and raises Croft's file to active | World |
| `croft_uncertain` | I09 | Stealth | Erases one intelligence category | World |
| `croft_focused` | I09 | Loud | Starts a persistent case but raises Croft trust by 1 | World |
| `rafe_disgraced` | I10 | Stealth | Leaves F03 neutral | World |
| `rafe_vendetta` | I10 | Loud | Starts Belmonte ambushes until III09 | III09 |
| `dez_alive` | I10 | Unlocks | Set by the final choice in this mission | World |
| `dez_dead` | I10 | Unlocks | Set by the final choice in this mission | World |
| `pelicans_unharmed` | II01 | Stealth | Permits negotiation in II04 | II04 |
| `pelicans_bloodied` | II01 | Loud | Makes II04 a hostile escort | II04 |
| `kin_respect_quiet` | II02 | Stealth | Grants the hidden dock | World |
| `kin_respect_loud` | II02 | Loud | Grants a swamp-tuned engine instead | World |
| `pruitt_ignorant` | II03 | Stealth | Delays his raid in II12 by 60 s | II12 |
| `annex_fire` | II03 | Loud | Also erases three open cases against the player and harms Croft trust by 1 | World |
| `jonah_free` | II04 | Stealth | Makes him a mechanic in III01 | III01 |
| `jonah_punished` | II04 | Loud | Grants F02 +12 but removes a mechanic | World |
| `block_saved_law` | II05 | Stealth | Keeps the houses and brings a legal fund | World |
| `block_saved_force` | II05 | Loud | Keeps the houses but doubles Aegis patrols for 10 days | World |
| `parade_member` | II06 | Stealth | Grants camera loops at half price | World |
| `parade_client` | II06 | Loud | Grants normal prices and deletes facial records for 7 days | World |
| `aegis_badge` | II07 | Stealth | Lets Jordan enter lobbies through Act III | World |
| `aegis_wanted` | II07 | Loud | Disables badges but grants the armoured route list | World |
| `gate_log` | II08 | Stealth | Strengthens V10 | V10 |
| `gate_broken` | II08 | Loud | Drains the marsh faster but weakens the levee for V10 | V10 |
| `covenant_debt_paid` | II09 | Stealth | Gives an ally wing in V06 | V06 |
| `visit_ban` | II09 | Loud | Forces letters only, and V06 begins under full alert | V06 |
| `manifest_secret` | II10 | Stealth | Keeps Krog confident and exposes his route to II12 | II12 |
| `manifest_public` | II10 | Loud | Halts the port but Krog prepares his betrayal earlier | World |
| `monitor_cleared` | II11 | Stealth | Permanently removes boundaries and curfew | World |
| `monitor_cloned` | II11 | Loud | Permits travel but each police scan has an 8 percent discovery chance until V04 clears it | V04 |
| `guests_saved` | II12 | Stealth | Preserves D01 loyalty and Walt's new motel | World |
| `courtyard_battle` | II12 | Loud | Wounds Krog but two guest rooms burn | World |
| `plant_community` | III01 | Stealth | Gives lookouts and slower storage growth | World |
| `plant_private` | III01 | Loud | Gives 40 percent more storage but no lookouts | World |
| `cafe_clean` | III02 | Stealth | Lowers investigation growth by 25 percent | World |
| `coyle_exposed` | III02 | Loud | Corrects expired certificates across eight diners but brings two unannounced audits | World |
| `lucien_partner` | III03 | Stealth | Opens the high-end fence at 78 percent | III12 |
| `lucien_robbed` | III03 | Loud | Gives the canvas but closes that fence for 14 days | World |
| `ghost_copied` | III04 | Stealth | Preserves the trail for III12 and gives L5 context | III12 |
| `ghost_drained` | III04 | Loud | Pays more but Meridian moves the auction and doubles its guards | World |
| `rail_mystery` | III05 | Stealth | Leaves Aegis blaming its own staff | World |
| `rail_robbery` | III05 | Loud | Adds guards to all freight for the rest of Act III | World |
| `strike_wins` | III06 | Stealth | Raises wages and D17 spending by 12 percent | World |
| `fuel_seized` | III06 | Loud | Pays more but the strike collapses and the clinic closes | World |
| `speedway_untouched` | III07 | Stealth | Lets the event continue every Sunday | World |
| `speedway_shut` | III07 | Loud | Cancels racing for 15 days | World |
| `alameda_silent` | III08 | Stealth | Delays discovery until Monday | World |
| `alameda_siege` | III08 | Loud | Creates a hostage negotiation and national news | World |
| `belmonte_santo` | III09 | Stealth | Places Santo in charge and makes F03 cooperative | World |
| `belmonte_broken` | III09 | Loud | Splits territory among D04, D07 and D28 and doubles robberies there | World |
| `krog_followed` | III10 | Stealth | Leads to the auction guest list for III12 | III12 |
| `krog_down` | III10 | Loud | Ends Blue Manifest control of D15 but loses the list | World |
| `teo_hidden` | III11 | Stealth | Lets him publish a strong first report in V11 | V11 |
| `teo_public` | III11 | Loud | Makes him famous but requires permanent guards | World |
| `compact_unaware` | III12 | Stealth | Leaves Act IV security one tier lower | World |
| `compact_alarmed` | III12 | Loud | Doubles guards but freezes one bidder's assets | World |
| `perihelion_regular` | IV01 | Stealth | Grants lasting VIP access | World |
| `perihelion_barred` | IV01 | Loud | Bans one outfit identity but Kiki's video gains 40000 followers | World |
| `solace_fooled` | IV02 | Stealth | Sends guards away during IV09 | IV09 |
| `solace_silent` | IV02 | Loud | Protects all residents and gains Noor's trust | World |
| `velvet_cooperative` | IV03 | Stealth | Creates a fair venue with stable income | World |
| `velvet_owned` | IV03 | Loud | Gives the player ownership, higher revenue and lower staff loyalty | World |
| `survey_swapped` | IV04 | Stealth | Causes Harrow to guard the wrong gate in V10 | V10 |
| `yacht_taken` | IV04 | Loud | Provides an asset worth $900000 but alerts Harrow | World |
| `key_swapped` | IV05 | Stealth | Leaves the race honest and the Compact unaware | World |
| `race_champion` | IV05 | Loud | Gives fame and doubles police vehicle recognition for 7 days | World |
| `cameras_accountable` | IV06 | Stealth | Cuts facial recognition growth by 40 percent for everyone | World |
| `cameras_owned` | IV06 | Loud | Gives 5 free loops weekly but raises F06 power and blackmail events | World |
| `contracts_swapped` | IV07 | Stealth | Makes the gala proof stronger | World |
| `airport_closed` | IV07 | Loud | Grounds flights for 12 h and makes Tillman a witness | World |
| `kiki_witness` | IV08 | Stealth | Creates public proof and safe misdirection | World |
| `kiki_offline` | IV08 | Loud | Saves her but the public blames the player | World |
| `gala_copied` | IV09 | Stealth | Provides L6 without warning Celeste | World |
| `gala_stolen` | IV09 | Loud | Provides L6 and collapses bond prices but starts the citywide hunt | World |
| `noor_safe` | IV10 | Stealth | Lets her testify | World |
| `noor_wounded` | IV10 | Loud | Limits testimony and destroys Aegis regional servers | World |
| `circle_split` | IV11 | Stealth | Turns two members into witnesses | World |
| `circle_ashes` | IV11 | Loud | Ends F05 income and creates a violent vacuum in D06 | World |
| `metro_quiet` | IV12 | Stealth | Lets allies remain hidden | World |
| `metro_fire` | IV12 | Loud | Damages the interchange but inspires three districts to resist | World |
| `theo_spared` | V01 | Stealth | Makes him silent in V12 | V12 |
| `theo_dead` | V01 | Loud | Removes him but closes the chairlift | World |
| `order_authentic` | V02 | Stealth | Makes military testimony possible | World |
| `order_stolen` | V02 | Loud | Gives the original and a restricted vehicle | World |
| `elias_safe` | V03 | Stealth | Provides testimony | World |
| `elias_recording` | V03 | Loud | Keeps only his recording and he disappears | World |
| `esteban_alive` | V04 | Stealth | And Croft trust +1; cloned monitor charges are dropped | World |
| `esteban_dead` | V04 | Loud |  | World |
| `bea_double` | V05 | Stealth | Sends Harrow a false arrival time | V11 |
| `bea_gone` | V05 | Loud | Removes air support but destroys Harrow's Osprey | World |
| `prison_inquiry` | V06 | Stealth | Removes Strickland and reduces custody losses by half | World |
| `prison_break` | V06 | Loud | Frees 23 prisoners who become a world population and raises D17 crime | World |
| `launch_success` | V07 | Stealth | Provides satellite broadcast in V11 | V11 |
| `launch_scrubbed` | V07 | Loud | Prevents deletion but costs the centre 400 jobs for 30 days | World |
| `magda_ally` | V08 | Stealth | Removes one platoon from V12 | V12 |
| `ruins_scarred` | V08 | Loud | Destroys the observatory but captures Ivo's notes | World |
| `evacuation_trust` | V09 | Stealth | Moves 12 percent more people for each district at loyalty 60 | World |
| `evacuation_forced` | V09 | Loud | Moves everyone quickly but lowers loyalty by 10 | World |
| `gate_balanced` | V10 | Stealth | Spreads minor damage across three districts | World |
| `gate_sacrificed` | V10 | Loud | Saves the metro and destroys the selected rural district's harvest | World |
| `compact_arrested` | V11 | Stealth | Leaves institutions functioning | World |
| `compact_dead` | V11 | Loud | Ends the members but loses two testimonies | World |
| `harrow_trial` | V12 | Stealth | Begins a public trial in the epilogue | World |
| `harrow_dead` | V12 | Loud | Closes the military case without testimony | World |
| `rebuild_public` | E01 | Stealth | Unlocks grants and slow income | World |
| `rebuild_private` | E01 | Loud | Finishes in 5 days but attracts an audit | World |
| `house_shared` | E02 | Stealth | Creates a friends' retreat | World |
| `house_disputed` | E02 | Loud | Brings one later burglary | World |
| `territory_treaty` | E03 | Stealth | Lowers violence by 30 percent and tribute by 20 percent | World |
| `territory_conquest` | E03 | Loud | Gives full tribute and recurring attacks | World |
| `visit_truth` | E04 | Stealth | Opens monthly scenes | World |
| `visit_lie` | E04 | Loud | Keeps peace but closes one memory scene | World |
| `last_light_solitude` | E05 | Stealth | Gives a quiet version of the final scene | World |
| `last_light_gathering` | E05 | Loud | Fills the beach with all available allies | World |
