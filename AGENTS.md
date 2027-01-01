# AGENTS.md — The Long Road North: Maine Trail

- **Repo**: `me1983jt/maine-trail` (local: `/workspace/maine-trail`)
- **Stack**: 100% offline vanilla HTML5 / CSS3 / JS (`index.html`, `style.css`, `js/data.js`, `js/art.js`, `js/minigames.js`, `js/game.js`). Must open cleanly via `file://` with zero external requests.
- **Layout**: Landscape-only fullscreen (`100vw x 100dvh`, `viewport-fit=cover`, touch-friendly controls).
- **Art policy**: 100% original 1992 VGA low-res PNGs (~320x200 quantized) + Justin's original 32-bit RGBA PNG packs from `/workspace/frozen-wasteland-sync/assets/art-32bit/`. Never use anything decoded from Fallout 2 `.dat`/FRM files or `color.pal`.
- **Verification**: Run test_v4.py and test_v4_full.py from /workspace/maine-trail-shots/ with Playwright and /usr/bin/google-chrome.
- **Map data**: Bundled map image derived from public-domain Natural Earth data; keep it offline.

## Shared notes with RPG Bot
Read and update `AI-NOTES.md` at the start of every session. It is the mailbox between Justin's local AI and RPG Bot.
