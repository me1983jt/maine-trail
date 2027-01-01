/* North of Portland: Maine Trail — Original Procedural Art & SVG Icons */
window.MAINE_ART = (function () {
  const ICONS = {
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>',
    guide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h12a3 3 0 0 1 3 3v12H7a3 3 0 0 0-3 3V5z"/><path d="M8 9h7M8 13h5"/></svg>',
    status: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12h2l2-4 2 8 2-4h2"/></svg>',
    rations: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7z"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg>',
    trade: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="9" r="4"/><circle cx="16" cy="15" r="4"/><path d="M13 6l5 0-2-2M11 18l-5 0 2 2"/></svg>',
    talk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h16v11H8l-4 4V5z"/><path d="M8 9h8M8 12h5"/></svg>',
    rest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 19l9-13 9 13H3z"/><path d="M12 19v-5"/></svg>',
    pace: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.5" fill="currentColor"/></svg>',
    hunt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    heal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 8v8M8 12h8"/></svg>'
  };

  function injectIcons() {
    Object.keys(ICONS).forEach(function (k) {
      const el = document.getElementById("ico-" + k);
      if (el) el.innerHTML = ICONS[k];
    });
  }

  function drawPine(ctx, x, y, scale, snowAmount, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#3a291f";
    ctx.fillRect(-2 * scale, -6 * scale, 4 * scale, 8 * scale);
    const layers = [
      { w: 16, h: 14, oy: -12 },
      { w: 13, h: 13, oy: -22 },
      { w: 9, h: 12, oy: -31 }
    ];
    for (let i = 0; i < layers.length; i++) {
      const l = layers[i];
      ctx.fillStyle = color || "#1e382e";
      ctx.beginPath();
      ctx.moveTo(0, (l.oy - l.h) * scale);
      ctx.lineTo(-l.w * scale, l.oy * scale);
      ctx.lineTo(l.w * scale, l.oy * scale);
      ctx.closePath();
      ctx.fill();

      if (snowAmount > 0.2) {
        ctx.fillStyle = "rgba(222, 238, 248, " + Math.min(0.95, snowAmount) + ")";
        ctx.beginPath();
        ctx.moveTo(0, (l.oy - l.h) * scale);
        ctx.lineTo(-l.w * 0.58 * scale, (l.oy - l.h * 0.45) * scale);
        ctx.lineTo(l.w * 0.58 * scale, (l.oy - l.h * 0.45) * scale);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawRustedCar(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#5c3624";
    ctx.fillRect(-20, -10, 40, 10);
    ctx.fillStyle = "#4a2a1c";
    ctx.beginPath();
    ctx.moveTo(-12, -10);
    ctx.lineTo(-7, -18);
    ctx.lineTo(9, -18);
    ctx.lineTo(14, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#202a30";
    ctx.fillRect(-6, -16, 12, 5);
    ctx.fillStyle = "#14181b";
    ctx.beginPath();
    ctx.arc(-11, 0, 5, 0, Math.PI * 2);
    ctx.arc(11, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    // Snow cap
    ctx.fillStyle = "#d9ebf5";
    ctx.fillRect(-8, -19, 17, 2);
    ctx.fillRect(-20, -11, 8, 2);
    ctx.restore();
  }

  function drawIronSled(ctx, x, y, tick, moving, hasFuel) {
    ctx.save();
    const bob = moving ? Math.sin(tick * 0.35) * 1.4 : 0;
    ctx.translate(x, y + bob);

    // Exhaust puffs
    if (moving && hasFuel) {
      for (let i = 0; i < 4; i++) {
        const p = (tick * 0.08 + i * 0.25) % 1;
        ctx.fillStyle = "rgba(195, 208, 218, " + (0.55 * (1 - p)) + ")";
        ctx.beginPath();
        ctx.arc(-14 - p * 36, -34 - p * 18, 3 + p * 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rear sled trailer (welded cargo box on skis)
    ctx.fillStyle = "#2a343b";
    ctx.fillRect(-62, -26, 36, 18);
    ctx.strokeStyle = "#8a5a36";
    ctx.lineWidth = 2;
    ctx.strokeRect(-62, -26, 36, 18);
    // Canvas tarp
    ctx.fillStyle = "#7a6a4f";
    ctx.beginPath();
    ctx.moveTo(-64, -26);
    ctx.quadraticCurveTo(-44, -38, -24, -26);
    ctx.closePath();
    ctx.fill();
    // Sled runner
    ctx.strokeStyle = "#b7c6d1";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-66, -2);
    ctx.lineTo(-24, -2);
    ctx.lineTo(-20, -6);
    ctx.stroke();
    // Hitch bar
    ctx.strokeStyle = "#181d21";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, -12);
    ctx.lineTo(-14, -12);
    ctx.stroke();

    // Main tracked plow-truck chassis
    ctx.fillStyle = "#3a4954";
    ctx.fillRect(-16, -24, 46, 16);
    // Rust patches
    ctx.fillStyle = "#8c4623";
    ctx.fillRect(-12, -16, 12, 6);
    ctx.fillRect(14, -20, 10, 5);
    // Cab
    ctx.fillStyle = "#485966";
    ctx.fillRect(-6, -35, 22, 12);
    // Windshield glow
    ctx.fillStyle = "#f2c679";
    ctx.fillRect(6, -33, 8, 7);
    // Exhaust stack
    ctx.fillStyle = "#1f2529";
    ctx.fillRect(-12, -37, 4, 15);
    // Front snowplow blade
    ctx.fillStyle = "#c75f28";
    ctx.beginPath();
    ctx.moveTo(30, -20);
    ctx.lineTo(40, -6);
    ctx.lineTo(30, -6);
    ctx.closePath();
    ctx.fill();

    // Headlight beam
    const grad = ctx.createLinearGradient(30, -18, 130, -8);
    grad.addColorStop(0, "rgba(255, 232, 156, 0.45)");
    grad.addColorStop(1, "rgba(255, 232, 156, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(30, -20);
    ctx.lineTo(130, -34);
    ctx.lineTo(130, 2);
    ctx.lineTo(30, -12);
    ctx.closePath();
    ctx.fill();

    // Tank treads
    ctx.fillStyle = "#14181c";
    ctx.beginPath();
    ctx.roundRect(-14, -10, 42, 11, 5);
    ctx.fill();
    ctx.fillStyle = "#6c7c87";
    const rot = moving ? (tick * 0.4) % 6 : 0;
    for (let wx = -8; wx <= 22; wx += 10) {
      ctx.beginPath();
      ctx.arc(wx, -4.5, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#3c464f";
    ctx.lineWidth = 1.5;
    for (let tx = -12 + rot; tx < 26; tx += 6) {
      ctx.beginPath();
      ctx.moveTo(tx, -10);
      ctx.lineTo(tx, 1);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderTitleScene(canvas, tick) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    const titleImg = window.MAINE_MINI && window.MAINE_MINI.img("title.png");
    if (titleImg && window.MAINE_MINI.ready(titleImg)) {
      window.MAINE_MINI.drawCover(ctx, titleImg, w, h, 0);
      ctx.fillStyle = "rgba(240, 248, 255, 0.7)";
      for (let s = 0; s < 40; s++) {
        const sx = ((s * 97 + tick * (1.1 + (s % 3) * 0.3)) % w);
        const sy = ((s * 53 + tick * (1.4 + (s % 4) * 0.3)) % h);
        ctx.fillRect(sx, sy, 2, 2);
      }
      return;
    }

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.7);
    sky.addColorStop(0, "#0b141d");
    sky.addColorStop(0.55, "#1a2f40");
    sky.addColorStop(1, "#3b4c57");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Subtle northern aurora ribbon
    ctx.save();
    ctx.globalAlpha = 0.22;
    const aur = ctx.createLinearGradient(0, 30, w, 140);
    aur.addColorStop(0, "#2f9e78");
    aur.addColorStop(0.5, "#65c9a8");
    aur.addColorStop(1, "#2f789e");
    ctx.fillStyle = aur;
    ctx.beginPath();
    ctx.moveTo(0, 95);
    for (let x = 0; x <= w; x += 40) {
      ctx.lineTo(x, 78 + Math.sin(x * 0.012 + tick * 0.025) * 18);
    }
    ctx.lineTo(w, 135);
    ctx.lineTo(0, 135);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Distant Katahdin ridge
    ctx.fillStyle = "#1d2c38";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.65);
    ctx.lineTo(140, h * 0.45);
    ctx.lineTo(290, h * 0.56);
    ctx.lineTo(480, h * 0.34);
    ctx.lineTo(640, h * 0.52);
    ctx.lineTo(810, h * 0.42);
    ctx.lineTo(w, h * 0.62);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Snow plains
    ctx.fillStyle = "#c9dce8";
    ctx.fillRect(0, h * 0.66, w, h * 0.34);

    // Broken highway road
    ctx.fillStyle = "#323b42";
    ctx.fillRect(0, h * 0.78, w, 46);
    ctx.fillStyle = "#b59648";
    for (let rx = -(tick * 2 % 64); rx < w; rx += 64) {
      ctx.fillRect(rx, h * 0.78 + 21, 28, 3);
    }

    // Pines
    for (let i = 0; i < 16; i++) {
      const px = ((i * 85 - tick * 0.6) % (w + 120) + (w + 120)) % (w + 120) - 60;
      drawPine(ctx, px, h * 0.72, 1.3 + (i % 3) * 0.35, 0.9, "#162d26");
    }

    // Rusted car
    const carX = ((780 - tick * 1.4) % (w + 260) + (w + 260)) % (w + 260) - 100;
    drawRustedCar(ctx, carX, h * 0.76, 1.1);

    // Iron Sled
    drawIronSled(ctx, w * 0.28, h * 0.86, tick, true, true);

    // Falling snow
    ctx.fillStyle = "rgba(240, 248, 255, 0.78)";
    for (let s = 0; s < 65; s++) {
      const sx = ((s * 97 + tick * (1.2 + (s % 3) * 0.4)) % w);
      const sy = ((s * 53 + tick * (1.6 + (s % 4) * 0.35)) % h);
      ctx.fillRect(sx, sy, 2 + (s % 2), 2 + (s % 2));
    }
  }

  function renderTravelScene(canvas, state, tick) {
    if (!canvas || !state) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const weather = state.weather ? state.weather.id : "clear";
    const moving = !!state.traveling;
    const scroll = state.visualScroll || 0;

    const skyImg = window.MAINE_MINI && window.MAINE_MINI.img("travel-sky.png");
    const pineImg = window.MAINE_MINI && window.MAINE_MINI.img("travel-pines.png");
    const painted = skyImg && window.MAINE_MINI.ready(skyImg);

    // When stopped at a landmark, show its painted scene behind the rig.
    const showLm = state.atLandmark ? window.MAINE_DATA.LANDMARKS[state.landmarkIndex] : null;
    if (showLm) {
      const lmImg = window.MAINE_MINI && window.MAINE_MINI.img("lm-" + showLm.id + ".png");
      if (lmImg && window.MAINE_MINI.ready(lmImg)) {
        window.MAINE_MINI.drawCover(ctx, lmImg, w, h, 0);
        drawIronSled(ctx, w * 0.22, h * 0.90, tick, false, state.fuel > 0);
        ctx.fillStyle = "rgba(15, 20, 24, 0.68)";
        ctx.fillRect(8, 8, 165, 22);
        ctx.fillStyle = "#efe4c8";
        ctx.font = "bold 11px sans-serif";
        ctx.fillText("MILE " + Math.floor(state.miles) + " / " + window.MAINE_DATA.TOTAL_MILES, 15, 23);
        return;
      }
    }

    if (painted) {
      window.MAINE_MINI.drawCover(ctx, skyImg, w, h, -((scroll * 0.08) % 40));
      if (pineImg && window.MAINE_MINI.ready(pineImg)) {
        const bandH = h * 0.42;
        const srcY = pineImg.naturalHeight * 0.42;
        const srcH = pineImg.naturalHeight * 0.58;
        const tileW = w;
        const off = (scroll * 0.35) % tileW;
        ctx.save();
        ctx.globalAlpha = 0.92;
        for (let x = -off - tileW; x < w + tileW; x += tileW) {
          ctx.drawImage(pineImg, 0, srcY, pineImg.naturalWidth, srcH, x, h * 0.34, tileW, bandH);
        }
        ctx.restore();
      }
      const weatherTint = {
        blizzard: "rgba(220, 232, 240, 0.28)",
        snow: "rgba(210, 226, 236, 0.12)",
        toxic: "rgba(150, 176, 90, 0.22)",
        mud: "rgba(90, 78, 52, 0.16)",
        overcast: "rgba(40, 52, 60, 0.12)"
      };
      if (weatherTint[weather]) {
        ctx.fillStyle = weatherTint[weather];
        ctx.fillRect(0, 0, w, h);
      }
    }

    // Sky palette by weather
    const palettes = {
      clear: ["#13293d", "#3a607a", "#9ec0d6"],
      overcast: ["#1f2a33", "#495863", "#8899a3"],
      snow: ["#23323e", "#526675", "#b1c4cf"],
      blizzard: ["#3c4b57", "#7d909e", "#d5e2eb"],
      mud: ["#27343b", "#5c6866", "#9da69e"],
      blackflies: ["#1f3a4a", "#4e7c85", "#a9c7bd"],
      toxic: ["#202b22", "#4e6147", "#9fb086"]
    };
    const pal = palettes[weather] || palettes.clear;
    if (!painted) {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
      sky.addColorStop(0, pal[0]);
      sky.addColorStop(0.6, pal[1]);
      sky.addColorStop(1, pal[2]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    // Sun/moon disc on clear/blackflies
    if (weather === "clear" || weather === "blackflies") {
      ctx.fillStyle = "rgba(255, 240, 200, 0.85)";
      ctx.beginPath();
      ctx.arc(w * 0.82, 42, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant ridge (parallax 0.15)
    if (!painted) {
    ctx.fillStyle = weather === "toxic" ? "#2d3b2f" : "#2b3e4d";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.62);
    for (let x = 0; x <= w + 40; x += 40) {
      const worldX = x + scroll * 0.15;
      const ridgeH = Math.sin(worldX * 0.012) * 20 + Math.cos(worldX * 0.027) * 14;
      ctx.lineTo(x, h * 0.50 - ridgeH);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    }

    // Ground (snow or mud)
    const isMud = weather === "mud" || weather === "blackflies";
    ctx.fillStyle = isMud ? "#595343" : (weather === "toxic" ? "#b7c4a9" : "#d6e5ef");
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    // Roadbed
    ctx.fillStyle = isMud ? "#3f362c" : "#384148";
    ctx.fillRect(0, h * 0.76, w, 34);
    ctx.fillStyle = isMud ? "#574836" : "#a88d4c";
    const dashOff = (scroll * 1.4) % 48;
    for (let rx = -dashOff; rx < w; rx += 48) {
      ctx.fillRect(rx, h * 0.76 + 15, 22, 3);
    }

    // Background pines (parallax 0.5)
    const snowAmt = isMud ? 0.05 : 0.9;
    if (!(pineImg && window.MAINE_MINI && window.MAINE_MINI.ready(pineImg))) {
    for (let i = 0; i < 12; i++) {
      const px = ((i * 74 - scroll * 0.5) % (w + 110) + (w + 110)) % (w + 110) - 55;
      drawPine(ctx, px, h * 0.68, 0.95 + (i % 3) * 0.2, snowAmt, isMud ? "#23422b" : "#1b362d");
    }
    }

    // Roadside wrecks & highway signs (parallax 1.0)
    const wreckX = ((520 - scroll * 1.0) % (w + 280) + (w + 280)) % (w + 280) - 80;
    drawRustedCar(ctx, wreckX, h * 0.74, 0.85);

    const signX = ((210 - scroll * 1.0) % (w + 320) + (w + 320)) % (w + 320) - 80;
    ctx.fillStyle = "#525e66";
    ctx.fillRect(signX, h * 0.62, 3, 28);
    ctx.fillStyle = "#225c3e";
    ctx.fillRect(signX - 14, h * 0.56, 32, 14);
    ctx.fillStyle = "#e8f0ec";
    ctx.font = "bold 8px sans-serif";
    ctx.fillText("I-95 N", signX - 11, h * 0.56 + 10);

    // Landmark silhouette on right when stopped at landmark or within 6 miles
    const nextLm = window.MAINE_DATA.LANDMARKS[state.landmarkIndex];
    const atStop = state.atLandmark;
    const distTo = nextLm ? Math.max(0, nextLm.mile - state.miles) : 99;
    if (atStop || distTo <= 8) {
      const lx = atStop ? w * 0.78 : w * 0.78 + distTo * 18;
      ctx.save();
      ctx.translate(lx, h * 0.74);
      if (nextLm && nextLm.type === "river") {
        // Frozen river channel
        ctx.fillStyle = "#274d69";
        ctx.fillRect(-55, 2, 140, 38);
        ctx.fillStyle = "#cbe3f0";
        ctx.fillRect(-50, 6, 48, 8);
        ctx.fillRect(18, 16, 56, 10);
      } else if (nextLm && nextLm.id === "augusta") {
        // Augusta dome
        ctx.fillStyle = "#4c5b63";
        ctx.fillRect(-35, -34, 70, 34);
        ctx.fillStyle = "#5d8a7a";
        ctx.beginPath();
        ctx.arc(0, -34, 22, Math.PI, 0);
        ctx.fill();
      } else {
        // Fortified outpost walls & watchtower
        ctx.fillStyle = "#4e3d2f";
        ctx.fillRect(-44, -30, 88, 30);
        ctx.fillStyle = "#2c343a";
        ctx.fillRect(14, -52, 22, 52);
        ctx.fillStyle = "#f2b857";
        ctx.fillRect(19, -46, 12, 8);
      }
      ctx.restore();
    }

    // Iron Sled caravan
    drawIronSled(ctx, w * 0.27, h * 0.87, tick, moving, state.fuel > 0);

    // Weather particles
    if (weather === "snow" || weather === "blizzard" || weather === "toxic") {
      const count = weather === "blizzard" ? 130 : 55;
      ctx.fillStyle = weather === "toxic" ? "rgba(186, 219, 134, 0.75)" : "rgba(242, 250, 255, 0.82)";
      for (let i = 0; i < count; i++) {
        const vx = weather === "blizzard" ? 4.8 : 1.5;
        const sx = ((i * 83 - tick * vx) % w + w) % w;
        const sy = ((i * 47 + tick * (1.8 + (i % 3) * 0.6)) % h);
        ctx.fillRect(sx, sy, weather === "blizzard" ? 3 : 2, 2);
      }
      if (weather === "blizzard") {
        ctx.fillStyle = "rgba(220, 236, 245, 0.22)";
        ctx.fillRect(0, 0, w, h);
      }
    } else if (weather === "blackflies") {
      ctx.fillStyle = "rgba(20, 20, 20, 0.7)";
      for (let i = 0; i < 45; i++) {
        const fx = (i * 67 + Math.sin(tick * 0.2 + i) * 16) % w;
        const fy = (i * 41 + Math.cos(tick * 0.25 + i) * 12) % h;
        ctx.fillRect(fx, fy, 2, 2);
      }
    }

    // Top-left milepost overlay
    ctx.fillStyle = "rgba(15, 20, 24, 0.68)";
    ctx.fillRect(8, 8, 165, 22);
    ctx.fillStyle = "#efe4c8";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("MILE " + Math.floor(state.miles) + " / " + window.MAINE_DATA.TOTAL_MILES, 15, 23);
  }

  // Interactive Hunting Minigame
  function createHuntingSession(canvas, initialAmmo, yieldMult, onUpdate, onDone) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const CARRY_LIMIT = 100;
    let ammo = initialAmmo;
    let meat = 0;
    let shots = 0;
    let hits = 0;
    let timeLeft = 25;
    let running = true;
    let animals = [];
    let pops = [];
    let flash = 0;

    const speciesList = [
      { name: "Snowshoe Hare", meat: 12, speed: 2.8, size: 15, color: "#eef4f7" },
      { name: "White-Tail Deer", meat: 38, speed: 2.1, size: 24, color: "#8c6244" },
      { name: "Rad-Lynx", meat: 24, speed: 2.5, size: 20, color: "#76876a" },
      { name: "Bull Moose", meat: 65, speed: 1.4, size: 33, color: "#423328" }
    ];

    function spawnAnimal() {
      const sp = speciesList[Math.floor(Math.random() * speciesList.length)];
      const fromLeft = Math.random() < 0.5;
      animals.push({
        sp: sp,
        x: fromLeft ? -40 : w + 40,
        y: h * 0.48 + Math.random() * (h * 0.42),
        vx: (fromLeft ? 1 : -1) * (sp.speed + Math.random() * 0.9),
        alive: true
      });
    }

    for (let i = 0; i < 4; i++) spawnAnimal();

    function drawAnimal(a) {
      ctx.save();
      ctx.translate(a.x, a.y);
      if (a.vx < 0) ctx.scale(-1, 1);
      const s = a.sp.size;
      ctx.fillStyle = a.sp.color;
      // Body
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.7, s * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.beginPath();
      ctx.arc(s * 0.65, -s * 0.25, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      // Legs
      ctx.strokeStyle = a.sp.color;
      ctx.lineWidth = Math.max(2, s * 0.12);
      ctx.beginPath();
      ctx.moveTo(-s * 0.35, s * 0.25);
      ctx.lineTo(-s * 0.4, s * 0.72);
      ctx.moveTo(s * 0.3, s * 0.25);
      ctx.lineTo(s * 0.35, s * 0.72);
      ctx.stroke();
      // Antlers for moose/deer
      if (a.sp.name === "Bull Moose" || a.sp.name === "White-Tail Deer") {
        ctx.strokeStyle = "#d9cbb8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s * 0.65, -s * 0.45);
        ctx.lineTo(s * 0.85, -s * 0.85);
        ctx.moveTo(s * 0.72, -s * 0.62);
        ctx.lineTo(s * 0.55, -s * 0.8);
        ctx.stroke();
      }
      ctx.restore();
    }

    function handleShot(ev) {
      if (!running || ammo <= 0) return;
      const rect = canvas.getBoundingClientRect();
      const cx = (ev.clientX - rect.left) * (w / rect.width);
      const cy = (ev.clientY - rect.top) * (h / rect.height);
      ammo -= 1;
      shots += 1;
      flash = 4;
      if (window.MAINE_SFX) window.MAINE_SFX.shot();

      let hitOne = false;
      for (let i = animals.length - 1; i >= 0; i--) {
        const a = animals[i];
        const dist = Math.hypot(cx - a.x, cy - a.y);
        if (dist <= a.sp.size * 1.15) {
          const gained = Math.round(a.sp.meat * yieldMult);
          meat += gained;
          hits += 1;
          hitOne = true;
          pops.push({ x: a.x, y: a.y - 10, text: "+" + gained + " lb " + a.sp.name, life: 40, good: true });
          animals.splice(i, 1);
          spawnAnimal();
          break;
        }
      }
      if (!hitOne) {
        pops.push({ x: cx, y: cy, text: "Miss", life: 24, good: false });
      }
      onUpdate({ ammo, meat: Math.min(CARRY_LIMIT, meat), rawMeat: meat, timeLeft });
      if (ammo <= 0 || meat >= CARRY_LIMIT) {
        stop();
      }
    }

    canvas.addEventListener("pointerdown", handleShot);

    let lastSec = performance.now();
    let rafId = 0;

    function loop(now) {
      if (!running) return;
      if (now - lastSec >= 1000) {
        timeLeft -= 1;
        lastSec = now;
        if (animals.length < 4 && Math.random() < 0.75) spawnAnimal();
        onUpdate({ ammo, meat: Math.min(CARRY_LIMIT, meat), rawMeat: meat, timeLeft });
        if (timeLeft <= 0) {
          stop();
          return;
        }
      }

      // Draw snowy woods background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#213647");
      bg.addColorStop(0.45, "#6b8494");
      bg.addColorStop(0.46, "#d7e6f0");
      bg.addColorStop(1, "#bdd2e0");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 9; i++) {
        drawPine(ctx, 45 + i * 75, h * 0.48 + (i % 2) * 14, 1.15, 0.9, "#1c382e");
      }

      // Move and draw animals
      for (let i = animals.length - 1; i >= 0; i--) {
        const a = animals[i];
        a.x += a.vx;
        drawAnimal(a);
        if (a.x < -70 || a.x > w + 70) {
          animals.splice(i, 1);
          spawnAnimal();
        }
      }

      // Floating feedback
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        ctx.fillStyle = p.good ? "#163d1e" : "#7a1f16";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText(p.text, p.x - 24, p.y);
        p.y -= 0.7;
        p.life -= 1;
        if (p.life <= 0) pops.splice(i, 1);
      }

      if (flash > 0) {
        ctx.fillStyle = "rgba(255, 240, 180, " + (flash * 0.08) + ")";
        ctx.fillRect(0, 0, w, h);
        flash -= 1;
      }

      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown", handleShot);
      onDone({
        ammoLeft: ammo,
        shots: shots,
        hits: hits,
        meatCarried: Math.min(CARRY_LIMIT, meat),
        rawMeat: meat
      });
    }

    rafId = requestAnimationFrame(loop);
    return { stop };
  }

  return {
    injectIcons,
    renderTitleScene,
    renderTravelScene,
    createHuntingSession
  };
})();
