# Burning rubber on the spot

Approved on 26 December 2026.

**Intent.** Handbrake and accelerator together should burn rubber, as in GTA 6: the car stays where it is, the rear wheels spin, and steering swings it round on the spot. Tyre marks stay on the road. Until now a car simply drives off through its handbrake: the Baron 300 covers 11 m in 3 seconds, without a mark.

**Goals**
- Standing still or rolling slowly, handbrake and accelerator: the rear wheels spin, the engine screams, the car stays where it is.
- Steering as well: the tail swings round the front wheels, quickly in the Zoef R and slowly in a truck.
- Letting go of the handbrake: the car shoots off with a short wheelspin. Letting go of the accelerator: the wheels stop.
- At speed handbrake slides stay as they are, and go over into spinning on the spot as the car slows down.
- Black stripes or rings under the rear tyres, darker the longer they spin in one place. They stay longer than marks do today.
- Thick tyre smoke, thinner in heavy rain, and screeching tyres. On grass and loose ground flying mud, without smoke or black marks.

**Rear-wheel drive only** (the user's rule): Baron 300, taxi, limousine, Zoef R, vans and trucks. Front-wheel drive, such as Sjaan's own Kleintje, and four-wheel drive, such as the SUV and police cars, behave as today.

**Not included.** Bursting or wearing tyres, police or traffic doing it, burnouts in reverse, new controls.

**Would make it a failure.** The car creeping away; a jerk when it begins or ends; slides at speed or other handling that feel different; a car that turns through walls; a noticeable cost per frame.

**Constraints.** `src/sim` knows no graphics. Existing handling tests keep passing. A car stays one draw call per skin.

**Approaches**
1. *Chosen:* a state of spinning rear wheels within the existing tyre physics. The car still bumps into walls and other cars, and slides go over into it by themselves.
2. A fixed animation that turns the car. Simplest, but ignores walls, cars and slopes.
3. The speed of every wheel simulated separately. Most exact, but upsets all handling that is tuned and tested now.

**Left to the builder.** Speeds at which it begins and ends, turn rates per vehicle, look and lifetime of marks and smoke, sound levels.
