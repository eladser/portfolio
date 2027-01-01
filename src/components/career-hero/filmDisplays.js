// Live content for the machines' displays, each drawn at its display's own shape and
// then perspective-mapped onto the film. Generic plausible telemetry, not claims.

const TEAL = '110,231,222';
const AMBER = '255,190,110';
const PALE = '#d9fffb';
const teal = (a) => `rgba(${TEAL},${a})`;
const amber = (a) => `rgba(${AMBER},${a})`;

function write(c, text, x, y, px, color, align = 'left') {
  c.font = `600 ${px}px "JetBrains Mono", ui-monospace, Consolas, monospace`;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(text, x, y);
}

function line(c, ...pts) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}

function glass(c, w, h, top = '#0a2523', bottom = '#041010') {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

// angle, range, name, heading
const TRACKS = [[0.9, 120, 'F07', '180'], [2.3, 84, 'F12', '095'], [3.6, 138, 'F03', '240'], [5.2, 58, 'F21', '140']];

function radar(c, t) {
  glass(c, 640, 360);
  c.save();
  c.translate(196, 186);
  c.lineWidth = 1.5;
  c.strokeStyle = teal(0.32);
  for (const r of [50, 100, 150]) {
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.stroke();
  }
  line(c, [-158, 0], [158, 0]);
  line(c, [0, -158], [0, 158]);
  const sweep = t * 0.9;
  const g = c.createConicGradient(sweep, 0, 0);
  g.addColorStop(0, teal(0));
  g.addColorStop(0.78, teal(0));
  g.addColorStop(1, teal(0.42));
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 150, 0, 7);
  c.fill();
  for (const [a, r, name] of TRACKS) {
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    const since = (((sweep - a) % 6.283) + 6.283) % 6.283;
    const lit = Math.exp(-since * 0.6);
    c.fillStyle = teal(0.3 + 0.7 * lit);
    c.fillRect(x - 4, y - 4, 8, 8);
    write(c, name, x + 9, y - 6, 13, teal(0.35 + 0.6 * lit));
  }
  c.restore();

  write(c, 'TRACKS', 400, 46, 18, teal(0.9));
  c.strokeStyle = teal(0.3);
  line(c, [400, 60], [612, 60]);
  TRACKS.forEach(([, r, name, hdg], i) => {
    const y = 94 + i * 34;
    write(c, name, 400, y, 18, PALE);
    write(c, hdg, 500, y, 18, teal(0.75));
    write(c, (r / 5.2).toFixed(1), 612, y, 18, teal(0.75), 'right');
  });
  write(c, 'RNG 30', 400, 286, 18, teal(0.75));
  write(c, 'SCAN', 612, 286, 18, amber(0.95), 'right');
  write(c, 'STN 1', 400, 322, 18, teal(0.75));
  write(c, 'LIVE', 612, 322, 18, PALE, 'right');
}

function tape(c, x, value, step, align) {
  const tx = align === 'left' ? x + 12 : x + 84;
  c.save();
  c.beginPath();
  c.rect(x, 20, 96, 320);
  c.clip();
  c.fillStyle = '#0a1f1e';
  c.fillRect(x, 20, 96, 320);
  for (let k = -4; k < 5; k++) {
    const n = Math.round(value / step + k) * step;
    write(c, n, tx, 186 - ((n - value) / step) * 44, 17, teal(0.75), align);
  }
  c.restore();
  c.fillStyle = '#020908';
  c.fillRect(x + 2, 162, 92, 36);
  c.strokeStyle = teal(0.9);
  c.lineWidth = 2;
  c.strokeRect(x + 2, 162, 92, 36);
  write(c, Math.round(value), tx, 187, 21, '#eafffd', align);
}

function horizon(c, t) {
  c.fillStyle = '#05100f';
  c.fillRect(0, 0, 640, 360);
  c.save();
  c.beginPath();
  c.rect(118, 20, 404, 320);
  c.clip();
  c.translate(320, 180);
  c.rotate(Math.sin(t * 0.3) * 0.16);
  const pitch = Math.sin(t * 0.45) * 26;
  c.fillStyle = '#15506b';
  c.fillRect(-400, -400, 800, 400 + pitch);
  c.fillStyle = '#4b3a24';
  c.fillRect(-400, pitch, 800, 400);
  c.strokeStyle = '#eafffd';
  c.lineWidth = 2.5;
  line(c, [-400, pitch], [400, pitch]);
  c.lineWidth = 2;
  for (const d of [-3, -2, -1, 1, 2, 3]) {
    const w = d % 2 ? 34 : 62;
    const y = pitch + d * 38;
    line(c, [-w, y], [w, y]);
    if (d % 2 === 0) write(c, Math.abs(d * 5), w + 8, y + 5, 14, '#eafffd');
  }
  c.restore();
  c.strokeStyle = amber(1);
  c.lineWidth = 5;
  line(c, [236, 180], [290, 180], [290, 192]);
  line(c, [404, 180], [350, 180], [350, 192]);
  c.fillStyle = amber(1);
  c.fillRect(316, 176, 8, 8);
  tape(c, 14, 286 + Math.sin(t * 0.37) * 9, 10, 'right');
  tape(c, 530, 4120 + Math.sin(t * 0.45) * 60, 100, 'left');
}

const JET = [
  [0, -112], [9, -56], [74, 2], [74, 18], [12, 6], [8, 62], [36, 88], [36, 100],
  [0, 90], [-36, 100], [-36, 88], [-8, 62], [-12, 6], [-74, 18], [-74, 2], [-9, -56],
];

function airframe(c, t) {
  glass(c, 640, 360);
  write(c, 'AIRFRAME 07', 28, 46, 18, teal(0.9));
  c.save();
  c.translate(178, 200);
  c.beginPath();
  JET.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = teal(0.09);
  c.fill();
  c.strokeStyle = teal(0.85);
  c.lineWidth = 2;
  c.stroke();
  const scan = -112 + ((t * 0.22) % 1) * 212;
  c.strokeStyle = teal(0.35);
  line(c, [-96, scan], [96, scan]);
  c.restore();
  ['ENG 1', 'ENG 2', 'HYD', 'FUEL', 'ELEC'].forEach((name, i) => {
    const v = 0.55 + 0.3 * Math.sin(t * 0.5 + i * 1.9);
    const y = 84 + i * 48;
    write(c, name, 340, y, 18, teal(0.8));
    c.fillStyle = teal(0.15);
    c.fillRect(430, y - 14, 180, 14);
    c.fillStyle = name === 'FUEL' ? amber(0.9) : teal(0.85);
    c.fillRect(430, y - 14, 180 * v, 14);
  });
  write(c, 'SYSTEMS OK', 340, 326, 18, PALE);
}

const DEFECTS = new Set([37, 64, 101, 118, 142, 163, 190]);

function waferMap(c, t, scanning) {
  glass(c, 340, 410, '#0a1d1b', '#061110');
  write(c, 'LOT A-2219', 18, 34, 17, teal(0.9));
  write(c, scanning ? 'SCANNING' : 'LOADING', 322, 34, 17, scanning ? PALE : amber(0.95), 'right');
  c.strokeStyle = teal(0.5);
  c.lineWidth = 2;
  c.beginPath();
  c.arc(170, 198, 138, 0, 7);
  c.stroke();
  // 15 rows, then a short pause before the next pass
  const row = scanning ? Math.floor((t * 1.6) % 19) : -1;
  for (let y = 0; y < 15; y++) {
    for (let x = 0; x < 15; x++) {
      const px = 170 + (x - 7.5) * 18;
      const py = 198 + (y - 7.5) * 18;
      if (Math.hypot(px + 9 - 170, py + 9 - 198) > 124) continue;
      const done = y <= row;
      if (done && DEFECTS.has(y * 15 + x)) c.fillStyle = '#ff6b6b';
      else if (y === row) c.fillStyle = '#9af5ec';
      else c.fillStyle = done ? '#35a79f' : '#143a37';
      c.fillRect(px + 1.5, py + 1.5, 15, 15);
    }
  }
  c.fillStyle = '#143a37';
  c.fillRect(18, 366, 304, 8);
  c.fillStyle = '#4ecdc4';
  c.fillRect(18, 366, 304 * Math.min(1, (row + 1) / 15), 8);
  write(c, '300 mm', 18, 398, 17, teal(0.9));
}

const load = (t) => Math.sin(t * 0.21) * 30 + Math.sin(t * 1.63) * 7;

function power(c, t) {
  glass(c, 430, 310);
  write(c, 'DISCHARGING', 24, 40, 18, teal(0.9));
  write(c, 'GRID', 406, 40, 18, PALE, 'right');
  write(c, Math.round(408 + load(t)), 20, 138, 100, '#eafffd');
  write(c, 'kW', 226, 138, 44, teal(0.9));
  c.strokeStyle = teal(0.9);
  c.lineWidth = 3;
  const curve = [];
  for (let x = 0; x <= 382; x += 6) curve.push([24 + x, 196 - load(t - (382 - x) / 40)]);
  line(c, ...curve);
  c.fillStyle = teal(0.16);
  c.fillRect(24, 252, 382, 30);
  c.fillStyle = teal(0.85);
  c.fillRect(24, 252, 382 * 0.71, 30);
  write(c, '71%', 34, 274, 19, '#04201d');
}

// name in heroFilm.json: [width, height, painter]
export const DISPLAYS = {
  left: [640, 360, radar],
  mid: [640, 360, horizon],
  right: [640, 360, airframe],
  kla: [340, 410, waferMap],
  wem: [430, 310, power],
};
