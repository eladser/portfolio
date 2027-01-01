// The hero is one 310-frame shot rendered in Blender. Four scenes, each ending inside
// something that shows the next one: console monitor, wafer, battery controller display.
// Everything that depends on "where are we in the shot" lives here.

export const LAST = 309;

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Piecewise linear lookup through [x, y] points
export function lerpPoints(x, pts) {
  let i = 1;
  while (i < pts.length - 1 && x > pts[i][0]) i++;
  const [a, p] = pts[i - 1];
  const [b, q] = pts[i];
  return p + (q - p) * Math.min(1, Math.max(0, (x - a) / (b - a)));
}

// scroll progress -> frame: linger where there is something to read, run through the dives
const SCROLL = [[0, 0], [0.05, 6], [0.17, 30], [0.31, 86], [0.37, 101], [0.50, 142], [0.655, 198], [0.69, 205], [0.78, 215], [0.94, 276], [1, LAST]];
export const frameAt = (p) => lerpPoints(p, SCROLL);

// The text layers each keep their own 0..1 timing (see their window constants).
// These give every layer the progress value that belongs to a given frame.
const LAYERS = {
  header: [[0, 0], [9, 0.15]],
  hud: [[0, 0], [7, 0.10], [14, 0.18], [29, 0.30], [40, 0.38], [95, 0.42], [103, 0.50], [130, 0.65], [144, 0.73], [200, 0.77], [206, 0.85], [215, 0.88], [221, 0.93], [LAST, 0.93]],
  caption: [[0, 0], [79, 0.30], [87, 0.40], [96, 0.50], [186, 0.65], [195, 0.75], [201, 0.85], [LAST, 1]],
  code: [[0, 0], [28, 0.30], [40, 0.399], [87, 0.40], [104, 0.50], [130, 0.65], [144, 0.749], [199, 0.75], [212, 0.85], [224, 0.90], [232, 0.95], [LAST, 1]],
  year: [[0, 0], [46, 0.30], [100, 0.50], [150, 0.65], [210, 0.85], [262, 0.90], [276, 0.96], [LAST, 1]],
  timeline: [[0, 0], [30, 0.15], [85, 0.40], [87, 0.42], [140, 0.55], [197, 0.745], [199, 0.80], [272, 0.91], [277, 0.92], [LAST, 1]],
  future: [[278, 0.93], [298, 0.99]],
};
export const layerAt = (name, frame) => lerpPoints(frame, LAYERS[name]);

// The timeline steps aside while the picture fills the window
const TIMELINE_OPACITY = [[32, 1], [44, 0], [84, 0], [92, 1], [140, 1], [150, 0], [196, 0], [204, 1], [228, 1], [238, 0], [275, 0], [284, 1]];
export const timelineOpacity = (frame) => lerpPoints(frame, TIMELINE_OPACITY);

// 1 = picture runs edge to edge (dives and cuts), 0 = the machine stands free on the page
function cover(f) {
  if (f < 86) return smooth(30, 48, f);
  if (f < 198) return Math.max(1 - smooth(86, 106, f), smooth(134, 156, f));
  if (f < 276) return Math.max(1 - smooth(198, 212, f), smooth(226, 242, f));
  return 1;
}

// Portrait screens: [frame, cover, share of the film's width on screen, film x in the
// middle of the screen, height of the film's centre on screen]
const PORTRAIT = [
  [0, 0, 0.64, 0.585, 0.64], [5, 0, 0.64, 0.585, 0.62], [15, 0, 0.64, 0.58, 0.36], [30, 0, 0.66, 0.56, 0.36], [50, 1, 0.5, 0.5, 0.5],
  [70, 1, 0.5, 0.51, 0.5], [86, 1, 0.5, 0.555, 0.5], [102, 0, 0.5, 0.56, 0.34], [130, 0, 0.52, 0.56, 0.34], [146, 1, 0.5, 0.46, 0.5],
  [158, 1, 0.5, 0.42, 0.5], [178, 1, 0.5, 0.5, 0.5], [190, 1, 0.5, 0.51, 0.5], [198, 1, 0.5, 0.575, 0.5], [207, 0, 0.5, 0.57, 0.34], [217, 0, 0.54, 0.55, 0.34],
  [234, 1, 0.5, 0.46, 0.5], [256, 1, 0.5, 0.40, 0.5], [266, 1, 0.5, 0.42, 0.5], [276, 1, 0.5, 0.5, 0.5], [LAST, 1, 0.5, 0.5, 0.5],
];

export const isPortrait = () => window.innerWidth < 1024 && window.innerHeight > window.innerWidth;

const FW = 2560;
const FH = 1440;

// Where the film sits for a frame: scale, centre in px, and how much its edges are open
export function filmPose(frame) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const fill = Math.max(h / FH, w / FW);
  if (!isPortrait()) {
    const k = cover(frame);
    const fit = h / FH;
    // narrower windows: step right, out of the text's way
    const room = Math.max(120, w / 2 - 0.37 * FW * fit);
    const dx = (1 - k) * (frame < 86 || h < 500 ? 1 : 0.5) * Math.min(room, Math.max(0, (1750 - w) * 0.32));
    return { scale: fit + (fill - fit) * k, x: w / 2 + dx, y: h / 2, side: k, ends: 1 };
  }
  let i = 1;
  while (i < PORTRAIT.length - 1 && frame > PORTRAIT[i][0]) i++;
  const a = PORTRAIT[i - 1];
  const b = PORTRAIT[i];
  const t = smooth(a[0], b[0], frame);
  const [k, vis, fx, cy] = [1, 2, 3, 4].map((n) => a[n] + (b[n] - a[n]) * t);
  const fit = w / (FW * vis);
  const scale = fit + (fill - fit) * k;
  return { scale, x: w / 2 - (fx - 0.5) * FW * scale, y: h * cy, side: 1, ends: smooth(0.9, 1, k) };
}

// The background year follows the machine up on portrait screens
export const yearLift = (frame) => {
  if (!isPortrait()) return 0;
  return Math.min(1, (0.5 - filmPose(frame).y / window.innerHeight) / 0.16);
};

// Opacity of each live display; the middle monitor hands over to the next scene
export const DISPLAY_OPACITY = {
  left: () => 1,
  mid: (f) => 1 - smooth(34, 42, f),
  right: () => 1,
  kla: (f) => smooth(87, 96, f),
  wem: (f) => smooth(199, 208, f),
};

// The wafer map starts scanning once the camera has gone through the window
export const waferScanning = (f) => f > 175;

// One picture per scene, for browsers without WebCodecs. `hold` is the stretch of the
// camera framing that suits a picture that doesn't move.
export const STILLS = [
  { until: 86, frame: 0, hold: [0, 28], file: 'console' },
  { until: 198, frame: 107, hold: [107, 107], file: 'wafer-tool' },
  { until: 276, frame: 208, hold: [208, 208], file: 'battery' },
  { until: LAST + 1, frame: LAST, hold: [LAST, LAST], file: 'next' },
];
