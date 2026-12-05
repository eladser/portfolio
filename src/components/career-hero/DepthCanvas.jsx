// Depth-parallax layer for one hero artifact. Replaces the flat <img> with a
// WebGL2 quad that offsets UVs by a DA3 depth map (white = near), so the still
// answers the pointer and the scrub with real parallax. On top of that, one
// fragment pass adds a slow depth-weighted light sweep and perspective-maps
// live telemetry (redrawn to a small 2d canvas every frame) onto the machine's
// screens — quads and painters live in heroScreens.js. The CSS pose transforms
// and the radial mask feathering stay on the element exactly like the <img>.

import { useEffect, useRef } from 'react';

// Artifacts unmount whenever their scroll window closes; cache decoded bitmaps
// so re-entering a chapter doesn't re-fetch + re-decode both textures.
const bitmaps = new Map();
function loadBitmap(src) {
  if (!bitmaps.has(src)) {
    // flipY here: UNPACK_FLIP_Y_WEBGL is ignored for ImageBitmap uploads per spec
    bitmaps.set(src, fetch(src).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: 'flipY' })));
  }
  return bitmaps.get(src);
}

const VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float(gl_VertexID << 1 & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// invBilinear is iq's quad-interior solver: which (u,v) of an arbitrary quad
// this fragment sits in. Good enough vs a true homography for gently-skewed
// product-shot screens.
const FRAG = `#version 300 es
precision mediump float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform sampler2D uTelem;
uniform vec2 uShift;
uniform float uTime;
uniform float uDark;   // 1 = screens are dead glass (pre-boot)
uniform float uLive;   // 0..1 telemetry brightness (boot flicker ramps this)
uniform int uQuadN;
uniform vec2 uQuads[12];
in vec2 vUv;
out vec4 outColor;

float cro(vec2 a, vec2 b) { return a.x * b.y - a.y * b.x; }
vec2 invBilinear(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d) {
  vec2 e = b - a, f = d - a, g = a - b + c - d, h = p - a;
  float k2 = cro(g, f);
  float k1 = cro(e, f) + cro(h, g);
  float k0 = cro(h, e);
  if (abs(k2) < 0.001) {
    return vec2((h.x * k1 + f.x * k0) / (e.x * k1 - g.x * k0), -k0 / k1);
  }
  float w = k1 * k1 - 4.0 * k0 * k2;
  if (w < 0.0) return vec2(-1.0);
  w = sqrt(w);
  float ik2 = 0.5 / k2;
  float v = (-k1 - w) * ik2;
  float u = (h.x - f.x * v) / (e.x + g.x * v);
  if (v < 0.0 || v > 1.0 || u < 0.0 || u > 1.0) {
    v = (-k1 + w) * ik2;
    u = (h.x - f.x * v) / (e.x + g.x * v);
  }
  return vec2(u, v);
}

void main() {
  float dep = texture(uDepth, vUv).r;
  vec2 uv = vUv + uShift * (dep - 0.5);
  vec4 col = texture(uColor, uv);
  // y-down image space, so quad corners can be given as measured in pixels
  vec2 pimg = vec2(uv.x, 1.0 - uv.y);
  // slow specular sweep; near surfaces catch more of it
  float band = dot(pimg, normalize(vec2(0.85, 0.4)));
  float sw = exp(-pow((band - fract(uTime * 0.09) * 1.8 + 0.4) / 0.10, 2.0));
  col.rgb += sw * (0.25 + 0.75 * dep) * 0.06;
  for (int i = 0; i < 3; i++) {
    if (i >= uQuadN) break;
    vec2 st = invBilinear(pimg, uQuads[i * 4], uQuads[i * 4 + 1], uQuads[i * 4 + 2], uQuads[i * 4 + 3]);
    if (st.x > 0.0 && st.x < 1.0 && st.y > 0.0 && st.y < 1.0) {
      vec2 tuv = vec2((st.x + float(i)) / float(uQuadN), st.y);
      vec3 telem = texture(uTelem, tuv).rgb;
      float edge = smoothstep(0.0, 0.03, st.x) * smoothstep(1.0, 0.97, st.x)
                 * smoothstep(0.0, 0.03, st.y) * smoothstep(1.0, 0.97, st.y);
      // image-space frequency so small screens get the same scanline density
      // as big ones instead of a moire mess
      float scan = 0.92 + 0.08 * sin(pimg.y * 880.0);
      // dead glass first (kills the baked-in screen art), telemetry over it
      col.rgb = mix(col.rgb, vec3(0.004, 0.012, 0.010), uDark * edge * 0.94);
      col.rgb = mix(col.rgb, telem * scan, 0.88 * edge * uLive);
      col.rgb += telem * 0.25 * edge * uLive;
    }
  }
  outColor = col;
}`;

const AMP = 0.022; // max UV shift is AMP * 0.5 ≈ 1.1% of width — keep under the inpainting threshold

// CRT boot: two false starts, then ramp to full. bt is 0..1 over the flicker.
const bootCurve = (bt) => {
  if (bt < 0.10) return 0.55;
  if (bt < 0.18) return 0.05;
  if (bt < 0.28) return 0.75;
  if (bt < 0.36) return 0.15;
  return Math.min(1, 0.15 + (bt - 0.36) * 1.6);
};

export function DepthCanvas({ src, depthSrc, screens, progress, vis = 1, onLoad, className, style }) {
  const canvasRef = useRef(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const visRef = useRef(vis);
  visRef.current = vis;

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return undefined;

    const sh = (type, srcCode) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, srcCode);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('DepthCanvas shader:', gl.getShaderInfoLog(s));
      }
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('DepthCanvas link:', gl.getProgramInfoLog(prog));
    }
    gl.useProgram(prog);
    gl.uniform1i(gl.getUniformLocation(prog, 'uColor'), 0);
    gl.uniform1i(gl.getUniformLocation(prog, 'uDepth'), 1);
    gl.uniform1i(gl.getUniformLocation(prog, 'uTelem'), 2);
    const shiftLoc = gl.getUniformLocation(prog, 'uShift');
    const timeLoc = gl.getUniformLocation(prog, 'uTime');
    const darkLoc = gl.getUniformLocation(prog, 'uDark');
    const liveLoc = gl.getUniformLocation(prog, 'uLive');

    let dead = false;
    let raf = 0;
    const ptr = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const onMove = (e) => {
      ptr.x = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const texParams = () => {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    const tex = (unit, img) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      texParams();
    };

    // Telemetry atlas: one 256px region per screen, redrawn + uploaded per frame
    let atlas = null;
    let actx = null;
    if (screens) {
      const n = screens.quads.length / 4;
      atlas = document.createElement('canvas');
      atlas.width = 256 * n;
      atlas.height = 256;
      actx = atlas.getContext('2d');
      gl.uniform1i(gl.getUniformLocation(prog, 'uQuadN'), n);
      gl.uniform2fv(gl.getUniformLocation(prog, 'uQuads'), new Float32Array(screens.quads.flat().map((v) => v / 1400)));
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
      texParams();
      // the atlas is minified ~5x onto the quads; without mipmaps small text
      // aliases into shimmer
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }

    Promise.all([loadBitmap(src), loadBitmap(depthSrc)]).then(([img, dep]) => {
      if (dead) return;
      tex(0, img);
      tex(1, dep);
      gl.viewport(0, 0, canvas.width, canvas.height);
      window.addEventListener('pointermove', onMove);

      let bootAt = 0;
      const loop = () => {
        const now = performance.now();
        const p = progressRef.current;
        // Screens are dead glass until the machine has (re)arrived, then they
        // boot with a CRT flicker. Remount per chapter entry = boots every time.
        if (!bootAt && visRef.current > 0.8) bootAt = now + 350;
        let dark = 1;
        let live = 0;
        if (bootAt && now >= bootAt) {
          const bt = (now - bootAt) / 900;
          if (bt < 1) { live = bootCurve(bt); }
          else if (bt < 1.33) { live = 1; dark = 1 - (bt - 1) * 3; }
          else { live = 1; dark = 0; }
        }
        gl.uniform1f(darkLoc, dark);
        gl.uniform1f(liveLoc, live);
        // Pointer leads; a small scrub-tied drift keeps the parallax alive
        // on touch devices and during pure keyboard/wheel scrolling.
        const tx = ptr.x * 0.7 + Math.sin(p * 6.28318) * 0.3;
        const ty = ptr.y * 0.5 + Math.cos(p * 6.28318) * 0.15;
        cur.x += (tx - cur.x) * 0.08;
        cur.y += (ty - cur.y) * 0.08;
        gl.uniform2f(shiftLoc, -cur.x * AMP, cur.y * AMP);
        gl.uniform1f(timeLoc, (now / 1000) % 3600);
        if (screens) {
          screens.draw(actx, now / 1000);
          gl.activeTexture(gl.TEXTURE2);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
          gl.generateMipmap(gl.TEXTURE_2D);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        raf = requestAnimationFrame(loop);
      };
      loop();
      if (onLoad) onLoad();
    });

    // No loseContext() here: StrictMode re-runs this effect on the same canvas
    // node, and a lost context never comes back. Chrome evicts detached
    // contexts LRU on its own once past the cap.
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [src, depthSrc, screens]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <canvas
      ref={canvasRef}
      width="1400"
      height="1400"
      className={className}
      style={style}
    />
  );
}
