# Pizza Tycoon — implementation backlog

No application code has been implemented. Complete the milestones in order. All tasks require scope approval before implementation; refine acceptance criteria only as needed. Keep placeholder art until gameplay has been validated.

## 1. Project foundation

- [ ] Initialise a new GitHub repository; add specifications, ignore rules and npm project.
- [ ] Install Babylon.js, Vite and Vitest; create minimal scene and test/build scripts.
- [ ] Configure GitHub Pages deployment.
- **Gate:** Local test/build pass; deployed basic scene renders on the target iPad.

## 2. World and character

- [ ] Create a placeholder neighbourhood, shop and three customer destinations with collision geometry.
- [ ] Introduce one playable blocky character, walking and running.
- [ ] Implement left virtual joystick, right drag camera, camera-relative movement, desktop controls and collision handling.
- **Gate:** Player freely explores the neighbourhood, enters/exits shop and navigates reliably using touch; camera and movement work together; acceptable iPad frame rate.

## 3. Vehicle gameplay

- [ ] Create rusty bicycle and mount/dismount interactions.
- [ ] Implement camera-relative movement, configurable maximum speed, acceleration, braking and turning speed, and vehicle collisions.
- **Gate:** Bicycle can be mounted, ridden and dismounted; release brakes; movement and camera feel responsive on iPad. Playtest with the child before continuing.

## 4. Core gameplay loop

- [ ] Introduce contextual shop management (isometric), pizza preparation (close-up), and order interfaces within the world.
- [ ] Implement one active customer order, two doughs, one sauce, three toppings, ingredient-icon matching and baking.
- [ ] Implement delivery destination indicator, timer, pizza condition and completion.
- [ ] Calculate guaranteed base reward, speed bonus and condition bonus; prevent duplicate rewards.
- **Gate:** Receive, prepare, bake and deliver a correct pizza; rewards respond to driving performance, with no timed failure. Child can complete the loop on iPad.

## 5. Tycoon progression — feature-complete MVP

- [ ] Implement coin balance and day cycle; require three completed orders to close; allow additional orders.
- [ ] Implement day-based standard unlocks and achievement-based premium unlocks (one of each).
- [ ] Introduce one upgraded bicycle and upgrade purchasing/selection; configure initial costs, effects and objectives.
- [ ] Implement automatic local save/load for one slot and interruption behaviour.
- **Gate:** Complete approved MVP; demonstrate both unlock paths, purchasing, improved vehicle performance, day transitions and progress restored after reload. Automated tests cover rule boundaries and duplicate-reward prevention.

## 6. Visual polish and release — after MVP validation

- [ ] Replace placeholders with consistent original blocky low-poly assets.
- [ ] Add character/vehicle animations, original sound and polished touch interfaces.
- [ ] Add PWA manifest and offline caching; test installation and offline launch.
- [ ] Final iPad performance, controls, regression and playtesting pass.
- **Gate:** Deploy authorised release; playable from iPad Home Screen with saved progress and offline support after installation.

## Future backlog (not MVP)

World expansion and side missions; character customisation; additional vehicles, ingredients and shop upgrades; progressive operating costs/inventory; optional employee automation. Prioritise from playtesting rather than designing or implementing now.
