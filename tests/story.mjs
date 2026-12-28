/* STORY-01：序章关卡内剧情对话（数据/校验、逐字与连续输入、跳过确认、章节解锁、镜头与手机全屏）。 */
import { launchBrowser, openGame, waitForApp, waitState, makeReporter, check, assertNoErrors, sleep, startPrologue, waitDialogue, skipDialogue, enterPrologueBattle } from './helpers.mjs';

const reporter = makeReporter();
let browser;

const BEFORE_TEXTS = [
  '夕阳西下，霞光映照群山。古道蜿蜒，山风拂过林间，远处隐约传来鸟鸣。',
  '日暮西山，霞光铺野。',
  '一条不知通往何处的古道，静静隐于群山之间。',
  '山河依旧，故人何在？',
  '此处倒是清幽，只是不知……前方又是何处？',
  '古道旁，一位白发老人倚坐在石亭之中，手持竹杖，静静望着远山。',
  '年轻人，天色将晚，怎还独自在此处徘徊？',
  '路过此地，不知前方是何处，还望老人家指点一二。',
  '前方啊……乃是花果山。',
  '只是这山中道路曲折，寻常人来了，未必寻得到归途。',
  '老人家说话倒是玄妙，莫非这山中还有什么玄机？',
  '哈哈哈！山中岁月长，听多了风声，自然也就爱说些闲话。',
  '远处林间忽然传来异响，几道黑影掠过树梢，山风骤然变得急促。',
  '什么声音？',
  '唉，近日山中妖气渐盛，连这些小妖也开始不安分了。',
  '不过是些山野精怪，何足为惧？',
  '年轻人，莫要轻敌。有些事情，看似寻常，背后却未必简单。'
];
const AFTER_TEXTS = [
  '主角击退妖物，山谷重新恢复宁静。',
  '好身手！看来老朽没有看走眼。',
  '这些妖物似乎有些古怪，不知老人家可知道缘由？',
  '天有异象，地有异变。山河之间，恐怕已有许多事情悄然改变了。',
  '老人缓缓起身，望向远处云雾缭绕的群山。夕阳余晖之中，花果山的轮廓渐渐显现。',
  '老人家似乎知道些什么？',
  '知道得越多，未必便是好事。',
  '年轻人，若想寻得答案，便沿着这条路走下去吧。',
  '前方既是花果山，那我便去看看。',
  '花果山啊……',
  '那里曾有一位不肯向天地低头的故人。',
  '也不知如今，他是否还记得当初的模样。',
  '故人？老人家认识他？',
  '哈哈哈，去看看吧。山河万里，自有答案。',
  '老人转身离去，身影渐渐隐入薄雾。镜头缓缓拉远，花果山在云海中若隐若现。',
  '一念起，山河动。',
  '一程行，问心始。',
  '自此，踏遍山河的旅程，便从这落霞谷开始。',
  '解锁第一章：花果山'
];
const BEFORE_SPEAKERS = ['scene','narrator','narrator','narrator','hero','scene','elder','hero','elder','elder','hero','elder','scene','hero','elder','hero','elder'];
const AFTER_SPEAKERS = ['scene','elder','hero','elder','scene','hero','elder','elder','hero','elder','elder','elder','hero','elder','scene','narrator','narrator','narrator','chapter'];

async function freshPage(viewport, extra = {}) {
  const opened = await openGame(browser, Object.assign({ width: 1440, height: 900, deviceScaleFactor: 1 }, viewport || {}), { clearStorage: true });
  return Object.assign(opened, extra);
}

async function restartStory(page) {
  await page.evaluate(() => { window.ZMXY_APP.game.enterIntro(); });
  await page.waitForFunction(() => window.ZMXY_APP.ui.current === 'intro');
  await page.click('#btnEnter');
  await waitDialogue(page, 'before');
  await page.evaluate(installGoto);
  await sleep(360);
}

function overlaps(a, b, eps = 0.75) {
  return a.left < b.right - eps && a.right > b.left + eps && a.top < b.bottom - eps && a.bottom > b.top + eps;
}

/* 仅用于测试快速赶到某一句；每一阶段仍调用公开 advance()（等价一次点击/按键）。 */
const installGoto = () => {
  window.__storyGo = function (i, keepTyping) {
    const d = window.ZMXY_APP.ui.dialogue;
    let guard = 0;
    while (d.state().index < i && guard++ < 200) {
      if (d.state().typing) d.advance();
      if (d.state().index < i) d.advance();
    }
    if (!keepTyping && d.state().typing) d.advance();
    return d.state();
  };
};

async function main() {
  browser = await launchBrowser();

  /* ============================================================
     1. 剧本数据、schema 校验、L0 文件无外部资源
     ============================================================ */
  {
    const { page, errors } = await freshPage();
    await reporter.group('序章剧本：原文 36 句完整入档，战前/战后分段、说话人与章节卡正确', async () => {
      const r = await page.evaluate((expected) => {
        const Z = window.ZMXY;
        const def = Z.DIALOGUE_BY_STAGE['0-1'];
        function pick(seg) {
          return def.segments[seg].beats.map(function (b) {
            return { kind: b.kind || 'line', speaker: b.speaker || b.kind || '', text: b.text, shot: b.shot || '', mood: b.mood || '', fx: b.fx || '' };
          });
        }
        const report = Z.validateContent();
        return {
          exists: !!(def && Z.DIALOGUES[def.id] === def && def.id === 'prologue-0-1' && def.stageId === '0-1'),
          api: ['registerDialogue', 'DIALOGUES', 'DIALOGUE_BY_STAGE', 'Dialogue'].every(function (k) { return !!Z[k]; }),
          title: def.title, speakers: def.speakers,
          before: pick('before'), after: pick('after'),
          timing: Z.Dialogue.TIMING,
          reportOk: report.ok, reportErrors: report.errors,
          contentKeys: Object.keys(Z.CONTENT).sort()
        };
      }, { before: BEFORE_TEXTS, after: AFTER_TEXTS });
      check(r.exists && r.api, 'DialogueDef / 注册表 API 未注册到 0-1', r);
      check(r.reportOk && r.reportErrors.length === 0, '默认内容校验失败', r.reportErrors);
      check(r.contentKeys.indexOf('dialogues') >= 0 && r.contentKeys.indexOf('enemyDefs') >= 0, 'Z.CONTENT 缺少 dialogues/既有 map', r.contentKeys);
      check(r.title === '序章 · 落霞谷' && r.speakers.hero.name === '主角' && r.speakers.hero.seal === '行' && r.speakers.hero.side === 'left', '主角说话人配置错误', r.speakers);
      check(r.speakers.elder.name === '守谷老人' && r.speakers.elder.seal === '谷' && r.speakers.elder.side === 'right' && r.speakers.narrator.name === '旁白' && r.speakers.narrator.side === 'none', '守谷老人/旁白配置错误', r.speakers);
      check(r.before.length === BEFORE_TEXTS.length && r.after.length === AFTER_TEXTS.length, '战前/战后句数错误', { b: r.before.length, a: r.after.length });
      check(JSON.stringify(r.before.map((b) => b.text)) === JSON.stringify(BEFORE_TEXTS), '战前剧本未逐句保持原文', r.before.map((b) => b.text));
      check(JSON.stringify(r.after.map((b) => b.text)) === JSON.stringify(AFTER_TEXTS), '战后剧本未逐句保持原文', r.after.map((b) => b.text));
      check(JSON.stringify(r.before.map((b) => b.speaker)) === JSON.stringify(BEFORE_SPEAKERS), '战前说话人顺序错误', r.before.map((b) => b.speaker));
      check(JSON.stringify(r.after.map((b) => b.speaker)) === JSON.stringify(AFTER_SPEAKERS), '战后说话人顺序错误', r.after.map((b) => b.speaker));
      check(r.before[0].kind === 'scene' && r.before[0].shot === 'opening' && r.before[12].shot === 'omen' && r.before[12].mood === 'omen' && r.before[12].fx === 'shadows', '战前开场/妖影演出指令错误', [r.before[0], r.before[12]]);
      check(r.after[4].shot === 'ending' && r.after[4].mood === 'ending' && r.after[4].fx === 'mountain-reveal' && r.after[14].fx === 'elder-leave' && r.after[18].kind === 'chapter', '战后山河之始/离场/章节卡指令错误', r.after);
      check(r.after[18].text === '解锁第一章：花果山', '章节卡解锁文案错误', r.after[18]);
      check(r.timing.typeMs >= 25 && r.timing.typeMs <= 35 && r.timing.nameFadeMs >= 150 && r.timing.nameFadeMs <= 200 && r.timing.portraitMs >= 200 && r.timing.portraitMs <= 300 && r.timing.panelMs >= 300 && r.timing.panelMs <= 400 && r.timing.sceneMs >= 500 && r.timing.sceneMs <= 700 && r.timing.chapterMs >= 400 && r.timing.chapterMs <= 600, '动画节奏常量超出规范', r.timing);
    });

    await reporter.group('对话 schema 校验：未知说话人/关卡、空文本、非法镜头/氛围/演出与重复绑定均报错', async () => {
      const r = await page.evaluate(() => {
        const Z = window.ZMXY;
        Z.registerDialogue({
          id: 'bad-dialogue', stageId: '0-1', title: '',
          speakers: { n: { name: '旁白', seal: '叙', side: 'up' } },
          segments: {
            before: { beats: [
              { speaker: 'ghost', text: '' },
              { kind: 'scene', act: '', text: '' },
              { kind: 'chapter', kicker: '', title: '', text: '' },
              { kind: 'weird' },
              { speaker: 'n', text: '测试', shot: 'zoom', mood: 'angry', fx: 'boom' }
            ] },
            middle: { beats: [] }
          }
        });
        const rep = Z.validateContent();
        return { ok: rep.ok, errs: rep.errors };
      });
      check(r.ok === false, '非法对话应使校验失败', r);
      const need = [
        'dialogues.bad-dialogue.title',
        'dialogues.bad-dialogue.stageId',
        'dialogues.bad-dialogue.speakers.n.side',
        'dialogues.bad-dialogue.segments.middle',
        'dialogues.bad-dialogue.segments.before.beats[0].speaker',
        'dialogues.bad-dialogue.segments.before.beats[0].text',
        'dialogues.bad-dialogue.segments.before.beats[1].act',
        'dialogues.bad-dialogue.segments.before.beats[2].title',
        'dialogues.bad-dialogue.segments.before.beats[3].kind',
        'dialogues.bad-dialogue.segments.before.beats[4].shot',
        'dialogues.bad-dialogue.segments.before.beats[4].mood',
        'dialogues.bad-dialogue.segments.before.beats[4].fx'
      ];
      for (const key of need) check(r.errs.some((e) => e.indexOf(key) >= 0), '校验缺少错误路径 ' + key, r.errs);
    });
    assertNoErrors(errors, '剧情内容页');
    await page.close();
  }

  /* ============================================================
     2. 桌面：全屏场景 + 面板布局 + 逐字/姓名/立绘节奏 + 镜头
     ============================================================ */
  {
    const { page, errors } = await freshPage();
    await startPrologue(page);
    await page.click('#btnEnter');
    await waitDialogue(page, 'before');
    const samples = await page.evaluate(() => new Promise((resolve) => {
      const d = window.ZMXY_APP.ui.dialogue;
      const t0 = performance.now(); const arr = [];
      const timer = setInterval(function () {
        const s = d.state();
        arr.push({ dt: Math.round(performance.now() - t0), index: s.index, revealed: s.revealed, length: s.length, typing: s.typing });
        if (performance.now() - t0 >= 560) { clearInterval(timer); resolve(arr); }
      }, 20);
    }));

    await reporter.group('进入对话：保留全屏场景、隐藏覆盖层/暂停键，面板约占 23% 且风格节奏符合规范', async () => {
      const r = await page.evaluate(() => {
        const A = window.ZMXY_APP, layer = document.getElementById('dialogueLayer'), panel = document.getElementById('dlgPanel');
        const stage = document.getElementById('stage').getBoundingClientRect(), lr = layer.getBoundingClientRect(), pr = panel.getBoundingClientRect();
        const cs = getComputedStyle(panel), port = getComputedStyle(document.getElementById('dlgPortraitHero')), name = getComputedStyle(document.getElementById('dlgNameplate'));
        return {
          state: A.game.state, ui: A.ui.current, dlg: A.ui.dialogue.state(),
          hidden: layer.hidden, open: layer.classList.contains('is-open'), entering: layer.classList.contains('is-entering'),
          overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'),
          pauseHidden: document.getElementById('pauseBtn').hidden,
          dockDisplay: getComputedStyle(document.getElementById('touchDock')).display,
          stage: stage.toJSON(), layer: lr.toJSON(), panel: pr.toJSON(), ratio: pr.height / stage.height,
          bg: cs.backgroundColor, panelGrad: cs.backgroundImage, panelTransition: cs.transitionDuration,
          portTransition: port.transitionDuration, nameAnim: name.animationDuration,
          panelBorder: cs.borderTopColor, fonts: { body: getComputedStyle(document.getElementById('dlgText')).fontFamily, name: getComputedStyle(document.getElementById('dlgName')).fontFamily, seal: getComputedStyle(document.getElementById('dlgSeal')).backgroundImage },
          skipText: document.getElementById('dlgSkipBtn').textContent.trim(),
          indicatorOpacity: parseFloat(getComputedStyle(document.getElementById('dlgNext')).opacity)
        };
      });
      check(r.state === 'dialogue' && r.ui === 'dialogue' && r.dlg.active && r.dlg.phase === 'before' && r.dlg.index === 0, '未进入战前对话', r.dlg);
      check(r.hidden === false && r.open === true && r.entering === true, '对话层未正常打开/入场', r);
      check(r.overlayHidden === true && r.pauseHidden === true && r.dockDisplay === 'none', '对话时覆盖层/暂停键/触屏栏应隐藏', r);
      check(Math.abs(r.stage.width - r.layer.width) < 1 && Math.abs(r.stage.height - r.layer.height) < 1 && Math.abs(r.stage.x - r.layer.x) < 1 && Math.abs(r.stage.y - r.layer.y) < 1, '对话层未与全屏场景重合', { s: r.stage, l: r.layer });
      check(r.ratio >= .20 && r.ratio <= .25, '桌面面板高度应在舞台 20%~25%', r.ratio);
      check(r.panelGrad.includes('249, 241, 225') || r.panelGrad.includes('250, 243, 229'), '面板未使用暖米白纸张材质', r.panelGrad);
      check(r.panelBorder === 'rgba(182, 138, 80, 0.78)', '面板缺少金色细边框', r.panelBorder);
      check(r.panelTransition.includes('0.34s') && r.portTransition.includes('0.26s') && r.nameAnim === '0.16s', '面板/立绘/姓名动画时长不符合规范', { panel: r.panelTransition, port: r.portTransition, name: r.nameAnim });
      check(/Songti|SimSun|STSong|Noto Serif/i.test(r.fonts.body) && /Kaiti|KaiTi|STKaiti|Songti/i.test(r.fonts.name) && r.fonts.seal.includes('gradient'), '正文字体/名称古典字体/朱砂印章样式缺失', r.fonts);
      check(r.skipText.includes('跳过剧情'), '缺少低调的跳过剧情入口', r.skipText);
    });

    await reporter.group('姓名单先淡入、正文 28ms/字逐字出现；标点停顿、显示完才出现金色下箭头且不自动推进', async () => {
      const typed = samples.filter((s) => s.revealed > 0 && s.revealed < s.length);
      check(typed.length >= 4, '未采样到逐字出现的中间状态（疑似整句弹出）', samples);
      const first = samples.find((s) => s.revealed > 0);
      check(first && first.dt >= 90, '姓名淡入尚未开始就提前出现正文', first);
      check(samples[0].revealed === 0, '起始时应先显示姓名再出正文', samples[0]);
      const a = typed[0], b = typed[typed.length - 1];
      const perChar = (b.dt - a.dt) / Math.max(1, b.revealed - a.revealed);
      check(perChar >= 24 && perChar <= 42, '逐字速度应约 28~35ms/字（实测每字 ' + perChar.toFixed(1) + 'ms）', { a, b, perChar });
      check(samples[samples.length - 1].index === 0, '未点击时不应自动进入下一句', samples[samples.length - 1]);
      /* 等本句自然显示完，检查提示符与不自动推进 */
      await page.waitForFunction(() => !window.ZMXY_APP.ui.dialogue.state().typing, { timeout: 3000 });
      await sleep(520);
      const r = await page.evaluate(() => {
        const d = window.ZMXY_APP.ui.dialogue, p = document.getElementById('dlgPanel');
        return { dlg: d.state(), complete: p.classList.contains('is-complete'), nextOpacity: parseFloat(getComputedStyle(document.getElementById('dlgNext')).opacity), arrowAnim: getComputedStyle(document.querySelector('.dlg-next-arrow')).animationName, text: document.getElementById('dlgText').textContent };
      });
      check(r.dlg.index === 0 && r.dlg.typing === false && r.dlg.revealed === r.dlg.length && r.text === BEFORE_TEXTS[0], '第一句未完整显示或整句不完整', r.dlg);
      check(r.complete === true && r.nextOpacity > .9 && r.arrowAnim === 'dlgNextBob', '显示完毕后右下角动态提示符未出现', r);
      check(r.dlg.index === 0, '显示完毕后停留等待点击时不应自动播放', r.dlg);
    });

    await reporter.group('镜头：开场缓慢推近，场景与背景画布同步变换；无热路径 filter/shadowBlur', async () => {
      await sleep(500);
      const r = await page.evaluate(() => {
        const A = window.ZMXY_APP, R = A.renderer, c = A.game.cinematic;
        return {
          shot: c.shot, mood: c.mood, showHero: c.showHero, state: A.game.state,
          zoom: R.cam.zoom, panX: R.cam.panX, panY: R.cam.panY,
          bgTransform: R.bgCanvas.style.transform, bgPos: getComputedStyle(R.bgCanvas).transform,
          canvasFilter: getComputedStyle(R.canvas).filter, bgFilter: getComputedStyle(R.bgCanvas).filter,
          protoFilter: (R.ctx.filter || 'none')
        };
      });
      check(r.state === 'dialogue' && r.shot === 'opening' && r.mood === 'calm' && r.showHero === false, '开场镜头/无主角状态错误', r);
      check(r.zoom > 1.005 && r.zoom <= 1.0721 && r.panX > 0, '开场镜头未缓慢推近', r);
      check(r.bgTransform.includes('scale(') && r.bgPos !== 'none' && r.canvasFilter === 'none' && r.bgFilter === 'none' && r.protoFilter === 'none', '背景画布未与主画布同步变换或出现 filter', r);
    });
    assertNoErrors(errors, '桌面逐字页');
    await page.close();
  }

  /* ============================================================
     3. 点击/键盘连续输入、立绘切换、跳过确认、妖影氛围
     ============================================================ */
  {
    const { page, errors } = await freshPage();
    await startPrologue(page);
    await page.click('#btnEnter');
    await waitDialogue(page, 'before');
    await page.evaluate(installGoto);
    await sleep(420);

    await reporter.group('连续点击两阶段推进：未显示完→补全整句，已显示完→下一句；同一任务内快速连点不丢不错', async () => {
      const r = await page.evaluate(() => {
        const A = window.ZMXY_APP, d = A.ui.dialogue, layer = document.getElementById('dialogueLayer');
        window.__storyGo(1, true);
        const before = d.state();
        layer.click(); const afterComplete = d.state();
        layer.click(); layer.click(); const afterRapid = d.state();
        return { before, afterComplete, afterRapid };
      });
      check(r.before.index === 1 && r.before.typing === true && r.before.revealed === 0, '测试准备：应在第 2 句打字起点', r.before);
      check(r.afterComplete.index === 1 && r.afterComplete.typing === false && r.afterComplete.revealed === r.afterComplete.length, '未显示完时点击应立即补全整句且不换句', r.afterComplete);
      check(r.afterRapid.index === 2 && r.afterRapid.typing === false && r.afterRapid.revealed === r.afterRapid.length, '随后两次连点应只推进一句并补全该句', r.afterRapid);
      /* 再来一轮同步三连点：第一下换句、第二下补全、第三下再换句 → 恰好 +2 句，当前句打字中 */
      const r2 = await page.evaluate(() => {
        const A = window.ZMXY_APP, d = A.ui.dialogue, layer = document.getElementById('dialogueLayer');
        const i0 = d.state().index; layer.click(); layer.click(); layer.click(); const s = d.state();
        return { i0, s };
      });
      check(r2.s.index === r2.i0 + 2 && r2.s.typing === true, '同步三连点未按两阶段逐句推进（应 +2 句，当前句打字中）', r2);
      const r3 = await page.evaluate(() => {
        const A = window.ZMXY_APP, d = A.ui.dialogue;
        const i = d.state().index;
        for (let k = 0; k < 7; k++) d.advance('click');
        return { i, s: d.state() };
      });
      check(r3.s.index === r3.i + 3 && r3.s.typing === false, '连续 7 次有效输入应严格推进 3 句并补全当前句', r3);
    });

    await restartStory(page);

    await reporter.group('键盘推进：Enter/Space/E 生效、按住 repeat 防误触、每次按键只做一个阶段', async () => {
      const r = await page.evaluate(() => {
        const A = window.ZMXY_APP, d = A.ui.dialogue, layer = document.getElementById('dialogueLayer');
        window.__storyGo(5, true);
        const i0 = d.state().index;
        window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', repeat: true, bubbles: true, cancelable: true }));
        const afterRepeat = d.state();
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
        const afterEnter = d.state();
        window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true }));
        const afterSpace = d.state();
        layer.click();
        const afterComplete = d.state();
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', code: 'KeyE', bubbles: true, cancelable: true }));
        const afterE = d.state();
        return { i0, afterRepeat, afterEnter, afterSpace, afterComplete, afterE };
      });
      check(r.afterRepeat.index === r.i0 && r.afterRepeat.typing === true, '长按 repeat 事件不应连续跳过对话', r.afterRepeat);
      check(r.afterEnter.index === r.i0 && r.afterEnter.typing === false, 'Enter 应只补全当前句', r.afterEnter);
      check(r.afterSpace.index === r.i0 + 1 && r.afterSpace.typing === true, 'Space 应只推进到下一句', r.afterSpace);
      check(r.afterComplete.index === r.i0 + 1 && r.afterComplete.typing === false && r.afterE.index === r.i0 + 2 && r.afterE.typing === true, '补全后按 E 应再进一句，不重复触发', r.afterE);
    });

    await restartStory(page);

    await reporter.group('人物切换：主角左/老人右半身立绘 260ms 淡入淡出，切换时面板稳定且输入不被动画阻塞', async () => {
      const r = await page.evaluate(async () => {
        const A = window.ZMXY_APP, d = A.ui.dialogue;
        const settle = () => new Promise(function (resolve) { setTimeout(resolve, 320); });
        window.__storyGo(4, false);
        await settle();
        const hero = document.getElementById('dlgPortraitHero'), elder = document.getElementById('dlgPortraitElder');
        const panelBefore = document.getElementById('dlgPanel');
        const sHero = d.state();
        const heroNow = { hero: hero.classList.contains('is-active'), elder: elder.classList.contains('is-active'), panelClass: panelBefore.className, panelRect: panelBefore.getBoundingClientRect().toJSON() };
        const heroCast = { portrait: hero.getBoundingClientRect().toJSON(), panel: panelBefore.getBoundingClientRect().toJSON(), name: document.getElementById('dlgNameplate').getBoundingClientRect().toJSON(), side: document.getElementById('dialogueLayer').getAttribute('data-side') };
        window.__storyGo(5, false);
        const scene = { hero: hero.classList.contains('is-active'), elder: elder.classList.contains('is-active'), side: d.state().side, seal: document.getElementById('dlgSeal').textContent, name: document.getElementById('dlgName').textContent };
        window.__storyGo(6, true);
        await settle();
        const elderNow = { elder: elder.classList.contains('is-active'), hero: hero.classList.contains('is-active'), side: d.state().side, seal: document.getElementById('dlgSeal').textContent, name: document.getElementById('dlgName').textContent };
        const elderCast = { portrait: elder.getBoundingClientRect().toJSON(), panel: panelBefore.getBoundingClientRect().toJSON(), name: document.getElementById('dlgNameplate').getBoundingClientRect().toJSON(), side: document.getElementById('dialogueLayer').getAttribute('data-side') };
        const heroRect = hero.getBoundingClientRect().toJSON(), elderRect = elder.getBoundingClientRect().toJSON();
        /* 立绘刚开始淡入时立刻点两次：补全 + 下一句，仍不等待 260ms 过渡 */
        const layer = document.getElementById('dialogueLayer'); layer.click(); const beforeNext = d.state(); layer.click(); const afterNext = d.state();
        const afterHero = { hero: hero.classList.contains('is-active'), elder: elder.classList.contains('is-active'), side: d.state().side, name: document.getElementById('dlgName').textContent };
        const pr = panelBefore.getBoundingClientRect().toJSON();
        return { sHero, heroNow, heroCast, elderCast, scene, beforeNext, afterNext, elderNow, heroRect, elderRect, pr, afterHero, panelNotReopened: panelBefore.classList.contains('is-open') === false && panelBefore.isConnected };
      });
      check(r.sHero.kind === 'line' && r.sHero.speaker === '主角' && r.sHero.seal === '行' && r.sHero.side === 'left', '主角句元数据错误', r.sHero);
      check(r.heroNow.hero === true && r.heroNow.elder === false, '主角说话时只应点亮主角立绘', r.heroNow);
      check(r.scene.hero === false && r.scene.elder === false && r.scene.side === 'none' && r.scene.seal === '幕' && r.scene.name.includes('山中故人'), '场景句不应显示人物立绘，姓名牌应显示幕名', r.scene);
      check(r.elderNow.elder === true && r.elderNow.hero === false && r.elderNow.side === 'right' && r.elderNow.seal === '谷' && r.elderNow.name === '守谷老人', '老人说话时应点亮右侧立绘并显示朱印姓名', r.elderNow);
      check(r.beforeNext.typing === false && r.afterNext.index === r.beforeNext.index + 1, '立绘淡入期间点击应立刻生效（补全+推进）', { b: r.beforeNext, a: r.afterNext });
      check(r.afterNext.typing === true && r.afterHero.hero === true && r.afterHero.elder === false && r.afterHero.side === 'left' && r.afterHero.name === '主角', '补全后再点击应立刻切回主角并开始打字', r.afterHero);
      check(r.heroRect.left < 300 && r.elderRect.right > 1100 && r.heroRect.left >= 0 && r.elderRect.right <= 1440, '立绘应分置左右且不越界', { h: r.heroRect, e: r.elderRect });
      check(r.heroRect.top > 0 && r.heroRect.height > 350, '立绘尺寸异常', r.heroRect);
      check(r.panelNotReopened && r.pr.height / 810 >= .2 && r.pr.height / 810 <= .25, '人物切换时面板不应重弹或改高', r.pr);
      check(r.heroCast.side === 'left' && r.elderCast.side === 'right', '对话层侧别标记错误', { hero: r.heroCast.side, elder: r.elderCast.side });
      check(r.heroCast.portrait.bottom <= r.heroCast.panel.top + 1.5 && r.elderCast.portrait.bottom <= r.elderCast.panel.top + 1.5, '桌面对话框挡住了立绘底部', { hero: { p: r.heroCast.portrait.bottom, panel: r.heroCast.panel.top }, elder: { p: r.elderCast.portrait.bottom, panel: r.elderCast.panel.top } });
      check(!overlaps(r.heroCast.portrait, r.heroCast.name) && !overlaps(r.elderCast.portrait, r.elderCast.name), '桌面姓名牌压住了当前说话人立绘', { hero: { h: r.heroCast.portrait, n: r.heroCast.name }, elder: { e: r.elderCast.portrait, n: r.elderCast.name } });
    });

    await reporter.group('妖影惊现：镜头压暗 + 风线掠影 + 低沉配乐；尔后回到战前对话再开战', async () => {
      await page.evaluate(() => window.__storyGo(12, false));
      await sleep(760);
      const r = await page.evaluate(() => {
        const A = window.ZMXY_APP, R = A.renderer, c = A.game.cinematic, d = A.ui.dialogue.state();
        return {
          dlg: d, cinematic: c, music: A.audio.musicMode, moodAttr: document.getElementById('dialogueLayer').getAttribute('data-mood'),
          cam: { zoom: R.cam.zoom, dim: R.cam.dim, wind: R.cam.wind, shadows: R.cam.shadows },
          atmoShadow: getComputedStyle(document.querySelector('.dlg-atmosphere')).boxShadow,
          heroActive: document.getElementById('dlgPortraitHero').classList.contains('is-active'),
          elderActive: document.getElementById('dlgPortraitElder').classList.contains('is-active')
        };
      });
      check(r.dlg.index === 12 && r.dlg.kind === 'scene' && r.dlg.mood === 'omen' && r.dlg.shot === 'omen' && r.dlg.fx === 'shadows', '妖影句元数据错误', r.dlg);
      check(r.cinematic && r.cinematic.shot === 'omen' && r.cinematic.mood === 'omen' && r.music === 'omen' && r.moodAttr === 'omen', '妖影氛围未切换为 omen', r);
      check(r.cam.dim > .26 && r.cam.wind > .6 && r.cam.shadows > .6, '妖影压暗/风线/掠影未生效', r.cam);
      check(r.atmoShadow.includes('inset'), '妖影氛围暗角未叠加', r.atmoShadow);
      const playing = await page.evaluate(() => {
        const A = window.ZMXY_APP, d = A.ui.dialogue, layer = document.getElementById('dialogueLayer');
        let guard = 0;
        while (A.game.state === 'dialogue' && guard++ < 12) layer.click();
        return { state: A.game.state, ui: A.ui.current, layerHidden: layer.hidden, overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'), stageCls: document.getElementById('stageShell').className };
      });
      check(playing.state === 'playing' && playing.ui === 'playing' && playing.layerHidden && playing.overlayHidden && playing.stageCls.indexOf('is-dialogue') === -1, '战前对话结束后未恢复全屏战斗场景', playing);
      await page.waitForFunction(() => window.ZMXY_APP.game.enemies.length >= 2, { timeout: 3000 });
      const b = await page.evaluate(() => ({ state: ZMXY_APP.game.state, music: ZMXY_APP.audio.musicMode, enemies: ZMXY_APP.game.enemies.map((e) => e.type), progress: ZMXY_APP.storage.getStageRecord('0-1'), unlocked: ZMXY_APP.storage.isStageUnlocked('1-1'), cam: ZMXY_APP.renderer.cam, bgTransform: ZMXY_APP.renderer.bgCanvas.style.transform }));
      check(b.state === 'playing' && JSON.stringify(b.enemies) === '["scout","scout"]', '开战后未生成第一阵双妖卒', b);
      check(b.music === 'battle' && b.cam.zoom === 1 && b.cam.panX === 0 && b.cam.dim === 0 && b.bgTransform === '', '离开对话后镜头/配乐未恢复战斗状态', b);
      check((b.progress ? b.progress.clears : 0) === 0 && b.unlocked === false, '未击败妖物前不应写入进度或解锁第一章', b);
    });
    assertNoErrors(errors, '连续输入页');
    await page.close();
  }

  /* ============================================================
     4. 跳过确认 + 完整战后对话 → 章节卡 → 结算解锁
     ============================================================ */
  {
    const { page, errors } = await freshPage();
    await startPrologue(page);
    await page.click('#btnEnter');
    await waitDialogue(page, 'before');
    await sleep(360);

    await reporter.group('跳过剧情：入口不推进对话；确认框可取消/Esc 关闭；确认只结束本段并直接进入战斗', async () => {
      const r0 = await page.evaluate(() => window.ZMXY_APP.ui.dialogue.state().index);
      await page.click('#dlgSkipBtn'); await sleep(80);
      let r = await page.evaluate(() => ({ state: window.ZMXY_APP.game.state, skipOpen: window.ZMXY_APP.ui.dialogue.state().skipOpen, index: window.ZMXY_APP.ui.dialogue.state().index, confirmHidden: document.getElementById('dlgConfirm').hidden, focus: document.activeElement.id, title: document.getElementById('dlgConfirmTitle').textContent }));
      check(r.state === 'dialogue' && r.skipOpen === true && r.confirmHidden === false && r.index === r0 && r.focus === 'dlgSkipStay' && r.title.includes('跳过'), '跳过确认未打开/焦点错误或误推对话', r);
      await page.click('#dlgSkipStay'); await sleep(60);
      r = await page.evaluate(() => ({ state: window.ZMXY_APP.game.state, skipOpen: window.ZMXY_APP.ui.dialogue.state().skipOpen, confirmHidden: document.getElementById('dlgConfirm').hidden, index: window.ZMXY_APP.ui.dialogue.state().index }));
      check(r.state === 'dialogue' && r.skipOpen === false && r.confirmHidden === true && r.index === r0, '「继续观看」未关闭确认并停留在原对话', r);
      await page.keyboard.press('Escape'); await sleep(60);
      r = await page.evaluate(() => ({ skipOpen: window.ZMXY_APP.ui.dialogue.state().skipOpen, hidden: document.getElementById('dlgConfirm').hidden }));
      check(r.skipOpen === true && r.hidden === false, 'Esc 未打开跳过确认', r);
      await page.keyboard.press('Escape'); await sleep(60);
      r = await page.evaluate(() => ({ skipOpen: window.ZMXY_APP.ui.dialogue.state().skipOpen, hidden: document.getElementById('dlgConfirm').hidden, state: window.ZMXY_APP.game.state }));
      check(r.skipOpen === false && r.hidden === true && r.state === 'dialogue', '再次 Esc 未关闭跳过确认', r);
      await page.click('#dlgSkipBtn'); await sleep(40); await page.click('#dlgSkipConfirm'); await waitState(page, 'playing'); await sleep(60);
      r = await page.evaluate(() => ({ state: window.ZMXY_APP.game.state, ui: window.ZMXY_APP.ui.current, layerHidden: document.getElementById('dialogueLayer').hidden, overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'), enemies: window.ZMXY_APP.game.enemies.length, cleared: window.ZMXY_APP.storage.getStageRecord('0-1'), unlocked: window.ZMXY_APP.storage.isStageUnlocked('1-1') }));
      check(r.state === 'playing' && r.ui === 'playing' && r.layerHidden && r.overlayHidden, '确认跳过后未直接开战', r);
      check((r.cleared ? r.cleared.clears : 0) === 0 && r.unlocked === false, '跳过战前对话不应跳过战斗或解锁章节', r);
    });

    await reporter.group('战后对话前不写结算；战后剧情→第四幕→章节卡「花果山/解锁第一章」，点击后写入进度、解锁并进入结算', async () => {
      await page.waitForFunction(() => window.ZMXY_APP.game.enemies.length >= 2, { timeout: 3000 });
      await page.evaluate(() => window.ZMXY_APP.game.finish(true));
      await waitDialogue(page, 'after');
      let r = await page.evaluate(() => ({ state: window.ZMXY_APP.game.state, phase: window.ZMXY_APP.ui.dialogue.state().phase, text: window.ZMXY_APP.ui.dialogue.state().text, music: window.ZMXY_APP.audio.musicMode, cleared: (window.ZMXY_APP.storage.getStageRecord('0-1') || { clears: 0 }).clears, unlocked: window.ZMXY_APP.storage.isStageUnlocked('1-1'), boss: window.ZMXY_APP.game.result }));
      check(r.state === 'dialogue' && r.phase === 'after' && r.text === AFTER_TEXTS[0] && r.music === 'story', '战胜后未先进入战后对话', r);
      check(r.cleared === 0 && r.unlocked === false && !r.boss, '战后对话完成前不应写入结算/解锁', r);
      const afterAll = await page.evaluate(() => {
        const A = window.ZMXY_APP, d = A.ui.dialogue, layer = document.getElementById('dialogueLayer');
        let guard = 0;
        while (A.game.state === 'dialogue' && !d.state().chapter && guard++ < 120) layer.click();
        return { dlg: d.state(), state: A.game.state, chapterHidden: document.getElementById('dlgChapter').hidden, layerChapter: layer.classList.contains('is-chapter') };
      });
      check(afterAll.dlg.chapter === true && afterAll.dlg.index === 18 && afterAll.state === 'dialogue' && afterAll.chapterHidden === false && afterAll.layerChapter === true, '战后对话未到达章节卡', afterAll);
      await sleep(700);
      r = await page.evaluate(() => {
        const A = window.ZMXY_APP, layer = document.getElementById('dialogueLayer');
        return {
          title: document.getElementById('dlgChapterTitle').textContent, kicker: document.getElementById('dlgChapterKicker').textContent, text: document.getElementById('dlgChapterText').textContent,
          chapterOpacity: parseFloat(getComputedStyle(document.getElementById('dlgChapter')).opacity),
          panelDisplay: getComputedStyle(document.getElementById('dlgPanel')).display, heroDisplay: getComputedStyle(document.getElementById('dlgPortraitHero')).display, elderDisplay: getComputedStyle(document.getElementById('dlgPortraitElder')).display, skipDisplay: getComputedStyle(document.getElementById('dlgSkipBtn')).display,
          state: A.game.state, music: A.audio.musicMode, shot: A.game.cinematic.shot, cleared: (A.storage.getStageRecord('0-1') || { clears: 0 }).clears, unlocked: A.storage.isStageUnlocked('1-1'),
          desc: document.getElementById('dlgChapter').getBoundingClientRect().toJSON(), layer: layer.getBoundingClientRect().toJSON()
        };
      });
      check(r.title === '花果山' && r.kicker === '序章结束' && r.text === '解锁第一章：花果山', '章节卡文字错误', r);
      check(r.chapterOpacity > .9 && r.panelDisplay === 'none' && r.heroDisplay === 'none' && r.elderDisplay === 'none' && r.skipDisplay === 'none', '章节卡未淡入或未隐藏面板/立绘/跳过', r);
      check(r.state === 'dialogue' && r.music === 'hope' && r.shot === 'chapter', '章节卡应停留等待点击（希望感音乐/拉远镜头）', r);
      check(r.cleared === 0 && r.unlocked === false, '章节卡等待点击时不应提前写入进度', r);
      check(Math.abs(r.desc.width - r.layer.width) < 1 && Math.abs(r.desc.height - r.layer.height) < 1, '章节卡未覆盖全屏场景', r.desc);
      await page.click('#dlgChapter'); await waitState(page, 'victory'); await sleep(180);
      r = await page.evaluate(() => {
        const A = window.ZMXY_APP, res = A.game.result, btn = document.getElementById('btnNextStage');
        return {
          state: A.game.state, ui: A.ui.current, layerHidden: document.getElementById('dialogueLayer').hidden, stageCls: document.getElementById('stageShell').className,
          result: { win: res.win, winFlag: res.win, kills: res.kills, stageId: res.stageId, nextStageId: res.nextStageId, unlockedStageId: res.unlockedStageId, unlockedChapterId: res.unlockedChapterId, storySkipped: res.storySkipped, saved: res.saved, firstClear: res.firstClear, grade: res.grade },
          cleared: (A.storage.getStageRecord('0-1') || { clears: 0 }).clears, unlocked: A.storage.isStageUnlocked('1-1'), nextHidden: btn.hidden, nextText: btn.innerText.replace(/\s+/g, ' '), focus: document.activeElement.id,
          title: document.getElementById('resultTitle').textContent, music: A.audio.musicMode, cam: A.renderer.cam
        };
      });
      check(r.state === 'victory' && r.ui === 'result' && r.layerHidden && r.stageCls.indexOf('is-dialogue') === -1, '点击章节卡后未进入胜利结算', r);
      check(r.result.win === true && r.result.stageId === '0-1' && r.result.nextStageId === '1-1' && r.result.unlockedStageId === '1-1' && r.result.unlockedChapterId === 'huaguoshan' && r.result.saved === true && r.result.firstClear === true, '结算结果/解锁信息错误', r.result);
      check(r.result.storySkipped === false && r.cleared === 1 && r.unlocked === true, '自然看完战后对话应写入首通/解锁状态且不计为跳过', r);
      check(r.nextHidden === false && r.nextText.includes('解锁第一章 · 花果山') && r.focus === 'btnNextStage' && r.title === '妖王伏诛', '结算下一关/标题/焦点错误', r);
      check(r.music === 'menu' && r.cam.zoom === 1 && r.cam.panX === 0 && r.cam.dim === 0, '结算后镜头/配乐未归位', r);
      await page.click('#btnRetry'); await waitDialogue(page, 'before');
      r = await page.evaluate(() => ({ state: window.ZMXY_APP.game.state, phase: window.ZMXY_APP.ui.dialogue.state().phase, index: window.ZMXY_APP.ui.dialogue.state().index, cleared: (window.ZMXY_APP.storage.getStageRecord('0-1') || { clears: 0 }).clears }));
      check(r.state === 'dialogue' && r.phase === 'before' && r.index === 0 && r.cleared === 1, '胜利后再战应重新进入战前剧情且不丢已存进度', r);
    });
    assertNoErrors(errors, '战后章节页');
    await page.close();
  }

  /* ============================================================
     5. 完整战后自然播放（不跳过）：确认结局立绘退场与拉远显影
     ============================================================ */
  {
    const { page, errors } = await freshPage();
    await startPrologue(page);
    await page.click('#btnEnter'); await waitDialogue(page, 'before');
    await skipDialogue(page, { phase: 'before' }); await waitState(page, 'playing');
    await page.waitForFunction(() => window.ZMXY_APP.game.enemies.length >= 2, { timeout: 3000 });
    await page.evaluate(() => { window.__storyGo = null; });
    await page.evaluate(installGoto);
    await page.evaluate(() => window.ZMXY_APP.game.finish(true)); await waitDialogue(page, 'after');

    await reporter.group('山河之始：镜头缓慢拉远、花果山轮廓渐显；老人转身离场；结尾配乐转为希望感', async () => {
      await sleep(300);
      await page.evaluate(() => window.__storyGo(4, false));
      await sleep(260);
      const r0 = await page.evaluate(() => ({ dlg: window.ZMXY_APP.ui.dialogue.state(), cin: window.ZMXY_APP.game.cinematic, music: window.ZMXY_APP.audio.musicMode, cam: Object.assign({}, window.ZMXY_APP.renderer.cam) }));
      check(r0.dlg.index === 4 && r0.dlg.mood === 'ending' && r0.dlg.shot === 'ending' && r0.dlg.fx === 'mountain-reveal', '山河之始句元数据错误', r0.dlg);
      check(r0.cin.mood === 'ending' && r0.music === 'hope', '结尾氛围/配乐未切换 hope', r0);
      check(r0.cam.epi > 0 && r0.cam.zoom > 1, '花果山显影/拉远镜头尚未启动', r0.cam);
      await sleep(1200);
      const r1 = await page.evaluate(() => ({ cam: Object.assign({}, window.ZMXY_APP.renderer.cam), elderActive: document.getElementById('dlgPortraitElder').classList.contains('is-active') }));
      check(r1.cam.epi > r0.cam.epi && r1.cam.zoom < r0.cam.zoom, '镜头未继续缓慢拉远或花果山未渐显', { a: r0.cam, b: r1.cam });
      await page.evaluate(() => { window.__storyGo(14, false); });
      await sleep(1100);
      const r2 = await page.evaluate(() => ({ dlg: window.ZMXY_APP.ui.dialogue.state(), elder: document.getElementById('dlgPortraitElder').className, hero: document.getElementById('dlgPortraitHero').className, elderOpacity: parseFloat(getComputedStyle(document.getElementById('dlgPortraitElder')).opacity), text: document.getElementById('dlgText').textContent }));
      check(r2.dlg.index === 14 && r2.dlg.fx === 'elder-leave' && r2.dlg.elderGone === true && r2.elder.includes('is-leaving') && !r2.elder.includes('is-active') && r2.elderOpacity < .1, '老人离场未淡出立绘', r2);
      check(r2.text.startsWith('老人转身离去'), '离场场景句文本错误', r2.text);
      const r3 = await page.evaluate(() => { const d = window.ZMXY_APP.ui.dialogue, layer = document.getElementById('dialogueLayer'); window.__storyGo(17, false); layer.click(); return { dlg: d.state(), chapterHidden: document.getElementById('dlgChapter').hidden }; });
      check(r3.dlg.chapter === true && r3.chapterHidden === false && r3.dlg.index === 18, '最后旁白后未出现章节卡', r3);
    });
    assertNoErrors(errors, '结尾演出页');
    await page.close();
  }

  /* ============================================================
     6. 手机竖屏/横屏：舞台铺满全屏、面板与触控入口在视口内、可连续点按与跳过确认
     ============================================================ */
  {
    const { page, errors } = await freshPage({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await startPrologue(page, { touch: true });
    await page.tap('#btnEnter');
    await waitDialogue(page, 'before');
    await sleep(520);
    await reporter.group('手机竖屏：对话铺满 100dvh、隐藏触屏栏、面板约 22% 且文字/跳过按钮不溢出、真实点按可推进', async () => {
      let r = await page.evaluate(() => {
        const A = window.ZMXY_APP, shell = document.getElementById('stageShell').getBoundingClientRect(), stage = document.getElementById('stage').getBoundingClientRect(), layer = document.getElementById('dialogueLayer').getBoundingClientRect(), panel = document.getElementById('dlgPanel').getBoundingClientRect(), skip = document.getElementById('dlgSkipBtn').getBoundingClientRect(), textEl = document.getElementById('dlgText'), tr = textEl.getBoundingClientRect(), sr = getComputedStyle(document.getElementById('dlgSceneTitle')).fontSize;
        return {
          vp: { w: innerWidth, h: innerHeight }, state: A.game.state, ui: A.ui.current, dlg: A.ui.dialogue.state(), shell: shell.toJSON(), stage: stage.toJSON(), layer: layer.toJSON(), panel: panel.toJSON(), ratio: panel.height / innerHeight, skip: skip.toJSON(), text: tr.toJSON(), textScroll: { h: textEl.scrollHeight, ch: textEl.clientHeight }, fontSize: parseFloat(getComputedStyle(textEl).fontSize), lineHeight: parseFloat(getComputedStyle(textEl).lineHeight), dock: getComputedStyle(document.getElementById('touchDock')).display, pauseHidden: document.getElementById('pauseBtn').hidden, overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'), scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], panelOverflow: { sw: document.getElementById('dlgPanel').scrollWidth, cw: document.getElementById('dlgPanel').clientWidth, sh: document.getElementById('dlgPanel').scrollHeight, chh: document.getElementById('dlgPanel').clientHeight }
        };
      });
      check(r.vp.w === 390 && r.vp.h === 844 && r.state === 'dialogue' && r.ui === 'dialogue', '手机竖屏未进入对话', r);
      check(Math.abs(r.shell.width - 390) < 1 && Math.abs(r.shell.height - 844) < 1 && Math.abs(r.stage.height - 844) < 1 && Math.abs(r.layer.height - 844) < 1, '竖屏对话舞台未铺满视口', { shell: r.shell, stage: r.stage, layer: r.layer });
      check(r.dock === 'none' && r.pauseHidden === true && r.overlayHidden === true, '竖屏对话未隐藏触屏栏/暂停键/旧覆盖层', r);
      check(r.ratio >= .20 && r.ratio <= .29 && r.panel.left >= 8 && r.panel.right <= 382 && r.panel.bottom <= 840, '竖屏面板高度或位置异常', { ratio: r.ratio, panel: r.panel });
      check(r.skip.height >= 42 && r.skip.width >= 80 && r.skip.right <= 390 && r.skip.top >= 0, '竖屏跳过入口触控区不足或越界', r.skip);
      check(r.fontSize >= 16 && r.lineHeight / r.fontSize >= 1.55 && r.textScroll.h <= r.textScroll.ch + 2 && r.panelOverflow.sw <= r.panelOverflow.cw + 1 && r.panelOverflow.sh <= r.panelOverflow.chh + 1, '竖屏正文可读性或面板溢出异常', r);
      check(r.scroll[0] <= 390 && r.scroll[1] <= 844, '竖屏对话出现页面滚动溢出', r.scroll);
      await page.evaluate(installGoto);
      await page.evaluate(() => window.__storyGo(4, false)); await sleep(560);
      r = await page.evaluate(() => {
        const hero = document.getElementById('dlgPortraitHero').getBoundingClientRect(), panel = document.getElementById('dlgPanel').getBoundingClientRect(), textEl = document.getElementById('dlgText'), tr = textEl.getBoundingClientRect(), layer = document.getElementById('dialogueLayer');
        const name = document.getElementById('dlgNameplate').getBoundingClientRect();
        return { hero: hero.toJSON(), panel: panel.toJSON(), name: name.toJSON(), side: layer.getAttribute('data-side'), text: tr.toJSON(), scrollH: textEl.scrollHeight, clientH: textEl.clientHeight, heroActive: document.getElementById('dlgPortraitHero').classList.contains('is-active'), heroOpacity: parseFloat(getComputedStyle(document.getElementById('dlgPortraitHero')).opacity), dlg: window.ZMXY_APP.ui.dialogue.state(), panelOverflow: { sh: document.getElementById('dlgPanel').scrollHeight, ch: document.getElementById('dlgPanel').clientHeight } };
      });
      check(r.dlg.index === 4 && r.heroActive && r.heroOpacity > .9, '竖屏主角立绘未点亮', r);
      check(r.hero.right > 80 && r.hero.height > 250 && r.hero.top >= 0, '竖屏主角立绘尺寸/位置异常', r.hero);
      check(r.hero.bottom <= r.panel.top + 1.5 && r.side === 'left', '竖屏对话框挡住了主角立绘', { hero: r.hero, panel: r.panel, side: r.side });
      check(!overlaps(r.hero, r.name), '竖屏姓名牌压住了主角立绘', { hero: r.hero, name: r.name });
      check(r.text.bottom <= r.panel.bottom && r.scrollH <= r.clientH + 2 && r.panelOverflow.sh <= r.panelOverflow.ch + 1, '竖屏主角句正文被裁切或溢出面板', r);
      /* 真实触摸点按面板推进：第一次补全/推进，第二次继续；连续点按不丢输入 */
      const i0 = r.dlg.index;
      await page.tap('#dlgPanel'); await sleep(50); await page.tap('#dlgPanel'); await sleep(50);
      r = await page.evaluate(() => ({ dlg: window.ZMXY_APP.ui.dialogue.state() }));
      check(r.dlg.index === i0 + 1 || (r.dlg.index === i0 && !r.dlg.typing), '真实点按面板未推进对话', r.dlg);
      await sleep(360);
      await page.tap('#dlgSkipBtn'); await page.waitForFunction(() => !document.getElementById('dlgConfirm').hidden); await sleep(80);
      r = await page.evaluate(() => {
        const card = document.querySelector('.dlg-confirm-card').getBoundingClientRect();
        const stay = document.getElementById('dlgSkipStay').getBoundingClientRect(), skip = document.getElementById('dlgSkipConfirm').getBoundingClientRect(), title = document.getElementById('dlgConfirmTitle').textContent, text = document.querySelector('.dlg-confirm-card p').textContent;
        return { card: card.toJSON(), stay: stay.toJSON(), skip: skip.toJSON(), title, text, skipOpen: window.ZMXY_APP.ui.dialogue.state().skipOpen };
      });
      check(r.skipOpen && r.card.left >= 0 && r.card.right <= 390 && r.card.top >= 0 && r.card.bottom <= 844, '竖屏跳过确认框越界', r.card);
      check(r.stay.height >= 44 && r.skip.height >= 44 && r.stay.width >= 100 && r.skip.width >= 100, '竖屏确认按钮触控区不足 44px', { stay: r.stay, skip: r.skip });
      check(r.title.includes('跳过') && r.text.includes('进入下一阶段'), '确认框文案未说明后果', r);
      await page.evaluate(() => { window.__mobileCard = document.querySelector('.dlg-confirm-card').getBoundingClientRect().toJSON(); });
      await page.tap('#dlgSkipStay'); await sleep(80);
      check(await page.evaluate(() => window.ZMXY_APP.game.state === 'dialogue' && document.getElementById('dlgConfirm').hidden && !window.ZMXY_APP.ui.dialogue.state().skipOpen), '竖屏继续观看未关闭确认');
      /* 确认跳过战前对话 → 真实触摸恢复战斗布局 */
      await page.tap('#dlgSkipBtn'); await page.waitForFunction(() => !document.getElementById('dlgConfirm').hidden); await page.tap('#dlgSkipConfirm');
      await waitState(page, 'playing'); await sleep(240);
      r = await page.evaluate(() => { const stage = document.getElementById('stage').getBoundingClientRect(), dock = getComputedStyle(document.getElementById('touchDock')).display, hud = getComputedStyle(document.getElementById('portraitHud')).display; return { stage: stage.toJSON(), dock, hud, overlayHidden: document.getElementById('overlay').classList.contains('is-hidden'), layerHidden: document.getElementById('dialogueLayer').hidden, state: window.ZMXY_APP.game.state }; });
      check(r.state === 'playing' && r.dock === 'flex' && r.hud === 'block' && r.overlayHidden && r.layerHidden && Math.abs(r.stage.width - 390) < 1 && Math.abs(r.stage.height - 219.375) < 1.3, '竖屏跳过对话后未恢复触屏战斗布局', r);
    });

    await reporter.group('手机横屏：战后对话同样铺满 844×390、面板/确认框不溢出，跳过确认后可结算', async () => {
      await page.evaluate(() => window.ZMXY_APP.game.finish(true)); await waitDialogue(page, 'after');
      await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await sleep(620);
      await page.evaluate(() => window.__storyGo(2, false)); await sleep(420);
      let r = await page.evaluate(() => {
        const layerEl = document.getElementById('dialogueLayer'), layer = layerEl.getBoundingClientRect(), stage = document.getElementById('stage').getBoundingClientRect(), panel = document.getElementById('dlgPanel').getBoundingClientRect(), skip = document.getElementById('dlgSkipBtn').getBoundingClientRect(), textEl = document.getElementById('dlgText'), tr = textEl.getBoundingClientRect(), hero = document.getElementById('dlgPortraitHero').getBoundingClientRect(), name = document.getElementById('dlgNameplate').getBoundingClientRect();
        return { vp: { w: innerWidth, h: innerHeight }, state: window.ZMXY_APP.game.state, phase: window.ZMXY_APP.ui.dialogue.state().phase, layer: layer.toJSON(), stage: stage.toJSON(), panel: panel.toJSON(), skip: skip.toJSON(), text: tr.toJSON(), hero: hero.toJSON(), name: name.toJSON(), side: layerEl.getAttribute('data-side'), heroActive: document.getElementById('dlgPortraitHero').classList.contains('is-active'), ratio: panel.height / innerHeight, fontSize: parseFloat(getComputedStyle(textEl).fontSize), textFit: textEl.scrollHeight <= textEl.clientHeight + 2, panelOverflow: { sw: document.getElementById('dlgPanel').scrollWidth, cw: document.getElementById('dlgPanel').clientWidth, sh: document.getElementById('dlgPanel').scrollHeight, chh: document.getElementById('dlgPanel').clientHeight }, scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], dock: getComputedStyle(document.getElementById('touchDock')).display };
      });
      check(r.vp.w === 844 && r.vp.h === 390 && r.state === 'dialogue' && r.phase === 'after', '横屏未进入战后对话', r);
      check(Math.abs(r.stage.width - 844) < 1 && Math.abs(r.stage.height - 390) < 1 && Math.abs(r.layer.width - 844) < 1 && Math.abs(r.layer.height - 390) < 1, '横屏对话未铺满视口', { s: r.stage, l: r.layer });
      check(r.dock === 'none' && r.panel.left >= 8 && r.panel.right <= 836 && r.panel.top >= 0 && r.panel.bottom <= 390 && r.panel.height >= 100, '横屏面板越界或过小', r.panel);
      check(r.skip.height >= 40 && r.skip.right <= 844 && r.skip.top >= 0 && r.fontSize >= 14 && r.textFit && r.panelOverflow.sw <= r.panelOverflow.cw + 1 && r.panelOverflow.sh <= r.panelOverflow.chh + 1 && r.scroll[0] <= 844 && r.scroll[1] <= 390, '横屏对话可读性/溢出/滚动异常', r);
      check(r.heroActive && r.side === 'left' && r.hero.top >= 0 && r.hero.bottom <= r.panel.top + 1.5, '横屏对话框挡住了主角立绘', { hero: r.hero, panel: r.panel, side: r.side });
      check(!overlaps(r.hero, r.name), '横屏姓名牌压住了主角立绘', { hero: r.hero, name: r.name });
      await page.tap('#dlgSkipBtn'); await page.waitForFunction(() => !document.getElementById('dlgConfirm').hidden); await sleep(80);
      r = await page.evaluate(() => { const card = document.querySelector('.dlg-confirm-card').getBoundingClientRect(), stay = document.getElementById('dlgSkipStay').getBoundingClientRect(), skip = document.getElementById('dlgSkipConfirm').getBoundingClientRect(); return { card: card.toJSON(), stay: stay.toJSON(), skip: skip.toJSON() }; });
      check(r.card.left >= 0 && r.card.right <= 844 && r.card.top >= 0 && r.card.bottom <= 390 && r.stay.height >= 44 && r.skip.height >= 44, '横屏跳过确认框/按钮越界', r);
      await page.tap('#dlgSkipConfirm'); await waitState(page, 'victory'); await sleep(160);
      r = await page.evaluate(() => ({ state: window.ZMXY_APP.game.state, ui: window.ZMXY_APP.ui.current, cleared: (window.ZMXY_APP.storage.getStageRecord('0-1') || { clears: 0 }).clears, unlocked: window.ZMXY_APP.storage.isStageUnlocked('1-1'), layerHidden: document.getElementById('dialogueLayer').hidden, resultHidden: document.getElementById('screen-result').hidden, stageCls: document.getElementById('stageShell').className }));
      check(r.state === 'victory' && r.ui === 'result' && r.cleared === 1 && r.unlocked === true && r.layerHidden && !r.resultHidden && r.stageCls.indexOf('is-dialogue') === -1, '横屏跳过战后对话后未正常结算解锁', r);
    });
    assertNoErrors(errors, '手机剧情页');
    await page.close();
  }

  console.log('\n剧情对话测试通过：' + reporter.passed.length + ' 项，0 失败。');
  await browser.close();
}

try { await main(); }
catch (err) {
  console.error('\n剧情对话测试失败。');
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 1;
  if (browser) await browser.close();
}
