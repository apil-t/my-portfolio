# Pocket Flat

A miniature exploration game based on Apil’s five-room layout. The model uses metres and a 60 cm floor tile. Furniture sizes are estimated from the photos. All geometry and effects are generated locally. The photos are not bundled.

Play at [apil.live/game/](https://apil.live/game/). Install dependencies with `npm ci` at the repository root. The portfolio’s development and production builds generate `public/game/index.html` automatically. Run `npm run build:game` at the root to refresh the page after editing the game during local development.

From this directory, `npm run build` produces **Pocket Flat.html** for offline play in a WebGL-capable browser. `npm start` builds and serves the single file on localhost. Run `npm test` for the collision and movement tests.

## How to play

Collect 12 gold stars, including those on top of furniture. The room map shows which rooms still have stars. The game saves the star count in browser storage when available. You can keep exploring after the last star or reset the hunt in the pause menu.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Walk, steer, accelerate or reverse |
| Drag | Orbit the camera or rotate the room map |
| Mouse wheel | Zoom |
| Shift | Run |
| Space | Jump on foot or brake in a car |
| C | Climb when close to an edge |
| E | Use the nearby object, drive a car or get out |
| F | Bring the red car over while standing on the floor |
| M | Show the room map and travel |
| Esc | Pause or resume |

On touchscreens, move with the stick, drag anywhere else to look around, and tap the action buttons when they appear. Push the stick all the way to run. Use the pause menu to call a car.

Try taking Comet under the coffee table, jumping from the mattress to the duvet, switching on the desk monitor, or starting the washer on the balcony.
