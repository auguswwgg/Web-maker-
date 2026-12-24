# VIBE CITY: LEONIA, Volume 1

*Vision, Controls and Protagonists. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 1. Creative Vision
- Chapter 2. Core Gameplay
- Chapter 3. Controls
- Chapter 4. Protagonists
- Chapter 5. Character Progression

---

# Chapter 1. Creative Vision

Leonia is a coast that has been sold twice: once as paradise and once as disaster relief. The player lives inside the gap between those two stories. Luciana and Jordan are linked by one night, Hurricane Odalys, during which a robbery sent one to prison and an order sent the other out of the army. The campaign asks who opened the floodgates. The open world asks a quieter question: what kind of neighbour is the player while finding out?

**Five pillars**

| Pillar | Player promise | Rule used to reject features |
|---|---|---|
| A state that lives | A full session without a mission is worthwhile | Reject any place that exists only for one quest |
| Two people, one city | Switching reveals a life already in progress | Reject any scene that freezes the inactive partner |
| Evidence, not omniscience | Police know what someone saw | Reject any enforcement that reads hidden state |
| The screen belongs to the world | Interfaces arrive when called and then leave | Reject any permanent element without a five-second use |
| Consequence with a road back | Failure changes the story and does not end it | Reject any permanent loss without warning or recovery |

**Tone.** Sunlit, funny in small moments, and serious about harm. Satire targets institutions, advertising and wealth. Neighbourhoods are shown through work, food, music and family, never as punchlines.

**Content policy (18+).** Violence, crime, substance use, language, adult venues and non-sexual nudity occur. All performers, venue guests, romance characters and clothing-optional beach visitors are adults. Payment buys time or a performance and never consent. No sexual act is playable. Nobody under 18 can be targeted, enters an adult venue or appears in the clothing-optional zone. Break-ins, drugs, explosives and hacking use invented puzzles and abstract resources.

**World constants used throughout this specification**

| Constant | Value |
|---|---|
| Time scale | 1 game minute = 2 real seconds; one day = 48 real minutes |
| Time notation | Seconds and minutes are real time unless "game" is stated; hours, days and weeks are game time |
| Night | 20:00-06:00, which is 20 real minutes |
| World frame | 24 km east-west by 30 km north-south, including ocean |
| Bond, loyalty, trust, venue status | 0-100 |
| Faction standing | -100 to 100 |
| Criminal profile | 0-100 points for each protagonist |
| Currency | Leonia dollar, shown as $ |

---

# Chapter 2. Core Gameplay

**Session loops.** Thirty-second loop: read a place, act, read its reaction. Ten-minute loop: travel, encounter, reward, small consequence. Two-hour loop: prepare, complete an operation, recover together. Twenty-hour loop: change a district and live with it.

## SYS-01. Camera

**1. Exact Mechanics & Inputs**

The third-person camera sits 2.8 m behind and 0.35 m right of the character by default. Distance adjusts from 1.8 to 4.5 m, vertical field of view from 50 to 80 degrees, and sensitivity from 0.1 to 5.0 separately for exploration, aiming and vehicles. A critically damped spring follows with 0.12 s smoothing. Aiming moves to 1.1 m in 0.18 s and can swap shoulders. Vehicle distance is 1.6 times vehicle length. Head tracking picks the most relevant target within 9 m, eyes move 80 ms before the head, and the head stops at 70 degrees. Field of view grows by up to 12 degrees with speed. Shake equals impact energy, limited to 1.2 degrees, multiplied by the player setting.

**2. States & Transitions**

EXPLORE changes to AIM on aim input, INTERIOR when a room volume is entered, VEHICLE after the seat animation passes 60 percent, CINEMATIC on a mission marker, and FIRST PERSON on request. Each blend lasts 0.25-0.6 s and can reverse. INTERIOR reduces distance to 2.0 m and raises the pivot. CINEMATIC cannot begin while the player is airborne or taking damage unless the mission owns that state.

**3. Edge Cases & Failure Modes**

Five sphere casts of 0.2 m prevent wall clipping. When the pivot itself is blocked, the character fades below 0.7 m. Mirrors, lifts and moving boats use a local reference frame to prevent jitter. If a cinematic camera loses its target for 0.5 s, control returns to the player and the scene continues as dialogue. A roll limit of 15 degrees prevents disorientation in rolled vehicles.

**4. Persistence & World Impact**

Distance, shoulder, first-person preference and all sensitivity values save to the player profile and not to a campaign slot. Photo-mode images store location and time, and may become evidence only when posted to the feed.

**5. Contextual HUD/UI Rules**

No camera icon is shown. A small shoulder-side dot appears for 0.8 s after a swap. Motion reduction removes shake, blur, head bob and speed field-of-view changes independently.

**Acceptance checks**

- [ ] Camera never intersects world geometry in a 10,000-pose sweep
- [ ] EXPLORE to AIM completes within 200 ms at 30 fps
- [ ] Every camera motion option takes effect without a restart

## SYS-02. Movement and traversal

**1. Exact Mechanics & Inputs**

Left-stick magnitude selects walk (1.4 m/s), jog (3.2 m/s) or run (4.8 m/s). Sprint reaches 6.6 m/s and spends 8 stamina per second. Crouch moves at 1.1 m/s and lowers noise radius from 9 m to 2.5 m. The player vaults obstacles to 1.1 m, climbs ledges to 2.4 m, and climbs chain-link fences to 3.5 m by alternating hands. Swimming moves at 1.5 m/s, sprint swimming at 2.3 m/s, and breath lasts 45-110 s according to endurance.

**2. States & Transitions**

GROUNDED leads to CROUCHED, AIRBORNE, CLIMBING, SWIMMING, CARRYING or RAGDOLL. Falls above 4 m cause a roll or injury, above 9 m a ragdoll, and above 16 m incapacitation unless into 3 m of water. Stamina recovery starts after 1.2 s at 14 per second. Damage above 25 interrupts climbing.

**3. Edge Cases & Failure Modes**

Collision capsules shrink only after an overhead check. A character trapped for 3 s is moved to the last valid navigation point within 5 m. Carrying prevents climbing and sprinting. Moving platforms pass velocity to the character. Infinite wall-climb exploits are prevented by a 0.4 s regrip delay on the same surface normal.

**4. Persistence & World Impact**

Sand, mud and snow retain footprints for 4 game hours, until tide, rain or fresh snow. Noise reaches the NPC memory system. Position saves with a safe fallback point.

**5. Contextual HUD/UI Rules**

Stamina appears only below 95 percent and fades 2 s after recovery. Breath replaces stamina underwater. Climbable surfaces use wear and colour in the world and gain an outline only through an accessibility option.

**Acceptance checks**

- [ ] No traversable surface traps a character longer than 3 s
- [ ] Water, fence and vault transitions work at 30, 60 and 120 fps
- [ ] A fall into shallow water never counts as deep water

---

# Chapter 3. Controls

## SYS-03. Zero-clutter contextual control

**1. Exact Mechanics & Inputs**

On foot, touch devices show a virtual joystick at the bottom-left (radius 64 pt, 24 pt safe margin). One smart button (72 pt) appears bottom-right only while a valid target exists. The scorer checks targets four times per second plus every movement event: score = 0.45 facing + 0.35 closeness + 0.15 mission value + 0.05 last target. Range is 1.6 m for NPCs, registers, safes and objects, 2.2 m for doors, and 2.6 m for vehicles and boats. A challenger needs a 0.12 higher score to replace the current target. Tap acts; hold for 0.35 s opens no more than four alternatives around the thumb. Look by dragging the right half of the screen; two-finger tap sprints; the character's holster gesture is an inward right-edge swipe.

**2. States & Transitions**

HIDDEN becomes AVAILABLE after 80 ms in range, then PRESSED, ACTING and COOLDOWN for 200 ms. Leaving range by 0.25 m returns to HIDDEN. Entering a driver seat swaps the entire scheme in 0.2 s to a rotatable wheel, nitro and compact exit control. Manual pedals appear only in the preset that uses them; otherwise acceleration is automatic and pulling the wheel down brakes. COMBAT adds aim, fire and cover gestures when a weapon is drawn. PANEL suspends world input, and one close action restores the exact prior state.

**3. Edge Cases & Failure Modes**

Line of sight blocks actions through walls. Two protagonists cannot reserve the same object. A target removed during a press cancels without cost. Exit is delayed above 15 km/h until confirmed by a 0.6 s hold. If a controller disconnects, single-player pauses and co-op places the character in assisted stop. Text entry never leaks into movement.

**4. Persistence & World Impact**

Bindings, handedness, button size, opacity and preset save locally and to the cloud. No interaction prompt is stored in the campaign. Theft and entry choices feed SYS-20 evidence.

**5. Contextual HUD/UI Rules**

The prompt is an icon and at most three words, such as "Open door". With no target, no button outline or empty socket remains. Panels are closed by default. The world covers 100 percent of the viewport. Critical one-line warnings use the top safe area for 3 s.

**Acceptance checks**

- [ ] No interaction works or appears outside its stated range
- [ ] With no target only the joystick is drawn on foot on touch
- [ ] Every panel closes in one action and returns the world to 100 percent of the viewport
- [ ] Driving controls never overlap on-foot controls after a transition

**Independent input maps**

| Action | Touch | Controller | Keyboard and mouse |
|---|---|---|---|
| Move or steer | Left joystick; rotatable wheel in vehicles | Left stick | WASD |
| Look | Drag right half | Right stick | Mouse |
| Smart interaction | Contextual right button | West face button | E |
| Alternative interaction | Hold 0.35 s, choose petal | Hold west button, right stick | Hold E, mouse direction |
| Sprint | Two-finger tap toggle | Press left stick | Left Shift |
| Crouch or cover | Swipe down on right half | East face button | Ctrl; Q for cover |
| Jump, vault, climb | Swipe up on right half | South face button | Space |
| Draw or holster | Inward swipe from right edge | D-pad right | 1-4; H holsters |
| Aim and fire | Drag aim zone; tap fire zone when armed | Left trigger; right trigger | Right mouse; left mouse |
| Reload | Tap ammunition count | Hold west with weapon ready | R |
| Tactical Focus or Luciana's Read | Two-thumb hold | Both sticks | Caps Lock |
| Accelerate and brake | Automatic, or optional pedals | Right trigger; left trigger | W; S |
| Handbrake | Swipe down on wheel hub | Right bumper | Space |
| Nitro | Nitro button | South face button | Left Shift |
| Exit vehicle | Compact exit control | Hold north face button | F |
| Vehicle or first-person view | Three-finger tap | Touchpad or View | V |
| Phone | Swipe up from bottom edge | D-pad up | P |
| Map | Pinch outwards while still | Hold View or touchpad | M |
| Switch protagonist | Hold three fingers 0.5 s | Hold D-pad down | Tab |
| Pause and settings | Four-finger tap | Menu | Esc |

---

# Chapter 4. Protagonists

**Luciana Varela, 31.** 1.68 m, athletic, black wavy hair, left-hand burn from a sewing iron, monitor bruise above the right ankle. Raised above her mother's tailoring shop in Little Havana. She plans aloud, jokes when frightened and hates being thanked. She took the blame for the Odalys robbery because everyone else ran. **Want:** a life no office can measure. **Need:** to let someone wait for her. **Voice:** quick, precise, warm sarcasm. **Passive:** disguise confidence decays 25 percent slower. **Signature ability, Read:** a 6 s social focus that highlights gaze, stress and contradictions in up to three people; cooldown 45 s.

**Jordan Hale, 34.** 1.85 m, broad, close-cropped dark hair, scar across the right shoulder, one jacket he repairs himself. A former logistics and reconnaissance sergeant. He held a bridge while Harrow redirected relief trucks. **Want:** quiet water and no orders. **Need:** to say aloud that he obeyed. **Voice:** slow, concrete, dry. **Passive:** weapon sway falls 20 percent while stationary and wetland fatigue grows 30 percent slower. **Signature ability:** Tactical Focus.

| Discipline | Luciana start / cap | Jordan start / cap |
|---|---|---|
| Lock and safe work | 3 / 10 | 1 / 6 |
| Social engineering | 4 / 10 | 2 / 7 |
| Stealth | 3 / 10 | 3 / 8 |
| Close-quarters combat | 3 / 9 | 4 / 10 |
| Firearms | 1 / 7 | 5 / 10 |
| Vehicle theft | 1 / 7 | 3 / 10 |
| Driving | 4 / 10 | 3 / 9 |
| Survival | 1 / 7 | 4 / 10 |
| Heavy equipment | 0 / 6 | 4 / 10 |

## SYS-04. Ankle monitor

**1. Exact Mechanics & Inputs**

Luciana's monitor sends one position each game minute. Before I05 the green zone is D07, D05 and the bus corridor with a 21:00 curfew. The first 150 m outside are amber. Beyond that is red. The phone displays the boundary, while the device gives one pulse in amber and three in red. Paid permits cost $60, cover one district and last 4 game hours. Charging takes 40 game minutes every two days.

**2. States & Transitions**

GREEN becomes AMBER on crossing, with a 60 s return window. RED starts a 120 s officer check. VIOLATION records an incident and creates one 1-star stop at the last signal. Three violations within 14 days cause a custody scene and reduce the zone for three days. PERMIT expands geography, MISSION BYPASS uses a story-approved spoof, CLEARED removes the device in court, and CLONED leaves the physical band with an 8 percent discovery chance at every police scan.

**3. Edge Cases & Failure Modes**

A missed ping in a tunnel becomes UNKNOWN and is not a violation for 5 game minutes. Forced story movement grants temporary permission. Death, switching or loading never resets violations. Jordan carrying Luciana counts as her location. Battery failure below 3 percent produces a call from Brandt before escalation. Removing the band by force is always a violation.

**4. Persistence & World Impact**

Boundary, permits, incidents, battery, Brandt trust and final legal route save. A clean fourteen-day record adds 5 trust. The II11 result changes court dialogue, police scans, Luciana's model and V04.

**5. Contextual HUD/UI Rules**

The monitor meter remains hidden in GREEN unless battery is below 20 percent. AMBER shows distance and seconds at the ankle side of the screen. RED uses text, vibration and tone. CLEARED removes this interface permanently.

**Acceptance checks**

- [ ] Only a confirmed crossing longer than the grace time creates a violation
- [ ] Every mission before II11 is reachable by legal zone, permit or stated bypass
- [ ] Clearance and cloning can never both be active

## SYS-05. Tactical Focus

**1. Exact Mechanics & Inputs**

Activate with both sticks, two-thumb hold or Caps Lock. World time becomes 30 percent speed while Jordan's aim turns at 75 percent. The camera moves to 0.9 m. Base duration is 4 s, drains 25 focus per second, and can grow to 7 s. Jordan marks up to four threats and chooses disarm, incapacitate or lethal per target. Stationary spread falls by 45 percent. Disarm needs weapon or hand visibility.

**2. States & Transitions**

READY requires 30 focus and enters ENTERING for 0.2 s, ACTIVE, RELEASING for 0.25 s and COOLDOWN for 18 s. Release, empty focus, 40 damage, water above chest or a protagonist switch ends it. Focus returns at 4 per second after cooldown and faster from calm breathing in cover.

**3. Edge Cases & Failure Modes**

It cannot begin during executions, cutscenes or an incoming vehicle collision. In co-op the world does not slow; Jordan gets target stability and marks. If a target surrenders, the mark changes to nonlethal and lethal fire requires a new input. Aim assistance never selects civilians.

**4. Persistence & World Impact**

Lethal, disarm and incapacitate results affect witnesses, faction memory and profile. The unresolved III12 guilt state cuts duration by 10 percent until a truthful bond scene.

**5. Contextual HUD/UI Rules**

A thin arc near the reticle shows focus. Markers use shape as well as colour: square armed, triangle advancing, open hand surrendering. Everything except health and ammunition fades during focus.

**Acceptance checks**

- [ ] Release or depletion restores normal time within 250 ms
- [ ] Surrender prevents automatic shots
- [ ] Co-op never changes network simulation speed

## SYS-06. Protagonist switching

**1. Exact Mechanics & Inputs**

Hold switch for 0.5 s, then release on the partner portrait. If both are within 80 m, the camera travels between them in 0.7 s. Farther switches use a 2-4 s authored life beat while the destination streams. The previous character receives an autonomy plan before control changes.

**2. States & Transitions**

AVAILABLE becomes REQUESTED, STREAMING, BEAT and CONTROL. It is locked in unresolved custody, falling, violent contact, private conversations and explicitly forced mission moments. The cooldown is 4 s. If streaming takes over 6 s, a ride, street-camera or phone shot continues without a black screen.

**3. Edge Cases & Failure Modes**

Inventory and money are transferred by atomic transaction before any state change. Both characters cannot occupy one seat or object. If the partner is in danger, the player gets a safe 1.5 s response window. A destroyed destination resolves to the nearest valid access point. In co-op, switching offers a swap only when both players approve.

**4. Persistence & World Impact**

Location, clothing, wounds, needs, profile, evidence and personal items stay separate. Shared stash and properties use one owner record. Each switch creates a recoverable checkpoint.

**5. Contextual HUD/UI Rules**

Portraits show only while holding switch and display location, health, immediate danger and one plain activity phrase. No partner bar appears in ordinary play.

**Acceptance checks**

- [ ] Ten thousand automated switches produce no duplicate item or dollar
- [ ] Destination controls are active within 6 s on target hardware
- [ ] Locks always explain their reason

## SYS-07. Inactive partner autonomy

**1. Exact Mechanics & Inputs**

A planner scores sleep, food, safety, recovery, work, friendship and leisure every 20 game minutes. Luciana favours tailoring, coffee, social contacts and evening walks. Jordan favours the gym, boat repair, fishing and early meals. The player can propose Rest, Prepare, Earn or Join me. A partner arrives by simulated route in 3-15 real minutes or already nearby if their schedule justifies it.

**2. States & Transitions**

ROUTINE can change to TRAVEL, SOCIAL, WORK, REST, RECOVER, ASSIST or CRISIS. ASSIST needs bond 20, no severe wound and a reachable route. A declined request has a 30-minute game cooldown. CRISIS can always interrupt leisure.

**3. Edge Cases & Failure Modes**

Autonomy cannot commit crimes that raise wanted stars, sell unique items, spend above $250 a day or alter critical story relationships. If simulation is interrupted, the partner resumes from the last committed activity. The same friend cannot attend two places. Death needs a permitted ending or an explicit mission failure.

**4. Persistence & World Impact**

Trips use fuel, activities restore needs, and conversations can add one shared memory. Income is capped at $900 a day for Jordan and $1,100 for Luciana. The phone calendar keeps seven days of actions.

**5. Contextual HUD/UI Rules**

A notification appears only for needed decisions or direct messages. The partner's chosen activity is visible in SYS-06 and the calendar, never as a permanent icon.

**Acceptance checks**

- [ ] An inactive partner has a valid continuous history after 30 days
- [ ] No autonomous action creates police stars or removes a unique item
- [ ] Requests report arrival time from the real route

## SYS-08. Criminal profile

**1. Exact Mechanics & Inputs**

Each protagonist has separate points: Professional 0-24, Aggressive 25-49, Violent 50-74 and Psycho 75-100. Threatening adds 1, nonlethal assault 2, public brandishing 2, wounding an armed enemy 1, wounding a civilian 6, killing an armed enemy 3, killing a surrendered enemy 8 and killing a civilian 10. Returning victims' property removes 3, a nonlethal operation removes 2 and seven quiet days remove 1. Daily positive change is capped at 25.

**2. States & Transitions**

A tier changes after its threshold is held for 60 s. Dropping requires 3 points below the threshold to prevent flicker. Self-defence halves gain when the opponent attacked first. Mission-scripted harm counts only if the player selected it.

**3. Edge Cases & Failure Modes**

Unseen acts do not alter the public profile until evidence or a survivor connects them. The private moral record still affects protagonist dialogue. Misidentified acts can be challenged by alibi. NPCs cannot be repeatedly hit and healed for reputation reduction.

**4. Persistence & World Impact**

Professional grants 10 percent better social contracts and calm business service. Aggressive raises intimidation by 15 but blocks four luxury venues. Violent doubles low-loyalty witness reporting and opens hard contracts. Psycho makes ordinary businesses close within 20 m, closes the peaceful route in I04, II05, III03, III09, IV03 and IV11 while leaving their other route open, brings armed first response and breaks two faction friendships. Escape taxis and safe contacts refuse at Violent unless trust is 60.

**5. Contextual HUD/UI Rules**

The phone profile states tier and three recent causes. A tier change shows one sentence for 4 s. Current points are visible only in the detailed page.

**Acceptance checks**

- [ ] Luciana's acts never change Jordan's profile
- [ ] Unseen crimes do not create public knowledge
- [ ] All stated tier effects reverse when the lower tier is restored, except completed story decisions

| Profile | Fear on recognition | Report chance change | Police | Business | Gangs and contacts | Dialogue |
|---|---|---|---|---|---|---|
| Professional | 5 | 0 | Investigates before force | Full access | Skilled contacts prefer them | Precise and respectful options |
| Aggressive | 25 | +10 points | Two-person response minimum | Four luxury refusals | Better intimidation work | Interruptions and demands |
| Violent | 55 | +25 or -20 when terrified nearby | Weapon caution and earlier backup | Guards follow; pawn fee +8 percent | Violent work +20 percent pay | Friends discuss harm |
| Psycho | 85 | +40 after reaching safety | Armed first response | Doors close; emergency sales only | Peaceful factions leave; rivals act together | Six peaceful routes close; intervention scenes open |

## SYS-09. Disguise and social engineering

**1. Exact Mechanics & Inputs**

Disguise score is uniform match 35, credentials 25, behaviour 20, face cover plausibility 10 and local knowledge 10. A guard needs 1.5-4 s of close view to compare it. In conversation, choose claim, question, distraction or silence. Each claim enters a fact list. Consistent facts raise credibility by 8-15; contradictions lower it by 20. Luciana's Read reveals one motive, one fear and one missing fact.

**2. States & Transitions**

UNKNOWN becomes ACCEPTED at 60, QUESTIONED at 35-59 and EXPOSED below 35. Changing clothes takes 12 s in shelter, or 6 s with Quick Change. A burned uniform stays recognised in that building for 72 game hours. Running, visible weapons and uniform damage lower score by 3 per second.

**3. Edge Cases & Failure Modes**

A mask in a clinic is ordinary; the same mask in a bank is suspicious. NPCs remember false names. Identical disguises on two protagonists expose both if they give conflicting stories. A mission-critical refusal opens a longer physical route. Disguise cannot erase a live chase when changed in view.

**4. Persistence & World Impact**

Used identities, facts, uniforms and suspicion are saved per building. Honest relationships discount one minor contradiction. Successful fraud can harm the person whose identity was used, creating a repair or repayment event.

**5. Contextual HUD/UI Rules**

A small posture icon appears only while inspected. Conversation facts appear as short notes during the decision and vanish afterward. The precise number is available with assistance enabled.

**Acceptance checks**

- [ ] Changing clothes without breaking sight never clears identification
- [ ] A false name remains consistent in every later conversation
- [ ] At least one non-social route exists for each required objective

## SYS-10. Fictional locks, pockets and safes

**1. Exact Mechanics & Inputs**

Locks are tactile rhythm puzzles with 3-7 tension beats and no real mechanism. Move the control to feel a warm zone and hold it for 0.4 s. Higher skill widens the zone by 5 percent per level. Registers need one pry or key action. Safes combine a three-symbol logic clue, dial vibration and time pressure. Pocket Hands requires blind angle, speed match and a 0.9 s release window.

**2. States & Transitions**

LOCKED becomes ENGAGED, OPEN or JAMMED. Three mistakes jam a lock for 90 s and produce 7 m of noise. Safe states are SEALED, STUDIED, ATTEMPTED, OPEN, DAMAGED and EMPTY. Codes may come from calendars, songs, clocks and personal stories. A pickpocket target becomes SUSPICIOUS for 60 s after a failure.

**3. Edge Cases & Failure Modes**

Interruption keeps safe progress for 20 s. The same safe cannot pay again after loading. Register and safe inventories are separate transactions. Randomised codes are generated once per campaign. Accessibility can turn rhythm into paced selection without reducing reward.

**4. Persistence & World Impact**

Tool marks, forced entry and empty stock enter evidence and business records. Owners replace locks after 1-5 days and safes after insurance approval. Learning a code legitimately leaves no tool mark.

**5. Contextual HUD/UI Rules**

Beats appear around the object with haptic and audio equivalents. A code clue remains in the phone only after the protagonist actually finds it.

**Acceptance checks**

- [ ] No instruction maps to a real lock-opening technique
- [ ] Register and safe loot can never be merged or duplicated
- [ ] Every code puzzle has a discoverable solution before its deadline

---

# Chapter 5. Character Progression

## SYS-11. Skills and mastery

**1. Exact Mechanics & Inputs**

Using a discipline earns experience; meaningful challenge matters more than repetition. Level n costs 100 x n^1.45. Acts I-V each grant one free perk per protagonist, and I08 grants one additional point. A respec costs $500 and one rest. Perks add options at levels 3, 6 and 9 rather than only percentages.

**2. States & Transitions**

Skills pass through NOVICE 0-2, TRAINED 3-5, EXPERT 6-8 and MASTER 9-10, with character caps. Rest converts the day's experience. After five identical low-risk actions, experience falls to 20 percent until the next day.

**3. Edge Cases & Failure Modes**

Death does not remove experience. Co-op credits active participation, not proximity. If a skill is boosted temporarily, no permanent unlock uses that boost. Story checks offer another route when a respec removes a needed perk.

**4. Persistence & World Impact**

Skill, perk and lifetime challenge records save per character. A visible posture or animation changes at levels 3 and 7. Trainers comment on demonstrated mastery.

**5. Contextual HUD/UI Rules**

Gains are summarised at rest. Only a level gain appears immediately, for 2.5 s. The full page exists in the phone.

**Acceptance checks**

- [ ] Repetition cannot exceed the daily reduced-experience rule
- [ ] Respec preserves every earned point
- [ ] Caps remain different for both protagonists

| Discipline | Level 3 option | Level 6 option | Level 9 option |
|---|---|---|---|
| Lock and safe work | Quiet reset after one mistake | Recognise model from touch | Resume a jam after 20 s |
| Social engineering | Withdraw one false claim | Partner corroborates a story | Turn suspicion into an escort |
| Stealth | Close doors silently while moving | Sense patrol rhythm after two cycles | Use one crowd as moving cover |
| Close combat | Shove into nonlethal hold | Disarm after perfect block | Calm an attacker during a grapple |
| Firearms | Reload while walking without sway | Shoot equipment, not hands | Mark a fifth Focus target |
| Vehicle theft | Read alarm before entry | Preserve ignition | Delay tracker signal 60 s |
| Driving | Recover from one skid | Reverse half-turn | Direct partner's vehicle tactic |
| Survival | Make dry fire in rain | Follow faded tracks | Improvised raft and stretcher |
| Heavy equipment | Load sway visible | Move large cover | Precision crane rescue |

## SYS-12. Biological needs

**1. Exact Mechanics & Inputs**

Hunger falls 4 points per waking game hour, hydration 6 or 9 above 34 C, and energy 3.5. A full sleep lasts 7 hours. Hunger below 35 lowers stamina recovery by 15 percent; below 15 by 35 percent. Hydration below 25 adds sway and headache audio. Energy below 25 slows reactions by 12 percent, and below 10 causes brief blinks but never a control blackout. Weight ranges from 48 to 120 kg for Luciana and 62 to 145 kg for Jordan.

**2. States & Transitions**

Each need is STABLE above 60, LOW at 25-59, POOR at 10-24 and CRITICAL below 10. Food acts in 60 s, water in 15 s and rest over time. Injury states are CUT, SPRAIN, FRACTURE, SMOKE, HEAT, COLD and INFECTION; they recover in 1-14 days, or 40 percent faster with treatment.

**3. Edge Cases & Failure Modes**

Needs pause in long cutscenes and slow to 25 percent while inactive partners sleep. They cannot kill a player in Story mode. Unavailable stores trigger alternatives such as water fountains or neighbours. Repeated snacks cannot stack the same buff. Time skips calculate needs in one-hour steps.

**4. Persistence & World Impact**

Weight changes one kilogram for about 6,000 surplus or missing simplified calories, with a 0.4 kg daily limit. Chronic low sleep lowers fitness by 1 each day after three days. Injuries alter gait, voice and mission dialogue.

**5. Contextual HUD/UI Rules**

No need meter appears while stable. LOW adds a phone note, POOR adds an icon for 5 s each game hour, and CRITICAL uses text and posture. A wound can be inspected in a mirror or health page.

**Acceptance checks**

- [ ] A day of normal play requires no more than two meals and three drinks
- [ ] Injury recovery uses the same duration after save and load
- [ ] Story mode never creates a death from hunger or thirst

## SYS-13. Gym and body condition

**1. Exact Mechanics & Inputs**

Strength uses a three-beat lift, endurance a pulse-zone hold, boxing readable defence, swimming breath timing and yoga gentle balance. Sessions last 60-150 s. Each gives 0.4-1.8 physical points, limited to 3 points every two days per discipline. Fitness ranges 0-100.

**2. States & Transitions**

REST becomes WARM, WORKING, STRAINED or RECOVERING. Two sessions without recovery raise injury chance from 0 to 8, then 22 percent. Sleep starts gains. Skipping training is harmless for seven days, then costs 0.3 weekly.

**3. Edge Cases & Failure Modes**

Assistance can automate rhythm while preserving effort choices. Wounded limbs disable unsuitable exercises. Body change uses gradual blendshapes and cannot make clothing disappear. Gym income exploits are blocked by the daily class limit.

**4. Persistence & World Impact**

Every 10 strength adds 2 percent melee damage and 1.5 kg carry comfort. Every 10 endurance adds 6 stamina and 5 percent sprint duration. Physique changes over weeks. Trainers remember attendance.

**5. Contextual HUD/UI Rules**

Form is communicated by rhythm, breathing and limb highlights. Numeric gains arrive after leaving the gym or sleeping.

**Acceptance checks**

- [ ] Maximum daily gain cannot be exceeded by changing gyms
- [ ] Body changes are gradual across at least four visible stages
- [ ] Clothing fits at both weight limits

## SYS-14. Food, quality and buffs

**1. Exact Mechanics & Inputs**

Eating takes 3-12 s, or continues naturally at a table. Nutrition fills hunger, while one active meal buff lasts 20-120 game minutes. Quality 1-5 multiplies buff strength by 0.6, 0.8, 1.0, 1.15 or 1.3. Home cooking uses four timing steps and actual pantry ingredients.

**2. States & Transitions**

EMPTY, SATISFIED and OVERFULL are derived from the last six game hours. Above 115 stomach load, sprint costs 20 percent more for 45 minutes. A second full overload causes nausea. Alcohol follows SYS-44.

**3. Edge Cases & Failure Modes**

Expired food lowers quality and adds a visible smell but never uses an unavoidable random illness. Allergies affect named NPC invitations. Rapid food use in combat provides no instant healing. Restaurant closures replace dates with takeaway.

**4. Persistence & World Impact**

Recipes, leftovers, restaurant memory and body mass persist. Ordering a person's favourite food can improve one relationship each week.

**5. Contextual HUD/UI Rules**

The menu shows price, nutrition, quality and buff only on hover or accessible inspection. The active buff appears in the health page, not the main screen.

**Acceptance checks**

- [ ] Only one meal buff is active
- [ ] Overeating changes weight gradually and once per meal
- [ ] Food price reflects current district supply

| Meal | Base price | Nutrition | Buff at quality 3 |
|---|---|---|---|
| Café cortadito and toast | $6 | 18 | Fatigue drain -15 percent for 45 min |
| Medianoche sandwich | $11 | 36 | Social credibility +4 for 60 min |
| Whole fish and plantain | $27 | 48 | Swim stamina +12 percent for 90 min |
| Lentils and rice | $9 | 44 | Stamina recovery +10 percent for 100 min |
| Diner pancakes | $12 | 52 | Cold resistance +8, energy crash after 90 min |
| Protein bowl | $18 | 39 | Strength experience +10 percent for 60 min |
| Gumbo | $13 | 42 | Wetland fatigue -15 percent for 80 min |
| Chilli and cocoa | $16 | 50 | Cold resistance +20 for 90 min |
| Fast-food box | $11 | 47 | Melee stamina +5 percent for 25 min, thirst +8 |
| Fruit and water | $7 | 20 | Heat resistance +18 for 50 min |
| Five-course dinner | $140 | 54 | Status +6 for 120 min |
| Marisol's rice | $0 at table | 48 | Stress recovery +25 percent for 120 min |
