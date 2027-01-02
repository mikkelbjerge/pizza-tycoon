# Pizza Tycoon — implementation backlog

Version 1.0 approved by the Product Owner (2027-01-02). Checked items are implemented or accepted, as stated. The Product Owner approved the core and expanded gameplay after physical iPad playtests on 2027-01-01. Final iPad acceptance test completed; release accepted with one non-blocking visual issue (2027-01-01).

## 1. Project foundation

- [x] Initialise a new GitHub repository; add specifications, ignore rules and npm project.
- [x] Install Babylon.js, Vite and Vitest; create minimal scene and test/build scripts.
- [x] Enable GitHub Pages publishing (expanded build deployed successfully).
- **Gate:** Local test/build pass; deployed basic scene renders on the target iPad.

## 2. World and character

- [x] Create a placeholder neighbourhood, shop and three customer destinations with collision geometry.
- [x] Introduce one playable blocky character, walking and running.
- [x] Implement left virtual joystick, right drag camera, camera-relative movement, desktop controls and collision handling.
- [x] Add independently saved camera inversion options and pinch/wheel first-person zoom.
- **Gate:** Player freely explores the neighbourhood, enters/exits shop and navigates reliably using touch; camera and movement work together; acceptable iPad frame rate.

## 3. Vehicle gameplay

- [x] Create rusty bicycle and mount/dismount interactions.
- [x] Implement camera-relative movement, configurable maximum speed, acceleration, braking and turning speed, and vehicle collisions.
- **Gate:** Bicycle can be mounted, ridden and dismounted; release brakes; movement and camera feel responsive on iPad. Playtest with the child before continuing.

## 4. Core gameplay loop

- [x] Introduce contextual shop management (isometric), pizza preparation (close-up), and order interfaces within the world.
- [x] Implement one active customer order, two doughs, one sauce, three toppings, ingredient-icon matching and baking.
- [x] Implement delivery destination indicator, timer, pizza condition and completion.
- [x] Calculate guaranteed base reward, speed bonus and condition bonus; prevent duplicate rewards.
- **Gate:** Receive, prepare, bake and deliver a correct pizza; rewards respond to driving performance, with no timed failure. Basic iPad gameplay loop approved by Product Owner (2027-01-01).

## 5. Tycoon progression — feature-complete MVP

- [x] Implement coin balance and day cycle; require three completed orders to close; allow additional orders.
- [x] Implement day-based standard unlocks and achievement-based premium unlocks (one of each).
- [x] Introduce one upgraded bicycle and upgrade purchasing/selection; configure initial costs, effects and objectives.
- [x] Implement automatic local save/load for one slot and interruption behaviour.
- **Gate:** Complete approved MVP; demonstrate both unlock paths, purchasing, improved vehicle performance, day transitions and progress restored after reload. Automated tests cover rule boundaries and duplicate-reward prevention.

## 6. Content expansion and progression

- [x] Expand ingredients (4 doughs, 10 toppings, 3 sauces), vehicles (5) and customer destinations (8).
- [x] Standard day unlocks, achievement-based premium ingredients/upgrades, five visual/functional shop upgrades.
- [x] Assigned orders through day 3; selectable board of three orders thereafter, variable rewards.
- [x] Ten one-time achievements and daily optional objectives from day 3.
- [x] Day 20 business celebration, endless gameplay and migration of original saved progress.
- [x] Expanded gameplay playtest approved on iPad; no balance changes requested. Target 3–5 hours to day 20 remains provisional.
- **Gate:** Verify expanded progression, order selection, upgrade effects, objective rewards and save restoration on iPad.

## 7. Visual polish and release — approved

- [x] Original blocky low-poly scenery, player and vehicle details; static decorative mesh batching.
- [x] Character and wheel animations, original procedural sound effects with mute option, improved touch interfaces.
- [x] PWA manifest, original app icons and versioned offline build cache. Automated cache and animation tests pass.
- [x] Final iPad acceptance test completed and approved with one minor issue. Individual test measurements were not supplied.
- **Gate:** Deploy authorised release; playable from iPad Home Screen with saved progress and offline support after installation.

## Post-release polish — accepted minor issue

- [x] Replace pizza-baking placeholders with original illustrated dough, sauces and toppings (shared order/ingredient icons, deterministic spread across the pizza and layered cheese). Recipe matching, baking and game rules unchanged. Automated art tests pass.
- [ ] Verify updated pizza graphics on physical iPad.

- [x] Correct houses encroaching on roads (Blue, Green, Teal and Yellow/Orange roof overhangs); retain reachable delivery markers.
- [x] Motor scooter has a seated non-pedalling pose, feet on the deck; bicycle animation unchanged.
- [x] House clearance and scooter pose verified by Product Owner.
- [x] Rotate each house facade toward the nearest sidewalk; add paved entrance paths and align delivery markers. Street clearance and geometry tests pass.
- [x] Corrected entrances verified on iPad by Product Owner (2027-01-02).

## 8. Incremental visual polish — shop first (approved 2027-01-02)

- [x] Improve the storefront, interior and equipment with original blocky low-poly details. Keep the open entrance, gameplay layout and collision footprint.
- [x] Give each of the five existing shop upgrades distinct visible improvements without changing progression, save format or prices.
- [x] Automated upgrade visibility, collision, entrance and mesh-budget checks; production build passes.
- [x] Shop appearance approved by Product Owner (2027-01-02).
- [ ] Physical iPad navigation, all upgrade appearances and performance verification not explicitly confirmed.
- **Gate:** Shop appearance approved; detailed texture concept subsequently approved. Other areas remain deferred.

## Post-release joystick fix

- [x] Release movement when a drag approaches or leaves the screen edge, or when pointer/touch capture is interrupted. Preserve simultaneous camera touches and desktop inputs. Regression tests and production build pass.
- [x] iPhone joystick fix verified by Product Owner (2027-01-02).
- [ ] iPad controls regression check not explicitly confirmed.

## 9. Detailed pizza shop visuals (approved 2027-01-02)

- [x] Implement the cozy Italian pizzeria concept: illustrated pizza wallpaper inside only; red brick outside; consistent continuous 10×8 terracotta/ivory checkerboard; textured wood, tile, fabric, stone and metal; refined food trays, sign and menu; warm emissive details.
- [x] Preserve existing layout, collision footprint, controls, save format and all five individual visual upgrades. Reusable compact original textures are cached offline. Tests and build pass.
- [x] Detailed pizza shop visuals approved by Product Owner (2027-01-02); additional physical performance measurements not supplied.
- **Gate:** Approved; neighbourhood polish authorised. No gameplay expansion.

## 10. Neighbourhood visual polish (approved 2027-01-02)

- [x] Texture the existing eight colour-coded houses with siding, roof shingles, gables, shutters and windows on every side; enrich gardens and trees.
- [x] Improve existing roads, sidewalks and paths with asphalt, pavers, kerbs and painted crossings. Preserve world bounds, routes and every original collider; no gameplay changes.
- [x] Six compact offline textures, existing static mesh batching, automated geometry/texture checks and build passed. Approximate software previews assessed.
- [x] Neighbourhood visuals approved by Product Owner (2027-01-02); additional physical performance measurements not supplied.
- **Gate:** Lighting authorised. No gameplay expansion.

## 11. Lighting and shadows (approved 2027-01-02)

- [x] Warm daylight, cool sky fill and subtle distance haze. One filtered 1024px directional shadow map; selected buildings, trees, shop furniture, active character and vehicle cast shadows. Ground receives them; destination marker retains visibility.
- [x] Keep day progression, geometry, controls and saved progress unchanged. Automated shadow configuration, render-path, mesh/collider and gameplay checks plus production build pass.
- [x] Lighting visuals verified by Product Owner (2027-01-02); numerical iPad performance measurements not supplied.
- **Gate:** Character and vehicle graphics authorised. Minimum 30 FPS verification remains pending.

## 12. Character and vehicle visual polish (approved 2027-01-02)

- [x] Textured delivery uniform, original friendly face and pizza branding. Diamond-frame bicycles, rusty/sport/electric accents, wheel rims and treads; refined scooter and car with matching delivery boxes.
- [x] Batch rigid parts by material within animation pivots; retain existing colliders, wheel rotations, poses, controls, vehicle performance and progression. Six compact offline textures; 48 automated tests and build pass.
- [x] Character and vehicle visuals verified by Product Owner (2027-01-02); numerical iPad performance measurements not supplied.
- **Gate:** Interface polish authorised.

## 13. Interface visual polish (approved 2027-01-02)

- [x] Unified pizzeria palette and high-contrast HUD; progress bars for orders, pizza condition, daily objectives and achievements; prominent shop activities, visible upgrade costs, requirements and ownership, selected ingredients and delivery rewards.
- [x] Responsive menu layouts, safe-area spacing, touch targets of at least 44 px, sticky pizza actions and scrollable long menus. Preserve gameplay, controls, settings, saved data and all existing actions.
- [x] Automated UI event-flow, progression and settings checks; all 51 tests and production build pass.
- [x] Interface update verified by Product Owner (2027-01-02); numerical device performance measurements not supplied.
- **Gate:** Interface accepted; proceed to final release checks.

## 14. Final release checks — version 1.0 approved

- [x] All 52 automated tests pass, including 63 deliveries through day 21 with saves reloaded after deliveries, purchases and day transitions, all upgrades purchased and no duplicate delivery rewards.
- [x] Production build passes; all 78 files (1.92 MiB) precached; manifest, icon dimensions and all three texture budgets verified. Deployed interface loads; cloud browser lacks WebGL, so no live 3D performance check was possible there.
- [x] Product Owner approved release 1.0 following the final iPad acceptance checklist (2027-01-02). Individual offline installation results and numerical FPS measurements were not supplied; these were not independently verified.
- [x] Set package version to 1.0.0; preserve gameplay, dependencies, storage format and deployment settings.
- **Gate:** Release 1.0 accepted. Freeze approved scope; future features require Product Owner prioritisation.

## 15. Version 1.1 — A Living Neighbourhood (release approved)

- [x] Add six pedestrians and two dog walkers on predefined sidewalk loops, friendly blocky models, animated limbs/dogs/leashes and surprised reactions.
- [x] Swept encounters stop player movement; pedestrian drops pizza and reduces condition by 30 points and speed bonus to zero. Ground carton, destination/pickup marker, dismount and nearby pickup. Global 2-second immunity plus same-resident separation; no damage without pizza.
- [x] Dog approaches and eats dropped pizza with open-box animation and “DOG ATE THE PIZZA!” notice; return to shop and remake same recipe at no cost; new condition, no speed bonus; no duplicate rewards.
- [x] Add waiting customer with greeting/wave and received box, three animated birds and quiet bird/dog sound effects (existing mute option).
- [x] All 57 tests pass, including rendering paths, sidewalk route geometry, collision/pickup/replacement and existing progress regression. Production build passes; 1.0 save format unchanged.
- [x] Product Owner verified the iPad playtest and approved release 1.1 (2027-01-02). Individual offline checks and numerical FPS measurements were not supplied.
- [x] Set package version to 1.1.0; retain gameplay, dependencies, storage format and deployment settings.
- **Gate:** Release 1.1 accepted. No traffic, map expansion or further gameplay until Product Owner approval.

## 16. Upgrade testing utility (requested)

- [x] Separate test profile, day 20, all upgrade requirements met and purchase funds; purchase through normal shop interface. Visible test HUD, reset and return in Options. Normal save untouched.
- [x] Display the running package version in Options, including release-candidate suffix.
- [ ] Physical iPad check: enter test mode, buy upgrades, reload, reset, return to unchanged normal save.
- **Gate:** Verify utility before release 1.1.1.

## Future backlog (not MVP)

World expansion and side missions; character customisation; additional vehicles, ingredients and shop upgrades; progressive operating costs/inventory; optional employee automation. Prioritise from playtesting rather than designing or implementing now.

