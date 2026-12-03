const TUT = (() => {
  const KEY = 'cinderwatch.tutDone2';
  const PAGES = [
    {
      title: '歡迎來到《餘燼守望》',
      ico: '🔥',
      hero: '守住後方的餘燼烽火，抵禦來自 <b>10 大風格生態、共 50 種怪物</b> 的夜襲！每關共 5 波，第 5 波為首領戰。',
      items: [
        '<b>AI 指揮官自動作戰</b>：開局會由 AI 協助防守；點擊任一基座即可接管，點右上角面板可交還 AI。',
        '<b>建議先跟著實戰操作一次</b>：只要 20 秒，實際體驗<b>建塔 → 升級 → 開啟圖鑑選單</b>四步驟！',
      ],
    },
    {
      title: '10 種防禦塔職能速覽',
      ico: '🏹',
      hero: '點擊地圖上的空基座開啟 <b>5×2 建造選單</b>（電腦快捷鍵 <b>1–9、0</b>），每座塔最高可升至 3 級。',
      items: [
        '<b>對空主力</b>：箭塔、風暴尖塔（連鎖減速）、寒冰方尖碑（環形冰霜）、巨弩狙擊塔、熾日稜鏡塔。',
        '<b>範圍清群</b>：重砲塔、烈焰熔爐（拋射岩漿飛濺＋燃燒）、星隕迫擊砲（連發火雨）。',
        '<b>破甲／剋首領</b>：巨弩狙擊塔（塵土震波破甲）、劇毒煉金塔（毒殺剋回血）、熾日稜鏡塔（聚焦最高 2.8x）。',
        '<b>前線阻擋</b>：守衛哨所派出步兵在道路上攔截敵人。',
      ],
    },
    {
      title: '小／中／大地圖與戰術強化',
      ico: '🗺️',
      hero: '左側 <b>「圖鑑選單 → 關卡」</b> 可隨時切換 <b>小型 (1x)／中型 (2x)／大型 (4x)</b> 與 10 大生態！',
      items: [
        '<b>多路進攻與雙堡</b>：中圖 2 洞穴雙路來襲；大圖 3 洞穴、第 5 波<b>雙首領分路壓迫</b>，並隨機出現「核心主堡」或「雙堡防衛」。',
        '<b>戰術強化基座</b>：<span style="color:#8fc7ff">藍光高地（射程+15%）</span>、<span style="color:#ff9b59">橘光聚能（傷害+15%）</span>。',
        '<b>互動小地圖</b>：中／大地圖右下角會顯示小地圖，點擊或拖曳即可瞬移視角。',
      ],
    },
    {
      title: '出兵預警與操作小技巧',
      ico: '⚔️',
      hero: '掌握波次節奏與手勢操作，手機與電腦都能輕鬆指揮！',
      items: [
        '<b>來襲預警與提前出兵</b>：洞穴上方會閃爍 <b>「! 來襲」</b>；點上方波次列（或空白鍵）可<b>提前出兵賺額外金幣</b>。',
        '<b>手機操作</b>：點基座建塔（再點一次確認）、單指拖曳視角、雙指或雙擊縮放。',
        '<b>電腦操作</b>：滾輪縮放、拖曳或 <b>WASD</b> 移動、<b>P</b> 暫停、<b>Tab</b> 倍速、<b>B</b> 開關圖鑑。',
      ],
    },
  ];

  let root, stepEl, titleEl, bdEl, dotsEl, prevBtn, nextBtn, skipBtn;
  let barEl, tbStep, tbMsg, tbProg, sideToggle;
  let idx = 0, opened = false, forced = false, wasPaused = false, mode = 'intro';
  let guide = 0; // 0=inactive, 1=click pad, 2=build tower, 3=upgrade tower, 4=open side menu
  let targetPad = null, builtTower = null;

  function isOpen() { return opened; }
  function isGuiding() { return guide > 0; }

  function pickGuidePad() {
    if (!G.B || !G.B.pads) return null;
    const empties = G.B.pads.filter(p => !p.tower);
    if (!empties.length) return null;
    empties.sort((a, b) => Math.hypot(a.x - CAM.x, a.z - CAM.z) - Math.hypot(b.x - CAM.x, b.z - CAM.z));
    return empties[0];
  }

  function targetWorld() {
    if (guide === 1) {
      if (!targetPad || targetPad.tower) targetPad = pickGuidePad();
      if (targetPad) return { x: targetPad.x, y: targetPad.y + .4, z: targetPad.z, label: '點擊此基座' };
    } else if (guide === 3 && builtTower && builtTower.alive) {
      const ready = builtTower.state === 'active';
      return { x: builtTower.x, y: builtTower.y + (builtTower.mounts ? Math.min(3.0, builtTower.mounts.top) : 2.2), z: builtTower.z, label: ready ? '點擊此塔升級' : '建造中…' };
    }
    return null;
  }

  function updateBar() {
    if (!barEl) return;
    if (sideToggle) sideToggle.classList.toggle('tut-pulse', guide === 4);
    if (guide <= 0) { barEl.classList.remove('open'); return; }
    barEl.classList.add('open');
    tbStep.textContent = `實戰教學 · 步驟 ${guide} / 4`;
    tbProg.style.width = (guide * 25) + '%';
    if (guide === 1) {
      tbMsg.innerHTML = '請點擊地圖上標示 <b>「點擊此基座」</b> 的發光基座（或任意空基座），開啟建造選單。';
    } else if (guide === 2) {
      tbMsg.innerHTML = UI.touch
        ? '在建造選單中<b>點擊一種防禦塔</b>查看說明，<b>再點一次</b>即可建造！'
        : '從建造選單中<b>點擊任意一種防禦塔</b>（或按鍵盤 <b>1–0</b>）完成建造！';
    } else if (guide === 3) {
      const ready = builtTower && builtTower.alive && builtTower.state === 'active';
      tbMsg.innerHTML = ready
        ? '太棒了！現在<b>點擊剛剛建好的防禦塔</b>，再按下 <b>「升級」</b> 強化它的威力！（已為你補足升級金幣）'
        : '太棒了！防禦塔正在建造中… 完成後請<b>點擊它並按下「升級」</b>！';
    } else if (guide === 4) {
      tbMsg.innerHTML = '最後一步！點擊左側閃爍的 <b>「▸ 圖鑑選單」</b>，認識 10 大關卡、50 種怪物與小／中／大地圖切換！';
    }
  }

  function startGuide() {
    if (typeof TITLE !== 'undefined' && TITLE.isOpen()) TITLE.hide();
    if (opened) { opened = false; forced = false; root.classList.remove('open'); }
    if (typeof SIDE !== 'undefined' && SIDE.isOpen()) SIDE.close();
    G.paused = false;
    UI.setManual(true);
    UI.closeMenu();
    if (G.gold < 220) { G.gold = 220; UI.goldShown = G.gold; }
    targetPad = pickGuidePad();
    builtTower = null;
    if (!targetPad) { finishGuide(); return; }
    // Pan gently toward target pad so it's clearly visible on screen
    camGrab(); CAM.mx = clamp(targetPad.x, -(BH - 1), BH - 1); CAM.mz = clamp(targetPad.z, -(BH - 1), BH - 1);
    guide = 1;
    updateBar();
  }

  function stopGuide(markDone = true) {
    guide = 0; targetPad = null; builtTower = null;
    updateBar();
    if (markDone) { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  }

  function finishGuide() {
    stopGuide(true);
    if (window.cwTrack) window.cwTrack('tutorial_complete');
    mode = 'done';
    wasPaused = !!G.paused;
    G.paused = true;
    opened = true;
    forced = false;
    root.classList.add('open');
    render();
  }

  function onPadMenu(m) {
    if (guide === 1 && m && !m.tower) {
      guide = 2;
      updateBar();
    }
  }

  function onBuild(t) {
    if (guide === 1 || guide === 2) {
      builtTower = t;
      const upCost = t && t.def && t.def.cost[1] ? t.def.cost[1] : 150;
      if (G.gold < upCost + 20) { G.gold = upCost + 20; UI.goldShown = G.gold; }
      guide = 3;
      updateBar();
    }
  }

  function onUpgrade(t) {
    if (guide === 3) {
      guide = 4;
      UI.closeMenu();
      updateBar();
    }
  }

  function onOpenSide() {
    if (guide === 4) {
      setTimeout(() => { if (guide === 4) finishGuide(); }, 450);
    }
  }

  function tick() {
    if (guide === 3 && builtTower && builtTower.alive && builtTower.state === 'active') updateBar();
  }

  function render() {
    if (mode === 'intro') {
      stepEl.textContent = '首次遊玩 · 互動新手教學';
      titleEl.textContent = '歡迎來到《餘燼守望》';
      bdEl.innerHTML = `
        <div class="tut-hero"><div class="tut-ico">🔥</div><div>守住後方的餘燼烽火，抵禦 <b>10 大風格關卡、50 種怪物</b> 的夜襲！</div></div>
        <div class="tut-list">
          <div class="tut-item"><b>實戰互動教學（約 20 秒）</b>：我會直接在戰場上帶你實際操作 4 個核心步驟：<b>點擊基座 → 建造防禦塔 → 升級強化 → 開啟戰地圖鑑</b>。</div>
          <div class="tut-item">之後隨時可點左側 <b>「? 教學」</b> 按鈕重看說明或再次練習！</div>
        </div>`;
      dotsEl.innerHTML = '';
      prevBtn.style.display = 'none';
      skipBtn.style.display = '';
      skipBtn.textContent = '略過教學';
      nextBtn.textContent = '開始實戰教學 →';
      return;
    }
    if (mode === 'done') {
      stepEl.textContent = '實戰教學完成！';
      titleEl.textContent = '你已經準備好守望烽火了！';
      bdEl.innerHTML = `
        <div class="tut-hero"><div class="tut-ico">🏆</div><div>恭喜完成所有基礎操作！現在你可以繼續親自指揮，或點右上角交給 <b>AI 指揮官</b> 自動戰鬥。</div></div>
        <div class="tut-list">
          <div class="tut-item"><b>隨時查閱說明</b>：點擊左側 <b>「? 教學」</b> 按鈕可觀看 4 頁完整攻略或再次體驗實戰教學。</div>
          <div class="tut-item"><b>更多挑戰</b>：在左側 <b>「圖鑑選單 → 關卡」</b> 可切換 <b>小型／中型／大型地圖</b> 與全部 10 種風格生態！</div>
        </div>`;
      dotsEl.innerHTML = '';
      prevBtn.style.display = '';
      prevBtn.textContent = '看完整文字說明';
      skipBtn.style.display = 'none';
      nextBtn.textContent = '開始守望！';
      return;
    }
    // mode === 'manual' (4-page reference guide)
    const p = PAGES[idx], total = PAGES.length, last = idx === total - 1;
    stepEl.textContent = `玩法說明 · ${idx + 1} / ${total}`;
    titleEl.textContent = p.title;
    bdEl.innerHTML = `
      <div class="tut-hero"><div class="tut-ico">${p.ico}</div><div>${p.hero}</div></div>
      ${idx === 0 ? `<div class="tut-item" style="margin-bottom:9px;display:flex;align-items:center;justify-content:space-between;gap:8px;border-color:#8a6a3a"><span>想直接在戰場上跟著步驟操作一次？</span><button class="tut-btn pri" id="tut-replay" type="button" style="flex-shrink:0;padding:5px 10px">實戰教學</button></div>` : ''}
      <div class="tut-list">${p.items.map(t => `<div class="tut-item">${t}</div>`).join('')}</div>`;
    bdEl.scrollTop = 0;
    dotsEl.innerHTML = PAGES.map((_, i) => `<button class="tut-dot${i === idx ? ' on' : ''}" data-ti="${i}" type="button" aria-label="第 ${i + 1} 頁"></button>`).join('');
    prevBtn.style.display = idx > 0 ? '' : 'none';
    prevBtn.textContent = '上一步';
    skipBtn.style.display = last ? 'none' : '';
    skipBtn.textContent = '關閉';
    nextBtn.textContent = last ? '知道了' : '下一步';
  }

  function open(page = 0, openMode = 'manual', isForced = false) {
    if (!root) return;
    stopGuide(false);
    if (!opened) {
      wasPaused = !!G.paused;
      G.paused = true;
    }
    opened = true;
    forced = !!isForced;
    mode = openMode;
    idx = clamp(page, 0, PAGES.length - 1);
    UI.closeMenu();
    root.classList.add('open');
    render();
  }

  function close() {
    if (!root || !opened) return;
    opened = false;
    forced = false;
    root.classList.remove('open');
    G.paused = wasPaused;
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
  }

  function next() {
    if (mode === 'intro') { startGuide(); return; }
    if (mode === 'done') { close(); return; }
    if (idx < PAGES.length - 1) { idx++; render(); }
    else close();
  }

  function prev() {
    if (mode === 'done') { mode = 'manual'; idx = 0; render(); return; }
    if (idx > 0) { idx--; render(); }
  }

  function maybeAutoStart() {
    let seen = false;
    try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (!seen && !HASH.manual && !HASH.ff && !HASH.phase) open(0, 'intro', true);
  }

  function init() {
    root = document.getElementById('tut-ui');
    stepEl = document.getElementById('tut-step');
    titleEl = document.getElementById('tut-title');
    bdEl = document.getElementById('tut-bd');
    dotsEl = document.getElementById('tut-dots');
    prevBtn = document.getElementById('tut-prev');
    nextBtn = document.getElementById('tut-next');
    skipBtn = document.getElementById('tut-skip');
    barEl = document.getElementById('tut-bar');
    tbStep = document.getElementById('tb-step');
    tbMsg = document.getElementById('tb-msg');
    tbProg = document.getElementById('tb-prog');
    sideToggle = document.getElementById('side-toggle');
    if (!root) return;

    const btn = document.getElementById('tut-btn');
    if (btn) btn.addEventListener('click', () => open(0, 'manual', false));
    document.getElementById('tut-x').addEventListener('click', close);
    skipBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);
    document.getElementById('tb-skip').addEventListener('click', () => stopGuide(true));
    dotsEl.addEventListener('click', e => {
      const d = e.target.closest('[data-ti]');
      if (d) { idx = +d.dataset.ti; render(); }
    });
    bdEl.addEventListener('click', e => {
      if (e.target && e.target.id === 'tut-replay') startGuide();
    });
    root.addEventListener('click', e => {
      if (e.target === root && !forced) close();
    });
  }

  return { init, maybeAutoStart, open, close, next, prev, startGuide, isOpen, isGuiding, targetWorld, onPadMenu, onBuild, onUpgrade, onOpenSide, tick };
})();
