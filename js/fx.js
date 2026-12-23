// =============================================================
//  E-CHRISTMAS CARD: canvas particle engine
//  Fireworks, sparks, shockwaves, confetti cannons, glitter...
//  Everything is drawn on one <canvas id="fx"> above the page.
// =============================================================

const FX = (() => {
  const canvas = document.getElementById("fx");
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Quality factor: fewer particles on phones and with reduced motion.
  const Q = reduced ? 0.15 : innerWidth < 600 ? 0.6 : 1;
  const n = (count) => Math.max(1, Math.round(count * Q));
  const MAX_SPARKS = Math.round(3000 * Q);
  const MAX_CONFETTI = Math.round(700 * Q);

  const PALETTES = [
    ["#ff4d6d", "#ffd166", "#ffffff"],
    ["#06d6a0", "#4cc9f0", "#ffffff"],
    ["#f72585", "#b5179e", "#ffd166"],
    ["#ffd166", "#ffb703", "#fff3c4"],
    ["#e63946", "#06d6a0", "#fffaf0"],
    ["#4cc9f0", "#a29bfe", "#ffffff"],
  ];
  const GOLD = ["#ffd166", "#ffb703", "#fff3c4", "#ffe8a3"];
  const CONFETTI_COLORS = ["#ff4d6d", "#ffd166", "#06d6a0", "#4cc9f0", "#f72585", "#ffffff", "#a29bfe"];
  const SHELLS = ["peony", "ring", "heart", "willow", "crackle", "double", "star", "tree"];

  const sparks = [];
  const confetti = [];
  const rings = [];
  const emitters = []; // functions (k, now) => keepAlive

  let W = 0, H = 0, dpr = 1;
  let running = false;
  let last = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
  }

  function kick() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  // ---------- Primitives ---------------------------------------
  function spark(x, y, o = {}) {
    if (sparks.length >= MAX_SPARKS) return;
    const life = o.life ?? R(40, 80);
    sparks.push({
      x, y,
      vx: o.vx ?? 0,
      vy: o.vy ?? 0,
      life, max: life,
      size: o.size ?? R(1.5, 3),
      color: o.color ?? "#fff",
      g: o.g ?? 0.06,
      drag: o.drag ?? 0.97,
      shape: o.shape ?? "streak",
      twinkle: o.twinkle ?? false,
      onDie: o.onDie,
    });
    kick();
  }

  function ring(x, y, o = {}) {
    const life = o.life ?? 40;
    rings.push({
      x, y,
      r: o.r ?? 5,
      vr: o.speed ?? 6,
      w: o.width ?? 4,
      color: o.color ?? "#fff",
      life, max: life,
    });
    kick();
  }

  function confettiPiece(x, y, vx, vy) {
    if (confetti.length >= MAX_CONFETTI) return;
    confetti.push({
      x, y, vx, vy,
      w: R(6, 11), h: R(10, 16),
      color: pick(CONFETTI_COLORS),
      rot: R(0, TAU), vr: R(-0.2, 0.2),
      wob: R(0, TAU), sway: R(0.5, 1.5),
    });
    kick();
  }

  function emit(fn) {
    emitters.push(fn);
    kick();
  }

  // ---------- Main loop ----------------------------------------
  function frame(now) {
    const k = Math.min((now - last) / 16.67, 3); // 1 = one 60fps frame
    last = now;
    ctx.clearRect(0, 0, W, H);

    for (let i = emitters.length - 1; i >= 0; i--) {
      if (!emitters[i](k, now)) emitters.splice(i, 1);
    }

    // Confetti: normal blending
    ctx.globalCompositeOperation = "source-over";
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.vx *= Math.pow(0.97, k);
      c.vy = Math.min(c.vy * Math.pow(0.98, k) + 0.2 * k, 3);
      c.wob += 0.12 * k;
      c.rot += c.vr * k;
      c.x += (c.vx + Math.sin(c.wob) * c.sway) * k;
      c.y += c.vy * k;
      if (c.y > H + 30) { confetti[i] = confetti[confetti.length - 1]; confetti.pop(); continue; }
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(1, Math.cos(c.wob * 1.7)); // paper flip
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    // Glowing stuff: additive blending
    ctx.globalCompositeOperation = "lighter";

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += r.vr * k;
      r.vr *= Math.pow(0.95, k);
      r.life -= k;
      if (r.life <= 0) { rings.splice(i, 1); continue; }
      const a = r.life / r.max;
      ctx.globalAlpha = a;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.w * a + 0.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, TAU);
      ctx.stroke();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      const d = Math.pow(p.drag, k);
      p.vx *= d;
      p.vy = p.vy * d + p.g * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.life -= k;
      if (p.life <= 0) {
        sparks[i] = sparks[sparks.length - 1];
        sparks.pop();
        if (p.onDie) p.onDie(p);
        continue;
      }
      let a = p.life / p.max;
      if (p.twinkle) a *= 0.4 + 0.6 * Math.abs(Math.sin(now * 0.02 + p.max));
      ctx.globalAlpha = a;
      ctx.fillStyle = ctx.strokeStyle = p.color;

      if (p.shape === "streak") {
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * 3, p.y - p.vy * 3);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      } else if (p.shape === "star") {
        const s = p.size * 2.5 * a + 1;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x + s, p.y);
        ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x, p.y + s);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.6, 0, TAU);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a + 0.3, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    if (sparks.length || confetti.length || rings.length || emitters.length) {
      requestAnimationFrame(frame);
    } else {
      running = false;
      ctx.clearRect(0, 0, W, H);
    }
  }

  // ---------- Effects ------------------------------------------

  // Spark explosion (buttons, taps)
  function burst(x, y, count = 40, palette = pick(PALETTES)) {
    for (let i = 0, c = n(count); i < c; i++) {
      const a = R(0, TAU), s = R(1, 7);
      spark(x, y, {
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        color: pick(palette), life: R(25, 55), g: 0.12, drag: 0.94,
        shape: Math.random() < 0.3 ? "star" : "streak",
      });
    }
    ring(x, y, { color: palette[0], speed: 7, life: 30 });
  }

  // Firework shell explosions
  function explode(x, y, type = pick(SHELLS), palette = pick(PALETTES)) {
    ring(x, y, { color: palette[0], speed: 9, width: 3, life: 30 });
    // central flash
    spark(x, y, { color: "#fff", size: 14, life: 10, g: 0, shape: "dot" });

    if (type === "tree") {
      // a Christmas tree outline with a gold star on top
      const pts = [[0, -1], [0.75, 0.6], [-0.75, 0.6]];
      const count = n(110);
      for (let i = 0; i < count; i++) {
        const side = i % 3, f = Math.random();
        const [ax, ay] = pts[side], [bx, by] = pts[(side + 1) % 3];
        const px = ax + (bx - ax) * f, py = ay + (by - ay) * f;
        spark(x, y, {
          vx: px * 7, vy: py * 7, drag: 0.92, g: 0.015, life: R(60, 90),
          color: pick(["#06d6a0", "#2ecc71", "#b8f2c9"]), shape: "dot", size: R(1.5, 2.5),
        });
      }
      for (let i = 0; i < n(20); i++) {           // trunk
        spark(x, y, { vx: R(-0.6, 0.6), vy: R(6, 8.5), drag: 0.92, g: 0.015, life: R(60, 90),
          color: "#c68b59", shape: "dot", size: 2 });
      }
      for (let i = 0; i < n(20); i++) {           // ornaments
        const f = Math.random(), h = R(-0.8, 0.5);
        const w = 0.75 * (h + 1) / 1.6;
        spark(x, y, { vx: (f * 2 - 1) * w * 7, vy: h * 7, drag: 0.92, g: 0.015, life: R(60, 90),
          color: pick(["#ff4d6d", "#ffd166", "#4cc9f0"]), shape: "star", size: 2.5, twinkle: true });
      }
      for (let i = 0; i < n(25); i++) {           // star on top
        const a = R(0, TAU);
        spark(x, y, { vx: Math.cos(a) * 0.8, vy: -7.5 + Math.sin(a) * 0.8, drag: 0.92, g: 0.015,
          life: R(60, 90), color: pick(GOLD), shape: "star", size: 2 });
      }
      return;
    }

    if (type === "double") {
      explode(x, y, "ring", palette);
      setTimeout(() => explode(x, y, "peony", pick(PALETTES)), 120);
      return;
    }

    const count = n(type === "crackle" ? 60 : 120);
    for (let i = 0; i < count; i++) {
      const t = (TAU * i) / count;
      let vx, vy, o = { color: pick(palette), life: R(50, 90), drag: 0.96, g: 0.05 };

      if (type === "ring") {
        const s = R(4.6, 5.2);
        vx = Math.cos(t) * s; vy = Math.sin(t) * s;
      } else if (type === "heart") {
        const hx = 16 * Math.sin(t) ** 3;
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        vx = hx * 0.32; vy = hy * 0.32;
        o.color = pick(["#ff4d6d", "#f72585", "#ffb3c6", "#ffffff"]);
        o.drag = 0.95; o.g = 0.025;
      } else if (type === "star") {
        const spikes = 5;
        const r = 0.55 + 0.45 * Math.abs(Math.cos((t * spikes) / 2));
        vx = Math.cos(t - Math.PI / 2) * r * 6; vy = Math.sin(t - Math.PI / 2) * r * 6;
      } else if (type === "willow") {
        const s = R(1, 4.5);
        vx = Math.cos(t) * s; vy = Math.sin(t) * s;
        o = { color: pick(GOLD), life: R(110, 170), drag: 0.985, g: 0.025, size: R(1, 2) };
      } else if (type === "crackle") {
        const s = R(2, 6);
        vx = Math.cos(t) * s; vy = Math.sin(t) * s;
        o.life = R(30, 50);
        o.onDie = (p) => {
          for (let j = 0; j < 5; j++) {
            const a = R(0, TAU);
            spark(p.x, p.y, {
              vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8,
              color: "#fff3c4", life: R(10, 22), g: 0.02, shape: "star", size: 1.2,
            });
          }
        };
      } else { // peony
        const s = R(1, 6.5);
        vx = Math.cos(t + R(-0.1, 0.1)) * s; vy = Math.sin(t + R(-0.1, 0.1)) * s;
      }
      spark(x, y, { vx, vy, ...o });
    }
  }

  // Rocket launched from the bottom, explodes at the top of its arc
  function firework(x = R(W * 0.15, W * 0.85), targetY = R(H * 0.12, H * 0.45), type) {
    if (!W) return;
    const g = 0.15;
    let rx = x + R(-40, 40), ry = H + 10;
    let vy = -Math.sqrt(2 * g * (ry - targetY));
    const vx = (x - rx) / (Math.abs(vy) / g);
    emit((k) => {
      rx += vx * k; ry += vy * k; vy += g * k;
      spark(rx, ry, {
        vx: R(-0.4, 0.4), vy: R(0.5, 1.5), life: R(12, 28),
        color: pick(["#ffd9a0", "#ffffff", "#ffb703"]), size: R(1, 2.2), g: 0.03, shape: "dot",
      });
      if (vy >= -0.4) { explode(rx, ry, type); return false; }
      return true;
    });
  }

  function show(count = 6, gap = 350) {
    for (let i = 0; i < count; i++) setTimeout(() => firework(), i * gap + R(0, 200));
  }

  // Confetti blasting from the bottom corners
  function cannons(count = 160) {
    const per = n(count / 2);
    for (let i = 0; i < per; i++) {
      const a = R(55, 80) * (Math.PI / 180), s = R(12, 24);
      confettiPiece(-10, H + 10, Math.cos(a) * s * 0.6, -Math.sin(a) * s);
      confettiPiece(W + 10, H + 10, -Math.cos(a) * s * 0.6, -Math.sin(a) * s);
    }
  }

  // Confetti falling from the sky
  function confettiRain(count = 150, duration = 1200) {
    let spawned = 0;
    const total = n(count);
    const start = performance.now();
    emit((k, now) => {
      const target = Math.min(total, Math.ceil((total * (now - start)) / duration));
      for (; spawned < target; spawned++) confettiPiece(R(0, W), -20, R(-1, 1), R(1, 3));
      return spawned < total;
    });
  }

  // Sparkle fountain shooting up from a point
  function fountain(x, y, duration = 1500, palette = GOLD) {
    const end = performance.now() + duration;
    emit((k, now) => {
      for (let i = 0, c = n(4); i < c; i++) {
        spark(x, y, {
          vx: R(-2.2, 2.2), vy: R(-11, -6), g: 0.2, drag: 0.99,
          color: pick(palette), life: R(40, 70), size: R(1.5, 2.5),
        });
      }
      return now < end;
    });
  }

  // Big expanding shockwave
  function shockwave(x, y, color = "#ffd166") {
    ring(x, y, { color, speed: 18, width: 10, life: 45 });
    ring(x, y, { color: "#ffffff", speed: 12, width: 5, life: 35 });
  }

  // Glitter around an element while `isAlive()` is true. Returns a handle to tune intensity.
  function aura(el, isAlive) {
    const handle = { intensity: 1 };
    emit(() => {
      if (!isAlive()) return false;
      const r = el.getBoundingClientRect();
      if (Math.random() < 0.35 * handle.intensity) {
        const x = R(r.left - 20, r.right + 20), y = R(r.top - 20, r.bottom + 20);
        spark(x, y, {
          vx: R(-0.3, 0.3), vy: R(-1, -0.2), g: -0.01, drag: 0.99,
          color: pick(GOLD), life: R(30, 60), shape: "star", size: R(1, 2.5), twinkle: true,
        });
      }
      return true;
    });
    return handle;
  }

  // Sparks streaming off the right edge of a moving element (e.g. the sleigh)
  function trail(el, isAlive) {
    emit(() => {
      if (!isAlive()) return false;
      const r = el.getBoundingClientRect();
      for (let i = 0, c = n(4); i < c; i++) {
        spark(r.right - 10, R(r.top + r.height * 0.3, r.bottom - r.height * 0.2), {
          vx: R(1, 4), vy: R(-0.5, 1), g: 0.06, drag: 0.96,
          color: pick(Math.random() < 0.5 ? GOLD : pick(PALETTES)), life: R(30, 60),
          shape: Math.random() < 0.4 ? "star" : "dot", size: R(1.2, 2.5), twinkle: true,
        });
      }
      return true;
    });
  }

  // Sprinkle glitter on each element as it appears (one every `delay` ms)
  function trace(elements, delay = 25) {
    if (!elements.length) return;
    const start = performance.now();
    let i = 0;
    emit((k, now) => {
      const upTo = Math.min(elements.length, Math.floor((now - start) / delay) + 1);
      for (; i < upTo; i++) {
        if (Math.random() > Q) continue;
        const r = elements[i].getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        for (let j = 0; j < 2; j++) {
          const a = R(0, TAU), s = R(0.5, 2);
          spark(cx, cy, {
            vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.5, g: 0.03, drag: 0.95,
            color: pick(GOLD), life: R(18, 35), shape: j ? "dot" : "star", size: R(1, 2),
          });
        }
      }
      return i < elements.length;
    });
  }

  // White screen flash
  function flash() {
    const f = document.createElement("div");
    f.className = "flash";
    document.body.appendChild(f);
    f.addEventListener("animationend", () => f.remove());
  }

  // Glitter trail following finger / mouse, small pop on every tap
  function bindPointer() {
    if (reduced) return;
    let hue = 0;
    addEventListener("pointermove", (e) => {
      hue = (hue + 7) % 360;
      for (let i = 0; i < 2; i++) {
        spark(e.clientX, e.clientY, {
          vx: R(-1, 1), vy: R(-1, 0.5), g: 0.05, drag: 0.96,
          color: `hsl(${hue + R(-20, 20)}, 100%, 70%)`, life: R(20, 40),
          shape: Math.random() < 0.5 ? "star" : "dot", size: R(1, 2.2), twinkle: true,
        });
      }
    }, { passive: true });
    addEventListener("pointerdown", (e) => burst(e.clientX, e.clientY, 18), { passive: true });
  }

  addEventListener("resize", resize);
  resize();
  bindPointer();

  return {
    reduced, burst, explode, firework, show, cannons, confettiRain,
    fountain, shockwave, aura, trail, trace, flash,
  };
})();
