# 1943: Modernized

A browser-based vertical-scrolling shoot-'em-up inspired by Capcom's classic **1942** and **1943** arcade games. Pilot your fighter through three stages of enemy waves, bomb ground targets, collect power-ups, and face the Yamato boss.

## Features

- **Three stages** with data-driven enemy wave scripts
- **Three enemy types**: standard, sine-wave, and shooter patterns
- **Boss fight** on the final stage (Yamato Encounter)
- **Power-ups**: weapon upgrades (single → double → spread) and energy restores
- **Ground targets** for bonus points (classic 1942 mechanic)
- **Roll dodge** with invincibility frames
- **Lives and continue** system
- **High score** persistence via localStorage
- **Audio**: SFX and background music with mute toggle
- **Visual polish**: explosions, screen shake, parallax scrolling
- **Mobile touch controls**: virtual joystick, fire, and roll buttons
- **Pause menu** (ESC)

## Controls

| Action | Keyboard |
|--------|----------|
| Move | Arrow keys or WASD |
| Fire | Space |
| Roll / Dodge | Shift |
| Pause | ESC |
| Mute | M |
| Continue (game over) | C |

On mobile: use the on-screen joystick and FIRE / ROLL buttons.

## Getting Started

### Development (recommended)

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Production build

```bash
npm run build
npm run preview
```

The built files are output to `dist/` and can be deployed to any static host (GitHub Pages, Netlify, etc.).

### Static fallback

You can also serve the project root with any HTTP server after building:

```bash
python3 -m http.server 8080
```

## Testing

```bash
npm test
```

Tests cover high score persistence, settings, game configuration, and wave/stage data validation.

## Project Structure

```
src/
  config/       Game tuning constants
  data/         Stage and wave definitions (JSON)
  entities/     Player, enemies, bullets, power-ups, boss
  systems/      Energy, collisions, spawning, stage management, effects
  scenes/       Phaser scenes (boot, preload, menu, game, UI)
  utils/        Asset generation, high scores, settings
public/
  assets/audio/ Procedurally generated sound effects and music
tests/          Vitest unit tests
```

## Deployment

CI/CD via GitHub Actions (`.github/workflows/ci.yml`):

- Runs tests and build on every push/PR to `main`
- Deploys `dist/` to GitHub Pages on push to `main`

Enable GitHub Pages in your repo settings (Source: GitHub Actions).

## Audio Credits

All audio is procedurally generated at build time (simple synthesized WAV files).

## License

MIT
