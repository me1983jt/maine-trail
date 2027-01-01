/* The Long Road North: Maine Trail (v3) — Walk-and-Aim Hunt (Frozen Wasteland Critters) & St. John Rapids */
window.MAINE_MINI = (function () {
  const IMG = {};
  function img(name) {
    if (!IMG[name]) {
      const im = new Image();
      im.src = "assets/" + name;
      IMG[name] = im;
    }
    return IMG[name];
  }
  function ready(im) { return !!(im && im.complete && im.naturalWidth > 0); }

  function drawCover(ctx, im, w, h, ox) {
    if (!ready(im)) return false;
    ctx.imageSmoothingEnabled = false;
    const scale = Math.max(w / im.naturalWidth, h / im.naturalHeight);
    const dw = im.naturalWidth * scale;
    const dh = im.naturalHeight * scale;
    ctx.drawImage(im, (w - dw) / 2 + (ox || 0), (h - dh) / 2, dw, dh);
    return true;
  }

  const HUNT_OBSTACLES = [
    { x: 0.12, y: 0.22, r: 0.05 },
    { x: 0.28, y: 0.18, r: 0.045 },
    { x: 0.72, y: 0.16, r: 0.05 },
    { x: 0.86, y: 0.24, r: 0.05 },
    { x: 0.20, y: 0.76, r: 0.045 },
    { x: 0.78, y: 0.74, r: 0.05 }
  ];

  function createWalkHuntSession(canvas, opts) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const lat = opts.lat || 43;
    const yieldMult = opts.yieldMult || 1;
    const carryLimit = opts.carryLimit || 150;
    const onUpdate = opts.onUpdate || function () {};
    const onDone = opts.onDone || function () {};

    ["hunt-bg.png", "spr-hunter.png", "spr-moose.png", "spr-bear.png"].forEach(img);

    let ammo = opts.ammo || 20;
    let meat = 0, shots = 0, hits = 0, timeLeft = 32;
    let running = true;
    const player = { x: w * 0.5, y: h * 0.56, vx: 0, vy: 0, aimX: 1, aimY: 0 };
    const keys = {};
    const pad = { dx: 0, dy: 0 };
    const bullets = [];
    const animals = [];
    const pops = [];

    const SPECIES = lat < 36
      ? [
          { id: "boar",   name: "Wild Boar",  meat: 48, speed: 1.4, size: 22, hp: 1, spr: "spr-bear.png",  scale: 0.75 },
          { id: "deer",   name: "Whitetail",  meat: 60, speed: 1.8, size: 22, hp: 1, spr: "spr-moose.png", scale: 0.68 },
          { id: "turkey", name: "Wild Turkey",meat: 24, speed: 2.0, size: 15, hp: 1, spr: null,            color: "#523b2c" }
        ]
      : [
          { id: "moose",  name: "Bull Moose", meat: 95, speed: 1.15,size: 28, hp: 2, spr: "spr-moose.png", scale: 0.95 },
          { id: "bear",   name: "Black Bear", meat: 75, speed: 1.35,size: 25, hp: 2, spr: "spr-bear.png",  scale: 0.90 },
          { id: "deer",   name: "Whitetail",  meat: 58, speed: 1.75,size: 21, hp: 1, spr: "spr-moose.png", scale: 0.68 },
          { id: "hare",   name: "Snowshoe Hare",meat: 18,speed: 2.3, size: 13, hp: 1, spr: null,            color: "#e6edf2" }
        ];

    function spawnAnimal() {
      const sp = SPECIES[Math.floor(Math.random() * SPECIES.length)];
      const fromLeft = Math.random() < 0.5;
      animals.push({
        sp: sp,
        x: fromLeft ? -26 : w + 26,
        y: h * (0.24 + Math.random() * 0.58),
        vx: (fromLeft ? 1 : -1) * (sp.speed + Math.random() * 0.5),
        vy: (Math.random() - 0.5) * 0.45,
        hp: sp.hp
      });
    }
    for (let i = 0; i < 4; i++) spawnAnimal();

    function fire(tx, ty) {
      if (!running || ammo <= 0) return;
      let dx = player.aimX, dy = player.aimY;
      if (typeof tx === "number" && typeof ty === "number") {
        dx = tx - player.x; dy = ty - player.y;
      }
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      player.aimX = dx; player.aimY = dy;
      ammo -= 1; shots += 1;
      bullets.push({ x: player.x + dx * 16, y: player.y + dy * 16, vx: dx * 10, vy: dy * 10, life: 42 });
      if (window.MAINE_SFX) window.MAINE_SFX.shot();
      onUpdate({ ammo, meat: Math.min(carryLimit, meat), rawMeat: meat, timeLeft });
      if (ammo <= 0) setTimeout(stop, 420);
    }

    function onKeyDown(e) {
      keys[e.code] = true;
      if (e.code === "Space") { e.preventDefault(); fire(); }
    }
    function onKeyUp(e) { keys[e.code] = false; }
    function onPointerDown(e) {
      const rect = canvas.getBoundingClientRect();
      const cx = (e.clientX - rect.left) * (w / rect.width);
      const cy = (e.clientY - rect.top) * (h / rect.height);
      fire(cx, cy);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("pointerdown", onPointerDown);

    let lastSec = performance.now();
    let rafId = 0;

    function drawFallbackAnimal(a) {
      ctx.save();
      ctx.translate(a.x, a.y);
      if (a.vx < 0) ctx.scale(-1, 1);
      ctx.fillStyle = a.sp.color || "#8a623c";
      ctx.fillRect(-a.sp.size * 0.7, -a.sp.size * 0.45, a.sp.size * 1.4, a.sp.size * 0.7);
      ctx.fillRect(a.sp.size * 0.45, -a.sp.size * 0.8, a.sp.size * 0.45, a.sp.size * 0.45);
      ctx.fillStyle = "#221810";
      ctx.fillRect(-a.sp.size * 0.55, a.sp.size * 0.25, 4, a.sp.size * 0.4);
      ctx.fillRect(a.sp.size * 0.25, a.sp.size * 0.25, 4, a.sp.size * 0.4);
      ctx.restore();
    }

    function loop(now) {
      if (!running) return;
      if (now - lastSec >= 1000) {
        timeLeft -= 1; lastSec = now;
        if (animals.length < 5 && Math.random() < 0.75) spawnAnimal();
        onUpdate({ ammo, meat: Math.min(carryLimit, meat), rawMeat: meat, timeLeft });
        if (timeLeft <= 0) { stop(); return; }
      }

      // Move hunter
      let mx = pad.dx, my = pad.dy;
      if (keys.ArrowLeft || keys.KeyA) mx -= 1;
      if (keys.ArrowRight || keys.KeyD) mx += 1;
      if (keys.ArrowUp || keys.KeyW) my -= 1;
      if (keys.ArrowDown || keys.KeyS) my += 1;
      if (mx || my) {
        const l = Math.hypot(mx, my);
        mx /= l; my /= l;
        player.aimX = mx; player.aimY = my;
        const nx = Math.max(24, Math.min(w - 24, player.x + mx * 2.7));
        const ny = Math.max(36, Math.min(h - 24, player.y + my * 2.7));
        let blocked = false;
        for (let i = 0; i < HUNT_OBSTACLES.length; i++) {
          const ob = HUNT_OBSTACLES[i];
          if (Math.hypot(nx - ob.x * w, ny - ob.y * h) < ob.r * w + 12) { blocked = true; break; }
        }
        if (!blocked) { player.x = nx; player.y = ny; }
      }

      // Draw background
      if (!drawCover(ctx, img("hunt-bg.png"), w, h)) {
        ctx.fillStyle = lat < 36 ? "#4c5b3a" : "#cfdce3";
        ctx.fillRect(0, 0, w, h);
      }
      if (lat < 36) {
        ctx.fillStyle = "rgba(95, 115, 48, 0.28)";
        ctx.fillRect(0, 0, w, h);
      }

      // Move & draw animals
      for (let i = animals.length - 1; i >= 0; i--) {
        const a = animals[i];
        a.x += a.vx; a.y += a.vy;
        if (a.y < 36 || a.y > h - 26) a.vy *= -1;
        if (a.x < -60 || a.x > w + 60) {
          animals.splice(i, 1); spawnAnimal(); continue;
        }
        const spr = a.sp.spr ? img(a.sp.spr) : null;
        if (ready(spr)) {
          ctx.save();
          ctx.translate(a.x, a.y);
          if (a.vx < 0) ctx.scale(-1, 1);
          const sw = spr.naturalWidth * (a.sp.scale || 1);
          const sh = spr.naturalHeight * (a.sp.scale || 1);
          ctx.drawImage(spr, -sw / 2, -sh / 2, sw, sh);
          ctx.restore();
        } else {
          drawFallbackAnimal(a);
        }
      }

      // Draw hunter sprite (Frozen Wasteland MFHUNT)
      const hSpr = img("spr-hunter.png");
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.strokeStyle = "rgba(255, 224, 120, 0.7)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(player.aimX * 30, player.aimY * 30);
      ctx.stroke();
      if (ready(hSpr)) {
        if (player.aimX < 0) ctx.scale(-1, 1);
        ctx.drawImage(hSpr, -hSpr.naturalWidth / 2, -hSpr.naturalHeight / 2, hSpr.naturalWidth, hSpr.naturalHeight);
      } else {
        ctx.fillStyle = "#e07a24";
        ctx.fillRect(-7, -14, 14, 24);
      }
      ctx.restore();

      // Update & draw bullets
      ctx.fillStyle = "#ffe88a";
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx; b.y += b.vy; b.life -= 1;
        ctx.fillRect(b.x - 2, b.y - 2, 5, 5);
        let hit = false;
        for (let j = animals.length - 1; j >= 0; j--) {
          const a = animals[j];
          if (Math.hypot(b.x - a.x, b.y - a.y) < a.sp.size + 6) {
            a.hp -= 1;
            hit = true;
            if (a.hp <= 0) {
              const gained = Math.round(a.sp.meat * yieldMult);
              meat += gained; hits += 1;
              pops.push({ x: a.x, y: a.y - 12, text: "+" + gained + " lb " + a.sp.name, life: 42, good: true });
              animals.splice(j, 1);
              spawnAnimal();
            } else {
              pops.push({ x: a.x, y: a.y - 12, text: "Hit!", life: 24, good: true });
            }
            onUpdate({ ammo, meat: Math.min(carryLimit, meat), rawMeat: meat, timeLeft });
            break;
          }
        }
        if (hit || b.life <= 0 || b.x < 0 || b.x > w || b.y < 0 || b.y > h) {
          bullets.splice(i, 1);
        }
      }

      // Floating pops
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        ctx.fillStyle = p.good ? "#fff3a6" : "#ff9b8a";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText(p.text, p.x - 26, p.y);
        p.y -= 0.7; p.life -= 1;
        if (p.life <= 0) pops.splice(i, 1);
      }

      if (meat >= carryLimit) { stop(); return; }
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointerdown", onPointerDown);
      onDone({ ammoLeft: ammo, shots: shots, hits: hits, meatCarried: Math.min(carryLimit, meat), rawMeat: meat });
    }

    rafId = requestAnimationFrame(loop);
    return {
      stop,
      setPad: function (dx, dy) { pad.dx = dx; pad.dy = dy; },
      fire: function () { fire(); }
    };
  }

  function createRapidsSession(canvas, opts) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const guided = !!opts.guided;
    const onUpdate = opts.onUpdate || function () {};
    const onDone = opts.onDone || function () {};
    img("rapids.png");

    let running = true;
    let hull = 100;
    let progress = 0;
    const goal = 100;
    let raftX = w * 0.5;
    const raftY = h * 0.74;
    let steer = 0;
    let invuln = 0;
    let tick = 0;
    const keys = {};
    const hazards = [];

    function spawnHazard() {
      const bank = w * 0.14;
      hazards.push({
        x: bank + Math.random() * (w - bank * 2),
        y: -24,
        r: 14 + Math.random() * 11,
        kind: Math.random() < 0.65 ? "rock" : "ice"
      });
    }

    function onKeyDown(e) { keys[e.code] = true; }
    function onKeyUp(e) { keys[e.code] = false; }
    function onPointer(e) {
      const rect = canvas.getBoundingClientRect();
      const cx = (e.clientX - rect.left) * (w / rect.width);
      steer = cx < raftX - 10 ? -1 : (cx > raftX + 10 ? 1 : 0);
    }
    function onPointerUp() { steer = 0; }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("pointerdown", onPointer);
    canvas.addEventListener("pointermove", function (e) { if (e.buttons) onPointer(e); });
    canvas.addEventListener("pointerup", onPointerUp);

    let rafId = 0;

    function drawTimberRaft(x, y, t) {
      ctx.save();
      ctx.translate(x, y + Math.sin(t * 0.25) * 1.5);
      // Wake foam
      ctx.strokeStyle = "rgba(230, 245, 255, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, 16); ctx.lineTo(-26, 30);
      ctx.moveTo(18, 16);  ctx.lineTo(26, 30);
      ctx.stroke();
      // Steel float drums
      ctx.fillStyle = "#52635c";
      ctx.fillRect(-20, -14, 7, 28);
      ctx.fillRect(13, -14, 7, 28);
      // Timber deck planks
      ctx.fillStyle = "#7a5230";
      ctx.fillRect(-15, -16, 30, 32);
      ctx.fillStyle = "#57371d";
      for (let py = -12; py <= 12; py += 6) ctx.fillRect(-15, py, 30, 2);
      // Cargo tarp + plow rig silhouette
      ctx.fillStyle = "#3f4c36";
      ctx.fillRect(-10, -10, 20, 18);
      ctx.fillStyle = "#c98b32";
      ctx.fillRect(-6, -13, 12, 4);
      ctx.restore();
    }

    function loop() {
      if (!running) return;
      tick += 1;
      progress += guided ? 0.14 : 0.12;
      if (invuln > 0) invuln -= 1;

      let dir = steer;
      if (keys.ArrowLeft || keys.KeyA) dir = -1;
      if (keys.ArrowRight || keys.KeyD) dir = 1;
      raftX = Math.max(w * 0.15, Math.min(w * 0.85, raftX + dir * (guided ? 4.4 : 3.6)));

      if (tick % (guided ? 34 : 26) === 0) spawnHazard();

      if (!drawCover(ctx, img("rapids.png"), w, h)) {
        ctx.fillStyle = "#1c4a5e";
        ctx.fillRect(0, 0, w, h);
      }
      // Whitewater streaks
      ctx.fillStyle = "rgba(230, 245, 255, 0.28)";
      for (let i = 0; i < 18; i++) {
        const wy = ((i * 39 + tick * 4.5) % (h + 20)) - 10;
        const wx = w * 0.15 + ((i * 97) % Math.floor(w * 0.7));
        ctx.fillRect(wx, wy, 3, 16);
      }

      // Hazards
      for (let i = hazards.length - 1; i >= 0; i--) {
        const hz = hazards[i];
        hz.y += guided ? 3.2 : 3.7;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2);
        ctx.fillStyle = hz.kind === "rock" ? "#474a4d" : "#cce4ef";
        ctx.fill();
        ctx.strokeStyle = "#1d2226";
        ctx.lineWidth = 2;
        ctx.stroke();

        if (invuln === 0 && Math.hypot(hz.x - raftX, hz.y - raftY) < hz.r + 16) {
          hull = Math.max(0, hull - (guided ? 15 : 22));
          invuln = 35;
          if (window.MAINE_SFX) window.MAINE_SFX.bad();
        }
        if (hz.y > h + 30) hazards.splice(i, 1);
      }

      if (invuln % 6 < 4) drawTimberRaft(raftX, raftY, tick);

      if (tick % 10 === 0) onUpdate({ hull, progress: Math.min(100, Math.round(progress)) });
      if (hull <= 0 || progress >= goal) {
        stop();
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointerdown", onPointer);
      canvas.removeEventListener("pointerup", onPointerUp);
      onDone({ survived: hull > 0, hull: hull, progress: Math.min(100, Math.round(progress)) });
    }

    rafId = requestAnimationFrame(loop);
    return { stop, setSteer: function (d) { steer = d; } };
  }

  return {
    createWalkHuntSession,
    createRapidsSession
  };
})();
