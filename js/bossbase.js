/* 造梦西游 V1.0 — Boss 公共基类（DATA-04）：阶段阈值、转场无敌、破绽与名称 */
(function () {
  'use strict';
  var Z = window.ZMXY;
  if (!Z || !Z.Enemy) throw new Error('bossbase.js 必须在 js/enemies.js 之后加载。');

  class BossEnemyBase extends Z.Enemy {
    constructor(game, def, x) {
      super(game, def, x);
      this.phase = 1;
      this.phaseThresholds = Array.isArray(def.phaseThresholds) ? def.phaseThresholds.slice() : [];
      this.phaseNames = [''].concat(Array.isArray(def.phaseNames) ? def.phaseNames : []);
      this.maxPhase = Math.max(1, this.phaseNames.length - 1);
      this.brokenDuration = def.brokenDuration || 1.5;
      this.state = 'intro';
      this.stateTime = 0;
      this.invuln = 1.42;
      this.targetX = this.x;
      this.roarFx = false;
    }

    get displayName() {
      return this.phase === 1 ? this.name : this.name + ' · ' + this.phaseNames[this.phase];
    }

    checkPhase(game) {
      var ratio = this.hp / this.maxHp;
      var target = 1;
      for (var i = 0; i < this.phaseThresholds.length; i++) {
        if (ratio <= this.phaseThresholds[i]) target = i + 2;
        else break;
      }
      if (target > this.phase) this.startRoar(target, game);
    }

    startRoar(newPhase, game) {
      this.phase = Math.min(this.maxPhase, Math.max(this.phase, newPhase));
      this._setState('roar');
      this.invuln = 1.22;
      this.vx = 0; this.vy = 0;
      this.y = Z.GROUND;
      this.onGround = true;
      this.targetX = this.x;
      this.roarFx = false;
      this.poise = 0;
      this._onPhaseChanged(game);
      game.onBossPhase(this, this.phase);
    }

    breakPoise(game) {
      this._setState('broken');
      this.poise = 0;
      this.vx = 0; this.vy = 0;
      this.y = Z.GROUND;
      this.onGround = true;
      this.invuln = 0;
      this._onBroken(game);
      game.onBossBroken(this);
    }

    updateBroken(dt, game) {
      this.vx = Z.damp(this.vx, 0, 15, dt);
      this._physics(dt, game, false);
      if (this.stateTime >= this.brokenDuration) {
        this._setState('chase');
        this.cooldown = 0.68;
        this.poise = 0;
      }
    }

    /* 子类钩子：阶段切换/破绽触发时同步自己的状态与速度。 */
    _onPhaseChanged(game) {}
    _onBroken(game) {}
  }

  Z.BossEnemyBase = BossEnemyBase;
})();
