/* North of Portland — walk-and-aim hunt + St. John rapids */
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
  function ready(im) { return im && im.complete && im.naturalWidth > 0; }

  function drawCover(ctx, im, w, h, ox) {
    if (!ready(im)) return false;
    ctx.imageSmoothingEnabled = false;
    const scale = Math.max(w / im.naturalWidth, h / im.naturalHeight);
    const dw = im.naturalWidth * scale;
    const dh = im.naturalHeight * scale;
    const x = (w - dw) / 2 + (ox || 0);
    const y = (h - dh) / 2;
    ctx.drawImage(im, x, y, dw, dh);
    return true;
  }

  const DIRS = [
    { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: -1, y: 1 },
    { x: -1, y: 0 }, { x: -1, y: -1 }, { x: 0, y: -1 }, { x: 1, y: -1 }
  ];
  function normDir(dx, dy) {
    const len = Math.hypot(dx, dy) || 1;
    return { x: dx / len, y: dy / len };
  }
  function snap8(dx, dy) {
    if (!dx && !dy) return { x: 1, y: 0 };
    const ang = Math.atan2(dy, dx);
    const i = (Math.round(ang / (Math.PI / 4)) + 8) % 8;
    return normDir(DIRS[i].x, DIRS[i].y);
  }

  function circleHit(ax, ay, ar, bx, by, br) {
    return Math.hypot(ax - bx, ay - by) < ar + br;
  }

  function segmentHitsCircle(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((cx - x1) * dx + (cy - y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = x1 + t * dx, py = y1 + t * dy;
    return Math.hypot(px - cx, py - cy) <= r;
  }

  // Obstacles placed to sit on the painted trees, rocks, logs and wreck.
  const HUNT_OBSTACLES = [
    { x: 0.08, y: 0.22, r: 0.055, kind: "tree" },
    { x: 0.16, y: 0.12, r: 0.05, kind: "tree" },
    { x: 0.28, y: 0.16, r: 0.045, kind: "tree" },
    { x: 0.70, y: 0.12, r: 0.05, kind: "tree" },
    { x: 0.84, y: 0.16, r: 0.055, kind: "tree" },
    { x: 0.93, y: 0.28, r: 0.05, kind: "tree" },
    { x: 0.06, y: 0.78, r: 0.05, kind: "tree" },
    { x: 0.18, y: 0.88, r: 0.045, kind: "tree" },
    { x: 0.90, y: 0.82, r: 0.05, kind: "tree" },
    { x: 0.40, y: 0.48, r: 0.07, kind: "wreck" },
    { x: 0.78, y: 0.46, r: 0.075, kind: "rock" },
    { x: 0.22, y: 0.46, r: 0.045, kind: "rock" },
    { x: 0.55, y: 0.30, r: 0.04, kind: "rock" },
    { x: 0.48, y: 0.78, r: 0.05, kind: "log" },
    { x: 0.62, y: 0.70, r: 0.04, kind: "log" }
  ];

  const SPECIES = [
    { name: "Snowshoe Hare", meat: 12, speed: 1.15, flee: 2.1, size: 11, color: "#f4f7f8" },
    { name: "White-Tail Deer", meat: 38, speed: 0.85, flee: 2.4, size: 18, color: "#8a5a38" },
    { name: "Rad-Lynx", meat: 26, speed: 1.05, flee: 2.2, size: 15, color: "#7d8f62" },
    { name: "Bull Moose", meat: 70, speed: 0.55, flee: 1.7, size: 26, color: "#3e2e24" }
  ];

  function createWalkHunt(canvas, opts) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const bg = img("hunt-bg.png");
    const obstacles = HUNT_OBSTACLES.map(function (o) {
      return { x: o.x * w, y: o.y * h, r: o.r * Math.min(w, h) * 1.15, kind: o.kind };
    });
    let ammo = opts.ammo;
    let meat = 0;
    let shots = 0;
    let hits = 0;
    let timeLeft = opts.seconds || 45;
    let running = true;
    let hunter = { x: w * 0.58, y: h * 0.90, face: { x: 0, y: -1 }, walk: 0 };
    let move = { x: 0, y: 0 };
    let aim = null;
    let tapTarget = null;
    let bullets = [];
    let animals = [];
    let pops = [];
    let keys = {};
    let joy = { active: false, dx: 0, dy: 0, id: null };
    const yieldMult = opts.yieldMult || 1;
    const CARRY = 100;

    function blocked(x, y, rad) {
      if (x < 16 || y < 16 || x > w - 16 || y > h - 16) return true;
      for (let i = 0; i < obstacles.length; i++) {
        if (circleHit(x, y, rad, obstacles[i].x, obstacles[i].y, obstacles[i].r * 0.55)) return true;
      }
      return false;
    }

    function spawnAnimal() {
      const sp = SPECIES[Math.floor(Math.random() * SPECIES.length)];
      let x, y, tries = 0;
      do {
        x = 40 + Math.random() * (w - 80);
        y = 40 + Math.random() * (h * 0.62);
        tries++;
      } while (blocked(x, y, sp.size) && tries < 20);
      const ang = Math.random() * Math.PI * 2;
      animals.push({
        sp: sp, x: x, y: y,
        vx: Math.cos(ang) * sp.speed, vy: Math.sin(ang) * sp.speed,
        flee: 0, turn: 40 + Math.random() * 80
      });
    }
    for (let i = 0; i < 5; i++) spawnAnimal();

    function fire() {
      if (!running || ammo <= 0) return;
      const dir = aim || hunter.face;
      ammo -= 1;
      shots += 1;
      bullets.push({
        x: hunter.x + dir.x * 18,
        y: hunter.y + dir.y * 18,
        vx: dir.x * 9.2,
        vy: dir.y * 9.2,
        life: 70
      });
      if (window.MAINE_SFX) window.MAINE_SFX.shot();
      animals.forEach(function (a) {
        if (Math.hypot(a.x - hunter.x, a.y - hunter.y) < 220) a.flee = 90;
      });
      report();
      if (ammo <= 0) setTimeout(stop, 450);
    }

    function report() {
      if (opts.onUpdate) opts.onUpdate({ ammo: ammo, meat: Math.min(CARRY, meat), rawMeat: meat, timeLeft: timeLeft });
    }

    function canvasPoint(ev) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - rect.left) * (w / rect.width),
        y: (ev.clientY - rect.top) * (h / rect.height)
      };
    }

    function onCanvasDown(ev) {
      if (!running) return;
      const p = canvasPoint(ev);
      tapTarget = p;
      hunter.face = snap8(p.x - hunter.x, p.y - hunter.y);
      aim = hunter.face;
    }
    canvas.addEventListener("pointerdown", onCanvasDown);

    function bindPad(el, onDir, onEnd) {
      if (!el) return;
      function setFrom(ev) {
        const r = el.getBoundingClientRect();
        const dx = ev.clientX - (r.left + r.width / 2);
        const dy = ev.clientY - (r.top + r.height / 2);
        onDir(dx, dy);
      }
      el.addEventListener("pointerdown", function (ev) {
        ev.preventDefault();
        el.setPointerCapture(ev.pointerId);
        setFrom(ev);
      });
      el.addEventListener("pointermove", function (ev) {
        if (ev.buttons || ev.pressure > 0) setFrom(ev);
      });
      function end() { if (onEnd) onEnd(); }
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
    }

    const joyEl = document.getElementById("hunt-joystick");
    const knob = document.getElementById("hunt-knob");
    bindPad(joyEl, function (dx, dy) {
      const max = 42;
      const len = Math.hypot(dx, dy) || 1;
      const cl = Math.min(max, len);
      joy.active = true;
      joy.dx = (dx / len) * (cl / max);
      joy.dy = (dy / len) * (cl / max);
      if (knob) knob.style.transform = "translate(" + (dx / len) * cl + "px," + (dy / len) * cl + "px)";
      tapTarget = null;
    }, function () {
      joy.active = false;
      joy.dx = 0; joy.dy = 0;
      if (knob) knob.style.transform = "translate(0,0)";
    });

    document.querySelectorAll("[data-aim]").forEach(function (btn) {
      btn.addEventListener("pointerdown", function (ev) {
        ev.preventDefault();
        const parts = btn.getAttribute("data-aim").split(",");
        aim = snap8(parseFloat(parts[0]), parseFloat(parts[1]));
        hunter.face = aim;
      });
    });
    const fireBtn = document.getElementById("hunt-fire");
    if (fireBtn) fireBtn.addEventListener("pointerdown", function (ev) { ev.preventDefault(); fire(); });

    function onKey(ev, down) {
      const k = ev.key.toLowerCase();
      if (["arrowup","arrowdown","arrowleft","arrowright"," ","w","a","s","d"].indexOf(k) >= 0) ev.preventDefault();
      keys[k] = down;
      if (down && k.indexOf("arrow") === 0) {
        const ax = (k === "arrowright" ? 1 : 0) + (k === "arrowleft" ? -1 : 0);
        const ay = (k === "arrowdown" ? 1 : 0) + (k === "arrowup" ? -1 : 0);
        if (ax || ay) { aim = snap8(ax, ay); hunter.face = aim; }
      }
      if (down && (k === " " || k === "f")) fire();
    }
    function kd(ev) { onKey(ev, true); }
    function ku(ev) { onKey(ev, false); }
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);

    function drawHunter() {
      const f = aim || hunter.face;
      ctx.save();
      ctx.translate(hunter.x, hunter.y);
      ctx.rotate(Math.atan2(f.y, f.x));
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 8, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#3d4a3a";
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c4a574";
      ctx.beginPath();
      ctx.arc(2, -2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#2a2118";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(22, 0);
      ctx.stroke();
      ctx.restore();
    }

    function drawAnimal(a) {
      ctx.save();
      ctx.translate(a.x, a.y);
      if (a.vx < 0) ctx.scale(-1, 1);
      const s = a.sp.size;
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(0, s * 0.45, s * 0.7, s * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = a.sp.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.72, s * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s * 0.62, -s * 0.22, s * 0.26, 0, Math.PI * 2);
      ctx.fill();
      if (a.sp.name === "Bull Moose" || a.sp.name === "White-Tail Deer") {
        ctx.strokeStyle = "#e6d7c2";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s * 0.6, -s * 0.42);
        ctx.lineTo(s * 0.85, -s * 0.85);
        ctx.stroke();
      }
      if (a.sp.name === "Rad-Lynx") {
        ctx.fillStyle = "#d6f08a";
        ctx.beginPath();
        ctx.arc(s * 0.7, -s * 0.28, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    let last = performance.now();
    let secAcc = 0;
    let raf = 0;

    function step(dt) {
      let mx = 0, my = 0;
      if (keys.a) mx -= 1;
      if (keys.d) mx += 1;
      if (keys.w) my -= 1;
      if (keys.s) my += 1;
      if (joy.active) { mx = joy.dx; my = joy.dy; }

      if (tapTarget && !joy.active && !mx && !my) {
        const dx = tapTarget.x - hunter.x;
        const dy = tapTarget.y - hunter.y;
        if (Math.hypot(dx, dy) < 8) tapTarget = null;
        else { mx = dx; my = dy; }
      }

      if (mx || my) {
        const dir = normDir(mx, my);
        const spd = 2.15 * (dt / 16.7);
        const nx = hunter.x + dir.x * spd * Math.min(1.4, Math.hypot(mx, my) || 1);
        const ny = hunter.y + dir.y * spd * Math.min(1.4, Math.hypot(mx, my) || 1);
        if (!blocked(nx, hunter.y, 10)) hunter.x = nx;
        if (!blocked(hunter.x, ny, 10)) hunter.y = ny;
        hunter.face = snap8(dir.x, dir.y);
        if (!aim || joy.active || keys.a || keys.d || keys.w || keys.s) {
          aim = hunter.face;
        }
        hunter.walk += 0.2;
      }

      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        const ox = b.x, oy = b.y;
        b.x += b.vx * (dt / 16.7);
        b.y += b.vy * (dt / 16.7);
        b.life -= 1;
        let dead = b.life <= 0 || b.x < 0 || b.y < 0 || b.x > w || b.y > h;
        if (!dead) {
          for (let o = 0; o < obstacles.length; o++) {
            if (segmentHitsCircle(ox, oy, b.x, b.y, obstacles[o].x, obstacles[o].y, obstacles[o].r * 0.78)) {
              dead = true;
              pops.push({ x: b.x, y: b.y, text: "Blocked", life: 22, good: false });
              break;
            }
          }
        }
        if (!dead) {
          for (let a = animals.length - 1; a >= 0; a--) {
            const an = animals[a];
            if (segmentHitsCircle(ox, oy, b.x, b.y, an.x, an.y, an.sp.size * 0.85)) {
              const gained = Math.round(an.sp.meat * yieldMult);
              meat += gained;
              hits += 1;
              pops.push({ x: an.x, y: an.y - 12, text: "+" + gained + " lb", life: 36, good: true });
              animals.splice(a, 1);
              spawnAnimal();
              dead = true;
              report();
              if (meat >= CARRY) stop();
              break;
            }
          }
        }
        if (dead) bullets.splice(i, 1);
      }

      animals.forEach(function (a) {
        const dist = Math.hypot(a.x - hunter.x, a.y - hunter.y);
        if (dist < 130) a.flee = Math.max(a.flee, 50);
        if (a.flee > 0) {
          a.flee -= 1;
          const away = normDir(a.x - hunter.x, a.y - hunter.y);
          a.vx = away.x * a.sp.flee;
          a.vy = away.y * a.sp.flee;
        } else {
          a.turn -= 1;
          if (a.turn <= 0) {
            const ang = Math.random() * Math.PI * 2;
            a.vx = Math.cos(ang) * a.sp.speed;
            a.vy = Math.sin(ang) * a.sp.speed;
            a.turn = 50 + Math.random() * 90;
          }
        }
        const nx = a.x + a.vx * (dt / 16.7);
        const ny = a.y + a.vy * (dt / 16.7);
        if (blocked(nx, ny, a.sp.size * 0.4)) {
          a.vx *= -1; a.vy *= -1; a.turn = 20;
        } else {
          a.x = nx; a.y = ny;
        }
      });

      for (let i = pops.length - 1; i >= 0; i--) {
        pops[i].y -= 0.6;
        pops[i].life -= 1;
        if (pops[i].life <= 0) pops.splice(i, 1);
      }
    }

    function draw() {
      if (!drawCover(ctx, bg, w, h, 0)) {
        ctx.fillStyle = "#d5e4ee";
        ctx.fillRect(0, 0, w, h);
      }
      obstacles.forEach(function (o) {
        ctx.strokeStyle = "rgba(20, 28, 24, 0.28)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(o.x, o.y + o.r * 0.25, o.r * 0.85, o.r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      animals.forEach(drawAnimal);
      bullets.forEach(function (b) {
        ctx.strokeStyle = "#ffe08a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 1.6, b.y - b.vy * 1.6);
        ctx.stroke();
      });
      drawHunter();
      const f = aim || hunter.face;
      ctx.strokeStyle = "rgba(255, 220, 120, 0.7)";
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(hunter.x + f.x * 24, hunter.y + f.y * 24);
      ctx.lineTo(hunter.x + f.x * 70, hunter.y + f.y * 70);
      ctx.stroke();
      ctx.setLineDash([]);
      pops.forEach(function (p) {
        ctx.fillStyle = p.good ? "#143d1c" : "#6d1c14";
        ctx.font = "bold 14px sans-serif";
        ctx.fillText(p.text, p.x - 16, p.y);
      });
    }

    function loop(now) {
      if (!running) return;
      const dt = Math.min(40, now - last);
      last = now;
      secAcc += dt;
      if (secAcc >= 1000) {
        secAcc -= 1000;
        timeLeft -= 1;
        report();
        if (timeLeft <= 0) { stop(); return; }
      }
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    }

    function stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onCanvasDown);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      if (opts.onDone) opts.onDone({
        ammoLeft: ammo,
        shots: shots,
        hits: hits,
        meatCarried: Math.min(CARRY, meat),
        rawMeat: meat
      });
    }

    report();
    raf = requestAnimationFrame(loop);
    return {
      stop: stop,
      debug: function () {
        return { hunter: hunter, animals: animals.length, ammo: ammo, meat: meat, running: running, shots: shots };
      },
      nudge: function (dx, dy) { move.x = dx; move.y = dy; hunter.x += dx; hunter.y += dy; },
      fire: fire
    };
  }

  function createRapids(canvas, opts) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const bg = img("rapids.png");
    let running = true;
    let raft = { x: w * 0.5, y: h * 0.78, vx: 0 };
    let scroll = 0;
    let steer = 0;
    let keys = {};
    let hazards = [];
    let hits = 0;
    let distance = 0;
    const goal = opts.distance || 2400;
    let spawnAcc = 0;
    let invuln = 0;
    let finished = false;
    const guided = !!opts.guided;

    function spawn() {
      const kinds = ["rock", "ice", "wreck", "whirl"];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const margin = w * 0.22;
      hazards.push({
        kind: kind,
        x: margin + Math.random() * (w - margin * 2),
        y: -40,
        r: kind === "wreck" ? 28 : kind === "whirl" ? 26 : 20,
        spin: Math.random() * Math.PI
      });
    }

    function onKey(ev, down) {
      const k = ev.key.toLowerCase();
      if (k === "arrowleft" || k === "arrowright" || k === "a" || k === "d") {
        ev.preventDefault();
        keys[k] = down;
      }
    }
    function kd(ev) { onKey(ev, true); }
    function ku(ev) { onKey(ev, false); }
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);

    function hold(id, dir) {
      const el = document.getElementById(id);
      if (!el) return;
      const down = function (ev) { ev.preventDefault(); steer = dir; };
      const up = function () { if (steer === dir) steer = 0; };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("pointerleave", up);
    }
    hold("rapids-left", -1);
    hold("rapids-right", 1);

    let last = performance.now();
    let raf = 0;

    function step(dt) {
      const k = dt / 16.7;
      let dir = steer;
      if (keys.arrowleft || keys.a) dir = -1;
      if (keys.arrowright || keys.d) dir = 1;
      if (guided) {
        let threat = null;
        hazards.forEach(function (hz) {
          if (hz.y > raft.y - 180 && hz.y < raft.y + 10) {
            if (!threat || hz.y > threat.y) threat = hz;
          }
        });
        if (threat && Math.abs(threat.x - raft.x) < 46) dir = threat.x > raft.x ? -1 : 1;
        else dir = (w * 0.5 - raft.x) * 0.01;
      }
      raft.vx += dir * 0.55 * k;
      raft.vx *= 0.86;
      raft.x += raft.vx * k;
      const leftBank = w * 0.18;
      const rightBank = w * 0.82;
      if (raft.x < leftBank) { raft.x = leftBank; raft.vx = 0; }
      if (raft.x > rightBank) { raft.x = rightBank; raft.vx = 0; }

      const speed = 3.4 * k;
      scroll += speed;
      distance += speed;
      spawnAcc += speed;
      if (spawnAcc > 150) {
        spawnAcc = 0;
        spawn();
        if (Math.random() < 0.45) spawn();
      }
      if (invuln > 0) invuln -= k;

      for (let i = hazards.length - 1; i >= 0; i--) {
        const hz = hazards[i];
        hz.y += speed * (hz.kind === "ice" ? 0.85 : 1);
        hz.spin += 0.04;
        if (hz.kind === "whirl") {
          const dx = raft.x - hz.x;
          const dy = raft.y - hz.y;
          const d = Math.hypot(dx, dy);
          if (d < 90 && d > 1) raft.x -= (dx / d) * 0.7 * k;
        }
        if (invuln <= 0 && circleHit(raft.x, raft.y, 16, hz.x, hz.y, hz.r * 0.72)) {
          hits += 1;
          invuln = 40;
          raft.vx += (raft.x < hz.x ? -3 : 3);
          if (window.MAINE_SFX) window.MAINE_SFX.alert();
          if (opts.onHit) opts.onHit(hz.kind, hits);
        }
        if (hz.y > h + 50) hazards.splice(i, 1);
      }

      if (opts.onUpdate) opts.onUpdate({
        progress: Math.min(1, distance / goal),
        hits: hits,
        distance: distance
      });
      if (distance >= goal) finish(false);
    }

    function drawHazard(hz) {
      ctx.save();
      ctx.translate(hz.x, hz.y);
      if (hz.kind === "rock") {
        ctx.fillStyle = "#4d5558";
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.r, hz.r * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#d7e6ef";
        ctx.beginPath();
        ctx.ellipse(-4, -6, hz.r * 0.45, hz.r * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (hz.kind === "ice") {
        ctx.fillStyle = "#e7f4fb";
        ctx.strokeStyle = "#8eb6cc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-hz.r, 4);
        ctx.lineTo(-hz.r * 0.3, -hz.r * 0.7);
        ctx.lineTo(hz.r * 0.8, -hz.r * 0.3);
        ctx.lineTo(hz.r * 0.5, hz.r * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (hz.kind === "wreck") {
        ctx.fillStyle = "#5a3a28";
        ctx.fillRect(-hz.r, -10, hz.r * 2, 20);
        ctx.fillStyle = "#3a281c";
        ctx.fillRect(-hz.r * 0.4, -16, hz.r * 0.8, 8);
      } else {
        ctx.strokeStyle = "rgba(210, 236, 245, 0.85)";
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 10 + i * 8, hz.spin + i, hz.spin + i + 4.2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawRaft() {
      ctx.save();
      ctx.translate(raft.x, raft.y);
      ctx.rotate(raft.vx * 0.04);
      if (invuln > 0 && Math.floor(invuln / 4) % 2 === 0) ctx.globalAlpha = 0.55;
      ctx.fillStyle = "#8a5a32";
      ctx.fillRect(-22, -34, 44, 68);
      ctx.strokeStyle = "#f0d7a2";
      ctx.lineWidth = 3;
      ctx.strokeRect(-22, -34, 44, 68);
      ctx.strokeStyle = "#3a2616";
      ctx.lineWidth = 2;
      for (let y = -20; y <= 20; y += 10) {
        ctx.beginPath();
        ctx.moveTo(-16, y);
        ctx.lineTo(16, y);
        ctx.stroke();
      }
      ctx.fillStyle = "#c4a574";
      ctx.fillRect(-6, -6, 12, 14);
      ctx.restore();
    }

    function draw() {
      ctx.fillStyle = "#1c3c4c";
      ctx.fillRect(0, 0, w, h);
      if (ready(bg)) {
        const scale = w / bg.naturalWidth;
        const dh = bg.naturalHeight * scale;
        let y = (scroll % dh) - dh;
        while (y < h) {
          ctx.drawImage(bg, 0, y, w, dh);
          y += dh;
        }
      }
      hazards.forEach(drawHazard);
      drawRaft();
      ctx.fillStyle = "rgba(12, 18, 22, 0.62)";
      ctx.fillRect(10, 10, 180, 16);
      ctx.fillStyle = "#f0c36a";
      ctx.fillRect(10, 10, 180 * Math.min(1, distance / goal), 16);
      ctx.strokeStyle = "#efe4c8";
      ctx.strokeRect(10, 10, 180, 16);
    }

    function loop(now) {
      if (!running) return;
      const dt = Math.min(40, now - last);
      last = now;
      step(dt);
      draw();
      if (running) raf = requestAnimationFrame(loop);
    }

    function finish() {
      if (!running) return;
      running = false;
      finished = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      if (opts.onDone) opts.onDone({ hits: hits, clean: hits === 0 });
    }

    raf = requestAnimationFrame(loop);
    return {
      stop: finish,
      debug: function () { return { hits: hits, distance: distance, running: running, x: raft.x }; }
    };
  }

  return { createWalkHunt: createWalkHunt, createRapids: createRapids, img: img, ready: ready, drawCover: drawCover };
})();
