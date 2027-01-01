/* North of Portland: Maine Trail — Core Game Engine */
(function () {
  const DATA = window.MAINE_DATA;
  const ART = window.MAINE_ART;
  const SAVE_KEY = "maine_trail_save_v1";
  const HI_KEY = "maine_trail_highscore_v1";

  // Simple Web Audio SFX (100% offline, no external files)
  let sfxEnabled = true;
  let audioCtx = null;
  function getAudio() {
    if (!sfxEnabled) return null;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (_) {
      return null;
    }
  }
  function beep(freq, dur, type, vol) {
    const ctx = getAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol || 0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }
  window.MAINE_SFX = {
    click: function () { beep(420, 0.04, "triangle", 0.04); },
    step: function () { beep(140, 0.05, "sawtooth", 0.025); },
    shot: function () { beep(110, 0.14, "sawtooth", 0.09); },
    alert: function () { beep(290, 0.12, "square", 0.05); },
    win: function () { beep(520, 0.15, "triangle", 0.07); setTimeout(function () { beep(680, 0.22, "triangle", 0.07); }, 140); }
  };

  // Fullscreen + Landscape Lock helper
  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        if (screen.orientation && screen.orientation.lock) {
          try { await screen.orientation.lock("landscape"); } catch (_) {}
        }
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    } catch (_) {}
  }

  // App state
  let state = null;
  let setupStep = 1;
  let setupDraft = {
    professionId: "lobsterman",
    names: DATA.DEFAULT_NAMES.slice(),
    month: 3
  };
  let infoMode = "landmark";
  let infoPages = [];
  let infoPageIdx = 0;
  let travelTimer = null;
  let animTick = 0;
  let activeHunt = null;
  let activeRapids = null;

  // DOM helpers
  const $ = function (id) { return document.getElementById(id); };
  function showScreen(id) {
    ["screen-title", "screen-setup", "screen-game"].forEach(function (sid) {
      $(sid).classList.toggle("screen-active", sid === id);
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(d) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[d.month - 1] + " " + d.day + ", " + d.year;
  }

  function advanceDate(d, days) {
    const dim = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    d.day += days;
    while (d.day > dim[d.month - 1]) {
      d.day -= dim[d.month - 1];
      d.month += 1;
      if (d.month > 12) {
        d.month = 1;
        d.year += 1;
      }
    }
  }

  function getProfession(id) {
    return DATA.PROFESSIONS.find(function (p) { return p.id === id; }) || DATA.PROFESSIONS[0];
  }

  function getPace() {
    return DATA.PACES.find(function (p) { return p.id === state.pace; }) || DATA.PACES[0];
  }

  function getRations() {
    return DATA.RATIONS.find(function (r) { return r.id === state.rations; }) || DATA.RATIONS[0];
  }

  function aliveCrew() {
    return state.crew.filter(function (c) { return c.alive; });
  }

  function partyHealthLabel() {
    const alive = aliveCrew();
    if (alive.length === 0) return "Dead (0/5)";
    const avg = alive.reduce(function (s, c) { return s + c.hp; }, 0) / alive.length;
    const label = avg >= 75 ? "Good" : avg >= 50 ? "Fair" : avg >= 28 ? "Poor" : "Critical";
    return label + " (" + alive.length + "/" + state.crew.length + ")";
  }

  function saveGame() {
    if (!state || state.finished) return;
    try {
      const toSave = Object.assign({}, state, { traveling: false });
      localStorage.setItem(SAVE_KEY, JSON.stringify(toSave));
    } catch (_) {}
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  }

  function getHighScore() {
    try { return parseInt(localStorage.getItem(HI_KEY) || "0", 10) || 0; } catch (_) { return 0; }
  }

  function setHighScore(score) {
    try {
      if (score > getHighScore()) localStorage.setItem(HI_KEY, String(score));
    } catch (_) {}
  }

  function addLog(text, kind) {
    state.log.unshift({ date: formatDate(state.date), text: text, kind: kind || "" });
    if (state.log.length > 60) state.log.pop();
    renderLog();
  }

  function renderLog() {
    const el = $("travel-log");
    if (!el || !state) return;
    el.innerHTML = state.log.map(function (entry) {
      return '<div class="log-entry ' + entry.kind + '"><strong>' + escapeHtml(entry.date) + ':</strong> ' + escapeHtml(entry.text) + '</div>';
    }).join("");
  }

  function rollWeather(month, miles) {
    const northFactor = miles / DATA.TOTAL_MILES;
    let baseTemp = 26;
    let weights = [
      { id: "clear", w: 30 },
      { id: "overcast", w: 28 },
      { id: "snow", w: 22 },
      { id: "blizzard", w: 12 },
      { id: "toxic", w: 8 }
    ];
    if (month === 3 || month <= 2 || month >= 11) {
      baseTemp = 16 - Math.round(northFactor * 14);
    } else if (month === 4) {
      baseTemp = 34 - Math.round(northFactor * 10);
      weights = [
        { id: "clear", w: 22 },
        { id: "overcast", w: 24 },
        { id: "mud", w: 34 },
        { id: "snow", w: 12 },
        { id: "toxic", w: 8 }
      ];
    } else if (month === 5 || month === 6) {
      baseTemp = 54 - Math.round(northFactor * 8);
      weights = [
        { id: "clear", w: 32 },
        { id: "overcast", w: 22 },
        { id: "mud", w: 14 },
        { id: "blackflies", w: 26 },
        { id: "toxic", w: 6 }
      ];
    } else if (month === 9) {
      baseTemp = 44 - Math.round(northFactor * 10);
      weights = [
        { id: "clear", w: 40 },
        { id: "overcast", w: 26 },
        { id: "snow", w: 14 },
        { id: "mud", w: 12 },
        { id: "toxic", w: 8 }
      ];
    } else {
      baseTemp = 28 - Math.round(northFactor * 12);
      weights = [
        { id: "clear", w: 25 },
        { id: "overcast", w: 25 },
        { id: "snow", w: 26 },
        { id: "blizzard", w: 16 },
        { id: "toxic", w: 8 }
      ];
    }
    const total = weights.reduce(function (s, x) { return s + x.w; }, 0);
    let r = Math.random() * total;
    let chosenId = "clear";
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i].w;
      if (r <= 0) { chosenId = weights[i].id; break; }
    }
    const wObj = DATA.WEATHER_TYPES.find(function (w) { return w.id === chosenId; }) || DATA.WEATHER_TYPES[0];
    const temp = baseTemp + wObj.coldMod + Math.floor(Math.random() * 11) - 5;
    return { weather: wObj, temp: temp };
  }

  // Modal helpers
  function openModal(title, bodyHtml, actions, allowClose) {
    pauseTravel();
    $("modal-title").textContent = title;
    $("modal-body").innerHTML = bodyHtml;
    const actEl = $("modal-actions");
    actEl.innerHTML = "";
    (actions || []).forEach(function (a) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn " + (a.cls || "btn-steel");
      btn.textContent = a.label;
      if (a.disabled) btn.disabled = true;
      btn.addEventListener("click", function () {
        window.MAINE_SFX.click();
        if (a.onClick) a.onClick();
      });
      actEl.appendChild(btn);
    });
    const closeBtn = $("btn-modal-close");
    closeBtn.classList.toggle("hidden", !allowClose);
    $("modal-backdrop").classList.remove("hidden");
  }

  function closeModal() {
    if (activeHunt) {
      activeHunt.stop();
      activeHunt = null;
    }
    if (activeRapids) {
      activeRapids.stop();
      activeRapids = null;
    }
    $("modal-backdrop").classList.add("hidden");
    updateHud();
  }

  // Setup Wizard
  function renderSetup() {
    const body = $("setup-body");
    $("setup-step-label").textContent = "Step " + setupStep + " of 3";
    $("btn-setup-next").textContent = setupStep === 3 ? "Head to Casco Outpost →" : "Next →";

    if (setupStep === 1) {
      body.innerHTML =
        '<h2 style="margin:0 0 4px;">Choose Your Background</h2>' +
        '<p style="margin:0 0 8px;color:#463a2b;">Your pre-collapse trade sets your starting Chips, trail perk, and final score multiplier.</p>' +
        '<div class="choice-grid">' +
        DATA.PROFESSIONS.map(function (p) {
          const sel = setupDraft.professionId === p.id ? " selected" : "";
          return '<button type="button" class="choice-card' + sel + '" data-prof="' + p.id + '">' +
            '<h3><span>' + escapeHtml(p.name) + '</span><span>' + p.chips + ' ' + DATA.CURRENCY + ' (' + p.multiplier.toFixed(1) + 'x)</span></h3>' +
            '<p><strong>' + escapeHtml(p.perk) + '</strong></p>' +
            '<p style="margin-top:4px;">' + escapeHtml(p.desc) + '</p>' +
            '</button>';
        }).join("") +
        '</div>';
      body.querySelectorAll("[data-prof]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.MAINE_SFX.click();
          setupDraft.professionId = btn.getAttribute("data-prof");
          renderSetup();
        });
      });
    } else if (setupStep === 2) {
      body.innerHTML =
        '<h2 style="margin:0 0 4px;">Name Your Caravan Crew (5 Survivors)</h2>' +
        '<p style="margin:0 0 8px;color:#463a2b;">Keep the defaults or enter your own crew names before rolling north from Portland.</p>' +
        '<div class="party-grid">' +
        setupDraft.names.map(function (nm, i) {
          return '<div class="party-field">' +
            '<label for="crew-name-' + i + '">' + (i === 0 ? "Caravan Leader" : "Crew Member " + (i + 1)) + '</label>' +
            '<input id="crew-name-' + i + '" type="text" maxlength="18" value="' + escapeHtml(nm) + '" />' +
            '</div>';
        }).join("") +
        '</div>';
      setupDraft.names.forEach(function (_, i) {
        const inp = $("crew-name-" + i);
        if (inp) {
          inp.addEventListener("input", function () {
            setupDraft.names[i] = inp.value;
          });
        }
      });
    } else {
      body.innerHTML =
        '<h2 style="margin:0 0 4px;">Choose Departure Month</h2>' +
        '<p style="margin:0 0 8px;color:#463a2b;">Maine seasons decide river ice thickness, blizzards, mud season, and blackflies.</p>' +
        '<div class="choice-grid">' +
        DATA.START_MONTHS.map(function (m) {
          const sel = setupDraft.month === m.id ? " selected" : "";
          return '<button type="button" class="choice-card' + sel + '" data-month="' + m.id + '">' +
            '<h3><span>' + escapeHtml(m.label) + '</span></h3>' +
            '<p>' + escapeHtml(m.desc) + '</p>' +
            '</button>';
        }).join("") +
        '</div>';
      body.querySelectorAll("[data-month]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.MAINE_SFX.click();
          setupDraft.month = parseInt(btn.getAttribute("data-month"), 10);
          renderSetup();
        });
      });
    }
  }

  function startNewRun() {
    const prof = getProfession(setupDraft.professionId);
    const names = setupDraft.names.map(function (n, idx) {
      const cleaned = (n || "").trim();
      return cleaned || DATA.DEFAULT_NAMES[idx];
    });
    const w = rollWeather(setupDraft.month, 0);
    state = {
      professionId: prof.id,
      chips: prof.chips,
      date: { year: 2049, month: setupDraft.month, day: 1 },
      daysElapsed: 0,
      miles: 0,
      landmarkIndex: 0,
      atLandmark: true,
      crossedRivers: {},
      pace: "steady",
      rations: "filling",
      fuel: 0,
      food: 0,
      gear: 0,
      ammo: 0,
      parts: 0,
      meds: 0,
      rigHp: 100,
      weather: w.weather,
      temp: w.temp,
      crew: names.map(function (n) { return { name: n, hp: 100, alive: true, illness: null }; }),
      tombstones: [],
      log: [],
      traveling: false,
      visualScroll: 0,
      finished: false,
      finaleDone: false,
      rapidsBonus: 0,
      rapidsHits: 0
    };
    addLog("Assembled the Iron Sled in the Portland Ruins. Stock up at Casco Outpost before rolling north.", "good");
    showScreen("screen-game");
    setInfoMode("landmark");
    updateHud();
    saveGame();
    openStoreModal(DATA.LANDMARKS[0], true);
  }

  // Center info panel rendering with Prev/Next pagination
  function setInfoMode(mode) {
    infoMode = mode;
    infoPageIdx = 0;
    document.querySelectorAll(".hud-icon-btn").forEach(function (b) {
      b.classList.toggle("active-btn", b.getAttribute("data-action") === mode);
    });
    renderInfoPanel();
  }

  function renderInfoPanel() {
    if (!state) return;
    const titleEl = $("info-title");
    const bodyEl = $("info-body");
    const pagerEl = $("info-pager");
    infoPages = [];

    const lm = DATA.LANDMARKS[state.landmarkIndex] || DATA.LANDMARKS[DATA.LANDMARKS.length - 1];

    if (infoMode === "landmark") {
      titleEl.textContent = state.atLandmark ? lm.name.toUpperCase() : "NORTHBOUND ON I-95";
      if (state.atLandmark) {
        infoPages.push(
          '<img class="landmark-art" src="assets/lm-' + lm.id + '.png" alt="" />' +
          '<p><strong>' + escapeHtml(lm.name) + '</strong> (Mile ' + lm.mile + ')</p>' +
          '<p>' + escapeHtml(lm.blurb) + '</p>' +
          (lm.type === "outpost" ? '<p><em>Trading Post available — tap <strong>Buy/Trade</strong> to stock up.</em></p>' : '') +
          (lm.type === "river" && !state.crossedRivers[lm.id] ? '<p><em>Iced river ahead — tap <strong>Continue</strong> to inspect the crossing.</em></p>' : '')
        );
      } else {
        infoPages.push(
          '<p>Rolling north toward <strong>' + escapeHtml(lm.name) + '</strong> (' + Math.max(0, Math.round(lm.mile - state.miles)) + ' miles ahead).</p>' +
          '<p>Rig Condition: <strong>' + state.rigHp + '%</strong> &bull; Spare Parts: <strong>' + state.parts + '</strong> &bull; Med Kits: <strong>' + state.meds + '</strong> &bull; Ammo: <strong>' + state.ammo + '</strong></p>' +
          '<p>Use the side buttons to check the Map, adjust Pace/Rations, Hunt, Rest, or treat sick crew.</p>'
        );
      }
    } else if (infoMode === "guide") {
      titleEl.textContent = "SURVIVAL FIELD GUIDE";
      infoPages = DATA.GUIDE_PAGES.map(function (gp) {
        return '<p><strong>' + escapeHtml(gp.title) + '</strong></p><p>' + escapeHtml(gp.body) + '</p>';
      });
    } else if (infoMode === "map") {
      titleEl.textContent = "CORRIDOR MAP (PORTLAND → FORT KENT)";
      const stopsHtml = DATA.LANDMARKS.map(function (stop, idx) {
        const cls = idx < state.landmarkIndex ? "done" : (idx === state.landmarkIndex ? "current" : "");
        const tag = stop.type === "outpost" ? "Outpost" : stop.type === "river" ? "River" : stop.type === "goal" ? "Goal" : "Ruins";
        return '<div class="map-stop ' + cls + '"><span>' + escapeHtml(stop.name) + ' (' + tag + ')</span><span>Mi ' + stop.mile + '</span></div>';
      });
      infoPages.push('<div class="map-route">' + stopsHtml.slice(0, 6).join("") + '</div>');
      infoPages.push('<div class="map-route">' + stopsHtml.slice(6).join("") + '</div>');
    } else if (infoMode === "status") {
      titleEl.textContent = "CREW & RIG STATUS";
      const crewHtml = state.crew.map(function (c) {
        const cls = !c.alive ? "hp-dead" : c.hp >= 75 ? "hp-good" : c.hp >= 45 ? "hp-fair" : "hp-poor";
        const statusTxt = !c.alive ? "Deceased" : (c.illness ? c.illness.name + " (" + c.hp + "%)" : c.hp + "%");
        return '<div class="crew-row"><span><strong>' + escapeHtml(c.name) + '</strong></span><span class="badge-hp ' + cls + '">' + escapeHtml(statusTxt) + '</span></div>';
      }).join("");
      infoPages.push(crewHtml);
      infoPages.push(
        '<p><strong>Iron Sled Rig:</strong> ' + state.rigHp + '% integrity</p>' +
        '<p><strong>Diesel Fuel:</strong> ' + Math.round(state.fuel) + ' gal &bull; <strong>Food:</strong> ' + Math.round(state.food) + ' lb</p>' +
        '<p><strong>Winter Gear:</strong> ' + state.gear + ' sets &bull; <strong>Rifle Ammo:</strong> ' + state.ammo + ' shells</p>' +
        '<p><strong>Spare Parts:</strong> ' + state.parts + ' kits &bull; <strong>Med Kits:</strong> ' + state.meds + ' kits</p>' +
        '<p><strong>Profession:</strong> ' + escapeHtml(getProfession(state.professionId).name) + '</p>'
      );
    } else if (infoMode === "talk") {
      titleEl.textContent = "LOCAL SETTLERS";
      const stopLm = state.atLandmark ? lm : DATA.LANDMARKS[Math.max(0, state.landmarkIndex - 1)];
      if (stopLm && stopLm.settlers && stopLm.settlers.length > 0) {
        infoPages = stopLm.settlers.map(function (s) {
          return '<p><strong>' + escapeHtml(s.name) + '</strong> at ' + escapeHtml(stopLm.shortName) + ':</p><p>"' + escapeHtml(s.text) + '"</p>';
        });
      } else {
        infoPages.push('<p>No settlers nearby on this stretch of I-95. Only wind through the spruce trees.</p>');
      }
    } else if (infoMode === "pace") {
      titleEl.textContent = "SET TRAVEL PACE";
      infoPages.push(
        '<div class="mini-grid">' +
        DATA.PACES.map(function (p) {
          const act = state.pace === p.id ? "btn-amber" : "btn-journal";
          return '<button type="button" class="btn ' + act + ' btn-sm" data-set-pace="' + p.id + '">' + escapeHtml(p.name) + '</button>';
        }).join("") +
        '</div><p style="margin-top:8px;"><strong>' + escapeHtml(getPace().name) + ':</strong> ' + escapeHtml(getPace().desc) + '</p>'
      );
    } else if (infoMode === "rations") {
      titleEl.textContent = "SET DAILY RATIONS";
      infoPages.push(
        '<div class="mini-grid">' +
        DATA.RATIONS.map(function (r) {
          const act = state.rations === r.id ? "btn-amber" : "btn-journal";
          return '<button type="button" class="btn ' + act + ' btn-sm" data-set-rat="' + r.id + '">' + escapeHtml(r.name) + '</button>';
        }).join("") +
        '</div><p style="margin-top:8px;"><strong>' + escapeHtml(getRations().name) + ':</strong> ' + escapeHtml(getRations().desc) + '</p>'
      );
    }

    if (infoPageIdx >= infoPages.length) infoPageIdx = 0;
    bodyEl.innerHTML = infoPages[infoPageIdx] || "";
    pagerEl.classList.toggle("hidden", infoPages.length <= 1);
    $("info-page-num").textContent = (infoPageIdx + 1) + "/" + Math.max(1, infoPages.length);

    bodyEl.querySelectorAll("[data-set-pace]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.MAINE_SFX.click();
        state.pace = btn.getAttribute("data-set-pace");
        addLog("Pace set to " + getPace().name + ".");
        renderInfoPanel();
        updateHud();
        saveGame();
      });
    });
    bodyEl.querySelectorAll("[data-set-rat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.MAINE_SFX.click();
        state.rations = btn.getAttribute("data-set-rat");
        addLog("Rations set to " + getRations().name + ".");
        renderInfoPanel();
        updateHud();
        saveGame();
      });
    });
  }

  function updateHud() {
    if (!state) return;
    const lm = DATA.LANDMARKS[state.landmarkIndex] || DATA.LANDMARKS[DATA.LANDMARKS.length - 1];
    $("hud-location-name").textContent = state.atLandmark ? lm.name : "En Route → " + lm.shortName;
    $("hud-chips").textContent = state.chips + " " + DATA.CURRENCY;

    $("st-date").textContent = formatDate(state.date);
    $("st-weather").textContent = state.weather.name;
    $("st-temp").textContent = state.temp + "°F";

    const nextStop = state.atLandmark && state.landmarkIndex < DATA.LANDMARKS.length - 1
      ? DATA.LANDMARKS[state.landmarkIndex + 1]
      : lm;
    const distToGo = Math.max(0, Math.round(nextStop.mile - state.miles));
    $("st-next-name").textContent = nextStop.shortName;
    $("st-to-go").textContent = distToGo + " mi";
    $("st-traveled").textContent = Math.round(state.miles) + " mi";

    $("st-pace-rat").textContent = getPace().short + " / " + getRations().short;
    $("st-food-fuel").textContent = Math.round(state.food) + " lb / " + Math.round(state.fuel) + " g";
    $("st-health").textContent = partyHealthLabel();

    const contBtn = $("btn-continue");
    contBtn.textContent = state.traveling ? "Pause" : (state.atLandmark ? "Roll North" : "Continue");

    const banner = $("scene-banner");
    if (state.atLandmark) {
      banner.textContent = "Stopped at " + lm.name + " (Mile " + lm.mile + ")";
      banner.classList.remove("hidden");
    } else if (state.fuel <= 0) {
      banner.textContent = "OUT OF DIESEL — Hauling on foot & siphon reserves (slow crawl)";
      banner.classList.remove("hidden");
    } else {
      banner.classList.add("hidden");
    }
  }

  // Trading Post Store
  function openStoreModal(lm, isStart) {
    const mult = lm.priceMult || 1.0;
    function renderStore() {
      const itemsHtml = DATA.STORE_ITEMS.map(function (it) {
        const price = Math.round(it.basePrice * mult);
        const cur = Math.round(state[it.id]);
        return '<div class="store-item">' +
          '<div class="store-item-info">' +
          '<strong>' + escapeHtml(it.name) + ' (+' + it.pack + ' ' + it.unit + ') &mdash; ' + price + ' ' + DATA.CURRENCY + '</strong>' +
          '<small>' + escapeHtml(it.desc) + ' | Have: <strong>' + cur + ' ' + it.unit + '</strong></small>' +
          '</div>' +
          '<div class="store-controls">' +
          '<button type="button" class="btn btn-amber btn-xs" data-buy="' + it.id + '"' + (state.chips < price || cur >= it.maxQty ? ' disabled' : '') + '>Buy</button>' +
          '<button type="button" class="btn btn-steel btn-xs" data-sell="' + it.id + '"' + (cur < it.pack ? ' disabled' : '') + '>Sell</button>' +
          '</div></div>';
      }).join("");

      const html =
        '<p style="margin:0 0 8px;"><strong>' + escapeHtml(lm.name) + ' Trading Post</strong> &bull; Your Balance: <strong>' + state.chips + ' ' + DATA.CURRENCY + '</strong>' +
        (isStart ? '<br><small>Quartermaster tip: Grab at least 60 gal Diesel, 350+ lb Food, 5 Winter Gear, 20 Ammo, 2 Spare Parts, and 2 Med Kits.</small>' : '') +
        '</p><div class="store-grid">' + itemsHtml + '</div>';

      openModal(lm.name.toUpperCase() + " — TRADING POST", html, [
        {
          label: isStart ? "Recommended Starter Kit" : "Close Store",
          cls: isStart ? "btn-journal" : "btn-amber",
          onClick: function () {
            if (isStart) {
              buyStarterKit(mult);
              renderStore();
            } else {
              closeModal();
            }
          }
        },
        ...(isStart ? [{
          label: "Done Shopping → Hit the Trail",
          cls: "btn-amber",
          onClick: function () {
            closeModal();
            setInfoMode("landmark");
            updateHud();
            saveGame();
          }
        }] : [])
      ], !isStart);

      $("modal-body").querySelectorAll("[data-buy]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-buy");
          const it = DATA.STORE_ITEMS.find(function (x) { return x.id === id; });
          const price = Math.round(it.basePrice * mult);
          if (state.chips >= price && state[id] < it.maxQty) {
            state.chips -= price;
            state[id] = Math.min(it.maxQty, state[id] + it.pack);
            window.MAINE_SFX.click();
            saveGame();
            updateHud();
            renderStore();
          }
        });
      });

      $("modal-body").querySelectorAll("[data-sell]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-sell");
          const it = DATA.STORE_ITEMS.find(function (x) { return x.id === id; });
          const refund = Math.round(it.basePrice * mult * 0.65);
          if (state[id] >= it.pack) {
            state[id] -= it.pack;
            state.chips += refund;
            window.MAINE_SFX.click();
            saveGame();
            updateHud();
            renderStore();
          }
        });
      });
    }
    renderStore();
  }

  function buyStarterKit(mult) {
    // Buys sensible starting load within player's Chips
    const plan = [
      { id: "fuel", times: 6 },
      { id: "food", times: 12 },
      { id: "gear", times: 5 },
      { id: "ammo", times: 2 },
      { id: "parts", times: 2 },
      { id: "meds", times: 2 }
    ];
    plan.forEach(function (entry) {
      const it = DATA.STORE_ITEMS.find(function (x) { return x.id === entry.id; });
      const price = Math.round(it.basePrice * mult);
      for (let i = 0; i < entry.times; i++) {
        if (state.chips >= price && state[it.id] < it.maxQty) {
          state.chips -= price;
          state[it.id] = Math.min(it.maxQty, state[it.id] + it.pack);
        }
      }
    });
    addLog("Loaded starter supplies at Casco Outpost.", "good");
    saveGame();
    updateHud();
  }

  // Roadside Trade Offer (when not at an outpost)
  function openRoadsideTrade() {
    const offers = [
      { give: "fuel", giveQty: 10, get: "food", getQty: 75, text: "A stranded plow crew offers 75 lb of canned venison for 10 gal of Diesel." },
      { give: "food", giveQty: 60, get: "fuel", getQty: 12, text: "Two snowmobilers offer 12 gal of Diesel for 60 lb of Food." },
      { give: "ammo", giveQty: 15, get: "meds", getQty: 1, text: "A roaming medic offers 1 Field Med Kit for 15 Rifle Shells." },
      { give: "chips", giveQty: 50, get: "parts", getQty: 1, text: "A scrapper in a rusted boxcar offers 1 Rig Spare Part kit for 50 Chips." },
      { give: "gear", giveQty: 1, get: "fuel", getQty: 15, text: "A frostbitten trapper offers 15 gal of Diesel for 1 Thermal Winter Gear set." }
    ];
    const offer = offers[Math.floor(Math.random() * offers.length)];
    const canAfford = state[offer.give] >= offer.giveQty;
    openModal("ROADSIDE BARTER", '<p>' + escapeHtml(offer.text) + '</p><p>You currently have <strong>' + Math.round(state[offer.give]) + '</strong> of the requested item.</p>', [
      { label: "Decline", cls: "btn-steel", onClick: closeModal },
      {
        label: "Accept Trade",
        cls: "btn-amber",
        disabled: !canAfford,
        onClick: function () {
          state[offer.give] -= offer.giveQty;
          state[offer.get] += offer.getQty;
          addLog("Completed roadside trade: gave " + offer.giveQty + " " + offer.give + " for " + offer.getQty + " " + offer.get + ".", "good");
          saveGame();
          closeModal();
        }
      }
    ], true);
  }

  // River Crossing Modal
  function openRiverCrossing(lm) {
    let iceInches = state.temp <= 18 ? 10 : state.temp <= 28 ? 6 : state.temp <= 36 ? 3 : 0;
    iceInches = Math.max(0, iceInches + Math.floor(Math.random() * 4) - 1);
    let depthFt = Math.max(2.0, +(lm.baseDepth + (state.date.month === 5 ? 1.5 : 0) + (Math.random() * 1.6 - 0.8)).toFixed(1));

    function renderRiver() {
      const iceStatus = iceInches >= 8 ? "Thick & Solid (" + iceInches + " in)" : iceInches >= 4 ? "Sketchy (" + iceInches + " in)" : "Thin / Broken (" + iceInches + " in)";
      const html =
        '<p><strong>' + escapeHtml(lm.riverName) + '</strong> at ' + escapeHtml(lm.shortName) + '</p>' +
        '<p>' + escapeHtml(lm.blurb) + '</p>' +
        '<div class="store-grid" style="margin-top:8px;">' +
        '<div class="store-item"><div class="store-item-info"><strong>Width & Depth</strong><small>' + lm.baseWidth + ' ft wide &bull; ' + depthFt + ' ft deep</small></div></div>' +
        '<div class="store-item"><div class="store-item-info"><strong>Ice Shelf</strong><small>' + iceStatus + ' &bull; Temp ' + state.temp + '°F</small></div></div>' +
        '</div>' +
        '<p style="margin-top:8px;"><small>Ice ≥ 8 in is safest for driving across. Depth ≤ 3.5 ft is safest for fording. The cable-barge ferry guarantees safe crossing for ' + lm.ferryCost + ' ' + DATA.CURRENCY + '.</small></p>';

      openModal("RIVER CROSSING — " + lm.riverName.toUpperCase(), html, [
        {
          label: "Cross the Ice",
          cls: "btn-amber",
          onClick: function () {
            const lobsterBonus = state.professionId === "lobsterman" ? 0.15 : 0;
            const successChance = iceInches >= 8 ? 0.94 : iceInches >= 5 ? 0.68 + lobsterBonus : 0.25 + lobsterBonus;
            if (Math.random() < successChance) {
              state.crossedRivers[lm.id] = true;
              addLog("Drove the Iron Sled safely across the " + lm.riverName + " ice shelf!", "good");
              closeModal();
              leaveLandmark();
            } else {
              const lostFood = Math.min(state.food, 35 + Math.floor(Math.random() * 40));
              const lostFuel = Math.min(state.fuel, 6 + Math.floor(Math.random() * 8));
              state.food -= lostFood;
              state.fuel -= lostFuel;
              state.rigHp = Math.max(15, state.rigHp - 22);
              const victim = pickRandomAlive();
              if (victim) {
                victim.hp = Math.max(5, victim.hp - 24);
                victim.illness = DATA.ILLNESSES[4]; // Hypothermia
              }
              state.crossedRivers[lm.id] = true;
              window.MAINE_SFX.alert();
              addLog("CRACK! Thin ice gave way on the " + lm.riverName + "! Winched out after losing " + lostFood + " lb food and " + lostFuel + " gal fuel.", "bad");
              closeModal();
              leaveLandmark();
            }
          }
        },
        {
          label: "Ford Shallows",
          cls: "btn-journal",
          onClick: function () {
            const safe = depthFt <= 3.5 ? 0.9 : depthFt <= 5.0 ? 0.55 : 0.25;
            if (Math.random() < safe) {
              state.crossedRivers[lm.id] = true;
              addLog("Forded the icy shallows of the " + lm.riverName + " without swamping the engine.", "good");
              closeModal();
              leaveLandmark();
            } else {
              const lostFood = Math.min(state.food, 40 + Math.floor(Math.random() * 35));
              state.food -= lostFood;
              state.rigHp = Math.max(15, state.rigHp - 18);
              state.crossedRivers[lm.id] = true;
              window.MAINE_SFX.alert();
              addLog("Deep current swamped the trailer on the " + lm.riverName + "! Lost " + lostFood + " lb food and soaked the treads.", "bad");
              closeModal();
              leaveLandmark();
            }
          }
        },
        {
          label: "Hire Ferry (" + lm.ferryCost + " " + DATA.CURRENCY + ")",
          cls: "btn-steel",
          disabled: state.chips < lm.ferryCost,
          onClick: function () {
            state.chips -= lm.ferryCost;
            state.crossedRivers[lm.id] = true;
            addLog("Paid " + lm.ferryCost + " Chips for the cable-barge ferry across the " + lm.riverName + ". Dry and safe.", "good");
            closeModal();
            leaveLandmark();
          }
        },
        {
          label: "Wait 1 Day",
          cls: "btn-steel",
          onClick: function () {
            passCampDay(false);
            iceInches = Math.max(0, iceInches + (state.temp <= 22 ? 2 : -1));
            depthFt = Math.max(2.0, +(depthFt + (Math.random() * 0.8 - 0.5)).toFixed(1));
            renderRiver();
          }
        }
      ], false);
    }
    renderRiver();
  }

  // Walk-and-aim hunting
  function openHuntModal() {
    if (state.ammo <= 0) {
      openModal("NO RIFLE AMMO", "<p>You have 0 rifle shells left. Trade or buy Ammo at an outpost before hunting.</p>", [
        { label: "OK", cls: "btn-amber", onClick: closeModal }
      ], true);
      return;
    }
    const html =
      '<div class="hunt-wrap">' +
      '<div class="hunt-hud">' +
      '<span id="hunt-ammo">Ammo: ' + state.ammo + '</span>' +
      '<span id="hunt-meat">Haul: 0 / 100 lb</span>' +
      '<span id="hunt-time">Time: 45s</span>' +
      '</div>' +
      '<div class="hunt-stage">' +
      '<canvas id="hunt-canvas" width="640" height="400"></canvas>' +
      '<div id="hunt-joystick" class="joystick" aria-label="Move"><div id="hunt-knob" class="knob"></div></div>' +
      '<div class="aim-pad" aria-label="Aim">' +
      '<button type="button" data-aim="0,-1">N</button>' +
      '<button type="button" data-aim="1,-1">NE</button>' +
      '<button type="button" data-aim="1,0">E</button>' +
      '<button type="button" data-aim="1,1">SE</button>' +
      '<button type="button" data-aim="0,1">S</button>' +
      '<button type="button" data-aim="-1,1">SW</button>' +
      '<button type="button" data-aim="-1,0">W</button>' +
      '<button type="button" data-aim="-1,-1">NW</button>' +
      '<button type="button" id="hunt-fire" class="fire-btn">Fire</button>' +
      '</div>' +
      '</div>' +
      '<p class="mini-help">Walk with the left stick, tap the snow, or WASD. Aim with the right pad or arrow keys. Fire sends a shot that stops on trees, rocks, logs, and wrecks. Carry limit 100 lb.</p>' +
      '</div>';

    openModal("WOODS HUNT — WALK AND AIM", html, [
      {
        label: "End Hunt Early",
        cls: "btn-amber",
        onClick: function () {
          if (activeHunt) activeHunt.stop();
        }
      }
    ], false);
    $("modal-card").classList.add("modal-wide");

    const canvas = $("hunt-canvas");
    const yieldMult = state.professionId === "logger" ? 1.25 : 1.0;
    activeHunt = window.MAINE_MINI.createWalkHunt(canvas, {
      ammo: state.ammo,
      yieldMult: yieldMult,
      seconds: 45,
      onUpdate: function (u) {
        if ($("hunt-ammo")) $("hunt-ammo").textContent = "Ammo: " + u.ammo;
        if ($("hunt-meat")) $("hunt-meat").textContent = "Haul: " + u.meat + " / 100 lb";
        if ($("hunt-time")) $("hunt-time").textContent = "Time: " + u.timeLeft + "s";
      },
      onDone: function (res) {
        activeHunt = null;
        state.ammo = res.ammoLeft;
        state.food += res.meatCarried;
        passCampDay(false);
        addLog("Hunted the spruce woods: fired " + res.shots + " shells, hauled back " + res.meatCarried + " lb of fresh meat.", res.meatCarried > 0 ? "good" : "warn");
        $("modal-card").classList.remove("modal-wide");
        openModal("HUNT COMPLETE", '<p>Shots fired: <strong>' + res.shots + '</strong> &bull; Hits: <strong>' + res.hits + '</strong></p><p>Meat brought back to the Iron Sled: <strong>' + res.meatCarried + ' lb</strong>' + (res.rawMeat > 100 ? ' (capped at 100 lb carry limit)' : '') + '.</p>', [
          { label: "Back to Trail", cls: "btn-amber", onClick: closeModal }
        ], true);
      }
    });
    window.MAINE_HUNT = activeHunt;
  }

  const GUIDE_COST = 70;
  const PORTAGE_FUEL = 16;
  const PORTAGE_FOOD = 50;

  function openFinaleChoice() {
    pauseTravel();
    const html =
      '<img class="landmark-art" src="assets/rapids.png" alt="" />' +
      '<p><strong>The St. John River</strong> is the last road to Fort Kent. The old highway bridge is down, and the river runs fast between ice and rock.</p>' +
      '<p>Raft the rapids yourself for a chance at a clean-run bonus, hire a river guide for <strong>' + GUIDE_COST + ' Chips</strong>, or portage the Iron Sled along the old road. Portage costs <strong>' + PORTAGE_FUEL + ' gal diesel</strong>, <strong>' + PORTAGE_FOOD + ' lb food</strong>, and 4 days.</p>';
    openModal("FINAL LEG — ST. JOHN RIVER", html, [
      { label: "Raft the Rapids", cls: "btn-amber", onClick: function () { startRapids(false); } },
      { label: "Hire Guide (" + GUIDE_COST + " Chips)", cls: "btn-journal", disabled: state.chips < GUIDE_COST, onClick: function () {
        state.chips -= GUIDE_COST;
        addLog("Paid " + GUIDE_COST + " Chips for a St. John river guide.", "good");
        startRapids(true);
      } },
      { label: "Portage by Road", cls: "btn-steel", onClick: doPortage }
    ], false);
  }

  function doPortage() {
    state.fuel = Math.max(0, state.fuel - PORTAGE_FUEL);
    state.food = Math.max(0, state.food - PORTAGE_FOOD);
    for (let i = 0; i < 4; i++) passCampDay(false);
    state.finaleDone = true;
    state.rapidsBonus = 0;
    addLog("Portaged the Iron Sled around the St. John rapids. Lost fuel, food, and 4 days.", "warn");
    arriveFortKent();
  }

  function startRapids(guided) {
    const html =
      '<div class="hunt-wrap">' +
      '<div class="hunt-hud"><span id="rapids-progress">Run: 0%</span><span id="rapids-hits">Hits: 0</span><span>' + (guided ? "Guide steering" : "Steer left / right") + '</span></div>' +
      '<canvas id="rapids-canvas" width="640" height="400"></canvas>' +
      '<div class="rapids-controls">' +
      '<button type="button" id="rapids-left" class="btn btn-steel btn-lg">◀ Left</button>' +
      '<button type="button" id="rapids-right" class="btn btn-steel btn-lg">Right ▶</button>' +
      '</div>' +
      '<p class="mini-help">Hold Left or Right, or use arrow keys. Avoid rocks, ice floes, wrecks, and whirlpools.</p>' +
      '</div>';
    openModal(guided ? "ST. JOHN RAPIDS — GUIDED" : "ST. JOHN RAPIDS", html, [], false);
    $("modal-card").classList.add("modal-wide");
    activeRapids = window.MAINE_MINI.createRapids($("rapids-canvas"), {
      guided: guided,
      distance: 2200,
      onUpdate: function (u) {
        if ($("rapids-progress")) $("rapids-progress").textContent = "Run: " + Math.round(u.progress * 100) + "%";
        if ($("rapids-hits")) $("rapids-hits").textContent = "Hits: " + u.hits;
      },
      onHit: function (kind, hits) {
        const foodLoss = Math.min(state.food, kind === "wreck" ? 28 : 16);
        const fuelLoss = Math.min(state.fuel, kind === "ice" ? 4 : 2);
        state.food -= foodLoss;
        state.fuel -= fuelLoss;
        const v = pickRandomAlive();
        if (v) v.hp = Math.max(1, v.hp - (kind === "whirl" ? 8 : 6));
        addLog("Hit a " + kind + " on the St. John. Lost " + foodLoss + " lb food and " + fuelLoss + " gal diesel.", "bad");
      },
      onDone: function (res) {
        activeRapids = null;
        state.finaleDone = true;
        state.rapidsHits = res.hits;
        state.rapidsBonus = (!guided && res.clean) ? 450 : 0;
        if (state.rapidsBonus) addLog("Clean run through the St. John rapids. Bonus +" + state.rapidsBonus + ".", "good");
        else addLog("Reached the Fort Kent landing after " + res.hits + " rapids hit" + (res.hits === 1 ? "" : "s") + ".", res.hits ? "warn" : "good");
        $("modal-card").classList.remove("modal-wide");
        arriveFortKent();
      }
    });
    window.MAINE_RAPIDS = activeRapids;
  }

  function arriveFortKent() {
    const goal = DATA.LANDMARKS[DATA.LANDMARKS.length - 1];
    state.miles = goal.mile;
    state.landmarkIndex = DATA.LANDMARKS.length - 1;
    state.atLandmark = true;
    state.traveling = false;
    setInfoMode("landmark");
    updateHud();
    showVictoryScreen();
  }

  // Rest Modal
  function openRestModal() {
    openModal("MAKE CAMP & REST", '<p>Resting burns no travel diesel and lets your crew recover health and fight off illness. Food is still consumed each day.</p>', [
      { label: "Cancel", cls: "btn-steel", onClick: closeModal },
      { label: "Rest 1 Day", cls: "btn-journal", onClick: function () { doRest(1); } },
      { label: "Rest 2 Days", cls: "btn-amber", onClick: function () { doRest(2); } },
      { label: "Rest 3 Days", cls: "btn-amber", onClick: function () { doRest(3); } }
    ], true);
  }

  function doRest(days) {
    for (let i = 0; i < days; i++) passCampDay(true);
    addLog("Camped for " + days + " day" + (days > 1 ? "s" : "") + ". Crew rested around the diesel heater.", "good");
    closeModal();
    checkDeaths();
    saveGame();
  }

  // Med / Fix Modal
  function openMedFixModal() {
    const sick = state.crew.filter(function (c) { return c.alive && (c.illness || c.hp < 85); });
    const sickHtml = sick.length
      ? sick.map(function (c) {
          return '<div class="store-item"><div class="store-item-info"><strong>' + escapeHtml(c.name) + '</strong><small>Health: ' + c.hp + '% ' + (c.illness ? '&bull; ' + escapeHtml(c.illness.name) : '') + '</small></div>' +
            '<button type="button" class="btn btn-amber btn-xs" data-heal-name="' + escapeHtml(c.name) + '"' + (state.meds <= 0 ? ' disabled' : '') + '>Use Med Kit</button></div>';
        }).join("")
      : '<p>All living crew members are in good health.</p>';

    const html =
      '<p><strong>Field Med Kits:</strong> ' + state.meds + ' &bull; <strong>Rig Spare Parts:</strong> ' + state.parts + ' &bull; <strong>Rig Integrity:</strong> ' + state.rigHp + '%</p>' +
      '<div class="store-grid">' + sickHtml + '</div>' +
      '<div class="store-item" style="margin-top:8px;"><div class="store-item-info"><strong>Repair Iron Sled</strong><small>Restores +45% Rig Integrity using 1 Spare Part kit.</small></div>' +
      '<button type="button" class="btn btn-amber btn-xs" id="btn-fix-rig"' + (state.parts <= 0 || state.rigHp >= 100 ? ' disabled' : '') + '>Repair Rig</button></div>';

    openModal("MEDIC & RIG REPAIR", html, [{ label: "Done", cls: "btn-steel", onClick: closeModal }], true);

    $("modal-body").querySelectorAll("[data-heal-name]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nm = btn.getAttribute("data-heal-name");
        const member = state.crew.find(function (c) { return c.name === nm && c.alive; });
        if (member && state.meds > 0) {
          state.meds -= 1;
          member.illness = null;
          member.hp = Math.min(100, member.hp + 35);
          addLog("Treated " + member.name + " with a Field Med Kit.", "good");
          saveGame();
          openMedFixModal();
        }
      });
    });

    const fixBtn = $("btn-fix-rig");
    if (fixBtn) {
      fixBtn.addEventListener("click", function () {
        if (state.parts > 0 && state.rigHp < 100) {
          state.parts -= 1;
          state.rigHp = Math.min(100, state.rigHp + 45);
          addLog("Repaired the Iron Sled treads and axle (+45% integrity).", "good");
          saveGame();
          openMedFixModal();
        }
      });
    }
  }

  // Options Modal
  function openOptionsModal() {
    openModal("CARAVAN OPTIONS", '<p>Your run auto-saves locally on this device after every day and stop.</p><p>High Score: <strong>' + getHighScore() + '</strong></p>', [
      { label: "Toggle Fullscreen", cls: "btn-steel", onClick: function () { toggleFullscreen(); } },
      { label: "Save Now", cls: "btn-journal", onClick: function () { saveGame(); addLog("Progress saved to device.", "good"); closeModal(); } },
      { label: "Title Screen", cls: "btn-steel", onClick: function () { saveGame(); closeModal(); showScreen("screen-title"); refreshTitleSaveBtn(); } },
      { label: "Abandon Run", cls: "btn-danger", onClick: function () { clearSave(); closeModal(); showScreen("screen-title"); refreshTitleSaveBtn(); } }
    ], true);
  }

  function pickRandomAlive() {
    const alive = aliveCrew();
    if (!alive.length) return null;
    return alive[Math.floor(Math.random() * alive.length)];
  }

  // Camp / Rest day tick
  function passCampDay(isRest) {
    advanceDate(state.date, 1);
    state.daysElapsed += 1;
    const w = rollWeather(state.date.month, state.miles);
    state.weather = w.weather;
    state.temp = w.temp;

    const alive = aliveCrew();
    const rat = getRations();
    const foodNeeded = alive.length * rat.lbPerPerson;
    if (state.food >= foodNeeded) {
      state.food -= foodNeeded;
    } else {
      state.food = 0;
      alive.forEach(function (c) { c.hp = Math.max(0, c.hp - 8); });
    }

    const medicBonus = state.professionId === "medic" ? 5 : 0;
    const loggerBonus = state.professionId === "logger" ? 3 : 0;
    alive.forEach(function (c) {
      if (isRest) {
        c.hp = Math.min(100, c.hp + 9 + medicBonus + loggerBonus);
        if (c.illness && Math.random() < (0.35 + (state.professionId === "medic" ? 0.25 : 0))) {
          addLog(c.name + " recovered from " + c.illness.name + ".", "good");
          c.illness = null;
        }
      }
    });
    updateHud();
  }

  // Travel loop
  function startTravel() {
    if (!state || state.finished) return;
    const lm = DATA.LANDMARKS[state.landmarkIndex];
    const presque = DATA.LANDMARKS.find(function (x) { return x.id === "presque_isle"; });
    if (!state.finaleDone && presque && state.crossedRivers.presque_isle && state.miles >= presque.mile && lm && lm.id === "fort_kent") {
      openFinaleChoice();
      return;
    }
    if (state.atLandmark) {
      if (lm.type === "river" && !state.crossedRivers[lm.id]) {
        openRiverCrossing(lm);
        return;
      }
      if (lm.id === "presque_isle" && state.crossedRivers[lm.id] && !state.finaleDone) {
        openFinaleChoice();
        return;
      }
      if (lm.type === "goal") {
        showVictoryScreen();
        return;
      }
      leaveLandmark();
    }
    state.traveling = true;
    updateHud();
    if (travelTimer) clearInterval(travelTimer);
    travelTimer = setInterval(stepTravelDay, 900);
  }

  function leaveLandmark() {
    state.atLandmark = false;
    if (state.landmarkIndex < DATA.LANDMARKS.length - 1) {
      state.landmarkIndex += 1;
    }
    setInfoMode("landmark");
    updateHud();
  }

  function pauseTravel() {
    if (state) state.traveling = false;
    if (travelTimer) {
      clearInterval(travelTimer);
      travelTimer = null;
    }
    updateHud();
  }

  function stepTravelDay() {
    if (!state || !state.traveling || state.finished) return;
    window.MAINE_SFX.step();

    advanceDate(state.date, 1);
    state.daysElapsed += 1;
    const w = rollWeather(state.date.month, state.miles);
    state.weather = w.weather;
    state.temp = w.temp;

    const pace = getPace();
    const rat = getRations();
    const alive = aliveCrew();
    if (alive.length === 0) {
      pauseTravel();
      showGameOver();
      return;
    }

    // Fuel & distance
    let milesToday = 0;
    const fuelBurn = +(3.2 * pace.fuelMult * state.weather.fuelMod).toFixed(1);
    if (state.fuel > 0) {
      state.fuel = Math.max(0, +(state.fuel - fuelBurn).toFixed(1));
      const baseMi = pace.minMi + Math.random() * (pace.maxMi - pace.minMi);
      const rigMod = state.rigHp < 35 ? 0.65 : 1.0;
      milesToday = Math.max(3, Math.round(baseMi * state.weather.speedMod * rigMod));
    } else {
      milesToday = 3 + Math.floor(Math.random() * 3);
    }

    // Rig wear
    state.rigHp = Math.max(10, state.rigHp - Math.round(pace.wear * (state.weather.id === "mud" ? 1.5 : 1)));

    // Food & health
    const foodNeeded = alive.length * rat.lbPerPerson;
    let starving = false;
    if (state.food >= foodNeeded) {
      state.food -= foodNeeded;
    } else {
      state.food = 0;
      starving = true;
    }

    const gearShort = state.temp < 22 && state.gear < alive.length;
    const paceDrain = pace.id === "grueling" ? -4 : pace.id === "hard" ? -1 : 1;

    alive.forEach(function (c) {
      let delta = rat.healthDelta + paceDrain;
      if (starving) delta -= 9;
      if (gearShort) delta -= 4;
      if (state.weather.id === "blizzard") delta -= 3;
      if (state.weather.id === "toxic") delta -= 4;
      if (c.illness) delta -= (c.illness.severity * 3);
      c.hp = Math.max(0, Math.min(100, c.hp + delta));

      // Chance of new illness
      if (!c.illness && Math.random() < (gearShort ? 0.08 : state.weather.id === "toxic" ? 0.09 : 0.025)) {
        const ill = gearShort ? DATA.ILLNESSES[0] : (state.weather.id === "toxic" ? DATA.ILLNESSES[2] : DATA.ILLNESSES[Math.floor(Math.random() * DATA.ILLNESSES.length)]);
        c.illness = ill;
        addLog(c.name + " came down with " + ill.name + "!", "bad");
      }
    });

    // Advance miles & check landmark arrival
    const targetLm = DATA.LANDMARKS[state.landmarkIndex];
    state.miles += milesToday;
    if (state.miles >= targetLm.mile) {
      state.miles = targetLm.mile;
      state.atLandmark = true;
      pauseTravel();
      addLog("Arrived at " + targetLm.name + " (Mile " + targetLm.mile + ").", "good");
      setInfoMode("landmark");
      saveGame();
      if (targetLm.type === "goal") {
        showVictoryScreen();
        return;
      }
      if (targetLm.type === "river") {
        openRiverCrossing(targetLm);
        return;
      }
      if (targetLm.type === "outpost") {
        openModal("ARRIVED AT " + targetLm.name.toUpperCase(), '<p>' + escapeHtml(targetLm.blurb) + '</p>', [
          { label: "Open Trading Post", cls: "btn-amber", onClick: function () { openStoreModal(targetLm, false); } },
          { label: "Explore / Talk", cls: "btn-journal", onClick: closeModal }
        ], true);
        return;
      }
    } else if (Math.random() < 0.24) {
      // Random Trail Event
      triggerRandomEvent();
    }

    checkDeaths();
    if (infoMode === "landmark" || infoMode === "status") renderInfoPanel();
    updateHud();
    saveGame();
  }

  function triggerRandomEvent() {
    pauseTravel();
    const roll = Math.random();
    if (roll < 0.2) {
      // Raiders
      const bribe = 40;
      window.MAINE_SFX.alert();
      openModal("I-95 RAIDERS!", '<p>Three snow-buggies block the overpass ahead, waving shotguns. Their leader demands ' + bribe + ' ' + DATA.CURRENCY + ' or a fight.</p>', [
        {
          label: "Fight Back (-6 Ammo)",
          cls: "btn-amber",
          disabled: state.ammo < 6,
          onClick: function () {
            state.ammo -= 6;
            if (Math.random() < 0.78) {
              const lootFuel = 8;
              state.fuel += lootFuel;
              addLog("Drove off the raiders and siphoned " + lootFuel + " gal of diesel from a ditched buggy!", "good");
            } else {
              const v = pickRandomAlive();
              if (v) v.hp = Math.max(5, v.hp - 22);
              addLog("Chased off the raiders, but " + (v ? v.name : "a crew member") + " took a graze.", "warn");
            }
            closeModal();
          }
        },
        {
          label: "Pay Toll (" + bribe + " " + DATA.CURRENCY + ")",
          cls: "btn-journal",
          disabled: state.chips < bribe,
          onClick: function () {
            state.chips -= bribe;
            addLog("Paid " + bribe + " Chips toll to pass the overpass raiders safely.", "warn");
            closeModal();
          }
        },
        {
          label: "Floor It & Flee",
          cls: "btn-steel",
          onClick: function () {
            state.fuel = Math.max(0, state.fuel - 5);
            state.rigHp = Math.max(15, state.rigHp - 15);
            const stolen = Math.min(state.food, 30);
            state.food -= stolen;
            addLog("Rammed past the barricade! Lost " + stolen + " lb food and took 15% rig damage.", "bad");
            closeModal();
          }
        }
      ], false);
    } else if (roll < 0.42) {
      // Breakdown
      const partsNames = ["Broken Front Axle", "Snapped Track Belt", "Dead Glow-Plug Alternator"];
      const issue = partsNames[Math.floor(Math.random() * partsNames.length)];
      if (state.professionId === "mechanic" && Math.random() < 0.4) {
        addLog(issue + " — your Mill Mechanic patched it up on the spot with zero parts spent!", "good");
        return;
      }
      window.MAINE_SFX.alert();
      openModal("RIG BREAKDOWN: " + issue.toUpperCase(), '<p>The Iron Sled grinds to a halt in the drifts with a <strong>' + issue + '</strong>.</p>', [
        {
          label: "Use Spare Part (" + state.parts + " left)",
          cls: "btn-amber",
          disabled: state.parts <= 0,
          onClick: function () {
            state.parts -= 1;
            state.rigHp = Math.min(100, state.rigHp + 20);
            addLog("Fixed the " + issue + " using 1 Spare Part kit.", "good");
            closeModal();
          }
        },
        {
          label: "Jury-Rig (Lose 2 Days)",
          cls: "btn-steel",
          onClick: function () {
            passCampDay(false);
            passCampDay(false);
            state.rigHp = Math.max(15, state.rigHp - 12);
            addLog("Spent 2 days jury-rigging the " + issue + ". Holding together for now.", "warn");
            closeModal();
          }
        }
      ], false);
    } else if (roll < 0.62) {
      // Abandoned Cache
      const scavMult = state.professionId === "scavenger" ? 1.5 : 1.0;
      const foundFuel = Math.round((8 + Math.floor(Math.random() * 10)) * scavMult);
      const foundFood = Math.round((25 + Math.floor(Math.random() * 35)) * scavMult);
      state.fuel += foundFuel;
      state.food += foundFood;
      addLog("Found an intact DOT plow shed! Salvaged " + foundFuel + " gal Diesel and " + foundFood + " lb canned Food.", "good");
      openModal("ABANDONED CACHE FOUND!", '<p>Half-buried behind a collapsed Maine DOT salt shed, your crew found usable supplies:</p><p><strong>+' + foundFuel + ' gal Diesel Fuel</strong> &bull; <strong>+' + foundFood + ' lb Food</strong></p>', [
        { label: "Load It Up", cls: "btn-amber", onClick: closeModal }
      ], true);
    } else if (roll < 0.78) {
      // Wolves or Toxic Snow
      const v = pickRandomAlive();
      if (state.ammo >= 3) {
        state.ammo -= 3;
        addLog("Timber wolves circled the camp at dusk. Fired 3 warning shells and drove them back into the pines.", "warn");
      } else {
        if (v) v.hp = Math.max(5, v.hp - 18);
        const lostFood = Math.min(state.food, 25);
        state.food -= lostFood;
        addLog("Wolves raided the trailer in the dark! Lost " + lostFood + " lb food and " + (v ? v.name : "a crew member") + " was bitten.", "bad");
      }
      updateHud();
    } else if (roll < 0.9) {
      // Roadside Trade
      openRoadsideTrade();
    } else {
      // Lost Crew Member
      const v = pickRandomAlive();
      if (v) {
        passCampDay(false);
        addLog(v.name + " wandered off scouting a frozen culvert. Lost 1 day tracking them back safely.", "warn");
      }
      updateHud();
    }
  }

  function checkDeaths() {
    const newlyDead = state.crew.filter(function (c) { return c.alive && c.hp <= 0; });
    if (newlyDead.length === 0) return;
    pauseTravel();
    const person = newlyDead[0];
    person.alive = false;
    person.hp = 0;
    const cause = person.illness ? person.illness.name : "exposure on the northern run";
    window.MAINE_SFX.alert();
    const defaultEpi = "Here lies " + person.name + ". Lost to " + cause + " at Mile " + Math.round(state.miles) + ".";
    const html =
      '<div class="tombstone-box">' +
      '<div style="font-size:12px;letter-spacing:1.5px;color:#b8c4cc;">R.I.P.</div>' +
      '<h3 style="margin:6px 0;">' + escapeHtml(person.name) + '</h3>' +
      '<div style="font-size:12px;">' + escapeHtml(formatDate(state.date)) + ' &bull; Mile ' + Math.round(state.miles) + '</div>' +
      '<input id="epitaph-input" type="text" maxlength="80" value="' + escapeHtml(defaultEpi) + '" />' +
      '</div>' +
      '<p style="text-align:center;">Write an epitaph for the roadside marker.</p>';

    openModal("CREW MEMBER LOST", html, [
      {
        label: "Place Marker & Continue",
        cls: "btn-amber",
        onClick: function () {
          const epi = ($("epitaph-input") && $("epitaph-input").value.trim()) || defaultEpi;
          state.tombstones.push({ name: person.name, mile: Math.round(state.miles), date: formatDate(state.date), epitaph: epi });
          addLog(person.name + " died of " + cause + ". Marker placed: '" + epi + "'", "bad");
          closeModal();
          if (aliveCrew().length === 0) {
            showGameOver();
          } else {
            checkDeaths();
          }
        }
      }
    ], false);
  }

  function showGameOver() {
    state.finished = true;
    clearSave();
    openModal("CARAVAN LOST IN THE FREEZE", '<p>All five members of your caravan have perished along the I-95 corridor at Mile ' + Math.round(state.miles) + ' of ' + DATA.TOTAL_MILES + '.</p><p>The Iron Sled sits silent under the drifting Maine snow.</p>', [
      { label: "Try Again", cls: "btn-amber", onClick: function () { closeModal(); setupStep = 1; showScreen("screen-setup"); renderSetup(); } },
      { label: "Title Screen", cls: "btn-steel", onClick: function () { closeModal(); showScreen("screen-title"); refreshTitleSaveBtn(); } }
    ], false);
  }

  function showVictoryScreen() {
    state.finished = true;
    clearSave();
    window.MAINE_SFX.win();
    const prof = getProfession(state.professionId);
    const survivors = aliveCrew().length;
    const survPts = survivors * 500;
    const rigPts = Math.round(state.rigHp * 4);
    const supplyPts = Math.round(state.food * 0.5 + state.fuel * 3 + state.parts * 40 + state.meds * 40 + state.ammo * 1 + state.gear * 20);
    const chipPts = Math.round(state.chips * 0.5);
    const rapidsPts = state.rapidsBonus || 0;
    const rawTotal = survPts + rigPts + supplyPts + chipPts + rapidsPts;
    const finalScore = Math.round(rawTotal * prof.multiplier);
    setHighScore(finalScore);

    const html =
      '<p><strong>YOU MADE IT TO FORT KENT SAFE HAVEN!</strong></p>' +
      '<p>' + escapeHtml(DATA.LANDMARKS[DATA.LANDMARKS.length - 1].blurb) + '</p>' +
      '<table class="score-table">' +
      '<tr><td>Surviving Crew (' + survivors + '/5)</td><td>' + survPts + '</td></tr>' +
      '<tr><td>Iron Sled Condition (' + state.rigHp + '%)</td><td>' + rigPts + '</td></tr>' +
      '<tr><td>Remaining Supplies</td><td>' + supplyPts + '</td></tr>' +
      '<tr><td>Remaining ' + DATA.CURRENCY + ' (' + state.chips + ')</td><td>' + chipPts + '</td></tr>' +
      '<tr><td>St. John rapids bonus</td><td>' + rapidsPts + '</td></tr>' +
      '<tr><td>Profession Multiplier (' + escapeHtml(prof.name) + ')</td><td>&times; ' + prof.multiplier.toFixed(1) + '</td></tr>' +
      '<tr class="score-total"><td><strong>FINAL TRAIL SCORE</strong></td><td><strong>' + finalScore + '</strong></td></tr>' +
      '</table>';

    openModal("FORT KENT REACHED — FINAL SCORE", html, [
      { label: "Play Again", cls: "btn-amber", onClick: function () { closeModal(); setupStep = 1; showScreen("screen-setup"); renderSetup(); } },
      { label: "Title Screen", cls: "btn-steel", onClick: function () { closeModal(); showScreen("screen-title"); refreshTitleSaveBtn(); } }
    ], false);
  }

  function refreshTitleSaveBtn() {
    const saved = loadSave();
    $("btn-continue-save").classList.toggle("hidden", !saved);
    const hi = getHighScore();
    $("title-highscore").textContent = (hi > 0 ? "Best Score: " + hi + " • " : "") + "Offline • Landscape • No Ads";
  }

  // Main animation loop for title & travel canvases
  function fitCanvas(canvas) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function animationLoop() {
    animTick += 1;
    if ($("screen-title").classList.contains("screen-active")) {
      fitCanvas($("title-canvas"));
      ART.renderTitleScene($("title-canvas"), animTick);
    } else if ($("screen-game").classList.contains("screen-active") && state) {
      if (state.traveling) {
        const paceSpeed = state.pace === "grueling" ? 3.2 : state.pace === "hard" ? 2.3 : 1.5;
        state.visualScroll = (state.visualScroll || 0) + (state.fuel > 0 ? paceSpeed : 0.6);
      }
      fitCanvas($("travel-canvas"));
      ART.renderTravelScene($("travel-canvas"), state, animTick);
    }
    requestAnimationFrame(animationLoop);
  }

  // Wire up UI events
  function init() {
    ART.injectIcons();
    refreshTitleSaveBtn();

    $("btn-new-game").addEventListener("click", function () {
      window.MAINE_SFX.click();
      setupStep = 1;
      showScreen("screen-setup");
      renderSetup();
    });

    $("btn-continue-save").addEventListener("click", function () {
      window.MAINE_SFX.click();
      const saved = loadSave();
      if (saved) {
        state = saved;
        state.traveling = false;
        showScreen("screen-game");
        setInfoMode("landmark");
        renderLog();
        updateHud();
      }
    });

    $("btn-title-guide").addEventListener("click", function () {
      window.MAINE_SFX.click();
      const html = DATA.GUIDE_PAGES.map(function (g) {
        return '<p><strong>' + escapeHtml(g.title) + '</strong><br>' + escapeHtml(g.body) + '</p>';
      }).join("");
      openModal("NORTH OF PORTLAND — FIELD GUIDE", html, [{ label: "Close", cls: "btn-amber", onClick: closeModal }], true);
    });

    $("btn-title-fs").addEventListener("click", toggleFullscreen);
    $("btn-rotate-fs").addEventListener("click", toggleFullscreen);
    document.querySelectorAll(".btn-fs-toggle").forEach(function (b) {
      b.addEventListener("click", toggleFullscreen);
    });

    $("btn-setup-back").addEventListener("click", function () {
      window.MAINE_SFX.click();
      if (setupStep > 1) {
        setupStep -= 1;
        renderSetup();
      } else {
        showScreen("screen-title");
      }
    });

    $("btn-setup-next").addEventListener("click", function () {
      window.MAINE_SFX.click();
      if (setupStep < 3) {
        setupStep += 1;
        renderSetup();
      } else {
        startNewRun();
      }
    });

    $("btn-info-prev").addEventListener("click", function () {
      window.MAINE_SFX.click();
      if (infoPages.length > 1) {
        infoPageIdx = (infoPageIdx - 1 + infoPages.length) % infoPages.length;
        renderInfoPanel();
      }
    });

    $("btn-info-next").addEventListener("click", function () {
      window.MAINE_SFX.click();
      if (infoPages.length > 1) {
        infoPageIdx = (infoPageIdx + 1) % infoPages.length;
        renderInfoPanel();
      }
    });

    $("btn-continue").addEventListener("click", function () {
      window.MAINE_SFX.click();
      if (state.traveling) pauseTravel();
      else startTravel();
    });

    $("btn-options").addEventListener("click", function () {
      window.MAINE_SFX.click();
      openOptionsModal();
    });

    $("btn-modal-close").addEventListener("click", function () {
      window.MAINE_SFX.click();
      closeModal();
    });

    $("btn-sound-toggle").addEventListener("click", function () {
      sfxEnabled = !sfxEnabled;
      $("btn-sound-toggle").textContent = "SFX: " + (sfxEnabled ? "On" : "Off");
    });

    document.querySelectorAll(".hud-icon-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!state) return;
        window.MAINE_SFX.click();
        const act = btn.getAttribute("data-action");
        if (act === "trade") {
          pauseTravel();
          const lm = DATA.LANDMARKS[state.landmarkIndex];
          if (state.atLandmark && lm.type === "outpost") openStoreModal(lm, false);
          else openRoadsideTrade();
        } else if (act === "rest") {
          pauseTravel();
          openRestModal();
        } else if (act === "hunt") {
          pauseTravel();
          openHuntModal();
        } else if (act === "heal") {
          pauseTravel();
          openMedFixModal();
        } else {
          setInfoMode(act);
        }
      });
    });

    requestAnimationFrame(animationLoop);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
