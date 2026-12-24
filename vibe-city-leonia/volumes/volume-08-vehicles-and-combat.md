# VIBE CITY: LEONIA, Volume 8

*Vehicles and Combat. Generated from `data/` and `chapters/` by `tools/build.py`.*

- Chapter 24. Vehicles
- Chapter 25. Combat

---

# Chapter 24. Vehicles

There are 108 listed vehicles in all 28 requested categories. Land acceleration is 0-100 km/h. For boats and slow vehicles, acceleration is 0 to 80 percent of top speed. Aircraft use a climb and airspeed model, so ground acceleration is not listed. Theft tiers are 1 familiar, 2 secured and 3 specialist.

## SYS-45. Driving and vehicle condition

**1. Exact Mechanics & Inputs**

Wheel input uses speed-sensitive steering, tyre slip, load, suspension, drivetrain and surface. Tyre pressure ranges 0-160 percent; correct pressure is 100. Brakes fade from 420 C and return below 280. Each vehicle has engine, transmission, tyres, brakes, body, glass and energy condition from 0 to 100. Nitro adds 18 percent torque for up to 5 s where fitted. Electric cars charge at 7-250 kW.

**2. States & Transitions**

PARKED, IGNITION, MOVING, SLIDING, AIRBORNE, SUBMERGED, STUCK, DISABLED and FIRE. Water above the intake enters engines after 2 s, or electric safe shutdown at 0.8 m. Tyres go PUNCTURED, RIM and MISSING. Rollover recovery has a 4 s hold only when space is clear.

**3. Edge Cases & Failure Modes**

Physics changes gradually across detail tiers. A destroyed driver exit uses a window or passenger door. Damage above 85 percent disables speed-critical systems but campaign cars retain a recovery route. Nitro cannot start in reverse or underwater. Traffic avoids disabled vehicles.

**4. Persistence & World Impact**

Fuel, wear, stains, body dents, cargo, interior items and registration save for owned vehicles. Mission and nearby vehicles save for 24 game hours. Better mud driving, repairs and tyres alter actual behaviour. Weather and spills affect both players and traffic.

**5. Contextual HUD/UI Rules**

Speed and essential steering appear during driving. Fuel is hidden above 25 percent, damage below 70 percent becomes a small icon, and nitro is visible only when fitted. Indicators follow road context.

**Acceptance checks**

- [ ] Braking and top speed are within 5 percent of listed calibration on the reference road
- [ ] Rain, mud and sand alter grip and resistance
- [ ] A saved owned vehicle appears once in its recorded location or recovery service

| Surface or weather | Dry-road grip multiplier | Drag / special effect |
|---|---|---|
| Dry asphalt | 1.00 | Reference |
| Wet asphalt | 0.78 | Water film grows with speed |
| Heavy rain | 0.65 | Wipers and lights matter |
| Standing water 5-20 cm | 0.48 | Pull toward deeper side; hydroplane warning |
| Oil or fuel | 0.35 | Visible sheen; spreads by tyres |
| Dry sand | 0.62 | 2.8x rolling resistance |
| Wet sand | 0.74 | 1.6x rolling resistance |
| Mud | 0.38-0.60 | Depth and tyre strength decide sticking |
| Snow | 0.34 | Mountain tyres raise to 0.50 |
| Flooded road above 45 cm | 0.20 | Buoyancy and engine risk by vehicle |

## SYS-46. Theft, tracking and stolen identity

**1. Exact Mechanics & Inputs**

Tier 1 uses a two-step tension game and may have a basic alarm. Tier 2 adds alarm logic and a relay-style matching puzzle. Tier 3 adds a timed trace and sometimes a physical key. Stealing keys, test drives and trusted access are alternatives. Chop shops buy whole cars or three recovered part groups.

**2. States & Transitions**

SECURE, INSPECTED, ACCESSED, ALARM, STARTED, TRACKED, REPORTED, REBIRTHED and RECOVERED. Owners report in 1-6 game hours; sooner if watched. Tracking begins 0-90 s after movement. Registration change takes 2-10 hours.

**3. Edge Cases & Failure Modes**

Emergency and special vehicles have extra behaviour, not magic locks. NPC desire controls theft probability but cannot affect a hidden player garage. A stolen vehicle may be recovered during travel. An owned car cannot be sold twice. Tier-3 failure can call a reaction team or lock the vehicle.

**4. Persistence & World Impact**

True owner, visible identity, plate, damage, tracker and case remain separate records. A rebirthed vehicle has lower first-sale value and may be discovered through old marks. Victims can lose transport and work, which affects the district.

**5. Contextual HUD/UI Rules**

Scanner reveals only maker, model, estimated value, visible damage and known security after 1.5 s within 12 m. Detailed tracker state needs its app upgrade.

**Acceptance checks**

- [ ] Three theft tiers have distinct attempts and responses
- [ ] Tracker cannot reveal a disabled or recovered car's false location
- [ ] Rebirth never erases the original evidence record

## SYS-47. Garage, scanner, insurance and customisation

**1. Exact Mechanics & Inputs**

In a garage, select, store, repair, clean, paint, change wheels, tune suspension, fit cosmetics, upgrade engines and manage energy. Stages 1-3 add 6, 12 and 20 percent output with heat and insurance changes. The phone garage lists owned vehicles and requests recovery. Insurance costs 0.4 percent of value weekly and covers non-race loss at 80 percent.

**2. States & Transitions**

STORED, IN USE, REPAIRING, TOWING, IMPOUNDED, INSURED LOSS, LOST and SOLD. Repairs take 5-180 minutes. Valet delivery travels from the actual garage. Recovery costs $120-9,500 and takes 10 minutes-6 h.

**3. Edge Cases & Failure Modes**

Every garage slot checks vehicle size and class. Capacity never auto-deletes an owned car; it creates a temporary secured slot with a daily bill. Incompatible parts are blocked before payment. A valet car caught in an event follows that event, then reports it.

**4. Persistence & World Impact**

Parts, colours, setup, owner, position, cargo, insurance and history save. Repainting affects vehicle recognition. Race damage voids claims unless the correct policy exists. Partner can borrow authorised shared vehicles.

**5. Contextual HUD/UI Rules**

The garage uses physical walkaround and a requested panel. The driving HUD returns only when seated. Large upgrades show handling, heat, cost and recognition differences.

**Acceptance checks**

- [ ] No owned vehicle disappears through capacity, insurance or save
- [ ] Customisation is present after exit and reload
- [ ] Every invalid part and garage class is prevented

### Compact cars (5)

**V001. Pomelo Bee**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $11,800 | 11.4 s to 100 km/h | 162 km/h | 41 m from 100 km/h | 62 | 980 kg | 48 | 38 L | 18 | 1 |

**Customisation:** Roof rack, two-tone paint, 3 wheel sets. **Interior:** Cloth seats, coin tray, sunburnt dash. **Sound:** Light three-cylinder thrum with a loose shelf rattle.

**V002. Kestrel Dart**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $15,400 | 9.8 s to 100 km/h | 178 km/h | 40 m from 100 km/h | 67 | 1,090 kg | 52 | 42 L | 24 | 1 |

**Customisation:** Hatch spoiler, bumper kits. **Interior:** Grey fabric, phone cradle. **Sound:** Even four-cylinder hum.

**V003. Voltra Mote**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $21,900 | 8.1 s to 100 km/h | 155 km/h | 39 m from 100 km/h | 69 | 1,310 kg | 50 | 44 kWh | 31 | 1 |

**Customisation:** Wrap finishes, solar roof. **Interior:** Recycled felt, single round screen. **Sound:** Soft two-tone whine.

**V004. Ishikari Pip GT**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $24,700 | 6.9 s to 100 km/h | 214 km/h | 37 m from 100 km/h | 78 | 1,130 kg | 53 | 45 L | 43 | 2 |

**Customisation:** Turbo stages, wide arches. **Interior:** Red stitched bucket seats. **Sound:** Rasping turbo four with flutter.

**V107. Pomelo Cabana**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $36,500 | 10.2 s to 100 km/h | 154 km/h | 41 m from 100 km/h | 60 | 1,080 kg | 45 | 40 L | 55 | 1 |

**Customisation:** Fringe top, wicker, pastel paint. **Interior:** Wicker seats, no doors. **Sound:** Cheerful parallel twin.

### Sedans (4)

**V005. Kestrel Meridian 4**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $23,800 | 9.1 s to 100 km/h | 196 km/h | 40 m from 100 km/h | 64 | 1,460 kg | 60 | 55 L | 22 | 1 |

**Customisation:** Taxi, rideshare and civilian trims. **Interior:** Wipe-clean vinyl. **Sound:** Muted four-cylinder.

**V006. Brandt Civis**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $27,600 | 8.4 s to 100 km/h | 208 km/h | 39 m from 100 km/h | 66 | 1,530 kg | 65 | 60 L | 26 | 1 |

**Customisation:** Bumper reinforcement, tint. **Interior:** Wide bench rear, brown plastic. **Sound:** Low V6 burble.

**V007. Ishikari Sora**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $29,500 | 7.7 s to 100 km/h | 221 km/h | 38 m from 100 km/h | 72 | 1,420 kg | 58 | 55 L | 35 | 1 |

**Customisation:** Lip kit, tuning stages 1-3. **Interior:** Blue-lit gauges. **Sound:** Smooth inline-four climb.

**V008. Voltra Hush**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $41,200 | 5.4 s to 100 km/h | 225 km/h | 37 m from 100 km/h | 73 | 1,880 kg | 61 | 78 kWh | 46 | 2 |

**Customisation:** Glass roof, performance unlock. **Interior:** Pale oak strip, floating screen. **Sound:** Near silence with synthetic chord.

### Luxury sedans (5)

**V009. Aurelio Regent**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $96,000 | 5.6 s to 100 km/h | 250 km/h | 37 m from 100 km/h | 70 | 2,040 kg | 69 | 82 L | 68 | 2 |

**Customisation:** Curtains, armour level 1. **Interior:** Burgundy leather, crystal decanter. **Sound:** Velvet V8 murmur.

**V010. Corvane Chancellor**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $142,000 | 5.1 s to 100 km/h | 255 km/h | 36 m from 100 km/h | 69 | 2,230 kg | 74 | 90 L | 74 | 3 |

**Customisation:** Partition, bespoke paint. **Interior:** Walnut, wool carpet, star ceiling. **Sound:** Distant twelve-cylinder breath.

**V011. Voltra Solemn**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $118,000 | 3.9 s to 100 km/h | 248 km/h | 36 m from 100 km/h | 74 | 2,360 kg | 70 | 112 kWh | 70 | 3 |

**Customisation:** Rear lounge pack. **Interior:** White hide, privacy glass. **Sound:** Low orchestral motor tone.

**V012. Brandt Consul L**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $84,000 | 6.2 s to 100 km/h | 240 km/h | 38 m from 100 km/h | 66 | 2,160 kg | 76 | 85 L | 57 | 2 |

**Customisation:** Flag mounts, armour level 2. **Interior:** Black leather, twin phones. **Sound:** Gruff V8 idle.

**V103. Aurelio Seraph**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $465,000 | 4.8 s to 100 km/h | 250 km/h | 37 m from 100 km/h | 67 | 2,640 kg | 78 | 100 L | 96 | 3 |

**Customisation:** Coach doors, monogram. **Interior:** Lambswool, black enamel. **Sound:** Barely audible V12.

### Sports cars (4)

**V013. Ishikari Kaze R**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $68,500 | 4.3 s to 100 km/h | 278 km/h | 34 m from 100 km/h | 86 | 1,390 kg | 57 | 58 L | 72 | 2 |

**Customisation:** Drift, circuit and night-race kits. **Interior:** Alcantara wheel, boost gauge. **Sound:** Twin-turbo six with metallic edge.

**V014. Dravik Volta S**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $74,200 | 3.6 s to 100 km/h | 262 km/h | 34 m from 100 km/h | 84 | 1,710 kg | 60 | 84 kWh | 69 | 2 |

**Customisation:** Torque split, active wing. **Interior:** Carbon tub, lime ambient strip. **Sound:** Rising electric scream.

**V015. Ombra Falce**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $89,000 | 4.0 s to 100 km/h | 289 km/h | 33 m from 100 km/h | 87 | 1,340 kg | 55 | 62 L | 76 | 2 |

**Customisation:** Targa panel, exhaust valves. **Interior:** Tan leather, exposed shifter. **Sound:** Flat-six howl.

**V016. Kestrel Talon**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $52,600 | 4.9 s to 100 km/h | 264 km/h | 35 m from 100 km/h | 82 | 1,480 kg | 58 | 60 L | 58 | 2 |

**Customisation:** Rally pack, light pods. **Interior:** Rubber floor, half cage. **Sound:** Gravelly turbo four.

### Supercars (5)

**V017. Aurelio Corsa V12**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $318,000 | 3.0 s to 100 km/h | 334 km/h | 31 m from 100 km/h | 91 | 1,520 kg | 54 | 85 L | 92 | 3 |

**Customisation:** Clear engine cover, three aero maps. **Interior:** Bare carbon, burgundy straps. **Sound:** Shrieking twelve.

**V018. Dravik Ion Zero**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $402,000 | 2.2 s to 100 km/h | 348 km/h | 30 m from 100 km/h | 90 | 1,890 kg | 58 | 105 kWh | 94 | 3 |

**Customisation:** Torque vector maps, light signature. **Interior:** Yoke wheel, moulded seats. **Sound:** Turbine-like whine and crack.

**V019. Ombra Notturna**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $365,000 | 2.8 s to 100 km/h | 341 km/h | 31 m from 100 km/h | 92 | 1,410 kg | 52 | 80 L | 95 | 3 |

**Customisation:** Scissor doors, carbon tints. **Interior:** Purple suede, toggle row. **Sound:** V10 wail with overrun pops.

**V020. Corvane Halberd**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $890,000 | 2.4 s to 100 km/h | 386 km/h | 30 m from 100 km/h | 88 | 1,620 kg | 56 | 95 L | 99 | 3 |

**Customisation:** Long-tail body, bespoke tyres. **Interior:** Machined titanium switches. **Sound:** Quad-turbo thunder and whistle.

**V021. Ishikari Tenrai**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $276,000 | 2.9 s to 100 km/h | 322 km/h | 31 m from 100 km/h | 94 | 1,360 kg | 55 | 74 L | 90 | 3 |

**Customisation:** Track aero, roof scoop. **Interior:** Woven carbon, digital tacho. **Sound:** Hybrid V6 with electric fill.

### Muscle cars (4)

**V022. Halvard Bruiser 440**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $46,500 | 5.2 s to 100 km/h | 256 km/h | 40 m from 100 km/h | 64 | 1,760 kg | 72 | 75 L | 61 | 2 |

**Customisation:** Blower hood, drag slicks. **Interior:** Black vinyl, cue-ball shifter. **Sound:** Lumpy big-block V8.

**V023. Halvard Vandal**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $58,900 | 4.4 s to 100 km/h | 274 km/h | 38 m from 100 km/h | 69 | 1,810 kg | 70 | 72 L | 66 | 2 |

**Customisation:** Stripes, widebody. **Interior:** Digital dash behind retro hoods. **Sound:** Supercharger whine over V8.

**V024. Brandt Stallard**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $39,800 | 5.8 s to 100 km/h | 242 km/h | 41 m from 100 km/h | 63 | 1,720 kg | 74 | 70 L | 54 | 1 |

**Customisation:** T-top, side pipes. **Interior:** Orange plaid cloth. **Sound:** Hollow V8 bark.

**V025. Kestrel Outlaw 71**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $71,000 | 5.0 s to 100 km/h | 248 km/h | 43 m from 100 km/h | 60 | 1,690 kg | 69 | 76 L | 73 | 2 |

**Customisation:** Restomod suspension, tunnel ram. **Interior:** Bench seat, wood wheel. **Sound:** Cammed idle that shakes the mirror.

### Classic cars (5)

**V026. Pomelo Fiesta 57**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $64,000 | 12.8 s to 100 km/h | 158 km/h | 52 m from 100 km/h | 47 | 1,640 kg | 71 | 68 L | 65 | 1 |

**Customisation:** Chrome packages, continental kit. **Interior:** Turquoise and white vinyl. **Sound:** Sleepy straight-six.

**V027. Aurelio Lido Spider 62**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $385,000 | 7.9 s to 100 km/h | 212 km/h | 46 m from 100 km/h | 68 | 960 kg | 44 | 60 L | 91 | 3 |

**Customisation:** Period racing kit. **Interior:** Thin red leather, map pocket. **Sound:** Triple-carburettor rasp.

**V028. Halvard Aristocrat 48**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $112,000 | 15.9 s to 100 km/h | 148 km/h | 56 m from 100 km/h | 42 | 1,980 kg | 80 | 80 L | 69 | 2 |

**Customisation:** Whitewalls, visor. **Interior:** Mohair bench, bakelite radio. **Sound:** Soft flathead V8.

**V029. Ombra Vento 74**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $98,000 | 6.8 s to 100 km/h | 235 km/h | 43 m from 100 km/h | 72 | 1,090 kg | 46 | 64 L | 78 | 2 |

**Customisation:** Louvres, fog lamps. **Interior:** Brown corduroy. **Sound:** Mid-engine four snarl.

**V108. Ishikari Drift Sprite 86**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $28,400 | 8.2 s to 100 km/h | 196 km/h | 40 m from 100 km/h | 85 | 970 kg | 49 | 50 L | 71 | 1 |

**Customisation:** Panda paint, coil-overs. **Interior:** Digital clock, boxy dash. **Sound:** Eager twin-cam.

### Off-road vehicles (5)

**V030. Brandt Badlander**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $48,800 | 8.9 s to 100 km/h | 176 km/h | 43 m from 100 km/h | 58 | 2,140 kg | 84 | 80 L | 48 | 1 |

**Customisation:** Winch, snorkel, roof tent. **Interior:** Drain plugs, steel dash. **Sound:** Clattering V6.

**V031. Gator Bog Hopper**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $37,200 | 13.1 s to 80 percent of top speed | 96 km/h | 45 m stop from cruising speed | 51 | 1,890 kg | 88 | 65 L | 29 | 1 |

**Customisation:** Paddle tyres, spotlight bar. **Interior:** Mesh seats, rifle-rack shape used for rods. **Sound:** Diesel chug and chain noise.

**V032. Kestrel Dune Rat**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $29,600 | 6.4 s to 100 km/h | 148 km/h | 38 m from 100 km/h | 76 | 740 kg | 55 | 40 L | 45 | 1 |

**Customisation:** Sail flag, long-travel shocks. **Interior:** Two harness seats. **Sound:** Air-cooled blare.

**V033. Dravik Terra**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $92,000 | 4.8 s to 100 km/h | 190 km/h | 40 m from 100 km/h | 68 | 2,710 kg | 86 | 135 kWh | 62 | 3 |

**Customisation:** Tank turn, camp power. **Interior:** Washable composite. **Sound:** Low hum and planetary gears.

**V104. Vantor Bastion**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $540,000 | 12.4 s to 100 km/h | 124 km/h | 56 m from 100 km/h | 38 | 7,400 kg | 100 | 300 L | 38 | 3 |

**Customisation:** Restricted; not sold. **Interior:** Six blast seats. **Sound:** Diesel roar and run-flat drumming.

### SUVs (4)

**V034. Kestrel Homestead**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $34,800 | 8.8 s to 100 km/h | 196 km/h | 41 m from 100 km/h | 58 | 1,920 kg | 67 | 65 L | 30 | 1 |

**Customisation:** Third row, roof box. **Interior:** Crumbs, wipeable screens. **Sound:** Subdued V6.

**V035. Aurelio Altezza**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $168,000 | 4.1 s to 100 km/h | 282 km/h | 37 m from 100 km/h | 74 | 2,280 kg | 70 | 85 L | 80 | 3 |

**Customisation:** Forged wheels, sport exhaust. **Interior:** Burgundy quilted leather. **Sound:** Deep twin-turbo V8.

**V036. Brandt Warden**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $78,000 | 7.2 s to 100 km/h | 202 km/h | 41 m from 100 km/h | 59 | 2,790 kg | 86 | 100 L | 52 | 2 |

**Customisation:** Armour levels 1-3, light bar. **Interior:** Black rubber, radio stack. **Sound:** Heavy V8 grumble.

**V037. Voltra Haven**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $59,500 | 5.7 s to 100 km/h | 208 km/h | 39 m from 100 km/h | 66 | 2,390 kg | 68 | 98 kWh | 44 | 2 |

**Customisation:** Six or seven seats. **Interior:** Lounge chairs, table. **Sound:** Warm electric hum.

### Pickup trucks (4)

**V038. Brandt Mule**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $32,600 | 9.6 s to 100 km/h | 174 km/h | 44 m from 100 km/h | 55 | 2,160 kg | 82 | 90 L | 33 | 1 |

**Customisation:** Bed cap, tow pack. **Interior:** Bench, dog hair, thermos holder. **Sound:** Agricultural V6.

**V039. Halvard Longhorn**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $61,800 | 6.7 s to 100 km/h | 190 km/h | 43 m from 100 km/h | 57 | 2,680 kg | 87 | 125 L | 50 | 2 |

**Customisation:** Dual rear wheels, lift kits. **Interior:** Tooled leather, chrome. **Sound:** Diesel torque and turbo whistle.

**V040. Kestrel Ridgeback**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $44,500 | 7.4 s to 100 km/h | 188 km/h | 42 m from 100 km/h | 61 | 2,230 kg | 80 | 85 L | 42 | 1 |

**Customisation:** Rack, bed lights. **Interior:** Canvas seat covers. **Sound:** Four-cylinder turbo growl.

**V041. Dravik Forge**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $83,000 | 4.0 s to 100 km/h | 198 km/h | 41 m from 100 km/h | 65 | 2,980 kg | 89 | 142 kWh | 59 | 3 |

**Customisation:** Power tool ports, gear tunnel. **Interior:** Flat floor, steel trim. **Sound:** Clean whine under load.

### Vans (5)

**V042. Brandt Courier**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $28,900 | 11.8 s to 100 km/h | 162 km/h | 46 m from 100 km/h | 50 | 2,090 kg | 73 | 75 L | 21 | 1 |

**Customisation:** Refrigeration, shelving, livery. **Interior:** Clipboard, cracked cup holder. **Sound:** Tired diesel.

**V043. Kestrel Wayfarer**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $46,700 | 11.1 s to 100 km/h | 158 km/h | 46 m from 100 km/h | 51 | 2,480 kg | 70 | 80 L | 37 | 1 |

**Customisation:** Pop-top, stove, awning. **Interior:** Birch panels, two beds. **Sound:** Flat-four putter.

**V044. Voltra Parcel**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $38,800 | 9.2 s to 100 km/h | 142 km/h | 43 m from 100 km/h | 55 | 2,360 kg | 66 | 76 kWh | 24 | 2 |

**Customisation:** Parcel racks, side screens. **Interior:** Jump seat, scanner dock. **Sound:** Whirr with reverse chime.

**V045. Pomelo Panelette**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $19,700 | 13.2 s to 100 km/h | 138 km/h | 45 m from 100 km/h | 54 | 1,240 kg | 52 | 45 L | 19 | 1 |

**Customisation:** Coffee, flower and ice-cream bodies. **Interior:** One seat, folding table. **Sound:** Small engine buzz.

**V106. Halvard Hearse 90**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $33,800 | 10.6 s to 100 km/h | 178 km/h | 45 m from 100 km/h | 49 | 2,520 kg | 76 | 88 L | 23 | 1 |

**Customisation:** Curtains, chrome rails. **Interior:** Velvet, slide platform. **Sound:** Hushed old V8.

### Delivery trucks (4)

**V046. Brandt Stepwell 14**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $54,200 | 14.8 s to 100 km/h | 126 km/h | 52 m from 100 km/h | 41 | 4,850 kg | 83 | 130 L | 17 | 1 |

**Customisation:** Box lengths, tail lift. **Interior:** Sliding door, fan. **Sound:** Flat diesel knock.

**V047. Kestrel Freshline**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $61,500 | 15.6 s to 100 km/h | 120 km/h | 53 m from 100 km/h | 39 | 5,400 kg | 81 | 140 L | 15 | 1 |

**Customisation:** Refrigerated body, produce art. **Interior:** Cold-room gauges. **Sound:** Diesel with cooling unit.

**V048. Voltra Tote**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $72,800 | 11.9 s to 100 km/h | 118 km/h | 49 m from 100 km/h | 44 | 5,200 kg | 77 | 160 kWh | 20 | 2 |

**Customisation:** Modular boxes. **Interior:** Central seat, camera mirrors. **Sound:** Quiet hum, pump clicks.

**V049. Halvard Barrelman**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $67,500 | 16.4 s to 100 km/h | 114 km/h | 55 m from 100 km/h | 37 | 6,800 kg | 90 | 160 L | 16 | 1 |

**Customisation:** Beer, water and gas racks. **Interior:** Cracked vinyl, bell. **Sound:** Deep diesel rattle.

### Heavy trucks (4)

**V050. Brandt Hauler 9**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $138,000 | 21.5 s to 100 km/h | 136 km/h | 66 m from 100 km/h | 28 | 8,900 kg | 96 | 720 L | 35 | 2 |

**Customisation:** Sleeper, bull bar, trailers. **Interior:** Bunk, curtain, small fan. **Sound:** Inline-six roar and air brakes.

**V051. Halvard Continental**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $176,000 | 20.2 s to 100 km/h | 142 km/h | 64 m from 100 km/h | 30 | 9,100 kg | 97 | 850 L | 41 | 2 |

**Customisation:** Chrome stacks, light strings. **Interior:** Tufted roof, collector badges. **Sound:** Jake brake and long pull.

**V052. Brandt Quarry King**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $244,000 | 29.0 s to 80 percent of top speed | 82 km/h | 72 m stop from cruising speed | 22 | 24,500 kg | 99 | 900 L | 12 | 2 |

**Customisation:** Dump body, wide tyres. **Interior:** Cage cab, warning horn. **Sound:** Ground-shaking V12 diesel.

**V053. Kestrel Crane Six**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $212,000 | 26.4 s to 80 percent of top speed | 94 km/h | 69 m stop from cruising speed | 21 | 19,800 kg | 96 | 480 L | 10 | 3 |

**Customisation:** Counterweights, outriggers. **Interior:** Load computer, sun shade. **Sound:** Diesel and hydraulic pump.

### Buses (3)

**V054. Kestrel CityLink 40**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $186,000 | 19.7 s to 100 km/h | 104 km/h | 61 m from 100 km/h | 29 | 11,800 kg | 91 | 310 L | 8 | 2 |

**Customisation:** Route liveries, bike rack. **Interior:** 38 moulded seats. **Sound:** Air sigh and flat diesel.

**V055. Voltra CityLink E**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $298,000 | 15.2 s to 80 percent of top speed | 96 km/h | 58 m stop from cruising speed | 31 | 13,200 kg | 90 | 350 kWh | 11 | 3 |

**Customisation:** Artist wraps. **Interior:** USB rows, ramp. **Sound:** Tram-like motor.

**V056. Brandt Vista Coach**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $264,000 | 18.1 s to 100 km/h | 128 km/h | 63 m from 100 km/h | 27 | 13,600 kg | 92 | 600 L | 13 | 2 |

**Customisation:** Tour logos, luggage bays. **Interior:** 51 recliners, toilet. **Sound:** Low rear-engine drone.

### Police vehicles (4)

**V057. Kestrel Meridian Patrol**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $62,000 | 6.8 s to 100 km/h | 232 km/h | 36 m from 100 km/h | 75 | 1,620 kg | 76 | 68 L | 44 | 3 |

**Customisation:** Not sold; agency liveries. **Interior:** Partition, terminal, rifle safe. **Sound:** Tuned V6, siren family A.

**V058. Brandt Warden Pursuit**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $88,000 | 6.4 s to 100 km/h | 218 km/h | 39 m from 100 km/h | 65 | 2,890 kg | 90 | 105 L | 47 | 3 |

**Customisation:** Not sold; K9 and supervisor trims. **Interior:** Dog crate or command screen. **Sound:** V8 and air horn.

**V059. Halvard Interceptor**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $97,000 | 4.5 s to 100 km/h | 268 km/h | 36 m from 100 km/h | 76 | 1,880 kg | 79 | 80 L | 66 | 3 |

**Customisation:** Not sold; plain or marked. **Interior:** Seat harness, radar. **Sound:** Supercharged V8, siren family B.

**V060. Vantor Citadel**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $385,000 | 14.0 s to 100 km/h | 118 km/h | 55 m from 100 km/h | 30 | 9,800 kg | 100 | 260 L | 25 | 3 |

**Customisation:** Not sold; ram and shield. **Interior:** Two benches, gun ports closed in peace. **Sound:** Diesel and steel echo.

### Emergency vehicles (3)

**V061. Kestrel Meridian Ambulance**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $124,000 | 11.3 s to 100 km/h | 166 km/h | 46 m from 100 km/h | 49 | 4,300 kg | 80 | 110 L | 20 | 2 |

**Customisation:** Service trims only. **Interior:** Stretcher, monitor, oxygen. **Sound:** Diesel, siren family C.

**V062. Brandt Pumper 5**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $498,000 | 18.8 s to 100 km/h | 122 km/h | 58 m from 100 km/h | 28 | 16,800 kg | 98 | 250 L | 22 | 3 |

**Customisation:** Ladder and foam bodies. **Interior:** Five air-pack seats. **Sound:** Siren family D, pump whine.

**V063. Gator Beach Ranger**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $42,000 | 10.5 s to 100 km/h | 108 km/h | 42 m from 100 km/h | 62 | 1,540 kg | 77 | 58 L | 18 | 1 |

**Customisation:** Rescue board rack. **Interior:** Sand trays, first-aid box. **Sound:** Buzzy diesel.

### Motorcycles (4)

**V064. Halvard Drifter 88**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $17,800 | 4.9 s to 100 km/h | 194 km/h | 40 m from 100 km/h | 70 | 246 kg | 42 | 18 L | 39 | 1 |

**Customisation:** Bars, pipes, saddlebags. **Interior:** Analogue single gauge. **Sound:** Parallel-twin thump.

**V065. Kestrel Postino**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $4,200 | 14.5 s to 80 percent of top speed | 92 km/h | 36 m stop from cruising speed | 79 | 108 kg | 30 | 7 L | 14 | 1 |

**Customisation:** Top box, windshield. **Interior:** Speedometer and hook. **Sound:** Tiny single buzz.

**V066. Voltra Zip**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $9,800 | 6.2 s to 100 km/h | 118 km/h | 34 m from 100 km/h | 83 | 134 kg | 33 | 6 kWh | 27 | 1 |

**Customisation:** Seat cowls, neon kit. **Interior:** Phone dock. **Sound:** Thin electric zing.

**V105. Kestrel Pedicab**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $1,900 | Pedal effort model | 24 km/h | 12 m stop from cruising speed | 60 | 74 kg | 25 | Pedal power | 5 | 1 |

**Customisation:** Canopies, bells, lights. **Interior:** Bench for two. **Sound:** Chain and bell.

### Sport bikes (3)

**V067. Ishikari Hayate 6**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $18,900 | 3.3 s to 100 km/h | 268 km/h | 34 m from 100 km/h | 91 | 188 kg | 34 | 17 L | 64 | 2 |

**Customisation:** Fairings, quickshifter. **Interior:** Digital strip. **Sound:** Inline-four shriek.

**V068. Ombra Vespro RR**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $38,500 | 2.8 s to 100 km/h | 302 km/h | 33 m from 100 km/h | 94 | 172 kg | 31 | 16 L | 79 | 3 |

**Customisation:** Carbon wheels, winglets. **Interior:** Track dash. **Sound:** V4 growl to scream.

**V069. Dravik Arc**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $32,400 | 2.6 s to 100 km/h | 254 km/h | 34 m from 100 km/h | 89 | 221 kg | 36 | 21 kWh | 68 | 2 |

**Customisation:** Power maps. **Interior:** Curved display. **Sound:** Falcon-like whine.

### Cruisers (3)

**V070. Halvard Preacher**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $22,600 | 5.8 s to 100 km/h | 182 km/h | 43 m from 100 km/h | 58 | 322 kg | 51 | 20 L | 49 | 1 |

**Customisation:** High bars, trike kit. **Interior:** Tank clock. **Sound:** Uneven V-twin potato rhythm.

**V071. Halvard Grandmarshal**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $31,400 | 5.6 s to 100 km/h | 188 km/h | 41 m from 100 km/h | 60 | 388 kg | 57 | 23 L | 53 | 2 |

**Customisation:** Fairing speakers, trunk. **Interior:** Stereo, heated grips. **Sound:** Broad V-twin.

**V072. Kestrel Boulevardier**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $12,900 | 6.9 s to 100 km/h | 166 km/h | 42 m from 100 km/h | 62 | 248 kg | 45 | 15 L | 34 | 1 |

**Customisation:** Bobber cut, whitewalls. **Interior:** Chrome nacelle. **Sound:** Mellow twin.

### Dirt bikes (3)

**V073. Ishikari Goat 250**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $7,400 | 5.1 s to 100 km/h | 138 km/h | 38 m from 100 km/h | 86 | 112 kg | 41 | 8 L | 32 | 1 |

**Customisation:** Plates, knobbly tyres. **Interior:** Kill switch and hour meter. **Sound:** Two-stroke crackle.

**V074. Kestrel Scrambler 450**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $10,800 | 4.2 s to 100 km/h | 156 km/h | 37 m from 100 km/h | 85 | 121 kg | 44 | 9 L | 36 | 1 |

**Customisation:** Suspension, hand guards. **Interior:** Lap timer. **Sound:** Single-cylinder bark.

**V075. Voltra Hopper**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $12,600 | 4.4 s to 100 km/h | 122 km/h | 37 m from 100 km/h | 88 | 118 kg | 40 | 7 kWh | 30 | 1 |

**Customisation:** Torque map, silent chain. **Interior:** LED battery bar. **Sound:** Belt whisper.

### ATVs (3)

**V076. Gator Mudlark 700**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $11,600 | 5.9 s to 100 km/h | 126 km/h | 39 m from 100 km/h | 72 | 332 kg | 63 | 20 L | 28 | 1 |

**Customisation:** Racks, winch. **Interior:** Thumb throttle. **Sound:** Large single throb.

**V077. Kestrel Ranchhand**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $8,900 | 7.4 s to 80 percent of top speed | 98 km/h | 40 m stop from cruising speed | 68 | 291 kg | 67 | 17 L | 21 | 1 |

**Customisation:** Seed spreader, plough. **Interior:** Tool clips. **Sound:** Slow single chug.

**V078. Ishikari Sandfox**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $10,900 | 4.7 s to 100 km/h | 134 km/h | 37 m from 100 km/h | 79 | 198 kg | 47 | 11 L | 33 | 1 |

**Customisation:** Paddles, whip flag. **Interior:** Kill lanyard. **Sound:** Sharp single rasp.

### Jet skis (3)

**V079. Seaforge Skimmer 1**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $9,800 | 3.9 s to 80 percent of top speed | 104 km/h | 58 m stop from cruising speed | 82 | 312 kg | 38 | 60 L | 30 | 1 |

**Customisation:** Decals, ride plate. **Interior:** Handlebar display. **Sound:** Wet rasp and jet hiss.

**V080. Ishikari Marlin SX**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $18,700 | 2.8 s to 80 percent of top speed | 128 km/h | 52 m stop from cruising speed | 88 | 338 kg | 40 | 68 L | 45 | 2 |

**Customisation:** Supercharger, trim tabs. **Interior:** Colour display. **Sound:** Supercharged howl.

**V081. Voltra Eddy**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $21,400 | 3.1 s to 80 percent of top speed | 96 km/h | 50 m stop from cruising speed | 86 | 356 kg | 42 | 28 kWh | 37 | 2 |

**Customisation:** Quiet mode. **Interior:** Range ring. **Sound:** Electric pulse and splash.

### Speedboats (3)

**V082. Seaforge Lancer**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $148,000 | 5.4 s to 80 percent of top speed | 136 km/h | 92 m stop from cruising speed | 78 | 2,650 kg | 58 | 420 L | 67 | 2 |

**Customisation:** Triple outboards, arch. **Interior:** Sprung seats, navigation screens. **Sound:** Triple outboard scream.

**V083. Ombra Laguna 24**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $264,000 | 6.8 s to 80 percent of top speed | 102 km/h | 88 m stop from cruising speed | 73 | 2,180 kg | 50 | 300 L | 81 | 3 |

**Customisation:** Mahogany stains. **Interior:** Cream hide, chrome wheel. **Sound:** Twin V8 burble.

**V084. Gator Bayrunner**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $46,500 | 7.6 s to 80 percent of top speed | 88 km/h | 80 m stop from cruising speed | 76 | 1,220 kg | 62 | 180 L | 35 | 1 |

**Customisation:** T-top, rod holders. **Interior:** Cooler seat. **Sound:** Single outboard growl.

### Fishing boats (3)

**V085. Seaforge Pelagic 31**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $186,000 | 12.2 s to 80 percent of top speed | 78 km/h | 96 m stop from cruising speed | 58 | 5,900 kg | 74 | 1100 L | 40 | 2 |

**Customisation:** Tuna tower, outriggers. **Interior:** Bait well, bunk. **Sound:** Twin diesel throb.

**V086. Gator Skiff 16**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $14,200 | 9.8 s to 80 percent of top speed | 54 km/h | 66 m stop from cruising speed | 80 | 410 kg | 60 | 45 L | 12 | 1 |

**Customisation:** Poling platform. **Interior:** Bench and bucket. **Sound:** Small outboard sputter.

**V087. Brandt Shrimper 48**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $228,000 | 26.0 s to 80 percent of top speed | 28 km/h | 110 m stop from cruising speed | 32 | 31,000 kg | 91 | 4200 L | 15 | 2 |

**Customisation:** Net arms, ice hold. **Interior:** Wheelhouse, coffee pot. **Sound:** Slow old diesel.

### Yachts (3)

**V088. Corvane Sovereign**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $6,400,000 | 38.0 s to 80 percent of top speed | 36 km/h | 180 m stop from cruising speed | 24 | 284,000 kg | 88 | 42000 L | 98 | 3 |

**Customisation:** Helipad, beach club, art. **Interior:** Five decks, eleven crew. **Sound:** Muted engine hall and generators.

**V089. Aurelio Riviera 68**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $1,850,000 | 24.0 s to 80 percent of top speed | 62 km/h | 150 m stop from cruising speed | 38 | 39,000 kg | 76 | 5200 L | 89 | 3 |

**Customisation:** Hull colours, flybridge. **Interior:** Burgundy salon, three cabins. **Sound:** Twin diesel surge.

**V090. Seaforge Wander 44 Cat**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $720,000 | 30.0 s to 80 percent of top speed | 32 km/h | 130 m stop from cruising speed | 40 | 14,500 kg | 72 | 900 L | 63 | 2 |

**Customisation:** Solar, sail kit. **Interior:** White galley, four cabins. **Sound:** Rigging and soft diesel.

### Airboats (3)

**V091. Gator Marsh Skimmer**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $38,900 | 6.1 s to 80 percent of top speed | 74 km/h | 120 m stop from cruising speed | 64 | 690 kg | 66 | 110 L | 26 | 1 |

**Customisation:** Seats, lights, prop cage. **Interior:** Raised twin bench. **Sound:** Aircraft-engine roar.

**V092. Gator Night Heron**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $67,200 | 5.0 s to 80 percent of top speed | 88 km/h | 115 m stop from cruising speed | 69 | 640 kg | 61 | 120 L | 34 | 2 |

**Customisation:** Muffled stacks, polymer hull. **Interior:** Single seat, thermal screen. **Sound:** Dampened propeller beat.

**V093. Kestrel Tourmaster**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $58,400 | 9.4 s to 80 percent of top speed | 58 km/h | 135 m stop from cruising speed | 48 | 1,420 kg | 78 | 190 L | 16 | 1 |

**Customisation:** Canopy, 12 seats. **Interior:** Ear-muff rack. **Sound:** Twin-engine drone.

### Helicopters (4)

**V094. Rotary H2 Finch**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $485,000 | Uses climb and airspeed model | 196 km/h | Runway or hover model | 81 | 680 kg | 42 | 110 L | 60 | 2 |

**Customisation:** Doors off, floats. **Interior:** Two seats, bubble canopy. **Sound:** Light rotor chop.

**V095. Rotary H4 Heron**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $1,950,000 | Uses climb and airspeed model | 248 km/h | Runway or hover model | 74 | 1,980 kg | 56 | 540 L | 77 | 3 |

**Customisation:** Medical, news, executive. **Interior:** Six seats, soundproofing. **Sound:** Turbine and four blades.

**V096. Rotary H7 Osprey**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $5,600,000 | Uses climb and airspeed model | 294 km/h | Runway or hover model | 66 | 6,200 kg | 82 | 1400 L | 70 | 3 |

**Customisation:** Restricted; winch and seats. **Interior:** Eleven canvas seats. **Sound:** Twin-turbine pressure wave.

**V097. Rotary H5 Sentinel**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $3,100,000 | Uses climb and airspeed model | 262 km/h | Runway or hover model | 76 | 2,300 kg | 64 | 620 L | 58 | 3 |

**Customisation:** Police only; searchlight. **Interior:** Observer console. **Sound:** Low rotor beat with searchlight relay.

### Fixed-wing aircraft (5)

**V098. Kestrel Air 172**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $385,000 | Uses climb and airspeed model | 226 km/h | Runway or hover model | 70 | 1,110 kg | 44 | 212 L | 46 | 1 |

**Customisation:** Tundra tyres, floats. **Interior:** Four seats, paper charts. **Sound:** Flat-four drone.

**V099. Kestrel Air Cropstar**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $560,000 | Uses climb and airspeed model | 248 km/h | Runway or hover model | 73 | 2,900 kg | 68 | 650 L | 28 | 2 |

**Customisation:** Smoke, water or seed hopper. **Interior:** Single raised cockpit. **Sound:** Turboprop buzz.

**V100. Aurelio Sovereign Jet**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $12,800,000 | Uses climb and airspeed model | 890 km/h | Runway or hover model | 58 | 9,400 kg | 60 | 5200 L | 97 | 3 |

**Customisation:** Livery, cabin plan. **Interior:** Eight club seats, bedroom. **Sound:** Turbofan whistle.

**V101. Brandt Air Mulehorse**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $4,200,000 | Uses climb and airspeed model | 520 km/h | Runway or hover model | 43 | 21,400 kg | 88 | 9600 L | 32 | 3 |

**Customisation:** Cargo rails, skydive ramp. **Interior:** Bare hold, web seats. **Sound:** Four turboprops.

**V102. Ombra Saetta**

| Price | Acceleration | Top speed | Braking | Handling | Weight | Durability | Energy | NPC desirability | Theft tier |
|---|---|---|---|---|---|---|---|---|---|
| $780,000 | Uses climb and airspeed model | 412 km/h | Runway or hover model | 92 | 640 kg | 38 | 160 L | 64 | 2 |

**Customisation:** Smoke colours, race wing. **Interior:** One reclined seat. **Sound:** Snapping flat-six.

---

# Chapter 25. Combat

## SYS-48. Trunk-anchored arsenal

**1. Exact Mechanics & Inputs**

Each owned vehicle can anchor one character loadout. Capacity is two sidearms, two long guns, melee equipment, limited throwables, armour and one equipment bag. On foot, a character may carry only what clothing and bag volume conceal. Opening the correct trunk within 2.2 m allows Take, Store, Repair and Give.

**2. States & Transitions**

LOCKED, OPEN, OCCUPIED, REMOTE, DESTROYED and SEIZED. The active anchor changes when equipment is transferred. If the vehicle is lost, insured weapons are recovered at the garage but unique unapproved weapons require a retrieval contract. Changing vehicle takes 8 s per long gun.

**3. Edge Cases & Failure Modes**

No interaction creates copies when one trunk is opened by both players; the first transaction owns the item. Stolen vehicles use a temporary bag, not private storage. Public transport refuses visible long guns. A burned trunk damages but never silently deletes campaign gear.

**4. Persistence & World Impact**

Per-character inventory, ammunition, condition, legality, engravings and trunk location save. The visible weapon raises fear from 12 m, but holstering after sight remains a memory. A shared trunk uses clear ownership.

**5. Contextual HUD/UI Rules**

The trunk itself is the interface with a small list. Carry volume appears only at trunk or wardrobe. Ammunition is hidden until a weapon is used or inspected.

**Acceptance checks**

- [ ] Item count remains exact during simultaneous co-op access
- [ ] Each vehicle and clothing choice enforces its stated capacity
- [ ] Losing a vehicle offers a valid recovery path

### Concealable sidearms (4)

| ID | Name | Damage | Range m | Rate/min | Capacity | Recoil | Accuracy | Reload s | Price |
|---|---|---|---|---|---|---|---|---|---|
| W01 | Marlow P9 | 24 | 45 | 320 | 15 | 18 | 72 | 1.5 | $650 |
| W02 | Vesper Compact | 21 | 38 | 360 | 10 | 14 | 70 | 1.3 | $820 |
| W03 | Kestner Service | 27 | 50 | 300 | 17 | 21 | 76 | 1.6 | $980 |
| W04 | Little Saint | 32 | 32 | 210 | 7 | 31 | 66 | 1.8 | $1,250 |

| Name | Visual identity | Animation | Sound | Acquisition |
|---|---|---|---|---|
| Marlow P9 | Matte black, coral grip panels | One-hand draw from waistband | Dry snap | D16 licensed counter; clean record |
| Vesper Compact | Slim nickel frame | Handbag or ankle draw | Light crack | Mission I04 |
| Kestner Service | Olive slide, lanyard loop | Two-hand drill stance | Flat report | Mission II07 |
| Little Saint | Pearl grip with candle mark | Slow raise, heavy recoil arm | Deep pop | Covenant standing 40 |

### Revolvers (3)

| ID | Name | Damage | Range m | Rate/min | Capacity | Recoil | Accuracy | Reload s | Price |
|---|---|---|---|---|---|---|---|---|---|
| W05 | Stroud .44 Widow | 58 | 55 | 110 | 6 | 52 | 74 | 3.4 | $1,900 |
| W06 | Pocket Alibi | 36 | 22 | 150 | 5 | 34 | 58 | 3.1 | $740 |
| W07 | Belmonte Heirloom | 49 | 48 | 120 | 6 | 42 | 80 | 3.3 | $6,400 |

| Name | Visual identity | Animation | Sound | Acquisition |
|---|---|---|---|---|
| Stroud .44 Widow | Rust finish, engraved pelican | Single loading by hand | Booming clap | Iron Pelicans standing 30 |
| Pocket Alibi | Hammerless, worn blue | Fires from coat pocket | Muffled bark | Pawn shops, random stock |
| Belmonte Heirloom | Burgundy enamel, gold bell | Ceremonial spin outside combat | Bell-like ring | Mission III09 |

### Compact firearms (3)

| ID | Name | Damage | Range m | Rate/min | Capacity | Recoil | Accuracy | Reload s | Price |
|---|---|---|---|---|---|---|---|---|---|
| W08 | Osterberg Wasp | 19 | 58 | 820 | 30 | 26 | 61 | 2.1 | $2,800 |
| W09 | Dockhand 32 | 22 | 62 | 640 | 32 | 29 | 59 | 2.3 | $2,400 |
| W10 | Vieri Quietus | 20 | 54 | 700 | 25 | 20 | 68 | 2.2 | $5,200 |

| Name | Visual identity | Animation | Sound | Acquisition |
|---|---|---|---|---|
| Osterberg Wasp | Printed grey shell, violet safety | Folds against chest | Fast buzz | Null Parade standing 50 |
| Dockhand 32 | Navy tape, chipped yellow stock | Wide hip stance | Rattle | Mission II10 |
| Vieri Quietus | Black linen-wrapped handguard | Tight shoulder tuck | Soft clatter | Belmonte standing 60 |

### Shotguns (3)

| ID | Name | Damage | Range m | Rate/min | Capacity | Recoil | Accuracy | Reload s | Price |
|---|---|---|---|---|---|---|---|---|---|
| W11 | Kin Double | 96 | 24 | 80 | 2 | 68 | 42 | 2.7 | $900 |
| W12 | Roost Pump 8 | 82 | 28 | 72 | 8 | 57 | 46 | 4.8 | $1,750 |
| W13 | Tolland Breaker | 70 | 26 | 190 | 6 | 49 | 44 | 2.9 | $4,300 |

| Name | Visual identity | Animation | Sound | Acquisition |
|---|---|---|---|---|
| Kin Double | Split walnut, copper wire | Break action | Rolling boom | Yoakum fish camp |
| Roost Pump 8 | Rust barrel shroud | Pump between steps | Boom and clack | Iron Pelicans contract 2 |
| Tolland Breaker | Charcoal, lime sights | Shoulder-forward brace | Chopped thump | Taken in IV10 |

### Rifles (4)

| ID | Name | Damage | Range m | Rate/min | Capacity | Recoil | Accuracy | Reload s | Price |
|---|---|---|---|---|---|---|---|---|---|
| W14 | Marsh Carbine | 34 | 180 | 460 | 20 | 30 | 79 | 2.4 | $3,400 |
| W15 | Aegis Pattern 4 | 31 | 210 | 690 | 30 | 33 | 77 | 2.3 | $5,800 |
| W16 | Harrow M-Line | 37 | 240 | 640 | 30 | 36 | 82 | 2.2 | $8,200 |
| W17 | Ridge Lever | 52 | 190 | 95 | 9 | 41 | 80 | 5.6 | $2,600 |

| Name | Visual identity | Animation | Sound | Acquisition |
|---|---|---|---|---|
| Marsh Carbine | Camouflage tape, ochre cord | Sling lift | Sharp crack with marsh echo | Sawgrass Kin standing 40 |
| Aegis Pattern 4 | Charcoal rail, lime follower | Patrol-ready carry | Hard burst | Aegis armoured activity |
| Harrow M-Line | Sand receiver, graphite barrel | Fast tactical exchange | Suppressed heavy cough | Act V, F12 soldiers |
| Ridge Lever | Dark walnut, brass gate | Lever cycle at eye level | Long mountain crack | D18 ranger shop |

### Precision weapons (4)

| ID | Name | Damage | Range m | Rate/min | Capacity | Recoil | Accuracy | Reload s | Price |
|---|---|---|---|---|---|---|---|---|---|
| W18 | Voss Longwatch | 118 | 650 | 42 | 5 | 72 | 94 | 3.6 | $11,800 |
| W19 | Longview Pair | 74 | 480 | 130 | 10 | 48 | 90 | 2.9 | $14,200 |
| W20 | Tequa Air Rifle | 12 | 140 | 60 | 1 | 8 | 88 | 1.9 | $1,600 |
| W40 | Tranquil Dart | 0 | 70 | 40 | 1 | 10 | 86 | 2.2 | $3,200 |

| Name | Visual identity | Animation | Sound | Acquisition |
|---|---|---|---|---|
| Voss Longwatch | Pale stock, veil cloth | Breath settles sway | Delayed crack-thump | Hunting mentor rank 3 |
| Longview Pair | Graphite, chewing-gum patch | Two quick relocations | Clipped crack | Mission V01 |
| Tequa Air Rifle | Turquoise tank | Quiet pump | Air pop | Wildlife tagging activity |
| Tranquil Dart | White tube, vet markings | Seated steady hold | Soft puff | Dr. Wren or zoo rank 3 |

### Heavy weapons (4)

| ID | Name | Damage | Range m | Rate/min | Capacity | Recoil | Accuracy | Reload s | Price |
|---|---|---|---|---|---|---|---|---|---|
| W21 | Harbour Flare Tube | 60 | 110 | 20 | 1 | 58 | 50 | 3.2 | $2,200 |
| W22 | Rook Hailstone | 140 | 220 | 28 | 6 | 78 | 52 | 6.4 | $38,000 |
| W23 | Quarry Mouth | 480 | 300 | 12 | 1 | 95 | 61 | 5.1 | $72,000 |
| W24 | Tideline Cannon | 88 | 90 | 40 | 1 | 64 | 70 | 3.0 | $18,500 |

| Name | Visual identity | Animation | Sound | Acquisition |
|---|---|---|---|---|
| Harbour Flare Tube | Orange, salt-bleached | Shoulder kneel | Hiss and whoosh | Coast guard surplus |
| Rook Hailstone | Prop-shop yellow, hidden steel | Drum turned by hand | Hollow triple thump | Bastian Rook, after Act III |
| Quarry Mouth | Sand tube with mountain mark | Reload assisted by partner | Backblast roar | Mission V02 loud branch |
| Tideline Cannon | Blue tank, net launcher | Pump and brace | Water-hammer burst | D12 contract; nonlethal |

### Melee equipment (6)

| ID | Name | Damage | Range m | Rate/min | Capacity | Recoil | Accuracy | Reload s | Price |
|---|---|---|---|---|---|---|---|---|---|
| W25 | Domino Cane | 28 | 2 | 70 | None | 0 | 100 | 0 | $300 |
| W26 | Fish Billy | 34 | 1 | 85 | None | 0 | 100 | 0 | $45 |
| W27 | Tyre Iron | 38 | 1 | 62 | None | 0 | 100 | 0 | $30 |
| W28 | Teal Wraps | 18 | 1 | 140 | None | 0 | 100 | 0 | $120 |
| W29 | Kitchen Steel | 46 | 1 | 90 | None | 0 | 100 | 0 | $90 |
| W30 | Oar Blade | 32 | 2 | 48 | None | 0 | 100 | 0 | $60 |

| Name | Visual identity | Animation | Sound | Acquisition |
|---|---|---|---|---|
| Domino Cane | Ebony with ivory-coloured dots | Hook, sweep, tap | Wood click | Domino club rank 2 |
| Fish Billy | Scarred ash | Short overhand | Dull knock | Bait shops |
| Tyre Iron | Oily steel | Heavy side swing | Ringing hit | Any owned trunk |
| Teal Wraps | Woven boxing wraps | Boxing combinations | Cloth and breath | Renata lesson 1 |
| Kitchen Steel | Restaurant knife, blue band | Close guard | Thin slice and cloth | Home goods stores |
| Oar Blade | Painted paddle | Two-hand sweep | Flat crack | Any beach rental |

### Throwables (5)

| ID | Name | Damage | Range m | Rate/min | Capacity | Recoil | Accuracy | Reload s | Price |
|---|---|---|---|---|---|---|---|---|---|
| W31 | Fog Tin | 0 | 30 | 20 | 1 | 0 | 60 | 1.0 | $110 |
| W32 | Echo Moth | 0 | 35 | 20 | 1 | 0 | 75 | 1.0 | $180 |
| W33 | Glare Pebble | 4 | 28 | 20 | 1 | 0 | 62 | 1.0 | $240 |
| W34 | Storm Jar | 65 | 26 | 20 | 1 | 0 | 58 | 1.1 | $320 |
| W35 | Net Snare | 0 | 18 | 20 | 1 | 0 | 70 | 1.2 | $260 |

| Name | Visual identity | Animation | Sound | Acquisition |
|---|---|---|---|---|
| Fog Tin | Green can, thumb ring | Underarm or lob | Long hiss | Mina's boutique |
| Echo Moth | Moth-shaped noise decoy | Fold and flick | Recorded footsteps | Felix workshop |
| Glare Pebble | White ceramic ball | Roll or throw | Pop and ringing | Null Parade standing 30 |
| Storm Jar | Lamp glass and red wax seal | Lit overarm | Glass and rush of flame | Sawgrass Kin barter |
| Net Snare | Yellow float net | Spinning side throw | Rope snap | D32 fishing store |

### Defensive equipment (4)

| ID | Name | Price | Visual identity | Animation and trade-off | Sound | Acquisition |
|---|---|---|---|---|---|---|
| W36 | Counsel Vest | $1,400 | Slim black liner | Hidden under shirts | Fabric creak | Tailor, Act I |
| W37 | Pier Plate | $4,800 | Two rigid panels, navy cover | Slower lean by 12 percent | Plate knock | Blue Manifest market |
| W38 | Riot Lid | $2,600 | Scuffed transparent shield | One-hand cover | Hollow impacts | Aegis lockers |
| W39 | Smoke Hood | $950 | Foil hood with amber window | Eight-second fit | Filtered breath | Hardware stores |

## SYS-49. Combat, surrender and companion assistance

**1. Exact Mechanics & Inputs**

Aim, fire, reload, lean, take cover, suppress, disarm, restrain, kick, punch, grab, block and dodge. Cover snaps within 0.7 m when requested. A perfect block has a 0.18 s window. Light-light-heavy, light-heavy and grab-direction create three-step combinations. Finishers can choose nonlethal restraint. Slow-motion finishers last 0.7 s only when no new threat enters 12 m.

**2. States & Transitions**

CALM, ALERT, COVER, SUPPRESSED, STAGGERED, GRAPPLED, SURRENDERED, DOWNED and FLED. Suppression rises 6-18 by near shots and falls 14 per second in cover. NPCs surrender when safety, morale and exit scores require it. Downed partners can revive in 5 s twice per mission.

**3. Edge Cases & Failure Modes**

Friendly fire is Off, Low or Full; Full applies in all modes but lethal partner damage needs repeated deliberate fire. Civilians flee, hide or obey, never join a random fight. A mission actor cannot be locked in execution. If a combat is interrupted by travel, survivors remember it. Weapons fail safely through empty state and optional condition below 20.

**4. Persistence & World Impact**

Wounds use arm, leg, torso and head effects. Surrender and bystander harm affect witness reports, reputation and district. Weapons wear, armour degrades and allies recover over days. Companion orders use Follow, Hold, Cover, Take and Leave.

**5. Contextual HUD/UI Rules**

Current weapon, ammunition and needed health appear only while armed or hurt. Threat signs are directional audio, brief glint and posture. A partner's down call includes direction text for hearing access.

**Acceptance checks**

- [ ] Every normal enemy can surrender or leave
- [ ] Two protagonists cannot deadlock revive or cover positions
- [ ] Full, low and disabled friendly fire obey their exact settings

**Damage rules.** Player base health is 100, adaptive wounds begin below 60, and armour absorbs 20-60 percent until its condition ends. Headgear changes impact but never makes a character immune. Difficulty changes enemy accuracy, reaction time and pressure, not their health beyond 15 percent. No weapon entry includes real construction information.
