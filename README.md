# Natte Stad

An original open-world crime comedy for the browser, set in a rainy, invented harbour city modelled on Rotterdam.

Sjaan Verhulst ran Crane 12 for twenty-three years, until the port replaced her with software called Kees. She has a yellow raincoat, a small yellow car and nothing left to lose.

## Play

Open `index.html` in Chrome, Edge or Firefox on a computer. There is nothing to install and it works offline.

| Key | Action |
| --- | --- |
| W A S D, mouse | Move or drive, look |
| Shift / Space | Run / jump, handbrake |
| F / E | Get in or out / talk, eat, grab |
| Left / right mouse button | Hit, throw or fire / aim |
| 1 to 4, wheel | Hands, umbrella, bangers, rockets |
| U / H / R / Q | Umbrella / horn / radio / look behind |
| P, M or Esc | Pause and map |

Progress is saved in the browser after each chapter and each umbrella you find.

- **Being chased?** Break line of sight. Nobody notices a cyclist, and an open umbrella makes you hard to spot.
- **Story:** six chapters, ending at the controls of Crane 12.
- **On the side:** 20 lost umbrellas, and snack deliveries for Rinus after chapter 2.
- **Runs slowly?** Choose a lighter picture under Settings, then reload.

## Develop

```
npm install
npm run dev     # rebuilds on change and serves the game locally
npm run build   # writes dist/natte-stad.js, which index.html loads
npm test
```

- `src/world`: the city as plain data (streets, blocks, routes)
- `src/sim`: the game itself, with no graphics, so it runs in Node
- `src/render`: Three.js meshes, materials, effects and camera
- `src/audio.js`: every sound and the three radio stations, synthesised
- `test`: includes a bot that plays all six chapters

Add `?debug` to the address to get the running game as `window.NS` in the console.
