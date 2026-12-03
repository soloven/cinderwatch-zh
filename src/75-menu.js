const SIDE = (() => {
  const BIO_INFO = {
    ashen: { theme: '月夜古道 · 灰霧籠罩', desc: '經典初始戰場，亡靈與幽魂頻繁出沒。首領會隨輪迴在骸骨巨人與食人魔之間輪替。' },
    frost: { theme: '冰封雪原 · 暴雪寒風', desc: '大雪紛飛的凍土隘口，恐狼成群突襲且重裝魔像出沒，首領重踏可凍結防禦塔。' },
    fen: { theme: '幽暗沼澤 · 螢火瘴霧', desc: '泥濘濕地與蟲群巢穴，巨蟾、鬼火與大量蜘蛛湧現，考驗範圍與對空火力。' },
    ember: { theme: '火山裂谷 · 熔岩餘燼', desc: '炙熱焦土伴隨火山灰，爆破工兵、石像鬼與熔岩巨像構成高壓防線考驗。' },
    dunes: { theme: '荒漠遺跡 · 沙塵夜風', desc: '古墓沙丘上的月夜高台，木乃伊與聖甲蟲源源不絕，長眠之王率領亡靈大軍進逼。' },
    blood: { theme: '血月古堡 · 猩紅夜霧', desc: '鮮紅血月籠罩的古堡暗林，血翼蝠與吸血騎士高速來襲，血月伯爵親自壓陣。' },
    crystal: { theme: '晶耀深淵 · 秘法星塵', desc: '散發紫藍微光的結晶秘境，水晶魔像、星塵鬼火與晶核泰坦考驗破甲與控場。' },
    blight: { theme: '瘟疫枯林 · 酸霧孢子', desc: '毒霧瀰漫的腐朽死林，疫病鼠群、毒爆工兵與高再生腐化巨魔源源不絕。' },
    storm: { theme: '雷鳴高地 · 狂風暴雨', desc: '電光交織的暴風山巔，雷霆恐狼、雷翼石像鬼在雷鼓加速下疾速衝鋒。' },
    abyss: { theme: '虛空冥域 · 紫炎裂隙', desc: '異界深紫冥土與紫焰深谷，虛空行者與深淵重騎隨虛空霸主傾巢而出。' },
  };
  const DEFAULT_TIPS = {
    skel: '最常見的亡靈步兵，成隊沿著道路推進。',
    slimelet: '由史萊姆分裂而成的小型個體，移動較快。',
    scarab: '體型微小且數量眾多，會繞過步兵直衝烽火。',
  };

  let open = false, tab = 'stages', filter = 'all', query = '', timer = null;
  let root, body, subEl, tabsEl;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isOpen() { return open; }
  function setOpen(v) {
    open = !!v;
    if (!root) return;
    root.classList.toggle('open', open);
    if (open) {
      render();
      if (typeof TUT !== 'undefined') TUT.onOpenSide();
      if (!timer) timer = setInterval(() => { if (open && (tab === 'stats' || tab === 'stages')) render(); }, 600);
    } else if (timer) {
      clearInterval(timer); timer = null;
    }
  }
  function toggle() { setOpen(!open); }
  function close() { setOpen(false); }

  function jumpToBiome(idx) {
    if (G.phase !== 'play') return;
    BIOME.start = idx - G.boardIndex;
    G.level = 0;
    G.advance = false;
    G.paused = false;
    UI.closeMenu();
    if (window.cwTrack && BIOMES[idx]) window.cwTrack('switch_biome', { biome: BIOMES[idx].key });
    setPhase('crumble');
    render();
  }

  function switchMapSize(key) {
    if (!MAP_SIZES[key] || G.phase !== 'play') return;
    applyMapSize(key);
    G.level = 0;
    G.advance = false;
    G.paused = false;
    UI.closeMenu();
    if (window.cwTrack) window.cwTrack('switch_map_size', { map_size: key });
    setPhase('crumble');
    render();
  }

  function monsterTags(d) {
    const tags = [];
    if (d.boss) tags.push(['首領', 'b-ember']);
    if (d.fly) tags.push(['飛行單位', 'b-cold']);
    if (d.armor) tags.push(['抗箭 ' + Math.round((1 - d.armor) * 100) + '%', 'b-amber']);
    if (d.slowRes) tags.push(['抗減速 ' + Math.round(d.slowRes * 100) + '%', 'b-cold']);
    if (d.split) tags.push(['分裂：' + MON[d.split[0]].name + '×' + d.split[1], 'b-ok']);
    if (d.summon) tags.push(['召喚：' + MON[d.summon.type].name, 'b-ember']);
    if (d.regen) tags.push(['持續回血', 'b-ok']);
    if (d.frenzy) tags.push(['受傷加速', 'b-ember']);
    if (d.slip) tags.push(['繞過步兵', 'b-amber']);
    if (d.ghost) tags.push(['虛化閃避', 'b-cold']);
    if (d.explode) tags.push(['自爆範圍傷', 'b-ember']);
    if (d.aura) tags.push(['加速光環', 'b-amber']);
    if (d.hop) tags.push(['跳躍前進', 'b-ok']);
    if (d.stomp) tags.push(['震踏凍結塔', 'b-cold']);
    if (d.enrage) tags.push(['瀕死狂暴', 'b-ember']);
    return tags;
  }

  function renderStages() {
    const curKey = G.B && G.B.bio ? G.B.bio.key : '';
    const canJump = G.phase === 'play';
    const curCfg = getMapCfg();
    const sbtn = k => {
      const c = MAP_SIZES[k];
      return `<button class="sd-fbtn${MAP_SIZE === k ? ' on' : ''}" data-size="${k}" type="button" ${canJump ? '' : 'disabled'} style="flex:1;text-align:center;padding:6px 4px">${esc(c.label)}</button>`;
    };
    const sizeDesc = MAP_SIZE === 'small'
      ? '經典 1x 戰場（36×36）：1 處洞穴、8–11 座基座、單路防守。'
      : MAP_SIZE === 'medium'
      ? '雙倍 2x 戰場（52×52）：2 處洞穴雙路進攻、18–22 座基座、2 座戰術強化基座、支援小地圖。'
      : '四倍 4x 戰場（72×72）：3 處洞穴多向包圍、30–38 座基座、4 座戰術強化基座、第 5 波雙首領分路來襲，並隨機生成「核心主堡」或「雙堡防衛」！';
    let html = `
      <div class="sd-card cur">
        <div class="sd-row"><div class="sd-name">地圖大小設定</div><span class="sd-badge b-amber">${esc(curCfg.label)}${G.B && G.B.dualKeep ? ' · 雙堡防衛' : ''}</span></div>
        <div class="sd-filters" style="margin-bottom:6px">
          ${sbtn('small')}${sbtn('medium')}${sbtn('large')}
        </div>
        <div class="sd-desc" style="margin-bottom:4px">${sizeDesc}</div>
        <div class="sd-stats">
          <span class="sd-stat"><em>出生洞穴</em>${curCfg.caves} 個</span>
          <span class="sd-stat"><em>初始金幣</em>${curCfg.gold}</span>
          <span class="sd-stat"><em>烽火生命</em>${curCfg.lives}</span>
          <span class="sd-stat"><em>強化基座</em>${curCfg.specialPads} 座</span>
        </div>
      </div>
      <div class="sd-summary">
        <div class="sd-kpi"><b>${BIOMES.length}</b><span>大生態關卡</span></div>
        <div class="sd-kpi"><b>5 波</b><span>每關含首領</span></div>
        <div class="sd-kpi"><b>無限</b><span>輪迴挑戰</span></div>
      </div>
      <div class="sd-note">
        目前進度：<b>第 ${G.level + 1} 關 · 第 ${Math.max(1, waveNumber())} 波</b>（歷史最高：第 ${Math.max(G.best, waveNumber())} 波）<br>
        戰術強化基座：<span style="color:#8fc7ff">藍光高地（射程+15%）</span>、<span style="color:#ff9b59">橘光聚能（傷害+15%）</span>。
      </div>`;
    BIOMES.forEach((b, i) => {
      const info = BIO_INFO[b.key] || { theme: '', desc: '' };
      const isCur = b.key === curKey;
      const clStars = (G.clearedBiomes && G.clearedBiomes[b.key]) || 0;
      const bosses = b.boss.map(k => MON[k] ? MON[k].name : k).join(' / ');
      const featured = Object.keys(b.mobs || {}).filter(k => b.mobs[k] >= 1.3 && MON[k]).map(k => MON[k].name);
      html += `
        <div class="sd-card${isCur ? ' cur' : ''}">
          <div class="sd-row">
            <div class="sd-name">
              <span>${i + 1}. ${esc(b.name)}</span>
              ${isCur ? '<span class="sd-badge b-amber">目前關卡</span>' : ''}
              ${clStars ? `<span class="sd-badge b-ok">✓ ${'★'.repeat(clStars)}</span>` : ''}
            </div>
            <button class="sd-btn" data-jump="${i}" ${canJump ? '' : 'disabled'}>${isCur ? '重新開局' : '切換至此關'}</button>
          </div>
          <div class="sd-desc">${esc(info.theme)} — ${esc(info.desc)}</div>
          <div class="sd-stats">
            <span class="sd-stat"><em>關卡首領</em>${esc(bosses)}</span>
            <span class="sd-stat"><em>波次</em>5 波</span>
          </div>
          ${featured.length ? `<div class="sd-tags">${featured.map(n => `<span class="sd-badge b-dim">${esc(n)}</span>`).join('')}</div>` : ''}
        </div>`;
    });
    return html;
  }

  function renderMonsters() {
    const keys = Object.keys(MON);
    const total = keys.length;
    const bossN = keys.filter(k => MON[k].boss).length;
    const flyN = keys.filter(k => MON[k].fly).length;
    const armorN = keys.filter(k => !MON[k].boss && (MON[k].cat === 'armor' || MON[k].armor)).length;
    const normN = keys.filter(k => !MON[k].boss && !MON[k].fly && MON[k].cat !== 'armor' && !MON[k].armor).length;
    const seenN = keys.filter(k => G.seen && G.seen[k]).length;

    const q = query.trim().toLowerCase();
    const list = keys.filter(k => {
      const d = MON[k];
      if (filter === 'boss' && !d.boss) return false;
      if (filter === 'fly' && !d.fly) return false;
      if (filter === 'armor' && (d.boss || (d.cat !== 'armor' && !d.armor))) return false;
      if (filter === 'normal' && (d.boss || d.fly || d.cat === 'armor' || d.armor)) return false;
      if (q) {
        const hay = (d.name + ' ' + (d.tip || DEFAULT_TIPS[k] || '') + ' ' + monsterTags(d).map(t => t[0]).join(' ')).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const fbtn = (id, label) => `<button class="sd-fbtn${filter === id ? ' on' : ''}" data-filter="${id}" type="button">${label}</button>`;
    let html = `
      <div class="sd-summary">
        <div class="sd-kpi"><b>${total}</b><span>怪物總數</span></div>
        <div class="sd-kpi"><b>${bossN}</b><span>關卡首領</span></div>
        <div class="sd-kpi"><b>${seenN}/${total}</b><span>本局已遭遇</span></div>
      </div>
      <input class="sd-search" id="sd-msearch" type="text" placeholder="搜尋怪物名稱或特性（如：飛行、分裂、抗箭）…" value="${esc(query)}">
      <div class="sd-filters">
        ${fbtn('all', '全部 (' + total + ')')}
        ${fbtn('normal', '一般 (' + normN + ')')}
        ${fbtn('fly', '飛行 (' + flyN + ')')}
        ${fbtn('armor', '裝甲/重型 (' + armorN + ')')}
        ${fbtn('boss', '首領 (' + bossN + ')')}
      </div>`;

    if (!list.length) {
      html += '<div class="sd-note">找不到符合條件的怪物。</div>';
      return html;
    }

    for (const k of list) {
      const d = MON[k], seen = !!(G.seen && G.seen[k]), tags = monsterTags(d);
      const tip = d.tip || DEFAULT_TIPS[k] || '';
      html += `
        <div class="sd-card${d.boss ? ' boss' : ''}">
          <div class="sd-row">
            <div class="sd-name"><span>${esc(d.name)}</span></div>
            <span class="sd-badge ${seen ? 'b-ok' : 'b-dim'}">${seen ? '已遭遇' : '未遭遇'}</span>
          </div>
          ${tip ? `<div class="sd-desc">${esc(tip)}</div>` : ''}
          <div class="sd-stats">
            <span class="sd-stat"><em>生命</em>${d.hp}</span>
            <span class="sd-stat"><em>移速</em>${d.spd.toFixed(2)}</span>
            <span class="sd-stat"><em>賞金</em>+${d.bounty}</span>
            <span class="sd-stat"><em>攻擊</em>${d.dmg > 0 ? d.dmg : '不近戰'}</span>
            <span class="sd-stat"><em>扣血</em>-${d.lives}</span>
          </div>
          ${tags.length ? `<div class="sd-tags">${tags.map(t => `<span class="sd-badge ${t[1]}">${esc(t[0])}</span>`).join('')}</div>` : ''}
        </div>`;
    }
    return html;
  }

  function renderTowers() {
    let html = `
      <div class="sd-summary">
        <div class="sd-kpi"><b>${TOWER_KINDS.length}</b><span>防禦塔種類</span></div>
        <div class="sd-kpi"><b>3 級</b><span>最高等級</span></div>
        <div class="sd-kpi"><b>60%</b><span>出售退費</span></div>
      </div>
      <div class="sd-note">點擊地圖上的空基座即可建造，或按鍵盤 <b>1–9、0</b> 快速選擇共 10 種防禦塔。升級可顯著提升傷害、射程與特殊效果。</div>`;

    const ROLES = {
      archer: ['高速對空', 'b-amber'],
      bombard: ['範圍砲擊 · 僅地面', 'b-ember'],
      spire: ['連鎖減速 · 可對空', 'b-cold'],
      guard: ['步兵阻擋 · 僅地面', 'b-ok'],
      frost: ['環形冰凍 · 可對空', 'b-cold'],
      flame: ['熔岩飛濺 · 僅地面', 'b-ember'],
      ballista: ['破甲狙擊 · 可對空', 'b-amber'],
      venom: ['劇毒腐蝕 · 僅地面', 'b-ok'],
      sun: ['聚焦增傷 · 可對空', 'b-amber'],
      mortar: ['連發火雨 · 僅地面', 'b-ember'],
    };

    for (const k of TOWER_KINDS) {
      const d = TOWER[k];
      const role = ROLES[k] || ['防禦塔', 'b-dim'];
      let extraCol = '', extraVals = [];
      if (k === 'archer') { extraCol = '弓手數'; extraVals = d.n.map(v => v + ' 名'); }
      else if (k === 'bombard') { extraCol = '爆炸半徑'; extraVals = d.splash.map(v => v.toFixed(2)); }
      else if (k === 'spire') { extraCol = '連鎖 / 減速'; extraVals = d.jumps.map((v, i) => v + '體 / ' + Math.round(d.slow[i] * 100) + '%'); }
      else if (k === 'guard') { extraCol = '步兵 / 生命'; extraVals = d.n.map((v, i) => v + '名 / ' + d.hp[i]); }
      else if (k === 'frost') { extraCol = '減速 / 時長'; extraVals = d.slow.map((v, i) => Math.round(v * 100) + '% / ' + d.slowT[i] + '秒'); }
      else if (k === 'flame') { extraCol = '每秒灼燒'; extraVals = d.burn.map((v, i) => v + '/秒 (' + d.burnT[i] + '秒)'); }
      else if (k === 'ballista') { extraCol = '塵土震波'; extraVals = d.splash.map(v => '半徑 ' + v.toFixed(2) + ' · 破甲'); }
      else if (k === 'venom') { extraCol = '每秒劇毒'; extraVals = d.pois.map((v, i) => v + '/秒 (' + d.poisT[i] + '秒)'); }
      else if (k === 'sun') { extraCol = '最高倍率'; extraVals = d.ramp.map(v => v.toFixed(1) + 'x 聚焦'); }
      else { extraCol = '單次連發'; extraVals = d.volley.map(v => v + ' 枚砲彈'); }

      html += `
        <div class="sd-card">
          <div class="sd-row">
            <div class="sd-name"><span>${esc(d.name)}</span></div>
            <span class="sd-badge ${role[1]}">${role[0]}</span>
          </div>
          <div class="sd-desc">${esc(d.desc.join(''))}</div>
          <table class="sd-tbl">
            <thead><tr><th>等級</th><th>造價</th><th>射程</th><th>傷害</th><th>${extraCol}</th></tr></thead>
            <tbody>
              ${[0, 1, 2].map(i => `<tr><td>${'★'.repeat(i + 1)}</td><td>${d.cost[i]}</td><td>${d.range[i].toFixed(1)}</td><td>${d.dmg[i]}</td><td>${extraVals[i]}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    return html;
  }

  function renderStats() {
    const bioName = G.B && G.B.bio ? G.B.bio.name : '—';
    const padsN = G.B && G.B.pads ? G.B.pads.length : 0;
    const aliveTowers = G.towers.filter(t => t.alive);
    const totalDealt = aliveTowers.reduce((a, t) => a + (t.dealt || 0), 0);
    const seenN = Object.keys(MON).filter(k => G.seen && G.seen[k]).length;
    const sorted = aliveTowers.slice().sort((a, b) => (b.dealt || 0) - (a.dealt || 0));

    let html = `
      <div class="sd-summary">
        <div class="sd-kpi"><b>第 ${Math.max(1, waveNumber())} 波</b><span>目前波次</span></div>
        <div class="sd-kpi"><b>第 ${Math.max(G.best, waveNumber())} 波</b><span>歷史最高</span></div>
        <div class="sd-kpi"><b>${G.slain}</b><span>累計擊殺</span></div>
      </div>
      <div class="sd-card">
        <div class="sd-row"><div class="sd-name">本局戰況總覽</div><span class="sd-badge ${UI.playerActive() ? 'b-amber' : 'b-cold'}">${UI.playerActive() ? '由你指揮' : 'AI 指揮官'}</span></div>
        <div class="sd-stats">
          <span class="sd-stat"><em>地圖</em>${esc(getMapCfg().label)}${G.B && G.B.dualKeep ? ' · 雙堡' : ''}</span>
          <span class="sd-stat"><em>難度</em>${esc(getDiff().badge)}</span>
          <span class="sd-stat"><em>生態</em>${esc(bioName)}</span>
          <span class="sd-stat"><em>洞穴</em>${G.B && G.B.caves ? G.B.caves.length : 1} 個</span>
          <span class="sd-stat"><em>關卡</em>第 ${G.level + 1} 關</span>
          <span class="sd-stat"><em>烽火</em>${G.lives} / ${G.maxLives}</span>
          <span class="sd-stat"><em>金幣</em>${Math.floor(G.gold)}</span>
          <span class="sd-stat"><em>防禦塔</em>${aliveTowers.length} / ${padsN}</span>
          <span class="sd-stat"><em>圖鑑</em>${seenN} / ${Object.keys(MON).length}</span>
          <span class="sd-stat"><em>場上敵人</em>${G.mons.length + G.queue.length}</span>
          <span class="sd-stat"><em>倍速</em>${G.paused ? '已暫停' : G.speed + 'x'}</span>
        </div>
        <div class="sd-tags" style="margin-top:9px">
          <button class="sd-btn" data-act="cmd" type="button">${UI.playerActive() ? '交給 AI 指揮' : '切換為手動指揮'}</button>
          <button class="sd-btn" data-act="pause" type="button">${G.paused ? '繼續遊戲' : '暫停遊戲'}</button>
          <button class="sd-btn" data-act="cam" type="button">重置視角</button>
          <button class="sd-btn" data-act="title" type="button">🏠 返回主選單</button>
        </div>
      </div>
      <div class="sd-h3">防禦塔戰功排行（共 ${aliveTowers.length} 座）</div>`;

    if (!sorted.length) {
      html += '<div class="sd-note">場上尚未建造任何防禦塔。</div>';
    } else {
      sorted.forEach((t, idx) => {
        const pct = totalDealt > 0 ? Math.round((t.dealt || 0) / totalDealt * 100) : 0;
        html += `
          <div class="sd-card">
            <div class="sd-row">
              <div class="sd-name"><span>#${idx + 1} ${esc(t.def.name)}</span><span class="sd-badge b-amber">${'★'.repeat(t.lvl + 1)}</span></div>
              <span class="sd-badge b-dim">${pct}% 輸出</span>
            </div>
            <div class="sd-stats">
              <span class="sd-stat"><em>總傷害</em>${Math.round(t.dealt || 0)}</span>
              <span class="sd-stat"><em>擊殺</em>${t.kills || 0}</span>
            </div>
            <div class="sd-bar"><i style="width:${Math.max(2, pct)}%"></i></div>
          </div>`;
      });
    }
    return html;
  }

  function renderHelp() {
    const keys = [
      ['1 – 9, 0', '快速選擇 10 種防禦塔'],
      ['Space / Enter', '提前召喚下一波敵人（可獲額外金幣）'],
      ['U', '升級目前選取或游標指到的防禦塔'],
      ['X / Delete', '出售目前選取的防禦塔（連按兩次確認）'],
      ['P', '暫停或繼續遊戲'],
      ['Tab', '切換 1x / 2x / 3x 遊戲倍速'],
      ['C', '切換「由你指揮」與「AI 指揮官」'],
      ['M', '開啟或靜音遊戲音效'],
      ['B', '開啟或關閉左側戰地圖鑑選單'],
      ['WASD / 方向鍵', '平移戰場視角'],
      ['+ / - 或滾輪', '放大與縮小視角'],
      ['0 / F / Home', '恢復自動追蹤戰況視角'],
      ['Esc', '關閉圖鑑或建塔選單'],
    ];
    return `
      <div class="sd-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <div class="sd-desc" style="margin:0">想再次查看開頭新手教學與完整玩法介紹？</div>
        <button class="sd-btn" data-act="tut" type="button" style="flex-shrink:0">觀看教學</button>
      </div>
      <div class="sd-h3">鍵盤快捷鍵</div>
      <div class="sd-card">
        ${keys.map(([k, d]) => `<div class="sd-desc" style="margin:5px 0"><span class="sd-kbd">${k}</span>${d}</div>`).join('')}
      </div>
      <div class="sd-h3">滑鼠與觸控操作</div>
      <div class="sd-card">
        <div class="sd-desc">• <b>點擊基座</b>：開啟建造或升級選單，並立即接管指揮權。</div>
        <div class="sd-desc">• <b>拖曳畫面</b>：自由平移視角；雙擊或滾輪可快速縮放。</div>
        <div class="sd-desc">• <b>點擊右上指揮官面板</b>：隨時交還給 AI 自動防守。</div>
      </div>
      <div class="sd-h3">防守小技巧</div>
      <div class="sd-card">
        <div class="sd-desc">• <b>飛行敵人</b>（蝙蝠、鬼火、石像鬼）只會被<b>箭塔</b>與<b>風暴尖塔</b>擊中。</div>
        <div class="sd-desc">• <b>高甲敵人</b>（騎士、魔像、石像鬼）能大幅減免箭矢傷害，建議搭配<b>重砲塔</b>與<b>風暴尖塔</b>。</div>
        <div class="sd-desc">• <b>守衛哨所</b>的步兵能把敵人拖在重砲與箭塔的火力交叉區內集中殲滅。</div>
        <div class="sd-desc">• 確認防線穩固時可點擊上方倒數列<b>提前出兵</b>賺取額外金幣。</div>
      </div>`;
  }

  function render() {
    if (!body) return;
    if (subEl) subEl.textContent = `${BIOMES.length} 大生態 · ${TOWER_KINDS.length} 種防禦塔 · ${Object.keys(MON).length} 種怪物`;
    if (tab === 'stages') body.innerHTML = renderStages();
    else if (tab === 'monsters') {
      const active = document.activeElement && document.activeElement.id === 'sd-msearch';
      const pos = active ? document.activeElement.selectionStart : null;
      body.innerHTML = renderMonsters();
      if (active) {
        const inp = document.getElementById('sd-msearch');
        if (inp) { inp.focus(); if (pos !== null) inp.setSelectionRange(pos, pos); }
      }
    }
    else if (tab === 'towers') body.innerHTML = renderTowers();
    else if (tab === 'stats') body.innerHTML = renderStats();
    else body.innerHTML = renderHelp();
  }

  function init() {
    root = document.getElementById('side-ui');
    body = document.getElementById('sd-body');
    subEl = document.getElementById('sd-sub');
    tabsEl = document.getElementById('sd-tabs');
    if (!root || !body) return;

    document.getElementById('side-toggle').addEventListener('click', toggle);
    document.getElementById('sd-close').addEventListener('click', close);

    tabsEl.addEventListener('click', e => {
      const btn = e.target.closest('.sd-tab');
      if (!btn) return;
      tab = btn.dataset.tab;
      tabsEl.querySelectorAll('.sd-tab').forEach(b => b.classList.toggle('on', b === btn));
      body.scrollTop = 0;
      render();
    });

    body.addEventListener('click', e => {
      const f = e.target.closest('[data-filter]');
      if (f) { filter = f.dataset.filter; render(); return; }
      const j = e.target.closest('[data-jump]');
      if (j) { jumpToBiome(+j.dataset.jump); return; }
      const sz = e.target.closest('[data-size]');
      if (sz) { switchMapSize(sz.dataset.size); return; }
      const a = e.target.closest('[data-act]');
      if (a) {
        if (a.dataset.act === 'cmd') { UI.setManual(!UI.playerActive()); render(); }
        else if (a.dataset.act === 'pause') { G.paused = !G.paused; render(); }
        else if (a.dataset.act === 'cam') { camReset(); render(); }
        else if (a.dataset.act === 'tut') { close(); if (typeof TUT !== 'undefined') TUT.open(0, 'manual', false); }
        else if (a.dataset.act === 'title') { close(); if (typeof TITLE !== 'undefined') TITLE.show(); }
      }
    });

    body.addEventListener('input', e => {
      if (e.target && e.target.id === 'sd-msearch') {
        query = e.target.value;
        render();
      }
    });
  }

  return { init, toggle, open: () => setOpen(true), close, isOpen, render };
})();
