# AGENTS.md — Maine Trail Rules for Local AI (OpenCode)

Follow these project rules whenever working in `me1983jt/maine-trail`:

1. **HTML5 Offline Only**: Keep the game 100% self-contained vanilla HTML5/CSS/JS. No CDNs, no external fonts, no external scripts, no ads, no analytics, and no network calls. Opening `index.html` directly from disk (`file://`) must always work.
2. **Landscape-Only Fullscreen**: Design every screen and modal to fill a landscape viewport (`100vw x 100dvh`, `viewport-fit=cover`) cleanly with no wasted letterbox bars and large touch-friendly buttons. Keep the Fullscreen API + `screen.orientation.lock('landscape')` toggle working.
3. **Original Content Only**: All art, icons, text, names, landmarks, and audio must be 100% original. Never copy Oregon Trail names, text, music, or artwork.
4. **No Pushing Without Approval**: Never run `git push` or publish releases without Justin's explicit OK.
5. **Keep It Simple & Tested**: Before wrapping up changes, run a quick headless browser check to verify there are zero console or page errors.

6. **Art style**: Keep scene art original, low-resolution 1992 VGA-style pixel art (about 320x200, limited palette), scaled up crisply. Do not add hi-res painted downloads. No text inside images.
