// Fester Zufall und Rauschen: jede Aufnahme sieht gleich aus.
export function zufall(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rauschen(seed) {
  const r = zufall(seed);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const g = p.map((v) => { const w = (v / 256) * Math.PI * 2; return [Math.cos(w), Math.sin(w)]; });
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const h = (x, y) => g[p[(p[x & 255] + y) & 255]];
  return (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y;
    const d = (gx, gy) => { const [a, b] = h(X + gx, Y + gy); return a * (u - gx) + b * (v - gy); };
    const s = f(u), t = f(v);
    const o = d(0, 0) + s * (d(1, 0) - d(0, 0));
    const q = d(0, 1) + s * (d(1, 1) - d(0, 1));
    return (o + t * (q - o)) * 1.5;
  };
}

export const klemme = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const misch = (a, b, t) => a + (b - a) * t;
export const farbMisch = (a, b, t) => a.map((v, i) => misch(v, b[i], t));
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Farbverlauf aus Stützstellen [[t, '#hex'], ...] als Funktion t → [r, g, b]. */
export function rampe(stufen) {
  const s = stufen.map(([t, h]) => [t, hex(h)]);
  return (t) => {
    if (t <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) if (t <= s[i][0]) return farbMisch(s[i - 1][1], s[i][1], (t - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    return s.at(-1)[1];
  };
}
