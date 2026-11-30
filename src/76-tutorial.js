const TUT = (() => {
  const KEY = 'cinderwatch.tutDone';
  const PAGES = [
    {
      title: '歡迎來到《餘燼守望》',
      ico: '🔥',
      hero: '守住後方的餘燼烽火，抵禦來自 <b>10 大風格生態、共 50 種怪物</b> 的夜襲！每關共 5 波，第 5 波為強大首領戰。',
      items: [
        '<b>AI 指揮官自動作戰</b>：開局會由 AI 幫你自動建塔與升級，隨時觀看戰局也沒問題。',
        '<b>一鍵接管指揮</b>：點擊地圖上任何一個發光基座，就能立刻切換為「由你指揮」；點擊右上角面板可隨時交還給 AI。',
        '<b>烽火生命值</b>：左上角火焰數字代表防線生命，怪物衝進城門會扣血，歸零則重新挑戰。',
      ],
    },
    {
      title: '建造與升級 10 種防禦塔',
      ico: '🏹',
      hero: '點擊地圖上的空基座開啟 <b>5×2 建造選單</b>（電腦可用快捷鍵 <b>1–9、0</b>），每座塔最高可升至 3 級。',
      items: [
        '<b>對空主力</b>：<b>箭塔</b>（高速火箭）、<b>風暴尖塔</b>（連鎖減速）、<b>寒冰方尖碑</b>（環形冰霜緩速）、<b>巨弩狙擊塔</b>、<b>熾日稜鏡塔</b>。',
        '<b>範圍清群</b>：<b>重砲塔</b>（爆炸砲彈）、<b>烈焰熔爐</b>（拋射岩漿落地飛濺＋燃燒）、<b>星隕迫擊砲</b>（超遠連發火雨）。',
        '<b>破甲與首領殺手</b>：<b>巨弩狙擊塔</b>（破甲巨箭＋塵土震波）、<b>劇毒煉金塔</b>（無視護甲毒殺剋回血）、<b>熾日稜鏡塔</b>（聚焦最高 2.8 倍傷害）。',
        '<b>前線阻擋</b>：<b>守衛哨所</b>會派出步兵在道路上攔截並與敵人決鬥。',
      ],
    },
    {
      title: '小／中／大地圖與戰術強化',
      ico: '🗺️',
      hero: '點擊左側 <b>「圖鑑選單 → 關卡」</b> 可自由切換 <b>小型 (1x)／中型 (2x)／大型 (4x)</b> 地圖，並可一鍵跳轉 10 大生態！',
      items: [
        '<b>多路進攻與雙堡</b>：中型地圖有 2 個洞穴雙路來襲；大型地圖有 3 個洞穴、第 5 波<b>雙首領分路壓迫</b>，並會隨機出現「核心主堡」或「雙堡防衛」。',
        '<b>戰術強化基座</b>：<span style="color:#8fc7ff">藍光高地基座</span>提供 <b>射程 +15%</b>，<span style="color:#ff9b59">橘光聚能基座</span>提供 <b>傷害 +15%</b>，務必優先搶佔！',
        '<b>互動戰場小地圖</b>：中／大型地圖右下角會出現小地圖，點擊或拖曳即可直接瞬移視角。',
      ],
    },
    {
      title: '出兵預警與操作小技巧',
      ico: '⚔️',
      hero: '掌握波次節奏與視角操作，在手機與電腦上都能輕鬆指揮全場！',
      items: [
        '<b>來襲預警與提前出兵</b>：波次倒數時，即將出兵的洞穴上方會閃爍 <b>「! 來襲」</b>；點擊上方倒數列（或按空白鍵）可<b>提前出兵賺取額外金幣</b>。',
        '<b>手機觸控操作</b>：點基座建塔（再點一次確認）、單指拖曳移動視角、雙指縮放或雙擊放大。',
        '<b>電腦快捷操作</b>：滾輪縮放、拖曳或 <b>WASD</b> 移動、<b>P</b> 暫停、<b>Tab</b> 切 1x–3x 倍速、<b>B</b> 開關左側圖鑑。',
        '<b>隨時重看教學</b>：之後只要點擊畫面左側的 <b>「? 教學」</b> 按鈕，就能隨時再次打開本說明！',
      ],
    },
  ];

  let root, stepEl, titleEl, bdEl, dotsEl, prevBtn, nextBtn, skipBtn;
  let idx = 0, opened = false, forced = false, wasPaused = false;

  function isOpen() { return opened; }

  function render() {
    const p = PAGES[idx], total = PAGES.length, last = idx === total - 1;
    stepEl.textContent = `新手教學 · ${idx + 1} / ${total}`;
    titleEl.textContent = p.title;
    bdEl.innerHTML = `
      <div class="tut-hero"><div class="tut-ico">${p.ico}</div><div>${p.hero}</div></div>
      <div class="tut-list">${p.items.map(t => `<div class="tut-item">${t}</div>`).join('')}</div>`;
    bdEl.scrollTop = 0;
    dotsEl.innerHTML = PAGES.map((_, i) => `<button class="tut-dot${i === idx ? ' on' : ''}" data-ti="${i}" type="button" aria-label="第 ${i + 1} 頁"></button>`).join('');
    prevBtn.style.display = idx > 0 ? '' : 'none';
    skipBtn.style.display = last ? 'none' : '';
    nextBtn.textContent = last ? '開始守望！' : '下一步';
  }

  function open(page = 0, isForced = false) {
    if (!root) return;
    if (!opened) {
      wasPaused = !!G.paused;
      G.paused = true;
    }
    opened = true;
    forced = !!isForced;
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
    if (idx < PAGES.length - 1) { idx++; render(); }
    else close();
  }

  function prev() {
    if (idx > 0) { idx--; render(); }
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
    if (!root) return;

    const btn = document.getElementById('tut-btn');
    if (btn) btn.addEventListener('click', () => open(0, false));
    document.getElementById('tut-x').addEventListener('click', close);
    skipBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);
    dotsEl.addEventListener('click', e => {
      const d = e.target.closest('[data-ti]');
      if (d) { idx = +d.dataset.ti; render(); }
    });
    root.addEventListener('click', e => {
      if (e.target === root && !forced) close();
    });

    let seen = false;
    try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (!seen && !HASH.manual && !HASH.ff) open(0, true);
  }

  return { init, open, close, next, prev, isOpen };
})();
