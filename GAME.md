# Pizza Tycoon — game design

## Vision

A single-player, touch-first 3D pizza business game for a seven-year-old, playable on iPad. Start with a modest pizza shop, basic ingredients and a rusty bicycle. Earn coins by preparing and delivering pizzas; grow the business through upgrades, new activities and eventually optional staff automation.

Original, playful, blocky low-poly 3D art inspired by the general aesthetic of Roblox-style tycoon games, without copying existing game assets or designs. Prioritise intuitive controls, visual instructions, short play sessions, forgiving mistakes and quick feedback. No advertising, real-money purchases, tracking or manipulative reward systems.

## Approved gameplay

- **Core loop:** Receive an order → select ingredients → bake → deliver → earn coins → buy upgrades → repeat.
- **World:** Persistent, freely explorable 3D neighbourhood. The player can enter the shop, walk, run, mount and dismount vehicles. Expand the world through progression.
- **Interfaces:** One continuous world with dedicated interfaces for orders, cooking, management and upgrades. Fixed isometric shop-management view, close-up preparation view and third-person delivery view.
- **Controls:** Left-thumb virtual joystick; right-thumb drag rotates the camera. Options can invert horizontal and vertical rotation independently. Pinch or scroll to zoom between third-person and first-person views. Camera-relative movement. Joystick displacement controls movement speed; releasing it brakes the vehicle. Vehicle-specific maximum speed, acceleration, braking and turning speed.
- **Pizza:** Customers specify dough, sauce and toppings, shown by ingredient icons. Tap to select ingredients, correct mistakes before baking, then press Bake.
- **Delivery:** Navigate freely to a marked destination. Collisions affect pizza condition. Guaranteed base reward plus speed and condition bonuses; no delivery timeout or complete failure.
- **Economy:** One currency (coins). Standard upgrades unlock on day milestones; premium upgrades unlock by completing achievements. Once unlocked, upgrades can be purchased in any order, without mandatory intermediate purchases.
- **Day cycle:** Morning opens the shop, daytime consists of orders and deliveries, evening summarises results and available upgrades, then progress is saved and the next day begins. Complete at least three orders before closing; additional orders are optional.
- **Management:** Initially no operating costs or stock management. Introduce greater depth later.
- **Automation:** Eventually allow optional employees to manage orders, prepare pizzas and deliver; manual activities remain available and rewarding.
- **Save:** Local single-player progress; no accounts or multiplayer.

## MVP (approved scope)

| Area | Requirements |
| --- | --- |
| World | One small neighbourhood, one pizza shop, three customer destinations |
| Character | One predefined playable character, walking and running, joystick and camera controls, mounting and dismounting |
| Pizza | Two dough types, one sauce, three toppings, one customer order at a time |
| Delivery | Rusty bicycle, one upgraded bicycle, destination indicator, collision detection, speed and condition rewards |
| Progression | Coin balance, three orders required per day, day counter, one milestone-based upgrade, one achievement-based premium upgrade, local saved progress |

Prototype geometry is replaced in the release candidate with original blocky low-poly models, character/wheel animation, an animated destination marker, and optional short sound effects. Gameplay rules remain unchanged.

## Approved expansion — after core gameplay playtest

Target: 4 doughs, 10 toppings, 3 sauces, 5 vehicles, 8 customer destinations within the existing neighbourhood, 5 purchasable shop upgrades, 10 permanent achievements. Standard ingredients/customers unlock automatically by day; premium ingredients, vehicles and shop upgrades unlock via achievements and coins. Standard purchasable upgrades unlock by day. No inventory or recurring costs.

- Days 1–3: assigned order. From day 4: three selectable orders, one active; more complex/longer routes pay more.
- Days 1–5: 1–2 toppings (day 1 retains the original two-topping recipe); days 6–10: up to 3 with counter upgrade; day 11 onward: 2–4.
- Shop upgrades visibly improve the shop and increase earnings or unlock more complex recipes.
- Permanent achievements: minor coin rewards; major premium purchase unlocks. One reward per achievement.
- From day 3: one randomly selected (day-seeded, stable on reload) optional daily objective; one coin reward, no penalty or progression restriction if missed.
- Three deliveries minimum per day. Day 20 celebrates an established business and grants a decoration; play continues indefinitely. Target 3–5 hours to day 20; tune through playtesting, not waiting timers.
- Initial content: sports bicycle day 2, electric bicycle day 4, scooter day 8, premium delivery car after 30 deliveries. Premium sourdough after 15 correct completed orders, olives after 10 perfect deliveries; golden sign after 3 perfect deliveries. Specific costs and thresholds remain configurable.
- Preserve existing saved progress; new achievement statistics unavailable in old saves begin tracking from migration.

## Deferred features

Additional neighbourhoods, side missions, collectibles, interactive locations, clothing and accessories, content beyond the approved expansion, deeper business management and optional employee automation.

Multiplayer is explicitly out of scope, not a planned extension.

## Content to decide and balance during implementation

Exact recipes, order generation, map layout, reward formula, upgrade prices/effects, milestone days, achievement objectives, destination interaction, walking/running controls and camera tuning. Use small configurable values and playtest on iPad. Keep the approved progression and expansion scope.
