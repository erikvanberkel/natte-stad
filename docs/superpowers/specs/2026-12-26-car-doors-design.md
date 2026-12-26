# Car doors that open

Approved on 26 December 2026.

**Intent.** Sjaan gets into a car through a closed side: a door is heard, she ducks for half a second and sits. The doors should really open.

**Goals**
- Both front doors of every car, van and truck are real parts, with an inside and an edge. Paint, dents, lettering, mirror and handle move with them.
- Getting in: she pulls the nearest front door open, steps in, sits down and shuts it. From the passenger side she slides across.
- About 1 second until she can drive, instead of 0.5. The door may still be closing as she pulls away.
- Whoever presses F further off runs to the door first, round the car and not through it. Measured until she drives: 0.9 to 1.1 s from beside a car, up to 1.5 s from 2 m in front of it or behind it, up to 1.9 s from behind a truck. (Added while building: the doors of a truck are far from its middle.)
- Getting out: the door on the side where she ends up opens and closes behind her. She has control at once, as today.
- A driver who is pulled out comes out through the door that was opened, not always on the passenger side.
- Knocked down or arrested halfway: the door swings shut.

**Not included.** Bicycles, trams, rear doors, boots, traffic and officers who get in or out (they appear and vanish out of sight or beside their car, as today).

**Would make it a failure.** Slower escapes than the second above; a closed door that looks different from today; gaps in a dented car; a noticeable cost per frame.

**Constraints.** `src/sim` knows no graphics. A car stays one draw call per skin. Shadow map and reflections use the simplest model, which has no doors. The uncommitted work on engine sound stays untouched, though a rebuilt `dist` includes it.

**Approaches**
1. *Chosen:* cut the doors out of the existing body, mark their vertices, and let the vertex shader swing them by an angle per vehicle. Follows paint and dents by itself, costs next to nothing.
2. A separate door model laid over the car. Simpler, but does not follow dents, and the closed door shows behind it.
3. Animate only Sjaan. Cheapest, but the door stays shut.

**Left to the builder.** Hinge places, opening angle, exact timings within the second, how the inside of a door looks, how sound is split into opening and shutting.
