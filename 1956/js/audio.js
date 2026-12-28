// Music (per day, random, cross-faded), ambience near map objects, battle sounds, synthesized UI sounds
const F = {
  bell: ['u_7xr5ffk4oq-opening-bell-421471.mp3'], train: ['phoenix_connection_brazil-train-3-99267.mp3'],
  boom: ['dragon-studio-explosion-sound-effect-425455.mp3', 'soundreality-explosion-fx-343683.mp3', 'soundreality-boom-impact-645942.mp3'],
  collapse: ['freesound_community-huge-explosion-in-distance-100604.mp3'], nuke: ['dragon-studio-nuclear-explosion-386181.mp3'], grenade: ['daviddumaisaudio-grenade-explosion-14-190266.mp3'],
  tankshot: ['freesound_community-053893_tank-shots-86181.mp3'], bass: ['alexis_gaming_cam-cinematic-bass-boom-free-370400.mp3'],
  static: ['dragon-studio-radio-static-323621.mp3', 'freesound_community-fm-radio-static-82334.mp3', 'freesound_community-radio-static-6382.mp3'],
  bird: ['mind_out_of_office-bird-call-among-the-trees-522325.mp3'],
};
const LOOPS = {
  station: 'scottishperson-sound-effect-steam-train-248534.mp3', park: 'stereogenicstudio-bird-park-04-404132.mp3', park2: 'freesound_community-022901_central-park-67862.mp3',
  wind: 'jarasnat-wind-blowing-trees-290546.mp3', trees: 'freesound_community-wind-trees-and-tags-71388.mp3',
  tank: 'kave_msri-tank-moving-sfx-319878.mp3', tank2: 'dennish18-tank-moving-143104.mp3', tracks: 'u_3rdmeaw7un-tank-track-ratteling-197409.mp3', engine: 'freesound_community-driving-tank-engine-88503.mp3', distant: 'freesound_community-distant-tank-shots-33735.mp3',
};
const MUSIC = { 1: [1, 2, 3, 4].map(i => `19561101.0${i}.mp3`), 2: [1, 2, 3, 4].map(i => `19561102.0${i}.mp3`), 3: [1, 2, 3, 4].map(i => `19561103.0${i}.mp3`), 4: [1, 2, 3, 4, 5, 6].map(i => `19561104.0${i}.mp3`) };
const url = f => encodeURI(f);
const ls = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : +v; } catch (e) { return d; } };

export class AudioSys {
  constructor() { this.mv = ls('bp1956_mv', 0.6); this.sv = ls('bp1956_sv', 0.8); this.buf = {}; this.loops = {}; this.cur = null; this.day = 0; this.last = {}; }
  unlock() { if (this.ctx) { this.ctx.resume(); return; } try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.out = this.ctx.createGain(); this.out.gain.value = this.sv; this.out.connect(this.ctx.destination); } catch (e) { } }
  setVol(m, s) { this.mv = m; this.sv = s; try { localStorage.setItem('bp1956_mv', m); localStorage.setItem('bp1956_sv', s); } catch (e) { } if (this.out) this.out.gain.value = s; if (this.cur) this.cur.volume = m * (this.cur._k ?? 1); }
  // ---- music ----
  play(file, loop, onEnd) {
    const a = new Audio(url(file)); a.loop = !!loop; a.volume = 0; a._k = 0; const old = this.cur; this.cur = a; a.play().catch(() => { });
    if (onEnd) a.addEventListener('ended', () => { if (this.cur === a) onEnd(); });
    const t0 = performance.now(), fade = () => { const k = Math.min(1, (performance.now() - t0) / 3000); a._k = k; if (this.cur === a) a.volume = this.mv * k; if (old) { old.volume = Math.max(0, this.mv * (old._k ?? 1) * (1 - k)); if (k >= 1) { old.pause(); old.src = ''; } } if (k < 1) requestAnimationFrame(fade); }; fade();
  }
  musicDay(day, force) { day = Math.min(4, Math.max(1, day)); if (day === this.day && !force) return; this.day = day; const next = () => { const l = MUSIC[day].filter(f => f !== this.lastTrack); this.lastTrack = l[Math.floor(Math.random() * l.length)]; this.play(this.lastTrack, false, () => { if (this.day === day) next(); }); }; next(); }
  theme(file) { this.day = -1; this.play(file, true); }
  stopMusic() { this.day = -1; if (this.cur) { const a = this.cur; this.cur = null; a.pause(); } }
  // ---- samples ----
  async load(file) { if (this.buf[file]) return this.buf[file]; if (!this.ctx) return null; const p = fetch(url(file)).then(r => r.arrayBuffer()).then(b => this.ctx.decodeAudioData(b)).catch(() => null); this.buf[file] = p; return p; }
  preload() { for (const k of ['bell', 'boom', 'tankshot', 'collapse', 'static', 'grenade', 'bass', 'train']) F[k].forEach(f => this.load(f)); }
  sfx(name, vol = 1) {
    if (!this.ctx || !name) return; const now = this.ctx.currentTime; if (this.last[name] && now - this.last[name] < (name === 'rifle' || name === 'mg' ? 0.07 : 0.12)) return; this.last[name] = now;
    if (name === 'gun' || name === 'aashot') name = 'tankshot'; if (name === 'crash') name = 'collapse';
    if (F[name]) { const f = F[name][Math.floor(Math.random() * F[name].length)]; this.load(f).then(b => { if (!b) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(this.out); const off = name === 'tankshot' ? Math.random() * Math.max(0, b.duration - 2.5) : 0, dur = name === 'tankshot' ? 2.2 : name === 'static' ? 2.5 : name === 'train' ? 6 : Math.min(b.duration, 6); s.start(0, off, dur); g.gain.setValueAtTime(vol, this.ctx.currentTime + dur * 0.7); g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + dur); }); return; }
    this.synth(name, vol);
  }
  synth(name, vol) {
    const c = this.ctx, t = c.currentTime, g = c.createGain(); g.connect(this.out);
    const tone = (f, d, type = 'sine', v = 0.2, at = 0) => { const o = c.createOscillator(), gg = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); gg.gain.setValueAtTime(0, t + at); gg.gain.linearRampToValueAtTime(v * vol, t + at + 0.01); gg.gain.exponentialRampToValueAtTime(0.001, t + at + d); o.connect(gg).connect(g); o.start(t + at); o.stop(t + at + d + 0.05); return o; };
    const noise = (d, v, hp = 800, at = 0, lp = 8000) => { const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = (hp + lp) / 2; f.Q.value = 0.6; const gg = c.createGain(); gg.gain.value = v * vol; s.connect(f).connect(gg).connect(g); s.start(t + at); };
    if (name === 'chime') { tone(660, 0.5, 'sine', 0.22); tone(880, 0.6, 'sine', 0.2, 0.14); tone(1320, 0.8, 'sine', 0.12, 0.28); }
    else if (name === 'click') tone(520, 0.08, 'triangle', 0.18);
    else if (name === 'drop') { tone(220, 0.14, 'triangle', 0.25); noise(0.12, 0.2, 200, 0, 1500); }
    else if (name === 'rifle') { noise(0.16, 0.5, 900, 0, 5000); tone(140, 0.08, 'square', 0.12); }
    else if (name === 'mg') { for (let i = 0; i < 5; i++) noise(0.07, 0.4, 700, i * 0.085, 4000); }
    else if (name === 'molotov') { noise(0.25, 0.3, 3000, 0, 9000); noise(0.9, 0.35, 150, 0.3, 1800); }
    else if (name === 'pots') { for (let i = 0; i < 9; i++) { tone(700 + Math.random() * 1800, 0.25, 'square', 0.07, i * 0.09 + Math.random() * 0.05); noise(0.06, 0.2, 2500, i * 0.09, 9000); } }
  }
  // ---- ambience loops: volume is driven every frame from camera position ----
  loopVol(name, v) {
    let a = this.loops[name]; v = Math.max(0, Math.min(1, v)) * this.sv;
    if (!a) { if (v < 0.02) return; a = this.loops[name] = new Audio(url(LOOPS[name])); a.loop = true; a.volume = 0; a.play().catch(() => { }); }
    a.volume += (v - a.volume) * 0.08; if (a.volume < 0.01 && !a.paused && v < 0.01) a.pause(); else if (v >= 0.02 && a.paused) a.play().catch(() => { });
  }
  silence() { for (const k in this.loops) { this.loops[k].pause(); } }
}
