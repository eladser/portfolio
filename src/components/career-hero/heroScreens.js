// Screen quads for each hero still (image pixel coords, TL TR BR BL per screen)
// and the telemetry drawn into them. Each screen gets a 256px-wide region of a
// shared atlas canvas; DepthCanvas perspective-maps the regions onto the quads
// in-shader. All numbers shown are generic plausible telemetry, not claims.

const TEAL = 'rgba(78,205,196,';
const RED = 'rgba(255,107,107,';

function seeded(n, seed) {
  const a = [];
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    a.push(s / 2147483647);
  }
  return a;
}

const BLIPS = seeded(8, 1337);
const DEFECTS = new Set(seeded(7, 99).map((v) => Math.floor(v * 256)));

function radar(ctx, t) {
  ctx.save();
  // the quad is wider than tall; stretch y so rings land circular on screen
  ctx.translate(128, 130);
  ctx.scale(1, 1.14);
  ctx.strokeStyle = TEAL + '0.28)';
  ctx.lineWidth = 1;
  for (const r of [34, 62, 90]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 6.2832);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-94, 0); ctx.lineTo(94, 0);
  ctx.moveTo(0, -94); ctx.lineTo(0, 94);
  ctx.stroke();
  const sweep = t * 0.9;
  for (let k = 0; k < 18; k++) {
    const a = sweep - k * 0.05;
    ctx.strokeStyle = TEAL + (0.4 * (1 - k / 18)).toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 90, Math.sin(a) * 90);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const ang = BLIPS[i] * 6.2832;
    const rr = 20 + BLIPS[i + 4] * 64;
    const dt = ((sweep - ang) % 6.2832 + 6.2832) % 6.2832;
    const al = Math.exp(-dt * 0.9);
    ctx.fillStyle = TEAL + (0.2 + 0.8 * al).toFixed(3) + ')';
    ctx.fillRect(Math.cos(ang) * rr - 2, Math.sin(ang) * rr - 2, 4, 4);
  }
  ctx.restore();
  ctx.fillStyle = TEAL + '0.7)';
  ctx.font = '11px monospace';
  ctx.fillText('TRK 04', 8, 16);
  ctx.fillText('RNG 18.2', 190, 16);
}

function horizon(ctx, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 256, 256);
  ctx.clip();
  ctx.save();
  ctx.translate(128, 118);
  ctx.rotate(Math.sin(t * 0.3) * 0.08);
  const pitch = Math.sin(t * 0.45) * 14;
  ctx.strokeStyle = TEAL + '0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-120, pitch); ctx.lineTo(120, pitch);
  ctx.stroke();
  ctx.strokeStyle = TEAL + '0.3)';
  ctx.lineWidth = 1;
  for (const dy of [-60, -30, 30, 60]) {
    ctx.beginPath();
    ctx.moveTo(-40, pitch + dy); ctx.lineTo(40, pitch + dy);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = TEAL + '0.9)';
  ctx.beginPath();
  ctx.moveTo(104, 118); ctx.lineTo(120, 118);
  ctx.moveTo(136, 118); ctx.lineTo(152, 118);
  ctx.stroke();
  ctx.strokeStyle = TEAL + '0.5)';
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) {
    const y = 214 + Math.sin(i * 0.3 + t * 2.2) * 6 + Math.sin(i * 0.13 - t * 1.1) * 4;
    if (i === 0) ctx.moveTo(i * 4, y); else ctx.lineTo(i * 4, y);
  }
  ctx.stroke();
  ctx.fillStyle = TEAL + '0.7)';
  ctx.font = '11px monospace';
  ctx.fillText('ALT 4120', 8, 16);
  ctx.fillText('HDG 221', 190, 16);
  ctx.restore();
}

const JET = [
  [128, 36], [136, 80], [194, 122], [194, 134], [138, 124], [134, 176],
  [160, 198], [160, 208], [128, 200], [96, 208], [96, 198], [122, 176],
  [118, 124], [62, 134], [62, 122], [120, 80],
];

function jet(ctx, t) {
  ctx.strokeStyle = TEAL + '0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  JET.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.stroke();
  const scanY = 36 + ((t * 0.4) % 1) * 172;
  ctx.strokeStyle = TEAL + '0.3)';
  ctx.beginPath();
  ctx.moveTo(40, scanY); ctx.lineTo(216, scanY);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const h = 16 + ((Math.sin(t * 1.3 + i * 2.1) + 1) / 2) * 36;
    ctx.fillStyle = TEAL + '0.5)';
    ctx.fillRect(226, 196 - h, 8, h);
  }
  ctx.fillStyle = TEAL + '0.7)';
  ctx.font = '11px monospace';
  ctx.fillText('AIRFRAME 07', 8, 16);
  ctx.fillText('SYS CHK OK', 8, 244);
}

export const HERO_SCREENS = {
  elbit: {
    quads: [
      [195, 336], [456, 326], [459, 562], [203, 572],
      [520, 347], [829, 345], [830, 560], [521, 562],
      [884, 356], [1093, 372], [1094, 553], [886, 566],
    ],
    draw(ctx, t) {
      ctx.fillStyle = '#071413';
      ctx.fillRect(0, 0, 768, 256);
      radar(ctx, t);
      ctx.save(); ctx.translate(256, 0); horizon(ctx, t); ctx.restore();
      ctx.save(); ctx.translate(512, 0); jet(ctx, t); ctx.restore();
    },
  },
  kla: {
    quads: [[838, 494], [958, 491], [960, 655], [840, 656]],
    draw(ctx, t) {
      ctx.fillStyle = '#0a1116';
      ctx.fillRect(0, 0, 256, 256);
      const cell = 13;
      ctx.save();
      // the quad is much taller than wide; squash y so the wafer stays round
      ctx.translate(128, 128);
      ctx.scale(1, 0.73);
      ctx.strokeStyle = TEAL + '0.4)';
      ctx.beginPath();
      ctx.arc(0, 0, 98, 0, 6.2832);
      ctx.stroke();
      const scanRow = Math.floor((t * 1.6) % 15) - 7;
      for (let gx = -7; gx < 8; gx++) {
        for (let gy = -7; gy < 8; gy++) {
          const px = gx * cell, py = gy * cell;
          if (Math.hypot(px + cell / 2, py + cell / 2) > 92) continue;
          const id = (gx + 8) * 16 + (gy + 8);
          if (DEFECTS.has(id)) {
            ctx.fillStyle = RED + '0.75)';
          } else {
            ctx.fillStyle = TEAL + (gy === scanRow ? '0.65)' : '0.22)');
          }
          ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
        }
      }
      ctx.restore();
      ctx.fillStyle = TEAL + '0.75)';
      ctx.font = '11px monospace';
      ctx.fillText('LOT A-2219', 8, 16);
      ctx.fillText('YLD ' + (98.3 + Math.sin(t * 0.07) * 0.2).toFixed(1), 186, 16);
      ctx.fillStyle = TEAL + '0.5)';
      ctx.fillRect(18, 240, ((t / 16) % 1) * 220, 3);
    },
  },
  wem: {
    quads: [[674, 466], [777, 464], [778, 545], [675, 547]],
    draw(ctx, t) {
      ctx.fillStyle = '#0c1311';
      ctx.fillRect(0, 0, 256, 256);
      const kw = 408 + Math.sin(t * 0.21) * 30 + Math.sin(t * 1.63) * 7;
      ctx.fillStyle = TEAL + '0.9)';
      ctx.font = '30px monospace';
      ctx.fillText(Math.round(kw) + ' kW', 22, 86);
      ctx.font = '11px monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillText('DISCHARGE', 24, 106);
      const soc = 71.5 - ((t % 240) / 240) * 1.2;
      ctx.fillText('SOC ' + soc.toFixed(1) + '%', 24, 138);
      ctx.strokeStyle = TEAL + '0.4)';
      ctx.strokeRect(24, 146, 208, 10);
      ctx.fillStyle = TEAL + '0.6)';
      ctx.fillRect(25, 147, 206 * (soc / 100), 8);
      ctx.strokeStyle = TEAL + '0.55)';
      ctx.beginPath();
      for (let i = 0; i <= 52; i++) {
        const y = 196 + Math.sin(i * 0.37 + t * 0.6) * 8 + Math.sin(i * 0.11 - t * 0.2) * 5;
        if (i === 0) ctx.moveTo(24 + i * 4, y); else ctx.lineTo(24 + i * 4, y);
      }
      ctx.stroke();
      ctx.fillStyle = TEAL + '0.8)';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(30 + i * 16, 236, 3, 0, 6.2832);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillText('GRID OK', 86, 240);
    },
  },
};
