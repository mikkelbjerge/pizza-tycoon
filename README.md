# Pizza Tycoon

A single-player, original low-poly pizza delivery tycoon for iPad Safari. The core gameplay loop was approved on iPad; the expanded progression uses placeholder graphics and awaits playtesting.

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
- Open Options to invert horizontal or vertical camera rotation independently. Camera settings are saved on this device. Pinch apart / scroll up to zoom into first person; pinch together / scroll down to zoom back out.
- Open the shop, match the recipe, bake, walk to your bicycle and tap Ride.
- Follow the destination arrow. At the yellow delivery marker, tap Deliver pizza. Return to the shop and get off the bike.
- Complete three deliveries to close the day. Upgrade with coins. Unlock additional ingredients, customer destinations and equipment by advancing days and earning achievements. On day 20 celebrate your business and continue playing indefinitely.
- From day 3, optional daily challenges offer bonus coins. From day 4, choose one of three orders. Achievements unlock premium upgrades or one-time coin rewards.
- Progress saves locally after deliveries, purchases and day transitions. Interrupted deliveries restart.

## Deploy

In GitHub repository Settings → Pages, select GitHub Actions as the publishing source. Run the **Build and deploy game** workflow (or push to main). The deployment URL appears in the Actions run. Private repositories need an eligible GitHub plan for Pages; do not make the repository public without the owner's approval.

The prototype does not yet include offline installation or production art/audio; these belong to milestone 7.

See GAME.md, ARCHITECTURE.md, AGENTS.md and BACKLOG.md for the source of truth.
