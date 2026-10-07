/* =========================================================
   Coffeur — Direction B "Splash" — SVG illustration kit
   Every menu item gets a drawn vessel in its own flavour colours.
   ========================================================= */
window.ART = (function () {
  'use strict';
  var uid = 0;
  function id(p) { uid += 1; return p + uid; }

  var GREEN = '#246654';
  var MILK = '#FFF4E2';

  function roundel(cx, cy, r) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + GREEN + '"/>' +
      '<use href="#i-mark" x="' + (cx - r * .62) + '" y="' + (cy - r * .62) + '" width="' + (r * 1.24) + '" height="' + (r * 1.24) + '" style="color:' + MILK + '"/>';
  }

  function ice(x, y, s, rot) {
    return '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="' + (s * .24) + '" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-opacity=".8" stroke-width="2" transform="rotate(' + rot + ' ' + (x + s / 2) + ' ' + (y + s / 2) + ')"/>';
  }

  var CUP = 'M46 74 L154 74 L142 232 Q141 246 127 246 L73 246 Q59 246 58 232 Z';

  /* iced cup with lid, straw, swirl and the green roundel */
  function cup(f, opt) {
    var c = id('c'), g = id('g');
    var straw = (opt && opt.straw) || '#FF7B1C';
    var base = f.base || f.liquid;
    return '' +
      '<svg viewBox="0 0 200 260" aria-hidden="true">' +
      '<defs><clipPath id="' + c + '"><path d="' + CUP + '"/></clipPath>' +
      '<linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + f.top + '"/><stop offset=".55" stop-color="' + f.liquid + '"/><stop offset="1" stop-color="' + base + '"/></linearGradient></defs>' +
      '<g transform="rotate(10 120 70)"><rect x="113" y="6" width="13" height="118" rx="6.5" fill="' + straw + '"/>' +
      '<rect x="113" y="6" width="13" height="118" rx="6.5" fill="url(#stripes)" opacity=".35"/></g>' +
      '<g clip-path="url(#' + c + ')">' +
        '<rect x="30" y="96" width="140" height="160" fill="url(#' + g + ')"/>' +
        '<path d="M40 104 Q70 92 100 104 T160 104 V96 H40Z" fill="' + f.top + '"/>' +
        '<path d="M58 150 C80 128 104 176 146 140" stroke="' + f.top + '" stroke-width="9" fill="none" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M62 196 C84 182 110 214 140 192" stroke="' + f.top + '" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>' +
        ice(62, 86, 30, -12) + ice(98, 82, 28, 16) + ice(124, 96, 24, -6) +
      '</g>' +
      '<path d="' + CUP + '" fill="none" stroke="' + f.ink + '" stroke-opacity=".22" stroke-width="7" stroke-linejoin="round"/>' +
      '<path d="' + CUP + '" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="38" y="62" width="124" height="16" rx="8" fill="#fff"/>' +
      '<rect x="38" y="62" width="124" height="6" rx="3" fill="#000" opacity=".06"/>' +
      roundel(100, 176, 24) +
      '<path d="M64 92 L72 228" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>' +
      '</svg>';
  }

  /* frappe: dome lid, whipped cream and a drizzle */
  function frappe(f) {
    var c = id('c'), g = id('g');
    var drizzle = f.ink;
    return '' +
      '<svg viewBox="0 0 200 260" aria-hidden="true">' +
      '<defs><clipPath id="' + c + '"><path d="' + CUP + '"/></clipPath>' +
      '<linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + f.liquid + '"/><stop offset="1" stop-color="' + (f.base || f.liquid) + '"/></linearGradient></defs>' +
      '<g clip-path="url(#' + c + ')">' +
        '<rect x="30" y="70" width="140" height="190" fill="url(#' + g + ')"/>' +
        '<path d="M62 74 V200 M86 74 V226 M112 74 V190 M136 74 V214" stroke="' + drizzle + '" stroke-width="7" stroke-linecap="round" opacity=".55"/>' +
      '</g>' +
      '<path d="' + CUP + '" fill="none" stroke="' + f.ink + '" stroke-opacity=".22" stroke-width="7" stroke-linejoin="round"/>' +
      '<path d="' + CUP + '" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M40 76 Q40 22 100 20 Q160 22 160 76 Z" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".85" stroke-width="3"/>' +
      '<path d="M52 74 Q48 54 66 52 Q66 34 86 38 Q94 22 112 34 Q132 30 134 50 Q152 52 148 74 Z" fill="' + f.top + '"/>' +
      '<path d="M60 60 Q78 46 92 58 T124 52 T144 62" stroke="' + drizzle + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<rect x="36" y="70" width="128" height="10" rx="5" fill="#fff"/>' +
      roundel(100, 170, 24) +
      '<path d="M64 92 L72 228" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>' +
      '</svg>';
  }

  /* Coffeur bottle: square shoulders, silver cap, green neck tag */
  function bottle(f) {
    var g = id('g');
    var body = 'M76 58 H124 V70 Q124 78 132 82 L144 90 Q152 96 152 106 V232 Q152 248 136 248 H64 Q48 248 48 232 V106 Q48 96 56 90 L68 82 Q76 78 76 70 Z';
    return '' +
      '<svg viewBox="0 0 200 260" aria-hidden="true">' +
      '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + f.liquid + '"/><stop offset=".5" stop-color="' + f.top + '"/><stop offset="1" stop-color="' + f.liquid + '"/></linearGradient></defs>' +
      '<rect x="72" y="30" width="56" height="30" rx="6" fill="#C9D1D4"/>' +
      '<path d="M76 36 H124 M76 44 H124 M76 52 H124" stroke="#9AA5AA" stroke-width="2"/>' +
      '<path d="' + body + '" fill="none" stroke="' + f.ink + '" stroke-opacity=".22" stroke-width="7"/>' +
      '<path d="' + body + '" fill="url(#' + g + ')"/>' +
      '<path d="' + body + '" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>' +
      '<rect x="93" y="60" width="14" height="74" rx="2" fill="#0D4F31"/>' +
      '<circle cx="100" cy="120" r="4" fill="' + MILK + '"/>' +
      '<rect x="62" y="160" width="76" height="60" rx="6" fill="' + MILK + '" opacity=".92"/>' +
      '<rect x="72" y="174" width="44" height="7" rx="3.5" fill="' + f.ink + '"/>' +
      '<rect x="72" y="188" width="30" height="5" rx="2.5" fill="' + f.ink + '" opacity=".5"/>' +
      '<rect x="72" y="200" width="52" height="4" rx="2" fill="' + f.ink + '" opacity=".3"/>' +
      '<path d="M60 110 V232" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".3"/>' +
      '</svg>';
  }

  /* tall glass for juices and coolers */
  function glass(f) {
    var c = id('c'), g = id('g');
    var shape = 'M56 50 H144 L136 236 Q135 248 122 248 H78 Q65 248 64 236 Z';
    return '' +
      '<svg viewBox="0 0 200 260" aria-hidden="true">' +
      '<defs><clipPath id="' + c + '"><path d="' + shape + '"/></clipPath>' +
      '<linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + f.top + '"/><stop offset="1" stop-color="' + f.liquid + '"/></linearGradient></defs>' +
      '<g transform="rotate(-12 80 60)"><rect x="70" y="0" width="12" height="130" rx="6" fill="' + MILK + '"/></g>' +
      '<g clip-path="url(#' + c + ')"><rect x="40" y="78" width="120" height="180" fill="url(#' + g + ')"/>' +
        ice(70, 70, 28, -14) + ice(104, 74, 26, 10) + ice(84, 104, 22, 24) +
        '<circle cx="80" cy="190" r="4" fill="#fff" opacity=".5"/><circle cx="116" cy="160" r="3" fill="#fff" opacity=".5"/><circle cx="104" cy="214" r="5" fill="#fff" opacity=".4"/>' +
      '</g>' +
      '<path d="' + shape + '" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".85" stroke-width="3"/>' +
      '<circle cx="146" cy="56" r="22" fill="#FFC53A" stroke="#fff" stroke-width="3"/>' +
      '<path d="M146 36 V76 M126 56 H166 M132 42 L160 70 M160 42 L132 70" stroke="#fff" stroke-width="2" opacity=".8"/>' +
      '</svg>';
  }

  /* croffle: a croissant pressed flat in a waffle iron */
  var CROFFLE_BODY = 'M18 120 C12 76 60 44 120 40 C176 36 226 52 248 84 C266 110 252 150 214 164 C170 182 104 184 58 168 C34 160 20 142 18 120 Z';
  function croffleShape(f, opts) {
    opts = opts || {};
    var c = id('c'), g = id('g');
    var vb = opts.viewBox || '0 0 270 200';
    var grid = '';
    for (var i = -6; i < 16; i++) {
      grid += '<path d="M' + (i * 24) + ' 0 L' + (i * 24 + 160) + ' 220" />';
      grid += '<path d="M' + (i * 24 + 160) + ' 0 L' + (i * 24) + ' 220" />';
    }
    var drizzle = opts.noDrizzle ? '' :
      '<path class="croffle__drizzle" d="M40 96 L70 70 L84 132 L118 62 L132 140 L168 64 L178 138 L212 78 L226 120" fill="none" stroke="' + f.liquid + '" stroke-width="' + (opts.drizzleWidth || 11) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    return '' +
      '<svg viewBox="' + vb + '" aria-hidden="true">' +
      '<defs><clipPath id="' + c + '"><path d="' + CROFFLE_BODY + '"/></clipPath>' +
      '<radialGradient id="' + g + '" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#F9C66B"/><stop offset=".6" stop-color="#E39A3B"/><stop offset="1" stop-color="#B8691F"/></radialGradient></defs>' +
      '<ellipse cx="136" cy="176" rx="112" ry="14" fill="#000" opacity=".14"/>' +
      '<path d="' + CROFFLE_BODY + '" fill="url(#' + g + ')"/>' +
      '<g clip-path="url(#' + c + ')" stroke="#9A5418" stroke-width="7" opacity=".38">' + grid + '</g>' +
      '<g clip-path="url(#' + c + ')" fill="#FFE2A3" opacity=".35"><ellipse cx="96" cy="76" rx="60" ry="20"/></g>' +
      '<path d="' + CROFFLE_BODY + '" fill="none" stroke="#A85B1C" stroke-width="3" opacity=".5"/>' +
      drizzle +
      '</svg>';
  }

  function croffle(f) { return croffleShape(f, { viewBox: '-10 -40 290 260', drizzleWidth: 12 }); }

  /* ice cream in a paper cup */
  function scoop(f) {
    return '' +
      '<svg viewBox="0 0 200 260" aria-hidden="true">' +
      '<path d="M50 140 H150 L138 238 Q136 248 124 248 H76 Q64 248 62 238 Z" fill="' + GREEN + '"/>' +
      '<path d="M58 160 H142" stroke="' + MILK + '" stroke-width="4" opacity=".6"/>' +
      roundel(100, 200, 20) +
      '<circle cx="100" cy="112" r="50" fill="' + f.liquid + '"/>' +
      '<circle cx="84" cy="96" r="16" fill="#fff" opacity=".45"/>' +
      '<path d="M54 132 Q60 150 70 136 Q78 156 88 138 Q98 160 108 140 Q118 158 128 138 Q138 152 146 132 Z" fill="' + f.liquid + '"/>' +
      '<circle cx="126" cy="70" r="12" fill="#D6304F"/><path d="M126 58 Q130 44 140 40" stroke="#1E4D16" stroke-width="3" fill="none"/>' +
      '</svg>';
  }

  function vessel(item, flavours) {
    var f = flavours[item.flavour] || flavours.latte;
    switch (item.vessel) {
      case 'frappe': return frappe(f);
      case 'bottle': return bottle(f);
      case 'glass': return glass(f);
      case 'croffle': return croffle(f);
      case 'scoop': return scoop(f);
      default: return cup(f);
    }
  }

  /* shared defs (straw stripes) injected once */
  function defs() {
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<pattern id="stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="7" height="14" fill="#fff"/></pattern>' +
      '<filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/>' +
      '<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/>' +
      '<feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>' +
      '</defs></svg>';
  }

  /* little decorations */
  function bean(color) {
    return '<svg viewBox="0 0 40 52" aria-hidden="true"><ellipse cx="20" cy="26" rx="17" ry="23" fill="' + (color || '#5B2D17') + '"/>' +
      '<path d="M20 5 C 10 18, 30 32, 20 47" stroke="#2A1208" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<ellipse cx="13" cy="16" rx="4" ry="7" fill="#fff" opacity=".18"/></svg>';
  }
  function cube() {
    return '<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="6" y="6" width="48" height="48" rx="12" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-opacity=".9" stroke-width="3"/>' +
      '<path d="M16 18 Q20 13 28 14" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
  }
  function drop(color) {
    return '<svg viewBox="0 0 40 56" aria-hidden="true"><path d="M20 2 C 30 18, 38 28, 38 38 A18 18 0 0 1 2 38 C 2 28, 10 18, 20 2Z" fill="' + (color || '#fff') + '"/>' +
      '<ellipse cx="13" cy="36" rx="4" ry="7" fill="#fff" opacity=".45"/></svg>';
  }

  return { vessel: vessel, cup: cup, frappe: frappe, bottle: bottle, glass: glass, croffle: croffle,
           croffleShape: croffleShape, scoop: scoop, defs: defs, bean: bean, cube: cube, drop: drop };
})();
