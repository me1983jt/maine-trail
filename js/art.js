/* The Long Road North: Maine Trail (v3) — VGA Scene Renderer, Frozen Wasteland Sprites & East Coast Map */
window.MAINE_ART = (function () {
  const ICONS = {
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>',
    guide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h12a3 3 0 0 1 3 3v12H7a3 3 0 0 0-3 3V5z"/><path d="M8 9h7M8 13h5"/></svg>',
    status: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12h2l2-4 2 8 2-4h2"/></svg>',
    rations: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7z"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg>',
    trade: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="9" r="4"/><circle cx="16" cy="15" r="4"/><path d="M13 6h5l-2-2M11 18H6l2 2"/></svg>',
    talk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h16v11H8l-4 4V5z"/><path d="M8 9h8M8 12h5"/></svg>',
    rest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 19l9-13 9 13H3z"/><path d="M12 19v-5"/></svg>',
    pace: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.5" fill="currentColor"/></svg>',
    hunt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    heal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 8v8M8 12h8"/></svg>'
  };

  const IMG = {};
  function img(name) {
    if (!name) return null;
    if (!IMG[name]) {
      const im = new Image();
      im.src = "assets/" + name;
      IMG[name] = im;
    }
    return IMG[name];
  }
  function ready(im) { return !!(im && im.complete && im.naturalWidth > 0); }

  function drawCover(ctx, im, w, h) {
    if (!ready(im)) return false;
    ctx.imageSmoothingEnabled = false;
    const scale = Math.max(w / im.naturalWidth, h / im.naturalHeight);
    const dw = im.naturalWidth * scale;
    const dh = im.naturalHeight * scale;
    ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
    return true;
  }

  function injectIcons() {
    Object.keys(ICONS).forEach(function (k) {
      const el = document.getElementById("ico-" + k);
      if (el) el.innerHTML = ICONS[k];
    });
    // Preload core sprites
    ["title.png", "travel-sky.png", "travel-pines.png", "spr-rig.png", "spr-compass.png", "spr-goose.png"].forEach(img);
  }

  function drawRigSprite(ctx, x, y, tick, moving, hasFuel, snowing) {
    ctx.save();
    const bob = moving ? Math.sin(tick * 0.35) * 1.5 : 0;
    ctx.translate(x, y + bob);

    // Exhaust puffs when rolling with fuel
    if (moving && hasFuel) {
      for (let i = 0; i < 3; i++) {
        const p = (tick * 0.7 + i * 11) % 30;
        ctx.fillStyle = "rgba(215, 222, 210, " + Math.max(0, 0.42 - p / 68) + ")";
        ctx.beginPath();
        ctx.arc(38 + p * 1.1, -18 - p * 0.35, 3 + p * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Headlight beam ahead (rig faces left-to-right or right-to-left: nv_plowt faces bottom-left, so flip horizontally to face right!)
    if (moving || snowing) {
      const beam = ctx.createLinearGradient(34, -8, 130, 8);
      beam.addColorStop(0, "rgba(255, 232, 160, 0.32)");
      beam.addColorStop(1, "rgba(255, 232, 160, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(32, -8);
      ctx.lineTo(130, -24);
      ctx.lineTo(130, 14);
      ctx.lineTo(32, 4);
      ctx.closePath();
      ctx.fill();
    }

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 16, 42, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const rig = img("spr-rig.png");
    if (ready(rig)) {
      ctx.imageSmoothingEnabled = false;
      ctx.save();
      ctx.scale(-1, 1); // Flip Frozen Wasteland snow-plow pickup so plow faces right (east/northbound!)
      const rw = 94;
      const rh = Math.round(rw * (rig.naturalHeight / rig.naturalWidth));
      ctx.drawImage(rig, -rw / 2, -rh + 22, rw, rh);
      ctx.restore();
    } else {
      ctx.fillStyle = "#5a4632";
      ctx.fillRect(-34, -18, 68, 22);
      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.arc(-18, 8, 9, 0, Math.PI * 2);
      ctx.arc(18, 8, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderTitleScene(canvas, tick) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!drawCover(ctx, img("title.png"), w, h)) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#1c2a24");
      g.addColorStop(1, "#2f3d2f");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // Gentle snow/ash motes
    ctx.fillStyle = "rgba(240, 244, 232, 0.55)";
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 83 + tick * 0.6) % (w + 20)) - 10;
      const sy = ((i * 47 + tick * 0.9) % (h + 10));
      ctx.fillRect(sx, sy, 2, 2);
    }
  }

  function renderTravelScene(canvas, state, tick) {
    if (!canvas || !state) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const curLm = window.MAINE_DATA.LANDMARKS.find(function (l) { return l.id === state.currentLandmarkId; }) || window.MAINE_DATA.LANDMARKS[0];
    const lat = state.currentLat || curLm.lat || 35;
    const weather = window.MAINE_DATA.WEATHER_TYPES[state.weather] || window.MAINE_DATA.WEATHER_TYPES.cool_clear;

    // At a landmark -> show its painted 320x200 VGA landmark scene!
    if (state.atLandmark && curLm && curLm.bg) {
      if (!drawCover(ctx, img(curLm.bg), w, h)) {
        ctx.fillStyle = "#243025";
        ctx.fillRect(0, 0, w, h);
      }
      // Subtle bottom vignette + parked Iron Sled in corner
      const vig = ctx.createLinearGradient(0, h * 0.65, 0, h);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(12,16,12,0.58)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, h * 0.65, w, h * 0.35);

      drawRigSprite(ctx, w * 0.22, h * 0.80, tick, false, state.supplies.fuel > 0, weather.snow > 0);

      // Tiny Goose cameo sitting by the rig at camp!
      const goose = img("spr-goose.png");
      if (ready(goose)) {
        ctx.drawImage(goose, w * 0.22 + 48, h * 0.80 - 4, 24, 19);
      }
    } else {
      // On the highway -> parallax VGA sky + latitude-tinted treeline + scrolling cracked I-95 road + Iron Sled
      const scroll = state.traveling ? tick * 2.1 : state.miles * 4;
      if (!drawCover(ctx, img("travel-sky.png"), w, h)) {
        ctx.fillStyle = "#48606d";
        ctx.fillRect(0, 0, w, h * 0.56);
      }
      // Warm southern tint below 36N, crisp autumn 36-42N, icy blue north of 42N
      if (lat < 35) {
        ctx.fillStyle = "rgba(218, 152, 72, 0.22)";
        ctx.fillRect(0, 0, w, h * 0.58);
      } else if (lat < 41.5) {
        ctx.fillStyle = "rgba(165, 118, 62, 0.14)";
        ctx.fillRect(0, 0, w, h * 0.58);
      }

      // Scrolling treeline strip
      const pines = img("travel-pines.png");
      if (ready(pines)) {
        const ph = Math.round(h * 0.62);
        const pw = Math.round(ph * (pines.naturalWidth / pines.naturalHeight));
        const ox = -((scroll * 0.45) % pw);
        for (let x = ox - pw; x < w + pw; x += pw) {
          ctx.drawImage(pines, Math.floor(x), 0, pw + 1, ph);
        }
        if (lat < 36) {
          ctx.fillStyle = "rgba(180, 148, 70, 0.26)";
          ctx.fillRect(0, 0, w, ph);
        } else if (lat < 41.5) {
          ctx.fillStyle = "rgba(145, 110, 62, 0.14)";
          ctx.fillRect(0, 0, w, ph);
        }
      }

      // Ground & Highway
      const snowyGround = lat >= 41.5 || weather.snow > 0.25 || state.temp <= 32;
      ctx.fillStyle = snowyGround ? "#cfdbe0" : (lat < 34 ? "#6b7346" : "#6a6347");
      ctx.fillRect(0, h * 0.58, w, h * 0.42);

      // Asphalt highway band
      const roadY = h * 0.67;
      const roadH = h * 0.22;
      ctx.fillStyle = "#35393a";
      ctx.fillRect(0, roadY, w, roadH);
      ctx.fillStyle = snowyGround ? "#aebcc2" : "#514c3c";
      ctx.fillRect(0, roadY, w, 3);
      ctx.fillRect(0, roadY + roadH - 3, w, 3);

      // Dashed yellow highway stripes scrolling right-to-left
      ctx.fillStyle = "#c99f3c";
      const dashOff = -((scroll * 2.4) % 48);
      for (let x = dashOff; x < w + 48; x += 48) {
        ctx.fillRect(Math.floor(x), Math.floor(roadY + roadH * 0.47), 22, 3);
      }

      // Roadside mile marker / tombstone silhouette when near a saved tombstone
      if (state.nearbyTombstone) {
        const tx = w * 0.78;
        const ty = roadY - 12;
        ctx.fillStyle = "#6c726d";
        ctx.beginPath();
        ctx.arc(tx, ty - 8, 9, Math.PI, 0);
        ctx.lineTo(tx + 9, ty + 6);
        ctx.lineTo(tx - 9, ty + 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#222";
        ctx.fillRect(tx - 4, ty - 6, 8, 2);
        ctx.fillRect(tx - 3, ty - 2, 6, 2);
      }

      // Iron Sled plow truck rolling north!
      drawRigSprite(ctx, w * 0.34, roadY + roadH * 0.42, tick, state.traveling, state.supplies.fuel > 0, weather.snow > 0);
    }

    // Weather overlays (snow, rain, fog)
    if (weather.snow > 0) {
      const count = Math.round(weather.snow * 85);
      ctx.fillStyle = "rgba(242, 248, 255, 0.85)";
      for (let i = 0; i < count; i++) {
        const sx = ((i * 67 + tick * (1.5 + weather.snow * 2.2)) % (w + 16)) - 8;
        const sy = ((i * 41 + tick * (1.8 + weather.snow * 2.0)) % (h + 10));
        ctx.fillRect(Math.floor(sx), Math.floor(sy), 2, 2);
      }
    }
    if (weather.rain > 0) {
      const count = Math.round(weather.rain * 70);
      ctx.strokeStyle = "rgba(185, 210, 232, 0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const rx = ((i * 59 + tick * 5) % (w + 20)) - 10;
        const ry = ((i * 37 + tick * 9) % (h + 20)) - 10;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 10);
      }
      ctx.stroke();
    }
    if (weather.fog > 0) {
      ctx.fillStyle = "rgba(205, 214, 208, " + (weather.fog * 0.45) + ")";
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle VGA bottom-right mile stamp
    ctx.fillStyle = "rgba(20, 26, 18, 0.78)";
    ctx.fillRect(w - 132, h - 22, 126, 17);
    ctx.fillStyle = "#f2d28b";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("MILE " + Math.round(state.miles) + " / " + window.MAINE_DATA.TOTAL_MILES, w - 125, h - 10);
  }

  function renderEastCoastMap(canvas, state) {
    if (!canvas || !state) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    ctx.imageSmoothingEnabled = false;

    // Ocean & Olive/Parchment East Coast stylized map
    const sea = ctx.createLinearGradient(0, 0, w, h);
    sea.addColorStop(0, "#1d3038");
    sea.addColorStop(1, "#142228");
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, w, h);

    // Subtle grid lines
    ctx.strokeStyle = "rgba(184, 139, 68, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 30; y < h; y += 50) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Stylized East Coast landmass polygon (FL up through Maine)
    ctx.fillStyle = "#3a4632";
    ctx.strokeStyle = "#8a7a54";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.90, 0);
    ctx.lineTo(w * 0.91, h * 0.08);
    ctx.lineTo(w * 0.86, h * 0.18);
    ctx.lineTo(w * 0.77, h * 0.25);
    ctx.lineTo(w * 0.73, h * 0.31);
    ctx.lineTo(w * 0.64, h * 0.37);
    ctx.lineTo(w * 0.56, h * 0.42);
    ctx.lineTo(w * 0.49, h * 0.50);
    ctx.lineTo(w * 0.45, h * 0.59);
    ctx.lineTo(w * 0.39, h * 0.67);
    ctx.lineTo(w * 0.31, h * 0.74);
    ctx.lineTo(w * 0.29, h * 0.88);
    ctx.lineTo(w * 0.24, h * 0.95);
    ctx.lineTo(w * 0.19, h * 0.92);
    ctx.lineTo(w * 0.18, h * 0.78);
    ctx.lineTo(0, h * 0.74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Northern Maine snow-cap highlight (matching Frozen Wasteland worldmap vibe!)
    ctx.fillStyle = "rgba(218, 232, 238, 0.22)";
    ctx.beginPath();
    ctx.moveTo(w * 0.69, h * 0.27);
    ctx.lineTo(w * 0.74, 0);
    ctx.lineTo(w * 0.90, 0);
    ctx.lineTo(w * 0.91, h * 0.08);
    ctx.lineTo(w * 0.86, h * 0.18);
    ctx.lineTo(w * 0.77, h * 0.25);
    ctx.closePath();
    ctx.fill();

    const lms = window.MAINE_DATA.LANDMARKS;
    const byId = {};
    lms.forEach(function (l) { byId[l.id] = l; });

    function pt(lm) {
      return { x: lm.mapX * w, y: 20 + lm.mapY * (h - 36) };
    }

    // Draw all route edges (solid for visited, dashed for unvisited/branches)
    const visited = state.visitedIds || ["miami"];
    lms.forEach(function (lm) {
      const p1 = pt(lm);
      const targets = [];
      if (lm.nextId) targets.push(lm.nextId);
      if (lm.fork && lm.fork.options) {
        lm.fork.options.forEach(function (o) { targets.push(o.nextId); });
      }
      targets.forEach(function (tid) {
        const t = byId[tid];
        if (!t) return;
        const p2 = pt(t);
        const bothVisited = visited.indexOf(lm.id) !== -1 && visited.indexOf(t.id) !== -1;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        if (bothVisited) {
          ctx.strokeStyle = "#f0ae4a";
          ctx.lineWidth = 3;
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = "rgba(235, 224, 196, 0.45)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
        }
        ctx.stroke();
        ctx.restore();
      });
    });

    // Draw landmark pins & labels
    lms.forEach(function (lm) {
      const p = pt(lm);
      const isCur = lm.id === state.currentLandmarkId;
      const isVis = visited.indexOf(lm.id) !== -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, isCur ? 6 : (lm.type === "fork" || lm.type === "finish" || lm.type === "start" ? 4.5 : 3.5), 0, Math.PI * 2);
      ctx.fillStyle = isCur ? "#ffcf5c" : (isVis ? "#d9932e" : (lm.type === "river" ? "#6ec0e6" : "#dfd5bc"));
      ctx.fill();
      ctx.strokeStyle = "#1b160e";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Label key landmarks without overlap
      const showLabel = isCur || ["miami", "jacksonville", "savannah", "charleston", "peedee", "richmond", "dc", "philly", "nyc", "newburgh", "boston", "portland", "rockland", "bangor", "houlton", "fort_kent"].indexOf(lm.id) !== -1;
      if (showLabel) {
        const leftSide = ["peedee", "newburgh", "augusta", "presque_isle", "fort_kent", "miami", "dc"].indexOf(lm.id) !== -1;
        ctx.font = isCur ? "bold 11px sans-serif" : "10px sans-serif";
        ctx.fillStyle = isCur ? "#ffe596" : "#ece4ce";
        ctx.textAlign = leftSide ? "right" : "left";
        ctx.fillText(lm.shortName, p.x + (leftSide ? -8 : 8), p.y + 3);
      }
    });
    ctx.textAlign = "left";

    // Current interpolated position marker if traveling between landmarks
    if (!state.atLandmark && state.nextLandmarkId && byId[state.currentLandmarkId] && byId[state.nextLandmarkId]) {
      const a = pt(byId[state.currentLandmarkId]);
      const b = pt(byId[state.nextLandmarkId]);
      const legTotal = Math.max(1, state.legTotalMiles || 50);
      const frac = Math.max(0, Math.min(1, (state.legTraveled || 0) / legTotal));
      const rx = a.x + (b.x - a.x) * frac;
      const ry = a.y + (b.y - a.y) * frac;
      ctx.fillStyle = "#ff5c45";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Compass rose from Frozen Wasteland worldmap pack!
    const comp = img("spr-compass.png");
    if (ready(comp)) {
      ctx.drawImage(comp, w - 76, h - 76, 64, 64);
    }

    // Map Legend
    ctx.fillStyle = "rgba(22, 27, 20, 0.85)";
    ctx.fillRect(10, 10, 206, 62);
    ctx.strokeStyle = "#b88b44";
    ctx.strokeRect(10, 10, 206, 62);
    ctx.fillStyle = "#f2d28b";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("EAST COAST ROUTE (2,000 MI)", 18, 28);
    ctx.fillStyle = "#e6dec8";
    ctx.font = "11px sans-serif";
    ctx.fillText("Traveled: " + Math.round(state.miles) + " mi", 18, 45);
    ctx.fillText("3 Forks: Savannah, Philly, Portland", 18, 61);
  }

  return {
    injectIcons,
    renderTitleScene,
    renderTravelScene,
    renderEastCoastMap
  };
})();
