/* 造梦西游 · 山河问心图 — 程序化内联 SVG 地图美术（UI-MAP-01）
   所有地形/建筑/植被均由本文件生成，运行时与 file:// 均无外部图片请求。 */
(function () {
  'use strict';
  var Z = window.ZMXY;

  function star(x, y, s, fill, opacity) {
    return '<use href="#wm-star4" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + (fill || '#f5dfb2') + '" opacity="' + (opacity == null ? 1 : opacity) + '"/>';
  }
  function dot(x, y, r, fill, opacity) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" opacity="' + (opacity == null ? 1 : opacity) + '"/>';
  }
  function petals(items, fill, opacity) {
    var s = '<g fill="' + fill + '" opacity="' + opacity + '">';
    for (var i = 0; i < items.length; i++) {
      var p = items[i];
      s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + (p[3] || p[2] * 0.45) + '" transform="rotate(' + (p[4] || 0) + ' ' + p[0] + ' ' + p[1] + ')"/>';
    }
    return s + '</g>';
  }
  function tree(id, x, y, scale) {
    return '<use href="#' + id + '" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')"/>';
  }

  var DEFS = [
    '<defs>',
    '<linearGradient id="wm-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cdb48a"/><stop offset=".33" stop-color="#e2d0ad"/><stop offset=".66" stop-color="#d3b990"/><stop offset="1" stop-color="#b6976b"/></linearGradient>',
    '<radialGradient id="wm-paperLight" cx=".5" cy=".38" r=".68"><stop offset="0" stop-color="#fbf0da" stop-opacity=".62"/><stop offset=".66" stop-color="#f2e0c0" stop-opacity=".18"/><stop offset="1" stop-color="#f2e0c0" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-washDusk"><stop offset="0" stop-color="#cf8363" stop-opacity=".58"/><stop offset=".56" stop-color="#c4775d" stop-opacity=".32"/><stop offset="1" stop-color="#c4775d" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-washJade"><stop offset="0" stop-color="#78a789" stop-opacity=".52"/><stop offset=".6" stop-color="#82ab8d" stop-opacity=".26"/><stop offset="1" stop-color="#82ab8d" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-washNight"><stop offset="0" stop-color="#1e4056" stop-opacity=".76"/><stop offset=".58" stop-color="#274b61" stop-opacity=".38"/><stop offset="1" stop-color="#2d5066" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-washCelestial"><stop offset="0" stop-color="#eaca86" stop-opacity=".55"/><stop offset=".6" stop-color="#dcbc7a" stop-opacity=".25"/><stop offset="1" stop-color="#dcbc7a" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-washLotus"><stop offset="0" stop-color="#86ac90" stop-opacity=".5"/><stop offset=".58" stop-color="#9db28c" stop-opacity=".24"/><stop offset="1" stop-color="#d8ba7c" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-washSnow"><stop offset="0" stop-color="#6a969b" stop-opacity=".46"/><stop offset=".58" stop-color="#82a6a6" stop-opacity=".22"/><stop offset="1" stop-color="#9bb7b6" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-haloDusk"><stop offset="0" stop-color="#ffe3a2" stop-opacity=".82"/><stop offset=".5" stop-color="#f4c67b" stop-opacity=".3"/><stop offset="1" stop-color="#f4c67b" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-haloMoon"><stop offset="0" stop-color="#f2f1df" stop-opacity=".66"/><stop offset=".46" stop-color="#dfe3d2" stop-opacity=".25"/><stop offset="1" stop-color="#dfe3d2" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-haloGold"><stop offset="0" stop-color="#f9dda0" stop-opacity=".82"/><stop offset=".54" stop-color="#ecc57e" stop-opacity=".28"/><stop offset="1" stop-color="#ecc57e" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-haloCold"><stop offset="0" stop-color="#eaf5ef" stop-opacity=".68"/><stop offset=".5" stop-color="#c9dfdc" stop-opacity=".22"/><stop offset="1" stop-color="#c9dfdc" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="wm-sunDusk"><stop offset="0" stop-color="#ffeab6"/><stop offset=".54" stop-color="#f2b56b"/><stop offset="1" stop-color="#d4704b"/></radialGradient>',
    '<radialGradient id="wm-sunPeach"><stop offset="0" stop-color="#fff3c8"/><stop offset=".6" stop-color="#f0cd86"/><stop offset="1" stop-color="#db9a5d"/></radialGradient>',
    '<linearGradient id="wm-mGreenBack" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#88ad92"/><stop offset=".55" stop-color="#648e78"/><stop offset="1" stop-color="#4b7164"/></linearGradient>',
    '<linearGradient id="wm-mGreen" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#7dac8a"/><stop offset=".45" stop-color="#4f8068"/><stop offset="1" stop-color="#2c574b"/></linearGradient>',
    '<linearGradient id="wm-mGreen2" x1="0" y1="0" x2=".22" y2="1"><stop offset="0" stop-color="#7aa781"/><stop offset=".5" stop-color="#4b7a63"/><stop offset="1" stop-color="#2b5147"/></linearGradient>',
    '<linearGradient id="wm-mBlueBack" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#506e7e"/><stop offset=".6" stop-color="#355467"/><stop offset="1" stop-color="#253f52"/></linearGradient>',
    '<linearGradient id="wm-nightRock" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#416273"/><stop offset=".45" stop-color="#2a4b5e"/><stop offset="1" stop-color="#173545"/></linearGradient>',
    '<linearGradient id="wm-nightRockDark" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#27485b"/><stop offset=".6" stop-color="#193b4d"/><stop offset="1" stop-color="#0f2a3a"/></linearGradient>',
    '<linearGradient id="wm-nightCliff" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#3c6072"/><stop offset=".5" stop-color="#254757"/><stop offset="1" stop-color="#143242"/></linearGradient>',
    '<linearGradient id="wm-nightCliffLight" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#486d7d"/><stop offset=".55" stop-color="#2f5468"/><stop offset="1" stop-color="#1a394c"/></linearGradient>',
    '<linearGradient id="wm-cave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071a27"/><stop offset=".56" stop-color="#0f303d"/><stop offset="1" stop-color="#06141e"/></linearGradient>',
    '<linearGradient id="wm-pondNight" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#305e70"/><stop offset=".55" stop-color="#1d4559"/><stop offset="1" stop-color="#0d2c3d"/></linearGradient>',
    '<linearGradient id="wm-mLotus" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#8eab84"/><stop offset=".48" stop-color="#5f846f"/><stop offset="1" stop-color="#3d655d"/></linearGradient>',
    '<linearGradient id="wm-pondLotus" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#85b3a5"/><stop offset=".55" stop-color="#5b948a"/><stop offset="1" stop-color="#346e6e"/></linearGradient>',
    '<linearGradient id="wm-snowBack" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#dfe7e0"/><stop offset=".6" stop-color="#b3cbc9"/><stop offset="1" stop-color="#87a9ae"/></linearGradient>',
    '<linearGradient id="wm-snowPeak" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#f8f6ec"/><stop offset=".48" stop-color="#cbdad6"/><stop offset="1" stop-color="#8cafb2"/></linearGradient>',
    '<linearGradient id="wm-snowShade" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#8db1b4"/><stop offset="1" stop-color="#517985"/></linearGradient>',
    '<linearGradient id="wm-waterfall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef6ec" stop-opacity=".96"/><stop offset=".55" stop-color="#c7e2d8" stop-opacity=".9"/><stop offset="1" stop-color="#8fc1bc" stop-opacity=".76"/></linearGradient>',
    '<linearGradient id="wm-waterPool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#67a39a"/><stop offset="1" stop-color="#356f6c"/></linearGradient>',
    '<linearGradient id="wm-goldRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfb66f"/><stop offset=".55" stop-color="#c29046"/><stop offset="1" stop-color="#8f6432"/></linearGradient>',
    '<linearGradient id="wm-tealRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aac9c3"/><stop offset=".55" stop-color="#7ea3a0"/><stop offset="1" stop-color="#486e75"/></linearGradient>',
    '<linearGradient id="wm-jadePillar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1ead6"/><stop offset=".55" stop-color="#d4d2bc"/><stop offset="1" stop-color="#a4b6a6"/></linearGradient>',
    '<linearGradient id="wm-stoneGate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c0cbbf"/><stop offset=".5" stop-color="#819b9c"/><stop offset="1" stop-color="#506d7a"/></linearGradient>',
    '<linearGradient id="wm-cloudSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dfba" stop-opacity=".75"/><stop offset="1" stop-color="#e1c69d" stop-opacity=".12"/></linearGradient>',
    '<filter id="wm-soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>',
    '<filter id="wm-soft2" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>',
    '<filter id="wm-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="3" seed="17" result="n"/><feColorMatrix in="n" type="saturate" values="0"/></filter>',
    '<mask id="wm-moonMask" maskUnits="userSpaceOnUse" x="700" y="240" width="180" height="140"><rect x="700" y="240" width="180" height="140" fill="#000"/><circle cx="785" cy="304" r="48" fill="#fff"/><circle cx="803" cy="292" r="43" fill="#000"/></mask>',
    '<mask id="wm-moonMask2" maskUnits="userSpaceOnUse" x="1470" y="100" width="140" height="140"><rect x="1470" y="100" width="140" height="140" fill="#000"/><circle cx="1542" cy="168" r="36" fill="#fff"/><circle cx="1558" cy="157" r="34" fill="#000"/></mask>',
    '<g id="wm-star4"><path d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2Z"/></g>',
    '<g id="wm-bird" fill="none" stroke-linecap="round"><path d="M0 4 Q5 -1 10 4 M10 4 Q15 -1 20 4"/></g>',
    '<g id="wm-crane"><path d="M-24 6 C-12 1 1 -2 13 0 C18 -7 23 -13 29 -14 C31 -10 27 -6 24 -3 C29 2 24 7 16 8 C4 9 -8 6 -18 9 C-22 10 -26 8 -24 6Z" fill="#f1eedb" stroke="#344c56" stroke-width=".9"/><path d="M2 0 C-3 -10 -15 -15 -25 -13 C-16 -9 -8 -3 -2 3Z" fill="#d6ddd4" stroke="#344c56" stroke-width=".8"/><path d="M24 -5 L37 -4 L24 -1Z" fill="#42545d"/><path d="M13 4 C4 8 -7 7 -16 6" fill="none" stroke="#7d9598" stroke-width=".8"/></g>',
    '<g id="wm-peach-tree">',
    '<path d="M0 0 C4 -17 -2 -35 7 -51 C13 -64 23 -76 34 -88 M2 -32 C-10 -44 -24 -55 -35 -77 M7 -48 C24 -58 40 -68 52 -81 M5 -58 C10 -70 9 -82 7 -94" fill="none" stroke="#3b2a27" stroke-width="5" stroke-linecap="round"/>',
    '<path d="M-2 -4 C8 -18 17 -27 25 -38 M2 -34 C-8 -46 -17 -55 -24 -68" fill="none" stroke="#6a4b3d" stroke-width="1.7" stroke-linecap="round" opacity=".85"/>',
    '<g fill="#c97876"><ellipse cx="-35" cy="-78" rx="17" ry="15" transform="rotate(-18 -35 -78)"/><ellipse cx="7" cy="-95" rx="17" ry="16"/><ellipse cx="35" cy="-91" rx="19" ry="17" transform="rotate(14 35 -91)"/><ellipse cx="53" cy="-79" rx="14" ry="14"/><ellipse cx="17" cy="-72" rx="13" ry="12"/><ellipse cx="-13" cy="-66" rx="13" ry="11"/><ellipse cx="48" cy="-64" rx="11" ry="11"/></g>',
    '<g fill="#e9a79a"><ellipse cx="-38" cy="-83" rx="11" ry="9" transform="rotate(-18 -38 -83)"/><ellipse cx="5" cy="-101" rx="11" ry="9"/><ellipse cx="37" cy="-96" rx="12" ry="9" transform="rotate(14 37 -96)"/><ellipse cx="54" cy="-83" rx="8" ry="8"/><ellipse cx="20" cy="-77" rx="8" ry="7"/><ellipse cx="-15" cy="-70" rx="8" ry="6"/></g>',
    '<g fill="#f8cdbc"><circle cx="-42" cy="-88" r="3.2"/><circle cx="1" cy="-104" r="3"/><circle cx="33" cy="-99" r="3.2"/><circle cx="47" cy="-89" r="2.5"/><circle cx="23" cy="-80" r="2.3"/><circle cx="-10" cy="-73" r="2.2"/><circle cx="56" cy="-78" r="2"/></g>',
    '<g fill="#739173" opacity=".9"><ellipse cx="-25" cy="-74" rx="6" ry="2.3" transform="rotate(30 -25 -74)"/><ellipse cx="31" cy="-79" rx="6" ry="2.1" transform="rotate(-22 31 -79)"/><ellipse cx="61" cy="-67" rx="5" ry="2" transform="rotate(20 61 -67)"/></g>',
    '</g>',
    '<g id="wm-maple-tree">',
    '<path d="M0 0 C4 -17 -2 -35 7 -51 C13 -64 23 -76 34 -88 M2 -32 C-10 -44 -24 -55 -35 -77 M7 -48 C24 -58 40 -68 52 -81 M5 -58 C10 -70 9 -82 7 -94" fill="none" stroke="#2f2222" stroke-width="5" stroke-linecap="round"/>',
    '<path d="M-2 -4 C8 -18 17 -27 25 -38 M2 -34 C-8 -46 -17 -55 -24 -68" fill="none" stroke="#604238" stroke-width="1.7" stroke-linecap="round" opacity=".85"/>',
    '<g fill="#8f3b34"><ellipse cx="-35" cy="-78" rx="17" ry="15" transform="rotate(-18 -35 -78)"/><ellipse cx="7" cy="-95" rx="17" ry="16"/><ellipse cx="35" cy="-91" rx="19" ry="17" transform="rotate(14 35 -91)"/><ellipse cx="53" cy="-79" rx="14" ry="14"/><ellipse cx="17" cy="-72" rx="13" ry="12"/><ellipse cx="-13" cy="-66" rx="13" ry="11"/><ellipse cx="48" cy="-64" rx="11" ry="11"/></g>',
    '<g fill="#bd553c"><ellipse cx="-38" cy="-83" rx="11" ry="9" transform="rotate(-18 -38 -83)"/><ellipse cx="5" cy="-101" rx="11" ry="9"/><ellipse cx="37" cy="-96" rx="12" ry="9" transform="rotate(14 37 -96)"/><ellipse cx="54" cy="-83" rx="8" ry="8"/><ellipse cx="20" cy="-77" rx="8" ry="7"/><ellipse cx="-15" cy="-70" rx="8" ry="6"/></g>',
    '<g fill="#df7f49"><ellipse cx="-42" cy="-88" rx="5.2" ry="3.4" transform="rotate(-18 -42 -88)"/><ellipse cx="1" cy="-104" rx="5" ry="3.2"/><ellipse cx="33" cy="-99" rx="5.3" ry="3.4" transform="rotate(14 33 -99)"/><ellipse cx="47" cy="-89" rx="4" ry="3"/><ellipse cx="23" cy="-80" rx="3.8" ry="2.8"/><ellipse cx="-10" cy="-73" rx="3.6" ry="2.7"/></g>',
    '<g fill="#f2b56d" opacity=".85"><circle cx="-44" cy="-90" r="2.2"/><circle cx="-2" cy="-107" r="2"/><circle cx="32" cy="-102" r="2.2"/><circle cx="49" cy="-91" r="1.8"/><circle cx="24" cy="-82" r="1.7"/><circle cx="-9" cy="-75" r="1.6"/><circle cx="56" cy="-80" r="1.5"/></g>',
    '</g>',
    '<g id="wm-pine">',
    '<path d="M35 146 C28 112 38 77 33 45 C31 28 25 14 20 2 M35 112 C18 105 11 94 3 84 M37 92 C52 82 61 66 69 49" fill="none" stroke="#0d2933" stroke-width="5.5" stroke-linecap="round"/>',
    '<g fill="#153b46" stroke="#0b252f" stroke-width="1.2"><path d="M1 54 C13 40 43 38 57 52 C44 62 15 63 1 54Z"/><path d="M14 36 C26 21 50 20 62 34 C51 43 26 44 14 36Z"/><path d="M26 18 C35 4 50 4 60 16 C50 24 36 25 26 18Z"/><path d="M5 88 C17 72 50 72 67 86 C53 97 21 98 5 88Z"/><path d="M25 108 C39 96 56 93 71 104 C59 115 39 116 25 108Z"/><path d="M41 127 C52 117 65 114 79 124 C68 134 52 136 41 127Z"/><path d="M-9 74 C-2 65 13 61 24 69 C16 79 2 82 -9 74Z"/></g>',
    '<g fill="#5e8580" opacity=".45"><path d="M17 35 C29 25 45 24 57 32 C43 31 29 33 17 35Z"/><path d="M29 17 C36 9 48 8 56 14 C46 14 36 16 29 17Z"/><path d="M10 86 C23 77 47 76 60 84 C45 82 24 84 10 86Z"/></g>',
    '<g fill="#c6d7c7" opacity=".7"><path d="M31 23 C36 17 43 15 50 17 C44 19 37 21 31 23Z"/><path d="M17 45 C24 39 34 36 43 38 C34 40 25 43 17 45Z"/></g>',
    '</g>',
    '<g id="wm-cloud">',
    '<path d="M0 26 C3 11 22 5 37 14 C46 -4 76 -5 88 14 C109 3 135 14 133 34 C151 42 147 64 126 68 C110 83 84 82 72 69 C52 83 24 77 18 61 C4 62 -9 43 0 26Z" fill="#f1dfbb" fill-opacity=".7" stroke="#b38a58" stroke-width="1.5"/>',
    '<g fill="none" stroke="#b38a58" stroke-width="1.3" stroke-linecap="round" opacity=".85"><path d="M22 44 C21 31 38 27 46 37 C52 47 38 56 32 47"/><path d="M66 35 C74 20 96 25 96 40 C95 51 82 54 77 45"/><path d="M101 55 C114 50 125 57 122 67"/><path d="M13 61 C30 67 46 67 58 61"/></g>',
    '</g>',
    '<g id="wm-lotus">',
    '<g fill="#e9a59f" stroke="#a16466" stroke-width=".7"><ellipse cx="0" cy="-15" rx="6.5" ry="17"/><ellipse cx="0" cy="-15" rx="6.5" ry="17" transform="rotate(40)"/><ellipse cx="0" cy="-15" rx="6.5" ry="17" transform="rotate(80)"/><ellipse cx="0" cy="-15" rx="6.5" ry="17" transform="rotate(120)"/><ellipse cx="0" cy="-15" rx="6.5" ry="17" transform="rotate(160)"/><ellipse cx="0" cy="-15" rx="6.5" ry="17" transform="rotate(200)"/><ellipse cx="0" cy="-15" rx="6.5" ry="17" transform="rotate(240)"/><ellipse cx="0" cy="-15" rx="6.5" ry="17" transform="rotate(280)"/><ellipse cx="0" cy="-15" rx="6.5" ry="17" transform="rotate(320)"/></g>',
    '<g fill="#f4c5b5"><ellipse cx="0" cy="-10" rx="4.4" ry="12"/><ellipse cx="0" cy="-10" rx="4.4" ry="12" transform="rotate(60)"/><ellipse cx="0" cy="-10" rx="4.4" ry="12" transform="rotate(120)"/><ellipse cx="0" cy="-10" rx="4.4" ry="12" transform="rotate(180)"/><ellipse cx="0" cy="-10" rx="4.4" ry="12" transform="rotate(240)"/><ellipse cx="0" cy="-10" rx="4.4" ry="12" transform="rotate(300)"/></g>',
    '<g fill="#f9d9ca"><ellipse cx="0" cy="-7" rx="2.6" ry="8"/><ellipse cx="0" cy="-7" rx="2.6" ry="8" transform="rotate(72)"/><ellipse cx="2.2" cy="-6.4" rx="2.2" ry="6.6" transform="rotate(144)"/><ellipse cx="2.2" cy="-6.4" rx="2.2" ry="6.6" transform="rotate(216)"/><ellipse cx="0" cy="-7" rx="2.6" ry="8" transform="rotate(288)"/></g>',
    '<circle r="4.4" fill="#e4b352"/><g fill="#a77c2d"><circle cx="-2" cy="-1" r="1"/><circle cx="2" cy="1" r="1"/><circle cx="1" cy="-2" r=".8"/></g>',
    '</g>',
    '<g id="wm-lotus-bud"><path d="M0 0 C-11 -10 -9 -28 0 -38 C9 -28 11 -10 0 0Z" fill="#eaa9a1" stroke="#9d6164" stroke-width=".8"/><path d="M0 -2 C-4 -13 -3 -26 0 -35 C5 -24 5 -12 0 -2Z" fill="#f6c9ba"/></g>',
    '<g id="wm-lantern">',
    '<rect x="-11" y="-4" width="22" height="6" rx="1" fill="#7d8f8e" stroke="#112d38" stroke-width="1"/><rect x="-3" y="-22" width="6" height="18" fill="#6e8587" stroke="#112d38" stroke-width="1"/><rect x="-9" y="-37" width="18" height="15" rx="1" fill="#f3cc84" stroke="#1b3640" stroke-width="1.2"/><path d="M-14 -37 L0 -48 L14 -37Z" fill="#496b79" stroke="#102b37" stroke-width="1.2"/><path d="M-5 -37 V-22 M5 -37 V-22" fill="none" stroke="#1b3640" stroke-width="1" opacity=".6"/>',
    '</g>',
    '</defs>'
  ].join('');

  function baseArt() {
    return [
      '<rect width="1600" height="900" fill="url(#wm-paper)"/>',
      '<rect width="1600" height="900" fill="url(#wm-paperLight)"/>',
      '<ellipse cx="430" cy="185" rx="520" ry="290" fill="#f7dea9" opacity=".2"/>',
      '<ellipse cx="1220" cy="590" rx="540" ry="300" fill="#7ba69d" opacity=".12"/>',
      '<ellipse cx="180" cy="690" rx="310" ry="250" fill="#b5614e" opacity=".11"/>',
      '<g fill="none" stroke="#65503e" stroke-width="1" opacity=".16">',
      '<path d="M392 140 C440 90 524 78 594 104 C666 130 700 176 678 212 C657 247 606 249 578 228"/>',
      '<path d="M406 148 C446 108 520 96 576 114 C634 134 668 168 654 198 C640 225 604 228 586 216"/>',
      '<path d="M40 262 C104 255 92 300 146 293 C199 286 204 326 171 340"/>',
      '<path d="M392 764 C508 722 614 762 714 738 C806 716 890 738 977 754 C1078 774 1189 724 1298 747"/>',
      '<path d="M444 795 C549 759 629 790 729 768 C836 745 907 773 1009 785 C1124 800 1228 763 1337 786"/>',
      '<path d="M1538 635 C1511 663 1547 699 1512 727 C1486 748 1504 788 1548 798"/>',
      '<path d="M704 88 C710 51 766 39 803 61 C832 82 819 110 785 117"/>',
      '<path d="M1233 86 C1298 67 1360 88 1357 120 C1354 148 1308 151 1293 134"/>',
      '</g>',
      '<g fill="#795d44" opacity=".1" filter="url(#wm-soft)"><ellipse cx="808" cy="80" rx="180" ry="22"/><ellipse cx="1552" cy="616" rx="76" ry="154"/><ellipse cx="70" cy="240" rx="64" ry="144"/><ellipse cx="440" cy="845" rx="280" ry="35"/></g>',
      '<g opacity=".28" fill="#695540"><path d="M0 822 L48 793 L90 806 L143 755 L183 780 L228 759 L273 795 L326 768 L380 804 L431 745 L480 789 L540 771 L590 802 L650 758 L700 792 L764 751 L812 787 L868 768 L922 806 L966 782 L1029 811 L1090 776 L1140 800 L1194 758 L1248 788 L1308 748 L1361 785 L1415 761 L1470 794 L1517 775 L1562 800 L1600 783 L1600 900 L0 900Z"/><path d="M0 856 L70 824 L134 844 L202 811 L268 846 L340 822 L412 850 L485 824 L560 854 L638 833 L720 859 L790 836 L866 860 L951 833 L1034 860 L1112 833 L1192 860 L1270 836 L1355 862 L1438 837 L1524 859 L1600 840 L1600 900 L0 900Z" fill="#5a4a3a" opacity=".75"/></g>',
      '<rect x="0" y="0" width="1600" height="900" fill="none"/>'
    ].join('');
  }

  function coastLabel(x, y, text, fill, opacity, rotate) {
    return '<text x="' + x + '" y="' + y + '" fill="' + fill + '" font-size="13" letter-spacing="3" opacity="' + opacity + '"' + (rotate ? ' transform="rotate(' + rotate + ' ' + x + ' ' + y + ')"' : '') + '>' + text + '</text>';
  }

  function zoneDusk() {
    var p = [];
    p.push('<g id="wmZoneDusk" data-zone="prologue">');
    p.push('<ellipse cx="176" cy="612" rx="224" ry="288" fill="url(#wm-washDusk)"/>');
    p.push('<circle cx="252" cy="586" r="120" fill="url(#wm-haloDusk)"/>');
    p.push('<circle cx="252" cy="586" r="79" fill="none" stroke="#f6c98a" stroke-opacity=".22" stroke-width="1.2"/>');
    p.push('<circle cx="252" cy="586" r="66" fill="url(#wm-sunDusk)" stroke="#f8d8a1" stroke-opacity=".5" stroke-width="1.2"/>');
    p.push('<path d="M203 582 C223 568 279 563 305 575" fill="none" stroke="#ffe8b8" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/>');
    p.push('<path d="M193 590 C219 602 272 604 310 589" fill="none" stroke="#9f5145" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>');
    p.push('<g stroke="#4a3638" stroke-width="1.5" opacity=".55"><use href="#wm-bird" transform="translate(178 512) scale(.8)"/><use href="#wm-bird" transform="translate(211 498) scale(.6)"/><use href="#wm-bird" transform="translate(322 532) scale(.7)"/></g>');
    p.push('<path d="M0 658 L28 600 L51 626 L80 558 L105 600 L129 570 L160 610 L190 569 L220 604 L251 558 L280 600 L310 566 L340 610 L356 590 L390 640 L390 690 L0 690Z" fill="#6d4f62" opacity=".42"/>');
    p.push('<g fill="none" stroke="#f3d0a1" stroke-width="1.4" opacity=".25" stroke-linecap="round"><path d="M80 558 L91 579 M129 570 L142 590 M160 610 L173 633 M251 558 L262 578 M310 566 L323 588 M340 610 L350 628"/></g>');
    p.push('<path d="M0 668 C92 656 179 670 264 661 C319 655 359 657 402 665 L402 691 L0 691Z" fill="#f3deb9" opacity=".24" filter="url(#wm-soft2)"/>');
    p.push('<path d="M0 714 C44 679 70 665 103 614 C126 628 143 659 160 673 C182 656 201 674 224 701 C246 675 275 653 304 632 C326 648 342 672 365 656 C382 675 393 701 407 735 L0 745Z" fill="#4c374c" opacity=".76"/>');
    p.push('<g fill="none" stroke="#dba07b" stroke-opacity=".27" stroke-width="1.7" stroke-linecap="round"><path d="M103 614 C115 638 123 656 138 677 M304 632 C313 649 324 666 339 688 M365 656 C373 670 381 684 390 703"/></g>');
    p.push('<path d="M0 731 C37 712 65 684 95 666 C124 649 147 667 168 697 C190 722 216 710 239 738 C266 772 303 786 349 799 L367 880 L0 880Z" fill="#342b3a"/>');
    p.push('<path d="M95 666 C100 697 92 724 109 755 C127 790 152 817 186 846 M168 697 C174 723 186 749 209 772 M239 738 C251 759 267 782 292 803 M0 776 C38 765 66 773 96 788 C121 800 147 806 174 808" fill="none" stroke="#b67862" stroke-opacity=".34" stroke-width="2" stroke-linecap="round"/>');
    p.push('<path d="M0 769 C41 758 78 765 110 782 C137 795 162 801 189 799" fill="none" stroke="#f5d7a4" stroke-opacity=".14" stroke-width="1.4"/>');
    p.push('<path d="M326 874 C320 837 289 806 268 774 C246 741 252 705 283 681 C306 663 326 647 336 624 C345 603 341 581 326 561" fill="none" stroke="#1e1a24" stroke-opacity=".25" stroke-width="15" stroke-linecap="round"/>');
    p.push('<path d="M326 874 C320 837 289 806 268 774 C246 741 252 705 283 681 C306 663 326 647 336 624 C345 603 341 581 326 561" fill="none" stroke="#f2be73" stroke-opacity=".68" stroke-width="9" stroke-linecap="round"/>');
    p.push('<path d="M324 870 C318 836 288 806 267 774 C245 741 252 707 283 684 C307 666 326 649 336 625 C345 604 342 584 331 566" fill="none" stroke="#ffe0a6" stroke-opacity=".72" stroke-width="2" stroke-linecap="round"/>');
    p.push('<g><path d="M237 758 C253 738 280 739 298 762 L297 770 C280 750 255 750 240 769Z" fill="#2c242c" stroke="#d49c63" stroke-width="1.2" stroke-opacity=".8"/><path d="M243 754 C256 742 278 743 292 759" fill="none" stroke="#eac38e" stroke-width="1.4" opacity=".65"/><path d="M250 744 V760 M285 743 V761" stroke="#c4905e" stroke-width="2" stroke-linecap="round"/></g>');
    p.push('<path d="M264 684 C280 662 314 656 342 671 L356 702 L291 716 L260 700Z" fill="#3a303b" stroke="#9f7264" stroke-opacity=".3" stroke-width="1.4"/>');
    p.push('<g transform="translate(302 605)">');
    p.push('<path d="M-38 30 C-25 22 -15 12 -10 0 L-2 -7 L2 -7 L10 0 C15 12 25 22 38 30 C19 25 -18 25 -38 30Z" fill="#2e252d" stroke="#e3ac69" stroke-width="1.5"/>');
    p.push('<path d="M-22 30 L22 30 L27 58 L-27 58Z" fill="#392d34" stroke="#b98255" stroke-width="1.1"/>');
    p.push('<path d="M-22 30 H22 M-25 58 H25" fill="none" stroke="#c08d5c" stroke-width="1.2" opacity=".7"/>');
    p.push('<path d="M-17 39 H17 V54 H-17Z" fill="#1f1c24" stroke="#8f6647" stroke-width="1"/>');
    p.push('<path d="M-4 40 H4 V52 H-4Z" fill="#f2bd68" opacity=".95"/><path d="M-12 43 H-7 V51 H-12Z M7 43 H12 V51 H7Z" fill="#d79a55" opacity=".8"/>');
    p.push('<path d="M-1 -7 L-1 -22 M-6 -18 L4 -18" fill="none" stroke="#e8b16c" stroke-width="1.6" stroke-linecap="round"/><circle cx="-1" cy="-24" r="2.8" fill="#f6d291"/>');
    p.push('<path d="M-31 58 L-40 72 M-22 58 L-27 77 M22 58 L27 77 M31 58 L40 72" stroke="#c18a60" stroke-width="1.2" opacity=".7" fill="none"/>');
    p.push('<path d="M-33 27 L-33 42" stroke="#e4b36d" stroke-width="1.2" opacity=".7"/><circle cx="-33" cy="43" r="5" fill="#f4bf6c" stroke="#6d4b35" stroke-width="1"/><circle cx="-33" cy="43" r="15" fill="#ffcf7c" opacity=".16"/>');
    p.push('</g>');
    p.push(tree('wm-maple-tree', 22, 706, 1.22));
    p.push(tree('wm-maple-tree', 62, 742, .72));
    p.push('<g fill="#8a3e36"><path d="M49 628 C57 616 74 619 80 630 C91 627 99 640 89 648 C84 658 67 656 61 647 C48 648 43 637 49 628Z"/><path d="M7 693 C16 680 35 684 41 696 C54 696 55 712 42 717 C33 728 12 721 8 708 C-2 705 -1 697 7 693Z"/></g>');
    p.push('<g fill="#c85e43"><path d="M57 635 C65 627 76 631 77 640 C86 644 79 653 72 651 C65 658 56 651 58 645 C50 643 51 638 57 635Z"/><path d="M17 700 C25 692 36 696 38 704 C46 708 40 717 33 714 C26 720 17 714 19 708 C12 706 13 703 17 700Z"/></g>');
    p.push('<g fill="#efb26e"><circle cx="64" cy="638" r="2.4"/><circle cx="75" cy="646" r="1.8"/><circle cx="25" cy="702" r="2.2"/><circle cx="36" cy="711" r="1.5"/><circle cx="91" cy="641" r="2"/></g>');
    p.push('<g fill="#f4ca8d" opacity=".8"><circle cx="78" cy="598" r="1.4"/><circle cx="110" cy="628" r="1.8"/><circle cx="150" cy="592" r="1.2"/><circle cx="189" cy="653" r="1.7"/><circle cx="242" cy="634" r="1.4"/><circle cx="255" cy="688" r="1.2"/><circle cx="133" cy="712" r="1.3"/></g>');
    p.push('<g transform="translate(160 744) scale(.55)" opacity=".86"><use href="#wm-lantern"/><circle cx="0" cy="-30" r="34" fill="#ffd17f" opacity=".2"/></g>');
    p.push(coastLabel(270, 817, '落霞古道', '#f2d5a5', '.63', -7));
    p.push(petals([[170, 530, 4, 2, -20], [205, 560, 3.4, 1.6, 30], [120, 585, 4.2, 2, 12], [290, 556, 3.5, 1.6, -35], [66, 610, 3, 1.5, 22]], '#d7764e', '.7'));
    p.push('</g>');
    return p.join('');
  }

  function zoneHuaguo() {
    var p = [];
    p.push('<g id="wmZoneHuaguo" data-zone="huaguoshan">');
    p.push('<ellipse cx="486" cy="290" rx="226" ry="214" fill="url(#wm-washJade)"/>');
    p.push('<circle cx="620" cy="135" r="84" fill="url(#wm-haloDusk)" opacity=".6"/>');
    p.push('<circle cx="620" cy="135" r="44" fill="url(#wm-sunPeach)" opacity=".95"/>');
    p.push('<g stroke="#413a32" stroke-width="1.4" opacity=".52"><use href="#wm-bird" transform="translate(646 223) scale(.8)"/><use href="#wm-bird" transform="translate(672 210) scale(.6)"/><use href="#wm-bird" transform="translate(326 173) scale(.7)"/></g>');
    p.push('<path d="M274 424 L306 340 L329 362 L354 285 L378 320 L404 251 L428 286 L452 252 L479 309 L511 271 L541 337 L575 295 L607 349 L640 308 L673 390 L697 431 L274 455Z" fill="url(#wm-mGreenBack)" opacity=".52"/>');
    p.push('<g fill="none" stroke="#f0e4c3" stroke-width="1.4" opacity=".42" stroke-linecap="round"><path d="M354 285 L366 309 M404 251 L416 276 M452 252 L464 279 M511 271 L523 297 M575 295 L586 320 M640 308 L650 332"/></g>');
    p.push('<path d="M294 415 C318 392 347 389 374 398 C407 380 434 388 458 404 C492 386 523 393 552 413 C583 394 617 401 651 421 C670 425 687 435 700 450 L294 451Z" fill="#e9dfc3" opacity=".27" filter="url(#wm-soft)"/>');
    // 主峰左
    p.push('<path d="M309 445 C327 371 346 301 372 240 C388 197 404 159 427 136 C446 149 457 176 466 208 C479 255 472 311 488 372 C493 397 503 419 517 445Z" fill="url(#wm-mGreen)" stroke="#1f3a32" stroke-width="2.1" stroke-linejoin="round"/>');
    p.push('<path d="M427 136 C410 169 397 205 384 242 C371 280 361 323 351 361 L365 370 C378 323 391 280 405 244 C417 208 429 178 440 159Z" fill="#d9dfaf" opacity=".16"/>');
    p.push('<path d="M427 136 C414 187 409 236 392 282 C382 312 373 348 367 392 M447 171 C439 219 447 262 433 310 C426 338 431 376 440 410 M385 224 L373 255 M411 268 L398 299 M455 302 L446 336 M374 350 L365 376" fill="none" stroke="#173d33" stroke-opacity=".34" stroke-width="1.7" stroke-linecap="round"/>');
    p.push('<path d="M427 136 C408 160 397 191 383 226 M421 155 L410 180 M406 195 L391 228" fill="none" stroke="#f0e1b1" stroke-opacity=".56" stroke-width="1.5" stroke-linecap="round"/>');
    p.push('<g fill="#d0c695" opacity=".44"><path d="M352 344 L376 336 L386 346 L360 354Z"/><path d="M409 352 L432 343 L444 354 L417 363Z"/><path d="M446 253 L465 245 L470 253 L451 263Z"/><path d="M338 397 L360 390 L370 399 L347 406Z"/></g>');
    // 主峰右
    p.push('<path d="M464 447 C480 374 500 312 527 258 C542 223 558 184 579 163 C598 172 610 200 620 232 C634 278 643 336 656 395 C661 416 669 432 681 451 L464 451Z" fill="url(#wm-mGreen2)" stroke="#1f3a32" stroke-width="2.1" stroke-linejoin="round"/>');
    p.push('<path d="M579 163 C571 201 565 235 556 270 C548 302 544 338 540 379 M593 193 C592 226 586 254 586 286 M615 238 C616 266 621 297 627 327 M568 370 L556 396" fill="none" stroke="#173d33" stroke-opacity=".34" stroke-width="1.7" stroke-linecap="round"/>');
    p.push('<path d="M579 163 C587 184 597 205 605 229" fill="none" stroke="#f3d997" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>');
    p.push('<g fill="#d0c695" opacity=".44"><path d="M609 316 L631 307 L642 318 L620 327Z"/><path d="M538 394 L562 385 L576 396 L550 405Z"/><path d="M571 283 L590 275 L596 284 L578 292Z"/></g>');
    // 水帘洞与瀑布
    p.push('<path d="M536 367 C534 319 552 285 580 278 C609 284 628 319 625 369Z" fill="#1b3532"/>');
    p.push('<path d="M541 365 C540 322 556 291 580 284 C603 290 620 323 619 366" fill="none" stroke="#b1cab4" stroke-opacity=".5" stroke-width="2"/>');
    p.push('<path d="M562 177 C559 209 559 243 565 276 C569 299 570 324 573 352 L597 352 C595 324 596 296 593 270 C588 235 589 203 588 177Z" fill="url(#wm-waterfall)" opacity=".95"/>');
    p.push('<path d="M568 188 C566 220 567 251 574 282 C578 307 579 331 580 348 M581 194 C580 223 583 253 587 282 C590 306 591 328 591 346" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/>');
    p.push('<g fill="#dfeadd" opacity=".34"><ellipse cx="578" cy="235" rx="24" ry="7" filter="url(#wm-soft2)"/><ellipse cx="580" cy="364" rx="54" ry="11" filter="url(#wm-soft2)"/></g>');
    p.push('<path d="M549 260 C558 253 569 256 575 266" fill="none" stroke="#d8e4d0" stroke-width="2.2" opacity=".65" stroke-linecap="round"/><path d="M589 283 C598 280 605 283 609 290" fill="none" stroke="#d8e4d0" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>');
    p.push('<ellipse cx="583" cy="374" rx="86" ry="21" fill="url(#wm-waterPool)" opacity=".93"/>');
    p.push('<ellipse cx="583" cy="374" rx="86" ry="21" fill="none" stroke="#19413f" stroke-width="1.3" opacity=".55"/>');
    p.push('<ellipse cx="583" cy="367" rx="49" ry="8" fill="none" stroke="#e4f0e6" stroke-opacity=".7" stroke-width="1.5"/><ellipse cx="584" cy="383" rx="65" ry="8" fill="none" stroke="#deeee3" stroke-opacity=".33" stroke-width="1.2"/><ellipse cx="583" cy="391" rx="39" ry="4" fill="none" stroke="#deeee3" stroke-opacity=".25" stroke-width="1"/>');
    p.push('<g fill="#eff6eb" opacity=".78"><circle cx="566" cy="365" r="2"/><circle cx="596" cy="361" r="1.6"/><circle cx="607" cy="370" r="1.3"/><circle cx="548" cy="375" r="1.4"/><circle cx="623" cy="379" r="1.1"/></g>');
    p.push('<path d="M649 382 C665 357 689 356 706 374" fill="none" stroke="#d3bb90" stroke-width="8" stroke-linecap="round" opacity=".7"/><path d="M649 374 C665 349 689 348 706 365" fill="none" stroke="#55402f" stroke-width="2" stroke-linecap="round" opacity=".62"/><path d="M659 368 V356 M690 354 V367" stroke="#5c4635" stroke-width="1.6" opacity=".6"/>');
    p.push('<ellipse cx="526" cy="428" rx="26" ry="7" fill="#d9cba9" opacity=".5"/><path d="M532 409 C520 415 511 422 501 433" fill="none" stroke="#e8d9b7" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11" opacity=".75"/>');
    // 桃林
    p.push(tree('wm-peach-tree', 330, 359, 1.06));
    p.push(tree('wm-peach-tree', 659, 362, .92));
    p.push(tree('wm-peach-tree', 704, 403, .68));
    p.push(tree('wm-peach-tree', 288, 405, .67));
    p.push(tree('wm-peach-tree', 626, 424, .54));
    // 水帘洞外的石猴小像
    p.push('<g transform="translate(452 438)"><ellipse cx="0" cy="8" rx="14" ry="7" fill="#25443a" opacity=".35"/><path d="M-10 8 C-13 -2 -6 -7 1 -7 C8 -7 14 -1 12 8Z" fill="#7b8d7e" stroke="#2e463a" stroke-width="1.2"/><circle cx="2" cy="-13" r="8.5" fill="#8a9b89" stroke="#2e463a" stroke-width="1.2"/><circle cx="-5" cy="-15" r="3" fill="#7b8d7e" stroke="#2e463a" stroke-width="1"/><circle cx="8" cy="-15" r="3" fill="#7b8d7e" stroke="#2e463a" stroke-width="1"/><path d="M-3 -12 h1.6 M4 -12 h1.6" stroke="#2e463a" stroke-width="1.2" stroke-linecap="round"/><path d="M-11 1 C-22 -4 -21 -17 -11 -20" fill="none" stroke="#2e463a" stroke-width="2" stroke-linecap="round"/><circle cx="-10" cy="-23" r="5" fill="#e7a497" stroke="#975d5c" stroke-width=".8"/><path d="M-13 -24 Q-10 -30 -7 -24 Q-10 -21 -13 -24Z" fill="#f4bfb1"/></g>');
    // 石灯与落英
    p.push('<g transform="translate(506 455) scale(.62)"><use href="#wm-lantern"/><circle cx="0" cy="-30" r="30" fill="#ffd17f" opacity=".18"/></g>');
    p.push('<g fill="none" stroke="#26392f" stroke-width="2.6" stroke-linecap="round" opacity=".58"><path d="M457 452 C470 440 486 438 501 444"/></g>');
    p.push(petals([[309, 245, 5, 2.3, -28], [343, 203, 4, 1.8, 16], [480, 214, 3.2, 1.6, -18], [646, 243, 4.5, 2, 24], [672, 317, 4, 1.8, -40], [614, 322, 3, 1.5, 20], [344, 310, 3.8, 1.8, -10], [425, 333, 3.2, 1.5, 30], [397, 377, 3.4, 1.5, -22], [522, 307, 3, 1.5, 16], [558, 410, 3.6, 1.7, -16], [702, 345, 3, 1.4, 34]], '#eaa297', '.88'));
    p.push(petals([[374, 232, 2.4, 1.2, 10], [488, 289, 2.6, 1.2, -20], [600, 335, 2.4, 1.2, 28], [684, 380, 2.4, 1.2, -10], [333, 288, 2, 1.1, 12]], '#f7cabc', '.9'));
    p.push(coastLabel(620, 321, '水帘洞', '#2e4537', '.62', 4));
    p.push('</g>');
    return p.join('');
  }

  /* 第二章 · 斜月三星洞：星汉、斜月、三星、听道崖、洞门石阶与松影——本轮重点精修 */
  function zoneXianyue() {
    var p = [];
    p.push('<g id="wmZoneXianyue" data-zone="xianyue">');
    p.push('<ellipse cx="735" cy="462" rx="218" ry="286" fill="url(#wm-washNight)"/>');
    p.push('<path d="M550 452 C586 387 651 344 730 328 C803 314 865 331 910 371 C864 407 808 427 750 450 C671 478 610 486 550 452Z" fill="#2f566b" opacity=".18" filter="url(#wm-soft)"/>');
    p.push('<path d="M590 365 C635 330 690 297 752 287 C813 277 862 266 919 238" fill="none" stroke="#b8d7d4" stroke-width="26" opacity=".14" filter="url(#wm-soft)"/>');
    p.push('<path d="M590 365 C635 330 690 297 752 287 C813 277 862 266 919 238" fill="none" stroke="#dbe9de" stroke-width="1.3" stroke-dasharray="1 13" stroke-linecap="round" opacity=".62"/>');
    p.push('<path d="M600 349 C644 315 694 288 748 277 C807 265 860 255 905 232" fill="none" stroke="#dbe9de" stroke-width=".9" stroke-dasharray="1 23" stroke-linecap="round" opacity=".45"/>');
    var stars = [
      [585,300,.45,.85],[612,272,.35,.7],[640,343,.35,.7],[664,282,.4,.8],[700,265,.55,.9],[728,289,.35,.7],[736,342,.4,.8],
      [858,303,.4,.75],[880,314,.5,.8],[898,286,.35,.7],[830,343,.35,.7],[876,357,.3,.6],[618,384,.4,.7],[645,374,.3,.6],
      [697,379,.3,.6],[873,390,.3,.6],[902,408,.35,.65],[582,431,.4,.6],[607,452,.3,.6],[846,247,.3,.7],[689,236,.4,.7],
      [918,334,.3,.6],[652,423,.28,.55],[864,426,.33,.55],[596,492,.3,.6],[897,535,.25,.5],[922,450,.3,.5]
    ];
    for (var i = 0; i < stars.length; i++) p.push(star(stars[i][0], stars[i][1], stars[i][2], '#f7e3b9', stars[i][3]));
    var dust = [[612,351,1.4],[658,287,1.1],[702,307,1.2],[724,335,1.3],[812,348,1.1],[846,266,1.5],[868,282,1.0],[902,349,1.2],[628,359,1.0],[674,357,1.1],[866,374,1.3],[885,345,1.1],[592,394,1.1],[717,356,1.2],[854,403,1.0],[913,380,1.1],[660,392,1.1]];
    for (var j = 0; j < dust.length; j++) p.push(dot(dust[j][0], dust[j][1], dust[j][2], '#f7e3b9', '.75'));
    // 斜月与月晕
    p.push('<circle cx="785" cy="304" r="100" fill="url(#wm-haloMoon)"/>');
    p.push('<circle cx="785" cy="304" r="71" fill="none" stroke="#dbe5d9" stroke-opacity=".15" stroke-width="1.1" stroke-dasharray="2 8"/>');
    p.push('<circle cx="785" cy="304" r="48" fill="#eae5cf" mask="url(#wm-moonMask)"/>');
    p.push('<g fill="#adbbb6" opacity=".28"><circle cx="759" cy="299" r="5"/><circle cx="753" cy="322" r="3.4"/><circle cx="770" cy="339" r="4.2"/><circle cx="745" cy="309" r="2"/></g>');
    p.push('<path d="M707 330 C735 321 757 327 780 320 C798 315 819 319 837 328" fill="none" stroke="#d8e3dc" stroke-opacity=".25" stroke-width="7" stroke-linecap="round" filter="url(#wm-soft2)"/>');
    p.push('<path d="M793 349 C805 345 817 349 826 355" fill="none" stroke="#d8e3dc" stroke-opacity=".26" stroke-width="3" stroke-linecap="round"/>');
    // 三星连珠：由左至右引向洞门
    p.push('<g fill="none" stroke="#efd594" stroke-width="1.2" stroke-linecap="round" opacity=".7"><path d="M604 325 L634 307 L662 328 L690 303 L725 318 L756 298"/><path d="M836 297 L856 280 L876 291 L894 273"/></g>');
    p.push('<circle cx="634" cy="307" r="15" fill="#f8e6b6" opacity=".12"/><circle cx="634" cy="307" r="8" fill="none" stroke="#f4dfa9" stroke-width=".8" opacity=".55"/>');
    p.push(star(604, 325, .72, '#f7e2b7')); p.push(star(634, 307, 1.06, '#fff1c9')); p.push(star(662, 328, .8, '#f7e2b7'));
    p.push(star(690, 303, .48, '#f7e2b7')); p.push(star(725, 318, .42, '#f7e2b7')); p.push(star(756, 298, .36, '#f7e2b7'));
    p.push(star(836, 297, .55, '#f2dca9')); p.push(star(856, 280, .62, '#f2dca9')); p.push(star(876, 291, .42, '#f2dca9')); p.push(star(894, 273, .36, '#f2dca9'));
    p.push('<use href="#wm-crane" transform="translate(854 251) scale(.88) rotate(-8)"/>');
    p.push('<use href="#wm-crane" transform="translate(820 278) scale(.56) rotate(-4)" opacity=".8"/>');
    // 远山与雾
    p.push('<path d="M540 618 L574 552 L599 572 L626 503 L652 549 L675 522 L703 561 L730 536 L758 572 L786 531 L814 567 L841 527 L870 564 L896 544 L930 601 L938 654 L540 654Z" fill="#375972" opacity=".44"/>');
    p.push('<g fill="none" stroke="#cbe0dc" stroke-width="1.4" stroke-linecap="round" opacity=".24"><path d="M574 552 L586 575 M626 503 L638 528 M675 522 L687 544 M730 536 L742 558 M786 531 L797 552 M841 527 L852 548 M896 544 L906 562"/></g>');
    p.push('<path d="M536 600 C598 586 655 601 710 590 C770 579 830 591 895 580 L940 593 L940 640 L536 640Z" fill="#dce7de" opacity=".15" filter="url(#wm-soft)"/>');
    // 听道崖：右侧高崖与小亭
    p.push('<path d="M814 520 C843 473 878 455 909 467 C933 479 947 521 944 566 C943 611 930 658 918 706 L853 714 L862 663 L857 610 L848 561Z" fill="url(#wm-nightCliffLight)" stroke="#0c2635" stroke-width="2.1" stroke-linejoin="round"/>');
    p.push('<path d="M869 475 C890 475 911 492 922 520 L904 554 L894 600 L887 652 L877 695 M858 610 L871 574 L879 530 M913 500 L925 541 M911 599 L902 636" fill="none" stroke="#a5c0bf" stroke-opacity=".26" stroke-width="1.6" stroke-linecap="round"/>');
    p.push('<g transform="translate(881 471)">');
    p.push('<path d="M-27 12 C-18 7 -11 0 -7 -10 L-2 -16 H10 L15 -10 C19 0 27 8 35 12 C17 8 -11 8 -27 12Z" fill="#365a6d" stroke="#0b2533" stroke-width="1.4"/><path d="M-16 13 H23 L27 38 H-20Z" fill="#294858" stroke="#112c3c" stroke-width="1.2"/><path d="M-6 20 H-1 V32 H-6Z M7 20 H12 V32 H7Z" fill="#f1c373" opacity=".85"/><path d="M-22 39 H30" fill="none" stroke="#c8b482" stroke-width="2" opacity=".65"/><path d="M3 -15 V-30" fill="none" stroke="#d7b36d" stroke-width="1.6" stroke-linecap="round"/><circle cx="3" cy="-32" r="2.4" fill="#f3d18d"/><circle cx="3" cy="25" r="26" fill="#ffd17f" opacity=".08"/></g>');
    p.push(coastLabel(852, 417, '听道崖', '#314e5e', '.66', 0));
    // 左侧崖壁
    p.push('<path d="M548 710 C559 641 576 575 605 532 C626 500 652 478 681 470 L710 498 L691 533 L667 587 L647 639 L621 706Z" fill="url(#wm-nightCliff)" stroke="#0c2635" stroke-width="2.1" stroke-linejoin="round"/>');
    p.push('<path d="M605 532 C620 507 642 488 667 480 L649 534 L632 580 L613 635 L594 684 L565 693 C573 628 585 575 605 532Z" fill="#7196a0" opacity=".16"/>');
    p.push('<path d="M681 470 L692 498 L672 546 L655 596 L637 646 L624 694 M605 532 L589 586 M645 500 L628 565 M667 588 L681 605" fill="none" stroke="#99b9b7" stroke-opacity=".29" stroke-width="1.6" stroke-linecap="round"/>');
    p.push('<path d="M565 650 L551 710 L549 732 M592 589 L573 627 M627 543 L613 575" fill="none" stroke="#0a2130" stroke-opacity=".38" stroke-width="1.4" stroke-linecap="round"/>');
    // 主崖体
    p.push('<path d="M618 726 C622 647 637 574 669 528 C699 487 735 459 770 451 C808 449 844 471 872 508 C903 547 926 591 937 648 L946 717 L906 751 L640 751Z" fill="url(#wm-nightRock)" stroke="#0b2533" stroke-width="2.4" stroke-linejoin="round"/>');
    p.push('<path d="M669 528 C699 487 735 459 770 451 L757 497 L721 531 L704 581 L687 640 L663 701 L633 714 C637 645 650 580 669 528Z" fill="#8cb0b7" opacity=".16"/>');
    p.push('<path d="M783 454 L805 502 L820 559 L815 619 L834 688 L876 740 L906 751 L946 679 L901 588 L872 508 C843 474 814 453 783 454Z" fill="#071e2c" opacity=".3"/>');
    p.push('<path d="M770 451 C765 482 760 510 749 535 M872 508 C860 533 853 560 851 588 M669 528 C681 559 687 591 685 626 M916 585 C904 607 901 631 906 662 M755 535 L744 574 M814 570 L828 598" fill="none" stroke="#a2bfbd" stroke-opacity=".3" stroke-width="1.6" stroke-linecap="round"/>');
    p.push('<path d="M699 506 L711 528 L705 566 M810 482 L798 505 L805 539 M853 545 L862 568 L855 591 M654 619 L666 646 L658 675" fill="none" stroke="#071e2c" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>');
    // 池中星影（左下）
    p.push('<path d="M529 708 C548 683 587 673 627 676 C656 679 677 691 685 709 C691 727 675 744 643 752 C602 762 557 751 541 734 C530 722 525 716 529 708Z" fill="url(#wm-pondNight)" stroke="#0d2a3a" stroke-width="1.6"/>');
    p.push('<g fill="none" stroke="#c6ddda" stroke-width="1.3" stroke-linecap="round" opacity=".46"><path d="M551 704 C574 692 608 694 632 701"/><path d="M549 722 C577 715 609 719 642 724"/><path d="M570 738 C592 734 612 735 631 739"/><path d="M592 707 C607 703 624 706 637 711"/></g>');
    p.push(star(592, 706, .5, '#efdfb7', .65)); p.push(star(632, 719, .38, '#efdfb7', .6)); p.push(star(576, 728, .4, '#efdfb7', .55));
    p.push('<g fill="#f5e6bd" opacity=".55"><circle cx="614" cy="698" r="1.4"/><circle cx="656" cy="708" r="1.3"/><circle cx="559" cy="716" r="1.2"/><circle cx="607" cy="732" r="1.5"/><circle cx="666" cy="730" r="1.1"/></g>');
    // 洞门基座、石柱与洞开
    p.push('<path d="M666 610 H857 L874 624 H649Z" fill="#607d85" stroke="#102c3b" stroke-width="1.5"/><path d="M650 624 H873 L890 639 H634Z" fill="#486673" stroke="#102c3b" stroke-width="1.5"/><path d="M652 612 H856 M650 626 H872" fill="none" stroke="#d5ded1" stroke-opacity=".4" stroke-width="1.3"/>');
    p.push('<rect x="674" y="533" width="12" height="79" fill="url(#wm-stoneGate)" stroke="#102b39" stroke-width="1.4"/><rect x="838" y="533" width="12" height="79" fill="url(#wm-stoneGate)" stroke="#102b39" stroke-width="1.4"/>');
    p.push('<rect x="695" y="531" width="18" height="82" fill="url(#wm-stoneGate)" stroke="#102b39" stroke-width="1.5"/><rect x="811" y="531" width="18" height="82" fill="url(#wm-stoneGate)" stroke="#102b39" stroke-width="1.5"/>');
    p.push('<g fill="none" stroke="#e4dbc3" stroke-opacity=".4" stroke-width="1.2"><path d="M699 541 V604 M816 541 V604 M678 543 V604 M842 543 V604"/><path d="M695 577 H713 M811 577 H829 M674 575 H686 M838 575 H850"/></g>');
    p.push('<path d="M714 608 V580 C714 555 734 540 762 540 C790 540 810 555 810 580 V608Z" fill="url(#wm-cave)" stroke="#071c28" stroke-width="2"/>');
    p.push('<path d="M744 608 V590 H780 V608Z" fill="#1b3a49" opacity=".6"/><path d="M737 600 H787 M734 592 H790 M740 582 H784" fill="none" stroke="#a8c0bd" stroke-width="1.2" stroke-linecap="round" opacity=".35"/>');
    p.push('<circle cx="762" cy="570" r="36" fill="#9ac7c8" opacity=".07"/><g fill="#f5dfaf"><circle cx="754" cy="561" r="2.2"/><circle cx="772" cy="575" r="1.5"/><circle cx="760" cy="584" r="1.2"/><circle cx="748" cy="578" r="1"/><circle cx="782" cy="556" r="1"/></g>');
    p.push('<path d="M708 608 V580 C708 550 731 532 762 532 C793 532 816 550 816 580 V608" fill="none" stroke="#c3cebf" stroke-width="6.5" stroke-linecap="butt" opacity=".84"/>');
    p.push('<path d="M708 608 V580 C708 550 731 532 762 532 C793 532 816 550 816 580 V608" fill="none" stroke="#2e5263" stroke-width="7" stroke-dasharray="1 15" stroke-linecap="butt"/>');
    p.push('<g fill="#c1cbbd" stroke="#132f3d" stroke-width="1"><path d="M746 525 L778 525 L782 539 L742 539Z"/><path d="M748 513 L776 513 L778 525 L746 525Z"/></g>');
    p.push('<circle cx="762" cy="524" r="5.2" fill="#e9d59e" opacity=".85"/><circle cx="764.5" cy="522.5" r="3.9" fill="#afb9a9"/>');
    // 出洞石阶与护栏
    p.push('<path d="M728 608 H796 L807 621 H717Z" fill="#3f6170" stroke="#0c2837" stroke-width="1.2"/><path d="M717 621 H807 L821 637 H703Z" fill="#385967" stroke="#0c2837" stroke-width="1.2"/><path d="M703 637 H821 L837 655 H687Z" fill="#335461" stroke="#0c2837" stroke-width="1.2"/><path d="M687 655 H837 L855 676 H669Z" fill="#2d4d5b" stroke="#0c2837" stroke-width="1.2"/><path d="M669 676 H855 L875 700 H649Z" fill="#274754" stroke="#0c2837" stroke-width="1.2"/>');
    p.push('<g fill="none" stroke="#d0dbce" stroke-width="1.25" opacity=".45" stroke-linecap="round"><path d="M731 610 H794 M720 623 H804 M707 639 H818 M691 657 H833 M674 678 H850"/></g>');
    p.push('<g fill="none" stroke="#a9b7aa" stroke-width="1.5" opacity=".62" stroke-linecap="round"><path d="M711 607 V587 M699 623 V605 M685 639 V620 M668 658 V639"/><path d="M711 589 L698 605 L684 622 L667 640 M715 610 V623 M702 624 V638 M687 640 V655" opacity=".7"/><path d="M800 606 V588 M813 622 V604 M828 639 V620 M844 658 V639 M862 678 V659"/><path d="M800 590 L813 606 L828 623 L844 642 L862 661 M805 613 V622 M821 630 V639 M836 647 V657"/></g>');
    p.push('<path d="M741 485 L729 514 L733 539 M799 470 L785 495 L793 517 M825 541 L836 563 L832 594 M704 618 L716 652 L709 680 M877 643 L885 670 L878 692" fill="none" stroke="#7ea0a8" stroke-opacity=".2" stroke-width="1.4" stroke-linecap="round"/>');
    // 洞顶飞檐与匾额
    p.push('<path d="M658 527 C688 519 707 502 718 482 L731 470 L746 463 H778 L793 470 L806 482 C817 502 836 519 866 527 C822 520 702 520 658 527Z" fill="#365c70" stroke="#0b2533" stroke-width="1.7" stroke-linejoin="round"/>');
    p.push('<g fill="none" stroke="#84a5a8" stroke-width="1.1" opacity=".46" stroke-linecap="round"><path d="M731 470 C713 486 695 505 674 521 M746 463 C738 483 730 503 722 521 M762 462 V520 M778 463 C786 483 794 503 802 521 M793 470 C811 486 829 505 850 521"/></g>');
    p.push('<path d="M733 470 C747 466 778 466 792 470" fill="none" stroke="#efd497" stroke-width="1.8" opacity=".7" stroke-linecap="round"/>');
    p.push('<path d="M658 527 C650 523 650 513 657 511 M866 527 C874 523 874 513 867 511" fill="none" stroke="#b9915b" stroke-width="1.8" stroke-linecap="round"/>');
    p.push('<path d="M762 462 V443" fill="none" stroke="#d9b36b" stroke-width="1.9" stroke-linecap="round"/><circle cx="762" cy="439" r="8" fill="#f3d18e" opacity=".2"/><circle cx="762" cy="439" r="3.2" fill="#f3d18e"/><path d="M756 439 A6 6 0 1 0 768 439 A4.6 4.6 0 1 1 756 439Z" fill="#375c6d"/>');
    p.push('<rect x="676" y="525" width="172" height="12" rx="2" fill="#173440" stroke="#0a2431" stroke-width="1.2"/><g fill="#d1ae6f" opacity=".68"><rect x="689" y="528" width="4" height="5"/><rect x="711" y="528" width="4" height="5"/><rect x="733" y="528" width="4" height="5"/><rect x="787" y="528" width="4" height="5"/><rect x="809" y="528" width="4" height="5"/><rect x="831" y="528" width="4" height="5"/></g>');
    p.push('<rect x="720" y="532" width="84" height="25" rx="1" fill="#122b39" stroke="#d4bd84" stroke-width="1.4"/><text x="762" y="549" text-anchor="middle" fill="#f1dba5" font-size="15" letter-spacing="2">斜月三星</text>');
    p.push('<g><path d="M686 531 L686 546" stroke="#d4b26d" stroke-width="1.2" fill="none"/><circle cx="686" cy="551" r="12" fill="#ffd17f" opacity=".17"/><circle cx="686" cy="552" r="5.2" fill="#f1c16f" stroke="#5c4634" stroke-width="1"/><path d="M686 557 L686 565" stroke="#d7a25d" stroke-width="1.2"/><path d="M838 531 L838 546" stroke="#d4b26d" stroke-width="1.2" fill="none"/><circle cx="838" cy="551" r="12" fill="#ffd17f" opacity=".17"/><circle cx="838" cy="552" r="5.2" fill="#f1c16f" stroke="#5c4634" stroke-width="1"/><path d="M838 557 L838 565" stroke="#d7a25d" stroke-width="1.2"/></g>');
    // 松影与树石
    p.push(tree('wm-pine', 546, 635, 1.09));
    p.push(tree('wm-pine', 595, 574, .57));
    p.push(tree('wm-pine', 867, 583, .96));
    p.push(tree('wm-pine', 911, 638, .61));
    p.push(tree('wm-pine', 535, 748, .55));
    p.push('<g transform="translate(636 737)"><use href="#wm-lantern" transform="scale(.82)"/><circle cx="0" cy="-30" r="34" fill="#ffd17f" opacity=".13"/></g>');
    p.push('<path d="M556 642 C607 628 652 639 698 649 C752 662 807 646 860 629" fill="none" stroke="#d8e3d9" stroke-width="16" opacity=".1" stroke-linecap="round" filter="url(#wm-soft)"/>');
    p.push(petals([[598, 449, 2.2, 1.1, -20], [638, 417, 2.4, 1.2, 20], [700, 404, 2.2, 1.1, 30], [846, 468, 2.4, 1.2, -10], [916, 487, 2.2, 1.1, 36], [678, 560, 1.8, .9, 22], [885, 546, 1.8, .9, -25]], '#d9e4da', '.55'));
    p.push('<g fill="#f8e8bf" opacity=".72"><circle cx="704" cy="558" r="1.5"/><circle cx="796" cy="503" r="1.3"/><circle cx="628" cy="568" r="1.2"/><circle cx="896" cy="603" r="1.4"/><circle cx="772" cy="609" r="1.2"/><circle cx="650" cy="676" r="1.1"/><circle cx="838" cy="690" r="1.3"/><circle cx="565" cy="477" r="1.2"/><circle cx="909" cy="376" r="1.1"/></g>');
    // 洞内透出的星辉微光
    p.push('<ellipse cx="762" cy="567" rx="23" ry="30" fill="#b8ddda" opacity=".06" filter="url(#wm-soft2)"/>');
    p.push('</g>');
    return p.join('');
  }

  function tinyPavilion(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-28 6 C-18 2 -9 -6 -5 -15 L0 -22 H12 L17 -15 C22 -5 31 2 40 6 C20 2 -10 2 -28 6Z" fill="url(#wm-goldRoof)" stroke="#4c3424" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M-15 7 H27 V37 H-15Z" fill="#e0d2b5" stroke="#564331" stroke-width="1.1"/>' +
      '<path d="M-10 13 H20 V32 H-10Z" fill="#2f565c" opacity=".88"/>' +
      '<path d="M-4 17 H1 V29 H-4Z M8 17 H13 V29 H8Z" fill="#f5d28b" opacity=".88"/>' +
      '<path d="M-20 38 H32" fill="none" stroke="#7e5739" stroke-width="2.5"/>' +
      '<path d="M5 -21 V-34" fill="none" stroke="#8b5f35" stroke-width="1.5" stroke-linecap="round"/><circle cx="5" cy="-36" r="2.5" fill="#f0c777"/>' +
      '</g>';
  }

  function zoneTianting() {
    var p = [], i, a;
    p.push('<g id="wmZoneTianting" data-zone="tianting">');
    p.push('<ellipse cx="946" cy="214" rx="198" ry="170" fill="url(#wm-washCelestial)"/>');
    p.push('<circle cx="932" cy="151" r="118" fill="url(#wm-haloGold)" opacity=".9"/>');
    for (i = 0; i < 16; i++) {
      a = i * Math.PI / 8;
      p.push('<line x1="' + (934 + Math.cos(a) * 77).toFixed(1) + '" y1="' + (151 + Math.sin(a) * 77).toFixed(1) + '" x2="' + (934 + Math.cos(a) * 86).toFixed(1) + '" y2="' + (151 + Math.sin(a) * 86).toFixed(1) + '" stroke="#b98a4d" stroke-width="1.2" opacity=".38"/>');
    }
    p.push('<g fill="none" stroke="#a67b43" stroke-width="1.2" opacity=".38"><circle cx="934" cy="151" r="66"/><circle cx="934" cy="151" r="73"/></g>');
    p.push('<g stroke="#4e3b2e" stroke-width="1.4" opacity=".52"><use href="#wm-crane" transform="translate(858 127) scale(.58) rotate(-9)"/><use href="#wm-crane" transform="translate(1058 132) scale(.5) rotate(6)"/><use href="#wm-bird" transform="translate(806 247) scale(.7)"/></g>');
    p.push('<g opacity=".72">' + tinyPavilion(836, 201, .76) + tinyPavilion(1044, 248, .68) + '</g>');
    p.push('<path d="M812 292 C840 272 872 271 895 285 C916 272 944 276 961 291 C989 279 1018 289 1024 306 C1058 300 1085 317 1084 340 C1107 354 1088 381 1058 384 L811 384 C786 365 792 337 812 322Z" fill="#eddbaf" opacity=".34"/>');
    // 南天门石阶
    p.push('<path d="M908 273 H 984 L 1025 347 H 867Z" fill="#dfd0ad" opacity=".67"/><path d="M908 273 H 984 L 1025 347 H 867Z" fill="none" stroke="#7c6650" stroke-width="1.3" opacity=".58"/>');
    p.push('<g fill="none" stroke="#8f7b63" stroke-width="1.25" opacity=".58" stroke-linecap="round"><path d="M903 286 H991 M898 299 H998 M893 313 H1004 M888 327 H1010 M882 339 H1017 M874 346 H1020"/></g>');
    p.push('<g fill="none" stroke="#f4ecd5" stroke-width="2.2" stroke-linecap="round" opacity=".8"><path d="M899 280 L876 346 M993 280 L1016 346"/><path d="M898 278 V293 M889 300 V316 M880 323 V339 M876 342 V357 M994 278 V293 M1003 300 V316 M1011 323 V339 M1016 342 V357"/></g>');
    // 侧墙与小门
    p.push('<path d="M826 252 H901 V277 H826Z M991 252 H1060 V277 H991Z" fill="#b9b79d" opacity=".55" stroke="#6a6453" stroke-width="1.2"/>');
    p.push('<g fill="none" stroke="#f4ecd8" stroke-width="1.2" opacity=".5"><path d="M836 256 V274 M848 256 V274 M860 256 V274 M872 256 V274 M884 256 V274 M1002 256 V274 M1014 256 V274 M1026 256 V274 M1038 256 V274 M1050 256 V274"/></g>');
    // 主门石柱与屋檐
    p.push('<rect x="896" y="169" width="100" height="14" rx="1" fill="#b48a50" stroke="#4d3626" stroke-width="1.3"/>');
    p.push('<rect x="900" y="183" width="8" height="90" fill="url(#wm-jadePillar)" stroke="#5a4b37" stroke-width="1.1"/><rect x="984" y="183" width="8" height="90" fill="url(#wm-jadePillar)" stroke="#5a4b37" stroke-width="1.1"/>');
    p.push('<rect x="916" y="184" width="16" height="89" fill="url(#wm-jadePillar)" stroke="#564432" stroke-width="1.3"/><rect x="960" y="184" width="16" height="89" fill="url(#wm-jadePillar)" stroke="#564432" stroke-width="1.3"/>');
    p.push('<g fill="none" stroke="#f6efd9" stroke-opacity=".55" stroke-width="1.1"><path d="M921 190 V267 M927 190 V267 M965 190 V267 M971 190 V267 M904 190 V266 M988 190 V266"/></g>');
    p.push('<rect x="912" y="264" width="24" height="9" fill="#c5b489" stroke="#5d4b38" stroke-width="1"/><rect x="956" y="264" width="24" height="9" fill="#c5b489" stroke="#5d3e2f" stroke-width="1" stroke-opacity=".8"/>');
    p.push('<path d="M927 184 C937 190 948 190 958 184 M962 185 C972 191 982 191 992 185" fill="none" stroke="#d4b171" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>');
    p.push('<path d="M862 163 C888 153 906 130 916 104 L929 95 L963 95 L976 104 C987 130 1005 153 1030 163 C987 155 904 155 862 163Z" fill="url(#wm-goldRoof)" stroke="#4a3322" stroke-width="1.8" stroke-linejoin="round"/>');
    p.push('<g fill="none" stroke="#f5d792" stroke-width="1.2" opacity=".55" stroke-linecap="round"><path d="M916 104 C904 124 890 144 872 158 M929 95 C920 119 909 139 896 155 M946 94 V155 M963 95 C972 119 983 139 996 155 M976 104 C988 124 1002 144 1020 158"/></g>');
    p.push('<path d="M914 105 C930 98 962 98 977 105" fill="none" stroke="#ffe5a3" stroke-width="2" opacity=".8" stroke-linecap="round"/>');
    p.push('<path d="M862 163 C853 158 853 148 862 146 M1030 163 C1039 158 1039 148 1030 146" fill="none" stroke="#6a462a" stroke-width="2.2" stroke-linecap="round"/>');
    p.push('<path d="M861 162 C839 157 829 148 821 135 M1030 162 C1052 157 1062 148 1070 135" fill="none" stroke="#b28a55" stroke-width="2.3" stroke-linecap="round"/>');
    p.push('<path d="M946 95 V 78" fill="none" stroke="#8e5f31" stroke-width="2" stroke-linecap="round"/><circle cx="946" cy="74" r="4.2" fill="#e7bb69"/><circle cx="946" cy="74" r="9" fill="#ffe1a1" opacity=".17"/>');
    p.push('<g fill="#f3d693" opacity=".85"><rect x="900" y="165" width="4" height="5"/><rect x="914" y="165" width="4" height="5"/><rect x="928" y="165" width="4" height="5"/><rect x="942" y="165" width="4" height="5"/><rect x="956" y="165" width="4" height="5"/><rect x="970" y="165" width="4" height="5"/><rect x="984" y="165" width="4" height="5"/></g>');
    p.push('<rect x="924" y="168" width="44" height="18" rx="1" fill="#2e565c" stroke="#e2c177" stroke-width="1.4"/><text x="946" y="182" text-anchor="middle" fill="#f3dda7" font-size="12" letter-spacing="1">南天门</text>');
    p.push('<g fill="#ffd48c"><circle cx="893" cy="236" r="2.2" opacity=".88"/><circle cx="1001" cy="236" r="2.2" opacity=".88"/><circle cx="880" cy="281" r="1.3" opacity=".7"/><circle cx="1014" cy="281" r="1.3" opacity=".7"/><circle cx="904" cy="203" r="1.1" opacity=".8"/><circle cx="989" cy="203" r="1.1" opacity=".8"/></g>');
    // 金云
    p.push('<use href="#wm-cloud" transform="translate(792 313) scale(.94)"/>');
    p.push('<use href="#wm-cloud" transform="translate(997 318) scale(.9)"/>');
    p.push('<use href="#wm-cloud" transform="translate(746 225) scale(.55)"/>');
    p.push('<use href="#wm-cloud" transform="translate(1036 296) scale(.63)"/>');
    p.push('<use href="#wm-cloud" transform="translate(905 360) scale(.55)"/>');
    p.push('<g fill="#efc57f" opacity=".72"><circle cx="807" cy="280" r="1.5"/><circle cx="880" cy="303" r="1.2"/><circle cx="907" cy="352" r="1.7"/><circle cx="1002" cy="371" r="1.4"/><circle cx="1081" cy="349" r="1.2"/><circle cx="832" cy="393" r="1"/><circle cx="1049" cy="208" r="1.3"/></g>');
    p.push(coastLabel(835, 383, '南天门', '#5b422c', '.62', -8));
    p.push('</g>');
    return p.join('');
  }

  function zoneLingshan() {
    var p = [];
    p.push('<g id="wmZoneLingshan" data-zone="lingshan">');
    p.push('<ellipse cx="1188" cy="532" rx="214" ry="272" fill="url(#wm-washLotus)"/>');
    p.push('<circle cx="1266" cy="327" r="108" fill="url(#wm-haloGold)" opacity=".9"/>');
    p.push('<g fill="none" stroke="#b38649" stroke-width="1.2" opacity=".32"><circle cx="1266" cy="327" r="68"/><circle cx="1266" cy="327" r="82"/><circle cx="1266" cy="327" r="95"/></g>');
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      p.push('<line x1="' + (1266 + Math.cos(a) * 98).toFixed(1) + '" y1="' + (327 + Math.sin(a) * 98).toFixed(1) + '" x2="' + (1266 + Math.cos(a) * 110).toFixed(1) + '" y2="' + (327 + Math.sin(a) * 110).toFixed(1) + '" stroke="#ba8b4b" stroke-width="1.2" opacity=".3"/>');
    }
    p.push('<path d="M1016 572 C1044 510 1061 456 1094 411 C1117 379 1141 359 1165 355 C1192 363 1214 398 1232 440 C1253 490 1270 534 1290 589Z" fill="#8ba38a" opacity=".45"/>');
    p.push('<g fill="none" stroke="#eee2bd" stroke-width="1.3" opacity=".42" stroke-linecap="round"><path d="M1094 411 L1108 443 M1165 355 L1178 389 M1214 400 L1224 427"/></g>');
    p.push('<path d="M1088 625 C1108 553 1131 477 1166 418 C1189 379 1215 346 1245 341 C1276 347 1298 383 1317 428 C1339 483 1357 557 1381 625Z" fill="url(#wm-mLotus)" stroke="#2c473c" stroke-width="2" stroke-linejoin="round"/>');
    p.push('<path d="M1245 341 C1233 392 1222 440 1210 487 C1202 520 1200 554 1205 596 M1273 365 C1278 406 1284 449 1299 495 C1308 526 1321 558 1332 591" fill="none" stroke="#1f3d34" stroke-opacity=".34" stroke-width="1.8" stroke-linecap="round"/>');
    p.push('<path d="M1245 341 C1224 379 1210 421 1190 459 M1280 369 C1294 406 1304 437 1318 467" fill="none" stroke="#e4d9af" stroke-opacity=".38" stroke-width="1.5" stroke-linecap="round"/>');
    p.push('<g fill="#d0c697" opacity=".4"><path d="M1146 505 L1172 497 L1184 509 L1155 518Z"/><path d="M1282 537 L1310 528 L1320 540 L1290 550Z"/><path d="M1195 574 L1221 566 L1230 576 L1203 585Z"/></g>');
    // 金顶佛寺
    p.push('<g id="wmLingshanTemple">');
    p.push('<path d="M1218 400 H1313 L1303 416 H1229Z" fill="#e6d8b9" stroke="#66533d" stroke-width="1.3"/>');
    p.push('<rect x="1238" y="350" width="62" height="50" fill="#3e5955" stroke="#263f3b" stroke-width="1.3"/>');
    p.push('<g fill="none" stroke="#cda55f" stroke-width="1.8" opacity=".86"><path d="M1247 354 V397 M1256 354 V397 M1273 354 V397 M1282 354 V397 M1291 354 V397"/></g>');
    p.push('<path d="M1257 400 V375 C1257 363 1263 358 1268 358 C1274 358 1279 364 1279 375 V400Z" fill="#233633" stroke="#d0ad6d" stroke-width="1.2"/>');
    p.push('<path d="M1225 353 C1239 345 1249 332 1254 316 H1283 C1289 332 1300 345 1312 353 C1287 348 1252 348 1225 353Z" fill="url(#wm-goldRoof)" stroke="#4e3724" stroke-width="1.5" stroke-linejoin="round"/>');
    p.push('<path d="M1237 346 C1254 342 1278 342 1298 346" fill="none" stroke="#ffe3a0" stroke-width="1.5" opacity=".65" stroke-linecap="round"/>');
    p.push('<g fill="none" stroke="#7d562c" stroke-width="1" opacity=".45"><path d="M1254 316 L1236 347 M1261 314 L1251 347 M1268 313 V347 M1275 314 L1286 347 M1283 316 L1301 347"/></g>');
    p.push('<rect x="1257" y="302" width="23" height="19" fill="#405a55" stroke="#263f3b" stroke-width="1.1"/>');
    p.push('<path d="M1247 308 C1256 300 1262 291 1265 279 H1272 C1276 291 1283 300 1291 308 C1278 304 1261 304 1247 308Z" fill="url(#wm-goldRoof)" stroke="#4e3724" stroke-width="1.4" stroke-linejoin="round"/>');
    p.push('<path d="M1268 279 V253" fill="none" stroke="#8f6433" stroke-width="1.8" stroke-linecap="round"/><circle cx="1268" cy="250" r="3.4" fill="#eec677"/><circle cx="1268" cy="250" r="9" fill="#ffe1a1" opacity=".2"/>');
    p.push('<g fill="#f5d897" opacity=".82"><circle cx="1248" cy="381" r="1.4"/><circle cx="1289" cy="381" r="1.4"/><circle cx="1265" cy="337" r="1.2"/><circle cx="1283" cy="337" r="1.1"/></g>');
    p.push('<path d="M1223 354 L1216 362 M1314 354 L1322 362" fill="none" stroke="#d0a960" stroke-width="1.4" stroke-linecap="round"/><circle cx="1216" cy="366" r="3" fill="#eec06e"/><circle cx="1322" cy="366" r="3" fill="#eec06e"/>');
    p.push('</g>');
    // 侧殿钟楼与上山石径
    p.push('<g transform="translate(1325 344)"><path d="M-18 22 C-9 16 -3 7 0 -3 H9 C12 7 18 16 27 22 C11 18 -5 18 -18 22Z" fill="url(#wm-goldRoof)" stroke="#4e3724" stroke-width="1.2"/><path d="M-9 23 H17 V55 H-9Z" fill="#405a54" stroke="#263f3b" stroke-width="1.1"/><path d="M-4 32 H3 V47 H-4Z" fill="#f1c373" opacity=".8"/><path d="M-16 56 H24" stroke="#b19b6d" stroke-width="2.2" stroke-linecap="round"/><circle cx="4" cy="14" r="19" fill="#ffd17f" opacity=".08"/></g>');
    p.push('<path d="M1298 414 C1323 434 1338 463 1351 496 C1358 514 1368 532 1378 550" fill="none" stroke="#e0d4b5" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 10" opacity=".82"/>');
    // 莲池
    p.push('<path d="M1008 603 C1030 572 1074 554 1123 552 C1166 552 1204 545 1247 549 C1294 553 1337 568 1356 600 C1374 634 1357 680 1315 704 C1266 731 1190 741 1122 729 C1071 720 1025 692 1012 658 C1003 635 1004 618 1008 603Z" fill="url(#wm-pondLotus)" stroke="#285550" stroke-width="1.8"/>');
    p.push('<g fill="none" stroke="#d9e8dc" stroke-linecap="round" opacity=".42"><path d="M1035 606 C1080 587 1136 598 1176 587 M1168 619 C1218 602 1272 625 1327 611" stroke-width="1.6"/><path d="M1057 698 C1114 722 1182 720 1236 709 C1280 700 1316 688 1338 666" stroke-width="1.4"/><path d="M1086 638 C1124 628 1157 633 1189 627 M1230 660 C1262 649 1292 655 1324 649" stroke-width="1.2"/><path d="M1178 704 C1205 697 1228 699 1251 705" stroke-width="1.1"/></g>');
    // 睡莲叶：带缺口
    var pads = [[1106,642,36,13,-9,'#3d766c'],[1155,690,25,9,6,'#40786d'],[1245,623,33,12,8,'#4a8374'],[1293,668,23,8,14,'#43766d'],[1062,621,19,7,10,'#3a6c65'],[1206,716,21,7,-4,'#3b6e68'],[1321,645,16,6,10,'#42736d'],[1164,610,18,6,4,'#396b64']];
    for (var k = 0; k < pads.length; k++) {
      var pd = pads[k];
      p.push('<g transform="rotate(' + pd[4] + ' ' + pd[0] + ' ' + pd[1] + ')" stroke="#244b47" stroke-width="1.2"><ellipse cx="' + pd[0] + '" cy="' + pd[1] + '" rx="' + pd[2] + '" ry="' + pd[3] + '" fill="' + pd[5] + '"/><path d="M' + pd[0] + ' ' + pd[1] + ' L' + (pd[0] + pd[2] * .78) + ' ' + (pd[1] - pd[3] * .42) + '" fill="none"/><path d="M' + (pd[0] - pd[2] * .2) + ' ' + (pd[1] - pd[3] * .62) + ' Q' + pd[0] + ' ' + (pd[1] - pd[3] * 1.0) + ' ' + (pd[0] + pd[2] * .3) + ' ' + (pd[1] - pd[3] * .55) + '" fill="none" stroke="#aacbc0" stroke-opacity=".28"/></g>');
    }
    p.push('<g fill="none" stroke="#406c62" stroke-width="2" opacity=".82" stroke-linecap="round"><path d="M1208 592 C1210 606 1211 619 1213 630 M1282 636 C1285 649 1287 660 1290 671 M1148 668 C1151 680 1152 692 1152 704 M1224 640 C1226 651 1227 660 1228 666"/></g>');
    p.push('<use href="#wm-lotus" transform="translate(1208 592) scale(1.08)"/>');
    p.push('<use href="#wm-lotus" transform="translate(1282 636) scale(.82)"/>');
    p.push('<use href="#wm-lotus" transform="translate(1148 668) scale(.9)"/>');
    p.push('<use href="#wm-lotus" transform="translate(1310 612) scale(.55)"/>');
    p.push('<use href="#wm-lotus-bud" transform="translate(1224 643) scale(.75)"/>');
    p.push('<use href="#wm-lotus-bud" transform="translate(1105 682) scale(.6)"/>');
    // 凌云渡口与渡船
    p.push('<path d="M1022 592 C1036 580 1057 578 1074 585" fill="none" stroke="#d9c89e" stroke-width="5" stroke-linecap="round" opacity=".65"/><path d="M1027 583 L1021 608 M1042 580 L1038 603 M1057 580 L1054 598" fill="none" stroke="#493a2d" stroke-width="2.4" stroke-linecap="round"/>');
    p.push('<g transform="translate(1076 587)">');
    p.push('<path d="M-48 16 C-23 29 24 28 50 11 L41 28 C22 39 -20 38 -38 30Z" fill="#2b2523" stroke="#6e4e38" stroke-width="1.2"/>');
    p.push('<path d="M-38 22 C-17 28 17 27 38 19" fill="none" stroke="#b3895f" stroke-width="1.1" opacity=".6"/>');
    p.push('<path d="M-22 11 C-18 -11 8 -16 22 -4 L19 11Z" fill="#c49b62" stroke="#4d3929" stroke-width="1.2"/>');
    p.push('<g fill="none" stroke="#7a5a3b" stroke-width="1" opacity=".8"><path d="M-17 11 V-3 M-9 11 V-8 M-1 11 V-11 M7 11 V-10 M14 11 V-5"/><path d="M-21 -5 C-12 -11 12 -13 21 -6" stroke-width="1.5"/></g>');
    p.push('<path d="M45 12 L57 -28" fill="none" stroke="#4a392c" stroke-width="2" stroke-linecap="round"/><path d="M58 -27 L70 -34" fill="none" stroke="#4a392c" stroke-width="1.5" stroke-linecap="round"/>');
    p.push('<circle cx="-24" cy="15" r="3.2" fill="#efbd6b" opacity=".9"/><path d="M-27 32 C-4 40 24 38 49 26" fill="none" stroke="#d7e9de" stroke-width="1.4" opacity=".34" stroke-linecap="round"/>');
    p.push('</g>');
    // 左岸垂柳
    p.push('<g transform="translate(1012 560)" stroke-linecap="round" fill="none"><path d="M0 43 C7 25 3 9 12 -5 C18 -14 29 -18 39 -20" stroke="#3d4e40" stroke-width="4"/><path d="M9 6 C-7 14 -20 19 -29 35 M25 -10 C29 9 28 29 23 48 M35 -16 C43 0 48 19 45 37 M15 -1 C8 13 5 28 4 44" stroke="#52775c" stroke-width="2.2" opacity=".8"/><g fill="#6d9775" opacity=".8"><ellipse cx="-29" cy="37" rx="3" ry="9" transform="rotate(-24 -29 37)"/><ellipse cx="-21" cy="43" rx="2.6" ry="8" transform="rotate(-18 -21 43)"/><ellipse cx="23" cy="49" rx="3" ry="10"/><ellipse cx="31" cy="39" rx="2.5" ry="8"/><ellipse cx="45" cy="39" rx="3" ry="9"/><ellipse cx="4" cy="45" rx="2.8" ry="9"/><ellipse cx="42" cy="6" rx="2.4" ry="8" transform="rotate(18 42 6)"/><ellipse cx="-7" cy="22" rx="2.4" ry="8" transform="rotate(-22 -7 22)"/></g></g>');
    p.push(coastLabel(1098, 641, '凌云渡', '#e6ecdf', '.68', 4));
    p.push(coastLabel(1337, 493, '灵山', '#254237', '.64', 72));
    p.push('<use href="#wm-cloud" transform="translate(1091 352) scale(.5)" opacity=".72"/><use href="#wm-cloud" transform="translate(1312 370) scale(.52)" opacity=".72"/>');
    p.push('<g fill="#e8a99f" opacity=".78"><ellipse cx="1186" cy="547" rx="4" ry="2" transform="rotate(-28 1186 547)"/><ellipse cx="1312" cy="571" rx="3.6" ry="1.8" transform="rotate(24 1312 571)"/><ellipse cx="1114" cy="529" rx="3.2" ry="1.6" transform="rotate(12 1114 529)"/><ellipse cx="1242" cy="560" rx="3" ry="1.6" transform="rotate(-34 1242 560)"/><ellipse cx="1226" cy="686" rx="3.4" ry="1.7" transform="rotate(33 1226 686)"/><ellipse cx="1081" cy="681" rx="3" ry="1.5" transform="rotate(10 1081 681)"/></g>');
    p.push('<g fill="#f4d68f" opacity=".75"><circle cx="1319" cy="421" r="1.5"/><circle cx="1088" cy="468" r="1.2"/><circle cx="1204" cy="515" r="1.3"/><circle cx="1341" cy="524" r="1.4"/><circle cx="1174" cy="366" r="1.2"/><circle cx="1288" cy="446" r="1.1"/></g>');
    p.push('<g stroke="#2f4f42" stroke-width="1.4" opacity=".46"><use href="#wm-bird" transform="translate(1112 381) scale(.7)"/><use href="#wm-bird" transform="translate(1134 367) scale(.5)"/></g>');
    p.push('</g>');
    return p.join('');
  }

  function snowyPine(x, y, s) {
    return tree('wm-pine', x, y, s) +
      '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#f6f8f0" opacity=".9">' +
      '<path d="M29 18 C36 10 49 9 57 15 C48 18 37 20 29 18Z"/><path d="M16 36 C24 28 38 26 46 31 C37 34 26 36 16 36Z"/>' +
      '<path d="M11 86 C24 77 49 78 61 85 C46 89 25 90 11 86Z"/><path d="M31 108 C42 99 57 98 67 104 C56 109 43 110 31 108Z"/>' +
      '<path d="M46 126 C53 120 63 119 73 124 C64 128 54 129 46 126Z"/><path d="M33 146 C36 134 31 122 34 110 C37 122 38 134 36 146Z"/>' +
      '</g>';
  }

  function zoneYuxu() {
    var p = [];
    p.push('<g id="wmZoneYuxu" data-zone="yuxugong">');
    p.push('<ellipse cx="1488" cy="364" rx="160" ry="256" fill="url(#wm-washSnow)"/>');
    p.push('<circle cx="1542" cy="168" r="76" fill="url(#wm-haloCold)"/>');
    p.push('<circle cx="1542" cy="168" r="36" fill="#ebece1" mask="url(#wm-moonMask2)"/>');
    p.push('<g fill="none" stroke="#f0dba8" stroke-width="1.1" stroke-linecap="round" opacity=".67"><path d="M1392 190 L1416 166 L1443 179 L1464 151 L1498 163 L1517 143"/></g>');
    var pts = [[1392,190,2],[1416,166,2.4],[1443,179,1.8],[1464,151,2.3],[1498,163,1.8],[1517,143,1.4],[1374,162,1.2],[1436,214,1.2],[1486,124,1.4],[1380,232,1]];
    for (var i = 0; i < pts.length; i++) p.push(dot(pts[i][0], pts[i][1], pts[i][2], '#f7e6bc', '.9'));
    p.push('<g fill="#f4f5ec" opacity=".84"><circle cx="1383" cy="347" r="1.5"/><circle cx="1419" cy="368" r="1.3"/><circle cx="1452" cy="286" r="1.4"/><circle cx="1577" cy="311" r="1.4"/><circle cx="1569" cy="206" r="1.2"/><circle cx="1502" cy="204" r="1.1"/><circle cx="1435" cy="541" r="1.3"/><circle cx="1557" cy="547" r="1.1"/><circle cx="1398" cy="419" r="1.2"/></g>');
    p.push('<use href="#wm-crane" transform="translate(1422 314) scale(.52) rotate(-7)"/><use href="#wm-crane" transform="translate(1512 388) scale(.38) rotate(5)" opacity=".7"/>');
    // 远雪岭与昆仑群峰
    p.push('<path d="M1340 577 L1378 478 L1401 499 L1428 410 L1450 435 L1471 344 L1493 242 L1511 303 L1532 266 L1554 344 L1576 372 L1600 337 L1600 606 L1340 606Z" fill="url(#wm-snowBack)" opacity=".67"/>');
    p.push('<path d="M1362 590 L1391 496 L1415 518 L1442 430 L1455 456 L1470 398 L1461 487 L1448 543 L1441 590Z" fill="url(#wm-snowPeak)" opacity=".72"/>');
    p.push('<path d="M1493 242 L1487 325 L1471 389 L1479 448 L1459 494 L1470 426 L1458 365 L1476 316Z" fill="url(#wm-snowShade)" opacity=".58"/>');
    p.push('<path d="M1470 491 L1493 407 L1473 344 L1493 242 L1511 303 L1532 266 L1554 344 L1575 372 L1600 337 L1600 592 L1534 592 L1548 500 L1520 436 L1519 371 L1511 338 L1497 391 L1481 447 L1458 494Z" fill="url(#wm-snowPeak)" opacity=".82" stroke="#3b5c62" stroke-width="1.5" stroke-linejoin="round"/>');
    p.push('<path d="M1511 303 L1504 369 L1520 436 L1548 500 L1534 590 L1533 510 L1512 444 L1496 400 L1500 337Z" fill="#7ca4aa" opacity=".55"/>');
    p.push('<path d="M1554 344 L1564 414 L1552 486 L1558 536 L1548 590 L1572 535 L1566 452 L1578 393 L1575 372Z" fill="#6e989f" opacity=".48"/>');
    p.push('<g fill="none" stroke="#fbfbf4" stroke-width="2.3" opacity=".86" stroke-linecap="round" stroke-linejoin="round"><path d="M1493 242 L1473 327 L1458 368"/><path d="M1511 303 L1505 349"/><path d="M1554 344 L1545 374"/><path d="M1428 410 L1436 390"/><path d="M1391 496 L1401 466"/></g>');
    p.push('<g fill="none" stroke="#4f757d" stroke-width="1.3" opacity=".6" stroke-linecap="round"><path d="M1493 242 L1510 343 L1503 374 M1532 266 L1539 309 M1575 372 L1564 417 M1458 494 L1476 443 L1471 389 M1450 436 L1462 479"/></g>');
    // 冰阶与麒麟崖
    p.push('<path d="M1446 456 C1435 482 1447 509 1424 533 M1461 454 L1476 482" fill="none" stroke="#e7e9df" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="2 10" opacity=".72"/>');
    // 玉虚宫
    p.push('<g id="wmYuxuPalace">');
    p.push('<path d="M1448 438 H1598 L1584 455 H1464Z" fill="#dde3d8" stroke="#39535a" stroke-width="1.5"/>');
    p.push('<path d="M1490 456 H1554 L1570 501 H1472Z" fill="#cfdbd5" opacity=".72" stroke="#50717a" stroke-width="1.1"/>');
    p.push('<g fill="none" stroke="#6e9299" stroke-width="1.05" opacity=".6"><path d="M1486 468 H1558 M1481 479 H1562 M1477 490 H1566"/></g>');
    p.push('<g fill="none" stroke="#edf0e6" stroke-width="2" opacity=".7" stroke-linecap="round"><path d="M1449 439 L1465 455 M1597 439 L1583 455"/></g>');
    p.push('<rect x="1470" y="393" width="114" height="44" fill="#38575f" stroke="#203a41" stroke-width="1.4"/>');
    p.push('<g fill="none" stroke="#d5c297" stroke-width="1.9" opacity=".9"><path d="M1482 398 V432 M1497 398 V432 M1558 398 V432 M1573 398 V432"/><path d="M1507 398 V432 M1548 398 V432" stroke-width="1.2" opacity=".65"/></g>');
    p.push('<path d="M1520 437 V409 C1520 397 1526 391 1533 391 C1540 391 1546 398 1546 409 V437Z" fill="#1e343a" stroke="#d5bc80" stroke-width="1.2"/>');
    p.push('<path d="M1528 407 H1539 M1533 400 V416" fill="none" stroke="#d4b779" stroke-width="1.1" opacity=".7"/>');
    p.push('<path d="M1455 394 C1484 385 1509 364 1522 339 H1540 C1556 365 1579 385 1600 394 C1561 387 1503 387 1455 394Z" fill="url(#wm-tealRoof)" stroke="#29464d" stroke-width="1.7" stroke-linejoin="round"/>');
    p.push('<g fill="none" stroke="#e3ece5" stroke-width="1.05" opacity=".48" stroke-linecap="round"><path d="M1522 339 C1501 353 1480 371 1466 389 M1531 339 C1521 354 1511 368 1499 386 M1540 342 C1553 357 1567 373 1583 388 M1548 344 C1558 358 1567 370 1577 381"/></g>');
    p.push('<path d="M1493 387 C1518 384 1550 384 1572 387" fill="none" stroke="#f3f5eb" stroke-width="1.7" opacity=".65" stroke-linecap="round"/>');
    p.push('<rect x="1513" y="320" width="32" height="21" fill="#405e62" stroke="#203a41" stroke-width="1.1"/>');
    p.push('<path d="M1501 323 C1514 314 1524 302 1529 286 H1535 C1542 303 1551 314 1563 323 C1546 319 1520 319 1501 323Z" fill="#a7c5c0" stroke="#29464d" stroke-width="1.4" stroke-linejoin="round"/>');
    p.push('<path d="M1532 286 V264" fill="none" stroke="#64888c" stroke-width="1.8" stroke-linecap="round"/><circle cx="1532" cy="260" r="3.4" fill="#f3dca0"/><circle cx="1532" cy="260" r="9" fill="#ffe4a6" opacity=".16"/>');
    p.push('<path d="M1455 394 C1447 389 1447 380 1455 379 M1600 394 C1609 390 1608 380 1600 379" fill="none" stroke="#d7d2b5" stroke-width="1.7" stroke-linecap="round"/>');
    p.push('<g fill="#f5d897" opacity=".85"><circle cx="1486" cy="413" r="1.4"/><circle cx="1576" cy="413" r="1.4"/><circle cx="1507" cy="368" r="1.2"/><circle cx="1558" cy="368" r="1.2"/><circle cx="1533" cy="333" r="1.1"/></g>');
    p.push('</g>');
    p.push('<g fill="none" stroke="#dce8e2" stroke-width="2" opacity=".55" stroke-linecap="round"><path d="M1452 444 V438 M1468 444 V438 M1484 444 V438 M1500 444 V438 M1516 444 V438 M1560 444 V438 M1576 444 V438 M1592 444 V438"/></g>');
    // 雪松与远岚
    p.push(snowyPine(1368, 512, .72));
    p.push(snowyPine(1402, 557, .5));
    p.push(snowyPine(1567, 553, .58));
    p.push(snowyPine(1590, 602, .44));
    p.push('<path d="M1348 548 C1392 530 1425 541 1459 552 C1496 564 1540 546 1586 532" fill="none" stroke="#e7efec" stroke-width="15" opacity=".15" stroke-linecap="round" filter="url(#wm-soft)"/>');
    p.push('<g fill="#f7f8f0" opacity=".85"><circle cx="1366" cy="353" r="1.5"/><circle cx="1418" cy="371" r="1.2"/><circle cx="1452" cy="289" r="1.5"/><circle cx="1584" cy="314" r="1.3"/><circle cx="1571" cy="207" r="1.2"/><circle cx="1399" cy="252" r="1"/><circle cx="1501" cy="203" r="1.1"/><circle cx="1434" cy="542" r="1.3"/><circle cx="1558" cy="550" r="1.1"/><circle cx="1508" cy="556" r="1.1"/><circle cx="1377" cy="451" r="1.2"/><circle cx="1538" cy="511" r="1"/></g>');
    p.push('<g fill="#557c84" opacity=".56"><circle cx="1412" cy="425" r="1.3"/><circle cx="1496" cy="290" r="1.2"/><circle cx="1551" cy="347" r="1.2"/><circle cx="1518" cy="478" r="1.2"/><circle cx="1443" cy="474" r="1.1"/></g>');
    p.push(coastLabel(1356, 555, '麒麟崖', '#2c4a50', '.66', -15));
    p.push('</g>');
    return p.join('');
  }

  function compassArt() {
    var p = [];
    p.push('<g transform="translate(704 146)" opacity=".62">');
    p.push('<circle r="39" fill="#ead7b6" fill-opacity=".2" stroke="#544130" stroke-width="1.2"/><circle r="31" fill="none" stroke="#544130" stroke-width=".9" opacity=".65" stroke-dasharray="2 5"/>');
    for (var i = 0; i < 16; i++) {
      var a = i * Math.PI / 8, r1 = i % 2 === 0 ? 33 : 36, r2 = 40;
      p.push('<line x1="' + (Math.cos(a) * r1).toFixed(1) + '" y1="' + (Math.sin(a) * r1).toFixed(1) + '" x2="' + (Math.cos(a) * r2).toFixed(1) + '" y2="' + (Math.sin(a) * r2).toFixed(1) + '" stroke="#544130" stroke-width="1" opacity=".65"/>');
    }
    p.push('<path d="M0 -39 L7 -7 L39 0 L7 7 L0 39 L-7 7 L-39 0 L-7 -7Z" fill="#5d4a37" fill-opacity=".09" stroke="#4c3a2a" stroke-width="1.2"/><path d="M-24 -24 L-6 -6 M24 -24 L6 -6 M-24 24 L-6 6 M24 24 L6 6" fill="none" stroke="#5d4a37" stroke-width="1"/><path d="M0 -39 L6 -7 L0 0Z" fill="#9d3b2e"/>');
    p.push('<text x="0" y="-46" text-anchor="middle" font-size="14" fill="#4b3627">北</text></g>');
    return p.join('');
  }

  function roadsArt() {
    var done = 'M 138 380 C 108 345 81 305 107 267 C 138 222 201 239 252 211 C 306 182 303 129 350 127 C 388 126 390 182 402 198';
    var s12 = 'M 402 268 C 431 307 482 300 506 339 C 535 383 514 446 556 461 C 594 474 620 436 634 416';
    var s23 = 'M 667 380 C 706 360 746 372 756 414 C 767 460 810 481 830 439 C 847 400 815 351 832 314 C 854 269 903 300 922 257 C 929 241 939 222 948 204';
    var s34 = 'M 958 223 C 992 251 1038 250 1046 292 C 1054 333 1018 362 1038 394 C 1053 416 1070 430 1087 425';
    var s45 = 'M 1120 389 C 1124 351 1167 330 1185 350 C 1204 373 1174 416 1196 446 C 1220 477 1260 443 1266 406 C 1271 371 1245 341 1264 305 C 1284 268 1338 267 1362 291 C 1389 318 1402 291 1424 274';
    var p = ['<g id="wmRoads" aria-hidden="true">'];
    p.push('<path class="wm-road-bed" d="' + done + '"/><path class="wm-road-done" d="' + done + '"/><path class="wm-road-glow" d="' + done + '"/>');
    var rest = [s12, s23, s34, s45];
    for (var i = 0; i < rest.length; i++) p.push('<path class="wm-road-bed is-locked" d="' + rest[i] + '"/><path class="wm-road-dash" d="' + rest[i] + '"/>');
    // 已行之路上的行脚菱印
    p.push('<g fill="#fbe4ae" stroke="#7d4c29" stroke-width="1"><path d="M158 316 l4 -5 l4 5 l-4 5Z"/><path d="M230 216 l4 -5 l4 5 l-4 5Z"/><path d="M326 131 l4 -5 l4 5 l-4 5Z"/></g>');
    p.push('</g>');
    return p.join('');
  }

  function overlayArt() {
    return '<rect width="1600" height="900" filter="url(#wm-grain)" opacity=".11" style="mix-blend-mode:multiply" pointer-events="none"/>';
  }

  Z.buildWorldMapArt = function () {
    return DEFS + '<g id="wmapRoot">' + baseArt() + zoneDusk() + zoneHuaguo() + zoneXianyue() + zoneTianting() + zoneLingshan() + zoneYuxu() + compassArt() + roadsArt() + overlayArt() + '</g>';
  };
})();
