// World state and rules for Bintang Kelas: turns, energy, damage, AI.
import { CONFIG } from "./config.js";
import { makeDeck } from "./cards.js";

export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function fighter(name, hp) {
  return { name, hp, maxHp: hp, shield: 0, energy: CONFIG.energyPerTurn, stunned: false, hand: [], deck: [], discard: [] };
}

export function newGame(seed = 1) {
  const rng = seededRng(seed);
  const player = fighter("GURU", CONFIG.playerHp);
  const enemy = fighter("MURID BANDEL", CONFIG.enemyHp);
  player.deck = makeDeck(rng);
  enemy.deck = makeDeck(rng);
  for (let i = 0; i < CONFIG.handSize; i++) { draw(player); draw(enemy); }
  return { rng, player, enemy, turn: "player", round: 1, stars: 0, phase: "title",
           lastPlayed: null, floaters: [], log: "Giliran Guru — pilih kartu!" };
}

export function draw(f) {
  if (!f.deck.length) { f.deck = f.discard; f.discard = []; }
  if (f.deck.length && f.hand.length < 7) f.hand.push(f.deck.pop());
}

function damage(target, amount) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const dealt = amount - blocked;
  target.hp = Math.max(0, target.hp - dealt);
  return { dealt, blocked };
}

// Plays hand[index] for `who`; returns event list for animation/sound.
export function playCard(state, who, index) {
  const me = who === "player" ? state.player : state.enemy;
  const foe = who === "player" ? state.enemy : state.player;
  const card = me.hand[index];
  if (!card || card.cost > me.energy || state.phase !== "play") return null;
  me.energy -= card.cost;
  me.hand.splice(index, 1);
  me.discard.push(card);
  state.lastPlayed = { card, who };
  const events = [{ type: "play", who, card }];
  if (card.kind === "attack" || card.kind === "draw" || card.kind === "stun") {
    const { dealt, blocked } = damage(foe, card.power);
    events.push({ type: "damage", who: who === "player" ? "enemy" : "player", amount: dealt, blocked });
    if (who === "player") state.stars += dealt;
    if (card.kind === "draw") draw(me);
    if (card.kind === "stun") foe.stunned = true;
  } else if (card.kind === "shield") {
    me.shield += card.power;
    events.push({ type: "shield", who, amount: card.power });
  } else if (card.kind === "heal") {
    me.hp = Math.min(me.maxHp, me.hp + card.power);
    events.push({ type: "heal", who, amount: card.power });
  }
  if (state.enemy.hp <= 0) state.phase = "win";
  if (state.player.hp <= 0) state.phase = "lose";
  return events;
}

export function endTurn(state) {
  if (state.phase !== "play") return;
  state.turn = state.turn === "player" ? "enemy" : "player";
  const f = state.turn === "player" ? state.player : state.enemy;
  if (state.turn === "player") state.round += 1;
  f.energy = Math.min(CONFIG.maxEnergy, CONFIG.energyPerTurn + Math.floor(state.round / 3));
  draw(f);
  state.log = state.turn === "player" ? "Giliran Guru — pilih kartu!" : "Murid Bandel berpikir…";
}

// Simple readable AI: heal when hurt, else biggest affordable attack,
// shield sometimes, stun to stall. Returns hand index or -1 to pass.
export function aiChoice(state) {
  const e = state.enemy;
  const ok = e.hand.map((c, i) => [c, i]).filter(([c]) => c.cost <= e.energy);
  if (!ok.length) return -1;
  const heal = ok.find(([c]) => c.kind === "heal");
  if (e.hp <= 10 && heal) return heal[1];
  const attacks = ok.filter(([c]) => ["attack", "draw", "stun"].includes(c.kind))
    .sort((a, b) => b[0].power - a[0].power);
  if (attacks.length && state.rng() < 0.85) return attacks[0][1];
  const shield = ok.find(([c]) => c.kind === "shield");
  if (shield) return shield[1];
  return ok[0][1];
}
