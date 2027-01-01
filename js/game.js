/* The Long Road North: Maine Trail (v3) — Full 2,000-Mile Deluxe Survival Engine */
(function () {
  const DATA = window.MAINE_DATA;
  const ART = window.MAINE_ART;
  const MINI = window.MAINE_MINI;

  const SAVE_KEY = "maine_trail_save_v3";
  const SCORES_KEY = "maine_trail_scores_v3";
  const TOMBS_KEY = "maine_trail_tombstones_v3";

  let state = null;
  let setupDraft = { step: 1, routeId: "miami", profId: "mechanic", crewSize: 5, names: DATA.DEFAULT_NAMES.slice(), month: 4 };
  let soundOn = true;
  let audioCtx = null;
  let tick = 0;
  let travelTimer = null;
  let activeMini = null;

  const $ = function (id) { return document.getElementById(id); };

  // --- Audio (WebAudio retro beeps, 100% offline) ---
  function getAudio() {
    if (!soundOn) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
    return audioCtx;
  }
  function beep(freq, dur, type, vol) {
    try {
      const ac = getAudio();
      if (!ac) return;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || "square";
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.06, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + dur);
    } catch (_) {}
  }
  window.MAINE_SFX = {
    click: function () { beep(520, 0.05, "triangle", 0.05); },
    good:  function () { beep(520, 0.08, "triangle", 0.07); setTimeout(function () { beep(740, 0.12, "triangle", 0.07); }, 80); },
    bad:   function () { beep(210, 0.14, "sawtooth", 0.07); setTimeout(function () { beep(150, 0.18, "sawtooth", 0.07); }, 110); },
    shot:  function () { beep(140, 0.09, "sawtooth", 0.09); }
  };

  // --- Helpers ---
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function getLandmark(id) {
    return DATA.LANDMARKS.find(function (l) { return l.id === id; }) || DATA.LANDMARKS[0];
  }
  function getProfession(id) {
    return DATA.PROFESSIONS.find(function (p) { return p.id === id; }) || DATA.PROFESSIONS[0];
  }
  function getPace() {
    return DATA.PACES.find(function (p) { return p.id === state.pace; }) || DATA.PACES[1];
  }
  function getRations() {
    return DATA.RATIONS.find(function (r) { return r.id === state.rations; }) || DATA.RATIONS[0];
  }
  function aliveCrew() {
    return state ? state.party.filter(function (m) { return m.alive; }) : [];
  }
  function partyHealthLabel() {
    const alive = aliveCrew();
    if (!alive.length) return "Lost (0/5)";
    const avg = alive.reduce(function (s, m) { return s + m.hp; }, 0) / alive.length;
    const lbl = avg >= 75 ? "Good" : (avg >= 50 ? "Fair" : (avg >= 28 ? "Poor" : "Critical"));
    return lbl + " (" + alive.length + "/" + state.party.length + ")";
  }
  function formatDate(d) {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return months[d.month - 1] + " " + d.day + ", " + d.year;
  }
  function advanceDate(d, days) {
    const dim = [31,28,31,30,31,30,31,31,30,31,30,31];
    let m = d.month, day = d.day + days, y = d.year;
    while (day > dim[m - 1]) {
      day -= dim[m - 1];
      m += 1;
      if (m > 12) { m = 1; y += 1; }
    }
    return { year: y, month: m, day: day };
  }
  function legDistance(fromLm, toLm) {
    if (!fromLm || !toLm) return 50;
    const pair = fromLm.id + "->" + toLm.id;
    if (DATA.LEG_OVERRIDES && DATA.LEG_OVERRIDES[pair]) return DATA.LEG_OVERRIDES[pair];
    return Math.max(25, Math.abs((toLm.mile || 0) - (fromLm.mile || 0)));
  }

  // --- Storage: Save, Top Ten High Scores, Persistent Tombstones ---
  function saveGame() {
    if (!state || state.ended) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
  }
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }
  function clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  }
  function getHighScores() {
    try {
      const raw = localStorage.getItem(SCORES_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch (_) {}
    return DATA.DEFAULT_HIGH_SCORES.slice();
  }
  function recordHighScore(entry) {
    const list = getHighScores();
    list.push(entry);
    list.sort(function (a, b) { return b.score - a.score; });
    const top10 = list.slice(0, 10);
    try { localStorage.setItem(SCORES_KEY, JSON.stringify(top10)); } catch (_) {}
    return top10;
  }
  function getTombstones() {
    try {
      const raw = localStorage.getItem(TOMBS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }
  function saveTombstone(tomb) {
    const list = getTombstones();
    list.push(tomb);
    const trimmed = list.slice(-25);
    try { localStorage.setItem(TOMBS_KEY, JSON.stringify(trimmed)); } catch (_) {}
  }

  // --- Weather (Latitude + Month aware: warm FL -> cold/snowy ME) ---
  function rollWeather(month, lat, lon) {
    const reg = DATA.region(lat, lon);
    const season = Math.sin(((month - 3.5) / 12) * Math.PI * 2);
    let base = 76 - (lat - 25) * 1.45 + season * 20;
    if (reg === "desert") base += 10;
    if (reg === "plains") base -= 4;
    if (lat > 38.5 && lon < -118 && lon > -122) base -= 14; // Donner Pass cold!
    const temp = Math.round(base + (Math.random() - 0.5) * 18);
    const r = Math.random();
    if (temp <= 26) {
      if (r < 0.34) return { id: "blizzard", temp: temp - 6 };
      if (r < 0.72) return { id: "snow", temp: temp };
      return { id: "cold_clear", temp: temp };
    }
    if (temp <= 42) {
      if (r < 0.28) return { id: "snow", temp: temp };
      if (r < 0.52) return { id: "fog", temp: temp };
      if (r < 0.72) return { id: "rain", temp: temp };
      return { id: "cool_clear", temp: temp };
    }
    if (reg === "desert" && temp >= 86) {
      return { id: r < 0.28 ? "storm" : "warm_clear", temp: temp };
    }
    if (r < 0.22) return { id: "storm", temp: temp - 4 };
    if (r < 0.44) return { id: "rain", temp: temp - 2 };
    if (r < 0.56) return { id: "fog", temp: temp };
    return { id: temp >= 76 ? "warm_clear" : "cool_clear", temp: temp };
  }

  // --- Screen & Modal Management ---
  function showScreen(id) {
    ["screen-title", "screen-setup", "screen-game"].forEach(function (sid) {
      const el = $(sid);
      if (el) el.classList.toggle("screen-active", sid === id);
    });
  }
  function openModal(title, bodyHtml, actions, allowClose) {
    $("modal-card").classList.remove("modal-map", "modal-classic");
    $("modal-title").textContent = title;
    $("modal-body").innerHTML = bodyHtml;
    const actEl = $("modal-actions");
    actEl.innerHTML = "";
    (actions || []).forEach(function (a) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn " + (a.cls || "btn-olive");
      b.textContent = a.label;
      if (a.disabled) b.disabled = true;
      b.addEventListener("click", function () {
        if (window.MAINE_SFX) window.MAINE_SFX.click();
        if (a.onClick) a.onClick();
      });
      actEl.appendChild(b);
    });
    $("btn-modal-close").classList.toggle("hidden", !allowClose);
    $("modal-backdrop").classList.remove("hidden");
  }
  function closeModal() {
    if (activeMini && activeMini.stop) {
      const m = activeMini; activeMini = null; m.stop();
    }
    $("modal-backdrop").classList.add("hidden");
    $("modal-body").innerHTML = "";
    $("modal-actions").innerHTML = "";
  }

  // --- Log ---
  function addLog(text, kind) {
    if (!state) return;
    state.log.unshift({ date: formatDate(state.date), text: text, kind: kind || "" });
    if (state.log.length > 45) state.log.length = 45;
    renderLog();
  }
  function renderLog() {
    const el = $("travel-log");
    if (!el || !state) return;
    el.innerHTML = state.log.slice(0, 14).map(function (e) {
      return '<div class="log-entry ' + e.kind + '"><strong>' + escapeHtml(e.date) + ':</strong> ' + escapeHtml(e.text) + '</div>';
    }).join("");
  }

  // --- Title Top Ten & Field Guide ---
  function openTopTenModal(highlightName) {
    const rows = getHighScores().map(function (s, i) {
      const isMe = highlightName && s.name === highlightName;
      return '<tr class="' + (isMe ? 'me' : '') + '"><td>#' + (i + 1) + '</td><td>' + escapeHtml(s.name) +
        '</td><td>' + s.score + '</td><td>' + (s.survivors || 0) + '/5</td><td>' + escapeHtml(s.date || "") + '</td></tr>';
    }).join("");
    openModal(
      "TOP TEN CARAVAN SCORES",
      '<p>Highest-scoring caravans to reach Fort Kent Safe Haven across the 2,000-mile East Coast route.</p>' +
      '<table class="score-table"><thead><tr><th>Rank</th><th>Leader</th><th>Score</th><th>Crew</th><th>Arrival</th></tr></thead><tbody>' + rows + '</tbody></table>',
      [{ label: "Close", cls: "btn-amber", onClick: closeModal }],
      true
    );
  }
  function openGuideModal(filterRoute) {
    const active = typeof filterRoute === "string" ? filterRoute : "all";
    const tabs = [
      { id: "all", label: "All (" + DATA.LANDMARKS.length + ")" },
      { id: "miami", label: "Miami" },
      { id: "nola", label: "New Orleans" },
      { id: "la", label: "Los Angeles" },
      { id: "sf", label: "San Francisco" }
    ];
    const items = DATA.LANDMARKS.filter(function (lm) {
      if (active === "all") return true;
      if (active === "miami") return !lm.route;
      if (active === "nola") return lm.route === "nola" || (!lm.route && lm.mile >= 915);
      if (active === "la") return lm.route === "la" || (!lm.route && lm.mile >= 1355);
      if (active === "sf") return lm.route === "sf" || (!lm.route && lm.mile >= 1595);
      return true;
    });
    const html = '<div class="guide-tabs">' + tabs.map(function (t) {
      return '<button type="button" class="btn btn-xs ' + (t.id === active ? 'btn-amber' : 'btn-olive') + '" data-gtab="' + t.id + '">' + t.label + '</button>';
    }).join("") + '</div>' +
    '<div class="guide-list">' + items.map(function (lm) {
      const reg = DATA.region(lm.lat, lm.lon);
      const badges = [lm.state, reg.toUpperCase()];
      if (lm.store) badges.push("STORE");
      if (lm.river) badges.push("RIVER");
      if (lm.fork) badges.push("FORK");
      return '<div class="guide-entry"><div class="guide-head"><strong>' + escapeHtml(lm.name) + '</strong><span>' + badges.join(" &bull; ") + '</span></div>' +
        '<p>' + escapeHtml(lm.desc) + '</p></div>';
    }).join("") + '</div>';
    openModal("FIELD GUIDE — ALL " + DATA.LANDMARKS.length + " TRAIL LOCATIONS", html, [{ label: "Close", cls: "btn-amber", onClick: closeModal }], true);
    $("modal-body").querySelectorAll("[data-gtab]").forEach(function (b) {
      b.addEventListener("click", function () { openGuideModal(b.getAttribute("data-gtab")); });
    });
  }

  // --- Setup Wizard ---
  function renderSetup() {
    const body = $("setup-body");
    const stepLbl = $("setup-step-label");
    const nextBtn = $("btn-setup-next");
    stepLbl.textContent = "Step " + setupDraft.step + " of 4";
    nextBtn.textContent = setupDraft.step === 4 ? "Outfitter Store \u2192" : "Next \u2192";

    const route = DATA.ROUTES[setupDraft.routeId] || DATA.ROUTES.miami;
    const stripTitle = document.querySelector("#screen-setup .strip-title");
    if (stripTitle) stripTitle.textContent = "CARAVAN PREPARATION \u2014 " + route.name.toUpperCase() + " (" + route.totalMiles.toLocaleString() + " MI)";

    if (setupDraft.step === 1) {
      const routes = Object.keys(DATA.ROUTES).map(function (k) { return DATA.ROUTES[k]; });
      body.innerHTML = '<h2>1. Choose Starting City &amp; Route to Fort Kent, Maine</h2>' +
        '<p>Pick your starting region. Western cross-country routes are longer (45&ndash;50 min) with deserts, mountain passes, and higher stakes.</p>' +
        '<div class="choice-grid choice-grid-routes">' + routes.map(function (rt) {
          const sel = rt.id === setupDraft.routeId ? " selected" : "";
          return '<button type="button" class="choice-card route-card' + sel + '" data-route="' + rt.id + '">' +
            '<strong>' + escapeHtml(rt.name) + '</strong>' +
            '<span class="tag">' + rt.totalMiles.toLocaleString() + ' mi &bull; ~' + rt.estMinutes + ' min &bull; ' + escapeHtml(rt.diff) + '</span>' +
            '<small>' + escapeHtml(rt.desc) + '</small></button>';
        }).join("") + '</div>';
      body.querySelectorAll("[data-route]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          setupDraft.routeId = btn.getAttribute("data-route");
          renderSetup();
        });
      });
    } else if (setupDraft.step === 2) {
      body.innerHTML = '<h2>2. Choose Your Caravan Leader (12 Backgrounds)</h2>' +
        '<p>Your trade determines starting Chips, survival perks, and Top Ten score multiplier:</p>' +
        '<div class="choice-grid choice-grid-leaders">' + DATA.PROFESSIONS.map(function (p) {
          const sel = p.id === setupDraft.profId ? " selected" : "";
          const totalC = p.chips + (route.startChipsBonus || 0);
          return '<button type="button" class="choice-card leader-card' + sel + '" data-prof="' + p.id + '">' +
            '<strong>' + escapeHtml(p.name) + '</strong>' +
            '<span class="tag">' + totalC + 'c &bull; ' + p.scoreMult.toFixed(2).replace(/\.00$/, ".0") + 'x</span>' +
            '<small>' + escapeHtml(p.perk) + '</small></button>';
        }).join("") + '</div>';
      body.querySelectorAll("[data-prof]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          setupDraft.profId = btn.getAttribute("data-prof");
          renderSetup();
        });
      });
    } else if (setupDraft.step === 3) {
      let opts = "";
      for (let n = 2; n <= 10; n++) {
        opts += '<option value="' + n + '"' + (n === setupDraft.crewSize ? ' selected' : '') + '>' + n + ' People</option>';
      }
      const names = setupDraft.names.slice(0, setupDraft.crewSize);
      body.innerHTML = '<h2>3. Choose Crew Size (2&ndash;10) &amp; Names</h2>' +
        '<div class="crew-size-bar"><label for="setup-crew-size">Crew Size:</label>' +
        '<select id="setup-crew-size">' + opts + '</select>' +
        '<span class="crew-hint">Larger crews haul more meat &amp; salvage faster, but burn more rations and need more winter coats.</span></div>' +
        '<div class="name-grid-multi">' + names.map(function (n, idx) {
          return '<div class="name-field"><label>' + (idx === 0 ? "Leader" : "Crew #" + (idx + 1)) + '</label>' +
            '<input type="text" maxlength="16" data-nidx="' + idx + '" value="' + escapeHtml(n) + '" /></div>';
        }).join("") + '</div>';
      $("setup-crew-size").addEventListener("change", function () {
        setupDraft.crewSize = Math.max(2, Math.min(10, Number(this.value) || 5));
        renderSetup();
      });
      body.querySelectorAll("[data-nidx]").forEach(function (inp) {
        inp.addEventListener("input", function () {
          setupDraft.names[Number(inp.getAttribute("data-nidx"))] = inp.value;
        });
      });
    } else {
      body.innerHTML = '<h2>4. Choose Departure Month from ' + escapeHtml(route.short) + '</h2>' +
        '<p>Later departures face brutal northern Maine blizzards &mdash; and earn a higher score multiplier!</p>' +
        '<div class="choice-grid choice-grid-6">' + DATA.START_MONTHS.map(function (m) {
          const sel = m.id === setupDraft.month ? " selected" : "";
          return '<button type="button" class="choice-card month-card' + sel + '" data-mo="' + m.id + '">' +
            '<strong>' + escapeHtml(m.name) + '</strong>' +
            '<span class="tag">' + m.scoreMult + 'x Bonus</span>' +
            '<small>' + escapeHtml(m.note) + '</small></button>';
        }).join("") + '</div>';
      body.querySelectorAll("[data-mo]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          setupDraft.month = Number(btn.getAttribute("data-mo"));
          renderSetup();
        });
      });
    }
  }

  function startNewRun() {
    const prof = getProfession(setupDraft.profId);
    const route = DATA.ROUTES[setupDraft.routeId] || DATA.ROUTES.miami;
    const startLm = getLandmark(route.startId);
    const nextLm = getLandmark(startLm.nextId);
    const w0 = rollWeather(setupDraft.month, startLm.lat, startLm.lon);
    state = {
      routeId: route.id,
      routeTotalMiles: route.totalMiles,
      professionId: prof.id,
      startMonth: setupDraft.month,
      crewSize: setupDraft.crewSize || 5,
      chips: prof.chips + (route.startChipsBonus || 0),
      date: { year: 2049, month: setupDraft.month, day: 1 },
      days: 0,
      miles: 0,
      currentLandmarkId: startLm.id,
      nextLandmarkId: nextLm.id,
      legTotalMiles: legDistance(startLm, nextLm),
      legTraveled: 0,
      currentLat: startLm.lat,
      currentLon: startLm.lon,
      atLandmark: true,
      traveling: false,
      ended: false,
      visitedIds: [startLm.id],
      seenTombs: [],
      nearbyTombstone: null,
      pace: "steady",
      rations: "filling",
      weather: w0.id,
      temp: w0.temp,
      rigHp: 100,
      supplies: { food: prof.bonusFood || 0, fuel: 0, ammo: prof.bonusAmmo || 0, coats: 0, medkits: prof.bonusMedkits || 0, tires: prof.bonusTires || 0, axles: prof.bonusAxles || 0, belts: 0 },
      party: setupDraft.names.slice(0, setupDraft.crewSize || 5).map(function (nm, i) {
        return { name: (nm || DATA.DEFAULT_NAMES[i]).trim() || DATA.DEFAULT_NAMES[i], hp: 100, alive: true, illness: null };
      }),
      infoMode: "journal",
      guidePage: 0,
      talkIdx: 0,
      log: []
    };
    addLog("Caravan formed at " + startLm.name + " (Mile 0). Destination: Fort Kent Safe Haven (" + route.totalMiles.toLocaleString() + " mi).", "good");
    showScreen("screen-game");
    setInfoMode("journal");
    updateHud();
    openStoreModal(startLm, true);
  }

  // --- Info Panel (Journal / Guide / Status / Rations / Pace / Talk) ---
  function setInfoMode(mode) {
    state.infoMode = mode;
    document.querySelectorAll(".hud-icon-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-action") === mode);
    });
    renderInfoPanel();
  }

  function renderInfoPanel() {
    if (!state) return;
    const titleEl = $("info-title");
    const bodyEl = $("info-body");
    const pager = $("info-pager");
    pager.classList.add("hidden");
    const curLm = getLandmark(state.currentLandmarkId);
    const nextLm = state.nextLandmarkId ? getLandmark(state.nextLandmarkId) : null;

    if (state.infoMode === "guide") {
      const p = DATA.GUIDE_PAGES[state.guidePage] || DATA.GUIDE_PAGES[0];
      titleEl.textContent = "FIELD GUIDE";
      pager.classList.remove("hidden");
      $("info-page-num").textContent = (state.guidePage + 1) + "/" + DATA.GUIDE_PAGES.length;
      bodyEl.innerHTML = "<h3>" + escapeHtml(p.title) + "</h3><p>" + escapeHtml(p.body) + "</p>";
      return;
    }

    if (state.infoMode === "status") {
      titleEl.textContent = "CREW & RIG STATUS";
      const crewHtml = state.party.map(function (m) {
        const cls = !m.alive ? "badge-bad" : (m.hp >= 70 ? "badge-good" : (m.hp >= 40 ? "badge-warn" : "badge-bad"));
        const st = !m.alive ? "DECEASED" : (m.illness ? m.illness + " (" + m.hp + "%)" : "Healthy (" + m.hp + "%)");
        return '<div class="crew-row"><span>' + escapeHtml(m.name) + '</span><span class="' + cls + '">' + escapeHtml(st) + '</span></div>';
      }).join("");
      const s = state.supplies;
      bodyEl.innerHTML = crewHtml +
        '<p style="margin-top:6px;font-family:sans-serif;font-size:11.5px;">' +
        '<strong>Rig:</strong> ' + state.rigHp + '% &bull; <strong>Ammo:</strong> ' + s.ammo +
        ' &bull; <strong>Coats:</strong> ' + s.coats + ' &bull; <strong>Medkits:</strong> ' + s.medkits +
        '<br><strong>Parts:</strong> ' + s.tires + ' Tires, ' + s.axles + ' Axles, ' + s.belts + ' Belts</p>';
      return;
    }

    if (state.infoMode === "rations") {
      titleEl.textContent = "FOOD RATIONS";
      bodyEl.innerHTML = "<p>Choose daily food allowance per crew member:</p><div class='inline-pills'>" +
        DATA.RATIONS.map(function (r) {
          const act = r.id === state.rations ? "btn-amber" : "btn-journal";
          return '<button type="button" class="btn btn-sm ' + act + '" data-set-rat="' + r.id + '">' + r.name + '</button>';
        }).join("") + "</div><p style='margin-top:6px;'>" + escapeHtml(getRations().desc) + "</p>";
      bodyEl.querySelectorAll("[data-set-rat]").forEach(function (b) {
        b.addEventListener("click", function () {
          state.rations = b.getAttribute("data-set-rat");
          updateHud(); renderInfoPanel(); saveGame();
        });
      });
      return;
    }

    if (state.infoMode === "pace") {
      titleEl.textContent = "TRAVEL PACE";
      bodyEl.innerHTML = "<p>Choose how hard to push the Iron Sled each day:</p><div class='inline-pills'>" +
        DATA.PACES.map(function (p) {
          const act = p.id === state.pace ? "btn-amber" : "btn-journal";
          return '<button type="button" class="btn btn-sm ' + act + '" data-set-pace="' + p.id + '">' + p.name + '</button>';
        }).join("") + "</div><p style='margin-top:6px;'>" + escapeHtml(getPace().desc) + "</p>";
      bodyEl.querySelectorAll("[data-set-pace]").forEach(function (b) {
        b.addEventListener("click", function () {
          state.pace = b.getAttribute("data-set-pace");
          updateHud(); renderInfoPanel(); saveGame();
        });
      });
      return;
    }

    if (state.infoMode === "talk") {
      titleEl.textContent = "TALK TO LOCALS";
      const list = curLm.talk || [];
      if (!list.length) {
        bodyEl.innerHTML = "<p>No travelers around to talk to right now.</p>";
        return;
      }
      const spk = list[state.talkIdx % list.length];
      bodyEl.innerHTML = '<p><strong>' + escapeHtml(spk.name) + '</strong> <em>(' + escapeHtml(spk.role) + ')</em>:</p>' +
        '<p>&ldquo;' + escapeHtml(spk.lines) + '&rdquo;</p>' +
        (list.length > 1 ? '<button type="button" class="btn btn-journal btn-xs" id="btn-next-talk">Talk to Someone Else &rarr;</button>' : '');
      const nxt = $("btn-next-talk");
      if (nxt) nxt.addEventListener("click", function () {
        state.talkIdx = (state.talkIdx + 1) % list.length;
        renderInfoPanel();
      });
      return;
    }

    // Default: Field Journal
    titleEl.textContent = state.atLandmark ? curLm.name.toUpperCase() : "ON THE HIGHWAY";
    if (state.atLandmark) {
      bodyEl.innerHTML = "<p>" + escapeHtml(curLm.desc) + "</p>" +
        "<p style='font-family:sans-serif;font-size:11.5px;color:#574634;'>" +
        (curLm.store ? "Outpost store open (tap Buy/Trade). " : "") +
        (curLm.fork ? "Route Fork ahead — press Continue to choose your branch!" : (nextLm ? "Next stop: " + nextLm.name + " (" + state.legTotalMiles + " mi)." : "Safe Haven reached!")) +
        "</p>";
    } else {
      const rem = Math.max(0, Math.round(state.legTotalMiles - state.legTraveled));
      bodyEl.innerHTML = "<p>Rolling north toward <strong>" + escapeHtml(nextLm ? nextLm.name : "Fort Kent") + "</strong> (" + rem + " mi to go).</p>" +
        "<p style='font-family:sans-serif;font-size:11.5px;color:#574634;'>Regional Fuel Salvage: <strong>" + curLm.salvage + "</strong>. " +
        escapeHtml(DATA.SALVAGE_RATES[curLm.salvage].desc) + "</p>";
    }
  }

  // --- HUD Update ---
  function updateHud() {
    if (!state) return;
    const curLm = getLandmark(state.currentLandmarkId);
    const nextLm = state.nextLandmarkId ? getLandmark(state.nextLandmarkId) : null;
    const wt = DATA.WEATHER_TYPES[state.weather] || DATA.WEATHER_TYPES.cool_clear;

    $("hud-location-name").textContent = state.atLandmark ? curLm.name : ("North of " + curLm.shortName);
    $("hud-chips").textContent = Math.round(state.chips) + " " + DATA.CURRENCY;
    $("hud-salvage").textContent = "Salvage: " + curLm.salvage;

    $("st-date").textContent = formatDate(state.date);
    $("st-weather").textContent = wt.name;
    $("st-temp").textContent = Math.round(state.temp) + "°F";

    $("st-next-name").textContent = nextLm ? nextLm.shortName : "Fort Kent";
    const toGo = Math.max(0, Math.round(state.legTotalMiles - state.legTraveled));
    $("st-to-go").textContent = state.atLandmark && !nextLm ? "0 mi" : (toGo + " mi");
    $("st-traveled").textContent = Math.round(state.miles) + " mi";

    $("st-pace-rat").textContent = getPace().short + " / " + getRations().short;
    $("st-food-fuel").textContent = Math.round(state.supplies.food) + " lb / " + Math.round(state.supplies.fuel) + " g";
    $("st-health").textContent = partyHealthLabel();

    const cBtn = $("btn-continue");
    cBtn.textContent = state.traveling ? "Pause" : (state.atLandmark ? (curLm.fork ? "Choose Fork" : "Roll North") : "Continue");

    const banner = $("scene-banner");
    if (state.supplies.fuel <= 0 && !state.atLandmark) {
      banner.textContent = "OUT OF DIESEL! Tap Scavenge Fuel or Buy/Trade to keep rolling.";
      banner.classList.remove("hidden");
    } else if (state.supplies.food <= 0) {
      banner.textContent = "OUT OF FOOD! Tap Hunt or Buy/Trade immediately.";
      banner.classList.remove("hidden");
    } else {
      banner.classList.add("hidden");
    }
  }

  // --- Store & Roadside Trade ---
  function openStoreModal(lm, isStart) {
    pauseTravel();
    const mult = lm.priceMult || 1.0;
    const cart = {};
    DATA.STORE_ITEMS.forEach(function (it) { cart[it.id] = 0; });

    function itemPrice(it) { return Math.max(1, Math.round(it.basePrice * it.step * mult)); }
    function cartCost() {
      return DATA.STORE_ITEMS.reduce(function (s, it) { return s + (cart[it.id] / it.step) * itemPrice(it); }, 0);
    }

    function renderStore() {
      const cost = cartCost();
      const prof = getProfession(state.professionId);
      function itemCap(it) {
        return it.id === "food" ? (it.maxCap + (prof.extraFoodCap || 0)) : it.maxCap;
      }
      const rows = DATA.STORE_ITEMS.map(function (it) {
        const p = itemPrice(it);
        const cap = itemCap(it);
        return '<tr><td><strong>' + escapeHtml(it.name) + '</strong><br><small style="color:#574634">' + escapeHtml(it.desc) + '</small></td>' +
          '<td>' + Math.round(state.supplies[it.id]) + ' / ' + cap + '</td>' +
          '<td>' + p + ' / ' + it.step + '</td>' +
          '<td><div class="qty-ctrl">' +
          '<button type="button" class="qty-btn" data-d="-1" data-id="' + it.id + '">-</button>' +
          '<span style="min-width:34px;text-align:center;font-weight:700">' + cart[it.id] + '</span>' +
          '<button type="button" class="qty-btn" data-d="1" data-id="' + it.id + '">+</button>' +
          '<button type="button" class="qty-btn" data-d="4" data-id="' + it.id + '" title="Add 4x">+4</button>' +
          '</div></td></tr>';
      }).join("");

      const bodyHtml = '<p><strong>' + escapeHtml(lm.name) + ' Supply Depot</strong> &mdash; Price Index: ' + Math.round(mult * 100) + '%</p>' +
        '<table class="store-table"><thead><tr><th>Item</th><th>Owned</th><th>Price</th><th>Buy</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="store-summary"><span>Your Chips: ' + Math.round(state.chips) + '</span><span>Cart Total: ' + cost + ' Chips</span><span>Remaining: ' + Math.round(state.chips - cost) + '</span></div>';

      const actions = [];
      if (isStart) {
        actions.push({
          label: "Buy Starter Kit",
          cls: "btn-journal",
          onClick: function () { buyStarterKit(mult, false); closeModal(); updateHud(); renderInfoPanel(); saveGame(); }
        });
        actions.push({
          label: "Food-Heavy Kit",
          cls: "btn-journal",
          onClick: function () { buyStarterKit(mult, true); closeModal(); updateHud(); renderInfoPanel(); saveGame(); }
        });
      }
      actions.push({ label: "Leave Store", cls: "btn-olive", onClick: function () { closeModal(); updateHud(); } });
      actions.push({
        label: "Buy Cart (" + cost + " Chips)",
        cls: "btn-amber",
        disabled: cost <= 0 || cost > state.chips,
        onClick: function () {
          state.chips -= cost;
          DATA.STORE_ITEMS.forEach(function (it) { state.supplies[it.id] += cart[it.id]; });
          if (window.MAINE_SFX) window.MAINE_SFX.good();
          addLog("Bought supplies at " + lm.shortName + " for " + cost + " Chips.", "good");
          closeModal(); updateHud(); renderInfoPanel(); saveGame();
        }
      });

      openModal(lm.name.toUpperCase() + " — OUTPOST STORE", bodyHtml, actions, !isStart);
      $("modal-body").querySelectorAll(".qty-btn").forEach(function (b) {
        b.addEventListener("click", function () {
          const id = b.getAttribute("data-id");
          const d = Number(b.getAttribute("data-d"));
          const it = DATA.STORE_ITEMS.find(function (x) { return x.id === id; });
          if (!it) return;
          const cap = itemCap(it);
          const maxAdd = Math.max(0, Math.floor((cap - state.supplies[id]) / it.step) * it.step);
          const next = Math.max(0, Math.min(maxAdd, cart[id] + d * it.step));
          const testCost = cartCost() + ((next - cart[id]) / it.step) * itemPrice(it);
          if (d > 0 && testCost > state.chips) return;
          cart[id] = next;
          renderStore();
        });
      });
    }
    renderStore();
  }

  function buyStarterKit(mult, foodHeavy) {
    const crewN = state.party.length;
    const prof = getProfession(state.professionId);
    const kit = foodHeavy
      ? [
          { id: "food",    qty: Math.min(1200 + (prof.extraFoodCap || 0), 500 + crewN * 110) },
          { id: "fuel",    qty: 70 },
          { id: "coats",   qty: crewN },
          { id: "medkits", qty: 3 },
          { id: "ammo",    qty: 40 },
          { id: "tires",   qty: 2 },
          { id: "axles",   qty: 1 },
          { id: "belts",   qty: 1 }
        ]
      : [
          { id: "food",    qty: Math.min(1200 + (prof.extraFoodCap || 0), 275 + crewN * 65) },
          { id: "fuel",    qty: 80 },
          { id: "ammo",    qty: 60 },
          { id: "coats",   qty: crewN },
          { id: "medkits", qty: 3 },
          { id: "tires",   qty: 2 },
          { id: "axles",   qty: 1 },
          { id: "belts",   qty: 2 }
        ];
    let spent = 0;
    kit.forEach(function (k) {
      const it = DATA.STORE_ITEMS.find(function (x) { return x.id === k.id; });
      const cap = it.id === "food" ? (it.maxCap + (prof.extraFoodCap || 0)) : it.maxCap;
      const steps = Math.floor(k.qty / it.step);
      const unitP = Math.max(1, Math.round(it.basePrice * it.step * mult));
      for (let i = 0; i < steps; i++) {
        if (state.chips >= unitP && state.supplies[k.id] + it.step <= cap) {
          state.chips -= unitP;
          state.supplies[k.id] += it.step;
          spent += unitP;
        }
      }
    });
    if (window.MAINE_SFX) window.MAINE_SFX.good();
    addLog("Outfitted caravan with " + (foodHeavy ? "Food-Heavy" : "Starter") + " Kit (" + spent + " Chips).", "good");
  }

  function openRoadsideTrade() {
    pauseTravel();
    const curLm = getLandmark(state.currentLandmarkId);
    if (state.atLandmark && curLm.store) {
      openStoreModal(curLm, false);
      return;
    }
    // Random passing trader offer
    const offers = [
      { want: "ammo", wantQty: 15, give: "food", giveQty: 75, text: "A southbound hunter offers 75 lb of jerky for 15 rifle rounds." },
      { want: "food", wantQty: 60, give: "fuel", giveQty: 14, text: "A stranded tanker crew offers 14 gal of diesel for 60 lb of rations." },
      { want: "coats", wantQty: 1, give: "tires", giveQty: 1, text: "A shivering courier offers a heavy spare tire for 1 winter coat." },
      { want: "ammo", wantQty: 10, give: "medkits", giveQty: 1, text: "A field nurse trades 1 Medkit for 10 rounds of rifle ammo." },
      { want: "fuel", wantQty: 10, give: "axles", giveQty: 1, text: "A roadside welder offers a reinforced spare axle for 10 gal of diesel." }
    ];
    const of = offers[Math.floor(Math.random() * offers.length)];
    const canAfford = state.supplies[of.want] >= of.wantQty;
    openModal(
      "ROADSIDE BARTER",
      "<p>" + escapeHtml(of.text) + "</p><p>You currently have <strong>" + Math.round(state.supplies[of.want]) + "</strong> " + of.want + ".</p>",
      [
        { label: "Decline", cls: "btn-olive", onClick: closeModal },
        {
          label: "Accept Trade",
          cls: "btn-amber",
          disabled: !canAfford,
          onClick: function () {
            state.supplies[of.want] -= of.wantQty;
            state.supplies[of.give] += of.giveQty;
            if (window.MAINE_SFX) window.MAINE_SFX.good();
            addLog("Traded " + of.wantQty + " " + of.want + " for " + of.giveQty + " " + of.give + ".", "good");
            closeModal(); updateHud(); renderInfoPanel(); saveGame();
          }
        }
      ],
      true
    );
  }

  // --- Fuel Scavenging (Deluxe Grass/Forage analog) ---
  function doScavengeFuel() {
    if (!state || state.ended) return;
    pauseTravel();
    const curLm = getLandmark(state.currentLandmarkId);
    const rate = DATA.SALVAGE_RATES[curLm.salvage] || DATA.SALVAGE_RATES.Fair;
    const prof = getProfession(state.professionId);
    const bonus = prof.huntBonus ? 1.25 : 1.0;
    const crewScale = 0.8 + Math.min(0.6, aliveCrew().length * 0.06);
    const found = Math.round((rate.min + Math.random() * (rate.max - rate.min)) * bonus * crewScale);
    state.supplies.fuel += found;
    passCampDay(false);
    if (window.MAINE_SFX) window.MAINE_SFX.good();
    addLog("Spent a day scavenging (" + curLm.salvage + " zone) and siphoned " + found + " gal of diesel.", "good");
    updateHud(); renderInfoPanel(); saveGame();
  }

  // --- 3 Route Fork Decision Modal ---
  function openForkModal(lm) {
    pauseTravel();
    const fk = lm.fork;
    const cards = fk.options.map(function (op, idx) {
      return '<div class="fork-card">' +
        '<h3>' + escapeHtml(op.label) + '</h3>' +
        '<span class="fork-badge">' + escapeHtml(op.badge) + '</span>' +
        '<p><strong>Pros:</strong> ' + escapeHtml(op.rewardNote) + '</p>' +
        '<p><strong>Risks:</strong> ' + escapeHtml(op.riskNote) + '</p>' +
        '<button type="button" class="btn btn-amber" data-fork-idx="' + idx + '">Take This Route &rarr;</button>' +
        '</div>';
    }).join("");

    openModal(
      "ROUTE FORK — " + lm.name.toUpperCase(),
      "<p>" + escapeHtml(fk.prompt) + "</p><div class='fork-grid'>" + cards + "</div>",
      [{ label: "Stay & Prepare", cls: "btn-olive", onClick: closeModal }],
      true
    );

    $("modal-body").querySelectorAll("[data-fork-idx]").forEach(function (b) {
      b.addEventListener("click", function () {
        const op = fk.options[Number(b.getAttribute("data-fork-idx"))];
        const nxt = getLandmark(op.nextId);
        state.nextLandmarkId = nxt.id;
        state.legTotalMiles = legDistance(lm, nxt);
        state.legTraveled = 0;
        addLog("Chose fork toward " + nxt.name + " (" + state.legTotalMiles + " mi).", "good");
        closeModal();
        leaveLandmark();
      });
    });
  }

  // --- Deluxe 5-Option River Crossing Modal ---
  function openRiverCrossing(lm, onCrossed) {
    pauseTravel();
    const rv = lm.river;
    let depth = +(rv.baseDepth + (Math.random() * 1.4 - 0.6)).toFixed(1);
    if (depth < 1.6) depth = 1.6;

    function resolveCrossing(method) {
      let risk = 0;
      const prof = getProfession(state.professionId);
      const ferryFee = Math.round(rv.ferryCost * (prof.riverBonus ? 0.75 : 1));
      if (method === "ferry") {
        state.chips -= ferryFee;
        addLog("Paid " + rv.ferryCost + " Chips for the " + rv.name + " ferry. Crossed dry!", "good");
        if (window.MAINE_SFX) window.MAINE_SFX.good();
        closeModal(); onCrossed(); return;
      }
      if (method === "ford") {
        risk = depth <= 2.8 ? 0.04 : (depth <= 3.6 ? 0.25 : 0.62);
      } else if (method === "float") {
        risk = depth <= 4.5 ? 0.16 : 0.34;
      } else if (method === "guide") {
        state.chips -= rv.guideCost;
        risk = depth <= 4.2 ? 0.05 : 0.14;
      }

      if (Math.random() < risk * (1 - (prof.riverBonus || 0))) {
        const lostFood = Math.min(state.supplies.food, Math.round(25 + Math.random() * 45));
        const lostFuel = Math.min(state.supplies.fuel, Math.round(4 + Math.random() * 8));
        state.supplies.food -= lostFood;
        state.supplies.fuel -= lostFuel;
        state.rigHp = Math.max(20, state.rigHp - 15);
        const victim = pickRandomAlive();
        if (victim) victim.hp = Math.max(8, victim.hp - 18);
        if (window.MAINE_SFX) window.MAINE_SFX.bad();
        addLog("Rough crossing at " + rv.name + "! Lost " + lostFood + " lb food & " + lostFuel + " gal fuel.", "bad");
      } else {
        if (window.MAINE_SFX) window.MAINE_SFX.good();
        addLog("Successfully crossed " + rv.name + " (" + method + ").", "good");
      }
      closeModal(); updateHud(); saveGame(); onCrossed();
    }

    function renderRiver() {
      const iceNote = state.temp <= 30 ? "Floating Ice" : "Open Water";
      const html = "<p>The <strong>" + escapeHtml(rv.name) + "</strong> blocks the highway at " + escapeHtml(lm.name) + ".</p>" +
        '<div class="river-stats">' +
        '<div class="river-stat"><span>Depth</span><strong>' + depth.toFixed(1) + ' ft</strong></div>' +
        '<div class="river-stat"><span>Width</span><strong>' + rv.widthFt + ' ft</strong></div>' +
        '<div class="river-stat"><span>Current</span><strong>' + escapeHtml(rv.current) + '</strong></div>' +
        '<div class="river-stat"><span>Surface</span><strong>' + iceNote + '</strong></div>' +
        '</div>' +
        '<p style="font-family:sans-serif;font-size:12px;">Your Chips: <strong>' + Math.round(state.chips) + '</strong>. Ford safely under 3.0 ft; Caulk & Float on deep water; Ferry guarantees a dry ride.</p>';

      openModal(
        "RIVER CROSSING — " + rv.name.toUpperCase(),
        html,
        [
          { label: "1. Ford River", cls: "btn-olive", onClick: function () { resolveCrossing("ford"); } },
          { label: "2. Caulk & Float", cls: "btn-olive", onClick: function () { resolveCrossing("float"); } },
          { label: "3. Hire Ferry (" + rv.ferryCost + "c)", cls: "btn-amber", disabled: state.chips < rv.ferryCost, onClick: function () { resolveCrossing("ferry"); } },
          { label: "4. Local Guide (" + rv.guideCost + "c)", cls: "btn-journal", disabled: state.chips < rv.guideCost, onClick: function () { resolveCrossing("guide"); } },
          {
            label: "5. Wait a Day",
            cls: "btn-olive",
            onClick: function () {
              passCampDay(true);
              depth = Math.max(1.5, +(depth - (0.3 + Math.random() * 0.6)).toFixed(1));
              addLog("Waited a day at " + rv.name + ". Water dropped to " + depth.toFixed(1) + " ft.", "");
              updateHud(); renderRiver();
            }
          }
        ],
        false
      );
    }
    renderRiver();
  }


  // --- East Coast Map Modal ---
  function openMapModal() {
    pauseTravel();
    const cur = getLandmark(state.currentLandmarkId);
    const next = state.nextLandmarkId ? getLandmark(state.nextLandmarkId) : null;
    openModal(
      (state.routeId && state.routeId !== "miami" ? "UNITED STATES — " + (DATA.ROUTES[state.routeId].short.toUpperCase()) + " TO FORT KENT" : "EASTERN UNITED STATES — MIAMI TO FORT KENT"),
      '<div class="map-layout"><canvas id="map-canvas" class="map-canvas ' + (state.routeId && state.routeId !== "miami" ? "map-canvas-us" : "") + '" width="' + (state.routeId && state.routeId !== "miami" ? "960" : "672") + '" height="' + (state.routeId && state.routeId !== "miami" ? "540" : "600") + '"></canvas>' +
      '<aside class="map-side"><h3>The Long Road North</h3><canvas id="map-maine-canvas" class="map-maine-canvas" width="400" height="520" aria-label="Maine detail map"></canvas>' +
      '<p><strong>' + escapeHtml(state.atLandmark ? cur.name : "North of " + cur.shortName) + '</strong><br>' +
      Math.round(state.miles) + ' miles traveled</p>' +
      (next ? '<p>Next: <strong>' + escapeHtml(next.name) + '</strong><br>' +
        Math.max(0, Math.round(state.legTotalMiles - state.legTraveled)) + ' mi to go</p>' : '') +
      '<div class="map-legend">' +
      '<div><i class="ml-current"></i>Your position</div>' +
      '<div><i class="ml-traveled"></i>Traveled</div>' +
      '<div><i class="ml-ahead"></i>Route ahead</div>' +
      '<div><i class="ml-fork"></i>Alternate forks</div>' +
      '<div><i class="ml-river"></i>River crossing</div>' +
      '<div><i class="ml-town"></i>Landmark / fork</div></div>' +
      '<p class="map-source">Route follows approximate highway corridors.<br>Map data: Natural Earth (public domain).</p>' +
      '</aside></div>',
      [{ label: "Close Map", cls: "btn-amber", onClick: closeModal }],
      true
    );
    $("modal-card").classList.add("modal-map");
    const mc = $("map-canvas");
    if (mc) ART.renderEastCoastMap(mc, state);
    const maineCanvas = $("map-maine-canvas");
    if (maineCanvas) ART.renderMaineMap(maineCanvas, state);
  }


  // --- Hunting preferences ---
  const HUNT_KEY = "maine_trail_hunting_style";
  let huntStyle = null;
  try {
    const savedStyle = localStorage.getItem(HUNT_KEY);
    if (savedStyle === "walk" || savedStyle === "classic") huntStyle = savedStyle;
  } catch (_) {}

  function setHuntStyle(style) {
    huntStyle = style === "classic" ? "classic" : "walk";
    try { localStorage.setItem(HUNT_KEY, huntStyle); } catch (_) {}
  }

  function openHuntModal() {
    pauseTravel();
    if (state.supplies.ammo <= 0) {
      openModal("NO AMMUNITION", "<p>You have 0 rifle rounds left. Buy or trade for ammo before hunting.</p>", [{ label: "OK", cls: "btn-amber", onClick: closeModal }], true);
      return;
    }
    const defWalk = huntStyle !== "classic";
    const regKey = DATA.region(state.currentLat, state.currentLon);
    const regName = ({ desert: "Southwest Desert", plains: "Great Plains", south: "Southern Marsh", mid: "Mid-Atlantic Woods", north: "Northern Maine" })[regKey] || "Wilderness";
    const carryCap = 90 + aliveCrew().length * 15;
    openModal(
      "CHOOSE HUNTING STYLE — " + regName.toUpperCase(),
      "<p>Pick your hunting mode for this trip (carry limit scales with crew: <strong>" + carryCap + " lb</strong>):</p>" +
      "<p><strong>Walk &amp; Shoot:</strong> Move your hunter through the clearing and fire at regional game.</p>" +
      "<p><strong>Classic '92 Crosshair:</strong> Stay in place and aim the crosshair across a wide scene (mouse click or touch tap/drag).</p>",
      [
        { label: "Walk & Shoot" + (defWalk ? " ★" : ""), cls: defWalk ? "btn-amber" : "btn-olive", onClick: function () { setHuntStyle("walk"); startHunt(); } },
        { label: "Classic '92 Crosshair" + (!defWalk ? " ★" : ""), cls: !defWalk ? "btn-amber" : "btn-olive", onClick: function () { setHuntStyle("classic"); startHunt(); } },
        { label: "Cancel", cls: "btn-journal", onClick: closeModal }
      ],
      true
    );
  }

  // --- Shared hunting modal for both styles ---
  function startHunt() {
    const classic = huntStyle === "classic";
    const prof = getProfession(state.professionId);
    const yieldMult = 1 + (prof.huntBonus || 0);
    const carryLimit = 90 + aliveCrew().length * 15;

    openModal(
      classic ? "WILDERNESS HUNT — CLASSIC '92 CROSSHAIR" : "WILDERNESS HUNT — WALK & SHOOT" ,
      '<div class="mini-wrap">' +
      '<div class="mini-hud"><span id="mh-ammo">Ammo: ' + state.supplies.ammo + '</span><span id="mh-meat">Meat: 0 / ' + carryLimit + ' lb</span><span id="mh-time">Time: 32s</span></div>' +
      '<canvas id="hunt-canvas" class="mini-canvas" width="640" height="360"></canvas>' +
      '<div class="mini-controls">' +
      '<div class="dpad">' +
      '<span></span><button type="button" data-pad="0,-1">&uarr;</button><span></span>' +
      '<button type="button" data-pad="-1,0">&larr;</button><button type="button" data-pad="0,1">&darr;</button><button type="button" data-pad="1,0">&rarr;</button>' +
      '</div>' +
      '<span style="font-family:sans-serif;font-size:11.5px;color:#4d3822;">WASD/Arrows or D-Pad to move &bull; Tap target or Space/FIRE to shoot</span>' +
      '<button type="button" id="btn-hunt-fire" class="btn btn-amber">FIRE</button>' +
      '</div></div>',
      [{ label: "End Hunt", cls: "btn-olive", onClick: function () { if (activeMini) activeMini.stop(); } }],
      false
    );

    const hc = $("hunt-canvas");
    if (classic) {
      $("modal-card").classList.add("modal-classic");
      $("hunt-canvas").parentElement.querySelector(".mini-controls").outerHTML =
        '<div class="mini-controls classic-controls"><span>Mouse: point and click &bull; Touch: tap, or drag and release to shoot</span>' +
        '<button type="button" id="btn-hunt-fire" class="btn btn-amber">FIRE</button></div>';
    }
    activeMini = (classic ? MINI.createClassicHuntSession : MINI.createWalkHuntSession)(hc, {
      ammo: state.supplies.ammo,
      lat: state.currentLat,
      lon: state.currentLon,
      yieldMult: yieldMult,
      carryLimit: carryLimit,
      onUpdate: function (u) {
        if ($("mh-ammo")) $("mh-ammo").textContent = "Ammo: " + u.ammo;
        if ($("mh-meat")) $("mh-meat").textContent = "Meat: " + u.meat + " / " + carryLimit + " lb";
        if ($("mh-time")) $("mh-time").textContent = "Time: " + u.timeLeft + "s";
      },
      onDone: function (res) {
        activeMini = null;
        state.supplies.ammo = res.ammoLeft;
        state.supplies.food += res.meatCarried;
        passCampDay(false);
        addLog("Hunted " + res.meatCarried + " lb of fresh meat (" + res.hits + "/" + res.shots + " hits).", res.meatCarried > 0 ? "good" : "");
        openModal(
          "HUNT REPORT",
          "<p>Shots fired: <strong>" + res.shots + "</strong> &bull; Hits: <strong>" + res.hits + "</strong></p>" +
          "<p>You hauled <strong>" + res.meatCarried + " lb</strong> of meat back to the Iron Sled" +
          (res.rawMeat > res.meatCarried ? " (left " + (res.rawMeat - res.meatCarried) + " lb behind — cargo cap " + carryLimit + " lb)." : ".") + "</p>",
          [{ label: "Back to Trail", cls: "btn-amber", onClick: function () { closeModal(); updateHud(); renderInfoPanel(); saveGame(); } }],
          true
        );
      }
    });

    $("modal-body").querySelectorAll("[data-pad]").forEach(function (btn) {
      const parts = btn.getAttribute("data-pad").split(",").map(Number);
      btn.addEventListener("pointerdown", function () { if (activeMini) activeMini.setPad(parts[0], parts[1]); });
      btn.addEventListener("pointerup", function () { if (activeMini) activeMini.setPad(0, 0); });
      btn.addEventListener("pointerleave", function () { if (activeMini) activeMini.setPad(0, 0); });
    });
    const fBtn = $("btn-hunt-fire");
    if (fBtn) fBtn.addEventListener("click", function () { if (activeMini) activeMini.fire(); });
  }

  // --- Rest & Med/Fix Modals ---
  function openRestModal() {
    pauseTravel();
    openModal(
      "MAKE CAMP & REST",
      "<p>Resting heals crew members and lets storms pass, while consuming daily food rations (no diesel burned).</p>",
      [
        { label: "Cancel", cls: "btn-olive", onClick: closeModal },
        { label: "Rest 1 Day", cls: "btn-journal", onClick: function () { doRest(1); } },
        { label: "Rest 3 Days", cls: "btn-amber", onClick: function () { doRest(3); } }
      ],
      true
    );
  }
  function doRest(days) {
    for (let i = 0; i < days; i++) passCampDay(true);
    addLog("Rested in camp for " + days + " day" + (days > 1 ? "s" : "") + ". Crew health improved.", "good");
    closeModal(); updateHud(); renderInfoPanel(); saveGame();
  }

  function openMedFixModal() {
    pauseTravel();
    const sick = aliveCrew().filter(function (m) { return m.illness || m.hp < 85; });
    const s = state.supplies;
    const html = "<p><strong>Rig Condition:</strong> " + state.rigHp + "% &bull; <strong>Medkits:</strong> " + s.medkits +
      " &bull; <strong>Parts:</strong> " + s.tires + " Tires, " + s.axles + " Axles, " + s.belts + " Belts</p>" +
      "<p>" + (sick.length ? "Crew needing care: " + sick.map(function (m) { return escapeHtml(m.name) + " (" + m.hp + "%)"; }).join(", ") : "Everyone in the crew is in solid shape!") + "</p>";

    openModal(
      "MEDICAL & RIG REPAIR",
      html,
      [
        { label: "Close", cls: "btn-olive", onClick: closeModal },
        {
          label: "Use Medkit (" + s.medkits + ")",
          cls: "btn-journal",
          disabled: s.medkits <= 0 || !sick.length,
          onClick: function () {
            s.medkits -= 1;
            const prof = getProfession(state.professionId);
            const heal = Math.round(35 * (1 + (prof.healBonus || 0)));
            sick.sort(function (a, b) { return a.hp - b.hp; })[0];
            const t = sick[0];
            t.hp = Math.min(100, t.hp + heal);
            t.illness = null;
            if (window.MAINE_SFX) window.MAINE_SFX.good();
            addLog("Treated " + t.name + " with a Medkit (now " + t.hp + "%).", "good");
            closeModal(); updateHud(); renderInfoPanel(); saveGame();
          }
        },
        {
          label: "Repair Rig (1 Belt/Tire)",
          cls: "btn-amber",
          disabled: state.rigHp >= 100 || (s.belts <= 0 && s.tires <= 0),
          onClick: function () {
            if (s.belts > 0) s.belts -= 1; else s.tires -= 1;
            const prof = getProfession(state.professionId);
            const fix = Math.round(35 * (1 + (prof.repairBonus || 0)));
            state.rigHp = Math.min(100, state.rigHp + fix);
            if (window.MAINE_SFX) window.MAINE_SFX.good();
            addLog("Repaired the Iron Sled to " + state.rigHp + "%.", "good");
            closeModal(); updateHud(); renderInfoPanel(); saveGame();
          }
        }
      ],
      true
    );
  }

  // --- St. John River Rapids / Portage Finale ---
  function openFinaleChoice() {
    pauseTravel();
    openModal(
      "FINAL APPROACH — ST. JOHN RIVER TO FORT KENT",
      "<p>Only 90 miles remain to <strong>Fort Kent Safe Haven</strong>! Choose how to finish the 2,000-mile journey:</p>" +
      "<p><strong>1. Run the St. John Rapids by Raft:</strong> Fast, thrilling river dash for a <strong>+600 Score Bonus</strong> (watch out for rocks & ice!).</p>" +
      "<p><strong>2. Hire a River Pilot (40 Chips):</strong> Easier rapids steering + <strong>+400 Score Bonus</strong>.</p>" +
      "<p><strong>3. Overland Portage Trail:</strong> Safe slow trek (costs 6 days of food & 10 gal fuel, no bonus).</p>",
      [
        { label: "Overland Portage", cls: "btn-olive", onClick: doPortage },
        { label: "Guided Rapids (40c)", cls: "btn-journal", disabled: state.chips < 40, onClick: function () { state.chips -= 40; startRapids(true); } },
        { label: "Run St. John Rapids!", cls: "btn-amber", onClick: function () { startRapids(false); } }
      ],
      false
    );
  }

  function doPortage() {
    state.supplies.fuel = Math.max(0, state.supplies.fuel - 10);
    for (let i = 0; i < 6; i++) passCampDay(false);
    const routeTotal = state.routeTotalMiles || DATA.TOTAL_MILES;
    state.miles = routeTotal;
    closeModal();
    arriveFortKent(0);
  }

  function startRapids(guided) {
    openModal(
      "ST. JOHN RIVER RAPIDS",
      '<div class="mini-wrap">' +
      '<div class="mini-hud"><span id="rp-hull">Raft Hull: 100%</span><span id="rp-prog">Progress: 0%</span></div>' +
      '<canvas id="rapids-canvas" class="mini-canvas" width="640" height="360"></canvas>' +
      '<div class="mini-controls">' +
      '<button type="button" id="rp-left" class="btn btn-olive">&larr; Steer Left</button>' +
      '<span style="font-family:sans-serif;font-size:11.5px;color:#4d3822;">Dodge rocks & ice floes!</span>' +
      '<button type="button" id="rp-right" class="btn btn-olive">Steer Right &rarr;</button>' +
      '</div></div>',
      [],
      false
    );
    const rc = $("rapids-canvas");
    activeMini = MINI.createRapidsSession(rc, {
      guided: guided,
      onUpdate: function (u) {
        if ($("rp-hull")) $("rp-hull").textContent = "Raft Hull: " + u.hull + "%";
        if ($("rp-prog")) $("rp-prog").textContent = "Progress: " + u.progress + "%";
      },
      onDone: function (res) {
        activeMini = null;
        state.miles = DATA.TOTAL_MILES;
        if (res.survived) {
          addLog("Ran the St. John River Rapids cleanly! (Hull " + res.hull + "%)", "good");
          arriveFortKent(guided ? 400 : 600);
        } else {
          state.supplies.food = Math.round(state.supplies.food * 0.5);
          aliveCrew().forEach(function (m) { m.hp = Math.max(15, m.hp - 20); });
          addLog("Raft broke up near Fort Kent — locals pulled your crew ashore!", "warn");
          arriveFortKent(100);
        }
      }
    });
    const l = $("rp-left"), r = $("rp-right");
    if (l) {
      l.addEventListener("pointerdown", function () { if (activeMini) activeMini.setSteer(-1); });
      l.addEventListener("pointerup", function () { if (activeMini) activeMini.setSteer(0); });
    }
    if (r) {
      r.addEventListener("pointerdown", function () { if (activeMini) activeMini.setSteer(1); });
      r.addEventListener("pointerup", function () { if (activeMini) activeMini.setSteer(0); });
    }
  }

  function arriveFortKent(rapidsBonus) {
    state.currentLandmarkId = "fort_kent";
    state.nextLandmarkId = null;
    state.atLandmark = true;
    state.traveling = false;
    state.ended = true;
    state.visitedIds.push("fort_kent");
    clearSave();

    const routeTotal = state.routeTotalMiles || DATA.TOTAL_MILES;
    state.miles = routeTotal;
    const prof = getProfession(state.professionId);
    const moObj = DATA.START_MONTHS.find(function (m) { return m.id === (state.startMonth || 4); }) || DATA.START_MONTHS[1];
    const alive = aliveCrew().length;
    const survivalRatio = alive / Math.max(1, state.party.length);
    const raw = Math.round(survivalRatio * 2400) + alive * 120 + Math.round(state.chips * 0.5) + Math.round(state.supplies.food * 0.35) +
      Math.round(state.supplies.fuel * 2) + Math.round(state.rigHp * 3) + (rapidsBonus || 0);
    const totalScore = Math.round(raw * prof.scoreMult * (moObj.scoreMult || 1));
    const leaderTag = state.party[0].name + " (" + prof.name.split(" ").pop() + ")";
    recordHighScore({ name: leaderTag, score: totalScore, date: formatDate(state.date), survivors: alive, miles: routeTotal });

    if (window.MAINE_SFX) window.MAINE_SFX.good();
    updateHud(); renderInfoPanel();

    openModal(
      "FORT KENT SAFE HAVEN — VICTORY!",
      "<h3>You Made It " + routeTotal.toLocaleString() + " Miles to Fort Kent!</h3>" +
      "<p>Arrived on <strong>" + formatDate(state.date) + "</strong> after <strong>" + state.days + " days</strong> on the road.</p>" +
      "<p><strong>Survivors:</strong> " + alive + "/" + state.party.length + " &bull; <strong>Miles:</strong> " + routeTotal.toLocaleString() + " &bull; <strong>Rapids:</strong> +" + (rapidsBonus || 0) +
      " &bull; <strong>Multipliers:</strong> " + prof.scoreMult.toFixed(2).replace(/\.00$/, ".0") + "x &times; " + (moObj.scoreMult || 1) + "x (" + moObj.name + ")</p>" +
      "<p style='font-size:18px;font-weight:800;color:#2b1d10;'>FINAL SCORE: " + totalScore + "</p>",
      [
        { label: "View Top Ten", cls: "btn-journal", onClick: function () { openTopTenModal(leaderTag); } },
        { label: "Return to Title", cls: "btn-amber", onClick: function () { closeModal(); refreshTitleSaveBtn(); showScreen("screen-title"); } }
      ],
      false
    );
  }

  // --- Travel Simulation Loop ---
  function pickRandomAlive() {
    const a = aliveCrew();
    return a.length ? a[Math.floor(Math.random() * a.length)] : null;
  }

  function passCampDay(isRest) {
    state.date = advanceDate(state.date, 1);
    state.days += 1;
    const w = rollWeather(state.date.month, state.currentLat, state.currentLon);
    state.weather = w.id; state.temp = w.temp;

    const alive = aliveCrew();
    const rat = getRations();
    const prof = getProfession(state.professionId);
    const harshBurn = (state.temp < 28 || state.temp > 95) ? 1.14 : 1.0;
    const foodNeed = alive.length * rat.lbPerPerson * 1.38 * harshBurn * (prof.foodMult || 1.0) * (state.routeId === 'sf' ? 1.20 : 1);
    const hasFood = state.supplies.food >= foodNeed * 0.5;
    state.supplies.food = Math.max(0, state.supplies.food - foodNeed);

    alive.forEach(function (m) {
      let delta = isRest ? (5 + Math.round(4 * (prof.healBonus || 0))) : rat.healthDelta;
      if (!hasFood) delta -= 16;
      if (state.temp < 32 && state.supplies.coats < alive.length) delta -= (prof.coldResist ? 5 : 10);
      if (state.temp > 96 && !isRest) delta -= 3;
      if (m.illness) delta -= (state.temp < 30 ? 14 : 11); if (state.routeId === 'sf' && !isRest && state.temp < 45) delta -= (state.days % 2 === 0 ? 2 : 1);
      m.hp = Math.max(0, Math.min(100, m.hp + delta));
      if (isRest && m.illness && Math.random() < 0.28 + (prof.healBonus || 0) * 0.28) {
        addLog(m.name + " recovered from " + m.illness + ".", "good");
        m.illness = null;
      }
    });
    checkDeaths();
  }

  function pauseTravel() {
    if (state) state.traveling = false;
    if (travelTimer) { clearInterval(travelTimer); travelTimer = null; }
    updateHud();
  }

  function leaveLandmark() {
    const curLm = getLandmark(state.currentLandmarkId);
    if (curLm.id === "fort_kent") return;
    if (curLm.fork && !state.nextLandmarkId) {
      openForkModal(curLm);
      return;
    }
    if (curLm.id === "presque_isle") {
      openFinaleChoice();
      return;
    }
    if (!state.nextLandmarkId && curLm.nextId) {
      const nxt = getLandmark(curLm.nextId);
      state.nextLandmarkId = nxt.id;
      state.legTotalMiles = legDistance(curLm, nxt);
      state.legTraveled = 0;
    }
    state.atLandmark = false;
    startTravel();
  }

  function startTravel() {
    if (!state || state.ended) return;
    if (state.atLandmark) {
      const curLm = getLandmark(state.currentLandmarkId);
      if (curLm.fork) { openForkModal(curLm); return; }
      leaveLandmark(); return;
    }
    if (state.supplies.fuel <= 0) {
      addLog("Tank is dry! Scavenge Fuel or Buy/Trade before rolling.", "warn");
      updateHud(); return;
    }
    state.traveling = true;
    updateHud();
    if (travelTimer) clearInterval(travelTimer);
    const rt = DATA.ROUTES[state.routeId] || DATA.ROUTES.miami;
    travelTimer = setInterval(stepTravelDay, rt.tickMs || 820);
  }

  function stepTravelDay() {
    if (!state || !state.traveling || state.ended) { pauseTravel(); return; }
    if (state.supplies.fuel <= 0) {
      pauseTravel();
      addLog("Out of diesel! Stopped on the shoulder. Tap Scavenge Fuel.", "warn");
      return;
    }

    const pace = getPace();
    const wt = DATA.WEATHER_TYPES[state.weather] || DATA.WEATHER_TYPES.cool_clear;
    const baseDist = pace.milesMin + Math.random() * (pace.milesMax - pace.milesMin);
    const rigFactor = state.rigHp < 40 ? 0.72 : 1.0;
    const rt = DATA.ROUTES[state.routeId] || DATA.ROUTES.miami;
    const speedMult = (getProfession(state.professionId).speedMult || 1.0) * (rt.speedFactor || 1.0);
    const stepMi = Math.max(3, Math.round(baseDist * wt.travelMult * rigFactor * speedMult));
    const harshFuel = (state.temp < 28 || (state.currentLon < -104 && state.currentLat > 37)) ? 1.18 : 1.0;
    const fuelUse = +(1.38 * pace.fuelMult * harshFuel).toFixed(2);

    state.supplies.fuel = Math.max(0, +(state.supplies.fuel - fuelUse).toFixed(2));
    const remLeg = Math.max(0, state.legTotalMiles - state.legTraveled);
    const actualMi = Math.min(stepMi, remLeg);
    state.legTraveled += actualMi;
    const totalMi = state.routeTotalMiles || DATA.TOTAL_MILES;
    state.miles = Math.min(totalMi - 65, state.miles + actualMi);

    // Interpolate lat & lon along current leg
    const curLm = getLandmark(state.currentLandmarkId);
    const nextLm = getLandmark(state.nextLandmarkId);
    const frac = Math.min(1, state.legTraveled / Math.max(1, state.legTotalMiles));
    state.currentLat = curLm.lat + (nextLm.lat - curLm.lat) * frac;
    state.currentLon = (curLm.lon || -80) + ((nextLm.lon || -80) - (curLm.lon || -80)) * frac;

    passCampDay(false);
    if (state.ended) return;

    // Check nearby saved tombstones!
    checkRoadsideTombstones();

    // Arrived at next landmark?
    if (state.legTraveled >= state.legTotalMiles) {
      pauseTravel();
      state.currentLandmarkId = nextLm.id;
      state.currentLat = nextLm.lat;
      state.currentLon = nextLm.lon;
      state.atLandmark = true;
      state.talkIdx = 0;
      if (state.visitedIds.indexOf(nextLm.id) === -1) state.visitedIds.push(nextLm.id);

      if (nextLm.nextId) {
        const after = getLandmark(nextLm.nextId);
        state.nextLandmarkId = after.id;
        state.legTotalMiles = legDistance(nextLm, after);
        state.legTraveled = 0;
      } else {
        state.nextLandmarkId = null;
        state.legTotalMiles = 0;
        state.legTraveled = 0;
      }

      if (window.MAINE_SFX) window.MAINE_SFX.good();
      addLog("Arrived at " + nextLm.name + " (Mile " + Math.round(state.miles) + ").", "good");
      setInfoMode("journal");
      updateHud(); saveGame();

      if (nextLm.river) {
        openRiverCrossing(nextLm, function () {
          updateHud(); renderInfoPanel();
        });
      }
      return;
    }

    // Western roadside encounters add interactive choices on the long crossings.
    if (state.routeId === "la" || state.routeId === "sf") {
      const encounterNo = Math.floor(state.miles / ((state.routeTotalMiles || 3350) / 13));
      if (encounterNo > (state.westernEncounters || 0) && encounterNo <= 12 && !state.ended) {
        const modal = $("modal-backdrop");
        if (!modal || modal.classList.contains("hidden")) {
          state.westernEncounters = encounterNo;
          openWesternEncounter(encounterNo);
          updateHud(); renderInfoPanel(); saveGame();
          return;
        }
      }
    }

    // Random trail events (~11% per day)
    if (Math.random() < 0.33) {
      triggerRandomEvent();
    }

    updateHud();
    renderInfoPanel();
    saveGame();
  }

  function openWesternEncounter(n) {
    pauseTravel();
    const places = state.routeId === "la"
      ? ["Mojave Truck Stop","Painted Desert Overlook","Old Route 66 Gas Station","Llano Estacado Windmill","Red River Rail Yard","Arkansas Ridge Camp","Mississippi Delta Levee","Tennessee Hollow","Blue Ridge Tunnel","Shenandoah Barn","Susquehanna Tollhouse","Hudson Valley Orchard"]
      : ["Sacramento Rail Depot","Sierra Snow Shed","Nevada Salt Depot","Wasatch Trail Station","Red Desert Windmill","Platte River Bridge","Iowa Grain Elevator","Indiana Toll Road","Lake Erie Pier","Erie Canal Lock","Adirondack Logging Camp","White Mountain Pass"];
    const choices = [
      {text:"A rusted convoy sits behind the old buildings. Your scouts can search the supply trailers or siphon the abandoned tanker.", a:["Search supply trailers", "food", 30, "lb food"], b:["Siphon the tanker","fuel",8,"gal diesel"]},
      {text:"Travelers around a roadside fire offer to share what they have found before your caravan moves on.",a:["Share dried food","food",25,"lb food"],b:["Accept a medicine kit","medkits",1,"medkit"]},
      {text:"You spot two tracks leading off the interstate: one toward a shuttered garage, the other toward a hunting cabin.",a:["Search the garage","ammo",6,"rifle rounds"],b:["Visit the hunting cabin","food",30,"lb food"]},
      {text:"A local trader waves you down beside a hand-painted sign. They have salvaged goods and want to help caravans heading east.",a:["Take trade chips","chips",25,"chips"],b:["Take spare diesel","fuel",8,"gal diesel"]}
    ];
    const c=choices[(n-1)%choices.length];
    function act(o) {
      if(o[1]==="chips") state.chips+=o[2];
      else {
        const item=DATA.STORE_ITEMS.find(function(it){return it.id===o[1];});
        const prof=getProfession(state.professionId);
        const cap=item ? item.maxCap+(item.id==="food"?(prof.extraFoodCap||0):0) : Infinity;
        const before=state.supplies[o[1]];
        state.supplies[o[1]]=Math.max(before,Math.min(cap,before+o[2]));
        addLog(places[n-1]+": collected "+Math.round(state.supplies[o[1]]-before)+" "+o[3]+".","good");
        closeModal();updateHud();renderInfoPanel();saveGame();startTravel();return;
      }
      addLog(places[n-1]+": collected "+o[2]+" "+o[3]+".","good");
      closeModal();updateHud();renderInfoPanel();saveGame();startTravel();
    }
    openModal("ROADSIDE STOP — "+places[n-1].toUpperCase(),
      "<p>"+escapeHtml(c.text)+"</p><p>Choose one supply for your caravan.</p>",
      [
        {label:c.a[0]+" (+"+c.a[2]+" "+c.a[3]+")",cls:"btn-journal",onClick:function(){act(c.a);}},
        {label:c.b[0]+" (+"+c.b[2]+" "+c.b[3]+")",cls:"btn-amber",onClick:function(){act(c.b);}}
      ],false);
  }

  function checkRoadsideTombstones() {
    const tombs = getTombstones();
    let near = null;
    for (let i = 0; i < tombs.length; i++) {
      const t = tombs[i];
      const key = t.name + "@" + t.mile;
      if (Math.abs(state.miles - t.mile) <= 14) {
        near = t;
        if (state.seenTombs.indexOf(key) === -1) {
          state.seenTombs.push(key);
          pauseTravel();
          openModal(
            "ROADSIDE TOMBSTONE — MILE " + t.mile,
            '<div class="tombstone-box"><h3>HERE LIES ' + escapeHtml(t.name.toUpperCase()) + '</h3><p>' + escapeHtml(t.date) + '</p><p>&ldquo;' + escapeHtml(t.epitaph) + '&rdquo;</p></div>',
            [{ label: "Pay Respects & Continue", cls: "btn-amber", onClick: function () { closeModal(); startTravel(); } }],
            true
          );
          break;
        }
      }
    }
    state.nearbyTombstone = near;
  }

  function triggerRandomEvent() {
    const r = Math.random();
    const prof = getProfession(state.professionId);
    if (r < 0.26) {
      // Breakdown + possible 1-2 day repair delay!
      if (prof.repairBonus >= 0.3 && Math.random() < 0.35) return;
      const parts = [
        { id: "tires", name: "Blown Tire" },
        { id: "axles", name: "Snapped Axle" },
        { id: "belts", name: "Snapped Drive Belt" }
      ];
      const p = parts[Math.floor(Math.random() * parts.length)];
      if (state.supplies[p.id] > 0) {
        state.supplies[p.id] -= 1;
        passCampDay(false);
        addLog(p.name + "! Lost 1 day swapping in a spare.", "warn");
      } else {
        state.rigHp = Math.max(12, state.rigHp - 26);
        passCampDay(false);
        passCampDay(false);
        addLog(p.name + " with NO spare! Lost 2 days jury-rigging (Rig " + state.rigHp + "%).", "bad");
      }
    } else if (r < 0.62) {
      // More frequent & varied illnesses!
      if (Math.random() < (prof.healBonus || 0) * 0.85) return;
      const m = pickRandomAlive();
      if (m && !m.illness) {
        const pool = DATA.ILLNESSES.filter(function (il) {
          return (!il.latMax || state.currentLat <= il.latMax) && (!il.latMin || state.currentLat >= il.latMin);
        });
        const il = pool[Math.floor(Math.random() * pool.length)] || DATA.ILLNESSES[2];
        m.illness = il.name;
        m.hp = Math.max(8, m.hp - (10 + il.severity));
        addLog(m.name + " came down with " + il.name + "!", "bad");
      }
    } else if (r < 0.82) {
      // Trail delays: weather hold, washed-out bridge detour, or lost trail
      const delays = [
        { days: 2, text: "Heavy storm forced a 2-day weather hold under an overpass." },
        { days: 1, text: "Collapsed culvert forced a 1-day backroad detour." },
        { days: 2, text: "Lost the marked trail in fog — 2 days wasted backtracking." },
        { days: 1, text: "Sick crew member needed a 1-day halt to keep going." }
      ];
      const dl = delays[Math.floor(Math.random() * delays.length)];
      for (let d = 0; d < dl.days; d++) { if (!state.ended) passCampDay(false); }
      addLog("DELAY: " + dl.text, "warn");
    } else if (r < 0.93) {
      // Modest salvage find
      const g = 5 + Math.floor(Math.random() * 8);
      const f = 15 + Math.floor(Math.random() * 25);
      state.supplies.fuel += g;
      state.supplies.food += f;
      addLog("Scavenged a wrecked convoy: +" + g + " gal diesel, +" + f + " lb food.", "good");
    } else {
      // Bandit toll / theft
      const lostFood = Math.min(state.supplies.food, 25 + Math.floor(Math.random() * 35));
      state.supplies.food -= lostFood;
      addLog("Night scavengers raided the cargo bed: lost " + lostFood + " lb food!", "bad");
    }
  }

  function checkDeaths() {
    const newlyDead = state.party.filter(function (m) { return m.alive && m.hp <= 0; });
    if (!newlyDead.length) return;
    pauseTravel();
    newlyDead.forEach(function (m) {
      m.alive = false;
      m.hp = 0;
      addLog(m.name + " has died on the trail at Mile " + Math.round(state.miles) + ".", "bad");
    });
    if (window.MAINE_SFX) window.MAINE_SFX.bad();

    const first = newlyDead[0];
    if (!aliveCrew().length) {
      showGameOver();
      return;
    }

    openModal(
      "A CREW MEMBER HAS FALLEN",
      '<p><strong>' + escapeHtml(first.name) + '</strong> died at Mile ' + Math.round(state.miles) + ' (' + formatDate(state.date) + ').</p>' +
      '<p>Carve a roadside tombstone? Future caravans will see it on this mile of highway:</p>' +
      '<input id="tomb-input" type="text" maxlength="64" value="Brave to the last mile." style="width:100%;padding:7px;border:2px solid #5b3d26;border-radius:5px;font-size:13px;" />',
      [
        {
          label: "Carve Tombstone & Continue",
          cls: "btn-amber",
          onClick: function () {
            const ep = ($("tomb-input") && $("tomb-input").value.trim()) || "Brave to the last mile.";
            saveTombstone({ mile: Math.round(state.miles), name: first.name, date: formatDate(state.date), epitaph: ep });
            closeModal(); updateHud(); renderInfoPanel(); saveGame();
          }
        }
      ],
      false
    );
  }

  function showGameOver() {
    state.ended = true;
    clearSave();
    openModal(
      "CARAVAN LOST",
      "<p>Every member of your caravan perished along the Long Road North at <strong>Mile " + Math.round(state.miles) + "</strong>.</p>" +
      "<p>Fort Kent Safe Haven was " + Math.max(0, (state.routeTotalMiles || DATA.TOTAL_MILES) - Math.round(state.miles)) + " miles further north.</p>",
      [{ label: "Return to Title", cls: "btn-amber", onClick: function () { closeModal(); refreshTitleSaveBtn(); showScreen("screen-title"); } }],
      false
    );
  }

  function openOptionsModal() {
    pauseTravel();
    openModal(
      "CARAVAN OPTIONS",
      '<p>Progress saves automatically after every day on the road.</p>' +
      '<div class="setting-row"><label for="opt-hunt-style">Hunting style</label>' +
      '<select id="opt-hunt-style" class="setting-select">' +
      (huntStyle ? '' : '<option value="" disabled selected>Choose a hunting style…</option>') +
      '<option value="walk"' + (huntStyle === "walk" ? " selected" : "") + '>Walk &amp; Shoot</option>' +
      '<option value="classic"' + (huntStyle === "classic" ? " selected" : "") + '>Classic \'92 Crosshair</option>' +
      '</select></div>' +
      '<p id="opt-hunt-desc"></p>' +
      '<p>Your hunting style is remembered for future hunts and caravans.</p>',
      [
        { label: "Top Ten Scores", cls: "btn-journal", onClick: function () { openTopTenModal(); } },
        { label: "Save & Quit to Title", cls: "btn-olive", onClick: function () { saveGame(); closeModal(); refreshTitleSaveBtn(); showScreen("screen-title"); } },
        { label: "Resume", cls: "btn-amber", onClick: closeModal }
      ],
      true
    );
    function updateDesc() {
      $("opt-hunt-desc").textContent = huntStyle === "classic"
        ? "Stay in place and move the crosshair. Click with the mouse, or tap / drag and release on a touch screen, to shoot at the crosshair."
        : (huntStyle === "walk"
          ? "Walk through the woods with WASD, arrow keys, or the touch D-pad. Tap an animal or use Space / FIRE to shoot."
          : "Walk & Shoot lets you move your hunter. Classic '92 Crosshair keeps your hunter in place while you aim at animals crossing a wide scene.");
    }
    $("opt-hunt-style").addEventListener("change", function () {
      setHuntStyle(this.value);
      updateDesc();
    });
    updateDesc();
  }

  // --- Fullscreen & Animation Loop ---
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      const p = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      if (p && p.then) p.then(function () {
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () {});
      }).catch(function () {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  function renderTitleTopTen() {
    const box = $("title-top-ten");
    if (!box) return;
    const rows = getHighScores().slice(0, 10).map(function (s, i) {
      return '<tr><td>#' + (i + 1) + '</td><td>' + escapeHtml(s.name) + '</td><td>' + s.score + '</td><td>' + (s.survivors || 0) + ' alive</td><td>' + escapeHtml(s.date || "") + '</td></tr>';
    }).join("");
    box.innerHTML = '<h3>TOP TEN CARAVAN SCORES</h3><table><tbody>' + rows + '</tbody></table>';
  }

  function refreshTitleSaveBtn() {
    const sv = loadSave();
    $("btn-continue-save").classList.toggle("hidden", !sv);
    renderTitleTopTen();
  }

  function animationLoop() {
    tick += 1;
    if ($("screen-title").classList.contains("screen-active")) {
      ART.renderTitleScene($("title-canvas"), tick);
    } else if ($("screen-game").classList.contains("screen-active") && state) {
      ART.renderTravelScene($("travel-canvas"), state, tick);
    }
    requestAnimationFrame(animationLoop);
  }

  function init() {
    ART.injectIcons();
    refreshTitleSaveBtn();
    const top = getHighScores()[0];
    if (top) $("title-highscore").textContent = "Top Score: " + top.score + " (" + top.name + ") • Offline • Landscape • No Ads";

    $("btn-new-game").addEventListener("click", function () {
      setupDraft = { step: 1, profId: "mechanic", crewSize: 5, names: DATA.DEFAULT_NAMES.slice(), month: 4 };
      renderSetup(); showScreen("screen-setup");
    });
    $("btn-continue-save").addEventListener("click", function () {
      const sv = loadSave();
      if (!sv) return;
      state = sv; state.traveling = false;
      showScreen("screen-game"); setInfoMode("journal"); updateHud(); renderLog();
    });
    $("btn-title-scores").addEventListener("click", function () { openTopTenModal(); });
    $("btn-title-guide").addEventListener("click", openGuideModal);
    $("btn-title-fs").addEventListener("click", toggleFullscreen);
    $("btn-rotate-fs").addEventListener("click", toggleFullscreen);
    document.querySelectorAll(".btn-fs-toggle").forEach(function (b) { b.addEventListener("click", toggleFullscreen); });

    $("btn-setup-back").addEventListener("click", function () {
      if (setupDraft.step > 1) { setupDraft.step -= 1; renderSetup(); }
      else showScreen("screen-title");
    });
    $("btn-setup-next").addEventListener("click", function () {
      if (setupDraft.step < 4) { setupDraft.step += 1; renderSetup(); }
      else startNewRun();
    });

    $("btn-modal-close").addEventListener("click", closeModal);
    $("btn-continue").addEventListener("click", function () {
      if (!state) return;
      if (state.traveling) pauseTravel(); else startTravel();
    });
    $("btn-options").addEventListener("click", openOptionsModal);
    $("btn-scavenge").addEventListener("click", doScavengeFuel);
    $("btn-sound-toggle").addEventListener("click", function () {
      soundOn = !soundOn;
      $("btn-sound-toggle").textContent = soundOn ? "SFX: On" : "SFX: Off";
    });
    $("btn-info-prev").addEventListener("click", function () {
      if (!state) return;
      state.guidePage = (state.guidePage - 1 + DATA.GUIDE_PAGES.length) % DATA.GUIDE_PAGES.length;
      renderInfoPanel();
    });
    $("btn-info-next").addEventListener("click", function () {
      if (!state) return;
      state.guidePage = (state.guidePage + 1) % DATA.GUIDE_PAGES.length;
      renderInfoPanel();
    });

    document.querySelectorAll(".hud-icon-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!state) return;
        const act = btn.getAttribute("data-action");
        if (act === "map") openMapModal();
        else if (act === "trade") openRoadsideTrade();
        else if (act === "rest") openRestModal();
        else if (act === "hunt") openHuntModal();
        else if (act === "heal") openMedFixModal();
        else setInfoMode(act);
      });
    });

    // Expose read/test hook for automated smoke tests
  // Native Android Back button: return within the game, or request exit confirmation.
  window.MAINE_ANDROID_BACK = function () {
    const modal = $("modal-backdrop");
    if (!modal.classList.contains("hidden")) {
      if (activeMini && activeMini.stop) {
        if ($("hunt-canvas")) {
          activeMini.stop();
          return "handled";
        }
        saveGame();
        return "exit";
      }
      const buttons = Array.from($("modal-actions").querySelectorAll("button"));
      const cancel = buttons.find(function (b) {
        return !b.disabled && /^(Cancel|Back|Close|Leave Store)/i.test(b.textContent.trim());
      });
      if (cancel) { cancel.click(); return "handled"; }
      if (!$("btn-modal-close").classList.contains("hidden")) {
        closeModal(); updateHud(); return "handled";
      }
      // Required decisions remain open; offer to exit without choosing for the player.
      saveGame();
      return "exit";
    }
    if ($("screen-setup").classList.contains("screen-active")) {
      $("btn-setup-back").click();
      return "handled";
    }
    if ($("screen-game").classList.contains("screen-active") && state) {
      if (state.traveling) { pauseTravel(); saveGame(); return "handled"; }
      if (state.infoMode && state.infoMode !== "journal") {
        setInfoMode("journal"); return "handled";
      }
      saveGame();
    }
    return "exit";
  };
  window.MAINE_ANDROID_PAUSE = function () {
    if (state && !state.ended) {
      if (state.traveling) pauseTravel();
      saveGame();
    }
  };

    window.__MAINE_TEST = {
      getMini: function () { return activeMini; },
      getHuntStyle: function () { return huntStyle; },
      getState: function () { return state; },
      stepDay: function () { if (state && !state.ended) { state.traveling = true; stepTravelDay(); state.traveling = false; } },
      leave: leaveLandmark,
      pauseForTest: pauseTravel,
      scavenge: doScavengeFuel,
      rest: doRest,
      openMap: openMapModal,
      openFork: function () { const lm = getLandmark(state.currentLandmarkId); if (lm.fork) openForkModal(lm); },
      openHunt: openHuntModal,
      openTopTen: openTopTenModal,
      setInfo: setInfoMode,
      startQuickRun: function (month, profId, crewSize, routeId) {
        setupDraft = { step: 4, routeId: routeId || "miami", profId: profId || "mechanic", crewSize: crewSize || 5, names: DATA.DEFAULT_NAMES.slice(), month: month || 4 };
        startNewRun();
        buyStarterKit(1.0);
        closeModal();
        updateHud();
        renderInfoPanel();
      }
    };

    requestAnimationFrame(animationLoop);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
