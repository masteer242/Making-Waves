# Making Waves

A 3D jet ski game with an open-world bay, eight races, stunts, jobs and online play.

## How it goes online
Cloudflare is connected to this repository, so every push to `main` updates the site.
Leave the build command empty. The deploy command is `npx wrangler deploy`.

To play together: open the site, choose "Play with friends", start a group and send the invite link.

If the Cloudflare project has a different name, change `name` in `wrangler.toml` to match it.

## What is what
- `worker.js`: room server. One room per five-letter code, twelve players at most, nothing is stored
- `public/net.js`: online play
- `public/map.js`, `world.js`: the bay, the courses and everything in them
- `public/water.js`, `ride.js`: the sea and how a jet ski behaves
- `public/craft.js`: jet skis and riders
- `public/play.js`: the outer islands, parcels, rescues, treasure, boats and other things to do
- `public/game.js`: rules, controls, camera and menus
- `public/core.js`, `fx.js`, `audio.js`: shared tools, graphics and sound engines
