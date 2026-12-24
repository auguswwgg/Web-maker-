# VIBE CITY: LEONIA, Volume 7

*Nightlife, Social Systems and Economy. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 21. Nightlife
- Chapter 22. Social Systems
- Chapter 23. Economy

---

# Chapter 21. Nightlife

All nightlife staff, performers, guests and event participants are 18 or older. Entry checks happen at the actual door. Adult entertainment is a performance, not a purchase of sexual access. Performers have boundaries, breaks and staff support. The game offers no sexual act.

## SYS-37. Venue, performance and door policy

**1. Exact Mechanics & Inputs**

Queue, speak to the host, pay, submit to a security check, order, dance, watch, meet or reserve. A 15-second music phrase selects compatible performer and crowd moves. Stage performers use authored routines plus floor and tip responses. A booth reservation lists price, 3- or 5-minute duration, visible boundaries and stop signal. A performer can decline or end it at any point.

**2. States & Transitions**

QUIET, WARMING, FULL, HEADLINE, WIND-DOWN, INCIDENT and CLOSED. Door access checks age, formality, intoxication, weapons, bans and guest list. Incident lighting stops the music, clears dance space and calls named security. Three intoxication refusals lead to water, transport or removal.

**3. Edge Cases & Failure Modes**

Phones and cameras are prohibited in adult venues. Tapping camera prompts one refusal, then staff stop use; illegal recordings never reach the social feed. Payment without a completed service refunds. A guest who ignores a stop signal is escorted out and banned. NPC performers may refuse work and the performance schedule adapts.

**4. Persistence & World Impact**

Venue memory includes clothing, tips, bans, preferred quiet table and conduct. Ownership changes staff pay, safety, revenue and policy. Good staff can recommend the player elsewhere. Permanent bans can be reviewed after 30 days only for nonviolent conduct.

**5. Contextual HUD/UI Rules**

The host states cost and dress rule. A booth reservation confirms cost once. The world shows consent and stop gestures clearly. Reputation changes appear outside the performance.

**Acceptance checks**

- [ ] Every adult actor passes an 18+ data check
- [ ] A payment never removes refusal or stop behaviour
- [ ] No image capture functions inside prohibited areas

| Venue type | Authored location | Signature experience | Entry rule |
|---|---|---|---|
| Upscale nightclub | Club Perihelion | Orbiting floor and VIP terrace | Formality 60 or invitation |
| Adult entertainment lounge | Velvet Meridian | Salon show and paid 3-minute private dance | 18+; no cameras |
| Strip club | Pelican Rose | Jukebox routines in clubwear | 18+; calm conduct |
| Topless venue | Golden Hourglass | Hourly two-stage show | 18+; formality 45 |
| Nude entertainment | Cinder Garden | Garden stage with opaque exterior | 18+; no alcohol past garden line |
| Biker bar | The Roost | Memorial seats and pier rides | No undisclosed rival colours |
| Dive bar | Last Good Idea | Contract telephone and uneven pool | 18+; house credit limit $30 |
| Cuban café | Café Contrabajo | Coffee, supper and evening trio | Open; adult bar after 21:00 |
| Rooftop lounge | Cloud Ledger | Moon garden and skyline quiet | Smart clothing |
| Tiki bar | Tiki Mercy | Rain curtain and boat arrivals | Open deck; swim rule |
| Underground rave | Subfloor Signal | Three moving light rooms | Secret phrase, bag check |
| Private VIP club | The Ninth Curtain | Changing room arrangement | Membership or member guest |

## SYS-38. Tipping and staff reactions

**1. Exact Mechanics & Inputs**

At payment choose None, Small, Generous or Heavy. The suggested values scale by venue price: Small is 5-10 percent with a $5 minimum, Generous 18-30 percent, and Heavy 75-300 percent. Reaction score begins at tip factor 0, 1, 2 or 3, adds staff relationship from -2 to 2, and subtracts intoxication or poor conduct. Appropriate clothing can add 1. Each role then follows its authored steps.

**2. States & Transitions**

STANDARD, NOTICED, WARM, CAREFUL, REFUSED and INVESTIGATED. A heavy payment above $1,000 or three times the bill enters CAREFUL unless a clear celebration context exists. Repeated heavy payments within 24 h have half social benefit. An offended staff member cannot be repaired by payment alone.

**3. Edge Cases & Failure Modes**

None is ordinary behaviour, not insult. A tip cannot make a performer accept a request they have refused. Accidental payment above $500 can be reversed within 8 s. Staff split pools according to venue policy. If money runs short, the exact available amount is shown before confirmation.

**4. Persistence & World Impact**

Staff remember generosity for 14 days, abuse for 60 and serious harm permanently. Heavy bribery may become financial evidence. Some staff refer trusted players; none sells another person's consent.

**5. Contextual HUD/UI Rules**

The tip choice appears only after service or during a public stage gesture. The human reaction follows; no relationship percentage is displayed.

**Acceptance checks**

- [ ] All 28 role-tier combinations run their unique steps
- [ ] Refusal remains active after any payment
- [ ] Pool and house records equal the amount paid

**Dancer**

| Tier | Step-by-step reaction |
|---|---|
| None | 1. Finishes the phrase as rehearsed. 2. Nods to the room. 3. Moves to the next stage mark |
| Small | 1. Makes eye contact. 2. Smiles or taps the rail. 3. Adds one spin, then continues |
| Generous | 1. Thanks the guest by face. 2. Holds the nearby stage mark for 15 s. 3. Offers a joke or dance flourish. 4. Remembers the guest for 14 days |
| Heavy / bribe | 1. Signals the floor host. 2. States that money changes no boundary. 3. Accepts into the pool, or returns it if pressured. 4. Security watches the guest for 10 minutes |

**Bartender**

| Tier | Step-by-step reaction |
|---|---|
| None | 1. Serves the exact order. 2. Closes the tab. 3. Turns to the next guest |
| Small | 1. Says thanks. 2. Slides over a napkin or water. 3. Answers one question about the night |
| Generous | 1. Remembers the drink. 2. Serves the next order first. 3. Shares one public rumour. 4. Warns if the guest nears the intoxication limit |
| Heavy / bribe | 1. Checks the note under light. 2. Asks what it is for. 3. Accepts for celebration, refuses for restricted information. 4. A refusal reaches the manager in 3 minutes |

**Server**

| Tier | Step-by-step reaction |
|---|---|
| None | 1. Clears the table at normal pace. 2. Leaves the receipt. 3. Resets the seat |
| Small | 1. Thanks the table. 2. Refills water. 3. Mentions a dish worth trying |
| Generous | 1. Learns the guest's name. 2. Offers the better free table next time. 3. Checks on the group twice. 4. Shares the tip with the kitchen |
| Heavy / bribe | 1. Pauses and calls the host. 2. Confirms the amount aloud. 3. Accepts with receipt or declines. 4. A demand for another guest's details is always refused |

**Host**

| Tier | Step-by-step reaction |
|---|---|
| None | 1. Gives the honest wait time. 2. Keeps list order. 3. Seats by policy |
| Small | 1. Smiles. 2. Repeats the wait time precisely. 3. Suggests where to stand |
| Generous | 1. Seats the guest at the next suitable gap. 2. Introduces the section server. 3. Adds a preference note |
| Heavy / bribe | 1. Weighs clothing, status and bans. 2. Status 40 or more may open a held table. 3. Below 40 the money is returned. 4. A banned guest is reported to the door |

**Bouncer**

| Tier | Step-by-step reaction |
|---|---|
| None | 1. Completes the check. 2. States the rule. 3. Opens or refuses |
| Small | 1. Gives a short nod. 2. Explains one dress problem. 3. Returns to position |
| Generous | 1. Offers a calm recheck after a clothing fix. 2. Remembers good conduct. 3. Walks the guest to a taxi later if needed |
| Heavy / bribe | 1. Looks at the camera first. 2. An honest guard refuses and radios. 3. A corruptible guard may ignore formality, never weapons or age. 4. An investigation starts if a second bribe is seen |

**Manager**

| Tier | Step-by-step reaction |
|---|---|
| None | 1. Handles the matter by policy. 2. Notes the time. 3. Leaves |
| Small | 1. Declines politely and points to the staff pool. 2. Thanks the guest. 3. Returns to work |
| Generous | 1. Directs the money to staff. 2. Offers a business card. 3. Opens a reservation line for 14 days |
| Heavy / bribe | 1. Moves the talk to the office. 2. Asks for a stated purpose. 3. Chooses contract, refusal or report by honesty trait. 4. The payment is recorded as evidence if improper |

**VIP guest**

| Tier | Step-by-step reaction |
|---|---|
| None | 1. Continues the conversation unchanged. 2. Judges manners, not money. 3. May leave |
| Small | 1. Looks amused. 2. Declines a direct tip. 3. Accepts a drink if comfortable |
| Generous | 1. Accepts a round for the table. 2. Offers one introduction. 3. Raises status by 2 |
| Heavy / bribe | 1. Reads the gesture as need or threat. 2. Their guard steps closer. 3. A business guest may arrange a later meeting. 4. Others withdraw and status falls by 5 |

**Context modifiers.** Relationship 60+: one step warmer. Intoxication 60+: every role adds a water offer or removal step. Violent or Psycho profile: staff keep distance and alert security. Prior abuse: only the None response, regardless of payment. Clothing below the venue rule: host and bouncer resolve clothing before money. High venue status changes seating, never consent.

---

# Chapter 22. Social Systems

## SYS-39. In-world smartphone

**1. Exact Mechanics & Inputs**

Swipe or press Phone to open the last safe page. Installed features are Calls, Texts, Contacts, GPS, Camera, Rippl feed, Vehicle Scanner, Garage, Banking, Business, Missions, Calendar, Music and Settings. One close gesture returns immediately. Earbuds let calls and music continue without the screen.

**2. States & Transitions**

STORED, OPENING, HELD, LANDSCAPE, CALL, CAMERA and DEAD. Battery lasts 26-40 game hours by phone model. Quick charging takes 45 minutes. Calls can be ignored, silenced or answered later. Signal has NONE, WEAK and GOOD states based on terrain and power.

**3. Edge Cases & Failure Modes**

Holding a phone lowers awareness and blocks two-handed action. Urgent physical threats override apps. A lost phone retains account data but may expose location or messages for one hour. Duplicate calls merge. Service blackout queues messages. The mission-critical message can also arrive in person.

**4. Persistence & World Impact**

Contacts, conversations, playlists, evidence images, appointments and settings save per protagonist, with a shared calendar if permitted. Phone model and case are physical items.

**5. Contextual HUD/UI Rules**

Notifications are limited to one line for 4 s and grouped to a maximum of two per game hour, except true emergencies. The phone never leaves an icon after closing.

**Acceptance checks**

- [ ] Open and close returns the exact previous state
- [ ] All apps load offline campaign information
- [ ] Weak signal never deletes or duplicates messages

## SYS-40. Rippl social feed

**1. Exact Mechanics & Inputs**

Rippl is a vertical feed of original short videos, photographs and local posts. Scroll, react, comment from authored choices, share, mute or make a post. Selection weights relationship 30 percent, local relevance 25, recency 20, player interests 15 and variety 10. Posts require a cause and source.

**2. States & Transitions**

PRIVATE, POSTED, SPREADING, LOCAL TREND, STATE TREND, CORRECTED and ARCHIVED. Local events spread in 2-20 game minutes; news in 1-6 hours. Player follower change is -8 to +12 percent per major post. A correction reaches 65 percent of the original viewers.

**3. Edge Cases & Failure Modes**

Posts cannot reveal unwitnessed acts. Photographs keep the actual scene. Prohibited venue photographs are rejected at capture. Graphic victims are not used as entertainment. Named characters may lie, but the system stores the truth separately. Repeated identical content is suppressed.

**4. Persistence & World Impact**

Public photographs become evidence, change business attention and create follow-up posts. Celebrity relationships affect reach. Deleting a post does not erase saved copies. Followers do not buy combat power.

**5. Contextual HUD/UI Rules**

No feed notification appears during a mission unless relevant. Trending changes are visible in Rippl or overheard. Streamer mode hides player-made names and comments.

**Acceptance checks**

- [ ] Every generated post points to a valid source
- [ ] The feed cannot expose an unidentified protagonist
- [ ] A single event cannot repeat within the feed's previous 40 posts

| Trigger | Author | Post | World effect |
|---|---|---|---|
| Mission I08 loud branch | @courthousecoffee | Two people just walked out of Harcourt & Lisle like they were late for brunch. One held the door for me. | Duo description enters public news |
| Mission I08 silent branch | @harcourtlisle | We are closed Monday for inventory. Please stop asking about inventory. | Rival thieves become curious |
| Mission II05 houses saved | @lyricpalmchoir | Forty-one houses. Forty-one porch lights. Come sing. | Block party event in D10 |
| Mission II12 | @biscuitofficial | Room 9 is gone. Walt is fine. I bit a fireman and I am sorry. | Donation activity opens |
| Mission III07 clean win | @oddsbylund | I lost money tonight and I have never been happier. | Speedway attendance +8 percent |
| Mission IV08 public proof | @kikisolano | ok so I am alive and the chat is a witness. all 2 million of you. | Aegis standing falls citywide |
| Mission V09 | @barometerfalk | The official map is wrong. Go NORTH and WEST. Tell someone without a phone. | Evacuation rate +6 percent |
| Public drawbridge jump | @dt_commuter | Bridge up. Coffee down. A car went over my head. | Traffic police watch the bridge for 3 days |
| Player wears a Marrow coat | @ribsandhems | Someone is wearing the bone coat to a petrol station and I respect it. | Outfit recognition +6 percent |
| Player wears the same outfit to three crimes | @vibewatch | If you know who owns this jacket, call the desk. | Clothing fact confirmed |
| Violent profile reached | @nightshiftnurse | Third one this week. Be kind out there, please. | Witness reporting rises |
| Seven quiet days after crime | @vibewatch | No updates on the jacket case. Send dog pictures. | Interest falls |
| Kiki encounter | @kikisolano | met a stranger who told me the truth and then parallel parked perfectly | Followers +2500 |
| Sol Whitaker beaten in race | @daybreaksol | The sun rises again. It was cloudy. The road was sticky. Shut up. | Rematch offered |
| Club Perihelion status 60 | @guestlistghost | The copper stairs have a new favourite pair of shoes. | VIP invitations begin |
| Violating a camera ban | @guestlistghost | Somebody lost their phone privileges and their table in under ten seconds. | Venue status -10 |
| Tin Roof Table visit | @mireillecooks | A new regular finished the pikliz. The whole pikliz. | D08 loyalty +1 |
| First tropical storm | @bandshellbev | The orchestra has moved indoors. The tuba has moved itself. | Indoor event opens |
| Heat above 38 C | @icecartedgar | I am not selling ice. I am selling hope, in cubes. | Ice delivery bonus |
| King tide | @brickellbasement | My car is now a pond. The pond has a fish. The fish has better parking. | Flooded Classics starts |
| Rocket launch | @capekidsclub | WE FELT IT IN OUR TEETH | Beach crowds at D32 |
| Launch scrub | @capeshiftbus | Turned around at gate two. Again. Same songs both ways. | Causeway clears |
| Beach cleaned three times | @sandcountsue | Sixty items sorted. One was a wedding ring. DM me the inscription. | Ring return errand |
| Turtle hatch success | @shoalshatchery | Eighty tiny commuters made the last train. | Hatchery visitors +20 percent |
| Alligator in a pool | @coralpineshoa | Residents are reminded that the large visitor is not a member. | Relocation activity |
| Python record | @mudbankclem | She was longer than my boat and twice as polite. | Python price +10 percent |
| Dock strike | @tarescale | Tell the shops it isn't the ships. It's the wages. | Prices shift in D12 |
| Refinery strike won | @almateague | Same cane. Better envelope. | D17 spending rises |
| Business certificate exposed | @eatsafeleonia | Eight diners, one inspector, zero fridges checked. | Certificates corrected |
| Player buys Lyric Palm | @tallyodom | New keys, old stage. We kept the squeaky board. | Programme season opens |
| Dog adopted | @secondleash | Gone home today: Pickle. He took the bow with him. | Named dog appears in D10 |
| Ending A | @bylinemarchand | Every page is up. Read it before breakfast, then tell me who you called first. | State trend for 14 days |
| Ending B | @guestlistghost | Same party. New hosts. Nobody asked where the old ones went. | Luxury prices +6 percent |
| Ending C | @counselachebe | A sentence can end. That is the whole point of a sentence. | Court visits open |
| Ending D | @seagrapewalt | Leaving the porch light on. Don't write me about the bill. | Memorial visits open |

---

# Chapter 23. Economy

## SYS-41. Banked money, cash and loot bags

**1. Exact Mechanics & Inputs**

The three wealth forms never merge automatically. Transfers cost 0.5 percent between institutions. ATM withdrawals cost $0-3, with location limits up to $5,000 per day. Cash deposits cost 1 percent and are limited to $10,000 per bank day. Cash above $25,000 occupies a bag. Loot has weight, condition, heat and appraised value; fences pay 35-82 percent.

**2. States & Transitions**

Money is AVAILABLE, HELD, SEIZED or SPENT. Loot is CARRIED, STASHED, APPRAISED, LISTED, SOLD or RECOVERED. Fence heat drops 4 points daily. Unique art needs a specialist buyer. A bank hold lasts 24 h.

**3. Edge Cases & Failure Modes**

Every transfer uses one ledger ID and balances both sides. Death or arrest cannot duplicate. If inventory is full, the bag stays physical at the location. Negative balances permit only an authored $500 overdraft at 3 percent weekly. Loading during a transfer returns the committed record.

**4. Persistence & World Impact**

All balances, notes, bags, condition, owners and buyer histories persist. Repeated sale of one item type lowers price by up to 25 percent. Owners may recognise their goods in the shop where they were sold.

**5. Contextual HUD/UI Rules**

Balances appear in a wallet, bank or purchase context. Loot weight appears only while handling it. Cash never sits permanently in the HUD.

**Acceptance checks**

- [ ] Every transaction conserves money excluding its stated fee
- [ ] Cash and loot cannot be converted without a real service
- [ ] Separate wallets are safe through 10,000 switches

## SYS-42. Property, fronts and fictional illicit trade

**1. Exact Mechanics & Inputs**

Set legal prices, staff, stock and hours. A front has believable daily capacity equal to 18 percent of actual sales; the player assigns abstract unexplained cash. Excess raises audit. Narcotics businesses, laboratories, contraband and underground markets exist as named resource cards: Moondust, Static and Green Seal. The player chooses risk, route, buyer and harm policy, never ingredients or production.

**2. States & Transitions**

Business is BUILDING, STABLE, STRESSED, AUDITED, SUSPENDED or CLOSED. Illicit supply is IDLE, PREPARED, MOVING, SOLD, SEIZED or ABANDONED. Audit changes to REVIEW at 40, CASE at 70 and FREEZE at 90. Weekly clean records lower it by 5.

**3. Edge Cases & Failure Modes**

Money above capacity remains dirty. A business with no customers cannot justify revenue. No resource card names a recipe. Seizure cannot remove essential story property. A front destroyed while cash is assigned returns it as damaged physical cash or evidence according to the event.

**4. Persistence & World Impact**

Accounts, permits, rent, staff, damage and audits save. Player supply affects overdoses, clinic workload, faction power and prices in the actual district. Funding treatment lowers harm but does not erase cases. Business decisions define neighbourhood reputation.

**5. Contextual HUD/UI Rules**

The office ledger uses three numbers: today's sales, justified capacity and unexplained amount. Risk uses text, not only colour. A weekly report arrives in the phone.

**Acceptance checks**

- [ ] Dirty cash never becomes bank money beyond legitimate capacity
- [ ] Risk explanations match actual factors
- [ ] No text provides real criminal production instructions

| Income or cost | Typical daily range | Rule |
|---|---|---|
| Owned small business | -$180 to $1,300 | Sales minus staff, stock, rent, repair and events |
| Venue | -$1,100 to $9,000 | Capacity, programme, safety and fair-pay policy |
| Warehouse | $300 to $4,500 | Actual occupied volume and route state |
| Criminal investment | -$8,000 to $16,000 | Three visible risk events; player may lose all |
| Smuggling card | $4,000 to $35,000 per completed route | Weather, patrol and network state |
| Living expense | $18 to $220 | Location, meals and transport chosen |
| Property | Listed weekly bill | Unpaid for 14 days limits service; 45 days starts legal notice |
| Bail and legal service | $1,500 to $80,000 | Charge, history and lawyer |

## SYS-43. Financial investigation

**1. Exact Mechanics & Inputs**

Analysts compare deposits, business capacity, unusual tips, property purchase and known loot. One suspicious event adds 2-25 audit. The player can keep books, hire Wendell Karr or another accountant, donate records, return goods or contest false claims.

**2. States & Transitions**

ROUTINE, REVIEW, CASE, HOLD and TRIAL. Review requests explanation in 3 days. Case reduces deposit limits. Hold blocks specified accounts, never all campaign access. Trial begins after three confirmed exhibits. False records may be exposed by a named auditor.

**3. Edge Cases & Failure Modes**

Investigation cannot count one transaction in multiple exhibits as independent proof. Shared property affects both only if ownership is documented. Legitimate mission payment has a receipt. A bank error corrects balances but not unrelated crimes.

**4. Persistence & World Impact**

Case, evidence, holds, fees and settled debts save. Clean ownership can recover from audit after 28 days. Conviction in an ending uses the actual case. Bribes create risk if later uncovered.

**5. Contextual HUD/UI Rules**

Bank messages explain the request in plain language. Players see source, deadline and permitted answers. No unexplained freeze occurs.

**Acceptance checks**

- [ ] Every balance change can be traced to a stored transaction
- [ ] A false charge has at least two correction routes
- [ ] Frozen money returns with the original category

## SYS-44. Intoxication and medical risk

**1. Exact Mechanics & Inputs**

Alcohol, sedating, stimulating and dissociative are fictional effect categories, scored 0-100 with tolerance 0-30. Effects begin after 2-15 game minutes, peak and decay by 8-18 per hour. Water improves comfort but does not erase intoxication. Mixing two categories multiplies danger by 1.4.

**2. States & Transitions**

CLEAR 0-14, AFFECTED 15-34, IMPAIRED 35-59, SEVERE 60-79 and MEDICAL EMERGENCY 80-100. Reactions slow 5-35 percent, balance falls and visual changes occur. Emergency creates collapse and an ambulance or partner response. Recovery takes 8-36 hours.

**3. Edge Cases & Failure Modes**

A player cannot consume while unconscious. An intoxicated person cannot agree to romance, private entertainment or a serious purchase. Driving can cause stops, crashes and harm. Tolerance never removes emergency risk. Nonfatal rescue occurs unless combined with a player-controlled fatal event.

**4. Persistence & World Impact**

Repeated use raises dependence 0-100 and lowers energy, trust and fitness. Withdrawal is a fictional discomfort state without medical instruction. Treatment, support and abstinence repair it over 14-90 days. Clinics remember emergency visits.

**5. Contextual HUD/UI Rules**

Speech, balance and people reveal effects first. Optional visual distortion can be replaced by icon and slower movement. An emergency shows clear call and stop-use actions.

**Acceptance checks**

- [ ] Accessibility can remove distortion without changing risk
- [ ] Impaired characters cannot give required consent
- [ ] Emergency response works without player ownership of a phone
