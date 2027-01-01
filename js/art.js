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
    ["map-east-v5.png", "map-us-v5.png", "travel-desert-v5.png", "travel-plains-v5.png", "travel-south-v4.png", "travel-mid-v4.png", "title.png", "travel-sky.png", "travel-pines.png", "spr-rig.png", "spr-compass.png", "spr-goose.png"].forEach(img);
  }

  function drawRigSprite(ctx, x, y, tick, moving, hasFuel, snowing, region) {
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
      if (moving && hasFuel) {
        // Spinning wheel rim glints + regional tire spray (snow / mud / dust)
        const spin = Math.floor(tick / 3) % 4;
        ctx.fillStyle = spin % 2 === 0 ? "rgba(230,220,190,0.55)" : "rgba(40,36,30,0.65)";
        ctx.fillRect(-20 + (spin % 2), 9, 4, 3);
        ctx.fillRect(14 - (spin % 2), 11, 4, 3);
        ctx.fillStyle = snowing ? "rgba(235,244,250,0.75)" : "rgba(148,128,96,0.55)";
        for (let k = 0; k < 4; k++) {
          const sp = (tick * 1.6 + k * 7) % 22;
          ctx.fillRect(-30 - sp, 12 - (sp * 0.35) + (k % 2) * 3, 3, 2);
        }
      }
    } else {
      ctx.fillStyle = "#5a4632";
      ctx.fillRect(-34, -18, 68, 22);
      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.arc(-18, 8, 9, 0, Math.PI * 2);
      ctx.arc(18, 8, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Warm headlight cone in snow or rolling dusk
    if (moving || snowing) {
      const grad = ctx.createLinearGradient(28, -4, 108, 12);
      grad.addColorStop(0, snowing ? "rgba(255,244,196,0.34)" : "rgba(255,238,180,0.18)");
      grad.addColorStop(1, "rgba(255,244,196,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(28, -8); ctx.lineTo(108, -22); ctx.lineTo(108, 22); ctx.lineTo(28, 2);
      ctx.closePath(); ctx.fill();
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
      // Regional highway backdrop; mirrored tiles avoid visible seams.
      const scroll = state.traveling ? tick * 2.1 : state.miles * 4;
      const lon = typeof state.currentLon === "number" ? state.currentLon : (curLm.lon || -80);
      const region = window.MAINE_DATA.region(lat, lon);
      const bgMap = { desert: "travel-desert-v5.png", plains: "travel-plains-v5.png", south: "travel-south-v4.png", mid: "travel-mid-v4.png", north: "travel-pines.png" };
      const skyMap = { desert: "#c99764", plains: "#93adc2", south: "#5a9eb5", mid: "#9b9584", north: "#8fa8b5" };
      const backdrop = img(bgMap[region] || "travel-pines.png");
      ctx.fillStyle = skyMap[region] || "#8fa8b5";
      ctx.fillRect(0, 0, w, h * 0.7);
      if (ready(backdrop)) {
        const ph = Math.round(h * (region === "north" ? 0.62 : 0.72));
        const pw = Math.round(ph * (backdrop.naturalWidth / backdrop.naturalHeight));
        const distance = scroll * 0.45;
        const first = Math.floor(distance / pw);
        const offset = -(distance % pw);
        for (let n = -1; offset + n * pw < w; n++) {
          const x = Math.floor(offset + n * pw);
          if (region !== "north" && ((first + n) % 2 !== 0)) {
            ctx.save();
            ctx.translate(x + pw + 1, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(backdrop, 0, 0, pw + 1, ph);
            ctx.restore();
          } else {
            ctx.drawImage(backdrop, x, 0, pw + 1, ph);
          }
        }
      }

      // Ground & Highway
      const snowyGround = lat >= 43 || (weather.snow > 0);
      const groundMap = { desert: "#b48252", plains: "#9e8f57", south: "#788747", mid: "#79694b", north: "#cfdbe0" };
      ctx.fillStyle = snowyGround ? "#cfdbe0" : (groundMap[region] || "#79694b");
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
      drawRigSprite(ctx, w * 0.34, roadY + roadH * 0.42, tick, state.traveling, state.supplies.fuel > 0, weather.snow > 0, region);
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
    ctx.fillText("MILE " + Math.round(state.miles) + " / " + (state.routeTotalMiles || window.MAINE_DATA.TOTAL_MILES), w - 125, h - 10);
  }

  // Intermediate points follow the approximate I-95, US-1 and inland corridors.
  const MAP_VIA = {
    "miami->jacksonville": [[-80.27,26.93],[-80.40,27.64],[-80.76,28.50],[-81.06,29.28],[-81.38,29.90]],
    "jacksonville->savannah": [[-81.66,30.75],[-81.52,31.18],[-81.35,31.66]],
    "savannah->charleston": [[-80.68,32.46]],
    "savannah->peedee": [[-80.75,32.65],[-80.02,33.23]],
    "charleston->richmond": [[-79.76,33.84],[-79.76,34.20],[-79.05,34.96],[-78.56,35.48],[-77.80,35.94],[-77.40,36.73]],
    "peedee->richmond": [[-79.05,34.96],[-78.56,35.48],[-77.80,35.94],[-77.40,36.73]],
    "richmond->dc": [[-77.46,38.30],[-77.31,38.75]],
    "dc->susquehanna": [[-76.62,39.29]],
    "susquehanna->philly": [[-75.55,39.75]],
    "philly->nyc": [[-74.76,40.30],[-74.40,40.50],[-74.17,40.74]],
    "philly->newburgh": [[-75.40,40.50],[-74.90,40.95],[-74.35,41.25]],
    "nyc->newhaven": [[-73.54,41.03],[-73.19,41.18]],
    "newburgh->newhaven": [[-73.65,41.45],[-73.30,41.35]],
    "newhaven->boston": [[-72.10,41.45],[-71.83,41.58],[-71.41,41.82],[-71.16,42.08]],
    "kittery->portland": [[-70.65,43.49]],
    "augusta->bangor": [[-69.63,44.55]],
    "portland->rockland": [[-69.96,43.91],[-69.58,43.95]],
    "rockland->bangor": [[-69.11,44.43]],
    "houlton->presque_isle": [[-67.84,46.35]],
    "presque_isle->fort_kent": [[-68.33,46.91]]
  };
  const MAP_FORK_EDGES = ["savannah","charleston","peedee","philly","nyc","newburgh","portland","augusta","rockland"];

  function projectMap(lon, lat) {
    const W = 448, H = 400;
    const k = Math.cos(36.5 * Math.PI / 180);
    const scale = (H - 12) / (47.9 - 24.5);
    return { x: ((lon + 77) * k * scale + W * 0.5) / W, y: ((47.9 - lat) * scale + 6) / H };
  }

  function renderEastCoastMap(canvas, state) {
    if (!canvas || !state) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const useUS = !!(state.routeId && state.routeId !== "miami");
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#224454";
    ctx.fillRect(0, 0, w, h);
    const base = img(useUS ? "map-us-v5.png" : "map-east-v5.png");
    if (ready(base)) {
      ctx.drawImage(base, 0, 0, w, h);
    } else {
      base.addEventListener("load", function () {
        if (document.body.contains(canvas)) renderEastCoastMap(canvas, state);
      }, { once: true });
    }

    const allLms = window.MAINE_DATA.LANDMARKS;
    const byId = {};
    allLms.forEach(function (l) { byId[l.id] = l; });

    // Filter to ONLY landmarks reachable on the active route!
    const rtObj = (window.MAINE_DATA.ROUTES && state.routeId && window.MAINE_DATA.ROUTES[state.routeId]) || { startId: "miami" };
    const activeSet = {};
    const q = [rtObj.startId || "miami"];
    while (q.length) {
      const cid = q.shift();
      if (activeSet[cid] || !byId[cid]) continue;
      activeSet[cid] = true;
      const cl = byId[cid];
      if (cl.nextId) q.push(cl.nextId);
      if (cl.fork && cl.fork.options) cl.fork.options.forEach(function (o) { q.push(o.nextId); });
    }
    const lms = allLms.filter(function (l) { return activeSet[l.id]; });
    function pt(lm) {
      if (!useUS) return { x: lm.mapX * w, y: lm.mapY * h };
      // All stops, including shared eastern stops, use the same US projection.
      const k=Math.cos(38*Math.PI/180), W=640, H=360;
      const scale=Math.min((W-16)/((-66+126.5)*k),(H-16)/(50.2-24));
      const cx=(-126.5-66)*0.5*k, cy=(24+50.2)*0.5;
      return {x:(((lm.lon*k-cx)*scale+W/2)/W)*w,
              y:(((cy-lm.lat)*scale+H/2)/H)*h};
    }

    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    if (!useUS) {
      ctx.font = "bold 11px sans-serif";
      ctx.fillStyle = "rgba(43, 51, 33, 0.72)";
      Object.keys(window.MAINE_DATA.MAP_STATES).forEach(function (ab) {
        const p = window.MAINE_DATA.MAP_STATES[ab];
        ctx.fillText(ab, p[0] * w, p[1] * h);
      });
      const canada = projectMap(-74.5,47.3);
      ctx.fillStyle = "#e0dcc6";
      ctx.fillText("CANADA", canada.x*w, canada.y*h);
      ctx.font = "italic 19px Georgia, serif";
      ctx.fillStyle = "rgba(220, 229, 218, 0.72)";
      ctx.fillText("ATLANTIC OCEAN", w*0.73, h*0.77);
    } else {
      ctx.font = "italic 16px Georgia, serif";
      ctx.fillStyle = "rgba(220, 229, 218, 0.65)";
      ctx.fillText("PACIFIC", w * 0.08, h * 0.76);
      ctx.fillText("GULF OF MEXICO", w * 0.57, h * 0.88);
      ctx.fillText("ATLANTIC", w * 0.90, h * 0.68);
    }

    function route(from, to) {
      const pts = [pt(from)];
      if (!useUS) {
        (MAP_VIA[from.id + "->" + to.id] || []).forEach(function (v) {
          const p = projectMap(v[0], v[1]);
          pts.push({ x: p.x*w, y: p.y*h });
        });
      }
      pts.push(pt(to));
      return pts;
    }
    function partial(pts, frac) {
      let total = 0;
      for (let i=1;i<pts.length;i++) total += Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
      let remain = total*frac;
      const out = [pts[0]];
      for (let i=1;i<pts.length;i++) {
        const a=pts[i-1], b=pts[i];
        const len=Math.hypot(b.x-a.x,b.y-a.y);
        if (remain >= len) { out.push(b); remain -= len; }
        else {
          const t=len ? remain/len : 0;
          out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
          return out;
        }
      }
      return out;
    }
    function stroke(pts,color,width,dash) {
      if (pts.length<2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x,pts[0].y);
      for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i].x,pts[i].y);
      ctx.strokeStyle=color; ctx.lineWidth=width;
      ctx.setLineDash(dash || []);
      ctx.lineJoin="round"; ctx.lineCap="round";
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const visited=state.visitedIds || ["miami"];
    const edges=[];
    lms.forEach(function(lm) {
      const targets=lm.fork ? lm.fork.options.map(function(o){return o.nextId;}) : (lm.nextId ? [lm.nextId] : []);
      targets.forEach(function(tid){
        const t=byId[tid];
        if(!t) return;
        edges.push({from:lm,to:t,pts:route(lm,t),fork:MAP_FORK_EDGES.indexOf(lm.id)!==-1,
          done:visited.indexOf(lm.id)!==-1 && visited.indexOf(t.id)!==-1});
      });
    });
    edges.forEach(function(e){
      if(e.done) return;
      if(e.fork) {
        stroke(e.pts,"rgba(30,40,30,0.65)",3.5,[6,5]);
        stroke(e.pts,"#e8c7f2",2.2,[6,5]);
      } else {
        stroke(e.pts,"#302f24",3.8);
        stroke(e.pts,"#f0e6c5",2.1);
      }
    });
    edges.forEach(function(e){
      if(!e.done) return;
      stroke(e.pts,"#30291b",5.5);
      stroke(e.pts,"#ffbd43",3.3,e.fork ? [9,3] : []);
    });

    const cur=byId[state.currentLandmarkId] || lms[0];
    let current=pt(cur);
    if(!state.atLandmark && state.nextLandmarkId && byId[state.nextLandmarkId]) {
      const frac=Math.max(0,Math.min(1,(state.legTraveled || 0)/Math.max(1,state.legTotalMiles || 50)));
      const done=partial(route(cur,byId[state.nextLandmarkId]),frac);
      stroke(done,"#30291b",5.5);
      stroke(done,"#ffbd43",3.3);
      current=done[done.length-1];
    }

    // Blue river marks at every crossing, including fork towns with rivers.
    lms.forEach(function(lm){
      const p=pt(lm);
      if(lm.river) {
        ctx.strokeStyle="#e5f3f5"; ctx.lineWidth=6;
        ctx.beginPath();
        ctx.moveTo(p.x-7,p.y+1); ctx.lineTo(p.x-3,p.y-2); ctx.lineTo(p.x+2,p.y+1); ctx.lineTo(p.x+7,p.y-2);
        ctx.stroke();
        ctx.strokeStyle="#168de0"; ctx.lineWidth=3.5; ctx.stroke();
        ctx.fillStyle="#168de0"; ctx.strokeStyle="#102e43"; ctx.lineWidth=1.2;
        ctx.beginPath(); ctx.arc(p.x,p.y,3.8,0,Math.PI*2); ctx.fill(); ctx.stroke();
      } else {
        const special=lm.type==="fork" || lm.type==="finish" || lm.type==="start";
        const r=special ? 4.5 : 3.2;
        ctx.fillStyle=visited.indexOf(lm.id)!==-1 ? "#ffbd43" : "#fff1ce";
        ctx.strokeStyle="#211d14"; ctx.lineWidth=1.4;
        ctx.beginPath();
        if(special) {
          ctx.moveTo(p.x,p.y-r);ctx.lineTo(p.x+r,p.y);ctx.lineTo(p.x,p.y+r);ctx.lineTo(p.x-r,p.y);ctx.closePath();
        } else ctx.arc(p.x,p.y,r,0,Math.PI*2);
        ctx.fill();ctx.stroke();
      }
    });

    // Place labels without covering other labels or landmarks.
    const occupied=[{x:w-76,y:h-76,w:64,h:64}];
    const rect=canvas.getBoundingClientRect();
    const phone=window.innerHeight<=480 || window.innerWidth<=960;
    const pxRatio=rect.height>0 ? h/rect.height : 1;
    const markerBoxes=lms.map(function(lm){const p=pt(lm);return {x:p.x-8,y:p.y-6,w:16,h:12};});
    markerBoxes.push({x:current.x-13,y:current.y-13,w:26,h:26});
    function overlap(a,b) {
      return a.x<b.x+b.w+2 && a.x+a.w+2>b.x && a.y<b.y+b.h+2 && a.y+a.h+2>b.y;
    }
    const priority=function(lm){
      if(lm.id===cur.id)return 100;
      if(lm.id===state.nextLandmarkId)return 90;
      if(lm.id==="fort_kent" || lm.id===rtObj.startId)return 80;
      if(lm.type==="fork" || lm.river || lm.store)return 20;
      return 10;
    };
    const ordered=lms.slice().reverse().filter(function(lm){
      if(lm.state==="ME")return lm.id==="fort_kent";
      if(phone && priority(lm)<20) {
        // Keep minor stops on shorter routes; skip minor labels only if crowded later.
        return true;
      }
      return true;
    }).sort(function(a,b){return priority(b)-priority(a);});
    ctx.textAlign="left";
    ordered.forEach(function(lm){
      const p=pt(lm);
      const active=lm.id===cur.id;
      const major=active || lm.id===state.nextLandmarkId || lm.id==="fort_kent" || lm.id===rtObj.startId;
      const fs=phone ? Math.round(Math.max(15,(major?12:11)*pxRatio)) : (major?17:15);
      ctx.font=(major ? "bold " : "")+fs+"px sans-serif";
      const text=lm.id==="fort_kent" ? "Fort Kent, ME" : lm.shortName;
      const tw=ctx.measureText(text).width;
      let best=null;
      [0,14,28,44,62,82,104,132,164].forEach(function(extra){
        [[1,0],[-1,0],[1,-1],[1,1],[-1,-1],[-1,1],[0,-1],[0,1]].forEach(function(dir,idx){
          const dx=dir[0],dy=dir[1];
          let x, y=p.y-fs/2+dy*(fs+extra);
          if(dx===1) x=p.x+10+extra;
          else if(dx===-1) x=p.x-10-extra-tw;
          else x=p.x-tw/2;
          if(dx!==0 && dy!==0) x=dx>0 ? p.x+12+extra*0.65 : p.x-12-extra*0.65-tw;
          const box={x:x-2,y:y-1,w:tw+4,h:fs+2};
          if(box.x<3 || box.y<3 || box.x+box.w>w-3 || box.y+box.h>h-3) return;
          let score=extra*1.2+idx*0.7+(dy!==0 ? 4:0);
          occupied.forEach(function(o){if(overlap(box,o)) score+=1000;});
          markerBoxes.forEach(function(o){if(overlap(box,o)) score+=300;});
          if(!best || score<best.score) best={x:x,y:y,box:box,score:score,extra:extra};
        });
      });
      if(!best)return;
      if(phone && !major && best.score>=900)return;
      occupied.push(best.box);
      if(best.extra>0) {
        const lx=Math.max(best.box.x,Math.min(p.x,best.box.x+best.box.w));
        const ly=Math.max(best.box.y,Math.min(p.y,best.box.y+best.box.h));
        stroke([p,{x:lx,y:ly}],"rgba(235,230,207,0.72)",1);
      }
      ctx.lineWidth=Math.max(4,fs*.25);ctx.lineJoin="round";ctx.strokeStyle="rgba(22,32,28,0.92)";
      ctx.strokeText(text,best.x,best.y+fs/2);
      ctx.fillStyle=active ? "#ffe080" : "#fff7df";
      ctx.fillText(text,best.x,best.y+fs/2);
    });

    // Current position marker.
    ctx.beginPath();ctx.arc(current.x,current.y,9,0,Math.PI*2);
    ctx.fillStyle="#fff6dc";ctx.fill();
    ctx.strokeStyle="#211b12";ctx.lineWidth=2;ctx.stroke();
    ctx.beginPath();ctx.arc(current.x,current.y,5.5,0,Math.PI*2);
    ctx.fillStyle="#d53d2e";ctx.fill();

    const comp=img("spr-compass.png");
    if(ready(comp)) ctx.drawImage(comp,w-72,h-72,56,56);
    ctx.restore();
  }

  function renderMaineMap(canvas, state) {
    if(!canvas || !state)return;
    const initialRect=canvas.getBoundingClientRect();
    if(initialRect.width>0 && initialRect.height>0) {
      canvas.height=520;
      canvas.width=Math.round(520*initialRect.width/initialRect.height);
    }
    const ctx=canvas.getContext("2d"), w=canvas.width,h=canvas.height;
    const base=img("map-east-v5.png");
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.fillStyle="#203e48";ctx.fillRect(0,0,w,h);
    const top=38;
    const rect=canvas.getBoundingClientRect();
    const ratio=rect.height>0?h/rect.height:1;
    const phone=window.innerHeight<=480 || window.innerWidth<=960;
    // Geographic crop on the left; aligned labels with leader lines on the right.
    const gw=w*.36;
    const west=projectMap(-71.55,47.65), east=projectMap(-66.95,42.85);
    const sx=west.x,sy=west.y,sw=east.x-west.x,sh=east.y-west.y;
    if(ready(base)) {
      ctx.drawImage(base,sx*base.naturalWidth,sy*base.naturalHeight,sw*base.naturalWidth,sh*base.naturalHeight,0,top,gw,h-top);
    } else {
      base.addEventListener("load",function(){if(document.body.contains(canvas))renderMaineMap(canvas,state);},{once:true});
    }
    ctx.fillStyle="rgba(25,40,43,.64)";ctx.fillRect(gw,top,w-gw,h-top);
    ctx.fillStyle="#5b3d26";ctx.fillRect(0,0,w,top);
    const titleFs=phone?Math.max(20,12*ratio):23;
    ctx.textBaseline="middle";ctx.textAlign="left";
    ctx.font="bold "+titleFs+"px sans-serif";ctx.fillStyle="#f6e7c6";
    ctx.fillText("MAINE DETAIL",12,top/2);

    const lmById={};
    window.MAINE_DATA.LANDMARKS.forEach(function(l){lmById[l.id]=l;});
    const maine=window.MAINE_DATA.LANDMARKS.filter(function(l){return l.state==="ME";}).sort(function(a,b){return b.lat-a.lat;});
    function mp(l){
      const p=projectMap(l.lon,l.lat);
      return {x:12+(p.x-sx)/sw*(gw-24),y:top+16+(p.y-sy)/sh*(h-top-32)};
    }
    const visited=state.visitedIds||[];
    ctx.save();ctx.beginPath();ctx.rect(0,top,gw,h-top);ctx.clip();
    maine.forEach(function(l){
      const targets=l.fork?l.fork.options.map(function(o){return o.nextId;}):(l.nextId?[l.nextId]:[]);
      targets.forEach(function(id){
        const t=lmById[id];if(!t || t.state!=="ME")return;
        const a=mp(l),b=mp(t);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
        ctx.lineWidth=6;ctx.strokeStyle="#30291b";ctx.stroke();
        ctx.lineWidth=3;ctx.strokeStyle=visited.indexOf(l.id)>=0&&visited.indexOf(id)>=0?"#ffbd43":"#f0e6c5";ctx.stroke();
      });
    });
    ctx.restore();

    const rowH=(h-top-28)/maine.length;
    maine.forEach(function(l,i){
      const p=mp(l), y=top+6+rowH*(i+.5);
      const active=l.id===state.currentLandmarkId, next=l.id===state.nextLandmarkId;
      const major=active||next||l.id==="fort_kent"||l.id==="portland";
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(gw-4,y);ctx.lineTo(gw+12,y);
      ctx.strokeStyle=active?"#ffe080":"rgba(245,235,205,.9)";ctx.lineWidth=active?2.5:1.5;ctx.stroke();
      ctx.beginPath();ctx.arc(p.x,p.y,active?7:4.5,0,Math.PI*2);
      ctx.fillStyle=active?"#d53d2e":(visited.indexOf(l.id)>=0?"#ffbd43":(l.river?"#168de0":"#fff1ce"));
      ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle="#211d14";ctx.stroke();
      let fs=phone?Math.max(20,(major?12.5:11.5)*ratio):(major?23:21);
      fs=Math.min(fs,rowH-4);
      const text=l.shortName.replace(/ ME$/, "");
      ctx.font=(major?"bold ":"")+fs+"px sans-serif";
      const avail=w-gw-24, measured=ctx.measureText(text).width;
      if(measured>avail){fs*=avail/measured;ctx.font=(major?"bold ":"")+fs+"px sans-serif";}
      ctx.fillStyle=active?"#ffe080":"#fff7df";
      ctx.fillText(text,gw+16,y);
    });
    ctx.restore();
  }

  return {
    injectIcons,
    renderTitleScene,
    renderTravelScene,
    renderEastCoastMap,
    renderMaineMap
  };
})();
