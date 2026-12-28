# Kumari Island — Last Light

An original single-player, third-person low-poly 3D battle royale for desktop and mobile browsers. No engine download, third-party assets, or package dependencies. WebGL uses the GPU when available; Canvas software 3D is a compatibility fallback, with lower performance and approximate occlusion.

## Play locally

Requires Node.js 20 or newer.

```sh
npm test
npm run dev
```

Open http://127.0.0.1:8080. The production build is created with `npm run build` (static `dist/` folder).

## Modes
- **Solo Royale:** One player and 15 AI opponents, shrinking storm, loot, cover, elimination feed and win/loss results.
- **Free Roam:** Explore the five districts without combat opponents or a storm.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | WASD / arrow keys | Left joystick |
| Aim | Mouse after clicking scene (drag if pointer lock unavailable) | Drag on scene |
| Shoot | Left mouse (hold) | Hold Fire |
| Jump | Space | Jump |
| Sprint | Shift | Run toggle |
| Pickup | E | Loot |
| Reload | R | Reload |
| Heal | H | Heal |
| Switch weapon | Q or 1/2 | Weapon |
| Pause | Esc or pause button | Pause button |

Settings include difficulty, aim assist, sensitivity, sound effects and rendering quality. Personal best and settings are saved locally.

## GitHub Pages deployment

The workflow at `.github/workflows/deploy.yml` runs the automated gameplay tests, builds the static site, and deploys the build artifact using GitHub Pages. In the repository, configure **Settings → Pages → Build and deployment → Source → GitHub Actions**. Push the source files to the default branch `main` or run the workflow manually from Actions.

Expected project site URL: https://ashin000.github.io/Open-world-game/ (only active after a successful Pages deployment).

## Tests and limitations

`npm test` checks spawn safety, deterministic map, movement, collision, line of sight, mechanics, zone damage, match resolution and four long bot simulations.
The game is a browser-based solo version: no online multiplayer, authoritative server, matchmaking, or native APK; the visuals are intentionally original procedural low-poly geometry. The Canvas fallback uses approximate painter ordering and may show overlap artifacts. Touch controls are best in landscape.
