# No Meter, No Mercy

An auto-rickshaw racing game set on a pass above Zermatt, with the real Matterhorn ahead. Runs in the browser with WebGL. No build step.

**Play:** https://rajarshichakraborti.github.io/no-meter-no-mercy/

## Modes

- **Alpine race:** 3.7 km against five rivals. Kick them, throw your chappal, grab LPG cylinders and mind the cows.
- **Reverse race:** the same idea, driven backwards, as they do in Sangli.
- **Auto fashion show:** paint and dress an auto, then walk it down a night runway in time with the music.

## Controls

| Key | Action |
|---|---|
| Arrows or A / D | Steer |
| Down | Brake |
| Space | Drift |
| Shift | LPG boost |
| Q / E | Kick left / right |
| F | Throw chappal |
| C, H, M, P, R | Camera, horn, mute, pause, restart |
| G | Frame-rate meter |

Gamepads and touch screens also work.

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly will not work, because browsers block file loading from disk.

## Credits and licences

- Terrain heights and aerial imagery: © swisstopo, via Alpine Atlas
- "Auto Rickshaw" 3D model by rSquare, CC BY 4.0, repainted and modified
- Trees, rocks, ground textures and sky: Poly Haven, CC0
- People, motion capture and cows: Microsoft Rocketbox, MIT License, © 2020 Microsoft
- three.js, MIT License

These assets keep their own licences. Music, sound, shaders and game code were made for this project with Claude.

## Public play statistics

**31 December 2026 (IST):** [Browsergame.si](https://browsergame.si/games/no-meter-no-mercy) displays **996 plays this week** and **6 votes**. These are directory counters, not verified unique players, completed games or first-party game analytics.

[Full game portfolio statistics](GAME-STATS.md).
