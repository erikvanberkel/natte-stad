# Natte Stad on phones and tablets

Approved by the user on 2026-12-26 ("yes, build it and push when tests pass").

## Why

The game can only be played with a keyboard, a mouse or a gamepad. Someone who opens the link on a phone sees the title screen and gets no further.

## Goals

- The whole story can be played with fingers, on a phone or a tablet held sideways.
- On a computer nothing changes: same controls, same screen, same picture.

Not now: a store app, playing upright, a map one can drag, vibration.

## Approaches

1. **Touch in the existing game** (chosen). One game, one address; the simulation already takes one small object with controls per step, so fingers are a third source next to keyboard and gamepad. Costs: the screen has to work at two sizes.
2. A separate mobile page with its own interface. Free to differ, but everything has to be kept up twice.
3. A store app around the page. Has an icon and full screen on every phone, but needs accounts, reviews and builds, and the same touch controls first.

## Controls

    task text                 toasts                    money  ||
    map                                                 lamps
                                                 item, umbrella
    (drag anywhere to look)
                                          [ Take Baron 300 ]
      ( stick )              speed        [jump]   [hit]

- The stick starts where the thumb lands, in the lower left part of the screen. On foot: a push is walking, all the way is running. In a car it only steers. On a bike it steers and pushing up pedals, all the way up pedals harder.
- Dragging anywhere else looks around, also with the finger that holds the fire button while aiming.
- On foot: jump, and hit. The second is called throw with bangers and aim with rockets: hold to aim, let go to fire. A finger that is taken away by the phone (a call, the edge of the screen) does not fire.
- Driving: gas, brake, handbrake; horn, radio, out; siren in a police car; throw if she has bangers in hand. Gas and handbrake lie side by side, so that one thumb can hold both: burning rubber works.
- Crane: the stick moves the trolley, two buttons raise and lower the hook, the prompt grabs and releases.
- The prompt is a button. If a chapter's prompt hides that of a vehicle, a separate button gets in.
- The item name is a button for the next item; the umbrella has its own. The pause button is top right. In a scene, a tap goes to the next line.
- They appear at the first touch, and go away when a key, the mouse or a gamepad is used.

## Screen

Landscape only: held upright the game pauses and asks to be turned. Smaller menus, map, texts; nothing under a notch. No key names in texts when fingers are in use: a table of replacements for what is shown; the recordings stay as they are. Its own Controls page. Can be added to the home screen, where it fills the screen; on Android it goes full screen by itself, on an iPad it does not, because there a drag downwards would leave full screen.

## Picture and memory

- A phone starts on Low, a tablet on Medium; the setting can still be changed.
- On phones and tablets the 3D picture gets less sharp when frames take too long, in steps, and stays as it was if that does not help. When it has gone well for a minute and a half it tries a step sharper again. Text and buttons stay sharp.
- Once a model or picture is on the graphics card, the page lets go of its own copy (not of what still changes). This holds on every device, and nobody can see it. If the graphics card forgets everything, the page already loads again.
- On phones and tablets the largest sheets of pictures are half as wide and high.

## Left to the builder

Sizes, names, thresholds, the look of the buttons (that of the present HUD), and `?fps` in the address for a line with speed and picture size, since a phone shows no console.

## What cannot be checked here

Speed, memory and sound on a real phone. The voices are Ogg Opus: Apple's notes say iOS plays that from 18.4, without naming the route this game uses. Without voices there are subtitles.
