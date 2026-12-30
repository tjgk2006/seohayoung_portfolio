/* Home Hero — C안 Bloom (window.HeroBloom).
 * 프로젝트 데이터는 window.PORTFOLIO.works 를 그대로 쓴다. 공개(draft:false)이고 `hero` 설정이 있는 작업만 점으로 놓인다.
 *   hero:{}                          → 자리는 아래 SLOTS 에서 순서대로 자동 배정
 *   hero:{x,y,mx,my,cmx,cmy,...}     → 위치 직접 지정 (x,y = 스테이지 대비 %, m* = 모바일 ≤700px)
 *   hero:{show:false}                → 숨김
 *   cover:'파일명', coverRatio:'16/9' → 썸네일(assetBase 기준). 없으면 텍스트형(제목·카테고리·한 줄 설명)으로 피어남
 *   heroDesc:'한 줄 설명'             → 텍스트형의 설명(없으면 summary 첫 문장)
 */
(function () {
  'use strict';
  var TAU = Math.PI * 2, KEY = 'seohayoung-intro-seen';
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touchMode = matchMedia('(hover: none)').matches;
  var isMobile = function () { return matchMedia('(max-width:700px)').matches; };
  if (touchMode) document.documentElement.classList.add('hc-touch');
  function hash(i, j, s) { var h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* 자동 배치 자리 (조각을 가운데 두고 비대칭으로 흩어 놓은 7곳) */
  var SLOTS = [
    { x: 17, y: 22, mx: 27, my: 6, cmy: 12 }, { x: 84, y: 15, mx: 79, my: 10, cmx: 78, cmy: 17 }, { x: 79, y: 40, mx: 86, my: 36 },
    { x: 89, y: 66, mx: 88, my: 61 }, { x: 11, y: 57, mx: 13, my: 38 }, { x: 27, y: 85, mx: 17, my: 90 }, { x: 71, y: 88, mx: 81, my: 87 }
  ];
  function ratio(r) { var m = /^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*$/.exec(r || ''); return m ? (+m[1]) / (+m[2]) : 4 / 3; }
  function clip(s, n) { s = String(s || '').trim(); var d = s.search(/[.。!?]\s|[.。!?]$/); if (d > 8 && d < n) return s.slice(0, d + 1); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }
  function projects(works) {
    var slot = 0, out = [];
    (works || []).forEach(function (w) {
      if (!w || w.draft || !w.hero || w.hero.show === false) return;
      var h = w.hero === true ? {} : w.hero, pos = h.x != null && h.y != null ? h : Object.assign({}, SLOTS[slot++ % SLOTS.length], h);
      var img = w.cover ? (/^(https?:)?\/\//.test(w.cover) ? w.cover : (w.assetBase || '') + w.cover) : '';
      out.push({ id: w.slug, title: w.title, cat: w.category, year: w.year, img: img, ar: ratio(w.coverRatio), desc: w.heroDesc || clip(w.summary, 70),
        href: '#/works/' + encodeURIComponent(w.slug), x: pos.x, y: pos.y, mx: pos.mx != null ? pos.mx : pos.x, my: pos.my != null ? pos.my : pos.y, cmx: pos.cmx, cmy: pos.cmy });
    });
    return out;
  }

  /* 점의 번짐(Layer blur 의 도트 번역): 점 뒤에 도트가 중심에서 바깥으로 성기게 번진다. 점마다 반경·밀도·타원 정도·방향이 달라 모두 똑같지 않다. */
  function drawShadow(cv, seed, k) {
    k = k || 0;
    var W = 80, H = 80, dd = [];
    var R = 5.6 + 3.6 * hash(seed, 11, 1), Rk = R * (1 + 1.9 * k), dens = 0.7 + 0.6 * hash(seed, 12, 2), el = 1 + 0.55 * hash(seed, 13, 3), rot = hash(seed, 14, 4) * Math.PI,
        ox = (hash(seed, 15, 5) - 0.5) * 2.2, oy = (hash(seed, 16, 6) - 0.5) * 2.2, dsz = 0.8 + 0.5 * hash(seed, 17, 7), sp = 2.2;
    var ang = (14 + 20 * hash(seed, 18, 8)) * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang), cr = Math.cos(rot), sr = Math.sin(rot);
    for (var j = -19; j <= 19; j++) for (var i = -19; i <= 19; i++) {
      var gx = i * sp, gy = j * sp, px = gx * ca - gy * sa, py = gx * sa + gy * ca;
      px += (hash(i, j, seed) - 0.5) * 0.9; py += (hash(i, j, seed + 9) - 0.5) * 0.9;
      var qx = px * cr + py * sr, qy = -px * sr + py * cr, d = Math.sqrt(qx * qx / (el * el) + qy * qy);    // 방향 rot 으로 길쭉한 번짐
      if (d > Rk) continue;
      var h = hash(i, j, seed + 3), r;
      if (d <= R) { var t = 1 - d / R; if (h > (0.1 + t * 1.25) * dens) continue; r = (0.46 + 0.1 * Math.sqrt(t) * (0.85 + 0.3 * hash(i, j, seed + 5))) * dsz; }
      else { if (h > 0.75 * dens * k * (1 - (d - R) / (Rk - R))) continue; r = 0.46 * dsz; }   // 호버: 바깥으로 도트가 더 퍼짐 (도트 크기는 그대로)
      var cx = W / 2 + ox + px, cy = H / 2 + oy + py;   // 벡터(SVG)로 그려서 메인 점과 같은 해상도로 선명하게
      dd.push('M' + (cx - r).toFixed(2) + ' ' + cy.toFixed(2) + 'a' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 1 0 ' + (2 * r).toFixed(2) + ' 0a' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 1 0 ' + (-2 * r).toFixed(2) + ' 0');
    }
    cv.firstChild.setAttribute('d', dd.join(''));
  }
  function reShadow(it) {
    var k = Math.round((parseFloat(it.el.style.getPropertyValue('--k')) || 0) * 20) / 20;
    if (k !== it.shk) { it.shk = k; drawShadow(it.cv, it.seed, k); }
  }

  function mount(root, works) {
    var P = projects(works), stage = root, itemsEl = root.querySelector('.hc-items'), sculpt = root.querySelector('[data-sculpture]');
    var cItems = [], openC = null, closeTimer = 0, introTimer = 0, dead = false, offs = [], driftRaf = 0, HIT = 30, NEAR = 112;
    function on(t, ev, fn, o) { t.addEventListener(ev, fn, o); offs.push(function () { t.removeEventListener(ev, fn, o); }); }
    function setPos(el, p) { el.style.cssText += ';--x:' + p.x + ';--y:' + p.y + ';--mx:' + (p.cmx != null ? p.cmx : p.mx) + ';--my:' + (p.cmy != null ? p.cmy : p.my) + ';--ar:' + p.ar; }
    function dotCenter(it) { var mo = isMobile(), p = it.p; return { x: (mo ? (p.cmx != null ? p.cmx : p.mx) : p.x) / 100 * stage.clientWidth, y: (mo ? (p.cmy != null ? p.cmy : p.my) : p.y) / 100 * stage.clientHeight }; }

    /* 이미지(또는 텍스트 블록)의 중심 = 점의 중심. 화면 밖으로 잘릴 때만 위치를 옮기고 transform-origin 은 점에 유지한다. */
    function placeBloom(it) {
      var sw = stage.clientWidth, sh = stage.clientHeight, mo = isMobile(), p = it.p, c = dotCenter(it), M = 22;
      var w = p.img ? Math.min(mo ? 46 : 25, (mo ? 36 : 20) * p.ar) / 100 * sw : (mo ? 0.56 : 0.22) * sw;
      it.bloom.style.setProperty('--bw', Math.round(w) + 'px');
      var H = it.bloom.offsetHeight, ih = p.img ? w / p.ar : H;
      var x0 = clamp(c.x - w / 2, M, Math.max(M, sw - M - w)), y0 = clamp(c.y - ih / 2, M, Math.max(M, sh - M - H));
      it.bloom.style.setProperty('--bl', (x0 - c.x) + 'px'); it.bloom.style.setProperty('--bt', (y0 - c.y) + 'px');
      it.bloom.style.setProperty('--ox', (c.x - x0) + 'px'); it.bloom.style.setProperty('--oy', (c.y - y0) + 'px');
    }
    function setOpen(it, v) {
      clearTimeout(closeTimer);
      if (v) { if (openC && openC !== it) openC.el.classList.remove('open'); placeBloom(it); it.el.classList.add('open'); openC = it; cItems.forEach(function (o) { o.el.style.setProperty('--k', 0); reShadow(o); }); }
      else { it.el.classList.remove('open'); if (openC === it) openC = null; }
    }
    function inside(r, x, y, pad) { return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; }
    function handleMove(x, y) {
      if (openC && openC.el.classList.contains('open')) { var br = openC.bloom.getBoundingClientRect(); if (inside(br, x, y, 8)) { clearTimeout(closeTimer); return; } }
      var sr = stage.getBoundingClientRect(), best = null, bd = 1e9;
      cItems.forEach(function (it) { var c = dotCenter(it), d = Math.hypot(sr.left + c.x - x, sr.top + c.y - y); if (d < bd) { bd = d; best = it; } });
      cItems.forEach(function (it) { it.el.style.setProperty('--k', it === best && !openC ? smooth(1 - (bd - HIT) / (NEAR - HIT)) : 0); reShadow(it); });   // 가장 가까운 점만 반응
      if (best && bd <= HIT) { if (openC !== best) setOpen(best, true); }
      else if (openC) { clearTimeout(closeTimer); var o = openC; closeTimer = setTimeout(function () { if (!o.el.contains(document.activeElement) || !document.activeElement.matches(':focus-visible')) setOpen(o, false); }, 140); }
    }

    /* Drift: 점의 '기준 위치'는 그대로 두고 표시 위치만 ±몇 px 흔든다. 가까워지거나 열릴 때는 진폭을 0으로 줄여 Bloom 이 기준 중심에서 시작한다. */
    function driftStart() {
      if (reduce) return;
      cItems.forEach(function (it, i) { it.d = { amp: 0, p1: i * 1.7 + 0.3, p2: i * 2.9 + 1.1, p3: i * 0.8 + 2.2, p4: i * 3.3 + 0.7, w1: 0.55 + (i % 3) * 0.11, w2: 0.37 + (i % 4) * 0.07, w3: 0.43 + (i % 2) * 0.09, w4: 0.31 + (i % 3) * 0.06, bw: 0.55 + (i % 5) * 0.17 }; });
      var last = performance.now(), t0 = last;
      (function f(now) {
        if (dead) return;
        var dt = Math.min(0.064, (now - last) / 1000); last = now; var t = (now - t0) / 1000, A = isMobile() ? 4.5 : 6.5;
        cItems.forEach(function (it) {
          var d = it.d, calm = it.el.classList.contains('open') || +it.el.style.getPropertyValue('--k') > 0.04;
          d.amp += ((calm ? 0 : 1) - d.amp) * Math.min(1, dt * (calm ? 6 : 1.6));
          var x = (Math.sin(t * d.w1 + d.p1) * 0.65 + Math.sin(t * d.w2 + d.p2) * 0.35) * A * d.amp, y = (Math.sin(t * d.w3 + d.p3) * 0.65 + Math.sin(t * d.w4 + d.p4) * 0.35) * A * d.amp;
          it.el.style.setProperty('--fx', x.toFixed(2) + 'px'); it.el.style.setProperty('--fy', y.toFixed(2) + 'px');
          it.el.style.setProperty('--sx', (x * 0.94).toFixed(2) + 'px'); it.el.style.setProperty('--sy', (1 + y * 0.94).toFixed(2) + 'px'); it.el.style.setProperty('--ss', (1 + 0.07 * Math.sin(t * d.bw + d.p1)).toFixed(3));
        });
        driftRaf = requestAnimationFrame(f);
      })(last);
    }

    function build() {
      itemsEl.innerHTML = ''; cItems = []; openC = null;
      P.forEach(function (p) {
        var el = document.createElement('div'); el.className = 'pj pj-c' + (p.img ? '' : ' txt'); setPos(el, p);
        var label = esc(p.title) + ' — ' + esc(p.cat) + ', ' + esc(p.year);
        var meta = '<span class="bm"><span class="t">' + esc(p.title) + '</span><span class="m">' + esc(p.cat) + ' · ' + esc(p.year) + '</span>' + (p.img || !p.desc ? '' : '<span class="d">' + esc(p.desc) + '</span>') + '<span class="go">상세 보기 →</span></span>';
        el.innerHTML = '<svg class="shadow" viewBox="0 0 80 80" width="80" height="80" aria-hidden="true"><path fill="#252525"/></svg><a class="dot" href="' + esc(p.href) + '" aria-label="' + label + '"></a>' +
          '<div class="bloom"><a class="bloom-link" href="' + esc(p.href) + '" tabindex="-1">' + (p.img ? '<span class="pic"><img src="' + esc(p.img) + '" alt="" decoding="async"></span>' : '') + meta + '</a></div>';
        itemsEl.appendChild(el);
        var it = { el: el, p: p, bloom: el.querySelector('.bloom'), cv: el.querySelector('.shadow'), seed: cItems.length + 1, shk: 0 }; cItems.push(it); drawShadow(it.cv, it.seed, 0);
        var dot = el.querySelector('.dot'), bl = el.querySelector('.bloom-link');
        on(el, 'focusin', function (ev) { if (ev.target.matches(':focus-visible')) { setOpen(it, true); bl.tabIndex = 0; } });
        on(el, 'focusout', function (ev) { if (!el.contains(ev.relatedTarget)) { setOpen(it, false); bl.tabIndex = -1; } });
        on(dot, 'click', function (ev) { if (touchMode) { ev.preventDefault(); ev.stopImmediatePropagation(); setOpen(it, !el.classList.contains('open')); } }, true);   // 터치: 첫 탭은 미리보기, 두 번째 탭(상세 보기 →)에서 이동
        on(bl, 'click', function (ev) { if (touchMode && !el.classList.contains('open')) ev.preventDefault(); });
      });
      driftStart();
    }

    on(stage, 'pointermove', function (ev) { if (ev.pointerType === 'touch') return; handleMove(ev.clientX, ev.clientY); });
    on(stage, 'pointerleave', function (ev) { if (ev.pointerType === 'touch') return; cItems.forEach(function (it) { it.el.style.setProperty('--k', 0); reShadow(it); }); if (openC) { var o = openC; clearTimeout(closeTimer); closeTimer = setTimeout(function () { setOpen(o, false); }, 140); } });
    on(document, 'pointerdown', function (ev) { if (touchMode && openC && !openC.el.contains(ev.target)) setOpen(openC, false); });
    on(document, 'keydown', function (ev) { if (ev.key === 'Escape' && openC) setOpen(openC, false); });

    /* 안내 문구 */
    if (sculpt) { var hh = document.createElement('p'); hh.className = 'caption sculpture-hint hc-hint'; hh.setAttribute('aria-hidden', 'true'); hh.textContent = touchMode ? 'Tap a dot to discover.' : 'Explore the dots.'; sculpt.appendChild(hh); }

    /* 진입 연출: 첫 방문(세션당 1회)에만 문구(≈3.0s) → 조각·점. 상세에서 돌아오면 생략. */
    var INTRO_COPY_MS = 2100;
    function assets() {
      var imgs = P.filter(function (p) { return p.img; }).map(function (p) { return new Promise(function (ok) { var im = new Image(); im.onload = im.onerror = ok; im.src = p.img; }); });
      var fonts = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1500); })]) : null;
      var sc = new Promise(function (ok) { var n = 0; (function chk() { var a = sculpt && sculpt.__sculpture, m = a && a.getState().mode; if (dead || (m && m !== 'loading') || n++ > 80) ok(); else setTimeout(chk, 50); })(); });
      return Promise.race([Promise.all(imgs.concat([fonts, sc])), new Promise(function (r) { setTimeout(r, 4000); })]);
    }
    var seen = false; try { seen = !!sessionStorage.getItem(KEY); } catch (e) { }
    if (seen || reduce) { build(); stage.dataset.nt = '1'; stage.dataset.phase = 'in'; }
    else {
      try { sessionStorage.setItem(KEY, '1'); } catch (e) { }
      stage.dataset.phase = 'copy';
      Promise.all([assets(), new Promise(function (r) { introTimer = setTimeout(r, INTRO_COPY_MS); })]).then(function () { if (dead) return; build(); stage.dataset.phase = 'in'; });
    }

    return { destroy: function () { dead = true; clearTimeout(closeTimer); clearTimeout(introTimer); if (driftRaf) cancelAnimationFrame(driftRaf); offs.forEach(function (f) { f(); }); offs = []; } };
  }
  window.HeroBloom = { mount: mount };
})();
