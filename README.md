# Pizza Tycoon

A single-player, original low-poly pizza delivery tycoon for iPad Safari. Core and expanded gameplay were approved on iPad. Version 1.0.0 was approved by the Product Owner on 2027-01-02 and is the stable baseline, including the approved visual and interface polish, animations, sound effects and offline installation.

Version 1.1 adds sidewalk pedestrians, dogs, birds and customer reactions while preserving 1.0 saved progress. For upgrade testing, open Options → Enter test mode; the separate save starts at day 20 with all requirements met and purchase funds. Reset or return via Options.

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm test
npm run dev
```

Open the URL Vite prints. To try it from an iPad on the same trusted Wi-Fi network, open the computer's LAN URL (allow Vite through the local firewall if needed).

Production build: `npm run build`, then `npm run preview`.

## Play

- Walk with the joystick; drag the 3D view to rotate the camera. Tap Run to toggle running.
- On desktop, use WASD/arrows, Shift to run, Q/R or mouse drag to turn the camera.
- Open Options to invert horizontal or vertical camera rotation independently. Camera settings and sound preference are saved on this device. Pinch apart / scroll up to zoom into first person; pinch together / scroll down to zoom back out.
- Open the shop, match the recipe, bake, walk to your bicycle and tap Ride.
- Follow the destination arrow. At the yellow delivery marker, tap Deliver pizza. Return to the shop and get off the bike.
- Avoid residents: a pedestrian collision drops your pizza, damages it and removes the speed bonus. Get off your vehicle and pick it up. A dog walker collision lets the dog eat it; return to the shop to bake the same order for free.
- Complete three deliveries to close the day. Upgrade with coins. Unlock additional ingredients, customer destinations and equipment by advancing days and earning achievements. On day 20 celebrate your business and continue playing indefinitely.
- From day 3, optional daily challenges offer bonus coins. From day 4, choose one of three orders. Achievements unlock premium upgrades or one-time coin rewards.
- Progress saves locally after deliveries, purchases and day transitions. Interrupted deliveries restart.

## Deploy

In GitHub repository Settings → Pages, select GitHub Actions as the publishing source. Run the **Build and deploy game** workflow (or push to main). The deployment URL appears in the Actions run. Private repositories need an eligible GitHub plan for Pages; do not make the repository public without the owner's approval.

## Install on iPad

1. Open the deployed game in Safari over HTTPS: https://mikkelbjerge.github.io/pizza-tycoon/.
2. Use Share → Add to Home Screen. Launch the icon while online.
3. In Options, wait for the offline-ready message (close/reopen Options if necessary). Close the app, switch off Wi-Fi, and reopen to verify offline play.
4. Saved progress belongs to the browser or installed app storage context. Home Screen installation may start a separate save; do not clear website data. The OS may evict local storage/caches.
5. For updates, close all running game windows and reopen while online. The next launch uses the new cached build.

## iPad regression checklist for future updates

- Launch the current online build; verify pizza preparation, delivery, joystick/camera, shop upgrades and smooth motion (minimum 30 FPS target).
- Install or update from Safari as above. With Wi-Fi and cellular data off, complete one order in the Home Screen app. Close and reopen the app; check that coins and completed orders persist.
- Report any new bugs. The Product Owner approved version 1.0; individual physical-device measurements were not supplied. All 52 automated tests and the complete precache audit passed.

The development server is not an offline build; service workers require HTTPS or localhost.

See GAME.md, ARCHITECTURE.md, AGENTS.md and BACKLOG.md for the source of truth.
