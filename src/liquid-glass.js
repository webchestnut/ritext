/* ==========================================================================
   ritext — Liquid Glass: деликатные эффекты взаимодействия
   Аккуратные стеклянные подсказки вместо системных title.
   (Свет под курсором убран ради скорости.) Слушатели passive, ничего тяжёлого.
   ========================================================================== */
(function () {
  'use strict';

  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;

  /* ---------- Стеклянные подсказки ---------- */
  if (finePointer) {
    var tip = document.createElement('div');
    tip.className = 'lg-tooltip';
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);

    var target = null, timer = 0, lastShown = 0;

    function textOf(el) {
      var t = el.getAttribute('title');
      if (t) {
        // системную подсказку отключаем, но имя для скринридеров сохраняем
        if (!el.getAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', t);
        el.setAttribute('data-tip', t);
        el.removeAttribute('title');
      }
      return el.getAttribute('data-tip') || '';
    }
    function hide() {
      clearTimeout(timer);
      tip.classList.remove('is-on');
      target = null;
    }
    function show(el) {
      var text = textOf(el);
      if (!text || !document.body.contains(el)) return;
      tip.textContent = text;
      var r = el.getBoundingClientRect();
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var x = Math.round(Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)));
      var below = r.top - h - 10 < 8;
      var y = Math.round(below ? r.bottom + 10 : r.top - h - 10);
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
      tip.classList.toggle('is-below', below);
      tip.classList.add('is-on');
      lastShown = Date.now();
    }
    document.addEventListener('pointerover', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var el = e.target && e.target.closest ? e.target.closest('[title], [data-tip]') : null;
      if (el === target) return;
      hide();
      if (!el) return;
      target = el;
      textOf(el); // сразу убираем title, чтобы не мигала системная подсказка
      // если подсказка только что была — следующая появляется почти сразу
      var delay = Date.now() - lastShown < 700 ? 80 : 520;
      timer = setTimeout(function () { if (target === el) show(el); }, delay);
    }, true);
    document.addEventListener('pointerout', function (e) {
      if (target && !target.contains(e.relatedTarget)) hide();
    }, true);
    ['pointerdown', 'keydown', 'wheel', 'scroll', 'blur'].forEach(function (ev) {
      window.addEventListener(ev, hide, { passive: true, capture: true });
    });
  }

  /* ---------- Блик под указателем: один элемент на всю страницу ---------- */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var GLARE_SEL = '.btn, .fmt-btn, .letter-key, .season-card, .tone-swatch, .emoji-item, .emoji-tab, .style-fit-btn, .dropdown-menu li';
  var glare = document.createElement('div');
  glare.className = 'lg-glare';
  glare.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glare);

  var gTarget = null, gRect = null, gFrame = 0, gx = 0, gy = 0;

  function glareOff() {
    glare.classList.remove('is-on', 'is-press');
    gTarget = null;
  }
  function placeGlare(el) {
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) { glareOff(); return; }
    gRect = r;
    glare.style.width = r.width + 'px';
    glare.style.height = r.height + 'px';
    glare.style.transform = 'translate3d(' + r.left + 'px,' + r.top + 'px,0)';
    glare.style.borderRadius = getComputedStyle(el).borderRadius;
  }
  function moveGlare() {
    gFrame = 0;
    if (!gTarget || !gRect) return;
    glare.style.setProperty('--gx', (gx - gRect.left) + 'px');
    glare.style.setProperty('--gy', (gy - gRect.top) + 'px');
  }
  document.addEventListener('pointerover', function (e) {
    if (reduceMotion && reduceMotion.matches) return;
    var el = e.target && e.target.closest ? e.target.closest(GLARE_SEL) : null;
    if (!el || el === gTarget || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    gTarget = el;
    placeGlare(el);
    gx = e.clientX; gy = e.clientY;
    moveGlare();
    glare.classList.add('is-on');
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!gTarget) return;
    gx = e.clientX; gy = e.clientY;
    if (!gFrame) gFrame = requestAnimationFrame(moveGlare);
  }, { passive: true, capture: true });
  document.addEventListener('pointerout', function (e) {
    if (gTarget && !gTarget.contains(e.relatedTarget)) glareOff();
  }, true);
  document.addEventListener('pointerdown', function () {
    if (gTarget) { placeGlare(gTarget); glare.classList.add('is-press'); }
  }, true);
  ['pointerup', 'pointercancel'].forEach(function (ev) {
    document.addEventListener(ev, function () { glare.classList.remove('is-press'); }, true);
  });
  ['scroll', 'wheel', 'blur', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, glareOff, { passive: true, capture: true });
  });
  document.addEventListener('visibilitychange', glareOff);

  /* ---------- Панели раскрываются из точки нажатой кнопки ---------- */
  var ORIGINS = [
    ['langMenu', ['langBtn']],
    ['fontMenu', ['fmtFontBtn']],
    ['siteLangMenu', ['quickLangBtn', 'siteLangBtn']],
    ['tonePopover', ['quickToneBtn', 'toneBtn']],
    ['stylePopover', ['quickStyleBtn', 'styleBtn']],
    ['emojiPopover', ['fmtEmojiBtn']],
    ['infoPopover', ['infoBtn']]
  ];
  function visible(el) { return el && el.offsetParent !== null; }
  function setOrigin(pop, triggerIds) {
    var trigger = null;
    for (var i = 0; i < triggerIds.length; i++) {
      var cand = document.getElementById(triggerIds[i]);
      if (visible(cand)) { trigger = cand; break; }
    }
    if (!trigger) return;
    var pr = pop.getBoundingClientRect(), tr = trigger.getBoundingClientRect();
    if (!pr.width) return;
    var ox = Math.max(-40, Math.min(pr.width + 40, tr.left + tr.width / 2 - pr.left));
    var oy = tr.bottom <= pr.top + 4 ? Math.max(-40, tr.bottom - pr.top - tr.height / 2)
           : tr.top >= pr.bottom - 4 ? Math.min(pr.height + 40, tr.top - pr.top + tr.height / 2)
           : pr.height / 2;
    pop.style.transformOrigin = Math.round(ox) + 'px ' + Math.round(oy) + 'px';
  }
  ORIGINS.forEach(function (pair) {
    var pop = document.getElementById(pair[0]);
    if (!pop) return;
    new MutationObserver(function () {
      var open = pop.classList.contains('open') || (pop.hasAttribute('hidden') === false && pop.id === 'stylePopover');
      if (open) setOrigin(pop, pair[1]);
    }).observe(pop, { attributes: true, attributeFilter: ['class', 'hidden'] });
  });
})();
