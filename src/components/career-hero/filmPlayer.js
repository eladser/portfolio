/* global VideoDecoder, EncodedVideoChunk */
// Plays the hero film by scroll position. The film is raw H.264 with a keyframe every
// 4 frames, colour on top and a half-size matte below it; WebCodecs decodes single frames
// and WebGL draws them, only when the frame actually changes.

import film from '../../data/heroFilm.json';
import largeUrl from '../../assets/hero/film-1440.bin?url';
import smallUrl from '../../assets/hero/film-720.bin?url';
import { DISPLAYS } from './filmDisplays';
import { DISPLAY_OPACITY, LAST, STILLS, filmPose, waferScanning } from './filmTimeline';

const URLS = { hi: largeUrl, lo: smallUrl };
const KEY_EVERY = 4;

const VERT = `#version 300 es
out vec2 v;
void main() {
  vec2 p = vec2(float(gl_VertexID << 1 & 2), float(gl_VertexID & 2));
  v = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision mediump float;
uniform sampler2D film;
uniform vec2 open;   // 1 = no fade at the left/right, top/bottom edges
in vec2 v;
out vec4 o;
void main() {
  vec3 c = texture(film, vec2(v.x, v.y * 0.6666667)).rgb;
  float a = texture(film, vec2(v.x * 0.5, 0.6666667 + v.y * 0.3333333)).r;
  a = smoothstep(0.03, 0.97, a);
  c = max(c - 0.008, 0.0) * 1.008;
  float x = smoothstep(0.0, 0.07, v.x) * smoothstep(1.0, 0.93, v.x);
  float y = smoothstep(0.0, 0.05, v.y) * smoothstep(1.0, 0.86, v.y);
  o = vec4(c, a) * mix(x, 1.0, open.x) * mix(y, 1.0, open.y);
}`;

// CSS matrix3d that maps a w x h box onto four points (TL TR BR BL)
function toQuad(w, h, [x0, y0, x1, y1, x2, y2, x3, y3]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d;
  const k = (dx1 * sy - sx * dy1) / d;
  return `matrix3d(${(x1 - x0 + g * x1) / w},${(y1 - y0 + g * y1) / w},0,${g / w},${(x3 - x0 + k * x3) / h},${(y3 - y0 + k * y3) / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
}

// The large file only on computers whose screen can show it and that decode in hardware
async function pickSize() {
  if (navigator.connection?.saveData || window.innerWidth < 1024 || window.innerWidth * window.devicePixelRatio <= 1400) return 'lo';
  const { w, h, codec } = film.hi;
  const info = await navigator.mediaCapabilities?.decodingInfo({
    type: 'file',
    video: { contentType: `video/mp4; codecs="${codec}"`, width: w, height: h * 1.5, bitrate: 8e6, framerate: 60 },
  }).catch(() => null);
  return info?.supported && info.powerEfficient ? 'hi' : 'lo';
}

export function createFilm(root, { base, onReady, onFrame }) {
  const cam = root.appendChild(document.createElement('div'));
  cam.style.cssText = 'position:absolute;left:0;top:0;width:2560px;height:1440px;transform-origin:0 0;will-change:transform;opacity:0';
  const fillBox = 'position:absolute;inset:0;width:2560px;height:1440px;max-width:none';
  const img = cam.appendChild(new Image());
  img.alt = '';
  img.fetchPriority = 'high';
  img.style.cssText = fillBox;
  const cv = cam.appendChild(document.createElement('canvas'));
  cv.style.cssText = fillBox;

  const displays = Object.entries(DISPLAYS).map(([name, [w, h, paint]]) => {
    const el = cam.appendChild(document.createElement('canvas'));
    el.width = w;
    el.height = h;
    el.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;max-width:none;transform-origin:0 0;display:none`;
    return { name, w, h, paint, el, ctx: el.getContext('2d') };
  });

  const gone = new AbortController();
  let meta, at, bin, have = 0;          // the file: its index, frame offsets, bytes, bytes so far
  let dec, gl, edges, size;
  let want = 0, shown = 0, drawn = -1;  // frame asked for, frame on screen, frame in the canvas
  let goal = -1, last = -1, busy = false, asked = 0;
  let stills = false, errors = 0, clock = 0, visible = true;
  const times = [];

  const still = () => STILLS.find((s) => want < s.until);
  const fit = () => {
    const [from, to] = still().hold;
    const p = filmPose(stills ? Math.min(to, Math.max(from, want)) : shown);
    // the same edge fades the shader gives the film
    const x = p.side < 1 ? 'transparent, #000 7% 93%, transparent' : '#000, #000';
    const y = p.ends < 1 ? 'transparent, #000 5% 86%, transparent' : '#000, #000';
    img.style.mask = `linear-gradient(90deg, ${x}) intersect, linear-gradient(${y})`;
    cam.style.transform = `translate(${p.x - 1280 * p.scale}px,${p.y - 720 * p.scale}px) scale(${p.scale})`;
  };

  // Displays and zoom follow the frame on screen, not the scroll, so they can't drift apart
  const place = () => {
    const quads = film.quads[shown];
    for (const d of displays) {
      const a = quads[d.name] ? DISPLAY_OPACITY[d.name](shown) : 0;
      d.el.style.display = a ? '' : 'none';
      if (!a) continue;
      d.el.style.opacity = a;
      d.el.style.transform = toQuad(d.w, d.h, quads[d.name].map((v, i) => v * (i % 2 ? 1440 : 2560)));
    }
    fit();
  };

  const paint = (all) => {
    for (const d of displays) if (all || d.el.style.display !== 'none') d.paint(d.ctx, clock, waferScanning(shown));
  };

  const showStill = () => {
    const s = still();
    if (img.dataset.file === s.file) { fit(); return; }
    img.dataset.file = s.file;
    img.removeAttribute('srcset');
    img.src = `${base}assets/hero/${s.file}.webp`;
    img.style.display = '';
    cam.animate([{ opacity: 0 }, { opacity: 1 }], 400);
    shown = s.frame;
    place();
  };
  const fallBack = () => {
    stills = true;
    if (dec?.state === 'configured') dec.close();
    cv.style.display = 'none';
    showStill();
    onFrame(LAST);
  };

  const setupGl = () => {
    gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
    if (!gl) return false;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    edges = gl.getUniformLocation(prog, 'open');
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return true;
  };

  const draw = (frame) => {
    const p = filmPose(frame.timestamp);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame);
    gl.uniform2f(edges, p.side, p.ends);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    drawn = shown = frame.timestamp;
    img.style.display = 'none';
    place();
  };

  const output = (frame) => {
    const hit = frame.timestamp === goal;
    if (hit && !gl.isContextLost()) {
      draw(frame);
      times.push(performance.now() - asked);
    }
    frame.close();
    if (!hit) return;
    busy = false;
    errors = 0;
    // decoding can't keep up with the large file after all: switch to the small one
    if (size === 'hi' && times.length >= 6 && times.slice(-6).sort((a, b) => a - b)[2] > 28) load('lo').catch(fail);
    else pump();
  };

  const openDecoder = () => {
    dec = new VideoDecoder({
      output,
      // browsers take the decoder back from tabs left in the background; the next scroll opens a new one
      error: () => { busy = false; if (++errors > 3) fallBack(); },
    });
    dec.configure({ codec: meta.codec, codedWidth: meta.w, codedHeight: meta.h * 1.5, optimizeForLatency: true });
    last = -1;
  };

  function pump() {
    if (stills || busy || !meta || gl.isContextLost()) return;
    let g = want;
    while (g > 0 && at[g + 1] > have) g--;   // still downloading: go as far as we have
    if (g === drawn || at[g + 1] > have) return;
    if (dec?.state !== 'configured') openDecoder();
    busy = true;
    goal = g;
    asked = performance.now();
    let i = g - (g % KEY_EVERY);
    if (last < g && last >= i) i = last + 1;
    for (; i <= g; i++) {
      dec.decode(new EncodedVideoChunk({ type: i % KEY_EVERY ? 'delta' : 'key', timestamp: i, data: bin.subarray(at[i], at[i + 1]) }));
    }
    last = g;
  }

  async function load(name) {
    size = name;
    if (dec?.state === 'configured') dec.close();
    meta = film[name];
    at = meta.sizes.reduce((a, n) => (a.push(a[a.length - 1] + n), a), [0]);
    bin = new Uint8Array(at[at.length - 1]);
    have = 0;
    drawn = -1;
    busy = false;
    cv.width = meta.w;
    cv.height = meta.h;
    gl.viewport(0, 0, meta.w, meta.h);
    const res = await fetch(URLS[name], { signal: gone.signal, priority: 'low' });
    if (!res.ok) throw new Error(`hero film: ${res.status}`);
    const reader = res.body.getReader();
    let frames = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (size !== name) { reader.cancel(); return; }
      if (done) return;
      bin.set(value, have);
      have += value.length;
      while (frames < LAST && at[frames + 2] <= have) frames++;
      onFrame(frames);
      pump();
    }
  }

  const start = async () => {
    cam.style.opacity = '';   // not before the picture: the displays would float on their own
    onReady();
    if (gone.signal.aborted) return;
    const slowNet = navigator.connection && /2g|3g/.test(navigator.connection.effectiveType);
    const ok = !slowNet && 'VideoDecoder' in window && setupGl()
      && (await VideoDecoder.isConfigSupported({ codec: film.lo.codec, codedWidth: film.lo.w, codedHeight: film.lo.h * 1.5 }).catch(() => null))?.supported;
    if (!ok) { fallBack(); return; }
    const name = await pickSize();
    if (!gone.signal.aborted) await load(name);
  };
  const fail = (e) => {
    if (gone.signal.aborted) return;
    console.warn(e);
    fallBack();
  };

  img.onload = img.onerror = () => { img.onload = img.onerror = null; start().catch(fail); };
  img.dataset.file = 'console';
  img.sizes = '(max-width: 640px) 320px, 1920px';
  img.srcset = `${base}assets/hero/console-960.webp 960w, ${base}assets/hero/console.webp 1920w`;

  cv.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: gone.signal });
  cv.addEventListener('webglcontextrestored', () => { setupGl(); gl.viewport(0, 0, cv.width, cv.height); drawn = -1; busy = false; pump(); }, { signal: gone.signal });
  window.addEventListener('resize', () => { drawn = -1; fit(); pump(); }, { signal: gone.signal });

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(root);
  const timer = setInterval(() => {
    if (document.hidden || !visible) return;
    clock += 0.1;
    paint();
  }, 100);
  place();
  paint(true);
  document.fonts?.ready.then(() => paint(true));

  return {
    seek(frame) {
      want = Math.min(LAST, Math.max(0, Math.round(frame)));
      if (stills) showStill(); else pump();
    },
    destroy() {
      gone.abort();
      clearInterval(timer);
      io.disconnect();
      if (dec?.state === 'configured') dec.close();
      cam.remove();
    },
  };
}
