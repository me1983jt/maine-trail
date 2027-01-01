# The Long Road North: Maine Trail (v4)

An offline, landscape-only, hand-painted, high-resolution post-apocalyptic East Coast trail survival game built in vanilla HTML5, CSS, and JavaScript.

## Play
Open `index.html` directly in any browser (desktop, tablet, or phone — works 100% offline via `file://`, no ads, no analytics, no CDN).

## What's New in v4
- **Eastern United States map**: Landmarks at their real locations, approximate I-95/US-1 and inland routes, dashed forks, blue river crossings, highlighted traveled route, and current position.
- **Two hunting styles**: Choose **Walk & Shoot** or **Classic '92 Crosshair** on the first hunt or in Options. The choice is saved on this device. In Classic '92, animals run across a wide scene at different depths; click with the mouse, or tap / drag and release on a touch screen, to shoot at the crosshair. Both styles share ammunition, timer, carry limit, and animals.
- **Regional scenery**: Southern palm marshes, mid-Atlantic bare hardwoods and ruins, and snowy Maine pines for highway travel and both hunting styles.

## Map data
The bundled offline map is derived from Natural Earth (https://www.naturalearthdata.com/), public-domain cartographic data: 1:10m Admin 1 - States, Provinces, and 1:50m Rivers + Lake Centerlines. No network connection is needed.

## Introduced in v3
- **2,000-Mile East Coast Route (Miami Ruins -> Fort Kent Safe Haven, ME)**: 22 landmarks across FL, GA, SC, VA, DC, MD, PA, NY, CT, MA, and ME with real approximate I-95/US-1 mileages (~4–4.5 month trek).
- **3 Route Forks**:
  1. **Savannah River**: Coastal Charleston Seawall (+20 mi, store & paved road) vs. Inland Pee Dee Swamps (shorter, rich hunting & salvage, swamp fever risk).
  2. **Philadelphia Rail Yard**: Direct NYC / Hudson Crossing (shorter, steep ferry & heavy river) vs. Newburgh Highlands Bypass (+45 mi, calmer narrows).
  3. **Portland Ruins**: Inland I-95 Augusta Dome (faster, snowdrifts) vs. Coastal US-1 Rockland Wharf (+35 mi, milder air & fairer barter).
- **Deluxe 5-Option River Crossings**: Depth, width, current, and ice readouts with Ford, Caulk & Float, Hire Ferry, Hire Local Guide, and Wait a Day.
- **Fuel Scavenging**: Regional salvage ratings (Rich / Fair / Poor / Barren) with a 1-day Scavenge Fuel action.
- **Walk-and-Aim Hunting & St. John River Rapids Finale**: Keyboard + touch D-pad/FIRE hunting using original Frozen Wasteland sprites, plus raft steering down the St. John River (or overland portage).
- **Persistent Tombstones & Top Ten High Scores**: Saved in `localStorage` across runs.
- **Painted Art Overhaul**: Replace all low-resolution VGA scene assets with original high-resolution painted artwork consistent with the Maine Frozen Wasteland visual style. Keep the olive-drab, dark-wood, brass, and parchment interface palette. Gameplay, route data, events, and offline operation remain unchanged during the art-only overhaul.

## Install on Linux Mint

```
curl -fsSL https://raw.githubusercontent.com/me1983jt/maine-trail/main/install-linux.sh | bash
```

Adds Maine Trail to Menu > Games and your Desktop. Run it again to update.
