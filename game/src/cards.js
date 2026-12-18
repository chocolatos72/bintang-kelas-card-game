// Card definitions and deck building for Bintang Kelas.
// Each card: suit, display name, energy cost, power, and rules text.
import { SUITS } from "./config.js";

const DEFS = [
  // suit, name, cost, power, text
  ["bintang", "Bintang Kecil", 1, 4, "Serang 4"],
  ["bintang", "Bintang Kelas", 2, 7, "Serang 7"],
  ["bintang", "Bintang Emas", 3, 11, "Serang 11"],
  ["bintang", "Bintang Kecil", 1, 4, "Serang 4"],
  ["bintang", "Bintang Kelas", 2, 7, "Serang 7"],
  ["buku", "Buku Tebal", 1, 5, "Perisai +5"],
  ["buku", "Buku Ajaib", 2, 9, "Perisai +9"],
  ["buku", "Buku Tebal", 1, 5, "Perisai +5"],
  ["pensil", "Pensil Tajam", 1, 3, "Serang 3, ambil 1 kartu"],
  ["pensil", "Pensil Warna", 2, 5, "Serang 5, ambil 1 kartu"],
  ["pensil", "Pensil Tajam", 1, 3, "Serang 3, ambil 1 kartu"],
  ["hapus", "Penghapus Ajaib", 2, 6, "Pulih 6 HP"],
  ["hapus", "Penghapus Kecil", 1, 3, "Pulih 3 HP"],
  ["lonceng", "Lonceng Istirahat", 2, 2, "Serang 2, lawan tertegun"],
  ["lonceng", "Lonceng Kelas", 3, 4, "Serang 4, lawan tertegun"],
];

export function makeDeck(rng) {
  const deck = DEFS.map(([suit, name, cost, power, text], i) => ({
    id: i, suit, name, cost, power, text, kind: SUITS[suit].kind,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
