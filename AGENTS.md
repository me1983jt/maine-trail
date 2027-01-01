# AGENTS.md — The Long Road North: Maine Trail

- **Repo**: `me1983jt/maine-trail` (local: `/workspace/maine-trail`)
- **Stack**: 100% offline vanilla HTML5 / CSS3 / JS (`index.html`, `style.css`, `js/data.js`, `js/art.js`, `js/minigames.js`, `js/game.js`). Must open cleanly via `file://` with zero external requests.
- **Layout**: Landscape-only fullscreen (`100vw x 100dvh`, `viewport-fit=cover`, touch-friendly controls).
- **Art policy**: 100% original 1992 VGA low-res PNGs (~320x200 quantized) + Justin's original 32-bit RGBA PNG packs from `/workspace/frozen-wasteland-sync/assets/art-32bit/`. Never use anything decoded from Fallout 2 `.dat`/FRM files or `color.pal`.
- **Verification**: Run `python3 /workspace/maine-trail-shots/test_v3.py` with Playwright + `/usr/bin/google-chrome` to verify 0 JS errors and full playthroughs across multiple start months.
