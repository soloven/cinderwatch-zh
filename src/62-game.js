
const DIFFS = {
  normal:    { key: 'normal',    name: '普通', badge: '普通',   bud: 1.0, hp: 1.0,  spd: 1.0,  gap: 1.0,  bounty: 1.0,  maxMul: 1.0,  desc: '怪物量 1.0x · 原版標準難度，適合新手或輕鬆觀賞。' },
  hard:      { key: 'hard',      name: '困難', badge: '困難',   bud: 1.6, hp: 1.2,  spd: 1.05, gap: 0.75, bounty: 0.8,  maxMul: 1.35, desc: '怪物量 1.6x · 血量 1.2x · 出兵緊湊（推薦挑戰）。' },
  nightmare: { key: 'nightmare', name: '噩夢', badge: '噩夢',   bud: 2.3, hp: 1.45, spd: 1.12, gap: 0.6,  bounty: 0.68, maxMul: 1.7,  desc: '怪物量 2.3x · 血量 1.45x · 大軍壓境，考驗佈陣節奏！' },
  inferno:   { key: 'inferno',   name: '煉獄', badge: '🔥 煉獄', bud: 3.2, hp: 1.75, spd: 1.2,  gap: 0.45, bounty: 0.58, maxMul: 2.0,  desc: '怪物量 3.2x · 血量 1.75x · 狂潮怪物海，極限塔防挑戰！' },
};
let DIFF_KEY = 'hard';
function getDiff(key) { return DIFFS[key || DIFF_KEY] || DIFFS.hard; }
function setDiff(key) {
  const d = getDiff(key);
  DIFF_KEY = d.key;
  try { localStorage.setItem('cinderwatch.diff', DIFF_KEY); } catch (e) {}
  return d;
}
try { const sd = localStorage.getItem('cinderwatch.diff'); if (sd && DIFFS[sd]) DIFF_KEY = sd; } catch (e) {}

Object.assign(G, {
  press: 1, bountyMul: 1, dmgMul: 1, waveKills: 0, waveLeaks: 0, leaks: 0, leakTypes: {}, slowmo: 0, bossDown: false,
  queue: [], waveT: 0, nextIn: 0, nextCaves: [0], spawning: false, bossWave: false, bossAlive: false, k: 0, phaseT: 0, banner: null, started: false, timeScale: 1, trickle: 0, clearT: 0, paused: false, speed: 1, best: 0, seen: {},
  stageKills: 0, stageByType: {}, stageStartT: 0, clearedBiomes: {},
});
try { const cb = JSON.parse(localStorage.getItem('cinderwatch.cleared') || '{}'); if (cb && typeof cb === 'object') G.clearedBiomes = cb; } catch (e) {}

function waveNumber() { return G.level * 5 + (G.phase === 'rise' ? 1 : Math.max(1, G.k)); }
const ROSTER = {
  skel: [4, 3, 6, .5, 1, 5], rat: [1.7, 5, 9, .2, 2, 3], bat: [4.2, 3, 5, .35, 2, 1.3], ghoul: [5.5, 2, 4, .4, 2, 2],
  slime: [9.5, 1, 3, .9, 3, 2], spider: [3, 3, 6, .25, 3, 2], scarab: [1.9, 5, 8, .18, 2, 0], knight: [12.5, 1, 3, .5, 4, 2], wolf: [5.5, 2, 4, .35, 4, 1.6], bomber: [6, 1, 2, .8, 4, 1.2],
  wraith: [9, 1, 3, .7, 5, 1.4], toad: [8, 1, 3, .7, 5, .7], wisp: [2.6, 4, 7, .22, 5, .8], drummer: [13, 1, 1, 1, 6, .9], gargoyle: [11, 1, 3, .6, 6, .9],
  necro: [18, 1, 1, 1.2, 7, .9], mummy: [15, 1, 2, .9, 7, .9], brute: [32, 1, 1, 2, 8, .7], golem: [40, 1, 1, 2, 8, .7], brood: [30, 1, 1, 2, 9, .6],
  bloodbat: [5.2, 3, 5, .32, 3, .6], bloodknight: [16, 1, 2, .65, 5, .6], crimson: [6.8, 2, 4, .38, 3, .6], bloodmage: [20, 1, 1, 1.2, 7, .5],
  crystalgolem: [42, 1, 1, 2, 9, .5], arcanewraith: [14, 1, 2, .8, 6, .6], starwisp: [3.8, 4, 7, .2, 4, .5], crystalbug: [3.6, 4, 7, .22, 3, .5],
  plaguerat: [2.6, 4, 8, .22, 2, .6], toxicslime: [13, 1, 2, .9, 4, .6], plaguebomber: [9, 1, 2, .85, 5, .5], venomtoad: [11, 1, 2, .75, 6, .5], rotbrute: [38, 1, 1, 2, 9, .5],
  stormgarg: [15, 1, 3, .55, 6, .5], stormwolf: [7.5, 2, 4, .32, 4, .6], thunderdrum: [16, 1, 1, 1, 6, .5], voidwalker: [12, 1, 3, .65, 5, .5], abyssknight: [22, 1, 2, .75, 6, .5],
};
function waveMenu(k, level) {
  const w = level * 5 + k, bio = G.B.bio, menu = [];
  for (const ty in ROSTER) {
    const r = ROSTER[ty], mul = bio.mobs[ty] === undefined ? 1 : bio.mobs[ty], un = Math.min(r[4], bio.early[ty] || 99), wt = r[5] ? r[5] * mul : (bio.mobs[ty] || 0);
    if (w >= un && wt > 0) menu.push([ty, wt * (w === un && w > 1 ? 2.2 : 1)]);
  }
  return menu;
}
function bossType(alt = 0) { const b = G.B.bio.boss; return b[(Math.floor(G.level / BIOMES.length) + alt) % b.length]; }
function pickNextCaves(nextK) {
  const n = G.B && G.B.caves ? G.B.caves.length : 1;
  return Array.from({ length: n }, (_, i) => i);
}
function buildWave(k, level) {
  const cfg = (G.B && G.B.cfg) || getMapCfg(), df = getDiff();
  const q = [], boss = k === 5, lv = 1 + .25 * level;
  const caves = G.nextCaves && G.nextCaves.length ? G.nextCaves : pickNextCaves(k);
  let budget = (34 + 25 * (k - 1)) * lv * G.press * cfg.bud * df.bud * (boss ? .74 : 1), heavy = 0, air = budget * .42;
  const hpMul = (1 + .13 * (k - 1)) * (1 + .27 * level) * (.85 + .15 * G.press) * df.hp;
  const spdMul = df.spd;
  const menu = waveMenu(k, level), tot = menu.reduce((a, b) => a + b[1], 0);
  let t = .6, piIdx = 0;
  if (boss) {
    const bHp = (1 + .4 * level) * Math.pow(G.press, .4) * df.hp;
    q.push({ t: 2.2, type: bossType(0), hpMul: bHp, spdMul, pi: caves[0] || 0 });
    if (cfg.bosses >= 2 && caves.length > 1) {
      const altPool = ['ogre', 'giant', 'jotun', 'queen', 'colossus', 'king', 'vamplord', 'crystaltitan', 'plaguelord', 'stormlord', 'voidlord'];
      const b2 = G.B.bio.boss.length > 1 ? bossType(1) : altPool[(G.level + G.B.index + 2) % altPool.length];
      q.push({ t: 3.4, type: b2, hpMul: bHp * .85, spdMul, pi: caves[caves.length - 1] });
    }
  }
  while (budget > 0) {
    let r = rnd() * tot, type = 'skel'; for (const [ty, w] of menu) { r -= w; if (r <= 0) { type = ty; break; } }
    let R = ROSTER[type];
    if (R[0] > budget + 5 || (R[0] >= 30 && heavy >= 1 + (level >> 1) + (cfg.caves > 1 ? 1 : 0) + (df.bud > 1.8 ? 2 : 0)) || (MON[type].fly && air <= 0)) { type = 'skel'; R = ROSTER.skel; }
    if (R[0] >= 30) heavy++;
    const n = Math.floor(rr(R[1], R[2] + .999)), gap = R[3] * df.gap, pi = caves[piIdx++ % caves.length];
    for (let i = 0; i < n && budget > 0; i++) { q.push({ t, type, hpMul, spdMul, pi }); t += gap * rr(.8, 1.25); budget -= R[0]; if (MON[type].fly) air -= R[0]; }
    t += rr(1.0, 2.0) * df.gap * (boss ? 1.4 : 1) / Math.sqrt(cfg.caves);
  }
  q.sort((a, b) => a.t - b.t);
  return q;
}
function startWave() {
  G.k = G.k % 5 + 1; G.queue = buildWave(G.k, G.level); if (waveNumber() > G.best) { G.best = waveNumber(); try { localStorage.setItem('cinderwatch.best', '' + G.best); } catch (e) {} } G.waveT = 0; G.spawning = true; G.bossWave = G.k === 5; G.waveKills = 0; G.waveLeaks = 0; G.bossDown = false; G.trickle = 6; G.trickleN = 0;
  sfx(G.bossWave ? 'hornBoss' : 'horn', G.B.cave.x, G.B.cave.z, 1.1);
  const cfg = (G.B && G.B.cfg) || getMapCfg();
  const bossTitle = G.bossWave ? (cfg.bosses >= 2 ? '雙首領來襲' : MON[bossType(0)].name) : '';
  UI.banner(G.bossWave ? '第 ' + waveNumber() + ' 波 · ' + bossTitle : '第 ' + waveNumber() + ' 波', G.bossWave ? 3.6 : 2.2, G.bossWave);
  if (window.cwTrack) window.cwTrack('wave_reached', { wave: waveNumber(), biome: G.B && G.B.bio ? G.B.bio.key : '', map_size: MAP_SIZE });
}
function endWave() {
  const l = G.waveLeaks;
  if (l === 0) G.press *= 1.17; else if (l >= 6) G.press *= .8; else if (l >= 3) G.press *= .9;
  if (G.lives <= 6) G.press *= .9;
  G.press = clamp(G.press, .6, 2.2);
  G.gold += Math.round((24 + 9 * G.k + 10 * G.level) * ((G.B && G.B.cfg ? G.B.cfg.bud : 1) * .85 + .15));
  G.nextCaves = pickNextCaves(G.k % 5 + 1);
}
function updateWaves(dt) {
  if (G.phase !== 'play') return;
  const B = G.B, df = getDiff(), maxM = Math.min(260, Math.round((B.cfg ? B.cfg.maxMons : 84) * df.maxMul));
  if (G.spawning) {
    G.waveT += dt;
    while (G.queue.length && G.queue[0].t <= G.waveT) {
      if (G.mons.length > maxM) break;
      const e = G.queue.shift(); spawnMonster(e.type, { hpMul: e.hpMul, spdMul: e.spdMul || df.spd, pi: e.pi });
    }
    if (!G.queue.length) {
      G.bossAlive = G.mons.some(m => m.def.boss && !m.dead);
      if (G.bossWave && G.bossAlive) {
        G.trickle -= dt;
        if (G.trickle <= 0 && G.trickleN < 9) { G.trickleN++; G.trickle = rr(3.2, 4.6); const tm = waveMenu(5, G.level).filter(e => ROSTER[e[0]][0] < 13), ty = tm[Math.floor(rnd() * tm.length)][0], n = Math.max(1, Math.min(5, Math.round(8 / ROSTER[ty][0]))), hpMul = (1 + .5) * (1 + .22 * G.level), pi = Math.floor(rnd() * B.paths.length); for (let i = 0; i < n; i++) G.queue.push({ t: G.waveT + i * .4, type: ty, hpMul, pi }); }
      } else { G.spawning = false; endWave(); G.nextIn = G.bossWave ? -1 : 6.5; G.clearT = 0; }
    }
  } else if (G.bossWave) {
    G.clearT += dt;
    if (!G.mons.some(m => !m.dead) || G.clearT > 40) { setPhase('clear'); }
  } else {
    G.nextIn -= dt;
    if (G.nextIn <= 0) startWave();
  }
  if (G.lives <= 0 && G.phase === 'play') setPhase('defeat');
}
function callWaveEarly() { if (G.phase === 'play' && !G.spawning && !G.bossWave && G.nextIn > .4) { G.gold += Math.round(G.nextIn * 3); G.nextIn = .05; return true; } return false; }

function padCoverage(pad, range, minRange = 0) {
  const B = G.B; if (!B || !B.paths) return 0;
  let c = 0; const r2 = range * range, m2 = minRange * minRange;
  for (const pt of B.paths) {
    for (let i = 0; i < pt.n; i += 2) {
      const d2 = dist2(pad.x, pad.z, pt.px[i], pt.pz[i]);
      if (d2 < r2 && d2 >= m2) c += PATH_STEP * 2;
    }
  }
  return c;
}
function buildTower(pad, kind, byPlayer) {
  const def = TOWER[kind]; if (pad.tower || G.gold < def.cost[0] || G.phase !== 'play') return null;
  G.gold -= def.cost[0]; UI.goldShown = Math.min(UI.goldShown, G.gold);
  const t = new Tower(pad, kind, G.B.pads.indexOf(pad)); G.towers.push(t); UI.ping(pad.x, pad.y, pad.z, byPlayer);
  if (byPlayer) {
    if (typeof TUT !== 'undefined') TUT.onBuild(t);
    if (window.cwTrack) window.cwTrack('build_tower', { tower_kind: kind, biome: G.B && G.B.bio ? G.B.bio.key : '', map_size: MAP_SIZE });
  }
  return t;
}
function upgradeTower(t, byPlayer) {
  if (!t || t.lvl >= 2 || t.state !== 'active' || G.phase !== 'play') return false; const c = t.def.cost[t.lvl + 1]; if (G.gold < c) return false;
  G.gold -= c; UI.goldShown = Math.min(UI.goldShown, G.gold); t.upgrade(); UI.ping(t.x, t.y, t.z, byPlayer);
  if (byPlayer) {
    if (typeof TUT !== 'undefined') TUT.onUpgrade(t);
    if (window.cwTrack) window.cwTrack('upgrade_tower', { tower_kind: t.kind, level: t.lvl + 1 });
  }
  return true;
}
function sellTower(t) {
  if (!t || !t.alive || G.phase !== 'play') return false; const refund = Math.round(t.spent * .6);
  G.gold += refund; t.sell(); const i = G.towers.indexOf(t); if (i >= 0) G.towers.splice(i, 1); return true;
}

const AI = { think: .15, wait: 0, last: '' };
function aiThink(dt) {
  if (G.phase !== 'play' || UI.playerActive()) return;
  AI.think -= dt; if (AI.think > 0) return; AI.think = .5;
  const B = G.B, towers = G.towers.filter(t => t.alive), empty = B.pads.filter(p => !p.tower), N = towers.length;
  const cnt = {}; for (const k of TOWER_KINDS) cnt[k] = 0; for (const t of towers) cnt[t.kind] = (cnt[t.kind] || 0) + 1;
  const ideal = { archer: .16, bombard: .1, spire: .1, guard: .14, frost: .09, flame: .09, ballista: .08, venom: .08, sun: .08, mortar: .08 };
  const lt = G.leakTypes; let air = 0, armor = 0, swarm = 0; for (const ty in lt) { const c = MON[ty].cat; if (c === 'air') air += lt[ty]; else if (c === 'armor') armor += lt[ty]; else if (c === 'swarm') swarm += lt[ty]; }
  const gatePress = sat(G.leaks / 8);
  const opts = [];
  for (const kind of TOWER_KINDS) {
    const def = TOWER[kind];
    let need = (ideal[kind] || .08) * (N + 2.2) - cnt[kind] + .35;
    if (kind === 'archer') need += air * .18 + (N === 0 ? 1 : 0);
    if (kind === 'spire' || kind === 'frost') need += air * .12 + armor * .08;
    if (kind === 'ballista' || kind === 'sun') need += air * .1 + armor * .14;
    if (kind === 'bombard' || kind === 'mortar' || kind === 'flame' || kind === 'venom') need += armor * .08 + swarm * .08;
    if (kind === 'guard') need += swarm * .04 + (N >= 1 && cnt.guard === 0 ? .9 : 0);
    if (need <= 0) continue;
    for (const pad of empty) {
      const rngEff = def.range[0] * (pad.buff === 'range' ? 1.15 : 1);
      const covRaw = padCoverage(pad, rngEff, def.minRange || 0), cov = covRaw / (rngEff * 2);
      if (covRaw < 2.2) continue;
      let sc = need * (.55 + cov * .5) * (pad.buff ? 1.22 : 1);
      if ((kind === 'flame' || kind === 'frost' || kind === 'guard') && covRaw < 4.5) sc *= .45;
      const pt = (B.paths && B.paths[pad.pi || 0]) || B, rel = pad.s / pt.L;
      if (N < 2) sc *= 1 - Math.abs(rel - .42) * .9;
      sc *= 1 + gatePress * (rel - .5) * .8;
      let syn = 0;
      for (const t of towers) { const d = Math.hypot(t.x - pad.x, t.z - pad.z); if (kind === 'guard' && t.kind !== 'guard' && d < t.range + 1.5) syn += .16; if (kind !== 'guard' && t.kind === 'guard' && d < def.range[0] + 1) syn += .2; if (t.kind === kind && d < 6) syn -= .12; }
      if (kind === 'guard') { sc *= .8 + .5 * rel; for (const t of towers) if (t.kind === 'guard' && Math.abs(t.pad.s - pad.s) < 9) syn -= .5; }
      sc *= 1 + syn;
      opts.push({ sc, cost: def.cost[0], act: 'build', kind, pad });
    }
  }
  for (const t of towers) {
    if (t.state !== 'active' || t.lvl >= 2) continue;
    const c = t.def.cost[t.lvl + 1], use = sat(t.recent / 60);
    let sc = (.5 + use * .9 + (t.lvl === 0 ? .12 : 0)) * (N >= 4 ? 1.25 : .7) * (empty.length === 0 ? 1.6 : 1) * (110 / c);
    if (t.kind === 'archer') sc *= 1 + air * .06; if (t.kind === 'spire') sc *= 1 + armor * .05;
    opts.push({ sc, cost: c, act: 'up', t });
  }
  if (!opts.length) return;
  opts.sort((a, b) => b.sc - a.sc);
  let pick = opts[0];
  if (pick.cost > G.gold) {
    AI.wait += .5;
    const aff = opts.find(o => o.cost <= G.gold && o.sc > pick.sc * (AI.wait > 9 ? .45 : .8));
    if (!aff) return; pick = aff;
  }
  AI.wait = 0;
  if (pick.act === 'build') buildTower(pick.pad, pick.kind, false); else upgradeTower(pick.t, false);
  AI.think = N < 3 ? .12 : .8;
}

function setPhase(p) {
  G.phase = p; G.phaseT = 0;
  if (p === 'clear') {
    G.advance = true; UI.banner('防線守住了', 3.2, false); UI.closeMenu();
    const key = G.B && G.B.bio ? G.B.bio.key : '';
    const ratio = G.lives / (G.maxLives || 20), stars = ratio >= .999 ? 3 : ratio >= .6 ? 2 : 1;
    if (key) {
      G.clearedBiomes[key] = Math.max(G.clearedBiomes[key] || 0, stars);
      try { localStorage.setItem('cinderwatch.cleared', JSON.stringify(G.clearedBiomes)); } catch (e) {}
    }
    if (window.cwTrack) window.cwTrack('stage_clear', { biome: key, map_size: MAP_SIZE, difficulty: DIFF_KEY, stars, kills: G.stageKills || 0, time_sec: Math.round(G.t - (G.stageStartT || 0)) });
    if (typeof SUMMARY !== 'undefined') SUMMARY.show('clear', stars);
  }
  if (p === 'defeat') {
    UI.banner('烽火已熄滅', 4.2, true); UI.closeMenu(); sfx('beaconOut', G.B.beacon.x, G.B.beacon.z, 1.2); fxEmbers(G.B.beacon.x, G.B.beacon.y, G.B.beacon.z, 60, .8); for (let i = 0; i < 14; i++) fxSmoke(G.B.beacon.x + rr(-.4, .4), G.B.beacon.y + rr(0, 1), G.B.beacon.z + rr(-.4, .4), rr(-.3, .3), rr(.8, 2), rr(-.3, .3), rr(2, 4), 1, 2, .2, .2, .22, .6, { drag: .5, rise: .2 });
    if (typeof SUMMARY !== 'undefined') SUMMARY.show('defeat', 0);
  }
  if (p === 'crumble') { if (typeof SUMMARY !== 'undefined') SUMMARY.hide(); startCrumble(); }
  if (p === 'rise') startRise();
}
function startCrumble() {
  const B = G.B;
  for (const m of G.mons) if (!m.dead) { shatter(e => rigMonster(e), m, [0, 1, 0], { spread: 1.2, life: 1 }); removeMonster(m); }
  for (const f of G.men) if (!f.dead) { f.weapon = KIT.item.blade; shatter(e => rigHuman(KIT.foot, SPEC.foot, e), f, [0, 1, 0], { spread: 1, life: 1 }); f.dead = f.gone = true; f.alive = false; if (f.flame) removeFlame(f.flame); }
  G.mons.length = 0; G.men.length = 0; G.arrows.length = 0; G.shells.length = 0; G.stuck.length = 0;
  for (const t of G.towers) {
    t.em.alive = false; LT.emitters[t.idx] = null; removeFlame(t.flame); removeFlame(t.flame2); t.flame = t.flame2 = null; t.archers.length = 0; t.alive = false; t.state = 'gone';
    let best = null, bd = 1e9; for (const p of B.pieces) if (p.kind === 'chunk') { const d = dist2(p.cx, p.cz, t.x, t.z); if (d < bd) { bd = d; best = p; } }
    if (best) best.mesh.attach(t.group);
  }
  for (const f of B.flames) removeFlame(f); B.flames.length = 0;
  const sp = (B.bh || 18) * 2;
  for (const p of B.pieces) { p.t = 0; p.delay = .25 + rnd() * .9 + sat((sp - (p.cx + p.cz)) / (sp * 2)) * 1.3 + (p.kind !== 'chunk' ? .2 : 0); p.vy = 0; }
  FX.groundAt = () => -500; clearFX(); setBoardCasting(B, true);
  sfx('crumble', 0, 0, 1.3); FX.shake = 1.2;
}
function startRise() {
  if (G.B) { for (const t of G.towers) { t.clearModel(false); } G.towers.length = 0; clearDebris(); disposeBoard(G.B); }
  for (let i = 0; i < LT.emitters.length; i++) LT.emitters[i] = null;
  const B = G.B = buildBoard(G.boardSeed++, G.boardIndex++);
  R.scene.add(B.group); activateBoard(B, false);
  setBoardCasting(B, true);
  const sp = (B.bh || 18) * 2;
  for (const p of B.pieces) { p.t = 0; p.delay = sat((p.cx + p.cz + sp) / (sp * 2)) * 1.7 + rnd() * .25 + (p.kind === 'chunk' ? 0 : 2.0 + rnd() * .3); p.mesh.visible = false; }
  sfx('rise', 0, 0, 1.2); UI.banner(B.bio.name + (B.dualKeep ? ' · 雙堡防衛' : ''), 3.6, false);
}
function activateBoard(B, lit) {
  B.flames = []; B.beaconFlames = [];
  for (const b of (B.beacons || [B.beacon])) {
    const fl = addFlame({ x: b.x, y: b.y - .12, z: b.z, size: 2.3, layers: 3, embers: 2.6, glow: 1.1, smoke: 5, on: lit ? 1 : 0 });
    B.beaconFlames.push(fl); B.flames.push(fl);
  }
  B.beaconFlame = B.beaconFlames[0];
  for (const f of B.fires) B.flames.push(addFlame(Object.assign({ x: f.x, y: f.y, z: f.z, size: f.size, embers: .5, glow: .8, on: lit ? 1 : 0 }, f.fx)));
  LT.beaconPos = B.beacon; LT.beaconOn = lit ? 1 : 0; LT.beaconLevel = 1; LT.envSrc = B.env.slice(0, LT.env.length); LT.envK = lit ? 1 : 0; setBiomeLook(B, lit);
  if (LT.moon && LT.moon.shadow) { const sc = LT.moon.shadow.camera, sr = (B.bh || 18) * 1.72; sc.left = -sr; sc.right = sr; sc.top = sr; sc.bottom = -sr; sc.updateProjectionMatrix(); }
  FX.groundAt = B.heightAt;
  G.padCov = null;
}
function beginBattle(first) {
  const B = G.B, cfg = B.cfg || getMapCfg(), df = getDiff();
  G.maxLives = cfg.lives; G.lives = G.maxLives; G.gold = cfg.gold + 80 * G.level; G.bountyMul = (1 + .18 * G.level) * df.bounty; G.dmgMul = 1.55 + .2 * G.level; G.press = lerp(G.press, 1, .5); UI.goldShown = G.gold; G.k = 0; G.leaks = 0; G.leakTypes = {}; G.stageKills = 0; G.stageByType = {}; G.stageStartT = G.t; G.spawning = false; G.bossWave = false; G.nextIn = first ? .9 : 1.6; G.nextCaves = pickNextCaves(1); G.queue = []; AI.think = .15; AI.wait = 0;
  const n = Math.round((4 + Math.min(3, G.level)) * Math.min(2.0, df.bud));
  for (let pi = 0; pi < B.paths.length; pi++) {
    const cv = B.caves[pi] || B.cave, cnt = pi === 0 ? n : Math.max(2, n - 1);
    for (let i = 0; i < cnt; i++) spawnMonster(i === cnt - 1 && G.level > 0 ? 'knight' : 'skel', { pi, s: cv.s + 2.2 + i * 1.15, lat: rr(-.7, .7), hpMul: (1 + .22 * G.level) * df.hp, spdMul: df.spd });
  }
  G.phase = 'play'; G.phaseT = 0;
}
function updatePhase(dt) {
  G.phaseT += dt; const B = G.B, t = G.phaseT;
  updateBiomeLook(dt); LT.envK = damp(LT.envK, G.phase === 'crumble' ? 0 : (G.phase === 'rise' && t < 2.4 ? 0 : 1), 2, dt); LT.beaconMul = damp(LT.beaconMul, B.bio.beacon || 1, 2, dt);
  const want = G.phase === 'defeat' ? 0 : (G.phase === 'rise' ? (t > B.igniteAt ? 1 : 0) : 1);
  LT.beaconOn = damp(LT.beaconOn, want, want ? 3 : 1.6, dt);
  LT.beaconLevel = damp(LT.beaconLevel, G.lives / G.maxLives, 3, dt);
  if (B.beaconFlames) for (const f of B.beaconFlames) { const lv = LT.beaconLevel; f.on = LT.beaconOn; f.size = 2.35 * (.42 + .58 * lv) * (1 - .32 * LT.beaconGutter); f.embers = 1 + 2 * lv + 6 * LT.beaconGutter; }
  for (let i = (B.beaconFlames ? B.beaconFlames.length : 1); i < B.flames.length; i++) B.flames[i].on = LT.beaconOn;
  if (G.phase === 'clear') { if (typeof SUMMARY === 'undefined' && t > 2.6) setPhase('crumble'); }
  else if (G.phase === 'defeat') {
    for (const tw of G.towers) { tw.em.on = damp(tw.em.on, 0, 1.5 + tw.idx * .15, dt); if (tw.flame) tw.flame.on = tw.em.on; if (tw.flame2) tw.flame2.on = tw.em.on; }
    if (typeof SUMMARY === 'undefined' && t > 4.4) { G.level = 0; G.press = Math.max(.8, G.press * .85); G.run++; setPhase('crumble'); }
  } else if (G.phase === 'crumble') {
    let done = true;
    for (const p of B.pieces) {
      const u = t - p.delay;
      if (u < 0) { p.mesh.position.set(p.cx + rr(-.03, .03) * sat(t * 2), p.cy, p.cz + rr(-.03, .03) * sat(t * 2)); done = false; continue; }
      const y = p.cy - 9 * u * u - u * 1.2; p.mesh.position.set(p.cx, y, p.cz); p.mesh.rotation.set(p.spin.x * u * .5, p.spin.y * u * .25, p.spin.z * u * .5);
      if (!p.dusted) { p.dusted = true; fxDust(p.cx, 0, p.cz, 5, 2.2, { speed: 2.5, life: 1.4 }); FX.shake = Math.min(1, FX.shake + .12); }
      if (y > -60) done = false; else p.mesh.visible = false;
    }
    if (done || t > 5.2) { if (G.advance) { G.level++; G.advance = false; } setPhase('rise'); }
  } else if (G.phase === 'rise') {
    let done = true;
    for (const p of B.pieces) {
      const u = (t - p.delay) / (p.kind === 'chunk' ? 1.15 : .8);
      if (u < 0) { done = false; continue; }
      p.mesh.visible = true;
      if (u >= 1) { p.mesh.position.set(p.cx, p.cy, p.cz); p.mesh.rotation.set(0, 0, 0); if (!p.set) { p.set = true; if (p.kind !== 'chunk') { fxDust(p.cx, p.cy + .2, p.cz, 12, 2.2, { speed: 3 }); FX.shake = Math.min(1, FX.shake + .3); sfx('hammer', p.cx, p.cz, 1, .1); } } continue; }
      done = false; const e = easeOut(u), k = 1 - e;
      if (p.kind === 'chunk') { p.mesh.position.set(p.cx, p.cy - 30 * k, p.cz); p.mesh.rotation.set(p.spin.x * k * .7, p.spin.y * k * .5, p.spin.z * k * .7); }
      else { const d = 1 - u * u; p.mesh.position.set(p.cx, p.cy + 16 * d, p.cz); p.mesh.rotation.set(0, 0, 0); }
    }
    if (done && !B.igniteAt) { B.igniteAt = t + .25; }
    if (B.igniteAt && t > B.igniteAt && !B.lit) { B.lit = true; sfx('ignite', B.beacon.x, B.beacon.z, 1.3, 1); lightFlash(B.beacon.x, B.beacon.y + 1, B.beacon.z, 0xffa050, 2600, .7, 60); fxEmbers(B.beacon.x, B.beacon.y, B.beacon.z, 50, .6); FX.shake = .5; }
    if (B.lit && t > B.igniteAt + .7) { setBoardCasting(B, false); beginBattle(false); }
  }
}
