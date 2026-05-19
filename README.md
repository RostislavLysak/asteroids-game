# Asteroids Game

🎮 Live Demo: https://asteroids-game-delta.vercel.app

A two-level space shooter built with HTML, JavaScript, and PixiJS as a frontend hiring test assignment.

## Tech Stack

| Tool                          | Version | Role                        |
| ----------------------------- | ------- | --------------------------- |
| [PixiJS](https://pixijs.com/) | ^8.18   | 2D rendering (WebGL/Canvas) |
| [Vite](https://vite.dev/)     | ^8.0    | Dev server and bundler      |
| JavaScript (ES modules)       | —       | Game logic                  |

---

## Getting Started

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default: `http://localhost:5173`).

### Other scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run build`   | Production build to `dist/`          |
| `npm run preview` | Preview the production build locally |

---

## Controls

| Key           | Action          |
| ------------- | --------------- |
| `Arrow Left`  | Move ship left  |
| `Arrow Right` | Move ship right |
| `Space`       | Fire a bullet   |

The ship cannot move vertically and cannot leave the screen horizontally.

---

## Game Flow

```
Start Screen
     |
     v
  Level 1  ──── All asteroids destroyed ──── "YOU WIN" (2 s) ──── Level 2
     |                                                                  |
  YOU LOSE                                                          YOU LOSE
  (bullets out                                                   (bullets out /
   or time up)                                                    time up /
                                                               hit by boss bullet)
                                                                       |
                                                               All 4 boss HP gone
                                                                       |
                                                                   YOU WIN
```

---

## Level 1 — Asteroid Field

### Rules

- **Canvas:** 1280 × 720 px
- **Asteroids:** 10, spawned off the top edge, drift downward with random speed and horizontal drift; they bounce off left/right walls and re-spawn from the top once they exit the bottom
- **Bullet limit:** 10 shots per game
- **Time limit:** 60 seconds (countdown displayed on screen)
- A bullet hitting an asteroid destroys **both**
- **Win condition:** destroy all 10 asteroids before running out of bullets or time
- **Lose conditions:**
  - All bullets fired and in-flight bullets gone, but asteroids remain
  - Timer reaches 0 with asteroids remaining

### Ship movement

The ship uses an **acceleration/deceleration** model — holding an arrow key accelerates it up to a maximum speed; releasing the key decelerates it to a stop. This gives a "floaty" feel rather than instant response.

### Bullets

Bullets are created as **PixiJS `Graphics` circles** (not external image files), as required by the spec. They travel straight upward at a fixed speed.

---

## Level 2 — Boss Fight

Triggered automatically 2 seconds after all asteroids are destroyed (a brief "YOU WIN" message is shown during the transition).

### Rules

- No asteroids — only one **Boss** enemy
- The player's bullet count and timer **reset** to 10 and 60 seconds
- **Win condition:** reduce Boss HP to 0
- **Lose conditions:**
  - A Boss bullet reaches the player's ship
  - All player bullets exhausted while Boss is alive
  - Timer reaches 0 while Boss is alive

### Boss behavior

| Property       | Value                                                             |
| -------------- | ----------------------------------------------------------------- |
| Hit points     | 4                                                                 |
| Movement       | Horizontal only, within screen bounds                             |
| Pattern        | Moves to a random X target, pauses 0.25–0.7 s, picks a new target |
| Shoot interval | Every 2 seconds, fires one bullet downward                        |

### HP bar

A health bar rendered with **PixiJS `Graphics`** is displayed above the Boss sprite. It shrinks proportionally with each hit.

### Bullet interactions

- **Player bullet hits Boss** → Boss loses 1 HP, bullet is destroyed
- **Boss bullet hits player bullet** → both are destroyed (mid-air cancel)
- **Boss bullet reaches the ship** → immediate game over (YOU LOSE)

---

## Project Structure

```
src/
  app.js                  # Entry point: PixiJS Application init, asset loading, game loop
  constants.js            # All tunable game constants
  utils.js                # hitTestArea (AABB), keyboard helper, misc utilities
  Loader.js               # Asset loader wrapper around PixiJS Assets API
  config/
    gameConfig.js         # Centralized numeric config (speeds, scales, positions…)
    assetsConfig.js       # Asset path definitions
  components/
    Ship.js               # Player ship Container (sprite + circular hitbox)
    Boss.js               # Boss Container (sprite + HP bar + hitbox)
    Bullet.js             # Shared bullet class — PIXI Graphics circle
    Asteroid.js           # Asteroid Container (sprite + hitbox, drift physics)
    HUD.js                # On-screen timer and bullet counter
    BulletCounter.js      # Bullet count display widget
    Timer.js              # Countdown timer display widget
    Popup.js              # Win/lose/start overlay
    Button.js             # Reusable interactive button
  assets/
    ship.png
    boss.png
    asteroid.png
    space.png
```

---

## Architecture Notes

### Game loop

`app.js` runs a single `app.ticker` callback. The current game state is stored as a function reference (`this._state`) which is called every frame with `deltaTime`. Switching states (e.g., entering a game-over screen) is done by reassigning `this._state`.

### Collision detection

Collisions use **axis-aligned bounding box (AABB)** intersection via `hitTestArea` in `utils.js`, which calls PixiJS's `getBounds()` on each object's hitbox Graphics node. Each entity (ship, asteroid, boss) has an invisible circular `Graphics` hitbox child that is scaled along with the parent Container.

### Object lifecycle

All game entities are added to `app.stage` and removed from it on destruction. Arrays (`_bullets`, `_bossBullets`, `_asteroids`) track live objects. On game reset (`_reset()`), all arrays are cleared and stage children removed.

### Keyboard

`utils.js` exports a `keyboard(keyCode, pressCallback, releaseCallback)` factory that attaches `keydown`/`keyup` listeners and returns a handler object with `isDown`, `isUp`, and an `unsubscribe()` method. Listeners are removed on every reset to prevent duplicates.

---

## Configuration

All gameplay values are in `src/config/gameConfig.js`:

```
scene.width / scene.height      Canvas dimensions (1280 × 720)
level[1|2].maxBullets           Bullets available per level (10)
level[1|2].duration             Time limit in seconds (60)
level[1].asteroidsCount         Number of asteroids (10)
ship.maxSpeed                   Maximum horizontal speed
ship.acceleration               Speed gained per frame while key held
ship.deceleration               Speed lost per frame when no key pressed
boss.hp                         Boss hit points (4)
boss.shootInterval              Seconds between boss shots (2)
boss.speed                      Boss horizontal movement speed
bullet / shipBullet / bossBullet  Radius and speed for each bullet type
levelTransition                 Seconds to display "YOU WIN" before level 2 (1.5)
```
