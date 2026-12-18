// Bintang Kelas — entry point: wires state, rendering, input and the AI.
import { CONFIG } from "./config.js";
import { newGame, playCard, endTurn, aiChoice } from "./state.js";
import { render, floater, shakeFighter } from "./render.js";
import { bindKeys } from "./input.js";
import { applyShot } from "./shots.js";
import { sounds } from "./sound.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 1);
const shot = params.get("shot");

let state = newGame(seed);
if (shot) applyShot(state, shot);

const FIGHTER_POS = { enemy: [90, 150], player: [90, 560] };

function showEvents(events) {
  if (!events) return;
  for (const ev of events) {
    if (ev.type === "play") sounds.play();
    if (ev.type === "damage") {
      sounds.hit();
      shakeFighter(ev.who);
      const [x, y] = FIGHTER_POS[ev.who];
      floater(ev.blocked ? `-${ev.amount} 🛡${ev.blocked}` : `-${ev.amount}`, x, y);
    }
    if (ev.type === "heal") { sounds.heal(); const [x, y] = FIGHTER_POS[ev.who]; floater(`+${ev.amount} ❤`, x, y, true); }
    if (ev.type === "shield") { const [x, y] = FIGHTER_POS[ev.who]; floater(`🛡 +${ev.amount}`, x, y, true); }
  }
  if (state.phase === "win") sounds.win();
  if (state.phase === "lose") sounds.lose();
}

function draw() {
  render(state, onCard);
  const btn = document.getElementById("start-btn");
  if (btn) btn.addEventListener("click", startGame);
}

function startGame() {
  if (state.phase === "play") return;
  state = newGame(seed + Math.floor(Math.random() * 100000));
  state.phase = "play";
  draw();
}

function onCard(index) {
  if (state.phase !== "play" || state.turn !== "player") return;
  const card = state.player.hand[index];
  const events = playCard(state, "player", index);
  if (!events) return;
  state.log = `Guru memainkan ${card.name}!`;
  showEvents(events);
  draw();
}

function onEndTurn() {
  if (state.phase !== "play" || state.turn !== "player") return;
  endTurn(state);
  draw();
  setTimeout(enemyTurn, CONFIG.enemyDelayMs);
}

function enemyTurn() {
  if (state.phase !== "play" || state.turn !== "enemy") return;
  if (state.enemy.stunned) {
    state.enemy.stunned = false;
    state.log = "Murid Bandel tertegun lonceng — gilirannya lewat!";
    endTurn(state);
    draw();
    return;
  }
  const step = () => {
    if (state.phase !== "play") { draw(); return; }
    const idx = aiChoice(state);
    if (idx < 0) {
      endTurn(state);
      draw();
      return;
    }
    const card = state.enemy.hand[idx];
    const events = playCard(state, "enemy", idx);
    state.log = `Murid Bandel memainkan ${card.name}!`;
    showEvents(events);
    draw();
    setTimeout(step, CONFIG.enemyDelayMs);
  };
  step();
}

document.getElementById("end-turn").addEventListener("click", onEndTurn);
bindKeys({ onCard, onEndTurn, onStart: startGame });
draw();
