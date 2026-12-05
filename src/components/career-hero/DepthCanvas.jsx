// Depth-parallax layer for one hero artifact. Replaces the flat <img> with a
// WebGL2 quad that offsets UVs by a DA3 depth map (white = near), so the still
// answers the pointer and the scrub with real parallax. The CSS pose transforms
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

const FRAG = `#version 300 es
precision mediump float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uShift;
in vec2 vUv;
out vec4 outColor;
void main() {
  float d = texture(uDepth, vUv).r;
  outColor = texture(uColor, vUv + uShift * (d - 0.5));
}`;

const AMP = 0.022; // max UV shift is AMP * 0.5 ≈ 1.1% of width — keep under the inpainting threshold

export function DepthCanvas({ src, depthSrc, progress, onLoad, className, style }) {
  const canvasRef = useRef(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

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
    const shiftLoc = gl.getUniformLocation(prog, 'uShift');

    let dead = false;
    let raf = 0;
    const ptr = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const onMove = (e) => {
      ptr.x = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const tex = (unit, img) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };

    Promise.all([loadBitmap(src), loadBitmap(depthSrc)]).then(([img, dep]) => {
      if (dead) return;
      tex(0, img);
      tex(1, dep);
      gl.viewport(0, 0, canvas.width, canvas.height);
      window.addEventListener('pointermove', onMove);

      const loop = () => {
        const p = progressRef.current;
        // Pointer leads; a small scrub-tied drift keeps the parallax alive
        // on touch devices and during pure keyboard/wheel scrolling.
        const tx = ptr.x * 0.7 + Math.sin(p * 6.28318) * 0.3;
        const ty = ptr.y * 0.5 + Math.cos(p * 6.28318) * 0.15;
        cur.x += (tx - cur.x) * 0.08;
        cur.y += (ty - cur.y) * 0.08;
        gl.uniform2f(shiftLoc, -cur.x * AMP, cur.y * AMP);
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
  }, [src, depthSrc]); // eslint-disable-line react-hooks/exhaustive-deps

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
