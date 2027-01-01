/* North of Portland: Maine Trail — Original Game Data */
window.MAINE_DATA = {
  CURRENCY: "Chips",
  TOTAL_MILES: 340,

  PROFESSIONS: [
    {
      id: "lobsterman",
      name: "Casco Lobsterman",
      chips: 1400,
      multiplier: 1.0,
      perk: "Ice-Hardened: Lower risk on frozen river crossings and deep cold.",
      desc: "Saved brass harbor Chips from hauling traps off Peaks Island before the freeze. Best bankroll, steady hands on ice."
    },
    {
      id: "mechanic",
      name: "Mill Mechanic",
      chips: 1000,
      multiplier: 1.5,
      perk: "Wrench Wizard: 40% chance a breakdown is fixed without spending a Spare Part.",
      desc: "Kept paper-mill boilers and plow trucks alive in Rumford. Keeps the Iron Sled rolling when others stall."
    },
    {
      id: "medic",
      name: "Field Medic",
      chips: 900,
      multiplier: 1.8,
      perk: "Triage Hands: Crew heals faster on rest and resists fever & infection.",
      desc: "Ran a mobile clinic out of Lewiston after the grid fell. Knows how to stretch antibiotics and treat frostbite."
    },
    {
      id: "logger",
      name: "Backwoods Logger",
      chips: 850,
      multiplier: 2.0,
      perk: "Timber Tracker: +25% meat yield when hunting and better camp warmth.",
      desc: "Cut spruce from Millinocket to the Allagash. Reads snowdrifts, animal tracks, and rotten ice like a map."
    },
    {
      id: "scavenger",
      name: "Scrap Scavenger",
      chips: 600,
      multiplier: 2.5,
      perk: "Sharp Eye: Finds extra supplies in roadside wrecks. Highest score multiplier.",
      desc: "Starts lean on Chips, but spots hidden diesel drums and canned rations in places nobody else checks."
    }
  ],

  DEFAULT_NAMES: ["Caleb", "Maren", "Eli", "Ruth", "Owen"],

  START_MONTHS: [
    {
      id: 3,
      name: "March",
      label: "March — Deep Freeze",
      desc: "Rivers are locked in thick ice for easier crossings, but brutal blizzards and sub-zero nights burn fuel fast."
    },
    {
      id: 4,
      name: "April",
      label: "April — Mud Season",
      desc: "Thawing frost turns broken asphalt into axle-deep mud. Ice turns sketchy on the rivers, though temps rise."
    },
    {
      id: 5,
      name: "May",
      label: "May — Blackfly Thaw",
      desc: "Mildest travel weather and open hunting, but biting blackflies drain morale and swollen rivers run deep."
    },
    {
      id: 9,
      name: "September",
      label: "September — Early Frost",
      desc: "Crisp autumn roads and steady hunting before the northern snows slam shut in late October."
    },
    {
      id: 10,
      name: "October",
      label: "October — Racing Winter",
      desc: "Hard challenge. First freezes hit early, and every delay risks getting snowed in south of Aroostook."
    }
  ],

  STORE_ITEMS: [
    {
      id: "fuel",
      name: "Diesel Fuel",
      unit: "gal",
      pack: 10,
      basePrice: 28,
      maxQty: 250,
      desc: "Runs the Iron Sled. Burns ~3–6 gal/day depending on pace and cold."
    },
    {
      id: "food",
      name: "Rations & Dried Meat",
      unit: "lb",
      pack: 25,
      basePrice: 18,
      maxQty: 1200,
      desc: "Feeds your crew of 5. Pack 350–600 lbs plus hunt along the way."
    },
    {
      id: "gear",
      name: "Thermal Winter Gear",
      unit: "set",
      pack: 1,
      basePrice: 45,
      maxQty: 12,
      desc: "Insulated parkas & boots. Aim for at least 1 set per crew member."
    },
    {
      id: "ammo",
      name: "Rifle Shells",
      unit: "shells",
      pack: 10,
      basePrice: 16,
      maxQty: 200,
      desc: "Used for hunting game in the woods and fending off raiders."
    },
    {
      id: "parts",
      name: "Rig Spare Parts",
      unit: "kit",
      pack: 1,
      basePrice: 65,
      maxQty: 10,
      desc: "Axle pins, track belts, and glow-plug kits to fix breakdowns."
    },
    {
      id: "meds",
      name: "Field Med Kits",
      unit: "kit",
      pack: 1,
      basePrice: 55,
      maxQty: 10,
      desc: "Antiseptic, splints, and rad-tablets to cure illness and frostbite."
    }
  ],

  PACES: [
    { id: "steady", name: "Steady", short: "Steady", minMi: 12, maxMi: 16, fuelMult: 1.0, wear: 1, desc: "12–16 mi/day. Easy on fuel, treads, and crew." },
    { id: "hard", name: "Hard Push", short: "Hard", minMi: 18, maxMi: 23, fuelMult: 1.35, wear: 2, desc: "18–23 mi/day. Faster north, heavier diesel burn and wear." },
    { id: "grueling", name: "Grueling", short: "Gruel", minMi: 24, maxMi: 30, fuelMult: 1.75, wear: 4, desc: "24–30 mi/day. Punishes the Iron Sled and drains crew health." }
  ],

  RATIONS: [
    { id: "filling", name: "Filling", short: "Fill", lbPerPerson: 3, healthDelta: 3, desc: "3 lb/person/day. Keeps spirits high and wards off sickness." },
    { id: "meager", name: "Meager", short: "Meag", lbPerPerson: 2, healthDelta: 0, desc: "2 lb/person/day. Stretches food with slight fatigue." },
    { id: "bare", name: "Bare Bones", short: "Bare", lbPerPerson: 1, healthDelta: -4, desc: "1 lb/person/day. Emergency rationing. Health drops fast." }
  ],

  LANDMARKS: [
    {
      id: "portland",
      name: "Portland Ruins",
      shortName: "Portland",
      mile: 0,
      type: "outpost",
      priceMult: 1.0,
      blurb: "Shattered brick wharves along Casco Bay. The Casco Outpost quartermaster trades diesel and canned goods to northbound caravans before the I-295 ramp.",
      settlers: [
        { name: "Dockmaster Hal", text: "Stock at least 60 gallons of diesel and 400 pounds of rations before rolling north. Prices climb every fifty miles past Augusta." },
        { name: "Sera the Welder", text: "Don't skimp on winter gear. One bad frostbite night north of Bangor will drop a healthy crew member in three days." },
        { name: "Old Man Pike", text: "Word on the shortwave says Fort Kent's hydro turbines still spin on the St. John River. Keep your treads tight and head straight up the 95." }
      ]
    },
    {
      id: "freeport",
      name: "Freeport Strip",
      shortName: "Freeport",
      mile: 18,
      type: "landmark",
      priceMult: 1.05,
      blurb: "Hollowed-out brick outlet shells and a towering rusted boot statue half-buried in drifts. Scavengers camp inside the concrete parking deck.",
      settlers: [
        { name: "Tessa (Scavenger)", text: "The Androscoggin ice just ten miles ahead is tricky. If it's under six inches thick, pay the barge crew or wait a cold night." },
        { name: "Gordy", text: "Picked clean down here, mostly, though deer still bed down in the pine lots behind the old highway." }
      ]
    },
    {
      id: "brunswick",
      name: "Androscoggin Crossing",
      shortName: "Brunswick",
      mile: 28,
      type: "river",
      riverName: "Androscoggin River",
      baseDepth: 5.5,
      baseWidth: 260,
      ferryCost: 45,
      blurb: "The old Brunswick bridge sagged into the black current years back. Caravans either test the winter ice shelf or hire the cable-barge crew.",
      settlers: [
        { name: "Barge Boss Ray", text: "My steel pontoon pulls across on a hand-winched cable. Forty-five Chips gets your Iron Sled across dry. Beats fishing your axle out of the silt." },
        { name: "Nora", text: "If the temperature stays below 20 degrees, the ice shelf locks solid enough for a heavy rig." }
      ]
    },
    {
      id: "augusta",
      name: "Augusta Dome",
      shortName: "Augusta",
      mile: 58,
      type: "outpost",
      priceMult: 1.15,
      blurb: "The tarnished copper dome of the old State House overlooks a barter bazaar built inside concrete Jersey barriers. Reliable diesel and med kits.",
      settlers: [
        { name: "Quartermaster Vance", text: "Kennebec Narrows is twenty miles north. Mud season hits hard through Waterville, so carry at least two Spare Part kits." },
        { name: "Doc Lin", text: "Watch for toxic gray snow after high winds. If someone catches rad sickness, rest a day and pop a Med Kit right away." }
      ]
    },
    {
      id: "waterville",
      name: "Kennebec Narrows",
      shortName: "Waterville",
      mile: 78,
      type: "river",
      riverName: "Kennebec River",
      baseDepth: 6.8,
      baseWidth: 310,
      ferryCost: 60,
      blurb: "Collapsed mill walls line the icy rapids of the Kennebec. Rusted boxcars form a makeshift windbreak on the south bank.",
      settlers: [
        { name: "Ferryman Jules", text: "Kennebec current bites hard under the ice. Ford it only if the water drops below three feet—otherwise pay the barge or trust thick ice." }
      ]
    },
    {
      id: "bangor",
      name: "Bangor Yard",
      shortName: "Bangor",
      mile: 130,
      type: "outpost",
      priceMult: 1.3,
      blurb: "A fortified rail yard ringed by welded locomotive hulls. The last big hub before the deep northern timberlands and Katahdin's shadow.",
      settlers: [
        { name: "Foreman Briggs", text: "From here to Houlton is long, cold spruce country. Raiders run snowmobiles along the Medway exit—keep shells loaded." },
        { name: "Maddie", text: "Moose herds drift down toward the old highway clearing when the deep snows hit. One bull moose can feed five folks for weeks." }
      ]
    },
    {
      id: "lincoln",
      name: "Penobscot Ice",
      shortName: "Lincoln",
      mile: 178,
      type: "river",
      riverName: "Penobscot River",
      baseDepth: 7.4,
      baseWidth: 380,
      ferryCost: 75,
      blurb: "Wide dark channel slicing through white birch ridges. Smoke curls from a corrugated-iron watchtower guarding the ice road.",
      settlers: [
        { name: "Watchman Dale", text: "Penobscot's wide and mean. Don't push a busted rig across thin ice—rest and let the night freeze tighten the crust." }
      ]
    },
    {
      id: "medway",
      name: "Medway Toll Ruins",
      shortName: "Medway",
      mile: 205,
      type: "landmark",
      priceMult: 1.4,
      blurb: "Shattered concrete highway piers beneath the looming white massif of Katahdin. Wind howls off the mountain and scours the asphalt clean.",
      settlers: [
        { name: "Ranger Cole", text: "Katahdin makes its own weather. If you see a white wall rolling down the ridge, camp early and burn a little extra heat." },
        { name: "Becky", text: "Fifty miles to Houlton's border gate. Keep your pace steady—grueling pushes snap axles on the frost heaves here." }
      ]
    },
    {
      id: "houlton",
      name: "Houlton Border Gate",
      shortName: "Houlton",
      mile: 255,
      type: "outpost",
      priceMult: 1.5,
      blurb: "The old customs plaza converted into a walled trading fortress. Last reliable chance to top off diesel, med kits, and shells before Presque Isle.",
      settlers: [
        { name: "Trader Bea", text: "Prices are steep up here, I know, but there's no gas station between here and Fort Kent. Top off your tank." },
        { name: "Scout Henri", text: "Fort Kent's beacon is real—we heard their weather broadcast last Tuesday. Only eighty-five miles left!" }
      ]
    },
    {
      id: "presque_isle",
      name: "Aroostook Crossing",
      shortName: "Presque Isle",
      mile: 298,
      type: "river",
      riverName: "Aroostook River",
      baseDepth: 6.2,
      baseWidth: 290,
      ferryCost: 85,
      blurb: "Sunken potato-house bunkers dot the snow plains around the Aroostook River. One final crossing stands between your crew and the St. John Valley.",
      settlers: [
        { name: "Bunker Chief Anne", text: "Get across the Aroostook and it's a forty-two mile sprint north to Fort Kent. Don't give up now." }
      ]
    },
    {
      id: "fort_kent",
      name: "Fort Kent Safe Haven",
      shortName: "Fort Kent",
      mile: 340,
      type: "goal",
      priceMult: 1.0,
      blurb: "Warm sodium lamps glow above timber palisades along the St. John River. Hydro turbines hum, greenhouses steam in the snow, and the gate swings open.",
      settlers: []
    }
  ],

  WEATHER_TYPES: [
    { id: "clear", name: "Clear Frost", speedMod: 1.05, fuelMod: 1.0, coldMod: 0 },
    { id: "overcast", name: "Gray Overcast", speedMod: 1.0, fuelMod: 1.0, coldMod: -2 },
    { id: "snow", name: "Heavy Snow", speedMod: 0.78, fuelMod: 1.2, coldMod: -6 },
    { id: "blizzard", name: "Whiteout Blizzard", speedMod: 0.45, fuelMod: 1.5, coldMod: -16 },
    { id: "mud", name: "Mud Season", speedMod: 0.68, fuelMod: 1.3, coldMod: 6 },
    { id: "blackflies", name: "Blackfly Swarm", speedMod: 0.9, fuelMod: 1.0, coldMod: 12 },
    { id: "toxic", name: "Toxic Fallout Snow", speedMod: 0.72, fuelMod: 1.2, coldMod: -8 }
  ],

  ILLNESSES: [
    { id: "frostbite", name: "Frostbite", severity: 2 },
    { id: "fever", name: "Trench Fever", severity: 2 },
    { id: "rad", name: "Rad Sickness", severity: 3 },
    { id: "infection", name: "Wound Infection", severity: 2 },
    { id: "hypothermia", name: "Hypothermia", severity: 3 }
  ],

  GUIDE_PAGES: [
    {
      title: "1. THE NORTHERN RUN",
      body: "Your goal is to drive the Iron Sled 340 miles north from the Portland Ruins to the powered sanctuary of Fort Kent in Aroostook County. Balance Diesel Fuel, Food, Warm Gear, Ammo, Spare Parts, and Med Kits. Tap Continue to roll day by day, or Pause anytime to manage your caravan."
    },
    {
      title: "2. RIG & SUPPLIES",
      body: "The Iron Sled burns 3 to 7 gallons of diesel each travel day depending on Pace and Weather. If you run out of fuel, your crew must push and siphon at a crawl (3–5 mi/day) while burning heavy energy. Keep at least 1 Thermal Winter Gear set per survivor to avoid frostbite."
    },
    {
      title: "3. PACE, RATIONS & HEALTH",
      body: "Steady pace saves diesel and treads; Grueling pace covers huge miles but wears down crew health and risks breakdowns. Filling rations heal your crew over time. If someone catches Frostbite, Trench Fever, or Rad Sickness, tap Med/Fix to use a Med Kit or Rest at camp."
    },
    {
      title: "4. ICED RIVER CROSSINGS",
      body: "Four major Maine rivers block the corridor: Androscoggin, Kennebec, Penobscot, and Aroostook. Check Ice Thickness and Water Depth before choosing: Cross the Ice (safe if thick), Ford the Shallows (safe if shallow), Hire the Ice-Barge Ferry (guaranteed safe for Chips), or Wait a Day for conditions to shift."
    },
    {
      title: "5. HUNTING & TRADING",
      body: "Tap Hunt to walk the snowy woods. Use the left stick, tap the ground, or WASD to walk. Aim with the right pad or arrow keys, then Fire. Shots travel and stop on trees, rocks, logs, and wrecks. Animals wander and flee. You can haul back up to 100 lb of meat. At Outposts (Portland, Augusta, Bangor, Houlton), open Buy/Trade to restock—or watch for roadside trade offers between landmarks."
    },
    {
      title: "6. ST. JOHN RAPIDS",
      body: "After the Aroostook crossing at Presque Isle, the last leg to Fort Kent is a run down the St. John River. You can raft the rapids yourself, pay a river guide to steer, or portage the Iron Sled by the old road for fuel, food, and days. Rocks, ice floes, wrecks, and whirlpools can cost supplies and crew health. A clean raft run earns a score bonus."
    }
  ]
};
