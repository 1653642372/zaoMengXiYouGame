/* 造梦西游 V1.0 — 小白龙战斗钩子（CHAR-04：潮湿与龙鳞） */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || typeof Z.registerHeroHooks !== 'function') throw new Error('js/heroes/bailong.js 必须在 content/registry.js 之后加载。');

  var WET_DURATION = 4.0;
  var SHIELD_RECHARGE = 18.0;
  var SHIELD_INVULN = 0.35;

  Z.registerHeroHooks('bailong', {
    reset: function (player) {
      player.heroState.shield = 1;
      player.heroState.shieldRecharge = 0;
    },

    /* 技能命中结算完成后再挂潮湿；本次技能自身不吃潮湿。 */
    afterHitLanded: function (player, hit, enemy, res, game) {
      if (hit && hit.isSkill && hit.applyStatus === 'wet' && enemy && enemy.isAlive && enemy.isAlive()) {
        enemy.wetTime = Math.max(enemy.wetTime || 0, WET_DURATION);
        if (game && game.audio && typeof game.audio.play === 'function') game.audio.play('wetApply');
      }
    },

    /* 受击顺序：死亡/无敌 → 龙鳞 → 正常扣血；格挡时不进入 hurt、不写承伤、不打断动作。 */
    beforeTakeHit: function (player, amount, opts, game) {
      var st = player.heroState;
      if (!st || !(st.shield > 0)) return null;
      st.shield = 0;
      st.shieldRecharge = SHIELD_RECHARGE;
      var fx = game && game.fx;
      if (fx) {
        if (typeof fx.floater === 'function') fx.floater(player.x, player.y - player.h - 15, '龙鳞', { color: '#9fe8f2', size: 22, life: 0.8, vy: -58 });
        if (typeof fx.addRing === 'function') fx.addRing({ x: player.x, y: player.y - 60, r0: 12, r1: 78, life: 0.28, color: '#9fe8f2', width: 4, aspect: 0.7, fill: false, add: true });
        if (typeof fx.burst === 'function') fx.burst(player.x, player.y - 60, { count: 12, colors: ['#e9f8ff', '#9fe8f2', '#5ed7e8'], speed: 220, minSpeed: 40, life: [0.22, 0.46], size: 4.5, gravity: -50, drag: 2, shape: 'spark', glow: true });
      }
      if (game && game.audio && typeof game.audio.play === 'function') game.audio.play('longlinBreak');
      return { blocked: true, invuln: SHIELD_INVULN };
    },

    update: function (player, dt) {
      var st = player.heroState;
      if (!st) return;
      if ((st.shield || 0) > 0) {
        /* 护盾存在时不累计冷却。 */
        st.shieldRecharge = 0;
        return;
      }
      st.shieldRecharge = Math.max(0, (st.shieldRecharge || 0) - dt);
      if (st.shieldRecharge <= 0) {
        st.shield = 1;
        st.shieldRecharge = 0;
        var game = player.game;
        if (game && game.audio && typeof game.audio.play === 'function') game.audio.play('longlinReady');
      }
    }
  });
})();
