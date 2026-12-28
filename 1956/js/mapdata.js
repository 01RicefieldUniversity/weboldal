// Map data derived from bp1956.pdf (coordinates in PDF points, converted to metres)
export const SC = 0.08, OX = 5800, OY = 6250;
export const wx = px => (px - OX) * SC;
export const wz = py => (py - OY) * SC;

// Active playfield (inside the magenta lines of the sketch)
export const BOUNDS = { x0: wx(800), x1: wx(11380), z0: wz(120), z1: wz(12380) };

// [id, type, style, floors, x0,y0,x1,y1, (courtyard cx0,cy0,cx1,cy1)]
const B = [
  // --- block A (church block)
  ['a1', 'res', 'ecl', 4, 2329, 3159, 2738, 3731, 2425, 3264, 2643, 3654],
  ['a2', 'res', 'ecl', 3, 2259, 3798, 2566, 3967, 2310, 3816, 2523, 3950],
  ['a3', 'res', 'ecl', 3, 2588, 3831, 2885, 3981, 2623, 3848, 2850, 3964],
  ['a4', 'res', 'ecl', 3, 2907, 3831, 3204, 3981, 2952, 3857, 3159, 3955],
  ['church', 'church', 'church', 1, 3054, 3469, 3303, 3784],
  // --- block B
  ['b1', 'res', 'ecl', 4, 2274, 4055, 2559, 4370, 2311, 4102, 2522, 4343],
  ['b2', 'res', 'ecl', 3, 2586, 4046, 2884, 4196, 2620, 4072, 2849, 4170],
  ['b3', 'res', 'ecl', 3, 2911, 4051, 3208, 4191, 2953, 4076, 3165, 4166],
  ['b4', 'res', 'ecl', 3, 2282, 4378, 2563, 4547],
  ['b5', 'res', 'ecl', 4, 2588, 4251, 2906, 4533, 2642, 4286, 2852, 4497],
  ['b6', 'res', 'ecl', 4, 2931, 4234, 3188, 4549, 2972, 4274, 3147, 4479],
  // --- block C
  ['c1', 'res', 'ecl', 4, 2252, 4725, 2816, 5055, 2322, 4784, 2780, 4978],
  ['c2', 'res', 'ecl', 4, 2840, 4725, 3226, 5055, 2917, 4769, 3148, 5011],
  ['c3', 'res', 'ecl', 3, 2216, 5083, 2674, 5365, 2295, 5121, 2626, 5313],
  ['c4', 'res', 'ecl', 4, 2690, 5077, 3213, 5370, 2787, 5121, 3137, 5307],
  // --- block D
  ['d1', 'res', 'ecl', 4, 2191, 5645, 2634, 6063, 2274, 5716, 2582, 5972],
  ['d2', 'res', 'ecl', 4, 2675, 5614, 3204, 6056, 2785, 5690, 3093, 5946],
  ['d3', 'res', 'ecl', 4, 2191, 6105, 2772, 6621, 2270, 6206, 2687, 6521],
  ['d4', 'res', 'ecl', 3, 2814, 6105, 3210, 6641, 2864, 6238, 3161, 6494],
  // --- block E
  ['e1', 'res', 'ecl', 4, 2228, 6930, 2767, 8297, 2363, 7057, 2625, 8181],
  ['e2', 'res', 'ecl', 4, 2787, 6939, 3187, 7534, 2876, 7018, 3087, 7455],
  ['e3', 'res', 'ecl', 3, 2781, 7560, 3177, 8280, 2844, 7633, 3093, 8180],
  // --- block F
  ['f1', 'res', 'ecl', 4, 2252, 8706, 3122, 9489, 2409, 8855, 2974, 9297],
  ['f2', 'res', 'ecl', 4, 2270, 9578, 3097, 10579, 2390, 9698, 2942, 10451],
  ['cafe1', 'cafe', 'ecl', 2, 2228, 10673, 2429, 11488],
  // --- one-storey poor houses
  ...Array.from({ length: 8 }, (_, i) => ['p' + (i + 1), 'res', 'poor', 1, 4049 + i * 357, 3196, 4049 + i * 357 + 345, 3529]),
  // --- brutalist block
  ['brut1', 'brutal', 'brutal', 7, 5799, 4016, 7004, 4540, 5964, 4179, 6791, 4407],
  ['brut2', 'brutal', 'brutal', 5, 5798, 4620, 7006, 5075],
  // --- government / party house, bauhaus
  ['gov', 'gov', 'gov', 4, 3632, 5493, 4702, 5948],
  ['bau1', 'res', 'bauhaus', 5, 4754, 5493, 5334, 7400],
  // --- middle block
  ['g1', 'res', 'ecl', 4, 3612, 7745, 4150, 8422, 3709, 7831, 4053, 8336],
  ['hq', 'hq', 'panel', 4, 4237, 7755, 5348, 8232],
  ['g3', 'res', 'panel', 4, 4250, 8259, 5335, 8663],
  ['g4', 'res', 'panel', 5, 4251, 8734, 5335, 9471],
  ['g5', 'res', 'ecl', 4, 3631, 8481, 4191, 9488, 3761, 8625, 4047, 9384],
  ['g6', 'res', 'ecl', 4, 4470, 9578, 5304, 11419, 4604, 9863, 5127, 11275],
  ['g7', 'res', 'ecl', 4, 3659, 10485, 4420, 11451, 3791, 10630, 4259, 11294],
  // --- right block
  ['h1', 'res', 'ecl', 4, 5807, 5575, 6946, 6411, 5989, 5754, 6739, 6260],
  ['h2', 'res', 'ecl', 4, 5821, 6515, 6932, 7351, 5983, 6689, 6733, 7194],
  ['cafe2', 'cafe', 'ecl', 2, 5821, 7434, 6919, 7705],
  ['h3', 'res', 'ecl', 4, 5773, 8183, 6552, 9688, 5916, 8337, 6384, 9481],
  ['rest', 'rest', 'ecl', 2, 6621, 8203, 7062, 10533],
  ['hotel', 'hotel', 'hotel', 5, 5796, 9756, 6524, 10600],
  ['hotel2', 'hotel', 'hotel', 5, 5801, 10600, 6986, 11280],
  // --- bottom
  ['s1', 'res', 'bauhaus', 5, 2373, 11870, 3780, 12350],
  ['s2', 'res', 'bauhaus', 5, 3805, 11870, 5215, 12350],
  ['s3', 'res', 'szec', 4, 5700, 11760, 6990, 12363],
  // --- north: station + housing blocks
  ['station', 'station', 'station', 2, 1636, 1978, 4348, 2559],
  ['t1', 'res', 'panel', 5, 4530, 1856, 5690, 2327], ['t2', 'res', 'panel', 5, 5705, 1856, 6863, 2327],
  ['t3', 'res', 'panel', 5, 4918, 1148, 6078, 1619], ['t4', 'res', 'panel', 5, 6093, 1148, 7250, 1619],
  ['t5', 'res', 'panel', 5, 5315, 410, 6475, 882], ['t6', 'res', 'panel', 5, 6490, 410, 7647, 882],
  // --- west of the Körút ("további házak")
  ...[[3200, 3900], [4000, 4560], [4700, 5380], [5600, 6650], [6930, 7600], [7650, 8300], [8700, 9480], [9580, 10570], [10670, 11480], [11870, 12330]]
    .map((r, i) => ['w' + (i + 1), 'res', 'ecl', 3 + (i % 2), 885, r[0], 1290, r[1], 985, r[0] + 110, 1190, r[1] - 110]),
];

const SHOPS = { c2: 'kozert', f1: 'kozert', h2: 'kozert', d2: 'pharm', g1: 'pharm', h3: 'pharm', a4: 'tailor', g7: 'tailor', e3: 'vas' };

export const BUILDINGS = B.map(b => {
  const o = { id: b[0], type: b[1], style: b[2], floors: b[3], x0: wx(b[4]), z0: wz(b[5]), x1: wx(b[6]), z1: wz(b[7]) };
  if (b.length > 8) { o.cx0 = wx(b[8]); o.cz0 = wz(b[9]); o.cx1 = wx(b[10]); o.cz1 = wz(b[11]); if (o.cx1 - o.cx0 < 7 || o.cz1 - o.cz0 < 7) { delete o.cx0; } }
  o.x = (o.x0 + o.x1) / 2; o.z = (o.z0 + o.z1) / 2;
  if (SHOPS[o.id]) o.shop = SHOPS[o.id];
  return o;
});

const R = (x0, y0, x1, y1) => ({ x0: wx(x0), z0: wz(y0), x1: wx(x1), z1: wz(y1), x: wx((x0 + x1) / 2), z: wz((y0 + y1) / 2) });
export const MARKET = R(3655, 6093, 4691, 7373);
export const PARK = R(3588, 3835, 5063, 5090);
export const PARK2 = R(2784, 3164, 3601, 3446);
export const PLAYGROUND = R(3729, 4128, 3981, 4379);
export const LOTS = [R(2475, 10661, 3112, 11447), R(3631, 9578, 4419, 10411)];
export const LENIN = { x: wx(4262), z: wz(6030), r: 200 };
export const VILLANY = { x: wx(2066), z: wz(3117) };
export const SIDEWALKS = [
  [2190, 3120, 3310, 3990], [2190, 4040, 3310, 4560], [2190, 4715, 3310, 5380], [2180, 5605, 3310, 6650], [2190, 6920, 3310, 8305], [2190, 8695, 3310, 11495],
  [4030, 3180, 6920, 3545], [5760, 3990, 7040, 5100], [3600, 5470, 5360, 7410], [3595, 7735, 5360, 11465], [5760, 5550, 6990, 7720], [5750, 8170, 7080, 11300],
  [2350, 11860, 5240, 12420], [5680, 11750, 7010, 12420], [860, 3180, 1310, 12420], [1600, 1950, 4380, 2600],
].map(r => R(...r));
// river bank polyline (north -> south), far bank x
export const BANK = [[9000, -3000], [8500, 150], [7700, 2300], [7450, 3000], [7450, 14500]].map(p => [wx(p[0]), wz(p[1])]);
export const FARBANK = wx(11400);

// Roads: name, width(m), flags (k = keramit, n = narrow, t = tram), polyline in pts
const RD = [
  ['Kossuth út', 34, 't', [[300, 2810], [7250, 2810], [8150, 100], [8480, -900]]],
  ['Körút', 34, 't', [[1650, 2810], [1650, 12800]]],
  ['Rakparti út', 20, '', [[7250, 2810], [7250, 12800]]],
  ['Bagi utca', 20, '', [[3830, 2810], [3830, 3680], [3420, 4100], [3420, 11680]]],
  ['Hosszú utca', 18, 'k', [[5565, 3680], [5565, 11680]]],
  ['Rókusi tér', 16, '', [[3830, 3680], [7250, 3680]]],
  ['Köves utca', 18, 'k', [[3420, 5290], [7250, 5290]]],
  ['Tömő utca', 7, 'n', [[1650, 4014], [3500, 4014]]],
  ['Ügető utca', 11, 'n', [[1650, 4637], [3420, 4637]]],
  ['Orvos utca', 14, 'n', [[1650, 5492], [3420, 5492]]],
  ['Félegyházi utca', 18, '', [[1650, 6785], [3420, 6785]]],
  ['Rövid utca', 20, '', [[1650, 8500], [3420, 8500]]],
  ['Piac utca', 18, 'k', [[3420, 7572], [5565, 7572]]],
  ['Dunai utca', 20, 'k', [[5565, 7945], [7250, 7945]]],
  ['Szirmai utca', 20, '', [[1650, 11680], [7250, 11680]]],
];
export const ROADS = RD.map((r, i) => ({ i, name: r[0], width: r[1], keramit: r[2].includes('k'), narrow: r[2].includes('n'), tram: r[2].includes('t'), pts: r[3].map(p => [wx(p[0]), wz(p[1])]) }));

// Enemy entry points (outside the playfield) and the junction named in recon reports
export const ENTRIES = {
  W: { pts: [[wx(300), wz(2810)]], junction: ['Kossuth út', 'Körút'] },
  S: { pts: [[wx(1650), wz(12800)], [wx(7250), wz(12800)]], junction: ['Körút', 'Szirmai utca'] },
  NE: { pts: [[wx(8480), wz(-900)]], junction: ['Kossuth út', 'Rakparti út'] },
};
// Tram route (centre line) : south end of Körút -> Kossuth út -> north-east
export const TRAMLINE = [[1650, 12800], [1650, 3100], [1760, 2880], [1980, 2810], [7250, 2810], [8150, 100], [8480, -900]].map(p => [wx(p[0]), wz(p[1])]);
export const RAIL_Y = [1700, 1775, 1850, 1925].map(wz);
export const RAIL_X = [wx(-4000), wx(4330)];

// ---------- road graph ----------
function buildGraph() {
  const segs = [];
  ROADS.forEach(r => { for (let i = 0; i < r.pts.length - 1; i++) segs.push({ r, a: r.pts[i], b: r.pts[i + 1], cuts: [0, 1] }); });
  const EPS = 4;
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const s = segs[i], t = segs[j];
    const d1x = s.b[0] - s.a[0], d1z = s.b[1] - s.a[1], d2x = t.b[0] - t.a[0], d2z = t.b[1] - t.a[1];
    const den = d1x * d2z - d1z * d2x; if (Math.abs(den) < 1e-6) continue;
    const ex = t.a[0] - s.a[0], ez = t.a[1] - s.a[1];
    let u = (ex * d2z - ez * d2x) / den, v = (ex * d1z - ez * d1x) / den;
    const l1 = Math.hypot(d1x, d1z), l2 = Math.hypot(d2x, d2z);
    if (u < -EPS / l1 || u > 1 + EPS / l1 || v < -EPS / l2 || v > 1 + EPS / l2) continue;
    s.cuts.push(Math.min(1, Math.max(0, u))); t.cuts.push(Math.min(1, Math.max(0, v)));
  }
  const nodes = [], edges = [];
  const node = (x, z) => { for (const n of nodes) if (Math.hypot(n.x - x, n.z - z) < 6) return n; const n = { id: nodes.length, x, z, e: [] }; nodes.push(n); return n; };
  for (const s of segs) {
    const cs = [...new Set(s.cuts.map(c => Math.round(c * 1e4) / 1e4))].sort((a, b) => a - b);
    for (let k = 0; k < cs.length - 1; k++) {
      const A = node(s.a[0] + (s.b[0] - s.a[0]) * cs[k], s.a[1] + (s.b[1] - s.a[1]) * cs[k]);
      const Bn = node(s.a[0] + (s.b[0] - s.a[0]) * cs[k + 1], s.a[1] + (s.b[1] - s.a[1]) * cs[k + 1]);
      if (A === Bn) continue;
      const e = { id: edges.length, a: A.id, b: Bn.id, road: s.r.i, len: Math.hypot(A.x - Bn.x, A.z - Bn.z) };
      edges.push(e); A.e.push(e.id); Bn.e.push(e.id);
    }
  }
  return { nodes, edges };
}
export const GRAPH = buildGraph();

export function nearestRoad(x, z, maxD = 1e9) {
  let best = null;
  for (const e of GRAPH.edges) {
    const A = GRAPH.nodes[e.a], Bn = GRAPH.nodes[e.b];
    const dx = Bn.x - A.x, dz = Bn.z - A.z; let t = ((x - A.x) * dx + (z - A.z) * dz) / (dx * dx + dz * dz); t = Math.max(0, Math.min(1, t));
    const px = A.x + dx * t, pz = A.z + dz * t, d = Math.hypot(px - x, pz - z);
    if (d < maxD && (!best || d < best.d)) best = { e, t, x: px, z: pz, d, road: ROADS[e.road] };
  }
  return best;
}
export function nearestNode(x, z) { let b = null, bd = 1e9; for (const n of GRAPH.nodes) { const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; b = n; } } return b; }

// Dijkstra over nodes; blocked = Set of edge ids. Returns node id list or null.
export function findPath(from, to, blocked) {
  const N = GRAPH.nodes.length, dist = new Array(N).fill(1e12), prev = new Array(N).fill(-1), done = new Array(N).fill(false);
  dist[from] = 0;
  for (; ;) {
    let u = -1, bd = 1e12; for (let i = 0; i < N; i++) if (!done[i] && dist[i] < bd) { bd = dist[i]; u = i; }
    if (u < 0) return null; if (u === to) break; done[u] = true;
    for (const eid of GRAPH.nodes[u].e) {
      if (blocked && blocked.has(eid)) continue;
      const e = GRAPH.edges[eid], v = e.a === u ? e.b : e.a, nd = dist[u] + e.len * (ROADS[e.road].narrow ? 1.6 : 1);
      if (nd < dist[v]) { dist[v] = nd; prev[v] = u; }
    }
  }
  const p = []; for (let u = to; u >= 0; u = prev[u]) p.unshift(u); return p;
}
export const edgeBetween = (a, b) => GRAPH.edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
export const inRect = (r, x, z, m = 0) => x >= r.x0 - m && x <= r.x1 + m && z >= r.z0 - m && z <= r.z1 + m;

// segment vs rect (for line of sight / shells). Returns entry t in [0,1] or -1
export function segRect(ax, az, bx, bz, r) {
  let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
  for (const [p, q] of [[-dx, ax - r.x0], [dx, r.x1 - ax], [-dz, az - r.z0], [dz, r.z1 - az]]) {
    if (Math.abs(p) < 1e-9) { if (q < 0) return -1; continue; }
    const t = q / p; if (p < 0) { if (t > t1) return -1; if (t > t0) t0 = t; } else { if (t < t0) return -1; if (t < t1) t1 = t; }
  }
  return t0;
}
