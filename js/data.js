/* The Long Road North: Maine Trail (v3) — 2,000-Mile East Coast Route, 3 Forks, Original Settlers */
window.MAINE_DATA = {
  // Natural Earth 10m boundaries, baked offline into assets/map-east-v4.png.
  region: function (lat) {
    if (lat < 36) return "south";
    if (lat < 43) return "mid";
    return "north";
  },
  MAP_STATES: {"MI":[0.27658,0.13384],"OH":[0.33019,0.32791],"PA":[0.4787,0.29463],"NY":[0.52709,0.22186],"VT":[0.62534,0.18284],"NH":[0.66245,0.17448],"ME":[0.73293,0.12383],"AL":[0.2107,0.64974],"FL":[0.3607,0.83687],"GA":[0.31382,0.6456],"SC":[0.39391,0.60656],"NC":[0.39824,0.54001],"VA":[0.45642,0.42555],"MD":[0.50774,0.39088],"NJ":[0.57796,0.3364],"MA":[0.64607,0.25161],"KY":[0.26983,0.43282],"TN":[0.22229,0.51481],"WV":[0.40201,0.38693],"IN":[0.22716,0.31927]},
  CURRENCY: "Chips",
  TOTAL_MILES: 2000,

  ROUTES: {
    miami: { id: "miami", name: "Miami Ruins, FL", startId: "miami", totalMiles: 2000, estMinutes: 30 }
  },

  PROFESSIONS: [
    { id: "mechanic", name: "Diesel Mechanic", chips: 1150, scoreMult: 1.0,  perk: "Big chip bank, +35% rig repair, fewer breakdowns.",       repairBonus: 0.35, healBonus: 0,    huntBonus: 0,    riverBonus: 0,   foodMult: 1.0,  speedMult: 1.0  },
    { id: "hauler",   name: "Freight Hauler",  chips: 1050, scoreMult: 1.15, perk: "+12% daily road speed and +300 lb food cap.",             repairBonus: 0.10, healBonus: 0,    huntBonus: 0,    riverBonus: 0,   foodMult: 1.0,  speedMult: 1.12, extraFoodCap: 300 },
    { id: "medic",    name: "Field Medic",     chips: 900,  scoreMult: 1.4,  perk: "-35% illness risk and +40% rest & medkit healing.",       repairBonus: 0,    healBonus: 0.40, huntBonus: 0,    riverBonus: 0,   foodMult: 1.0,  speedMult: 1.0  },
    { id: "pilot",    name: "River Pilot",     chips: 820,  scoreMult: 1.55, perk: "Halves river crossing mishaps and -25% ferry fees.",      repairBonus: 0,    healBonus: 0,    huntBonus: 0,    riverBonus: 0.5, foodMult: 1.0,  speedMult: 1.0  },
    { id: "trapper",  name: "Woods Trapper",   chips: 720,  scoreMult: 1.85, perk: "+30% hunt meat and +25% diesel salvage.",                 repairBonus: 0,    healBonus: 0,    huntBonus: 0.30, riverBonus: 0,   foodMult: 1.0,  speedMult: 1.0  },
    { id: "teacher",  name: "Old-World Teacher",chips: 680, scoreMult: 2.0,  perk: "+25% camp rest recovery and friendlier barter trades.",   repairBonus: 0,    healBonus: 0.25, huntBonus: 0,    riverBonus: 0,   foodMult: 1.0,  speedMult: 1.0  },
    { id: "farmer",   name: "Homestead Farmer",chips: 620,  scoreMult: 2.15, perk: "-15% crew food burn and starts with 120 lb bonus food.",  repairBonus: 0,    healBonus: 0.10, huntBonus: 0.10, riverBonus: 0,   foodMult: 0.85, speedMult: 1.0,  bonusFood: 120 },
    { id: "scrapper", name: "I-95 Scrapper",   chips: 500,  scoreMult: 2.6,  perk: "Hardest start, highest multiplier (2.6x), +15% fix/hunt.",repairBonus: 0.15, healBonus: 0,    huntBonus: 0.15, riverBonus: 0,   foodMult: 1.0,  speedMult: 1.0  }
  ],

  DEFAULT_NAMES: ["Caleb", "Maren", "Eli", "Ruth", "Owen", "Nora", "Jude", "Tessa", "Gabe", "Iris"],

  START_MONTHS: [
    { id: 3, name: "March",  scoreMult: 1.0,  note: "Mild Florida roads; reaches Maine in summer. (1.0x)" },
    { id: 4, name: "April",  scoreMult: 1.05, note: "Balanced spring start; early autumn in Maine. (1.05x)" },
    { id: 5, name: "May",    scoreMult: 1.15, note: "Hot southern coast; crisp autumn in Aroostook. (1.15x)" },
    { id: 6, name: "June",   scoreMult: 1.25, note: "Hurricane squalls south; early snows north. (1.25x)" },
    { id: 7, name: "July",   scoreMult: 1.4,  note: "Scorching swamps south; November blizzards north. (1.4x)" },
    { id: 8, name: "August", scoreMult: 1.65, note: "Brutal late start: December deep-freeze in Maine! (1.65x)" }
  ],

  STORE_ITEMS: [
    { id: "food",    name: "Rations (lb)",       unit: "lb",   step: 25, basePrice: 0.24, maxCap: 1200, desc: "Dried beans, jerky, canned oats. Cap: 1,200 lb (Hauler 1,500)." },
    { id: "fuel",    name: "Diesel Fuel (gal)",  unit: "gal",  step: 5,  basePrice: 3.6,  maxCap: 180,  desc: "Powers the Iron Sled plow rig. Cap: 180 gal." },
    { id: "ammo",    name: "Rifle Ammo (rds)",   unit: "rds",  step: 10, basePrice: 1.2,  maxCap: 160,  desc: "Used in both hunting styles. Cap: 160 rds." },
    { id: "coats",   name: "Winter Gear (sets)", unit: "sets", step: 1,  basePrice: 24,   maxCap: 20,   desc: "1 set per crew member shields against frostbite. Cap: 20." },
    { id: "medkits", name: "Medkits",            unit: "kits", step: 1,  basePrice: 26,   maxCap: 12,   desc: "Treats serious illnesses and injuries. Cap: 12." },
    { id: "tires",   name: "Spare Tires",        unit: "ea",   step: 1,  basePrice: 32,   maxCap: 6,    desc: "Replaces blown tires on ruined interstate. Cap: 6." },
    { id: "axles",   name: "Spare Axles",        unit: "ea",   step: 1,  basePrice: 38,   maxCap: 5,    desc: "Critical when a frost heave snaps an axle. Cap: 5." },
    { id: "belts",   name: "Drive Belts",        unit: "ea",   step: 1,  basePrice: 24,   maxCap: 6,    desc: "Keeps alternator and cooling fan turning. Cap: 6." }
  ],

  PACES: [
    { id: "cautious", name: "Cautious", short: "Caut", milesMin: 11, milesMax: 14, fuelMult: 0.85, healthDelta: 1,  breakChance: 0.025, desc: "Easy on tires and crew, stretches diesel." },
    { id: "steady",   name: "Steady",   short: "Stdy", milesMin: 16, milesMax: 20, fuelMult: 1.0,  healthDelta: 0,  breakChance: 0.055, desc: "Reliable 16-20 mi/day pace up the coast." },
    { id: "grueling", name: "Grueling", short: "Grul", milesMin: 22, milesMax: 27, fuelMult: 1.3,  healthDelta: -3, breakChance: 0.10,  desc: "Pushes hard to beat winter; wears down crew & rig." }
  ],

  RATIONS: [
    { id: "filling", name: "Filling",   short: "Fill", lbPerPerson: 1.8, healthDelta: 2,  desc: "Full hot meals. Keeps morale and recovery high." },
    { id: "meager",  name: "Meager",    short: "Meag", lbPerPerson: 1.3, healthDelta: -1, desc: "Stretches food stores; crew stays lean." },
    { id: "bare",    name: "Bare Bones",short: "Bare", lbPerPerson: 0.8, healthDelta: -4, desc: "Emergency rations only; weakens immunity." }
  ],

  SALVAGE_RATES: {
    Rich:   { min: 14, max: 24, desc: "Abandoned depots & tanker wrecks everywhere." },
    Fair:   { min: 8,  max: 16, desc: "Scattered farm tanks and highway wrecks." },
    Poor:   { min: 4,  max: 10, desc: "Picked over by earlier northbound caravans." },
    Barren: { min: 1,  max: 5,  desc: "Frozen pine wastes; almost no salvageable fuel." }
  },

  LANDMARKS: [
    {
      id: "miami", name: "Miami Ruins", shortName: "Miami", state: "FL", mile: 0, lat: 25.8,
      mapX: 0.40504, mapY: 0.9327, lon: -80.1918, type: "start", bg: "lm-miami.png", salvage: "Rich",
      priceMult: 1.0, store: true, nextId: "jacksonville",
      desc: "Salt-crusted causeways and half-sunk palms mark Mile 0 of I-95. Word on shortwave says Fort Kent in far northern Maine still has working hydro-power and clean spring water.",
      talk: [
        { name: "Hector", role: "Causeway Mechanic", lines: "Stock extra tires and at least 40 gallons of diesel before you roll. North of Savannah, chips buy less every hundred miles." },
        { name: "Sonia", role: "Shortwave Operator", lines: "Fort Kent checked in on 40 meters last night. Keep moving so you hit Maine before November locks the St. John River solid." },
        { name: "Old Gil", role: "Barge Captain", lines: "Don't skimp on winter coats down here while they're cheap. You'll laugh in Florida and cry in Boston without 'em." }
      ]
    },
    {
      id: "jacksonville", name: "Jacksonville / St. Johns", shortName: "Jacksonville", state: "FL", mile: 345, lat: 30.3,
      mapX: 0.36148, mapY: 0.74324, lon: -81.6557, type: "river", bg: "lm-jacksonville.png", salvage: "Rich",
      priceMult: 1.05, store: true, nextId: "savannah",
      river: { name: "St. Johns River", baseDepth: 4.4, widthFt: 620, current: "Moderate", ferryCost: 22, guideCost: 14 },
      desc: "The broad dark St. Johns cuts right across the ruined overpass. Salvagers run a cable barge beside the sagging steel spans.",
      talk: [
        { name: "Darnell", role: "Barge Hand", lines: "Water's deep under the broken piers. If it reads over three feet, float the rig or pay the barge — don't drown your axle." },
        { name: "May", role: "Citrus Trader", lines: "Good fuel salvage along the old truck stops between here and Georgia. Top off whenever your tank dips under 25 gallons." }
      ]
    },
    {
      id: "savannah", name: "Savannah River", shortName: "Savannah", state: "GA", mile: 485, lat: 32.1,
      mapX: 0.37828, mapY: 0.67075, lon: -81.0912, type: "fork", bg: "lm-savannah.png", salvage: "Fair",
      priceMult: 1.1, store: false,
      river: { name: "Savannah River", baseDepth: 3.6, widthFt: 480, current: "Swift", ferryCost: 24, guideCost: 15 },
      fork: {
        prompt: "North of Savannah, the highway splits. Take the coastal seawall through Charleston or cut inland through the Pee Dee Swamps?",
        options: [
          { nextId: "charleston", label: "Coastal: Charleston Seawall", badge: "+20 mi | Store & Paved Road", riskNote: "Coastal squalls & pricier ferry.", rewardNote: "Working outpost store & cleaner water." },
          { nextId: "peedee",     label: "Inland: Pee Dee Swamps",      badge: "Shorter | Rich Hunt & Fuel",  riskNote: "Swamp fever & mud-bogged axles.",  rewardNote: "Saves ~20 miles; abundant deer & salvage." }
        ]
      },
      desc: "Spanish moss hangs from rusted cranes over the Savannah River. Here caravans choose between the fortified coast and the shortcut through Carolina cypress country.",
      talk: [
        { name: "Beulah", role: "Dock Scout", lines: "Charleston's seawall market has medkits and spare tires, though the road loops east. Pee Dee is shorter if your crew's healthy." },
        { name: "Trey", role: "Swamp Runner", lines: "Pee Dee's got plenty of game and stranded fuel trucks, just watch the water and keep a medkit handy." }
      ]
    },
    {
      id: "charleston", name: "Charleston Seawall", shortName: "Charleston", state: "SC", mile: 595, lat: 32.8,
      mapX: 0.41279, mapY: 0.64191, lon: -79.9311, type: "fort", bg: "lm-charleston.png", salvage: "Fair",
      priceMult: 1.15, store: true, nextId: "richmond",
      desc: "Sandbagged seawalls protect a bustling barter market built inside old brick warehouses. Salt spray stings the air.",
      talk: [
        { name: "Capt. Vance", role: "Seawall Warden", lines: "Long haul up to Richmond from here — over 300 miles. Load at least 180 pounds of rations before you pull out." },
        { name: "Nadia", role: "Apothecary", lines: "If anyone's coughing, rest a day here while the wind's warm. Cold rain up in Virginia turns a cough ugly fast." }
      ]
    },
    {
      id: "peedee", name: "Pee Dee Swamps", shortName: "Pee Dee", state: "SC", mile: 570, lat: 34.0,
      mapX: 0.43157, mapY: 0.59741, lon: -79.3, type: "river", bg: "lm-peedee.png", salvage: "Rich",
      priceMult: 1.15, store: false, nextId: "richmond",
      river: { name: "Pee Dee Bottomlands", baseDepth: 3.1, widthFt: 390, current: "Slow", ferryCost: 18, guideCost: 12 },
      desc: "Blackwater cypress knees crowd the sunken causeway. Rusted tankers half-buried in mud still hold siphoned diesel.",
      talk: [
        { name: "Gator Pete", role: "Swamp Guide", lines: "Hire a local guide if the blackwater's high — one hidden cypress stump will snap an axle clean off." },
        { name: "Jolene", role: "Trapper", lines: "Best hunting south of Virginia is right here. Spend ten shells and fill the cargo bed with meat." }
      ]
    },
    {
      id: "richmond", name: "Richmond / James River", shortName: "Richmond", state: "VA", mile: 915, lat: 37.5,
      mapX: 0.48631, mapY: 0.44362, lon: -77.4603, type: "river", bg: "lm-richmond.png", salvage: "Fair",
      priceMult: 1.2, store: true, nextId: "dc",
      river: { name: "James River", baseDepth: 3.9, widthFt: 540, current: "Swift", ferryCost: 26, guideCost: 16 },
      desc: "Fall-line boulders churn the James River beneath tumbled brick mills. A busy caravan depot trades spare parts on the south bank.",
      talk: [
        { name: "Warden Cole", role: "Depot Chief", lines: "You're nearly halfway to Maine! From D.C. northward, nights turn sharp — make sure everyone has winter gear." },
        { name: "Iris", role: "Scrap Welder", lines: "The James drops fast after a dry day. Waiting 24 hours can save you 26 chips on the ferry." }
      ]
    },
    {
      id: "dc", name: "Washington D.C. Ruins", shortName: "Wash. D.C.", state: "DC", mile: 1025, lat: 38.9,
      mapX: 0.4989, mapY: 0.38778, lon: -77.0369, type: "fort", bg: "lm-dc.png", salvage: "Fair",
      priceMult: 1.25, store: true, nextId: "susquehanna",
      desc: "Weeds split the cracked marble avenues beside the reflecting basin. Traders set up stalls in the shadow of half-standing stone colonnades.",
      talk: [
        { name: "Archivist Lin", role: "Map Keeper", lines: "Susquehanna is only 75 miles north, then Philly. Watch your fuel before the Hudson — New York's bridges are all down." },
        { name: "Sgt. Briggs", role: "Caravan Guard", lines: "Keep your rifle ammo above 20 rounds. A solid hunt in Maryland saves a pile of chips." }
      ]
    },
    {
      id: "susquehanna", name: "Susquehanna Crossing", shortName: "Susquehanna", state: "MD", mile: 1100, lat: 39.6,
      mapX: 0.52703, mapY: 0.35864, lon: -76.0916, type: "river", bg: "lm-susquehanna.png", salvage: "Fair",
      priceMult: 1.25, store: false, nextId: "philly",
      river: { name: "Susquehanna River", baseDepth: 4.8, widthFt: 740, current: "Strong", ferryCost: 30, guideCost: 18 },
      desc: "A wide slate-gray expanse of river splits Maryland in two. Only the stone piers of the old turnpike bridge still poke above the current.",
      talk: [
        { name: "Otis", role: "Ferryman", lines: "Seven hundred feet of cold current. Caulk and float works if you're brave, or pay thirty chips for a dry ride." },
        { name: "Clara", role: "Northbound Driver", lines: "Philly Rail Yard is right ahead — big trade post, and you'll have to pick your way around New York." }
      ]
    },
    {
      id: "philly", name: "Philadelphia Rail Yard", shortName: "Philadelphia", state: "PA", mile: 1165, lat: 40.0,
      mapX: 0.55459, mapY: 0.34444, lon: -75.1652, type: "fork", bg: "lm-philly.png", salvage: "Rich",
      priceMult: 1.3, store: true,
      fork: {
        prompt: "Ahead lies the ruined Hudson corridor. Cross directly through NYC ruins or swing inland over the Newburgh Highlands Bypass?",
        options: [
          { nextId: "nyc",      label: "Direct: NYC / Hudson Crossing",  badge: "Shortest | High River & Toll Risk", riskNote: "Deep icy Hudson & steep ferry tolls.", rewardNote: "Saves ~45 miles to New Haven." },
          { nextId: "newburgh", label: "Inland: Newburgh Highlands",     badge: "+45 mi | Narrower Crossing",        riskNote: "Extra diesel & mountain frost.",       rewardNote: "Calmer river crossing & good hunting." }
        ]
      },
      desc: "Boxcars welded into a fortress ring the old commuter yard. Barrel fires warm mechanics hammering leaf springs back into shape.",
      talk: [
        { name: "Sal", role: "Yard Boss", lines: "NYC's Hudson ferry is pricey and the ruins bite tires, but it shaves three days off the run to Connecticut." },
        { name: "Hannah", role: "Highlands Scout", lines: "Newburgh's longer, sure, but the cliffs shelter the crossing and deer still run thick in the hills." }
      ]
    },
    {
      id: "nyc", name: "NYC / Hudson Crossing", shortName: "NYC Hudson", state: "NY", mile: 1260, lat: 40.7,
      mapX: 0.59074, mapY: 0.30717, lon: -73.95, type: "river", bg: "lm-nyc.png", salvage: "Poor",
      priceMult: 1.4, store: false, nextId: "newhaven",
      river: { name: "Hudson River", baseDepth: 5.8, widthFt: 920, current: "Heavy", ferryCost: 42, guideCost: 24 },
      desc: "Jagged glass towers loom in sleet across the dark Hudson. Torn suspension cables sway like giant harp strings in the harbor wind.",
      talk: [
        { name: "Vinnie", role: "Tug Pilot", lines: "Nobody fords the Hudson, pal. You either pay the tug or caulk every seam and pray the tide's slack." },
        { name: "Kira", role: "Scavenger", lines: "Once you're across to Connecticut, New Haven's got a real dockyard store." }
      ]
    },
    {
      id: "newburgh", name: "Newburgh Highlands", shortName: "Newburgh", state: "NY", mile: 1305, lat: 41.5,
      mapX: 0.58895, mapY: 0.28016, lon: -74.0104, type: "river", bg: "lm-newburgh.png", salvage: "Fair",
      priceMult: 1.32, store: false, nextId: "newhaven",
      river: { name: "Hudson Highlands Narrows", baseDepth: 3.7, widthFt: 460, current: "Moderate", ferryCost: 26, guideCost: 16 },
      desc: "Steep pine cliffs pinch the Hudson to half its harbor width. Frost coats the guardrails along the winding mountain bypass.",
      talk: [
        { name: "Garrett", role: "Bridge Watcher", lines: "Smart call skipping the city. Water's calmer here and the ferryman doesn't rob you blind." },
        { name: "Tess", role: "Hiker", lines: "Cut southeast toward New Haven Dockyards — hot soup and spare belts waiting there." }
      ]
    },
    {
      id: "newhaven", name: "New Haven Dockyards", shortName: "New Haven", state: "CT", mile: 1340, lat: 41.3,
      mapX: 0.62115, mapY: 0.28825, lon: -72.9279, type: "town", bg: "lm-newhaven.png", salvage: "Fair",
      priceMult: 1.35, store: true, nextId: "boston",
      desc: "Salt-weathered highway ramps drop into a guarded harbor depot. Caravans patch plows and swap stories of the northern snowline.",
      talk: [
        { name: "Milo", role: "Harbor Trader", lines: "Boston's 140 miles up the pike. Check your drive belts and coats — New England cold sneaks up overnight." },
        { name: "Barb", role: "Nurse", lines: "Keep rations on Filling when the temp drops below freezing. Hungry people catch pneumonia twice as fast." }
      ]
    },
    {
      id: "boston", name: "Boston Seawall", shortName: "Boston", state: "MA", mile: 1480, lat: 42.4,
      mapX: 0.67676, mapY: 0.24465, lon: -71.0589, type: "fort", bg: "lm-boston.png", salvage: "Fair",
      priceMult: 1.4, store: true, nextId: "kittery",
      desc: "A massive concrete seawall rings the old brick harbor. Lanterns flicker along the market piers where Maine-bound rigs outfit for the final 520 miles.",
      talk: [
        { name: "Deacon", role: "Seawall Quartermaster", lines: "One more river and you're in Maine! Prices climb past Portland, so buy your winter gear and medkits right here." },
        { name: "Faye", role: "Courier", lines: "Piscataqua Bridge at Kittery is sagging in ice — bring 30 chips for the ferry or a local guide." }
      ]
    },
    {
      id: "kittery", name: "Piscataqua / Kittery ME", shortName: "Kittery ME", state: "ME", mile: 1545, lat: 43.1,
      mapX: 0.68635, mapY: 0.21447, lon: -70.7367, type: "river", bg: "lm-kittery.png", salvage: "Fair",
      priceMult: 1.42, store: false, nextId: "portland",
      river: { name: "Piscataqua River", baseDepth: 4.5, widthFt: 590, current: "Rushing", ferryCost: 30, guideCost: 18 },
      desc: "Welcome to Maine! Tidal ice races under the rusted green steel lift span between Portsmouth and Kittery.",
      talk: [
        { name: "Capt. Sawyer", role: "Kittery Pilot", lines: "Fastest tidal current on the coast. Don't ford it over 3 feet unless you want to swim to Nova Scotia." },
        { name: "Marge", role: "Lighthouse Keeper", lines: "Portland's just 50 miles up the pike. You've come a long way from Florida, friend." }
      ]
    },
    {
      id: "portland", name: "Portland Ruins", shortName: "Portland ME", state: "ME", mile: 1595, lat: 43.7,
      mapX: 0.70062, mapY: 0.1908, lon: -70.2568, type: "fork", bg: "lm-portland.png", salvage: "Fair",
      priceMult: 1.45, store: true,
      fork: {
        prompt: "405 miles left to Fort Kent. Run straight up I-95 through Augusta Dome or hug US-1 along Rockland Wharf?",
        options: [
          { nextId: "augusta",  label: "Inland I-95: Augusta Dome",  badge: "Faster | Heavy Snow Risk",   riskNote: "Colder inland drifts & frost heaves.", rewardNote: "35 miles shorter straight to Bangor." },
          { nextId: "rockland", label: "Coastal US-1: Rockland Wharf",badge: "+35 mi | Milder & Cheaper",  riskNote: "Extra fuel & coastal fog.",            rewardNote: "Milder sea air & fairer barter prices." }
        ]
      },
      desc: "Brick wharf buildings stand half-buried in snow beside Casco Bay. Caravans grease their plows here for the final push into northern Maine.",
      talk: [
        { name: "Red", role: "Old Port Mechanic", lines: "I-95 through Augusta is straight and quick if you've got winter coats. US-1 through Rockland's gentler on cold bones." },
        { name: "Eileen", role: "Lobster-Trap Smith", lines: "Don't leave Portland without a spare axle and at least 30 gallons of fuel." }
      ]
    },
    {
      id: "augusta", name: "Augusta Dome", shortName: "Augusta", state: "ME", mile: 1655, lat: 44.3,
      mapX: 0.71482, mapY: 0.16379, lon: -69.7795, type: "fort", bg: "lm-augusta.png", salvage: "Poor",
      priceMult: 1.5, store: true, nextId: "bangor",
      desc: "The frost-rimed granite dome watches over a fortified outpost beside the frozen Kennebec. Stove smoke curls into the pale sky.",
      talk: [
        { name: "Warden Shaw", role: "Kennebec Guard", lines: "Bangor Rail Fort is 80 miles up the interstate. Watch for black ice on the overpasses." },
        { name: "Lyle", role: "Plow Driver", lines: "Moose are huge up here — one clean shot feeds five folks for two weeks." }
      ]
    },
    {
      id: "rockland", name: "Rockland Wharf", shortName: "Rockland", state: "ME", mile: 1690, lat: 44.1,
      mapX: 0.73535, mapY: 0.1725, lon: -69.0895, type: "town", bg: "lm-rockland.png", salvage: "Fair",
      priceMult: 1.38, store: true, nextId: "bangor",
      desc: "Breakwater stones crunch with sea ice while fishermen smoke pollock over driftwood fires. Barter prices here are kinder than inland.",
      talk: [
        { name: "Skipper Lou", role: "Breakwater Boss", lines: "Sea breeze keeps the worst blizzards off us. Stock up on rations and fuel before cutting north to Bangor." },
        { name: "Nora", role: "Net Mender", lines: "A good coat and a full belly beat any medicine once you cross the Penobscot." }
      ]
    },
    {
      id: "bangor", name: "Bangor Rail Fort", shortName: "Bangor", state: "ME", mile: 1735, lat: 44.8,
      mapX: 0.74463, mapY: 0.14345, lon: -68.7778, type: "fort", bg: "lm-bangor.png", salvage: "Poor",
      priceMult: 1.55, store: true, nextId: "lincoln",
      desc: "Locomotives parked nose-to-tail wall off the rail depot. This is the last big supply hub before the deep pine north.",
      talk: [
        { name: "Chief Moran", role: "Rail Commander", lines: "Past Bangor it's pure spruce and snow. Penobscot Ice at Lincoln is 50 miles up — check your depth gauge." },
        { name: "Jude", role: "Lumber Scout", lines: "Fuel gets scarce past Houlton. Top your tank here if you have the chips." }
      ]
    },
    {
      id: "lincoln", name: "Penobscot Ice / Lincoln", shortName: "Lincoln", state: "ME", mile: 1785, lat: 45.4,
      mapX: 0.75279, mapY: 0.12045, lon: -68.5036, type: "river", bg: "lm-lincoln.png", salvage: "Poor",
      priceMult: 1.6, store: false, nextId: "houlton",
      river: { name: "Penobscot River", baseDepth: 3.8, widthFt: 430, current: "Icy Swift", ferryCost: 32, guideCost: 20 },
      desc: "Shelf ice groans along the dark Penobscot channel under tall snow-bent spruce. The old mill town stands quiet on the far bank.",
      talk: [
        { name: "Benoit", role: "Ice Guide", lines: "For twenty chips I'll walk the shelf ice ahead of your plow and flag the solid gravel bar." },
        { name: "Vera", role: "Woodcutter", lines: "Houlton Border Gate is 80 miles north. Hang tough — Aroostook's right beyond it." }
      ]
    },
    {
      id: "houlton", name: "Houlton Border Gate", shortName: "Houlton", state: "ME", mile: 1865, lat: 46.1,
      mapX: 0.77252, mapY: 0.08853, lon: -67.8403, type: "fort", bg: "lm-houlton.png", salvage: "Barren",
      priceMult: 1.65, store: true, nextId: "presque_isle",
      desc: "Snowdrifts pile against the old timber border station where I-95 ends. Potato barns now house traders and stove-warmed bunkhouses.",
      talk: [
        { name: "Sgt. Cote", role: "Gate Keeper", lines: "Just 135 miles to Fort Kent! Presque Isle is right ahead, then the St. John River run." },
        { name: "Aline", role: "Barn Cook", lines: "Buy your last medkits and food here or at Presque Isle. Nothing but spruce between there and the finale." }
      ]
    },
    {
      id: "presque_isle", name: "Aroostook / Presque Isle", shortName: "Presque Isle", state: "ME", mile: 1910, lat: 46.7,
      mapX: 0.7673, mapY: 0.06552, lon: -68.0159, type: "river", bg: "lm-presque_isle.png", salvage: "Barren",
      priceMult: 1.7, store: true, nextId: "fort_kent",
      river: { name: "Aroostook River", baseDepth: 3.4, widthFt: 360, current: "Cold Swift", ferryCost: 28, guideCost: 18 },
      desc: "The last depot before the St. John valley. Beyond the Aroostook River lies the final 90-mile dash — by St. John River rapids or overland portage — to Fort Kent.",
      talk: [
        { name: "Marcel", role: "River Pilot", lines: "After this crossing you can run the St. John Rapids by raft for a big score bonus, or take the overland portage trail." },
        { name: "Claire", role: "Fort Kent Envoy", lines: "Our hydro turbines are spinning and the mess hall's warm. Bring everyone home safe!" }
      ]
    },
    {
      id: "fort_kent", name: "Fort Kent Safe Haven", shortName: "Fort Kent", state: "ME", mile: 2000, lat: 47.25,
      mapX: 0.75027, mapY: 0.04164, lon: -68.5883, type: "finish", bg: "lm-fort_kent.png", salvage: "Fair",
      priceMult: 1.0, store: false, nextId: null,
      desc: "Warm golden lights glow from the fortified timber blockhouse and hydro-mill on the St. John River. You made it 2,000 miles from Miami to the northern tip of Maine!",
      talk: [
        { name: "Mayor Thibodeau", role: "Fort Kent Council", lines: "Welcome home, caravan! Pull your rig into the heated barn — hot ployes and venison stew are waiting." }
      ]
    }
  ],

  WEATHER_TYPES: {
    warm_clear:  { name: "Warm Sun",     tempOffset: 6,   travelMult: 1.05, snow: 0,   rain: 0,   fog: 0 },
    humid_haze:  { name: "Humid Haze",   tempOffset: 2,   travelMult: 0.98, snow: 0,   rain: 0,   fog: 0.15 },
    squall:      { name: "Coastal Squall",tempOffset: -5, travelMult: 0.78, snow: 0,   rain: 0.9, fog: 0.2 },
    cool_clear:  { name: "Crisp & Clear",tempOffset: 0,   travelMult: 1.02, snow: 0,   rain: 0,   fog: 0 },
    cold_rain:   { name: "Cold Rain",    tempOffset: -6,  travelMult: 0.82, snow: 0,   rain: 0.8, fog: 0.25 },
    frost:       { name: "Clear Frost",  tempOffset: -4,  travelMult: 0.96, snow: 0.1, rain: 0,   fog: 0 },
    snow:        { name: "Heavy Snow",   tempOffset: -10, travelMult: 0.75, snow: 0.75,rain: 0,   fog: 0.15 },
    blizzard:    { name: "Blizzard",     tempOffset: -18, travelMult: 0.50, snow: 1.0, rain: 0,   fog: 0.4 }
  },

  ILLNESSES: [
    { id: "swamp_fever", name: "Swamp Fever",     severity: 7, latMax: 37 },
    { id: "heatstroke",  name: "Heatstroke",      severity: 6, latMax: 39 },
    { id: "dysentery",   name: "Dysentery",       severity: 8, latMax: 48 },
    { id: "typhoid",     name: "Typhoid Fever",   severity: 8, latMax: 48 },
    { id: "wound",       name: "Infected Wound",  severity: 6, latMax: 48 },
    { id: "trench_foot", name: "Trench Foot",     severity: 5, latMax: 48 },
    { id: "exhaustion",  name: "Exhaustion",      severity: 5, latMax: 48 },
    { id: "pneumonia",   name: "Pneumonia",       severity: 9, latMin: 36 },
    { id: "frostbite",   name: "Frostbite",       severity: 7, latMin: 40 }
  ],

  DEFAULT_HIGH_SCORES: [
    { name: "Caleb (Trapper)",  score: 5420, date: "Aug 18, 2049", survivors: 5, miles: 2000 },
    { name: "Maren (Medic)",    score: 4680, date: "Sep 04, 2049", survivors: 5, miles: 2000 },
    { name: "Red (Mechanic)",   score: 3890, date: "Jul 29, 2049", survivors: 5, miles: 2000 },
    { name: "Ruth (Scrapper)",  score: 3450, date: "Oct 11, 2049", survivors: 4, miles: 2000 },
    { name: "Owen (Trapper)",   score: 2910, date: "Oct 22, 2049", survivors: 3, miles: 2000 },
    { name: "Hector (Mechanic)",score: 2440, date: "Sep 19, 2049", survivors: 4, miles: 2000 },
    { name: "Sonia (Medic)",    score: 1980, date: "Nov 02, 2049", survivors: 3, miles: 2000 },
    { name: "Eli (Trapper)",    score: 1520, date: "Nov 14, 2049", survivors: 2, miles: 2000 },
    { name: "Nadia (Medic)",    score: 1180, date: "Oct 29, 2049", survivors: 2, miles: 2000 },
    { name: "Old Gil (Mechanic)",score: 840, date: "Nov 21, 2049", survivors: 1, miles: 2000 }
  ],

  GUIDE_PAGES: [
    {
      title: "1. The 2,000-Mile Route",
      body: "You begin in the Miami Ruins (Mile 0) and drive the Iron Sled 2,000 miles north up I-95 and US-1 to Fort Kent Safe Haven at the top of Maine. Three major route forks let you trade extra miles for safer stores, calmer crossings, or richer hunting."
    },
    {
      title: "2. Weather & Seasons",
      body: "A March-May departure reaches Maine before deep winter. Down south expect humid heat and coastal squalls; north of Virginia, nights drop below freezing and Maine brings heavy snow and blizzards. Pack 1 winter coat per crew member."
    },
    {
      title: "3. Rivers & 5 Crossing Options",
      body: "Every major river reports depth, width, and current. Ford safely under 3.0 ft, Caulk & Float on deeper calm water, Hire a Ferry for a guaranteed dry crossing, Hire a Local Guide to cut risk cheaply, or Wait a Day for floodwaters to drop."
    },
    {
      title: "4. Fuel Salvage & Hunting",
      body: "Check the top-bar Salvage rating (Rich / Fair / Poor / Barren) and tap Scavenge Fuel to siphon diesel from wrecks for a day's rest. Tap Hunt for moose, bear, deer, and wild game. Choose Walk & Shoot or Classic '92 Crosshair in Options. Bring up to 150 lb of fresh meat per trip."
    },
    {
      title: "5. Tombstones & Top Ten",
      body: "If a crew member falls on the road, you can carve a tombstone that stays saved on the highway for future runs. Survive the St. John River Rapids (or overland portage) to reach Fort Kent and claim a spot on the Top Ten board!"
    }
  ]
};
