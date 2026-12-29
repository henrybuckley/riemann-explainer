// The page: an overview and sixteen steps, each a run of text with its live figures placed below
// the text that introduces them, and side journeys off the main path.
(function () {
  'use strict';

  const Zt = globalThis.Zeta;
  const P = globalThis.Primes;
  const E = globalThis.Explicit;
  const G = globalThis.Plot;
  const ZEROS = globalThis.ZEROS;
  const $ = (id) => document.getElementById(id);
  const all = (selector) => Array.from(document.querySelectorAll(selector));

  const css = getComputedStyle(document.documentElement);
  const INK = Object.fromEntries(['ground', 'panel', 'line', 'edge', 'text', 'muted', 'accent', 'exact', 'j', 'smooth', 'approx', 'wave', 'xlog']
    .map((name) => [name, css.getPropertyValue(`--${name}`).trim()]));

  const STEPS = 16;
  // What each step is, for drawing, notes and keys.
  const STEP_IDS = ['overview', 'primes', 'counting', 'euler', 'complex', 'around', 'loop', 'mirror', 'plane', 'staircase', 'back', 'logzeta', 'pole', 'explicit', 'jfun', 'zeros', 'gaps'];
  const stepId = () => STEP_IDS[state.step];
  const primes = P.createPrimes(10000);
  const fmt = (v, digits = 3) => (Number.isFinite(v) ? v.toFixed(digits) : '—');
  const signed = (v, digits = 3) => (v < 0 ? '−' + fmt(-v, digits) : '+' + fmt(v, digits));
  const minus = (s) => String(s).replace(/^-/, '−');
  const checkedValue = (name) => document.querySelector(`input[name=${name}]:checked`).value;
  const radios = (name, fn) => all(`input[name=${name}]`).forEach((el) => el.addEventListener('change', fn));

  const state = {
    step: 0,
    zeros0: 20,
    sieve: 0, euclid: new Set([2, 3, 5, 7, 11, 13]),
    range1: 100, s1: 2, showLi1: true, showXlog1: false,
    region2: 'wide', paint2: 'phase', height2: 0, sigma2: 0.5, marks2: true, hardy2: false,
    range3: 100, terms3: 1, pick3: 100,
    range4: 100, zeros4: 10, pick4: null,
    range5: 100, zeros5: 10, smooth5: true, li5: false, playing: false,
    pick5: null, lower5: 'wave', // the pair of zeros whose wave is shown (null: the newest), and what the lower graph shows
    gapsN: 1000,
    hover: null, // { id, px, py } in CSS pixels
    journey: null, // { id, stop } while on a side journey
  };

  let dirty = true;
  const redraw = () => { dirty = true; };

  // ------------------------------------------------------------ steps
  // Where the bar of steps is too narrow for all of them it scrolls sideways: put
  // the current step as near the middle as it will go.
  function centreStep() {
    const bar = $('steps'), here = bar.querySelector('[aria-current]');
    if (!here) return;
    const at = here.getBoundingClientRect(), box = bar.getBoundingClientRect();
    bar.scrollLeft += (at.left + at.right) / 2 - (box.left + box.right) / 2;
  }
  // Mark step n as the current one. It lights up where it is; then the bar slides to
  // bring it to the middle, while its name opens out and the last one's closes.
  const BAR_HOLD = 200, BAR_SLIDE = 450; // milliseconds
  let barFrame = 0;
  const barNames = () => all('#steps button span');
  function settleBar() {
    cancelAnimationFrame(barFrame);
    barFrame = 0;
    barNames().forEach((el) => { el.style.cssText = ''; });
  }
  function markStep(n) {
    const bar = $('steps'), names = barNames();
    const width = (el) => el.getBoundingClientRect().width; // 0 while a name is hidden
    const moving = bar.querySelector('[aria-current]') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Where things are now, which may be part of the way through an earlier slide.
    const from = names.map(width), fromFull = names.map((el) => el.scrollWidth), fromScroll = bar.scrollLeft;
    settleBar();
    all('#steps button').forEach((b) => {
      if (Number(b.dataset.step) === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    centreStep();
    if (!moving) return;
    const to = names.map(width), toScroll = bar.scrollLeft;
    const changing = names.map((el, i) => i).filter((i) => Math.abs(to[i] - from[i]) > 0.5);
    if (!changing.length && Math.abs(toScroll - fromScroll) < 1) return;
    const gaps = names.map((el) => parseFloat(getComputedStyle(el.parentNode).columnGap) || 0);
    const place = (p) => {
      for (const i of changing) {
        const full = Math.max(from[i], to[i], fromFull[i]), w = from[i] + (to[i] - from[i]) * p;
        // The negative margin closes the space between number and name along with the name.
        names[i].style.cssText = `display:block;flex:none;overflow:hidden;width:${w}px;margin-left:${-gaps[i] * (1 - w / full)}px`;
      }
      bar.scrollLeft = fromScroll + (toScroll - fromScroll) * p;
    };
    let start = null;
    const step = (now) => {
      if (start == null) start = now;
      const t = Math.max(0, Math.min(1, (now - start - BAR_HOLD) / BAR_SLIDE));
      if (t >= 1) { settleBar(); centreStep(); return; }
      place(t * t * (3 - 2 * t));
      barFrame = requestAnimationFrame(step);
    };
    place(0);
    barFrame = requestAnimationFrame(step);
  }
  addEventListener('resize', () => { settleBar(); centreStep(); });
  const nameTab = (page) => { document.title = page ? `${page} – Riemann Prime Formula` : 'Riemann Prime Formula'; };
  // The step last looked at is kept in the reader's own browser, by name in case the numbers change, so that
  // the overview can offer to carry on from there. Some browsers and hosts allow no storage: then nothing is offered.
  const LAST_STEP = 'riemann-last-step';
  function rememberStep() {
    try {
      if (state.step > 0) localStorage.setItem(LAST_STEP, stepId());
      const n = STEP_IDS.indexOf(localStorage.getItem(LAST_STEP));
      $('carryOn').hidden = n < 1;
      if (n < 1) return;
      const button = $('carryOn').querySelector('.go');
      button.dataset.goto = n;
      button.textContent = `Carry on from step ${n}: ${document.querySelector(`#steps [data-step="${n}"] span`).textContent} →`;
    } catch { $('carryOn').hidden = true; }
  }
  function setStep(n, push = true) {
    n = Math.max(0, Math.min(STEPS, n));
    if (n !== state.step) setPlaying(false);
    // Only a journey off this same step counts as coming back to it.
    const from = state.step === n ? state.journey : null;
    const leftAt = scrollY;
    state.step = n;
    state.journey = null;
    state.hover = null;
    rememberStep();
    showPanels();
    markStep(n);
    $('prev').disabled = n === 0;
    $('next').disabled = n === STEPS;
    $('next').textContent = n === STEPS ? 'Next →' : `Next: ${document.querySelector(`#steps [data-step="${n + 1}"] span`).textContent} →`;
    // Each step gets its own place in the browser's history, which also remembers how far down the last one was.
    if (push && location.hash !== `#step-${n}`) {
      history.replaceState({ y: leftAt }, '');
      history.pushState(null, '', `#step-${n}`);
    }
    // After the address has changed, so that the history keeps the old name with the old step.
    nameTab(n === 0 ? '' : `${n} · ${document.querySelector(`#steps [data-step="${n}"] span`).textContent}`);
    // Coming back from a side journey, return to where it was left from;
    // otherwise start the step at the top.
    if (!from || !returnTo(`#step-${n}`, from.chain[0].id, '.note.active')) scrollTo(0, 0);
    redraw();
  }

  // ------------------------------------------------------------ side journeys
  // The card or link each journey was opened by, and how far down the window it
  // was, kept by the address of the page it is on.
  const leftFrom = new Map();
  $('notes').addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#step-"]');
    if (!link || !link.closest('.note.active, .stop.active')) return;
    const here = hashFor(state.step, state.journey ? state.journey.chain : []);
    if (link.getAttribute('href').startsWith(here + '-')) leftFrom.set(here, { link, top: link.getBoundingClientRect().top });
  });
  // Put the page back as it was when journey `id` was opened from `here`. If it was
  // not opened by a click (a shared link, or a reload), go to its card instead.
  function returnTo(here, id, section) {
    const left = leftFrom.get(here), opens = `${here}-${id}-`;
    const known = left && left.link.getAttribute('href').startsWith(opens);
    const link = known ? left.link : document.querySelector(`${section} a.detour[href^="${opens}"]`);
    if (!link) return false;
    requestAnimationFrame(() => {
      const place = () => { if (known) scrollBy(0, link.getBoundingClientRect().top - left.top); else link.scrollIntoView({ block: 'center' }); };
      place();
      requestAnimationFrame(() => requestAnimationFrame(place)); // again, once the figures above have redrawn
      link.focus({ preventScroll: true });
      link.classList.add('came-back');
      setTimeout(() => link.classList.remove('came-back'), 1800);
    });
    return true;
  }
  const JOURNEYS = globalThis.Journeys.JOURNEYS;
  // Show the panels for the current step, or for the current stop of a journey.
  function showPanels() {
    const j = state.journey, key = j && `${j.id}/${j.stop}`;
    all('.note').forEach((el) => el.classList.toggle('active', !j && Number(el.dataset.note) === state.step));
    all('.stop').forEach((el) => el.classList.toggle('active', el.dataset.stop === key));
    document.body.classList.toggle('on-journey', !!j);
    $('journeyHead').hidden = !j;
    $('journeyStops').hidden = !j;
    // The "what to watch for" note goes under the section's main figure.
    const section = j ? document.querySelector(`.stop[data-stop="${key}"]`) : document.querySelector(`.note[data-note="${state.step}"]`);
    const slot = section && (section.querySelector('.slot[data-watch]') || section.querySelector('.slot'));
    // A figure used in two places (x^ρ, in step 13 and its side journey) moves to the one on show.
    if (section) section.querySelectorAll('.slot[data-fig]').forEach((el) => {
      const fig = document.querySelector(`.view[data-stop="${el.dataset.fig}"], .view[data-fig="${el.dataset.fig}"]`);
      if (fig && fig.parentNode !== el) el.prepend(fig);
    });
    if (slot) slot.append($('watch'));
    $('watch').hidden = !slot; // a journey part may have no figure
    $('journeyPager').hidden = !j;
    $('pager').hidden = !!j;
  }
  // Journeys can nest: a stop may lead into a deeper journey and back again.
  // chain lists them from the outermost, [{ id, stop }, ...]; the last is shown.
  const hashFor = (from, chain) => `#step-${from}${chain.map((c) => `-${c.id}-${c.stop}`).join('')}`;
  const titleOf = (id) => JOURNEYS[id].title;
  function openJourney(from, chain) {
    if (!chain.length || chain.some((c) => !JOURNEYS[c.id])) return setStep(from, false);
    chain = chain.map((c) => ({ id: c.id, stop: Math.max(1, Math.min(JOURNEYS[c.id].stops.length, c.stop)) }));
    const { id, stop } = chain.at(-1), journey = JOURNEYS[id];
    setPlaying(false);
    const prev = state.journey ? state.journey.chain : null;
    // Moving between stops of the same journey keeps the page where it was.
    const same = prev && prev.length === chain.length && prev.at(-1).id === id;
    // Coming back out of a nested journey returns to its card in the stop.
    const outOf = prev && prev.length === chain.length + 1 ? prev.at(-1).id : null;
    const keep = scrollY;
    state.step = from;
    state.journey = { id, stop, chain };
    state.hover = null;
    rememberStep();
    markStep(from);
    showPanels();
    // Where "back" goes: the stop this journey was opened from, or the step.
    const parent = chain.slice(0, -1);
    const stepName = document.querySelector(`#steps [data-step="${from}"] span`).textContent;
    const backText = parent.length ? `${titleOf(parent.at(-1).id)}, part ${parent.at(-1).stop}` : `step ${from}: ${stepName}`;
    // The way back stays in view beside the parts. From a nested journey there are
    // two: to the journey it was opened from, and to the step.
    const back = (chainTo, text, title) => `<li class="back"><a href="${hashFor(from, chainTo)}" title="${title}">${text}</a></li>`;
    const backs = back(parent, `← Back to ${parent.length ? titleOf(parent.at(-1).id) : `step ${from}`}`, `Back to ${backText}`)
      + (parent.length ? back([], `Step ${from}`, `Back to step ${from}: ${stepName}`) : '');
    $('journeyTag').textContent = parent.length ? 'Side journey, within ' + titleOf(parent.at(-1).id) : 'Side journey';
    $('journeyTitle').textContent = journey.title;
    nameTab(`${journey.title}${journey.stops.length > 1 ? `, part ${stop}` : ''}`);
    $('journeyStops').innerHTML = backs + journey.stops.map((title, i) =>
      `<li><a href="${hashFor(from, [...parent, { id, stop: i + 1 }])}"${i + 1 === stop ? ' aria-current="step"' : ''} title="${title}"><b>${i + 1}</b><span>${title.replace('x^ρ', 'x<sup>ρ</sup>')}</span></a></li>`).join('');
    const last = stop === journey.stops.length;
    const backShort = parent.length ? 'Back to ' + titleOf(parent.at(-1).id) : `Back to step ${from}`;
    $('jprev').textContent = stop === 1 ? '← ' + backShort : '← Previous part';
    $('jnext').textContent = last ? backShort + ' →' : `Next: ${journey.stops[stop].replace('x^ρ', 'xᵖ')} →`;
    // A card into a deeper journey, in a journey opened from more than one place,
    // names only where it leads (data-into="eitheta-1"); its address is built here.
    all('.stop.active a.detour[data-into]').forEach((el) => el.setAttribute('href', `${hashFor(from, chain)}-${el.dataset.into}`));
    if (!outOf || !returnTo(hashFor(from, chain), outOf, '.stop.active')) scrollTo(0, same ? keep : 0);
    redraw();
  }
  function moveStop(dir) {
    const { chain } = state.journey;
    const here = chain.at(-1), n = JOURNEYS[here.id].stops.length, next = here.stop + dir;
    const target = next < 1 || next > n ? chain.slice(0, -1) : [...chain.slice(0, -1), { id: here.id, stop: next }];
    // Change the address and the page together, so that quick key presses each count.
    history.pushState(null, '', hashFor(state.step, target));
    route(false);
  }
  function leaveJourney() {
    history.pushState(null, '', hashFor(state.step, state.journey.chain.slice(0, -1)));
    route(false);
  }
  $('jprev').addEventListener('click', () => moveStop(-1));
  $('jnext').addEventListener('click', () => moveStop(1));
  // #step-3 is a main step; #step-14-mobius-2 is stop 2 of a journey that left from
  // step 14; #step-11-product-3-gamma-2 is part 2 of a journey opened from part 3
  // of another. (Letters, digits and hyphens only, so that the address survives
  // wherever the page is hosted.)
  // Parts that have moved to a journey of their own, or to another step, so that old links still work.
  const MOVED = {
    'gamma-4': { id: 'reflect', stop: 1 }, 'gamma-5': { id: 'reflect', stop: 2 },
    'geometric-4': { id: 'logseries', stop: 1 }, 'contour-4': { id: 'bend', stop: 1 },
    'pieces-4': { id: 'bend', stop: 3 },
    'contour-1': { id: 'loops', stop: 1 }, 'contour-2': { id: 'perron', stop: 1 },
    'contour-3': { id: '' }, 'product-4': { id: '' },
  };
  const IN_STEP_12 = ['contour-3', 'contour-4', 'product-4'];
  // The step each journey now leaves from, for links made when the steps had other numbers: step 11 has
  // been split in two, and later step 12.
  const STEP_NOW = {
    '11-waves': 13, '11-fourier': 13, '12-waves': 13, '12-fourier': 13, '12-pieces': 13,
    '12-mobius': 14, '13-mobius': 14, '14-waves': 15, '14-fourier': 15, '14-sizes': 16, '15-sizes': 16,
  };
  function route(push) {
    const m = /^#step-(\d+)((?:-[a-z]+-\d+)*)$/.exec(location.hash);
    if (!m) return setStep(location.hash ? state.step : 0, push); // the plain address is the overview
    // Old links to a journey that no longer exists (such as the Euler one, now in step 3) open the step.
    let from = Number(m[1]);
    const chain = [...m[2].matchAll(/-([a-z]+)-(\d+)/g)].map(([, id, stop]) => MOVED[`${id}-${stop}`] || { id, stop: Number(stop) })
      .filter((c) => globalThis.Journeys.JOURNEYS[c.id]);
    // Old links whose step has a new number.
    const first = /^-([a-z]+-\d+)/.exec(m[2]);
    if (from === 11 && first && IN_STEP_12.includes(first[1])) from = 12;
    else if (chain.length) from = STEP_NOW[`${from}-${chain[0].id}`] || from;
    if (chain.length) openJourney(from, chain);
    else setStep(from, false);
    if (location.hash !== hashFor(from, chain)) history.replaceState(null, '', hashFor(from, state.journey ? state.journey.chain : []));
  }
  all('#steps button').forEach((b) => b.addEventListener('click', () => setStep(Number(b.dataset.step))));
  $('prev').addEventListener('click', () => setStep(state.step - 1));
  $('next').addEventListener('click', () => setStep(state.step + 1));
  addEventListener('hashchange', () => {
    const fromJourney = !!state.journey, y = history.state && history.state.y;
    route(false);
    if (y && !fromJourney && !state.journey) requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y)));
  });

  // ------------------------------------------------------------ shared drawing
  const BOX = (w, h, left = 46, bottom = 24) => ({ left, top: 10, right: w - 12, bottom: h - bottom });

  // Pointer tracking for read-outs. Each canvas keeps the mapping it was last drawn with.
  const maps = {};
  function track(id, onPick) {
    const el = $(id);
    const at = (e) => {
      const r = el.getBoundingClientRect();
      return { id, px: e.clientX - r.left, py: e.clientY - r.top };
    };
    el.addEventListener('pointermove', (e) => { state.hover = at(e); redraw(); });
    el.addEventListener('pointerleave', () => { state.hover = null; redraw(); });
    el.addEventListener('pointerdown', (e) => {
      state.hover = at(e);
      if (onPick) onPick(state.hover);
      redraw();
    });
  }
  // x under the pointer on canvas id, or null.
  function hoverX(id) {
    const h = state.hover, m = maps[id];
    if (!h || h.id !== id || !m) return null;
    if (h.px < m.box.left || h.px > m.box.right) return null;
    return m.x0 + (h.px - m.box.left) / (m.box.right - m.box.left) * (m.x1 - m.x0);
  }
  function cursor(ctx, map, x) {
    if (x == null) return;
    ctx.save();
    ctx.strokeStyle = '#ffffff55';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    const px = Math.round(map.X(x)) + 0.5;
    ctx.moveTo(px, map.box.top); ctx.lineTo(px, map.box.bottom);
    ctx.stroke();
    ctx.restore();
  }
  function legend(ctx, box, items) {
    ctx.save();
    ctx.font = G.FONT;
    ctx.textBaseline = 'middle';
    let y = box.top + 12;
    for (const [color, text, dash] of items) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash(dash || []);
      ctx.beginPath(); ctx.moveTo(box.left + 12, y); ctx.lineTo(box.left + 30, y); ctx.stroke();
      ctx.fillStyle = INK.text;
      G.label(ctx, text, box.left + 36, y);
      y += 18;
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ zooming the staircase graphs
  // Drag across a graph to zoom into that stretch of x (pinch on a touch screen,
  // or Ctrl / ⌘ with the scroll wheel); double-click or "Show all" to see it all
  // again. While zoomed, the y range fits what is in view. c5b shares c5a's zoom.
  const ZOOMABLE = ['c0', 'c1a', 'c3', 'c4', 'c5a', 'c5b'];
  const OPENING = { c0: [0, 25] }; // the stretch a graph shows at first, if not all of it
  const zoom = {}; // id -> {a, b, lo, hi}: the x range in view, and the full one
  const zkey = (id) => (id === 'c5b' ? 'c5a' : id);
  let zoomMoved = 0;
  const zoomed = (id) => { const z = zoom[zkey(id)]; return !!z && (z.a > z.lo || z.b < z.hi); };
  function setZoom(id, a, b) {
    const z = zoom[zkey(id)];
    if (!z) return;
    const full = z.hi - z.lo, w = Math.max(full / 500, 0.5, b - a);
    if (w >= full * 0.999) { z.a = z.lo; z.b = z.hi; }
    else { z.a = Math.min(z.hi - w, Math.max(z.lo, a + (b - a - w) / 2)); z.b = z.a + w; }
    zoomMoved = performance.now();
    redraw();
  }
  // The x range to draw canvas id with, given its full range [lo, hi].
  function xView(id, lo, hi) {
    const k = zkey(id);
    let z = zoom[k];
    if (!z || z.lo !== lo || z.hi !== hi) {
      const [a, b] = OPENING[k] ?? [lo, hi];
      z = zoom[k] = { a, b, lo, hi };
    }
    zoomBar(k);
    return [z.a, z.b];
  }
  // The y range: [y0, y1] for the whole graph, or, while zoomed, one that fits
  // the parts in view: ['step', jumps, values], ['curve', xs, ys] or ['fn', f].
  function fitY(id, y0, y1, parts) {
    if (!zoomed(id)) return [y0, y1];
    const { a, b } = zoom[zkey(id)];
    let lo = Infinity, hi = -Infinity;
    const take = (v) => { if (Number.isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } };
    for (const [kind, xs, vs] of parts) {
      if (kind === 'fn') { for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40; if (x >= 2) take(xs(x)); } continue; }
      const i0 = countUpTo(xs, a);
      if (kind === 'step') { take(i0 ? vs[i0 - 1] : 0); for (let i = i0; i < xs.length && xs[i] <= b; i++) take(vs[i]); }
      else for (let i = Math.max(0, i0 - 1); i < xs.length; i++) { take(vs[i]); if (xs[i] > b) break; }
    }
    if (!(hi >= lo)) return [y0, y1];
    const pad = Math.max((hi - lo) * 0.12, 0.5);
    return [lo - pad, hi + pad];
  }
  // Axes for a zoomable graph, with the stretch being dragged across shaded.
  function zAxes(id, ctx, box, x0, x1, y0, y1, opts) {
    const map = G.axes(ctx, box, x0, x1, y0, y1, opts);
    maps[id] = map;
    const sel = state.sel;
    if (sel && sel.id === zkey(id)) {
      const l = map.X(Math.min(sel.a, sel.b)), r = map.X(Math.max(sel.a, sel.b));
      ctx.save();
      ctx.fillStyle = '#7aa7ff26';
      ctx.fillRect(l, box.top, r - l, box.bottom - box.top);
      ctx.strokeStyle = '#7aa7ffaa';
      ctx.strokeRect(l + 0.5, box.top + 0.5, r - l - 1, box.bottom - box.top - 1);
      ctx.restore();
    }
    return map;
  }
  // The series to draw with: while zoomed in closely, one sampled across just
  // the view (built once the zoom settles, and used once it has count pairs).
  let fine = null;
  function viewSeries(kind, X, id, count) {
    const full = series(kind, X), z = zoom[zkey(id)];
    if (!zoomed(id) || z.b - z.a > (X - 2) / 3) return full;
    const a = Math.max(2, z.a), b = z.b, key = `${kind}:${X}:${a}:${b}`;
    if (!fine || fine.key !== key) {
      if (performance.now() - zoomMoved < 250) { dirty = true; return full; }
      fine = { key, s: E.createSeries(Float64Array.from({ length: 700 }, (_, i) => a + (b - a) * i / 699), ZEROS, kind) };
    }
    const f = fine.s, end = performance.now() + 20;
    while (f.ready() < count && performance.now() < end) f.sum(Math.min(count, f.ready() + 5));
    // The overview's full range is too coarse to stand in for a close-up, so there the waves come in as they are ready.
    if (id === 'c0' || f.ready() >= Math.min(count, ZEROS.length)) return f;
    dirty = true;
    return full;
  }
  const nearest = (xs, x) => {
    const i = countUpTo(xs, x);
    return i <= 0 ? 0 : i >= xs.length ? xs.length - 1 : (x - xs[i - 1] < xs[i] - x ? i - 1 : i);
  };
  const touchy = matchMedia('(pointer: coarse)').matches;
  function zoomBar(k) {
    const bar = $('zb-' + k);
    if (!bar) return;
    const z = zoom[k], on = zoomed(k);
    const text = on ? `Showing x from ${fmt(z.a, z.b - z.a < 20 ? 2 : 0)} to ${fmt(z.b, z.b - z.a < 20 ? 2 : 0)}. ${touchy ? 'Drag or pinch' : 'Drag across it'} to zoom further.`
      : (touchy ? 'Drag sideways across the graph to zoom in, or pinch.' : 'Drag across the graph to zoom in.');
    const hint = bar.querySelector('.zhint');
    if (hint.textContent !== text) hint.textContent = text;
    bar.querySelector('.zbtns').hidden = !on;
    if (k === 'c0') $('reset0').disabled = z.a === OPENING.c0[0] && z.b === OPENING.c0[1] && state.zeros0 === Number($('zeros0').defaultValue);
  }
  function zoomable(id) {
    const el = $(id), pts = new Map();
    let drag = null, pinch = null;
    el.classList.add('zoomable');
    const local = (e) => e.clientX - el.getBoundingClientRect().left;
    const toX = (px) => { const m = maps[id]; return m.x0 + (px - m.box.left) / (m.box.right - m.box.left) * (m.x1 - m.x0); };
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !maps[id]) return;
      pts.set(e.pointerId, local(e));
      if (pts.size === 2) {
        const [p, q] = [...pts.values()], z = zoom[zkey(id)];
        drag = null; state.sel = null;
        pinch = { a: z.a, b: z.b, c: toX((p + q) / 2), d: Math.max(1, Math.abs(p - q)) };
      } else if (pts.size === 1) drag = { px: local(e), on: false };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, local(e));
      if (pinch && pts.size === 2) {
        const m = maps[id], [p, q] = [...pts.values()];
        const w = (pinch.b - pinch.a) * pinch.d / Math.max(1, Math.abs(p - q));
        const a = pinch.c - ((p + q) / 2 - m.box.left) / (m.box.right - m.box.left) * w;
        setZoom(id, a, a + w);
      } else if (drag) {
        const px = local(e);
        if (!drag.on && Math.abs(px - drag.px) > 6) drag.on = true;
        if (drag.on) { state.sel = { id: zkey(id), a: toX(drag.px), b: toX(px) }; redraw(); }
      }
    });
    const end = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      const sel = state.sel;
      if (drag && drag.on && sel && e.type === 'pointerup') setZoom(id, Math.min(sel.a, sel.b), Math.max(sel.a, sel.b));
      if (pts.size < 2) pinch = null;
      drag = null; state.sel = null;
      redraw();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('dblclick', () => setZoom(id, -Infinity, Infinity));
    el.addEventListener('wheel', (e) => {
      if (!(e.ctrlKey || e.metaKey) || !maps[id]) return;
      e.preventDefault();
      const z = zoom[zkey(id)], x = toX(local(e)), f = Math.exp(Math.max(-1, Math.min(1, e.deltaY * 0.003)));
      setZoom(id, x - (x - z.a) * f, x + (z.b - x) * f);
    }, { passive: false });
    if (id === zkey(id)) {
      const bar = document.createElement('div');
      bar.className = 'zoombar';
      bar.id = 'zb-' + id;
      bar.innerHTML = '<span class="zhint"></span><span class="zbtns" hidden>' +
        `<button type="button" id="zl-${id}" aria-label="Move left">◀</button><button type="button" id="zr-${id}" aria-label="Move right">▶</button>` +
        `<button type="button" id="zo-${id}">Zoom out</button><button type="button" id="za-${id}">Show all</button></span>`;
      el.after(bar);
      const z = () => zoom[id];
      $('zl-' + id).addEventListener('click', () => { const { a, b } = z(); setZoom(id, a - (b - a) / 2, b - (b - a) / 2); });
      $('zr-' + id).addEventListener('click', () => { const { a, b } = z(); setZoom(id, a + (b - a) / 2, b + (b - a) / 2); });
      $('zo-' + id).addEventListener('click', () => { const { a, b } = z(); setZoom(id, a - (b - a) / 2, b + (b - a) / 2); });
      $('za-' + id).addEventListener('click', () => setZoom(id, -Infinity, Infinity));
    }
  }
  ZOOMABLE.forEach(zoomable);

  // Staircase data: positions and values after each jump.
  function piSteps(X) {
    const xs = [], vs = [];
    for (const p of primes.primes) { if (p > X) break; xs.push(p); vs.push(xs.length); }
    return [xs, vs];
  }
  function jSteps(X) {
    const xs = [], vs = [];
    let v = 0;
    for (const q of primes.powers) { if (q.x > X) break; v += q.weight; xs.push(q.x); vs.push(v); }
    return [xs, vs];
  }

  // ------------------------------------------------------------ prime numbers
  const SIEVE_N = 120, SIEVE_PRIMES = [2, 3, 5, 7]; // 11² = 121 is past 120
  const SIEVE_INK = { 2: '#2c3f6b', 3: '#4b3468', 5: '#285a4b', 7: '#5c4527' };
  const smallestFactor = (n) => { for (let p = 2; p * p <= n; p++) if (n % p === 0) return p; return n; };
  function setSieve(k) {
    state.sieve = Math.max(0, Math.min(SIEVE_PRIMES.length, k));
    redraw();
  }
  $('sieveStep').addEventListener('click', () => setSieve(state.sieve + 1));
  $('sieveAll').addEventListener('click', () => setSieve(SIEVE_PRIMES.length));
  $('sieveReset').addEventListener('click', () => setSieve(0));
  track('c0a');
  const sieveHits = [];
  function drawPrimes() {
    const k = state.sieve, done = k >= SIEVE_PRIMES.length, sieved = SIEVE_PRIMES.slice(0, k);
    $('sieveStep').textContent = done ? 'Nothing left to cross out' : `Cross out multiples of ${SIEVE_PRIMES[k]}`;
    $('sieveStep').disabled = done;
    $('sieveAll').disabled = done;
    $('sieveReset').disabled = k === 0;
    const { ctx, w, h } = G.prepare($('c0a'));
    const cols = w >= 600 ? 15 : 10, rows = SIEVE_N / cols;
    const size = Math.min(w / cols, h / rows), gx = (w - size * cols) / 2;
    // Which cell is under the pointer, from the boxes as last drawn.
    const hv = state.hover && state.hover.id === 'c0a' ? state.hover : null;
    const hit = hv && sieveHits.find((c) => hv.px >= c.x && hv.px < c.x + size && hv.py >= c.y && hv.py < c.y + size);
    sieveHits.length = 0;
    let left = 0, crossedCount = 0;
    for (let n = 1; n <= SIEVE_N; n++) {
      const i = n - 1, x = gx + (i % cols) * size, y = Math.floor(i / cols) * size;
      sieveHits.push({ x, y, n });
      const p = smallestFactor(n), prime = n > 1 && p === n;
      const crossed = n > 1 && !prime && sieved.includes(p);
      const known = prime && (done || sieved.includes(n));
      const newest = crossed && p === sieved[k - 1];
      if (crossed) crossedCount++; else if (n > 1) left++;
      ctx.fillStyle = n === 1 ? INK.ground : known ? INK.accent : crossed ? SIEVE_INK[p] : INK.line;
      if (newest) ctx.globalAlpha = 1; else if (crossed) ctx.globalAlpha = 0.55;
      ctx.fillRect(x + 1.5, y + 1.5, size - 3, size - 3);
      ctx.globalAlpha = 1;
      if (hit && hit.n === n) { ctx.strokeStyle = INK.text; ctx.lineWidth = 2; ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3); }
      ctx.fillStyle = known ? INK.ground : crossed ? '#ffffff88' : n === 1 ? INK.muted : INK.text;
      ctx.font = `${known ? 600 : 400} ${Math.max(11, Math.min(16, size * 0.38))}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(n), x + size / 2, y + size / 2);
      if (crossed) {
        ctx.strokeStyle = newest ? '#ffffffcc' : '#ffffff55'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x + size * 0.25, y + size * 0.75); ctx.lineTo(x + size * 0.75, y + size * 0.25); ctx.stroke();
      }
    }
    let text;
    if (hit) {
      const n = hit.n, f = globalThis.Side.factorise(n), p = smallestFactor(n);
      text = n === 1 ? '<b>1</b> has only one divisor, itself, so it is neither prime nor composite.'
        : p === n ? `<b>${n}</b> is prime: no smaller number but 1 divides it.`
        : `<b>${n}</b> = ${f.map(([q, e]) => (e > 1 ? `${q}<sup>${e}</sup>` : q)).join(' × ')}: crossed out with the multiples of ${p}, its smallest prime factor.`;
    } else if (k === 0) text = 'Every number from 2 to 120 is still in. Cross out the multiples of 2 to begin.';
    else if (!done) text = `Crossed out so far: <b>${crossedCount}</b> numbers, the multiples of ${sieved.join(', ')}. Still in: ${left}.`;
    else text = `Finished: <b>${left}</b> primes up to 120 survive. Point at a number to see its factors.`;
    $('r0a').innerHTML = text;
  }

  // Euclid's argument: your list of primes, multiplied together, plus 1.
  const EUCLID_CHOICES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
  $('euclidChips').innerHTML = EUCLID_CHOICES.map((p) => `<button type="button" data-p="${p}" aria-pressed="false">${p}</button>`).join('');
  all('#euclidChips button').forEach((b) => b.addEventListener('click', () => {
    const p = Number(b.dataset.p);
    if (state.euclid.has(p)) { if (state.euclid.size > 1) state.euclid.delete(p); } else state.euclid.add(p);
    redraw();
  }));
  const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  function drawEuclid() {
    all('#euclidChips button').forEach((b) => b.setAttribute('aria-pressed', String(state.euclid.has(Number(b.dataset.p)))));
    const list = [...state.euclid].sort((a, b) => a - b);
    const product = list.reduce((a, b) => a * b, 1), n = product + 1;
    const f = globalThis.Side.factorise(n);
    const chips = f.map(([q, e]) => `<span class="new">${group(q)}${e > 1 ? `<sup>${e}</sup>` : ''}</span>`).join(' × ');
    const listText = list.length > 1 ? `${list.slice(0, -1).join(', ')} or ${list.at(-1)}` : String(list[0]);
    const verdict = f.length === 1 && f[0][1] === 1
      ? `${group(n)} is itself prime, and it is not on your list.`
      : `${group(n)} is not prime this time, but that doesn't matter: its prime factor${f.length > 1 ? 's are' : ' is'} ${f.map(([q]) => group(q)).join(' and ')}, and none of them is on your list.`;
    $('euclidOut').innerHTML = `<p class="sum">${list.join(' × ')} + 1 = <b>${group(n)}</b></p>
      <div class="factors">= ${chips}</div>
      <p>Dividing ${group(n)} by ${listText} leaves remainder 1, so none of them divides it. ${verdict}</p>`;
  }

  // ------------------------------------------------------------ counting primes and Euler's product
  radios('range1', () => { state.range1 = Number(checkedValue('range1')); redraw(); });
  $('showLi1').addEventListener('change', (e) => { state.showLi1 = e.target.checked; redraw(); });
  $('showXlog1').addEventListener('change', (e) => { state.showXlog1 = e.target.checked; redraw(); });
  $('s1').addEventListener('input', (e) => { state.s1 = Number(e.target.value); redraw(); });
  track('c1a');
  track('c1b');

  function drawCounting() {
    const X = state.range1;
    {
      const { ctx, w, h } = G.prepare($('c1a'));
      const box = BOX(w, h);
      const top = Math.max(primes.pi(X), P.li(X)) * 1.06;
      const [a, b] = xView('c1a', 0, X);
      const [xs, vs] = piSteps(X);
      const parts = [['step', xs, vs]];
      if (state.showLi1) parts.push(['fn', P.li]);
      if (state.showXlog1) parts.push(['fn', (x) => x / Math.log(x)]);
      const [y0, y1] = fitY('c1a', 0, top, parts);
      const map = zAxes('c1a', ctx, box, a, b, y0, y1, { xLabel: 'x' });
      ctx.save();
      G.clip(ctx, box);
      if (state.showXlog1) G.fn(ctx, map, (x) => (x >= 2 ? x / Math.log(x) : NaN), INK.xlog, 1.5, null, 2, X);
      if (state.showLi1) G.fn(ctx, map, (x) => P.li(x), INK.smooth, 1.5, null, 2, X);
      G.staircase(ctx, map, xs, vs, 0, INK.exact, X > 2000 && !zoomed('c1a') ? 1.2 : 1.6);
      const hx = hoverX('c1a');
      cursor(ctx, map, hx);
      ctx.restore();
      const items = [[INK.exact, 'π(x), primes up to x']];
      if (state.showLi1) items.push([INK.smooth, 'Li(x)']);
      if (state.showXlog1) items.push([INK.xlog, 'x / log x']);
      legend(ctx, box, items);
      const x = hx != null && hx >= 2 ? hx : X;
      const pix = primes.pi(x);
      $('r1a').innerHTML = `At x = <b>${fmt(x, x < 100 ? 2 : 0)}</b>: π(x) = <b>${pix}</b>, Li(x) = ${fmt(P.li(x), 2)}, x / log x = ${fmt(x / Math.log(x), 2)}` +
        (pix ? `; π(x) / Li(x) = ${fmt(pix / P.li(x), 3)}` : '') + (hx == null ? ' <span class="hint">(point at the graph to read other values)</span>' : '');
    }
  }
  function drawEuler() {
    {
      const s = state.s1;
      $('s1out').textContent = s.toFixed(2);
      const { ctx, w, h } = G.prepare($('c1b'));
      const box = BOX(w, h);
      const NMAX = 1000;
      const sums = new Float64Array(NMAX + 1), prods = new Float64Array(NMAX + 1);
      let sum = 0, prod = 1;
      for (let n = 1; n <= NMAX; n++) {
        sum += Math.pow(n, -s);
        if (isPrime(n)) prod /= 1 - Math.pow(n, -s);
        sums[n] = sum; prods[n] = prod;
      }
      const z = Zt.zeta([s, 0])[0];
      const top = Math.min(z * 1.08, Math.max(sums[NMAX], prods[NMAX]) * 1.6);
      const L = (n) => Math.log10(n);
      const map = G.axes(ctx, box, 0, 3, 0.8, top, { xTicks: [0, 1, 2, 3], xFormat: (v) => String(10 ** v), xLabel: 'N (log scale)' });
      maps.c1b = map;
      ctx.save();
      G.clip(ctx, box);
      // ζ(s) itself
      ctx.strokeStyle = INK.smooth;
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.5;
      if (z <= top) { ctx.beginPath(); ctx.moveTo(box.left, map.Y(z)); ctx.lineTo(box.right, map.Y(z)); ctx.stroke(); }
      ctx.setLineDash([]);
      const xsN = [], ysS = [], ysP = [];
      for (let n = 1; n <= NMAX; n++) { xsN.push(L(n)); ysS.push(sums[n]); ysP.push(prods[n]); }
      G.curve(ctx, map, xsN, ysS, INK.exact, 1.6);
      G.curve(ctx, map, xsN, ysP, INK.approx, 1.6);
      const hx = hoverX('c1b');
      cursor(ctx, map, hx);
      ctx.restore();
      legend(ctx, { left: box.right - 270, top: box.bottom - 70 }, [
        [INK.exact, 'Sum of 1/nˢ for n ≤ N'], [INK.approx, 'Product over primes p ≤ N'], [INK.smooth, z <= top ? 'ζ(s)' : `ζ(s) = ${fmt(z, 2)}, off the top`, [6, 4]],
      ]);
      const N = hx != null ? Math.max(1, Math.min(NMAX, Math.round(10 ** hx))) : NMAX;
      const named = Math.abs(s - 2) < 0.005 ? ' = π²/6' : Math.abs(s - 4) < 0.005 ? ' = π⁴/90' : '';
      $('r1b').innerHTML = `ζ(${s.toFixed(2)}) = <b>${fmt(z, 6)}</b>${named}. With N = <b>${N}</b>: the sum is ${fmt(sums[N], 6)}, the product over the ${primes.pi(N)} primes up to N is ${fmt(prods[N], 6)}`;
    }
  }
  function isPrime(n) { return n > 1 && primes.pi(n) !== primes.pi(n - 1); }

  // ------------------------------------------------------------ step 8: ζ in the plane
  radios('region2', () => { state.region2 = checkedValue('region2'); redraw(); });
  radios('paint2', () => { state.paint2 = checkedValue('paint2'); redraw(); });
  $('height2').addEventListener('input', (e) => { state.height2 = Number(e.target.value); redraw(); });
  $('sigma2').addEventListener('input', (e) => { state.sigma2 = Number(e.target.value); redraw(); });
  $('marks2').addEventListener('change', (e) => { state.marks2 = e.target.checked; redraw(); });
  $('hardy2').addEventListener('change', (e) => { state.hardy2 = e.target.checked; redraw(); });
  track('c2a', (h) => {
    // A tap in the plane moves the vertical line there (within 0 <= σ <= 1).
    const m = maps.c2a;
    if (!m) return;
    const sigma = m.x0 + (h.px - m.box.left) / (m.box.right - m.box.left) * (m.x1 - m.x0);
    if (sigma >= -0.05 && sigma <= 1.05) setSigma(Math.max(0, Math.min(1, Math.round(sigma * 100) / 100)));
  });
  track('c2b');
  function setSigma(v) {
    state.sigma2 = v;
    $('sigma2').value = v;
    redraw();
  }

  function region() {
    if (state.region2 === 'wide') return { s0: -9.5, s1: 3.5, t0: -18, t1: 40 }; // down past the first zero's partner at −14.13
    const T = state.height2;
    return { s0: -1.5, s1: 2.5, t0: T, t1: T + stripSpan(T) };
  }

  // Height of the strip window: about fourteen average gaps between zeros, so
  // that the zeros stay apart as they crowd together higher up.
  function stripSpan(T) {
    if (T < 50) return 40;
    const gap = 2 * Math.PI / Math.log(T / (2 * Math.PI));
    return Math.max(15, Math.min(40, Math.round(14 * gap)));
  }

  // The colour picture is computed in passes of finer cells, a slice per frame.
  const plane = { key: '', canvas: document.createElement('canvas'), pass: 0, row: 0, cells: [8, 4, 2, 1], done: false };
  const PLANE_BOX = (w, h) => ({ left: 40, top: 24, right: w - 6, bottom: h - 24 });
  function paint(z, mode) {
    const size = Math.hypot(z[0], z[1]);
    if (!Number.isFinite(size)) return [255, 255, 255];
    const l2 = Math.log2(size);
    if (mode === 'size') {
      // Dark at zeros, bright where ζ is large, a faint line at each doubling.
      const u = Math.atan(l2 / 4) / Math.PI + 0.5;
      const band = l2 - Math.floor(l2);
      const k = 0.85 + 0.15 * band;
      return [k * 255 * u * u, k * 255 * (0.25 + 0.75 * u) * u, k * 255 * Math.min(1, 0.35 + u)];
    }
    return G.phaseColour(z);
  }
  function stepPlane(w, h, budget) {
    const reg = region();
    const box = PLANE_BOX(w, h);
    const bw = Math.max(1, Math.round(box.right - box.left)), bh = Math.max(1, Math.round(box.bottom - box.top));
    const key = [reg.s0, reg.s1, reg.t0, reg.t1, bw, bh, state.paint2].join();
    if (key !== plane.key) {
      plane.key = key; plane.pass = 0; plane.row = 0; plane.done = false;
      plane.canvas = document.createElement('canvas');
      plane.canvas.width = 1; // nothing to show until the first pass is done
      // Fine cells cost too much high up the strip, where ζ needs many terms.
      plane.cells = reg.t1 > 300 ? [8, 4, 2] : [8, 4, 2, 1];
    }
    if (plane.done) return false;
    const end = performance.now() + budget;
    while (performance.now() < end && !plane.done) {
      const cell = plane.cells[plane.pass];
      const cw = Math.ceil(bw / cell), ch = Math.ceil(bh / cell);
      if (plane.row === 0) {
        plane.work = document.createElement('canvas');
        plane.work.width = cw; plane.work.height = ch;
        plane.image = plane.work.getContext('2d').createImageData(cw, ch);
      }
      const data = plane.image.data;
      const y = plane.row;
      const t = reg.t1 - (y + 0.5) / ch * (reg.t1 - reg.t0);
      for (let x = 0; x < cw; x++) {
        const sigma = reg.s0 + (x + 0.5) / cw * (reg.s1 - reg.s0);
        const z = Zt.zeta([sigma, t], { ratio: 0.5, terms: 6 });
        const [r, g, b] = paint(z, state.paint2);
        const i = (y * cw + x) * 4;
        data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
      }
      plane.row++;
      if (plane.row >= ch) {
        plane.work.getContext('2d').putImageData(plane.image, 0, 0);
        plane.canvas = plane.work;
        plane.row = 0;
        plane.pass++;
        if (plane.pass >= plane.cells.length) plane.done = true;
      }
    }
    return true;
  }

  const lineCache = { key: '' };
  function drawStep2() {
    const reg = region();
    $('heightRow').hidden = state.region2 !== 'strip';
    $('height2out').textContent = `${state.height2} to ${state.height2 + stripSpan(state.height2)}`;
    $('sigma2out').textContent = state.sigma2.toFixed(2);
    const sigma = state.sigma2;
    // Left: the plane.
    {
      const { ctx, w, h } = G.prepare($('c2a'));
      const working = stepPlane(w, h, 12);
      if (working) dirty = true; // keep refining
      const box = PLANE_BOX(w, h);
      if (plane.canvas.width > 1 && plane.key.endsWith(state.paint2)) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(plane.canvas, box.left, box.top, box.right - box.left, box.bottom - box.top);
      }
      const map = G.axes(ctx, box, reg.s0, reg.s1, reg.t0, reg.t1, { xLabel: '', yLabel: '', xFormat: (v) => minus(G.fmt(v)), yFormat: (v) => minus(G.fmt(v)) });
      maps.c2a = map;
      ctx.save();
      G.clip(ctx, box);
      // Strip edges, the critical line and the chosen line.
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#ffffff80';
      ctx.beginPath();
      for (const s of [0, 1]) { ctx.moveTo(map.X(s), box.top); ctx.lineTo(map.X(s), box.bottom); }
      ctx.stroke();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(map.X(0.5), box.top); ctx.lineTo(map.X(0.5), box.bottom); ctx.stroke();
      ctx.setLineDash([]);
      if (Math.abs(sigma - 0.5) > 0.004) {
        ctx.strokeStyle = INK.accent;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(map.X(sigma), box.top); ctx.lineTo(map.X(sigma), box.bottom); ctx.stroke();
      }
      if (reg.t0 <= 0 && reg.t1 >= 0) {
        ctx.strokeStyle = '#ffffff40';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(box.left, map.Y(0)); ctx.lineTo(box.right, map.Y(0)); ctx.stroke();
      }
      if (state.marks2) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        for (const g of ZEROS) {
          for (const t of [g, -g]) {
            if (t < reg.t0 || t > reg.t1) continue;
            ctx.beginPath(); ctx.arc(map.X(0.5), map.Y(t), 4.5, 0, 2 * Math.PI); ctx.stroke();
          }
        }
        if (reg.t0 <= 0) {
          for (let n = -2; n >= reg.s0; n -= 2) { ctx.beginPath(); ctx.arc(map.X(n), map.Y(0), 4.5, 0, 2 * Math.PI); ctx.stroke(); }
          // The pole
          const px = map.X(1), py = map.Y(0);
          ctx.beginPath(); ctx.moveTo(px - 5, py - 5); ctx.lineTo(px + 5, py + 5); ctx.moveTo(px - 5, py + 5); ctx.lineTo(px + 5, py - 5); ctx.stroke();
        }
      }
      ctx.restore();
      // Labels
      ctx.save();
      ctx.font = G.FONT;
      ctx.fillStyle = INK.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.textBaseline = 'bottom';
      ctx.fillText('Re s = ½', map.X(0.5), box.top - 4);
      ctx.fillStyle = INK.muted;
      ctx.textAlign = 'left';
      ctx.fillText('t = Im s', 4, box.top - 9);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      if (box.right - box.left > 260) ctx.fillText('σ = Re s', box.right - 4, box.bottom - 4);
      if (state.marks2 && reg.t0 <= 0 && reg.s0 < -2) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = INK.text;
        ctx.fillText('trivial zeros', map.X(-7), map.Y(0) + 8);
        ctx.fillText('pole', map.X(1) + 8, map.Y(0) + 8);
        // The first zero above the real line and its partner below it.
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const lx = map.X(1) + 6, low = map.Y(-ZEROS[0]);
        ctx.fillText('ρ', lx, map.Y(ZEROS[0]));
        ctx.fillText('ρ', lx, low);
        ctx.fillRect(lx, Math.round(low) - 6, ctx.measureText('ρ').width, 1.2); // the bar of ρ̄
      }
      ctx.restore();
      if (state.hover && state.hover.id === 'c2a') {
        const hv = state.hover;
        const s = map.x0 + (hv.px - box.left) / (box.right - box.left) * (map.x1 - map.x0);
        const t = map.y1 - (hv.py - box.top) / (box.bottom - box.top) * (map.y1 - map.y0);
        if (s >= reg.s0 && s <= reg.s1 && t >= reg.t0 && t <= reg.t1) {
          const z = Zt.zeta([s, t]);
          $('r2').innerHTML = `s = <b>${minus(fmt(s, 3))} ${t < 0 ? '−' : '+'} ${fmt(Math.abs(t), 3)}i</b>: ζ(s) = ${minus(fmt(z[0], 4))} ${z[1] < 0 ? '−' : '+'} ${fmt(Math.abs(z[1]), 4)}i, |ζ(s)| = ${fmt(Zt.abs(z), 4)}. Tap inside the strip to move the vertical line there.`;
        }
      }
    }
    // Right: |ζ(σ + it)| along the chosen vertical line, sharing the t axis.
    {
      const { ctx, w, h } = G.prepare($('c2b'));
      const box = { left: 14, top: 24, right: w - 10, bottom: h - 24 };
      const n = Math.max(50, Math.round(box.bottom - box.top) * 2);
      const key = [reg.t0, reg.t1, sigma, state.hardy2, n].join();
      if (lineCache.key !== key) {
        const ts = [], sizes = [], zs = [];
        let least = Infinity, leastT = 0, big = 0;
        for (let i = 0; i <= n; i++) {
          const t = reg.t0 + (reg.t1 - reg.t0) * i / n;
          const z = Zt.zeta([sigma, t], { ratio: 0.45, terms: 8 });
          const a = Zt.abs(z);
          ts.push(t); sizes.push(a);
          if (state.hardy2) zs.push(Zt.Z(t));
          if (a < least) { least = a; leastT = t; }
          if (Number.isFinite(a)) big = Math.max(big, a);
        }
        Object.assign(lineCache, { key, ts, sizes, zs, least, leastT, big });
      }
      const { ts, sizes, zs, least, leastT, big } = lineCache;
      const cap = Math.min(big, reg.t0 <= 0 ? 4 : 8) * 1.05;
      const lo = state.hardy2 ? -cap : 0;
      // Axes with |ζ| across and t up.
      const map = { X: (v) => box.left + (v - lo) / (cap - lo) * (box.right - box.left), Y: (t) => box.bottom - (t - reg.t0) / (reg.t1 - reg.t0) * (box.bottom - box.top) };
      ctx.save();
      ctx.strokeStyle = G.INK.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const t of G.ticks(reg.t0, reg.t1, Math.max(2, Math.floor((box.bottom - box.top) / 50)))) { const y = Math.round(map.Y(t)) + 0.5; ctx.moveTo(box.left, y); ctx.lineTo(box.right, y); }
      ctx.stroke();
      ctx.strokeStyle = G.INK.axis;
      ctx.beginPath();
      const x0 = Math.round(map.X(0)) + 0.5;
      ctx.moveTo(x0, box.top); ctx.lineTo(x0, box.bottom);
      ctx.moveTo(box.left, box.bottom + 0.5); ctx.lineTo(box.right, box.bottom + 0.5);
      ctx.stroke();
      ctx.fillStyle = G.INK.label;
      ctx.font = G.FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (const v of G.ticks(lo, cap, 3)) ctx.fillText(minus(G.fmt(v)), map.X(v), box.bottom + 5);
      ctx.beginPath();
      ctx.rect(box.left, box.top, box.right - box.left, box.bottom - box.top);
      ctx.clip();
      if (state.marks2) {
        ctx.strokeStyle = '#ffffff30';
        ctx.beginPath();
        for (const g of ZEROS) for (const t of [g, -g]) if (t >= reg.t0 && t <= reg.t1) { const y = Math.round(map.Y(t)) + 0.5; ctx.moveTo(box.left, y); ctx.lineTo(box.right, y); }
        ctx.stroke();
      }
      const line = (vals, color, width) => {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
        vals.forEach((v, i) => { const px = map.X(Math.min(cap * 1.5, Math.max(lo * 1.5, v))), py = map.Y(ts[i]); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
        ctx.stroke();
      };
      if (state.hardy2) line(zs, INK.wave, 1.4);
      line(sizes, INK.accent, 1.8);
      ctx.restore();
      ctx.save();
      ctx.font = G.FONT;
      ctx.fillStyle = INK.accent;
      ctx.textBaseline = 'bottom';
      // With both lines showing, each label goes on the side where its line is seen.
      if (state.hardy2) ctx.textAlign = 'right';
      ctx.fillText(`|ζ(${sigma.toFixed(2)} + it)|`, state.hardy2 ? box.right : box.left, box.top - 4);
      if (state.hardy2) { ctx.fillStyle = INK.wave; ctx.textAlign = 'left'; ctx.fillText('Z(t)', box.left, box.top - 4); }
      ctx.restore();
      maps.c2b = { least, leastT };
      if (!state.hover || state.hover.id !== 'c2a') {
        let text = `Along Re s = ${sigma.toFixed(2)} from t = ${minus(G.fmt(reg.t0))} to ${G.fmt(reg.t1)}, the smallest |ζ| is <b>${fmt(least, least < 0.01 ? 4 : 3)}</b>, at t ≈ ${minus(fmt(leastT, 2))}.`;
        if (state.hover && state.hover.id === 'c2b') {
          const hv = state.hover;
          const t = reg.t0 + (box.bottom - hv.py) / (box.bottom - box.top) * (reg.t1 - reg.t0);
          const z = Zt.zeta([sigma, t]);
          text = `t = <b>${minus(fmt(t, 3))}</b>: |ζ(${sigma.toFixed(2)} ${t < 0 ? '−' : '+'} ${fmt(Math.abs(t), 2)}i)| = <b>${fmt(Zt.abs(z), 4)}</b>` + (Math.abs(sigma - 0.5) < 0.004 ? `, Z(t) = ${minus(fmt(Zt.Z(t), 4))}` : '');
        }
        $('r2').innerHTML = text;
      }
    }
  }

  // ------------------------------------------------------------ step 14: J(x) back to pi(x)
  radios('range3', () => {
    state.range3 = Number(checkedValue('range3'));
    const max = Math.floor(Math.log2(state.range3));
    $('terms3').max = max;
    if (state.terms3 > max) state.terms3 = max;
    $('terms3').value = state.terms3;
    state.pick3 = null;
    redraw();
  });
  $('terms3').addEventListener('input', (e) => { state.terms3 = Number(e.target.value); redraw(); });
  track('c3', () => { const x = hoverX('c3'); if (x != null) state.pick3 = x; });

  function drawStep3() {
    const X = state.range3, N = state.terms3, maxN = Math.floor(Math.log2(X));
    $('terms3').max = maxN;
    $('terms3out').textContent = N >= maxN ? `${N} (all)` : String(N);
    // Partial Möbius sum: jumps at q^n for prime powers q, of size mu(n)/n * (1/k).
    const jumps = [];
    for (let n = 1; n <= N; n++) {
      const mu = P.mobius(n);
      if (!mu) continue;
      for (const q of primes.powers) {
        const at = Math.pow(q.x, n);
        if (at > X) break;
        jumps.push([at, mu / n * q.weight]);
      }
    }
    jumps.sort((a, b) => a[0] - b[0]);
    // Jumps at the same x (such as +1/2 from J at 25 and -1/2 from the n = 2
    // term there) are merged, so that they cancel instead of drawing a spike.
    const sx = [], sv = [];
    let v = 0;
    for (const [at, d] of jumps) {
      v += d;
      if (sx.length && Math.abs(sx.at(-1) - at) < 1e-9) sv[sv.length - 1] = v;
      else { sx.push(at); sv.push(v); }
    }
    const termN = P.mobius(N);
    const { ctx, w, h } = G.prepare($('c3'));
    const box = BOX(w, h);
    const [jx, jv] = jSteps(X);
    const top = (jv.at(-1) || 1) * 1.06;
    const low = N > 1 && termN < 0 ? Math.min(-0.5, termN / N * primes.J(Math.pow(X, 1 / N)) * 1.2) : 0;
    // The newest term, mu(N)/N J(x^{1/N}).
    const tx = [], tv = [];
    if (N > 1 && termN) {
      let acc = 0;
      for (const q of primes.powers) {
        const at = Math.pow(q.x, N);
        if (at > X) break;
        acc += termN / N * q.weight;
        tx.push(at); tv.push(acc);
      }
    }
    const [a, b] = xView('c3', 0, X);
    const [y0, y1] = fitY('c3', low, top, [['step', jx, jv], ['step', sx, sv], ['step', tx, tv]]);
    const map = zAxes('c3', ctx, box, a, b, y0, y1, { xLabel: 'x' });
    ctx.save();
    G.clip(ctx, box);
    if (tx.length) G.staircase(ctx, map, tx, tv, 0, INK.wave, 1.5);
    G.staircase(ctx, map, jx, jv, 0, INK.j, 1.5);
    G.staircase(ctx, map, piSteps(X)[0], piSteps(X)[1], 0, INK.exact, 1.5);
    G.staircase(ctx, map, sx, sv, 0, INK.approx, 2.2);
    const hx = hoverX('c3');
    const x = hx != null && hx > 0 ? hx : (state.pick3 != null ? state.pick3 : a + (b - a) * 0.83);
    cursor(ctx, map, x);
    ctx.restore();
    const items = [[INK.j, 'J(x)'], [INK.exact, 'π(x)'], [INK.approx, `Σ μ(n)/n · J(x${root('n')}) for n ≤ ${N}`]];
    if (N > 1 && termN) items.push([INK.wave, `Newest term, n = ${N}: ${termN > 0 ? '+' : '−'}J(x${root(N)})/${N}`]);
    legend(ctx, box, items);
    const below = countUpTo(sx, x);
    const partial = below ? sv[below - 1] : 0;
    $('r3').innerHTML = `At x = <b>${fmt(x, 2)}</b>: J(x) = ${fmt(primes.J(x), 4)}, partial sum = <b>${fmt(partial, 4)}</b>, π(x) = ${primes.pi(x)}`;
    // Table of terms at x
    const body = $('t3').tBodies[0];
    $('t3').caption.textContent = `The terms at x = ${fmt(x, 2)} (tap the graph to choose x)`;
    let total = 0;
    const rows = [];
    for (let n = 1; n <= maxN; n++) {
      const mu = P.mobius(n), y = Math.pow(x, 1 / n), Jy = y >= 2 ? primes.J(y) : 0;
      const c = mu / n * Jy;
      if (n <= N) total += c;
      rows.push(`<tr class="${n > N ? 'dim' : ''}"><td>${n}</td><td>${minus(mu)}</td><td>${fmt(y, 3)}</td><td>${fmt(Jy, 4)}</td><td>${signed(c, 4)}</td><td>${n <= N ? fmt(total, 4) : ''}</td></tr>`);
    }
    rows.push(`<tr class="total"><td colspan="5">π(x), the number of primes up to x</td><td>${primes.pi(x)}</td></tr>`);
    body.innerHTML = rows.join('');
  }
  // x^(1/n) written with superscripts, as in x¹ᐟ².
  function root(n) {
    const sup = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', n: 'ⁿ' };
    return '¹ᐟ' + String(n).split('').map((c) => sup[c]).join('');
  }
  function countUpTo(a, x) {
    let lo = 0, hi = a.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (a[mid] <= x) lo = mid + 1; else hi = mid; }
    return lo;
  }

  // ------------------------------------------------------------ series of zeros (steps 13 and 15)
  const seriesCache = {};
  function series(kind, X) {
    const key = `${kind}:${X}`;
    if (!seriesCache[key]) {
      const n = 1400;
      const xs = Float64Array.from({ length: n }, (_, i) => 2 + (X - 2) * i / (n - 1));
      seriesCache[key] = E.createSeries(xs, ZEROS, kind);
    }
    return seriesCache[key];
  }
  // Values with count pairs, computing as far as time allows; returns [values, pairs used].
  function seriesValues(s, count) {
    const end = performance.now() + 30;
    while (s.ready() < count && performance.now() < end) s.sum(Math.min(count, s.ready() + 5));
    const used = Math.min(count, s.ready());
    return [s.sum(used), used];
  }
  function showProgress(s, count) {
    const ready = s.ready();
    $('progress').textContent = ready < count ? `Computing the waves of the zeros: ${ready} of ${count} pairs ready…` : '';
    if (ready < count) dirty = true;
  }

  // ------------------------------------------------------------ step 0: the overview
  // Where the page is going, at a glance: π(x) rebuilt from the zeros, the same
  // sum as step 15. It opens on x up to 25 (OPENING) and goes up to this.
  const OVERVIEW_X = 1000;
  function setZeros0(k) {
    state.zeros0 = Math.max(0, Math.min(Number($('zeros0').max), k));
    $('zeros0').value = state.zeros0;
    redraw();
  }
  $('zeros0').addEventListener('input', (e) => { state.zeros0 = Number(e.target.value); redraw(); });
  $('less0').addEventListener('click', () => setZeros0(state.zeros0 - 1));
  $('more0').addEventListener('click', () => setZeros0(state.zeros0 + 1));
  $('play0').addEventListener('click', () => setPlaying(!state.playing));
  // Reset: the graph as the page opened, both the stretch in view and the number of pairs.
  const reset0 = document.createElement('button');
  Object.assign(reset0, { type: 'button', id: 'reset0', textContent: 'Reset', title: 'Back to the graph as it was at first' });
  $('zb-c0').append(reset0);
  reset0.addEventListener('click', () => {
    setPlaying(false);
    setZeros0(Number($('zeros0').defaultValue));
    setZoom('c0', ...OPENING.c0);
    zoomMoved = -Infinity; // no wait: draw the close-up at once
  });
  all('.road button[data-goto], .route button[data-goto], #carryOn .go').forEach((b) => b.addEventListener('click', () => {
    setStep(Number(b.dataset.goto));
    scrollTo(0, 0);
  }));
  // Dismissing the offer forgets the step, so it stays away until another step is opened.
  $('carryOn').querySelector('.forget').addEventListener('click', () => {
    try { localStorage.removeItem(LAST_STEP); } catch { /* no storage: nothing to forget */ }
    $('carryOn').hidden = true;
    const heading = document.querySelector('.note.active h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  });
  function drawOverview() {
    const X = OVERVIEW_X, K = state.zeros0;
    $('zeros0out').textContent = K === 1 ? '1 pair' : `${K} pairs`;
    const [a, b] = xView('c0', 0, X);
    const s = viewSeries('pi', X, 'c0', K);
    const [values, used] = seriesValues(s, K);
    showProgress(s, K);
    const { ctx, w, h } = G.prepare($('c0'));
    const box = BOX(w, h);
    const [px, pv] = piSteps(X);
    const [y0, y1] = fitY('c0', -0.5, pv.at(-1) * 1.08, [['step', px, pv], ['curve', s.xs, s.smooth], ['curve', s.xs, used ? values : s.smooth]]);
    const map = zAxes('c0', ctx, box, a, b, y0, y1, { xLabel: 'x' });
    ctx.save();
    G.clip(ctx, box);
    G.curve(ctx, map, s.xs, s.smooth, INK.smooth, 1.5);
    G.staircase(ctx, map, px, pv, 0, INK.exact, 1.5);
    if (used > 0) G.curve(ctx, map, s.xs, values, INK.approx, 1.8);
    const hx = hoverX('c0');
    cursor(ctx, map, hx);
    ctx.restore();
    const items = [[INK.exact, 'π(x), the count of primes'], [INK.smooth, 'The formula with no zeros']];
    if (used > 0) items.push([INK.approx, `With ${used} pair${used === 1 ? '' : 's'} of zeros`]);
    legend(ctx, box, items);
    if (hx != null && hx >= 2) {
      const i = nearest(s.xs, hx);
      const xi = s.xs[i];
      $('r0').innerHTML = `At x = <b>${fmt(xi, 1)}</b>: π(x) = <b>${primes.pi(xi)}</b>, formula with ${used === 1 ? '1 pair' : `${used} pairs`} = <b>${fmt(values[i], 2)}</b>, with no zeros = ${fmt(s.smooth[i], 2)}`;
    } else {
      $('r0').textContent = 'Point at the picture (or tap it) to read off the values.';
    }
  }

  // ------------------------------------------------------------ step 13: the explicit formula
  radios('range4', () => { state.range4 = Number(checkedValue('range4')); state.pick4 = null; redraw(); });
  $('zeros4').addEventListener('input', (e) => { state.zeros4 = Number(e.target.value); redraw(); });
  track('c4', () => { const x = hoverX('c4'); if (x != null) state.pick4 = x; });

  function drawStep4() {
    const X = state.range4, K = state.zeros4;
    $('zeros4out').textContent = K === 1 ? '1 pair' : `${K} pairs`;
    const [a, b] = xView('c4', 0, X);
    const s = viewSeries('J', X, 'c4', K);
    const [values, used] = seriesValues(s, K);
    showProgress(s, K);
    const { ctx, w, h } = G.prepare($('c4'));
    const box = BOX(w, h);
    const [jx, jv] = jSteps(X);
    const top = (jv.at(-1) || 1) * 1.08;
    const [y0, y1] = fitY('c4', -0.5, top, [['step', jx, jv], ['curve', s.xs, s.smooth], ['curve', s.xs, used ? values : s.smooth]]);
    const map = zAxes('c4', ctx, box, a, b, y0, y1, { xLabel: 'x' });
    ctx.save();
    G.clip(ctx, box);
    G.curve(ctx, map, s.xs, s.smooth, INK.smooth, 1.5);
    G.staircase(ctx, map, jx, jv, 0, INK.j, 1.5);
    if (used > 0) G.curve(ctx, map, s.xs, values, INK.approx, 1.8);
    const hx = hoverX('c4');
    const x = hx != null && hx >= 2 ? hx : (state.pick4 != null ? state.pick4 : Math.max(2, a + (b - a) * 0.83));
    cursor(ctx, map, x);
    ctx.restore();
    legend(ctx, box, [[INK.j, 'J(x)'], [INK.smooth, 'Li(x) − log 2 + ∫ (no zeros)'], [INK.approx, `With ${used} pair${used === 1 ? '' : 's'} of zeros`]]);
    // Breakdown at x
    const L = Math.log(x);
    let zsum = 0;
    const first = [];
    for (let k = 0; k < K; k++) {
      const c = E.pairJ(ZEROS[k], L);
      zsum += c;
      if (k < 3) first.push(c);
    }
    const li = P.li(x), tail = P.tail(x), total = li + zsum - Math.LN2 + tail, exact = primes.J(x, true);
    $('r4').innerHTML = `At x = <b>${fmt(x, 2)}</b>: formula = <b>${fmt(total, 4)}</b>, J(x) = ${fmt(exact, 4)}`;
    $('t4').caption.textContent = `The pieces of the formula at x = ${fmt(x, 2)} (tap the graph to choose x)`;
    const rows = [
      ['Li(x)', fmt(li, 4), 'smooth'],
      [`−Σ Li(x<sup>ρ</sup>), ${K} pair${K === 1 ? '' : 's'} of zeros`, signed(zsum, 4), 'approx'],
      ...first.map((c, k) => [`&nbsp;&nbsp;of which ρ = ½ ± ${fmt(ZEROS[k], 2)}i`, signed(c, 4), 'dim']),
      ['−log 2', signed(-Math.LN2, 4), ''],
      ['∫ₓ^∞ dt / (t(t² − 1) log t)', signed(tail, 6), ''],
      ['Total', fmt(total, 4), 'total approx'],
      ['J(x) exactly', fmt(exact, 4), 'total j'],
    ];
    $('t4').tBodies[0].innerHTML = rows.map(([a, b, c]) => `<tr class="${c.includes('total') ? 'total' : ''} ${c.includes('dim') ? 'dim' : ''}"><td>${a}</td><td class="${c.replace(/total|dim/g, '').trim()}">${b}</td></tr>`).join('');
  }

  // ------------------------------------------------------------ step 15: zeros make primes
  radios('range5', () => { state.range5 = Number(checkedValue('range5')); redraw(); });
  $('zeros5').addEventListener('input', (e) => setZeros5(Number(e.target.value)));
  $('smooth5').addEventListener('change', (e) => { state.smooth5 = e.target.checked; redraw(); });
  $('li5').addEventListener('change', (e) => { state.li5 = e.target.checked; redraw(); });
  $('less5').addEventListener('click', () => setZeros5(state.zeros5 - 1));
  $('more5').addEventListener('click', () => setZeros5(state.zeros5 + 1));
  $('play5').addEventListener('click', () => setPlaying(!state.playing));
  track('c5a');
  track('c5b');
  radios('lower5', () => { state.lower5 = checkedValue('lower5'); redraw(); });
  // Choose the pair whose wave is shown, counting from 0; the newest one is followed as more are added.
  function setPick5(k) {
    if (!state.zeros5) return;
    k = Math.max(0, Math.min(state.zeros5 - 1, k));
    state.pick5 = k === state.zeros5 - 1 ? null : k;
    state.lower5 = 'wave';
    document.querySelector('input[name=lower5][value=wave]').checked = true;
    redraw();
  }
  $('newest5').addEventListener('click', () => { state.pick5 = null; redraw(); });
  // The zero nearest in height to the pointer, among the first count.
  function zeroAt(p, count) {
    const m = maps.c5z;
    if (!m || !count) return null;
    const t = m.y0 + (m.box.bottom - p.py) / (m.box.bottom - m.box.top) * (m.y1 - m.y0);
    let best = 0;
    for (let k = 1; k < count; k++) if (Math.abs(ZEROS[k] - t) < Math.abs(ZEROS[best] - t)) best = k;
    return best;
  }
  track('c5z', (p) => { const k = zeroAt(p, state.zeros5); if (k != null) setPick5(k); });
  $('c5z').addEventListener('keydown', (e) => {
    const d = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    setPick5((state.pick5 ?? state.zeros5 - 1) + d);
  });
  function setZeros5(k) {
    state.zeros5 = Math.max(0, Math.min(ZEROS.length, k));
    if (state.pick5 != null && state.pick5 >= state.zeros5 - 1) state.pick5 = null;
    $('zeros5').value = state.zeros5;
    redraw();
  }
  let playClock = 0;
  // The two graphs that can add their zeros automatically: the overview's and step 15's.
  const PLAYERS = {
    overview: { button: 'play0', count: () => state.zeros0, set: setZeros0, series: () => viewSeries('pi', OVERVIEW_X, 'c0', state.zeros0) },
    zeros: { button: 'play5', count: () => state.zeros5, set: setZeros5, series: () => series('pi', state.range5) },
  };
  function setPlaying(on) {
    const player = PLAYERS[stepId()];
    if (!player) { state.playing = false; return; }
    if (on && player.count() >= ZEROS.length) player.set(0);
    if (on) state.pick5 = null; // follow the newest
    state.playing = on;
    playClock = performance.now();
    $(player.button).setAttribute('aria-pressed', String(on));
    $(`${player.button}Icon`).setAttribute('d', on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l14 8-14 8z');
    redraw();
  }
  // Playback speeds up as zeros are added: slow at first, so that each early wave can be seen.
  function playRate(k) { return k < 10 ? 2 : k < 40 ? 6 : k < 150 ? 25 : 80; } // pairs per second

  // The critical strip, with the zeros up to a little above the last one used. sel is the pair whose wave is shown.
  function drawZeroStrip(used, sel) {
    const { ctx, w, h } = G.prepare($('c5z'));
    const box = { left: 38, top: 20, right: w - 8, bottom: h - 24 };
    const top = Math.max(30, (used ? ZEROS[used - 1] : 0) * 1.08);
    const map = maps.c5z = G.axes(ctx, box, 0, 1, 0, top, { xTicks: [0, 0.5, 1], xFormat: (v) => (v === 0.5 ? '½' : String(v)) });
    ctx.save();
    ctx.fillStyle = INK.muted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(w < 110 ? 'Zeros' : 'Zeros, height γ', 4, 2);
    G.clip(ctx, box);
    ctx.fillStyle = '#ffffff0a';
    ctx.fillRect(box.left, box.top, box.right - box.left, box.bottom - box.top);
    const cx = map.X(0.5), r = used < 25 ? 3.2 : used < 100 ? 2.2 : 1.5;
    const dot = (k, size, colour, fill) => {
      ctx.beginPath();
      ctx.arc(cx, map.Y(ZEROS[k]), size, 0, 2 * Math.PI);
      if (fill) { ctx.fillStyle = colour; ctx.fill(); } else { ctx.strokeStyle = colour; ctx.lineWidth = 1.2; ctx.stroke(); }
    };
    for (let k = 0; k < ZEROS.length && ZEROS[k] <= top; k++) dot(k, r, k < used ? INK.text : INK.muted, k < used);
    const over = state.hover && state.hover.id === 'c5z' ? zeroAt(state.hover, used) : null;
    if (over != null) dot(over, 7, INK.text, false);
    if (sel != null) {
      ctx.strokeStyle = INK.wave;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(box.left, map.Y(ZEROS[sel])); ctx.lineTo(box.right, map.Y(ZEROS[sel])); ctx.stroke();
      dot(sel, 4.5, INK.wave, true);
    }
    ctx.restore();
    const el = $('c5z');
    el.setAttribute('aria-valuemin', used ? 1 : 0);
    el.setAttribute('aria-valuemax', used);
    el.setAttribute('aria-valuenow', sel == null ? used : sel + 1);
    el.setAttribute('aria-valuetext', sel == null ? `${used === 1 ? '1 pair' : `${used} pairs`} of zeros added` : `Pair ${sel + 1}, one half plus or minus ${fmt(ZEROS[sel], 2)} i`);
    return over;
  }
  // Root mean square of π(x) − ys over the part of the graph in view.
  function rmsError(xs, ys, a, b) {
    let t = 0, n = 0;
    for (let i = 0; i < xs.length; i++) if (xs[i] >= a && xs[i] <= b) { t += (primes.pi(xs[i]) - ys[i]) ** 2; n++; }
    return n ? Math.sqrt(t / n) : 0;
  }

  function drawStep5() {
    const X = state.range5, K = state.zeros5;
    $('zeros5out').textContent = K === 1 ? '1 pair' : `${K} pairs`;
    const [a, b] = xView('c5a', 0, X);
    const s = viewSeries('pi', X, 'c5a', K);
    const [values, used] = seriesValues(s, K);
    showProgress(s, K);
    {
      const { ctx, w, h } = G.prepare($('c5a'));
      const box = BOX(w, h);
      const [px, pv] = piSteps(X);
      const top = Math.max(pv.at(-1) || 1, state.li5 ? P.li(X) : 0) * 1.08;
      const parts = [['step', px, pv], ['curve', s.xs, used ? values : s.smooth]];
      if (state.smooth5) parts.push(['curve', s.xs, s.smooth]);
      if (state.li5) parts.push(['fn', P.li]);
      const [y0, y1] = fitY('c5a', -0.5, top, parts);
      const map = zAxes('c5a', ctx, box, a, b, y0, y1, { xLabel: 'x' });
      ctx.save();
      G.clip(ctx, box);
      if (state.li5) G.fn(ctx, map, (x) => P.li(x), INK.xlog, 1.5, null, 2, X);
      if (state.smooth5 || used === 0) G.curve(ctx, map, s.xs, s.smooth, INK.smooth, 1.5);
      G.staircase(ctx, map, px, pv, 0, INK.exact, 1.5);
      if (used > 0) G.curve(ctx, map, s.xs, values, INK.approx, 1.8);
      const hx = hoverX('c5a');
      cursor(ctx, map, hx);
      ctx.restore();
      const items = [[INK.exact, 'π(x)']];
      if (state.smooth5 || used === 0) items.push([INK.smooth, 'No zeros']);
      if (used > 0) items.push([INK.approx, `With ${used} pair${used === 1 ? '' : 's'} of zeros`]);
      if (state.li5) items.push([INK.xlog, 'Li(x)']);
      legend(ctx, box, items);
      const x = hx != null && hx >= 2 ? hx : null;
      if (x != null) {
        const i = nearest(s.xs, x);
        const xi = s.xs[i];
        $('r5a').innerHTML = `At x = <b>${fmt(xi, 2)}</b>: π(x) = <b>${primes.pi(xi)}</b>, formula with ${used === 1 ? '1 pair' : `${used} pairs`} = <b>${fmt(values[i], 3)}</b>, without zeros = ${fmt(s.smooth[i], 3)}, Li(x) = ${fmt(P.li(xi), 2)}`;
      } else {
        const res = used ? X / ZEROS[used - 1] : Infinity;
        $('r5a').innerHTML = used && used < 10
          ? `With ${used === 1 ? '1 pair' : `${used} pairs`} of zeros the curve is still too coarse to show steps near x = ${X}. Press + or Space to add more.`
          : used
          ? `With ${used} pairs, up to γ = ${fmt(ZEROS[used - 1], 2)}: at x = ${X} each step takes a width of about 2.8 x / γ = ${fmt(2.8 * res, 2)} to climb.`
          : 'No zeros yet, only the orange curve. Press + or Space to add them.';
      }
    }
    const showError = state.lower5 === 'error';
    const k = showError || !used ? null : Math.min(state.pick5 ?? used - 1, used - 1);
    const over = drawZeroStrip(used, k);
    $('newest5').hidden = showError || state.pick5 == null;
    if (showError) {
      const { ctx, w, h } = G.prepare($('c5b'));
      const box = BOX(w, h);
      const err = (ys) => Array.from(s.xs, (x, i) => primes.pi(x) - ys[i]);
      const e0 = err(s.smooth), e = err(values);
      let big = 0.6;
      e0.forEach((v, i) => { if (s.xs[i] >= a && s.xs[i] <= b) big = Math.max(big, Math.abs(v)); });
      const map = zAxes('c5b', ctx, box, a, b, -big * 1.4, big * 1.4, { xLabel: 'x' });
      ctx.save();
      G.clip(ctx, box);
      G.curve(ctx, map, s.xs, e0, used ? INK.smooth + '88' : INK.smooth, 1.2);
      if (used) G.curve(ctx, map, s.xs, e, INK.approx, 1.5);
      const hx = hoverX('c5b');
      cursor(ctx, map, hx);
      ctx.restore();
      legend(ctx, box, [[INK.smooth, 'π(x) − formula, no zeros'], ...(used ? [[INK.approx, `with ${used} pair${used === 1 ? '' : 's'}`]] : [])]);
      const r0 = rmsError(s.xs, s.smooth, a, b);
      if (hx != null && hx >= 2) {
        const i = nearest(s.xs, hx);
        $('r5b').innerHTML = `At x = <b>${fmt(s.xs[i], 2)}</b>: π(x) − formula = <b>${signed(e[i], 3)}</b>${used ? `, and ${signed(e0[i], 3)} without zeros` : ''}`;
      } else if (!used) $('r5b').innerHTML = `Typical error across the graph: <b>${fmt(r0, 3)}</b> with no zeros (the root mean square).`;
      else {
        const r = rmsError(s.xs, values, a, b), before = rmsError(s.xs, s.sum(used - 1), a, b);
        $('r5b').innerHTML = `Typical error across the graph (the root mean square): <b>${fmt(r, 3)}</b>, against ${fmt(r0, 3)} with no zeros. The newest pair made it ${r <= before ? 'smaller' : 'larger'}.`;
      }
      return;
    }
    {
      const { ctx, w, h } = G.prepare($('c5b'));
      const box = BOX(w, h);
      if (used === 0) {
        zAxes('c5b', ctx, box, a, b, -1, 1, { xLabel: 'x' });
        ctx.save();
        ctx.fillStyle = INK.muted;
        ctx.textAlign = 'center';
        ctx.fillText('Add a pair of zeros to see its wave', (box.left + box.right) / 2, (box.top + box.bottom) / 2 - 12);
        ctx.restore();
        $('r5b').textContent = '';
        return;
      }
      const g = ZEROS[k];
      const wave = s.wave(k);
      let big = 0;
      for (let i = 0; i < wave.length; i++) if (s.xs[i] >= a && s.xs[i] <= b) big = Math.max(big, Math.abs(wave[i]));
      big = big || 1;
      const map = zAxes('c5b', ctx, box, a, b, -big * 1.15, big * 1.15, { xLabel: 'x' });
      ctx.save();
      G.clip(ctx, box);
      // The envelope of the main (n = 1) term: 2 sqrt(x) / (|rho| log x).
      const mod = Math.hypot(0.5, g);
      for (const sgn of [1, -1]) G.fn(ctx, map, (x) => (x >= 2 ? sgn * 2 * Math.sqrt(x) / (mod * Math.log(x)) : NaN), '#ff8fc855', 1, [4, 4], 2, X);
      if (k > 0) G.curve(ctx, map, s.xs, s.wave(k - 1), '#ff8fc840', 1.2);
      G.curve(ctx, map, s.xs, wave, INK.wave, 1.6);
      const hx = hoverX('c5b');
      cursor(ctx, map, hx);
      ctx.restore();
      ctx.save();
      ctx.font = G.FONT;
      const slim = box.right - box.left < 330;
      const note = slim ? (k > 0 ? `faint: pair ${k}` : '') : k > 0 ? `faint: pair ${k}; dashed: ± 2√x / (|ρ| log x)` : 'dashed: ± 2√x / (|ρ| log x)';
      ctx.fillStyle = '#0b0e14cc'; // a backdrop, so that the labels stay readable over a dense wave
      ctx.fillRect(box.left + 4, box.top + 1, Math.max(ctx.measureText(note).width, slim ? 130 : 230) + 10, note ? 38 : 20);
      ctx.fillStyle = INK.text;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`${slim ? 'Pair' : 'Wave of pair'} ${k + 1}: ${slim ? '' : 'ρ = '}½ ± ${fmt(g, 3)}i`, box.left + 8, box.top + 4);
      ctx.fillStyle = INK.muted;
      ctx.fillText(note, box.left + 8, box.top + 22);
      ctx.restore();
      if (over != null && over !== k) $('r5b').innerHTML = `Pair <b>${over + 1}</b>: ½ ± ${fmt(ZEROS[over], 2)}i. Press to see its wave.`;
      else if (hx != null && hx >= 2) {
        const i = nearest(s.xs, hx);
        $('r5b').innerHTML = `At x = <b>${fmt(s.xs[i], 2)}</b> the pair ½ ± ${fmt(g, 2)}i adds <b>${signed(wave[i], 4)}</b> to the count`;
      } else {
        $('r5b').innerHTML = `Its period in log x is 2π/γ = ${fmt(2 * Math.PI / g, 4)}: near x = ${X} one swing spans about ${fmt(2 * Math.PI * X / g, 2)} in x.`;
      }
    }
  }

  // ------------------------------------------------------------ step 16: the gaps between zeros
  const GAPS = globalThis.Side.zeroGaps(ZEROS, Zt.zeroCountSmooth);
  const GAP_BIN = 0.2, GAP_MAX = 3, STRIP = 30;
  // Points placed by chance along the strip, the same on every visit.
  const CHANCE = (() => {
    let seed = 1859;
    return Array.from({ length: STRIP + 1 }, () => (seed = (seed * 48271) % 2147483647) / 2147483647);
  })();
  $('gapsN').addEventListener('input', (e) => { state.gapsN = Number(e.target.value); redraw(); });
  track('c6');
  function drawGaps() {
    const S = globalThis.Side, gaps = GAPS.slice(0, state.gapsN - 1), n = gaps.length;
    $('gapsNout').textContent = state.gapsN;
    {
      // The strips: the last zeros used, on a scale where the average gap is 1, and chance.
      const { ctx, w } = G.prepare($('c6a'));
      const left = 8, right = w - 8;
      let at = 0;
      const run = [0, ...gaps.slice(-STRIP).map((g) => (at += g))];
      const row = (y, label, colour, places) => {
        ctx.fillStyle = colour;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(label, left, y);
        ctx.strokeStyle = INK.line;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(left, y + 31.5); ctx.lineTo(right, y + 31.5); ctx.stroke();
        ctx.strokeStyle = colour;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (const t of places) { const x = left + t * (right - left); ctx.moveTo(x, y + 20); ctx.lineTo(x, y + 43); }
        ctx.stroke();
      };
      row(2, `Zeros ${state.gapsN - STRIP} to ${state.gapsN}`, INK.wave, run.map((t) => t / at));
      row(56, `${STRIP + 1} points placed by chance`, INK.muted, CHANCE);
    }
    const { ctx, w, h } = G.prepare($('c6'));
    const box = BOX(w, h, 46, 40);
    const bins = new Array(Math.round(GAP_MAX / GAP_BIN)).fill(0);
    for (const g of gaps) bins[Math.min(bins.length - 1, Math.floor(g / GAP_BIN))]++;
    // Heights are the share of all gaps that falls in each bar.
    const share = bins.map((c) => c / n), top = Math.max(0.24, ...share) * 1.12;
    const map = G.axes(ctx, box, 0, GAP_MAX, 0, top, { yFormat: (v) => `${Math.round(v * 100)}%` });
    maps.c6 = map;
    const hx = hoverX('c6'), on = hx == null ? -1 : Math.min(bins.length - 1, Math.floor(hx / GAP_BIN));
    ctx.save();
    G.clip(ctx, box);
    share.forEach((v, i) => {
      const x0 = map.X(i * GAP_BIN) + 1, x1 = map.X((i + 1) * GAP_BIN) - 1;
      ctx.fillStyle = INK.wave;
      ctx.globalAlpha = i === on ? 0.85 : 0.5;
      ctx.fillRect(x0, map.Y(v), x1 - x0, map.Y(0) - map.Y(v));
    });
    ctx.globalAlpha = 1;
    G.fn(ctx, map, (s) => S.gapChance(s) * GAP_BIN, INK.muted, 1.8, [6, 5]);
    G.fn(ctx, map, (s) => S.gapMatrix(s) * GAP_BIN, INK.exact, 2.2);
    ctx.restore();
    ctx.save();
    ctx.font = G.FONT;
    ctx.fillStyle = INK.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('size of the gap (1 is the average)', (box.left + box.right) / 2, h - 1);
    // Label the lines at the right, where there is room.
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    [['The zeros', INK.wave], ['Random matrices', INK.exact], ['Chance (dashed)', INK.muted]].forEach(([text, colour], i) => {
      ctx.fillStyle = colour;
      ctx.fillText(text, box.right - 6, box.top + 4 + i * 18);
    });
    ctx.restore();
    const pc = (v) => `${fmt(v * 100, 1)}%`;
    if (on >= 0) {
      const a = on * GAP_BIN, b = a + GAP_BIN;
      $('r6').innerHTML = `Gaps from ${fmt(a, 1)} to ${fmt(b, 1)} of the average: <b>${bins[on]}</b> of ${n}, or <b>${pc(share[on])}</b>. Random matrices: ${pc(S.gapMatrixUpTo(b) - S.gapMatrixUpTo(a))}. Chance: ${pc(Math.exp(-a) - Math.exp(-b))}.`;
    } else {
      $('r6').innerHTML = `${n} gaps. The smallest is <b>${fmt(Math.min(...gaps), 2)}</b> of the average and the largest <b>${fmt(Math.max(...gaps), 2)}</b>. Point at a bar for its numbers.`;
    }
  }

  // ------------------------------------------------------------ what to watch for
  function watchText() {
    switch (stepId()) {
      case 'overview': {
        const K = state.zeros0;
        if (K === 0) return 'With no zeros the orange curve has no steps at the primes. It follows the staircase on average, as Gauss\'s guess does, but it knows nothing about where each prime is. Add pairs of zeros with the slider, + or the play button.';
        if (K < 10) return `${K === 1 ? 'One pair' : K + ' pairs'} of zeros: the first waves make the curve swing above and below the orange one, with bumps near the first primes.`;
        if (K < 100) return `${K} pairs: the curve climbs in steps near the first primes. Each climb gets wider further along, so up to 1000 (“Show all”) the steps are still blurred. More pairs sharpen them.`;
        const end = zoom.c0 ? zoom.c0.b : OVERVIEW_X, width = 2.8 * end / ZEROS[K - 1];
        if (width > 2) return `With ${K} pairs each climb takes a width of about ${fmt(width, 1)} at x = ${fmt(end, 0)}, and less further left. Primes closer together than that still blur into one step.`;
        return `With ${K} pairs the curve climbs by one at each prime in view and passes through the middle of each jump: the count of primes, rebuilt from the zeros of ζ.`;
      }
      case 'primes': {
        const k = state.sieve;
        if (k === 0) return 'Each round crosses out the multiples of the next prime, starting from its square: smaller multiples, like 2 × 3 and 3 × 3 for the prime 3, were already crossed out by smaller primes.';
        if (k < SIEVE_PRIMES.length) return `Round ${k}: the multiples of ${SIEVE_PRIMES[k - 1]} (from ${SIEVE_PRIMES[k - 1] ** 2}) are crossed out in their own colour. A number keeps the colour of the first prime that crossed it out, its smallest prime factor.`;
        return 'After 2, 3, 5 and 7 nothing is left to cross out, because 11² = 121 is already past 120. The 30 survivors are exactly the primes up to 120.';
      }
      case 'counting': {
        if (state.range1 <= 30) return 'Each prime adds a step of height one, at irregular places: 23 to 29 is a gap of six, while 29 and 31 are twins.';
        if (state.range1 <= 100) return 'The staircase runs a little below Li(x), never far from it. It stays below for as far as anyone has computed, yet Littlewood proved in 1914 that it eventually crosses above, and back, infinitely often.';
        return 'From far away the staircase looks like a smooth curve, and Li(x) follows it closely while x / log x falls behind (tick it). The prime number theorem says π(x) / Li(x) tends to 1; Riemann\'s formula says exactly what the difference is.';
      }
      case 'euler': {
        if (state.s1 < 1.15) return 'Slide s close to 1 and neither curve settles: ζ(s) becomes infinite at s = 1 (a pole, more on this below). That is Euler\'s proof that there are infinitely many primes, since a product over finitely many would stay finite there.';
        return `The sum over all whole numbers (white) and the product over primes only (blue) creep up to the same dashed line, ζ(${state.s1.toFixed(2)})${Math.abs(state.s1 - 2) < 0.005 ? ' = π²/6' : ''}: two descriptions of one function. The product gets there sooner, because each prime's factor already includes all of its powers.`;
      }
      case 'complex': return globalThis.Journeys.watch('arrows', 2);
      case 'around': return globalThis.Journeys.watch('cut', 1);
      case 'loop': return globalThis.Journeys.watch('keyhole', 1);
      case 'mirror': return globalThis.Journeys.watch('pushout', 1);
      case 'plane': {
        if (state.hardy2) return 'Z(t) (pink) is a real function: it crosses zero at each zero on the critical line, and |Z(t)| equals |ζ(½ + it)|. With σ at 0.50, the blue line covers the pink one wherever Z(t) is positive. A sign change of a real function cannot miss the line, which is how such zeros are found and checked.';
        if (Math.abs(state.sigma2 - 0.5) > 0.004) {
          const least = maps.c2b ? maps.c2b.least : NaN;
          return `Off the critical line the dips in |ζ| stay above zero: along Re s = ${state.sigma2.toFixed(2)} the smallest value in view is ${fmt(least, 3)}. Move σ back to 0.50 (or tap the dashed line) and every dip reaches zero.`;
        }
        if (state.region2 === 'wide') return 'Look for points where every colour meets: those are zeros. The trivial zeros sit at −2, −4, −6 … on the real axis; all the others line up on the dashed critical line Re s = ½. The first one above the real line is marked ρ, and its partner ρ̄ is the same distance below. At s = 1 the colours circle the other way round: the pole.';
        if (state.height2 >= 100) {
          const T = state.height2 + 20;
          return `Higher up the zeros crowd together: near height ${T} there are about log(T/2π)/2π ≈ ${fmt(Math.log(T / (2 * Math.PI)) / (2 * Math.PI), 2)} per unit of height. Every one found so far, more than ten trillion, is on the line.`;
        }
        return 'In the strip the colour picture has zeros only on the dashed line, and on the right |ζ(½ + it)| touches zero at each one. The pattern is symmetric about the line, as the functional equation requires.';
      }
      case 'staircase': return globalThis.Journeys.watch('layers', 1);
      case 'back': return globalThis.Journeys.watch('rebuild', 1);
      case 'logzeta': return globalThis.Journeys.watch('logz', 1);
      case 'pole': return globalThis.Journeys.watch('fold', 1);
      case 'jfun': {
        const N = state.terms3, maxN = Math.floor(Math.log2(state.range3));
        if (N === 1) return 'With one term the blue staircase is J(x) itself. It climbs 1 at each prime, ½ at prime squares (4, 9, 25 …), ⅓ at cubes (8, 27 …), ¼ at 16 and 81, so it runs above π(x).';
        if (N >= maxN) return `With n up to ${maxN}, every later term is zero (x${root('n')} < 2), so the blue staircase is exactly π(x): steps of height one at the primes, and none at the prime powers.`;
        const mu = P.mobius(N);
        if (!mu) return `μ(${N}) = 0, since ${N} has a square factor: this term adds nothing. Keep going.`;
        return `The newest term, ${mu > 0 ? '+' : '−'}J(x${root(N)})/${N} (pink), ${mu < 0 ? 'removes' : 'puts back'} the steps at ${N === 2 ? 'squares' : N === 3 ? 'cubes' : `${N}th powers`} of prime powers that the earlier terms ${mu < 0 ? 'over-counted' : 'took away twice'}. Watch the blue staircase's extra steps disappear.`;
      }
      case 'explicit': {
        const K = state.zeros4;
        if (K === 0) return 'With no zeros the orange curve, Li(x) − log 2 + the small integral, runs through the middle of J\'s staircase but has no steps at all. Add zeros with the slider or the + key.';
        if (K < 20) return `Each pair of zeros adds one wave. With ${K} the blue curve wobbles around the staircase, and steps start to show at the smallest prime powers, where the waves are widest in x.`;
        if (K < 200) return `With ${K} pairs the steps sharpen. Look at either side of each jump: the curve overshoots and rings (the side journey on building steps from waves, below, explains why), and passes through the midpoint of the jump.`;
        return `With ${K} pairs the formula and J(x) agree everywhere except right at the jumps. The table adds up the pieces at the chosen x; their total matches J(x) to a few hundredths.`;
      }
      case 'zeros': {
        const K = state.zeros5;
        if (state.lower5 === 'error' && K > 0) return 'The error jumps up by 1 at each prime and slides back between primes, because the blue curve cannot jump. More pairs of zeros squeeze the slides towards the primes, so the error stays near 0 for longer. It does not fall with every single pair: watch the number under the graph as you add them.';
        if (state.pick5 != null) return `The lower graph shows the wave of pair ${state.pick5 + 1}, the pink dot. Try dots higher and lower in the strip: the higher the zero, the faster and the smaller its wave. In every case the swings get wider as x grows, because those of the main wave are evenly spaced in log x.`;
        if (K === 0) return 'With no zeros the orange curve has no steps at the primes, but it is already close to the staircase, much closer than Gauss\'s Li(x) (tick it to compare). Press Space or + to add the zeros, one pair at a time.';
        if (K === 1) return 'One pair of zeros, ½ ± 14.13i, adds the wave below. It is one main wave, whose swings are evenly spaced in log x, with some slower ones that bend it out of shape. Already the curve bulges up where the first primes are.';
        if (K < 30) return `${K} pairs: the waves are adding up to rough steps at the first primes, while further right the curve is still a blur. Each new wave is faster and slightly smaller.`;
        if (K < 300) return `With ${K} pairs each step takes a width of about ${fmt(2.8 * state.range5 / ZEROS[K - 1], 1)} to climb at x = ${state.range5}, and less further left. Primes closer together than that still blur into one step.`;
        return `With ${K} pairs the blue curve climbs by one at each prime and passes through the middle of each jump. The primes have been rebuilt from the zeros of ζ alone.`;
      }
      case 'gaps': {
        const g = GAPS.slice(0, state.gapsN - 1), small = g.filter((v) => v < 0.25).length;
        const start = `Look at the left end of the graph. Of the ${g.length} gaps, ${small === 0 ? 'none is' : small === 1 ? 'only one is' : `only ${small} are`} less than a quarter of the average, where chance would give about ${Math.round(g.length * (1 - Math.exp(-0.25)))}. The zeros keep their distance.`;
        return start + (state.gapsN < 400 ? ' With so few zeros the bars are rough; use more and they settle towards the white curve.' : ' There are few very long gaps either, so the zeros are spread more evenly than chance would place them.');
      }
    }
    return '';
  }

  // ------------------------------------------------------------ keyboard
  function nudge(dir, big) {
    const k = big ? 10 : 1;
    switch (stepId()) {
      case 'overview': setZeros0(state.zeros0 + dir * k); break;
      case 'primes': setSieve(state.sieve + dir * (big ? 4 : 1)); break;
      case 'euler': { const v = Math.max(1.02, Math.min(4, Math.round((state.s1 + dir * 0.05 * k) * 100) / 100)); state.s1 = v; $('s1').value = v; break; }
      case 'complex': globalThis.Journeys.nudge('arrows', 2, dir, big); break;
      case 'around': globalThis.Journeys.nudge('cut', 1, dir, big); break;
      case 'loop': globalThis.Journeys.nudge('keyhole', 1, dir, big); break;
      case 'mirror': globalThis.Journeys.nudge('pushout', 1, dir, big); break;
      case 'plane': setSigma(Math.max(0, Math.min(1, Math.round((state.sigma2 + dir * 0.01 * k) * 100) / 100))); break;
      case 'staircase': globalThis.Journeys.nudge('layers', 1, dir, big); break;
      case 'back': globalThis.Journeys.nudge('rebuild', 1, dir, big); break;
      case 'logzeta': globalThis.Journeys.nudge('logz', 1, dir, big); break;
      case 'pole': globalThis.Journeys.nudge('fold', 1, dir, big); break;
      case 'jfun': { const v = Math.max(1, Math.min(Math.floor(Math.log2(state.range3)), state.terms3 + dir)); state.terms3 = v; $('terms3').value = v; break; }
      case 'explicit': { const v = Math.max(0, Math.min(ZEROS.length, state.zeros4 + dir * k)); state.zeros4 = v; $('zeros4').value = v; break; }
      case 'zeros': setZeros5(state.zeros5 + dir * k); break;
      case 'gaps': { const v = Math.max(50, Math.min(ZEROS.length, state.gapsN + dir * 10 * k)); state.gapsN = v; $('gapsN').value = v; break; }
    }
    redraw();
  }
  let oneAt = -Infinity;
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    const typing = t.closest && t.closest('input[type=text], input[type=number], textarea, select');
    if (typing) return;
    const onSlider = t.matches && t.matches('input[type=range], input[type=radio]');
    if (/^[0-9]$/.test(e.key)) {
      // 1 then 0 to 6, typed quickly, is step 10 to 16.
      const two = e.key <= '6' && e.timeStamp - oneAt < 900;
      oneAt = e.key === '1' && !two ? e.timeStamp : -Infinity;
      setStep(two ? 10 + Number(e.key) : Number(e.key)); e.preventDefault(); return;
    }
    if (e.key === '?') { $('help').togglePopover(); e.preventDefault(); return; }
    if (state.journey) {
      const j = state.journey;
      if (e.key === 'Escape' && !$('help').matches(':popover-open')) { leaveJourney(); e.preventDefault(); return; }
      if (!onSlider && e.key === 'ArrowRight') { moveStop(1); e.preventDefault(); return; }
      if (!onSlider && e.key === 'ArrowLeft') { moveStop(-1); e.preventDefault(); return; }
      const nudges = { '+': [1, false], '=': [1, false], '-': [-1, false], _: [-1, false], ']': [1, true], '[': [-1, true] };
      if (nudges[e.key]) { globalThis.Journeys.nudge(j.id, j.stop, ...nudges[e.key]); e.preventDefault(); }
      return;
    }
    if (!onSlider && e.key === 'ArrowRight') { setStep(state.step + 1); e.preventDefault(); return; }
    if (!onSlider && e.key === 'ArrowLeft') { setStep(state.step - 1); e.preventDefault(); return; }
    if (e.key === '+' || e.key === '=') { nudge(1, false); e.preventDefault(); return; }
    if (e.key === '-' || e.key === '_') { nudge(-1, false); e.preventDefault(); return; }
    if (e.key === ']') { nudge(1, true); e.preventDefault(); return; }
    if (e.key === '[') { nudge(-1, true); e.preventDefault(); return; }
    if (e.key === ' ' && stepId() === 'zeros' && !t.closest('button')) { setPlaying(!state.playing); e.preventDefault(); }
  });

  const DRAW = {
    overview: drawOverview,
    primes: () => { drawPrimes(); drawEuclid(); },
    counting: drawCounting,
    // Step 3 shows Euler's product built up in four figures (drawn by journeys.js), then the two sides compared.
    euler: () => {
      drawEuler();
      for (const n of [1, 2, 3, 4]) {
        globalThis.Journeys.draw('euler', n);
        const t = globalThis.Journeys.watch('euler', n);
        if ($('ew' + n).textContent !== t) $('ew' + n).textContent = t;
      }
    },
    // Step 4 shows the series as chains of arrows; step 7 has the stretched loop and the mirror (all drawn by journeys.js).
    complex: () => {
      globalThis.Journeys.draw('arrows', 1);
      const t = globalThis.Journeys.watch('arrows', 1);
      if ($('aw1').textContent !== t) $('aw1').textContent = t;
      globalThis.Journeys.draw('arrows', 2);
    },
    around: () => {
      globalThis.Journeys.draw('turn', 1);
      const t = globalThis.Journeys.watch('turn', 1);
      if ($('tw1').textContent !== t) $('tw1').textContent = t;
      globalThis.Journeys.draw('cut', 1);
    },
    loop: () => globalThis.Journeys.draw('keyhole', 1),
    mirror: () => {
      globalThis.Journeys.draw('pushout', 1);
      globalThis.Journeys.draw('mirror', 1);
      const t = globalThis.Journeys.watch('mirror', 1);
      if ($('mw1').textContent !== t) $('mw1').textContent = t;
    },
    plane: () => drawStep2(),
    staircase: () => {
      globalThis.Journeys.draw('powers', 1);
      const t = globalThis.Journeys.watch('powers', 1);
      if ($('pw1').textContent !== t) $('pw1').textContent = t;
      globalThis.Journeys.draw('layers', 1);
    },
    back: () => {
      globalThis.Journeys.draw('switch', 1);
      const t = globalThis.Journeys.watch('switch', 1);
      if ($('sw1').textContent !== t) $('sw1').textContent = t;
      globalThis.Journeys.draw('rebuild', 1);
    },
    logzeta: () => globalThis.Journeys.draw('logz', 1),
    pole: () => globalThis.Journeys.draw('fold', 1),
    explicit() {
      globalThis.Journeys.draw('waves', 1);
      const t = globalThis.Journeys.watch('waves', 1);
      if ($('ww1').textContent !== t) $('ww1').textContent = t;
      globalThis.Journeys.draw('terms', 1);
      drawStep4();
    }, jfun: drawStep3, zeros: drawStep5, gaps: drawGaps,
  };

  // ------------------------------------------------------------ frame loop
  function frame(now) {
    if (state.playing) {
      const dt = (now - playClock) / 1000;
      const player = PLAYERS[stepId()], count = player.count();
      const add = Math.floor(dt * playRate(count));
      if (add > 0) {
        playClock = now;
        // Don't run ahead of the computation.
        player.set(Math.min(count + add, Math.max(count, player.series().ready() + 1)));
        if (player.count() >= ZEROS.length) setPlaying(false);
      }
      dirty = true;
    }
    if (dirty) {
      dirty = false;
      $('progress').textContent = '';
      let text;
      if (state.journey) {
        $('ww1').textContent = ''; // on the journey this note is in the "what to watch for" box
        globalThis.Journeys.draw(state.journey.id, state.journey.stop);
        text = globalThis.Journeys.watch(state.journey.id, state.journey.stop);
      } else {
        if (DRAW[stepId()]) DRAW[stepId()]();
        text = watchText();
      }
      text = text || '';
      if ($('watchText').textContent !== text) $('watchText').textContent = text;
    } else if (!state.journey && (stepId() === 'overview' || stepId() === 'explicit' || stepId() === 'zeros')) {
      // Work ahead on the waves while nothing else is happening.
      let s = stepId() === 'explicit' ? series('J', state.range4) : series('pi', stepId() === 'overview' ? OVERVIEW_X : state.range5);
      // On the overview, first the stretch in view, then the whole range.
      if (stepId() === 'overview' && zoomed('c0') && fine && fine.s.ready() < ZEROS.length) s = fine.s;
      if (s.precompute(8) && s.ready() % 50 === 0) dirty = true;
    }
    requestAnimationFrame(frame);
  }

  // ------------------------------------------------------------ maths typesetting
  // Where KaTeX's stylesheet could not load (some hosts block it), render MathML
  // only, which browsers typeset themselves, instead of unstyled KaTeX HTML.
  function katexStyled() {
    const probe = document.createElement('span');
    probe.className = 'katex';
    probe.innerHTML = '<span class="katex-mathml"></span>';
    document.body.append(probe);
    const ok = getComputedStyle(probe.firstChild).position === 'absolute';
    probe.remove();
    return ok;
  }
  function renderTex() {
    if (!globalThis.katex) return;
    const output = katexStyled() ? 'htmlAndMathml' : 'mathml';
    for (const el of all('.tex:not(.katex-done)')) {
      try {
        globalThis.katex.render(el.textContent, el, { displayMode: el.classList.contains('display'), throwOnError: false, output });
        el.classList.add('katex-done');
      } catch (err) { /* leave the TeX source showing */ }
    }
  }
  document.addEventListener('DOMContentLoaded', renderTex);
  addEventListener('load', renderTex);

  new ResizeObserver(redraw).observe(document.body);
  all('canvas').forEach((c) => new ResizeObserver(redraw).observe(c));

  // Restore controls from the page (a reload keeps form values in some browsers).
  for (const name of ['range1', 'range3', 'range4', 'range5', 'region2', 'paint2']) {
    const v = checkedValue(name);
    state[name] = /^\d+$/.test(v) ? Number(v) : v;
  }
  state.s1 = Number($('s1').value); state.sigma2 = Number($('sigma2').value); state.height2 = Number($('height2').value);
  state.terms3 = Number($('terms3').value); state.zeros4 = Number($('zeros4').value); state.zeros5 = Number($('zeros5').value); state.zeros0 = Number($('zeros0').value);
  state.showLi1 = $('showLi1').checked; state.showXlog1 = $('showXlog1').checked;
  state.marks2 = $('marks2').checked; state.hardy2 = $('hardy2').checked;
  state.smooth5 = $('smooth5').checked; state.li5 = $('li5').checked; state.lower5 = checkedValue('lower5');
  // Move each figure into the slot below the text that introduces it. A journey
  // stop without a slot of its own gets one at its end.
  for (const fig of all('#figures .view')) {
    const key = fig.dataset.fig || fig.dataset.stop;
    let slot = document.querySelector(`.slot[data-fig="${key}"]`);
    if (!slot) {
      const section = document.querySelector(`.stop[data-stop="${key}"]`);
      if (!section) continue;
      slot = document.createElement('div');
      slot.className = 'slot';
      slot.dataset.fig = key;
      section.insertBefore(slot, null);
    }
    slot.append(fig);
  }
  // Tell screen readers which line or table gives the values of each graph: the
  // next one in its figure, or failing that the last.
  all('.view canvas').forEach((c) => {
    const texts = [...c.closest('.view').querySelectorAll('.readout[id], table[id], [aria-live][id]')];
    const text = texts.find((el) => c.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) || texts.at(-1);
    if (text) c.setAttribute('aria-describedby', text.id);
  });
  // The first Tab stop passes over the step bar. The address is left alone, because it names the step.
  $('skip').addEventListener('click', (e) => {
    e.preventDefault();
    const heading = state.journey ? $('journeyTitle') : document.querySelector('.note.active h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    scrollTo(0, 0);
  });
  // Keep the stop list of a journey just under the bar.
  const barHeight = () => document.documentElement.style.setProperty('--bar-h', `${$('bar').offsetHeight}px`);
  new ResizeObserver(barHeight).observe($('bar'));
  globalThis.Journeys.init({ $, G, INK, P, state, redraw, track, hoverX, cursor, legend, maps, primes, minus, signed });
  route(false);
  requestAnimationFrame(frame);
})();
