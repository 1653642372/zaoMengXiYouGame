/* 造梦西游 V1.0 — 内容注册表与分阶段校验（DATA-01） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z) throw new Error('content/registry.js 必须在 js/core.js 之后加载。');

  /* 最终 V1.0 的 id 表（data-schema 1.1 / 3 / 4）。M2 只搬序章时，这些是覆盖度目标，不是立即失败条件。 */
  var TARGET = {
    heroes: ['xuanyuan', 'wukong', 'bailong'],
    chapters: ['prologue', 'huaguoshan', 'xianyue', 'tianting', 'lingshan', 'yuxugong'],
    enemies: [
      'scout', 'archer', 'brute', 'chiyan',
      'shijiahou', 'lingtaojing', 'juling',
      'sanxing_daotong', 'guanxing_linghe', 'zhendong_shishi', 'nezha',
      'nantian_bing', 'yujian_xianguan', 'jinjia_tianjiang', 'wanglingguan',
      'hufa_shami', 'jinchiniao', 'fuhu_luohan', 'xianglong',
      'yuxu_daotong', 'baihe_tongzi', 'zhengong_qilin', 'guangchengzi'
    ],
    bosses: ['chiyan', 'juling', 'nezha', 'wanglingguan', 'xianglong', 'guangchengzi'],
    stages: ['0-1'],
    stageChapter: { '0-1': 'prologue' }
  };
  TARGET.themes = TARGET.chapters.slice();
  for (var c = 1; c < TARGET.chapters.length; c++) {
    var chapterId = TARGET.chapters[c];
    var stageCount = c === 1 ? 2 : 3;
    for (var s = 1; s <= stageCount; s++) {
      var stageId = c + '-' + s;
      TARGET.stages.push(stageId);
      TARGET.stageChapter[stageId] = chapterId;
    }
  }

  var C = Z.CONTENT = {
    heroes: {}, chapters: {}, enemyDefs: {}, themes: {}, dialogues: {},
    enemyClasses: {}, enemyArt: {}, bossArt: {}, heroArt: {}, heroHooks: {}
  };
  var raw = { heroes: [], chapters: [], enemyDefs: [], themes: [], dialogues: [] };
  var regErrors = [];

  Z.HEROES = C.heroes;
  Z.CHAPTERS = [];
  Z.CHAPTER_BY_ID = C.chapters;
  Z.STAGES = [];
  Z.STAGE_BY_ID = {};
  Z.ENEMY_DEFS = C.enemyDefs;
  Z.THEMES = C.themes;
  Z.DIALOGUES = C.dialogues;
  Z.DIALOGUE_BY_STAGE = {};
  Z.ENEMY_CLASSES = C.enemyClasses;
  Z.ENEMY_ART = C.enemyArt;
  Z.BOSS_ART = C.bossArt;
  Z.HERO_ART = C.heroArt;
  Z.HERO_HOOKS = C.heroHooks;
  Z.CONTENT_TARGETS = TARGET;

  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function isStr(v) { return typeof v === 'string' && v.replace(/\s/g, '').length > 0; }
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function isInt(v) { return isNum(v) && Math.floor(v) === v; }
  function errAt(errors, path, msg) { errors.push(path + '：' + msg); }
  function clearObj(o) { for (var k in o) if (hasOwn(o, k)) delete o[k]; }
  function unique(arr) {
    var seen = {}, out = [];
    for (var i = 0; i < arr.length; i++) if (!hasOwn(seen, arr[i])) { seen[arr[i]] = true; out.push(arr[i]); }
    return out;
  }

  /* 派生索引：每次注册/重置/校验时重建（3 英雄/15 关规模，成本可忽略）。 */
  function rebuild() {
    clearObj(C.heroes); clearObj(C.chapters); clearObj(C.enemyDefs); clearObj(C.themes); clearObj(C.dialogues);
    var i, k, id, def;
    for (i = 0; i < raw.heroes.length; i++) { def = raw.heroes[i]; if (isObj(def) && isStr(def.id)) C.heroes[def.id] = def; }
    for (i = 0; i < raw.enemyDefs.length; i++) { def = raw.enemyDefs[i]; if (isObj(def) && isStr(def.id)) C.enemyDefs[def.id] = def; }
    for (i = 0; i < raw.themes.length; i++) { def = raw.themes[i]; if (isObj(def) && isStr(def.id)) C.themes[def.id] = def; }
    for (i = 0; i < raw.chapters.length; i++) { def = raw.chapters[i]; if (isObj(def) && isStr(def.id)) C.chapters[def.id] = def; }

    Z.CHAPTERS = raw.chapters.slice().sort(function (a, b) {
      var ao = a && isNum(a.order) ? a.order : 9999, bo = b && isNum(b.order) ? b.order : 9999;
      return ao === bo ? 0 : ao - bo;
    });
    Z.STAGES = [];
    for (i = 0; i < Z.CHAPTERS.length; i++) {
      var ch = Z.CHAPTERS[i];
      if (!ch || !Array.isArray(ch.stages)) continue;
      for (k = 0; k < ch.stages.length; k++) if (ch.stages[k]) Z.STAGES.push(ch.stages[k]);
    }
    Z.STAGE_BY_ID = {};
    for (i = 0; i < Z.STAGES.length; i++) {
      var st = Z.STAGES[i];
      if (st && isStr(st.id) && !hasOwn(Z.STAGE_BY_ID, st.id)) Z.STAGE_BY_ID[st.id] = st;
    }
    Z.DIALOGUE_BY_STAGE = {};
    for (i = 0; i < raw.dialogues.length; i++) {
      var dlg = raw.dialogues[i];
      if (isObj(dlg) && isStr(dlg.id)) C.dialogues[dlg.id] = dlg;
      if (isObj(dlg) && isStr(dlg.stageId) && !hasOwn(Z.DIALOGUE_BY_STAGE, dlg.stageId)) Z.DIALOGUE_BY_STAGE[dlg.stageId] = dlg;
    }
  }

  function registerList(kind, def) { raw[kind].push(def); rebuild(); }
  Z.registerHero = function (def) { registerList('heroes', def); };
  Z.registerEnemyType = function (def) { registerList('enemyDefs', def); };
  Z.registerChapter = function (def) { registerList('chapters', def); };
  Z.registerTheme = function (def) { registerList('themes', def); };
  Z.registerDialogue = function (def) { registerList('dialogues', def); };

  function registerMap(mapName, id, value, valueCheck) {
    if (!isStr(id)) { regErrors.push(mapName + '：注册时必须提供非空字符串 id'); return; }
    if (hasOwn(C[mapName], id)) regErrors.push(mapName + '.' + id + '：重复注册');
    if (!valueCheck(value)) regErrors.push(mapName + '.' + id + '：注册值类型无效');
    C[mapName][id] = value;
  }
  Z.registerEnemyClass = function (id, Ctor) { registerMap('enemyClasses', id, Ctor, function (v) { return typeof v === 'function'; }); };
  Z.registerEnemyArt = function (id, artFns) { registerMap('enemyArt', id, artFns, function (v) { return v && (typeof v === 'object' || typeof v === 'function'); }); };
  Z.registerBossArt = function (id, artFns) { registerMap('bossArt', id, artFns, function (v) { return v && (typeof v === 'object' || typeof v === 'function'); }); };
  Z.registerHeroArt = function (id, artFns) { registerMap('heroArt', id, artFns, function (v) { return v && (typeof v === 'object' || typeof v === 'function'); }); };
  Z.registerHeroHooks = function (id, hooks) { registerMap('heroHooks', id, hooks, function (v) { return v && (typeof v === 'object' || typeof v === 'function'); }); };

  Z.resetContent = function () {
    raw.heroes = []; raw.chapters = []; raw.enemyDefs = []; raw.themes = []; raw.dialogues = [];
    regErrors = [];
    clearObj(C.enemyClasses); clearObj(C.enemyArt); clearObj(C.bossArt); clearObj(C.heroArt); clearObj(C.heroHooks);
    rebuild();
  };

  function validateAttack(a, base, isSkill, errors) {
    if (!isObj(a)) { errAt(errors, base, '必须是 AttackDef 对象'); return; }
    if (!isStr(a.name)) errAt(errors, base + '.name', '必须是非空字符串');
    if (!isNum(a.duration) || a.duration <= 0) errAt(errors, base + '.duration', '必须 >0');
    if (!isNum(a.cancelAt) || a.cancelAt < 0 || (isNum(a.duration) && a.cancelAt > a.duration)) errAt(errors, base + '.cancelAt', '必须在 0..duration');
    if (!isNum(a.hitStart) || a.hitStart < 0) errAt(errors, base + '.hitStart', '必须 ≥0');
    if (!isNum(a.hitEnd) || a.hitEnd <= (isNum(a.hitStart) ? a.hitStart : -1) || (isNum(a.duration) && a.hitEnd > a.duration)) errAt(errors, base + '.hitEnd', '必须 >hitStart 且 ≤duration');
    if (!isInt(a.damage) || a.damage <= 0) errAt(errors, base + '.damage', '必须是 >0 的整数');
    if (!isNum(a.poise) || a.poise < 0) errAt(errors, base + '.poise', '必须 ≥0');
    if (!isNum(a.reach) || a.reach <= 0) errAt(errors, base + '.reach', '必须 >0');
    if (!isNum(a.back) || a.back < 0) errAt(errors, base + '.back', '必须 ≥0');
    if (!isNum(a.height) || a.height <= 0) errAt(errors, base + '.height', '必须 >0');
    if (!isNum(a.knockX) || a.knockX < 0) errAt(errors, base + '.knockX', '必须 ≥0');
    if (!isNum(a.lift) || a.lift < 0) errAt(errors, base + '.lift', '必须 ≥0');
    if (!isNum(a.hitstop) || a.hitstop < 0) errAt(errors, base + '.hitstop', '必须 ≥0');
    if (typeof a.heavy !== 'boolean') errAt(errors, base + '.heavy', '必须是 boolean');
    if (!isNum(a.lunge)) errAt(errors, base + '.lunge', '必须是 number');
    if (!isStr(a.slash)) errAt(errors, base + '.slash', '必须是非空字符串');
    if (isSkill) {
      if (!isNum(a.cost) || a.cost < 0) errAt(errors, base + '.cost', '必须 ≥0');
      if (!isNum(a.cooldown) || a.cooldown < 0) errAt(errors, base + '.cooldown', '必须 ≥0');
    }
  }

  function validateHero(h, index, full, errors) {
    var base = 'heroes.' + (h && isStr(h.id) ? h.id : '[' + index + ']');
    if (!isObj(h)) { errAt(errors, base, '英雄定义必须是对象'); return; }
    if (!isStr(h.id)) errAt(errors, base + '.id', '必须是非空字符串');
    else if (TARGET.heroes.indexOf(h.id) === -1) errAt(errors, base + '.id', '未知英雄 id');
    if (!isStr(h.name)) errAt(errors, base + '.name', '必须是非空字符串');
    if (!isStr(h.title)) errAt(errors, base + '.title', '必须是非空字符串');
    if (!isStr(h.role)) errAt(errors, base + '.role', '必须是非空字符串');
    if (!isInt(h.difficulty) || h.difficulty < 1 || h.difficulty > 5) errAt(errors, base + '.difficulty', '必须是 1..5 的整数');
    if (!isObj(h.stats)) errAt(errors, base + '.stats', '必须是对象');
    else {
      var st = h.stats;
      if (!isNum(st.maxHp) || st.maxHp <= 0) errAt(errors, base + '.stats.maxHp', '必须 >0');
      if (!isNum(st.maxMp) || st.maxMp <= 0) errAt(errors, base + '.stats.maxMp', '必须 >0');
      if (!isNum(st.mpStart) || st.mpStart < 0 || (isNum(st.maxMp) && st.mpStart > st.maxMp)) errAt(errors, base + '.stats.mpStart', '必须在 0..maxMp');
      if (!isNum(st.mpRegen) || st.mpRegen < 0) errAt(errors, base + '.stats.mpRegen', '必须 ≥0');
      if (!isNum(st.speed) || st.speed <= 0) errAt(errors, base + '.stats.speed', '必须 >0');
      if (!isNum(st.jumpVel) || st.jumpVel >= 0) errAt(errors, base + '.stats.jumpVel', '必须 <0');
    }
    if (!Array.isArray(h.attacks) || h.attacks.length !== 4) errAt(errors, base + '.attacks', '必须是 4 段 AttackDef');
    else for (var i = 0; i < h.attacks.length; i++) validateAttack(h.attacks[i], base + '.attacks[' + i + ']', false, errors);
    validateAttack(h.skill, base + '.skill', true, errors);
    if (!isObj(h.dodge)) errAt(errors, base + '.dodge', '必须是对象');
    else {
      var d = h.dodge;
      if (!isStr(d.name)) errAt(errors, base + '.dodge.name', '必须是非空字符串');
      if (!isNum(d.duration) || d.duration <= 0) errAt(errors, base + '.dodge.duration', '必须 >0');
      if (!isNum(d.invulnEnd) || d.invulnEnd < 0 || (isNum(d.duration) && d.invulnEnd >= d.duration)) errAt(errors, base + '.dodge.invulnEnd', '必须 0≤invulnEnd<duration');
      if (!isNum(d.cooldown) || d.cooldown < 0) errAt(errors, base + '.dodge.cooldown', '必须 ≥0');
      if (!isNum(d.speed) || d.speed <= 0) errAt(errors, base + '.dodge.speed', '必须 >0');
    }
    if (!isObj(h.passive)) errAt(errors, base + '.passive', '必须是 {id,name,text} 对象');
    else {
      if (!isStr(h.passive.id)) errAt(errors, base + '.passive.id', '必须是非空字符串');
      if (!isStr(h.passive.name)) errAt(errors, base + '.passive.name', '必须是非空字符串');
      if (!isStr(h.passive.text)) errAt(errors, base + '.passive.text', '必须是非空字符串');
    }
    if (full && !C.heroArt[h.id]) errAt(errors, 'heroArt.' + (isStr(h.id) ? h.id : '?'), '完整模式需要已注册英雄美术');
  }

  function validateEnemyDef(d, index, errors) {
    var base = 'enemyDefs.' + (d && isStr(d.id) ? d.id : '[' + index + ']');
    if (!isObj(d)) { errAt(errors, base, '敌人定义必须是对象'); return; }
    if (!isStr(d.id)) errAt(errors, base + '.id', '必须是非空字符串');
    else if (TARGET.enemies.indexOf(d.id) === -1) errAt(errors, base + '.id', '未知敌人 id');
    if (!isStr(d.name)) errAt(errors, base + '.name', '必须是非空字符串');
    if (!isNum(d.hp) || d.hp <= 0) errAt(errors, base + '.hp', '必须 >0');
    if (!isNum(d.attack) || d.attack < 0) errAt(errors, base + '.attack', '必须 ≥0');
    if (!isNum(d.defense) || d.defense < 0) errAt(errors, base + '.defense', '必须 ≥0');
    if (!isNum(d.speed) || d.speed <= 0) errAt(errors, base + '.speed', '必须 >0');
    if (!isNum(d.w) || d.w <= 0) errAt(errors, base + '.w', '必须 >0');
    if (!isNum(d.h) || d.h <= 0) errAt(errors, base + '.h', '必须 >0');
    if (!isNum(d.poiseMax) || d.poiseMax < 0) errAt(errors, base + '.poiseMax', '必须 ≥0');
    if (typeof d.armor !== 'boolean') errAt(errors, base + '.armor', '必须是 boolean');
    if (typeof d.elite !== 'boolean') errAt(errors, base + '.elite', '必须是 boolean');
    if (typeof d.boss !== 'boolean') errAt(errors, base + '.boss', '必须是 boolean');
    if (!isNum(d.dropChance) || d.dropChance < 0 || d.dropChance > 1) errAt(errors, base + '.dropChance', '必须在 0..1');
    if (!isNum(d.idleMin) || !isNum(d.idleMax) || d.idleMin < 0 || d.idleMax < d.idleMin) errAt(errors, base + '.idleMin/idleMax', '必须 0≤idleMin≤idleMax');
    if (!isNum(d.removalTime) || d.removalTime < 0) errAt(errors, base + '.removalTime', '必须 ≥0');
    if (!isNum(d.deathDuration) || d.deathDuration < 0) errAt(errors, base + '.deathDuration', '必须 ≥0');
    if (!isStr(d.classId)) errAt(errors, base + '.classId', '必须是非空字符串');
    else if (typeof C.enemyClasses[d.classId] !== 'function') errAt(errors, base + '.classId', '未注册行为类 "' + d.classId + '"');
    if (!isStr(d.artId)) errAt(errors, base + '.artId', '必须是非空字符串');
    else {
      var artMap = d.boss ? C.bossArt : C.enemyArt;
      if (!artMap[d.artId]) errAt(errors, base + '.artId', '未注册美术 "' + d.artId + '"');
    }
    if (d.boss) {
      if (!d.armor) errAt(errors, base + '.armor', 'Boss 必须 armor:true');
      if (!(isNum(d.poiseMax) && d.poiseMax > 0)) errAt(errors, base + '.poiseMax', 'Boss 必须 >0');
      if (!Array.isArray(d.phaseThresholds) || d.phaseThresholds.length === 0) errAt(errors, base + '.phaseThresholds', 'Boss 必须提供至少一个阶段阈值');
      else {
        var prev = 1;
        for (var i = 0; i < d.phaseThresholds.length; i++) {
          var v = d.phaseThresholds[i];
          if (!isNum(v) || v <= 0 || v >= 1) errAt(errors, base + '.phaseThresholds[' + i + ']', '必须在 0..1 之间');
          else if (v >= prev) errAt(errors, base + '.phaseThresholds[' + i + ']', '必须严格递减');
          if (isNum(v)) prev = v;
        }
      }
      if (!Array.isArray(d.phaseNames) || (Array.isArray(d.phaseThresholds) && d.phaseNames.length !== d.phaseThresholds.length + 1)) errAt(errors, base + '.phaseNames', '长度必须 = phaseThresholds.length+1');
      else for (var p = 0; p < d.phaseNames.length; p++) if (!isStr(d.phaseNames[p])) errAt(errors, base + '.phaseNames[' + p + ']', '必须是非空字符串');
    } else if (d.elite) {
      if (!d.armor) errAt(errors, base + '.armor', '精英必须 armor:true');
      if (!(isNum(d.poiseMax) && d.poiseMax > 0)) errAt(errors, base + '.poiseMax', '精英必须 >0');
    } else if (isNum(d.poiseMax) && d.poiseMax !== 0) {
      errAt(errors, base + '.poiseMax', '普通小怪 poiseMax 必须为 0');
    }
  }

  function validateTheme(t, index, errors) {
    var base = 'themes.' + (t && isStr(t.id) ? t.id : '[' + index + ']');
    if (!isObj(t)) { errAt(errors, base, '主题定义必须是对象'); return; }
    if (!isStr(t.id)) errAt(errors, base + '.id', '必须是非空字符串');
    else if (TARGET.themes.indexOf(t.id) === -1) errAt(errors, base + '.id', '未知主题 id');
    if (!isObj(t.palette)) errAt(errors, base + '.palette', '必须是对象');
  }

  function validateBanner(b, base, errors) {
    if (b === undefined) return;
    if (!isObj(b)) { errAt(errors, base, '必须是对象'); return; }
    if (!isStr(b.title)) errAt(errors, base + '.title', '必须是非空字符串');
    if (!isStr(b.sub)) errAt(errors, base + '.sub', '必须是非空字符串');
    if (b.style !== undefined && ['gold', 'jade', 'danger'].indexOf(b.style) === -1) errAt(errors, base + '.style', '必须是 gold/jade/danger');
    if (b.duration !== undefined && (!isNum(b.duration) || b.duration <= 0)) errAt(errors, base + '.duration', '必须 >0');
  }

  function validateStage(st, ch, index, full, errors, seenStage) {
    var base = 'stages.' + (st && isStr(st.id) ? st.id : (ch.id + '.stages[' + index + ']'));
    if (!isObj(st)) { errAt(errors, base, '关卡定义必须是对象'); return; }
    if (!isStr(st.id)) errAt(errors, base + '.id', '必须是非空字符串');
    else {
      if (TARGET.stages.indexOf(st.id) === -1) errAt(errors, base + '.id', '未知关卡 id');
      if (TARGET.stageChapter[st.id] && TARGET.stageChapter[st.id] !== ch.id) errAt(errors, base + '.chapterId', '与 id 对应的章节不一致（应为 ' + TARGET.stageChapter[st.id] + '）');
      if (hasOwn(seenStage, st.id)) errAt(errors, base, '重复的 stage id');
      seenStage[st.id] = true;
    }
    if (st.chapterId !== ch.id) errAt(errors, base + '.chapterId', '必须等于父章 id "' + ch.id + '"');
    if (st.index !== index + 1) errAt(errors, base + '.index', '必须等于章节内数组顺序 ' + (index + 1));
    if (!isStr(st.name)) errAt(errors, base + '.name', '必须是非空字符串');
    if (['trial', 'mob', 'elite', 'boss'].indexOf(st.kind) === -1) errAt(errors, base + '.kind', '必须是 trial/mob/elite/boss');
    if (!isNum(st.parTime) || st.parTime <= 0) errAt(errors, base + '.parTime', '必须 >0');
    if (st.id === '0-1' && st.kind !== 'trial') errAt(errors, base + '.kind', '0-1 必须是 trial');
    if (st.kind === 'trial' && st.id !== '0-1') errAt(errors, base + '.kind', 'trial 只能用于序章 0-1');
    if (!Array.isArray(st.waves) || st.waves.length === 0) errAt(errors, base + '.waves', '必须是非空数组');
    else {
      var expectedWaves = st.kind === 'boss' ? 1 : 3;
      if (['trial', 'mob', 'elite', 'boss'].indexOf(st.kind) !== -1 && st.waves.length !== expectedWaves) errAt(errors, base + '.waves', st.kind + ' 应为 ' + expectedWaves + ' 波，实际 ' + st.waves.length);
      for (var w = 0; w < st.waves.length; w++) {
        var wave = st.waves[w];
        if (!isObj(wave)) { errAt(errors, base + '.waves[' + w + ']', '必须是对象'); continue; }
        if (!Array.isArray(wave.enemies) || wave.enemies.length === 0) errAt(errors, base + '.waves[' + w + '].enemies', '必须是非空数组');
        else for (var e = 0; e < wave.enemies.length; e++) {
          var en = wave.enemies[e];
          if (!isObj(en)) { errAt(errors, base + '.waves[' + w + '].enemies[' + e + ']', '必须是对象'); continue; }
          if (!isStr(en.type)) errAt(errors, base + '.waves[' + w + '].enemies[' + e + '].type', '必须是非空字符串');
          else if (!C.enemyDefs[en.type]) errAt(errors, base + '.waves[' + w + '].enemies[' + e + '].type', '未注册的敌人类型 "' + en.type + '"');
          if (!isNum(en.x)) errAt(errors, base + '.waves[' + w + '].enemies[' + e + '].x', '必须是 number');
        }
        if (wave.clearHeal !== undefined) {
          if (!isObj(wave.clearHeal)) errAt(errors, base + '.waves[' + w + '].clearHeal', '必须是对象');
          else {
            if (!isNum(wave.clearHeal.hp) || wave.clearHeal.hp < 0) errAt(errors, base + '.waves[' + w + '].clearHeal.hp', '必须 ≥0');
            if (!isNum(wave.clearHeal.mp) || wave.clearHeal.mp < 0) errAt(errors, base + '.waves[' + w + '].clearHeal.mp', '必须 ≥0');
          }
        }
        validateBanner(wave.banner, base + '.waves[' + w + '].banner', errors);
        validateBanner(wave.clearBanner, base + '.waves[' + w + '].clearBanner', errors);
      }
    }
  }

  function validateChapter(ch, index, full, errors, seenStage) {
    var base = 'chapters.' + (ch && isStr(ch.id) ? ch.id : '[' + index + ']');
    if (!isObj(ch)) { errAt(errors, base, '章节定义必须是对象'); return; }
    if (!isStr(ch.id)) errAt(errors, base + '.id', '必须是非空字符串');
    else if (TARGET.chapters.indexOf(ch.id) === -1) errAt(errors, base + '.id', '未知章节 id');
    if (!isStr(ch.name)) errAt(errors, base + '.name', '必须是非空字符串');
    if (!isStr(ch.subtitle)) errAt(errors, base + '.subtitle', '必须是非空字符串');
    if (!isInt(ch.order) || ch.order < 0) errAt(errors, base + '.order', '必须是 ≥0 的整数');
    if (!isStr(ch.themeId)) errAt(errors, base + '.themeId', '必须是非空字符串');
    else if (!C.themes[ch.themeId]) errAt(errors, base + '.themeId', '未注册主题 "' + ch.themeId + '"');
    if (!Array.isArray(ch.stages) || ch.stages.length === 0) errAt(errors, base + '.stages', '必须是非空数组');
    else for (var i = 0; i < ch.stages.length; i++) validateStage(ch.stages[i], ch, i, full, errors, seenStage);
  }

  /* STORY-01：关卡内多轮剧情对话（见 data-schema 3.2）。 */
  var DIALOGUE_SHOTS = { opening: 1, calm: 1, hero: 1, elder: 1, omen: 1, settle: 1, ending: 1, chapter: 1 };
  var DIALOGUE_MOODS = { calm: 1, omen: 1, ending: 1 };
  var DIALOGUE_FXS = { wind: 1, shadows: 1, 'elder-leave': 1, 'mountain-reveal': 1, mist: 1, none: 1 };
  var DIALOGUE_SIDES = { left: 1, right: 1, none: 1 };

  function validateDialogueBeat(b, base, d, errors) {
    if (!isObj(b)) { errAt(errors, base, '必须是对话节拍对象'); return; }
    var kind = b.kind === undefined ? 'line' : b.kind;
    if (kind === 'line') {
      if (!isStr(b.speaker)) errAt(errors, base + '.speaker', '必须是非空字符串');
      else if (!isObj(d.speakers) || !hasOwn(d.speakers, b.speaker)) errAt(errors, base + '.speaker', '未在 speakers 中定义 "' + b.speaker + '"');
      if (!isStr(b.text)) errAt(errors, base + '.text', '必须是非空字符串');
    } else if (kind === 'scene') {
      if (!isStr(b.act)) errAt(errors, base + '.act', '必须是非空字符串');
      if (!isStr(b.text)) errAt(errors, base + '.text', '必须是非空字符串');
    } else if (kind === 'chapter') {
      if (!isStr(b.kicker)) errAt(errors, base + '.kicker', '必须是非空字符串');
      if (!isStr(b.title)) errAt(errors, base + '.title', '必须是非空字符串');
      if (!isStr(b.text)) errAt(errors, base + '.text', '必须是非空字符串');
    } else errAt(errors, base + '.kind', '必须是 line/scene/chapter');
    if (b.shot !== undefined && !hasOwn(DIALOGUE_SHOTS, b.shot)) errAt(errors, base + '.shot', '未知镜头预设 "' + b.shot + '"');
    if (b.mood !== undefined && !hasOwn(DIALOGUE_MOODS, b.mood)) errAt(errors, base + '.mood', '未知氛围 "' + b.mood + '"');
    if (b.fx !== undefined && !hasOwn(DIALOGUE_FXS, b.fx)) errAt(errors, base + '.fx', '未知演出提示 "' + b.fx + '"');
  }

  function validateDialogue(d, index, errors, seenStage) {
    var base = 'dialogues.' + (d && isStr(d.id) ? d.id : '[' + index + ']');
    if (!isObj(d)) { errAt(errors, base, '必须是 DialogueDef 对象'); return; }
    if (!isStr(d.id)) errAt(errors, base + '.id', '必须是非空字符串');
    if (!isStr(d.title)) errAt(errors, base + '.title', '必须是非空字符串');
    if (!isStr(d.stageId)) errAt(errors, base + '.stageId', '必须是非空字符串');
    else {
      if (!hasOwn(Z.STAGE_BY_ID, d.stageId)) errAt(errors, base + '.stageId', '未注册关卡 "' + d.stageId + '"');
      if (hasOwn(seenStage, d.stageId)) errAt(errors, base + '.stageId', '同一关卡只能绑定一段剧情，重复 stageId "' + d.stageId + '"');
      seenStage[d.stageId] = true;
    }
    if (!isObj(d.speakers)) errAt(errors, base + '.speakers', '必须是对象');
    else {
      var speakers = 0;
      for (var sid in d.speakers) if (hasOwn(d.speakers, sid)) {
        speakers++;
        var sp = d.speakers[sid], spBase = base + '.speakers.' + sid;
        if (!isStr(sid)) errAt(errors, spBase, '说话人 key 不能为空');
        if (!isObj(sp)) { errAt(errors, spBase, '必须是 {name,seal,side} 对象'); continue; }
        if (!isStr(sp.name)) errAt(errors, spBase + '.name', '必须是非空字符串');
        if (!isStr(sp.seal)) errAt(errors, spBase + '.seal', '必须是非空字符串');
        if (!hasOwn(DIALOGUE_SIDES, sp.side)) errAt(errors, spBase + '.side', '必须是 left/right/none');
      }
      if (speakers === 0) errAt(errors, base + '.speakers', '至少定义一位说话人');
    }
    if (!isObj(d.segments)) { errAt(errors, base + '.segments', '必须是 {before?,after?} 对象'); return; }
    var segCount = 0;
    for (var k in d.segments) if (hasOwn(d.segments, k)) {
      if (k !== 'before' && k !== 'after') { errAt(errors, base + '.segments.' + k, '只支持 before/after'); continue; }
      segCount++;
      var seg = d.segments[k], segBase = base + '.segments.' + k;
      if (!isObj(seg)) { errAt(errors, segBase, '必须是 {beats} 对象'); continue; }
      if (!Array.isArray(seg.beats) || seg.beats.length === 0) errAt(errors, segBase + '.beats', '必须是非空数组');
      else for (var i = 0; i < seg.beats.length; i++) validateDialogueBeat(seg.beats[i], segBase + '.beats[' + i + ']', d, errors);
    }
    if (segCount === 0) errAt(errors, base + '.segments', '至少包含 before 或 after 一段');
  }

  function missing(target, map) {
    var out = [];
    for (var i = 0; i < target.length; i++) if (!map[target[i]]) out.push(target[i]);
    return out;
  }

  Z.validateContent = function (options) {
    var full = !!(options && options.full);
    rebuild();
    var errors = regErrors.slice(), warnings = [], seenStage = {}, seenDialogueStage = {}, i;
    function checkDup(kind, list) {
      var seen = {};
      for (var j = 0; j < list.length; j++) {
        var d = list[j], id = d && d.id;
        if (!isStr(id)) continue;
        if (hasOwn(seen, id)) errAt(errors, kind + '.' + id, '重复注册');
        seen[id] = true;
      }
    }
    checkDup('heroes', raw.heroes); checkDup('chapters', raw.chapters); checkDup('enemyDefs', raw.enemyDefs); checkDup('themes', raw.themes); checkDup('dialogues', raw.dialogues);
    for (i = 0; i < raw.heroes.length; i++) validateHero(raw.heroes[i], i, full, errors);
    for (i = 0; i < raw.enemyDefs.length; i++) validateEnemyDef(raw.enemyDefs[i], i, errors);
    for (i = 0; i < raw.themes.length; i++) validateTheme(raw.themes[i], i, errors);
    for (i = 0; i < raw.chapters.length; i++) validateChapter(raw.chapters[i], i, full, errors, seenStage);
    for (i = 0; i < raw.dialogues.length; i++) validateDialogue(raw.dialogues[i], i, errors, seenDialogueStage);

    var orderSeen = {};
    for (i = 0; i < raw.chapters.length; i++) {
      var oc = raw.chapters[i];
      if (!oc || !isInt(oc.order)) continue;
      if (hasOwn(orderSeen, oc.order)) errAt(errors, 'chapters.' + (isStr(oc.id) ? oc.id : i) + '.order', '重复的章节顺序 ' + oc.order);
      orderSeen[oc.order] = true;
    }

    var mh = missing(TARGET.heroes, C.heroes), mc = missing(TARGET.chapters, C.chapters), mt = missing(TARGET.themes, C.themes);
    var ms = missing(TARGET.stages, Z.STAGE_BY_ID), me = missing(TARGET.enemies, C.enemyDefs), mb = missing(TARGET.bosses, C.enemyDefs);
    if (full) {
      if (mh.length) errors.push('heroes：完整模式缺少目标英雄 ' + mh.join('、'));
      if (mc.length) errors.push('chapters：完整模式缺少目标章节 ' + mc.join('、'));
      if (mt.length) errors.push('themes：完整模式缺少目标主题 ' + mt.join('、'));
      if (ms.length) errors.push('stages：完整模式缺少目标关卡 ' + ms.join('、'));
      if (me.length) errors.push('enemyDefs：完整模式缺少目标敌人 ' + me.join('、'));
      if (mb.length) errors.push('enemyDefs：完整模式缺少目标 Boss ' + mb.join('、'));
      for (i = 0; i < TARGET.bosses.length; i++) {
        var bd = C.enemyDefs[TARGET.bosses[i]];
        if (bd && !bd.boss) errAt(errors, 'enemyDefs.' + TARGET.bosses[i] + '.boss', '目标 Boss 必须 boss:true');
      }
      for (i = 0; i < raw.chapters.length; i++) {
        var fc = raw.chapters[i];
        if (!fc || !isStr(fc.id)) continue;
        var targetOrder = TARGET.chapters.indexOf(fc.id);
        if (targetOrder >= 0 && fc.order !== targetOrder) errAt(errors, 'chapters.' + fc.id + '.order', '完整模式应等于 ' + targetOrder);
      }
      if (Z.STAGES.map(function (x) { return x && x.id; }).join(',') !== TARGET.stages.join(',')) errors.push('stages：完整模式关卡链顺序应为 ' + TARGET.stages.join('、'));
      if (Z.CHAPTERS.map(function (x) { return x && x.id; }).join(',') !== TARGET.chapters.join(',')) errors.push('chapters：完整模式章节顺序应为 ' + TARGET.chapters.join('、'));
    } else {
      if (mh.length) warnings.push('尚未注册英雄：' + mh.join('、'));
      if (mc.length) warnings.push('尚未注册章节：' + mc.join('、'));
      if (mt.length) warnings.push('尚未注册主题：' + mt.join('、'));
      if (ms.length) warnings.push('尚未注册关卡：' + ms.join('、'));
      if (me.length) warnings.push('尚未注册敌人：' + me.join('、'));
    }
    return { ok: errors.length === 0, errors: unique(errors), warnings: unique(warnings) };
  };

  rebuild();
})();
