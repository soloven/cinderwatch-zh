const TITLE = (() => {
  let root, badgesEl, sizeEl, sizeHint, diffEl, diffHint, bioSel, cmdEl, sndBtn;
  let open = false, selSize = MAP_SIZE, selDiff = DIFF_KEY, selBiome = 'random', selCmd = 'manual';

  function isOpen() { return open; }

  const SIZE_HINTS = {
    small: '36×36（1x）· 1 洞穴單路 · 8–11 基座 · 300 金 / 20 命',
    medium: '52×52（2x）· 2 洞穴雙路 · 18–22 基座 · 480 金 / 25 命 · 互動小地圖',
    large: '72×72（4x）· 3 洞穴三路 · 30–38 基座 · 700 金 / 30 命 · 雙首領＋隨機雙堡',
  };

  function render() {
    if (!root) return;
    const clearedN = Object.keys(G.clearedBiomes || {}).filter(k => G.clearedBiomes[k] > 0).length;
    const seenN = Object.keys(MON).filter(k => G.seen && G.seen[k]).length;
    badgesEl.innerHTML = `
      <span class="sd-badge b-amber">最高紀錄 第 ${Math.max(1, G.best || 0)} 波</span>
      <span class="sd-badge b-ok">制霸 ${clearedN} / ${BIOMES.length} 關</span>
      <span class="sd-badge b-cold">圖鑑 ${seenN} / ${Object.keys(MON).length}</span>`;

    sizeEl.innerHTML = ['small', 'medium', 'large'].map(k =>
      `<button class="tm-opt${selSize === k ? ' on' : ''}" data-tsize="${k}" type="button">${MAP_SIZES[k].label}</button>`
    ).join('');
    sizeHint.textContent = SIZE_HINTS[selSize] || '';

    diffEl.innerHTML = ['normal', 'hard', 'nightmare', 'inferno'].map(k => {
      const d = DIFFS[k];
      return `<button class="tm-opt${k === 'inferno' ? ' hot' : ''}${selDiff === k ? ' on' : ''}" data-tdiff="${k}" type="button">${d.badge}</button>`;
    }).join('');
    diffHint.textContent = getDiff(selDiff).desc;

    bioSel.innerHTML = `<option value="random"${selBiome === 'random' ? ' selected' : ''}>🎲 隨機風格生態（共 ${BIOMES.length} 關）</option>` +
      BIOMES.map((b, i) => {
        const st = (G.clearedBiomes && G.clearedBiomes[b.key]) || 0;
        const starTxt = st ? '  ' + '★'.repeat(st) : '';
        return `<option value="${i}"${String(selBiome) === String(i) ? ' selected' : ''}>${i + 1}. ${b.name}${starTxt}</option>`;
      }).join('');

    cmdEl.querySelectorAll('[data-cmd]').forEach(b => b.classList.toggle('on', b.dataset.cmd === selCmd));
    sndBtn.textContent = AU.muted ? '🔇 音效關' : '🔊 音效開';
  }

  function show() {
    if (!root) return;
    if (typeof SUMMARY !== 'undefined' && SUMMARY.isOpen()) SUMMARY.hide();
    if (typeof SIDE !== 'undefined' && SIDE.isOpen()) SIDE.close();
    UI.closeMenu();
    selSize = MAP_SIZE;
    selDiff = DIFF_KEY;
    open = true;
    G.paused = true;
    document.body.classList.add('on-title');
    root.classList.add('open');
    render();
  }

  function hide() {
    open = false;
    document.body.classList.remove('on-title');
    if (root) root.classList.remove('open');
  }

  function rebuildFreshBoard(biomeIdx) {
    if (G.B) {
      for (const m of G.mons) if (!m.dead) removeMonster(m);
      for (const f of G.men) if (!f.dead) { f.dead = f.gone = true; f.alive = false; if (f.flame) removeFlame(f.flame); }
      G.mons.length = 0; G.men.length = 0; G.arrows.length = 0; G.shells.length = 0; G.stuck.length = 0;
      for (const t of G.towers) t.clearModel(false);
      G.towers.length = 0;
      for (const f of (G.B.flames || [])) removeFlame(f);
      clearDebris(); clearFX(); disposeBoard(G.B);
    }
    for (let i = 0; i < LT.emitters.length; i++) LT.emitters[i] = null;
    G.level = 0; G.advance = false;
    if (biomeIdx !== null) BIOME.start = biomeIdx - G.boardIndex;
    const B = G.B = buildBoard(G.boardSeed++, G.boardIndex++);
    R.scene.add(B.group); activateBoard(B, true);
    camReset();
    beginBattle(true);
  }

  function start() {
    if (!AU.ready) AU.unlock();
    const prevSize = MAP_SIZE, prevDiff = DIFF_KEY;
    applyMapSize(selSize);
    setDiff(selDiff);
    UI.setManual(selCmd === 'manual');
    const wantBio = selBiome === 'random' ? null : +selBiome;
    const needRebuild = prevSize !== selSize || prevDiff !== selDiff || (wantBio !== null && (!G.B || G.B.bio.key !== BIOMES[wantBio].key)) || G.phase !== 'play';
    hide();
    G.paused = false;
    if (needRebuild) rebuildFreshBoard(wantBio);
    else {
      // Refresh bounty/difficulty if first start on same board
      G.bountyMul = (1 + .18 * G.level) * getDiff().bounty;
    }
    UI.titleT = 0;
    if (window.cwTrack) window.cwTrack('game_start', { map_size: MAP_SIZE, difficulty: DIFF_KEY, biome: G.B && G.B.bio ? G.B.bio.key : '', command_mode: selCmd });
    if (typeof TUT !== 'undefined') TUT.maybeAutoStart();
  }

  function init() {
    root = document.getElementById('title-ui');
    badgesEl = document.getElementById('tm-badges');
    sizeEl = document.getElementById('tm-size');
    sizeHint = document.getElementById('tm-size-hint');
    diffEl = document.getElementById('tm-diff');
    diffHint = document.getElementById('tm-diff-hint');
    bioSel = document.getElementById('tm-biome');
    cmdEl = document.getElementById('tm-cmd');
    sndBtn = document.getElementById('tm-snd');
    if (!root) return;

    sizeEl.addEventListener('click', e => {
      const b = e.target.closest('[data-tsize]');
      if (b) { selSize = b.dataset.tsize; render(); }
    });
    diffEl.addEventListener('click', e => {
      const b = e.target.closest('[data-tdiff]');
      if (b) { selDiff = b.dataset.tdiff; render(); }
    });
    bioSel.addEventListener('change', () => { selBiome = bioSel.value; });
    cmdEl.addEventListener('click', e => {
      const b = e.target.closest('[data-cmd]');
      if (b) { selCmd = b.dataset.cmd; render(); }
    });
    document.getElementById('tm-start').addEventListener('click', start);
    document.getElementById('tm-guide').addEventListener('click', () => { if (typeof SIDE !== 'undefined') SIDE.open(); });
    document.getElementById('tm-tut').addEventListener('click', () => {
      if (typeof TUT !== 'undefined') TUT.open(0, 'manual', false);
    });
    sndBtn.addEventListener('click', () => {
      if (!AU.ready) AU.unlock();
      AU.setMuted(!AU.muted);
      try { localStorage.setItem('cinderwatch.muted', AU.muted ? '1' : '0'); } catch (e) {}
      render();
    });

    if (!HASH.manual && !HASH.ff && !HASH.phase) show();
  }

  return { init, show, hide, start, isOpen };
})();
