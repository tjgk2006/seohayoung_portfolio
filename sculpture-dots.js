/* SculptureDots — 조각 사진을 흑백 도트(Fine Halftone + Point Cloud)로 변환하는 Canvas 컴포넌트.
 *
 * 사용: const v = SculptureDots.mount(element, config);  // v.destroy() 로 정리
 * 설정값은 sculpture.config.js 참고.
 *
 * 원리
 *  1. 이미지를 오프스크린 캔버스에 그린 뒤 getImageData 로 RGB·알파를 읽는다.
 *     어두움 = 1 - 명도 (오토 레벨로 명암 분포를 펼침), 알파가 0 인 곳은 점을 찍지 않는다.
 *  2. 어두움을 적분 이미지에 담아 "임의 위치의 셀 평균"을 O(1)로 구한다.
 *  3. 점은 (비스듬히 회전한) 격자점에 찍고, 점 반지름 ∝ √어두움 (면적이 명암에 비례), 최대 반지름은 간격의 일정 비율 이하.
 *  4. Point Cloud 감각: 점마다 좌표 해시로 위치·크기를 아주 조금 흔들고, 밝은 곳은 일부를 생략한다.
 *     (좌표 해시 기반이라 프레임마다 흔들리지 않는다. 어두운 곳은 질서 있게, 밝은 곳은 흩어지게.)
 *  5. 두 상태를 따로 관리한다: ① 형태(form, 돌→조각: 한 번만 자동 재생) ② 해상도(res, 마우스가 조각에 다가가면 전체가 촘촘해짐).
 *     해상도 값 r(0..L)이 올라간다. 격자는 중첩 구조(성긴 격자점 ⊂ 촘촘한 격자점)라
 *     기존 점은 그 자리에 남아 작아지고, 그 사이에 새 점이 태어나 자란다. 반지름은 √가중치로 보간해 명암을 보존한다.
 *  6. requestAnimationFrame 은 상태가 변하는 동안에만 돈다. prefers-reduced-motion 에서는 완성된 조각을 즉시 표시.
 */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var DEFAULTS = {
    src: '', srcRest: '', srcMask: '', alt: '', credit: '', invert: false,
    dotColor: '#252525', dotSpacing: 4.5, maxResolution: 2, staticDotSpacing: 3,
    maxDotRadius: 0.42, minDotRadius: 0.28,
    baseDarkness: 0.05, autoLevels: true, lowPercentile: 2, highPercentile: 99, gamma: 1, contrast: 1, headGamma: 1, headGain: 1, restGamma: 1, restGain: 1, sharpen: 0.5, sharpenRadius: 1.5, edgeFade: null, focus: null,
    angle: 0, jitter: 0.1, jitterMin: 0.35, radiusVariance: 0.12, dropout: 0.55, dropoutBelow: 0.2, seed: 7,
    interactive: true, approachMargin: 12,
    revealTime: 1000, hideTime: 700, emergeStagger: 0.6, emergeBoost: 0, resHold: 1,
    scrollRange: 0.6, scrollPlateau: 0.5, scrollSmooth: 140,
    hint: '', hintTouch: '', demo: null, detail: null,
    maxDpr: 2, crossOrigin: 'anonymous'
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  /* 좌표 해시 → 0..1 (프레임·재빌드와 무관하게 같은 점은 항상 같은 값) */
  function hash(i, j, s) {
    var h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }

  function mount(el, userConfig) {
    var cfg = Object.assign({}, DEFAULTS, userConfig || {});
    var canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', cfg.alt);
    el.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    var img = null, imgRest = null, imgMask = null, fallbackImg = null, caption = null;
    var mode = 'loading';
    var levels = 0, s0 = 0, sL = 0;
    var cssW = 0, cssH = 0, dpr = 1;
    var raf = 0, destroyed = false, lastT = 0;
    var stats = { drawMs: 0, dots: 0, frames: 0 };
    // 두 개의 독립된 상태: pr/P = 형태 발견(0 돌 → 1 조각, 한 번만), resV/resT = 해상도(현재/목표 0..1)
    var pr = 1, P = 1, resV = 0, playing = false, inited = false, hov = false, foc = false, tgt = 0, scrollMode = false, hintEl = null;
    var face = { x: 0, y: 0, R: 1 }, tStart = 0;

    // 샘플링/격자 상태
    var ss = 2, sw = 0, sh = 0, II = null, maps = [], mapsR = [];
    var cosA = 1, sinA = 0, ox = 0, oy = 0;
    var base = { n: 0, x: null, y: null, r: null };
    var outX = 0, outY = 0, bnd = { J0: -1e9, J1: 1e9, I0: -1e9, I1: 1e9 };

    var mqHover = global.matchMedia('(hover: hover) and (pointer: fine)');
    var mqMotion = global.matchMedia('(prefers-reduced-motion: reduce)');
    function wantInteractive() {
      return cfg.interactive && cfg.maxResolution > 1 && (cfg.demo || !mqMotion.matches);
    }

    /* ── 이미지 로드 ───────────────────────────────────── */
    function loadOne(src, withCors, ok, bad) {
      var im = new Image();
      if (withCors && cfg.crossOrigin && location.protocol !== 'file:') im.crossOrigin = cfg.crossOrigin;
      im.onload = function () { if (!destroyed) ok(im); };
      im.onerror = function () { if (destroyed) return; if (withCors) loadOne(src, false, ok, bad); else bad(); };
      im.src = src;
    }
    function ready(main, rest, msk) {
      img = main; imgRest = rest; imgMask = msk;
      el.style.aspectRatio = main.naturalWidth + ' / ' + main.naturalHeight;
      el.style.setProperty('--ar', (main.naturalWidth / main.naturalHeight).toFixed(4));
      if (el.parentElement && el.parentElement.hasAttribute('data-sculpture-link')) el.parentElement.style.setProperty('--ar', (main.naturalWidth / main.naturalHeight).toFixed(4));
      build();
    }
    function fail() { mode = 'error'; el.dataset.mode = mode; }
    function sameSize(a, b) { return a.naturalWidth === b.naturalWidth && a.naturalHeight === b.naturalHeight; }
    /* cfg.src     = 모든 것이 드러난 이미지 (정적 모드·모바일에서도 이것을 씀)
       cfg.srcRest = (선택) 기본 상태에서 보이는 이미지 — src 와 같은 크기. 마우스가 다가가면 src 쪽 명암으로 바뀐다
       cfg.srcMask = (선택) 흑백 마스크 — 흰 부분(드러나는 머리·얼굴)만 headGamma/headGain 으로 톤을 따로 보정. src 와 같은 크기 */
    function load() {
      loadOne(cfg.src, true, function (main) {
        function withMask(rest) {
          if (!cfg.srcMask) return ready(main, rest, null);
          loadOne(cfg.srcMask, true, function (m) { ready(main, rest, sameSize(m, main) ? m : null); }, function () { ready(main, rest, null); });
        }
        if (!cfg.srcRest) return withMask(null);
        loadOne(cfg.srcRest, true, function (rest) {
          if (!sameSize(rest, main)) {
            if (global.console) console.warn('[SculptureDots] srcRest 와 src 의 크기가 달라 srcRest 를 무시합니다.');
            return withMask(null);
          }
          withMask(rest);
        }, function () { withMask(null); });
      }, fail);
    }

    /* ── 픽셀 → 어두움 이미지 → 적분 이미지 ───────────────── */
    function box(II, x, y, half) {                     // (x,y) 중심, 한 변 2*half(CSS px) 정사각형의 평균 어두움
      var X = x * ss, h = half * ss;
      var x0 = Math.max(0, Math.round(X - h)), x1 = Math.min(sw, Math.round(X + h));
      var y0 = Math.max(0, Math.round(y * ss - h)), y1 = Math.min(sh, Math.round(y * ss + h));
      if (x1 <= x0 || y1 <= y0) return 0;
      var W1 = sw + 1;
      var s = II[y1 * W1 + x1] - II[y0 * W1 + x1] - II[y1 * W1 + x0] + II[y0 * W1 + x0];
      return s / (4 * h * h);                      // 이미지 밖은 0 으로 취급 → 가장자리는 자연스럽게 옅어짐
    }

    function build() {
      if (destroyed || !img || !el.clientWidth) return;
      cssW = el.clientWidth;
      cssH = Math.round(cssW * img.naturalHeight / img.naturalWidth);
      dpr = Math.min(global.devicePixelRatio || 1, cfg.maxDpr);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);

      var interactive = wantInteractive();
      levels = interactive ? clamp(Math.round(Math.log(cfg.maxResolution) / Math.LN2), 0, 3) : 0;
      var f = 1 << levels;
      s0 = interactive ? cfg.dotSpacing : cfg.staticDotSpacing;
      sL = s0 / f;

      ss = 2;
      while (cssW * cssH * ss * ss > 2.6e6 && ss > 1) ss -= 0.25;
      sw = Math.round(cssW * ss); sh = Math.round(cssH * ss);
      var off = document.createElement('canvas');
      off.width = sw; off.height = sh;
      var octx = off.getContext('2d', { willReadFrequently: true });
      octx.imageSmoothingQuality = 'high';
      function readPixels(im) {
        octx.clearRect(0, 0, sw, sh);
        octx.drawImage(im, 0, 0, sw, sh);
        return octx.getImageData(0, 0, sw, sh).data;
      }
      var dataF, dataR = null, dataM = null;
      try { dataF = readPixels(img); if (imgRest) dataR = readPixels(imgRest); if (imgMask) dataM = readPixels(imgMask); }
      catch (err) { return showFallback(); }          // file:// 등에서 Canvas 가 오염된 경우

      // 1) 오토 레벨: 드러난 이미지(F) 기준으로 한 번만 계산해 두 이미지에 같은 톤 곡선을 쓴다
      var n = sw * sh, hist = new Uint32Array(256), cntOpaque = 0;
      for (var i = 0, p = 0; p < n; p++, i += 4) {
        if (dataF[i + 3] > 127) {
          var l0 = (0.2126 * dataF[i] + 0.7152 * dataF[i + 1] + 0.0722 * dataF[i + 2]) / 255;
          hist[Math.min(255, ((cfg.invert ? l0 : 1 - l0) * 255) | 0)]++; cntOpaque++;
        }
      }
      var lo = 0, hi = 1;
      if (cfg.autoLevels && cntOpaque) {
        var acc = 0, tl = cntOpaque * cfg.lowPercentile / 100, th = cntOpaque * cfg.highPercentile / 100, gotLo = false;
        for (var b = 0; b < 256; b++) {
          acc += hist[b];
          if (!gotLo && acc >= tl) { lo = b / 255; gotLo = true; }
          if (acc >= th) { hi = (b + 1) / 255; break; }
        }
        if (hi - lo < 0.05) { lo = 0; hi = 1; }
      }
      // 2) 톤 보정 → 알파 곱 → 적분 이미지
      var W1 = sw + 1, bd = cfg.baseDarkness, g = cfg.gamma, ct = cfg.contrast, ef = cfg.edgeFade;
      function makeII(data, isRest) {
        var II = new Float64Array(W1 * (sh + 1));
        for (var y = 0; y < sh; y++) {
          var rowSum = 0, rI = (y + 1) * W1, rP = y * W1;
          for (var x = 0; x < sw; x++) {
            var q = y * sw + x, o = q * 4, a = data[o + 3] / 255;
            var lum = (0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2]) / 255;
            var t = clamp(((cfg.invert ? lum : 1 - lum) - lo) / (hi - lo), 0, 1);
            t = clamp(Math.pow(t, g) * ct, 0, 1);
            // 돌은 기본·드러난 상태 모두 같은 톤(restGamma/restGain), 마스크(드러나는 머리·얼굴)만 headGamma/headGain 으로 따로 조정
            if (!isRest && dataM && dataM[o] > 127) t = clamp(Math.pow(t, cfg.headGamma) * cfg.headGain, 0, 1);
            else t = clamp(Math.pow(t, cfg.restGamma) * cfg.restGain, 0, 1);
            var v = a * clamp(bd + (1 - bd) * t, 0, 1);   // 알파 0 → 점 없음, 대리석 영역은 최소한의 기본 점
            if (ef) v *= smooth((sh - y) / (ef.bottom * sh + 1e-6)) * smooth((sw - x) / (ef.right * sw + 1e-6));
            if (ef && ef.left) v *= smooth(x / (ef.left * sw + 1e-6));
            rowSum += v;
            II[rI + x + 1] = II[rP + x + 1] + rowSum;
          }
        }
        return II;
      }
      var IIf = makeII(dataF), IIr = dataR && interactive ? makeII(dataR, true) : IIf;
      // 3) 단계별 톤 지도 (임의 위치 쌍선형 조회용) + 국소 대비 강화
      //    0단계(기본 상태)는 rest 이미지, 1단계 이상(마우스 근처)은 드러난 이미지에서 만든다 → 해상도가 오르면서 rest 에서 src 로 서서히 바뀜
      maps = []; mapsR = [];
      function buildMaps(IIk, sk, c, mw, mh) {
        var m = new Float32Array(mw * mh);
        for (var r = 0; r < mh; r++) for (var cc = 0; cc < mw; cc++) {
          var xx = cc * c, yy = r * c, b1 = box(IIk, xx, yy, sk / 2), vv = b1;
          if (cfg.sharpen > 0) vv = b1 + cfg.sharpen * (b1 - box(IIk, xx, yy, sk * cfg.sharpenRadius));
          m[r * mw + cc] = clamp(vv, 0, 1);
        }
        return { c: c, w: mw, h: mh, d: m };
      }
      for (var k = 0; k <= levels; k++) {
        var sk = s0 / Math.pow(2, k), c = sk / 2, mw = Math.ceil(cssW / c) + 2, mh = Math.ceil(cssH / c) + 2;
        maps[k] = buildMaps(IIf, sk, c, mw, mh);
        mapsR[k] = IIr === IIf ? maps[k] : buildMaps(IIr, sk, c, mw, mh);
      }
      IIf = IIr = null;                               // 메모리 반환

      // 4) 격자 기준 (캔버스 중심, 회전)
      var ang = cfg.angle * Math.PI / 180;
      cosA = Math.cos(ang); sinA = Math.sin(ang); ox = cssW / 2; oy = cssH / 2;
      buildFace(dataM);
      buildCarve(dataF, dataR || dataF);
      buildBase();

      mode = interactive ? 'interactive' : 'static';
      el.dataset.mode = mode;
      if (fallbackImg) { fallbackImg.remove(); fallbackImg = null; canvas.style.display = ''; }
      if (cfg.credit && !caption) {
        caption = document.createElement('p');
        caption.className = 'caption sculpture-credit';
        caption.textContent = cfg.credit;
        el.appendChild(caption);
      }
      scrollMode = !mqHover.matches;
      initState();
      draw();
    }

    /* CORS/보안 때문에 픽셀을 읽을 수 없을 때: 원본 이미지를 그대로 보여준다 */
    function showFallback() {
      mode = 'fallback'; el.dataset.mode = mode;
      canvas.style.display = 'none';
      if (!fallbackImg) {
        fallbackImg = new Image();
        fallbackImg.src = img.src; fallbackImg.alt = cfg.alt;
        fallbackImg.className = 'sculpture-fallback';
        el.appendChild(fallbackImg);
      }
      if (global.console) console.warn('[SculptureDots] getImageData 불가 → 원본 이미지로 대체. 로컬 서버(http)로 열고 이미지를 같은 출처에서 제공하세요.');
    }

    /* ── 점 계산 ───────────────────────────────────────── */
    function mapAt(M, k, x, y) {
      var m = M[k], u = x / m.c, v = y / m.c;
      var j0 = Math.floor(u), i0 = Math.floor(v), fu = u - j0, fv = v - i0;
      if (j0 < 0) { j0 = 0; fu = 0; } else if (j0 >= m.w - 1) { j0 = m.w - 2; fu = 1; }
      if (i0 < 0) { i0 = 0; fv = 0; } else if (i0 >= m.h - 1) { i0 = m.h - 2; fv = 1; }
      var a = i0 * m.w + j0, d = m.d;
      var top = d[a] * (1 - fu) + d[a + 1] * fu, bot = d[a + m.w] * (1 - fu) + d[a + m.w + 1] * fu;
      return top * (1 - fv) + bot * fv;
    }
    function lerpLv(M, rv, x, y) {
      var k0 = Math.floor(rv), fr = rv - k0;
      if (k0 >= levels) { k0 = levels; fr = 0; }
      var t = mapAt(M, k0, x, y);
      return fr > 0 ? t + fr * (mapAt(M, k0 + 1, x, y) - t) : t;
    }
    function toneAt(rv, x, y, fl) {                  // 형태 값 fl(0 돌 ~ 1 조각)으로 두 이미지를 섞는다
      var tf = lerpLv(maps, rv, x, y);
      if (fl >= 1) return tf;
      var tr = lerpLv(mapsR, rv, x, y);
      return tr + (tf - tr) * fl;
    }
    /* 깎아내기 지도: 조각(src 알파) 밖의 돌이 조각 윤곽에서 얼마나 먼지(0 윤곽 ~ 1 가장 먼 곳) — 먼 곳의 불필요한 돌부터 걷어내고 윤곽 쪽은 마지막에 다듬는다 */
    var carve = null;
    function buildCarve(dF, dR) {
      var c = 4, cw = Math.ceil(cssW / c) + 1, ch = Math.ceil(cssH / c) + 1, a = new Float32Array(cw * ch), st = new Uint8Array(cw * ch), i, j, k;
      for (i = 0; i < ch; i++) for (j = 0; j < cw; j++) {
        var px = Math.min(sw - 1, Math.round(j * c * ss)), py = Math.min(sh - 1, Math.round(i * c * ss)), o = (py * sw + px) * 4;
        a[i * cw + j] = dF[o + 3] / 255; st[i * cw + j] = dR[o + 3] > 127 ? 1 : 0;
      }
      var d = new Float32Array(cw * ch), BIG = 1e6;
      for (k = 0; k < d.length; k++) d[k] = a[k] > 0.5 ? 0 : BIG;
      for (i = 0; i < ch; i++) for (j = 0; j < cw; j++) {            // 2-pass 체스보드-유클리드 근사 거리
        k = i * cw + j; var v = d[k];
        if (j > 0) v = Math.min(v, d[k - 1] + 1); if (i > 0) { v = Math.min(v, d[k - cw] + 1); if (j > 0) v = Math.min(v, d[k - cw - 1] + 1.414); if (j < cw - 1) v = Math.min(v, d[k - cw + 1] + 1.414); } d[k] = v;
      }
      for (i = ch - 1; i >= 0; i--) for (j = cw - 1; j >= 0; j--) {
        k = i * cw + j; var v2 = d[k];
        if (j < cw - 1) v2 = Math.min(v2, d[k + 1] + 1); if (i < ch - 1) { v2 = Math.min(v2, d[k + cw] + 1); if (j < cw - 1) v2 = Math.min(v2, d[k + cw + 1] + 1.414); if (j > 0) v2 = Math.min(v2, d[k + cw - 1] + 1.414); } d[k] = v2;
      }
      var mx = 1; for (k = 0; k < d.length; k++) if (st[k] && d[k] < BIG && d[k] > mx) mx = d[k];
      for (k = 0; k < d.length; k++) d[k] = clamp(d[k] / mx, 0, 1);
      carve = { c: c, w: cw, h: ch, a: a, d: d };
    }
    function formAt(x, y) {                          // 먼 곳의 불필요한 돌부터 걷히고, 이어서 얼굴 쪽에서 형태가 드러나며 윤곽이 다듬어진다
      if (P >= 1) return 1;
      var ph = clamp(Math.hypot(x - face.x, y - face.y) / face.R, 0, 1);
      if (carve) {
        var j = clamp(Math.round(x / carve.c), 0, carve.w - 1), i = clamp(Math.round(y / carve.c), 0, carve.h - 1), q = i * carve.w + j, ca = carve.a[q];
        var phIn = 0.30 + 0.70 * ph, phOut = 0.75 * (1 - carve.d[q]);
        ph = ca * phIn + (1 - ca) * phOut;
      }
      return smooth(P * (1 + cfg.emergeStagger) - cfg.emergeStagger * ph);
    }
    function birthOf(I, J) {                         // 이 격자점이 처음 나타나는 단계
      var a = Math.abs(I), b = Math.abs(J), k = 0;
      while (k < levels && a % (2 << k) === 0 && b % (2 << k) === 0) k++;
      return levels - k;
    }

    /* 최세밀 격자 좌표 (I,J), 해상도 값 rv 에서의 점. 반지름을 돌려주고(0 이면 그리지 않음) 위치는 outX/outY */
    /* 부분 정밀 영역(눈 등): 조각이 드러난 상태에서는 이 영역만 항상 한 단계 촘촘한 점으로 그린다 (cfg.detail = [{x,y,rx,ry}] — 이미지 너비 대비 비율) */
    function detailAt(x, y) {
      var D = cfg.detail, w = 0, q, e, d;
      if (!D) return 0;
      for (q = 0; q < D.length; q++) {
        e = D[q]; d = Math.hypot((x - e.x * cssW) / (e.rx * cssW), (y - e.y * cssW) / (e.ry * cssW));
        w = Math.max(w, smooth((1 - d) / 0.45));
      }
      return w;
    }
    function dotAt(I, J, rv, fo) {
      var u = J * sL, v = I * sL;
      var x0 = ox + cosA * u - sinA * v, y0 = oy + sinA * u + cosA * v;
      if (x0 < -4 || y0 < -4 || x0 > cssW + 4 || y0 > cssH + 4) return 0;
      var fl = fo != null ? fo : formAt(x0, y0);
      if (cfg.detail && levels > 0 && mode === 'interactive') { var dv = levels * detailAt(x0, y0) * fl; if (dv > rv) rv = dv; }
      var birth = birthOf(I, J), wb = 1;
      if (birth > 0) { wb = rv - (birth - 1); if (wb <= 0.003) return 0; if (wb > 1) wb = 1; }
      var tone = toneAt(rv, x0, y0, fl);
      if (tone <= 0.004) return 0;
      var sc = s0 * Math.pow(2, -rv), seed = cfg.seed * 4;
      // Point Cloud 감각: 어두운 곳은 질서 있게, 밝은 곳은 흩어지게
      var jam = cfg.jitter * sc * (cfg.jitterMin + (1 - cfg.jitterMin) * (1 - tone));
      outX = x0 + (hash(I, J, seed) - 0.5) * 2 * jam;
      outY = y0 + (hash(I, J, seed + 1) - 0.5) * 2 * jam;
      if (tone < cfg.dropoutBelow && hash(I, J, seed + 2) < (1 - tone / cfg.dropoutBelow) * cfg.dropout) return 0;
      var rad = sc * cfg.maxDotRadius * Math.sqrt(tone * wb) * (1 + cfg.radiusVariance * (hash(I, J, seed + 3) - 0.5) * 2);
      return rad < cfg.minDotRadius ? 0 : rad;
    }

    function buildBase() {                           // 기본(성긴) 상태의 점 목록: 한 번만 계산
      var f = 1 << levels, cap = 0, i, j;
      var us = [], vs = [], corners = [[0, 0], [cssW, 0], [0, cssH], [cssW, cssH]];
      for (i = 0; i < 4; i++) {
        var dx = corners[i][0] - ox, dy = corners[i][1] - oy;
        us.push(cosA * dx + sinA * dy); vs.push(-sinA * dx + cosA * dy);
      }
      var J0 = Math.floor(Math.min.apply(null, us) / sL / f) * f - f, J1 = Math.ceil(Math.max.apply(null, us) / sL / f) * f + f;
      var I0 = Math.floor(Math.min.apply(null, vs) / sL / f) * f - f, I1 = Math.ceil(Math.max.apply(null, vs) / sL / f) * f + f;
      bnd = { J0: J0, J1: J1, I0: I0, I1: I1 };
      var est = ((J1 - J0) / f + 1) * ((I1 - I0) / f + 1) * (cfg.detail && levels > 0 ? f * f : 1);
      base.x = new Float32Array(est); base.y = new Float32Array(est); base.r = new Float32Array(est);
      
      var stepB = cfg.detail && levels > 0 ? 1 : f;     // 정밀 영역이 있으면 촘촘한 격자점도 후보
      for (i = I0; i <= I1; i += stepB) for (j = J0; j <= J1; j += stepB) {
        var rad = dotAt(i, j, 0, 1);               // 완성 상태의 기본 점 (캐시)
        if (!rad) continue;
        base.x[cap] = outX; base.y[cap] = outY; base.r[cap] = rad;
        cap++;
      }
      base.n = cap;
    }

    /* 얼굴 중심(마스크 무게중심) — 형태가 먼저 드러나기 시작하는 곳 */
    function buildFace(dataM) {
      var sx = 0, sy = 0, cnt = 0, x, y, step = 4;
      if (dataM) for (y = 0; y < sh; y += step) for (x = 0; x < sw; x += step) if (dataM[(y * sw + x) * 4] > 127) { sx += x; sy += y; cnt++; }
      face.x = cnt ? sx / cnt / ss : cssW * 0.6; face.y = cnt ? sy / cnt / ss : cssH * 0.3;
      face.R = Math.hypot(Math.max(face.x, cssW - face.x), Math.max(face.y, cssH - face.y)) * 0.9;
    }

    /* ── 렌더링 ────────────────────────────────────────── */
    function draw() {
      if (!base.n) return;
      var t0 = performance.now();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);            // 배경은 투명
      ctx.fillStyle = cfg.dotColor;
      ctx.beginPath();
      var count = 0, n, rad;
      var hold = cfg.resHold * smooth(clamp((P - 0.05) / 0.75, 0, 1));          // 형태가 드러나는 동안 해상도가 함께 오르고, 시선이 머무는 동안 계속 유지 (시선이 떠나 형태가 돌로 돌아갈 때만 내려감)
      var rvT = mode === 'interactive' ? levels * Math.max(resV, hold, P > 0 && P < 1 ? cfg.emergeBoost * Math.sin(Math.PI * P) : 0) : 0;
      if (P >= 1 && rvT < 0.003) {                 // 완성 + 기본 해상도: 캐시된 점
        for (n = 0; n < base.n; n++) {
          rad = base.r[n];
          ctx.moveTo(base.x[n] + rad, base.y[n]); ctx.arc(base.x[n], base.y[n], rad, 0, TAU); count++;
        }
      } else {
        for (var I = bnd.I0; I <= bnd.I1; I++) for (var J = bnd.J0; J <= bnd.J1; J++) {
          rad = dotAt(I, J, rvT);
          if (!rad) continue;
          ctx.moveTo(outX + rad, outY); ctx.arc(outX, outY, rad, 0, TAU); count++;
        }
      }
      ctx.fill();
      stats.drawMs = performance.now() - t0; stats.dots = count; stats.frames++;
    }

    /* ── 형태(form) 상태: 돌덩이 ↔ 조각. 관찰자의 시선(마우스 올림·키보드 포커스·모바일 스크롤 위치)이 닿는 동안만 드러난다 ── */
    function focusEl() { return el.closest('[data-sculpture-link]') || el; }
    function initState() {
      if (inited) { updateHint(); return; }
      inited = true;
      if (cfg.demo) { pr = P = cfg.demo.form != null ? cfg.demo.form : 1; resV = cfg.demo.res || 0; return; }
      if (mode !== 'interactive') { pr = P = 1; return; }       // 모션 감소 등 정적 모드: 완성된 조각을 즉시 표시
      pr = P = 0; tgt = 0;
      updateHint();
      if (scrollMode) { updateScrollTarget(); if (tgt > 0) kick(); }          // 처음엔 돌에서 시작해 부드럽게 따라간다
    }
    function updateHint() {
      var txt = mode === 'interactive' && !cfg.demo ? (scrollMode ? cfg.hintTouch : cfg.hint) : '';
      if (txt && !hintEl) {
        hintEl = document.createElement('p'); hintEl.className = 'caption sculpture-hint'; hintEl.setAttribute('aria-hidden', 'true'); el.appendChild(hintEl);
      }
      if (hintEl) { hintEl.textContent = txt; hintEl.style.display = txt ? '' : 'none'; }
    }
    function updateScrollTarget() {                  // 화면 중앙에 가까울수록 1 (중앙 부근은 완전히 드러난 채 유지)
      var r = canvas.getBoundingClientRect(), vh = global.innerHeight || 1;
      var d = Math.abs((r.top + r.bottom) / 2 - vh / 2), t = 1 - d / (cfg.scrollRange * vh);
      tgt = smooth(t / cfg.scrollPlateau);
    }
    function kick() {
      if (raf || destroyed || mode !== 'interactive' || cfg.demo) return;
      lastT = performance.now();
      raf = requestAnimationFrame(tick);
    }
    function tick(now) {
      raf = 0;
      if (destroyed) return;
      var dt = Math.min(now - lastT, 250) || 16; lastT = now;     // 실제 시간 기준(프레임이 느려도 전환 시간 유지)
      var prev = P, more = false;
      if (scrollMode) {                              // 스크롤 위치가 정한 목표로 부드럽게 따라간다 (양방향)
        pr += (tgt - pr) * (1 - Math.exp(-dt / cfg.scrollSmooth));
        if (Math.abs(tgt - pr) < 0.002) pr = tgt; else more = true;
        P = pr;
      } else {                                       // 호버: 올라가면 revealTime, 벗어나면 hideTime. 중간에 방향이 바뀌어도 그 자리에서 되돌아간다
        var want = (hov || foc) ? 1 : 0;
        if (pr < want) { pr = Math.min(want, pr + dt / cfg.revealTime); }
        else if (pr > want) { pr = Math.max(want, pr - dt / cfg.hideTime); }
        playing = pr !== want; more = playing;
        P = smooth(pr);
      }
      if (P !== prev) draw();
      if (more) raf = requestAnimationFrame(tick);
    }

    /* 마우스는 호버, 터치·펜은 무시 (스크롤을 방해하지 않는다) */
    function onMove(ev) {
      if (mode !== 'interactive' || cfg.demo || scrollMode || ev.pointerType !== 'mouse') return;
      var r = canvas.getBoundingClientRect(), m = cfg.approachMargin;
      var inside = ev.clientX >= r.left - m && ev.clientX <= r.right + m && ev.clientY >= r.top - m && ev.clientY <= r.bottom + m;
      if (inside !== hov) { hov = inside; kick(); }
    }
    function onLeave() { if (hov) { hov = false; kick(); } }
    function onFocusIn(ev) { if (mode !== 'interactive' || cfg.demo || scrollMode) return; if (ev.target.matches && ev.target.matches(':focus-visible')) { foc = true; kick(); } }
    function onFocusOut() { if (foc) { foc = false; kick(); } }
    function onScroll() { if (mode !== 'interactive' || cfg.demo || !scrollMode) return; updateScrollTarget(); kick(); }

    /* ── 리스너 ────────────────────────────────────────── */
    var ro = null, lastW = 0;
    if (global.ResizeObserver) {
      ro = new ResizeObserver(function () {
        var w = el.clientWidth;
        if (w && w !== lastW) { lastW = w; build(); }
      });
      ro.observe(el);
    }
    function rebuild() { inited = inited; build(); }
    function listen(mq) { mq.addEventListener ? mq.addEventListener('change', rebuild) : mq.addListener(rebuild); }
    function unlisten(mq) { mq.removeEventListener ? mq.removeEventListener('change', rebuild) : mq.removeListener(rebuild); }
    listen(mqHover); listen(mqMotion);
    global.addEventListener('pointermove', onMove, { passive: true });
    global.addEventListener('blur', onLeave);
    global.addEventListener('scroll', onScroll, { passive: true });
    global.addEventListener('resize', onScroll, { passive: true });
    var fEl = focusEl();
    fEl.addEventListener('focusin', onFocusIn); fEl.addEventListener('focusout', onFocusOut);
    document.documentElement.addEventListener('mouseleave', onLeave);

    load();

    var api = {
      destroy: function () {
        destroyed = true;
        if (raf) cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        unlisten(mqHover); unlisten(mqMotion);
        global.removeEventListener('pointermove', onMove);
        global.removeEventListener('scroll', onScroll); global.removeEventListener('resize', onScroll);
        fEl.removeEventListener('focusin', onFocusIn); fEl.removeEventListener('focusout', onFocusOut);
        if (hintEl) hintEl.remove();
        global.removeEventListener('blur', onLeave);
        document.documentElement.removeEventListener('mouseleave', onLeave);
        canvas.remove();
        if (fallbackImg) fallbackImg.remove();
        if (caption) caption.remove();
        delete el.dataset.mode;
        el.style.aspectRatio = ''; el.style.removeProperty('--ar');
      },
      getState: function () {
        return { mode: mode, levels: levels, form: P, res: resV, playing: playing, input: scrollMode ? 'scroll' : 'hover', scrollTarget: tgt, spacing: [s0, sL],
                 dots: stats.dots, baseDots: base.n, drawMs: stats.drawMs, frames: stats.frames, running: !!raf };
      }
    };
    el.__sculpture = api;
    return api;
  }

  global.SculptureDots = { mount: mount, defaults: DEFAULTS };
})(window);
