// =============================================================
//  E-CHRISTMAS CARD: logic & ridiculous effects
//  Content lives in js/config.js
// =============================================================

const C = CARD_CONFIG;
const $ = (sel) => document.querySelector(sel);
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Snow, stars & shooting stars ----------------------
let wind = 0; // set by snowGust(), decays back to 0

function snowGust() {
  wind = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 6);
}

function startSnow() {
  const canvas = $("#snow");
  const ctx = canvas.getContext("2d");
  let flakes = [];
  let stars = [];
  const shooting = [];

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((innerWidth * innerHeight) / (reducedMotion ? 20000 : 6000));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: 1 + Math.random() * 3,
      speed: 0.4 + Math.random() * 1.2,
      drift: Math.random() * Math.PI * 2,
    }));
    stars = Array.from({ length: Math.round(count / 4) }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight * 0.7,
      r: 0.5 + Math.random() * 1.3,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function maybeShootingStar() {
    if (!reducedMotion && Math.random() < 0.006) {
      shooting.push({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight * 0.4,
        vx: (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 6),
        vy: 3 + Math.random() * 3,
        life: 1,
      });
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    // twinkling stars
    ctx.fillStyle = "#fff";
    for (const s of stars) {
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin((now || 0) * 0.0015 + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // shooting stars
    maybeShootingStar();
    ctx.strokeStyle = "#fff";
    ctx.lineCap = "round";
    for (let i = shooting.length - 1; i >= 0; i--) {
      const s = shooting[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.02;
      if (s.life <= 0) { shooting.splice(i, 1); continue; }
      ctx.globalAlpha = s.life;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8);
      ctx.stroke();
    }

    // snow
    ctx.globalAlpha = 0.85;
    wind *= 0.985;
    for (const f of flakes) {
      f.y += f.speed + Math.abs(wind) * 0.15;
      f.drift += 0.01;
      f.x += Math.sin(f.drift) * 0.5 + wind * (f.r / 2);
      if (f.y > innerHeight) { f.y = -5; f.x = Math.random() * innerWidth; }
      if (f.x > innerWidth + 10) f.x = -10;
      if (f.x < -10) f.x = innerWidth + 10;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  addEventListener("resize", resize);
  resize();
  draw();
}

// ---------- Text animation: letters pop in one by one ----------
function showParagraph(text) {
  const el = $("#message");
  el.innerHTML = "";
  // French punctuation: keep "!", "?", ":", ";" glued to the previous word
  text = text.replace(/ ([!?:;»])/g, "\u00a0$1");
  el.setAttribute("aria-label", text);
  let i = 0;
  text.split(" ").forEach((word, w) => {
    const wordEl = document.createElement("span");
    wordEl.className = "word";
    wordEl.setAttribute("aria-hidden", "true");
    for (const ch of word) {
      const letter = document.createElement("span");
      letter.className = "letter";
      letter.textContent = ch;
      letter.style.animationDelay = `${i++ * 25}ms`;
      wordEl.appendChild(letter);
    }
    if (w > 0) el.appendChild(document.createTextNode(" "));
    el.appendChild(wordEl);
  });
  FX.trace(el.querySelectorAll(".letter"), 25);
}

// ---------- Effects --------------------------------------------
// Restart a CSS animation class on an element.
function replayClass(el, cls, duration = 1000) {
  el.classList.remove(cls);
  void el.offsetWidth; // force reflow so the animation restarts
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), duration);
}

function emojiBurst(x, y, count = 16) {
  for (let i = 0; i < count; i++) {
    const e = document.createElement("span");
    e.className = "burst";
    e.textContent = rand(C.emojis);
    const angle = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * 140;
    e.style.left = `${x}px`;
    e.style.top = `${y}px`;
    e.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    e.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    e.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
    document.body.appendChild(e);
    e.addEventListener("animationend", () => e.remove());
  }
}

// Emojis raining from the top of the screen
function emojiRain(count = 40) {
  for (let i = 0; i < count; i++) {
    const e = document.createElement("span");
    e.className = "emoji-drop";
    e.textContent = rand(C.emojis);
    e.style.left = `${Math.random() * 100}vw`;
    e.style.fontSize = `${1.2 + Math.random() * 2}rem`;
    e.style.animationDuration = `${2 + Math.random() * 2}s`;
    e.style.animationDelay = `${Math.random() * 1.5}s`;
    e.style.setProperty("--spin", `${Math.random() * 720 - 360}deg`);
    document.body.appendChild(e);
    e.addEventListener("animationend", () => e.remove());
  }
}

// Santa and his reindeer fly across the screen, leaving a trail of sparks
function sleigh() {
  const s = document.createElement("div");
  s.className = "sleigh";
  s.textContent = "🦌🦌🦌🛷🎅";
  s.style.top = `${8 + Math.random() * 35}vh`;
  document.body.appendChild(s);
  FX.trail(s, () => s.isConnected);
  s.addEventListener("animationend", () => s.remove());
}

// Huge text slamming onto the screen
function banner(text) {
  const b = document.createElement("div");
  b.className = "banner";
  b.textContent = text;
  document.body.appendChild(b);
  b.addEventListener("animationend", () => b.remove());
}

// Random silly effect on each "next" click. Add your own here!
const EFFECTS = [
  () => replayClass($("#app"), "shake", 600),
  () => replayClass($("#card"), "flip", 900),
  () => replayClass($("#card"), "boing", 800),
  () => replayClass(document.body, "disco", 1500),
  () => FX.show(3, 250),                                   // mini fireworks
  () => FX.cannons(120),                                   // confetti cannons
  () => { snowGust(); FX.confettiRain(60); },              // blizzard
  () => { FX.fountain(innerWidth * 0.1, innerHeight, 1200); // twin fountains
          FX.fountain(innerWidth * 0.9, innerHeight, 1200); },
  () => emojiRain(40),                                     // emoji rain
  () => sleigh(),                                          // Santa fly-by
  () => replayClass($("#card"), "tornado", 1200),          // card tornado
  () => replayClass($("#card"), "upside", 1600),           // upside down
  () => replayClass($("#app"), "zoom", 700),               // zoom punch
  () => replayClass($("#message"), "rainbow", 3500),       // rainbow wavy text
  () => { const [x, y] = centerOf($("#card"));             // Christmas tree firework
          FX.explode(x, y - 60, "tree"); },
];

// Everything at once, on the "ridiculous" page
function goRidiculous() {
  document.body.classList.add("ridiculous");
  banner(C.ridiculousBanner || "RIDICULE !!!");
  if (reducedMotion) return;
  FX.flash();
  replayClass($("#app"), "shake", 600);
  replayClass($("#card"), "tornado", 1200);
  snowGust();
  emojiRain(70);
  sleigh();
  setTimeout(sleigh, 900);
  FX.cannons(220);
  FX.show(10, 160);
  FX.fountain(innerWidth * 0.08, innerHeight, 2500);
  FX.fountain(innerWidth * 0.92, innerHeight, 2500);
  const [x, y] = centerOf($("#card"));
  setTimeout(() => FX.explode(x, y - 80, "tree"), 600);
  setTimeout(() => FX.explode(x, y - 80, "heart"), 1500);
}

// Fireworks every few seconds once the present is revealed
function startFireworksLoop() {
  if (reducedMotion) return;
  (function loop() {
    FX.firework();
    if (Math.random() < 0.3) setTimeout(() => FX.firework(), 200);
    setTimeout(loop, 1500 + Math.random() * 1800);
  })();
}

function centerOf(el) {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

// ---------- Step 1: the card -----------------------------------
let page = 0;

function renderProgress() {
  $("#progress").innerHTML = C.paragraphs
    .map((_, i) => `<span class="${i <= page ? "on" : ""}"></span>`)
    .join("");
}

function updateButton() {
  const btn = $("#next-btn");
  const last = page === C.paragraphs.length - 1;
  btn.textContent = last ? C.revealButtonLabel : C.nextLabels[page % C.nextLabels.length];
  btn.classList.toggle("btn-reveal", last);
}

function onNext() {
  const btn = $("#next-btn");
  emojiBurst(...centerOf(btn));
  FX.burst(...centerOf(btn), 60);

  if (page === C.paragraphs.length - 1) return startReveal();

  page++;
  document.body.classList.remove("ridiculous");
  if (page === C.ridiculousPage) goRidiculous();
  else if (!reducedMotion) rand(EFFECTS)();
  showParagraph(C.paragraphs[page]);
  renderProgress();
  updateButton();
}

// ---------- Step 2: the present --------------------------------
let taps = 0;
let giftAura = null;

function startReveal() {
  const card = $("#card");
  document.body.classList.remove("ridiculous");
  card.classList.add("leaving");
  setTimeout(() => {
    card.hidden = true;
    $("#reveal").hidden = false;
    $("#reveal-hint").textContent = C.giftHints[0];
    const gift = $("#gift");
    giftAura = FX.aura(gift, () => !gift.hidden && !gift.classList.contains("open"));
  }, 600);
  FX.shockwave(innerWidth / 2, innerHeight / 2);
}

function onGiftTap() {
  const gift = $("#gift");
  if (gift.classList.contains("open")) return;
  taps++;
  emojiBurst(...centerOf(gift), 8 + taps * 4);
  FX.burst(...centerOf(gift), 40 + taps * 30);
  if (giftAura) giftAura.intensity = 1 + taps * 1.5;

  if (taps < C.giftTapsToOpen) {
    replayClass(gift, "wiggle", 600);
    $("#reveal-hint").textContent = C.giftHints[Math.min(taps, C.giftHints.length - 1)];
    return;
  }

  // THE BIG ONE
  const [gx, gy] = centerOf(gift);
  gift.classList.add("open");
  $("#reveal-hint").textContent = "🎉🎉🎉";
  replayClass($("#app"), "shake", 600);
  FX.flash();
  FX.shockwave(gx, gy);
  FX.explode(gx, gy, "peony");
  FX.explode(gx, gy, "ring", ["#ffd166", "#ffffff", "#ffb703"]);
  emojiBurst(gx, gy, 30);
  FX.cannons(220);
  FX.confettiRain(150);
  FX.fountain(innerWidth * 0.08, innerHeight, 2500);
  FX.fountain(innerWidth * 0.92, innerHeight, 2500);
  setTimeout(() => FX.show(8, 220), 300);
  setTimeout(startFireworksLoop, 3000);
  setTimeout(showPresent, 700);
}

function showPresent() {
  $("#gift").hidden = true;
  const visual = $("#present-emoji");
  if (C.present.image) {
    const img = document.createElement("img");
    img.className = "present-img";
    img.src = C.present.image;
    img.alt = C.present.imageAlt || C.present.title;
    visual.appendChild(img);
  } else {
    visual.textContent = C.present.emoji;
  }
  $("#present-title").textContent = C.present.title;
  $("#present-description").textContent = C.present.description;
  $("#countdown-title").textContent = C.countdownTitle;
  $("#restart-btn").textContent = C.restartLabel || "Encore une fois ! 🔁";
  $("#present").hidden = false;
  startCountdown();
}

// ---------- Step 3: countdown ----------------------------------
function startCountdown() {
  const target = C.countdownTarget
    ? new Date(C.countdownTarget)
    : new Date(new Date().getFullYear() + 1, 0, 1);
  const units = {
    days: $('[data-unit="days"]'),
    hours: $('[data-unit="hours"]'),
    minutes: $('[data-unit="minutes"]'),
    seconds: $('[data-unit="seconds"]'),
  };

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      clearInterval(timer);
      $("#countdown").innerHTML = `<p class="new-year">${C.newYearMessage}</p>`;
      FX.flash();
      FX.confettiRain(300, 2500);
      FX.cannons(300);
      FX.show(25, 150);
      return;
    }
    const s = Math.floor(diff / 1000);
    units.days.textContent = Math.floor(s / 86400);
    units.hours.textContent = String(Math.floor((s % 86400) / 3600)).padStart(2, "0");
    units.minutes.textContent = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    units.seconds.textContent = String(s % 60).padStart(2, "0");
  }

  const timer = setInterval(tick, 1000);
  tick();
}

// ---------- Restart --------------------------------------------
// One last explosion, then reload the page for a clean start.
function onRestart() {
  const btn = $("#restart-btn");
  btn.disabled = true;
  const [x, y] = centerOf(btn);
  emojiBurst(x, y, 24);
  FX.explode(x, y, "heart");
  FX.shockwave(x, y);
  $("#reveal").classList.add("leaving");
  setTimeout(() => location.reload(), 900);
}

// ---------- Init -----------------------------------------------
function init() {
  if (C.recipient) $("#recipient").textContent = `, ${C.recipient}`;
  showParagraph(C.paragraphs[0]);
  renderProgress();
  updateButton();
  $("#next-btn").addEventListener("click", onNext);
  $("#gift").addEventListener("click", onGiftTap);
  $("#restart-btn").addEventListener("click", onRestart);
  startSnow();
}

init();
