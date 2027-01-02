// Panelpolis – 3D jelenet: terep, utak, csövek, fák, épületek, kamera.
import * as THREE from 'three';
import { N, ENTRY, HOUSES, DAYS_MONTH, defOf, isHouse } from '../sim/data.js';
import { groundTexture, Grass } from "./ground.js";
import { makeHouse, makeOther, makeSite, houseDims, houseMaterials, houseMats } from './models.js';
import { makeService, makeDecor, Lots, Bursts, Overlay } from './extra.js';
import { buildRails, buildMetro, buildFixtures, Traffic } from './transit.js';
import { TR, hAt, hMax, setBase, Terrain } from './terrain.js';
const OWN_MODEL = { shop: 1, tower: 1, treat: 1 };

const H2 = N / 2;
export const QUALITY = { low: { h: 720, shadow: 1024 }, med: { h: 1080, shadow: 2048 }, high: { h: 1440, shadow: 4096 } };

class Flat {            // lapos, csúcsszínezett négyszögek (utak, csövek, kijelölések)
  constructor() { this.p = []; this.c = []; }
  rect(x0, z0, x1, z1, y, col) {
    if (TR.flat) this.p.push(x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0);
    else { const a = hAt(x0, z0) + y + 0.03, b = hAt(x0, z1) + y + 0.03, c = hAt(x1, z1) + y + 0.03, d = hAt(x1, z0) + y + 0.03; this.p.push(x0, a, z0, x0, b, z1, x1, c, z1, x0, a, z0, x1, c, z1, x1, d, z0); }
    for (let i = 0; i < 6; i++) this.c.push(col.r, col.g, col.b);
  }
  into(mesh) {
    const g = mesh.geometry;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.deleteAttribute('normal'); g.computeVertexNormals(); g.computeBoundingSphere();
  }
}
const C = h => new THREE.Color(h);
const COL = { asphalt: C(0x3c3e44), walk: C(0xa9a8a1), line: C(0xf2f0e6), pipe: C(0x8fdcff), pipeMain: C(0x4fb4f0), ghost: C(0x7dff9a), bad: C(0xff5a4d), demo: C(0xff3b30), ghRoad: C(0xd8d2b0), ghTree: C(0x4fd66b) };

export class World {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.localClippingEnabled = true;
    r.outputColorSpace = THREE.SRGBColorSpace;
    const sc = this.scene = new THREE.Scene();
    this.sky = C(0xbfe3ff); this.skyWater = C(0x173f86);
    sc.background = this.sky.clone(); sc.fog = new THREE.Fog(sc.background, 140, 420);
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.5, 900);
    this.cam = { tx: -H2 + 14, tz: ENTRY.roadY - H2, dist: 46, yaw: 0, yawT: 0 };
    this.hemi = new THREE.HemisphereLight(0xdff1ff, 0x6f8f45, 1.15); sc.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight(0xfff1d6, 2.5); sun.castShadow = true; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    sc.add(sun, sun.target);
    this.quality = 'med'; this.waterView = false; this.time = 0;
    this.ray = new THREE.Raycaster(); this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.meshes = new Map();
    this.revSeen = {};
    this.buildStatic();
    this.setQuality('med');
  }

  // ---------- állandó elemek ----------
  buildStatic() {
    const sc = this.scene;
    // a telek: élénk zöld mező, enyhe foltokkal
    // a telek: többárnyalatú fű, száraz és homokos foltokkal
    const g = new THREE.PlaneGeometry(N, N, N, N); g.rotateX(-Math.PI / 2);
    this.terrain = new Terrain(sc);
    this.groundTex = groundTexture(1024);
    this.groundMat = new THREE.MeshLambertMaterial({ map: this.groundTex });
    this.grass = new Grass(sc);
    this.ground = new THREE.Mesh(g, this.groundMat); this.ground.receiveShadow = true; sc.add(this.ground);
    this.outerMat = new THREE.MeshLambertMaterial({ color: 0x3f8a2e });
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), this.outerMat); outer.position.y = -0.03; sc.add(outer); this.outer = outer;
    // a telek széle
    const edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[-H2, -H2], [H2, -H2], [H2, H2], [-H2, H2]].map(p => new THREE.Vector3(p[0], 0.02, p[1]))), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
    sc.add(edge);

    const mk = (mat, order = 0) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.renderOrder = order; m.frustumCulled = false; sc.add(m); return m; };
    this.roadMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.roadMesh = mk(this.roadMat); this.roadMesh.receiveShadow = true;
    this.pipeMesh = mk(new THREE.MeshBasicMaterial({ vertexColors: true, depthTest: false, transparent: true }), 5); this.pipeMesh.visible = false;
    this.pendMesh = mk(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthTest: false }), 6);
    this.ghostMesh = mk(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthTest: false }), 7);
    this.ghostBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0x7dff9a, transparent: true, opacity: 0.35, depthWrite: false }));
    this.ghostBox.visible = false; sc.add(this.ghostBox);
    this.ghostArrow = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 4).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthTest: false }));
    this.ghostArrow.visible = false; sc.add(this.ghostArrow);
    this.selBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xffd24a, depthTest: false })); this.selBox.visible = false; this.selBox.renderOrder = 8; sc.add(this.selBox);

    this.railMesh = mk(this.roadMat); this.railMesh.receiveShadow = true;
    this.metroMesh = mk(new THREE.MeshBasicMaterial({ vertexColors: true, depthTest: false, transparent: true }), 5); this.metroMesh.visible = false;
    this.fixGrp = new THREE.Group(); sc.add(this.fixGrp); this.traffic = new Traffic(sc); this.skyMetro = C(0x3a2616);
    this.lots = new Lots(sc); this.bursts = new Bursts(sc); this.overlay = new Overlay(sc); this.overlayMode = null;

    // fák: törzs és lombkorona példányosítva
    const crown = new THREE.IcosahedronGeometry(0.34, 1); crown.scale(1, 1.25, 1); crown.translate(0, 0.62, 0);
    const trunk = new THREE.CylinderGeometry(0.035, 0.05, 0.4, 5); trunk.translate(0, 0.2, 0);
    this.treeCap = 5000;
    this.crowns = new THREE.InstancedMesh(crown, new THREE.MeshLambertMaterial({ flatShading: true }), this.treeCap);
    this.trunks = new THREE.InstancedMesh(trunk, new THREE.MeshLambertMaterial({ color: 0x6b4a2f }), this.treeCap);
    this.crowns.castShadow = this.trunks.castShadow = true; this.crowns.receiveShadow = true;
    this.crowns.frustumCulled = this.trunks.frustumCulled = false;
    sc.add(this.crowns, this.trunks);

    // a város nyugaton: bekötőút, távvezeték, sziluett
    const far = new Flat(), zr = ENTRY.roadY - H2 + 0.5;
    far.rect(-H2 - 300, zr - 0.4, -H2, zr + 0.4, 0.006, COL.walk); far.rect(-H2 - 300, zr - 0.3, -H2, zr + 0.3, 0.012, COL.asphalt);
    const fm = mk(this.roadMat); far.into(fm); fm.receiveShadow = true;
    const pyl = new THREE.MeshLambertMaterial({ color: 0x6d737a }), zp = zr - 1.6;
    this.power = new THREE.Group(); sc.add(this.power);
    const endX = -H2 + ENTRY.len + 0.5;
    for (let x = endX; x > -H2 - 260; x -= 9) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 1.5, 5), pyl); m.position.set(x, 0.75, zp); m.castShadow = true; this.power.add(m);
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.7), pyl); a.position.set(x, 1.4, zp); this.power.add(a);
    }
    for (const dz of [-0.3, 0.3]) { const w = new THREE.Mesh(new THREE.BoxGeometry(endX + H2 + 260, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0x333333 })); w.position.set((endX - H2 - 260) / 2, 1.38, zp + dz); this.power.add(w); }
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.3), new THREE.MeshLambertMaterial({ color: 0x8b9298 })); tr.position.set(endX + 0.5, 0.15, zp); tr.castShadow = true; this.power.add(tr);
    const sky = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: 0xb8bcc2 }), 140), o = new THREE.Object3D();
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 140; i++) { o.position.set(-H2 - 40 - rnd() * 130, 0, (rnd() - 0.5) * 320); o.scale.set(2 + rnd() * 5, 1 + rnd() * rnd() * 9, 2 + rnd() * 4); o.updateMatrix(); sky.setMatrixAt(i, o.matrix); }
    sc.add(sky); this.skyline = sky;
  }

  // ---------- minőség és méret ----------
  setQuality(q) {
    this.quality = q; const Q = QUALITY[q];
    this.sun.shadow.mapSize.set(Q.shadow, Q.shadow);
    if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
    this.resize();
  }
  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight, Q = QUALITY[this.quality];
    const pr = Math.min(devicePixelRatio || 1, Q.h / h, (Q.h * 16 / 9) / w);
    this.renderer.setPixelRatio(pr); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.renderInfo = `${Math.round(w * pr)}×${Math.round(h * pr)}`;
  }

  // ---------- kamera ----------
  rotate(dir) { this.cam.yawT += dir * Math.PI / 6; }
  zoom(f) { this.cam.dist = Math.max(5, Math.min(130, this.cam.dist * f)); }
  pan(dx, dy) {
    const c = this.cam, k = c.dist * Math.tan(this.camera.fov * Math.PI / 360) * 2 / (this.canvas.clientHeight || 1);
    const pitch = this.pitch(), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
    c.tx += (-dx * cy - dy * sy / Math.sin(pitch)) * k; c.tz += (dx * sy - dy * cy / Math.sin(pitch)) * k;
    c.tx = Math.max(-H2 - 4, Math.min(H2 + 4, c.tx)); c.tz = Math.max(-H2 - 4, Math.min(H2 + 4, c.tz));
  }
  pitch() { const t = Math.max(0, Math.min(1, (this.cam.dist - 7) / 60)), s = t * t * (3 - 2 * t); return (24 + 32 * s) * Math.PI / 180; }
  focus(tx, ty) { this.cam.tx = tx - H2 + 0.5; this.cam.tz = ty - H2 + 0.5; }
  updateCamera(dt) {
    const c = this.cam; c.yaw += (c.yawT - c.yaw) * Math.min(1, dt * 9);
    const p = this.pitch(), cp = Math.cos(p);
    const gy = hAt(c.tx, c.tz); this.camY = (this.camY ?? gy) + (gy - (this.camY ?? gy)) * Math.min(1, dt * 6);
    this.camera.position.set(c.tx + Math.sin(c.yaw) * cp * c.dist, this.camY + Math.sin(p) * c.dist, c.tz + Math.cos(c.yaw) * cp * c.dist);
    this.camera.lookAt(c.tx, this.camY + 0.6, c.tz);
    const s = Math.max(9, Math.min(60, c.dist * 0.62)), sh = this.sun.shadow.camera;
    this.sun.target.position.set(c.tx, 0, c.tz);
    this.sun.position.set(c.tx - 60, 95, c.tz + 42);
    if (sh.right !== s) { sh.left = -s; sh.right = s; sh.top = s; sh.bottom = -s; sh.near = 20; sh.far = 260; sh.updateProjectionMatrix(); }
  }
  tileAt(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect(), v = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(v, this.camera);
    this.plane.constant = 0; let p = this.ray.ray.intersectPlane(this.plane, new THREE.Vector3());
    if (p && !TR.flat) for (let i = 0; i < 5; i++) { this.plane.constant = -hAt(p.x, p.z); const q = this.ray.ray.intersectPlane(this.plane, new THREE.Vector3()); if (!q) break; p = q; }
    return p ? { x: Math.floor(p.x + H2), y: Math.floor(p.z + H2), fx: p.x + H2, fy: p.z + H2 } : null;
  }

  // ---------- vízvezeték-nézet ----------
  setWaterView(on) { this.setLayerView(on ? 'water' : null); }
  setLayerView(v) {          // null: felszín, 'water': vízvezetékek (kék), 'metro': metróvonalak (barna)
    v = v || null; if (v === this.layerView) return;
    this.layerView = v; this.waterView = v === 'water'; const on = !!v, w = v === 'water';
    for (const m of houseMats) { m.transparent = on; m.opacity = on ? 0.2 : 1; m.depthWrite = !on; m.needsUpdate = true; }
    this.groundMat.map = on ? null : this.groundTex; this.groundMat.color.set(w ? 0x2f6fd6 : on ? 0x7a5230 : 0xffffff); this.groundMat.needsUpdate = true; this.outerMat.color.set(w ? 0x2258b8 : on ? 0x5e3d22 : 0x3f8a2e);
    this.roadMat.color.set(w ? 0x6f95d8 : on ? 0xb08a64 : 0xffffff);
    this.scene.background.copy(w ? this.skyWater : on ? this.skyMetro : this.sky); this.scene.fog.color.copy(this.scene.background);
    this.crowns.visible = this.trunks.visible = !on; this.power.visible = !on; this.skyline.visible = !on;
    this.pipeMesh.visible = w; this.metroMesh.visible = v === 'metro'; this.lots.setVisible(!on); this.traffic.setVisible(!on); this.fixGrp.visible = !on; this.terrain.setVisible(!on); if (on) this.setOverlay(null);
    for (const e of this.meshes.values()) { e.obj.traverse(o => { if (o.isMesh) o.castShadow = !on; }); }
  }

  // ---------- szinkron a szimulációval ----------
  sync(sim) {
    const rv = sim.rev, seen = this.revSeen;
    if (this.terrSim !== sim) { this.terrSim = sim; setBase(sim.base); seen.terr = -1; this.camY = undefined; }
    if (seen.terr !== rv.terr) { seen.terr = rv.terr; this.terrain.applyGround(sim, this.ground); this.outer.position.y = sim.hasWater ? -0.42 : -0.03; seen.tw = -1; }
    const tw = rv.roads + rv.rails * 7 + rv.terr * 131; if (seen.tw !== tw) { seen.tw = tw; this.terrain.build(sim); }
    this.terrain.tick(this.time);
    if (seen.roads !== rv.roads) { seen.roads = rv.roads; this.buildRoads(sim); }
    if (seen.pipes !== rv.pipes) { seen.pipes = rv.pipes; this.buildPipes(sim); }
    if (seen.trees !== rv.trees) { seen.trees = rv.trees; this.buildTrees(sim); }
    if (seen.pend !== rv.pend) { seen.pend = rv.pend; this.buildPend(sim); }
    if (seen.bld !== rv.bld) { seen.bld = rv.bld; this.syncBuildings(sim); }
    if (seen.lots !== rv.lots) { seen.lots = rv.lots; seen.cars = rv.cars; this.lots.build(sim, Flat); }
    else if (seen.cars !== rv.cars) { seen.cars = rv.cars; this.lots.buildCars(sim); }
    if (seen.bursts !== rv.bursts) { seen.bursts = rv.bursts; this.bursts.build(sim); }
    if (seen.rails !== rv.rails || seen.bld2 !== rv.bld) { seen.rails = rv.rails; seen.bld2 = rv.bld; buildRails(sim, Flat, this.railMesh); buildMetro(sim, Flat, this.metroMesh); seen.junc = -1; }
    if (seen.junc !== rv.junc) { seen.junc = rv.junc; buildFixtures(sim, this.fixGrp); }
    if (seen.look !== rv.look) { seen.look = rv.look; this.syncLook(sim); }
    this.bursts.tick(this.time);
    for (const e of this.meshes.values()) if (e.tick) e.tick(this.time);
    if (this.overlayMode && this.time - (this.ovT || 0) > 0.5) { this.ovT = this.time; this.overlay.update(sim, this.overlayMode, Flat); }
    this.grass.update(sim, this.cam, this.waterView);
    for (const e of this.meshes.values()) if (e.site) {
      const b = e.b, p = b.st === 'plan' ? 0 : b.prog / (defOf(b.type).months * DAYS_MONTH);
      e.site.userData.update(p, this.time + b.id);
      if (e.clip) e.clip.constant = Math.max(0.001, p * e.H);
    }
    for (const e of this.meshes.values()) { const b = e.b, w = b.type === "tower" || b.type === "treat"; e.wr.visible = !b.rd && !w && !this.layerView && !defOf(b.type).auto && b.type !== 'reservoir' && b.type !== 'wind' && b.type !== 'solarp'; e.ww.visible = !b.wt && (w || isHouse(b.type)) && this.layerView !== 'metro'; }
  }
  setOverlay(mode) { this.overlayMode = mode; this.ovT = -1; if (!mode) this.overlay.update(null, null, Flat); }
  syncLook(sim) {
    for (const e of this.meshes.values()) {
      const b = e.b;
      if (!e.key.startsWith('done')) continue;
      if (isHouse(b.type)) { if (e.look === (b.look ?? 1)) continue; if (e.decor) e.obj.remove(e.decor); e.look = b.look ?? 1; e.decor = makeDecor(b); e.obj.add(e.decor); }
      else if (e.closedMark) e.closedMark.visible = !!b.closed;
    }
  }
  animate(sim, dt, paused) { this.traffic.update(sim, dt, paused); }
  reset() { this.traffic.reset(); for (const e of this.meshes.values()) this.scene.remove(e.obj); this.meshes.clear(); this.revSeen = {}; this.select(null); this.clearGhost(); }

  buildRoads(sim) {
    const f = new Flat(), s = sim.s, R = (x, y) => x < 0 ? y === ENTRY.roadY : (x >= N || y < 0 || y >= N ? 0 : s.road[y * N + x]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = s.road[y * N + x]; if (!v) continue;
      const hw = v === 2 ? 0.46 : 0.3, cx = x - H2 + 0.5, cz = y - H2 + 0.5, w = R(x - 1, y), e = R(x + 1, y), n = R(x, y - 1), so = R(x, y + 1);
      const ex = hw + 0.09;
      f.rect(cx - ex, cz - ex, cx + ex, cz + ex, 0.008, COL.walk); f.rect(cx - hw, cz - hw, cx + hw, cz + hw, 0.014, COL.asphalt);
      if (w) { f.rect(cx - 0.5, cz - ex, cx - ex, cz + ex, 0.008, COL.walk); f.rect(cx - 0.5, cz - hw, cx - hw, cz + hw, 0.014, COL.asphalt); }
      if (e) { f.rect(cx + ex, cz - ex, cx + 0.5, cz + ex, 0.008, COL.walk); f.rect(cx + hw, cz - hw, cx + 0.5, cz + hw, 0.014, COL.asphalt); }
      if (n) { f.rect(cx - ex, cz - 0.5, cx + ex, cz - ex, 0.008, COL.walk); f.rect(cx - hw, cz - 0.5, cx + hw, cz - hw, 0.014, COL.asphalt); }
      if (so) { f.rect(cx - ex, cz + ex, cx + ex, cz + 0.5, 0.008, COL.walk); f.rect(cx - hw, cz + ex - 0.09, cx + hw, cz + 0.5, 0.014, COL.asphalt); }
      const straightX = w && e && !n && !so, straightZ = n && so && !w && !e;
      if (straightX) { if (v === 2) { f.rect(cx - 0.5, cz - 0.03, cx + 0.5, cz + 0.03, 0.018, COL.line); for (const d of [-0.23, 0.23]) f.rect(cx - 0.2, cz + d - 0.012, cx + 0.2, cz + d + 0.012, 0.018, COL.line); } else f.rect(cx - 0.22, cz - 0.014, cx + 0.22, cz + 0.014, 0.018, COL.line); }
      if (straightZ) { if (v === 2) { f.rect(cx - 0.03, cz - 0.5, cx + 0.03, cz + 0.5, 0.018, COL.line); for (const d of [-0.23, 0.23]) f.rect(cx + d - 0.012, cz - 0.2, cx + d + 0.012, cz + 0.2, 0.018, COL.line); } else f.rect(cx - 0.014, cz - 0.22, cx + 0.014, cz + 0.22, 0.018, COL.line); }
    }
    f.into(this.roadMesh);
  }
  buildPipes(sim) {
    const f = new Flat(), s = sim.s, P = (x, y) => x < 0 ? y === ENTRY.pipeY : (x >= N || y < 0 || y >= N ? 0 : s.pipe[y * N + x]), hw = 0.09;
    f.rect(-H2 - 300, ENTRY.pipeY - H2 + 0.5 - 0.14, -H2, ENTRY.pipeY - H2 + 0.5 + 0.14, 0.06, COL.pipeMain);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!s.pipe[y * N + x]) continue;
      const cx = x - H2 + 0.5, cz = y - H2 + 0.5, col = sim.pipeNet[y * N + x] ? COL.pipe : COL.bad;
      f.rect(cx - hw, cz - hw, cx + hw, cz + hw, 0.06, col);
      if (P(x - 1, y)) f.rect(cx - 0.5, cz - hw, cx - hw, cz + hw, 0.06, col);
      if (P(x + 1, y)) f.rect(cx + hw, cz - hw, cx + 0.5, cz + hw, 0.06, col);
      if (P(x, y - 1)) f.rect(cx - hw, cz - 0.5, cx + hw, cz - hw, 0.06, col);
      if (P(x, y + 1)) f.rect(cx - hw, cz + hw, cx + hw, cz + 0.5, 0.06, col);
    }
    f.into(this.pipeMesh);
  }
  buildTrees(sim) {
    const s = sim.s, o = new THREE.Object3D(), c = new THREE.Color(); let i = 0;
    for (let y = 0; y < N && i < this.treeCap; y++) for (let x = 0; x < N; x++) {
      const v = s.tree[y * N + x]; if (!v) continue;
      const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, r = h - Math.floor(h), r2 = (r * 7.13) % 1;
      const tx = x - H2 + 0.5 + (r - 0.5) * 0.4, tz = y - H2 + 0.5 + (r2 - 0.5) * 0.4; o.position.set(tx, hAt(tx, tz), tz);
      const sc = 0.7 + v * 0.16 + r * 0.25; o.scale.set(sc, sc * (0.9 + r2 * 0.3), sc); o.rotation.y = r * 6.28; o.updateMatrix();
      this.crowns.setMatrixAt(i, o.matrix); this.trunks.setMatrixAt(i, o.matrix);
      this.crowns.setColorAt(i, c.setHSL(0.26 + r * 0.09, 0.62 + r2 * 0.2, 0.27 + r2 * 0.12)); i++;
      if (i >= this.treeCap) break;
    }
    this.crowns.count = this.trunks.count = i;
    this.crowns.instanceMatrix.needsUpdate = this.trunks.instanceMatrix.needsUpdate = true;
    if (this.crowns.instanceColor) this.crowns.instanceColor.needsUpdate = true;
  }
  buildPend(sim) {
    const f = new Flat();
    for (const p of sim.s.pend) {
      if (p.k === 'rb' || p.k === 'dRb') { const r = p.k === 'rb' ? p.v : p.r; f.rect(p.x - r - H2, p.y - r - H2, p.x + r + 1 - H2, p.y + r + 1 - H2, 0.05, p.k === 'rb' ? COL.ghRoad : COL.demo); continue; }
      if (p.k === 'dBld') { const b = sim.byId.get(p.id); if (b) { const z = sim.size(b.type, b.rot); f.rect(b.x - H2, b.y - H2, b.x + z.w - H2, b.y + z.h - H2, 0.05, COL.demo); } continue; }
      const cx = p.x - H2 + 0.5, cz = p.y - H2 + 0.5, r = p.k === 'road' ? (p.v === 2 ? 0.46 : 0.32) : p.k === 'pipe' || p.k === 'metro' ? 0.14 : p.k === 'tree' || p.k === 'rail' || p.k === 'walk' || p.k === 'stop' || p.k === 'light' ? 0.2 : 0.42;
      f.rect(cx - r, cz - r, cx + r, cz + r, 0.05, p.k === 'road' || p.k === 'walk' ? COL.ghRoad : p.k === 'pipe' ? COL.pipe : p.k === 'rail' || p.k === 'metro' || p.k === 'stop' || p.k === 'light' ? COL.line : p.k === 'tree' || p.k === 'park' ? COL.ghTree : p.k === 'lot' || p.k === 'dike' ? COL.walk : COL.demo);
    }
    f.into(this.pendMesh);
  }

  warnSprite(kind, dx, y) {
    if (!this.warnMats) this.warnMats = ["🚗", "💧", "🔒"].map(ch => {
      const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fill(); g.font = "52px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 48, 52);
      g.strokeStyle = "#e11d48"; g.lineWidth = 9; g.beginPath(); g.arc(48, 48, 42, 0, 7); g.moveTo(18, 18); g.lineTo(78, 78); g.stroke();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      return new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true });
    });
    const s = new THREE.Sprite(this.warnMats[kind]); s.scale.set(0.62, 0.62, 1); s.position.set(dx, y, 0); s.renderOrder = 9; s.visible = false; return s;
  }
  place(obj, sim, b) {
    const z = sim.size(b.type, b.rot);
    const [hLo, hHi] = hMax(b.x, b.y, z.w, z.h);
    obj.position.set(b.x + z.w / 2 - H2, hHi, b.y + z.h / 2 - H2); obj.rotation.y = -b.rot * Math.PI / 2;
    if (hHi - hLo > 0.02) { const d0 = defOf(b.type), fm = this.foundMat ||= new THREE.MeshLambertMaterial({ color: 0x9a968d }), fb = new THREE.Mesh(new THREE.BoxGeometry(d0.w - 0.04, hHi - hLo + 0.1, d0.h - 0.04), fm); fb.position.y = -(hHi - hLo + 0.1) / 2 + 0.01; fb.castShadow = fb.receiveShadow = true; obj.add(fb); }
  }
  syncBuildings(sim) {
    const alive = new Set();
    for (const b of sim.s.buildings) {
      alive.add(b.id);
      let e = this.meshes.get(b.id);
      const st = b.st === 'done' ? 'done' : 'site', key = st + b.type;
      if (e && e.key === key) continue;
      if (e) this.scene.remove(e.obj);
      const obj = new THREE.Group(); e = { obj, key, b };
      if (isHouse(b.type)) {
        const house = makeHouse(b.type, b.col), dm = houseDims(b.type); obj.add(house);
        if (st === 'site') {
          e.clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.001); e.H = dm.H;
          house.material = houseMaterials(b.type, b.col).map(m => { const c = m.clone(); c.clippingPlanes = [e.clip]; c.side = THREE.DoubleSide; return c; });
          e.site = makeSite(b.type, dm.L, dm.D, dm.H); obj.add(e.site);
        }
      } else {
        const o = OWN_MODEL[b.type] ? makeOther(b.type) : makeService(b.type); obj.add(o);
        if (o.userData.tick) e.tick = o.userData.tick;
        if (defOf(b.type).shopK && st === 'done') { e.closedMark = this.warnSprite(2, 0, 0.95); e.closedMark.visible = !!b.closed; obj.add(e.closedMark); }
        if (st === 'site') { const d = defOf(b.type); o.visible = false; e.site = makeSite(b.type, d.w * 0.8, d.h * 0.6, 0.6); e.H = 0.6; obj.add(e.site); }
      }
      const top = (isHouse(b.type) ? houseDims(b.type).H : 0.7) + 0.55;
      e.wr = this.warnSprite(0, -0.32, top); e.ww = this.warnSprite(1, 0.32, top); obj.add(e.wr, e.ww);
      this.place(obj, sim, b); this.scene.add(obj); this.meshes.set(b.id, e);
      if (st === 'done' && isHouse(b.type)) { e.look = b.look ?? 1; e.decor = makeDecor(b); obj.add(e.decor); }
    }
    for (const [id, e] of this.meshes) if (!alive.has(id)) { this.scene.remove(e.obj); this.meshes.delete(id); if (this.selId === id) this.select(null); }
  }

  // ---------- kijelölés és előnézet ----------
  select(sim, b) {
    if (!sim || !b) { this.selBox.visible = false; this.selId = null; return; }
    const z = sim.size(b.type, b.rot), h = isHouse(b.type) ? houseDims(b.type).H + 0.5 : 1;
    this.selBox.scale.set(z.w, h, z.h); this.selBox.position.set(b.x + z.w / 2 - H2, h / 2 + hMax(b.x, b.y, z.w, z.h)[1], b.y + z.h / 2 - H2); this.selBox.visible = true; this.selId = b.id;
  }
  ghostBuilding(sim, type, x, y, rot, ok) {
    const z = sim.size(type, rot), h = isHouse(type) ? HOUSES[type].levels * 0.28 : 0.6;
    this.ghostBox.scale.set(z.w - 0.06, h, z.h - 0.06); this.ghostBox.position.set(x + z.w / 2 - H2, h / 2 + hMax(Math.max(0, x), Math.max(0, y), z.w, z.h)[1], y + z.h / 2 - H2);
    this.ghostBox.material.color.copy(ok ? COL.ghost : COL.bad); this.ghostBox.visible = true;
    const a = -rot * Math.PI / 2, dz = (rot % 2 ? z.w : z.h) / 2 + 0.5;
    this.ghostArrow.position.set(this.ghostBox.position.x + Math.sin(a) * dz, 0.1 + this.ghostBox.position.y - this.ghostBox.scale.y / 2, this.ghostBox.position.z + Math.cos(a) * dz); this.ghostArrow.rotation.y = a; this.ghostArrow.visible = type !== 'tower' && type !== 'treat';
  }
  ghostTiles(good, bad, r = 0.4, col = COL.ghost) {
    const f = new Flat();
    for (const t of good) f.rect(t.x - H2 + 0.5 - r, t.y - H2 + 0.5 - r, t.x - H2 + 0.5 + r, t.y - H2 + 0.5 + r, 0.055, col);
    for (const t of bad) f.rect(t.x - H2 + 0.5 - r, t.y - H2 + 0.5 - r, t.x - H2 + 0.5 + r, t.y - H2 + 0.5 + r, 0.055, COL.bad);
    f.into(this.ghostMesh); this.ghostMesh.visible = true;
  }
  ghostRect(x0, y0, w, h, col = COL.demo) { const f = new Flat(); f.rect(x0 - H2, y0 - H2, x0 + w - H2, y0 + h - H2, 0.055, col); f.into(this.ghostMesh); this.ghostMesh.visible = true; }
  clearGhost() { this.ghostBox.visible = false; this.ghostArrow.visible = false; this.ghostMesh.visible = false; }

  eclipse() { this.dark = 6; }
  render(dt) { this.time += dt;
    if (this.dark > 0) { this.dark -= dt; const k = Math.max(0, Math.min(1, Math.min(this.dark, 6 - this.dark) / 1.5)); this.sun.intensity = 2.5 * (1 - 0.93 * k); this.hemi.intensity = 1.15 * (1 - 0.8 * k); if (!this.layerView) { this.scene.background.copy(this.sky).multiplyScalar(1 - 0.85 * k); this.scene.fog.color.copy(this.scene.background); } } this.updateCamera(dt); this.renderer.render(this.scene, this.camera); }
}
export const GHOST_COL = COL;
