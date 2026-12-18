// Deterministic screenshot states: ?shot=start|play|win|lose&seed=1
import { playCard } from "./state.js";

export function applyShot(state, shot) {
  if (shot === "start") {
    state.phase = "title";
  } else if (shot === "play") {
    state.phase = "play";
    // Stage a lively mid-game table: some damage, a shield, a played card.
    state.enemy.hp = 19;
    state.player.hp = 24;
    state.player.shield = 5;
    state.stars = 11;
    state.round = 3;
    const idx = state.player.hand.findIndex((c) => c.kind === "attack" && c.cost <= state.player.energy);
    if (idx >= 0) {
      const events = playCard(state, "player", idx);
      if (events) state.enemy.hp = 19; // keep staged HP readable
    }
    state.phase = "play";
    state.turn = "player";
    state.log = "Bintang Kelas menghantam Murid Bandel! Giliranmu lagi, Bu Guru!";
  } else if (shot === "win") {
    state.phase = "win";
    state.enemy.hp = 0;
    state.player.hp = 14;
    state.stars = 30;
    state.round = 6;
  } else if (shot === "lose") {
    state.phase = "lose";
    state.player.hp = 0;
    state.enemy.hp = 9;
    state.stars = 21;
    state.round = 7;
  }
  return state;
}
