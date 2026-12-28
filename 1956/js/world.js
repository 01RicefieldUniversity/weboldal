// 3D scene: map, lighting, fog, camera, picking, effects
import * as THREE from 'three';
import * as TX from './tex.js';
import { mats, makeBuilding, makeRuin, makeSandbags, makeUnit, ringMesh, bHeight } from './models.js';
import { BUILDINGS, ROADS, GRAPH, BOUNDS, MARKET, PARK, PARK2, PLAYGROUND, LOTS, LENIN, VILLANY, SIDEWALKS, BANK, FARBANK, TRAMLINE, RAIL_Y, RAIL_X, nearestRoad, inRect, wx, wz } from './mapdata.js';
import { tramPos } from './game.js';

// ---- world-space edge fog: everything outside the playfield fades into autumn haze ----
const cxm = (BOUNDS.x0 + BOUNDS.x1) / 2, czm = (BOUNDS.z0 + BOUNDS.z1) / 2, hxm = (BOUNDS.x1 - BOUNDS.x0) / 2 - 10, hzm = (BOUNDS.z1 - BOUNDS.z0) / 2 - 10;
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogW;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z; vFogW = (inverse(viewMatrix) * mvPosition).xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW; uniform float fogDensity; uniform float fogNear; uniform float fogFar;\n#endif';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
 float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
 vec2 fd = max(abs(vFogW.xz - vec2(${cxm.toFixed(1)}, ${czm.toFixed(1)})) - vec2(${hxm.toFixed(1)}, ${hzm.toFixed(1)}), 0.0);
 float fe = smoothstep(0.0, 460.0, length(fd)) * (1.0 - 0.45 * smoothstep(30.0, 200.0, vFogW.y));
 fogFactor = clamp(max(fogFactor, fe * 0.9), 0.0, 1.0);
 gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`;

const V3 = THREE.Vector3, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const P = (g, m, sh = true) => { const o = new THREE.Mesh(g, m); o.castShadow = sh; o.receiveShadow = true; return o; };

export class World {
  constructor(canvas) {
    this.canvas = canvas; const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.FogExp2(0xb9b6ad, 0.00085);
    this.camera = new THREE.PerspectiveCamera(38, 1, 3, 9000);
    this.cam = { x: 0, z: 30, dist: 520, yaw: 0, yawT: 0, tx: 0, tz: 30, td: 520 };
    this.tl = new THREE.TextureLoader(); this.M = mats(); this.soft = TX.soft();
    this.b = {}; this.ent = new Map(); this.parts = []; this.pool = []; this.tracers = []; this.anims = []; this.smokers = []; this.lights = [];
    this.detail = new THREE.Group(); this.scene.add(this.detail); this.labels = []; this.signs = []; this.sat = 1; this.time = 0; this.shake = 0;
    this.sel = null; this.night = 0;
    this.initPost(); this.initLights(); this.buildGround(); this.buildRoads(); this.buildBuildings(); this.buildProps(); this.buildScenery(); this.buildQuay(); this.buildFog(); this.buildLabels(); this.buildTraffic();
    this.ray = new THREE.Raycaster(); this.resize();
  }

  // ---------- renderer / post ----------
  initPost() {
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthBuffer: true });
    this.postScene = new THREE.Scene(); this.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postMat = new THREE.ShaderMaterial({
      uniforms: { tD: { value: this.rt.texture }, sat: { value: 1 }, time: { value: 0 }, grain: { value: 0.02 }, vig: { value: 0.25 }, tint: { value: new V3(1, 1, 1) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `uniform sampler2D tD; uniform float sat, time, grain, vig; uniform vec3 tint; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time) * 43758.5453); }
        void main(){ vec3 c = texture2D(tD, vUv).rgb; float mx = max(c.r, max(c.g, c.b));
          float hot = smoothstep(1.15, 2.4, mx); float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
          vec3 d = mix(vec3(l) * tint, c, mix(sat, 1.25, hot)); d = mix(d, d * d * 1.15, (1.0 - min(sat, 1.0)) * 0.22 * (1.0 - hot));
          d = d / (1.0 + d * 0.32) * 1.22; d = pow(max(d, 0.0), vec3(1.0 / 2.2));
          vec2 q = vUv - 0.5; d *= 1.0 - vig * dot(q, q) * 2.2; d += (h(vUv * 800.0) - 0.5) * grain; gl_FragColor = vec4(d, 1.0); }`,
      depthTest: false, depthWrite: false,
    });
    this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMat));
  }
  resize() { const w = innerWidth, h = innerHeight, pr = this.renderer.getPixelRatio(); this.renderer.setSize(w, h, false); this.rt.setSize(Math.floor(w * pr), Math.floor(h * pr)); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  initLights() {
    this.hemi = new THREE.HemisphereLight(0xcfd8e6, 0x6a5d4a, 1.0); this.scene.add(this.hemi);
    const s = this.sun = new THREE.DirectionalLight(0xfff0d8, 2.6); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.6; this.scene.add(s); this.scene.add(s.target);
    for (let i = 0; i < 5; i++) { const l = new THREE.PointLight(0xff8a30, 0, 160, 1.6); l.userData.life = 0; this.scene.add(l); this.lights.push(l); }
    const sky = this.sky = new THREE.Mesh(new THREE.SphereGeometry(7000, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x7f93ad) }, hor: { value: new THREE.Color(0xb9b6ad) } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'uniform vec3 top, hor; varying vec3 vP; void main(){ float t = clamp(normalize(vP).y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(hor, top, pow(t, 0.7)), 1.0); }' }));
    this.scene.add(sky);
  }

  // ---------- static world ----------
  tex(url, rep) { const t = this.tl.load(url); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.repeat.set(rep, rep); return t; }
  plane(x0, z0, x1, z1, y, mat, rep) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); if (rep) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / rep, uv.getY(i) * (z1 - z0) / rep); }
    const o = P(g, mat, false); o.rotation.x = -Math.PI / 2; o.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); this.scene.add(o); return o;
  }
  buildGround() {
    const std = o => new THREE.MeshStandardMaterial({ roughness: 0.95, ...o });
    const ga = TX.asphalt(); const gm = std({ map: ga });
    // land west of the Danube
    const sh = new THREE.Shape(); sh.moveTo(-4000, 3000); sh.lineTo(BANK[0][0], 3000); BANK.forEach(p => sh.lineTo(p[0], -p[1])); sh.lineTo(BANK[BANK.length - 1][0], -3000); sh.lineTo(-4000, -3000);
    const g = new THREE.ShapeGeometry(sh); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 30, uv.getY(i) / 30);
    const land = P(g, gm, false); land.rotation.x = -Math.PI / 2; this.scene.add(land); this.ground = land;
    // quay wall + water + Buda side
    for (let i = 0; i < BANK.length - 1; i++) { const a = BANK[i], b = BANK[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const w = P(new THREE.PlaneGeometry(l, 5), this.M.stone, false); w.position.set((a[0] + b[0]) / 2, -2.5, (a[1] + b[1]) / 2); w.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI; w.material.side = 2; this.scene.add(w); }
    this.waterTex = TX.water(); this.waterTex.repeat.set(40, 80); this.waterN = TX.waterNormal(); this.waterN.repeat.set(26, 110); const wm = this.waterMat = new THREE.MeshStandardMaterial({ map: this.waterTex, normalMap: this.waterN, normalScale: new THREE.Vector2(0.9, 0.9), color: 0x93aab2, roughness: 0.2, metalness: 0.3 });
    const water = P(new THREE.PlaneGeometry(1400, 6000), wm, false); water.rotation.x = -Math.PI / 2; water.position.set(FARBANK - 500, -3, 0); this.scene.add(water);
    this.plane(FARBANK, -3000, FARBANK + 3000, 3000, -0.5, gm, 30);
    // sidewalks, parks, lots, market
    const sw = std({ map: TX.slabs() }); for (const r of SIDEWALKS) this.plane(r.x0, r.z0, r.x1, r.z1, 0.12, sw, 8);
    const lv = this.tex('assets/tex/leaves.jpg'); const pm = std({ map: lv, color: 0xd8c9a8 });
    this.plane(PARK.x0, PARK.z0, PARK.x1, PARK.z1, 0.14, pm, 14); this.plane(PARK2.x0, PARK2.z0, PARK2.x1 - 14, PARK2.z1, 0.16, pm, 14);
    { const q = [[4480, 380], [7700, 380], [7100, 2360], [4480, 2360]].map(p => [wx(p[0]), wz(p[1])]), sh2 = new THREE.Shape(); q.forEach((p, i) => i ? sh2.lineTo(p[0], -p[1]) : sh2.moveTo(p[0], -p[1])); const g2 = new THREE.ShapeGeometry(sh2), u2 = g2.attributes.uv; for (let i = 0; i < u2.count; i++) u2.setXY(i, u2.getX(i) / 14, u2.getY(i) / 14); const o2 = P(g2, pm, false); o2.rotation.x = -Math.PI / 2; o2.position.y = 0.13; this.scene.add(o2); } // green strip north of the avenue, cut back along the diagonal so it never covers the road
    this.plane(MARKET.x0, MARKET.z0, MARKET.x1, MARKET.z1, 0.16, std({ map: TX.cobbleGrey(), color: 0xb5ad9c }), 5);
    const dirt = std({ map: ga, color: 0x9a8262 }); for (const l of LOTS) this.plane(l.x0, l.z0, l.x1, l.z1, 0.15, dirt, 12);
    this.plane(PLAYGROUND.x0, PLAYGROUND.z0, PLAYGROUND.x1, PLAYGROUND.z1, 0.2, std({ map: TX.sand() }), 6);
    // railway yard
    const gr = std({ map: TX.gravel() }); this.plane(RAIL_X[0], RAIL_Y[0] - 5, RAIL_X[1], RAIL_Y[3] + 5, 0.1, gr, 4);
    for (const z of RAIL_Y) for (const o of [-0.75, 0.75]) { const r = P(new THREE.BoxGeometry(RAIL_X[1] - RAIL_X[0], 0.18, 0.14), this.M.steel, false); r.position.set((RAIL_X[0] + RAIL_X[1]) / 2, 0.22, z + o); this.scene.add(r); }
    for (let i = 0; i < 5; i++) { const z = wz(900 - i * 160), a = -0.18; const r = P(new THREE.BoxGeometry(900, 0.5, 5), gr, false); r.position.set(wx(1500) - 250, 0.06, z); r.rotation.y = a; this.scene.add(r); }
  }
  buildRoads() {
    const cob = this.tex('assets/tex/cobble.jpg'); const std = o => new THREE.MeshStandardMaterial(o);
    const mc = std({ map: cob, color: 0xc9c6c0, roughness: 0.82 }), mk = std({ map: TX.keramit(), roughness: 0.3, metalness: 0.12, color: 0xd8cfb4 });
    ROADS.forEach((r, ri) => {
      for (let i = 0; i < r.pts.length - 1; i++) {
        const a = r.pts[i], b = r.pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]) + r.width * 0.9;
        const g = new THREE.PlaneGeometry(r.width, len); const uv = g.attributes.uv, s = r.keramit ? 5 : 7; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * r.width / s, uv.getY(k) * len / s);
        const o = P(g, r.keramit ? mk : mc, false); o.rotation.x = -Math.PI / 2; o.rotation.z = -Math.atan2(b[0] - a[0], -(b[1] - a[1])); o.rotation.order = 'YXZ'; o.rotation.set(-Math.PI / 2, Math.atan2(b[0] - a[0], b[1] - a[1]), 0);
        o.position.set((a[0] + b[0]) / 2, 0.03 + ri * 0.006 + (r.keramit ? 0.05 : 0), (a[1] + b[1]) / 2); this.scene.add(o);
      }
    });
    // tram rails (double track) + overhead poles
    const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.18, 8, 6), this.M.steel, 200); let pc = 0; const dm = new THREE.Object3D();
    for (let i = 0; i < TRAMLINE.length - 1; i++) {
      const a = TRAMLINE[i], b = TRAMLINE[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), rot = Math.atan2(b[0] - a[0], b[1] - a[1]), nx = Math.cos(rot), nz = -Math.sin(rot);
      for (const off of [-3.4, -1.9, 1.9, 3.4]) { const o = P(new THREE.BoxGeometry(0.16, 0.1, len + 0.5), this.M.steel, false); o.position.set((a[0] + b[0]) / 2 + nx * off, 0.3, (a[1] + b[1]) / 2 + nz * off); o.rotation.y = rot; this.scene.add(o); }
      for (let d = 15; d < len && pc < 200; d += 38) { dm.position.set(a[0] + (b[0] - a[0]) * d / len, 4, a[1] + (b[1] - a[1]) * d / len); dm.updateMatrix(); pm.setMatrixAt(pc++, dm.matrix); }
    }
    pm.count = pc; this.detail.add(pm);
  }
  buildBuildings() {
    BUILDINGS.forEach((d, i) => { const mesh = makeBuilding(d, i); mesh.userData.pick = { type: 'building', id: d.id }; this.scene.add(mesh); this.b[d.id] = { d, i, mesh, sig: '', h: bHeight(d) }; });
    this.pickB = BUILDINGS.map(d => this.b[d.id].mesh.userData.body); BUILDINGS.forEach(d => this.b[d.id].mesh.userData.body.userData.pick = { type: 'building', id: d.id });
    const SG = { kozert: 'KÖZÉRT', pharm: 'GYÓGYSZERTÁR', tailor: 'SZABÓ', vas: 'VASEDÉNY' }, TG = { hq: 'NEMZETŐRSÉG', cafe: 'KÁVÉHÁZ', rest: 'ÉTTEREM', station: 'PÁLYAUDVAR', gov: 'PÁRTHÁZ' };
    for (const d of BUILDINGS) { const txt = SG[d.shop] || TG[d.type] || (d.id === 'hotel2' ? 'SZÁLLODA' : null); if (txt) this.sign(txt, d.x, bHeight(d) + 9, d.z, d.type === 'hq' ? '#ffffff' : '#f6e7b8', d.id); }
    this.sign('PIAC · KÖZÉRT', MARKET.x, 12, MARKET.z, '#f6e7b8');
  }
  sign(text, x, y, z, color, bid) { const t = TX.textTex(text, { size: 40, bg: 'rgba(40,30,22,0.92)', color, border: '#c9b98a' }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, depthTest: false, transparent: true })); s.scale.set(5 * t.userData.aspect, 5, 1); s.position.set(x, y, z); s.userData.base = 5; s.userData.asp = t.userData.aspect; s.userData.bid = bid; s.renderOrder = 5; this.scene.add(s); this.signs.push(s); }
  buildProps() {
    const M = this.M, add = o => { this.scene.add(o); return o; };
    // trees and bushes
    const spots = []; TX.setSeed(42); const rr = TX.rs;
    const scatter = (r, n, m = 6) => { for (let i = 0; i < n; i++) { const x = r.x0 + m + rr() * (r.x1 - r.x0 - 2 * m), z = r.z0 + m + rr() * (r.z1 - r.z0 - 2 * m); if (inRect(PLAYGROUND, x, z, 3)) continue; spots.push([x, z, 0.8 + rr() * 0.7]); } };
    scatter(PARK, 70); scatter({ x0: PARK2.x0, x1: PARK2.x1 - 16, z0: PARK2.z0, z1: PARK2.z1 }, 14, 3); scatter({ x0: wx(4480), z0: wz(380), x1: wx(7700), z1: wz(2360) }, 0);
    for (const r of [ROADS[0], ROADS[1]]) for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; for (let d = 20; d < L; d += 26) for (const s of [-1, 1]) { const x = a[0] + (b[0] - a[0]) * d / L + nx * s * (r.width / 2 + 3), z = a[1] + (b[1] - a[1]) * d / L + nz * s * (r.width / 2 + 3); if (BUILDINGS.some(q => inRect(q, x, z, 2)) || (nearestRoad(x, z, 60) || { d: 99 }).d < 9) continue; spots.push([x, z, 0.8 + rr() * 0.3]); } }
    for (const l of LOTS) scatter(l, 4, 4);
    for (let i = 0; i < 30; i++) spots.push([wx(4600 + rr() * 3000), wz(300 + rr() * 1500), 0.8 + rr() * 0.5].map((v, k) => v));
    const ok = spots.filter(s => { if (BUILDINGS.some(q => inRect(q, s[0], s[1], 3))) return false; const nr = nearestRoad(s[0], s[1], 60); return !nr || nr.d > nr.road.width / 2 + 1.5; });
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.45, 6, 6), M.brown, ok.length), crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(4.2, 1), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), ok.length * 2);
    const dm = new THREE.Object3D(), col = new THREE.Color(), pal = [0xd98a1e, 0xc8641a, 0xe0b030, 0xa8481c, 0x8a7a2a, 0xb85a28, 0xd9a03a];
    ok.forEach((s, i) => { dm.position.set(s[0], 3 * s[2], s[1]); dm.scale.setScalar(s[2]); dm.rotation.set(0, rr() * 6, 0); dm.updateMatrix(); trunk.setMatrixAt(i, dm.matrix); for (let k = 0; k < 2; k++) { dm.position.set(s[0] + (rr() - 0.5) * 3, (7.5 + k * 2.6) * s[2], s[1] + (rr() - 0.5) * 3); dm.scale.set(s[2] * (1 - k * 0.25), s[2] * 0.8 * (1 - k * 0.2), s[2] * (1 - k * 0.25)); dm.updateMatrix(); crown.setMatrixAt(i * 2 + k, dm.matrix); crown.setColorAt(i * 2 + k, col.setHex(pal[Math.floor(rr() * pal.length)]).multiplyScalar(0.8 + rr() * 0.3)); } });
    trunk.castShadow = crown.castShadow = true; add(trunk); add(crown);
    const bs = []; for (let i = 0; i < 90; i++) { const x = PARK.x0 + 4 + rr() * (PARK.x1 - PARK.x0 - 8), z = PARK.z0 + 4 + rr() * (PARK.z1 - PARK.z0 - 8); if (!inRect(PLAYGROUND, x, z, 2)) bs.push([x, z]); } for (let i = 0; i < 16; i++) bs.push([PARK2.x0 + rr() * (PARK2.x1 - PARK2.x0 - 18), PARK2.z0 + rr() * (PARK2.z1 - PARK2.z0)]);
    const bush = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.6, 1), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), bs.length); bs.forEach((s, i) => { dm.position.set(s[0], 0.9, s[1]); dm.scale.set(1 + rr(), 0.7 + rr() * 0.4, 1 + rr()); dm.rotation.set(0, rr() * 6, 0); dm.updateMatrix(); bush.setMatrixAt(i, dm.matrix); bush.setColorAt(i, col.setHex(rr() < 0.5 ? 0x6a6a2c : 0x7a4a24).multiplyScalar(0.8 + rr() * 0.4)); }); bush.castShadow = true; add(bush);
    // playground
    const pg = new THREE.Group(); pg.position.set(PLAYGROUND.x, 0, PLAYGROUND.z); const B = (w, h, d, m, x, y, z) => { const o = P(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); pg.add(o); return o; };
    B(9, 0.5, 9, M.wood, -3, 0.3, -3); B(8.2, 0.52, 8.2, new THREE.MeshStandardMaterial({ map: TX.sand() }), -3, 0.32, -3); B(0.2, 3.2, 0.2, M.steel, 5, 1.6, 2); B(0.2, 3.2, 0.2, M.steel, 9, 1.6, 2); B(4.4, 0.2, 0.2, M.steel, 7, 3.2, 2); B(0.6, 0.1, 0.4, M.wood, 6, 0.9, 2); B(0.6, 0.1, 0.4, M.wood, 8, 0.9, 2); const sl = B(1, 0.15, 5, M.red, 4, 1.4, -6); sl.rotation.x = 0.5; B(0.15, 2.6, 0.15, M.steel, 4, 1.3, -8.3); add(pg);
    // market stalls
    const awn = [M.red, M.green, M.cream, M.brown]; for (let ix = 0; ix < 5; ix++) for (let iz = 0; iz < 6; iz++) { const x = MARKET.x0 + 9 + ix * (MARKET.x1 - MARKET.x0 - 18) / 4, z = MARKET.z0 + 10 + iz * (MARKET.z1 - MARKET.z0 - 20) / 5; const s = new THREE.Group(); s.position.set(x, 0, z); const t = P(new THREE.BoxGeometry(5, 1, 2.4), M.wood); t.position.y = 0.6; s.add(t); const a = P(new THREE.BoxGeometry(5.6, 0.15, 3.4), awn[(ix + iz) % 4]); a.position.y = 3; a.rotation.x = 0.18; s.add(a); for (const px of [-2.6, 2.6]) { const p = P(new THREE.BoxGeometry(0.12, 3, 0.12), M.wood); p.position.set(px, 1.5, 1.2); s.add(p); } add(s); }
    // Lenin statue / crater, traffic tower
    this.lenin = makeUnit('lenin'); this.lenin.position.set(LENIN.x, 0, LENIN.z); this.lenin.traverse(o => o.userData.pick = { type: 'lenin' }); add(this.lenin);
    this.crater = makeUnit('crater'); this.crater.position.set(LENIN.x, 0, LENIN.z); this.crater.visible = false; add(this.crater);
    this.zone = ringMesh(LENIN.r, 0xb8a878, 0.3, 1.6, 128); this.zone.position.set(LENIN.x, 0.4, LENIN.z); add(this.zone);
    this.villany = makeUnit('villany'); this.villany.position.set(VILLANY.x, 0, VILLANY.z); this.villany.traverse(o => o.userData.pick = { type: 'villany' }); add(this.villany);
    this.sentry = makeUnit('squad', 1); this.sentry.position.set(VILLANY.x, 6, VILLANY.z); this.sentry.scale.setScalar(0.8); this.sentry.visible = false; add(this.sentry);
    // street lamps (detail) + night glow sprites
    const lp = []; ROADS.forEach(r => { if (r.narrow) return; for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; for (let d = 12; d < L; d += 44) { const s = (Math.round(d / 44) % 2) ? 1 : -1; const x = a[0] + (b[0] - a[0]) * d / L + nx * s * (r.width / 2 + 0.8), z = a[1] + (b[1] - a[1]) * d / L + nz * s * (r.width / 2 + 0.8); if (inRect(BOUNDS, x, z, 60) && !BUILDINGS.some(q => inRect(q, x, z, 0.5))) lp.push([x, z]); } } });
    const lamp = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.16, 6.5, 6), M.black, lp.length); lp.forEach((s, i) => { dm.position.set(s[0], 3.25, s[1]); dm.scale.setScalar(1); dm.rotation.set(0, 0, 0); dm.updateMatrix(); lamp.setMatrixAt(i, dm.matrix); }); this.detail.add(lamp);
    const pos = new Float32Array(lp.length * 3); lp.forEach((s, i) => pos.set([s[0], 6.6, s[1]], i * 3)); const pg2 = new THREE.BufferGeometry(); pg2.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.lampGlow = new THREE.Points(pg2, new THREE.PointsMaterial({ map: this.soft, color: new THREE.Color(2.2, 1.5, 0.7), size: 9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); add(this.lampGlow);
    { const pgq = new THREE.PlaneGeometry(30, 30); pgq.rotateX(-Math.PI / 2); const o = new THREE.Object3D(); // light pools lie flat on the pavement
      this.lampPool = new THREE.InstancedMesh(pgq, new THREE.MeshBasicMaterial({ map: this.soft, color: new THREE.Color(0.5, 0.31, 0.11), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), lp.length);
      lp.forEach((s, i) => { o.position.set(s[0], 0.3, s[1]); o.updateMatrix(); this.lampPool.setMatrixAt(i, o.matrix); }); add(this.lampPool); }
    // static wagons + train
    for (const [x, zi, m] of [[wx(900), 3, M.brown], [wx(1700), 3, M.green], [wx(300), 0, M.brown], [wx(2400), 0, M.red]]) { const w = P(new THREE.BoxGeometry(11, 2.8, 2.9), m); w.position.set(x, 2.3, RAIL_Y[zi]); add(w); }
    this.train = makeUnit('loco'); this.train.rotation.y = Math.PI / 2; this.train.position.set(-2000, 0.2, RAIL_Y[1]); this.train.visible = false; this.train.userData.state = 0; add(this.train);
    this.tramStop = null;
  }
  buildQuay() {
    // embankment furniture: railing, mooring bollards, stairs to the water, pontoon and barges
    const M = this.M, posts = [], bolls = [], dm = new THREE.Object3D(), add = o => this.scene.add(o), zLim = 1150;
    for (let i = 0; i < BANK.length - 1; i++) { let [ax, az] = BANK[i], [bx, bz] = BANK[i + 1]; const L0 = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L0, uz = (bz - az) / L0;
      let t0 = 0, t1 = L0; if (Math.abs(uz) > 1e-6) { const ta = (-zLim - az) / uz, tb = (zLim - az) / uz; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb)); } if (t1 - t0 < 4) continue;
      const nx = uz, nz = -ux, rot = Math.atan2(ux, uz), len = t1 - t0, mx = ax + ux * (t0 + t1) / 2 - nx * 0.35, mz = az + uz * (t0 + t1) / 2 - nz * 0.35;
      for (const y of [0.55, 1.05]) { const r = P(new THREE.BoxGeometry(0.09, 0.09, len), M.steel, false); r.position.set(mx, y, mz); r.rotation.y = rot; add(r); }
      const cap = P(new THREE.BoxGeometry(1.1, 0.3, len), M.stone, false); cap.position.set(mx, 0.1, mz); cap.rotation.y = rot; add(cap);
      for (let t = t0; t <= t1; t += 3.5) posts.push([ax + ux * t - nx * 0.35, az + uz * t - nz * 0.35]);
      for (let t = t0 + 14; t < t1; t += 38) bolls.push([ax + ux * t - nx * 2.2, az + uz * t - nz * 2.2]);
    }
    const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), M.steel, posts.length); posts.forEach((p, i) => { dm.position.set(p[0], 0.6, p[1]); dm.updateMatrix(); pm.setMatrixAt(i, dm.matrix); }); add(pm);
    const bm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.34, 0.75, 8), M.black, bolls.length); bolls.forEach((p, i) => { dm.position.set(p[0], 0.4, p[1]); dm.updateMatrix(); bm.setMatrixAt(i, dm.matrix); }); bm.castShadow = true; add(bm);
    // on the straight southern quay (water towards +x): stairs, pontoon, barges
    const qx = BANK[BANK.length - 1][0], B = (w, h, d, m, x, y, z, sh = true) => { const o = P(new THREE.BoxGeometry(w, h, d), m, sh); o.position.set(x, y, z); add(o); return o; };
    for (const z of [wz(4700), wz(7600), wz(10600)]) { for (let k = 0; k < 8; k++) B(0.8, 0.4, 7, M.stone, qx + 0.4 + k * 0.8, -0.2 - k * 0.38, z, false); B(7, 0.5, 9, M.stone, qx + 10, -3.05, z, false); }
    const pz = wz(7600); B(9, 0.7, 22, M.wood, qx + 18.5, -2.75, pz + 3); for (const dz of [-6, 12]) B(0.3, 2.4, 0.3, M.dark, qx + 22.6, -1.9, pz + dz);
    const barge = (x, z, len, hull, cabin) => { const g = new THREE.Group(); g.position.set(x, -3, z); const b = P(new THREE.BoxGeometry(8.5, 2.2, len), hull); b.position.y = 0.9; g.add(b);
      const bow = P(new THREE.CylinderGeometry(4.25, 4.25, 2.2, 3, 1, false, 0, Math.PI * 2), hull); bow.position.set(0, 0.9, -len / 2 - 2.1); bow.rotation.y = Math.PI; g.add(bow);
      const hold = P(new THREE.BoxGeometry(6.6, 0.5, len * 0.6), M.dark); hold.position.set(0, 2.15, -len * 0.1); g.add(hold); const c = P(new THREE.BoxGeometry(5.5, 2.6, 5.5), cabin); c.position.set(0, 3.3, len / 2 - 4.2); g.add(c);
      const rf = P(new THREE.BoxGeometry(6.2, 0.25, 6.2), M.dark); rf.position.set(0, 4.7, len / 2 - 4.2); g.add(rf); const f = P(new THREE.CylinderGeometry(0.45, 0.55, 3, 8), M.black); f.position.set(0, 6.2, len / 2 - 4.2); g.add(f); add(g); this.boats.push(g); return g; };
    this.boats = []; barge(qx + 28.5, pz + 3, 34, M.brown, M.cream); barge(qx + 16, wz(11900), 28, M.black, M.green); const far = barge(qx + 150, wz(5600), 40, M.black, M.cream); far.rotation.y = 0.12;
  }
  buildScenery() {
    // distant, non-interactive city: rows of houses, Buda bank and Gellért Hill
    const M = this.M, boxes = []; TX.setSeed(7); const rr = TX.rs;
    const row = (x0, z0, x1, z1, step) => { for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) { if (rr() < 0.12) continue; const w = step * (0.55 + rr() * 0.3), d = step * (0.55 + rr() * 0.3), h = 9 + rr() * 14; boxes.push([x + rr() * 8, z + rr() * 8, w, h, d]); } };
    row(BOUNDS.x0 - 1500, BOUNDS.z0 - 200, BOUNDS.x0 - 12, BOUNDS.z1 + 900, 46); row(BOUNDS.x0, BOUNDS.z1 + 40, wx(7300), BOUNDS.z1 + 1300, 46);
    row(wx(1800), BOUNDS.z0 - 1300, wx(8000), BOUNDS.z0 - 30, 50); row(FARBANK + 30, -2200, FARBANK + 150, wz(4200), 44); row(FARBANK + 30, wz(9600), FARBANK + 900, 2400, 46); row(FARBANK + 520, -2200, FARBANK + 1500, wz(3600), 50);
    const ff = TX.farFacade(), wallM = this.farMat = new THREE.MeshStandardMaterial({ roughness: 1, map: ff.map, emissiveMap: ff.emissive, emissive: 0xffffff, emissiveIntensity: 0 }), capM = new THREE.MeshStandardMaterial({ roughness: 1, color: 0x8a7f72 }); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), [wallM, wallM, capM, capM, wallM, wallM], boxes.length), rm = new THREE.InstancedMesh(new THREE.ConeGeometry(0.72, 1, 4), new THREE.MeshStandardMaterial({ color: 0x70483a, roughness: 1 }), boxes.length); const dm = new THREE.Object3D(), c = new THREE.Color();
    boxes.forEach((b, i) => { dm.rotation.set(0, 0, 0); dm.position.set(b[0], b[3] / 2, b[1]); dm.scale.set(b[2], b[3], b[4]); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); im.setColorAt(i, c.setHSL(0.09 + rr() * 0.05, 0.12 + rr() * 0.2, 0.52 + rr() * 0.22)); dm.position.y = b[3] + 2; dm.scale.set(b[2], 4, b[4]); dm.rotation.y = Math.PI / 4; dm.updateMatrix(); rm.setMatrixAt(i, dm.matrix); });
    this.scene.add(im, rm);
    // Gellért Hill
    const hg = new THREE.PlaneGeometry(1300, 1500, 40, 44); hg.rotateX(-Math.PI / 2); const p = hg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const u = (x + 650) / 1300, d = Math.hypot((x + 250) / 520, z / 620); let y = Math.max(0, 1 - d * d) * 175 * Math.min(1, u * 9); y += (Math.sin(x * 0.03) + Math.cos(z * 0.04 + x * 0.01)) * 6 * Math.min(1, y / 40); p.setY(i, y); }
    hg.computeVertexNormals(); const hill = P(hg, new THREE.MeshStandardMaterial({ color: 0x77693f, roughness: 1, flatShading: true }), false); hill.position.set(FARBANK + 650, -1, wz(6900)); this.scene.add(hill);
    const cit = P(new THREE.BoxGeometry(150, 14, 46), M.stone, false); cit.position.set(FARBANK + 400, 176, wz(6900)); this.scene.add(cit);
    const st = P(new THREE.CylinderGeometry(1.5, 3, 34, 6), M.stone, false); st.position.set(FARBANK + 330, 196, wz(7500)); this.scene.add(st);
    const ht = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(11, 0), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 160);
    for (let i = 0; i < 160; i++) { const x = (rr() - 0.5) * 1000 - 120, z = (rr() - 0.5) * 1200, u = (x + 650) / 1300, d = Math.hypot((x + 250) / 520, z / 620), y = Math.max(0, 1 - d * d) * 175 * Math.min(1, u * 9); dm.rotation.set(0, 0, 0); dm.position.set(hill.position.x + x, y + 4, hill.position.z + z); dm.scale.setScalar(y > 8 ? 0.7 + rr() : 0.001); dm.updateMatrix(); ht.setMatrixAt(i, dm.matrix); ht.setColorAt(i, c.setHex([0xb8741e, 0x8a6a22, 0x9a4a1c, 0x6a6a2a][i % 4])); }
    this.scene.add(ht);
    // industrial ruins in the railway yard
    for (let i = 0; i < 9; i++) { const x = wx(900 + rr() * 2800), z = wz(250 + rr() * 1100), w = 14 + rr() * 22, h = 5 + rr() * 9; const o = P(new THREE.BoxGeometry(w, h, 10 + rr() * 10), M.brick); o.material = M.brick; o.position.set(x, h / 2, z); o.rotation.y = -0.18; this.scene.add(o); if (i % 3 === 0) { const ch = P(new THREE.CylinderGeometry(1.2, 1.8, 30, 8), M.brick); ch.position.set(x + 8, 15, z + 6); this.scene.add(ch); } }
  }
  buildFog() {
    this.puffs = []; TX.setSeed(99); const mat = () => new THREE.SpriteMaterial({ map: this.soft, color: 0xd6d2c8, transparent: true, opacity: 0.2, depthWrite: false, fog: false });
    for (let i = 0; i < 34; i++) { const s = new THREE.Sprite(mat()); const k = 70 + TX.rs() * 110; s.scale.set(k * 1.8, k * 0.5, 1); s.position.set(BOUNDS.x0 + TX.rs() * (BOUNDS.x1 - BOUNDS.x0), 7 + TX.rs() * 14, BOUNDS.z0 + TX.rs() * (BOUNDS.z1 - BOUNDS.z0)); s.userData = { v: 0.6 + TX.rs() * 1.4, o: 0.1 + TX.rs() * 0.16, ph: TX.rs() * 6 }; this.scene.add(s); this.puffs.push(s); }
  }
  buildLabels() {
    const mk = (name, x, z, rot) => { const t = TX.textTex(name, { size: 46, color: '#fff8e0' }); const m = new THREE.Mesh(new THREE.PlaneGeometry(5.5 * t.userData.aspect, 5.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, fog: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, rot, 0); m.position.set(x, 0.6, z); m.userData.rot = rot; this.scene.add(m); this.labels.push(m); };
    for (const r of ROADS) for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 50) continue; const n = Math.max(1, Math.round(L / 260)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (!inRect(BOUNDS, x, z)) continue; mk(r.name, x + (r.tram ? (b[1] - a[1]) / L * 10 : 0), z - (r.tram ? (b[0] - a[0]) / L * 10 : 0), Math.atan2(b[0] - a[0], b[1] - a[1]) - Math.PI / 2); } }
    mk('Rókusi tér', PARK.x, PARK.z + 8, 0); mk('Duna', wx(9300), wz(7000), -Math.PI / 2);
  }
  buildTraffic() {
    this.trucks = []; for (let i = 0; i < 3; i++) { const t = makeUnit('truck'); const n = GRAPH.nodes[(i * 7 + 3) % GRAPH.nodes.length]; t.position.set(n.x, 0.1, n.z); t.userData = { node: n.id, tx: n.x, tz: n.z, v: 0 }; this.scene.add(t); this.trucks.push(t); }
    this.tramM = [0, 1].map(i => { const t = makeUnit('tram'); t.traverse(o => o.userData.pick = { type: 'tram', i }); this.scene.add(t); return t; });
  }

  // ---------- state -> visuals ----------
  sync(G) {
    const S = G.S; if (!S) return; const cl = this.cam.dist < 300;
    for (const id in this.b) {
      const v = this.b[id], s = S.b[id]; const sig = `${s.dead}|${s.hp}|${s.fort}`;
      if (sig !== v.sig) {
        const first = v.sig === ''; v.sig = sig;
        if (s.dead && !v.ruin) { v.ruin = makeRuin(v.d, s, v.i); v.ruin.userData.pick = { type: 'ruin', id }; this.scene.add(v.ruin); if (first || !v.collapsing) { v.mesh.visible = false; } else v.ruin.visible = false; if (v.bags) v.bags.visible = false; }
        if (!s.dead) { const body = v.mesh.userData.body, base = body.userData.base, a = body.geometry.attributes.color, max = s.fort ? 10 : 3, f = 1 - 0.55 * clamp((max - s.hp) / max, 0, 1); for (let i = 0; i < base.length; i++) a.array[i] = base[i] * f; a.needsUpdate = true; v.dmg = clamp((max - s.hp) / max, 0, 1); }
        if (s.fort && !s.dead && !v.bags) { v.bags = makeSandbags(v.d); this.scene.add(v.bags); }
      }
      v.mesh.userData.detail.visible = cl;
    }
    this.lenin.visible = S.lenin === 'ok'; this.crater.visible = S.lenin !== 'ok'; this.zone.visible = S.lenin === 'ok' && S.battle.started; this.sentry.visible = S.guard.sentry;
    // trams
    S.trams.forEach((t, i) => { const m = this.tramM[i]; if (S.tram.derailed) { m.visible = i === 0; if (i === 0) { m.position.set(S.tram.x, 1.2, S.tram.z); m.rotation.set(0, S.tram.rot + 1.2, 1.25); } return; } m.visible = !t.hidden; const p = tramPos(Math.max(0, Math.min(t.s, 1e5))); const off = t.dir >= 0 ? 2.65 : -2.65; m.position.set(p.x + Math.cos(p.rot) * off, 0.3, p.z - Math.sin(p.rot) * off); m.rotation.set(0, p.rot + (t.dir < 0 ? Math.PI : 0), 0); });
    // entities
    const seen = new Set(); const ensure = (key, kind, n, pick, ring) => { seen.add(key); let e = this.ent.get(key); if (!e || e.userData.n !== n) { if (e) this.scene.remove(e); e = makeUnit(kind, n); e.userData.n = n; e.traverse(o => { o.userData.pick = pick; }); if (ring) { const r = ringMesh(ring[0], ring[1], 0.75); r.userData.pick = pick; e.add(r); e.userData.ring = r; r.scale.setScalar(1 / e.scale.x); } this.scene.add(e); this.ent.set(key, e); } return e; };
    for (const u of S.units) { const e = ensure('u' + u.id, u.kind, u.n, { type: 'unit', id: u.id }, [u.kind === 'moto' ? 3.5 : 5, 0xe8e2c8]); e.position.set(u.x, 0.2, u.z); e.rotation.y = u.dir; e.userData.ring.material.color.setHex(this.sel === 'u' + u.id ? 0xffffff : (u.mode === 'patrol' ? 0x9aa58a : 0xe8dcae)); e.userData.ring.material.opacity = this.sel === 'u' + u.id ? 1 : 0.55; }
    for (const u of S.enemies) { const e = ensure('e' + u.id, u.kind, Math.ceil(u.hp), { type: 'enemy', id: u.id }, [u.kind === 'inf' ? 6 : 7, 0x1a1a1a]); e.position.set(u.x, 0.2 + (S.sim < u.slip ? Math.sin(this.time * 9) * 0.1 : 0), u.z); e.rotation.y = u.dir + (S.sim < u.slip ? Math.sin(this.time * 3) * 0.5 : 0); if ((u.smoke || u.hp < 45) && u.kind !== 'inf' && Math.random() < 0.3) this.puff(u.x, 3, u.z, 'smoke', 4); }
    for (const g of S.guns) { if (!g.placed) continue; const e = ensure('g' + g.id, 'gun_' + g.type, g.hp > 0 ? g.crew : -1, { type: 'gun', id: g.id }, [5, 0xe8dcae]); e.position.set(g.x, 0.2, g.z); e.userData.turret.rotation.y = g.dir || 0; e.userData.ring.material.color.setHex(this.sel === 'g' + g.id ? 0xffffff : 0xe8dcae); for (let i = 0; i < 3; i++) e.userData['crew' + i].visible = i < g.crew; if (g.hp <= 0) { e.rotation.z = 0.5; if (Math.random() < 0.05) this.puff(g.x, 2, g.z, 'smoke', 3); } }
    for (const t of S.traps) { if (t.kind === 'tram') continue; const e = ensure('t' + t.id, t.kind, t.id, { type: 'trap', id: t.id }); e.position.set(t.x, t.kind === 'barricade' ? 0 : 0.1, t.z); e.rotation.y = t.rot || 0; /* rot follows the road; the barricade model is already wide across it */ if (t.kind === 'barricade') { const k = t.ready ? 1 : clamp(1 - (t.done - S.t) / 60, 0.1, 1); e.scale.set((t.w || 20) / 20, k, 1); } if (t.kind === 'pot') e.visible = !t.used; }
    for (const [k, e] of this.ent) if (!seen.has(k)) { this.scene.remove(e); this.ent.delete(k); }
  }

  // ---------- effects ----------
  sprite(kind) { let s = this.pool.pop(); if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.soft, transparent: true, depthWrite: false, fog: false })); this.scene.add(s); } s.visible = true; const m = s.material; m.blending = kind === 'fire' ? THREE.AdditiveBlending : THREE.NormalBlending; return s; }
  puff(x, y, z, kind, size = 4, vel) {
    if (this.parts.length > 420) return; const s = this.sprite(kind), r = Math.random;
    const p = { s, kind, life: 0, max: kind === 'fire' ? 0.5 + r() * 0.5 : kind === 'dust' ? 2.5 + r() * 2 : 3 + r() * 3, vx: vel ? vel[0] : (r() - 0.5) * 3, vy: vel ? vel[1] : (kind === 'fire' ? 4 + r() * 6 : 2 + r() * 3), vz: vel ? vel[2] : (r() - 0.5) * 3, size, grow: kind === 'fire' ? 1.5 : 2.2 };
    s.position.set(x, y, z); if (kind === 'fire') s.material.color.setRGB(5 + r() * 3, 1.6 + r() * 1.6, 0.3); else if (kind === 'dust') s.material.color.setRGB(0.62, 0.58, 0.52); else if (kind === 'steam') s.material.color.setRGB(0.95, 0.95, 0.95); else { const c = 0.1 + r() * 0.16; s.material.color.setRGB(c, c, c); }
    s.material.rotation = r() * 6; this.parts.push(p);
  }
  flash(x, y, z, power = 60, life = 0.5) { const l = this.lights.reduce((a, b) => a.userData.life < b.userData.life ? a : b); l.position.set(x, y, z); l.intensity = power * 400; l.userData.life = life; l.userData.max = life; l.userData.p = power * 400; }
  explosion(x, z, size = 1) { for (let i = 0; i < 10 * size + 6; i++) this.puff(x + (Math.random() - 0.5) * 4 * size, 1 + Math.random() * 3, z + (Math.random() - 0.5) * 4 * size, 'fire', (3 + Math.random() * 4) * size); for (let i = 0; i < 8 * size + 4; i++) this.puff(x + (Math.random() - 0.5) * 5 * size, 2 + Math.random() * 4, z + (Math.random() - 0.5) * 5 * size, i % 3 ? 'smoke' : 'dust', (4 + Math.random() * 5) * size); this.flash(x, 6, z, 50 * size, 0.6); const d = Math.hypot(x - this.cam.x, z - this.cam.z); this.shake = Math.max(this.shake, clamp(1.2 * size - d / 400, 0, 1.5)); }
  tracer(ax, ay, az, bx, by, bz, dur = 0.25, arc = 0, col = [8, 5, 2], w = 0.35) { const m = new THREE.Mesh(new THREE.SphereGeometry(w, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(...col), fog: false })); this.scene.add(m); this.tracers.push({ m, a: [ax, ay, az], b: [bx, by, bz], t: 0, dur, arc }); }
  fx(f, G) {
    const run = () => {
      if (f.type === 'explosion') this.explosion(f.x, f.z, f.size || 1);
      else if (f.type === 'shot') { for (let i = 0; i < 4; i++) this.puff(f.x, 3, f.z, 'fire', 3); this.flash(f.x, 4, f.z, 25, 0.25); const L = Math.hypot(f.tx - f.x, f.tz - f.z); this.tracer(f.x, 3, f.z, f.tx, 3, f.tz, f.arc ? 0.8 : Math.min(0.3, L / 900 + 0.08), f.arc ? L * 0.12 : 0); }
      else if (f.type === 'rifle') { const y = f.high ? 9 : 2; this.puff(f.x, y, f.z, 'fire', 1.1, [0, 0, 0]); this.tracer(f.x, y, f.z, f.tx, 2, f.tz, 0.12, 0, [6, 5, 3], 0.14); }
      else if (f.type === 'molotov') { const y = f.high ? 10 : 2.5; this.tracer(f.x, y, f.z, f.tx, 2, f.tz, 0.6, 8, [7, 2.5, 0.4], 0.3); setTimeout(() => { if (f.hit) { for (let i = 0; i < 14; i++) this.puff(f.tx + (Math.random() - 0.5) * 5, 1.5, f.tz + (Math.random() - 0.5) * 5, 'fire', 3.5); this.flash(f.tx, 4, f.tz, 22, 1.2); this.smokers.push({ x: f.tx, z: f.tz, until: this.time + 3, fire: true }); } else for (let i = 0; i < 4; i++) this.puff(f.tx + (Math.random() - 0.5) * 9, 0.6, f.tz + (Math.random() - 0.5) * 9, 'fire', 2); }, 600); }
      else if (f.type === 'bhit') { for (let i = 0; i < 9; i++) this.puff(f.x + (Math.random() - 0.5) * 8, 4 + Math.random() * 10, f.z + (Math.random() - 0.5) * 8, 'dust', 7); this.smokers.push({ x: f.x, z: f.z, y: 8, until: this.time + 40 }); }
      else if (f.type === 'collapse') this.collapse(f.id, G);
      else if (f.type === 'wreck') { if (f.kind !== 'inf') { const w = makeUnit(f.kind); w.traverse(o => { if (o.isMesh) o.material = this.M.wreck; }); w.position.set(f.x, 0, f.z); w.rotation.set(0.05, f.dir, 0.08); if (w.userData.turret) w.userData.turret.rotation.y = 0.8; this.scene.add(w); this.smokers.push({ x: f.x, z: f.z, y: 3, until: this.time + 300 }); } }
    };
    if (f.delay) setTimeout(run, f.delay * 1000); else run();
  }
  collapse(id, G) {
    const v = this.b[id], s = G.S.b[id]; if (!v) return; v.collapsing = true; if (!v.ruin) { v.ruin = makeRuin(v.d, s, v.i); v.ruin.userData.pick = { type: 'ruin', id }; this.scene.add(v.ruin); } v.ruin.visible = true; v.ruin.scale.y = 0.05; v.mesh.visible = true;
    const W = v.d.x1 - v.d.x0, D = v.d.z1 - v.d.z0; for (let i = 0; i < 26; i++) this.puff(v.d.x + (Math.random() - 0.5) * W, 2 + Math.random() * v.h, v.d.z + (Math.random() - 0.5) * D, i % 4 ? 'dust' : 'smoke', 10 + Math.random() * 8);
    this.shake = Math.max(this.shake, 0.8); this.smokers.push({ x: v.d.x, z: v.d.z, y: 4, until: this.time + 200, r: Math.min(W, D) / 3 });
    this.anims.push({ t: 0, dur: 2.4, f: k => { const e = k * k; v.mesh.scale.y = Math.max(0.02, 1 - e); v.mesh.rotation.x = s.hz * e * 0.22; v.mesh.rotation.z = -s.hx * e * 0.22; v.mesh.position.x = v.d.x + s.hx * e * 5; v.mesh.position.z = v.d.z + s.hz * e * 5; v.ruin.scale.y = 0.05 + 0.95 * k; if (Math.random() < 0.5) this.puff(v.d.x + (Math.random() - 0.5) * W, 3, v.d.z + (Math.random() - 0.5) * D, 'dust', 12); if (k >= 1) { v.mesh.visible = false; if (v.bags) v.bags.visible = false; } } });
  }
  runTrain() { const t = this.train; if (t.userData.state === 0) { t.userData.state = 1; t.position.x = RAIL_X[1] - 900; t.visible = true; t.userData.wait = 0; } }

  // ---------- camera ----------
  focus(x, z, d) { this.cam.tx = clamp(x, BOUNDS.x0, BOUNDS.x1); this.cam.tz = clamp(z, BOUNDS.z0, BOUNDS.z1); if (d) this.cam.td = d; }
  rotate(dir) { this.cam.yawT += dir * Math.PI / 4; }
  zoom(f) { this.cam.td = clamp(this.cam.td * f, 38, 950); }
  pan(dx, dy) { const c = this.cam, k = c.dist * 0.0016, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw); c.tx = clamp(c.tx - (dx * cs + dy * sn) * k, BOUNDS.x0, BOUNDS.x1); c.tz = clamp(c.tz - (-dx * sn + dy * cs) * k * 1.25, BOUNDS.z0, BOUNDS.z1); c.x = c.tx; c.z = c.tz; }
  updCamera(dt) {
    const c = this.cam, k = 1 - Math.exp(-dt * 7); c.x = lerp(c.x, c.tx, k); c.z = lerp(c.z, c.tz, k); c.dist = lerp(c.dist, c.td, k); c.yaw = lerp(c.yaw, c.yawT, k);
    const pitch = lerp(0.42, 1.02, clamp((c.dist - 38) / 700, 0, 1)), h = Math.sin(pitch) * c.dist, r = Math.cos(pitch) * c.dist;
    this.shake = Math.max(0, this.shake - dt * 2.5); const sx = (Math.random() - 0.5) * this.shake * 2, sy = (Math.random() - 0.5) * this.shake * 2;
    this.camera.position.set(c.x + Math.sin(c.yaw) * r + sx, h + sy, c.z + Math.cos(c.yaw) * r); this.camera.lookAt(c.x, clamp(40 - c.dist * 0.08, 0, 8), c.z);
  }
  ndc(cx, cy) { return new THREE.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); }
  groundAt(cx, cy) { this.ray.setFromCamera(this.ndc(cx, cy), this.camera); const o = this.ray.ray.origin, d = this.ray.ray.direction; if (d.y >= -1e-4) return null; const t = -o.y / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t }; }
  pick(cx, cy, G) {
    this.ray.setFromCamera(this.ndc(cx, cy), this.camera); const gp = this.groundAt(cx, cy);
    const dyn = [...this.ent.values(), ...this.tramM.filter(t => t.visible), this.villany]; if (this.lenin.visible) dyn.push(this.lenin);
    const h1 = this.ray.intersectObjects(dyn, true)[0], h2 = this.ray.intersectObjects(this.pickB.filter(o => o.parent.visible), false)[0];
    if (h1 && (!h2 || h1.distance < h2.distance + 6)) { let o = h1.object; while (o && !o.userData.pick) o = o.parent; if (o) return { ...o.userData.pick, point: gp }; }
    if (gp && G) { let best = null, bd = 9; for (const e of G.S.enemies) { const d = Math.hypot(e.x - gp.x, e.z - gp.z); if (d < bd) { bd = d; best = { type: 'enemy', id: e.id }; } } for (const u of G.S.units) { const d = Math.hypot(u.x - gp.x, u.z - gp.z); if (d < bd && !h2) { bd = d; best = { type: 'unit', id: u.id }; } } if (best && (!h2 || best.type === 'enemy')) return { ...best, point: gp }; }
    if (h2) return { ...h2.object.userData.pick, point: gp };
    if (!gp) return null;
    if (Math.hypot(gp.x - VILLANY.x, gp.z - VILLANY.z) < 7) return { type: 'villany', point: gp };
    if (Math.hypot(gp.x - LENIN.x, gp.z - LENIN.z) < 8) return { type: 'lenin', point: gp };
    if (inRect(PLAYGROUND, gp.x, gp.z, 3)) return { type: 'playground', point: gp };
    if (inRect(MARKET, gp.x, gp.z)) return { type: 'market', point: gp };
    const r = nearestRoad(gp.x, gp.z); if (r && r.d < r.road.width / 2 + 2) return { type: 'road', road: r.road, point: gp };
    return { type: 'ground', point: gp };
  }
  screenPos(x, y, z) { const v = new V3(x, y, z).project(this.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, vis: v.z < 1 && v.z > -1 }; }
  setHover(id) { if (this.hov === id) return; this.hov = id; if (!this.hbox) { this.hbox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: new THREE.Color(3, 3, 2.4), fog: false })); this.scene.add(this.hbox); } const v = this.b[id]; this.hbox.visible = !!v; if (v) { this.hbox.position.set(v.d.x, v.h / 2 + 1, v.d.z); this.hbox.scale.set(v.d.x1 - v.d.x0 + 2, v.h + 4, v.d.z1 - v.d.z0 + 2); } }
  setSelB(id) { if (!this.sbox) { this.sbox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xffffff, fog: false })); this.scene.add(this.sbox); } const v = this.b[id]; this.sbox.visible = !!v; if (v) { this.sbox.position.set(v.d.x, v.h / 2 + 0.5, v.d.z); this.sbox.scale.set(v.d.x1 - v.d.x0 + 1, v.h + 3, v.d.z1 - v.d.z0 + 1); } }

  // ---------- per-frame ----------
  env(G) {
    // time of day lighting + progressive desaturation towards Nov 4
    const S = G.S, h = (S.t / 60) % 24, day = S.t / 1440;
    const el = Math.sin((h - 6.2) / 11.6 * Math.PI); const dayK = clamp(el * 3 + 0.25, 0, 1), dusk = clamp(1 - Math.abs(el) * 3.2, 0, 1) * (h > 4 && h < 20 ? 1 : 0);
    this.night = 1 - dayK; const az = (h - 12) / 12 * Math.PI * 0.9; const t = this.sun.target.position.set(this.cam.x, 0, this.cam.z);
    const e2 = dayK > 0.02 ? Math.max(0.16, el) : 0.55; const dir = new V3(-Math.sin(az) * Math.cos(e2), Math.sin(e2), Math.cos(az) * Math.cos(e2) * 0.8 + 0.25).normalize();
    this.sun.position.copy(t).addScaledVector(dir, 900); const sc = clamp(this.cam.dist * 0.95, 130, 520), cam = this.sun.shadow.camera; if (Math.abs(cam.right - sc) > 20) { cam.left = cam.bottom = -sc; cam.right = cam.top = sc; cam.near = 100; cam.far = 2200; cam.updateProjectionMatrix(); }
    const tension = clamp((day - 0.6) / 2.4, 0, 1); const sunC = new THREE.Color(0xfff0d8).lerp(new THREE.Color(0xff9a50), dusk * 0.8).lerp(new THREE.Color(0x8fa6d8), 1 - dayK);
    this.sun.color.copy(sunC); this.sun.intensity = lerp(0.62, lerp(2.7, 1.9, tension), dayK); this.hemi.intensity = lerp(0.42, lerp(1.0, 0.85, tension), dayK);
    this.hemi.color.set(0xcfd8e6).lerp(new THREE.Color(0x6f7fa8), 1 - dayK); this.hemi.groundColor.set(0x6a5d4a).lerp(new THREE.Color(0x20222c), 1 - dayK);
    const fogD = new THREE.Color(0xc4bfb0).lerp(new THREE.Color(0xa9a9a6), tension), fogN = new THREE.Color(0x1b2130), fog = fogD.clone().lerp(new THREE.Color(0xd9a878), dusk * 0.45).lerp(fogN, 1 - dayK);
    this.scene.fog.color.copy(fog); this.scene.fog.density = lerp(0.00075, 0.0011, tension) * (1 + this.night * 0.25) * clamp(380 / this.cam.dist, 0.4, 1); this.sky.material.uniforms.hor.value.copy(fog); this.sky.material.uniforms.top.value.set(0x6f8fb8).lerp(new THREE.Color(0x70757c), tension).lerp(new THREE.Color(0x05070d), 1 - dayK);
    const sat = day < 1 ? 1.22 : day < 2 ? lerp(1.22, 0.8, clamp((day - 1) * 2, 0, 1)) : day < 3 ? lerp(0.8, 0.5, clamp((day - 2) * 2, 0, 1)) : lerp(0.5, 0.1, clamp((day - 3) * 6, 0, 1));
    const u = this.postMat.uniforms; u.sat.value = sat * lerp(1, 0.7, this.night); u.grain.value = lerp(0.015, 0.07, clamp((day - 2.5) / 0.7, 0, 1)); u.vig.value = lerp(0.2, 0.55, tension); u.tint.value.set(lerp(1, 0.96, tension), 1, lerp(1, 1.05, tension));
    const black = S.t >= 3 * 1440 ? 0.25 : 1; for (const k in this.M.fac) this.M.fac[k].emissiveIntensity = this.night * 0.85 * black; this.farMat.emissiveIntensity = this.night * 0.7 * black;
    this.lampGlow.material.opacity = this.night * black; this.lampPool.material.opacity = this.night * 0.55 * black;
    for (const p of this.puffs) p.material.color.copy(fog).lerp(new THREE.Color(0xffffff), 0.25 * dayK);
  }
  update(dtReal, G) {
    const S = G.S, dt = S.paused ? 0 : dtReal * S.speed; this.time += dtReal; this.updCamera(dtReal); this.env(G); this.sync(G);
    // particles
    for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i]; p.life += dt; const k = p.life / p.max; if (k >= 1) { p.s.visible = false; this.pool.push(p.s); this.parts.splice(i, 1); continue; } p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt; if (p.kind !== 'fire') p.vy *= 1 - dt * 0.3; const sz = p.size * (1 + k * p.grow); p.s.scale.set(sz, sz, 1); p.s.material.opacity = p.kind === 'fire' ? 1 - k : (p.kind === 'steam' ? 0.5 : 0.62) * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.12)); }
    for (let i = this.tracers.length - 1; i >= 0; i--) { const t = this.tracers[i]; t.t += dt; const k = Math.min(1, t.t / t.dur); t.m.position.set(lerp(t.a[0], t.b[0], k), lerp(t.a[1], t.b[1], k) + Math.sin(k * Math.PI) * t.arc, lerp(t.a[2], t.b[2], k)); if (k >= 1) { this.scene.remove(t.m); this.tracers.splice(i, 1); } }
    for (let i = this.anims.length - 1; i >= 0; i--) { const a = this.anims[i]; a.t += dt; const k = Math.min(1, a.t / a.dur); a.f(k); if (k >= 1) this.anims.splice(i, 1); }
    for (const l of this.lights) if (l.userData.life > 0) { l.userData.life -= dt; l.intensity = l.userData.p * Math.max(0, l.userData.life / l.userData.max); } else l.intensity = 0;
    this.smokers = this.smokers.filter(s => s.until > this.time); for (const s of this.smokers) if (Math.random() < (s.fire ? 0.5 : 0.07) * (S.paused ? 0 : 1)) { const r = s.r || 2; this.puff(s.x + (Math.random() - 0.5) * r, s.y || 1.5, s.z + (Math.random() - 0.5) * r, s.fire ? 'fire' : 'smoke', s.fire ? 2.5 : 5); }
    for (const id in this.b) { const v = this.b[id]; if (v.dmg > 0 && !S.b[id].dead && Math.random() < 0.02 * v.dmg && dt > 0) this.puff(v.d.x + (Math.random() - 0.5) * (v.d.x1 - v.d.x0), v.h, v.d.z + (Math.random() - 0.5) * (v.d.z1 - v.d.z0), 'smoke', 6); }
    // fog puffs drift
    for (const p of this.puffs) { p.position.x += p.userData.v * dtReal; if (p.position.x > BOUNDS.x1 + 80) p.position.x = BOUNDS.x0 - 80; p.material.opacity = p.userData.o * (0.75 + 0.25 * Math.sin(this.time * 0.2 + p.userData.ph)) * clamp((this.cam.dist - 30) / 200, 0.25, 1); }
    for (let i = 0; i < this.boats.length; i++) { const b = this.boats[i]; b.position.y = -3 + Math.sin(this.time * 0.8 + i * 2) * 0.12; b.rotation.z = Math.sin(this.time * 0.6 + i) * 0.012; } this.waterTex.offset.y -= dtReal * 0.004; this.waterTex.offset.x += dtReal * 0.001; this.waterN.offset.y -= dtReal * 0.011; this.waterN.offset.x -= dtReal * 0.0035; { const k = 0.75 + 0.3 * Math.sin(this.time * 0.6); this.waterMat.normalScale.set(k, k); }
    // labels / signs / details by zoom
    const lo = clamp((430 - this.cam.dist) / 150, 0, 1); for (const l of this.labels) { l.material.opacity = lo * 0.95; l.visible = lo > 0.01; let r = l.userData.rot; const rel = ((r - this.cam.yaw) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); l.rotation.y = (rel > Math.PI / 2 + 0.01 && rel < Math.PI * 1.5 + 0.01) ? r + Math.PI : r; }
    const so = clamp((520 - this.cam.dist) / 160, 0, 1); for (const s of this.signs) { const k = clamp(this.cam.dist / 240, 0.38, 1.5); s.scale.set(s.userData.base * k * s.userData.asp, s.userData.base * k, 1); s.material.opacity = so; s.visible = so > 0.01 && !(s.userData.bid && S.b[s.userData.bid].dead); }
    this.detail.visible = this.cam.dist < 380;
    // decorative trucks
    if (dt > 0) for (const t of this.trucks) { const u = t.userData; if (S.t >= 3 * 1440 + 200) { t.visible = false; continue; } const d = Math.hypot(u.tx - t.position.x, u.tz - t.position.z); if (d < 1) { const n = GRAPH.nodes[u.node], es = n.e.map(i => GRAPH.edges[i]).filter(e => !ROADS[e.road].narrow); const e = es[Math.floor(Math.random() * es.length)] || GRAPH.edges[n.e[0]]; const nn = GRAPH.nodes[e.a === n.id ? e.b : e.a]; if (inRect(BOUNDS, nn.x, nn.z, 40)) { u.node = nn.id; u.tx = nn.x; u.tz = nn.z; } u.ker = ROADS[e.road].keramit; } else { const want = d < (u.ker ? 30 : 10) ? 2 : 8; u.v += clamp(want - u.v, -(u.ker ? 1.3 : 4) * dt, 3 * dt); const st = Math.min(d, u.v * dt); t.rotation.y = Math.atan2(u.tx - t.position.x, u.tz - t.position.z); const ox = Math.cos(t.rotation.y) * 0, oz = 0; t.position.x += (u.tx - t.position.x) / d * st + ox; t.position.z += (u.tz - t.position.z) / d * st + oz; } }
    // train
    const tr = this.train, st = tr.userData; if (st.state && dt > 0) { const stop = RAIL_X[1] - 12; if (st.state === 1) { const d = stop - tr.position.x; tr.position.x += Math.min(d, Math.max(3, Math.min(30, d * 0.5)) * dt); if (d < 0.5) { st.state = 2; st.wait = 45; } } else if (st.state === 2) { st.wait -= dt; if (st.wait <= 0) st.state = 3; } else { st.v = Math.min(28, (st.v || 0) + 4 * dt); tr.position.x -= st.v * dt; if (tr.position.x < RAIL_X[1] - 1000) { st.state = 0; st.v = 0; tr.visible = false; } } if (Math.random() < 0.5) this.puff(tr.position.x + 6, 6, tr.position.z, 'steam', 3, [-2, 5, 0]); }
    this.trainNear = st.state ? Math.hypot(tr.position.x - this.cam.x, tr.position.z - this.cam.z) : 1e9;
    this.postMat.uniforms.time.value = this.time % 100;
    this.renderer.setRenderTarget(this.rt); this.renderer.render(this.scene, this.camera); this.renderer.setRenderTarget(null); this.renderer.render(this.postScene, this.postCam);
  }
}
