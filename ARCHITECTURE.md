# Pizza Tycoon — technical design

## Approved stack

- **Runtime:** Single-player browser application, iPad Safari, landscape, WebGL 2.
- **Engine:** Babylon.js for 3D rendering, cameras, animation and built-in collision detection; simplified kinematic movement.
- **Language/UI:** JavaScript ES modules, HTML, CSS.
- **Tooling:** npm, Vite, Vitest, Git and GitHub.
- **Assets:** Original low-poly procedural meshes; glTF/GLB for future imported models. Batch static visual meshes by material; retain separate colliders and dynamic upgrades. Shop uses original reusable, mipmapped WebP materials in `public/textures/shop/`, generated offline by `scripts/shop-textures.mjs`; no runtime authoring dependencies. Interior-only cladding planes and a single checkerboard floor preserve geometry and colliders.
- **Persistence:** LocalStorage, one normal local save slot per browser/app storage context, plus an isolated upgrade-testing slot selected by ?test=1. Camera and sound preferences are shared.
- **Distribution:** GitHub Pages; manifest, Home Screen icons, service worker precaching every production build file (including shader chunks). Versioned cache scoped to the app; activate updates after existing tabs close. Offline play after initial caching over HTTPS or localhost.

Choose and verify dependency versions at project setup; pin via the lockfile. No backend, database, accounts, multiplayer infrastructure, TypeScript, React, dedicated physics engine or complex entity-component system.

## Architecture

A modular client-side application in a single deployment. A game controller coordinates gameplay; the world and UI present state and send player actions. Keep business rules independent of Babylon.js and browser APIs where practical. The rendering layer owns transient engine objects, not authoritative business state. Prefer engine capabilities and simple functions over custom infrastructure.

### Intended structure

Introduce files and directories only as needed.

```text
pizza-tycoon/
  AGENTS.md
  GAME.md
  ARCHITECTURE.md
  BACKLOG.md
  package.json
  index.html
  public/       # manifest, app icons and optional assets
  scripts/      # build-time offline cache generation
  src/
    main.js       # bootstrap
    game/        # controller and shared gameplay state
    world/       # scene, neighbourhood, collision geometry
    player/      # character movement, touch input, camera
    vehicles/    # mounting, vehicle movement
    pizza/       # ingredients, orders, preparation
    delivery/    # destination, timer, condition, rewards
    progression/ # economy, days, milestones, achievements
    persistence/ # save/load adapter
    ui/          # HUD and activity interfaces
    config/      # declarative game content and tuning
    audio/       # local procedural feedback effects, persisted mute option
  tests/         # domain-focused automated tests
```

## State and configuration

- **Persistent:** Coins, current day, completed orders (daily and lifetime), purchased upgrades, unlocked ingredients, achievement progress and selected vehicle.
- **Transient:** Character position, camera orientation, movement speed, collisions, active order/pizza, timer, pizza condition, drop coordinates, speed-bonus eligibility, resident movement and animations. Version 1.1 delivery phases: ready → delivery → dropped → delivery, or delivery → dogEating → replacing → delivery. Pickup requires proximity and dismount; replacement preserves order and forfeited speed bonus. No save schema change.
- Save automatically after successful delivery, purchase, achievement unlock and day transition. Interrupted deliveries restart; do not award duplicate coins or duplicate order completion.
- Keep save/load isolated. Save version 2 migrates the existing version 1 slot without discarding coins, day, order counts or purchases. Persist lifetime earnings, objective progress and reward claims; generate offers from day and completed-order count so no active order is required in the save. Handle absent or invalid saves safely.
- Define vehicle attributes, ingredients, order content, rewards, days, milestones, achievements and upgrade requirements in configuration rather than hardcoding them into UI or engine code.
- Fixed isometric shop-management camera and close-up preparation camera; third-person movement camera with virtual joystick (left) and manual drag rotation (right). Movement camera supports zoom through to first person (hide the avatar at eye level), pinch and wheel gestures, and separately persisted horizontal/vertical inversion preferences. Support desktop controls for development.

## Quality constraints

- Target 60 FPS; minimum acceptable 30 FPS on the target iPad during normal gameplay.
- Use low-poly reusable geometry, simple lighting, limited shadows, compact repeating textures and simplified collision shapes. Version 1.1 uses deterministic sidewalk loops, swept player/NPC proximity, contact latching and a brief cooldown rather than adding dynamic physics colliders. Vertex-colour batches per animated pivot, 42-unit resident render range, original procedural sound effects and unchanged shadow map. Target fewer than 235 enabled visible meshes with the living neighbourhood and maximum upgrades; device performance remains an iPad acceptance gate. Keep shop texture downloads below 180 KiB and neighbourhood textures below 100 KiB; retain existing mesh budgets. Lighting uses one fixed 1024px directional shadow map with filtered shadows, a curated batched caster list and hemispheric fill; no additional light passes or post-processing. Keep delivery markers unaffected by haze/shadow. Original neighbourhood textures are generated offline by `scripts/neighbourhood-textures.mjs` and share the shop's surface material helper. Delivery art uses six original WebP textures generated by `scripts/delivery-textures.mjs` (under 30 KiB); merge rigid sibling meshes by material while preserving independent animation pivots and upgrade visibility.
- Touch-first controls, landscape layout, readable high-contrast HUD, safe-area spacing and 44px minimum button targets. Long activity menus scroll independently; pizza actions stay accessible; no page scrolling during gameplay.
- No tracking or external analytics. Cache required assets locally for offline release.
- Unit-test game rules and state transitions with Vitest; manually test touch, camera, collisions, gameplay and performance on the physical iPad.
- Validate a deployed build early, before producing assets or extending gameplay.

