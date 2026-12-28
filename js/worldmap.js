/* 造梦西游 · 山河问心图 — 先行切片：六章地图、章节旧志浮窗与响应式节点 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  /* 本轮只落地图展示层；正式 DATA-03 落地后由 Z.CHAPTERS 接管这些字段。 */
  var WORLD_CHAPTERS = [
    {
      id: 'prologue', order: 0, numeral: '序', kicker: '序章', name: '落霞谷', x: 150, y: 488,
      quote: '赤霞尽处，古道问心。',
      history: '西行古道穿谷而过，旧时行旅在此燃灯问路。后来赤魇盘踞谷中，霞光被染成一片不散的暮色。',
      terrain: '赤岭夹道，残阳长照；谷风卷起落霞与枫叶，断桥、古亭和蜿蜒石阶一路通向雾里的深处。',
      figures: '<b>玄猿</b>提棍入谷，是问心的第一位行者；守关者<b>赤魇妖王</b>盘踞三阵，执念化作焚渊与烬灭。',
      stages: [{ id: '0-1', name: '落霞谷' }]
    },
    {
      id: 'huaguoshan', order: 1, numeral: '壹', kicker: '第一章 · 齐天旧梦', name: '花果山', x: 330, y: 328,
      quote: '桃熟千年，水帘未卷，旧梦却先醒了。', lockHint: '通关「落霞谷」后解封', prevNote: '先完成序章「落霞谷」',
      history: '东胜神洲傲来国界，女娲遗石受日月精华，化生石猴。此处是灵猴称王的旧地；千年桃熟，水帘未卷，齐天旧梦却先醒了。',
      terrain: '丹崖怪石，削壁奇峰；飞瀑自水帘洞垂下，桃林沿溪铺展，山巅落日台正对群峰。',
      figures: '石甲猴、灵桃精盘踞山道；<b>巨灵神</b>奉旨镇山，守着一场不肯醒的齐天旧梦。',
      stages: [{ id: '1-1', name: '水帘洞外' }, { id: '1-2', name: '花果山巅' }]
    },
    {
      id: 'xianyue', order: 2, numeral: '贰', kicker: '第二章 · 三星问心', name: '斜月三星洞', x: 648, y: 396,
      quote: '夜色深处，星屑落了一地；余卷被月雾封存。', lockHint: '通关「花果山巅」后解封', prevNote: '先完成「花果山巅」试炼',
      history: '菩提祖师的道场隐在星雾之间，洞中不知岁月。旧志说，斜月照见三星，便是问心人来时。',
      terrain: '靛青夜色里星河倒悬，松影薄雾缭绕；石阶盘上听道崖，洞门只向月明时开。',
      figures: '三星道童、观星灵鹤引路；镇洞石狮守崖，<b>哪吒</b>三太子镇守三星殿前，火尖枪下只问当下。',
      stages: [{ id: '2-1', name: '三星坪' }, { id: '2-2', name: '听道崖' }, { id: '2-3', name: '三星殿前' }]
    },
    {
      id: 'tianting', order: 3, numeral: '叁', kicker: '第三章 · 南天问法', name: '天庭', x: 926, y: 334, tagUnder: true,
      quote: '云海之上，似有金阙千重；余卷被云印封存。', lockHint: '通关「三星殿前」后解封', prevNote: '先完成「三星殿前」试炼',
      history: '南天门外，金阙千重；旧时仙官在此朝会，云路本无尘。如今金云被执念染红，问法之阶不再平静。',
      terrain: '金云托起玉柱天阶，朝日光晕漫过云海；南天门、通明殿一路向上，直抵灵霄殿外。',
      figures: '南天兵与御剑仙官列阵云阶；金甲天将守通明殿，<b>王灵官</b>横鞭灵霄殿外，雷火中问来者可有问天的胆气。',
      stages: [{ id: '3-1', name: '南天门' }, { id: '3-2', name: '通明殿' }, { id: '3-3', name: '灵霄殿外' }]
    },
    {
      id: 'lingshan', order: 4, numeral: '肆', kicker: '第四章 · 灵山问禅', name: '灵山', x: 1094, y: 438,
      quote: '水雾之间，似有莲香；余卷被莲印封存。', lockHint: '通关「灵霄殿外」后解封', prevNote: '先完成「灵霄殿外」试炼',
      history: '灵山脚下莲香如海，旧时行脚僧渡凌云之水，到金顶听经。降龙罗汉在大雷音寺前设下禅关：降的不是龙，是心里那口气。',
      terrain: '佛光浮在金顶与远山之间，莲池水雾漫过凌云渡；一叶渡船，一条莲间石径，引向大雷音寺。',
      figures: '护法沙弥守渡，金翅鸟盘旋莲池；伏虎罗汉镇罗汉堂，<b>降龙罗汉</b>执锡杖候在大雷音寺前。',
      stages: [{ id: '4-1', name: '凌云渡' }, { id: '4-2', name: '罗汉堂' }, { id: '4-3', name: '大雷音寺前' }]
    },
    {
      id: 'yuxugong', order: 5, numeral: '伍', kicker: '第五章 · 玉虚问道', name: '玉虚宫', x: 1390, y: 348, tagUnder: true,
      quote: '雪线尽头，星斗低垂；余卷被冰印封存。', lockHint: '通关「大雷音寺前」后解封', prevNote: '先完成「大雷音寺前」试炼',
      history: '昆仑雪尽，玉京星沉。玉虚宫是仙真问道之所，三宝齐鸣时，阴阳镜里照得见每个挑战者的执念。',
      terrain: '雪峰如刃，玉阶通天；白鹤掠过松影，星斗倒悬在冰青色的山巅，麒麟崖下云海无声。',
      figures: '玉虚道童、白鹤童子随行云端；镇宫麒麟守八卦台，<b>广成子</b>执番天印、阴阳镜，在玉虚宫前问最后一问。',
      stages: [{ id: '5-1', name: '麒麟崖' }, { id: '5-2', name: '八卦台' }, { id: '5-3', name: '玉虚宫' }]
    }
  ];
  Z.WORLD_CHAPTERS = WORLD_CHAPTERS;
  Z.worldChapter = function (id) {
    for (var i = 0; i < WORLD_CHAPTERS.length; i++) if (WORLD_CHAPTERS[i].id === id) return WORLD_CHAPTERS[i];
    return null;
  };

  function esc(value) { return Z.escapeHtml(String(value == null ? '' : value)); }

  var SEAL_ORNAMENT = '<span class="world-seal-orn" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false">' +
    '<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="1.1"/>' +
    '<circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" stroke-width=".7" stroke-dasharray="1 4"/>' +
    '<path d="M50 3 L55 10 L50 17 L45 10Z M50 97 L55 90 L50 83 L45 90Z M3 50 L10 45 L17 50 L10 55Z M97 50 L90 45 L83 50 L90 55Z" fill="currentColor"/>' +
    '<g fill="none" stroke="currentColor" stroke-width=".9" opacity=".7"><path d="M18 31 C23 26 29 23 36 21 M82 31 C77 26 71 23 64 21 M18 69 C23 74 29 77 36 79 M82 69 C77 74 71 77 64 79"/></g>' +
    '<g fill="currentColor" opacity=".72"><circle cx="28" cy="23" r="1.3"/><circle cx="72" cy="23" r="1.3"/><circle cx="28" cy="77" r="1.3"/><circle cx="72" cy="77" r="1.3"/></g></svg></span>';

  function intelArticle(glyph, title, body, sealed) {
    if (sealed) {
      return '<article class="world-intel is-sealed"><h4><span class="world-intel-glyph" aria-hidden="true">' + glyph + '</span>' + title + '</h4>' +
        '<p class="world-sealed-note" aria-label="情报被封存">' + body.note + '</p>' +
        '<p class="world-sealed-copy">' + body.copy + '</p><span class="world-mask-bars" aria-hidden="true"></span></article>';
    }
    return '<article class="world-intel"><h4><span class="world-intel-glyph" aria-hidden="true">' + glyph + '</span>' + title + '</h4><p>' + body + '</p></article>';
  }

  function WorldMap(ui) {
    this.ui = ui;
    this.storage = ui.storage;
    this.root = document.getElementById('screen-world');
    this.map = document.getElementById('worldMap');
    this.cq = document.getElementById('worldCq');
    this.artEl = document.getElementById('worldArt');
    this.mobileArtEl = document.getElementById('wmArt');
    this.nodesEl = document.getElementById('worldNodes');
    this.dossier = document.getElementById('worldDossier');
    this.listEl = document.getElementById('wmList');
    this.sheet = document.getElementById('wmSheet');
    this.toastEl = document.getElementById('worldToast');
    this.progressEl = document.getElementById('worldProgressText');
    this.pipsEl = document.getElementById('worldPips');
    this.wmProgressEl = document.getElementById('wmProgress');
    this.heroCardEl = document.getElementById('worldHeroCard');
    this.wmHeroCardEl = document.getElementById('wmHeroCard');
    this.currentId = null;
    this.lastTrigger = null;
    this.states = {};
    this.cleared = false;
    this.progress = null;
    this.resumeStageId = null;
    this.toastTimer = 0;

    if (this.artEl && Z.buildWorldMapArt) {
      this.artEl.innerHTML = Z.buildWorldMapArt();
      if (this.mobileArtEl) this.mobileArtEl.innerHTML = '<use href="#wmapRoot"></use>';
    }
    this._bind();
    this.refresh();
    var self = this;
    window.addEventListener('resize', function () { self.fit(); });
  }

  WorldMap.prototype._isMobilePortrait = function () {
    try { return window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches; }
    catch (err) { return false; }
  };

  WorldMap.prototype._usesSheet = function () {
    try {
      return window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches || window.matchMedia('(pointer: coarse)').matches;
    } catch (err) { return false; }
  };

  WorldMap.prototype._bind = function () {
    var self = this;
    this.root.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-open-heroes], [data-world-stage], [data-world-chapter], [data-world-close], [data-world-enter], [data-world-back]') : null;
      if (!el) return;
      if (el.hasAttribute('data-open-heroes')) {
        self.ui._clickSound();
        self.ui.openHeroes('world');
        return;
      }
      if (el.hasAttribute('data-world-stage')) {
        if (el.disabled) return;
        self.ui._clickSound();
        self._enterStage(el.getAttribute('data-world-stage'));
        return;
      }
      if (el.hasAttribute('data-world-back')) { self.ui._clickSound(); self.ui.closeWorld(); return; }
      if (el.hasAttribute('data-world-close')) { self.ui._clickSound(); self.closePanel(); return; }
      if (el.hasAttribute('data-world-enter')) {
        self._enterStage(el.getAttribute('data-world-stage'));
        return;
      }
      if (el.hasAttribute('data-world-chapter')) {
        self.ui._clickSound();
        self.openChapter(el.getAttribute('data-world-chapter'), el);
      }
    });
  };

  WorldMap.prototype._toast = function (text) {
    if (!this.toastEl) return;
    this.toastEl.textContent = text;
    this.toastEl.classList.add('is-show');
    clearTimeout(this.toastTimer);
    var self = this;
    this.toastTimer = setTimeout(function () { self.toastEl.classList.remove('is-show'); }, 1800);
  };

  WorldMap.prototype._enterStage = function (stageId) {
    if (!stageId || !Z.STAGE_BY_ID || !Object.prototype.hasOwnProperty.call(Z.STAGE_BY_ID, stageId)) return;
    if (!this.storage.isStageUnlocked(stageId)) { this._toast('尚未解封 · 先完成前置试炼'); return; }
    if (!this.ui.game.setStage(stageId)) return;
    this.ui.audio.unlock(); this.ui.audio.play('start');
    this.closePanel(false);
    this.storage.setLastStage(stageId);
    this.ui.game.enterIntro();
  };

  WorldMap.prototype.fit = function () {
    if (!this.cq || !this.root) return;
    var w = this.root.clientWidth, h = this.root.clientHeight;
    if (!w || !h) return;
    var scale = Math.min(w / 1600, h / 900);
    this.cq.style.transform = 'translate(-50%,-50%) scale(' + scale.toFixed(5) + ')';
  };

  WorldMap.prototype.refresh = function () {
    this.progress = this.storage.getProgress();
    this.resumeStageId = this.storage.getResumeStage();
    this.cleared = !!(this.progress.stages['0-1'] && this.progress.stages['0-1'].clears > 0);
    this.states = {};
    for (var i = 0; i < WORLD_CHAPTERS.length; i++) {
      var ch = WORLD_CHAPTERS[i];
      this.states[ch.id] = this._stateFor(ch);
    }
    this._renderNodes();
    this._renderProgress();
    this._renderHeroCard();
    if (this.currentId) {
      var keep = this.currentId;
      this.currentId = null;
      this.openChapter(keep, this.lastTrigger || null, true);
    }
  };

  WorldMap.prototype._stageInfo = function (id, fallbackName) {
    var reg = Z.STAGE_BY_ID && Object.prototype.hasOwnProperty.call(Z.STAGE_BY_ID, id) ? Z.STAGE_BY_ID[id] : null;
    var rec = this.progress && this.progress.stages ? this.progress.stages[id] : null;
    if (reg) {
      var unlocked = this.storage.isStageUnlocked(id);
      return {
        id: id, name: reg.name || fallbackName || id,
        label: rec ? '已通' : (unlocked ? '可挑战' : '未解锁'),
        cls: rec ? 'is-done' : (unlocked ? 'is-current' : 'is-locked'),
        playable: unlocked, registered: true, record: rec || null
      };
    }
    return { id: id, name: fallbackName || id, label: '待开放', cls: 'is-soon', playable: false, registered: false, record: rec || null };
  };

  WorldMap.prototype._chapterStages = function (ch) {
    var reg = Z.CHAPTER_BY_ID && Z.CHAPTER_BY_ID[ch.id];
    var source = (reg && reg.stages && reg.stages.length) ? reg.stages : (ch.stages || []);
    var out = [];
    for (var i = 0; i < source.length; i++) {
      var s = source[i];
      if (s && s.id) out.push(this._stageInfo(s.id, s.name));
    }
    return out;
  };

  WorldMap.prototype._chapterDone = function (stages) {
    if (!stages.length) return false;
    var last = stages[stages.length - 1];
    var rec = this.progress && this.progress.stages ? this.progress.stages[last.id] : null;
    return !!(rec && rec.clears > 0);
  };

  WorldMap.prototype._chapterUnlocked = function (ch) {
    if (ch.id === 'prologue') return true;
    var reg = Z.CHAPTER_BY_ID && Z.CHAPTER_BY_ID[ch.id];
    if (reg && reg.stages && reg.stages.length) {
      for (var i = 0; i < reg.stages.length; i++) if (this.storage.isStageUnlocked(reg.stages[i].id)) return true;
      return false;
    }
    var prev = null;
    for (var j = 0; j < WORLD_CHAPTERS.length; j++) if (WORLD_CHAPTERS[j].id === ch.id) { prev = WORLD_CHAPTERS[j - 1] || null; break; }
    if (!prev) return false;
    var prevStages = this._chapterStages(prev);
    if (!prevStages.length) return false;
    var rec = this.progress && this.progress.stages ? this.progress.stages[prevStages[prevStages.length - 1].id] : null;
    return !!(rec && rec.clears > 0);
  };

  WorldMap.prototype._recordText = function (rec) {
    if (!rec) return '';
    var bits = [];
    if (rec.bestGrade) bits.push(rec.bestGrade);
    if (rec.bestTime) bits.push(Z.formatTime(rec.bestTime));
    if (rec.bestCombo) bits.push('连击 ' + rec.bestCombo);
    return bits.join(' · ');
  };

  WorldMap.prototype._stateFor = function (ch) {
    var stages = this._chapterStages(ch);
    var done = this._chapterDone(stages);
    var unlocked = this._chapterUnlocked(ch);
    var playableStages = [];
    for (var i = 0; i < stages.length; i++) if (stages[i].playable) playableStages.push(stages[i]);
    var primary = null;
    if (playableStages.length) {
      if (this.resumeStageId) {
        for (var j = 0; j < playableStages.length; j++) if (playableStages[j].id === this.resumeStageId) { primary = playableStages[j]; break; }
      }
      if (!primary) primary = playableStages[0];
    }
    if (ch.id === 'prologue') {
      return {
        key: done ? 'done' : 'unlocked', locked: false, playable: !!primary, primaryStageId: primary ? primary.id : null,
        badge: done ? '通' : '启',
        statusLabel: done ? '已通关' : '可挑战', stateCopy: done ? '序章 · 三阵试炼已通' : '序章 · 当前试炼',
        rune: '问心', arrow: '→', primaryText: done ? '重游落霞谷' : '踏入落霞谷',
        primaryNote: done ? '再启三阵试炼 · 重走问心路' : '下一试炼 · 0-1 落霞谷',
        stages: stages
      };
    }
    if (!unlocked) {
      return {
        key: 'locked', locked: true, playable: false, primaryStageId: null, badge: '锁', statusLabel: '未解锁', stateCopy: '章节旧志 · 封存',
        rune: '未启', arrow: '封', primaryText: '尚未解封', primaryNote: ch.prevNote || '先完成上一章终点试炼',
        lockHint: ch.id === 'huaguoshan' ? '通关「落霞谷」后解封' : ch.lockHint, stages: stages
      };
    }
    if (!primary) {
      return {
        key: 'unlocked', locked: false, playable: false, primaryStageId: null, badge: '启', statusLabel: '已解锁',
        stateCopy: ch.id === 'huaguoshan' ? '第一章 · 试炼筹备中' : ((ch.kicker || ch.name) + ' · 试炼筹备中'),
        rune: '问心', arrow: '待', primaryText: '试炼筹备中', primaryNote: '章节已启 · 关卡内容将在后续里程碑接入',
        stages: stages
      };
    }
    return {
      key: done ? 'done' : 'unlocked', locked: false, playable: true, primaryStageId: primary.id, badge: done ? '通' : '启',
      statusLabel: done ? '已通关' : '可挑战', stateCopy: (ch.kicker || ch.name) + (done ? ' · 试炼已通' : ' · 当前试炼'),
      rune: '问心', arrow: '→', primaryText: (done ? '重游' : '踏入') + primary.name,
      primaryNote: (done ? '再启试炼 · ' : '下一试炼 · ') + primary.id + ' ' + primary.name,
      stages: stages
    };
  };

  WorldMap.prototype._renderHeroCard = function () {
    var hero = (Z.HEROES && Z.HEROES[this.ui.game.heroId]) || (Z.HEROES && Z.HEROES.xuanyuan) || null;
    if (!hero) return;
    var html = '<span class="world-hero-seal" aria-hidden="true">' + esc((hero.name || '玄').charAt(0)) + '</span>' +
      '<span class="world-hero-copy"><b>' + esc(hero.name || '玄猿') + '</b><small>' +
      esc((hero.title || '') + (hero.role ? ' · ' + hero.role : '')) + '</small></span>';
    if (this.heroCardEl) { this.heroCardEl.innerHTML = html; this.heroCardEl.setAttribute('aria-label', '当前行者：' + (hero.name || '玄猿')); }
    if (this.wmHeroCardEl) { this.wmHeroCardEl.innerHTML = html; this.wmHeroCardEl.setAttribute('aria-label', '当前行者：' + (hero.name || '玄猿')); }
  };

  WorldMap.prototype._stateWord = function (state) {
    return state.key === 'done' ? '已通关' : state.key === 'unlocked' ? '已解锁' : '未解锁';
  };

  WorldMap.prototype._renderNodes = function () {
    var dhtml = '', mhtml = '';
    for (var i = 0; i < WORLD_CHAPTERS.length; i++) {
      var ch = WORLD_CHAPTERS[i], st = this.states[ch.id];
      var word = this._stateWord(st);
      var aria = ch.kicker + '，' + ch.name + '，' + word + '，点按查看' + (st.locked ? '封存旧志' : '章节旧志');
      dhtml += '<button type="button" class="world-node is-' + st.key + (ch.tagLeft ? ' tag-left' : '') + (ch.tagUnder ? ' tag-under' : '') + '" data-world-chapter="' + ch.id + '" style="left:' + (ch.x - 42) + 'px;top:' + (ch.y - 42) + 'px" aria-label="' + esc(aria) + '">' +
        '<span class="world-node-halo" aria-hidden="true"></span>' +
        '<span class="world-seal">' + SEAL_ORNAMENT + '<span class="world-numeral">' + esc(ch.numeral) + '</span><span class="world-badge">' + esc(st.badge) + '</span></span>' +
        '<span class="world-tag"><span class="world-tag-kicker">' + esc(ch.kicker) + '</span><span class="world-tag-name">' + esc(ch.name) + '</span></span></button>';
      var mword = st.key === 'done' ? '已通关' : st.key === 'unlocked' ? '已解锁' : '未解锁';
      mhtml += '<button type="button" class="wm-card is-' + st.key + (ch.name.length >= 5 ? ' is-long' : '') + '" data-world-chapter="' + ch.id + '" aria-label="' + esc(aria) + '">' +
        '<span class="wm-card-seal" aria-hidden="true">' + esc(ch.numeral) + '</span>' +
        '<span class="wm-card-copy"><strong>' + esc(ch.name) + '</strong><small>' + esc(ch.kicker) + '</small></span>' +
        '<span class="wm-card-state"><b>' + esc(st.badge) + '</b><em>' + mword + '</em></span></button>';
    }
    this.nodesEl.innerHTML = dhtml;
    this.listEl.innerHTML = mhtml;
    this._markSelection();
  };

  WorldMap.prototype._markSelection = function () {
    var all = this.root.querySelectorAll('[data-world-chapter]');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-selected', all[i].getAttribute('data-world-chapter') === this.currentId);
  };

  WorldMap.prototype._renderProgress = function () {
    var count = 0, pips = '';
    for (var i = 0; i < WORLD_CHAPTERS.length; i++) {
      var st = this.states[WORLD_CHAPTERS[i].id];
      if (!st.locked) count++;
      pips += '<i class="' + (st.key === 'done' ? 'is-done' : st.key === 'unlocked' ? 'is-on' : '') + '"></i>';
    }
    this.pipsEl.innerHTML = pips;
    this.progressEl.innerHTML = '已启 <b>' + count + '</b> / 6 章';
    if (this.wmProgressEl) this.wmProgressEl.textContent = '已启 ' + count + ' / 6';
  };

  WorldMap.prototype._panelHTML = function (ch, st) {
    var g = '';
    if (st.locked) {
      g = intelArticle('史', '旧志', { note: '？ ？ ？ ？', copy: '此页被印封存，只余一页残言。' }, true) +
        intelArticle('地', '地貌', { note: '？ ？ ？', copy: '山河隐在雾后，待问心人亲启。' }, true) +
        intelArticle('人', '人物', { note: '？？？ · ？？？', copy: '旧识与守关者，尚不可见。' }, true);
    } else {
      g = intelArticle('史', '旧志', ch.history, false) +
        intelArticle('地', '地貌', ch.terrain, false) +
        intelArticle('人', '人物', ch.figures, false);
    }
    var row = '';
    if (st.locked) {
      row = '<span class="world-stages-label">解锁条件</span><span class="world-lock-hint"><span aria-hidden="true">◇</span><span>' + esc(st.lockHint) + '</span></span>';
    } else {
      row = '<span class="world-stages-label">试炼之路</span>';
      for (var i = 0; i < st.stages.length; i++) {
        var s = st.stages[i];
        if (i) row += '<span class="world-stage-arrow" aria-hidden="true">→</span>';
        var recText = s.record ? this._recordText(s.record) : '';
        var chipAttrs = s.playable ? ' data-world-stage="' + esc(s.id) + '" aria-label="进入 ' + esc(s.id + ' ' + s.name) + '"' : ' disabled aria-disabled="true"';
        row += '<button type="button" class="world-stage-chip ' + s.cls + '"' + chipAttrs + '><b>' + esc(s.id) + '</b>' + esc(s.name) + '<i>' + esc(s.label) + '</i>' +
          (recText ? '<span class="world-stage-record">' + esc(recText) + '</span>' : '') + '</button>';
      }
    }
    var primary = '<button class="world-primary-btn' + (st.playable ? '' : ' is-disabled') + '" type="button" data-world-primary' +
      (st.playable ? ' data-world-enter data-world-stage="' + esc(st.primaryStageId) + '"' : ' disabled aria-disabled="true"') + '><span>' + esc(st.primaryText) +
      '</span><span class="world-cta-arrow" aria-hidden="true">' + st.arrow + '</span></button>';
    return '<span class="world-scroll-pole world-scroll-pole-left" aria-hidden="true"></span><span class="world-scroll-pole world-scroll-pole-right" aria-hidden="true"></span>' +
      '<span class="world-scroll-clasp" aria-hidden="true"></span>' +
      '<button class="world-dossier-close" type="button" data-world-close aria-label="关闭章节旧志">×</button>' +
      '<div class="world-dossier-inner">' +
      '<div class="world-dossier-lead"><p class="world-dossier-kicker">' + esc(ch.kicker) + '</p><h3 class="world-dossier-title' + (ch.name.length >= 5 ? ' is-long' : '') + '">' + esc(ch.name) + '</h3>' +
      '<span class="world-dossier-orn" aria-hidden="true"></span>' +
      '<div class="world-state-line"><span class="world-state-seal' + (st.locked ? ' is-locked' : '') + '">' + esc(st.statusLabel) + '</span><span>' + esc(st.stateCopy) + '</span></div>' +
      '<p class="world-dossier-quote">“' + esc(ch.quote) + '”</p><span class="world-dossier-watermark" aria-hidden="true">' + esc(ch.numeral) + '</span></div>' +
      '<div class="world-dossier-main"><div class="world-intel-grid' + (st.locked ? ' is-masked' : '') + '">' + g + '</div>' +
      '<div class="world-stages-row">' + row + '</div></div>' +
      '<div class="world-dossier-cta"><span class="world-cta-rune" aria-hidden="true">' + esc(st.rune) + '</span>' + primary +
      '<p class="world-cta-note">' + esc(st.primaryNote) + '</p></div></div>';
  };

  WorldMap.prototype.openChapter = function (id, trigger, quiet) {
    var ch = Z.worldChapter(id), st = this.states[id];
    if (!ch || !st) return;
    this.currentId = id;
    if (trigger) this.lastTrigger = trigger;
    this._markSelection();
    var html = this._panelHTML(ch, st);
    this.dossier.innerHTML = html;
    this.dossier.hidden = false;
    this.dossier.classList.add('is-open');
    this.dossier.setAttribute('aria-hidden', 'false');
    this.dossier.setAttribute('data-chapter', id);
    this.dossier.style.setProperty('--anchor-x', ch.x + 'px');
    this.sheet.innerHTML = html;
    this.sheet.hidden = false;
    this.sheet.classList.add('is-open');
    this.sheet.setAttribute('aria-hidden', 'false');
    this.sheet.setAttribute('data-chapter', id);
    this.map.dataset.panel = 'open';
    if (!quiet) {
      var scope = this._usesSheet() ? this.sheet : this.dossier;
      var target = scope.querySelector('[data-world-enter]:not([disabled])') || scope.querySelector('[data-world-primary]:not([disabled])') || scope.querySelector('[data-world-close]');
      if (target && target.focus) { try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); } }
    }
  };

  WorldMap.prototype.closePanel = function (restoreFocus) {
    var trigger = this.lastTrigger;
    this.currentId = null;
    this.dossier.classList.remove('is-open');
    this.dossier.hidden = true;
    this.dossier.setAttribute('aria-hidden', 'true');
    this.dossier.innerHTML = '';
    this.sheet.classList.remove('is-open');
    this.sheet.hidden = true;
    this.sheet.setAttribute('aria-hidden', 'true');
    this.sheet.innerHTML = '';
    this.map.dataset.panel = 'closed';
    this._markSelection();
    if (restoreFocus !== false && trigger && document.contains(trigger) && trigger.focus) {
      try { trigger.focus({ preventScroll: true }); } catch (err) { trigger.focus(); }
    }
  };

  WorldMap.prototype.focusDefault = function () {
    var scope = this._isMobilePortrait() ? this.listEl : this.nodesEl;
    var chapterId = 'prologue';
    var stage = this.resumeStageId && Z.STAGE_BY_ID ? Z.STAGE_BY_ID[this.resumeStageId] : null;
    if (stage && stage.chapterId) chapterId = stage.chapterId;
    var target = scope ? (scope.querySelector('[data-world-chapter="' + chapterId + '"]') || scope.querySelector('[data-world-chapter="prologue"]') || scope.querySelector('[data-world-chapter]')) : null;
    if (target && target.focus) { try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); } }
  };

  Z.WorldMap = WorldMap;
})();
