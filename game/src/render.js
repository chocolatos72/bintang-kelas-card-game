// Rendering for Bintang Kelas: fighters, hands, middle slot, overlays.
import { SUITS } from "./config.js";

const $ = (id) => document.getElementById(id);

export function cardEl(card, { disabled = false, playable = false } = {}) {
  const suit = SUITS[card.suit];
  const el = document.createElement("div");
  el.className = "card suit-" + card.suit + (disabled ? " disabled" : "") + (playable ? " playable" : "");
  el.style.background = `linear-gradient(${suit.color}, ${suit.dark})`;
  el.innerHTML =
    `<div class="cost">${card.cost}</div>` +
    `<div class="icon">${suit.icon}</div>` +
    `<div class="suit">${suit.label}</div>` +
    `<div class="cname">${card.name}</div>` +
    `<div class="power">${card.power}</div>` +
    `<div class="ctext">${card.text}</div>`;
  return el;
}

function fighterEl(f, img, alt) {
  const pct = Math.round((f.hp / f.maxHp) * 100);
  return `<img class="portrait" src="${img}" alt="${alt}"><div class="name">${f.name}</div>` +
    `<div class="hpbar"><div class="hpfill${pct <= 30 ? " low" : ""}" style="width:${pct}%"></div></div>` +
    `<div class="stats">❤ ${f.hp}/${f.maxHp}` +
    (f.shield ? ` &nbsp;<span class="shield">🛡 ${f.shield}</span>` : "") +
    ` &nbsp;⚡ ${f.energy}</div>` +
    (f.stunned ? `<div class="stats">💤 Tertegun!</div>` : "");
}

export function render(state, onCard) {
  $("enemy-fighter").innerHTML = fighterEl(state.enemy, "assets/murid.jpg", "Murid Bandel");
  $("player-fighter").innerHTML = fighterEl(state.player, "assets/guru.jpg", "Bu Guru");

  const eh = $("enemy-hand");
  eh.innerHTML = "";
  state.enemy.hand.forEach(() => {
    const back = document.createElement("div");
    back.className = "card back";
    back.textContent = "★";
    eh.appendChild(back);
  });

  const ph = $("player-hand");
  ph.innerHTML = "";
  state.player.hand.forEach((card, i) => {
    const playable = state.phase === "play" && state.turn === "player" && card.cost <= state.player.energy;
    const el = cardEl(card, { disabled: !playable, playable });
    el.title = `Tombol ${i + 1}`;
    if (playable) el.addEventListener("click", () => onCard(i));
    ph.appendChild(el);
  });

  const slot = $("played-slot");
  slot.innerHTML = "";
  if (state.lastPlayed) slot.appendChild(cardEl(state.lastPlayed.card));

  $("log").textContent = state.log;
  $("score-box").innerHTML = `★ Bintang: ${state.stars}<br>Ronde ${state.round}`;
  $("end-turn").style.display =
    state.phase === "play" && state.turn === "player" ? "block" : "none";

  const ov = $("overlay");
  const stars = Array.from({ length: 26 }, (_, i) =>
    `<span class="particle" style="left:${(i * 37) % 100}%;animation-delay:${-((i % 13) * 0.2)}s;font-size:${20 + (i % 4) * 12}px">★</span>`).join("");
  if (state.phase === "title") {
    ov.className = "show title";
    ov.innerHTML =
      `<div class="versus"><img src="assets/guru.jpg" alt="Bu Guru"><div class="vs">VS</div><img src="assets/murid.jpg" alt="Murid Bandel"></div>` +
      `<h1 class="gold">BINTANG KELAS</h1>` +
      `<p>Guru melawan Murid Bandel dalam duel kartu!<br>` +
      `Klik kartu (atau tombol 1–5) untuk menyerang, bertahan, dan menyembuhkan. ` +
      `⚡ Energi terbatas tiap giliran — habiskan HP lawan sebelum HP-mu habis!</p>` +
      `<button id="start-btn">▶ MULAI MAIN</button>` +
      `<p style="font-size:19px">Enter = mulai &nbsp;•&nbsp; Spasi = selesai giliran &nbsp;•&nbsp; R = main lagi</p>`;
  } else if (state.phase === "win") {
    ov.className = "show win";
    ov.innerHTML = stars +
      `<img class="hero" src="assets/guru.jpg" alt="Bu Guru">` +
      `<h1 class="gold">GURU MENANG!</h1>` +
      `<p>Murid Bandel akhirnya duduk manis. Bintang terkumpul: ${state.stars} ★ dalam ${state.round} ronde.</p>` +
      `<button id="start-btn">↻ MAIN LAGI (R)</button>`;
  } else if (state.phase === "lose") {
    ov.className = "show lose";
    ov.innerHTML =
      `<img class="hero" src="assets/murid.jpg" alt="Murid Bandel">` +
      `<h1>KELAS KACAU!</h1>` +
      `<p>Murid Bandel menang kali ini… Bintang terkumpul: ${state.stars} ★. Coba lagi, Bu Guru!</p>` +
      `<button id="start-btn">↻ COBA LAGI (R)</button>`;
  } else {
    ov.className = "";
    ov.innerHTML = "";
  }
}

export function floater(text, x, y, good = false) {
  const el = document.createElement("div");
  el.className = "floater" + (good ? " good" : "");
  el.textContent = text;
  el.style.left = x + "px";
  el.style.top = y + "px";
  $("floaters").appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

export function shakeFighter(who) {
  const el = $(who === "player" ? "player-fighter" : "enemy-fighter");
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}
