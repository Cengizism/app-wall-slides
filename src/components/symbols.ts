// One 24×24 outline per glyph, shared by the settled flaps and canvas animation.
export const symbols: Record<string, { color: string; path: string }> = {
  "♥": { color: "#ff5b60", path: "M12 22 3 13C-4 5 6-2 12 6 18-2 28 5 21 13Z" },
  "★": {
    color: "#ffca52",
    path: "M12 1 15.3 8 23 9 17.4 14.5 18.8 22 12 18.3 5.2 22 6.6 14.5 1 9 8.7 8Z",
  },
  "∞": {
    color: "#c399ff",
    path: "M12 10C5-1-5 9 2 17 6 21 10 17 12 14 19 25 29 15 22 7 18 3 14 7 12 10ZM10.4 12C2 25 1 0 10.4 12ZM13.6 12C22-1 23 24 13.6 12Z",
  },
  "☾": { color: "#b9c9ff", path: "M15 1A11 11 0 1 0 23 17 10 10 0 0 1 15 1Z" },
  "☁": {
    color: "#86caff",
    path: "M6 19A5 5 0 0 1 5 9 7 7 0 0 1 18.5 10 4.5 4.5 0 0 1 19 19Z",
  },
  "→": {
    color: "#60d6a5",
    path: "M1 10H16L10 4 12.5 1.5 23 12 12.5 22.5 10 20 16 14H1Z",
  },
  "◆": { color: "#79d7ea", path: "M12 1 23 12 12 23 1 12Z" },
};
