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


  // Accurate regional wildlife — NO moose in Florida or Mid-Atlantic!
  function getHuntSpecies(lat, lon) {
    const reg = window.MAINE_DATA && window.MAINE_DATA.region ? window.MAINE_DATA.region(lat, lon) : (lat < 36 ? "south" : (lat < 43 ? "mid" : "north"));
    if (reg === "desert") {
      return [
        { id: "javelina",   name: "Javelina",     meat: 46, speed: 1.65, size: 22, hp: 1, strip: "spr-hog-run.png",       frames: 6, scale: 0.92 },
        { id: "deer",       name: "Mule Deer",    meat: 64, speed: 1.95, size: 24, hp: 1, strip: "spr-deer-run.png",      frames: 6, scale: 0.98 },
        { id: "jackrabbit", name: "Jackrabbit",   meat: 14, speed: 2.55, size: 15, hp: 1, strip: "spr-rabbit-run.png",    frames: 6, scale: 0.70 },
        { id: "coyote",     name: "Coyote",       meat: 24, speed: 2.25, size: 18, hp: 1, strip: "spr-fox-run.png",       frames: 6, scale: 0.85 }
      ];
    }
    if (reg === "plains") {
      return [
        { id: "bison",      name: "Plains Bison", meat: 105, speed: 1.15, size: 30, hp: 2, strip: "spr-bison-run.png",     frames: 6, scale: 1.18 },
        { id: "elk",        name: "Bull Elk",     meat: 88,  speed: 1.50, size: 28, hp: 2, strip: "spr-elk-run.png",       frames: 6, scale: 1.12 },
        { id: "pronghorn",  name: "Pronghorn",    meat: 58,  speed: 2.35, size: 23, hp: 1, strip: "spr-pronghorn-run.png", frames: 6, scale: 0.98 },
        { id: "turkey",     name: "Prairie Hen",  meat: 22,  speed: 1.95, size: 16, hp: 1, strip: "spr-turkey-run.png",    frames: 6, scale: 0.78 }
      ];
    }
    if (reg === "south") {
      return [
        { id: "gator",  name: "Alligator",      meat: 55, speed: 1.15, size: 26, hp: 2, strip: "spr-gator-run.png",   frames: 6, scale: 1.06 },
        { id: "hog",    name: "Feral Hog",      meat: 52, speed: 1.55, size: 22, hp: 1, strip: "spr-hog-run.png",     frames: 6, scale: 0.95 },
        { id: "deer",   name: "Whitetail Deer", meat: 60, speed: 1.95, size: 24, hp: 1, strip: "spr-deer-run.png",    frames: 6, scale: 0.98 },
        { id: "turkey", name: "Wild Turkey",    meat: 24, speed: 1.85, size: 17, hp: 1, strip: "spr-turkey-run.png",  frames: 6, scale: 0.80 }
      ];
    }
    if (reg === "mid") {
      return [
        { id: "deer",   name: "Whitetail Deer",    meat: 62, speed: 1.90, size: 24, hp: 1, strip: "spr-deer-run.png",   frames: 6, scale: 0.98 },
        { id: "turkey", name: "Wild Turkey",       meat: 26, speed: 1.85, size: 17, hp: 1, strip: "spr-turkey-run.png", frames: 6, scale: 0.80 },
        { id: "rabbit", name: "Cottontail Rabbit", meat: 14, speed: 2.35, size: 14, hp: 1, strip: "spr-rabbit-run.png", frames: 6, scale: 0.68 },
        { id: "fox",    name: "Red Fox",           meat: 20, speed: 2.25, size: 18, hp: 1, strip: "spr-fox-run.png",    frames: 6, scale: 0.86 }
      ];
    }
    return [
      { id: "moose",  name: "Bull Moose",     meat: 98, speed: 1.20, size: 28, hp: 2, strip: "spr-moose-run.png",  frames: 6, scale: 0.96 },
      { id: "bear",   name: "Black Bear",     meat: 78, speed: 1.40, size: 25, hp: 2, strip: "spr-bear-run.png",   frames: 6, scale: 0.92 },
      { id: "deer",   name: "Whitetail Deer", meat: 60, speed: 1.85, size: 23, hp: 1, strip: "spr-deer-run.png",   frames: 6, scale: 0.96 },
      { id: "hare",   name: "Snowshoe Hare",  meat: 16, speed: 2.35, size: 14, hp: 1, strip: "spr-hare-run.png", frames: 6, scale: 0.68 }
    ];
  }

  function drawAnimatedSpecies(ctx, sp, w, h, phase) {
    const stride = Math.sin(phase * 0.28);
    if (sp.id === "bison") {
      // Heavy humped plains bison
      ctx.fillStyle = "#4a3324";
      ctx.fillRect(-w * 0.44, -h * 0.72, w * 0.84, h * 0.44);
      ctx.fillStyle = "#362317";
      ctx.beginPath(); ctx.arc(w * 0.10, -h * 0.68, w * 0.26, Math.PI, 0); ctx.fill(); // shoulder hump
      ctx.fillRect(w * 0.26, -h * 0.66, w * 0.24, h * 0.34); // shaggy head
      ctx.fillStyle = "#dfd7c4"; ctx.fillRect(w * 0.36, -h * 0.74, 4, 8); // horn
      ctx.fillStyle = "#2b1c12";
      ctx.fillRect(-w * 0.34 + stride * 3, -h * 0.28, 6, h * 0.28);
      ctx.fillRect(w * 0.14 - stride * 3, -h * 0.28, 6, h * 0.28);
      return;
    }
    if (sp.id === "pronghorn") {
      // Swift tan pronghorn with white rump & horns
      ctx.fillStyle = "#b88248";
      ctx.fillRect(-w * 0.38, -h * 0.60, w * 0.68, h * 0.28);
      ctx.fillStyle = "#f2ede2"; ctx.fillRect(-w * 0.42, -h * 0.56, w * 0.16, h * 0.20); // white rump
      ctx.fillStyle = "#b88248"; ctx.fillRect(w * 0.20, -h * 0.88, w * 0.13, h * 0.34); // neck
      ctx.fillRect(w * 0.22, -h * 0.92, w * 0.20, h * 0.14); // head
      ctx.fillStyle = "#2c221a"; ctx.fillRect(w * 0.28, -h * 1.04, 3, 10); // curved prong horn
      ctx.fillStyle = "#7a542e";
      ctx.fillRect(-w * 0.30 + stride * 5, -h * 0.32, 3, h * 0.32);
      ctx.fillRect(w * 0.16 - stride * 5, -h * 0.32, 3, h * 0.32);
      return;
    }
    if (sp.id === "javelina") {
      ctx.fillStyle = "#6b594b";
      ctx.fillRect(-w * 0.36, -h * 0.54, w * 0.66, h * 0.34);
      ctx.fillStyle = "#c9bca8"; ctx.fillRect(w * 0.04, -h * 0.54, 4, h * 0.30); // collar band
      ctx.fillStyle = "#4d3f35"; ctx.fillRect(w * 0.26, -h * 0.46, w * 0.16, h * 0.18);
      ctx.fillStyle = "#2e251f";
      ctx.fillRect(-w * 0.26 + stride * 4, -h * 0.20, 4, h * 0.20);
      ctx.fillRect(w * 0.12 - stride * 4, -h * 0.20, 4, h * 0.20);
      return;
    }
    if (sp.id === "coyote") {
      ctx.fillStyle = "#9e8560";
      ctx.fillRect(-w * 0.34, -h * 0.46, w * 0.60, h * 0.24);
      ctx.fillRect(-w * 0.56, -h * 0.40 + stride * 2, w * 0.24, h * 0.11); // bushy tail
      ctx.fillRect(w * 0.22, -h * 0.58, w * 0.20, h * 0.18);
      ctx.fillStyle = "#6b573b";
      ctx.fillRect(-w * 0.24 + stride * 4, -h * 0.22, 3, h * 0.22);
      ctx.fillRect(w * 0.14 - stride * 4, -h * 0.22, 3, h * 0.22);
      return;
    }
    if (sp.id === "jackrabbit") {
      const hop = Math.abs(stride) * 5;
      ctx.fillStyle = "#b8a282";
      ctx.fillRect(-w * 0.26, -h * 0.42 - hop, w * 0.50, h * 0.30);
      ctx.fillRect(w * 0.12, -h * 0.80 - hop, 3, h * 0.38); // tall desert ears
      ctx.fillRect(w * 0.19, -h * 0.78 - hop, 3, h * 0.36);
      return;
    }
    if (sp.id === "gator") {
      // Low armored alligator with swaying tail & legs
      ctx.fillStyle = "#3c5432";
      ctx.fillRect(-w * 0.45, -h * 0.34, w * 0.72, h * 0.24);
      ctx.fillStyle = "#2b3d24";
      ctx.fillRect(-w * 0.72, -h * 0.28 + stride * 2, w * 0.30, h * 0.14); // swaying tail
      ctx.fillRect(w * 0.22, -h * 0.32, w * 0.28, h * 0.18); // snout
      ctx.fillStyle = "#d9c26a"; ctx.fillRect(w * 0.26, -h * 0.36, 3, 3); // eye
      ctx.fillStyle = "#263620";
      ctx.fillRect(-w * 0.26 + stride * 3, -h * 0.14, 5, h * 0.14);
      ctx.fillRect(w * 0.08 - stride * 3, -h * 0.14, 5, h * 0.14);
      return;
    }
    if (sp.id === "hog") {
      // Stocky feral hog with trotting legs & tusks
      ctx.fillStyle = "#594538";
      ctx.beginPath(); ctx.ellipse(0, -h * 0.44, w * 0.38, h * 0.25, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3b2c23";
      ctx.fillRect(w * 0.28, -h * 0.50, w * 0.18, h * 0.20); // snout
      ctx.fillStyle = "#efe5c8"; ctx.fillRect(w * 0.42, -h * 0.42, 4, 3); // tusk
      ctx.fillStyle = "#2b1f18";
      ctx.fillRect(-w * 0.22 + stride * 4, -h * 0.24, 4, h * 0.24);
      ctx.fillRect(w * 0.12 - stride * 4, -h * 0.24, 4, h * 0.24);
      return;
    }
    if (sp.id === "deer") {
      // Graceful bounding Whitetail Deer with white tail & antlers
      const hop = Math.abs(stride) * 3;
      ctx.fillStyle = sp.color || "#96693f";
      ctx.beginPath(); ctx.ellipse(-w * 0.04, -h * 0.54 - hop, w * 0.33, h * 0.19, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(w * 0.18, -h * 0.86 - hop, w * 0.14, h * 0.34); // neck
      ctx.fillRect(w * 0.24, -h * 0.90 - hop, w * 0.19, h * 0.15); // head
      ctx.fillStyle = "#efe7d5"; ctx.fillRect(-w * 0.39, -h * 0.62 - hop, 5, 7); // white tail
      ctx.strokeStyle = "#dfd2b4"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(w * 0.28, -h * 0.90 - hop); ctx.lineTo(w * 0.22, -h * 1.05 - hop);
      ctx.moveTo(w * 0.32, -h * 0.90 - hop); ctx.lineTo(w * 0.36, -h * 1.04 - hop); ctx.stroke();
      ctx.strokeStyle = "#4d3420"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-w * 0.20, -h * 0.42 - hop); ctx.lineTo(-w * 0.24 - stride * 7, -hop * 0.2);
      ctx.moveTo(w * 0.14, -h * 0.42 - hop);  ctx.lineTo(w * 0.18 + stride * 7, -hop * 0.2);
      ctx.stroke();
      return;
    }
    if (sp.id === "fox") {
      ctx.fillStyle = "#c25c28";
      ctx.beginPath(); ctx.ellipse(0, -h * 0.42, w * 0.32, h * 0.18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-w * 0.56, -h * 0.46 + stride * 2, w * 0.28, h * 0.14); // bushy tail
      ctx.fillStyle = "#f2ebe0"; ctx.fillRect(-w * 0.60, -h * 0.45 + stride * 2, 5, 5);
      ctx.fillStyle = "#c25c28"; ctx.fillRect(w * 0.22, -h * 0.58, w * 0.18, h * 0.16);
      ctx.fillStyle = "#2b1c14";
      ctx.fillRect(-w * 0.18 + stride * 5, -h * 0.26, 3, h * 0.26);
      ctx.fillRect(w * 0.12 - stride * 5, -h * 0.26, 3, h * 0.26);
      return;
    }
    if (sp.id === "rabbit" || sp.id === "hare") {
      const hop = Math.abs(stride) * 5;
      ctx.fillStyle = sp.color || "#d8d0c0";
      ctx.beginPath(); ctx.ellipse(0, -h * 0.36 - hop, w * 0.30, h * 0.24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.24, -h * 0.56 - hop, h * 0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(w * 0.18, -h * 0.92 - hop, 3, h * 0.36);
      ctx.fillRect(w * 0.26, -h * 0.88 - hop, 3, h * 0.32);
      return;
    }
    // Wild Turkey
    ctx.fillStyle = "#4d3525";
    ctx.beginPath(); ctx.ellipse(0, -h * 0.42, w * 0.32, h * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7a5338";
    ctx.beginPath(); ctx.arc(-w * 0.22, -h * 0.50, h * 0.34, Math.PI * 0.7, Math.PI * 1.9); ctx.fill();
    ctx.fillStyle = "#b83a2d"; ctx.fillRect(w * 0.24, -h * 0.74, 5, h * 0.24);
    ctx.fillStyle = "#332216";
    ctx.fillRect(-3 + stride * 4, -h * 0.20, 2, h * 0.20);
    ctx.fillRect(4 - stride * 4, -h * 0.20, 2, h * 0.20);
  }

  // Classic '92: stationary hunter, wide side-view scene, direct crosshair shooting.
  // Painted transparent cover sprites for both hunting modes.
  const COVER_ART = {
    south:   [["palm",145],["cypress",150],["palmetto",58],["marsh",55]],
    mid:     [["hardwood",150],["stonewall",48],["car",56],["thicket",58]],
    desert:  [["saguaro",132],["boulders",57],["creosote",48],["pillar",112]],
    plains:  [["cottonwood",145],["sagebrush",48],["fence",52],["grass",60]],
    rockies: [["pine",150],["granite",60],["juniper",55],["log",43]],
    north:   [["spruce",150],["boulder",57],["stump",43],["broken",105]]
  };
  function coverRegion(lat, lon) {
    if (typeof lon === "number" && lon >= -122 && lon <= -102) {
      if (lon <= -103.5 && lon >= -121.2 && lat >= 38.2) return "rockies";
      if (lon >= -113 && lon <= -110.3 && lat >= 34.3 && lat <= 36.5) return "rockies";
    }
    return window.MAINE_DATA.region(lat, lon);
  }
  function coverItems(region, layout, w, h) {
    const list=COVER_ART[region] || COVER_ART.north;
    return layout.map(function(l,i){
      const idx=[2,1,0,3,1,0,2,3][i%8];
      const art=list[idx];
      return {x:w*l[0],foot:h*l[1],file:"cover-"+(COVER_ART[region]?region:"north")+"-"+art[0]+".png",height:art[1]};
    });
  }
  const COVER_MASKS={"cover-desert-boulders.png":[48,26,"AADgAwAAAAD4HwAAAAD8PwAAAID9fwAAAMD/fwEAAMD//wMAAMD//wcAAMD//wcAAOD//wcAAOD//w8AAPz//w8AAPz//w8AAP7//38AAP7//38AAP7///8AAP7///8AgP////8BwP////8D4P////8H4P////8H8P////8P/P////8//v////8//////////P////8HAPj//wEA"],"cover-desert-creosote.png":[48,28,"AAAAAAAAAABAAgAAAABgBgAAAGhgFxAAAGjxFwAAAHDxjxwAAHzBj00AAPztr/8AtvD/+38ApOH/238A+On//z8B9vP//wMn/Pf//1cz+Pf//9cbwP////d/QP////8/EP////9/8f3///8P/v///98A+P////8D/P////8Z7P////8/wP////8DgP7///8HwP////8P8P////8f8P////cBAACfAwAA"],"cover-desert-pillar.png":[48,56,"AADwAQAAAAD4BwAAAAD4DwAAAAD4DwAAAAD4DwAAAAD8HwAAAAD+PwAAAAD+fwAAAAD+fwAAAAD+fwAAAAD+fwAAAAD+fwAAAAD//wAAAID//wAAAID//wAAAID//wAAAID//wAAAID//wAAAID//wAAAID//wAAAID//wAAAID//wAAAID//wAAAMD//wQAAMD//wYAAOD//w4AAOD//w8AAOD//w8AAOD//w8AAOD//w8AAOD//w8AAOD//w8AAOD//x8AAOD//x8AAOD//x8AAPj//x8AAPz//z8AAPz//z8AAP7//z8AAP7//z8AAP7//z8AAP7//78AAP7///8BAP7///8BAP7///8BAP////8DgP////8H4P////8H4P////8P+P////8f+P////8//P////9//v//////////////4P////8HAPj//w8A"],"cover-desert-saguaro.png":[48,126,"AADAAQAAAADgBwAAAADwBwAAAADwDwAAAAD4HwAAAAD4HwAAAAD4PwAAAAD8HwAAAAD8PwAAAAD8PwAAAAD8PwAAAAD8PwAAAAD8PwAAAAD8PwAAAAD8PwAAAAD8PwAAAAD8PwAAAAD8PwAAAAD8PwAAAAD+PwAAAAD+PwAAAAD+PwAAAAD+PwAAAAD+PwAAAAD+PwAAAAD+fwAAAAD+fwAAAAD+fwAAAAD+fwAAAAD+fwAAAAD+fwAAAAD+fwAAeAD+fwAAeAD+fwAc/AD8fwAe/gH8fwA//gH8fwA//wP8f4B//wP+P4D//wP+P8D//wP+P8D//wP+P8D//wP+f8B//wP+f8B//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f8D//wP+f+D//wP+f8D//wP+f+D//wP+f+D//wP+f/D//wP+f/B//wP+f/B//wf+f/B//gf+f/h//gf+f/h//g/+f/w//g/+f/w//g/+f/4//h/+//8//h/+//8//H/+//8f/P/+//8f+P////8f+P////8P+P////8H+P////8D+P////8B8P////8A4P///z8AwP///x8AgP///wMAAP//fwAAAPz/fwAAAPz//wAAAOD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD//wAAAAD/fwAAAAD//wAAAAD//wAAAAD//wAAAAD/fwAAAAD/fwAAAAD+fwAAAAD+fwAAAAD+fwAAAAD/fwAAAAD/fwAAAAD+/wAAAAD+fwAA"],"cover-mid-car.png":[48,17,"AAD4/x8AAACi/38AAAAhHuQAAIAg3sQBAMD///8HgP////9//v////9//v////9//v///////v////////////8///////8H/P////8H8P///8AH4EP/AIADQAD+AAAAAAB8AAAA"],"cover-mid-hardwood.png":[48,68,"AAAAAQAAAAAAAQAAAAAABAAAAAAAAgAAAAAAAQAAAAAYAQAAAAAQAQIAAAAQATIAAAAgAQIAAAEkAwEAAAAggwEAAAIwgQAAAAKggQAAAALggQAAAALAkQoAIALAkQEAwMCAwQABAIaAYYAIAMTgQYACABjAYYAAAPiAY8AAAOCAY0AAAMCBM0AOAICBN+ABAACDHzAAAACDHxiABmiHHwwgCIEPTwx+EAGcbw4BIAGYH4cAIAO4n/8AQADwz08B4AHwzwEGGIPx7wAACAbh/wAAMAzBfwAAgJ/Bf0AAAPjBPwQAAPDDHyAAAMDDHxAAAIDnHwwAAADPHwYAAAD+Hz8AAAD8n9MHAAD4/wEAAAD4/wAAAADwfwAAAADwPwAAAADwPwAAAADwHwAAAADgHwAAAADwHwAAAADwHwAAAADwHwAAAADwPwAAAADwPwAAAADwPwAAAADwPwAAAAD4PwAAAAD4fwIAAAD4fwAAAAD+/wEAAAD//wMAAOD//x8AAPj//38AALz//x8AAAD+/wMAAACGJwAA"],"cover-mid-stonewall.png":[48,20,"AHAAAAAAAP8AAAAAAP8BAAAAAP8zPAAAwP8/PwAAwP//fzAAwP///zMA4P////8D4P////8H4P////8P4P////8P8P////8P8P////8f+P////8f/P////8//P////9//v///////P////8f4P3//98DAAALgAMA"],"cover-mid-thicket.png":[48,30,"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAEAAAAIBEkAAAQABKcRAAAABMfRkAgPDofQ8AgDS0/wkAgFi//K8AAJH//48AANj//t8CcNv///8CgOf//98A4O7///8BAP7//38NAP///38F4P7///8D2P////8D4P////8D/P////8H+P////8P/P////9///////8/8P////8PiP////8BALj//z8AAAA4PAAA"],"cover-north-boulder.png":[48,36,"AACAFwAAAADgfwAAAADw/wEAAAD+/wMAAID//wcAAMD//z8AAOD//38AAOD///8AAPj///8BAP7///8DAP////8DAP////8DgP////8DgP////8HgP////8HgP////8HwP////8HwP////8HwP////8PwP////8fwP////8/8P////8/8P////8/8P////8//P////8//P////9//P///////////////f////8/8P////8f+P////8J4P////8DAPz//9cAAP7//wMAAAD93AMAAAABAAAA"],"cover-north-broken.png":[48,68,"AACAAAAAAACAAQAAAACAAAAAAACAAQAAAACAAQAAAACIDQAAAACwBAAAAACwBwAAAADgAwAAAADgAQAAAADAQQAAAACAcwAAAACAPwAAAACQHwAAAADgDwAAAADADwIAAADAAwMAABDB4QEAAPCD9wAAAOCHdQAAAMD/LwAAAID/DwAAAAD/DwAAAOD/DwAAAIDzbwgAAIDxf/wAAAD4H38AAAD83x8AAAD8/x8AAADg/z8AAADg/xsAAAD4/wMAgIP//wQAgOPf/wEAgMPxpwEAoAPwLwAA4B/eT8AAgH/+f/AAAP7v//8AAP///x8AgP///wcAgPP/vwcIADj+H+AnAID/f+N/AOD///t/APz+//8PINj+//8PcID+//8f4P7P/z8H4P///38E4P////8AwP////8AwP///z8AAP////8B+P////8P/v////8//z////8/po/5/3//gIX5/38PgMH5f+4KACD+P9wAAAD+P5wAACD/fwAAAPz//wMAAPz//gMAACD+fAQAAAAQMAAAAAAQAAAA"],"cover-north-spruce.png":[48,83,"AACAAAAAAACAAAAAAACAAQAAAACAAAAAAACAAAAAAADgAwAAAACAAQAAAADABwAAAADwAwAAAADwBwAAAACADwAAAACABwAAAAD+EQAAAAD4HwAAAADwDwAAAADwBwAAAADgDwAAAADy/wAAAID/fwAAAAD/PwAAAAD8DwAAAAD0HwAAAAD+/wAAAAD+fwAAAAD4PwAAACD+vwAAAPD//wMAAPD//w8AAOD//wMAAAD/fwEAAAD+fwAAAAD8HwAAABD//wcAAPD//38AAPD//38AAP7//z8AAP7//w8AAND//wEAAMD//wAAAAD+/wMAAGD//z8AAPD//z8AAPD///8AgP////8AAP///78AwP///78AwP///wMAAO7//w8AAMD///8AAND///8BAPj///8PQPz///8f+P////8f+P////8D8P///y8AgP///18AwO3//38AAOj///8DAP7///8fgP////8/wP////8f+P////8//v////9//v3//z8K+P3//38AIPz///8AAP////8D4P////8f+P////8//v///79///////9/+vr///8/+vj///81IP7/n/8DAP71t/8DAP/1N/8HAO/xD00AAD/5bwABAAH//wAAAAD//wEAAOD/fwIAAADinwAAAAAAFAAA"],"cover-north-stump.png":[48,36,"AAD4MQAAAID+/wAAAOD//wcAAPD//w8AAPj//x8AAPz//x8AAPz//x8AAPz//x8AAPz//x8AAPj//x8AAPz//x8AAPz//x8AAPz//x8AAPz//z8AAPz//38AAPz//z8AAPz//z8AAP7//38AAP7//38AAP////8AAP////8AgP////8BwP////8HwP////8P8P////8f+P////8//P////////////////////8/3P////8PwP////8H4N///38AAMH///8AAODv/+MAAPDnHwAAAACBBwAA"],"cover-plains-cottonwood.png":[48,62,"AACAAwAAAADQAwAAAADwTwEAAID//wEAAJD//wMAAPD//wMAAPD//wMAAOD//xEAAO7//3kAAP7//38AgP7///8AwP7///8AwP///38A8P///38A8P///z8A4P////8H+P///+MP8P//f/kfoP//X/8fAO3///9/gND///8/2P////9//v////8//v////8P/P////8L/////78A/v///78A//////8eeP////9fGP3///9/gN//e///8P////v//P/+/fv//H/t3Pd//H/x7v8f/mfm978P/P3m9w8JeC/H//8A/HCG9/8DaP6P//8DAPy7X/wDAO7zz0sAAI7iZwIAAADgNwAAAADAFwAAAADAHwAAAADADwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADADwAAAADgBwAAAADgDwAAAADgDwAAAADgDwAAAADgDwAAAADgDwAAAAD8fwAAAAD8/wAAAAD8PwAA"],"cover-plains-fence.png":[48,27,"4AAAAAAO4AEAAAAP4AEAAAAP4AEAAAAP/v8PgP9//v///////v//////8AH+/z9/4AEAAAAO4AEAAAAO8A0AAAAf/v///////v///////v//////4AHAHwAf4AEAAAAe4AEAAAAe/v//+P///v///////v///////P//////4AEAAAAf+gEAAIA/+AMAAMA//gsAAMB//gcAAOD/+QMAALAf"],"cover-plains-grass.png":[48,43,"AABAAAAAAABAAAAAAABCAAAAAABiAAAAACBgAAAAACBkAAAAACBkfAAAAECu/AEAAGBS+BEAAERw/BkAAEhluBgAoDgvBBgAINHvVwoAKNHvV5oBEOrvP4cBYP3/34cFQPT//+UARPb//30CqP///38azP3///8BmP////8FsP////cbov////8LpP////8k6f////8T1P////9L5P////8n+P////8X+P////8P5v////8f7P////8X8P////9v5P////8X+P////9f/v////8H+P////8/6P////8H4P////8PwP////8H8P////8PAPz//78AAOL//wEAAAAABgAA"],"cover-plains-sagebrush.png":[48,31,"AACAAAAAAADwAAAAAAD4EwAAAAD8GwAAAAT+PwAAACT+PwAAAL/+HyAAAP/8/3UAgP/8/3wDgP////4DAP////8DAP////8DWv7///8DfP//v/8D/P////8o/f///39+//////8///////+//v///////v//////8P///////P////8///////8f//////8T/v////8//f////8//v////8f/P////8PMP7///8cAH7+/38AAAB8vCEA"],"cover-rockies-granite.png":[48,33,"AAA4AAAAAAD+AQAAAAD/AQAAAAD/DwAAAID/HwAAAMD/HwAAAMD//wEAAMD//wcAAMD//w8AAPz//w8AAP7//x8AAP7//x8AAP///x8AAP////8AAP////8BgP////8BgP////8DwP////8D4P////8D4P////8H8P////8H8P////8P8P////8f+P////8f+P////8f/P////8//v////9//////////P////8f+P////8FwP3//z8AAMD//w8AAAAAHwAA"],"cover-rockies-juniper.png":[48,53,"AACAAAAAAACAAAAAAADAAQAAAACAAAAAAACQBwAAAADwBwAAAADgAwAAAADAAwAAAAD4HwAAAAD4DwAAAADmpwAAAADs9wAAAAD8fwAAABj8fwAAABj8PwAAAHD+nwECAHj5nwEDAPD176ABAODl/+AAAPz3/+ADIOD/f/gAIOD/f/wA4PD/P/8DwOD/f/8B4If//x8AwL///98AwP///38A8P/9/3/kwP///z9tgP///099wP///38fAP////9/AP////9/m/z///8Hv/z///8H/vz///8f+P////8D+Of///8B/v////9/9P////9/8P////8f+P////8/+P////8XAP+///8DgP8///8DwOf//zkOAPD/3w8AAPj+/38AAPzm/+cAACTgPwYAAAD8fwAAAAA+/wEAAAAHBAAA"],"cover-rockies-log.png":[48,26,"AAMAAAAAAAYAAAAAAAYAAAAAABwAAAAA4B0AAAAA/H8AABQA/P8HAB4A+P//AQ4A4P///wcA8v///w8A/v////8D/P////8/+P////////////8//v////8//v////9//P////8fAP7///8/gP////9/4P////9/+A/w//8fAAIA//8/AAAA/P9/AAAAhv9/AAAAAs4fAAAAABwI"],"cover-rockies-pine.png":[48,89,"AAAAAAAAAACAAQAAAACAAQAAAACAAQAAAADAAQAAAACAAQAAAACAAwAAAADAAwAAAADADwAAAACIBwAAAACwAwAAAADwGwAAAADADwAAAADIBwAAAAD8PwAAAADwDwAAAADgAwAAAADGfwAAAAD+fwAAAAD8PwAAAADoAwAAAADAPwAAAID//wEAAAD/fwAAAAD/PwAAAADwDwAAAADwPwAAAAD8fwAAAMD//w8AAPD//w8AAOD//wMAAID//wAAAID9HwAAAAD+/wEAAAD//wEAAND//w8AAP7//38AAPz9/z8AAPD8/wMAADD+fwIAAAD//wMAAMD//wcAAPD//x8AAP7///8AAP////8BAH7/f3wAAAD//wEAAMD//wMAAPD//w8AAPz//38AAP7///8BwP////8PwP////8PgP//f3MCAMD//xMAAOD//xMAAPj//x8AAP////8HgP////8D4P////8f8P////8fgP///08CAPz//w8AAPj//z8AAP7///8BgP////8B8P////8//P////8v8P////8PgP3//z8MAPz///8AAP7///8BgP////8PgP////8f8P///////P////9//v////9P//////8/vPz///0DFP7/7/0DAPPcDzcAgDPAD3IAAEDAD0IAAADgDwAAAADwfwAAAAD+/wEAAAD//wEAAOD4/QQAAAAQEAAA"],"cover-south-cypress.png":[48,92,"AABAAAAAAADQAAAAAADwDgAAAADOAwAAAAD8DwAAAAD4HQAAAED4/wEAANDZvwEAAPDPfwAAAPjPPwAAAPz/GAAAAPD/GAYAAKD/AAYAAID9nK8AAAD9/f8AAAD5//8DAADw//8DAAvQ+T8AAF/Q+X8AQP7Qf0cA8P/HfwYA+P/HfwYA2P/PewYAwP/PawYAwP/fYwYAwP//YwIAwP7/YwIAwPTPQ8oBwPTPQ/oBwHDP//8egHDf//8PgBDH7/9/gADG6///gADC8/8/AADK//8AAADO//8AAADI//8AAB78//0BEH/8/+0B8H/+/+UB/N//7+UB/P/v7+UA///vb8AA9P/v78AA8P/vT8AA8O/vD8AA8P/vT8AAsOf/b8gAsOf/f80AMOP//8cBMMP3//8HAMP3//8DAPPh//8dAPPh7/8fYPvj//8f8Pvn//8//P///39/8P/5/38P8P/5/38PsO/w/38NsO/w/38NsOfw/34MsOfw/z4MIGPwPzwMAGPwHywEAGPwHywAAEP4HywAAGP4HyQAAEP4PwQAAEP4PwQAAEP4fwgAAAH8fwAAAAL8fwAAAAD+fwAAAAD+fwAAAAD+/wAAAAD//wEAAID//wEAAID//wMAAID//wMAAMD//wcAAOD//w8AAOD//w8AAPD//w8AAPT//w8AAPz//x8AAPz//z8AAPz//38AAP///38AAOD//w8AAPD//w8AAADICAAA"],"cover-south-marsh.png":[48,44,"AAAQAAAAAAAQAAAAAAAQEAAAAAAREAAAAAAREAAAAACxEAQAAACzGAQAAAKDGAAAAAaCCSAAACQASTIAAAwCaRIAACwCaRIBYExSCgkAwODRGokAwODiGokIwODmUiAIAKDv0xICIHHtv9YAIHTtn0YkANz+/0ckSPr+/y8QkPL//y8JoPL//68K5Pf//38GkP///38LIP///38HQP///38n2P////8f4P////9P5P////8viP////8X4P////8/qf////8fuP//////4P////8f+v////8v4P////8f8P////8f+P////8f4P////8PwP////8DAPr///8AAMz//xcAAAAgHAAA"],"cover-south-palm.png":[48,106,"AAAACAAAAAAADgAAAAAABwAAAAAADwAAABzAD/wBAP7AD/4BAP/Dj38AAPzjzx8AAPjH5w8AAODP/wcAAOD//wcAAMD//wEAAID//wEAAB//f/wP4D/+f/8//P////9P/v///38A/v//338ADvz//wcAB+D//wcAAYD///8BAPz///8PAP////8fgP////9/4P///z9/8P/3/z948B/////g8J////+B+MP///+B/OH3//4BfOD7//0DfPD7//kDHvj7//cHDvz//8cHDPz934cHBPz8/wcOAPz8vw8OAHz8vw8OAHz8Pw8AAD78Pw8AABy8Ox4AABy8Ow4AABycOwwAAAycOwAAAAycGwAAAACcEwAAAACcAwAAAACIAwAAAACIAwAAAACAAwAAAACAAwAAAACAAwAAAACAAwAAAACAAwAAAACAAwAAAACAAwAAAACAAwAAAACAAwAAAADAAwAAAACAAwAAAACAAwAAAACAAwAAAADAAwAAAADAAwAAAADAAwAAAADAAwAAAADAAwAAAADAAwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADABwAAAADgDwAAAADgDwAAAADgDwAAAADgDwAAAADgDwAAAADgHwAAAADgHwAAAADgHwAAAAD4PwAAAADwPwAAAADgPwAAAAD8fwEAAAD8fwAAAAD8/wAAAAD//wMAAID//wcAAAD+/wAAAAAABAAA"],"cover-south-palmetto.png":[48,42,"AAAIAAAAAAAIAAAAAKAoAAAAAIApKAAAAFBpahUAAGx9ShEAAPB/ywsAAOy/2xYAAPJ//w8AAPx//z8AgP7//wcAgPT//zcAQP3//w8AsMr//38FRP///4cC8P///+0NwH////8H8L/9//wZ/n/+//8D+P////8PNP////8fkP//z/8/QP//9/8PEP7/5/8CwP//438N8P////8y/P//9/8f+P//f/T/+v/3//8f/P////8f+P////8v0Pb///8fiv7///8WoP////8LAP///78RwP////8BgP////8BgP////8AAP7///8BAP3//w8AAHD//wMAAABAAgAA"]};
  const maskCache={};
  function coverRect(c,w,h,walk) {
    const im=img(c.file);
    const depth=Math.max(0,Math.min(1,(c.foot/h-(walk?.48:.54))/(walk?.46:.40)));
    const scale=(.57+depth*.60)*(w/640);
    let dh=c.height*scale;
    const ratio=ready(im)?im.naturalWidth/im.naturalHeight:.8;
    let dw=dh*ratio;
    const maxW=(walk?125:145)*scale;
    if(dw>maxW){dh*=maxW/dw;dw=maxW;}
    return {x:Math.round(c.x-dw/2),y:Math.round(c.foot-dh),w:Math.max(1,Math.round(dw)),h:Math.max(1,Math.round(dh))};
  }
  function drawPaintedCover(ctx,c,w,h,walk) {
    const im=img(c.file);
    if(!ready(im))return;
    const b=coverRect(c,w,h,walk);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle="rgba(15,18,12,.25)";
    ctx.beginPath();ctx.ellipse(c.x,c.foot-1,b.w*.38,Math.max(2,b.w*.055),0,0,Math.PI*2);ctx.fill();
    ctx.drawImage(im,b.x,b.y,b.w,b.h);
    ctx.restore();
  }
  function coverOpaque(c,x,y,w,h,walk) {
    const im=img(c.file);
    if(!ready(im))return false;
    const b=coverRect(c,w,h,walk);
    if(x<b.x||y<b.y||x>=b.x+b.w||y>=b.y+b.h)return false;
    if(!maskCache[c.file]) {
      const src=COVER_MASKS[c.file];
      if(!src)return true;
      const raw=atob(src[2]);
      const data=new Uint8Array(src[0]*src[1]*4);
      for(let i=0;i<src[0]*src[1];i++)data[i*4+3]=(raw.charCodeAt(i>>3)&(1<<(i&7)))?255:0;
      maskCache[c.file]={w:src[0],h:src[1],data:data};
    }
    const m=maskCache[c.file];
    const px=Math.min(m.w-1,Math.floor((x-b.x)/b.w*m.w));
    const py=Math.min(m.h-1,Math.floor((y-b.y)/b.h*m.h));
    return m.data[(py*m.w+px)*4+3]>100;
  }

  function createClassicHuntSession(canvas, opts) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const lat = opts.lat || 43;
    const region = window.MAINE_DATA.region(lat, opts.lon);
    const yieldMult = opts.yieldMult || 1;
    const carryLimit = opts.carryLimit || 150;
    const onUpdate = opts.onUpdate || function () {};
    const onDone = opts.onDone || function () {};
    const SPECIES = getHuntSpecies(lat, opts.lon);
    const bgName = coverRegion(lat,opts.lon)==="rockies" ? "lm-donner.png" : (({ desert: "travel-desert-v5.png", plains: "travel-plains-v5.png", south: "travel-south-v4.png", mid: "travel-mid-v4.png", north: "lm-lincoln.png" })[region] || "lm-lincoln.png");
    [bgName, "spr-cover-pine-v4.png", "spr-hunter.png", "spr-gator-run.png", "spr-hog-run.png", "spr-deer-run.png", "spr-elk-run.png", "spr-turkey-run.png", "spr-bison-run.png", "spr-pronghorn-run.png", "spr-fox-run.png", "spr-rabbit-run.png", "spr-moose-run.png", "spr-bear-run.png", "spr-hunter-run.png", "spr-moose.png", "spr-bear.png"].forEach(img);

    let ammo = opts.ammo || 0;
    let meat = 0, shots = 0, hits = 0, timeLeft = 32;
    let running = true, rafId = 0;
    let flash = 0;
    const cross = { x: w * 0.55, y: h * 0.62 };
    const animals = [], drops = [], pops = [], marks = [];
    const visualRegion=coverRegion(lat,opts.lon);
    const covers=coverItems(visualRegion,[[.12,.65],[.37,.72],[.61,.63],[.86,.75],[.25,.91],[.70,.93],[.48,.82],[.91,.60]],w,h);
    covers.forEach(function(c){img(c.file);});
    let spawnCount = 0;

    function update() {
      onUpdate({ ammo: ammo, meat: Math.min(carryLimit, meat), rawMeat: meat, timeLeft: timeLeft });
    }

    function spawnAnimal(initial) {
      const sp = SPECIES[Math.floor(Math.random() * SPECIES.length)];
      const depth = Math.random();
      const scale = .52 + depth * .65;
      let dir = Math.random() < .5 ? 1 : -1;
      const speed = (sp.speed * (.65 + Math.random() * 1.05)) * (.7 + depth * .45);
      const a = {
        sp: sp, depth: depth, scale: scale,
        x: dir > 0 ? -45 : w + 45,
        foot: h * (.54 + depth * .40),
        vx: dir * speed, hp: sp.hp, wait: 0,
        age: Math.random() * 100, hiddenStart: false
      };
      if (spawnCount % 3 === 1) {
        const c = covers[Math.floor(Math.random() * covers.length)];
        a.x = c.x;
        a.foot = c.foot - 1;
        a.depth = Math.max(0, Math.min(1, (a.foot / h - .54) / .40));
        a.scale = .52 + a.depth * .65;
        if (c.x < w * .25) dir = 1;
        else if (c.x > w * .75) dir = -1;
        a.vx = dir * speed * 1.25;
        a.wait = 12 + Math.floor(Math.random() * 35);
        a.hiddenStart = true;
      } else if (initial) {
        a.x = w * (.12 + .76 * ((spawnCount + .5) / 5)) + (Math.random() - .5) * 25;
      }
      spawnCount++;
      animals.push(a);
    }

    function dims(a) {
      const stripIm = a.sp.strip ? img(a.sp.strip) : null;
      if (ready(stripIm)) {
        const fw = stripIm.naturalWidth / (a.sp.frames || 6);
        return { w: fw * (a.sp.scale || 1) * 1.12 * a.scale,
                 h: stripIm.naturalHeight * (a.sp.scale || 1) * 1.12 * a.scale };
      }
      const spr = a.sp.spr ? img(a.sp.spr) : null;
      if (ready(spr)) {
        return { w: spr.naturalWidth * (a.sp.scale || 1) * 1.12 * a.scale,
                 h: spr.naturalHeight * (a.sp.scale || 1) * 1.12 * a.scale };
      }
      return { w: a.sp.size * 1.8 * a.scale, h: a.sp.size * 1.5 * a.scale };
    }

    function drawAnimal(a, fallen) {
      const d = dims(a);
      const spr = a.sp.spr ? img(a.sp.spr) : null;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(a.x), Math.round(a.foot));
      if (fallen) {
        ctx.scale(1, .38);
      } else {
        ctx.translate(0, a.wait > 0 ? 0 : -Math.abs(Math.sin(a.age * .19)) * 2 * a.scale);
      }
      if (a.vx < 0) ctx.scale(-1, 1);
      ctx.fillStyle = "rgba(15,18,12,.28)";
      ctx.beginPath(); ctx.ellipse(0, 0, d.w * .43, 3, 0, 0, Math.PI * 2); ctx.fill();
      const stripIm = a.sp.strip ? img(a.sp.strip) : null;
      if (ready(stripIm)) {
        const nf = a.sp.frames || 6;
        const fw = stripIm.naturalWidth / nf;
        const fh = stripIm.naturalHeight;
        const fi = fallen ? 0 : (Math.floor(a.age * 0.22) % nf);
        ctx.drawImage(stripIm, fi * fw, 0, fw, fh, -d.w / 2, -d.h + 2, d.w, d.h);
      } else if (ready(spr)) {
        ctx.drawImage(spr, -d.w / 2, -d.h + 2, d.w, d.h);
      } else {
        drawAnimatedSpecies(ctx, a.sp, d.w, d.h, fallen ? 0 : a.age);
      }
      if (false) {
        ctx.fillStyle = a.sp.color || "#8a623c";
        ctx.beginPath(); ctx.ellipse(-d.w * .05, -d.h * .40, d.w * .34, d.h * .25, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(d.w * .28, -d.h * .65, d.h * .19, 0, Math.PI * 2); ctx.fill();
        if (a.sp.id === "hare") {
          ctx.fillRect(d.w * .19, -d.h, d.w * .09, d.h * .4);
          ctx.fillRect(d.w * .31, -d.h * .96, d.w * .09, d.h * .35);
        } else {
          ctx.fillStyle = "#796044";
          ctx.beginPath(); ctx.moveTo(-d.w * .1, -d.h * .3);
          ctx.arc(-d.w * .18, -d.h * .43, d.h * .42, Math.PI * .8, Math.PI * 1.9);
          ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = "#3c3024";
        ctx.fillRect(-d.w * .15, -d.h * .2, 2, d.h * .2);
        ctx.fillRect(d.w * .1, -d.h * .2, 2, d.h * .2);
      }
      ctx.restore();
    }

    function drawCoverObject(c) {
      drawPaintedCover(ctx,c,w,h,false);
    }

    function blockedByCover(x, y, a) {
      return covers.some(function(c){
        return c.foot>a.foot && coverOpaque(c,x,y,w,h,false);
      });
    }

    function aim(x, y) {
      cross.x = Math.max(0, Math.min(w, x));
      cross.y = Math.max(0, Math.min(h, y));
    }

    function fire() {
      if (!running || ammo <= 0) return;
      ammo--; shots++; flash=4;
      if (window.MAINE_SFX) window.MAINE_SFX.shot();
      const x=cross.x,y=cross.y;
      marks.push({x:x,y:y,life:10});
      const targets=animals.slice().sort(function(a,b){return b.foot-a.foot;});
      for (let i=0;i<targets.length;i++) {
        const a=targets[i], d=dims(a);
        const cy=a.foot-d.h/2;
        const nx=(x-a.x)/(d.w*.52+5), ny=(y-cy)/(d.h*.52+5);
        if(nx*nx+ny*ny<=1 && !blockedByCover(x,y,a)) {
          a.hp--;
          if(a.hp<=0) {
            const gained=Math.round(a.sp.meat*yieldMult);
            meat+=gained;hits++;
            animals.splice(animals.indexOf(a),1);
            drops.push({animal:a,life:75});
            pops.push({x:a.x,y:a.foot-d.h,text:"+"+gained+" lb "+a.sp.name,life:45});
            spawnAnimal(false);
          } else {
            pops.push({x:a.x,y:a.foot-d.h,text:"Hit!",life:25});
          }
          break;
        }
      }
      update();
      if(meat>=carryLimit) { stop(); return; }
      if(ammo<=0) setTimeout(stop,420);
    }

    function pointer(e) {
      const rect=canvas.getBoundingClientRect();
      aim((e.clientX-rect.left-canvas.clientLeft)*w/canvas.clientWidth,
          (e.clientY-rect.top-canvas.clientTop)*h/canvas.clientHeight);
    }
    let touchId=null;
    function onDown(e) {
      e.preventDefault();
      if(e.pointerType==="mouse") {
        if(e.button!==0) return;
        pointer(e);fire();
      } else if(touchId===null) {
        touchId=e.pointerId;
        pointer(e);
        try { canvas.setPointerCapture(e.pointerId); } catch(_) {}
      }
    }
    function onMove(e) {
      if(e.pointerType==="mouse" || e.pointerId===touchId) pointer(e);
    }
    function onUp(e) {
      if(e.pointerType!=="mouse" && e.pointerId===touchId) {
        pointer(e);touchId=null;fire();
      }
    }
    function onCancel(e) { if(e.pointerId===touchId) touchId=null; }
    const keys={};
    function onKeyDown(e) {
      if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].indexOf(e.code)!==-1) e.preventDefault();
      keys[e.code]=true;
      if((e.code==="Space" || e.code==="Enter") && !e.repeat) {e.preventDefault();fire();}
    }
    function onKeyUp(e){keys[e.code]=false;}
    canvas.style.cursor="none";
    canvas.addEventListener("pointerdown",onDown);
    canvas.addEventListener("pointermove",onMove);
    canvas.addEventListener("pointerup",onUp);
    canvas.addEventListener("pointercancel",onCancel);
    window.addEventListener("keydown",onKeyDown);
    window.addEventListener("keyup",onKeyUp);

    for(let i=0;i<5;i++) spawnAnimal(true);
    let lastSec=performance.now(), prev=lastSec;

    function loop(now) {
      if(!running) return;
      const dt=Math.min(3,Math.max(0,(now-prev)/(1000/60)));
      prev=now;
      if(now-lastSec>=1000) {
        timeLeft--;lastSec=now;
        if(animals.length<6) spawnAnimal(false);
        update();
        if(timeLeft<=0){stop();return;}
      }
      const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
      const ky=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
      if(kx||ky) aim(cross.x+kx*4*dt,cross.y+ky*4*dt);

      if(!drawCover(ctx,img(bgName),w,h)) {
        ctx.fillStyle=region==="north"?"#cfdce3":(region==="south"?"#78934f":"#79694b");
        ctx.fillRect(0,0,w,h);
      }
      // Keep the painted ground visible beneath the animals.
      const ground=ctx.createLinearGradient(0,h*.46,0,h);
      const groundColor=region==="north"?"213,224,224":(region==="south"?"111,139,70":"117,98,71");
      ground.addColorStop(0,"rgba("+groundColor+",0)");
      ground.addColorStop(.35,"rgba("+groundColor+",.28)");
      ground.addColorStop(1,"rgba("+groundColor+",.45)");
      ctx.fillStyle=ground;ctx.fillRect(0,h*.46,w,h*.54);

      for(let i=animals.length-1;i>=0;i--) {
        const a=animals[i];
        a.age+=dt;
        if(a.wait>0) a.wait-=dt;
        else a.x+=a.vx*dt;
        if(a.x < -80 || a.x > w+80) {
          animals.splice(i,1);
          spawnAnimal(false);
        }
      }
      const scene=[];
      covers.forEach(function(c){scene.push({y:c.foot,draw:function(){drawCoverObject(c);}});});
      for(let i=drops.length-1;i>=0;i--) {
        const d=drops[i];d.life-=dt;
        if(d.life<=0) drops.splice(i,1);
        else scene.push({y:d.animal.foot,draw:function(){
          ctx.save();ctx.globalAlpha=Math.min(1,d.life/20);drawAnimal(d.animal,true);ctx.restore();
        }});
      }
      animals.forEach(function(a){scene.push({y:a.foot,draw:function(){drawAnimal(a,false);}});});
      scene.sort(function(a,b){return a.y-b.y;}).forEach(function(o){o.draw();});

      // The hunter remains at the edge of the scene throughout the hunt.
      const hunter=img("spr-hunter.png");
      if(ready(hunter)) ctx.drawImage(hunter,w*.035,h-hunter.naturalHeight*1.15-4,hunter.naturalWidth*1.15,hunter.naturalHeight*1.15);

      for(let i=pops.length-1;i>=0;i--) {
        const p=pops[i];
        ctx.font="bold 14px sans-serif";ctx.textAlign="center";
        ctx.lineWidth=3;ctx.strokeStyle="#211d14";ctx.strokeText(p.text,p.x,p.y);
        ctx.fillStyle="#fff3a6";ctx.fillText(p.text,p.x,p.y);
        p.y-=.6*dt;p.life-=dt;
        if(p.life<=0)pops.splice(i,1);
      }
      ctx.textAlign="left";
      for(let i=marks.length-1;i>=0;i--) {
        const m=marks[i];
        ctx.strokeStyle="rgba(255,245,190,"+(m.life/10)+")";ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(m.x,m.y,6+(10-m.life),0,Math.PI*2);ctx.stroke();
        m.life-=dt;if(m.life<=0)marks.splice(i,1);
      }
      if(flash>0) {
        ctx.fillStyle="rgba(255,240,180,.12)";ctx.fillRect(0,0,w,h);flash--;
      }
      ctx.save();
      ctx.translate(Math.round(cross.x),Math.round(cross.y));
      [ ["#171b13",4],["#fff5cf",2] ].forEach(function(style){
        ctx.strokeStyle=style[0];ctx.lineWidth=style[1];
        ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);
        ctx.moveTo(-20,0);ctx.lineTo(-6,0);ctx.moveTo(6,0);ctx.lineTo(20,0);
        ctx.moveTo(0,-20);ctx.lineTo(0,-6);ctx.moveTo(0,6);ctx.lineTo(0,20);
        ctx.stroke();
      });
      ctx.fillStyle="#ef6b43";ctx.fillRect(-1,-1,3,3);
      ctx.restore();
      rafId=requestAnimationFrame(loop);
    }

    function stop() {
      if(!running)return;
      running=false;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown",onDown);
      canvas.removeEventListener("pointermove",onMove);
      canvas.removeEventListener("pointerup",onUp);
      canvas.removeEventListener("pointercancel",onCancel);
      window.removeEventListener("keydown",onKeyDown);
      window.removeEventListener("keyup",onKeyUp);
      onDone({ammoLeft:ammo,shots:shots,hits:hits,meatCarried:Math.min(carryLimit,meat),rawMeat:meat});
    }
    rafId=requestAnimationFrame(loop);
    update();
    return {
      stop:stop,mode:"classic",fire:fire,setPad:function(){},
      debug:function(){
        return {mode:"classic",crosshair:{x:cross.x,y:cross.y},ammo:ammo,timeLeft:timeLeft,carryLimit:carryLimit,
          shots:shots,hits:hits,meat:meat,drops:drops.length,background:bgName,
          animals:animals.map(function(a){const d=dims(a);return {
            x:a.x,y:a.foot-d.h/2,depth:a.depth,vx:a.vx,hp:a.hp,name:a.sp.name,hiddenStart:a.hiddenStart,
            blocked:blockedByCover(a.x,a.foot-d.h/2,a)
          };})};
      }
    };
  }

  function createWalkHuntSession(canvas, opts) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const lat = opts.lat || 43;
    const yieldMult = opts.yieldMult || 1;
    const carryLimit = opts.carryLimit || 150;
    const onUpdate = opts.onUpdate || function () {};
    const onDone = opts.onDone || function () {};

    const region = window.MAINE_DATA.region(lat, opts.lon);
    const walkBg = coverRegion(lat,opts.lon)==="rockies" ? "lm-donner.png" : (({ desert: "hunt-desert-v5.png", plains: "hunt-plains-v5.png", south: "hunt-south-v4.png", mid: "hunt-mid-v4.png", north: "hunt-bg.png" })[region] || "hunt-bg.png");
    const walkCovers=coverItems(coverRegion(lat,opts.lon),[[.12,.54],[.34,.58],[.72,.55],[.88,.64],[.22,.91],[.78,.94],[.43,.76]],w,h);
    walkCovers.forEach(function(c){img(c.file);});
    [walkBg, "spr-hunter.png", "spr-gator-run.png", "spr-hog-run.png", "spr-deer-run.png", "spr-elk-run.png", "spr-turkey-run.png", "spr-bison-run.png", "spr-pronghorn-run.png", "spr-fox-run.png", "spr-rabbit-run.png", "spr-moose-run.png", "spr-bear-run.png", "spr-hunter-run.png", "spr-moose.png", "spr-bear.png"].forEach(img);

    let ammo = opts.ammo || 20;
    let meat = 0, shots = 0, hits = 0, timeLeft = 32;
    let running = true;
    const player = { x: w * 0.5, y: h * 0.56, vx: 0, vy: 0, aimX: 1, aimY: 0 };
    const keys = {};
    const pad = { dx: 0, dy: 0 };
    const bullets = [];
    const animals = [];
    const pops = [];

    const SPECIES = getHuntSpecies(lat, opts.lon);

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
        for (let i = 0; i < walkCovers.length; i++) {
          const ob = walkCovers[i];
          const rr = coverRect(ob,w,h,true);
          if (Math.abs(nx - ob.x) < Math.min(30,rr.w*.22) + 6 && Math.abs((ny+12) - ob.foot) < 10) { blocked = true; break; }
        }
        if (!blocked) { player.x = nx; player.y = ny; }
      }

      // Draw regional background
      if (!drawCover(ctx, img(walkBg), w, h)) {
        ctx.fillStyle = lat < 36 ? "#6f8b46" : (lat < 43 ? "#75684b" : "#cfdce3");
        ctx.fillRect(0, 0, w, h);
      }

      const walkScene=[];
      // Move & draw animals
      for (let i = animals.length - 1; i >= 0; i--) {
        const a = animals[i];
        a.x += a.vx; a.y += a.vy;
        if (a.y < 36 || a.y > h - 26) a.vy *= -1;
        if (a.x < -60 || a.x > w + 60) {
          animals.splice(i, 1); spawnAnimal(); continue;
        }
        a.age = (a.age || 0) + 1;
        walkScene.push({y:a.y+10,draw:function(){
        const stripIm = a.sp.strip ? img(a.sp.strip) : null;
        if (ready(stripIm)) {
          ctx.save();
          ctx.translate(a.x, a.y);
          if (a.vx < 0) ctx.scale(-1, 1);
          const nf = a.sp.frames || 6;
          const fw = stripIm.naturalWidth / nf;
          const fh = stripIm.naturalHeight;
          const fi = Math.floor(a.age * 0.22) % nf;
          const depth = Math.max(0, Math.min(1, (a.y / h - .24) / .70));
          const perspective = .68 + depth * .47;
          const sw = fw * (a.sp.scale || 1) * perspective, sh = fh * (a.sp.scale || 1) * perspective;
          ctx.drawImage(stripIm, fi * fw, 0, fw, fh, -sw / 2, -sh / 2, sw, sh);
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(a.x, a.y + a.sp.size * 0.55);
          if (a.vx < 0) ctx.scale(-1, 1);
          drawAnimatedSpecies(ctx, a.sp, a.sp.size * 2.1, a.sp.size * 1.6, a.age);
          ctx.restore();
        }
        }});
      }

      player.step = (player.step || 0) + ((mx || my) ? 1 : 0);
      walkScene.push({y:player.y+12,draw:function(){
      // Draw hunter sprite (Frozen Wasteland MFHUNT)
      const hStrip = img("spr-hunter-run.png");
      const hSpr = img("spr-hunter.png");
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.strokeStyle = "rgba(255, 224, 120, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(player.aimX * 30, player.aimY * 30);
      ctx.stroke();
      if ((mx || my) && ready(hStrip)) {
        if (player.aimX < 0) ctx.scale(-1, 1);
        const fw = hStrip.naturalWidth / 6, fh = hStrip.naturalHeight;
        const fi = Math.floor(player.step * 0.28) % 6;
        ctx.drawImage(hStrip, fi * fw, 0, fw, fh, -fw / 2, -fh / 2, fw, fh);
      } else if (ready(hSpr)) {
        if (player.aimX < 0) ctx.scale(-1, 1);
        ctx.drawImage(hSpr, -hSpr.naturalWidth / 2, -hSpr.naturalHeight / 2, hSpr.naturalWidth, hSpr.naturalHeight);
      } else {
        ctx.fillStyle = "#e07a24";
        ctx.fillRect(-7, -14, 14, 24);
      }
      ctx.restore();

      }});
      walkCovers.forEach(function(c){walkScene.push({y:c.foot,draw:function(){drawPaintedCover(ctx,c,w,h,true);}});});
      walkScene.sort(function(a,b){return a.y-b.y;}).forEach(function(o){o.draw();});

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
      mode: "walk",
      setPad: function (dx, dy) { pad.dx = dx; pad.dy = dy; },
      fire: function () { fire(); },
      debug: function () {
        return { mode: "walk", x: player.x, y: player.y, ammo: ammo, timeLeft: timeLeft,
          carryLimit: carryLimit, shots: shots, hits: hits, meat: meat, background: walkBg, covers: walkCovers.map(function(c){return {file:c.file,loaded:ready(img(c.file)),foot:c.foot};}) };
      }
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
    createClassicHuntSession,
    createRapidsSession
  };
})();
