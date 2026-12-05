# Leonida 3D — Vice City & Archipelago Open-World WebGL Game

A multi-file 3D open-world action sandbox built with Three.js for iPad Safari, desktop browsers, and GitHub Pages.

## Repository Files (7-File Architecture)
1. `README.md` — Project guide, controls, and GitHub Pages instructions.
2. `index.html` — Main viewport, iPad touch HUD, bottom-right mini-map, Phone apps, Mega-Store menus, and 5-tab Settings modal.
3. `style.css` — Neon Vice City glassmorphism UI, responsive iPad layout, and Wasted/Busted overlays.
4. `graphics.js` — High-res procedural PBR textures, directional sun shadow maps, dynamic day/night sky & weather shaders, ocean waves, and Spring/Jiggle physics solver.
5. `world.js` — 4-island Leonida archipelago (Main Island, Mansion Island, Smuggler's Key, Airport Island), bridges, Grassrivers swamp, underwater shipwrecks, Leonida County Jail, Vice City Bank, Diamond Casino, and 3 enterable Mega-Stores (`Vice Wholesale`, `Leonida Club`, `SunMart Supercenter`).
6. `entities.js` — Jason, Lucia, and Custom Character models, ~400 procedural vehicles (including Amphibious Boat-Car, bikes, e-scooters, skateboard, boats, planes), 28-weapon arsenal, wildlife, and AI traffic/pedestrians/police/Mafia.
7. `game.js` — 60 FPS game loop, Careers (Police, Government, President, Spy, Assassin, Mafia), purse snatching, store/bank robberies, Jail Breakouts, Vice Customs tuning, Social Media feed, RPG stats, and `localStorage` saves.

## How to Run on iPad (GitHub Pages or Files App)
1. Create a new repository on GitHub (e.g. `leonida-3d`) and upload all 7 files.
2. Go to **Settings > Pages** in your GitHub repository, set the source branch to `main`, and click **Save**.
3. Open the generated `https://<your-username>.github.io/leonida-3d/` link in **Safari on your iPad** and tap **Share > Add to Home Screen** for full-screen app play.
