/* 造梦西游 V1.0 — 序章关卡内剧情脚本（STORY-01）*/
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerDialogue !== 'function') throw new Error('content/dialogues.js 必须在 js/content/registry.js 之后加载。');

  Z.registerDialogue({
    id: 'prologue-0-1', stageId: '0-1', title: '序章 · 落霞谷',
    speakers: {
      hero: { name: '主角', seal: '行', side: 'left' },
      elder: { name: '守谷老人', seal: '谷', side: 'right' },
      narrator: { name: '旁白', seal: '叙', side: 'none' }
    },
    segments: {
      before: {
        beats: [
          { kind: 'scene', act: '第一幕 · 初入落霞谷', text: '夕阳西下，霞光映照群山。古道蜿蜒，山风拂过林间，远处隐约传来鸟鸣。', shot: 'opening', mood: 'calm', fx: 'wind' },
          { speaker: 'narrator', text: '日暮西山，霞光铺野。', shot: 'opening' },
          { speaker: 'narrator', text: '一条不知通往何处的古道，静静隐于群山之间。', shot: 'opening' },
          { speaker: 'narrator', text: '山河依旧，故人何在？', shot: 'opening' },
          { speaker: 'hero', text: '此处倒是清幽，只是不知……前方又是何处？', shot: 'hero' },

          { kind: 'scene', act: '第二幕 · 山中故人', text: '古道旁，一位白发老人倚坐在石亭之中，手持竹杖，静静望着远山。', shot: 'elder', mood: 'calm' },
          { speaker: 'elder', text: '年轻人，天色将晚，怎还独自在此处徘徊？', shot: 'elder' },
          { speaker: 'hero', text: '路过此地，不知前方是何处，还望老人家指点一二。', shot: 'hero' },
          { speaker: 'elder', text: '前方啊……乃是花果山。', shot: 'elder' },
          { speaker: 'elder', text: '只是这山中道路曲折，寻常人来了，未必寻得到归途。', shot: 'elder' },
          { speaker: 'hero', text: '老人家说话倒是玄妙，莫非这山中还有什么玄机？', shot: 'hero' },
          { speaker: 'elder', text: '哈哈哈！山中岁月长，听多了风声，自然也就爱说些闲话。', shot: 'elder' },

          { kind: 'scene', act: '第三幕 · 妖影惊现', text: '远处林间忽然传来异响，几道黑影掠过树梢，山风骤然变得急促。', shot: 'omen', mood: 'omen', fx: 'shadows' },
          { speaker: 'hero', text: '什么声音？', shot: 'omen' },
          { speaker: 'elder', text: '唉，近日山中妖气渐盛，连这些小妖也开始不安分了。', shot: 'omen' },
          { speaker: 'hero', text: '不过是些山野精怪，何足为惧？', shot: 'omen' },
          { speaker: 'elder', text: '年轻人，莫要轻敌。有些事情，看似寻常，背后却未必简单。', shot: 'omen' }
        ]
      },
      after: {
        beats: [
          { kind: 'scene', act: '第三幕 · 妖影惊现', text: '主角击退妖物，山谷重新恢复宁静。', shot: 'settle', mood: 'calm' },
          { speaker: 'elder', text: '好身手！看来老朽没有看走眼。', shot: 'elder' },
          { speaker: 'hero', text: '这些妖物似乎有些古怪，不知老人家可知道缘由？', shot: 'hero' },
          { speaker: 'elder', text: '天有异象，地有异变。山河之间，恐怕已有许多事情悄然改变了。', shot: 'elder' },

          { kind: 'scene', act: '第四幕 · 山河之始', text: '老人缓缓起身，望向远处云雾缭绕的群山。夕阳余晖之中，花果山的轮廓渐渐显现。', shot: 'ending', mood: 'ending', fx: 'mountain-reveal' },
          { speaker: 'hero', text: '老人家似乎知道些什么？', shot: 'ending' },
          { speaker: 'elder', text: '知道得越多，未必便是好事。', shot: 'ending' },
          { speaker: 'elder', text: '年轻人，若想寻得答案，便沿着这条路走下去吧。', shot: 'ending' },
          { speaker: 'hero', text: '前方既是花果山，那我便去看看。', shot: 'ending' },
          { speaker: 'elder', text: '花果山啊……', shot: 'ending' },
          { speaker: 'elder', text: '那里曾有一位不肯向天地低头的故人。', shot: 'ending' },
          { speaker: 'elder', text: '也不知如今，他是否还记得当初的模样。', shot: 'ending' },
          { speaker: 'hero', text: '故人？老人家认识他？', shot: 'ending' },
          { speaker: 'elder', text: '哈哈哈，去看看吧。山河万里，自有答案。', shot: 'ending' },
          { kind: 'scene', act: '第四幕 · 山河之始', text: '老人转身离去，身影渐渐隐入薄雾。镜头缓缓拉远，花果山在云海中若隐若现。', shot: 'ending', fx: 'elder-leave' },
          { speaker: 'narrator', text: '一念起，山河动。', shot: 'ending' },
          { speaker: 'narrator', text: '一程行，问心始。', shot: 'ending' },
          { speaker: 'narrator', text: '自此，踏遍山河的旅程，便从这落霞谷开始。', shot: 'ending' },
          { kind: 'chapter', kicker: '序章结束', title: '花果山', text: '解锁第一章：花果山', shot: 'chapter', mood: 'ending' }
        ]
      }
    }
  });
})();
