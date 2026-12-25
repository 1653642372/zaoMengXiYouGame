/* 造梦西游 V0.2 — 键盘与多点触控统一输入层 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  var CODE_ACTIONS = {
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
    KeyW: 'jump', ArrowUp: 'jump', Space: 'jump',
    KeyJ: 'attack', KeyX: 'attack',
    KeyK: 'skill', KeyC: 'skill',
    ShiftLeft: 'dodge', ShiftRight: 'dodge', KeyL: 'dodge'
  };
  var KEY_ACTIONS = {
    a: 'left', A: 'left', ArrowLeft: 'left',
    d: 'right', D: 'right', ArrowRight: 'right',
    w: 'jump', W: 'jump', ArrowUp: 'jump', ' ': 'jump',
    j: 'attack', J: 'attack', x: 'attack', X: 'attack',
    k: 'skill', K: 'skill', c: 'skill', C: 'skill',
    Shift: 'dodge', l: 'dodge', L: 'dodge'
  };
  var COMBAT = ['jump', 'attack', 'skill', 'dodge'];

  function Input() {
    this.enabled = false;
    this.held = new Set();
    this.pressed = new Set();
    this.virtual = new Map();
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onBlur = this._onBlur.bind(this);
    this._onVisibility = this._onVisibility.bind(this);
    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp, { passive: false });
    window.addEventListener('blur', this._onBlur);
    document.addEventListener('visibilitychange', this._onVisibility);
  }

  Input.prototype._action = function (e) {
    if (e.code && CODE_ACTIONS[e.code]) return CODE_ACTIONS[e.code];
    if (e.key && KEY_ACTIONS[e.key]) return KEY_ACTIONS[e.key];
    return null;
  };

  Input.prototype._onKeyDown = function (e) {
    if (!this.enabled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var action = this._action(e);
    if (!action) return;
    e.preventDefault();
    if (!e.repeat) {
      if (!this.isDown(action)) this.pressed.add(action);
      this.held.add(action);
    }
  };

  Input.prototype._onKeyUp = function (e) {
    var action = this._action(e);
    if (!action) return;
    this.held.delete(action);
    if (this.enabled) e.preventDefault();
  };

  Input.prototype._onBlur = function () { this.clear(); };
  Input.prototype._onVisibility = function () { if (document.hidden) this.clear(); };

  Input.prototype.setEnabled = function (on) {
    this.enabled = !!on;
    if (!this.enabled) this.clear();
  };

  Input.prototype.clear = function () {
    this.held.clear();
    this.pressed.clear();
    this.virtual.clear();
  };

  Input.prototype.isDown = function (action) {
    if (this.held.has(action)) return true;
    var m = this.virtual.get(action);
    return !!(m && m.size > 0);
  };

  /* 供触屏按钮与自动化测试使用；pointerId 支持多指同时按住。 */
  Input.prototype.setVirtual = function (action, active, pointerId) {
    if (!this.enabled && active) return;
    var id = pointerId === undefined || pointerId === null ? 'k' : String(pointerId);
    var m = this.virtual.get(action);
    if (!m) { m = new Map(); this.virtual.set(action, m); }
    if (active) {
      if (!m.has(id)) {
        var wasDown = this.isDown(action);
        m.set(id, true);
        if (!wasDown) this.pressed.add(action);
      }
    } else {
      m.delete(id);
    }
  };

  Input.prototype.isVirtualActive = function (action) {
    var m = this.virtual.get(action);
    return !!(m && m.size > 0);
  };

  Input.prototype.takePressed = function (action) {
    if (!this.pressed.has(action)) return false;
    this.pressed.delete(action);
    return true;
  };

  Input.prototype.wasPressed = function (action) {
    return this.pressed.has(action);
  };

  Input.prototype.consumeCombatActions = function () {
    var out = [];
    for (var i = 0; i < COMBAT.length; i++) {
      if (this.pressed.delete(COMBAT[i])) out.push(COMBAT[i]);
    }
    return out;
  };

  Input.prototype.endFrame = function () {
    this.pressed.clear();
  };

  Z.Input = Input;
})();
