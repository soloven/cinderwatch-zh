const SUMMARY = (() => {
  let root, box, starsEl, titleEl, subEl, bdEl, cdEl, replayBtn, nextBtn;
  let open = false, kind = 'clear', timer = null, autoSec = 0;

  function isOpen() { return open; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function clearAuto() {
    if (timer) { clearInterval(timer); timer = null; }
    autoSec = 0;
    if (cdEl) cdEl.textContent = '';
  }

  function proceed(replay) {
    if (!open) return;
    hide();
    if (kind === 'defeat') {
      G.level = 0; G.press = Math.max(.8, G.press * .85); G.run++;
      setPhase('crumble');
    } else if (replay) {
      G.advance = false;
      G.boardIndex = Math.max(0, G.boardIndex - 1);
      setPhase('crumble');
    } else {
      G.advance = true;
      setPhase('crumble');
    }
  }

  function show(k, stars) {
    if (!root) return;
    clearAuto();
    kind = k;
    open = true;
    const B = G.B, bioName = B && B.bio ? B.bio.name : '戰場', cfg = (B && B.cfg) || getMapCfg();
    const dur = G.t - (G.stageStartT || 0);
    const stageKills = G.stageKills || 0;
    const aliveTowers = G.towers.filter(t => t.alive);
    const totalDmg = Math.round(aliveTowers.reduce((a, t) => a + (t.dealt || 0), 0));

    box.classList.toggle('defeat', k === 'defeat');
    if (k === 'clear') {
      starsEl.style.display = '';
      starsEl.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const rank = stars === 3 ? '完美守望！' : stars === 2 ? '穩健過關！' : '險勝守住！';
      titleEl.textContent = `第 ${G.level + 1} 關通關 · ${rank}`;
      subEl.textContent = `${bioName}（${cfg.label} · ${getDiff().badge}${B && B.dualKeep ? ' · 雙堡' : ''}）· 完成第 ${waveNumber()} 波`;
      replayBtn.style.display = '';
      nextBtn.textContent = '前往下一關 →';
    } else {
      starsEl.style.display = 'none';
      titleEl.textContent = '烽火已熄滅';
      subEl.textContent = `${bioName}（${cfg.label}）· 堅持至第 ${waveNumber()} 波${waveNumber() >= G.best && G.best > 1 ? '（新紀錄！）' : ''}`;
      replayBtn.style.display = 'none';
      nextBtn.textContent = '重新挑戰 →';
    }

    // Slain breakdown
    const byType = G.stageByType || {};
    const entries = Object.keys(byType).filter(t => byType[t] > 0 && MON[t]).map(t => ({ t, n: byType[t], d: MON[t] }));
    const bosses = entries.filter(e => e.d.boss).sort((a, b) => b.n - a.n);
    const regulars = entries.filter(e => !e.d.boss).sort((a, b) => b.n - a.n).slice(0, 6);

    // MVP towers
    const byDmg = aliveTowers.slice().sort((a, b) => (b.dealt || 0) - (a.dealt || 0));
    const byKills = aliveTowers.slice().sort((a, b) => (b.kills || 0) - (a.kills || 0));
    const mvpD = byDmg[0], mvpK = byKills[0];
    const mvpPct = mvpD && totalDmg > 0 ? Math.round((mvpD.dealt || 0) / totalDmg * 100) : 0;

    let html = `
      <div class="sum-grid">
        <div class="sum-kpi"><b>${stageKills}</b><span>本關擊殺</span></div>
        <div class="sum-kpi"><b>${G.lives} / ${G.maxLives}</b><span>剩餘烽火</span></div>
        <div class="sum-kpi"><b>${fmtTime(dur)}</b><span>本關耗時</span></div>
        <div class="sum-kpi"><b>${G.slain}</b><span>累積總擊殺</span></div>
        <div class="sum-kpi"><b>${totalDmg}</b><span>總輸出傷害</span></div>
        <div class="sum-kpi"><b>${G.leaks}</b><span>本關漏怪</span></div>
      </div>`;

    if (bosses.length || regulars.length) {
      html += `<div class="sum-sec">本關擊殺怪物回顧</div><div class="sum-chips">`;
      for (const b of bosses) html += `<span class="sum-chip boss">👑 ${esc(b.d.name)}<em>×${b.n}</em></span>`;
      for (const r of regulars) html += `<span class="sum-chip">${esc(r.d.name)}<em>×${r.n}</em></span>`;
      html += `</div>`;
    }

    if (mvpD) {
      html += `
        <div class="sum-sec">本關 MVP 防禦塔</div>
        <div class="sum-mvp">
          <div>🔥 <b>傷害王</b>：${esc(mvpD.def.name)}（${'★'.repeat(mvpD.lvl + 1)}）— 輸出 <b>${Math.round(mvpD.dealt || 0)}</b>（佔全場 ${mvpPct}%）</div>
          ${mvpK ? `<div>⚔️ <b>擊殺王</b>：${esc(mvpK.def.name)}（${'★'.repeat(mvpK.lvl + 1)}）— 擊殺 <b>${mvpK.kills || 0}</b> 隻</div>` : ''}
        </div>`;
    }

    bdEl.innerHTML = html;
    bdEl.scrollTop = 0;
    root.classList.add('open');

    // Auto-countdown only when AI Commander is in charge so hands-free mode keeps flowing
    if (!UI.playerActive()) {
      autoSec = 8;
      cdEl.textContent = `AI 觀賞模式：${autoSec} 秒後自動繼續（點此暫停）`;
      timer = setInterval(() => {
        autoSec--;
        if (autoSec <= 0) { clearAuto(); proceed(false); }
        else cdEl.textContent = `AI 觀賞模式：${autoSec} 秒後自動繼續（點此暫停）`;
      }, 1000);
    } else {
      cdEl.textContent = k === 'clear' ? '點擊按鈕進入下一關或重玩本關' : '點擊按鈕重新挑戰';
    }
  }

  function hide() {
    clearAuto();
    open = false;
    if (root) root.classList.remove('open');
  }

  function init() {
    root = document.getElementById('sum-ui');
    box = document.getElementById('sum-box');
    starsEl = document.getElementById('sum-stars');
    titleEl = document.getElementById('sum-title');
    subEl = document.getElementById('sum-sub');
    bdEl = document.getElementById('sum-bd');
    cdEl = document.getElementById('sum-cd');
    replayBtn = document.getElementById('sum-replay');
    nextBtn = document.getElementById('sum-next');
    if (!root) return;

    nextBtn.addEventListener('click', () => proceed(false));
    replayBtn.addEventListener('click', () => proceed(true));
    const tBtn = document.getElementById('sum-title-btn');
    if (tBtn) tBtn.addEventListener('click', () => { hide(); if (typeof TITLE !== 'undefined') TITLE.show(); });
    cdEl.style.cursor = 'pointer';
    cdEl.addEventListener('click', () => { if (timer) { clearAuto(); cdEl.textContent = '已暫停自動倒數，請點擊右側按鈕繼續'; } });
  }

  return { init, show, hide, isOpen, proceed };
})();
