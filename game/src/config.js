// Bintang Kelas — game constants and colour palette.
export const CONFIG = {
  playerHp: 30,
  enemyHp: 30,
  handSize: 5,
  energyPerTurn: 3,
  maxEnergy: 5,
  enemyDelayMs: 900,
};

export const SUITS = {
  bintang: { label: "BINTANG", icon: "★", color: "#f5a623", dark: "#9a6206", kind: "attack" },
  buku:    { label: "BUKU",    icon: "▤", color: "#2e9e6b", dark: "#17603e", kind: "shield" },
  pensil:  { label: "PENSIL",  icon: "✎", color: "#3a7bd5", dark: "#1d4a86", kind: "draw" },
  hapus:   { label: "PENGHAPUS", icon: "✚", color: "#e85d8a", dark: "#93304f", kind: "heal" },
  lonceng: { label: "LONCENG", icon: "♪", color: "#8b5cf6", dark: "#55309e", kind: "stun" },
};
