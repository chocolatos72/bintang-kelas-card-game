// Keyboard input for Bintang Kelas: 1-5 play a card, Space ends the
// turn, Enter starts, R restarts.
export function bindKeys({ onCard, onEndTurn, onStart }) {
  window.addEventListener("keydown", (e) => {
    if (e.key >= "1" && e.key <= "5") onCard(Number(e.key) - 1);
    else if (e.key === " ") { e.preventDefault(); onEndTurn(); }
    else if (e.key === "Enter") onStart();
    else if (e.key === "r" || e.key === "R") onStart();
  });
}
