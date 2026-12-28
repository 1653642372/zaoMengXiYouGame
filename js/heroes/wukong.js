/* 造梦西游 V1.0 — 孙悟空战斗钩子（CHAR-02：斗势与千钧一棒） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerHeroHooks !== 'function') throw new Error('js/heroes/wukong.js 必须在 content/registry.js 之后加载。');

  var MAX_STACKS = 3;
  var STACK_DURATION = 8.0;
  var STACK_BONUS = 0.04;
  var SKILL_FLAT_PER_STACK = 8;

  function addStack(player, game) {
    var st = player.heroState;
    if (!st) return;
    st.stacks = Math.min(MAX_STACKS, (st.stacks || 0) + 1);
    /* 获得任一层时刷新；满层再获得也刷新 8 秒。 */
    st.stackTimer = STACK_DURATION;
    if (game && game.audio && typeof game.audio.play === 'function') game.audio.play('doushiUp');
  }

  Z.registerHeroHooks('wukong', {
    reset: function (player) {
      var st = player.heroState;
      st.stacks = 0;
      st.stackTimer = 0;
      st.attackSerial = player.attackSerial || 0;
      st.attackStacks = 0;
      st.skillSerial = player.skillSerial || 0;
      st.skillStacks = 0;
      st.stage4Serial = -1;
    },

    prepareHit: function (player, hit, def, opts) {
      var st = player.heroState;
      var stacks = st.stacks || 0;
      if (opts && opts.skill) {
        /* 同一次技能的所有目标/帧都按起手时层数计算；命中清层不回溯已生成的 hit。 */
        if (st.skillSerial !== player.skillSerial) {
          st.skillSerial = player.skillSerial;
          st.skillStacks = stacks;
        }
        var skillStacks = st.skillStacks || 0;
        hit.extraMul = 1 + STACK_BONUS * skillStacks;
        hit.flat = SKILL_FLAT_PER_STACK * skillStacks;
      } else {
        if (st.attackSerial !== player.attackSerial) {
          st.attackSerial = player.attackSerial;
          st.attackStacks = stacks;
        }
        var attackStacks = st.attackStacks || 0;
        hit.extraMul = 1 + STACK_BONUS * attackStacks;
        hit.flat = 0;
      }
    },

    afterHitLanded: function (player, hit, enemy, res, game) {
      var st = player.heroState;
      if (hit.isSkill) {
        if ((st.stacks || 0) > 0) {
          st.stacks = 0;
          st.stackTimer = 0;
          if (game && game.audio && typeof game.audio.play === 'function') game.audio.play('doushiConsume');
        }
        return;
      }
      if (hit.stage === 4) {
        /* 同一次第 4 段最多 +1；跨帧命中多个目标也由 attackSerial 去重。 */
        if (st.stage4Serial !== player.attackSerial) {
          st.stage4Serial = player.attackSerial;
          addStack(player, game);
        }
      }
    },

    afterPerfectDodge: function (player, game) {
      addStack(player, game);
    },

    update: function (player, dt) {
      var st = player.heroState;
      if (player.action === 'dead') {
        st.stacks = 0;
        st.stackTimer = 0;
        return;
      }
      if (!st.stacks || st.stacks <= 0) {
        st.stacks = 0;
        st.stackTimer = 0;
        return;
      }
      st.stackTimer = Math.max(0, (st.stackTimer || 0) - dt);
      if (st.stackTimer <= 0) {
        st.stacks = 0;
        st.stackTimer = 0;
      }
    }
  });
})();
