
const MAP_SIZES = {
  small:  { key: 'small',  name: '小型', label: '小型 (1x)', bh: 18, nch: 6,  chunk: 6,   cell: 0.5,  ds: 0.25, caves: 1, pads: [8, 11],  gold: 300, lives: 20, bud: 1.0,  maxMons: 84,  bosses: 1, specialPads: 0, propMul: 1.0 },
  medium: { key: 'medium', name: '中型', label: '中型 (2x)', bh: 26, nch: 8,  chunk: 6.5, cell: 0.65, ds: 0.4,  caves: 2, pads: [18, 22], gold: 480, lives: 25, bud: 1.45, maxMons: 120, bosses: 1, specialPads: 2, propMul: 1.55 },
  large:  { key: 'large',  name: '大型', label: '大型 (4x)', bh: 36, nch: 12, chunk: 6,   cell: 0.75, ds: 0.5,  caves: 3, pads: [30, 38], gold: 700, lives: 30, bud: 2.0,  maxMons: 160, bosses: 2, specialPads: 4, propMul: 2.15 },
};
let MAP_SIZE = 'small';
let BH = 18, CHUNK = 6, NCH = 6, CELL = 0.5;
const ROAD_HALF = 1.25, PATH_STEP = 0.3;

function getMapCfg(key) { return MAP_SIZES[key || MAP_SIZE] || MAP_SIZES.small; }
function applyMapSize(key) {
  const cfg = getMapCfg(key);
  MAP_SIZE = cfg.key; BH = cfg.bh; CHUNK = cfg.chunk; NCH = cfg.nch; CELL = cfg.cell;
  try { localStorage.setItem('cinderwatch.mapSize', MAP_SIZE); } catch (e) {}
  return cfg;
}

function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((px - ax) * dx + (pz - az) * dz) / l2 : 0; t = sat(t);
  const cx = ax + dx * t, cz = az + dz * t;
  return Math.hypot(px - cx, pz - cz);
}
function segInter(a, b, c, d) {
  const r0 = b[0] - a[0], r1 = b[1] - a[1], s0 = d[0] - c[0], s1 = d[1] - c[1], den = r0 * s1 - r1 * s0;
  if (Math.abs(den) < 1e-9) return -1;
  const t = ((c[0] - a[0]) * s1 - (c[1] - a[1]) * s0) / den, u = ((c[0] - a[0]) * r1 - (c[1] - a[1]) * r0) / den;
  return (t >= 0 && t <= 1 && u >= 0 && u <= 1) ? t : -1;
}
function catmull(pts, step) {
  const raw = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) {
      const t = k / 24, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      raw.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  raw.push(pts[pts.length - 1].slice());
  return resample(raw, step);
}
function resample(raw, step) {
  const out = [raw[0].slice()]; let acc = 0;
  for (let i = 1; i < raw.length; i++) {
    let ax = raw[i - 1][0], az = raw[i - 1][1]; const bx = raw[i][0], bz = raw[i][1];
    let seg = Math.hypot(bx - ax, bz - az);
    while (acc + seg >= step) {
      const t = (step - acc) / seg; ax = ax + (bx - ax) * t; az = az + (bz - az) * t; out.push([ax, az]);
      seg = Math.hypot(bx - ax, bz - az); acc = 0;
    }
    acc += seg;
  }
  const l = raw[raw.length - 1], o = out[out.length - 1];
  if (Math.hypot(l[0] - o[0], l[1] - o[1]) > step * 0.4) out.push(l.slice());
  return out;
}
function relax(poly, iters) {
  for (let k = 0; k < iters; k++) for (let i = 1; i < poly.length - 1; i++) {
    poly[i][0] = poly[i][0] * 0.5 + (poly[i - 1][0] + poly[i + 1][0]) * 0.25;
    poly[i][1] = poly[i][1] * 0.5 + (poly[i - 1][1] + poly[i + 1][1]) * 0.25;
  }
  return poly;
}
function polyMinDist(poly, x, z, i0 = 0, i1 = poly.length - 1) {
  let best = 1e9, bi = 0;
  for (let i = i0; i < i1; i++) { const d = segDist(x, z, poly[i][0], poly[i][1], poly[i + 1][0], poly[i + 1][1]); if (d < best) { best = d; bi = i; } }
  return [best, bi];
}
function allPolysMinDist(polys, x, z) {
  let best = 1e9, bp = 0, bi = 0;
  for (let p = 0; p < polys.length; p++) {
    const r = polyMinDist(polys[p], x, z);
    if (r[0] < best) { best = r[0]; bp = p; bi = r[1]; }
  }
  return [best, bp, bi];
}

function tryRoad(rng) {
  const zc = rng.range(-6.5, 9), kx = rng.range(0.5, 10.5);
  const way = [[-17.6, zc], [-12.0, zc]];
  const endA = [kx, -6.2], endB = [kx, -11.4];
  let cur = way[1], dir = 0;
  const nMid = rng.int(4, 7);
  const clearOf = (p, upto) => { for (let i = 0; i < upto; i++) if (segDist(p[0], p[1], way[i][0], way[i][1], way[i + 1][0], way[i + 1][1]) < 6.2) return false; return true; };
  for (let k = 0; k < nMid; k++) {
    let ok = false;
    for (let t = 0; t < 30 && !ok; t++) {
      const a = dir + rng.range(-2.3, 2.3), len = rng.range(5.5, 11.5);
      const p = [cur[0] + Math.cos(a) * len, cur[1] + Math.sin(a) * len];
      if (p[0] < -10.5 || p[0] > 14.2 || p[1] < -6.5 || p[1] > 14.2) continue;
      if (p[0] + p[1] > 24) continue;
      if (Math.abs(p[0] - kx) < 6.5 && p[1] < -4) continue;
      if (!clearOf(p, way.length - 2)) continue;
      let bad = false;
      for (let i = 0; i < way.length - 2 && !bad; i++) {
        if (segInter(cur, p, way[i], way[i + 1]) >= 0) bad = true;
        for (let u = 0.25; u <= 1 && !bad; u += 0.25) if (segDist(cur[0] + (p[0] - cur[0]) * u, cur[1] + (p[1] - cur[1]) * u, way[i][0], way[i][1], way[i + 1][0], way[i + 1][1]) < 5.6) bad = true;
      }
      if (bad) continue;
      way.push(p); dir = Math.atan2(p[1] - cur[1], p[0] - cur[0]); cur = p; ok = true;
    }
    if (!ok) return null;
  }
  way.push(endA, endB);
  let poly = relax(catmull(way, PATH_STEP), 10);
  poly = resample(poly, PATH_STEP);
  poly[poly.length - 1] = [kx, -11.4];
  const n = poly.length, L = (n - 1) * PATH_STEP;
  if (L < 58 || L > 92) return null;
  const gap = Math.round(10 / PATH_STEP);
  for (let i = 0; i < n; i++) {
    const [x, z] = poly[i], s = i * PATH_STEP;
    if (x > 15.3 || z > 15.3 || z < -11.6 || x + z > 26) return null;
    if (s > 7 && x < -12.2) return null;
    if (s < L - 5.5 && Math.abs(x - kx) < 5.6 && z < -8.6) return null;
    if (s > 7 && s < L - 6 && (z < -9.2)) return null;
    for (let j = i + gap; j < n; j += 2) if (Math.hypot(poly[j][0] - x, poly[j][1] - z) < 6.0) return null;
    if (i >= 4 && i < n - 4) {
      const a = Math.atan2(poly[i][1] - poly[i - 4][1], poly[i][0] - poly[i - 4][0]), b = Math.atan2(poly[i + 4][1] - poly[i][1], poly[i + 4][0] - poly[i][0]);
      if (Math.abs(angDiff(a, b)) > 0.62) return null;
    }
  }
  return { poly, L, zc, kx, way };
}

function buildSplinePath(way, endPt) {
  let poly = relax(catmull(way, PATH_STEP), 10);
  poly = resample(poly, PATH_STEP);
  poly[poly.length - 1] = endPt.slice();
  return { poly, L: (poly.length - 1) * PATH_STEP };
}

function buildMultiPaths(rng, cfg) {
  const bh = cfg.bh, gateZ = -bh + 6.6;
  const kx = rng.range(-3.5, 4.5);
  const endB = [kx, gateZ];
  const paths = [], caves = [];

  if (cfg.caves === 2) {
    // Medium (52x52, bh=26): 2 West caves converging into a Y-junction before the central-rear keep
    const z0 = rng.range(-10.5, -3.5), z1 = rng.range(8.5, 16.5);
    const jx = kx + rng.range(-3, 4), jz = rng.range(-7, -1);
    const w0 = [
      [-bh + 0.4, z0], [-bh + 5.8, z0],
      [rng.range(-13, -6), z0 + rng.range(-3, 5)],
      [rng.range(-4, 5), rng.range(-3, 5)],
      [jx + rng.range(-2, 2), jz + rng.range(1, 4)],
      [kx, gateZ + 6.5], endB,
    ];
    const w1 = [
      [-bh + 0.4, z1], [-bh + 5.8, z1],
      [rng.range(-11, -3), z1 + rng.range(-4, 3)],
      [rng.range(4, 14), rng.range(10, 17)],
      [rng.range(10, 18), rng.range(-2, 7)],
      [jx + rng.range(2, 6), jz + rng.range(0, 4)],
      [kx, gateZ + 6.5], endB,
    ];
    const p0 = buildSplinePath(w0, endB), p1 = buildSplinePath(w1, endB);
    paths.push(p0, p1);
    caves.push({ x: -bh + 3.4, z: z0, ry: 0, pi: 0 }, { x: -bh + 3.4, z: z1, ry: 0, pi: 1 });
  } else {
    // Large (72x72, bh=36): 3 caves; randomly 1 central-rear keep OR 2 separated beacon keeps!
    const dualKeep = rng.chance(0.5);
    const z0 = rng.range(-17, -8), z1 = rng.range(10, 21), z2 = rng.range(4, 18);
    if (dualKeep) {
      const kx0 = rng.range(-16.5, -10.5), kx1 = rng.range(10.5, 16.5);
      const end0 = [kx0, gateZ], end1 = [kx1, gateZ], midEnd = rng.chance(0.5) ? end0 : end1;
      const w0 = [
        [-bh + 0.4, z0], [-bh + 6.0, z0],
        [rng.range(-22, -14), z0 + rng.range(-4, 6)],
        [rng.range(-14, -6), rng.range(-4, 6)],
        [kx0 - rng.range(-2, 3), gateZ + 11],
        [kx0, gateZ + 6.5], end0,
      ];
      const w1 = [
        [-bh + 0.4, z1], [-bh + 6.0, z1],
        [rng.range(-18, -8), z1 + rng.range(-5, 4)],
        [rng.range(-4, 6), rng.range(16, 24)],
        [rng.range(2, 10), rng.range(0, 10)],
        [midEnd[0], gateZ + 11],
        [midEnd[0], gateZ + 6.5], midEnd,
      ];
      const w2 = [
        [bh - 0.4, z2], [bh - 6.0, z2],
        [rng.range(16, 24), z2 + rng.range(-6, 5)],
        [rng.range(14, 22), rng.range(-10, 0)],
        [kx1 + rng.range(-2, 4), gateZ + 11],
        [kx1, gateZ + 6.5], end1,
      ];
      paths.push(buildSplinePath(w0, end0), buildSplinePath(w1, midEnd), buildSplinePath(w2, end1));
      caves.push(
        { x: -bh + 3.4, z: z0, ry: 0, pi: 0 },
        { x: -bh + 3.4, z: z1, ry: 0, pi: 1 },
        { x: bh - 3.4, z: z2, ry: PI, pi: 2 },
      );
      return { paths, caves, kx: kx0, keeps: [{ x: kx0, z: gateZ }, { x: kx1, z: gateZ }], dualKeep: true, zc: caves[0].z };
    }
    const w0 = [
      [-bh + 0.4, z0], [-bh + 6.0, z0],
      [rng.range(-20, -12), z0 + rng.range(-4, 6)],
      [rng.range(-10, -2), rng.range(-6, 5)],
      [rng.range(-16, -8), rng.range(-18, -10)],
      [kx - rng.range(3, 6), gateZ + 11],
      [kx, gateZ + 6.5], endB,
    ];
    const w1 = [
      [-bh + 0.4, z1], [-bh + 6.0, z1],
      [rng.range(-18, -8), z1 + rng.range(-5, 4)],
      [rng.range(-4, 6), rng.range(18, 26)],
      [rng.range(4, 14), rng.range(4, 12)],
      [rng.range(-6, 4), rng.range(-8, 0)],
      [kx, gateZ + 11],
      [kx, gateZ + 6.5], endB,
    ];
    const w2 = [
      [bh - 0.4, z2], [bh - 6.0, z2],
      [rng.range(15, 24), z2 + rng.range(-6, 5)],
      [rng.range(16, 25), rng.range(-12, -2)],
      [rng.range(8, 16), rng.range(-20, -12)],
      [kx + rng.range(4, 7), gateZ + 11],
      [kx, gateZ + 6.5], endB,
    ];
    const p0 = buildSplinePath(w0, endB), p1 = buildSplinePath(w1, endB), p2 = buildSplinePath(w2, endB);
    paths.push(p0, p1, p2);
    caves.push(
      { x: -bh + 3.4, z: z0, ry: 0, pi: 0 },
      { x: -bh + 3.4, z: z1, ry: 0, pi: 1 },
      { x: bh - 3.4, z: z2, ry: PI, pi: 2 },
    );
  }
  return { paths, caves, kx, keeps: [{ x: kx, z: gateZ }], dualKeep: false, zc: caves[0].z };
}

function tryStream(rng, road, allPolys) {
  const { poly, L, kx } = road, bh = BH, gateZ = -bh + 6.6;
  const polys = allPolys || [poly];
  for (let t = 0; t < 80; t++) {
    const sx = rng.range(-bh * .55, bh * .65), sz = rng.range(-bh + 5.5, bh * .15);
    if (Math.abs(sx - kx) < 7 && sz < gateZ + 5) continue;
    if (allPolysMinDist(polys, sx, sz)[0] < 3.6) continue;
    const front = rng.chance(0.6);
    const ex = front ? rng.range(-bh + 5, bh - 5) : bh + 0.6, ez = front ? bh + 0.6 : rng.range(-bh * .4, bh - 5);
    const mx = (sx + ex) / 2 + rng.range(-5, 5), mz = (sz + ez) / 2 + rng.range(-5, 5);
    const raw = [];
    for (let k = 0; k <= 40; k++) { const u = k / 40, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; raw.push([a * sx + b * mx + c * ex, a * sz + b * mz + c * ez]); }
    const sp = resample(raw, 0.5);
    if (sp.length < 20) continue;
    let cross = null, count = 0, bad = false;
    for (let i = 0; i < sp.length - 1 && !bad; i++) {
      for (let j = 0; j < poly.length - 1; j++) {
        const tt = segInter(sp[i], sp[i + 1], poly[j], poly[j + 1]);
        if (tt >= 0) {
          count++; if (count > 1) { bad = true; break; }
          const sa = Math.atan2(sp[i + 1][1] - sp[i][1], sp[i + 1][0] - sp[i][0]), ra = Math.atan2(poly[j + 1][1] - poly[j][1], poly[j + 1][0] - poly[j][0]);
          let rel = Math.abs(angDiff(sa, ra)); if (rel > HPI) rel = PI - rel;
          cross = { i, j, s: j * PATH_STEP, x: sp[i][0] + (sp[i + 1][0] - sp[i][0]) * tt, z: sp[i][1] + (sp[i + 1][1] - sp[i][1]) * tt, rel, ra };
        }
      }
    }
    if (bad || count !== 1) continue;
    if (cross.rel < 0.85 || cross.s < 9 || cross.s > L - 9) continue;
    for (let i = 0; i < sp.length && !bad; i++) {
      const [x, z] = sp[i];
      if (Math.hypot(x - cross.x, z - cross.z) > 3.6 && polyMinDist(poly, x, z)[0] < 3.0) bad = true;
      if (Math.abs(x - kx) < 6.4 && z < gateZ + 3) bad = true;
      if (x < -bh + 5.2) bad = true;
    }
    if (bad) continue;
    return { pts: sp, cross, src: [sx, sz], front };
  }
  // Fallback scenic stream near front corner for large/medium maps
  const sx = rng.range(4, bh - 8), sz = rng.range(4, bh - 10), ex = sx + rng.range(-4, 4), ez = bh + 0.6;
  const raw = []; for (let k = 0; k <= 30; k++) { const u = k / 30; raw.push([lerp(sx, ex, u), lerp(sz, ez, u)]); }
  const sp = resample(raw, 0.5);
  return { pts: sp, cross: null, src: [sx, sz], front: true };
}

function choosePads(rng, paths, keeps, stream, cfg) {
  const polys = paths.map(p => p.poly), bh = cfg.bh, gateZ = -bh + 6.6;
  const cand = [], off = ROAD_HALF + 1.7;
  for (let pi = 0; pi < paths.length; pi++) {
    const poly = paths[pi].poly, L = paths[pi].L;
    for (let s = 7.5; s < L - 4.0; s += 1.0) {
      const i = Math.round(s / PATH_STEP), a = poly[Math.max(0, i - 2)], b = poly[Math.min(poly.length - 1, i + 2)];
      const tx = b[0] - a[0], tz = b[1] - a[1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
      for (const side of [-1, 1]) {
        const x = poly[i][0] + nx * off * side, z = poly[i][1] + nz * off * side;
        if (Math.abs(x) > bh - 2.8 || Math.abs(z) > bh - 2.8) continue;
        if (x < -bh + 6.6) continue;
        if (cfg.caves >= 3 && x > bh - 6.6) continue;
        if (keeps.some(kp => Math.abs(x - kp.x) < 6.5 && z < gateZ + 2.2)) continue;
        if (z < gateZ - 1.2) continue;
        if (allPolysMinDist(polys, x, z)[0] < off - 0.25) continue;
        if (stream && polyMinDist(stream.pts, x, z)[0] < 2.8) continue;
        let cov = 0, covShort = 0, lanes = 0;
        for (let pj = 0; pj < polys.length; pj++) {
          let lc = 0;
          for (let j = 0; j < polys[pj].length; j += 2) {
            const d2 = dist2(x, z, polys[pj][j][0], polys[pj][j][1]);
            if (d2 < 42) lc += PATH_STEP * 2;
            if (d2 < 23) covShort += PATH_STEP * 2;
          }
          if (lc > 1.5) lanes++;
          cov += lc;
        }
        if (cov < 6.5 || covShort < 2.4) continue;
        cand.push({ x, z, s, pi, side, cov, covShort, lanes });
      }
    }
  }
  const [minP, maxP] = cfg.pads;
  if (cand.length < minP) return null;
  cand.sort((p, q) => (q.cov + q.lanes * 4) - (p.cov + p.lanes * 4));
  const pads = [];
  const far = (c, dmin) => pads.every(p => dist2(p.x, p.z, c.x, c.z) > dmin * dmin);
  const minD = cfg.key === 'small' ? 4.6 : 4.9;
  for (let pass = 0; pass < 2; pass++) for (let pi = 0; pi < paths.length; pi++) for (let third = 0; third < 3; third++) {
    const L = paths[pi].L;
    const c = cand.find(c => c.pi === pi && Math.min(2, Math.floor(c.s / L * 3)) === third && far(c, minD));
    if (c && pads.length < maxP) pads.push(c);
  }
  for (const c of cand) { if (pads.length >= maxP) break; if (far(c, minD)) pads.push(c); }
  if (pads.length < minP) return null;

  // Assign tactical buff pads ('range' high-ground / 'dmg' power) on Medium & Large maps
  if (cfg.specialPads > 0) {
    const ranked = pads.slice().sort((a, b) => (b.lanes * 10 + b.cov) - (a.lanes * 10 + a.cov));
    for (let i = 0; i < Math.min(cfg.specialPads, ranked.length); i++) {
      ranked[i].buff = (i % 2 === 0) ? 'range' : 'dmg';
    }
  }
  pads.sort((p, q) => p.pi - q.pi || p.s - q.s);
  return pads;
}

function genLayout(seed, sizeKey) {
  const cfg = applyMapSize(sizeKey || MAP_SIZE);
  const rng = makeRng(seed * 7919 + 13 + cfg.bh * 31);
  if (cfg.caves === 1) {
    let best = null;
    for (let attempt = 0; attempt < 2500; attempt++) {
      const road = tryRoad(rng); if (!road) continue;
      const stream = tryStream(rng, road); if (!stream || !stream.cross) continue;
      const paths = [{ poly: road.poly, L: road.L }];
      const keeps = [{ x: road.kx, z: -11.4 }];
      const pads = choosePads(rng, paths, keeps, stream, cfg); if (!pads) continue;
      let minx = 99, maxx = -99, minz = 99, maxz = -99;
      for (const p of road.poly) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); minz = Math.min(minz, p[1]); maxz = Math.max(maxz, p[1]); }
      let turn = 0; const pp = road.poly;
      for (let i = 6; i < pp.length - 6; i += 3) turn += Math.abs(angDiff(Math.atan2(pp[i][1] - pp[i - 3][1], pp[i][0] - pp[i - 3][0]), Math.atan2(pp[i + 3][1] - pp[i][1], pp[i + 3][0] - pp[i][0])));
      const score = Math.min(road.L, 84) * 0.55 + turn * 3.2 + pads.length * 2 + (maxx - Math.max(minx, -12)) * 0.3 + (maxz - minz) * 0.3 + rng() * 5;
      if (!best || score > best.score) best = { road, stream, pads, score, turn };
      if (attempt > 700 && best) break;
    }
    if (!best) return null;
    const { road, stream, pads } = best;
    const cave = { x: -14.6, z: road.zc, ry: 0, pi: 0 };
    return {
      seed, cfg, pts: road.poly, L: road.L, paths: [{ poly: road.poly, L: road.L }], caves: [cave], cave,
      keeps: [{ x: road.kx, z: -11.4 }], dualKeep: false,
      gate: { x: road.kx, z: -11.4 }, kx: road.kx, stream: stream.pts, cross: stream.cross, streamFront: stream.front, pads, mirrored: false,
    };
  }
function validateMultiPaths(paths, bh) {
  for (const pt of paths) {
    const p = pt.poly;
    for (let i = 4; i < p.length - 4; i++) {
      if (Math.abs(p[i][0]) > bh - 2.2 || Math.abs(p[i][1]) > bh - 2.2) return false;
      const a = Math.atan2(p[i][1] - p[i - 4][1], p[i][0] - p[i - 4][0]);
      const b = Math.atan2(p[i + 4][1] - p[i][1], p[i + 4][0] - p[i][0]);
      if (Math.abs(angDiff(a, b)) > 0.78) return false;
    }
  }
  return true;
}

  // Medium / Large multi-path layout
  for (let attempt = 0; attempt < 90; attempt++) {
    const mp = buildMultiPaths(rng, cfg);
    if (attempt < 65 && !validateMultiPaths(mp.paths, cfg.bh)) continue;
    const road0 = { poly: mp.paths[0].poly, L: mp.paths[0].L, kx: mp.kx };
    const stream = tryStream(rng, road0, mp.paths.map(p => p.poly));
    const pads = choosePads(rng, mp.paths, mp.keeps, stream, cfg);
    if (!pads) continue;
    return {
      seed, cfg, pts: mp.paths[0].poly, L: mp.paths[0].L, paths: mp.paths, caves: mp.caves, cave: mp.caves[0],
      keeps: mp.keeps, dualKeep: !!mp.dualKeep,
      gate: mp.keeps[0], kx: mp.kx, stream: stream.pts, cross: stream.cross, streamFront: stream.front, pads, mirrored: false,
    };
  }
  return null;
}
