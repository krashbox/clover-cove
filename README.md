# Clover Cove

[**Play Clover Cove**](https://krashbox.github.io/clover-cove/)

A mobile-first 3D exploration game made for Sarah. Walk between seven areas, visit family and animal neighbors, craft furniture and find stories to read with Porter.

Open the island map, choose **Beach**, then **Walk to Island Pier** to follow the white sand to the dolphin lookout. You can also walk south from the lighthouse and tap **Watch dolphins** at the end of the pier.

Donnie arrives in a sunset cutscene on the first visit after the update. Use the sound button to hear his performance. After watching or skipping it, use **Map → Friends → Donnie** to visit him beside the cottage for another solo, a dad joke or a replay. The introduction uses a separate 3D scene and keeps the current quest and save intact.

## Play locally

The complete playable build and its assets are in `dist/`. From the repository root, serve that directory over HTTP with Python 3.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [Clover Cove on localhost](http://127.0.0.1:8080/) in a browser with WebGL 2. Tap the ground or drag the thumbstick to walk. On desktop, use WASD or the arrow keys, E to interact, and M for the map.

Progress and the reading log stay in the browser’s local storage for each site address. A local copy starts with its own save.

## Build and test

The current build uses Node.js 24 and npm.

```sh
npm ci
npm run build
node --test island.test.mjs donnie.test.mjs
```

The build bundles the root `game.js` and its imports into `dist/game.js`. Keep the existing HTML, CSS, icon and sound scripts, font files, licenses and 3D assets in `dist/` when rebuilding.

## Project guide

- `game.js` handles quests, inventory, menus, dialogue, the reading log and saves.
- `scene.js` manages the camera, input, animation and character interactions.
- `arrival.js`, `concert.js`, `soundcheck-sky.js` and `roadies.js` stage the sunset cutscene. `drummer.js` animates the sticks against the strike positions in `kit.js`. The beats in `beats.js` drive both motion and synthesized audio in `dist/sound.js`.
- `atlas.js`, `world.js` and `cartography.js` define walkable terrain, paths, bridges and the illustrated map.
- `island.js`, `zones/` and `room.js` build the village, six surrounding areas and cottage interior.
- `coast.js`, `dunes.js` and `beachgear.js` build the shoreline, surf and beach furniture. `pier.js`, `horizon.js` and `dolphins.js` handle the fishing pier and its seaward view.
- `rambles.js` and `stories.js` contain optional puzzles, keepsakes and short stories.
- `models/` contains Blender scripts for the included models and home screen icon. The game runs with the exported assets already in the repository.

## Hosting

The public game runs from the root of the `gh-pages` branch. To release an update, rebuild and test on `main`, then publish the contents of `dist/` at the root of `gh-pages` and keep `.nojekyll` there.
