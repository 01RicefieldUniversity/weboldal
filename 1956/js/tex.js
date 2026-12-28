// Procedural textures (canvas) – facades, roofs, pavements, icons
import * as THREE from 'three';

let seed = 1956;
export const rs = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
export const setSeed = s => { seed = s; };

export function canvasTex(w, h, fn, opt = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (opt.srgb !== false) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const noise = (g, w, h, n, a, cols = ['#000', '#fff']) => { for (let i = 0; i < n; i++) { g.globalAlpha = rs() * a; g.fillStyle = cols[i % cols.length]; const s = 1 + rs() * 3; g.fillRect(rs() * w, rs() * h, s, s); } g.globalAlpha = 1; };

const BASE = { ecl: '#d9d1bd', szec: '#e3d7b4', hotel: '#e9dfc4', poor: '#cdc3aa', bauhaus: '#e6e2d6', panel: '#b8b4a6', brutal: '#8b8b87', gov: '#a7a498', station: '#d8b250', church: '#e3c766' };
const cache = {};
export function facade(style, floors) {
  const key = style + floors; if (cache[key]) return cache[key];
  const BW = 96, FH = 128, cols = 4, W = BW * cols, H = FH * floors;
  const ce = document.createElement('canvas'); ce.width = W; ce.height = H; const e = ce.getContext('2d'); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  setSeed(style.length * 977 + floors * 131);
  const map = canvasTex(W, H, (g) => {
    g.fillStyle = BASE[style]; g.fillRect(0, 0, W, H);
    noise(g, W, H, 2500, 0.10);
    for (let i = 0; i < 14; i++) { g.globalAlpha = 0.05 + rs() * 0.07; g.fillStyle = '#3a3026'; const x = rs() * W; g.fillRect(x, rs() * H * 0.5, 2 + rs() * 5, H * (0.2 + rs() * 0.5)); } g.globalAlpha = 1;
    const glass = '#262c33', lit = (x, y, w, h, p) => { if (rs() < p) { e.fillStyle = rs() < 0.5 ? '#ffcf86' : '#f2b25c'; e.fillRect(x, y, w, h); } };
    const win = (x, y, w, h, frame, arch) => {
      g.fillStyle = frame; g.fillRect(x - 5, y - 5, w + 10, h + 10);
      if (arch) { g.beginPath(); g.arc(x + w / 2, y, w / 2 + 5, Math.PI, 0); g.fill(); }
      g.fillStyle = glass; g.fillRect(x, y, w, h); if (arch) { g.beginPath(); g.arc(x + w / 2, y, w / 2, Math.PI, 0); g.fill(); }
      g.fillStyle = 'rgba(160,180,200,0.18)'; g.fillRect(x, y, w / 2 - 1, h * 0.45);
      g.fillStyle = frame; g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x, y + h * 0.33, w, 3);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 5, y + h + 5, w + 10, 3);
    };
    for (let fl = 0; fl < floors; fl++) {
      const y0 = H - (fl + 1) * FH;
      for (let b = 0; b < cols; b++) {
        const x0 = b * BW;
        if (style === 'ecl' || style === 'szec' || style === 'hotel') {
          if (fl === 0) {
            g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(x0, y0, BW, FH); g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1.5; for (let y = y0 + 8; y < y0 + FH; y += 16) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + BW, y); g.stroke(); }
            if (b === 1) { g.fillStyle = '#3b2a1c'; g.fillRect(x0 + 24, y0 + 44, 48, 84); g.beginPath(); g.arc(x0 + 48, y0 + 44, 24, Math.PI, 0); g.fill(); g.fillStyle = '#20160e'; g.fillRect(x0 + 46, y0 + 30, 3, 98); }
            else { g.fillStyle = '#4a3a2a'; g.fillRect(x0 + 10, y0 + 30, 76, 14); g.fillStyle = glass; g.fillRect(x0 + 12, y0 + 46, 72, 62); g.fillStyle = 'rgba(170,190,205,0.2)'; g.fillRect(x0 + 12, y0 + 46, 30, 30); g.fillStyle = '#5c4a38'; g.fillRect(x0 + 46, y0 + 46, 3, 62); lit(x0 + 12, y0 + 46, 72, 62, 0.18); }
            g.fillStyle = 'rgba(60,50,40,0.5)'; g.fillRect(x0, y0 + FH - 12, BW, 12);
          } else {
            const arch = style !== 'ecl' ? true : (fl === floors - 1 && floors > 3);
            win(x0 + 30, y0 + 34, 36, 70, style === 'hotel' ? '#f4eedb' : '#efe7d4', arch); lit(x0 + 30, y0 + 34, 36, 70, 0.3);
            if (style === 'ecl' && fl === 1) { g.fillStyle = '#efe7d4'; g.beginPath(); g.moveTo(x0 + 22, y0 + 26); g.lineTo(x0 + 48, y0 + 12); g.lineTo(x0 + 74, y0 + 26); g.fill(); }
            else if (style === 'ecl') { g.fillStyle = '#efe7d4'; g.fillRect(x0 + 22, y0 + 20, 52, 6); }
            if (style !== 'ecl') { g.strokeStyle = style === 'hotel' ? '#5f8a6a' : '#b08a3c'; g.lineWidth = 3; g.beginPath(); g.arc(x0 + 48, y0 + 34, 30, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x0 + 48, y0 + 112, 4, 0, 7); g.fill(); }
            if ((b + fl) % 4 === 1 && fl > 0) { g.fillStyle = '#2a2a2a'; g.fillRect(x0 + 18, y0 + 100, 60, 3); for (let k = 0; k < 9; k++) g.fillRect(x0 + 19 + k * 7, y0 + 100, 2, 22); g.fillRect(x0 + 16, y0 + 122, 64, 4); }
            g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x0, y0 + FH - 5, BW, 3); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x0, y0 + FH - 2, BW, 2);
            if (style === 'hotel') { g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x0, y0, 5, FH); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x0 + 5, y0, 2, FH); }
          }
        } else if (style === 'poor') {
          g.fillStyle = 'rgba(70,55,40,0.55)'; g.fillRect(x0, y0 + FH - 16, BW, 16);
          if (b === 2) { g.fillStyle = '#4c3826'; g.fillRect(x0 + 30, y0 + 40, 36, 76); g.fillStyle = '#2f2216'; g.fillRect(x0 + 47, y0 + 40, 2, 76); }
          else { win(x0 + 30, y0 + 40, 36, 46, '#6a5038'); lit(x0 + 30, y0 + 40, 36, 46, 0.3); }
          if (rs() < 0.6) { g.fillStyle = 'rgba(150,90,60,0.55)'; g.beginPath(); g.ellipse(x0 + rs() * BW, y0 + 90 + rs() * 20, 8 + rs() * 12, 5 + rs() * 8, 0, 0, 7); g.fill(); }
          g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x0, y0, BW, 6);
        } else if (style === 'bauhaus') {
          g.fillStyle = glass; g.fillRect(x0 + 8, y0 + 40, 80, 46); g.fillStyle = 'rgba(170,190,205,0.2)'; g.fillRect(x0 + 8, y0 + 40, 80, 14); g.fillStyle = '#f5f2ea'; for (let k = 1; k < 4; k++) g.fillRect(x0 + 8 + k * 20 - 1, y0 + 40, 2, 46); lit(x0 + 8, y0 + 40, 39, 46, 0.3); lit(x0 + 49, y0 + 40, 39, 46, 0.25);
          g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x0, y0 + FH - 3, BW, 3);
          if (b % 2 === 0 && fl > 0) { g.fillStyle = '#cfcabb'; g.fillRect(x0 + 2, y0 + 90, 92, 26); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x0 + 2, y0 + 116, 92, 4); }
        } else if (style === 'panel') {
          win(x0 + 26, y0 + 38, 44, 52, '#d9d5c8'); lit(x0 + 26, y0 + 38, 44, 52, 0.33);
          g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x0, y0 + FH - 2, BW, 2); if (fl === 0) { g.fillStyle = 'rgba(40,40,40,0.35)'; g.fillRect(x0, y0 + FH - 20, BW, 20); }
        } else if (style === 'brutal') {
          g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x0 + 10, y0 + 30, 76, 62); g.fillStyle = glass; g.fillRect(x0 + 14, y0 + 36, 68, 52); g.fillStyle = '#6f6f6c'; g.fillRect(x0 + 47, y0 + 36, 3, 52); lit(x0 + 14, y0 + 36, 68, 52, 0.22);
          g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x0, y0, BW, 4); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x0, y0 + 4, BW, 3); g.fillRect(x0, y0, 3, FH);
        } else if (style === 'gov') {
          win(x0 + 30, y0 + 26, 36, 84, '#c3c0b4'); lit(x0 + 30, y0 + 26, 36, 84, 0.2);
          g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x0, y0, 12, FH); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x0 + 12, y0, 3, FH);
          if (fl === 0) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x0, y0 + FH - 22, BW, 22); }
        } else if (style === 'station') {
          win(x0 + 30, y0 + 44, 36, 60, '#a8562f', true); lit(x0 + 30, y0 + 44, 36, 60, 0.4);
          g.fillStyle = '#a8562f'; g.fillRect(x0, y0 + FH - 6, BW, 6); if (fl === 0) { g.fillStyle = 'rgba(120,70,40,0.6)'; g.fillRect(x0, y0 + FH - 18, BW, 18); }
          g.fillStyle = 'rgba(168,86,47,0.8)'; g.fillRect(x0, y0, 5, FH);
        } else if (style === 'church') {
          if (b % 2 === 0) { win(x0 + 34, y0 + 30, 28, 70, '#f6f1e2', true); lit(x0 + 34, y0 + 30, 28, 70, 0.5); }
          g.fillStyle = '#f6f1e2'; g.fillRect(x0, y0, 7, FH); g.fillRect(x0, y0, BW, 7); g.fillStyle = 'rgba(90,80,60,0.5)'; g.fillRect(x0, y0 + FH - 14, BW, 14);
        }
      }
    }
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 0, W, 5); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, 5, W, 5);
  });
  const em = new THREE.CanvasTexture(ce); em.wrapS = em.wrapT = THREE.RepeatWrapping; em.colorSpace = THREE.SRGBColorSpace;
  return cache[key] = { map, em };
}

export const roofTile = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#7c4b38'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { g.fillStyle = `rgba(${rs() < 0.5 ? '40,20,10' : '200,120,90'},${rs() * 0.22})`; g.fillRect(x + ((y / 8) % 2) * 4, y, 7, 7); } g.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 1.5); });
export const roofFlat = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5b5852'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, 0.14);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${i % 2 ? '255,250,235' : '0,0,0'},0.05)`; g.fillRect(i * 32, 0, 32, h); g.fillStyle = 'rgba(20,18,16,0.35)'; g.fillRect(i * 32, 0, 1.5, h); }
  for (let i = 0; i < 14; i++) { const x = rs() * w, y = rs() * h, r = 8 + rs() * 22; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 3 ? 'rgba(30,28,26,0.28)' : 'rgba(190,185,170,0.22)'); gr.addColorStop(1, i % 3 ? 'rgba(30,28,26,0)' : 'rgba(190,185,170,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
export const asphalt = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5d584f'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, 0.14, ['#000', '#c9bfa8', '#3a352c']); });
export const slabs = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#99948a'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, 0.1); g.strokeStyle = 'rgba(50,48,44,0.55)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${rs() < 0.5 ? 0 : 255},${rs() < 0.5 ? 0 : 255},${rs() < 0.5 ? 0 : 240},0.05)`; g.fillRect((i % 4) * 64, Math.floor(i / 4) * 64, 64, 64); } });
export const keramit = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6e5a22'; g.fillRect(0, 0, w, h); const bw = 32, bh = 16; for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw; c++) { const x = c * bw + (r % 2) * bw / 2, y = r * bh; const l = 52 + rs() * 16; g.fillStyle = `hsl(${42 + rs() * 7},${36 + rs() * 14}%,${l - 6}%)`; g.fillRect(x + 1, y + 1, bw - 2, bh - 2); g.fillStyle = 'rgba(255,255,220,0.22)'; g.fillRect(x + 2, y + 2, bw - 6, 3); } noise(g, w, h, 1200, 0.1); });
export const sand = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#cfb679'; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, 0.18, ['#8a7440', '#f0e0a8']); });
export const sandbag = () => canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#b3a074'; g.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let c = -1; c < 4; c++) { const x = c * 40 + (r % 2) * 20, y = r * 16; g.fillStyle = `hsl(42,${24 + rs() * 12}%,${50 + rs() * 12}%)`; g.beginPath(); g.ellipse(x + 20, y + 8, 19, 7.5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,50,30,0.5)'; g.stroke(); } });
export const brick = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#8f8676'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { g.fillStyle = `hsl(${12 + rs() * 12},${35 + rs() * 20}%,${32 + rs() * 16}%)`; g.fillRect(c * 16 + (r % 2) * 8 + 1, r * 8 + 1, 14, 6); } noise(g, w, h, 900, 0.2); });
export const cobbleGrey = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#3d3d3d'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = `hsl(210,4%,${46 + rs() * 22}%)`; g.fillRect(c * 16 + 1.5, r * 16 + 1.5, 13, 13); } });
export const water = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#56707a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.strokeStyle = `rgba(${rs() < 0.5 ? '205,225,232' : '22,42,54'},${0.04 + rs() * 0.1})`; g.lineWidth = 1 + rs() * 2; const x = rs() * w, y = rs() * h, l = 10 + rs() * 46; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + rs() * 4 - 2, x + l, y); g.stroke(); } });
// tileable ripple normal map (sum of periodic waves), raw pixel data
export const waterNormal = () => { const n = 256, d = new Uint8Array(n * n * 4), W = []; for (let i = 0; i < 14; i++) W.push([Math.round((rs() - 0.5) * 10), 2 + Math.round(rs() * 14), rs() * 6.28, 0.25 + rs() * 0.75]);
  const H = (x, y) => { let v = 0; for (const [kx, ky, ph, a] of W) v += a / (1 + Math.abs(ky) * 0.25) * Math.sin((kx * x + ky * y) / n * 6.2832 + ph); return v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * 1.6, dy = (H(x, y + 1) - H(x, y - 1)) * 1.6, l = Math.hypot(dx, dy, 1), k = (y * n + x) * 4; d[k] = (-dx / l * 0.5 + 0.5) * 255; d[k + 1] = (-dy / l * 0.5 + 0.5) * 255; d[k + 2] = (1 / l * 0.5 + 0.5) * 255; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
// generic windowed wall for the distant, non-interactive houses (4 bays x 4 floors per wall)
export const farFacade = () => { const lit = []; const draw = em => (g, w, h) => { g.fillStyle = em ? '#000' : '#e9e3d6'; g.fillRect(0, 0, w, h); if (!em) { noise(g, w, h, 500, 0.06); g.fillStyle = 'rgba(70,55,40,0.5)'; g.fillRect(0, 0, w, 5); g.fillStyle = 'rgba(60,50,40,0.35)'; g.fillRect(0, h - 12, w, 12); }
    let i = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++, i++) { const x = 8 + c * 31, y = 12 + r * 28; if (em) { if (lit[i] === undefined) lit[i] = rs() < 0.3; if (lit[i]) { g.fillStyle = '#ffcf80'; g.fillRect(x, y, 14, 18); } } else { g.fillStyle = '#c9c1b0'; g.fillRect(x - 2, y - 2, 18, 22); g.fillStyle = '#39404a'; g.fillRect(x, y, 14, 18); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x + 6.5, y, 1, 18); } } };
  const map = canvasTex(128, 128, draw(false)), emissive = canvasTex(128, 128, draw(true)); return { map, emissive }; };
export const gravel = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#5a5248'; g.fillRect(0, 0, w, h); noise(g, w, h, 3500, 0.3, ['#2e2a25', '#8f8576', '#6b5a48']); g.fillStyle = '#3b2c20'; for (let y = 4; y < h; y += 16) g.fillRect(0, y, w, 6); });
export const carpet = () => canvasTex(128, 192, (g, w, h) => { g.fillStyle = '#7d1a1a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b46a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.strokeStyle = '#1d2a4a'; g.strokeRect(14, 14, w - 28, h - 28); for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#d9b46a' : '#1d2a4a'; g.beginPath(); const cy = 48 + i * 48; g.moveTo(64, cy - 20); g.lineTo(88, cy); g.lineTo(64, cy + 20); g.lineTo(40, cy); g.fill(); g.fillStyle = '#b33a2a'; g.beginPath(); g.arc(64, cy, 6, 0, 7); g.fill(); } }, {});
// Built as raw (non-premultiplied) pixel data: a canvas gradient with very low alpha loses its colour to 8-bit premultiplication and shows up as rainbow speckles in Safari.
export const soft = () => { const n = 64, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.min(1, Math.hypot(x - 31.5, y - 31.5) / 32), a = r < 0.4 ? 1 - r / 0.4 * 0.45 : 0.55 * (1 - (r - 0.4) / 0.6), k = (y * n + x) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = Math.round(a * 255); } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
export function textTex(text, opt = {}) {
  const fs = opt.size || 44, pad = 14; const c = document.createElement('canvas'); let g = c.getContext('2d'); g.font = `${opt.weight || 700} ${fs}px Georgia, 'Times New Roman', serif`;
  const w = Math.ceil(g.measureText(text).width) + pad * 2; c.width = w; c.height = fs + pad * 2; g = c.getContext('2d'); g.font = `${opt.weight || 700} ${fs}px Georgia, 'Times New Roman', serif`;
  if (opt.bg) { g.fillStyle = opt.bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = opt.border || '#2a2018'; g.lineWidth = 4; g.strokeRect(2, 2, c.width - 4, c.height - 4); }
  g.textBaseline = 'middle'; if (!opt.bg) { g.strokeStyle = 'rgba(0,0,0,0.75)'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeText(text, pad, c.height / 2); }
  g.fillStyle = opt.color || '#fff'; g.fillText(text, pad, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { aspect: c.width / c.height }; return t;
}
