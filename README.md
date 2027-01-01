# North of Portland: Maine Trail

A post-apocalyptic Maine trail-survival game inspired by the classic 1992 trail-survival loop, built as a standalone offline HTML5/JavaScript game for landscape phones, tablets, and desktop browsers.

## Setting & Gameplay
Years after the grid collapse, your crew of five drives a scrap-built tracked diesel rig (**The Iron Sled**) 340 miles north from the **Portland Ruins** up the broken **I-95 / US-1 corridor** to the rumored safe haven of **Fort Kent** in Aroostook County.

- **5 Maine Professions** with starting **Chips**, unique trail perks, and score multipliers
- **11 Real Maine Landmarks**: Portland Ruins, Freeport Strip, Androscoggin Crossing (Brunswick), Augusta Dome, Kennebec Narrows (Waterville), Bangor Yard, Penobscot Ice (Lincoln), Medway Toll Ruins, Houlton Border Gate, Aroostook Crossing (Presque Isle), and Fort Kent Safe Haven
- **Deluxe-Style Landscape HUD**: Left/right icon columns (Map, Guide, Status, Rations, Buy/Trade, Talk, Rest, Pace, Hunt, Med/Fix), animated travel scene canvas, paginated Field Journal, scrolling Travel Log, and Conditions / Distance / Iron Sled readouts
- **Survival Systems**: Diesel fuel, rations, warm gear, rifle ammo, spare parts, med kits, Maine seasons (blizzards, mud season, blackflies, toxic fallout snow), illnesses, 4 iced river crossings, touch-friendly woods hunting minigame, random events, roadside tombstones, final score breakdown, and local save/continue

## How to Play (Offline)
1. Clone or unzip the game folder on your phone or Linux Mint PC.
2. Open `index.html` directly in Chrome, Firefox, or Brave — no internet, no server, and no install required.
3. Tap **Fullscreen** on the title screen or top bar to enter true landscape fullscreen (`Fullscreen API` + `screen.orientation.lock('landscape')` where supported).

## Local Development on Linux Mint
You can edit `index.html`, `style.css`, and `js/*.js` directly and reload the browser. Optional local web server:
```bash
cd ~/Projects/maine-trail
python3 -m http.server 8080
```
Then open `http://localhost:8080` in your browser.


## v2 additions
- Walk-and-aim hunt: move with the left stick, tap-to-move, or WASD. Aim in 8 directions with the right pad or arrow keys, then Fire. Shots travel and stop on trees, rocks, logs, and wrecks. Animals wander and flee. Ammo, a timer, and the 100 lb carry limit are kept.
- St. John rapids finale: after the Aroostook crossing at Presque Isle, the last leg to Fort Kent is a raft run on the St. John River. Fort Kent sits on the St. John, so that river is the natural last stretch rather than the Allagash, which lies west of this corridor. Before the run you can raft yourself, hire a river guide (70 Chips), or portage by the old road (fuel, food, and 4 days). Hits cost supplies and crew health. A clean self-steered run adds a score bonus.
- Scene art is original low-resolution 320x200 VGA-style pixel art, scaled up crisply. Landmark scenes appear in the journal when you arrive.
