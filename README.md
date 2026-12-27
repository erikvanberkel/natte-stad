# Natte Stad

An original open-world crime comedy for the browser, set in a rainy, invented harbour city modelled on Rotterdam.

Sjaan Verhulst ran Crane 12 for twenty-three years, until the port replaced her with software called Kees. She has a yellow raincoat, a small yellow car and nothing left to lose.

Barend Kwast stood on the stage of Theater De Goot for nineteen years, until Kees learnt to tell jokes. He has a purple suit, a microphone and no idea when to stop. From chapter 2 on you can be either of them.

## Play

Play it at https://erikvanberkel.github.io/natte-stad/, on a computer, a tablet or a phone. Or open `index.html` in Chrome, Edge or Firefox on a computer: there is nothing to install and it works offline.

| Key | Action |
| --- | --- |
| W A S D, mouse | Move or drive, look |
| Shift / Space | Run / jump, handbrake |
| F / E | Get in or out / talk, eat, grab |
| Left / right mouse button | Hit, throw or fire / aim |
| 1 to 5, wheel | Hands, umbrella, bangers, rockets, and Barend's microphone |
| T | Be the other one: Sjaan or Barend |
| U / H / R / Q | Umbrella / horn / radio / look behind |
| P, M or Esc | Pause and map |

On a phone or tablet, hold it on its side:

| Finger | Action |
| --- | --- |
| Left thumb | Walk, and run when pushed all the way. Steer |
| Drag anywhere else | Look |
| Buttons on the right | What they say: gas, brake, jump, hit, get out |
| Yellow button | What it says: get in, talk, eat |
| Aim | With rockets: hold to aim, let go to fire |
| Top right | Tap what is in your hands for the next thing. Below it: the umbrella, and the other one of the two |

For the whole screen on an iPhone or iPad, choose Share, then Add to Home Screen. Add `?fps` to the address to see how fast it runs.

Progress is saved in the browser after each chapter and each umbrella you find.

- **Being chased?** Break line of sight. Nobody notices a cyclist, and an open umbrella makes you hard to spot.
- **Fence or hedge in the way?** Run at it and jump.
- **Want to slide?** Steer, pull the handbrake, then hold the car sideways with the throttle. Rear-wheel drive does it best: the Baron 300, the Zoef R, the vans.
- **Want to burn rubber?** Stand still and hold the handbrake and W together. Steer, and the car spins round on the spot. Only rear-wheel drive can do it: the Baron 300, the taxi, the limousine, the Zoef R, vans and trucks. Sjaan's own car cannot.
- **Want to fly?** Take a run at one of the five ramps. Two of them are on the quays.
- **Want a view?** Take the lift up De Spriet, the tower west of the centre, and walk round the gallery at 90 metres. There is a quicker way down, but open your umbrella first. The lift does not go up while the Stadswacht is after you.
- **Story:** six chapters for Sjaan, ending at the controls of Crane 12, and three for Barend. You meet him at the snack bar after chapter 2.
- **Performing:** as Barend, take the microphone where there are people about, and hit the left mouse button for each line. Every line pays more than the last, until they have had enough. Watch their mood, and walk away in time: only then is the hat yours. A crowd round you also hides you from the Stadswacht.
- **On the side:** 20 lost umbrellas, and snack deliveries for Rinus after chapter 2.
- **Runs slowly?** Choose a lighter picture under Settings, then reload.

## Develop

```
npm install
npm run dev     # rebuilds on change and serves the game locally
npm run build   # writes dist/natte-stad.js and dist/voices.js, which index.html loads
npm test
```

- `src/world`: the city as plain data (streets, blocks, routes)
- `src/sim`: the game itself, with no graphics, so it runs in Node
- `src/render`: Three.js meshes, materials, effects and camera
- `src/audio`: every engine, effect and song is computed here, then placed around you and the voices by the mixer in `index.js`
- `voices`: the recorded speech and how it is made; `npm run build` packs it into `dist/voices.js`. Open `voices/listen.html` to hear every line
- `test`: includes a bot that plays all nine chapters

Add `?debug` to the address to get the running game as `window.NS` in the console.
