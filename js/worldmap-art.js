/* 造梦西游 · 山河问心图 — 东方幻想长卷（UI-MAP-02）
   1600×900 内联 SVG，全部由本文件程序化生成；无外部图片、无网络请求。 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function star(x, y, s, fill, opacity) {
    return '<use href="#wm-spark" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + (fill || '#f7e5b9') + '" opacity="' + (opacity == null ? 1 : opacity) + '"/>';
  }
  function dot(x, y, r, fill, opacity) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" opacity="' + (opacity == null ? 1 : opacity) + '"/>';
  }
  function petal(x, y, rx, ry, rot, fill, opacity) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" opacity="' + (opacity == null ? 0.9 : opacity) + '" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>';
  }
  function use(id, x, y, s, rot, extra) {
    return '<use href="#' + id + '" transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + s + ')"' + (extra ? ' ' + extra : '') + '/>';
  }
  function cloud(x, y, s, color, opacity, id) {
    return '<use href="#' + (id || 'wm-cloud') + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" color="' + color + '" opacity="' + (opacity == null ? 1 : opacity) + '"/>';
  }
  function blossom(x, y, r, fill, centre, opacity) {
    var s = '<g transform="translate(' + x + ' ' + y + ')" opacity="' + (opacity == null ? 1 : opacity) + '">';
    for (var i = 0; i < 5; i++) s += '<ellipse cx="0" cy="' + (-r * 0.56) + '" rx="' + (r * 0.42) + '" ry="' + (r * 0.62) + '" fill="' + fill + '" transform="rotate(' + (i * 72) + ')"/>';
    return s + '<circle r="' + (r * 0.26) + '" fill="' + (centre || '#f8d88a') + '"/></g>';
  }
  function leafShape(x, y, s, rot, fill, opacity) {
    return '<path d="M0 0 C5 -11 19 -14 29 -3 C21 8 7 10 0 0Z" fill="' + fill + '" opacity="' + opacity + '" transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')"/>';
  }

  /* ---------- 树木 / 云 / 建筑构件符号 ---------- */
  function mapleSymbol() {
    var s = '<g id="wm-maple">';
    s += '<path d="M34 164 C46 136 36 108 46 82 C52 64 66 49 74 31 M41 116 C26 102 14 93 2 77 M46 94 C68 84 83 66 98 48 M51 61 C49 43 55 25 60 9 M33 131 C21 125 12 113 3 105" fill="none" stroke="#1d171c" stroke-width="6.5" stroke-linecap="round"/>';
    s += '<path d="M40 150 C48 128 40 103 50 81 M55 105 C72 95 89 73 101 55" fill="none" stroke="#a55d42" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>';
    var blobs = [[74,26,30,21,-8],[101,47,27,19,12],[17,74,33,22,-12],[54,60,34,22,8],[89,83,27,18,20],[32,107,30,18,-20],[64,119,25,16,12],[-2,109,21,15,-10]];
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      s += '<path d="M' + (b[0] - b[2]) + ' ' + b[1] + ' C' + (b[0] - b[2] * .55) + ' ' + (b[1] - b[3]) + ' ' + (b[0] - b[2] * .1) + ' ' + (b[1] - b[3] * .8) + ' ' + b[0] + ' ' + (b[1] - b[3] * .9) + ' C' + (b[0] + b[2] * .5) + ' ' + (b[1] - b[3] * 1.05) + ' ' + (b[0] + b[2] * .9) + ' ' + (b[1] - b[3] * .4) + ' ' + (b[0] + b[2]) + ' ' + (b[1] + 2) + ' C' + (b[0] + b[2] * .58) + ' ' + (b[1] + b[3] * .8) + ' ' + (b[0] + b[2] * .15) + ' ' + (b[1] + b[3] * .58) + ' ' + b[0] + ' ' + (b[1] + b[3]) + ' C' + (b[0] - b[2] * .4) + ' ' + (b[1] + b[3] * .82) + ' ' + (b[0] - b[2] * .8) + ' ' + (b[1] + b[3] * .5) + ' ' + (b[0] - b[2]) + ' ' + b[1] + 'Z" fill="#742d28" transform="rotate(' + b[4] + ' ' + b[0] + ' ' + b[1] + ')"/>';
      s += '<path d="M' + (b[0] - b[2] * .65) + ' ' + (b[1] - b[3] * .25) + ' C' + (b[0] - b[2] * .3) + ' ' + (b[1] - b[3] * .8) + ' ' + (b[0] + b[2] * .25) + ' ' + (b[1] - b[3] * .75) + ' ' + (b[0] + b[2] * .58) + ' ' + (b[1] - b[3] * .2) + ' C' + (b[0] + b[2] * .2) + ' ' + (b[1] + b[3] * .1) + ' ' + (b[0] - b[2] * .25) + ' ' + (b[1] + b[3] * .2) + ' ' + (b[0] - b[2] * .65) + ' ' + (b[1] - b[3] * .25) + 'Z" fill="#b4482f" transform="rotate(' + b[4] + ' ' + b[0] + ' ' + b[1] + ')" opacity=".92"/>';
    }
    var leaves = [[43,10,-35,.6],[60,3,2,.5],[83,21,30,.5],[106,39,54,.46],[119,74,80,.42],[20,62,-30,.65],[7,110,-50,.46],[48,51,14,.55],[70,72,50,.5],[105,101,72,.4],[24,118,-8,.5],[83,120,34,.42],[2,91,-62,.4]];
    for (var j = 0; j < leaves.length; j++) s += leafShape(leaves[j][0], leaves[j][1], leaves[j][3], leaves[j][2], j % 2 ? '#e38248' : '#f2a55e', '.92');
    s += '<g fill="#ffd08b" opacity=".72"><circle cx="70" cy="25" r="2.3"/><circle cx="56" cy="52" r="1.6"/><circle cx="98" cy="73" r="2"/><circle cx="30" cy="100" r="1.8"/><circle cx="66" cy="113" r="1.5"/><circle cx="110" cy="41" r="1.4"/></g>';
    return s + '</g>';
  }

  function peachSymbol() {
    var s = '<g id="wm-peach">';
    s += '<path d="M33 138 C42 115 37 92 47 71 C54 55 67 42 78 27 M42 99 C28 88 17 78 5 61 M51 77 C71 68 84 54 99 39 M56 52 C54 36 61 17 68 4 M30 111 C20 103 12 98 2 89" fill="none" stroke="#3a2a27" stroke-width="5.6" stroke-linecap="round"/>';
    s += '<path d="M38 126 C45 107 41 89 51 68 M62 88 C75 78 87 63 97 48" fill="none" stroke="#b0866c" stroke-width="1.2" stroke-linecap="round" opacity=".65"/>';
    var clumps = [[72,21,26,18,-8],[100,42,24,17,10],[15,65,28,19,-15],[52,55,28,19,8],[86,73,25,17,20],[27,96,25,16,-15],[61,108,23,15,12],[107,62,16,12,20],[6,94,16,11,-10]];
    for (var i = 0; i < clumps.length; i++) {
      var b = clumps[i];
      s += '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="' + b[2] + '" ry="' + b[3] + '" fill="' + (i % 3 === 0 ? '#c86c7e' : i % 3 === 1 ? '#db8792' : '#e9a19f') + '" transform="rotate(' + b[4] + ' ' + b[0] + ' ' + b[1] + ')" opacity=".94"/>';
      s += '<ellipse cx="' + (b[0] - b[2] * .25) + '" cy="' + (b[1] - b[3] * .3) + '" rx="' + (b[2] * .55) + '" ry="' + (b[3] * .46) + '" fill="#f3c1b6" transform="rotate(' + b[4] + ' ' + b[0] + ' ' + b[1] + ')" opacity=".8"/>';
    }
    var fl = [[57,13,3.6],[83,14,3.1],[105,31,3.8],[118,45,2.8],[6,63,3.3],[28,55,3.2],[49,46,3.7],[72,50,3],[96,63,3.4],[109,82,2.8],[17,96,3.1],[37,105,2.8],[66,117,3],[84,106,2.5],[6,86,2.5],[65,74,2.8]];
    for (var k = 0; k < fl.length; k++) s += blossom(fl[k][0], fl[k][1], fl[k][2], k % 2 ? '#ffe3d5' : '#f8cdbf', '#f8d67f', '.92');
    var lv = [[35,50,-28,.44],[76,42,44,.4],[36,88,128,.38],[102,52,20,.36],[8,76,-10,.32],[77,98,28,.3]];
    for (var j = 0; j < lv.length; j++) s += leafShape(lv[j][0], lv[j][1], lv[j][3], lv[j][2], '#8db895', '.8');
    return s + '</g>';
  }

  function pineSymbol() {
    var s = '<g id="wm-pine">';
    s += '<path d="M42 186 C34 152 43 117 35 83 C32 59 24 34 16 13 M39 139 C24 132 11 117 0 104 M44 117 C61 107 72 91 82 68 M38 89 C24 82 13 68 4 54 M43 66 C56 57 64 42 72 27" fill="none" stroke="#071c25" stroke-width="7" stroke-linecap="round"/>';
    s += '<path d="M41 168 C37 142 43 115 37 91 M45 108 C60 97 69 82 78 64" fill="none" stroke="#956b4d" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>';
    var pads = [[32,50,43,22,-7],[15,82,48,23,-6],[49,92,44,22,3],[14,117,47,23,-9],[55,127,45,22,4],[31,148,43,21,-3],[68,152,36,19,6],[25,171,38,19,-4]];
    for (var i = 0; i < pads.length; i++) {
      var b = pads[i], rx = b[2], ry = b[3];
      var d = 'M' + (b[0] - rx) + ' ' + (b[1] + 4) + ' C' + (b[0] - rx * .86) + ' ' + (b[1] - ry * .55) + ' ' + (b[0] - rx * .5) + ' ' + (b[1] - ry * .7) + ' ' + (b[0] - rx * .25) + ' ' + (b[1] - ry * .55) + ' C' + (b[0] - rx * .1) + ' ' + (b[1] - ry * 1.12) + ' ' + (b[0] + rx * .22) + ' ' + (b[1] - ry * .92) + ' ' + (b[0] + rx * .38) + ' ' + (b[1] - ry * .42) + ' C' + (b[0] + rx * .64) + ' ' + (b[1] - ry * .64) + ' ' + (b[0] + rx * .95) + ' ' + (b[1] - ry * .1) + ' ' + (b[0] + rx) + ' ' + (b[1] + 3) + ' C' + (b[0] + rx * .65) + ' ' + (b[1] + ry * .62) + ' ' + (b[0] + rx * .2) + ' ' + (b[1] + ry * .5) + ' ' + b[0] + ' ' + (b[1] + ry * .76) + ' C' + (b[0] - rx * .42) + ' ' + (b[1] + ry * .7) + ' ' + (b[0] - rx * .8) + ' ' + (b[1] + ry * .38) + ' ' + (b[0] - rx) + ' ' + (b[1] + 4) + 'Z';
      s += '<path d="' + d + '" fill="#0d2933" stroke="#061821" stroke-width="1.2" transform="rotate(' + b[4] + ' ' + b[0] + ' ' + b[1] + ')"/>';
      s += '<path d="M' + (b[0] - rx * .7) + ' ' + (b[1] - ry * .15) + ' C' + (b[0] - rx * .55) + ' ' + (b[1] - ry * .62) + ' ' + (b[0] - rx * .25) + ' ' + (b[1] - ry * .5) + ' ' + (b[0] - rx * .1) + ' ' + (b[1] - ry * .18) + ' C' + (b[0] - rx * .32) + ' ' + (b[1] + 1) + ' ' + (b[0] - rx * .55) + ' ' + (b[1] + 2) + ' ' + (b[0] - rx * .7) + ' ' + (b[1] - ry * .15) + 'Z" fill="#416f74" opacity=".52" transform="rotate(' + b[4] + ' ' + b[0] + ' ' + b[1] + ')"/>';
    }
    var sparks = [[29,35,2],[52,51,1.6],[11,72,1.5],[38,94,1.7],[65,116,1.5],[23,143,1.4],[62,161,1.3]];
    for (var j = 0; j < sparks.length; j++) s += dot(sparks[j][0], sparks[j][1], sparks[j][2], '#94bbae', '.5');
    return s + '</g>';
  }

  function snowPine(x, y, s) {
    return use('wm-pine', x, y, s) + '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#f5faf7" opacity=".92">' +
      '<path d="M8 45 C25 30 53 29 72 42 C55 49 27 51 8 45Z"/><path d="M-9 80 C14 66 48 67 70 80 C50 88 15 89 -9 80Z"/>' +
      '<path d="M16 113 C37 99 67 99 87 113 C66 121 37 122 16 113Z"/><path d="M14 150 C35 138 62 138 79 150 C59 158 32 159 14 150Z"/>' +
      '<path d="M38 170 C51 160 70 160 85 169 C69 176 52 177 38 170Z"/><path d="M13 70 C19 62 35 58 48 62 C35 65 24 68 13 70Z"/>' +
      '<path d="M36 187 C40 169 35 149 38 130 C41 149 43 169 41 187Z"/>' +
      '</g>';
  }

  function lotusSymbol() {
    var s = '<g id="wm-lotus">';
    var outer = 10, mid = 8, inner = 6, i;
    for (i = 0; i < outer; i++) s += '<ellipse cx="0" cy="-20" rx="8" ry="22" fill="' + (i % 2 ? '#e79ca4' : '#f0b1b0') + '" stroke="#a86470" stroke-width=".7" opacity=".95" transform="rotate(' + (i * 36) + ')"/>';
    for (i = 0; i < mid; i++) s += '<ellipse cx="0" cy="-14" rx="6" ry="17" fill="#f5c6bd" stroke="#b77a80" stroke-width=".6" transform="rotate(' + (i * 45 + 22) + ')"/>';
    for (i = 0; i < inner; i++) s += '<ellipse cx="0" cy="-9" rx="4" ry="11" fill="#fae0d0" transform="rotate(' + (i * 60 + 10) + ')"/>';
    s += '<circle r="5" fill="#e8b95a"/><path d="M-3 1 l1 -2 l1 2 l-1 2Z M2 -2 l1 -2 l1 2 l-1 2Z M2 2 l1 -1 l1 1 l-1 1Z" fill="#8d682c"/>';
    return s + '</g>';
  }

  function buildDefs() {
    var d = ['<defs>'];
    function lg(id, x1, y1, x2, y2, stops) {
      d.push('<linearGradient id="' + id + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + stops + '</linearGradient>');
    }
    function rg(id, stops, cx, cy, r) {
      d.push('<radialGradient id="' + id + '"' + (cx != null ? ' cx="' + cx + '" cy="' + cy + '" r="' + r + '"' : '') + '>' + stops + '</radialGradient>');
    }
    function st(c, o, p) { return '<stop offset="' + (p == null ? 0 : p) + '" stop-color="' + c + '"' + (o != null && o !== 1 ? ' stop-opacity="' + o + '"' : '') + '/>'; }
    lg('wm-bg', 0, 0, 0, 1, st('#04101a', 1, 0) + st('#0a2230', 1, .3) + st('#103440', 1, .58) + st('#0b2530', 1, .82) + st('#06131d', 1, 1));
    rg('wm-glowDusk', st('#f3ad5d', .42) + st('#d88f52', .16, .55) + st('#cf8550', 0, 1), '.5', '.55', '.5');
    rg('wm-glowJade', st('#4f9c88', .30) + st('#347b70', .10, .6) + st('#347b70', 0, 1), '.5', '.48', '.5');
    rg('wm-glowNight', st('#347e9c', .34) + st('#1f5873', .12, .6) + st('#1f5873', 0, 1), '.5', '.46', '.5');
    rg('wm-glowGold', st('#f0c578', .32) + st('#cc9b54', .10, .6) + st('#cc9b54', 0, 1), '.5', '.45', '.5');
    rg('wm-glowLotus', st('#e7aa86', .28) + st('#c18d70', .1, .6) + st('#c18d70', 0, 1), '.5', '.5', '.5');
    rg('wm-glowIce', st('#69b2ca', .27) + st('#3d7c98', .1, .6) + st('#3d7c98', 0, 1), '.5', '.46', '.5');
    rg('wm-haloDusk', st('#ffe5ac', .82) + st('#f3bd77', .28, .48) + st('#f3bd77', 0, 1));
    rg('wm-haloMoon', st('#f0f5e9', .58) + st('#d5e8e4', .18, .48) + st('#d5e8e4', 0, 1));
    rg('wm-haloGold', st('#ffe4a6', .72) + st('#f0c47b', .22, .52) + st('#f0c47b', 0, 1));
    rg('wm-haloRose', st('#ffe0b2', .62) + st('#f0b68b', .2, .5) + st('#f0b68b', 0, 1));
    rg('wm-haloIce', st('#d9f2f7', .55) + st('#98cbd9', .16, .5) + st('#98cbd8', 0, 1));
    rg('wm-sunDisc', st('#fff0c5', 1, 0) + st('#f5be72', 1, .52) + st('#d56e46', 1, 1), '.48', '.42', '.6');
    lg('wm-duskFar', 0, 0, .2, 1, st('#6c4a63') + st('#3a2c45', 1, 1));
    lg('wm-duskMid', 0, 0, .2, 1, st('#55384f') + st('#271f32', 1, 1));
    lg('wm-duskCliff', 0, 0, .25, 1, st('#302838') + st('#121722', 1, 1));
    lg('wm-duskWarm', 0, 0, .35, 1, st('#51313f') + st('#211b2a', 1, 1));
    lg('wm-jadeFar', 0, 0, .2, 1, st('#427b74') + st('#1a4240', 1, 1));
    lg('wm-jadeMain', 0, 0, .22, 1, st('#4f8d79') + st('#1d4c44', 1, 1));
    lg('wm-jadeDark', 0, 0, .22, 1, st('#254f49') + st('#0b262a', 1, 1));
    lg('wm-jadeLit', 0, 0, .3, 1, st('#8fc29a') + st('#35655a', 1, 1));
    lg('wm-nightFar', 0, 0, .2, 1, st('#3d607b') + st('#1e3a53', 1, 1));
    lg('wm-nightMain', 0, 0, .25, 1, st('#315870') + st('#122e43', 1, 1));
    lg('wm-nightCliff', 0, 0, .25, 1, st('#25465a') + st('#0a2333', 1, 1));
    lg('wm-nightLit', 0, 0, .25, 1, st('#6e9eb2') + st('#244a60', 1, 1));
    lg('wm-nightDeep', 0, 0, .3, 1, st('#16384a') + st('#061620', 1, 1));
    lg('wm-heavenRock', 0, 0, .25, 1, st('#667476') + st('#283247', 1, 1));
    lg('wm-heavenRock2', 0, 0, .25, 1, st('#8c8776') + st('#3d3e50', 1, 1));
    lg('wm-roofGold', 0, 0, .08, 1, st('#ffe2a0') + st('#d8a65f', 1, .42) + st('#8a5d32', 1, 1));
    lg('wm-roofGoldDark', 0, 0, .1, 1, st('#c2914d') + st('#6f4c2a', 1, 1));
    lg('wm-roofJade', 0, 0, .1, 1, st('#9ac2c4') + st('#4e7f8e', 1, .5) + st('#1b3e53', 1, 1));
    lg('wm-roofSnow', 0, 0, .1, 1, st('#d2e9ee') + st('#8bb5c7', 1, .5) + st('#456e87', 1, 1));
    lg('wm-metalGold', 0, 0, 1, 1, st('#ffeab5') + st('#c69550', 1, .55) + st('#79532d', 1, 1));
    lg('wm-jadePillar', 0, 0, 1, 0, st('#c8c6af') + st('#eef0dd', 1, .5) + st('#8da093', 1, 1));
    lg('wm-lotusFar', 0, 0, .2, 1, st('#3e706a') + st('#193f3d', 1, 1));
    lg('wm-lotusMain', 0, 0, .2, 1, st('#44786a') + st('#183d38', 1, 1));
    lg('wm-lotusLit', 0, 0, .25, 1, st('#88ad85') + st('#2d574b', 1, 1));
    lg('wm-snowFar', 0, 0, .25, 1, st('#769da9') + st('#345a70', 1, 1));
    lg('wm-snowMain', 0, 0, .28, 1, st('#f1f8f6') + st('#b3d3d8', 1, .45) + st('#638a9d', 1, 1));
    lg('wm-snowShadow', 0, 0, .25, 1, st('#78a5b8') + st('#355e77', 1, 1));
    lg('wm-snowIce', 0, 0, .25, 1, st('#cfeef4') + st('#5f8fa8', 1, 1));
    lg('wm-waterDusk', 0, 0, 0, 1, st('#d99763', .75) + st('#613549', .9, 1));
    lg('wm-waterJade', 0, 0, .3, 1, st('#7bd7c0') + st('#226c71', 1, .55) + st('#0b303a', 1, 1));
    lg('wm-waterNight', 0, 0, .3, 1, st('#5693aa') + st('#153b53', 1, .55) + st('#061b2b', 1, 1));
    lg('wm-waterLotus', 0, 0, .3, 1, st('#74bba5') + st('#236568', 1, .55) + st('#0b303d', 1, 1));
    lg('wm-waterIce', 0, 0, .3, 1, st('#bfe6ee') + st('#5485a2', 1, .55) + st('#1e3d5a', 1, 1));
    lg('wm-waterfall', 0, 0, .08, 1, st('#f4fcff', .96) + st('#bee6eb', .92, .5) + st('#6bb0c3', .7, 1));
    lg('wm-farRange', 0, 0, 0, 1, st('#2e5367', .82) + st('#102b3a', 1, 1));
    lg('wm-cloudLight', 0, 0, 0, 1, st('#f0e5d0', .58) + st('#a8c0bb', .28, .55) + st('#7b9fa2', 0, 1));
    lg('wm-cloudDark', 0, 0, 0, 1, st('#1b3c49', .8) + st('#0a1d2a', .4, .6) + st('#081723', 0, 1));
    lg('wm-cloudGold', 0, 0, 0, 1, st('#f6dfb1', .62) + st('#c4975f', .25, .55) + st('#b38a59', 0, 1));
    lg('wm-cloudIce', 0, 0, 0, 1, st('#d4eef3', .55) + st('#8bb8c8', .22, .55) + st('#6e9eaf', 0, 1));
    lg('wm-beamGold', 0, 1, 0, 0, st('#ffe3a6', .3, 0) + st('#ffe3a6', .07, .55) + st('#ffe3a6', 0, 1));
    lg('wm-beamBlue', 0, 1, 0, 0, st('#bfeafa', .22, 0) + st('#bfeafa', .05, .55) + st('#bfeafa', 0, 1));
    lg('wm-hazeBand', 0, 0, 0, 1, st('#a3c6c0', 0) + st('#a8c8c3', .18, .45) + st('#90b4b4', 0, 1));
    lg('wm-milky', 0, 0, 1, 0, st('#80bab6', 0) + st('#f3d69a', .38, .42) + st('#8bc6c2', .3, .72) + st('#80bab6', 0));
    d.push('<filter id="wm-blurXL" x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation="24"/></filter>');
    d.push('<filter id="wm-blurL" x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation="10"/></filter>');
    d.push('<filter id="wm-blurM" x="-35%" y="-90%" width="170%" height="280%"><feGaussianBlur stdDeviation="5"/></filter>');
    d.push('<filter id="wm-blurS" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="2"/></filter>');
    d.push('<filter id="wm-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".76" numOctaves="3" seed="23" result="n"/><feColorMatrix in="n" type="saturate" values="0"/></filter>');
    d.push('<mask id="wm-moonMask" maskUnits="userSpaceOnUse" x="770" y="190" width="170" height="150"><rect x="770" y="190" width="170" height="150" fill="#000"/><circle cx="842" cy="268" r="44" fill="#fff"/><circle cx="858" cy="258" r="39" fill="#000"/></mask>');
    d.push('<mask id="wm-moonMask2" maskUnits="userSpaceOnUse" x="1490" y="78" width="130" height="140"><rect x="1490" y="78" width="130" height="140" fill="#000"/><circle cx="1549" cy="140" r="35" fill="#fff"/><circle cx="1565" cy="129" r="32.5" fill="#000"/></mask>');
    d.push('<g id="wm-spark"><path d="M0 -10 C1 -3 3 -1 10 0 C3 1 1 3 0 10 C-1 3 -3 1 -10 0 C-3 -1 -1 -3 0 -10Z"/></g>');
    d.push('<g id="wm-spark8"><path d="M0 -12 L1.5 -1.5 L12 0 L1.5 1.5 L0 12 L-1.5 1.5 L-12 0 L-1.5 -1.5Z"/><path d="M-8 -8 L-1 -1 L-8 8 L1 1 L8 8 L1 -1 L8 -8 L-1 -1Z" opacity=".55"/></g>');
    d.push('<g id="wm-bird" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M0 4 C4 0 8 -1 12 3 C16 -1 20 0 24 4"/></g>');
    d.push('<g id="wm-crane"><path d="M-28 7 C-14 2 2 -2 15 0 C21 -8 27 -15 34 -16 C36 -12 31 -8 28 -4 C34 2 28 8 19 9 C5 11 -9 7 -20 10 C-25 11 -30 9 -28 7Z" fill="#f6f5e9" stroke="#45616b" stroke-width=".8"/><path d="M3 0 C-4 -11 -18 -17 -30 -14 C-19 -10 -9 -3 -2 3Z" fill="#dae7e4" stroke="#45616b" stroke-width=".7"/><path d="M-12 -7 C-18 -12 -25 -14 -30 -13 C-22 -10 -16 -6 -11 -2Z" fill="#2f4651" opacity=".8"/><path d="M28 -5 L43 -4 L28 -1Z" fill="#435660"/><circle cx="29" cy="-9" r="2" fill="#bd503a"/><path d="M15 5 C4 9 -8 8 -19 6" fill="none" stroke="#91a7a7" stroke-width=".8"/></g>');
    d.push('<g id="wm-cloud">');
    d.push('<path d="M0 32 C2 18 15 10 29 14 C33 0 51 -5 64 3 C77 -8 97 -3 101 13 C116 8 131 17 132 31 C147 38 143 56 127 58 C113 72 88 71 75 59 C58 72 33 69 25 56 C10 58 -3 44 0 32Z" fill="currentColor" fill-opacity=".13"/>');
    d.push('<path d="M8 39 C5 26 21 18 34 25 C37 8 60 8 65 24 C77 20 91 27 94 39 C109 34 122 44 119 56 C134 60 129 72 114 71 C97 83 71 78 61 66 C42 80 19 71 16 59 C3 59 -3 47 8 39Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-opacity=".58" stroke-linejoin="round"/>');
    d.push('<g fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" opacity=".52"><path d="M28 45 C25 34 42 29 48 39 C53 49 39 57 34 48"/><path d="M69 38 C75 25 96 27 97 40 C96 50 83 54 79 45"/><path d="M101 60 C113 56 122 63 117 71"/><path d="M16 61 C33 67 49 68 62 62"/></g>');
    d.push('</g>');
    d.push(mapleSymbol());
    d.push(peachSymbol());
    d.push(pineSymbol());
    d.push(lotusSymbol());
    d.push('<g id="wm-lotus-bud"><path d="M0 0 C-11 -11 -9 -30 0 -40 C9 -30 11 -11 0 0Z" fill="#eaa0a8" stroke="#a66370" stroke-width=".8"/><path d="M0 -2 C-4 -14 -3 -28 0 -37 C5 -26 5 -13 0 -2Z" fill="#f6c9be"/><path d="M0 0 C-3 -9 -2 -20 0 -27 C3 -19 4 -9 0 0Z" fill="#fbe4d8" opacity=".8"/></g>');
    d.push('<g id="wm-lantern"><path d="M0 0 V8" stroke="#9a713f" stroke-width="1.2" fill="none"/><path d="M-7 8 H7 L10 22 H-10Z" fill="#d5593f" stroke="#f2cb83" stroke-width="1"/><path d="M-7 8 H7 M-10 22 H10" stroke="#f8dc9f" stroke-width="1.6"/><ellipse cx="0" cy="15" rx="3" ry="5" fill="#ffe4a2" opacity=".85"/><path d="M0 22 V34 M-3 34 H3" stroke="#d7a65d" stroke-width="1.2" fill="none"/><circle cx="0" cy="37" r="2.4" fill="#e6b25f"/></g>');
    d.push('<g id="wm-stone-lantern"><path d="M-11 0 H11 L8 5 H-8Z" fill="#5a7177" stroke="#122d3a" stroke-width="1"/><path d="M-3 0 V-25 H3 V0Z" fill="#607a80" stroke="#122d3a" stroke-width="1"/><path d="M-9 -25 H9 L11 -38 H-11Z" fill="#f0cb86" stroke="#193540" stroke-width="1.2"/><path d="M-14 -38 L0 -49 L14 -38Z" fill="#365869" stroke="#112a38" stroke-width="1.2"/><path d="M-6 -37 V-26 M6 -37 V-26" stroke="#173341" stroke-width="1" opacity=".7" fill="none"/></g>');
    d.push('<g id="wm-lily"><path d="M-38 0 C-37 -9 -20 -1 -2 -4 C-18 -12 -44 -20 -41 -29 C-36 -42 -9 -38 6 -45 C0 -31 14 -39 36 -36 C47 -34 49 -24 34 -18 C22 -13 4 -5 -2 -4 C19 -8 43 -11 47 -3 C51 6 22 10 5 8 C-12 13 -34 10 -38 0Z" fill="currentColor" fill-opacity=".76" stroke="#112f35" stroke-width="1.2"/><g fill="none" stroke="#9cc9ba" stroke-width="1" opacity=".32"><path d="M-30 -8 L5 -15 L34 -26"/><path d="M-22 -4 L2 -8 L33 -9"/><path d="M-1 -7 L5 -15 L0 -27"/></g></g>');
    d.push('</defs>');
    return d.join('');
  }

  /* ---------- 全幅天幕：云海、远山、星野、光晕 ---------- */
  function backgroundArt() {
    var p = [];
    p.push('<rect width="1600" height="900" fill="url(#wm-bg)"/>');
    p.push('<ellipse cx="172" cy="572" rx="440" ry="360" fill="url(#wm-glowDusk)"/>');
    p.push('<ellipse cx="455" cy="304" rx="360" ry="300" fill="url(#wm-glowJade)"/>');
    p.push('<ellipse cx="730" cy="412" rx="360" ry="330" fill="url(#wm-glowNight)"/>');
    p.push('<ellipse cx="972" cy="212" rx="320" ry="260" fill="url(#wm-glowGold)"/>');
    p.push('<ellipse cx="1192" cy="474" rx="330" ry="300" fill="url(#wm-glowLotus)"/>');
    p.push('<ellipse cx="1450" cy="310" rx="280" ry="290" fill="url(#wm-glowIce)"/>');
    // 天河：从左上漫过中天，向右上收束
    p.push('<path d="M84 338 C236 238 367 196 514 177 C687 154 832 181 1012 128 C1181 78 1361 92 1536 42 C1380 130 1198 152 1040 179 C853 211 693 197 522 224 C347 251 214 292 84 338Z" fill="url(#wm-milky)" opacity=".45" filter="url(#wm-blurL)"/>');
    p.push('<path d="M200 306 C360 228 506 202 671 184 C805 170 943 173 1092 124" fill="none" stroke="#d7e9df" stroke-width="1.2" stroke-dasharray="1 19" stroke-linecap="round" opacity=".35"/>');
    p.push('<path d="M1010 120 C1174 68 1360 77 1540 26" fill="none" stroke="#d7e9df" stroke-width="1.1" stroke-dasharray="1 25" stroke-linecap="round" opacity=".24"/>');
    // 星野
    var rnd = rng(9137), i, x, y, r;
    for (i = 0; i < 95; i++) {
      x = 24 + rnd() * 1552; y = 26 + rnd() * 330; r = .55 + rnd() * 1.5;
      p.push(dot(x.toFixed(1), y.toFixed(1), r.toFixed(2), i % 5 === 0 ? '#ffe8b8' : '#cfe6e2', (.2 + rnd() * .5).toFixed(2)));
    }
    var sp = [[612,112,.55],[709,76,.46],[817,142,.4],[1076,68,.48],[1175,114,.36],[1340,84,.84],[1457,91,.46],[1540,60,.36],[538,93,.48],[390,118,.36],[242,90,.36],[1570,210,.38]];
    for (i = 0; i < sp.length; i++) p.push(star(sp[i][0], sp[i][1], sp[i][2], '#f7e0ad', '.62'));
    // 极光（玉虚方向）
    p.push('<path d="M1306 24 C1344 110 1332 186 1388 256 C1418 296 1410 338 1428 376" fill="none" stroke="#7bd2e8" stroke-opacity=".22" stroke-width="42" stroke-linecap="round" filter="url(#wm-blurXL)"/>');
    p.push('<path d="M1362 12 C1384 88 1371 151 1408 212 C1437 260 1430 308 1462 346" fill="none" stroke="#a8d7ee" stroke-opacity=".13" stroke-width="24" stroke-linecap="round" filter="url(#wm-blurL)"/>');
    p.push('<path d="M1298 28 C1336 105 1326 176 1378 246" fill="none" stroke="#abe8f5" stroke-opacity=".3" stroke-width="1.2" stroke-dasharray="1 15" stroke-linecap="round"/>');
    // 远山：青黛色剪影与淡雾
    p.push('<path d="M-20 580 L22 518 L48 545 L88 470 L119 512 L146 490 L184 542 L222 496 L253 532 L287 480 L316 516 L351 492 L389 546 L430 504 L461 525 L499 476 L535 535 L574 500 L612 542 L652 505 L684 537 L720 490 L754 524 L790 478 L824 520 L856 486 L893 526 L934 488 L970 513 L1010 468 L1048 517 L1084 498 L1123 535 L1166 486 L1202 521 L1237 476 L1273 515 L1314 478 L1350 516 L1394 458 L1430 489 L1472 426 L1505 460 L1541 408 L1574 452 L1610 424 L1620 612 L-20 612Z" fill="url(#wm-farRange)" opacity=".46"/>');
    p.push('<path d="M-20 604 L42 566 L92 588 L148 540 L192 572 L244 544 L292 583 L350 548 L404 586 L462 550 L512 590 L570 563 L627 592 L686 552 L740 590 L799 557 L854 590 L916 555 L975 593 L1034 558 L1091 590 L1156 548 L1216 587 L1268 552 L1332 588 L1394 548 L1455 586 L1514 529 L1560 567 L1610 536 L1620 670 L-20 670Z" fill="#173343" opacity=".62"/>');
    p.push('<path d="M-20 658 C210 636 405 663 607 646 C809 629 1005 654 1220 633 C1371 619 1510 643 1620 621 L1620 748 L-20 748Z" fill="url(#wm-hazeBand)"/>');
    // 远处光柱 / 雾带
    p.push('<ellipse cx="238" cy="568" rx="230" ry="64" fill="#f6bf7c" opacity=".13" filter="url(#wm-blurXL)"/>');
    p.push('<ellipse cx="960" cy="350" rx="240" ry="56" fill="#f1d293" opacity=".12" filter="url(#wm-blurXL)"/>');
    p.push('<ellipse cx="1188" cy="566" rx="228" ry="60" fill="#e7b28f" opacity=".1" filter="url(#wm-blurXL)"/>');
    p.push('<ellipse cx="1442" cy="420" rx="190" ry="60" fill="#b4e0ea" opacity=".1" filter="url(#wm-blurXL)"/>');
    // 底部前景云海
    p.push('<path d="M-30 820 C94 771 222 805 328 779 C480 742 596 801 743 779 C887 758 1003 790 1148 762 C1294 733 1441 791 1630 738 L1630 940 L-30 940Z" fill="url(#wm-cloudDark)"/>');
    p.push('<path d="M-20 866 C135 827 255 851 406 825 C548 800 664 838 812 822 C973 805 1086 833 1233 811 C1383 789 1502 818 1620 790" fill="none" stroke="#d9b77f" stroke-opacity=".14" stroke-width="2" stroke-linecap="round"/>');
    return p.join('');
  }

  function compassArt() {
    var p = [], i, a;
    p.push('<g transform="translate(700 124)" opacity=".72">');
    p.push('<circle r="39" fill="#0d2633" fill-opacity=".38" stroke="#d7b370" stroke-opacity=".5" stroke-width="1.1"/><circle r="30" fill="none" stroke="#d7b370" stroke-opacity=".32" stroke-width=".9" stroke-dasharray="1 5"/>');
    for (i = 0; i < 16; i++) {
      a = i * Math.PI / 8;
      p.push('<line x1="' + (Math.cos(a) * (i % 2 === 0 ? 32 : 35)).toFixed(1) + '" y1="' + (Math.sin(a) * (i % 2 === 0 ? 32 : 35)).toFixed(1) + '" x2="' + (Math.cos(a) * 40).toFixed(1) + '" y2="' + (Math.sin(a) * 40).toFixed(1) + '" stroke="#e0bd7d" stroke-width="1" opacity=".55"/>');
    }
    p.push('<path d="M0 -38 L6 -6 L36 0 L6 6 L0 38 L-6 6 L-36 0 L-6 -6Z" fill="#e2bf7e" fill-opacity=".08" stroke="#e6c88c" stroke-width="1" opacity=".82"/><path d="M0 -38 L4.5 -5 L0 0Z" fill="#c45c40" opacity=".86"/>');
    p.push('<text x="0" y="-48" text-anchor="middle" font-size="14" fill="#e9d7b7" opacity=".82">北</text></g>');
    return p.join('');
  }

  function roadsArt() {
    var done = 'M 150 450 C 104 402 76 347 112 292 C 148 239 220 264 270 273 C 300 279 319 283 330 289';
    var s12 = 'M 330 366 C 360 412 419 397 456 421 C 506 453 547 501 591 486 C 620 476 634 441 616 407';
    var s23 = 'M 686 390 C 718 360 756 364 773 391 C 792 426 827 418 834 391 C 841 361 816 337 835 305 C 852 278 879 304 888 331';
    var s34 = 'M 958 334 C 996 343 1024 368 1030 398 C 1038 437 1050 464 1062 451 C 1068 444 1066 440 1060 438';
    var s45 = 'M 1094 476 C 1080 525 1108 554 1142 566 C 1188 586 1233 573 1267 594 C 1308 619 1348 583 1356 548 C 1364 514 1338 488 1354 454 C 1368 424 1376 400 1382 382';
    var p = ['<g id="wmRoads" aria-hidden="true">'];
    p.push('<path class="wm-road-bed" d="' + done + '"/><path class="wm-road-done" d="' + done + '"/><path class="wm-road-glow" d="' + done + '"/>');
    var rest = [s12, s23, s34, s45];
    for (var i = 0; i < rest.length; i++) p.push('<path class="wm-road-bed is-locked" d="' + rest[i] + '"/><path class="wm-road-dash" d="' + rest[i] + '"/>');
    p.push('<g fill="#fff1c2" opacity=".85"><circle cx="100" cy="340" r="2.2"/><circle cx="135" cy="262" r="1.8"/><circle cx="230" cy="266" r="2"/><circle cx="290" cy="279" r="1.6"/><circle cx="380" cy="400" r="1.7"/><circle cx="440" cy="411" r="1.8"/><circle cx="532" cy="482" r="1.6"/><circle cx="599" cy="486" r="1.5"/><circle cx="620" cy="428" r="1.4"/><circle cx="724" cy="366" r="1.7"/><circle cx="772" cy="394" r="1.5"/><circle cx="820" cy="424" r="1.7"/><circle cx="834" cy="376" r="1.5"/><circle cx="828" cy="318" r="1.7"/><circle cx="870" cy="300" r="1.4"/><circle cx="989" cy="354" r="1.5"/><circle cx="1028" cy="406" r="1.6"/><circle cx="1044" cy="451" r="1.4"/><circle cx="1098" cy="525" r="1.5"/><circle cx="1130" cy="563" r="1.5"/><circle cx="1181" cy="581" r="1.6"/><circle cx="1247" cy="588" r="1.4"/><circle cx="1302" cy="606" r="1.5"/><circle cx="1351" cy="567" r="1.4"/><circle cx="1355" cy="522" r="1.5"/><circle cx="1365" cy="415" r="1.4"/></g>');
    p.push('</g>');
    return p.join('');
  }

  function overlayArt() {
    return '<rect width="1600" height="900" filter="url(#wm-grain)" opacity=".075" style="mix-blend-mode:overlay" pointer-events="none"/>';
  }

  /* === ZONES BELOW === */

  /* 序章 · 落霞谷：夕照群山、枫林、古道、古亭与暖色暮霭 */
  function zoneDusk() {
    var p = [], i;
    p.push('<g id="wmZoneDusk" data-zone="prologue">');
    // 夕照与天光
    p.push('<circle cx="238" cy="566" r="215" fill="url(#wm-glowDusk)"/>');
    p.push('<circle cx="238" cy="566" r="122" fill="url(#wm-haloDusk)"/>');
    p.push('<circle cx="238" cy="566" r="88" fill="none" stroke="#ffe0a4" stroke-opacity=".16" stroke-width="1.2"/>');
    p.push('<circle cx="238" cy="566" r="72" fill="url(#wm-sunDisc)"/>');
    p.push('<path d="M177 562 C204 543 274 540 303 555" fill="none" stroke="#fff0c4" stroke-opacity=".4" stroke-width="2.2" stroke-linecap="round"/>');
    p.push('<path d="M166 574 C201 589 268 590 315 575" fill="none" stroke="#a95242" stroke-opacity=".27" stroke-width="5" stroke-linecap="round"/>');
    p.push('<path d="M-10 506 L156 148 L268 179 L286 498Z" fill="url(#wm-beamGold)" opacity=".8"/>');
    p.push('<path d="M193 497 L257 120 L395 147 L302 524Z" fill="url(#wm-beamGold)" opacity=".55"/>');
    p.push('<path d="M298 571 L512 688 L472 774 L248 628Z" fill="url(#wm-beamGold)" opacity=".44"/>');
    // 飞鸟
    p.push('<g color="#2a202b" opacity=".72"><use href="#wm-bird" transform="translate(146 474) scale(.95)"/><use href="#wm-bird" transform="translate(177 455) scale(.62)"/><use href="#wm-bird" transform="translate(280 448) scale(.76)"/><use href="#wm-bird" transform="translate(319 481) scale(.52)"/></g>');
    // 远山
    p.push('<path d="M-20 653 L20 604 L43 625 L68 563 L90 598 L114 574 L143 611 L170 573 L197 603 L226 561 L252 591 L281 560 L308 601 L336 573 L360 598 L390 579 L429 630 L429 710 L-20 710Z" fill="url(#wm-duskFar)" opacity=".63"/>');
    p.push('<g fill="none" stroke="#ffcd97" stroke-opacity=".24" stroke-width="1.4" stroke-linecap="round"><path d="M68 563 L81 585 M114 574 L126 595 M170 573 L183 592 M226 561 L238 579 M281 560 L293 583 M336 573 L347 589"/></g>');
    p.push('<path d="M-20 690 C30 680 78 688 126 680 C152 663 168 649 192 641 C220 654 246 645 273 630 C302 647 324 652 348 638 C372 652 397 667 427 652 L452 699 L-20 714Z" fill="url(#wm-duskMid)" opacity=".9"/>');
    p.push('<g fill="none" stroke="#efba8a" stroke-opacity=".25" stroke-width="1.5" stroke-linecap="round"><path d="M126 680 C150 676 165 663 190 650 C215 660 238 655 261 641 M287 637 C312 650 330 655 349 646"/></g>');
    p.push('<ellipse cx="175" cy="688" rx="196" ry="27" fill="#f1c28d" opacity=".17" filter="url(#wm-blurL)"/>');
    // 前景山崖
    p.push('<path d="M-30 767 C8 746 39 726 68 704 C97 682 124 695 150 718 C169 737 197 735 222 755 C246 776 282 789 324 800 L358 910 L-30 910Z" fill="url(#wm-duskCliff)"/>');
    p.push('<g fill="none" stroke-linecap="round"><path d="M68 704 C74 730 69 756 86 787 C104 817 127 842 155 865" stroke="#bb7e5e" stroke-opacity=".42" stroke-width="2"/><path d="M150 718 C155 741 167 762 188 781 M222 755 C233 777 250 794 277 810" stroke="#c38868" stroke-opacity=".30" stroke-width="1.8"/><path d="M-10 791 C30 781 60 787 89 800 C113 811 136 818 162 817" stroke="#ffd39e" stroke-opacity=".17" stroke-width="1.4"/></g>');
    // 石台（古亭所立之崖）
    p.push('<path d="M249 701 C271 680 303 670 331 682 L368 707 L382 752 L291 768 L244 740Z" fill="#2b2331" stroke="#9c7456" stroke-opacity=".38" stroke-width="1.4"/>');
    p.push('<path d="M269 704 C292 691 315 687 342 696 L360 710" fill="none" stroke="#f0bf87" stroke-opacity=".34" stroke-width="1.5"/>');
    // 古亭（重檐、鸱吻、瓦垄、雕窗、灯笼）
    p.push('<g transform="translate(314 603)">');
    p.push('<ellipse cx="0" cy="96" rx="61" ry="11" fill="#0b131d" opacity=".55"/>');
    p.push('<path d="M-45 88 H45 L54 100 H-55Z" fill="#342b38" stroke="#c59a68" stroke-width="1.4"/><path d="M-36 90 H36" fill="none" stroke="#f5d398" stroke-opacity=".65" stroke-width="1.4"/>');
    p.push('<rect x="-30" y="47" width="60" height="42" fill="#322938" stroke="#b88a60" stroke-width="1.3"/>');
    p.push('<rect x="-23" y="56" width="46" height="25" fill="#191d27" stroke="#8d6b4c" stroke-width="1"/>');
    p.push('<rect x="-19" y="59" width="38" height="19" fill="#f1b860" opacity=".68"/><g fill="none" stroke="#4a3028" stroke-width="1.2" opacity=".8"><path d="M-12 59 V78 M-4 59 V78 M5 59 V78 M13 59 V78 M-19 66 H19 M-19 72 H19"/></g>');
    p.push('<rect x="-28" y="45" width="56" height="5" fill="#a7774a"/><rect x="-34" y="87" width="68" height="4" fill="#a7774a"/>');
    p.push('<path d="M-53 48 C-33 43 -18 31 -10 17 L-3 10 H6 L13 17 C22 31 36 43 53 48 C31 44 -29 44 -53 48Z" fill="url(#wm-roofGold)" stroke="#301d18" stroke-width="1.4" stroke-linejoin="round"/>');
    p.push('<g fill="none" stroke="#ffe8ad" stroke-width="1" opacity=".44" stroke-linecap="round"><path d="M-12 19 C-24 31 -38 41 -49 45 M0 11 V42 M12 19 C24 31 38 41 49 45"/></g>');
    p.push('<path d="M-53 48 C-61 45 -62 38 -54 35 M53 48 C61 45 62 38 54 35" fill="none" stroke="#d6a65e" stroke-width="2" stroke-linecap="round"/>');
    p.push('<path d="M-54 35 C-58 31 -57 27 -53 26 M54 35 C58 31 57 27 53 26" fill="none" stroke="#e7bd76" stroke-width="1.3" stroke-linecap="round"/>');
    p.push('<rect x="-17" y="10" width="34" height="35" fill="#2e2735" stroke="#b68b61" stroke-width="1.2"/>');
    p.push('<rect x="-12" y="15" width="24" height="16" fill="#f4bd67" opacity=".66"/><g fill="none" stroke="#4c3028" stroke-width="1.1" opacity=".75"><path d="M-5 15 V31 M3 15 V31 M-12 22 H12"/></g>');
    p.push('<path d="M-36 15 C-22 10 -10 2 -5 -10 L0 -16 L5 -16 L10 -10 C15 2 26 10 36 15 C20 11 -21 11 -36 15Z" fill="url(#wm-roofGold)" stroke="#301d18" stroke-width="1.4" stroke-linejoin="round"/>');
    p.push('<path d="M-36 15 C-44 12 -45 6 -37 4 M36 15 C44 12 45 6 37 4" fill="none" stroke="#d6a65e" stroke-width="1.9" stroke-linecap="round"/>');
    p.push('<path d="M0 -16 V-34 M-4 -28 H4" fill="none" stroke="#e3b66e" stroke-width="1.8" stroke-linecap="round"/><circle cx="0" cy="-37" r="3.2" fill="#f8d894"/><circle cx="0" cy="-37" r="10" fill="#ffdc96" opacity=".18"/>');
    p.push('<g fill="#ffe2a7" opacity=".8"><circle cx="-25" cy="49" r="1.2"/><circle cx="26" cy="49" r="1.2"/><circle cx="-8" cy="18" r="1.1"/><circle cx="8" cy="18" r="1.1"/><circle cx="0" cy="-8" r="1.1"/></g>');
    p.push('<use href="#wm-lantern" transform="translate(-42 46) scale(.66)"/><use href="#wm-lantern" transform="translate(42 46) scale(.66)"/><circle cx="-42" cy="56" r="19" fill="#ffd786" opacity=".15"/><circle cx="42" cy="56" r="19" fill="#ffd786" opacity=".15"/>');
    p.push('<path d="M-30 94 C-28 104 -26 112 -23 119 M30 94 C27 104 25 112 22 119" fill="none" stroke="#9a7355" stroke-width="3" stroke-linecap="round"/>');
    p.push('</g>');
    // 从崖上下来的石阶
    p.push('<path d="M269 697 L301 705 L302 712 L255 703Z" fill="#3e313d" stroke="#b88e63" stroke-width="1"/><path d="M255 703 L289 712 L286 720 L242 711Z" fill="#372d3a" stroke="#a6815d" stroke-width="1"/><path d="M242 711 L273 720 L268 729 L228 719Z" fill="#302936" stroke="#9c7958" stroke-width="1"/>');
    // 山下古道与灵溪
    p.push('<path d="M360 870 C333 831 307 814 284 787 C254 752 253 713 278 691 C297 675 315 659 326 639" fill="none" stroke="#0b1720" stroke-opacity=".6" stroke-width="22" stroke-linecap="round"/>');
    p.push('<path d="M360 870 C333 831 307 814 284 787 C254 752 253 713 278 691 C297 675 315 659 326 639" fill="none" stroke="url(#wm-waterDusk)" stroke-width="12" stroke-linecap="round"/>');
    p.push('<path d="M348 855 C322 824 299 808 278 784 C252 752 254 718 278 696 C296 679 315 662 324 644" fill="none" stroke="#ffe1a5" stroke-opacity=".65" stroke-width="1.6" stroke-linecap="round"/>');
    // 石拱桥
    p.push('<path d="M170 787 C190 755 247 751 276 778 L274 792 C246 766 194 770 178 804Z" fill="#2b2632" stroke="#c59f6a" stroke-width="1.4" stroke-linejoin="round"/>');
    p.push('<path d="M183 778 C202 758 242 756 266 773" fill="none" stroke="#f2c98e" stroke-opacity=".5" stroke-width="1.5"/><g fill="none" stroke="#987453" stroke-width="1.3"><path d="M192 765 V779 M208 758 V773 M229 756 V772 M248 760 V776 M263 768 V783"/></g>');
    // 枫林
    p.push(use('wm-maple', 30, 725, 1.16));
    p.push(use('wm-maple', 91, 684, .78));
    p.push(use('wm-maple', 5, 768, .86));
    p.push(use('wm-maple', 262, 713, .62));
    p.push(use('wm-maple', 170, 686, .42));
    // 前景枫枝
    p.push('<g opacity=".92">' + leafShape(30, 845, 1.25, -38, '#5d2529', '.9') + leafShape(48, 878, 1.1, -15, '#7b322d', '.9') + leafShape(94, 858, .9, 23, '#4e2328', '.86') + leafShape(8, 885, .8, -61, '#8f3a2d', '.82') + '</g>');
    // 石灯与光尘
    p.push('<g transform="translate(201 792) scale(.7)"><use href="#wm-stone-lantern"/><circle cx="0" cy="-31" r="28" fill="#ffd17f" opacity=".15"/></g>');
    for (i = 0; i < 18; i++) {
      var fx = [88, 113, 146, 186, 224, 268, 302, 334, 362, 122, 158, 240, 278, 327, 74, 207, 295, 345][i];
      var fy = [622, 593, 667, 628, 710, 651, 624, 695, 618, 559, 739, 775, 612, 758, 700, 670, 577, 673][i];
      p.push(dot(fx, fy, i % 3 === 0 ? 2.2 : 1.4, i % 2 ? '#ffd78c' : '#ffbd78', '.68'));
      if (i % 4 === 0) p.push('<circle cx="' + fx + '" cy="' + fy + '" r="8" fill="#ffd78c" opacity=".1"/>');
    }
    var fl = [[110,600,20],[147,634,-28],[188,578,34],[238,632,-14],[286,581,24],[336,598,-22],[78,629,32],[310,667,37],[224,606,40]];
    for (i = 0; i < fl.length; i++) p.push(leafShape(fl[i][0], fl[i][1], .55 + (i % 3) * .12, fl[i][2], i % 2 ? '#e4864b' : '#be5739', '.74'));
    p.push('<g fill="none" stroke="#ffd9a5" stroke-opacity=".15" stroke-width="12" stroke-linecap="round" filter="url(#wm-blurL)"><path d="M20 627 C100 616 170 628 246 618"/><path d="M130 727 C190 714 234 720 288 729"/></g>');
    p.push('</g>');
    return p.join('');
  }
  /* 第一章 · 花果山：翠峰、悬瀑、水帘洞、桃林与晨光 */
  function zoneHuaguo() {
    var p = [], i;
    p.push('<g id="wmZoneHuaguo" data-zone="huaguoshan">');
    p.push('<circle cx="532" cy="302" r="300" fill="url(#wm-glowJade)"/>');
    p.push('<circle cx="613" cy="151" r="122" fill="url(#wm-haloDusk)" opacity=".64"/>');
    p.push('<circle cx="613" cy="151" r="45" fill="#ffe2a0" opacity=".96"/><circle cx="613" cy="151" r="59" fill="none" stroke="#ffe4ae" stroke-opacity=".21" stroke-width="1.2"/>');
    p.push('<path d="M335 398 L538 77 L749 389Z" fill="url(#wm-beamGold)" opacity=".42"/>');
    p.push('<g color="#213d3a" opacity=".7"><use href="#wm-bird" transform="translate(650 231) scale(.9)"/><use href="#wm-bird" transform="translate(676 216) scale(.62)"/><use href="#wm-bird" transform="translate(306 205) scale(.7)"/><use href="#wm-crane" transform="translate(667 294) scale(.55) rotate(-12)"/></g>');
    // 远峰
    p.push('<path d="M254 456 L286 377 L312 398 L341 310 L368 342 L398 266 L425 304 L457 242 L486 285 L516 237 L548 292 L579 251 L610 314 L642 274 L675 340 L700 303 L739 387 L746 454Z" fill="url(#wm-jadeFar)" opacity=".48"/>');
    p.push('<g fill="none" stroke="#d8ebc4" stroke-linecap="round" stroke-width="1.4" opacity=".28"><path d="M341 310 L353 335 M398 266 L412 293 M457 242 L470 270 M516 237 L529 265 M579 251 L591 279 M642 274 L654 297 M700 303 L712 327"/></g>');
    // 主峰 · 左
    p.push('<path d="M300 464 C325 391 343 322 368 256 C386 212 402 165 424 121 C443 136 454 163 463 193 C479 244 473 301 488 366 C494 403 505 436 521 464Z" fill="url(#wm-jadeMain)" stroke="#082222" stroke-width="2.2" stroke-linejoin="round"/>');
    p.push('<path d="M424 121 C408 157 394 191 382 227 C369 266 359 309 347 353 L362 362 C374 317 388 273 402 236 C415 199 430 159 442 139Z" fill="#b7dca6" opacity=".22"/>');
    p.push('<path d="M424 121 C412 167 405 211 391 255 C379 295 369 333 362 378 M446 164 C438 208 446 253 432 300 C424 332 430 372 440 408 M383 226 L370 255 M410 271 L398 300 M456 307 L446 340 M369 350 L357 380 M336 394 L323 417" fill="none" stroke="#072924" stroke-opacity=".5" stroke-width="1.7" stroke-linecap="round"/>');
    p.push('<path d="M424 121 C408 150 397 181 384 216 M416 146 L404 171 M403 187 L391 222 M452 170 C445 214 452 250 443 282" fill="none" stroke="#e2edb4" stroke-opacity=".46" stroke-width="1.4" stroke-linecap="round"/>');
    p.push('<g fill="#0e3432" opacity=".8"><path d="M348 337 l8 -16 l8 16 l-4 -3 l-4 9Z"/><path d="M373 293 l7 -14 l7 14 l-3 -3 l-4 8Z"/><path d="M402 226 l6 -13 l6 13 l-3 -2 l-3 7Z"/><path d="M332 388 l7 -15 l7 15 l-3 -3 l-4 8Z"/><path d="M401 354 l6 -14 l6 14 l-3 -3 l-3 8Z"/><path d="M458 249 l6 -13 l7 13 l-4 -2 l-3 8Z"/><path d="M436 392 l6 -13 l6 13 l-3 -3 l-3 8Z"/></g>');
    p.push('<g fill="#8fbf96" opacity=".31"><path d="M352 356 C366 350 380 352 394 359 C382 361 365 362 352 356Z"/><path d="M405 310 C417 303 432 306 443 314 C430 317 415 316 405 310Z"/><path d="M364 388 C379 381 393 384 407 391 C391 394 377 394 364 388Z"/></g>');
    // 主峰 · 右
    p.push('<path d="M463 466 C483 390 501 327 528 269 C543 232 559 181 579 147 C597 154 612 182 622 216 C638 267 648 330 662 389 C668 418 680 447 699 474 L463 474Z" fill="url(#wm-jadeDark)" stroke="#082222" stroke-width="2.2" stroke-linejoin="round"/>');
    p.push('<path d="M579 147 C581 177 589 199 598 226 C611 264 625 306 632 352 L619 356 C606 312 595 272 583 239 C573 210 568 180 565 159Z" fill="#b6dca7" opacity=".23"/>');
    p.push('<path d="M579 147 C572 185 566 220 557 254 C548 289 543 327 538 370 M592 179 C589 215 584 245 587 279 M621 229 C619 258 625 289 633 318 M562 354 L551 383 M641 358 L651 393" fill="none" stroke="#062722" stroke-opacity=".5" stroke-width="1.7" stroke-linecap="round"/>');
    p.push('<path d="M579 147 C589 169 598 192 606 216 M592 195 C600 223 608 249 617 276" fill="none" stroke="#ecdfaa" stroke-opacity=".4" stroke-width="1.4" stroke-linecap="round"/>');
    p.push('<g fill="#0c2f2f" opacity=".82"><path d="M596 251 l6 -13 l6 13 l-3 -2 l-3 8Z"/><path d="M624 292 l6 -12 l6 12 l-3 -2 l-3 8Z"/><path d="M557 316 l6 -13 l6 13 l-3 -3 l-3 8Z"/><path d="M612 337 l6 -13 l6 13 l-3 -2 l-3 8Z"/><path d="M649 345 l6 -13 l6 13 l-3 -2 l-3 8Z"/><path d="M640 409 l6 -13 l6 13 l-3 -2 l-3 8Z"/></g>');
    p.push('<g fill="#9ac79d" opacity=".26"><path d="M534 372 C549 365 563 368 577 376 C562 379 548 378 534 372Z"/><path d="M584 280 C596 274 608 277 618 284 C606 287 595 286 584 280Z"/><path d="M649 385 C660 379 671 382 680 389 C670 391 660 390 649 385Z"/></g>');
    // 水帘洞（洞门被飞瀑半掩）
    p.push('<path d="M535 391 C532 337 547 297 575 289 C605 296 623 333 623 392Z" fill="#071d22"/>');
    p.push('<path d="M540 391 C538 342 552 303 576 295 C600 302 618 337 618 392" fill="none" stroke="#9ac3ac" stroke-opacity=".55" stroke-width="2.3"/>');
    p.push('<path d="M549 389 C548 350 558 319 576 308 C594 318 605 350 606 390" fill="none" stroke="#325e5a" stroke-opacity=".65" stroke-width="1.4"/>');
    p.push('<g fill="#f6d78f" opacity=".62"><circle cx="575" cy="354" r="2.3"/><circle cx="585" cy="337" r="1.2"/><circle cx="568" cy="373" r="1.1"/></g>');
    // 瀑布三段
    p.push('<path d="M545 169 C542 194 544 221 551 244 L570 245 C567 219 568 192 567 168Z" fill="url(#wm-waterfall)" opacity=".95"/>');
    p.push('<path d="M551 248 C548 270 548 292 553 311 L580 311 C577 290 577 269 574 248Z" fill="url(#wm-waterfall)" opacity=".93"/>');
    p.push('<path d="M552 315 C548 338 550 360 555 382 L590 382 C588 357 587 337 583 315Z" fill="url(#wm-waterfall)" opacity=".94"/>');
    p.push('<g fill="none" stroke="#fff" stroke-linecap="round" opacity=".78"><path d="M553 176 C551 200 552 222 557 240 M561 176 C560 199 563 222 564 240" stroke-width="1.5"/><path d="M556 254 C554 272 555 291 559 307 M566 254 C565 274 568 292 570 308" stroke-width="1.3"/><path d="M560 322 C556 342 559 362 562 379 M573 322 C572 342 577 361 579 378 M583 330 C584 348 585 364 586 378" stroke-width="1.3"/></g>');
    p.push('<g fill="#e2f1e7" opacity=".34"><ellipse cx="560" cy="247" rx="21" ry="7" filter="url(#wm-blurS)"/><ellipse cx="568" cy="313" rx="24" ry="8" filter="url(#wm-blurS)"/><ellipse cx="575" cy="383" rx="53" ry="11" filter="url(#wm-blurM)"/></g>');
    p.push('<g fill="#1b4a45" stroke="#8cb59d" stroke-opacity=".35" stroke-width="1.1"><path d="M538 245 L555 238 L581 243 L586 253 L562 251 L545 255Z"/><path d="M546 312 L567 305 L590 311 L592 320 L568 318 L549 321Z"/></g>');
    p.push('<path d="M550 245 C550 235 558 229 566 232 M576 244 C580 234 588 234 592 241" fill="none" stroke="#c7e6d4" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>');
    // 溪池
    p.push('<ellipse cx="579" cy="397" rx="94" ry="25" fill="url(#wm-waterJade)" opacity=".94"/>');
    p.push('<ellipse cx="579" cy="397" rx="94" ry="25" fill="none" stroke="#092f34" stroke-width="1.5" opacity=".7"/>');
    p.push('<ellipse cx="579" cy="390" rx="57" ry="9" fill="none" stroke="#e7f7ed" stroke-opacity=".65" stroke-width="1.5"/><ellipse cx="580" cy="407" rx="72" ry="9" fill="none" stroke="#d4ede4" stroke-opacity=".28" stroke-width="1.2"/><ellipse cx="579" cy="415" rx="41" ry="5" fill="none" stroke="#d4ede4" stroke-opacity=".21" stroke-width="1"/>');
    p.push('<g fill="#f2fbf4" opacity=".8"><circle cx="559" cy="388" r="2.2"/><circle cx="593" cy="384" r="1.7"/><circle cx="607" cy="394" r="1.4"/><circle cx="542" cy="399" r="1.4"/><circle cx="626" cy="403" r="1.2"/><circle cx="576" cy="392" r="1.1"/></g>');
    p.push('<path d="M500 421 C470 438 439 448 408 464 C381 480 351 494 317 500" fill="none" stroke="#0c3035" stroke-width="13" stroke-linecap="round" opacity=".62"/>');
    p.push('<path d="M500 420 C470 437 439 447 408 463 C381 479 351 493 317 499" fill="none" stroke="url(#wm-waterJade)" stroke-width="7" stroke-linecap="round" opacity=".8"/>');
    p.push('<path d="M493 430 C463 444 436 455 407 469 C376 485 348 498 318 503" fill="none" stroke="#c5eee4" stroke-opacity=".52" stroke-width="1.3" stroke-linecap="round"/>');
    // 小桥
    p.push('<path d="M640 415 C658 391 690 389 713 410 L710 422 C688 403 661 403 645 427Z" fill="#304841" stroke="#d3c799" stroke-width="1.3" stroke-linejoin="round"/>');
    p.push('<path d="M649 409 C665 392 688 392 704 405" fill="none" stroke="#e8e0b9" stroke-opacity=".58" stroke-width="1.5"/><g fill="none" stroke="#b3b58e" stroke-width="1.2"><path d="M656 397 V413 M674 390 V407 M694 395 V411"/></g>');
    // 桃林
    p.push(use('wm-peach', 318, 421, 1.0));
    p.push(use('wm-peach', 606, 356, .64));
    p.push(use('wm-peach', 286, 455, .52));
    p.push(use('wm-peach', 590, 281, .36));
    // 观瀑小亭
    p.push('<g transform="translate(652 312)">');
    p.push('<path d="M-4 55 L-1 22 L5 22 L7 55Z" fill="#2d2630"/><path d="M-30 22 C-18 18 -9 10 -4 0 L1 -7 H8 L13 0 C18 10 27 18 39 22 C22 19 -14 19 -30 22Z" fill="url(#wm-roofGold)" stroke="#2b1d17" stroke-width="1.3"/><path d="M-26 24 H32 V46 H-26Z" fill="#3a2c31" stroke="#b99062" stroke-width="1.1"/><path d="M-18 30 H-4 V43 H-18Z M9 30 H23 V43 H9Z" fill="#f3c16d" opacity=".72"/><path d="M-29 23 H35 M-20 46 H27" fill="none" stroke="#d1ab76" stroke-width="1.2"/><path d="M3 -7 V-21" fill="none" stroke="#e2b56e" stroke-width="1.6" stroke-linecap="round"/><circle cx="3" cy="-23" r="2.5" fill="#f8d48d"/><circle cx="3" cy="37" r="25" fill="#ffd688" opacity=".08"/></g>');
    // 藤萝与苔点
    p.push('<g fill="none" stroke="#79b390" stroke-width="1.5" stroke-linecap="round" opacity=".72"><path d="M525 289 C518 305 521 322 512 337 M534 292 C531 307 536 319 529 330 M602 297 C608 312 606 328 615 344 M612 304 C617 318 613 331 622 340"/></g>');
    p.push('<g fill="#76ad8c" opacity=".72"><ellipse cx="512" cy="337" rx="4" ry="2" transform="rotate(-35 512 337)"/><ellipse cx="529" cy="330" rx="3.5" ry="1.8" transform="rotate(-22 529 330)"/><ellipse cx="615" cy="344" rx="3.6" ry="1.8" transform="rotate(30 615 344)"/><ellipse cx="622" cy="340" rx="3.2" ry="1.6" transform="rotate(18 622 340)"/></g>');
    // 石灯、水牌、落英与光尘
    p.push('<g transform="translate(496 451) scale(.65)"><use href="#wm-stone-lantern"/><circle cx="0" cy="-30" r="28" fill="#ffd482" opacity=".13"/></g>');
    p.push('<rect x="547" y="400" width="64" height="21" rx="2" fill="#17383c" stroke="#e0c281" stroke-width="1.1"/><text x="579" y="415" text-anchor="middle" fill="#f7dfaa" font-size="12" letter-spacing="2">水帘洞</text>');
    var petals = [[304,246,5,2.3,-28],[338,202,4,1.8,16],[467,213,3.3,1.6,-18],[649,249,4.6,2,24],[681,317,4,1.8,-40],[613,323,3.2,1.5,20],[306,312,3.8,1.8,-10],[372,382,3.2,1.5,30],[398,361,3.3,1.5,-22],[475,286,3,1.4,16],[515,440,3.5,1.6,-16],[706,362,3,1.4,34],[561,329,2.5,1.2,12],[411,231,2.8,1.3,28],[691,469,3.2,1.5,-18],[603,428,2.8,1.3,32]];
    for (i = 0; i < petals.length; i++) p.push(petal(petals[i][0], petals[i][1], petals[i][2], petals[i][3], petals[i][4], i % 2 ? '#f6c0b6' : '#e99ca0', '.86'));
    var dots = [[352,485,2],[398,462,1.5],[441,487,1.8],[527,470,1.5],[587,454,1.8],[643,471,1.5],[698,456,1.7],[458,292,1.4],[625,249,1.5],[336,283,1.3]];
    for (i = 0; i < dots.length; i++) p.push(dot(dots[i][0], dots[i][1], dots[i][2], '#ffe3a2', '.58'));
    p.push('<g fill="none" stroke="#b7e4d2" stroke-opacity=".15" stroke-width="13" stroke-linecap="round" filter="url(#wm-blurL)"><path d="M287 470 C373 457 415 480 503 469"/><path d="M530 466 C598 450 643 466 703 449"/></g>');
    p.push('</g>');
    return p.join('');
  }
  /* 第二章 · 斜月三星洞：星汉、斜月三星、悬崖道宫、洞门石阶、镜池与松影 */
  function zoneXianyue() {
    var p = [], i;
    p.push('<g id="wmZoneXianyue" data-zone="xianyue">');
    // 夜岚与星辉
    p.push('<circle cx="742" cy="470" r="340" fill="url(#wm-glowNight)"/>');
    p.push('<ellipse cx="742" cy="454" rx="295" ry="315" fill="url(#wm-haloMoon)" opacity=".14" filter="url(#wm-blurXL)"/>');
    p.push('<path d="M490 399 C548 345 615 318 686 302 C754 287 827 292 902 252 C942 230 974 205 1004 179 C958 252 895 294 829 318 C758 344 690 366 633 402 C583 433 535 439 490 399Z" fill="url(#wm-milky)" opacity=".34" filter="url(#wm-blurL)"/>');
    p.push('<path d="M505 389 C569 338 633 308 699 292 C766 276 837 273 900 244" fill="none" stroke="#d7e9e6" stroke-width="1.1" stroke-dasharray="1 17" stroke-linecap="round" opacity=".44"/>');
    // 星野：远小近大的冷白星点
    var rnd = rng(8805), sx, sy, sr;
    for (i = 0; i < 72; i++) {
      sx = 512 + rnd() * 456; sy = 170 + rnd() * 330; sr = .55 + rnd() * 1.5;
      p.push(dot(sx.toFixed(1), sy.toFixed(1), sr.toFixed(2), i % 4 === 0 ? '#ffe2ab' : '#d6ebec', (.28 + rnd() * .55).toFixed(2)));
    }
    var stars = [[526,338,.42],[552,206,.38],[571,263,.36],[592,346,.3],[613,194,.42],[628,269,.36],[647,234,.3],[664,314,.34],[692,189,.48],[708,342,.3],[724,232,.36],[743,197,.3],[766,259,.36],[909,202,.48],[935,257,.42],[945,354,.34],[910,310,.36],[875,358,.3],[850,216,.34],[965,300,.32],[581,386,.32],[643,376,.28],[696,382,.3],[683,297,.36],[615,382,.3]];
    for (i = 0; i < stars.length; i++) p.push(star(stars[i][0], stars[i][1], stars[i][2], '#f5e8c3', '.8'));
    // 斜月三星：三颗主星连珠，引向月牙
    p.push('<g fill="none" stroke="#e8ce8e" stroke-width="1.25" stroke-linecap="round" opacity=".7"><path d="M548 318 L580 291 L614 313 L649 281 L683 300 L716 275 L754 290"/><path d="M804 302 L827 277 L851 284 L872 264"/></g>');
    p.push('<circle cx="580" cy="291" r="19" fill="#f8e4b0" opacity=".1"/><circle cx="580" cy="291" r="10" fill="none" stroke="#f2dca5" stroke-width=".9" opacity=".55"/>');
    p.push(star(548, 318, .72, '#f7e2b7', '.95')); p.push(star(580, 291, 1.08, '#fff2cf', 1)); p.push(star(614, 313, .8, '#f7e2b7', '.95')); p.push(star(649, 281, .52, '#f5e1b4', '.85')); p.push(star(683, 300, .45, '#f5e1b4', '.8')); p.push(star(716, 275, .38, '#f5e1b4', '.72')); p.push(star(754, 290, .32, '#f5e1b4', '.66'));
    p.push(star(804, 302, .38, '#f0dfae', '.7')); p.push(star(827, 277, .52, '#f0dfae', '.85')); p.push(star(851, 284, .4, '#f0dfae', '.7')); p.push(star(872, 264, .34, '#f0dfae', '.65'));
    // 月牙与云带
    p.push('<circle cx="842" cy="268" r="102" fill="url(#wm-haloMoon)"/>');
    p.push('<circle cx="842" cy="268" r="68" fill="none" stroke="#e5eee2" stroke-opacity=".16" stroke-width="1.1" stroke-dasharray="2 8"/>');
    p.push('<circle cx="842" cy="268" r="44" fill="#edf2e1" mask="url(#wm-moonMask)"/>');
    p.push('<g fill="#9eb5b4" opacity=".3"><circle cx="818" cy="263" r="4.2"/><circle cx="811" cy="286" r="3"/><circle cx="824" cy="296" r="3.6"/></g>');
    p.push('<path d="M774 296 C803 288 825 295 847 288 C865 283 883 288 902 298" fill="none" stroke="#d6e5df" stroke-opacity=".28" stroke-width="7" stroke-linecap="round" filter="url(#wm-blurS)"/>');
    p.push('<path d="M856 316 C872 312 886 317 897 326" fill="none" stroke="#d6e5df" stroke-opacity=".22" stroke-width="3.2" stroke-linecap="round"/>');
    p.push('<use href="#wm-crane" transform="translate(786 222) scale(.62) rotate(-8)"/><use href="#wm-crane" transform="translate(902 206) scale(.44) rotate(9)" opacity=".8"/>');
    // 远山
    p.push('<path d="M500 632 L528 570 L550 590 L576 512 L599 552 L621 521 L644 559 L668 524 L692 561 L718 503 L743 544 L768 515 L794 550 L820 501 L843 534 L866 507 L895 558 L919 515 L948 571 L971 543 L1000 613 L1010 664 L500 664Z" fill="url(#wm-nightFar)" opacity=".46"/>');
    p.push('<g fill="none" stroke="#c0e0e2" stroke-width="1.3" stroke-linecap="round" opacity=".24"><path d="M528 570 L538 589 M576 512 L587 534 M621 521 L632 541 M718 503 L729 524 M768 515 L779 534 M820 501 L831 522 M866 507 L877 528 M919 515 L930 537 M948 571 L958 588"/></g>');
    p.push('<ellipse cx="740" cy="559" rx="250" ry="25" fill="#a8d1d8" opacity=".11" filter="url(#wm-blurL)"/>');
    // 左侧秀峰
    p.push('<path d="M540 710 C553 646 566 580 585 520 C599 477 612 417 632 366 C647 381 656 411 664 448 C677 503 674 558 682 611 L675 710Z" fill="url(#wm-nightMain)" stroke="#051822" stroke-width="2.2" stroke-linejoin="round"/>');
    p.push('<path d="M632 366 C619 417 603 469 592 525 C582 572 570 631 561 692 L547 704 C557 635 567 570 583 512 C597 470 612 418 628 379Z" fill="#9ac1cb" opacity=".16"/>');
    p.push('<path d="M632 366 C628 409 612 455 600 504 C586 559 570 630 565 684 M645 395 C640 435 632 466 623 503 M664 448 C658 492 660 541 668 586 M591 539 L580 579 M639 516 L626 565 M579 624 L568 658" fill="none" stroke="#b1d3d6" stroke-opacity=".25" stroke-width="1.5" stroke-linecap="round"/>');
    p.push('<g fill="#0a2736" opacity=".78"><path d="M610 433 l7 -15 l8 15 l-4 -3 l-4 8Z"/><path d="M592 511 l7 -14 l7 14 l-4 -3 l-3 8Z"/><path d="M650 495 l7 -14 l7 14 l-4 -3 l-3 8Z"/><path d="M571 592 l6 -13 l7 13 l-4 -3 l-3 8Z"/><path d="M641 582 l6 -14 l7 14 l-4 -3 l-3 8Z"/></g>');
    p.push('<g fill="#6ca0a8" opacity=".26"><path d="M586 529 C600 522 615 524 628 533 C614 535 599 535 586 529Z"/><path d="M567 618 C581 610 596 613 609 621 C596 624 580 624 567 618Z"/></g>');
    // 中崖：托起道宫
    p.push('<path d="M628 744 C638 671 653 598 677 545 C698 498 727 468 758 455 C793 448 830 463 858 495 C890 534 913 592 930 651 L949 744 L884 784 L656 783Z" fill="url(#wm-nightCliff)" stroke="#051923" stroke-width="2.4" stroke-linejoin="round"/>');
    p.push('<path d="M758 455 C729 480 705 521 690 563 C676 604 664 657 658 713 L643 728 C648 659 663 594 684 544 C701 504 727 473 752 459Z" fill="#9ac2ca" opacity=".17"/>');
    p.push('<path d="M791 463 C810 486 823 514 831 544 C845 588 851 636 852 689 L878 746 L887 783 L924 757 L949 690 L929 651 C910 595 888 537 858 497 C836 472 813 459 791 463Z" fill="#041521" opacity=".34"/>');
    p.push('<path d="M758 455 C750 489 743 522 728 552 M858 495 C845 531 839 564 838 597 M677 545 C690 581 698 616 697 654 M899 573 C888 610 886 641 894 677 M626 659 L640 688 L634 720 M917 655 L929 686 L922 711" fill="none" stroke="#aacdd0" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"/>');
    p.push('<g fill="#071f2d" opacity=".62"><path d="M699 493 l8 -16 l8 16 l-4 -3 l-4 9Z"/><path d="M731 513 l7 -15 l8 15 l-4 -3 l-4 8Z"/><path d="M676 587 l8 -15 l8 15 l-4 -3 l-4 9Z"/><path d="M888 541 l7 -15 l8 15 l-4 -3 l-4 8Z"/><path d="M650 658 l7 -14 l7 14 l-4 -3 l-3 8Z"/><path d="M906 609 l7 -15 l7 15 l-3 -3 l-4 8Z"/></g>');
    p.push('<g fill="#80adb1" opacity=".25"><path d="M690 611 C703 603 718 605 731 614 C717 617 703 616 690 611Z"/><path d="M862 630 C875 622 889 625 900 634 C886 637 873 636 862 630Z"/><path d="M659 694 C671 687 683 688 695 697 C682 700 669 699 659 694Z"/></g>');
    // 右侧秀峰与小塔
    p.push('<path d="M835 712 C850 648 867 581 888 521 C905 471 924 423 946 398 C960 416 969 454 975 490 C984 544 996 616 1002 686 L957 728 L855 726Z" fill="url(#wm-nightMain)" stroke="#051923" stroke-width="2.2" stroke-linejoin="round"/>');
    p.push('<path d="M946 398 C936 437 920 477 907 519 C892 568 881 626 871 689 L856 704 C866 640 880 580 896 526 C910 478 926 432 940 410Z" fill="#94bcc6" opacity=".15"/>');
    p.push('<path d="M946 398 C941 433 927 471 916 511 M962 429 C959 466 958 503 969 541 M975 490 C971 533 976 579 989 621 M902 592 L889 643 M959 630 L969 672" fill="none" stroke="#b0d2d5" stroke-opacity=".24" stroke-width="1.5" stroke-linecap="round"/>');
    p.push('<g transform="translate(944 449)">');
    p.push('<path d="M-18 44 L-10 6 H10 L18 44Z" fill="#213c51" stroke="#061b28" stroke-width="1.3"/><path d="M-26 10 C-14 6 -6 -3 -2 -13 H2 C6 -3 14 6 26 10 C12 7 -12 7 -26 10Z" fill="url(#wm-roofJade)" stroke="#071d2b" stroke-width="1.3"/><path d="M-16 30 C-8 27 -3 20 0 13 C3 20 8 27 16 30 C8 28 -8 28 -16 30Z" fill="url(#wm-roofJade)" stroke="#071d2b" stroke-width="1.1"/><path d="M0 -13 V-24" fill="none" stroke="#e0c17e" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="-26" r="2.3" fill="#f0d18f"/><path d="M-5 19 H-1 V27 H-5Z M4 19 H8 V27 H4Z" fill="#f5cd7f" opacity=".8"/><path d="M-22 45 H24" fill="none" stroke="#c0ae80" stroke-width="2" opacity=".6"/></g>');
    // 道宫：上殿下门，重檐青瓦
    p.push('<g id="wm-night-temple">');
    p.push('<path d="M770 442 V423" fill="none" stroke="#e1bd78" stroke-width="2" stroke-linecap="round"/><circle cx="770" cy="418" r="4.2" fill="#f3d595"/><circle cx="770" cy="418" r="13" fill="#ffe1a4" opacity=".17"/>');
    p.push('<path d="M731 480 C745 472 756 459 762 445 L768 438 H778 L785 445 C792 459 801 472 814 480 C796 475 752 475 731 480Z" fill="url(#wm-roofJade)" stroke="#071c2b" stroke-width="1.5" stroke-linejoin="round"/>');
    p.push('<path d="M762 445 C755 457 747 468 737 476 M778 445 C785 457 793 468 807 476 M770 440 V474" fill="none" stroke="#c1dee0" stroke-width="1" opacity=".36" stroke-linecap="round"/>');
    p.push('<path d="M731 480 C725 478 724 472 730 470 M814 480 C820 478 821 472 815 470" fill="none" stroke="#dbbf84" stroke-width="1.7" stroke-linecap="round"/>');
    p.push('<rect x="755" y="478" width="32" height="28" fill="#1e3b50" stroke="#071d2c" stroke-width="1.2"/><rect x="763" y="484" width="16" height="15" fill="#f1c675" opacity=".74"/><path d="M770 484 V499 M763 491 H779" fill="none" stroke="#3d302b" stroke-width="1.1"/>');
    p.push('<path d="M687 522 C713 514 734 496 747 477 L757 468 H783 L794 477 C807 496 828 514 854 522 C815 514 728 514 687 522Z" fill="url(#wm-roofJade)" stroke="#061b29" stroke-width="1.7" stroke-linejoin="round"/>');
    p.push('<g fill="none" stroke="#c8e1df" stroke-width="1.05" opacity=".37" stroke-linecap="round"><path d="M748 477 C726 492 709 507 694 519 M757 468 C746 489 738 506 730 518 M770 467 V516 M783 468 C794 489 802 506 811 518 M794 477 C816 492 833 507 849 519"/></g>');
    p.push('<path d="M756 469 C765 466 777 466 786 469" fill="none" stroke="#f2d99c" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>');
    p.push('<path d="M687 522 C679 519 678 511 686 509 M854 522 C862 519 863 511 855 509" fill="none" stroke="#e2c283" stroke-width="1.9" stroke-linecap="round"/>');
    // 殿身、石柱、月光门洞
    p.push('<rect x="704" y="524" width="132" height="84" fill="#183246" stroke="#061b2a" stroke-width="1.4"/>');
    p.push('<path d="M704 526 H836 V538 H704Z" fill="#0e2639"/>');
    p.push('<g fill="none" stroke="#e4dac0" stroke-opacity=".35" stroke-width="1.1"><path d="M711 535 V604 M716 535 V604 M829 535 V604 M834 535 V604"/></g>');
    p.push('<rect x="721" y="537" width="15" height="68" fill="url(#wm-jadePillar)" stroke="#081d2b" stroke-width="1.2"/><rect x="805" y="537" width="15" height="68" fill="url(#wm-jadePillar)" stroke="#081d2b" stroke-width="1.2"/>');
    p.push('<rect x="700" y="532" width="13" height="76" fill="#2e4e63" stroke="#061a29" stroke-width="1.2"/><rect x="827" y="532" width="13" height="76" fill="#2e4e63" stroke="#061a29" stroke-width="1.2"/>');
    p.push('<path d="M739 608 V578 C739 553 752 540 770 540 C788 540 801 553 801 578 V608Z" fill="#041520" stroke="#061824" stroke-width="2"/>');
    p.push('<path d="M743 607 V578 C743 557 754 545 770 545 C786 545 797 557 797 578 V607" fill="none" stroke="#9ac2c9" stroke-opacity=".4" stroke-width="1.5"/>');
    p.push('<path d="M756 608 V586 C756 576 762 570 770 570 C778 570 784 576 784 586 V608" fill="#132f45" opacity=".82"/>');
    p.push('<g fill="none" stroke="#c4d7d3" stroke-width="1.1" opacity=".34" stroke-linecap="round"><path d="M752 597 H788 M749 588 H791 M755 579 H785"/></g>');
    p.push('<g fill="#f5deaa"><circle cx="765" cy="561" r="2"/><circle cx="779" cy="571" r="1.3"/><circle cx="768" cy="581" r="1.1"/><circle cx="783" cy="591" r="1.2"/><circle cx="758" cy="572" r="1"/></g>');
    p.push('<circle cx="770" cy="572" r="36" fill="#8bc6cb" opacity=".06"/>');
    p.push('<rect x="730" y="529" width="80" height="24" rx="1.5" fill="#0e283a" stroke="#d9c28a" stroke-width="1.35"/><text x="770" y="546" text-anchor="middle" fill="#f2dca5" font-size="15" letter-spacing="2">斜月三星</text>');
    p.push('<use href="#wm-lantern" transform="translate(696 535) scale(.72)"/><use href="#wm-lantern" transform="translate(844 535) scale(.72)"/><circle cx="696" cy="547" r="17" fill="#ffd681" opacity=".13"/><circle cx="844" cy="547" r="17" fill="#ffd681" opacity=".13"/>');
    // 石阶、护栏、下层平台
    p.push('<path d="M716 610 H824 L836 624 H704Z" fill="#2e4d60" stroke="#061b29" stroke-width="1.2"/><path d="M704 624 H836 L850 640 H690Z" fill="#29485c" stroke="#061b29" stroke-width="1.2"/><path d="M690 640 H850 L866 658 H674Z" fill="#24455a" stroke="#061b29" stroke-width="1.2"/><path d="M674 658 H866 L884 678 H656Z" fill="#204156" stroke="#061b29" stroke-width="1.2"/><path d="M656 678 H884 L902 700 H638Z" fill="#1c3c51" stroke="#061b29" stroke-width="1.2"/>');
    p.push('<g fill="none" stroke="#d2ddd3" stroke-opacity=".36" stroke-linecap="round" stroke-width="1.25"><path d="M721 612 H820 M710 626 H832 M696 642 H846 M680 660 H862 M662 680 H880"/></g>');
    p.push('<g fill="none" stroke="#abc9c7" stroke-opacity=".6" stroke-width="1.5" stroke-linecap="round"><path d="M708 607 V584 M695 623 V602 M680 640 V618 M663 660 V636 M644 680 V656 M832 607 V584 M847 623 V602 M863 640 V618 M880 660 V636 M905 681 V657"/><path d="M708 586 L696 603 L681 620 L664 638 L646 658 M832 586 L846 603 L862 620 L880 638 L904 657" opacity=".7"/></g>');
    p.push('<path d="M638 700 H902 L916 716 H624Z" fill="#1b374b" stroke="#061b2a" stroke-width="1.3"/><path d="M650 701 H892" fill="none" stroke="#e0d7b7" stroke-opacity=".38" stroke-width="1.3"/>');
    // 飞瀑星泉（自右崖落入镜池）
    p.push('<path d="M881 543 C888 587 873 626 854 655 C836 683 814 697 799 712" fill="none" stroke="#072033" stroke-opacity=".62" stroke-width="15" stroke-linecap="round"/>');
    p.push('<path d="M881 543 C888 587 873 626 854 655 C836 683 814 697 799 712" fill="none" stroke="url(#wm-waterfall)" stroke-opacity=".78" stroke-width="7" stroke-linecap="round"/>');
    p.push('<path d="M878 554 C881 590 867 625 850 651 C833 678 813 692 802 705" fill="none" stroke="#f0fbff" stroke-opacity=".62" stroke-width="1.5" stroke-linecap="round"/>');
    p.push('<ellipse cx="800" cy="714" rx="31" ry="9" fill="#a4d9db" opacity=".22" filter="url(#wm-blurS)"/>');
    // 镜池、月影与星波
    p.push('<path d="M532 731 C556 705 601 691 654 695 C704 697 752 713 780 736 C797 751 786 773 748 789 C692 813 610 811 564 792 C535 779 521 753 532 731Z" fill="url(#wm-waterNight)" stroke="#051a2b" stroke-width="1.7"/>');
    p.push('<g fill="none" stroke="#c7e1df" stroke-linecap="round" opacity=".42"><path d="M554 725 C587 711 626 715 657 724" stroke-width="1.6"/><path d="M552 746 C582 739 618 745 651 752" stroke-width="1.4"/><path d="M575 766 C608 761 635 764 659 768" stroke-width="1.3"/><path d="M622 712 C642 707 663 710 682 717" stroke-width="1.2"/><path d="M700 744 C719 737 739 740 755 748" stroke-width="1.2"/></g>');
    p.push('<ellipse cx="634" cy="735" rx="22" ry="8" fill="#f2eed7" opacity=".18" transform="rotate(-8 634 735)"/><path d="M623 733 A13 13 0 1 0 645 737 A10 10 0 1 1 623 733Z" fill="#edf0df" opacity=".66"/>');
    p.push(star(590, 725, .46, '#f3e5b8', '.7')); p.push(star(649, 722, .34, '#f3e5b8', '.65')); p.push(star(682, 751, .4, '#f3e5b8', '.56')); p.push(star(577, 758, .34, '#f3e5b8', '.6')); p.push(star(714, 728, .3, '#f3e5b8', '.54'));
    p.push('<g fill="#f5e8c3" opacity=".56"><circle cx="600" cy="713" r="1.4"/><circle cx="668" cy="735" r="1.5"/><circle cx="562" cy="735" r="1.1"/><circle cx="712" cy="761" r="1.2"/><circle cx="625" cy="778" r="1.4"/><circle cx="748" cy="756" r="1.2"/></g>');
    // 洞畔石桥
    p.push('<path d="M613 715 C632 689 671 681 706 694 L707 707 C675 695 642 700 624 726Z" fill="#193647" stroke="#c8bc90" stroke-opacity=".76" stroke-width="1.3" stroke-linejoin="round"/>');
    p.push('<path d="M620 707 C640 688 674 687 698 697" fill="none" stroke="#e8d8ac" stroke-opacity=".35" stroke-width="1.4"/><g fill="none" stroke="#7fa09f" stroke-opacity=".7" stroke-width="1.3"><path d="M628 696 V712 M646 687 V702 M668 685 V700"/></g>');
    // 古松
    p.push(use('wm-pine', 542, 673, 1.08));
    p.push(use('wm-pine', 605, 556, .53));
    p.push(use('wm-pine', 886, 673, .94));
    p.push(use('wm-pine', 936, 644, .55));
    p.push(use('wm-pine', 533, 813, .64));
    p.push(use('wm-pine', 584, 675, .53));
    // 石灯与流萤星尘
    p.push('<g transform="translate(665 716) scale(.7)"><use href="#wm-stone-lantern"/><circle cx="0" cy="-30" r="28" fill="#ffd17f" opacity=".14"/></g>');
    p.push('<g transform="translate(913 724) scale(.6)"><use href="#wm-stone-lantern"/><circle cx="0" cy="-30" r="24" fill="#ffd17f" opacity=".11"/></g>');
    var motes = [[576,488,1.8],[618,451,1.4],[698,447,1.5],[743,408,1.2],[856,432,1.5],[897,499,1.8],[934,575,1.3],[552,598,1.6],[685,623,1.3],[821,619,1.6],[778,675,1.3],[703,688,1.4],[870,704,1.4],[596,704,1.2],[806,462,1.1],[650,506,1.3],[909,655,1.5],[507,690,1.2]];
    for (i = 0; i < motes.length; i++) { p.push(dot(motes[i][0], motes[i][1], motes[i][2], i % 3 === 0 ? '#ffe2a8' : '#c8f0ee', '.72')); if (i % 5 === 0) p.push('<circle cx="' + motes[i][0] + '" cy="' + motes[i][1] + '" r="8" fill="#c8f0ee" opacity=".11"/>'); }
    // 雾带与云气，不遮住牌匾/殿身主要轮廓
    p.push(cloud(500, 641, .7, '#99c2ca', .24));
    p.push(cloud(884, 578, .57, '#99c2ca', .22));
    p.push('<g fill="none" stroke="#bce0e0" stroke-opacity=".14" stroke-width="14" stroke-linecap="round" filter="url(#wm-blurL)"><path d="M503 646 C570 631 647 645 710 635"/><path d="M780 625 C842 612 892 624 968 611"/><path d="M530 794 C600 782 664 796 746 781"/></g>');
    p.push('<text x="904" y="473" fill="#c3dada" font-size="13" letter-spacing="3" opacity=".62">听道崖</text>');
    p.push('</g>');
    return p.join('');
  }
  /* 第三章 · 天庭：悬空玉京、南天门、重檐金瓦、云阶与仙鹤 */
  function zoneTianting() {
    var p = [], i, a;
    p.push('<g id="wmZoneTianting" data-zone="tianting">');
    p.push('<circle cx="960" cy="196" r="318" fill="url(#wm-glowGold)"/>');
    p.push('<circle cx="960" cy="155" r="158" fill="url(#wm-haloGold)"/>');
    p.push('<g fill="none" stroke="#e3bb76" opacity=".32"><circle cx="960" cy="155" r="95" stroke-width="1.3"/><circle cx="960" cy="155" r="113" stroke-width="1" stroke-dasharray="2 7"/><circle cx="960" cy="155" r="142" stroke-width="1" opacity=".55"/></g>');
    for (i = 0; i < 28; i++) {
      a = i * Math.PI / 14;
      p.push('<line x1="' + (960 + Math.cos(a) * 144).toFixed(1) + '" y1="' + (155 + Math.sin(a) * 144).toFixed(1) + '" x2="' + (960 + Math.cos(a) * (i % 2 ? 186 : 224)).toFixed(1) + '" y2="' + (155 + Math.sin(a) * (i % 2 ? 186 : 224)).toFixed(1) + '" stroke="#f5d897" stroke-width="' + (i % 2 ? 1 : 1.5) + '" opacity="' + (i % 2 ? .2 : .3) + '"/>');
    }
    p.push('<path d="M856 322 L902 82 L1026 96 L1076 344Z" fill="url(#wm-beamGold)" opacity=".42"/>');
    // 远处宫阙与祥云
    p.push('<g fill="#c49d62" opacity=".28"><path d="M820 224 L836 181 L844 190 L857 154 L870 195 L882 183 L894 229Z"/><path d="M1032 226 L1046 188 L1057 201 L1074 160 L1088 195 L1102 180 L1118 225Z"/></g>');
    p.push('<g fill="#f1d698" opacity=".24"><path d="M841 166 C849 159 854 150 857 140 L861 140 C864 150 869 159 877 166Z"/><path d="M1059 169 C1068 162 1073 153 1076 143 L1080 143 C1083 153 1088 162 1097 169Z"/><path d="M846 172 L846 191 L870 191 L870 172Z"/><path d="M1065 174 L1065 193 L1090 193 L1090 174Z"/></g>');
    // 仙鹤
    p.push('<g><use href="#wm-crane" transform="translate(838 151) scale(.74) rotate(-12)"/><use href="#wm-crane" transform="translate(1104 135) scale(.66) rotate(8)"/><use href="#wm-crane" transform="translate(1070 212) scale(.46) rotate(-6)" opacity=".82"/><use href="#wm-crane" transform="translate(818 248) scale(.4) rotate(7)" opacity=".7"/></g>');
    // 浮空主岛与垂岩
    p.push('<g>');
    p.push('<path d="M848 306 C870 282 908 272 961 274 C1014 268 1053 278 1080 299 C1104 318 1125 335 1150 350 C1120 370 1098 389 1076 401 C1047 420 1010 426 975 442 C933 436 897 423 864 407 C833 390 802 376 779 351 C805 334 827 318 848 306Z" fill="url(#wm-heavenRock)" stroke="#172233" stroke-width="2" stroke-linejoin="round"/>');
    p.push('<path d="M848 306 C876 283 915 275 961 276 C1008 270 1048 278 1080 299 C1059 294 1027 287 983 287 C930 286 889 295 854 315Z" fill="#eddaaf" opacity=".32"/>');
    p.push('<path d="M854 406 C903 425 953 435 975 441 C1005 427 1044 418 1075 400 C1094 389 1114 374 1135 359 C1090 383 1044 397 1003 404 C953 413 906 410 854 406Z" fill="#d4aa67" opacity=".22"/>');
    p.push('<path d="M903 424 C918 442 932 449 939 468 C949 451 965 452 972 478 C990 454 1003 452 1017 466 C1028 448 1039 435 1052 419 C1021 435 950 435 903 424Z" fill="url(#wm-heavenRock2)"/>');
    p.push('<path d="M846 398 C834 408 819 405 813 416 C830 421 844 415 853 408 M1064 394 C1081 402 1085 415 1102 413 C1098 402 1088 394 1076 388 M922 432 C909 447 895 448 888 462 C903 463 914 453 922 443" fill="#4f5867" stroke="#172233" stroke-width="1.2"/>');
    p.push('<g fill="none" stroke="#f2d89d" stroke-opacity=".24" stroke-width="1.4" stroke-linecap="round"><path d="M849 311 C873 298 899 293 925 292 M1012 290 C1039 291 1061 300 1081 312 M856 406 C890 420 925 431 961 436 M1007 432 C1035 423 1060 411 1082 397"/></g>');
    p.push('</g>');
    // 祥云绕岛（中远景）
    p.push(cloud(758, 346, 1.08, '#f1deb7', .72));
    p.push(cloud(1062, 346, .9, '#f1deb7', .8));
    p.push(cloud(830, 403, .67, '#e7d6b3', .62));
    p.push(cloud(1030, 413, .7, '#e7d6b3', .58));
    p.push(cloud(742, 232, .58, '#edd9b1', .46));
    p.push(cloud(1114, 248, .56, '#ecd8b0', .48));
    // 两侧配殿
    function sideHall(x, flip) {
      var s = '<g transform="translate(' + x + ' 211) scale(' + (flip ? -1 : 1) + ')">';
      s += '<path d="M-30 64 H30 V77 H-30Z" fill="#c4b699" stroke="#5d4a35" stroke-width="1.3"/>';
      s += '<rect x="-24" y="29" width="48" height="35" fill="#395c61" stroke="#233c42" stroke-width="1.2"/>';
      s += '<g fill="none" stroke="#e5d7b7" stroke-width="1.7" opacity=".82"><path d="M-18 33 V61 M-9 33 V61 M10 33 V61 M19 33 V61"/></g>';
      s += '<path d="M-8 64 V44 C-8 37 -4 33 1 33 C6 33 10 37 10 44 V64Z" fill="#26383d" stroke="#d3b271" stroke-width="1"/>';
      s += '<path d="M-39 32 C-24 26 -12 15 -6 0 H7 C13 15 25 26 40 32 C21 27 -21 27 -39 32Z" fill="url(#wm-roofGold)" stroke="#493220" stroke-width="1.5" stroke-linejoin="round"/>';
      s += '<path d="M-39 32 C-46 29 -47 22 -40 20 M40 32 C47 29 48 22 41 20" fill="none" stroke="#e7bf79" stroke-width="1.7" stroke-linecap="round"/>';
      s += '<path d="M-6 0 V-13 M0 -13 V-27" fill="none" stroke="#d8ad68" stroke-width="1.6" stroke-linecap="round"/><circle cx="0" cy="-29" r="3" fill="#f5d491"/>';
      s += '<g fill="#f6d58e" opacity=".86"><circle cx="-14" cy="44" r="1.3"/><circle cx="16" cy="44" r="1.3"/><circle cx="-1" cy="14" r="1.1"/></g>';
      return s + '</g>';
    }
    p.push(sideHall(837, false));
    p.push(sideHall(1084, true));
    // 后殿高层
    p.push('<g id="wm-heaven-keep">');
    p.push('<rect x="933" y="150" width="54" height="51" fill="#39585e" stroke="#253b40" stroke-width="1.3"/><rect x="944" y="164" width="32" height="19" fill="#f0c576" opacity=".72"/><path d="M944 164 V183 M954 164 V183 M964 164 V183 M976 164 V183 M944 173 H976" fill="none" stroke="#4b3328" stroke-width="1.1" opacity=".75"/>');
    p.push('<path d="M908 127 C925 122 936 113 942 103 L949 96 H971 L978 103 C985 113 996 122 1013 127 C986 123 935 123 908 127Z" fill="url(#wm-roofGold)" stroke="#47301f" stroke-width="1.5" stroke-linejoin="round"/>');
    p.push('<path d="M908 127 C900 123 899 116 906 114 M1013 127 C1021 123 1022 116 1015 114" fill="none" stroke="#e6bd77" stroke-width="1.7" stroke-linecap="round"/>');
    p.push('<rect x="947" y="126" width="27" height="30" fill="#476469" stroke="#263d42" stroke-width="1.2"/><rect x="953" y="132" width="15" height="17" fill="#f0c576" opacity=".8"/><g fill="none" stroke="#4c3528" stroke-width="1.1"><path d="M960 132 V149 M953 141 H968"/></g>');
    p.push('<path d="M936 148 C947 142 955 133 959 123 H963 C967 133 975 142 987 148 C973 145 951 145 936 148Z" fill="url(#wm-roofGold)" stroke="#47301f" stroke-width="1.3" stroke-linejoin="round"/>');
    p.push('<path d="M960 96 V74 M955 86 H965" fill="none" stroke="#e1b571" stroke-width="2" stroke-linecap="round"/><circle cx="960" cy="69" r="4.2" fill="#fae1a3"/><circle cx="960" cy="69" r="13" fill="#ffe2a0" opacity=".2"/>');
    p.push('</g>');
    // 南天门主楼：重檐金瓦、玉柱、斗拱、匾额
    p.push('<g id="wm-south-gate">');
    p.push('<path d="M863 236 C897 224 921 203 935 177 L944 166 H977 L986 177 C1000 203 1024 224 1057 236 C1010 227 910 227 863 236Z" fill="url(#wm-roofGold)" stroke="#432c1d" stroke-width="1.9" stroke-linejoin="round"/>');
    p.push('<g fill="none" stroke="#ffe7ad" stroke-width="1.1" opacity=".5" stroke-linecap="round"><path d="M935 177 C914 196 894 216 874 230 M944 166 C933 191 921 211 908 225 M960 165 V227 M977 166 C989 191 1000 211 1013 225 M986 177 C1006 196 1027 216 1047 230"/></g>');
    p.push('<path d="M941 167 C952 163 969 163 980 167" fill="none" stroke="#fff0bc" stroke-width="1.8" opacity=".78" stroke-linecap="round"/>');
    p.push('<path d="M863 236 C852 232 849 222 859 218 C861 224 866 227 873 229 M1057 236 C1068 232 1071 222 1061 218 C1059 224 1054 227 1047 229" fill="#d8a85e" stroke="#432c1d" stroke-width="1.5" stroke-linejoin="round"/>');
    p.push('<path d="M959 166 V151 M953 154 H965" fill="none" stroke="#e0b26e" stroke-width="1.8" stroke-linecap="round"/><circle cx="959" cy="147" r="3.5" fill="#ffe3a8"/>');
    // 檐下斗拱
    for (i = 0; i < 15; i++) p.push('<rect x="' + (884 + i * 10.2) + '" y="233" width="5.6" height="6" fill="' + (i % 2 ? '#e3ba76' : '#a4743c') + '" opacity=".88"/>');
    p.push('<rect x="899" y="234" width="123" height="12" fill="#4b3527"/><rect x="911" y="246" width="99" height="63" fill="#2e5059" stroke="#1d3238" stroke-width="1.4"/>');
    p.push('<rect x="901" y="248" width="13" height="69" fill="url(#wm-jadePillar)" stroke="#3d3327" stroke-width="1.3"/><rect x="1006" y="248" width="13" height="69" fill="url(#wm-jadePillar)" stroke="#3d3327" stroke-width="1.3"/>');
    p.push('<rect x="925" y="259" width="17" height="64" fill="url(#wm-jadePillar)" stroke="#3d3327" stroke-width="1.3"/><rect x="978" y="259" width="17" height="64" fill="url(#wm-jadePillar)" stroke="#3d3327" stroke-width="1.3"/>');
    p.push('<g fill="none" stroke="#fff3d9" stroke-opacity=".5" stroke-width="1.1"><path d="M929 264 V318 M937 264 V318 M982 264 V318 M990 264 V318 M905 252 V313 M1010 252 V313"/></g>');
    p.push('<path d="M942 323 V281 C942 265 950 256 960 256 C970 256 978 265 978 281 V323Z" fill="#0f222d"/><path d="M946 322 V283 C946 270 952 262 960 262 C968 262 974 270 974 283 V322" fill="none" stroke="#b6d6cd" stroke-opacity=".32" stroke-width="1.4"/>');
    p.push('<rect x="930" y="238" width="60" height="20" rx="1.2" fill="#24454e" stroke="#e7c37e" stroke-width="1.4"/><text x="960" y="252" text-anchor="middle" fill="#fae2a9" font-size="13" letter-spacing="2">南天门</text>');
    p.push('<rect x="899" y="317" width="123" height="9" fill="#b6a48a" stroke="#463a2e" stroke-width="1.2"/><rect x="907" y="326" width="107" height="7" fill="#8d8576" stroke="#463a2e" stroke-width="1.1"/>');
    p.push('<g fill="#ffe0a0"><circle cx="887" cy="251" r="2.2"/><circle cx="1033" cy="251" r="2.2"/><circle cx="895" cy="286" r="1.4" opacity=".8"/><circle cx="1025" cy="286" r="1.4" opacity=".8"/></g>');
    p.push('<g transform="translate(888 243) scale(.64)"><use href="#wm-lantern"/><circle cx="0" cy="12" r="16" fill="#ffd786" opacity=".2"/></g><g transform="translate(1032 243) scale(.64)"><use href="#wm-lantern"/><circle cx="0" cy="12" r="16" fill="#ffd786" opacity=".2"/></g>');
    p.push('</g>');
    // 玉阶
    p.push('<path d="M904 333 H1016 L1022 348 H897Z" fill="#d8ceb9" stroke="#766652" stroke-width="1.1"/><path d="M897 348 H1022 L1032 365 H885Z" fill="#c2b7a2" stroke="#766652" stroke-width="1.1"/><path d="M885 365 H1032 L1043 383 H874Z" fill="#a99f8c" stroke="#766652" stroke-width="1.1"/><path d="M874 383 H1043 L1055 402 H862Z" fill="#918a7e" stroke="#5c5143" stroke-width="1.1"/>');
    p.push('<g fill="none" stroke="#fff2d7" opacity=".6" stroke-width="1.2" stroke-linecap="round"><path d="M912 334 H1008 M904 349 H1016 M893 366 H1024 M882 384 H1035"/></g>');
    p.push('<g fill="none" stroke="#f1e4c8" opacity=".8" stroke-width="2" stroke-linecap="round"><path d="M897 335 L867 402 M1022 335 L1052 402"/><path d="M895 333 V350 M886 350 V367 M875 367 V385 M864 385 V401 M1024 333 V350 M1033 350 V367 M1044 367 V385 M1055 385 V401"/></g>');
    p.push('<g fill="#e7bd79" opacity=".82"><circle cx="864" cy="406" r="2.4"/><circle cx="1055" cy="406" r="2.4"/></g>');
    // 浮岛云气与前方祥云
    p.push(cloud(782, 383, .82, '#ecd8ae', .68));
    p.push(cloud(1058, 386, .88, '#ecd8ae', .72));
    p.push(cloud(872, 411, .62, '#d6ccb8', .42));
    p.push('<g fill="#ffe2a2" opacity=".7"><circle cx="860" cy="272" r="1.6"/><circle cx="1070" cy="294" r="1.7"/><circle cx="912" cy="367" r="1.3"/><circle cx="1008" cy="395" r="1.6"/><circle cx="826" cy="310" r="1.3"/><circle cx="1098" cy="333" r="1.3"/><circle cx="965" cy="376" r="1.2"/></g>');
    p.push('</g>');
    return p.join('');
  }
  /* 第四章 · 灵山：五层金塔、莲瓣佛光、莲池渡船与垂柳 */
  function zoneLingshan() {
    var p = [], i, a, tiers, r;
    p.push('<g id="wmZoneLingshan" data-zone="lingshan">');
    p.push('<circle cx="1244" cy="356" r="300" fill="url(#wm-glowLotus)"/>');
    p.push('<circle cx="1244" cy="332" r="145" fill="url(#wm-haloRose)" opacity=".8"/>');
    p.push('<g fill="none" stroke="#f1c67d" opacity=".34"><circle cx="1244" cy="332" r="82" stroke-width="1.4"/><circle cx="1244" cy="332" r="95" stroke-width="1" stroke-dasharray="2 7"/><circle cx="1244" cy="332" r="118" stroke-width="1" opacity=".55"/></g>');
    // 莲瓣佛光（两层半透明莲瓣曼陀罗）
    p.push('<g transform="translate(1244 334)">');
    for (i = 0; i < 16; i++) p.push('<ellipse cx="0" cy="-75" rx="16" ry="75" fill="#f5c4ad" opacity=".07" stroke="#f7d497" stroke-opacity=".15" stroke-width="1" transform="rotate(' + (i * 22.5) + ')"/>');
    for (i = 0; i < 12; i++) p.push('<ellipse cx="0" cy="-54" rx="13" ry="55" fill="#f2d6a8" opacity=".085" stroke="#f5c683" stroke-opacity=".18" stroke-width="1" transform="rotate(' + (i * 30 + 15) + ')"/>');
    p.push('<circle r="44" fill="#f7d79e" opacity=".09"/><circle r="46" fill="none" stroke="#f5d391" stroke-opacity=".3" stroke-width="1.1"/>');
    p.push('</g>');
    for (i = 0; i < 18; i++) { a = i * Math.PI / 9; r = i % 2 ? 126 : 155; p.push('<line x1="' + (1244 + Math.cos(a) * 122).toFixed(1) + '" y1="' + (332 + Math.sin(a) * 122).toFixed(1) + '" x2="' + (1244 + Math.cos(a) * r).toFixed(1) + '" y2="' + (332 + Math.sin(a) * r).toFixed(1) + '" stroke="#f6d290" stroke-width="1.2" opacity=".24"/>'); }
    p.push('<path d="M1120 474 L1244 102 L1366 474Z" fill="url(#wm-beamGold)" opacity=".42"/>');
    // 飞鸟
    p.push('<g><use href="#wm-crane" transform="translate(1122 334) scale(.65) rotate(-7)"/><use href="#wm-crane" transform="translate(1364 300) scale(.57) rotate(10)"/><use href="#wm-bird" transform="translate(1110 392) scale(.8)" color="#324f4c" opacity=".7"/><use href="#wm-bird" transform="translate(1368 365) scale(.65)" color="#324f4c" opacity=".6"/></g>');
    // 远山
    p.push('<path d="M1000 574 L1032 493 L1055 514 L1088 430 L1113 464 L1140 414 L1168 455 L1194 410 L1224 451 L1252 413 L1282 453 L1312 409 L1342 446 L1372 404 L1400 451 L1428 422 L1459 480 L1480 545 L1480 600 L1000 600Z" fill="url(#wm-lotusFar)" opacity=".46"/>');
    p.push('<g fill="none" stroke="#c5deba" stroke-width="1.4" stroke-linecap="round" opacity=".25"><path d="M1032 493 L1044 518 M1088 430 L1101 459 M1140 414 L1153 443 M1194 410 L1207 437 M1252 413 L1265 440 M1312 409 L1324 436 M1372 404 L1384 432 M1428 422 L1440 450"/></g>');
    p.push('<ellipse cx="1228" cy="527" rx="280" ry="27" fill="#b8d7c2" opacity=".1" filter="url(#wm-blurL)"/>');
    // 灵山主山
    p.push('<path d="M1104 586 C1119 530 1139 470 1174 429 C1198 400 1222 385 1244 383 C1275 388 1300 416 1321 454 C1344 497 1360 540 1375 586Z" fill="url(#wm-lotusMain)" stroke="#09201d" stroke-width="2.1" stroke-linejoin="round"/>');
    p.push('<path d="M1244 383 C1224 403 1204 433 1188 468 C1172 503 1158 544 1148 583 L1126 584 C1138 531 1157 482 1182 441 C1204 408 1226 390 1244 383Z" fill="#c4d4a1" opacity=".16"/>');
    p.push('<path d="M1244 383 C1233 419 1221 452 1207 484 C1192 524 1181 555 1175 584 M1260 395 C1268 427 1268 461 1281 493 C1294 527 1305 556 1312 584 M1208 487 L1199 517 M1298 528 L1310 557" fill="none" stroke="#082c26" stroke-opacity=".44" stroke-width="1.6" stroke-linecap="round"/>');
    p.push('<g fill="#0f312b" opacity=".76"><path d="M1182 511 l6 -14 l7 14 l-3 -3 l-4 8Z"/><path d="M1212 463 l6 -13 l6 13 l-3 -2 l-3 8Z"/><path d="M1276 468 l6 -13 l6 13 l-3 -2 l-3 8Z"/><path d="M1317 522 l6 -13 l6 13 l-3 -2 l-3 8Z"/><path d="M1152 561 l6 -13 l6 13 l-3 -2 l-3 8Z"/><path d="M1343 553 l6 -13 l6 13 l-3 -2 l-3 8Z"/></g>');
    // 五层金塔
    tiers = [
      { bt: 432, bb: 470, bw: 32, rt: 459, rb: 500, rw: 77 },
      { bt: 375, bb: 403, bw: 25, rt: 395, rb: 432, rw: 62 },
      { bt: 323, bb: 348, bw: 19, rt: 341, rb: 373, rw: 50 },
      { bt: 276, bb: 298, bw: 14, rt: 292, rb: 322, rw: 38 },
      { bt: 238, bb: 257, bw: 10, rt: 252, rb: 277, rw: 27 }
    ];
    p.push('<g id="wm-ling-pagoda">');
    // 基座
    p.push('<path d="M1160 515 H1328 L1340 532 H1148Z" fill="#d5d0b9" stroke="#615541" stroke-width="1.5"/><path d="M1148 532 H1340 L1349 544 H1139Z" fill="#a69f8a" stroke="#615541" stroke-width="1.3"/>');
    p.push('<path d="M1190 544 H1298 L1312 560 H1176Z" fill="#bdb49d" opacity=".7" stroke="#766855" stroke-width="1.1"/><g fill="none" stroke="#f4e5c8" stroke-width="1.1" opacity=".5"><path d="M1185 550 H1303 M1180 555 H1308"/></g>');
    for (i = 0; i < tiers.length; i++) {
      var t = tiers[i];
      // 塔身
      p.push('<rect x="' + (1244 - t.bw) + '" y="' + t.bt + '" width="' + (t.bw * 2) + '" height="' + (t.bb - t.bt) + '" fill="#385b59" stroke="#1e3938" stroke-width="1.3"/>');
      // 立柱/窗
      if (t.bw >= 19) {
        p.push('<rect x="' + (1244 - t.bw + 7) + '" y="' + (t.bt + 6) + '" width="' + (t.bw * 2 - 14) + '" height="' + Math.min(15, t.bb - t.bt - 10) + '" fill="#f3ca78" opacity=".76" stroke="#6e4d2e" stroke-width=".9"/>');
        p.push('<g fill="none" stroke="#52372a" stroke-width="1"><path d="M1244 ' + (t.bt + 7) + ' V' + (t.bb - 5) + ' M' + (1244 - t.bw * .42) + ' ' + (t.bt + 6) + ' V' + (t.bb - 5) + ' M' + (1244 + t.bw * .42) + ' ' + (t.bt + 6) + ' V' + (t.bb - 5) + '"/></g>');
      } else {
        p.push('<rect x="1239" y="' + (t.bt + 5) + '" width="10" height="12" fill="#f5cf80" opacity=".82"/>');
      }
      p.push('<g fill="none" stroke="#e8d8b4" stroke-width="1.4" opacity=".72"><path d="M' + (1244 - t.bw + 3) + ' ' + (t.bt + 2) + ' V' + (t.bb - 2) + ' M' + (1244 + t.bw - 3) + ' ' + (t.bt + 2) + ' V' + (t.bb - 2) + '"/></g>');
      // 飞檐瓦顶
      p.push('<path d="M' + (1244 - t.rw) + ' ' + (t.rb - 5) + ' C' + (1244 - t.rw * .66) + ' ' + (t.rb - 12) + ' ' + (1244 - t.bw - 5) + ' ' + (t.rt + 8) + ' ' + (1244 - t.bw + 2) + ' ' + t.rt + ' H' + (1244 + t.bw - 2) + ' C' + (1244 + t.bw + 5) + ' ' + (t.rt + 8) + ' ' + (1244 + t.rw * .66) + ' ' + (t.rb - 12) + ' ' + (1244 + t.rw) + ' ' + (t.rb - 5) + ' C' + (1244 + t.rw * .5) + ' ' + (t.rb - 10) + ' ' + (1244 - t.rw * .5) + ' ' + (t.rb - 10) + ' ' + (1244 - t.rw) + ' ' + (t.rb - 5) + 'Z" fill="url(#wm-roofGold)" stroke="#402a1b" stroke-width="1.5" stroke-linejoin="round"/>');
      p.push('<path d="M' + (1244 - t.rw) + ' ' + (t.rb - 5) + ' C' + (1244 - t.rw - 8) + ' ' + (t.rb - 8) + ' ' + (1244 - t.rw - 8) + ' ' + (t.rb - 15) + ' ' + (1244 - t.rw + 1) + ' ' + (t.rb - 17) + ' M' + (1244 + t.rw) + ' ' + (t.rb - 5) + ' C' + (1244 + t.rw + 8) + ' ' + (t.rb - 8) + ' ' + (1244 + t.rw + 8) + ' ' + (t.rb - 15) + ' ' + (1244 + t.rw - 1) + ' ' + (t.rb - 17) + '" fill="none" stroke="#e8c07a" stroke-width="1.7" stroke-linecap="round"/>');
      p.push('<g fill="none" stroke="#ffe6ad" stroke-width=".9" opacity=".46" stroke-linecap="round"><path d="M' + (1244 - t.rw * .6) + ' ' + (t.rb - 13) + ' L' + (1244 - t.bw) + ' ' + (t.rt + 2) + ' M' + (1244 - t.rw * .26) + ' ' + (t.rb - 11) + ' L' + (1244 - t.bw * .5) + ' ' + t.rt + ' M1244 ' + (t.rb - 11) + ' V' + t.rt + ' M' + (1244 + t.rw * .26) + ' ' + (t.rb - 11) + ' L' + (1244 + t.bw * .5) + ' ' + t.rt + ' M' + (1244 + t.rw * .6) + ' ' + (t.rb - 13) + ' L' + (1244 + t.bw) + ' ' + (t.rt + 2) + '"/></g>');
      p.push('<g fill="#f4d18c" opacity=".86"><circle cx="' + (1244 - t.rw - 4) + '" cy="' + (t.rb - 13) + '" r="1.8"/><circle cx="' + (1244 + t.rw + 4) + '" cy="' + (t.rb - 13) + '" r="1.8"/></g>');
    }
    // 塔刹
    p.push('<path d="M1244 252 V206 M1237 219 H1251 M1240 225 H1248" fill="none" stroke="#e3b872" stroke-width="2.2" stroke-linecap="round"/><circle cx="1244" cy="201" r="4.4" fill="#f8da99"/><circle cx="1244" cy="201" r="14" fill="#ffe2a4" opacity=".18"/>');
    p.push('</g>');
    // 右侧小殿
    p.push('<g transform="translate(1320 449)"><path d="M-22 58 H22 V68 H-22Z" fill="#c9c2ab" stroke="#5e5140" stroke-width="1.2"/><rect x="-17" y="29" width="34" height="30" fill="#3b5c58" stroke="#213b39" stroke-width="1.2"/><rect x="-9" y="36" width="18" height="15" fill="#f1c675" opacity=".72"/><path d="M-32 32 C-19 26 -9 15 -4 0 H5 C10 15 21 26 33 32 C17 28 -17 28 -32 32Z" fill="url(#wm-roofGold)" stroke="#432c1c" stroke-width="1.4"/><path d="M-32 32 C-39 29 -40 22 -33 20 M33 32 C40 29 41 22 34 20" fill="none" stroke="#e8c17b" stroke-width="1.6" stroke-linecap="round"/><path d="M0 -1 V-15" fill="none" stroke="#e3b56f" stroke-width="1.6" stroke-linecap="round"/><circle cx="0" cy="-17" r="2.5" fill="#f6d696"/></g>');
    // 石阶、道路与渡口
    p.push('<path d="M1222 560 C1208 590 1190 615 1162 635 C1137 653 1105 664 1081 678" fill="none" stroke="#d3c5a4" stroke-width="4.2" stroke-linecap="round" stroke-dasharray="2 10" opacity=".66"/>');
    // 莲池
    p.push('<path d="M1071 566 C1111 544 1174 539 1225 547 C1276 556 1334 543 1372 569 C1403 591 1410 634 1381 674 C1353 712 1288 733 1225 746 C1168 758 1093 748 1055 718 C1018 689 1002 650 1021 614 C1037 590 1053 577 1071 566Z" fill="url(#wm-waterLotus)" stroke="#082026" stroke-width="1.8"/>');
    p.push('<g fill="none" stroke="#d6e8d9" stroke-linecap="round" opacity=".37"><path d="M1042 600 C1089 581 1148 595 1191 584 M1187 624 C1240 605 1298 626 1351 607" stroke-width="1.6"/><path d="M1063 698 C1122 727 1188 724 1242 713 C1292 703 1323 691 1346 671" stroke-width="1.4"/><path d="M1084 640 C1124 630 1162 636 1198 629 M1235 657 C1270 645 1302 652 1334 646" stroke-width="1.2"/><path d="M1178 706 C1205 699 1231 701 1255 708" stroke-width="1.1"/></g>');
    p.push('<ellipse cx="1278" cy="562" rx="75" ry="10" fill="#f9dc9a" opacity=".16" filter="url(#wm-blurM)"/>');
    // 莲叶
    var pads = [[1082,627,.72,'#3a776a',-6],[1150,660,.88,'#438171',5],[1210,605,.67,'#3d776b',10],[1276,637,.95,'#458172',-4],[1329,682,.7,'#3d766c',15],[1194,716,.76,'#3a7269',-9],[1262,720,.6,'#3b746a',8],[1366,609,.52,'#3d766c',17],[1104,699,.56,'#356b64',-5],[1240,678,.48,'#34665f',12]];
    for (i = 0; i < pads.length; i++) p.push('<use href="#wm-lily" transform="translate(' + pads[i][0] + ' ' + pads[i][1] + ') rotate(' + pads[i][4] + ') scale(' + pads[i][2] + ')" color="' + pads[i][3] + '"/>');
    p.push('<g fill="none" stroke="#a7cfc0" opacity=".28" stroke-width="1"><path d="M1128 670 C1152 676 1181 669 1208 676 M1267 639 C1284 651 1300 651 1317 648 M1173 721 C1192 724 1210 722 1228 718"/></g>');
    // 莲花与花苞
    p.push('<g fill="none" stroke="#3d6b5f" stroke-width="2.1" stroke-linecap="round" opacity=".85"><path d="M1225 592 C1228 607 1230 621 1233 633 M1320 635 C1323 647 1326 659 1330 670 M1156 666 C1159 680 1161 692 1162 705 M1270 691 C1273 701 1275 711 1278 718 M1342 595 C1344 605 1346 614 1348 620"/></g>');
    p.push('<use href="#wm-lotus" transform="translate(1225 592) scale(1.08)"/>');
    p.push('<use href="#wm-lotus" transform="translate(1320 635) scale(.83)"/>');
    p.push('<use href="#wm-lotus" transform="translate(1156 666) scale(.9)"/>');
    p.push('<use href="#wm-lotus" transform="translate(1270 691) scale(.7)"/>');
    p.push('<use href="#wm-lotus" transform="translate(1342 593) scale(.58)"/>');
    p.push('<use href="#wm-lotus-bud" transform="translate(1197 627) scale(.74)"/>');
    p.push('<use href="#wm-lotus-bud" transform="translate(1301 660) scale(.62)"/>');
    p.push('<use href="#wm-lotus-bud" transform="translate(1106 676) scale(.6)"/>');
    p.push('<use href="#wm-lotus-bud" transform="translate(1370 646) scale(.55)"/>');
    // 渡船
    p.push('<g transform="translate(1082 589)">');
    p.push('<path d="M-51 16 C-25 30 25 29 53 11 L43 29 C23 41 -21 40 -41 31Z" fill="#211d1e" stroke="#9d7b54" stroke-width="1.2"/>');
    p.push('<path d="M-40 23 C-18 30 18 29 41 20" fill="none" stroke="#c39a69" stroke-width="1.1" opacity=".65"/>');
    p.push('<path d="M-23 11 C-19 -12 8 -18 23 -5 L20 11Z" fill="#b68e58" stroke="#47362a" stroke-width="1.2"/>');
    p.push('<g fill="none" stroke="#6d5338" stroke-width="1" opacity=".85"><path d="M-18 11 V-3 M-10 11 V-9 M-2 11 V-12 M6 11 V-11 M14 11 V-6"/><path d="M-22 -5 C-13 -12 12 -14 22 -6" stroke-width="1.5"/></g>');
    p.push('<path d="M46 12 L59 -29" fill="none" stroke="#4a392c" stroke-width="2.1" stroke-linecap="round"/><path d="M60 -28 L73 -37" fill="none" stroke="#4a392c" stroke-width="1.5" stroke-linecap="round"/>');
    p.push('<g transform="translate(31 8) scale(.38)"><use href="#wm-lantern"/><circle cx="0" cy="11" r="18" fill="#ffd27d" opacity=".26"/></g>');
    p.push('</g>');
    p.push('<g fill="none" stroke="#d7e8db" stroke-linecap="round" opacity=".3"><path d="M1034 621 C1060 604 1090 606 1114 616" stroke-width="1.4"/><path d="M1110 646 C1092 640 1082 632 1074 625 M1143 675 C1127 675 1114 669 1104 661" stroke-width="1.1"/></g>');
    // 左岸垂柳
    p.push('<g transform="translate(1042 548)" fill="none" stroke-linecap="round"><path d="M2 46 C8 24 6 5 16 -11 C24 -22 37 -26 48 -25" stroke="#3b4d3e" stroke-width="4.4"/><path d="M11 7 C-5 18 -18 24 -32 42 M29 -14 C31 9 28 30 22 52 M40 -20 C49 5 51 27 46 48 M17 -2 C9 15 5 31 5 48 M34 -2 C40 15 37 34 34 46" stroke="#547c5d" stroke-width="2.2" opacity=".82"/><g fill="#719b75" opacity=".84"><ellipse cx="-32" cy="44" rx="3.2" ry="10" transform="rotate(-24 -32 44)"/><ellipse cx="-23" cy="50" rx="2.6" ry="8" transform="rotate(-17 -23 50)"/><ellipse cx="23" cy="53" rx="3" ry="10"/><ellipse cx="32" cy="42" rx="2.6" ry="8"/><ellipse cx="47" cy="46" rx="3" ry="9"/><ellipse cx="5" cy="49" rx="2.8" ry="9"/><ellipse cx="41" cy="8" rx="2.5" ry="8" transform="rotate(16 41 8)"/><ellipse cx="-8" cy="24" rx="2.5" ry="8" transform="rotate(-20 -8 24)"/><ellipse cx="52" cy="29" rx="2.3" ry="8" transform="rotate(8 52 29)"/></g></g>');
    // 石桥（左岸入池）
    p.push('<path d="M1002 597 C1022 568 1055 568 1074 586 L1080 598 C1060 580 1028 582 1010 608Z" fill="#3e534b" stroke="#d0c294" stroke-width="1.3" stroke-linejoin="round"/><path d="M1014 586 C1031 570 1053 572 1068 586" fill="none" stroke="#f0ddb4" stroke-opacity=".45" stroke-width="1.4"/><g fill="none" stroke="#b7b592" stroke-width="1.2"><path d="M1018 576 V591 M1035 568 V583 M1053 571 V586"/></g>');
    // 岸边石灯与光尘
    p.push('<g transform="translate(1068 575) scale(.52)"><use href="#wm-stone-lantern"/><circle cx="0" cy="-31" r="25" fill="#ffd17f" opacity=".12"/></g>');
    p.push('<g transform="translate(1380 592) scale(.56)"><use href="#wm-stone-lantern"/><circle cx="0" cy="-31" r="24" fill="#ffd17f" opacity=".11"/></g>');
    var spark = [[1104,581,2],[1168,517,1.5],[1302,581,1.8],[1356,540,1.5],[1224,540,1.4],[1132,625,1.3],[1248,661,1.4],[1295,700,1.3],[1112,667,1.2],[1368,678,1.3],[1267,574,1.5],[1196,721,1.2],[1347,640,1.3]];
    for (i = 0; i < spark.length; i++) p.push(dot(spark[i][0], spark[i][1], spark[i][2], i % 3 === 0 ? '#ffdba0' : '#ffe8c0', '.68'));
    var fl = [[1102,608,3.6,1.7,22],[1140,627,3.4,1.6,-18],[1180,590,3,1.4,28],[1250,605,3.5,1.7,-24],[1300,622,3.2,1.5,15],[1345,617,2.8,1.3,-36],[1166,703,3,1.4,26],[1245,730,3.2,1.5,-12],[1313,710,2.8,1.3,30]];
    for (i = 0; i < fl.length; i++) p.push(petal(fl[i][0], fl[i][1], fl[i][2], fl[i][3], fl[i][4], i % 2 ? '#f5c3b7' : '#fbe1d3', '.84'));
    p.push('<g fill="none" stroke="#c2ddcc" stroke-opacity=".13" stroke-width="15" stroke-linecap="round" filter="url(#wm-blurL)"><path d="M1034 553 C1100 538 1181 550 1247 540"/><path d="M1300 746 C1241 756 1163 751 1101 736"/></g>');
    p.push('</g>');
    return p.join('');
  }
  /* 第五章 · 玉虚宫：昆仑雪峰、冰晶玉宫、悬空石阶、雪松与星月 */
  function zoneYuxu() {
    var p = [], i, a;
    p.push('<g id="wmZoneYuxu" data-zone="yuxugong">');
    p.push('<circle cx="1482" cy="332" r="290" fill="url(#wm-glowIce)"/>');
    p.push('<circle cx="1548" cy="138" r="98" fill="url(#wm-haloIce)"/>');
    p.push('<circle cx="1548" cy="138" r="35" fill="#edf3e8" mask="url(#wm-moonMask2)"/>');
    p.push('<circle cx="1548" cy="138" r="52" fill="none" stroke="#d5edf2" stroke-opacity=".25" stroke-width="1.1" stroke-dasharray="2 8"/>');
    // 北斗星图
    p.push('<g fill="none" stroke="#e9d8ab" stroke-width="1.2" stroke-linecap="round" opacity=".62"><path d="M1376 186 L1402 153 L1432 148 L1461 165 L1447 194 L1414 197 L1432 148"/></g>');
    var pts = [[1376,186,.55],[1402,153,.72],[1432,148,.5],[1461,165,.62],[1447,194,.45],[1414,197,.55],[1486,120,.42],[1514,178,.35],[1372,242,.4],[1510,256,.34]];
    for (i = 0; i < pts.length; i++) p.push(star(pts[i][0], pts[i][1], pts[i][2], '#f7e9c1', '.86'));
    // 极光丝
    p.push('<g fill="none" stroke-linecap="round" filter="url(#wm-blurL)"><path d="M1330 74 C1350 150 1333 219 1372 285 C1398 330 1384 376 1406 414" stroke="#7bd3ea" stroke-opacity=".2" stroke-width="26"/><path d="M1412 40 C1430 116 1419 183 1452 240 C1475 280 1469 322 1492 358" stroke="#a8d7e7" stroke-opacity=".13" stroke-width="18"/></g>');
    p.push('<path d="M1324 80 C1345 156 1327 219 1364 286" fill="none" stroke="#b7eaf6" stroke-opacity=".32" stroke-width="1.2" stroke-dasharray="1 15" stroke-linecap="round"/>');
    // 飞鹤
    p.push('<g opacity=".86"><use href="#wm-crane" transform="translate(1365 276) scale(.56) rotate(-10)"/><use href="#wm-crane" transform="translate(1346 310) scale(.38) rotate(5)" opacity=".7"/></g>');
    // 远雪山
    p.push('<path d="M1318 592 L1352 485 L1376 503 L1403 419 L1426 442 L1450 360 L1472 379 L1492 291 L1511 341 L1530 302 L1554 368 L1578 304 L1608 359 L1620 374 L1620 640 L1318 640Z" fill="url(#wm-snowFar)" opacity=".46"/>');
    p.push('<g fill="none" stroke="#f5faf8" stroke-opacity=".36" stroke-width="1.4" stroke-linecap="round"><path d="M1352 485 L1362 510 M1403 419 L1414 444 M1450 360 L1461 383 M1492 291 L1503 318 M1530 302 L1540 326 M1578 304 L1587 325"/></g>');
    // 左侧雪岭
    p.push('<path d="M1302 590 L1338 487 L1362 509 L1390 417 L1412 450 L1434 397 L1451 451 L1435 520 L1417 590Z" fill="url(#wm-snowMain)" stroke="#203c50" stroke-width="1.8" stroke-linejoin="round"/>');
    p.push('<path d="M1390 417 L1378 466 L1358 505 L1341 548 L1320 588 L1336 590 L1352 540 L1371 502 L1393 468 L1404 438Z" fill="#91b7ca" opacity=".56"/>');
    p.push('<g fill="none" stroke="#3c617a" stroke-width="1.2" stroke-linecap="round" opacity=".56"><path d="M1390 417 L1396 446 L1385 477 M1362 509 L1368 530 M1412 450 L1405 476 M1344 547 L1337 570"/></g>');
    p.push('<g fill="none" stroke="#fbfdf9" stroke-width="2" stroke-linecap="round" opacity=".86"><path d="M1390 417 L1378 447 L1364 478"/><path d="M1434 397 L1422 430"/></g>');
    // 主峰
    p.push('<path d="M1350 610 L1388 522 L1410 543 L1436 465 L1462 480 L1488 330 L1507 357 L1522 281 L1540 298 L1556 245 L1572 296 L1588 316 L1610 274 L1620 322 L1620 634 L1350 634Z" fill="url(#wm-snowMain)" stroke="#1f3b4e" stroke-width="2" stroke-linejoin="round"/>');
    p.push('<path d="M1556 245 L1548 315 L1540 368 L1547 419 L1530 471 L1542 524 L1534 596 L1560 593 L1574 527 L1560 464 L1568 416 L1562 365 L1571 311Z" fill="url(#wm-snowShadow)" opacity=".62"/>');
    p.push('<path d="M1488 330 L1482 391 L1467 445 L1477 484 L1457 525 L1476 505 L1493 457 L1486 412 L1498 369Z" fill="#8fb6c9" opacity=".55"/>');
    p.push('<path d="M1588 316 L1604 368 L1600 424 L1608 470 L1602 528 L1610 587 L1620 590 L1620 330 L1610 274Z" fill="#76a0b8" opacity=".62"/>');
    p.push('<g fill="none" stroke="#fdfefa" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" opacity=".9"><path d="M1556 245 L1543 307 L1536 342"/><path d="M1488 330 L1477 373 L1465 408"/><path d="M1390 417 L1377 453"/><path d="M1588 316 L1583 344"/></g>');
    p.push('<g fill="none" stroke="#41677e" stroke-width="1.2" stroke-linecap="round" opacity=".6"><path d="M1556 245 L1562 293 L1556 327 M1522 281 L1517 310 M1588 316 L1598 346 M1462 480 L1455 510 M1540 540 L1548 570 L1538 596"/></g>');
    p.push('<ellipse cx="1467" cy="555" rx="158" ry="28" fill="#d4edf2" opacity=".14" filter="url(#wm-blurL)"/>');
    // 悬空冰阶（从左下雪岭盘旋至玉宫）
    p.push('<path d="M1336 541 C1355 492 1377 456 1411 438 C1429 428 1445 430 1458 441" fill="none" stroke="#9edbe8" stroke-opacity=".35" stroke-width="1.4" stroke-dasharray="2 8" stroke-linecap="round"/>');
    p.push('<path d="M1336 541 C1355 492 1377 456 1411 438 C1429 428 1445 430 1458 441" fill="none" stroke="#d6f4fa" stroke-opacity=".13" stroke-width="15" filter="url(#wm-blurM)"/>');
    var steps = [[1336,541,-13,1],[1351,517,-22,1],[1366,494,-28,1],[1382,472,-26,1],[1399,454,-15,1],[1418,442,-2,1],[1437,436,5,1],[1455,441,10,1]];
    for (i = 0; i < steps.length; i++) {
      var st = steps[i];
      p.push('<g transform="translate(' + st[0] + ' ' + st[1] + ') rotate(' + st[2] + ')"><path d="M-18 -4 H18 L22 4 H-22Z" fill="#d8eef3" stroke="#31566f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-16 -3 H16" fill="none" stroke="#fff" stroke-opacity=".68" stroke-width="1.2"/><path d="M-20 4 H20 L16 10 H-17Z" fill="#7ca8bd" opacity=".7"/></g>');
    }
    // 玉宫：重檐雪瓦、冰柱、玉栏
    p.push('<g id="wm-yuxu-palace" transform="translate(-22 0)">');
    p.push('<path d="M1444 440 H1598 L1584 457 H1457Z" fill="#d5e2df" stroke="#34536a" stroke-width="1.4"/><path d="M1450 457 H1588 L1577 470 H1462Z" fill="#a8bfc3" stroke="#34536a" stroke-width="1.2"/>');
    p.push('<g fill="none" stroke="#f6fbf8" stroke-width="1.5" opacity=".7" stroke-linecap="round"><path d="M1452 441 L1463 455 M1592 441 L1580 455"/></g>');
    p.push('<rect x="1468" y="390" width="114" height="51" fill="#3d5f6e" stroke="#1d3a4c" stroke-width="1.4"/>');
    p.push('<g fill="none" stroke="#dce7de" stroke-width="2" opacity=".9"><path d="M1480 396 V436 M1495 396 V436 M1556 396 V436 M1571 396 V436"/><path d="M1505 396 V436 M1548 396 V436" stroke-width="1.2" opacity=".65"/></g>');
    p.push('<path d="M1519 440 V410 C1519 398 1525 391 1533 391 C1541 391 1547 398 1547 410 V440Z" fill="#16303f" stroke="#d3bd8f" stroke-width="1.2"/><path d="M1527 411 H1540 M1533 402 V423" fill="none" stroke="#d5bb82" stroke-width="1.1" opacity=".75"/>');
    p.push('<g fill="#b6e7f3" opacity=".72"><rect x="1483" y="404" width="9" height="15"/><rect x="1560" y="404" width="9" height="15"/></g>');
    p.push('<path d="M1447 396 C1478 386 1504 365 1518 339 H1540 C1558 365 1580 386 1602 396 C1561 388 1502 388 1447 396Z" fill="url(#wm-roofSnow)" stroke="#23445a" stroke-width="1.8" stroke-linejoin="round"/>');
    p.push('<g fill="none" stroke="#eef8f8" stroke-width="1.05" opacity=".5" stroke-linecap="round"><path d="M1518 339 C1497 353 1477 371 1460 389 M1528 339 C1516 354 1505 370 1492 387 M1540 342 C1555 358 1570 374 1582 388 M1550 344 C1560 358 1570 371 1582 383"/></g>');
    p.push('<path d="M1472 390 C1504 384 1550 385 1580 391" fill="none" stroke="#fff" stroke-width="2.2" opacity=".82" stroke-linecap="round"/>');
    p.push('<path d="M1447 396 C1438 392 1437 382 1446 380 M1602 396 C1611 392 1612 382 1603 380" fill="none" stroke="#d8e6df" stroke-width="1.9" stroke-linecap="round"/>');
    // 雪檐冰凌
    p.push('<g fill="#c8edf5" stroke="#3c647c" stroke-width=".8" opacity=".88"><path d="M1460 394 L1462 408 L1465 395Z"/><path d="M1482 391 L1484 405 L1487 392Z"/><path d="M1501 389 L1503 404 L1506 389Z"/><path d="M1572 389 L1574 403 L1577 390Z"/><path d="M1585 393 L1587 407 L1590 394Z"/></g>');
    p.push('<rect x="1514" y="320" width="38" height="22" fill="#3d5d6b" stroke="#1d3a4c" stroke-width="1.1"/><rect x="1525" y="324" width="16" height="13" fill="#f2cd86" opacity=".8"/>');
    p.push('<path d="M1500 324 C1514 315 1525 302 1531 286 H1535 C1542 303 1552 315 1564 324 C1546 320 1518 320 1500 324Z" fill="url(#wm-roofSnow)" stroke="#23445a" stroke-width="1.5" stroke-linejoin="round"/>');
    p.push('<path d="M1504 322 C1523 318 1542 318 1561 323" fill="none" stroke="#fff" stroke-width="1.7" opacity=".82" stroke-linecap="round"/>');
    p.push('<path d="M1533 286 V263" fill="none" stroke="#7fa6b5" stroke-width="1.9" stroke-linecap="round"/><circle cx="1533" cy="259" r="3.5" fill="#f4dca2"/><circle cx="1533" cy="259" r="11" fill="#ffe5aa" opacity=".18"/>');
    p.push('<g fill="#f5d899" opacity=".82"><circle cx="1474" cy="422" r="1.4"/><circle cx="1579" cy="421" r="1.4"/><circle cx="1508" cy="370" r="1.2"/><circle cx="1557" cy="374" r="1.2"/><circle cx="1533" cy="333" r="1.1"/></g>');
    p.push('<g transform="translate(1460 394) scale(.56)"><use href="#wm-lantern"/><circle cx="0" cy="12" r="16" fill="#ffe0a2" opacity=".16"/></g><g transform="translate(1590 394) scale(.56)"><use href="#wm-lantern"/><circle cx="0" cy="12" r="16" fill="#ffe0a2" opacity=".16"/></g>');
    p.push('</g>');
    // 玉栏
    p.push('<g transform="translate(-22 0)" fill="none" stroke="#d8e8e8" stroke-width="1.7" opacity=".78" stroke-linecap="round"><path d="M1451 458 V449 M1466 458 V449 M1481 458 V449 M1496 458 V449 M1551 458 V449 M1566 458 V449 M1581 458 V449 M1594 458 V449"/></g>');
    // 冰瀑与冰晶
    p.push('<path d="M1586 457 C1592 483 1588 512 1596 535 C1601 550 1595 566 1598 584 L1610 586 C1613 559 1605 541 1615 521 C1621 495 1607 475 1612 458Z" fill="url(#wm-waterfall)" opacity=".64"/>');
    p.push('<g fill="none" stroke="#edf9fb" stroke-width="1.4" stroke-linecap="round" opacity=".6"><path d="M1593 466 C1597 488 1593 507 1600 527 M1605 471 C1607 492 1603 510 1608 528 M1598 544 C1593 561 1600 571 1597 582"/></g>');
    p.push('<g fill="#c3e9f2" stroke="#3c657d" stroke-width=".9" opacity=".82"><path d="M1587 460 L1589 476 L1592 462Z"/><path d="M1608 458 L1610 474 L1614 461Z"/><path d="M1598 536 L1600 551 L1603 538Z"/></g>');
    var crystals = [[1345,522,.72],[1372,509,.55],[1425,486,.5],[1559,486,.52],[1599,584,.55],[1322,562,.46]];
    for (i = 0; i < crystals.length; i++) { var c = crystals[i]; p.push('<g transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ')" fill="#bce5ef" stroke="#4c7c93" stroke-width="1" opacity=".76"><path d="M0 0 L-7 -28 L0 -54 L7 -28Z"/><path d="M-6 -29 L0 -23 L8 -31" fill="none" stroke="#fff" stroke-opacity=".6"/><path d="M11 0 L8 -22 L14 -38 L19 -20Z" opacity=".7"/></g>'); }
    // 雪松
    p.push(snowPine(1444, 562, .64));
    p.push(snowPine(1418, 598, .47));
    p.push(snowPine(1562, 588, .59));
    p.push(snowPine(1592, 628, .45));
    // 云气与飞雪
    p.push(cloud(1314, 500, .8, '#b7dfe9', .46));
    p.push(cloud(1512, 532, .95, '#c3e4ec', .52));
    p.push(cloud(1410, 590, .58, '#b6d9e3', .4));
    p.push(cloud(1602, 520, .62, '#b6d9e3', .4));
    p.push('<g fill="#f7fbf8" opacity=".82"><circle cx="1348" cy="350" r="1.5"/><circle cx="1408" cy="324" r="1.2"/><circle cx="1452" cy="282" r="1.4"/><circle cx="1584" cy="283" r="1.4"/><circle cx="1570" cy="202" r="1.1"/><circle cx="1393" cy="264" r="1"/><circle cx="1512" cy="213" r="1.2"/><circle cx="1434" cy="541" r="1.2"/><circle cx="1558" cy="551" r="1.1"/><circle cx="1508" cy="565" r="1.1"/><circle cx="1377" cy="452" r="1.2"/><circle cx="1443" cy="481" r="1"/><circle cx="1480" cy="514" r="1.3"/><circle cx="1528" cy="481" r="1"/><circle cx="1360" cy="408" r="1.2"/><circle cx="1388" cy="382" r="1"/></g>');
    p.push('<g fill="#5e8fa7" opacity=".6"><circle cx="1412" cy="448" r="1.3"/><circle cx="1497" cy="302" r="1.2"/><circle cx="1552" cy="357" r="1.2"/><circle cx="1518" cy="492" r="1.2"/><circle cx="1470" cy="463" r="1.1"/></g>');
    p.push('<g fill="none" stroke="#a9d5e3" stroke-opacity=".14" stroke-width="13" stroke-linecap="round" filter="url(#wm-blurL)"><path d="M1318 555 C1370 532 1415 544 1464 552"/><path d="M1508 586 C1547 575 1590 590 1620 576"/></g>');
    p.push('</g>');
    return p.join('');
  }

  Z.buildWorldMapArt = function () {
    return buildDefs() + '<g id="wmapRoot">' + backgroundArt() + zoneTianting() + zoneXianyue() + zoneHuaguo() + zoneLingshan() + zoneYuxu() + zoneDusk() + compassArt() + roadsArt() + overlayArt() + '</g>';
  };
})();
