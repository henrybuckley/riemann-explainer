// Side journeys: short detours, in parts, off the main steps. Each part has
// its notes and its picture in index.html (data-stop="journey/n"); this file
// draws the pictures and writes the "what to watch for" notes. app.js owns the
// navigation and calls init(), draw(), watch() and nudge().
(function (root) {
  'use strict';

  const JOURNEYS = {
    logs: {
      title: 'Logarithms and e',
      stops: ['What a logarithm is', 'Why the natural log, and e', 'Why primes thin out like 1/log x'],
    },
    eitheta: {
      title: 'Euler’s formula: e^(iθ) = cos θ + i sin θ',
      stops: ['Many small turns', 'cos θ and sin θ'],
    },
    fourier: {
      title: 'Building steps from waves',
      stops: ['A square wave from smooth waves', 'The overshoot at a jump'],
    },
    area: {
      title: 'Li(x) as an area',
      stops: ['Area under a curve', 'The area that counts primes'],
    },
    gamma: {
      title: 'The Γ function',
      stops: ['Factorials between the whole numbers', 'Going backwards: the poles', 'Γ in the complex plane'],
    },
    reflect: {
      title: 'The reflection formula',
      stops: ['Γ times its mirror image', 'The proof, round a loop'],
    },
    sizes: {
      title: '“~” and error bounds',
      stops: ['What “~” means', '“At most a constant times √x log x”', 'Comparing growth on a log chart'],
    },
    loops: {
      title: 'Loops, and why they can be moved',
      stops: ['Adding up round a loop', 'Analytic functions', 'A loop with no pole inside', 'Moving a loop'],
    },
    perron: {
      title: 'A step from an integral',
      stops: ['The line cut off'],
    },
    pieces: {
      title: 'The explicit formula: the details',
      stops: ['The trivial zeros', 'A constant for each zero', 'Two pieces that need integrating by parts'],
    },
    bend: {
      title: 'From the pole to Li(x): the details',
      stops: ['Why the huge arcs add nothing', 'Getting past 0', 'Why 1/log t?'],
    },
    complex: {
      title: 'Complex numbers and the plane',
      stops: ['A number called i', 'Multiplying turns and stretches', 'Reading the colour pictures'],
    },
    geometric: {
      title: 'Geometric series: adding up infinitely many terms',
      stops: ['Halves, quarters, eighths…', 'When it works, and when it doesn’t', 'Each prime’s factor'],
    },
    logseries: {
      title: 'From the geometric series to a logarithm',
      stops: ['A careful proof'],
    },
    fta: {
      title: 'Why factorisation into primes is unique',
      stops: ['Every number splits into primes', 'Why “only one way” isn’t obvious', 'The reason: Euclid’s lemma'],
    },
    expand: {
      title: 'How multiplying out gives every whole number',
      stops: ['One term from each bracket', 'Choices that never stop'],
    },
    continuation: {
      title: 'How a formula can reach where the series cannot',
      stops: ['One function, two formulas', 'Taking ζ past s = 1'],
    },
    realline: {
      title: 'ζ along the whole real line',
      stops: ['Three formulas, one curve', 'ζ(−1) and 1 + 2 + 3 + ⋯'],
    },
    integral: {
      title: 'Riemann’s integral',
      stops: ['Each term as an area', 'Adding up the areas'],
    },
    checks: {
      title: 'Checking the argument',
      stops: ['Shrinking the circle', 'The choice of angle', 'Is it still ζ?'],
    },
    hankel: {
      title: 'The mirror in detail',
      stops: ['Why the stretched loop dies away', 'Balancing the two sides'],
    },
    mobius: {
      title: 'Why Möbius inversion works',
      stops: ['μ cancels over divisors', 'Undoing the sum over powers'],
    },
    product: {
      title: 'Why ξ factors over its zeros',
      stops: ['Polynomials factor over their roots', 'An infinite product: Euler’s sine', 'ξ rebuilt from its zeros'],
    },
    waves: {
      title: 'Why each zero makes a wave',
      stops: ['x^ρ goes round in circles', 'A pair of zeros makes a real wave', 'If a zero were off the line'],
    },
  };

  let h; // helpers from app.js
  let S, Zt, ZEROS, G, INK, P, E;
  const js = {
    euP: 2, euS: 1, euK: 4,
    exN: 12, exK: 4, exS: 1,
    faN: 360, faFirst: null, faPick: 441, faP: 4, faA: 10, faB: 14,
    euPrime: 2, euS3: 2,
    arS1: 1.2, arT1: 0, arN1: 20, arS2: 1.2, arT2: 5, arN2: 60, arZ2: 0, arAlt: false,
    inS: 2, inN: 1, inS2: 2, inK: 1,
    pwX: 10, lyS: 2, lyN: 3, swY: 4, swR: 1, rbT: 10, tmK: 50, lzM: 2, lzK: 3, tmOn: [true, true, true, true, true],
    tuA: 0.5, tuU: 1, cuNeg: true, cuU: 0.2, khS: 1.5, khR: 1, poS: -1.5, poN: 0,
    coShow: 'series', coN: 8, coTerms: 0.6, coScale: 1,
    moPick: 12, moX: 100,
    waZero: 0, waX: 22, waK: 1, waBeta: 0.75, waB1: 0.5, waPlay: false,
    cxA: 2, cxB: 1, cxAdd: false, cxW: 'i', cxK: 1, cxN: 1,
    lgM: 2, lgK: 4, lgB: 2, lgX: 3,
    etT: 1.5, etN: 4, etT2: 1,
    foN: 3, foParts: true, foN2: 10,
    arN: 4, arWhere: 0.5, arX: 2,
    gaS: 3, gaS2: -1.5, gaF: 1, gaP: -2, gaR: 0.3, gaL: 0.3, gaC: -0.3, // the radius is 10^gaC
    miZ: 1, miV: 0,
   
    szK: 6, szC: -1, szK3: 12,
    loF: 'sq', loH: 0.6, loA: 0.5, loG: 'sq', loN: 3, loC: -1, loR: 0.8, loW: 0,
    ctA: 0, ctU: 0.6, ctT: 10, ctB: 0, ctR: 0, ctF: 100,
    geN: 3, geR: 0.5, geP: 2, geS: 1, geQ: 0.8, geM: 3,
    roots: [[1.2, 0], [-0.6, 1], [-0.6, -1]], drag: null, prN: 2, prK: 3, prTail: false,
  };
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = (n) => String(n).split('').map((c) => SUP[c] || c).join('');
  const factorText = (n) => (n === 1 ? '1' : S.factorise(n).map(([p, e]) => (e > 1 ? `${p}${sup(e)}` : `${p}`)).join(' · '));
  let PRIMES100;

  function init(helpers) {
    h = helpers;
    ({ G, INK } = h);
    S = root.Side; Zt = root.Zeta; ZEROS = root.ZEROS; P = root.Primes; E = root.Explicit;
    PRIMES100 = S.primesUpTo(100);
    const { $ } = h;
    const num = (id, key, f = Number) => $(id).addEventListener('input', (e) => { js[key] = f(e.target.value); h.redraw(); });
    const radio = (name, key, f = Number) => document.querySelectorAll(`input[name=${name}]`).forEach((el) =>
      el.addEventListener('change', () => { js[key] = f(document.querySelector(`input[name=${name}]:checked`).value); h.redraw(); }));
    radio('euP', 'euP'); num('euS', 'euS'); num('euK', 'euK');
    num('euPrime', 'euPrime'); num('euS3', 'euS3');
    num('exN', 'exN'); num('exK', 'exK'); num('exS', 'exS');
    // Unique factorisation.
    num('faN', 'faN'); num('faP', 'faP'); num('faA', 'faA'); num('faB', 'faB');
    h.track('cfa1');
    h.track('cfa2', (p) => { const n = gridHit('cfa2', p); if (n) js.faPick = n; });
    document.querySelectorAll('[data-fap]').forEach((b) => b.addEventListener('click', () => { js.faPick = Number(b.dataset.fap); h.redraw(); }));
    // Step 4: chains of arrows. Step 7: the mirror. Riemann's integral.
    num('arS1', 'arS1'); num('arT1', 'arT1'); num('arN1', 'arN1');
    num('arS2', 'arS2'); num('arT2', 'arT2'); num('arN2', 'arN2'); num('arZ2', 'arZ2');
    radio('arAlt', 'arAlt', (v) => v === '1');
    $('arZero').addEventListener('click', () => {
      Object.assign(js, { arS2: 0.5, arT2: 14.1347, arN2: 500, arAlt: true });
      $('arS2').value = 0.5; $('arT2').value = 14.1347; $('arN2').value = 500;
      document.querySelector('input[name=arAlt][value="1"]').checked = true;
      h.redraw();
    });
    num('inS', 'inS'); radio('inN', 'inN'); num('inS2', 'inS2'); num('inK', 'inK');
    // Steps 9 and 10: J(x) and log zeta.
    num('pwX', 'pwX'); num('lyS', 'lyS'); num('lyN', 'lyN'); num('swY', 'swY'); num('swR', 'swR'); num('rbT', 'rbT'); h.track('crb1'); num('tmK', 'tmK'); h.track('ctm1'); num('lzM', 'lzM'); num('lzK', 'lzK'); h.track('clz1');
    // Which terms to draw: a tick box each, a button for one alone, and one for all.
    const showTerms = (on) => { js.tmOn = on; on.forEach((v, i) => { $(`tmOn${i}`).checked = v; }); h.redraw(); };
    js.tmOn.forEach((_, i) => $(`tmOn${i}`).addEventListener('change', (e) => { js.tmOn[i] = e.target.checked; h.redraw(); }));
    document.querySelectorAll('[data-tmonly]').forEach((b) => b.addEventListener('click', () => showTerms(js.tmOn.map((_, i) => i === Number(b.dataset.tmonly)))));
    $('tmAll').addEventListener('click', () => showTerms(js.tmOn.map(() => true))); h.track('cly1');
    // Steps 5 to 7: Riemann's loop.
    num('tuA', 'tuA'); num('tuU', 'tuU'); radio('cuNeg', 'cuNeg', (v) => v === '1'); num('cuU', 'cuU'); num('khS', 'khS'); num('khR', 'khR'); num('poS', 'poS'); num('poN', 'poN');
    for (const id of ['car1', 'car2', 'cmi1', 'cin1', 'cin2']) h.track(id);
    radio('coShow', 'coShow', String); num('coN', 'coN'); num('coTerms', 'coTerms'); radio('coScale', 'coScale');
    radio('moX', 'moX');
    radio('waZero', 'waZero'); num('waX', 'waX'); num('waB1', 'waB1'); num('waK', 'waK'); num('waBeta', 'waBeta');
    for (const id of ['cex1', 'cex2', 'ce1', 'ce2', 'ce3', 'ce4', 'cc1', 'cc2', 'cc3', 'cm2', 'cw1b', 'cw2', 'cw3']) h.track(id);
    h.track('cm1', (p) => { const n = gridHit('cm1', p); if (n) js.moPick = n; });
    h.track('cw1a');
    $('waPlay').addEventListener('click', () => playWaves(!js.waPlay));
    $('waX').addEventListener('input', () => { if (js.waPlay) playWaves(false); });
    // Complex numbers.
    num('cxA', 'cxA'); num('cxB', 'cxB'); num('cxK', 'cxK'); num('cxN', 'cxN'); radio('cxW', 'cxW', String);
    js.cxAdd = $('cxAdd').checked;
    $('cxAdd').addEventListener('change', (e) => { js.cxAdd = e.target.checked; h.redraw(); });
    for (const id of ['cx1', 'cx2', 'cx3']) h.track(id);
    // Logarithms.
    radio('lgM', 'lgM'); num('lgK', 'lgK'); num('lgB', 'lgB'); num('lgX', 'lgX');
    document.querySelectorAll('[data-lgb]').forEach((b) => b.addEventListener('click', () => { js.lgB = Number(b.dataset.lgb); $('lgB').value = js.lgB; h.redraw(); }));
    for (const id of ['cl1', 'cl2', 'cl3']) h.track(id);
    // Euler's formula.
    num('etT', 'etT'); num('etN', 'etN'); num('etT2', 'etT2');
    document.querySelectorAll('[data-ett]').forEach((b) => b.addEventListener('click', () => { js.etT = Number(b.dataset.ett); $('etT').value = js.etT; h.redraw(); }));
    for (const id of ['ce5', 'ce6']) h.track(id);
    // Building steps from waves.
    num('foN', 'foN'); num('foN2', 'foN2');
    js.foParts = $('foParts').checked;
    $('foParts').addEventListener('change', (e) => { js.foParts = e.target.checked; h.redraw(); });
    for (const id of ['cf1', 'cf2']) h.track(id);
    // Li(x) as an area.
    num('arN', 'arN'); radio('arWhere', 'arWhere'); num('arX', 'arX');
    for (const id of ['ca1', 'ca2']) h.track(id);
    // The Gamma function.
    num('gaS', 'gaS'); num('gaS2', 'gaS2'); radio('gaF', 'gaF'); num('gaP', 'gaP'); num('gaR', 'gaR'); num('gaL', 'gaL'); num('gaC', 'gaC'); num('miZ', 'miZ'); radio('miV', 'miV');
    document.querySelectorAll('[data-gas]').forEach((b) => b.addEventListener('click', () => { js.gaS = Number(b.dataset.gas); $('gaS').value = js.gaS; h.redraw(); }));
    for (const id of ['cga1', 'cga2', 'cga3']) h.track(id);
    // Sizes.
    num('szK', 'szK'); num('szC', 'szC'); num('szK3', 'szK3');
    document.querySelectorAll('[data-szc]').forEach((b) => b.addEventListener('click', () => { js.szC = Number(b.dataset.szc); $('szC').value = js.szC; h.redraw(); }));
    for (const id of ['cs1', 'cs2', 'cs3']) h.track(id);
    // Loops, and the line of step 10 cut off.
    radio('loF', 'loF', String); num('loH', 'loH'); num('loA', 'loA'); radio('loG', 'loG', String); num('loN', 'loN');
    num('loC', 'loC'); num('loR', 'loR'); num('loW', 'loW');
    num('ctA', 'ctA'); num('ctU', 'ctU'); num('ctT', 'ctT'); num('ctB', 'ctB'); num('ctR', 'ctR'); num('ctF', 'ctF');
    for (const id of ['cct1', 'cct2']) h.track(id);
    // Geometric series.
    num('geN', 'geN'); num('geR', 'geR'); num('geS', 'geS'); radio('geP', 'geP'); num('geQ', 'geQ'); num('geM', 'geM');
    document.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { js.geR = Number(b.dataset.r); $('geR').value = js.geR; h.redraw(); }));
    for (const id of ['cg1', 'cg2', 'cg3', 'cg4']) h.track(id);
    // The product over zeros.
    document.querySelectorAll('input[name=prRoots]').forEach((el) => el.addEventListener('change', () => {
      js.roots = ROOT_PRESETS[el.value].map((r) => r.slice());
      h.redraw();
    }));
    num('prN', 'prN'); num('prK', 'prK');
    js.prTail = $('prTail').checked; // a reload can keep the box ticked
    $('prTail').addEventListener('change', (e) => { js.prTail = e.target.checked; h.redraw(); });
    for (const id of ['cp2', 'cp3']) h.track(id);
    h.track('cp1');
    const cp1 = $('cp1');
    const local = (e) => { const r = cp1.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cp1.addEventListener('pointerdown', (e) => {
      const i = rootAt(...local(e));
      if (i == null) return;
      js.drag = i;
      cp1.setPointerCapture(e.pointerId);
      e.preventDefault();
      h.redraw();
    });
    cp1.addEventListener('pointermove', (e) => {
      if (js.drag != null) { dragTo(...local(e)); h.redraw(); }
      else cp1.style.cursor = rootAt(...local(e)) != null ? 'grab' : 'crosshair';
    });
    const drop = () => { if (js.drag != null) { js.drag = null; h.redraw(); } };
    cp1.addEventListener('pointerup', drop);
    cp1.addEventListener('pointercancel', drop);
  }

  // Hit boxes of the grid pictures as last drawn: [{x, y, w, h, n}]. A drawing
  // reads the pointer against these before it replaces them.
  const hits = {};
  function gridHit(id, p) {
    if (!p || p.id !== id || !hits[id]) return null;
    const cell = hits[id].find((c) => p.px >= c.x && p.px < c.x + c.w && p.py >= c.y && p.py < c.y + c.h);
    return cell ? cell.n : null;
  }
  const hover = (id) => (h.state.hover && h.state.hover.id === id ? h.state.hover : null);
  function text(ctx, str, x, y, color, align = 'left', base = 'alphabetic', font) {
    ctx.save();
    ctx.font = font || G.FONT;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = base;
    G.label(ctx, str, x, y);
    ctx.restore();
  }
  function setOut(id, value) { const el = h.$(id); if (el.textContent !== value) el.textContent = value; }

  // ===================================================================== Multiplying out
  // Part 1: one term chosen from each prime's bracket makes 1/n^s.
  const term = (p, k) => (k === 0 ? '1' : `1/${p ** k}ˢ`);
  function expand1() {
    const n = js.exN;
    setOut('exNout', String(n));
    const f = n > 1 ? S.factorise(n) : [];
    const power = (p) => (f.find(([q]) => q === p) || [p, 0])[1];
    const rows = [...new Set([2, 3, 5, 7, 11, 13, ...f.map(([p]) => p)])].sort((a, b) => a - b);
    const { ctx, w, h: ht } = G.prepare(h.$('cex1'));
    const cols = 6, labelW = 96, cellW = Math.min(110, (w - labelW - 40) / (cols + 1)), cellH = Math.min(34, (ht - 90) / (rows.length + 1));
    let y = 14;
    for (const p of rows) {
      const k = power(p);
      text(ctx, `bracket for ${p}`, labelW - 10, y + cellH / 2, k ? INK.text : INK.muted, 'right', 'middle');
      for (let c = 0; c <= cols; c++) {
        const x = labelW + c * cellW;
        if (c === cols) { text(ctx, '+ ⋯', x + 8, y + cellH / 2, INK.muted, 'left', 'middle'); break; }
        const chosen = c === k;
        ctx.fillStyle = chosen ? (k ? INK.accent : '#2a3550') : INK.panel;
        ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
        text(ctx, term(p, c), x + cellW / 2, y + cellH / 2, chosen ? (k ? INK.ground : INK.text) : INK.muted, 'center', 'middle');
      }
      y += cellH;
    }
    text(ctx, 'every other prime’s bracket: choose 1', labelW, y + cellH / 2, INK.muted, 'left', 'middle');
    y += cellH + 18;
    const picks = f.map(([p, k]) => term(p, k));
    const eq = (picks.length ? picks.join(' × ') + ' × 1 × 1 × ⋯' : '1 × 1 × 1 × ⋯') + ` = ${n === 1 ? '1' : `1/${n}ˢ`}`;
    text(ctx, eq, labelW, y, INK.text, 'left', 'middle', '15px system-ui, sans-serif');
    h.$('rex1').innerHTML = n === 1 ? '<b>1</b>: choose 1 from every bracket.'
      : `<b>${n}</b> ${f.length === 1 && f[0][1] === 1 ? 'is prime' : '= ' + f.map(([p, k]) => p + (k > 1 ? sup(k) : '')).join(' × ')}: choose ${f.map(([p, k]) => `${term(p, k)} from the bracket for ${p}`).join(', ')}, and 1 from every other bracket. No other choice gives ${n}.`;
  }
  // Part 2: picking a term other than 1 from more and more brackets.
  function expand2() {
    const K = js.exK, s = js.exS;
    setOut('exKout', String(K)); setOut('exSout', s.toFixed(1));
    const ps = PRIMES100.slice(0, 10);
    const { ctx, w, h: ht } = G.prepare(h.$('cex2'));
    const box = { left: 46, top: 40, right: w - 12, bottom: ht - 56 };
    const map = G.axes(ctx, box, 0, 11, 0, 1.05, { xTicks: [], yTicks: [0, 0.25, 0.5, 0.75, 1] });
    text(ctx, w < 640 ? 'Size of the term chosen' : 'Size of the term: 1/pˢ from the first k brackets, 1 from all the others', box.left, 20, INK.muted);
    const bw = (box.right - box.left) / 11;
    let v = 1, prod = 1;
    for (let k = 0; k <= 10; k++) {
      if (k > 0) { prod *= ps[k - 1]; v = Math.pow(prod, -s); }
      const on = k <= K;
      const x = box.left + k * bw + bw * 0.15, top = map.Y(v);
      ctx.fillStyle = on ? (k === K ? INK.accent : '#3a5a99') : INK.line;
      ctx.fillRect(x, top, bw * 0.7, box.bottom - top);
      text(ctx, String(k), x + bw * 0.35, box.bottom + 14, on ? INK.text : INK.muted, 'center', 'top');
      if (k === K) { const lab = `1/${prod.toLocaleString('en-GB')}ˢ`; if (ctx.measureText(lab).width < bw * 2.2) text(ctx, lab, Math.min(x + bw * 0.35, box.right - ctx.measureText(lab).width / 2), top - 6, INK.text, 'center', 'bottom'); }
    }
    text(ctx, w < 640 ? 'k = brackets giving 1/pˢ (2, 3, 5, …)' : 'k = number of brackets giving 1/pˢ (those for 2, 3, 5, … in turn)', (box.left + box.right) / 2, ht - 4, INK.muted, 'center', 'bottom');
    const primorial = ps.slice(0, K).reduce((a, b) => a * b, 1);
    const val = Math.pow(primorial, -s);
    h.$('rex2').innerHTML = `Choosing 1/pˢ from the brackets for ${ps.slice(0, K).join(', ')} and 1 from the rest gives 1/${primorial.toLocaleString('en-GB')}ˢ = <b>${val < 1e-4 ? val.toExponential(2) : val.toFixed(5)}</b> at s = ${s.toFixed(1)}.`;
  }

  // ===================================================================== Unique factorisation
  const times = (list) => list.join(' × ');
  const powers = (n) => S.factorise(n).map(([p, e]) => (e > 1 ? `${p}${sup(e)}` : `${p}`)).join(' × ');
  const isPrime = (n) => n > 1 && S.factorise(n).length === 1 && S.factorise(n)[0][1] === 1;
  // Part 1: a factor tree, with the first split chosen by the reader.
  let faChipsFor = null;
  function fta1() {
    const n = js.faN;
    setOut('faNout', String(n));
    const ways = S.splits(n);
    if (js.faFirst && js.faFirst[0] * js.faFirst[1] !== n) js.faFirst = null;
    const first = js.faFirst || ways.at(-1);
    if (faChipsFor !== n) {
      faChipsFor = n;
      h.$('faSplits').innerHTML = ways.length
        ? ways.map(([a, b]) => `<button type="button" data-a="${a}" aria-pressed="false">${a} × ${b}</button>`).join('')
        : '<span class="label">none: it is prime</span>';
      h.$('faSplits').querySelectorAll('button').forEach((el) => el.addEventListener('click', () => {
        const a = Number(el.dataset.a);
        js.faFirst = [a, js.faN / a];
        h.redraw();
      }));
    }
    h.$('faSplits').querySelectorAll('button').forEach((el) => {
      const on = String(first && Number(el.dataset.a) === first[0]);
      if (el.getAttribute('aria-pressed') !== on) el.setAttribute('aria-pressed', on);
    });
    const tree = S.factorTree(n, first);
    let col = 0, depth = 0;
    (function place(t, d) {
      t.d = d; depth = Math.max(depth, d);
      if (!t.kids.length) t.c = col++;
      else { t.kids.forEach((k) => place(k, d + 1)); t.c = (t.kids[0].c + t.kids[1].c) / 2; }
    })(tree, 0);
    const { ctx, w, h: ht } = G.prepare(h.$('cfa1'));
    const colW = Math.min(80, (w - 16) / col), x0 = (w - colW * col) / 2;
    const rowH = Math.min(62, (ht - 70) / Math.max(1, depth));
    const y0 = Math.max(18, (ht - depth * rowH - 44) / 2);
    const X = (t) => x0 + (t.c + 0.5) * colW, Y = (t) => y0 + t.d * rowH;
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 1.5;
    (function edges(t) {
      for (const k of t.kids) { ctx.beginPath(); ctx.moveTo(X(t), Y(t)); ctx.lineTo(X(k), Y(k)); ctx.stroke(); edges(k); }
    })(tree);
    ctx.font = '600 13px system-ui, sans-serif';
    (function nodes(t) {
      const leaf = !t.kids.length, label = String(t.n);
      const bw = Math.max(28, ctx.measureText(label).width + 12), bh = 24;
      ctx.fillStyle = leaf ? INK.accent : INK.panel;
      ctx.strokeStyle = leaf ? INK.accent : INK.edge;
      ctx.beginPath(); ctx.roundRect(X(t) - bw / 2, Y(t) - bh / 2, bw, bh, 6); ctx.fill(); ctx.stroke();
      text(ctx, label, X(t), Y(t) + 1, leaf ? INK.ground : INK.text, 'center', 'middle', '600 13px system-ui, sans-serif');
      t.kids.forEach(nodes);
    })(tree);
    const leaves = S.treeLeaves(tree).sort((a, b) => a - b);
    if (ways.length) text(ctx, `leaves: ${times(leaves)}`, w / 2, Math.min(ht - 10, y0 + depth * rowH + 44), INK.muted, 'center', 'alphabetic', '14px system-ui, sans-serif');
    h.$('rfa1').innerHTML = !ways.length ? `<b>${n}</b> is prime: it can’t be split, so its tree is a single leaf.`
      : `First split <b>${first[0]} × ${first[1]}</b>. The leaves, smallest first: <b>${n} = ${times(leaves)}</b>${S.factorise(n).some(([, e]) => e > 1) ? ` = ${powers(n)}` : ''}.`;
  }
  // Part 2: Hilbert's numbers 1, 5, 9, ... up to 1000.
  const HILBERT_MAX = 1000;
  const hilbertKinds = new Map();
  function hilbertKind(n) {
    if (!hilbertKinds.has(n)) hilbertKinds.set(n, kindOf(n));
    return hilbertKinds.get(n);
  }
  function kindOf(n) {
    if (n === 1) return 'unit';
    if (S.hilbertPrime(n)) return isPrime(n) ? 'prime' : 'hprime';
    return S.hilbertFactorisations(n).length > 1 ? 'twice' : 'once';
  }
  function fta2() {
    const { ctx, w, h: ht } = G.prepare(h.$('cfa2'));
    const hoverN = gridHit('cfa2', hover('cfa2'));
    const show = hoverN || js.faPick;
    const fill = { unit: INK.line, prime: INK.accent, hprime: INK.xlog, once: INK.panel, twice: INK.wave };
    const ink = { unit: INK.muted, prime: INK.ground, hprime: INK.ground, once: INK.muted, twice: INK.ground };
    // Key, two items to a row.
    const key = [['prime', 'Hilbert prime, also an ordinary prime'], ['hprime', 'Hilbert prime, not an ordinary prime'],
      ['once', 'splits into Hilbert primes one way'], ['twice', 'splits two different ways']];
    const narrow = w < 640, keyCols = narrow ? 1 : 2, keyRowH = 18;
    key.forEach(([k, label], i) => {
      const x = 6 + (i % keyCols) * (w / keyCols), y = 6 + Math.floor(i / keyCols) * keyRowH;
      ctx.fillStyle = fill[k]; ctx.fillRect(x, y + 2, 12, 12);
      if (k === 'once') { ctx.strokeStyle = INK.edge; ctx.strokeRect(x + 0.5, y + 2.5, 11, 11); }
      text(ctx, label, x + 18, y + 8, INK.muted, 'left', 'middle');
    });
    const top = 12 + Math.ceil(key.length / keyCols) * keyRowH;
    const count = Math.floor((HILBERT_MAX - 1) / 4) + 1, cols = narrow ? 10 : 20, rows = Math.ceil(count / cols);
    const cw = (w - 4) / cols, ch = Math.min(34, (ht - top - 4) / rows);
    const fontPx = Math.min(12, Math.floor(ch * 0.62), Math.floor(cw / 2.6));
    hits.cfa2 = [];
    for (let i = 0; i < count; i++) {
      const n = 4 * i + 1, kind = hilbertKind(n);
      const x = 2 + (i % cols) * cw, y = top + Math.floor(i / cols) * ch;
      ctx.fillStyle = fill[kind];
      ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
      if (kind === 'once') { ctx.strokeStyle = INK.line; ctx.strokeRect(x + 1.5, y + 1.5, cw - 3, ch - 3); }
      if (fontPx >= 8) text(ctx, String(n), x + cw / 2, y + ch / 2 + 0.5, ink[kind], 'center', 'middle', `${fontPx}px system-ui, sans-serif`);
      if (n === show) { ctx.strokeStyle = INK.text; ctx.lineWidth = 3; ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1); ctx.lineWidth = 1; }
      hits.cfa2.push({ x, y, w: cw, h: ch, n });
    }
    const n = show, kind = hilbertKind(n), fs = S.hilbertFactorisations(n);
    h.$('rfa2').innerHTML = kind === 'unit' ? '<b>1</b>: multiplying by it changes nothing, as with the ordinary 1. It is not a Hilbert prime.'
      : kind === 'prime' ? `<b>${n}</b> is a Hilbert prime, and an ordinary prime too.`
      : kind === 'hprime' ? `<b>${n} = ${times(S.factorise(n).flatMap(([p, e]) => Array(e).fill(p)))}</b> in ordinary numbers, but ${S.factorise(n).length === 1 ? `${S.factorise(n)[0][0]} is not a Hilbert number` : `neither ${S.factorise(n)[0][0]} nor ${S.factorise(n)[1][0]} is a Hilbert number`}, so within the system ${n} can’t be split: it is a Hilbert prime.`
      : kind === 'once' ? `<b>${n} = ${times(fs[0])}</b>: one way to split it into Hilbert primes.`
      : `<b>${n} = ${fs.map(times).join(' = ')}</b>: ${fs.length === 2 ? 'two' : fs.length} different splittings into Hilbert primes. In ordinary primes it is ${times(S.factorise(n).flatMap(([p, e]) => Array(e).fill(p)))}.`;
  }
  // Part 3: Euclid's algorithm, keeping each remainder as x a + y p, and Euclid's lemma.
  const FA_PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
  const neg = (v) => (v < 0 ? `−${-v}` : String(v));
  const recipe = (x, a, y, p) => `${neg(x)} × ${a} ${y < 0 ? '−' : '+'} ${Math.abs(y)} × ${p}`;
  function fta3() {
    const p = FA_PRIMES[js.faP - 1], a = js.faA, b = js.faB;
    setOut('faPout', String(p)); setOut('faAout', String(a)); setOut('faBout', String(b));
    const e = S.extendedEuclid(a, p);
    const start = [`<td>a</td><td>${a} = ${recipe(1, a, 0, p)}</td>`, `<td>p</td><td>${p} = ${recipe(0, a, 1, p)}</td>`];
    if (p > a) start.reverse();
    const rows = [
      `<tr class="dim">${start[0].replace(/<td>(a|p)<\/td>/, '<td>start with $1</td>')}</tr>`,
      `<tr class="dim">${start[1].replace(/<td>(a|p)<\/td>/, '<td>and $1</td>')}</tr>`,
      ...e.rows.map((r) => r.r === 0
        ? `<tr class="dim"><td>${r.big} = ${r.q} × ${r.small} + 0</td><td>remainder 0: stop</td></tr>`
        : `<tr${r.r === e.g ? ' class="total"' : ''}><td>${r.big} = ${r.q} × ${r.small} + ${r.r}</td><td>${r.r} = ${recipe(r.x, a, r.y, p)}</td></tr>`),
    ];
    const html = `<table class="terms"><caption>Euclid’s algorithm on a = ${a} and p = ${p}</caption>`
      + '<thead><tr><th>Divide, keeping the remainder</th><th>The remainder made from a and p</th></tr></thead>'
      + `<tbody>${rows.join('')}</tbody></table>`;
    if (h.$('faTable').innerHTML !== html) h.$('faTable').innerHTML = html;
    const ab = a * b;
    let msg;
    if (e.g !== 1) msg = `${p} divides ${a}, so the last remainder before 0 is ${p}, not 1, and there is no way to make 1. The lemma has nothing to prove here: ${p} already divides a.`;
    else {
      msg = `So <b>1 = ${recipe(e.x, a, e.y, p)}</b>. `;
      msg += ab % p
        ? `${p} doesn’t divide a × b = ${ab}, so the lemma says nothing about this b.`
        : `${p} divides a × b = ${ab}. Multiply by b = ${b}: <b>${b} = ${recipe(e.x, ab, e.y * b, p)}</b>. ${p} divides both pieces, so it divides ${b} = ${p} × ${b / p}.`;
    }
    h.$('rfa3').innerHTML = msg;
  }

  // ===================================================================== Euler
  function euler1() {
    const p = js.euP, s = js.euS, K = js.euK;
    setOut('euSout', s.toFixed(2)); setOut('euKout', String(K));
    const r = Math.pow(p, -s), limit = 1 / (1 - r);
    const { ctx, w, h: ht } = G.prepare(h.$('ce1'));
    const left = 46, right = w - 16;
    const X = (v) => left + v / (limit * 1.06) * (right - left);
    // The terms laid end to end.
    const y0 = 34, bar = 34;
    text(ctx, `The terms 1, 1/${p}ˢ, 1/${p}²ˢ, … laid end to end`, left, 20, INK.muted);
    let cum = 0;
    for (let k = 0; k < K; k++) {
      const t = Math.pow(r, k);
      ctx.fillStyle = k % 2 ? INK.j : INK.accent;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(X(cum), y0, Math.max(1, X(cum + t) - X(cum) - 1), bar);
      ctx.globalAlpha = 1;
      const label = k === 0 ? '1' : `1/${p}${k > 1 ? sup(k) : ''}ˢ`;
      if (X(cum + t) - X(cum) > ctx.measureText(label).width + 8) text(ctx, label, (X(cum) + X(cum + t)) / 2, y0 + bar / 2, INK.ground, 'center', 'middle', '600 12px system-ui, sans-serif');
      cum += t;
    }
    // The gap still left before the limit: this is what each extra term closes.
    const gap = limit - cum;
    if (X(limit) - X(cum) > 1) {
      ctx.save();
      ctx.strokeStyle = INK.text; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
      ctx.strokeRect(X(cum) + 0.5, y0 + 0.5, X(limit) - X(cum) - 1, bar - 1);
      ctx.restore();
    }
    text(ctx, `${K} term${K === 1 ? '' : 's'}: total ${cum.toFixed(4)}, gap left ${gap < 1e-4 ? gap.toExponential(1) : gap.toFixed(4)}`, w < 640 ? left : right, w < 640 ? y0 + bar + 40 : 20, INK.text, w < 640 ? 'left' : 'right');
    ctx.strokeStyle = INK.smooth; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(X(limit), y0 - 8); ctx.lineTo(X(limit), y0 + bar + 8); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, `1/(1 − 1/${p}ˢ) = ${limit.toFixed(4)}`, Math.min(X(limit), right), y0 + bar + 22, INK.smooth, 'right');
    // The partial sums approaching the limit.
    const box = { left, top: y0 + bar + (w < 640 ? 64 : 50), right, bottom: ht - 26 };
    if (box.bottom - box.top > 60) {
      const map = G.axes(ctx, box, 0.5, 12.5, 0, limit * 1.12, { xTicks: [1, 2, 4, 6, 8, 10, 12], xLabel: 'terms' });
      ctx.strokeStyle = INK.smooth; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(box.left, map.Y(limit)); ctx.lineTo(box.right, map.Y(limit)); ctx.stroke(); ctx.setLineDash([]);
      for (let k = 1; k <= 12; k++) {
        const v = S.geometric(r, k - 1);
        ctx.fillStyle = k === K ? INK.text : k < K ? INK.accent : INK.edge;
        ctx.beginPath(); ctx.arc(map.X(k), map.Y(v), k === K ? 5 : 3.5, 0, 2 * Math.PI); ctx.fill();
      }
      text(ctx, 'Sum of the first n terms', box.left + 8, box.top + 14, INK.muted);
    }
    const terms = Array.from({ length: Math.min(K, 5) }, (_, k) => (k === 0 ? '1' : `1/${p ** k}${s === 1 ? '' : 'ˢ'}`)).join(' + ') + (K > 5 ? ' + …' : '');
    h.$('re1').innerHTML = `With s = ${s.toFixed(2)}: ${terms} = <b>${S.geometric(r, K - 1).toFixed(5)}</b>, heading for 1/(1 − ${r.toFixed(4)}) = <b>${limit.toFixed(5)}</b>`;
  }

  function euler2() {
    const { ctx, w, h: ht } = G.prepare(h.$('ce2'));
    const rows = 6, cols = 5, N = 60;
    const stripRows = 3, perRow = N / stripRows;
    const cellW = Math.min(90, (w - 80) / cols), cellH = Math.min(40, (ht - 190) / (rows + 1));
    const gx = 70, gy = 34;
    const hoverN = gridHit('ce2', hover('ce2'));
    hits.ce2 = [];
    text(ctx, '× 1/(3ᵇ)ˢ →', gx, 20, INK.muted);
    for (let b = 0; b < cols; b++) text(ctx, b === 0 ? '1' : `1/${3 ** b}ˢ`, gx + (b + 0.5) * cellW, gy + cellH * 0.6, INK.j, 'center', 'middle');
    for (let a = 0; a < rows; a++) {
      text(ctx, a === 0 ? '1' : `1/${2 ** a}ˢ`, gx - 10, gy + (a + 1.5) * cellH, INK.accent, 'right', 'middle');
      for (let b = 0; b < cols; b++) {
        const n = 2 ** a * 3 ** b;
        const x = gx + b * cellW, y = gy + (a + 1) * cellH;
        const on = hoverN === n;
        ctx.fillStyle = on ? INK.text : n <= N ? '#1f3050' : INK.panel;
        ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);
        text(ctx, `1/${n}ˢ`, x + cellW / 2, y + cellH / 2, on ? INK.ground : n <= N ? INK.text : INK.muted, 'center', 'middle');
        hits.ce2.push({ x, y, w: cellW, h: cellH, n });
      }
    }
    // The whole numbers 1..N, lit when they are made of 2s and 3s alone.
    const top = gy + (rows + 1) * cellH + 30;
    const size = Math.min(30, (w - 40) / perRow);
    text(ctx, `The whole numbers 1 to ${N}: lit when built from 2s and 3s only`, 20, top - 10, INK.muted);
    for (let n = 1; n <= N; n++) {
      const i = n - 1, x = 20 + (i % perRow) * size, y = top + Math.floor(i / perRow) * (size + 4);
      const lit = S.largestPrimeFactor(n) <= 3;
      const on = hoverN === n;
      ctx.fillStyle = on ? INK.text : lit ? INK.accent : INK.line;
      ctx.fillRect(x + 1, y, size - 2, size);
      if (size >= 14) text(ctx, String(n), x + size / 2, y + size / 2, on || lit ? INK.ground : INK.muted, 'center', 'middle', `${size >= 20 ? 11 : 9}px system-ui, sans-serif`);
      hits.ce2.push({ x, y, w: size, h: size, n, strip: true });
    }
    let msg;
    if (hoverN) {
      const f = S.factorise(hoverN);
      if (hoverN === 1) msg = '1 comes from choosing 1 from both brackets.';
      else if (f.every(([p]) => p <= 3)) {
        const a = (f.find(([p]) => p === 2) || [2, 0])[1], b = (f.find(([p]) => p === 3) || [3, 0])[1];
        msg = `<b>${hoverN}</b> = ${factorText(hoverN)}: choose ${a ? `1/${2 ** a}ˢ` : '1'} from the first bracket and ${b ? `1/${3 ** b}ˢ` : '1'} from the second. No other choice gives ${hoverN}.`;
      } else msg = `<b>${hoverN}</b> = ${factorText(hoverN)} has the prime factor ${f.at(-1)[0]}, so no choice from these two brackets makes it.`;
    } else {
      msg = `At s = 2 the product is (4/3)(9/8) = <b>1.5</b>, and the sum of 1/n² over the lit numbers (and their continuation past ${N}) is ${S.smoothSum(2, 3, 20000).toFixed(4)}. Point at a cell or a number.`;
    }
    h.$('re2').innerHTML = msg;
  }

  function euler3() {
    const P = PRIMES100[js.euPrime - 1], s = js.euS3;
    setOut('euPrimeOut', String(P)); setOut('euS3out', s.toFixed(2));
    const { ctx, w, h: ht } = G.prepare(h.$('ce3'));
    const size = Math.min((w - 20) / 10, (ht - 60) / 10);
    const gx = (w - size * 10) / 2, gy = 8;
    const hoverN = gridHit('ce3', hover('ce3'));
    hits.ce3 = [];
    let count = 0;
    for (let n = 1; n <= 100; n++) {
      const i = n - 1, x = gx + (i % 10) * size, y = gy + Math.floor(i / 10) * size;
      const big = S.largestPrimeFactor(n), lit = big <= P;
      if (lit) count++;
      const on = hoverN === n;
      ctx.fillStyle = on ? INK.text : lit ? (big === P && n > 1 ? INK.j : INK.accent) : INK.panel;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
      text(ctx, String(n), x + size / 2, y + size / 2, on || lit ? INK.ground : INK.muted, 'center', 'middle', `${size > 34 ? 13 : 11}px system-ui, sans-serif`);
      hits.ce3.push({ x, y, w: size, h: size, n });
    }
    const product = S.eulerProduct(s, P), z = Zt.zeta([s, 0])[0];
    // A bar comparing the product with zeta(s).
    const by = gy + size * 10 + 18, bx = gx, bw = size * 10;
    ctx.fillStyle = INK.line; ctx.fillRect(bx, by, bw, 10);
    ctx.fillStyle = INK.accent; ctx.fillRect(bx, by, bw * Math.min(1, (product - 1) / (z - 1)), 10);
    text(ctx, `product over p ≤ ${P}: ${product.toFixed(5)}    ζ(${s.toFixed(2)}) = ${z.toFixed(5)}`, bx, by + 26, INK.muted);
    let msg;
    if (hoverN) {
      const f = S.factorise(hoverN), big = S.largestPrimeFactor(hoverN);
      if (hoverN === 1) msg = '1 comes from choosing 1 from every factor.';
      else if (big <= P) msg = `<b>${hoverN}</b> = ${factorText(hoverN)}: it comes from ${f.map(([p, e]) => `1/${p ** e}ˢ in the factor for ${p}`).join(', ')}, and 1 from every other factor. Factorisation is unique, so this is the only way.`;
      else msg = `<b>${hoverN}</b> = ${factorText(hoverN)} needs the factor for ${big}, which is not in the product yet.`;
    } else {
      msg = `<b>${count}</b> of the numbers 1 to 100 have all their prime factors at most ${P}. The newest ones, with largest prime factor ${P}, are green.`;
    }
    h.$('re3').innerHTML = msg;
  }

  let euler4Data;
  function euler4() {
    if (!euler4Data) {
      const N = 10000, Hn = new Float64Array(N + 1), prod = new Float64Array(N + 1), recip = new Float64Array(N + 1);
      const isP = new Uint8Array(N + 1);
      for (const p of h.primes.primes) if (p <= N) isP[p] = 1;
      let a = 0, b = 1, c = 0;
      for (let n = 1; n <= N; n++) {
        a += 1 / n;
        if (isP[n]) { b /= 1 - 1 / n; c += 1 / n; }
        Hn[n] = a; prod[n] = b; recip[n] = c;
      }
      euler4Data = { Hn, prod, recip };
    }
    const { Hn, prod, recip } = euler4Data;
    const { ctx, w, h: ht } = G.prepare(h.$('ce4'));
    const box = { left: 46, top: 10, right: w - 26, bottom: ht - 24 };
    const map = G.axes(ctx, box, 1, 4, 0, prod[10000] * 1.08, { xTicks: [1, 2, 3, 4], xFormat: (v) => String(10 ** v), xLabel: 'N (log scale)' });
    h.maps.ce4 = map;
    const xs = [], hs = [], ps = [], rs = [], logs = [], loglogs = [];
    for (let i = 0; i <= 600; i++) {
      const L = 1 + 3 * i / 600, N = Math.round(10 ** L);
      xs.push(L); hs.push(Hn[N]); ps.push(prod[N]); rs.push(recip[N]);
      logs.push(Math.log(N)); loglogs.push(Math.log(Math.log(N)) + 0.2614972128);
    }
    ctx.save(); G.clip(ctx, box);
    G.curve(ctx, map, xs, logs, INK.muted, 1, [4, 4]);
    G.curve(ctx, map, xs, loglogs, INK.wave, 1, [4, 4]);
    G.curve(ctx, map, xs, hs, INK.exact, 1.8);
    G.curve(ctx, map, xs, ps, INK.approx, 1.8);
    G.curve(ctx, map, xs, rs, INK.wave, 1.8);
    const hx = h.hoverX('ce4');
    h.cursor(ctx, map, hx);
    ctx.restore();
    h.legend(ctx, box, [
      [INK.approx, 'Product over p ≤ N of 1/(1 − 1/p)'], [INK.exact, '1 + 1/2 + … + 1/N'], [INK.muted, 'log N', [4, 4]],
      [INK.wave, 'Sum of 1/p over p ≤ N'], [INK.wave, 'log log N + 0.2615', [4, 4]],
    ]);
    const N = hx != null ? Math.max(10, Math.min(10000, Math.round(10 ** hx))) : 10000;
    h.$('re4').innerHTML = `N = <b>${N}</b>: product over the ${h.primes.pi(N)} primes up to N = <b>${prod[N].toFixed(3)}</b> ≥ harmonic sum ${Hn[N].toFixed(3)}; sum of 1/p = ${recip[N].toFixed(3)}`;
  }

  // ============================================================ continuation
  const discCache = { key: '' };
  function continuation1() {
    const n = js.coN;
    setOut('coNout', String(n));
    const canvas = h.$('cc1');
    const { ctx, w, h: ht } = G.prepare(canvas);
    const side = Math.min(w - 50, ht - 30);
    const box = { left: (w - side) / 2 + 10, top: 6, right: (w - side) / 2 + 10 + side, bottom: 6 + side };
    const R = 2;
    const cells = Math.round(side / 2);
    const key = [js.coShow, n, cells].join();
    if (discCache.key !== key) {
      const off = document.createElement('canvas');
      off.width = cells; off.height = cells;
      const octx = off.getContext('2d'), img = octx.createImageData(cells, cells);
      for (let j = 0; j < cells; j++) {
        const y = R - (j + 0.5) / cells * 2 * R;
        for (let i = 0; i < cells; i++) {
          const x = -R + (i + 0.5) / cells * 2 * R;
          let v;
          if (js.coShow === 'function') v = Zt.div([1, 0], [1 - x, -y]);
          else {
            let sr = 0, si = 0; // Horner: 1 + z(1 + z(1 + ...)), n terms
            for (let k = 0; k < n; k++) { const t = sr * x - si * y + 1; si = sr * y + si * x; sr = t; }
            v = [sr, si];
          }
          const [r, g, b] = G.phaseColour(v), q = (j * cells + i) * 4;
          img.data[q] = r; img.data[q + 1] = g; img.data[q + 2] = b; img.data[q + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      Object.assign(discCache, { key, off });
    }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(discCache.off, box.left, box.top, side, side);
    const map = G.axes(ctx, box, -R, R, -R, R, { xTicks: [-2, -1, 0, 1, 2], yTicks: [-2, -1, 0, 1, 2] });
    h.maps.cc1 = map;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(map.X(0), map.Y(0), map.X(1) - map.X(0), 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    const px = map.X(1), py = map.Y(0);
    ctx.beginPath(); ctx.moveTo(px - 5, py - 5); ctx.lineTo(px + 5, py + 5); ctx.moveTo(px - 5, py + 5); ctx.lineTo(px + 5, py - 5); ctx.stroke();
    text(ctx, '|z| = 1', map.X(0.72), map.Y(0.78), '#fff', 'left');
    const hv = hover('cc1');
    let msg = js.coShow === 'function'
      ? '1/(1 − z): defined everywhere except the pole at z = 1, marked ×.'
      : `The first ${n} terms 1 + z + … + z${sup(n - 1)}. Switch to 1/(1 − z) to compare.`;
    if (hv) {
      const x = -R + (hv.px - box.left) / side * 2 * R, y = R - (hv.py - box.top) / side * 2 * R;
      if (Math.abs(x) <= R && Math.abs(y) <= R) {
        let sr = 0, si = 0;
        for (let k = 0; k < n; k++) { const t = sr * x - si * y + 1; si = sr * y + si * x; sr = t; }
        const f = Zt.div([1, 0], [1 - x, -y]);
        const c = (v) => `${h.minus(v[0].toPrecision(4))} ${v[1] < 0 ? '−' : '+'} ${Math.abs(v[1]).toPrecision(4)}i`;
        msg = `z = <b>${c([x, y])}</b> (|z| = ${Math.hypot(x, y).toFixed(2)}): ${n} terms give ${Math.hypot(sr, si) > 1e6 ? 'a huge number' : c([sr, si])}; 1/(1 − z) = ${c(f)}`;
      }
    }
    h.$('rc1').innerHTML = msg;
  }

  const etaCache = { key: '' };
  function continuation2() {
    const N = Math.round(10 ** js.coTerms);
    setOut('coTermsOut', String(N));
    const { ctx, w, h: ht } = G.prepare(h.$('cc2'));
    const box = { left: 46, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 0, 4, -5, 7, { xLabel: 's' });
    h.maps.cc2 = map;
    if (etaCache.key !== String(N)) {
      const ss = [], dir = [], eta = [];
      for (let i = 0; i <= 400; i++) {
        const s = 0.02 + 3.98 * i / 400;
        ss.push(s);
        let d = 0;
        for (let n = 1; n <= N; n++) d += Math.pow(n, -s);
        dir.push(d);
        eta.push(Math.abs(s - 1) < 0.015 ? NaN : S.etaPartial(s, N) / (1 - Math.pow(2, 1 - s)));
      }
      Object.assign(etaCache, { key: String(N), ss, dir, eta });
    }
    const { ss, dir, eta } = etaCache;
    const exact = ss.map((s) => (Math.abs(s - 1) < 0.015 ? NaN : Zt.zeta([s, 0])[0]));
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.edge; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(map.X(1), box.top); ctx.lineTo(map.X(1), box.bottom); ctx.stroke(); ctx.setLineDash([]);
    G.curve(ctx, map, ss, exact, INK.exact, 3);
    G.curve(ctx, map, ss, dir.map((v) => Math.min(v, 50)), INK.smooth, 1.8);
    G.curve(ctx, map, ss, eta, INK.approx, 1.8, [6, 3]);
    const hx = h.hoverX('cc2');
    h.cursor(ctx, map, hx);
    ctx.restore();
    h.legend(ctx, { left: box.right - 300, top: box.top }, [
      [INK.exact, 'ζ(s)'], [INK.smooth, `1 + 1/2ˢ + … + 1/${N}ˢ`], [INK.approx, `η(s)/(1 − 2¹⁻ˢ), ${N} terms`, [6, 3]],
    ]);
    text(ctx, 'pole at s = 1', map.X(1) + 4, box.bottom - 6, INK.muted);
    const s = hx != null ? Math.max(0.02, Math.min(4, hx)) : 0.5;
    let d = 0;
    for (let n = 1; n <= N; n++) d += Math.pow(n, -s);
    const near1 = Math.abs(s - 1) < 0.005;
    h.$('rc2').innerHTML = `At s = <b>${s.toFixed(2)}</b>: ζ(s) = <b>${near1 ? '∞' : h.minus(Zt.zeta([s, 0])[0].toFixed(4))}</b>; ζ’s series with ${N} term${N === 1 ? '' : 's'} = ${d.toFixed(4)}; η’s series with ${N} term${N === 1 ? '' : 's'} = ${h.minus(S.etaPartial(s, N).toFixed(4))} (η(s) itself is ${h.minus(((1 - Math.pow(2, 1 - s)) * (near1 ? 0 : Zt.zeta([s, 0])[0]) + (near1 ? Math.LN2 : 0)).toFixed(4))}), so the estimate of ζ(s) is ${near1 ? '—' : h.minus((S.etaPartial(s, N) / (1 - Math.pow(2, 1 - s))).toFixed(4))}`;
  }

  function realline1() {
    const k = js.coScale;
    const { ctx, w, h: ht } = G.prepare(h.$('cc3'));
    const box = { left: 52, top: 10, right: w - 12, bottom: ht - 24 };
    const y0 = k === 1 ? -2.5 : -0.1, y1 = k === 1 ? 4 : 0.12;
    const map = G.axes(ctx, box, -14, 4, y0, y1, { xLabel: 's' });
    h.maps.cc3 = map;
    ctx.save(); G.clip(ctx, box);
    const piece = (from, to, color) => {
      const xs = [], ys = [];
      for (let i = 0; i <= 500; i++) { const s = from + (to - from) * i / 500; xs.push(s); ys.push(Zt.zeta([s, 0])[0]); }
      G.curve(ctx, map, xs, ys, color, 2.4);
    };
    piece(-14, 0, INK.j);
    piece(0, 0.97, INK.approx);
    piece(1.03, 4, INK.smooth);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    for (let s = -2; s >= -14; s -= 2) { ctx.beginPath(); ctx.arc(map.X(s), map.Y(0), 4.5, 0, 2 * Math.PI); ctx.stroke(); }
    if (k === 1) {
      for (const [s, v, label] of [[-1, -1 / 12, 'ζ(−1) = −1/12'], [0, -0.5, 'ζ(0) = −1/2']]) {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(map.X(s), map.Y(v), 3.5, 0, 2 * Math.PI); ctx.fill();
        text(ctx, label, map.X(s) - 8, map.Y(v) + (s === 0 ? 16 : -10), INK.text, 'right');
      }
    }
    const hx = h.hoverX('cc3');
    h.cursor(ctx, map, hx);
    ctx.restore();
    h.legend(ctx, { left: box.left, top: box.top }, [
      [INK.smooth, 's > 1: the series'], [INK.approx, '0 < s < 1: the alternating series'], [INK.j, 's ≤ 0: the functional equation'],
    ]);
    if (hx != null) {
      const v = Zt.zeta([hx, 0])[0];
      h.$('rc3').innerHTML = `s = <b>${h.minus(hx.toFixed(2))}</b>: ζ(s) = <b>${Math.abs(hx - 1) < 0.01 ? '∞' : h.minus(v.toPrecision(4))}</b>`;
    } else {
      h.$('rc3').innerHTML = k === 1 ? 'Rings mark the trivial zeros. They are hard to see at this scale: choose ×40.' : 'Magnified: ζ(s) crosses zero at each negative even number, and the swings grow further left.';
    }
  }

  // ==================================================================== Möbius
  const MU_COLOUR = (mu) => (mu > 0 ? INK.accent : mu < 0 ? INK.wave : INK.line);
  function mobius1() {
    const { ctx, w, h: ht } = G.prepare(h.$('cm1'));
    const size = Math.min((w - 20) / 6, (ht - 70) / 6);
    const gx = (w - size * 6) / 2, gy = 8;
    const hv = gridHit('cm1', hover('cm1'));
    hits.cm1 = [];
    const n = hv || js.moPick;
    const divs = new Set(S.divisors(n));
    for (let m = 1; m <= 36; m++) {
      const i = m - 1, x = gx + (i % 6) * size, y = gy + Math.floor(i / 6) * size;
      const mu = h.P.mobius(m);
      ctx.fillStyle = MU_COLOUR(mu);
      ctx.globalAlpha = divs.has(m) || m === n ? 1 : 0.45;
      ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
      ctx.globalAlpha = 1;
      if (divs.has(m)) { ctx.strokeStyle = '#fff'; ctx.lineWidth = m === n ? 3 : 1.5; ctx.strokeRect(x + 2, y + 2, size - 4, size - 4); }
      text(ctx, String(m), x + size / 2, y + size / 2 - 7, mu ? INK.ground : INK.muted, 'center', 'middle', '600 14px system-ui, sans-serif');
      text(ctx, `μ = ${mu > 0 ? '+1' : mu < 0 ? '−1' : '0'}`, x + size / 2, y + size / 2 + 10, mu ? INK.ground : INK.muted, 'center', 'middle', '11px system-ui, sans-serif');
      hits.cm1.push({ x, y, w: size, h: size, n: m });
    }
    const ly = gy + size * 6 + 22;
    for (const [i, [mu, label]] of [[1, '+1: even number of primes'], [-1, '−1: odd number'], [0, '0: a repeated prime']].entries()) {
      ctx.fillStyle = MU_COLOUR(mu); ctx.fillRect(gx + i * 170, ly - 9, 14, 14);
      text(ctx, label, gx + i * 170 + 20, ly + 2, INK.muted);
    }
    const parts = S.divisors(n).map((d) => `${d} (${h.P.mobius(d) > 0 ? '+1' : h.P.mobius(d) < 0 ? '−1' : '0'})`);
    h.$('rm1').innerHTML = `Divisors of <b>${n}</b> = ${factorText(n)}: ${parts.join(', ')}. Sum of μ: <b>${S.mobiusSum(n)}</b>.` + (hv ? '' : ' Tap a number to choose it.');
  }

  function mobius2() {
    const x = js.moX, M = Math.floor(Math.log2(x));
    const { ctx, w, h: ht } = G.prepare(h.$('cm2'));
    const pi = (y) => (y >= 2 ? h.primes.pi(y) : 0);
    const cols = M + 1; // the last column holds the row totals
    const cw = Math.min(88, (w - 70) / cols), ch = Math.min(34, (ht - 80) / (M + 1));
    const gx = 60, gy = 26;
    const hoverM = gridHit('cm2', hover('cm2'));
    hits.cm2 = [];
    for (let k = 1; k <= M; k++) text(ctx, `k = ${k}`, gx + (k - 0.5) * cw, gy - 8, INK.muted, 'center');
    text(ctx, 'row total', gx + (M + 0.5) * cw, gy - 8, INK.muted, 'center');
    let total = 0;
    for (let n = 1; n <= M; n++) {
      const mu = h.P.mobius(n);
      text(ctx, `n = ${n}`, gx - 8, gy + (n - 0.5) * ch, INK.muted, 'right', 'middle');
      let row = 0;
      for (let k = 1; k <= M; k++) {
        const m = n * k;
        if (m > M) continue;
        const v = mu / m * pi(Math.pow(x, 1 / m));
        row += v;
        const cx = gx + (k - 1) * cw, cy = gy + (n - 1) * ch;
        const hue = ((m - 1) * 0.618) % 1;
        const [r, g, b] = G.hsl(hue, 0.55, hoverM === m ? 0.62 : 0.32);
        ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
        ctx.globalAlpha = hoverM && hoverM !== m ? 0.35 : 1;
        ctx.fillRect(cx + 1, cy + 1, cw - 2, ch - 2);
        ctx.globalAlpha = 1;
        text(ctx, mu ? h.signed(v, 2) : '0', cx + cw / 2, cy + ch / 2, hoverM === m ? INK.ground : INK.text, 'center', 'middle');
        hits.cm2.push({ x: cx, y: cy, w: cw, h: ch, n: m });
      }
      total += row;
      text(ctx, h.signed(row, 3), gx + (M + 0.5) * cw, gy + (n - 0.5) * ch, INK.approx, 'center', 'middle');
    }
    text(ctx, `Sum of row totals = ${total.toFixed(3)} = π(${x}) = ${h.primes.pi(x)}`, gx, gy + M * ch + 22, INK.text, 'left', 'alphabetic', '600 13px system-ui, sans-serif');
    let msg = `Each row is one term μ(n)/n · J(x${'¹ᐟⁿ'}) of step 14. Cells of one colour share m = nk. Point at a cell to see its group cancel.`;
    if (hoverM) {
      const pairs = S.divisors(hoverM).map((d) => `${d}·${hoverM / d}`);
      const weights = S.divisors(hoverM).map((d) => { const mu = h.P.mobius(d); return mu > 0 ? '+1' : mu < 0 ? '−1' : '0'; });
      msg = hoverM === 1
        ? `m = 1: the single term π(x) = ${h.primes.pi(x)}. It is the only group that survives.`
        : `m = ${hoverM}: n·k = ${pairs.join(', ')}, weights μ(n) = ${weights.join(', ')}, which add to <b>${S.mobiusSum(hoverM)}</b>. So this group's terms, each ±π(x${'¹ᐟ'}${sup(hoverM)})/${hoverM}, cancel.`;
    }
    h.$('rm2').innerHTML = msg;
  }

  // ===================================================================== waves
  // The point x^ρ going round, and its real part drawn against x. Shown in step 13 and in part 1 of the waves journey.
  function waves1() {
    const g = ZEROS[js.waZero], beta = js.waB1, x = js.waX;
    setOut('waXout', x.toFixed(1));
    setOut('waB1out', beta === 0.5 ? '½' : beta.toFixed(2));
    const rho = (t) => { const r = t ** beta, a = g * Math.log(t); return [r * Math.cos(a), r * Math.sin(a)]; };
    const R = 1.1 * 100 ** beta, step = R > 40 ? 20 : R > 18 ? 10 : 5;
    const ticks = []; for (let v = -Math.floor(R / step) * step; v <= R; v += step) ticks.push(v);
    const [a, b] = rho(x), off = beta > 0.5;
    const bar = (ctx, x0, y0, x1, y1) => {
      ctx.strokeStyle = INK.wave; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.lineWidth = 1;
    };
    let side;
    {
      const { ctx, w, h: ht } = G.prepare(h.$('cw1a'));
      side = Math.min(w - 40, ht - 30);
      const box = { left: (w - side) / 2 + 14, top: 6, right: (w - side) / 2 + 14 + side, bottom: 6 + side };
      const map = G.axes(ctx, box, -R, R, -R, R, { xTicks: ticks, yTicks: ticks });
      ctx.save(); G.clip(ctx, box);
      const n = 3000;
      const path = (to, color, width) => {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const t = Math.exp(Math.log(to) * i / n), [p, q] = rho(t);
          if (i) ctx.lineTo(map.X(p), map.Y(q)); else ctx.moveTo(map.X(p), map.Y(q));
        }
        ctx.stroke();
      };
      path(100, '#ffffff22', 1);
      if (x > 1) path(x, INK.accent, 1.6);
      ctx.strokeStyle = INK.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(map.X(0), map.Y(0), map.X(x ** beta) - map.X(0), 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = INK.text; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(map.X(0), map.Y(0)); ctx.lineTo(map.X(a), map.Y(b)); ctx.stroke();
      bar(ctx, map.X(0), map.Y(b), map.X(a), map.Y(b));
      ctx.fillStyle = INK.wave; ctx.beginPath(); ctx.arc(map.X(a), map.Y(b), 5, 0, 2 * Math.PI); ctx.fill();
      ctx.restore();
      text(ctx, 'x^ρ in the complex plane', box.left + 6, box.top + 16, INK.muted);
    }
    {
      const { ctx, w } = G.prepare(h.$('cw1b'));
      // The same scale up the page as the plane has across it, so that the two pink bars match.
      const box = { left: 40, top: 6, right: w - 10, bottom: 6 + side };
      const map = G.axes(ctx, box, 1, 100, -R, R, { xLabel: 'x', yTicks: ticks });
      h.maps.cw1b = map;
      ctx.save(); G.clip(ctx, box);
      for (const sgn of [1, -1]) {
        G.fn(ctx, map, (t) => sgn * t ** beta, INK.muted, 1, [4, 4]);
        if (off) G.fn(ctx, map, (t) => sgn * Math.sqrt(t), INK.approx, 1.4, [2, 4]);
      }
      G.fn(ctx, map, (t) => rho(t)[0], '#ff8fc855', 1.2);
      if (x > 1) G.fn(ctx, map, (t) => rho(t)[0], INK.wave, 1.8, null, 1, x);
      bar(ctx, map.X(x), map.Y(0), map.X(x), map.Y(a));
      ctx.fillStyle = INK.wave; ctx.beginPath(); ctx.arc(map.X(x), map.Y(a), 5, 0, 2 * Math.PI); ctx.fill();
      ctx.restore();
      text(ctx, off ? 'Real part of x^ρ, between ±x^β' : 'Real part of x^ρ, between ±√x', box.left + 6, box.top + 14, INK.muted);
      if (off) text(ctx, 'blue: ±√x, for a zero on the line', box.left + 6, box.top + 30, INK.approx);
    }
    const angle = g * Math.log(x);
    h.$('rw1').innerHTML = `x = <b>${x.toFixed(1)}</b>, ρ = ${off ? beta.toFixed(2) : '½'} + ${g.toFixed(2)}i: x<sup>ρ</sup> = ${h.minus(a.toFixed(3))} ${b < 0 ? '−' : '+'} ${Math.abs(b).toFixed(3)}i. Length ${off ? 'x<sup>β</sup>' : '√x'} = ${(x ** beta).toFixed(3)}; angle γ log x = ${angle.toFixed(2)} radians, ${(angle / (2 * Math.PI)).toFixed(2)} turns.`;
  }
  // Play: x grows from 1 to 100 evenly in log x, so the arrow turns at a steady rate.
  let waTimer = 0;
  function playWaves(on) {
    cancelAnimationFrame(waTimer);
    h.$('waPlay').setAttribute('aria-pressed', String(on));
    h.$('waPlayIcon').setAttribute('d', on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l14 8-14 8z');
    js.waPlay = on;
    if (!on) return;
    if (js.waX >= 100) js.waX = 1;
    let last = performance.now();
    const tick = (now) => {
      if (!h.$('cw1a').offsetParent) return playWaves(false); // the reader has gone elsewhere
      js.waX = Math.min(100, js.waX * 100 ** (Math.max(0, Math.min(now - last, 100)) / 25000));
      last = now;
      h.$('waX').value = js.waX;
      h.redraw();
      if (js.waX >= 100) playWaves(false); else waTimer = requestAnimationFrame(tick);
    };
    waTimer = requestAnimationFrame(tick);
  }

  function waves2() {
    const k = js.waK, g = ZEROS[k - 1];
    setOut('waKout', `${k}: γ = ${g.toFixed(2)}`);
    const { ctx, w, h: ht } = G.prepare(h.$('cw2'));
    const box = { left: 50, top: 10, right: w - 12, bottom: ht - 24 };
    const X0 = 2, X1 = 100;
    const mod = Math.hypot(0.5, g), argRho = Math.atan2(g, 0.5);
    const approx = (x) => -2 * Math.sqrt(x) / (mod * Math.log(x)) * Math.cos(g * Math.log(x) - argRho);
    const big = 2 * Math.sqrt(X1) / (mod * Math.log(X1)) * 1.4;
    const map = G.axes(ctx, box, 0, X1, -big, big, { xLabel: 'x' });
    h.maps.cw2 = map;
    ctx.save(); G.clip(ctx, box);
    for (const sgn of [1, -1]) G.fn(ctx, map, (x) => sgn * 2 * Math.sqrt(x) / (mod * Math.log(x)), INK.muted, 1, [4, 4], X0, X1);
    G.fn(ctx, map, (x) => S.zeroWave(x, 0.5, g), INK.wave, 2, null, X0, X1);
    G.fn(ctx, map, approx, INK.text, 1.2, [5, 4], X0, X1);
    const hx = h.hoverX('cw2');
    h.cursor(ctx, map, hx);
    ctx.restore();
    h.legend(ctx, box, [[INK.wave, '−Li(x^ρ) − Li(x^ρ̄), exactly'], [INK.text, '−2√x cos(γ log x − arg ρ) / (|ρ| log x)', [5, 4]], [INK.muted, '± 2√x / (|ρ| log x)', [4, 4]]]);
    if (hx != null && hx >= X0) {
      h.$('rw2').innerHTML = `At x = <b>${hx.toFixed(2)}</b> the pair ½ ± ${g.toFixed(2)}i adds <b>${h.signed(S.zeroWave(hx, 0.5, g), 4)}</b> to J(x); the approximation gives ${h.signed(approx(hx), 4)}`;
    } else {
      h.$('rw2').innerHTML = `Pair ${k}: size about ${(2 * 10 / (mod * Math.log(100))).toFixed(3)} at x = 100; one swing every 2π/γ = ${(2 * Math.PI / g).toFixed(3)} in log x.`;
    }
  }

  function waves3() {
    const beta = js.waBeta, g = ZEROS[0];
    setOut('waBetaOut', beta.toFixed(2));
    const { ctx, w, h: ht } = G.prepare(h.$('cw3'));
    const box = { left: 50, top: 10, right: w - 12, bottom: ht - 24 };
    const size = (L, b) => Math.log10(S.zeroWaveSize(10 ** L, b, g));
    const LMAX = 30, top = Math.max(16, Math.ceil(size(LMAX, beta) / 4) * 4 + 2);
    const yTicks = [];
    for (let v = 0; v <= top; v += top > 20 ? 5 : 4) yTicks.push(v);
    const map = G.axes(ctx, box, 1, LMAX, -1, top, {
      xTicks: [5, 10, 15, 20, 25, 30], xFormat: (v) => `10${sup(v)}`, yTicks, yFormat: (v) => `10${sup(v)}`, xLabel: 'x',
    });
    h.maps.cw3 = map;
    ctx.save(); G.clip(ctx, box);
    G.fn(ctx, map, (L) => Math.log10(10 ** L / (L * Math.LN10)), INK.muted, 1.2, [3, 3]);
    G.fn(ctx, map, (L) => Math.log10(Math.sqrt(10 ** L) * L * Math.LN10), INK.exact, 1, [6, 4]);
    G.fn(ctx, map, (L) => size(L, 0.5), INK.approx, 2);
    G.fn(ctx, map, (L) => size(L, beta), INK.wave, 2);
    const hx = h.hoverX('cw3');
    h.cursor(ctx, map, hx);
    ctx.restore();
    h.legend(ctx, box, [
      [INK.wave, `Wave size, zero at β = ${beta.toFixed(2)}`], [INK.approx, 'Wave size, zero on the line (β = ½)'],
      [INK.exact, '√x log x, the RH bound on the whole error', [6, 4]], [INK.muted, 'x / log x, about π(x) itself', [3, 3]],
    ]);
    const L = hx != null ? Math.max(1, Math.min(LMAX, hx)) : LMAX;
    const a = S.zeroWaveSize(10 ** L, beta, g), b = S.zeroWaveSize(10 ** L, 0.5, g);
    h.$('rw3').innerHTML = `At x = 10<sup>${L.toFixed(1)}</sup>: a zero at β = ${beta.toFixed(2)} gives waves of size about <b>${a.toPrecision(3)}</b>, against ${b.toPrecision(3)} for a zero on the line: <b>${(a / b).toPrecision(3)}</b> times bigger.`;
  }

  // ================================================================== product
  const ROOT_PRESETS = {
    2: [[1, 0.6], [-1, -0.6]],
    3: [[1.2, 0], [-0.6, 1], [-0.6, -1]],
    4: [[1, 1], [1, -1], [-1, 0.5], [-1.3, -0.4]],
    5: [[1.3, 0], [0.4, 1.2], [-1, 0.8], [-1, -0.8], [0.4, -1.2]],
  };
  // p(z) = product of (1 - z/r)
  function poly(z, roots) {
    let v = [1, 0];
    for (const r of roots) v = Zt.mul(v, Zt.sub([1, 0], Zt.div(z, r)));
    return v;
  }
  const polyCache = { key: '' };
  let polyMap = null;
  function product1() {
    const roots = js.roots;
    const { ctx, w, h: ht } = G.prepare(h.$('cp1'));
    const side = Math.min(w - 50, ht - 30);
    const box = { left: (w - side) / 2 + 10, top: 6, right: (w - side) / 2 + 10 + side, bottom: 6 + side };
    const R = 2, cells = Math.round(side / 2);
    const key = JSON.stringify(roots) + cells;
    if (polyCache.key !== key) {
      const off = document.createElement('canvas');
      off.width = cells; off.height = cells;
      const octx = off.getContext('2d'), img = octx.createImageData(cells, cells);
      for (let j = 0; j < cells; j++) {
        const y = R - (j + 0.5) / cells * 2 * R;
        for (let i = 0; i < cells; i++) {
          const x = -R + (i + 0.5) / cells * 2 * R;
          const [r, g, b] = G.phaseColour(poly([x, y], roots)), q = (j * cells + i) * 4;
          img.data[q] = r; img.data[q + 1] = g; img.data[q + 2] = b; img.data[q + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      Object.assign(polyCache, { key, off });
    }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(polyCache.off, box.left, box.top, side, side);
    const map = G.axes(ctx, box, -R, R, -R, R, { xTicks: [-2, -1, 0, 1, 2], yTicks: [-2, -1, 0, 1, 2] });
    polyMap = map;
    // z = 0, where every factor is 1
    const ox = map.X(0), oy = map.Y(0);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ox - 6, oy); ctx.lineTo(ox + 6, oy); ctx.moveTo(ox, oy - 6); ctx.lineTo(ox, oy + 6); ctx.stroke();
    text(ctx, 'p(0) = 1', ox + 8, oy - 8, '#fff');
    roots.forEach((r, i) => {
      const px = map.X(r[0]), py = map.Y(r[1]);
      ctx.fillStyle = '#0b0e14aa'; ctx.beginPath(); ctx.arc(px, py, 9, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = js.drag === i ? INK.detour || INK.j : '#fff'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(px, py, 9, 0, 2 * Math.PI); ctx.stroke();
      text(ctx, `r${'₁₂₃₄₅'[i]}`, px + 12, py - 10, '#fff', 'left', 'alphabetic', '600 13px system-ui, sans-serif');
    });
    const c = (v) => `${h.minus(v[0].toFixed(2))} ${v[1] < 0 ? '−' : '+'} ${Math.abs(v[1]).toFixed(2)}i`;
    const hv = hover('cp1');
    let msg = 'p(z) = ' + roots.map((r, i) => `(1 − z/r${'₁₂₃₄₅'[i]})`).join('') + ', with ' + roots.map((r, i) => `r${'₁₂₃₄₅'[i]} = ${c(r)}`).join(', ') + '. Drag a root.';
    if (hv && js.drag == null) {
      const z = [-R + (hv.px - box.left) / side * 2 * R, R - (hv.py - box.top) / side * 2 * R];
      if (Math.abs(z[0]) <= R && Math.abs(z[1]) <= R) {
        const v = poly(z, roots);
        msg = `z = <b>${c(z)}</b>: p(z) = <b>${c(v)}</b>, |p(z)| = ${Zt.abs(v).toFixed(3)}; log p(z) is the sum of the ${roots.length} logs log(1 − z/r).`;
      }
    }
    h.$('rp1').innerHTML = msg;
  }
  function rootAt(px, py) {
    if (!polyMap) return null;
    let best = null, bestD = 16;
    js.roots.forEach((r, i) => {
      const d = Math.hypot(polyMap.X(r[0]) - px, polyMap.Y(r[1]) - py);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }
  function dragTo(px, py) {
    const m = polyMap;
    let x = m.x0 + (px - m.box.left) / (m.box.right - m.box.left) * (m.x1 - m.x0);
    let y = m.y1 - (py - m.box.top) / (m.box.bottom - m.box.top) * (m.y1 - m.y0);
    x = Math.max(-1.95, Math.min(1.95, x)); y = Math.max(-1.95, Math.min(1.95, y));
    // A root at 0 would make 1 - z/r meaningless; keep it a little away.
    const d = Math.hypot(x, y);
    if (d < 0.1) { const k = 0.1 / (d || 1); x = d ? x * k : 0.1; y *= d ? k : 0; }
    js.roots[js.drag] = [x, y];
  }

  function product2() {
    const N = js.prN;
    setOut('prNout', String(N));
    const { ctx, w, h: ht } = G.prepare(h.$('cp2'));
    const box = { left: 46, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, -5.5, 5.5, -1.2, 1.6, { xLabel: 'x', xTicks: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5] });
    h.maps.cp2 = map;
    ctx.save(); G.clip(ctx, box);
    const sinc = (x) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
    G.fn(ctx, map, sinc, INK.exact, 3);
    G.fn(ctx, map, (x) => Math.max(-5, Math.min(5, S.sineProduct(x, N))), INK.approx, 1.8, [6, 3]);
    for (let n = 1; n <= 5; n++) {
      for (const x of [n, -n]) {
        ctx.beginPath(); ctx.arc(map.X(x), map.Y(0), 5, 0, 2 * Math.PI);
        if (n <= N) { ctx.fillStyle = INK.approx; ctx.fill(); } else { ctx.strokeStyle = INK.muted; ctx.lineWidth = 1.5; ctx.stroke(); }
      }
    }
    const hx = h.hoverX('cp2');
    h.cursor(ctx, map, hx);
    ctx.restore();
    h.legend(ctx, { left: box.right - 290, top: box.top }, [[INK.exact, 'sin(πx) / (πx)'], [INK.approx, `Product over n ≤ ${N} of (1 − x²/n²)`, [6, 3]]]);
    let basel = 0;
    for (let n = 1; n <= N; n++) basel += 1 / (n * n);
    if (hx != null) {
      h.$('rp2').innerHTML = `x = <b>${h.minus(hx.toFixed(2))}</b>: sin(πx)/(πx) = <b>${h.minus(sinc(hx).toFixed(4))}</b>, product = ${h.minus(S.sineProduct(hx, N).toFixed(4))}`;
    } else {
      h.$('rp2').innerHTML = `Coefficient of x² in the product: −(1 + 1/4 + … + 1/${N * N || 1}) = <b>${h.minus((-basel).toFixed(5))}</b>; in sin(πx)/(πx) it is −π²/6 = −${(Math.PI ** 2 / 6).toFixed(5)}`;
    }
  }

  const xiCache = { ts: null };
  function product3() {
    const K = js.prK;
    setOut('prKout', K === 1 ? '1 pair' : `${K} pairs`);
    const T = 60;
    const weight = (t) => Math.exp(Math.PI * t / 4) * Math.pow(1 + t * t, -7 / 8);
    if (!xiCache.ts) {
      const ts = [], exact = [];
      const x0 = S.Xi(0);
      for (let i = 0; i <= 600; i++) { const t = T * i / 600; ts.push(t); exact.push(S.Xi(t) / x0 * weight(t)); }
      xiCache.ts = ts; xiCache.exact = exact;
      xiCache.big = Math.max(...exact.map(Math.abs));
    }
    const { ts, exact, big } = xiCache;
    // Values far off the scale break the line rather than draw spikes to its edge.
    const fit = (v) => (Math.abs(v) > 3 * big ? NaN : v);
    const prod = ts.map((t) => fit(S.xiProduct(t, ZEROS, K) * weight(t)));
    if (js.prTail && !xiCache.full) {
      const beyond = S.xiTail(ZEROS, ZEROS.length); // estimate for the zeros past the table
      xiCache.full = ts.map((t) => S.xiProduct(t, ZEROS, ZEROS.length) * Math.exp(-t * t * beyond) * weight(t));
    }
    const { ctx, w, h: ht } = G.prepare(h.$('cp3'));
    const box = { left: 50, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 0, T, -1.3 * big, 1.3 * big, { xLabel: 't' });
    h.maps.cp3 = map;
    ctx.save(); G.clip(ctx, box);
    G.curve(ctx, map, ts, exact, INK.exact, 3);
    if (js.prTail) G.curve(ctx, map, ts, xiCache.full, INK.j, 1.6, [2, 3]);
    G.curve(ctx, map, ts, prod, INK.approx, 1.8, [6, 3]);
    ZEROS.forEach((g, k) => {
      if (g > T) return;
      ctx.beginPath(); ctx.arc(map.X(g), map.Y(0), 5, 0, 2 * Math.PI);
      if (k < K) { ctx.fillStyle = INK.approx; ctx.fill(); } else { ctx.strokeStyle = INK.muted; ctx.lineWidth = 1.5; ctx.stroke(); }
    });
    const hx = h.hoverX('cp3');
    h.cursor(ctx, map, hx);
    ctx.restore();
    const items = [[INK.exact, 'Ξ(t) / Ξ(0)'], [INK.approx, `Product over ${K} pair${K === 1 ? '' : 's'} of (1 − t²/γ²)`, [6, 3]]];
    if (js.prTail) items.push([INK.j, 'All 1000 pairs, × estimate for the zeros beyond', [2, 3]]);
    h.legend(ctx, box, items);
    text(ctx, 'both magnified by e^(πt/4) / (1 + t²)^(7/8), since Ξ shrinks fast', box.right - 4, box.top + 14, INK.muted, 'right');
    const t = hx != null ? Math.max(0, Math.min(T, hx)) : 40;
    const want = S.Xi(t) / S.Xi(0), got = S.xiProduct(t, ZEROS, K);
    const full = S.xiProduct(t, ZEROS, ZEROS.length) * Math.exp(-t * t * S.xiTail(ZEROS, ZEROS.length));
    const e = (v) => h.minus(v.toExponential(3));
    h.$('rp3').innerHTML = `At t = <b>${t.toFixed(2)}</b>: Ξ(t)/Ξ(0) = <b>${e(want)}</b>; product over ${K} pairs = ${e(got)}` +
      (js.prTail ? `; all 1000 pairs with the estimate beyond = ${e(full)}` : '');
  }

  // ================================================================ geometric
  const FRACTION = (k) => (k <= 4 ? ['½', '¼', '⅛', '¹⁄₁₆'][k - 1] : `1/${2 ** k}`);
  function geometric1() {
    const n = js.geN;
    setOut('geNout', String(n));
    const { ctx, w, h: ht } = G.prepare(h.$('cg1'));
    const side = Math.min(w - 40, ht - 20), x0 = (w - side) / 2, y0 = 10;
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, side, side);
    // Each piece takes half of the empty rectangle, alternately its left and top half.
    let rx = x0, ry = y0, rw = side, rh = side;
    for (let k = 1; k <= 12; k++) {
      let px, py, pw, ph;
      if (k % 2) { px = rx; py = ry; pw = rw / 2; ph = rh; rx += pw; rw -= pw; } else { px = rx; py = ry; pw = rw; ph = rh / 2; ry += ph; rh -= ph; }
      if (k <= n) {
        ctx.fillStyle = k % 2 ? INK.accent : INK.j;
        ctx.globalAlpha = k === n ? 1 : 0.78;
        ctx.fillRect(px + 1, py + 1, pw - 2, ph - 2);
        ctx.globalAlpha = 1;
        const label = FRACTION(k);
        const size = Math.min(28, Math.min(pw, ph) * 0.32);
        if (size >= 10) text(ctx, label, px + pw / 2, py + ph / 2, INK.ground, 'center', 'middle', `600 ${size}px system-ui, sans-serif`);
      }
      if (k === n) {
        // the gap still empty
        ctx.save();
        ctx.setLineDash([5, 4]); ctx.strokeStyle = INK.wave; ctx.lineWidth = 2;
        ctx.strokeRect(rx + 1, ry + 1, rw - 2, rh - 2);
        ctx.restore();
        if (Math.min(rw, rh) > 34) text(ctx, 'gap', rx + rw / 2, ry + rh / 2, INK.wave, 'center', 'middle');
      }
    }
    const sum = 1 - 2 ** -n;
    h.$('rg1').innerHTML = `${Array.from({ length: Math.min(n, 5) }, (_, i) => FRACTION(i + 1)).join(' + ')}${n > 5 ? ' + …' : ''} = <b>${sum.toPrecision(Math.min(12, n + 2))}</b>; the gap left is 1/${2 ** n} = ${(2 ** -n).toPrecision(3)}`;
  }

  function geometric2() {
    const r = js.geR;
    setOut('geRout', h.minus(r.toFixed(2)));
    const N = 25;
    const sums = [];
    let sum = 0, term = 1;
    for (let k = 1; k <= N; k++) { sum += term; term *= r; sums.push(sum); }
    const limit = Math.abs(r) < 1 ? 1 / (1 - r) : null;
    const cap = 12;
    const lo = Math.max(-cap, Math.min(-1, ...sums, limit ?? 0)), hi = Math.min(cap, Math.max(2, ...sums, limit ?? 0)) * 1.08;
    const { ctx, w, h: ht } = G.prepare(h.$('cg2'));
    const box = { left: 46, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 0.3, N + 0.7, lo, hi, { xTicks: [1, 5, 10, 15, 20, 25], xLabel: 'terms added' });
    h.maps.cg2 = map;
    ctx.save(); G.clip(ctx, box);
    if (r !== 1) {
      const v = 1 / (1 - r);
      if (v >= lo && v <= hi) {
        ctx.strokeStyle = limit != null ? INK.smooth : INK.edge; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(box.left, map.Y(v)); ctx.lineTo(box.right, map.Y(v)); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, limit != null ? `1/(1 − r) = ${h.minus(v.toFixed(3))}` : `1/(1 − r) = ${h.minus(v.toFixed(3))}, never reached`, box.right - 6, map.Y(v) - 6, limit != null ? INK.smooth : INK.muted, 'right');
      }
    }
    sums.forEach((v, i) => {
      const off = v > hi || v < lo, y = map.Y(Math.max(lo, Math.min(hi, v)));
      ctx.fillStyle = off ? INK.wave : INK.approx;
      ctx.beginPath();
      if (off) { const up = v > hi; ctx.moveTo(map.X(i + 1) - 5, y + (up ? 8 : -8)); ctx.lineTo(map.X(i + 1) + 5, y + (up ? 8 : -8)); ctx.lineTo(map.X(i + 1), y); }
      else ctx.arc(map.X(i + 1), y, 4, 0, 2 * Math.PI);
      ctx.fill();
    });
    ctx.restore();
    const show = sums.slice(0, 6).map((v) => h.minus(Number(v.toPrecision(5)))).join(', ');
    h.$('rg2').innerHTML = `r = <b>${h.minus(r.toFixed(2))}</b>: the sums go ${show}, …` + (limit != null
      ? ` and settle on <b>${h.minus(limit.toFixed(4))}</b>; after 25 terms rⁿ = ${h.minus((r ** 25).toPrecision(2))}.`
      : ` and never settle: rⁿ = ${h.minus((r ** 25).toPrecision(3))} after 25 terms.`) + (sums.some((v) => v > hi || v < lo) ? ' Triangles mark sums off the chart.' : '');
  }

  // The area under 1/(1 − t) up to r: n terms of the series, and what is left over.
  function logseries1() {
    const r = js.geQ, n = js.geM, { sum, rest, bound } = S.logSeries(r, n);
    setOut('geMout', String(n)); setOut('geQout', r.toFixed(2));
    const { ctx, w, h: ht } = G.prepare(h.$('cg4'));
    const box = { left: 40, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 0, 1, 0, Math.max(3, 1.15 / (1 - r)), { xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1], xLabel: 't' });
    h.maps.cg4 = map;
    const whole = (t) => 1 / (1 - t), part = (t) => S.geometric(t, n - 1);
    const fill = (top, base, colour) => {
      ctx.fillStyle = colour; ctx.beginPath();
      for (let i = 0; i <= 200; i++) ctx.lineTo(map.X(r * i / 200), map.Y(top(r * i / 200)));
      for (let i = 200; i >= 0; i--) ctx.lineTo(map.X(r * i / 200), map.Y(base(r * i / 200)));
      ctx.fill();
    };
    ctx.save(); G.clip(ctx, box);
    fill(part, () => 0, INK.j + '66');
    fill(whole, part, INK.wave + '99');
    G.fn(ctx, map, part, INK.j, 1.8, null, 0, r);
    G.fn(ctx, map, whole, INK.accent, 2.2, null, 0, 0.995);
    ctx.strokeStyle = INK.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(map.X(r), box.bottom); ctx.lineTo(map.X(r), map.Y(whole(r))); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    text(ctx, '1/(1 − t)', map.X(r) - 10, map.Y(whole(r)) + 4, INK.accent, 'right');
    const small = (x) => { if (x >= 0.0001) return x.toFixed(5); const p = Math.floor(Math.log10(x)); return `${(x / 10 ** p).toFixed(1)}×10⁻${sup(-p)}`; };
    const head = (name, colour) => `<th${colour ? ` style="color:${colour}"` : ''}>${name}</th>`;
    h.$('rg4').innerHTML = `<div class="pieces"><table class="forms"><thead><tr>${head(`First ${n === 1 ? 'term' : `${n} terms`}`, INK.j)}${head('Left over', INK.wave)}${head('<span style="white-space:nowrap">−log(1 − r)</span>', INK.accent)}${head('Left over is at most')}</tr></thead><tbody><tr>`
      + [sum.toFixed(5), small(rest), (-Math.log(1 - r)).toFixed(5), small(bound)].map((x) => `<td><b>${x}</b></td>`).join('') + '</tr></tbody></table></div>';
  }

  let geoCum = null; // product over primes up to each n, for the chosen s
  function geometric3() {
    const p = js.geP, s = js.geS;
    setOut('geSout', s.toFixed(2));
    const r = Math.pow(p, -s), factor = 1 / (1 - r);
    const { ctx, w, h: ht } = G.prepare(h.$('cg3'));
    // Top: the terms of this prime's factor, laid end to end.
    const left = 46, right = w - 16, topH = 74;
    const X = (v) => left + v / (factor * 1.05) * (right - left);
    text(ctx, `The factor for ${p}: 1 + 1/${p}ˢ + 1/${p * p}ˢ + … = 1/(1 − 1/${p}ˢ)`, left, 16, INK.muted);
    let cum = 0;
    for (let k = 0; k < 14; k++) {
      const t = r ** k;
      ctx.fillStyle = k % 2 ? INK.j : INK.accent;
      ctx.fillRect(X(cum), 26, Math.max(1, X(cum + t) - X(cum) - 1), 30);
      const label = k === 0 ? '1' : `1/${p ** k}ˢ`;
      if (X(cum + t) - X(cum) > ctx.measureText(label).width + 10) text(ctx, label, (X(cum) + X(cum + t)) / 2, 41, INK.ground, 'center', 'middle', '600 12px system-ui, sans-serif');
      cum += t;
    }
    ctx.strokeStyle = INK.smooth; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(X(factor), 20); ctx.lineTo(X(factor), 62); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, `= ${factor.toFixed(4)}`, Math.min(X(factor) + 6, right - 60), 70, INK.smooth);
    // Bottom: the product of all the factors for primes up to P.
    const N = 10000;
    if (!geoCum || geoCum.s !== s) {
      const vals = new Float64Array(N + 1);
      let prod = 1;
      const isP = new Uint8Array(N + 1);
      for (const q of h.primes.primes) if (q <= N) isP[q] = 1;
      for (let n = 1; n <= N; n++) { if (isP[n]) prod /= 1 - Math.pow(n, -s); vals[n] = prod; }
      geoCum = { s, vals };
    }
    const vals = geoCum.vals, z = s > 1 ? Zt.zeta([s, 0])[0] : Infinity;
    const box = { left, top: topH + 26, right: w - 26, bottom: ht - 24 };
    const top = Math.min(Math.max(vals[N], s > 1 ? z : 0) * 1.12, 1e6);
    const map = G.axes(ctx, box, 1, 4, 0, top, { xTicks: [1, 2, 3, 4], xFormat: (v) => String(10 ** v), xLabel: 'primes up to P (log scale)' });
    h.maps.cg3 = map;
    ctx.save(); G.clip(ctx, box);
    if (s > 1) {
      ctx.strokeStyle = INK.smooth; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(box.left, map.Y(z)); ctx.lineTo(box.right, map.Y(z)); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, `ζ(${s.toFixed(2)}) = ${z.toFixed(4)}`, box.right - 6, map.Y(z) - 6, INK.smooth, 'right');
    }
    const xs = [], ys = [];
    for (let i = 0; i <= 600; i++) { const L = 1 + 3 * i / 600; xs.push(L); ys.push(vals[Math.round(10 ** L)]); }
    G.curve(ctx, map, xs, ys, INK.approx, 2);
    const hx = h.hoverX('cg3');
    h.cursor(ctx, map, hx);
    ctx.restore();
    text(ctx, 'Product of the factors for all primes up to P', box.left + 8, box.top + 14, INK.muted);
    const P = hx != null ? Math.max(10, Math.min(N, Math.round(10 ** hx))) : N;
    h.$('rg3').innerHTML = `This factor: <b>${factor.toFixed(4)}</b> (finite, since 1/${p}ˢ = ${r.toFixed(4)} is less than 1). Product over the ${h.primes.pi(P)} primes up to ${P}: <b>${vals[P].toPrecision(5)}</b>` + (s > 1 ? `, heading for ζ(s) = ${z.toFixed(4)}.` : ', and still growing.');
  }

  // =================================================================== complex
  // A square plane from -R to R, centred in the canvas, leaving `below` pixels underneath.
  function planeBox(w, ht, below = 0) {
    const side = Math.max(120, Math.min(w - 50, ht - 30 - below));
    return { left: (w - side) / 2 + 12, top: 6, right: (w - side) / 2 + 12 + side, bottom: 6 + side, side };
  }
  function arrow(ctx, x0, y0, x1, y1, color, width = 2, dash, gap = 0) {
    if (gap) { const d = Math.hypot(x1 - x0, y1 - y0); if (d > gap) { x1 -= (x1 - x0) * gap / d; y1 -= (y1 - y0) * gap / d; } }
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), head = Math.min(10, L * 0.4);
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * head * 0.6, y1 - Math.sin(a) * head * 0.6); ctx.stroke();
    ctx.setLineDash([]);
    if (L > 2) {
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.lineTo(x1 - head * Math.cos(a - 0.4), y1 - head * Math.sin(a - 0.4));
      ctx.lineTo(x1 - head * Math.cos(a + 0.4), y1 - head * Math.sin(a + 0.4));
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function dot(ctx, x, y, color, r = 5) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill(); }
  const cText = (z, d = 2) => {
    const re = Math.abs(z[0]) < 5e-13 ? 0 : z[0], im = Math.abs(z[1]) < 5e-13 ? 0 : z[1];
    const r = Number(re.toFixed(d)), m = Number(Math.abs(im).toFixed(d));
    if (m === 0) return h.minus(String(r));
    const ip = m === 1 ? 'i' : `${m}i`;
    if (r === 0) return (im < 0 ? '−' : '') + ip;
    return `${h.minus(String(r))} ${im < 0 ? '−' : '+'} ${ip}`;
  };
  const deg = (t) => { let d = t * 180 / Math.PI; if (Math.abs(d) < 1e-9) d = 0; return `${h.minus(d.toFixed(Math.abs(d - Math.round(d)) < 0.05 ? 0 : 1))}°`; };

  function complex1() {
    const a = js.cxA, b = js.cxB, z = [a, b], W = [-1, 2];
    setOut('cxAout', h.minus(String(a))); setOut('cxBout', h.minus(String(b)));
    const { ctx, w, h: ht } = G.prepare(h.$('cx1'));
    const R = 4, box = planeBox(w, ht);
    const ticks = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
    const map = G.axes(ctx, box, -R, R, -R, R, { xTicks: ticks, yTicks: ticks, yFormat: (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`) });
    // the imaginary axis through 0
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(map.X(0) + 0.5, box.top); ctx.lineTo(map.X(0) + 0.5, box.bottom); ctx.stroke();
    text(ctx, 'real', box.right - 4, map.Y(0) - 6, INK.muted, 'right');
    text(ctx, 'imaginary', map.X(0) + 6, box.top + 14, INK.muted);
    ctx.save(); G.clip(ctx, box);
    // dashed guides from z to the axes: a across, b up
    ctx.strokeStyle = INK.accent; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(map.X(a), map.Y(0)); ctx.lineTo(map.X(a), map.Y(b)); ctx.lineTo(map.X(0), map.Y(b)); ctx.stroke(); ctx.setLineDash([]);
    if (js.cxAdd) {
      const s = S.cAdd(z, W);
      arrow(ctx, map.X(0), map.Y(0), map.X(W[0]), map.Y(W[1]), INK.j, 1.5, [5, 4], 5);
      arrow(ctx, map.X(a), map.Y(b), map.X(s[0]), map.Y(s[1]), INK.j, 2.2, null, 7);
      dot(ctx, map.X(W[0]), map.Y(W[1]), INK.j, 4);
      text(ctx, 'w', map.X(W[0]) - 8, map.Y(W[1]) - 8, INK.j, 'right');
      dot(ctx, map.X(s[0]), map.Y(s[1]), INK.text, 6);
      text(ctx, 'z + w', map.X(s[0]) + 9, map.Y(s[1]) - 9, INK.text);
    }
    dot(ctx, map.X(a), map.Y(b), INK.accent, 6);
    text(ctx, 'z', map.X(a) + 9, map.Y(b) + (b >= 0 ? -9 : 18), INK.accent, 'left', 'alphabetic', '600 14px system-ui, sans-serif');
    ctx.restore();
    let msg = `z = <b>${cText(z, 1)}</b>: ${h.minus(String(a))} across and ${h.minus(String(b))} up.`;
    if (js.cxAdd) {
      const s = S.cAdd(z, W);
      msg += ` z + w = (${h.minus(String(a))} + (−1)) + (${h.minus(String(b))} + 2)i = <b>${cText(s, 1)}</b>: z moved 1 left and 2 up.`;
    }
    h.$('rx1').innerHTML = msg;
  }

  const CX_W = { i: [0, 1], '-1': [-1, 0], 2: [2, 0], '1+i': [1, 1], rot: [0.9 * Math.cos(Math.PI / 6), 0.9 * Math.sin(Math.PI / 6)] };
  const CX_WNAME = { i: 'i', '-1': '−1', 2: '2', '1+i': '1 + i', rot: '0.9 at 30°' };
  function complex2() {
    const W = CX_W[js.cxW], K = js.cxK, z0 = [js.cxA, js.cxB];
    setOut('cxKout', String(K));
    const pts = [z0];
    for (let k = 1; k <= 12; k++) pts.push(S.cMul(pts[k - 1], W));
    // Scale to fit what is drawn: z0 and the points up to K, at least ±2.
    const far = Math.max(2, ...pts.slice(0, K + 1).map((p) => Math.max(Math.abs(p[0]), Math.abs(p[1]))));
    const R = far <= 4 ? 4 : Math.ceil(far * 1.15);
    const { ctx, w, h: ht } = G.prepare(h.$('cx2'));
    const box = planeBox(w, ht);
    const map = G.axes(ctx, box, -R, R, -R, R, { xCount: 5, yCount: 5 });
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(map.X(0) + 0.5, box.top); ctx.lineTo(map.X(0) + 0.5, box.bottom); ctx.stroke();
    ctx.save(); G.clip(ctx, box);
    const [r0] = S.polar(z0);
    if (Math.abs(S.polar(W)[0] - 1) < 1e-9 && r0 > 0) { // a circle when |w| = 1
      ctx.strokeStyle = INK.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(map.X(0), map.Y(0), map.X(r0) - map.X(0), 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    }
    for (let k = 1; k <= K; k++) {
      const p = pts[k - 1], q = pts[k];
      // the turn, as an arc from p's direction to q's
      const [rp, ap] = S.polar(p), [, aq] = S.polar(q);
      let da = aq - ap; while (da <= -Math.PI) da += 2 * Math.PI; while (da > Math.PI) da -= 2 * Math.PI;
      if (rp > 0 && Math.abs(da) > 0.01 && k === K) {
        const rr = Math.min(map.X(rp) - map.X(0), 40);
        ctx.strokeStyle = INK.j; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(map.X(0), map.Y(0), rr, -ap, -(ap + da), da > 0); ctx.stroke();
      }
      arrow(ctx, map.X(p[0]), map.Y(p[1]), map.X(q[0]), map.Y(q[1]), k === K ? INK.smooth : '#f0a35e66', k === K ? 2 : 1.2, null, k === K ? 6 : 4);
    }
    for (let k = 0; k <= K; k++) {
      const p = pts[k];
      ctx.strokeStyle = k === K ? INK.text : '#ffffff33'; ctx.lineWidth = k === K ? 1.6 : 1;
      ctx.beginPath(); ctx.moveTo(map.X(0), map.Y(0)); ctx.lineTo(map.X(p[0]), map.Y(p[1])); ctx.stroke();
      dot(ctx, map.X(p[0]), map.Y(p[1]), k === 0 ? INK.accent : k === K ? INK.text : INK.smooth, k === K || k === 0 ? 5.5 : 3.5);
    }
    const last = pts[K];
    text(ctx, 'z', map.X(z0[0]) + 9, map.Y(z0[1]) - 9, INK.accent, 'left', 'alphabetic', '600 14px system-ui, sans-serif');
    if (K > 0) text(ctx, `w${K > 1 ? sup(K) : ''}z`, map.X(last[0]) + 9, map.Y(last[1]) + 16, INK.text, 'left', 'alphabetic', '600 14px system-ui, sans-serif');
    ctx.restore();
    const [rw, aw] = S.polar(W), [rz, az] = S.polar(z0), [rl, al] = S.polar(last);
    if (rz === 0) { h.$('rx2').innerHTML = 'z = 0 has no direction, and any multiple of it is still 0. Choose another z in part 1 of this journey.'; return; }
    h.$('rx2').innerHTML = `w = ${CX_WNAME[js.cxW]}: size <b>${rw.toFixed(3)}</b>, angle <b>${deg(aw)}</b>. z = ${cText(z0, 1)}: size ${rz.toFixed(3)}, angle ${deg(az)}.` +
      (K ? ` After ${K} multiplication${K > 1 ? 's' : ''}: w${K > 1 ? sup(K) : ''}z = <b>${cText(last, 3)}</b>, size ${rl.toPrecision(4)} = ${rz.toFixed(3)} × ${rw.toFixed(3)}${K > 1 ? sup(K) : ''}, angle ${deg(al)} (${deg(az)} + ${K} × ${deg(aw)}, give or take whole turns).` : ' Move the slider to multiply.');
  }

  const cxCache = { key: '' };
  function complex3() {
    const n = js.cxN;
    setOut('cxNout', h.minus(String(n)));
    const { ctx, w, h: ht } = G.prepare(h.$('cx3'));
    const below = 80, box = planeBox(w, ht, below), side = box.side;
    const R = 2, cells = Math.round(side / 2), key = [n, cells].join();
    if (cxCache.key !== key) {
      const off = document.createElement('canvas');
      off.width = cells; off.height = cells;
      const octx = off.getContext('2d'), img = octx.createImageData(cells, cells);
      for (let j = 0; j < cells; j++) {
        const y = R - (j + 0.5) / cells * 2 * R;
        for (let i = 0; i < cells; i++) {
          const x = -R + (i + 0.5) / cells * 2 * R;
          const [r, g, b] = G.phaseColour(S.cPowInt([x, y], n)), q = (j * cells + i) * 4;
          img.data[q] = r; img.data[q + 1] = g; img.data[q + 2] = b; img.data[q + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      Object.assign(cxCache, { key, off });
    }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(cxCache.off, box.left, box.top, side, side);
    const map = G.axes(ctx, box, -R, R, -R, R, { xTicks: [-2, -1, 0, 1, 2], yTicks: [-2, -1, 0, 1, 2], yFormat: (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`) });
    // A key underneath: the colour wheel of directions, and the brightness scale of sizes.
    const ky = box.bottom + 44, kw = Math.min(150, (side - 30) / 2);
    const strip = (x0, f, label) => {
      for (let i = 0; i < kw; i++) { const [r, g, b] = G.phaseColour(f(i / (kw - 1))); ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`; ctx.fillRect(x0 + i, ky, 1.5, 12); }
      text(ctx, label, x0, ky - 4, INK.muted);
    };
    const kx = box.left;
    strip(kx, (u) => S.fromPolar(1, -Math.PI + 2 * Math.PI * u), 'direction (hue)');
    text(ctx, '−180°', kx, ky + 26, INK.muted); text(ctx, '0°', kx + kw / 2, ky + 26, INK.muted, 'center'); text(ctx, '180°', kx + kw, ky + 26, INK.muted, 'right');
    const kx2 = box.left + kw + 30;
    strip(kx2, (u) => [Math.pow(2, -5 + 10 * u), 0], 'size (brightness)');
    text(ctx, '1/32', kx2, ky + 26, INK.muted); text(ctx, '1', kx2 + kw / 2, ky + 26, INK.muted, 'center'); text(ctx, '32', kx2 + kw, ky + 26, INK.muted, 'right');
    const hv = hover('cx3');
    let msg = n === 0 ? 'z⁰ = 1 everywhere: one flat red, the colour of direction 0° and size 1.'
      : `zⁿ with n = ${h.minus(String(n))}: ${n > 0 ? `a zero at 0, where the colours go round ${n === 1 ? 'once' : n + ' times'}` : `a pole at 0, where the colours go round ${n === -1 ? 'once' : -n + ' times'} the other way`}. Point at the picture to read a value.`;
    if (hv) {
      const z = [-R + (hv.px - box.left) / side * 2 * R, R - (hv.py - box.top) / side * 2 * R];
      if (Math.abs(z[0]) <= R && Math.abs(z[1]) <= R) {
        const v = S.cPowInt(z, n), [rv, av] = S.polar(v), [rz, az] = S.polar(z);
        msg = `z = <b>${cText(z, 2)}</b> (size ${rz.toFixed(2)}, angle ${deg(az)}): ${n < 0 ? 'z⁻' + sup(-n) : 'z' + sup(n)} = <b>${rv > 1e4 ? 'huge' : cText(v, 2)}</b>, size ${rv > 1e4 ? rv.toExponential(1) : rv.toFixed(2)}, angle ${deg(av)}.`;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(hv.px, hv.py, 6, 0, 2 * Math.PI); ctx.stroke();
      }
    }
    h.$('rx3').innerHTML = msg;
  }

  // ====================================================================== logs
  const bigNum = (n) => (n >= 1e6 ? `${(n / 10 ** Math.floor(Math.log10(n))).toFixed(n % 10 ** Math.floor(Math.log10(n)) ? 2 : 0)}×10${sup(Math.floor(Math.log10(n)))}` : n.toLocaleString('en-GB'));
  function logs1() {
    const m = js.lgM, K = js.lgK;
    setOut('lgKout', String(K));
    const { ctx, w, h: ht } = G.prepare(h.$('cl1'));
    const left = 30, right = w - 30, rowA = Math.round(ht * 0.3), rowB = Math.round(ht * 0.72);
    const pows = Array.from({ length: K + 1 }, (_, j) => m ** j);
    const top = Math.max(m, pows[K]);
    // Ordinary ruler.
    text(ctx, `An ordinary ruler from 0 to ${bigNum(top)}`, left, rowA - 44, INK.muted);
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(left, rowA); ctx.lineTo(right, rowA); ctx.stroke();
    const XA = (v) => left + v / top * (right - left);
    text(ctx, '0', XA(0), rowA + 18, INK.muted, 'center');
    let lastLabel = Infinity;
    for (let j = K; j >= 0; j--) {
      const x = XA(pows[j]);
      dot(ctx, x, rowA, j === K ? INK.text : INK.accent, j === K ? 5 : 4);
      const label = bigNum(pows[j]);
      if (lastLabel - x > ctx.measureText(label).width + 10) { text(ctx, label, x, rowA - 12, j === K ? INK.text : INK.accent, 'center'); lastLabel = x - ctx.measureText(label).width / 2; }
    }
    // Logarithmic ruler: position log10 v.
    const L = Math.max(1, K * Math.log10(m));
    const XB = (lv) => left + lv / L * (right - left);
    text(ctx, 'A logarithmic ruler: each number placed at its log₁₀', left, rowB - 44, INK.muted);
    ctx.strokeStyle = INK.edge;
    ctx.beginPath(); ctx.moveTo(left, rowB); ctx.lineTo(right, rowB); ctx.stroke();
    for (let d = 0; d <= Math.floor(L); d++) { // tick at each power of ten
      const x = XB(d);
      ctx.strokeStyle = INK.edge; ctx.beginPath(); ctx.moveTo(x, rowB - 5); ctx.lineTo(x, rowB + 5); ctx.stroke();
      if ((right - left) / L > 26 || d % 2 === 0) text(ctx, String(d), x, rowB + 20, INK.muted, 'center');
    }
    text(ctx, 'log₁₀', right, rowB + 36, INK.muted, 'right');
    const step = XB(Math.log10(m)) - XB(0);
    for (let j = 0; j <= K; j++) {
      const x = XB(j * Math.log10(m));
      if (j) arrow(ctx, XB((j - 1) * Math.log10(m)), rowB - 22, x, rowB - 22, INK.j, 1.4, null, 2);
      dot(ctx, x, rowB, j === K ? INK.text : INK.accent, j === K ? 5 : 4);
      const label = bigNum(pows[j]);
      if (step > ctx.measureText(label).width + 6 || j === K || j === 0) text(ctx, label, x, rowB - 30, j === K ? INK.text : INK.accent, 'center');
    }
    const lg = K * Math.log10(m);
    h.$('rl1').innerHTML = `${m}${sup(K)} = <b>${bigNum(pows[K])}</b>. On the log ruler each × ${m} is a step of log₁₀ ${m} = ${Math.log10(m).toFixed(4)}, so ${m}${sup(K)} sits at ${K} × ${Math.log10(m).toFixed(4)} = <b>${lg.toFixed(4)}</b>` +
      (pows[K] >= 10 ? `: it has ${Math.floor(lg) + 1} digits.` : '.');
  }

  function logs2() {
    const b = js.lgB, slope = Math.log(b);
    setOut('lgBout', Math.abs(b - Math.E) < 0.005 ? 'e' : b.toFixed(2));
    const { ctx, w, h: ht } = G.prepare(h.$('cl2'));
    const box = { left: 40, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, -2, 2, 0, 6, { xTicks: [-2, -1, 0, 1, 2], yTicks: [0, 1, 2, 3, 4, 5, 6], xLabel: 'x' });
    h.maps.cl2 = map;
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.edge; ctx.beginPath(); ctx.moveTo(map.X(0) + 0.5, box.top); ctx.lineTo(map.X(0) + 0.5, box.bottom); ctx.stroke();
    G.fn(ctx, map, Math.exp, INK.muted, 1, [4, 4]);
    G.fn(ctx, map, (x) => 1 + slope * x, INK.j, 1.6);
    G.fn(ctx, map, (x) => Math.pow(b, x), INK.accent, 2.4);
    // slope triangle: one across, slope up
    ctx.strokeStyle = INK.smooth; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(map.X(0), map.Y(1)); ctx.lineTo(map.X(1), map.Y(1)); ctx.lineTo(map.X(1), map.Y(1 + slope)); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, '1 across', map.X(0.5), map.Y(1) + 16, INK.smooth, 'center');
    text(ctx, `${slope.toFixed(3)} up`, map.X(1) + 6, map.Y(1 + slope / 2), INK.smooth, 'left', 'middle');
    dot(ctx, map.X(0), map.Y(1), INK.text, 4);
    const hx = h.hoverX('cl2');
    h.cursor(ctx, map, hx);
    ctx.restore();
    const name = Math.abs(b - Math.E) < 0.005 ? 'e' : b.toFixed(2);
    h.legend(ctx, box, [[INK.accent, `y = ${name}ˣ`], [INK.j, 'its tangent at x = 0'], [INK.muted, 'y = eˣ', [4, 4]]]);
    let msg = `Base <b>${name}</b>: slope at x = 0 is <b>${slope.toFixed(4)}</b> (that is log ${name}).` + (Math.abs(slope - 1) < 0.003 ? ' Slope 1: this is e.' : ` To get slope 1, ${slope < 1 ? 'raise' : 'lower'} the base.`);
    if (hx != null) msg += ` At x = ${h.minus(hx.toFixed(2))}: ${name}ˣ = ${Math.pow(b, hx).toFixed(3)}, slope there ${(slope * Math.pow(b, hx)).toFixed(3)}.`;
    h.$('rl2').innerHTML = msg;
  }

  let lgData = null;
  const lgWidth = (x) => Math.min(10000, Math.max(50, Math.round(x / 2)));
  function logs3() {
    const L = js.lgX, x0 = Math.round(10 ** L);
    setOut('lgXout', bigNum(x0));
    if (!lgData) {
      lgData = [];
      for (let l = 2; l <= 9.6001; l += 0.05) {
        const x = Math.round(10 ** l), W = lgWidth(x);
        lgData.push({ l, lm: Math.log10(x + W / 2), x, W, d: S.primesInWindow(x, W) / W }); // drawn at the middle of its window
      }
    }
    const { ctx, w, h: ht } = G.prepare(h.$('cl3'));
    // The strip: 200 numbers from x0.
    const N = 200, sl = 40, sr = w - 12, cw = (sr - sl) / N, sy = 26, sh = 34;
    text(ctx, `The 200 numbers from ${bigNum(x0)}: primes lit`, sl, sy - 8, INK.muted);
    let inStrip = 0;
    const isPrime = (n) => { if (n < 2) return false; for (let p = 2; p * p <= n; p++) if (n % p === 0) return false; return true; };
    for (let i = 0; i < N; i++) {
      const p = isPrime(x0 + i);
      if (p) inStrip++;
      ctx.fillStyle = p ? INK.accent : INK.line;
      ctx.fillRect(sl + i * cw, p ? sy : sy + sh * 0.6, Math.max(1, cw - (cw > 3 ? 1 : 0)), p ? sh : sh * 0.4);
    }
    // The chart.
    const box = { left: 46, top: sy + sh + 30, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 2, 9.6, 0, 0.3, { xTicks: [2, 3, 4, 5, 6, 7, 8, 9], xFormat: (v) => `10${sup(v)}`, yTicks: [0, 0.1, 0.2, 0.3], xLabel: 'x (log scale)' });
    h.maps.cl3 = map;
    ctx.save(); G.clip(ctx, box);
    G.fn(ctx, map, (l) => 1 / (l * Math.LN10), INK.smooth, 2);
    for (const q of lgData) dot(ctx, map.X(q.lm), map.Y(q.d), Math.abs(q.l - L) < 0.026 ? INK.text : INK.approx, Math.abs(q.l - L) < 0.026 ? 5 : 3);
    ctx.strokeStyle = INK.text; ctx.setLineDash([3, 3]); const Lm = Math.log10(x0 + lgWidth(x0) / 2);
    ctx.beginPath(); ctx.moveTo(map.X(Lm), box.top); ctx.lineTo(map.X(Lm), box.bottom); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    h.legend(ctx, { left: Math.max(box.left + 4, box.right - 270), top: box.top }, [[INK.approx, 'share of numbers that are prime'], [INK.smooth, '1 / log x']]);
    const W = lgWidth(x0), c = S.primesInWindow(x0, W);
    h.$('rl3').innerHTML = `Strip: ${inStrip} primes among 200 numbers. In the ${W.toLocaleString('en-GB')} numbers from ${bigNum(x0)}: <b>${c}</b> primes, a share of <b>${(c / W).toFixed(4)}</b> (one in ${(W / c).toFixed(1)}); 1/log x = <b>${(1 / Math.log(x0)).toFixed(4)}</b> (one in ${Math.log(x0).toFixed(1)}).`;
  }

  // =================================================================== eitheta
  const piText = (t) => {
    const q = t / Math.PI;
    for (const [v, s] of [[0, '0'], [0.5, 'π/2'], [1, 'π'], [1.5, '3π/2'], [2, '2π'], [3, '3π'], [4, '4π']]) if (Math.abs(q - v) < 0.002) return s;
    return t.toFixed(2);
  };
  function eitheta1() {
    const t = js.etT, n = js.etN;
    setOut('etTout', piText(t)); setOut('etNout', String(n));
    const pts = S.spinSteps(t, n), end = pts[n], target = S.expI(t);
    const far = Math.max(...pts.map((p) => Math.max(Math.abs(p[0]), Math.abs(p[1]))));
    const R = Math.max(1.5, Math.ceil(far * 1.15 * 2) / 2);
    const { ctx, w, h: ht } = G.prepare(h.$('ce5'));
    const box = planeBox(w, ht);
    const map = G.axes(ctx, box, -R, R, -R, R, { xCount: 6, yCount: 6, yFormat: (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`) });
    ctx.strokeStyle = INK.edge; ctx.beginPath(); ctx.moveTo(map.X(0) + 0.5, box.top); ctx.lineTo(map.X(0) + 0.5, box.bottom); ctx.stroke();
    ctx.save(); G.clip(ctx, box);
    const r1 = map.X(1) - map.X(0);
    ctx.strokeStyle = INK.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(map.X(0), map.Y(0), r1, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    // the turn through theta along the circle
    ctx.strokeStyle = INK.j; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(map.X(0), map.Y(0), r1, 0, -t, true); ctx.stroke();
    // the n steps
    ctx.strokeStyle = INK.smooth; ctx.lineWidth = 1.8;
    ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(map.X(p[0]), map.Y(p[1])) : ctx.moveTo(map.X(p[0]), map.Y(p[1])))); ctx.stroke();
    if (n <= 40) pts.forEach((p) => dot(ctx, map.X(p[0]), map.Y(p[1]), INK.smooth, 3));
    ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(map.X(0), map.Y(0)); ctx.lineTo(map.X(end[0]), map.Y(end[1])); ctx.stroke();
    dot(ctx, map.X(target[0]), map.Y(target[1]), INK.j, 6);
    dot(ctx, map.X(end[0]), map.Y(end[1]), INK.text, 5);
    dot(ctx, map.X(1), map.Y(0), INK.accent, 4);
    text(ctx, '1', map.X(1) + 6, map.Y(0) + 16, INK.accent);
    ctx.restore();
    h.legend(ctx, { left: box.left + 4, top: box.top }, [[INK.smooth, `× (1 + iθ/n), ${n} time${n > 1 ? 's' : ''}`], [INK.j, 'turning θ round the circle']]);
    const [re, ae] = S.polar(end);
    h.$('re5').innerHTML = `θ = ${piText(t)}: each step multiplies by 1 + ${(t / n).toFixed(4)}i, turning ${(Math.atan(t / n)).toFixed(4)} radians and stretching × ${Math.hypot(1, t / n).toFixed(4)}. ` +
      `After ${n}: <b>${cText(end, 3)}</b>, size ${re.toFixed(3)}. The point at angle θ on the circle: <b>${cText(target, 3)}</b>; still ${Math.hypot(end[0] - target[0], end[1] - target[1]).toFixed(3)} away.`;
  }

  function eitheta2() {
    const t = js.etT2;
    setOut('etT2out', piText(t));
    const { ctx, w, h: ht } = G.prepare(h.$('ce6'));
    const wide = w >= 620;
    // circle panel and wave panel, side by side or stacked
    const cSide = wide ? Math.min(ht - 34, w * 0.36) : Math.min(w - 50, ht * 0.42);
    const cBox = wide ? { left: 40, top: 8, right: 40 + cSide, bottom: 8 + cSide } : { left: (w - cSide) / 2 + 10, top: 8, right: (w - cSide) / 2 + 10 + cSide, bottom: 8 + cSide };
    const R = 1.25;
    const cm = G.axes(ctx, cBox, -R, R, -R, R, { xTicks: [-1, 0, 1], yTicks: [-1, 0, 1], yFormat: (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`) });
    ctx.strokeStyle = INK.edge; ctx.beginPath(); ctx.moveTo(cm.X(0) + 0.5, cBox.top); ctx.lineTo(cm.X(0) + 0.5, cBox.bottom); ctx.stroke();
    const r1 = cm.X(1) - cm.X(0), [c, s] = S.expI(t);
    ctx.strokeStyle = INK.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cm.X(0), cm.Y(0), r1, 0, 2 * Math.PI); ctx.stroke();
    ctx.strokeStyle = '#ffffff99'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cm.X(0), cm.Y(0), r1 * 0.25, 0, -(t % (2 * Math.PI)), true); ctx.stroke();
    ctx.strokeStyle = INK.text; ctx.beginPath(); ctx.moveTo(cm.X(0), cm.Y(0)); ctx.lineTo(cm.X(c), cm.Y(s)); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK.accent; ctx.beginPath(); ctx.moveTo(cm.X(0), cm.Y(0)); ctx.lineTo(cm.X(c), cm.Y(0)); ctx.stroke();
    ctx.strokeStyle = INK.j; ctx.beginPath(); ctx.moveTo(cm.X(c), cm.Y(0)); ctx.lineTo(cm.X(c), cm.Y(s)); ctx.stroke();
    dot(ctx, cm.X(c), cm.Y(s), INK.text, 5.5);
    text(ctx, 'e^(iθ)', cm.X(c) + (c >= 0 ? 8 : -8), cm.Y(s) + (s >= 0 ? -8 : 16), INK.text, c >= 0 ? 'left' : 'right');
    // waves
    const gBox = wide ? { left: cBox.right + 50, top: 8, right: w - 12, bottom: ht - 24 } : { left: 40, top: cBox.bottom + 34, right: w - 12, bottom: ht - 24 };
    const T = 4 * Math.PI;
    const gm = G.axes(ctx, gBox, 0, T, -1.25, 1.25, { xTicks: [0, Math.PI, 2 * Math.PI, 3 * Math.PI, 4 * Math.PI], xFormat: piText, yTicks: [-1, 0, 1], xLabel: 'θ' });
    h.maps.ce6 = gm;
    ctx.save(); G.clip(ctx, gBox);
    G.fn(ctx, gm, Math.cos, '#7aa7ff55', 1.2); G.fn(ctx, gm, Math.sin, '#5fd3a655', 1.2);
    G.fn(ctx, gm, Math.cos, INK.accent, 2, null, 0, t); G.fn(ctx, gm, Math.sin, INK.j, 2, null, 0, t);
    ctx.strokeStyle = INK.text; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gm.X(t), gBox.top); ctx.lineTo(gm.X(t), gBox.bottom); ctx.stroke(); ctx.setLineDash([]);
    dot(ctx, gm.X(t), gm.Y(c), INK.accent, 5); dot(ctx, gm.X(t), gm.Y(s), INK.j, 5);
    ctx.restore();
    h.legend(ctx, { left: gBox.right - 190, top: gBox.top }, [[INK.accent, 'cos θ, the real part'], [INK.j, 'sin θ, the imaginary part']]);
    const turns = t / (2 * Math.PI);
    h.$('re6').innerHTML = `θ = <b>${piText(t)}</b> (${(t * 180 / Math.PI).toFixed(0)}°, ${turns.toFixed(2)} turns): e<sup>iθ</sup> = cos θ + i sin θ = <b>${cText([c, s], 3)}</b>.`;
  }

  // =================================================================== fourier
  const square = (x) => { const r = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return r === 0 || r === Math.PI ? 0 : r < Math.PI ? 1 : -1; };
  function drawSquare(ctx, map, x0, x1) {
    ctx.strokeStyle = INK.exact; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]);
    ctx.beginPath();
    let first = true;
    for (let k = Math.floor(x0 / Math.PI); k * Math.PI <= x1; k++) {
      const a = Math.max(x0, k * Math.PI), b = Math.min(x1, (k + 1) * Math.PI), v = k % 2 === 0 ? 1 : -1;
      if (first) { ctx.moveTo(map.X(a), map.Y(v)); first = false; } else ctx.lineTo(map.X(a), map.Y(v));
      ctx.lineTo(map.X(b), map.Y(v));
    }
    ctx.stroke(); ctx.setLineDash([]);
  }
  const PI_TICKS = (a, b) => { const t = []; for (let k = Math.ceil(a / Math.PI); k * Math.PI <= b; k++) t.push(k * Math.PI); return t; };
  const piLabel = (v) => { const k = Math.round(v / Math.PI); return k === 0 ? '0' : k === 1 ? 'π' : k === -1 ? '−π' : `${h.minus(String(k))}π`; };
  const WAVE_INK = ['#ff8fc8', '#f0a35e', '#5fd3a6', '#c49bff', '#ffd36e', '#6ee0ff'];
  function fourier1() {
    const N = js.foN;
    setOut('foNout', String(N));
    const { ctx, w, h: ht } = G.prepare(h.$('cf1'));
    const box = { left: 40, top: 10, right: w - 12, bottom: ht - 24 };
    const X0 = -Math.PI, X1 = 3 * Math.PI;
    const map = G.axes(ctx, box, X0, X1, -1.5, 2.3, { xTicks: PI_TICKS(X0, X1), xFormat: piLabel, yTicks: [-1, 0, 1], xLabel: 'x' });
    h.maps.cf1 = map;
    ctx.save(); G.clip(ctx, box);
    drawSquare(ctx, map, X0, X1);
    if (js.foParts) for (let k = 1; k <= Math.min(N, 6); k++) { const m = 2 * k - 1; G.fn(ctx, map, (x) => 4 / Math.PI * Math.sin(m * x) / m, WAVE_INK[k - 1] + 'aa', 1.1); }
    G.fn(ctx, map, (x) => S.squarePartial(x, N), INK.accent, 2.2);
    const hx = h.hoverX('cf1');
    h.cursor(ctx, map, hx);
    ctx.restore();
    const items = [[INK.accent, `sum of the first ${N} wave${N > 1 ? 's' : ''}`], [INK.exact, 'the square wave', [5, 4]]];
    if (js.foParts) items.push([WAVE_INK[0], `the separate waves${N > 6 ? ' (first 6)' : ''}`]);
    h.legend(ctx, { left: Math.max(box.left + 4, box.right - 230), top: box.top }, items);
    const terms = Array.from({ length: Math.min(N, 4) }, (_, k) => (k ? `sin ${2 * k + 1}x/${2 * k + 1}` : 'sin x')).join(' + ') + (N > 4 ? ` + … + sin ${2 * N - 1}x/${2 * N - 1}` : '');
    let msg = `(4/π)(${terms}).`;
    if (hx != null) msg += ` At x = ${h.minus(hx.toFixed(2))}: sum = <b>${h.minus(S.squarePartial(hx, N).toFixed(4))}</b>, square wave = ${h.minus(String(square(hx)))}.`;
    else msg += ` At x = π/2 the sum is <b>${S.squarePartial(Math.PI / 2, N).toFixed(4)}</b>; the square wave is 1.`;
    h.$('rf1').innerHTML = msg;
  }

  function fourier2() {
    const N = js.foN2;
    setOut('foN2out', String(N));
    const { ctx, w, h: ht } = G.prepare(h.$('cf2'));
    const box = { left: 46, top: 10, right: w - 12, bottom: ht - 24 };
    const X0 = -0.6, X1 = 1.2;
    const map = G.axes(ctx, box, X0, X1, -1.35, 1.45, { yTicks: [-1, 0, 1], xLabel: 'x, near the jump at 0' });
    h.maps.cf2 = map;
    const pk = S.gibbsPeak(N), lim = 1.178979744;
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.wave; ctx.setLineDash([2, 4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(box.left, map.Y(lim)); ctx.lineTo(box.right, map.Y(lim)); ctx.stroke(); ctx.setLineDash([]);
    drawSquare(ctx, map, X0, X1);
    // a few earlier sums, faint, to show the spike narrowing
    for (const m of [Math.round(N / 4), Math.round(N / 2)]) if (m >= 1 && m < N) G.fn(ctx, map, (x) => S.squarePartial(x, m), '#7aa7ff40', 1.2);
    ctx.save(); ctx.beginPath(); ctx.rect(box.left, box.top, box.right - box.left, box.bottom - box.top); ctx.clip();
    const n = Math.max(600, Math.min(4000, N * 40)), xs = [], ys = [];
    for (let i = 0; i <= n; i++) { const x = X0 + (X1 - X0) * i / n; xs.push(x); ys.push(S.squarePartial(x, N)); }
    G.curve(ctx, map, xs, ys, INK.accent, 2.2);
    ctx.restore();
    dot(ctx, map.X(pk.x), map.Y(pk.y), INK.wave, 5);
    const hx = h.hoverX('cf2');
    h.cursor(ctx, map, hx);
    ctx.restore();
    text(ctx, '1.179', box.right - 4, map.Y(lim) - 5, INK.wave, 'right');
    h.legend(ctx, { left: box.left + 6, top: box.top }, [[INK.accent, `sum of ${N} waves`], ['#7aa7ff80', `${Math.round(N / 4)} and ${Math.round(N / 2)} waves`], [INK.exact, 'the square wave', [5, 4]]]);
    let msg = `With ${N} waves the first peak is at x = π/${2 * N} = ${pk.x.toPrecision(3)}, height <b>${pk.y.toFixed(4)}</b>: an overshoot of ${(pk.y - 1).toFixed(4)}, or ${((pk.y - 1) / 2 * 100).toFixed(2)}% of the jump of 2.`;
    if (hx != null) msg += ` At x = ${h.minus(hx.toFixed(3))}: ${h.minus(S.squarePartial(hx, N).toFixed(4))}.`;
    h.$('rf2').innerHTML = msg;
  }

  // ====================================================================== area
  const invLog = (t) => 1 / Math.log(t);
  function area1() {
    const n = js.arN, where = js.arWhere, A = 2, B = 30;
    setOut('arNout', String(n));
    const { ctx, w, h: ht } = G.prepare(h.$('ca1'));
    const box = { left: 40, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 0, 32, 0, 1.6, { xTicks: [0, 2, 5, 10, 15, 20, 25, 30], yTicks: [0, 0.5, 1, 1.5], xLabel: 't' });
    h.maps.ca1 = map;
    ctx.save(); G.clip(ctx, box);
    // the exact area, shaded
    ctx.fillStyle = '#5fd3a62a';
    ctx.beginPath(); ctx.moveTo(map.X(A), map.Y(0));
    for (let i = 0; i <= 300; i++) { const t = A + (B - A) * i / 300; ctx.lineTo(map.X(t), map.Y(invLog(t))); }
    ctx.lineTo(map.X(B), map.Y(0)); ctx.closePath(); ctx.fill();
    const dx = (B - A) / n;
    for (let i = 0; i < n; i++) {
      const t0 = A + i * dx, y = invLog(t0 + where * dx);
      ctx.fillStyle = '#7aa7ff40'; ctx.fillRect(map.X(t0), map.Y(y), map.X(t0 + dx) - map.X(t0), map.Y(0) - map.Y(y));
      ctx.strokeStyle = INK.accent; ctx.lineWidth = 1; ctx.strokeRect(map.X(t0) + 0.5, map.Y(y) + 0.5, map.X(t0 + dx) - map.X(t0), map.Y(0) - map.Y(y));
      if (n <= 30) dot(ctx, map.X(t0 + where * dx), map.Y(y), INK.accent, 2.5);
    }
    G.fn(ctx, map, invLog, INK.j, 2.4, null, 1.15, 32);
    const hx = h.hoverX('ca1');
    h.cursor(ctx, map, hx);
    ctx.restore();
    h.legend(ctx, { left: Math.max(box.left + 4, box.right - 250), top: box.top }, [[INK.j, 'y = 1 / log t'], [INK.accent, `${n} rectangle${n > 1 ? 's' : ''}, each ${dx.toPrecision(3)} wide`]]);
    const est = S.rectangleSum(invLog, A, B, n, where), exact = S.areaUnderInvLog(A, B);
    let msg = `Rectangles: <b>${est.toFixed(4)}</b>. Area under the curve from 2 to 30: <b>${exact.toFixed(4)}</b>. ${est > exact ? 'Over' : 'Under'} by ${Math.abs(est - exact).toFixed(4)}.`;
    if (hx != null && hx > 1.15) msg += ` At t = ${hx.toFixed(2)}: 1/log t = ${invLog(hx).toFixed(4)}.`;
    h.$('ra1').innerHTML = msg;
  }

  function area2() {
    const L = js.arX, x = Math.round(10 ** L);
    setOut('arXout', x.toLocaleString('en-GB'));
    const { ctx, w, h: ht } = G.prepare(h.$('ca2'));
    const split = Math.round(ht * 0.46);
    // Top: primes as blocks of area 1, under the curve.
    const top = { left: 46, top: 10, right: w - 12, bottom: split - 22 };
    const tm = G.axes(ctx, top, 0, x, 0, 1.15, { yTicks: [0, 0.5, 1], xLabel: 't' });
    h.maps.ca2 = tm;
    ctx.save(); G.clip(ctx, top);
    const pr = h.primes.primes;
    const blockW = Math.max(0.6, tm.X(1) - tm.X(0));
    ctx.fillStyle = blockW > 2 ? '#7aa7ffb0' : '#7aa7ff80';
    for (const p of pr) { if (p > x) break; ctx.fillRect(tm.X(p), tm.Y(1), blockW, tm.Y(0) - tm.Y(1)); }
    ctx.fillStyle = '#5fd3a640';
    ctx.beginPath(); ctx.moveTo(tm.X(2), tm.Y(0));
    for (let i = 0; i <= 400; i++) { const t = 2 * Math.pow(x / 2, i / 400); ctx.lineTo(tm.X(t), tm.Y(invLog(t))); }
    ctx.lineTo(tm.X(x), tm.Y(0)); ctx.closePath(); ctx.fill();
    G.fn(ctx, tm, invLog, INK.j, 2, null, 1.5, x);
    ctx.restore();
    h.legend(ctx, { left: Math.max(top.left + 4, top.right - 260), top: top.top }, [[INK.accent, 'a block of area 1 at each prime'], [INK.j, 'area under 1 / log t from 2']]);
    // Bottom: the running totals.
    const bot = { left: 46, top: split + 10, right: w - 12, bottom: ht - 24 };
    const n = h.primes.pi(x), area = S.areaUnderInvLog(2, Math.max(2.0001, x));
    const bm = G.axes(ctx, bot, 0, x, 0, Math.max(n, area) * 1.12, { xLabel: 'x' });
    ctx.save(); G.clip(ctx, bot);
    const jx = [], jv = [];
    let c = 0;
    for (const p of pr) { if (p > x) break; c++; jx.push(p); jv.push(c); }
    G.staircase(ctx, bm, jx, jv, 0, INK.accent, 1.8);
    G.fn(ctx, bm, (t) => (t <= 2 ? 0 : S.areaUnderInvLog(2, t, 200)), INK.j, 2, null, 2, x);
    ctx.restore();
    text(ctx, 'running totals up to x', bot.left + 8, bot.top + 14, INK.muted);
    h.legend(ctx, { left: bot.left + 8, top: bot.top + 22 }, [[INK.accent, 'number of primes, π(x)'], [INK.j, 'area from 2 to x']]);
    h.$('ra2').innerHTML = `Up to x = ${x.toLocaleString('en-GB')}: <b>${n}</b> primes; area under 1/log t from 2 to x = <b>${area.toFixed(1)}</b> (off by ${h.minus((area - n).toFixed(1))}, or ${(Math.abs(area - n) / n * 100).toFixed(1)}%). Adding the fixed 1.045 gives Li(x) = ${h.P.li(x).toFixed(1)}.`;
  }

  // ===================================================================== gamma
  const halfText = (s) => (Math.abs(s - Math.round(s * 2) / 2) < 0.005 ? (Math.round(s * 2) % 2 ? h.minus(`${Math.round(s * 2)}/2`) : h.minus(String(Math.round(s)))) : h.minus(s.toFixed(2)));
  function gamma1() {
    const s = js.gaS;
    setOut('gaSout', halfText(s));
    const { ctx, w, h: ht } = G.prepare(h.$('cga1'));
    const split = Math.round(ht * 0.5);
    const top = { left: 46, top: 10, right: w - 12, bottom: split - 22 };
    const tm = G.axes(ctx, top, 0, 5.6, 0, 26, { xTicks: [0, 1, 2, 3, 4, 5], yTicks: [0, 6, 12, 18, 24], xLabel: 's' });
    h.maps.cga1 = tm;
    ctx.save(); G.clip(ctx, top);
    G.fn(ctx, tm, S.gammaReal, INK.accent, 2.2, null, 0.04, 5.6);
    for (let n = 1; n <= 5; n++) dot(ctx, tm.X(n), tm.Y(S.gammaReal(n)), INK.exact, 4.5);
    const g = S.gammaReal(s);
    ctx.strokeStyle = INK.j; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(tm.X(s), tm.Y(0)); ctx.lineTo(tm.X(s), tm.Y(g)); ctx.lineTo(tm.X(0), tm.Y(g)); ctx.stroke(); ctx.setLineDash([]);
    dot(ctx, tm.X(s), tm.Y(g), INK.j, 6);
    ctx.restore();
    for (let n = 1; n <= 5; n++) if (tm.X(n) - tm.X(n - 1) > 40) text(ctx, `${n - 1}!`, tm.X(n), tm.Y(S.gammaReal(n)) - 9, INK.exact, 'center');
    h.legend(ctx, { left: top.left + 8, top: top.top }, [[INK.accent, 'Γ(s)'], [INK.exact, 'the factorials, Γ(n) = (n − 1)!']]);
    // bottom: the integrand and its area
    const bot = { left: 46, top: split + 10, right: w - 12, bottom: ht - 24 };
    const f = (t) => Math.pow(t, s - 1) * Math.exp(-t);
    const peak = s > 1 ? f(s - 1) : 1;
    const ymax = s >= 1 ? peak * 1.25 : 2.2;
    const bm = G.axes(ctx, bot, 0, 12, 0, ymax, { xTicks: [0, 2, 4, 6, 8, 10, 12], xLabel: 't' });
    ctx.save(); G.clip(ctx, bot);
    ctx.fillStyle = '#5fd3a640';
    ctx.beginPath(); ctx.moveTo(bm.X(0), bm.Y(0));
    for (let i = 0; i <= 500; i++) { const t = Math.max(1e-6, 12 * (i / 500) ** 2); ctx.lineTo(bm.X(t), bm.Y(Math.min(f(t), ymax * 2))); }
    ctx.lineTo(bm.X(12), bm.Y(0)); ctx.closePath(); ctx.fill();
    G.fn(ctx, bm, (t) => Math.min(f(t), ymax * 2), INK.j, 2, null, 1e-4, 12);
    ctx.restore();
    text(ctx, `y = t^(${halfText(s - 1)}) e^(−t): shaded area = Γ(${halfText(s)})`, bot.right - 6, bot.top + 14, INK.j, 'right');
    const fact = Math.abs(s - Math.round(s)) < 0.005 ? ` = ${Math.round(s) - 1}!` : '';
    h.$('rga1').innerHTML = `Γ(${halfText(s)}) = <b>${g.toPrecision(6)}</b>${fact}.` + (Math.abs(s - 0.5) < 0.005 ? ` √π = ${Math.sqrt(Math.PI).toPrecision(6)}.` : '') + ` Check: Γ(s + 1) = ${S.gammaReal(s + 1).toPrecision(6)} = ${halfText(s)} × ${g.toPrecision(6)}.`;
  }

  function gamma2() {
    const s = js.gaS2;
    setOut('gaS2out', halfText(s));
    const { ctx, w, h: ht } = G.prepare(h.$('cga2'));
    const box = { left: 40, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, -4.7, 4.7, -7, 7, { xTicks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], yTicks: [-6, -4, -2, 0, 2, 4, 6], xLabel: 's' });
    h.maps.cga2 = map;
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.wave; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    for (let k = 0; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(map.X(-k), box.top); ctx.lineTo(map.X(-k), box.bottom); ctx.stroke(); }
    ctx.setLineDash([]);
    // between the poles, one piece at a time, so no line jumps across a pole
    G.fn(ctx, map, S.gammaReal, INK.accent, 2.2, null, 0.003, 4.7);
    for (let k = 0; k < 5; k++) G.fn(ctx, map, (x) => Math.max(-50, Math.min(50, S.gammaReal(x))), INK.accent, 2.2, null, -k - 0.997, -k - 0.003);
    // the chain back from the positive side
    const chain = [];
    if (s <= 0 && Math.abs(s - Math.round(s)) > 0.004) { let v = s; while (v <= 0) { chain.push(v); v += 1; } chain.push(v); }
    for (let i = chain.length - 1; i > 0; i--) {
      const a = chain[i], b = chain[i - 1], ya = S.gammaReal(a), yb = S.gammaReal(b);
      if (Math.abs(ya) < 7 && Math.abs(yb) < 7) arrow(ctx, map.X(a), map.Y(ya), map.X(b), map.Y(yb), INK.smooth, 1.6, [4, 3], 6);
      dot(ctx, map.X(a), map.Y(Math.max(-7, Math.min(7, ya))), INK.smooth, 4);
    }
    const onPole = Math.abs(s - Math.round(s)) < 0.004 && Math.round(s) <= 0;
    if (!onPole) { const g = S.gammaReal(s); if (Math.abs(g) < 7) dot(ctx, map.X(s), map.Y(g), INK.text, 6); }
    ctx.restore();
    text(ctx, 'poles', map.X(-0.05), box.top + 14, INK.wave, 'right');
    let msg;
    if (onPole) msg = `s = ${Math.round(s) === 0 ? '0' : h.minus(String(Math.round(s)))}: a pole. Going back to here means dividing by ${Math.round(s) === 0 ? '0' : h.minus(String(Math.round(s)))}${Math.round(s) === 0 ? '' : ' after a division by 0 already'}, so Γ is infinite.`;
    else if (s > 0) msg = `s = ${halfText(s)} > 0: Γ(s) = <b>${S.gammaReal(s).toPrecision(5)}</b>, straight from the area. Slide s below 0.`;
    else {
      const v0 = chain.at(-1);
      const divs = chain.slice(0, -1).map((v) => `(${halfText(v)})`).join(' × ');
      msg = `Γ(${halfText(s)}) = Γ(${halfText(v0)}) / [${divs}] = ${S.gammaReal(v0).toPrecision(5)} / ${chain.slice(0, -1).reduce((p, v) => p * v, 1).toPrecision(5)} = <b>${S.gammaReal(s).toPrecision(5)}</b>`;
    }
    h.$('rga2').innerHTML = msg;
  }

  // Γ(s), its mirror image Γ(1 − s), and their product, which is π / sin(πs).
  function reflect1() {
    const s = js.gaR, k = Math.round(s), whole = Math.abs(s - k) < 0.005;
    setOut('gaRout', halfText(s));
    const { ctx, w, h: ht } = G.prepare(h.$('cga4'));
    const box = { left: 40, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, -3.7, 4.7, -9, 9, { xTicks: [-3, -2, -1, 0, 1, 2, 3, 4], yTicks: [-6, -3, 0, 3, 6], xLabel: 's' });
    h.maps.cga4 = map;
    const clamp = (f) => (x) => Math.max(-60, Math.min(60, f(x)));
    const g = S.gammaReal, mirror = (x) => g(1 - x), product = (x) => g(x) * g(1 - x), sine = (x) => Math.PI / Math.sin(Math.PI * x);
    ctx.save(); G.clip(ctx, box);
    // one piece between each pair of whole numbers, so no line jumps across a pole
    const pieces = (f, colour, width, dash) => { for (let n = -4; n < 5; n++) G.fn(ctx, map, clamp(f), colour, width, dash || null, Math.max(-3.7, n + 0.003), Math.min(4.7, n + 0.997)); };
    pieces(g, INK.accent, 1.6);
    pieces(mirror, INK.smooth, 1.6);
    pieces(product, INK.j, 3.4);
    pieces(sine, INK.text, 1.6, [5, 5]);
    if (!whole) for (const [f, colour] of [[g, INK.accent], [mirror, INK.smooth], [product, INK.j]]) if (Math.abs(f(s)) < 9) dot(ctx, map.X(s), map.Y(f(s)), colour, 5);
    ctx.restore();
    const n4 = (x) => h.minus(String(Number(x.toFixed(4))));
    const head = (name, colour) => `<th${colour ? ` style="color:${colour}"` : ''}>${name}</th>`;
    const cells = whole ? [k <= 0 ? '∞' : n4(g(k)), k >= 1 ? '∞' : n4(g(1 - k)), '∞', '0', '∞'] : [g(s), mirror(s), product(s), Math.sin(Math.PI * s), sine(s)].map(n4);
    h.$('rga4').innerHTML = `<div class="pieces"><table class="forms"><thead><tr>${head('Γ(s)', INK.accent)}${head('Γ(1 − s)', INK.smooth)}${head('Γ(s) Γ(1 − s)', INK.j)}${head('sin(πs)')}${head('π / sin(πs)')}</tr></thead><tbody><tr>`
      + cells.map((x) => `<td><b>${x}</b></td>`).join('') + '</tr></tbody></table></div>';
  }

  // The loop again, for (−x)^(s−1) / (1 + x): one pole, at −1.
  function reflect2() {
    const s = js.gaL, r = Math.pow(10, js.gaC), onPole = Math.abs(js.gaC) < 0.005;
    // whole numbers from 10 up, and powers of ten from 10,000, to keep the labels short
    const short = (n) => { if (Math.abs(n) < 1e4) return h.minus(n.toLocaleString('en-GB')); const p = Math.floor(Math.log10(Math.abs(n)) + 1e-9), m = Number((n / 10 ** p).toFixed(1)); return `${m === 1 ? '' : m === -1 ? '−' : `${h.minus(String(m))}×`}10${sup(p)}`; };
    setOut('gaLout', s.toFixed(2)); const tiny = () => { const p = Math.floor(js.gaC + 1e-9), m = Number((r / 10 ** p).toFixed(1)); return `${m === 1 ? '' : `${m}×`}10⁻${sup(-p)}`; };
    setOut('gaCout', r < 0.00999 ? tiny() : r < 0.0999 ? r.toFixed(3) : r < 10 ? r.toFixed(2) : short(Math.round(r)));
    const { ctx, w, h: ht } = G.prepare(h.$('cga5'));
    const bw = Math.min(w - 76, (ht - 30) * 22 / 14), left = Math.max((w - bw) / 2 + 12, 58); // room for labels like −5×10⁵i
    const box = { left, top: 6, right: left + bw, bottom: 6 + bw * 14 / 22 };
    const z = Math.max(1, r / 5.5); // zoom out once the circle would fill the view
    const im = (q) => (q === 0 ? '0' : `${short(q)}i`);
    const map = G.axes(ctx, box, -8 * z, 14 * z, -7 * z, 7 * z, z === 1 ? { xTicks: [-8, -4, 0, 4, 8, 12], yTicks: [-4, 0, 4], yFormat: im } : { xCount: 5, yCount: 3, xFormat: short, yFormat: im });
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(map.X(0) + 0.5, box.top); ctx.lineTo(map.X(0) + 0.5, box.bottom); ctx.stroke();
    drawCut(ctx, map, box);
    drawLoop(ctx, map, box, r, [INK.smooth, INK.j, INK.smooth]);
    poleMark(ctx, map.X(-1), map.Y(0), r > 1 && !onPole);
    ctx.restore();
    text(ctx, 'cut', box.right - 8, map.Y(0) - 10, INK.muted, 'right');
    text(ctx, 'legs', box.right - 8, map.Y(0) + 24, INK.smooth, 'right');
    if (map.X(r) - map.X(0) < 5.5) text(ctx, 'small circle, not to scale', map.X(0), map.Y(0) - 20, INK.j, 'center');
    // the label sits outside a small circle and inside a large one
    if (r > 4 && z < 4) text(ctx, 'pole at −1', map.X(-1), map.Y(0) + 22, '#fff', 'center');
    else if (z >= 4) text(ctx, 'pole at −1, next to 0', map.X(0), map.Y(0) + 22, '#fff', 'center');
    else text(ctx, 'pole at −1', map.X(-Math.max(r, 1)) - 12, map.Y(0) + 5, '#fff', 'right');
    const head = (name, colour) => `<th${colour ? ` style="color:${colour}"` : ''}>${name}</th>`;
    const row = (list) => `<tr>${list.map((x) => `<td><b>${x}</b></td>`).join('')}</tr>`;
    const v = onPole ? null : S.reflectionLoop(s, r), small = -2 * Math.PI, f = -2 * Math.sin(Math.PI * s);
    h.$('rga5').innerHTML = '<div class="pieces">'
      + `<table class="forms"><caption>Adding up the path</caption><thead><tr>${head('Two legs', INK.smooth)}${head('Circle', INK.j)}${head('Total')}${head('Pole at −1')}</tr></thead><tbody>`
      + row([...(v ? [imText(v.legs), imText(v.circle), imText(v.total)] : ['–', '–', '–']), onPole ? 'on the circle' : r > 1 ? 'passed' : 'not passed']) + '</tbody></table>'
      + `<table class="forms"><caption>From the small loop to the formula</caption><thead><tr>${head('Small loop')}${head('Factor, −2i sin(πs)')}${head('Loop ÷ factor = π/sin(πs)')}${head('Γ(s) Γ(1 − s)')}</tr></thead><tbody>`
      + row([imText(small), imText(f), (small / f).toFixed(4), (S.gammaReal(s) * S.gammaReal(1 - s)).toFixed(4)]) + '</tbody></table></div>';
  }

  const gaCache = { key: '' };
  function gamma3() {
    const half = js.gaF === 2, p = js.gaP;
    setOut('gaPout', h.minus(p.toFixed(1)));
    const f = (z) => S.gamma(half ? [z[0] / 2, z[1] / 2] : z);
    const { ctx, w, h: ht } = G.prepare(h.$('cga3'));
    const box = planeBox(w, ht), side = box.side;
    const X0 = -6.5, X1 = 4.5, Y0 = -5.5, Y1 = 5.5; // a square view
    const cells = Math.round(side / 2), key = [half, cells].join();
    if (gaCache.key !== key) {
      const off = document.createElement('canvas');
      off.width = cells; off.height = cells;
      const octx = off.getContext('2d'), img = octx.createImageData(cells, cells);
      for (let j = 0; j < cells; j++) {
        const y = Y1 - (j + 0.5) / cells * (Y1 - Y0);
        for (let i = 0; i < cells; i++) {
          const x = X0 + (i + 0.5) / cells * (X1 - X0);
          const [r, g, b] = G.phaseColour(f([x, y])), q = (j * cells + i) * 4;
          img.data[q] = r; img.data[q + 1] = g; img.data[q + 2] = b; img.data[q + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      Object.assign(gaCache, { key, off });
    }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(gaCache.off, box.left, box.top, side, side);
    const map = G.axes(ctx, box, X0, X1, Y0, Y1, { xTicks: [-6, -4, -2, 0, 2, 4], yTicks: [-4, -2, 0, 2, 4], yFormat: (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`) });
    ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(map.X(p), map.Y(0), 7, 0, 2 * Math.PI); ctx.stroke();
    const hv = hover('cga3');
    let z = [p, 0];
    if (hv) {
      const zz = [X0 + (hv.px - box.left) / side * (X1 - X0), Y1 - (hv.py - box.top) / side * (Y1 - Y0)];
      if (zz[0] >= X0 && zz[0] <= X1 && zz[1] >= Y0 && zz[1] <= Y1) z = zz;
    }
    const name = half ? 'Γ(s/2)' : 'Γ(s)';
    const arg = half ? [z[0] / 2, z[1] / 2] : z;
    const poleAt = Math.abs(arg[1]) < 1e-9 && arg[0] <= 0 && Math.abs(arg[0] - Math.round(arg[0])) < 1e-9;
    const v = poleAt ? null : f(z);
    h.$('rga3').innerHTML = `s = <b>${cText(z, 2)}</b>: ${name} = ` + (poleAt ? '<b>infinite</b> (a pole)' : `<b>${Zt.abs(v) > 1e5 ? Zt.abs(v).toExponential(2) + ' in size' : cText(v, 4)}</b>`) +
      `. Poles of ${name} at s = ${half ? '0, −2, −4, −6' : '0, −1, −2, −3, …'}${half ? ', …' : ''}; no zeros anywhere.` + (hv ? '' : ' Point at the picture to read other values.');
  }

  // ===================================================================== sizes
  const sci = (v, d = 3) => {
    if (v !== 0 && Math.abs(v) < 0.01) { const e = Math.floor(Math.log10(Math.abs(v))); return `${h.minus((v / 10 ** e).toFixed(d - 1))}×10⁻${sup(-e)}`; }
    if (Math.abs(v) < 1e6) return h.minus(Number(v.toPrecision(d + 1)).toLocaleString('en-GB'));
    const e = Math.floor(Math.log10(Math.abs(v)));
    return `${h.minus((v / 10 ** e).toFixed(d - 1))}×10${sup(e)}`;
  };
  const powTicks = (a, b, step) => { const t = []; for (let v = a; v <= b; v += step) t.push(v); return t; };
  function sizes1() {
    const K = js.szK, PP = S.PI_POWERS;
    setOut('szKout', String(K));
    const { ctx, w, h: ht } = G.prepare(h.$('cs1'));
    const box = { left: 46, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 0.5, 24.5, 0.6, 1.25, { xTicks: powTicks(w < 500 ? 4 : 2, 24, w < 500 ? 4 : 2), xFormat: (v) => `10${sup(v)}`, yTicks: [0.6, 0.8, 1, 1.2], xLabel: 'x (log scale)' });
    h.maps.cs1 = map;
    const rLi = [], rXl = [];
    for (let k = 1; k <= 24; k++) { const x = 10 ** k; rLi.push(PP[k] / h.P.li(x)); rXl.push(PP[k] / (x / Math.log(x))); }
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.edge; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(box.left, map.Y(1)); ctx.lineTo(box.right, map.Y(1)); ctx.stroke(); ctx.setLineDash([]);
    const ks = Array.from({ length: 24 }, (_, i) => i + 1);
    G.curve(ctx, map, ks, rXl, INK.smooth, 1.4); G.curve(ctx, map, ks, rLi, INK.j, 1.4);
    ks.forEach((k, i) => { dot(ctx, map.X(k), map.Y(rXl[i]), k === K ? INK.text : INK.smooth, k === K ? 5.5 : 3.5); dot(ctx, map.X(k), map.Y(rLi[i]), k === K ? INK.text : INK.j, k === K ? 5.5 : 3.5); });
    ctx.strokeStyle = INK.text; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(map.X(K), box.top); ctx.lineTo(map.X(K), box.bottom); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    h.legend(ctx, { left: Math.max(box.left + 4, box.right - 220), top: box.bottom - 54 }, [[INK.j, 'π(x) / Li(x)'], [INK.smooth, 'π(x) / (x / log x)']]);
    const x = 10 ** K, li = h.P.li(x), xl = x / Math.log(x), p = PP[K];
    h.$('rs1').innerHTML = `x = 10${sup(K)}: π(x) = <b>${sci(p, 6)}</b>. Li(x) = ${sci(li, 6)}: ratio <b>${(p / li).toFixed(K > 12 ? 12 : 6)}</b>, difference ${sci(li - p, 3)}. x/log x = ${sci(xl, 6)}: ratio <b>${(p / xl).toFixed(4)}</b>, difference ${sci(p - xl, 3)}.`;
  }

  function sizes2() {
    const lc = js.szC, C = 10 ** lc, PP = S.PI_POWERS;
    const isS = Math.abs(lc + 1.40024) < 0.006;
    setOut('szCout', isS ? '1/(8π)' : C.toPrecision(2));
    const { ctx, w, h: ht } = G.prepare(h.$('cs2'));
    const box = { left: 52, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 0.5, 24.5, -2, 14, { xTicks: powTicks(w < 500 ? 4 : 2, 24, w < 500 ? 4 : 2), xFormat: (v) => `10${sup(v)}`, yTicks: [0, 4, 8, 12], yFormat: (v) => `10${sup(v)}`, xLabel: 'x' });
    h.maps.cs2 = map;
    ctx.save(); G.clip(ctx, box);
    G.fn(ctx, map, (L) => Math.log10(C * Math.sqrt(10 ** L) * L * Math.LN10), INK.wave, 2);
    let above = 0, aboveBig = 0;
    for (let k = 1; k <= 24; k++) {
      const x = 10 ** k, err = Math.abs(PP[k] - h.P.li(x)), bound = C * Math.sqrt(x) * Math.log(x);
      const over = err > bound;
      if (over) { above++; if (k >= 4) aboveBig++; }
      dot(ctx, map.X(k), map.Y(Math.log10(err)), over ? INK.smooth : INK.j, 4.5);
    }
    ctx.restore();
    h.legend(ctx, { left: box.left + 8, top: box.top }, [[INK.wave, `${isS ? '1/(8π)' : 'C'} × √x log x`], [INK.j, '|π(x) − Li(x)|, under the line'], [INK.smooth, 'above the line']]);
    h.$('rs2').innerHTML = `C = <b>${isS ? '1/(8π) = 0.0398' : C.toPrecision(3)}</b>: ${above === 0 ? 'every error is under the line' : `${above} of the 24 errors ${above === 1 ? 'is' : 'are'} above the line${aboveBig ? `, ${aboveBig} of them from 10⁴ on` : ', all before 10⁴'}`}. At 10²⁴ the error is ${sci(Math.abs(PP[24] - h.P.li(1e24)), 3)} and C√x log x is ${sci(C * 1e12 * Math.log(1e24), 3)}.`;
  }

  function sizes3() {
    const L = js.szK3;
    setOut('szK3out', L.toFixed(1));
    const { ctx, w, h: ht } = G.prepare(h.$('cs3'));
    const box = { left: 52, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 1, 24, 0, 24, { xTicks: powTicks(w < 500 ? 4 : 2, 24, w < 500 ? 4 : 2), xFormat: (v) => `10${sup(v)}`, yTicks: powTicks(0, 24, 4), yFormat: (v) => `10${sup(v)}`, xLabel: 'x' });
    h.maps.cs3 = map;
    const F = [
      ['x', INK.exact, (l) => l],
      ['x / log x  (about π(x))', INK.accent, (l) => l - Math.log10(l * Math.LN10)],
      ['√x log x  (the RH error bound)', INK.wave, (l) => l / 2 + Math.log10(l * Math.LN10)],
      ['√x', INK.smooth, (l) => l / 2],
      ['log x', INK.j, (l) => Math.log10(l * Math.LN10)],
    ];
    ctx.save(); G.clip(ctx, box);
    for (const [, c, f] of F) G.fn(ctx, map, f, c, 2);
    ctx.strokeStyle = INK.text; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(map.X(L), box.top); ctx.lineTo(map.X(L), box.bottom); ctx.stroke(); ctx.setLineDash([]);
    for (const [, c, f] of F) dot(ctx, map.X(L), map.Y(f(L)), c, 4.5);
    ctx.restore();
    h.legend(ctx, { left: box.left + 8, top: box.top }, F.map(([n, c]) => [c, n]));
    const x = 10 ** L, vals = F.map(([n, , f]) => `${n.split('  ')[0]} = ${sci(10 ** f(L), 3)}`);
    h.$('rs3').innerHTML = `x = 10<sup>${L.toFixed(1)}</sup>: ${vals.join('; ')}. The error bound is <b>${sci(Math.sqrt(x) * Math.log(x) ** 2 / x, 2)}</b> times x / log x.`;
  }

  // =================================================================== loops
  function loops1() {
    const a = js.ctA, u = js.ctU, inv = (z) => S.cPowInt(z, -1);
    setOut('ctAout', h.minus(a.toFixed(1))); setOut('ctUout', `${Math.round(u * 100)}%`);
    const { ctx, w, h: ht } = G.prepare(h.$('cct1'));
    const wide = w >= 620;
    const side = wide ? Math.min(ht - 34, (w - 120) / 2) : Math.min(w - 50, (ht - 70) / 2);
    const A = wide ? { left: 46, top: 8, right: 46 + side, bottom: 8 + side } : { left: (w - side) / 2 + 12, top: 8, right: (w - side) / 2 + 12 + side, bottom: 8 + side };
    const B = wide ? { left: w - 12 - side, top: 8, right: w - 12, bottom: 8 + side } : { left: A.left, top: A.bottom + 34, right: A.right, bottom: A.bottom + 34 + side };
    const yF = (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`);
    // the loop
    const m1 = G.axes(ctx, A, -3.7, 3.7, -3.7, 3.7, { xTicks: [-3, -2, -1, 0, 1, 2, 3], yTicks: [-3, -2, -1, 0, 1, 2, 3], yFormat: yF });
    ctx.save(); G.clip(ctx, A);
    ctx.strokeStyle = INK.edge; ctx.beginPath(); ctx.moveTo(m1.X(0) + 0.5, A.top); ctx.lineTo(m1.X(0) + 0.5, A.bottom); ctx.stroke();
    const r = 1, R = m1.X(r) - m1.X(0);
    ctx.strokeStyle = '#7aa7ff55'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(m1.X(a), m1.Y(0), R, 0, 2 * Math.PI); ctx.stroke();
    ctx.strokeStyle = INK.accent; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(m1.X(a), m1.Y(0), R, 0, -2 * Math.PI * u, true); ctx.stroke();
    // a few of the terms dz/z, drawn as arrows on the loop
    for (let k = 0; k < 16; k++) {
      const t = (k + 0.5) / 16 * 2 * Math.PI; if (t > 2 * Math.PI * u) break;
      const z = [a + Math.cos(t), Math.sin(t)], dz = [-Math.sin(t), Math.cos(t)], v = S.cMul(inv(z), dz);
      const sc = 0.45 / Math.max(0.6, Math.hypot(...v));
      arrow(ctx, m1.X(z[0]), m1.Y(z[1]), m1.X(z[0] + v[0] * sc), m1.Y(z[1] + v[1] * sc), INK.smooth, 1.4);
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    const ox = m1.X(0), oy = m1.Y(0);
    ctx.beginPath(); ctx.moveTo(ox - 5, oy - 5); ctx.lineTo(ox + 5, oy + 5); ctx.moveTo(ox - 5, oy + 5); ctx.lineTo(ox + 5, oy - 5); ctx.stroke();
    ctx.restore();
    text(ctx, 'the loop, and some terms dz / z', A.left + 6, A.top + 14, INK.muted);
    text(ctx, 'pole of 1/z', m1.X(0) + 8, m1.Y(0) + 18, '#fff');
    // the running total
    const m2 = G.axes(ctx, B, -3.7, 3.7, -1, 7.6, { xTicks: [-3, -2, -1, 0, 1, 2, 3], yTicks: [0, 2, 4, 6], yFormat: yF });
    ctx.save(); G.clip(ctx, B);
    ctx.strokeStyle = INK.edge; ctx.beginPath(); ctx.moveTo(m2.X(0) + 0.5, B.top); ctx.lineTo(m2.X(0) + 0.5, B.bottom); ctx.stroke();
    ctx.strokeStyle = INK.j; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(B.left, m2.Y(2 * Math.PI)); ctx.lineTo(B.right, m2.Y(2 * Math.PI)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = INK.smooth; ctx.lineWidth = 2; ctx.beginPath();
    let last = [0, 0];
    for (let i = 0; i <= 120; i++) {
      const v = S.loopTotal(inv, [a, 0], r, u * i / 120, 400);
      if (i) ctx.lineTo(m2.X(v[0]), m2.Y(v[1])); else ctx.moveTo(m2.X(v[0]), m2.Y(v[1]));
      last = v;
    }
    ctx.stroke();
    dot(ctx, m2.X(last[0]), m2.Y(last[1]), INK.text, 5);
    ctx.restore();
    text(ctx, 'running total of the terms', B.left + 6, B.top + 14, INK.muted);
    text(ctx, '2πi', B.right - 6, m2.Y(2 * Math.PI) - 6, INK.j, 'right');
    const inside = Math.abs(a) < 1;
    h.$('rct1').innerHTML = `Loop of radius 1 round ${h.minus(a.toFixed(1))}: 0 is <b>${inside ? 'inside' : Math.abs(Math.abs(a) - 1) < 1e-9 ? 'on the loop' : 'outside'}</b>. After ${Math.round(u * 100)}% of the way round the total is <b>${cText(last, 3)}</b>` +
      (u === 1 ? (inside ? `, which is 2πi = ${(2 * Math.PI).toFixed(3)}i.` : Math.abs(Math.abs(a) - 1) < 1e-9 ? '.' : ': everything cancelled.') : '.');
  }

  const LO_NAME = { sq: 'z²', inv: '1/z', bar: 'z̄' };
  // Part 2: eight steps from a, and what the function makes of them, both in units of one step.
  function loops2() {
    const kind = js.loF, a = [js.loA, 1], q = js.loH;
    setOut('loHout', q.toFixed(2)); setOut('loAout', h.minus(js.loA.toFixed(1)));
    const { ctx, w, h: ht } = G.prepare(h.$('clo2'));
    const wide = w >= 620;
    const side = wide ? Math.min(ht - 34, (w - 100) / 2) : Math.min(w - 50, (ht - 64) / 2);
    const L = wide ? { left: 32, top: 8 } : { left: (w - side) / 2 + 12, top: 8 };
    L.right = L.left + side; L.bottom = L.top + side;
    const B = wide ? { left: w - 12 - side, top: 8 } : { left: L.left, top: L.bottom + 32 };
    B.right = B.left + side; B.bottom = B.top + side;
    const image = (t) => S.cMul(S.stepRatio(kind, a, S.fromPolar(q, t)), S.fromPolar(1, t));
    const curve = Array.from({ length: 181 }, (_, i) => image(i * Math.PI / 90));
    const W = Math.max(wide ? 1.5 : 2.1, (wide ? 1.2 : 1.6) * Math.max(...curve.map((p) => Math.hypot(...p))));
    // No axes: the pictures are centred on a and f(a), not on 0, and drawn to the same scale.
    [[L, (t) => S.fromPolar(1, t), 'eight steps from a', 'a'], [B, image, `what ${LO_NAME[kind]} does to them`, 'f(a)']].forEach(([box, f, name, centre]) => {
      const m = { X: (x) => box.left + side * (x + W) / (2 * W), Y: (y) => box.bottom - side * (y + W) / (2 * W) };
      ctx.save(); G.clip(ctx, box);
      ctx.strokeStyle = INK.edge; ctx.lineWidth = 1; ctx.strokeRect(box.left + 0.5, box.top + 0.5, side - 1, side - 1);
      if (box === B) { ctx.strokeStyle = INK.muted; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(m.X(0), m.Y(0), m.X(1) - m.X(0), 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]); }
      ctx.strokeStyle = INK.muted; ctx.beginPath();
      for (let i = 0; i <= 180; i++) { const p = f(i * Math.PI / 90); if (i) ctx.lineTo(m.X(p[0]), m.Y(p[1])); else ctx.moveTo(m.X(p[0]), m.Y(p[1])); }
      ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const p = f(k * Math.PI / 4), colour = `hsl(${k * 45} 85% 68%)`;
        arrow(ctx, m.X(0), m.Y(0), m.X(p[0]), m.Y(p[1]), colour, 2.2);
        if (k === 0 || k === 2) {
          const d = Math.hypot(...p) || 1;
          text(ctx, k ? 'up' : 'right', m.X(p[0]) + 14 * p[0] / d, m.Y(p[1]) - 14 * p[1] / d, colour, p[0] / d > 0.4 ? 'left' : p[0] / d < -0.4 ? 'right' : 'center', 'middle');
        }
      }
      // the centre, named in the gap between two arrows, or, if that is too small, outside the shape on the side away from right and up
      dot(ctx, m.X(0), m.Y(0), INK.text, 4.5);
      const g = f(-Math.PI / 8), gl = Math.hypot(...g) || 1, off = box === B ? 46 : 32, small = gl * (m.X(1) - m.X(0)) < off + 22;
      const e = f(9 * Math.PI / 8), el = Math.hypot(...e) || 1, out = el * (m.X(1) - m.X(0)) + (box === B ? 24 : 16);
      const gx = m.X(0) + (small ? out * e[0] / el : off * g[0] / gl), gy = m.Y(0) - (small ? out * e[1] / el : off * g[1] / gl);
      if (small) { ctx.strokeStyle = INK.text; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(m.X(0), m.Y(0)); ctx.lineTo(gx, gy); ctx.stroke(); }
      ctx.font = '600 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#171a23'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeText(centre, gx, gy);
      ctx.fillStyle = INK.text; ctx.fillText(centre, gx, gy);
      ctx.restore();
      text(ctx, name, box.left + 8, box.top + 16, INK.muted);
      // the values, in the corner, where no arrow reaches
      const v = box === B ? S.LOOP_F[kind](a) : a, exact = v.every((x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9);
      text(ctx, `${centre} ${exact ? '=' : '≈'} ${cText(v, 2)}`, box.left + 8, box.bottom - (wide ? 12 : 6), INK.text, 'left', 'alphabetic', '600 14px system-ui, sans-serif');
    });
    const right = S.stepRatio(kind, a, [q, 0]), up = S.stepRatio(kind, a, [0, q]);
    const limit = kind === 'sq' ? [2 * a[0], 2 * a[1]] : S.cMul([-1, 0], S.cPowInt(a, -2));
    h.$('rlo2').innerHTML = `a = ${cText(a, 1)}, steps of length ${q.toFixed(2)}. The step right is multiplied by <b>${cText(right, 3)}</b>, and the step up by <b>${cText(up, 3)}</b>. ` +
      (kind === 'bar' ? 'These differ for every size of step, so there is no derivative.' : `As the steps shrink, both tend to the derivative, ${kind === 'sq' ? '2a' : '−1/a²'} = ${cText(limit, 3)}.`);
  }

  // Part 3: a square loop of side 2 filled with n x n squares. Its corner is chosen so that 0 is never on an edge.
  const LO_X0 = -0.9, LO_SIDE = 2;
  const imOnly = (v) => (Math.abs(v) < 5e-10 ? '0' : `${h.minus(String(Number(v.toFixed(2))))}i`);
  function loops3() {
    const kind = js.loG, n = js.loN, d = LO_SIDE / n;
    setOut('loNout', String(n));
    const { ctx, w, h: ht } = G.prepare(h.$('clo3'));
    const box = planeBox(w, ht), lo = LO_X0 - 0.3, hi = LO_X0 + LO_SIDE + 0.3;
    const m = G.axes(ctx, box, lo, hi, lo, hi, { xTicks: [-1, -0.5, 0, 0.5, 1], yTicks: [-1, -0.5, 0, 0.5, 1], yFormat: (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`) });
    const px = m.X(d) - m.X(0), gap = n > 1 ? Math.min(7, px * 0.09) : 0;
    let total = [0, 0], notZero = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = LO_X0 + i * d, y = LO_X0 + j * d, v = S.rectLoop(kind, x, y, d), some = Math.hypot(...v) > 1e-9;
      total = S.cAdd(total, v); if (some) notZero++;
      const X0 = m.X(x) + gap, X1 = m.X(x + d) - gap, Y0 = m.Y(y) - gap, Y1 = m.Y(y + d) + gap;
      if (some) { ctx.fillStyle = '#f0a35e22'; ctx.fillRect(X0, Y1, X1 - X0, Y0 - Y1); }
      if (n > 1) [[X0, Y0, X1, Y0], [X1, Y0, X1, Y1], [X1, Y1, X0, Y1], [X0, Y1, X0, Y0]].forEach(([a, b, c, e]) => {
        const a1 = a + (c - a) * 0.12, b1 = b + (e - b) * 0.12;
        arrow(ctx, a1, b1, c - (c - a) * 0.12, e - (e - b) * 0.12, '#96a0b2aa', 1.2);
      });
      // the total sits above the middle, clear of the pole's cross
      text(ctx, imOnly(v[1]), (X0 + X1) / 2, (Y0 + Y1) / 2 - (n === 1 ? px * 0.2 : 0), some ? INK.smooth : INK.muted, 'center', 'middle', px > 60 ? '600 14px system-ui, sans-serif' : px > 40 ? '11px system-ui, sans-serif' : '9px system-ui, sans-serif');
    }
    const a = m.X(LO_X0), b = m.X(LO_X0 + LO_SIDE), c = m.Y(LO_X0), e = m.Y(LO_X0 + LO_SIDE);
    [[a, c, b, c], [b, c, b, e], [b, e, a, e], [a, e, a, c]].forEach((q) => arrow(ctx, ...q, INK.accent, 2.6));
    if (kind === 'inv') crossMark(ctx, m.X(0), m.Y(0));
    h.$('rlo3').innerHTML = `f(z) = ${LO_NAME[kind]}. ${n === 1 ? 'The big loop on its own' : `The ${n * n} small squares add up to`}${n === 1 ? ': ' : ' '}<b>${imOnly(total[1])}</b>${n === 1 ? '.' : ', the total round the big loop.'} ` +
      (kind === 'sq' ? 'Every square gives 0.' : kind === 'bar' ? `Each square gives 2i × its area${n > 1 ? `, ${imOnly(2 * d * d)}` : ''}.` : n > 1 ? 'Only the square with the pole in it (the cross) gives anything: 2πi.' : 'The pole (the cross) is inside, so this is 2πi.');
  }

  // Part 4: a loop to push about, among poles with residues 1 (at −1) and 2 (at 1).
  function loops4() {
    const c = js.loC, r = js.loR, wob = js.loW / 100, loop = S.bentLoop(c, r, wob);
    setOut('loCout', h.minus(c.toFixed(1))); setOut('loRout', r.toFixed(1)); setOut('loWout', `${js.loW}%`);
    const { ctx, w, h: ht } = G.prepare(h.$('clo4'));
    const unit = Math.min((w - 50) / 10.4, (ht - 32) / 6.8), cx = (w + 24) / 2, hw = Math.min(5.2, (w - 50) / 2 / unit), hh = (ht - 32) / 2 / unit;
    const box = { left: cx - hw * unit, right: cx + hw * unit, top: 8, bottom: 8 + 2 * hh * unit };
    const m = G.axes(ctx, box, -hw, hw, -hh, hh, { xTicks: [-4, -2, -1, 0, 1, 2, 4], yTicks: [-2, 0, 2], yFormat: (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`) });
    ctx.save(); G.clip(ctx, box);
    ctx.beginPath();
    for (let i = 0; i <= 360; i++) { const { z } = loop(i * Math.PI / 180); if (i) ctx.lineTo(m.X(z[0]), m.Y(z[1])); else ctx.moveTo(m.X(z[0]), m.Y(z[1])); }
    ctx.closePath(); ctx.fillStyle = '#7aa7ff1c'; ctx.fill(); ctx.strokeStyle = INK.accent; ctx.lineWidth = 2.5; ctx.stroke();
    for (const t of [0.9, 3, 5.1]) { // which way round
      const p = loop(t).z, q = loop(t + 0.02).z, s = Math.hypot(m.X(q[0]) - m.X(p[0]), m.Y(q[1]) - m.Y(p[1])) || 1;
      const ux = (m.X(q[0]) - m.X(p[0])) / s, uy = (m.Y(q[1]) - m.Y(p[1])) / s;
      arrow(ctx, m.X(p[0]) - 12 * ux, m.Y(p[1]) - 12 * uy, m.X(p[0]) + 12 * ux, m.Y(p[1]) + 12 * uy, INK.accent, 2.5);
    }
    const where = [[-1, 1], [1, 2]].map(([p, res]) => {
      const edge = Math.hypot(...loop(p >= c ? 0 : Math.PI).z.map((v, i) => v - (i ? 0 : c))), gap = edge - Math.abs(p - c);
      return { p, res, on: Math.abs(gap) < 0.005, inside: gap > 0 };
    });
    for (const q of where) {
      crossMark(ctx, m.X(q.p), m.Y(0));
      text(ctx, `residue ${q.res}`, m.X(q.p), m.Y(0) + 24, q.inside && !q.on ? INK.smooth : INK.muted, 'center');
    }
    ctx.restore();
    const hit = where.find((q) => q.on), sum = where.reduce((s, q) => s + (q.inside ? q.res : 0), 0), names = where.filter((q) => q.inside).map((q) => h.minus(String(q.p)));
    h.$('rlo4').innerHTML = hit ? `The loop goes through the pole at ${h.minus(String(hit.p))}, where f blows up, so there is no total. Move it a little.`
      : `Inside the loop: <b>${names.length ? (names.length > 1 ? 'both poles' : `the pole at ${names[0]}`) : 'no pole'}</b>. The total, added up in small steps, is <b>${cText(S.twoPoles(loop), 3)}</b>` + (sum ? `, which is 2πi × ${sum}.` : '.');
  }

  const ctCache = { key: '' };
  function perron1() {
    const T = js.ctT;
    setOut('ctTout', String(T));
    const { ctx, w, h: ht } = G.prepare(h.$('cct2'));
    const box = { left: 46, top: 10, right: w - 12, bottom: ht - 24 };
    const X0 = 0.25, X1 = 3;
    const map = G.axes(ctx, box, X0, X1, -0.35, 1.4, { yTicks: [0, 0.5, 1], xLabel: 'y' });
    h.maps.cct2 = map;
    const key = `${T},${Math.round(box.right - box.left)}`;
    if (ctCache.key !== key) {
      const n = Math.min(400, Math.round((box.right - box.left) / 2)), xs = [], ys = [], ys4 = [];
      for (let i = 0; i <= n; i++) { const x = X0 + (X1 - X0) * i / n; xs.push(x); ys.push(S.perron(x, T)); ys4.push(S.perron(x, Math.max(1, T / 4))); }
      Object.assign(ctCache, { key, xs, ys, ys4 });
    }
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.exact; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(map.X(X0), map.Y(0)); ctx.lineTo(map.X(1), map.Y(0)); ctx.lineTo(map.X(1), map.Y(1)); ctx.lineTo(map.X(X1), map.Y(1)); ctx.stroke(); ctx.setLineDash([]);
    dot(ctx, map.X(1), map.Y(0.5), INK.exact, 4);
    if (T >= 4) G.curve(ctx, map, ctCache.xs, ctCache.ys4, '#7aa7ff50', 1.2);
    G.curve(ctx, map, ctCache.xs, ctCache.ys, INK.accent, 2.2);
    const hx = h.hoverX('cct2');
    h.cursor(ctx, map, hx);
    ctx.restore();
    const items = [[INK.accent, `line from a − ${T}i to a + ${T}i`], [INK.exact, 'the step it tends to', [5, 4]]];
    if (T >= 4) items.splice(1, 0, ['#7aa7ff80', `a quarter as long (T = ${Math.max(1, T / 4).toFixed(T % 4 ? 1 : 0)})`]);
    h.legend(ctx, { left: box.left + 8, top: box.top }, items);
    const x = hx != null ? Math.max(X0, Math.min(X1, hx)) : 2;
    h.$('rct2').innerHTML = `With T = ${T} (and a = 1): at y = ${x.toFixed(2)} the integral is <b>${S.perron(x, T).toFixed(4)}</b>; at y = 1 it is ${S.perron(1, T).toFixed(4)}. The step it approaches is ${x > 1 ? 1 : x < 1 ? 0 : '½'} there.`;
  }

  // The line up Re s = 1 + r, bent round the point 1 until it lies along the two sides of the cut.
  const BENT_X = 10, BENT_R = 0.5;
  const ARC_R = [3, 4, 5, 7, 10, 15, 20, 30, 50, 70, 100, 150, 200, 300, 500, 700, 1000, 1500, 2000, 3000, 5000, 7000, 10000];
  const bentCache = { key: null, R: 0, line: 0 }, foldCache = { key: null };
  const bendName = (b) => (b === 0 ? 'straight' : b === 100 ? 'wrapped round the cut' : `${b}%`);
  const bentWhole = (v) => `Integral along the endless path, divided by 2πi: <b>${cText([v, 0], 4)}</b>. Li(10) = ${E.ei(Math.log(BENT_X), 0)[0].toFixed(4)}.`;
  // Step 12: the endless line on its own.
  function fold1() {
    const bend = js.ctF / 100;
    setOut('ctFout', bendName(js.ctF));
    if (foldCache.key !== bend) Object.assign(foldCache, { key: bend, whole: S.bentLine(BENT_X, bend, BENT_R) });
    drawBent('cct4', bend, 4, true);
    h.$('rct4').innerHTML = bentWhole(foldCache.whole).replace('along the endless path', 'with the arcs endlessly far out');
  }
  // The details journey: the line cut off, with the arcs that join its ends to those of the bent path.
  function bend1() {
    const bend = js.ctB / 100, R = ARC_R[js.ctR];
    setOut('ctBout', bendName(js.ctB));
    setOut('ctRout', String(R));
    const key = `${bend}|${R}`;
    if (bentCache.key !== key) {
      if (bentCache.R !== R) Object.assign(bentCache, { R, line: S.bentPieces(BENT_X, 0, BENT_R, R).path });
      Object.assign(bentCache, { key, whole: S.bentLine(BENT_X, bend, BENT_R), ...S.bentPieces(BENT_X, bend, BENT_R, R) });
    }
    drawBent('cct3', bend, R, false);
    const c = bentCache, num = (v) => cText([v, 0], 4), th = (name, color) => `<th${color ? ` style="color:${color}"` : ''}>${name}</th>`;
    h.$('rct3').innerHTML = bentWhole(c.whole)
      + `<table class="forms"><caption>Cut off at distance ${R} from 1</caption><thead><tr>${th('Vertical line')}${th('Bent path')}${th('Two arcs', INK.j)}</tr></thead>`
      + `<tbody><tr><td><b>${num(c.line)}</b></td><td><b>${num(c.path)}</b></td><td><b>${num(c.arcs)}</b></td></tr></tbody></table>`;
  }
  // whole: leave room round the paths to mark where each one starts and ends.
  function drawBent(canvas, bend, R, whole) {
    const { ctx, w, h: ht } = G.prepare(h.$(canvas));
    // The circle of radius R round 1 just fits from top to bottom; both axes have the same scale.
    const bw = Math.min(w - 8, (ht - 12) * 9 / 6.2), left = (w - bw) / 2;
    const box = { left, top: 6, right: left + bw, bottom: 6 + bw * 6.2 / 9 };
    const u = (box.bottom - box.top) / ((whole ? 2.6 : 2.12) * R), X = (x) => box.left + bw * 0.42 + (x - 1) * u, Y = (y) => (box.top + box.bottom) / 2 - y * u;
    const r = Math.max(BENT_R, 10 / u), H = Math.sqrt(R * R - r * r); // r as drawn: never too thin to see
    const x0 = 1 - 3 * R, x1 = 1 + 3 * R;
    ctx.save(); G.clip(ctx, box);
    ctx.lineCap = 'round';
    const line = (color, width, pts, dash) => {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []);
      ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.stroke();
      ctx.setLineDash([]);
    };
    line(INK.edge, 1, [[x0, 0], [x1, 0]]);
    line(INK.edge, 1, [[0, -2 * R], [0, 2 * R]]);
    line(INK.muted, 5, [[x0, 0], [1, 0]]); // the cut
    if (bend > 0) line(INK.muted, 1.3, [[1 + r, -H], [1 + r, H]], [5, 5]);
    // Each half: a quarter turn or less round 1, then straight on along the tangent.
    const turn = bend * Math.PI / 2, dir = turn + Math.PI / 2, a0 = Math.acos(r / R);
    const round = (sg, rad, a, b) => Array.from({ length: 61 }, (_, i) => { const t = a + (b - a) * i / 60; return [1 + rad * Math.cos(t), sg * rad * Math.sin(t)]; });
    const half = (sg) => {
      const pts = round(sg, r, 0, turn), [x, y] = pts.at(-1), at = (d) => [x + d * Math.cos(dir), y + sg * d * Math.sin(dir)];
      return { pts: [...pts, at(H)], at };
    };
    const lower = half(-1), upper = half(1);
    const head = ([p0, q0], [p1, q1], color, z = 1) => { // an arrowhead at the first point, pointing to the second
      ctx.save(); ctx.translate(X(p0), Y(q0)); ctx.rotate(Math.atan2(Y(q1) - Y(q0), X(p1) - X(p0)));
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(8 * z, 0); ctx.lineTo(-6 * z, -7 * z); ctx.lineTo(-6 * z, 7 * z); ctx.fill(); ctx.restore();
    };
    if (whole && bend > 0) for (const side of [lower, upper]) { // the inside of the loop that this half makes with the line
      const sg = side === lower ? -1 : 1;
      ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = INK.j; ctx.beginPath();
      [...side.pts, ...round(sg, R, a0 + turn, a0)].forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      ctx.fill(); ctx.restore();
    }
    if (bend > 0) for (const sg of [1, -1]) {
      const color = !whole ? INK.j : sg < 0 ? INK.approx : INK.smooth;
      if (whole) line(color, 1.5, round(sg, R, a0, a0 + turn)); else line(color, 2, round(sg, R, a0, a0 + turn), [1, 5]);
      if (turn < 0.5) continue;
      const m = a0 + turn / 2, on = (rad, t) => [1 + rad * Math.cos(t), sg * rad * Math.sin(t)];
      head(on(R, m), on(R, m - sg * 0.05), color, 0.7); // along the lower arc to the left, back along the upper one
      const [px, py] = on(R - 20 / u, m);
      text(ctx, 'arc', X(px), Y(py), color, 'center');
    }
    line(INK.approx, 2.6, lower.pts);
    line(INK.smooth, 2.6, upper.pts);
    head(lower.at(H * 0.55), lower.at(H * 0.4), INK.approx);
    head(upper.at(H * 0.55), upper.at(H * 0.7), INK.smooth);
    dot(ctx, X(1), Y(0), '#fff', 4.5);
    if (u > 14) dot(ctx, X(0), Y(0), '#fff', 3.5);
    ctx.restore();
    // Labels sit next to the cut where the two halves leave room, and outside the halves where they do not.
    const px = 1 + r * Math.cos(turn), depth = (x) => (turn ? (r * Math.sin(turn) + (px - x) / Math.tan(turn)) * u : Infinity);
    const off = (near, far) => (depth(near) >= 30 ? 17 : depth(far) + 14);
    text(ctx, '1', X(1) + 3, Y(0) + off(1, 1 - 8 / u), '#fff', 'right');
    if (u > 14) text(ctx, '0', X(0) - 6, Y(0) + off(0, -14 / u), '#fff', 'right');
    const cl = 1 - R + 14 / u, up = off(cl + 46 / u, cl), clear = Math.min(R, (up + 9) / u); // start just inside the arc at that height
    text(ctx, 'the cut', X(1 - Math.sqrt(R * R - clear * clear)) + 12, Y(0) - up, INK.muted);
    if (whole) {
      dot(ctx, X(1 + r), Y(0), INK.text, 3);
      text(ctx, 'a', X(1 + r) + 7, Y(0) + 17, INK.text);
      if (bend > 0) {
        head([1 + r, H * 0.45], [1 + r, H * 0.6], INK.muted, 0.8);
        text(ctx, 'original path', X(1 + r) + 9, Y(H * 0.72), INK.muted);
      }
      for (const [sg, name] of [[-1, 'start'], [1, 'end']]) { // shared by both paths
        dot(ctx, X(1 + r), Y(sg * H), INK.text, 4);
        text(ctx, name, X(1 + r) + 9, Y(sg * H) + 4, INK.text);
      }
    }
    text(ctx, 'upper half', box.right - 6, box.top + 16, INK.smooth, 'right');
    text(ctx, 'lower half', box.right - 6, box.bottom - 14, INK.approx, 'right');
  }

  // ============================================================ step 4: the series as a chain of arrows
  // Term n is 1/n^s = n^-σ turned clockwise through t log n; the chain lays them head to tail.
  function chain(sigma, t, N, alt) {
    const pts = [[0, 0]];
    let x = 0, y = 0;
    for (let n = 1; n <= N; n++) {
      const r = Math.pow(n, -sigma) * (alt && n % 2 === 0 ? -1 : 1), a = t * Math.log(n);
      x += r * Math.cos(a); y -= r * Math.sin(a);
      pts.push([x, y]);
    }
    return pts;
  }
  // η(s) = (1 − 2^(1−s)) ζ(s)
  function etaOf(s) {
    const m = Math.pow(2, 1 - s[0]), a = s[1] * Math.LN2;
    return Zt.mul([1 - m * Math.cos(a), m * Math.sin(a)], Zt.zeta(s));
  }
  function arrowsFig(k) {
    const sigma = js[`arS${k}`], t = js[`arT${k}`], N = js[`arN${k}`], alt = k === 2 && js.arAlt;
    setOut(`arS${k}out`, sigma.toFixed(2)); setOut(`arT${k}out`, t.toFixed(k === 2 ? 2 : 2)); setOut(`arN${k}out`, String(N));
    const pts = chain(sigma, t, N, alt);
    const s = [sigma, t];
    const near1 = Math.hypot(sigma - 1, t) < 0.02;
    const target = alt ? etaOf(s) : sigma > 1 && !near1 ? Zt.zeta(s) : null;
    // In the second figure ζ(s) is also marked (dashed) where the chain shown does not end at it:
    // beside η for the alternating chain, and for ζ's own chain below σ = 1, which spirals round it.
    const zc = k === 2 && !near1 && (alt || sigma <= 1) ? Zt.zeta(s) : null;
    // Fit the view to the chain and its targets, square, with 0 in view.
    let x0 = 0, x1 = 1, y0 = -0.3, y1 = 0.3;
    for (const p of [...pts, ...(target ? [target] : []), ...(zc ? [zc] : [])]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    let half = Math.max(x1 - x0, y1 - y0) / 2 * 1.12, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    // The second figure zooms in on where the chain is heading (or the spiral's centre),
    // which drifts to the middle of the view as the zoom grows.
    const zoom = k === 2 ? Math.pow(10, js.arZ2) : 1;
    if (k === 2) setOut('arZ2out', `${zoom < 10 ? zoom.toFixed(1) : zoom.toFixed(0)}×`);
    if (zoom > 1) {
      const to = target || zc || pts[N];
      half /= zoom; cx = to[0] + (cx - to[0]) / (zoom * zoom); cy = to[1] + (cy - to[1]) / (zoom * zoom);
    }
    const { ctx, w, h: ht } = G.prepare(h.$(`car${k}`));
    const box = planeBox(w, ht);
    const map = G.axes(ctx, box, cx - half, cx + half, cy - half, cy + half, { xCount: 5, yCount: 5 });
    h.maps[`car${k}`] = map;
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(map.X(0) + 0.5, box.top); ctx.lineTo(map.X(0) + 0.5, box.bottom); ctx.stroke();
    for (let n = 1; n <= N; n++) {
      const p = pts[n - 1], q = pts[n];
      const X0 = map.X(p[0]), Y0 = map.Y(p[1]), X1 = map.X(q[0]), Y1 = map.Y(q[1]);
      const colour = alt && n % 2 === 0 ? INK.approx : INK.smooth;
      // Zoomed in on a chain that settles, let the earlier arrows fade behind the latest dozen or so.
      if (target && zoom > 1) ctx.globalAlpha = 1 - Math.min(1, Math.log10(zoom)) * 0.88 * (1 - Math.exp(-(N - n) / 12));
      if (Math.hypot(X1 - X0, Y1 - Y0) > 7) arrow(ctx, X0, Y0, X1, Y1, colour, n <= 3 ? 2.2 : 1.6);
      else { ctx.strokeStyle = colour; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    // Both rings at one point (as at a zero of ζ) share a label.
    const together = target && zc && Math.hypot(map.X(target[0]) - map.X(zc[0]), map.Y(target[1]) - map.Y(zc[1])) < 16;
    if (zc) {
      ctx.beginPath(); ctx.arc(map.X(zc[0]), map.Y(zc[1]), 11, 0, 2 * Math.PI);
      ctx.strokeStyle = INK.ground; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = INK.j; ctx.lineWidth = 2.5; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
      if (!together) {
        const right = map.X(zc[0]) > box.right - 50;
        text(ctx, 'ζ(s)', map.X(zc[0]) + (right ? -14 : 14), map.Y(zc[1]) + 20, INK.j, right ? 'right' : 'left', 'alphabetic', '600 14px system-ui, sans-serif');
      }
    }
    if (target) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(map.X(target[0]), map.Y(target[1]), 7, 0, 2 * Math.PI); ctx.stroke();
      const right = map.X(target[0]) > box.right - 50;
      text(ctx, together ? 'η(s) and ζ(s)' : alt ? 'η(s)' : 'ζ(s)', map.X(target[0]) + (right ? -10 : 10), map.Y(target[1]) - 10, '#fff', right ? 'right' : 'left', 'alphabetic', '600 14px system-ui, sans-serif');
    }
    const end = pts[N];
    dot(ctx, map.X(end[0]), map.Y(end[1]), INK.text, 5);
    dot(ctx, map.X(0), map.Y(0), INK.muted, 3.5);
    ctx.restore();
    const sText = `s = ${sigma.toFixed(2)}${t ? ` + ${t.toFixed(2)}i` : ''}`;
    let msg = `${sText}. After ${N} term${N === 1 ? '' : 's'} the chain ends at <b>${cText(end, 3)}</b>`;
    if (alt) {
      const z = near1 ? null : Zt.zeta(s);
      msg += `; the whole alternating series gives η(s) = ${cText(target, 3)}, so ζ(s) = η(s)/(1 − 2¹⁻ˢ) = <b>${z ? cText(z, 3) : '∞ (the pole)'}</b>.`;
    } else if (target) msg += `; the whole series gives ζ(s) = <b>${cText(target, 3)}</b>, ${Math.hypot(end[0] - target[0], end[1] - target[1]).toFixed(3)} away.`;
    else if (zc) {
      const grow = Math.pow(N, 1 - sigma) / Math.hypot(1 - sigma, t);
      msg += `. The series has no total here, so ζ<sub style="font-size:0.55em">Σ</sub>(s) has no value. After N terms the chain is roughly ζ(s) plus an arrow of length N^(1−σ)/|1 − s|, here about ${grow.toFixed(2)}, which keeps growing and turning. So it spirals outwards, centred on ζ(s) = <b>${cText(zc, 3)}</b> (green dashed ring), the value η gives.`;
    }
    else msg += '. Here the series has no total: the chain grows for ever.';
    if (Math.abs(end[0] - cx) > half || Math.abs(end[1] - cy) > half) msg += ` The end of the chain is outside the zoomed view: ${target && N < 500 ? 'add terms or zoom out' : 'zoom out'} to see it.`;
    h.$(`rar${k}`).innerHTML = msg;
  }
  const arrows1 = () => arrowsFig(1);
  const arrows2 = () => arrowsFig(2);

  // ============================================================ step 7: the mirror at ½
  // Λ(s) = π^(−s/2) Γ(s/2) ζ(s), real on the real line, with Λ(s) = Λ(1 − s).
  function lambdaReal(s) {
    // At −2, −4, … Γ(s/2) has a pole and ζ a zero; take the limit from the mirror side.
    if (s < 0 && Math.abs(s / 2 - Math.round(s / 2)) < 1e-4) return lambdaReal(1 - s);
    const g = Zt.exp(Zt.add([-0.5 * s * Math.log(Math.PI), 0], Zt.logGamma([s / 2, 0])));
    return Zt.mul(g, Zt.zeta([s, 0]))[0];
  }
  const mirrorCache = {};
  function mirror1() {
    const { ctx, w, h: ht } = G.prepare(h.$('cmi1'));
    const box = { left: 46, top: 10, right: w - 12, bottom: ht - 24 };
    // zooming out keeps ½ in the middle
    const z = js.miZ, X0 = 0.5 - 4.5 * z, X1 = 0.5 + 4.5 * z;
    setOut('miZout', `${z.toFixed(1)}×`);
    // stretched, the view is the same height at every zoom: enough for ζ's crossings, with Λ (never below 0.06 there) above them
    const map = js.miV ? G.axes(ctx, box, X0, X1, -0.04, 0.08, { xLabel: 's', xCount: 6 }) : G.axes(ctx, box, X0, X1, -5.5 * z, 3 * z, { xLabel: 's', xCount: 6 });
    h.maps.cmi1 = map;
    if (mirrorCache.z !== z) {
      const xs = [];
      for (let i = 0; i <= 900; i++) xs.push(X0 + (X1 - X0) * (i + 0.37) / 900.74);
      // Close in on each pole from both sides, and break the curve at the pole itself.
      const poles = [1, 0];
      for (let p = -2; p > X0 - 1; p -= 2) poles.push(p);
      for (const p of poles) for (const d of [0, 1e-6, 0.001, 0.002, 0.004, 0.008, 0.015, 0.03]) xs.push(p - d, p + d);
      xs.sort((u, v) => u - v);
      const at = (v, p) => Math.abs(v - p) < 1e-9, gPole = (v) => poles.some((p) => p <= 0 && at(v, p));
      const zs = xs.map((v) => (at(v, 1) ? NaN : Zt.zeta([v, 0])[0]));
      const ls = xs.map((v) => (at(v, 0) || at(v, 1) ? NaN : lambdaReal(v)));
      const ps = xs.map((v) => Math.pow(Math.PI, -v / 2));
      // The poles far to the left are so narrow that only the sign shows right beside them: run those off the graph.
      const beside = (v) => poles.some((p) => p <= 0 && Math.abs(v - p) < 2e-6);
      const gs = xs.map((v) => (gPole(v) ? NaN : beside(v) ? 50 * Math.sign(S.gammaReal(v / 2)) : S.gammaReal(v / 2)));
      Object.assign(mirrorCache, { z, xs, zs, ls, ps, gs });
    }
    const { xs, zs, ls, ps, gs } = mirrorCache;
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.edge; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    for (const v of [0, 1]) { ctx.beginPath(); ctx.moveTo(map.X(v), box.top); ctx.lineTo(map.X(v), box.bottom); ctx.stroke(); }
    ctx.strokeStyle = '#fff'; ctx.setLineDash([2, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(map.X(0.5), box.top); ctx.lineTo(map.X(0.5), box.bottom); ctx.stroke(); ctx.setLineDash([]);
    const clamp = (list) => list.map((v) => Math.max(-50, Math.min(50, v)));
    G.curve(ctx, map, xs, clamp(ps), INK.wave, 1.4);
    G.curve(ctx, map, xs, clamp(gs), INK.j, 1.4);
    G.curve(ctx, map, xs, clamp(zs), INK.smooth, 2);
    G.curve(ctx, map, xs, clamp(ls), INK.approx, 3);
    // rings on the zeros of ζ
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    for (let p = -2; p >= X0; p -= 2) { ctx.beginPath(); ctx.arc(map.X(p), map.Y(0), 4.5, 0, 2 * Math.PI); ctx.stroke(); }
    const hx = h.hoverX('cmi1');
    // until the reader points at the graph, show s = 2 and its mirror image −1
    const fine = z > 1.2 ? 20 : 100, at = hx == null ? 2 : Math.round(hx * fine) / fine, m = Math.round((1 - at) * 100) / 100;
    h.cursor(ctx, map, at);
    ctx.save(); ctx.strokeStyle = '#ffffff55'; ctx.setLineDash([1, 4]);
    ctx.beginPath(); ctx.moveTo(map.X(m), box.top); ctx.lineTo(map.X(m), box.bottom); ctx.stroke(); ctx.restore();
    const poleG = (v) => v <= 0 && Number.isInteger(v / 2);
    for (const v of [at, m]) if (v !== 0 && v !== 1) dot(ctx, map.X(v), map.Y(lambdaReal(v)), INK.approx, 4.5);
    ctx.restore();
    const n4 = (v) => {
      if (Math.abs(v) >= 1e4) return h.minus(Math.round(v).toLocaleString('en-GB'));
      if (Math.abs(v) >= 1e-4) return h.minus(v.toPrecision(4));
      const [m, e] = v.toExponential(3).split('e-');
      return `${h.minus(m)}×10⁻${sup(Number(e))}`;
    };
    const row = (v, label) => `<tr><td>${label} = <b>${h.minus(v.toFixed(2))}</b></td>${[
      n4(Math.pow(Math.PI, -v / 2)), poleG(v) ? '∞' : n4(S.gammaReal(v / 2)),
      v === 1 ? '∞' : v !== 0 && poleG(v) ? '0' : n4(Zt.zeta([v, 0])[0]), v === 0 || v === 1 ? '∞' : n4(lambdaReal(v))].map((x) => `<td><b>${x}</b></td>`).join('')}</tr>`;
    const head = (name, colour) => `<th style="color:${colour}">${name}</th>`;
    const limit = [at, m].find((v) => v !== 0 && poleG(v));
    // everything is positive to the right of 1, so the space below the axis there is free
    h.legend(ctx, { left: map.X(1) + 4, top: box.bottom - 84 }, [[INK.wave, 'π^(−s/2)'], [INK.j, 'Γ(s/2)'], [INK.smooth, 'ζ(s)'], [INK.approx, 'Λ(s)']]);
    text(ctx, 'mirror at ½', map.X(0.5), box.top + 12, '#fff', 'center');
    h.$('rmi1').innerHTML = '<div class="pieces"><table class="forms"><thead><tr><th>Point</th>'
      + head('π<sup>−s/2</sup>', INK.wave) + head('Γ(s/2)', INK.j) + head('ζ(s)', INK.smooth) + head('Λ(s), the product', INK.approx)
      + `</tr></thead><tbody>${row(at, 's')}${row(m, '1 − s')}</tbody></table></div>`
      + (limit == null ? '' : `<p class="where">At ${h.minus(String(limit))}, Γ is ∞ and ζ is 0. The product Λ is the limit as you approach that point, and it is finite.</p>`);
  }

  // ============================================================ Riemann's integral
  function integralAxes(canvas, top) {
    const { ctx, w, h: ht } = G.prepare(h.$(canvas));
    const box = { left: 46, top: 10, right: w - 12, bottom: ht - 24 };
    const map = G.axes(ctx, box, 0, 8, 0, top, { xLabel: 'x' });
    h.maps[canvas] = map;
    return { ctx, box, map };
  }
  const xsFrom = (n = 600) => Array.from({ length: n + 1 }, (_, i) => 0.002 + 7.998 * i / n);
  function shade(ctx, map, xs, ys, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.moveTo(map.X(xs[0]), map.Y(0));
    xs.forEach((x, i) => ctx.lineTo(map.X(x), map.Y(Math.min(ys[i], 1e3))));
    ctx.lineTo(map.X(xs.at(-1)), map.Y(0)); ctx.closePath(); ctx.fill();
  }
  function integral1() {
    const s = js.inS, n = js.inN;
    setOut('inSout', s.toFixed(2));
    const xs = xsFrom();
    const base = xs.map((x) => Math.pow(x, s - 1) * Math.exp(-x));
    const sq = xs.map((x) => Math.pow(x, s - 1) * Math.exp(-n * x));
    const top = Math.min(2.5, Math.max(0.5, ...base.slice(20)) * 1.25);
    const { ctx, box, map } = integralAxes('cin1', top);
    ctx.save(); G.clip(ctx, box);
    shade(ctx, map, xs, sq, '#7aa7ff55');
    if (n > 1) G.curve(ctx, map, xs, base, INK.muted, 1.6, [5, 4]);
    G.curve(ctx, map, xs, sq, INK.approx, 2.4);
    ctx.restore();
    const items = [[INK.approx, n === 1 ? 'x^(s−1) e^(−x): area Γ(s)' : `x^(s−1) e^(−${n}x): area Γ(s)/${n}ˢ`]];
    if (n > 1) items.push([INK.muted, 'x^(s−1) e^(−x), unsqueezed', [5, 4]]);
    h.legend(ctx, { left: box.right - 290, top: box.top }, items);
    const g = S.gammaReal(s);
    h.$('rin1').innerHTML = `s = ${s.toFixed(2)}: Γ(s) = ${g.toFixed(4)}. Shaded area = Γ(s)/${n}ˢ = <b>${(g / Math.pow(n, s)).toFixed(4)}</b>, and dividing by Γ(s) leaves 1/${n}ˢ = <b>${Math.pow(n, -s).toFixed(4)}</b>.`;
  }
  function integral2() {
    const s = js.inS2, K = js.inK;
    setOut('inS2out', s.toFixed(2)); setOut('inKout', String(K));
    const xs = xsFrom();
    const full = xs.map((x) => Math.pow(x, s - 1) / Math.expm1(x));
    const top = Math.min(2.5, Math.max(0.5, ...full.slice(20)) * 1.15);
    const { ctx, box, map } = integralAxes('cin2', top);
    ctx.save(); G.clip(ctx, box);
    // Each squeezed curve stacked on the ones before it.
    let below = xs.map(() => 0);
    for (let n = 1; n <= K; n++) {
      const above = xs.map((x, i) => below[i] + Math.pow(x, s - 1) * Math.exp(-n * x));
      ctx.fillStyle = n % 2 ? '#7aa7ff66' : '#7aa7ff33';
      ctx.beginPath();
      xs.forEach((x, i) => (i ? ctx.lineTo(map.X(x), map.Y(Math.min(above[i], 1e3))) : ctx.moveTo(map.X(x), map.Y(Math.min(above[i], 1e3)))));
      for (let i = xs.length - 1; i >= 0; i--) ctx.lineTo(map.X(xs[i]), map.Y(Math.min(below[i], 1e3)));
      ctx.closePath(); ctx.fill();
      below = above;
    }
    G.curve(ctx, map, xs, below, INK.approx, 2.2);
    G.curve(ctx, map, xs, full, '#fff', 1.8, [6, 4]);
    ctx.restore();
    h.legend(ctx, { left: box.right - 300, top: box.top }, [[INK.approx, K === 1 ? 'the first curve, e^(−x)' : `the first ${K} curves added`], ['#fff', 'x^(s−1)/(eˣ − 1), all of them', [6, 4]]]);
    const g = S.gammaReal(s);
    let part = 0;
    for (let n = 1; n <= K; n++) part += Math.pow(n, -s);
    const z = Zt.zeta([s, 0])[0];
    h.$('rin2').innerHTML = `s = ${s.toFixed(2)}: the ${K === 1 ? 'first area is' : `first ${K} areas add up to`} Γ(s)·(1 + … + 1/${K}ˢ) = <b>${(g * part).toFixed(4)}</b>; all of them give Γ(s) ζ(s) = ${g.toFixed(4)} × ${z.toFixed(4)} = <b>${(g * z).toFixed(4)}</b>.`;
  }


  // ============================================================ steps 5 to 7: Riemann's loop
  const imText = (v, d = 4) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? '0' : h.minus(v.toFixed(d)) + 'i');
  // A loop drawn on a plane: legs along the cut (offset a few pixels), a circle of radius r.
  function drawLoop(ctx, map, box, r, colours, width = 2.2) {
    const gap = 4, ox = map.X(0), oy = map.Y(0), R = Math.max(map.X(r) - ox, 6);
    const a = Math.asin(Math.min(0.9, gap / R));
    // upper leg, coming in
    arrow(ctx, box.right, oy - gap, ox + R * Math.cos(a), oy - gap, colours[0], width, null, 0);
    // the circle, anticlockwise on the page (which is anticlockwise in the plane, y up)
    ctx.strokeStyle = colours[1]; ctx.lineWidth = width;
    ctx.beginPath(); ctx.arc(ox, oy, R, -a, a - 2 * Math.PI, true); ctx.stroke();
    const t = Math.PI * 0.75; // an arrowhead at the top left, heading anticlockwise
    const px = ox + R * Math.cos(t), py = oy - R * Math.sin(t);
    const dx = -Math.sin(t), dy = -Math.cos(t), q = Math.min(9, R * 0.6); // the way it is going, on the page
    ctx.fillStyle = colours[1]; ctx.beginPath();
    ctx.moveTo(px + dx * q, py + dy * q); ctx.lineTo(px - dy * q * 0.6, py + dx * q * 0.6); ctx.lineTo(px + dy * q * 0.6, py - dx * q * 0.6); ctx.fill();
    // lower leg, going out
    arrow(ctx, ox + R * Math.cos(a), oy + gap, box.right - 6, oy + gap, colours[2], width);
  }
  function drawCut(ctx, map, box) {
    ctx.strokeStyle = INK.muted; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(map.X(0), map.Y(0) + 0.5); ctx.lineTo(box.right, map.Y(0) + 0.5); ctx.stroke(); ctx.setLineDash([]);
  }
  function poleMark(ctx, x, y, caught) {
    ctx.beginPath(); ctx.arc(x, y, 5, 0, 2 * Math.PI);
    if (caught) { ctx.fillStyle = INK.smooth; ctx.fill(); } else { ctx.strokeStyle = INK.muted; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  function crossMark(ctx, x, y) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x - 5, y + 5); ctx.lineTo(x + 5, y - 5); ctx.stroke();
  }

  // Powers that turn: z goes once round 0, z^a follows.
  function turn1() {
    const a = js.tuA, u = js.tuU, th = 2 * Math.PI * u;
    setOut('tuAout', h.minus(a.toFixed(2))); setOut('tuUout', `${Math.round(u * 100)}%`);
    const { ctx, w, h: ht } = G.prepare(h.$('ctu1'));
    const wide = w >= 420;
    const side = wide ? Math.min(ht - 34, (w - 120) / 2) : Math.min(w - 50, (ht - 70) / 2);
    const A = wide ? { left: 46, top: 8, right: 46 + side, bottom: 8 + side } : { left: (w - side) / 2 + 12, top: 8, right: (w - side) / 2 + 12 + side, bottom: 8 + side };
    const B = wide ? { left: w - 12 - side, top: 8, right: w - 12, bottom: 8 + side } : { left: A.left, top: A.bottom + 34, right: A.right, bottom: A.bottom + 34 + side };
    const yF = (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`);
    const panel = (box, angle, colour, label, name) => {
      const m = G.axes(ctx, box, -1.6, 1.6, -1.6, 1.6, { xTicks: [-1, 0, 1], yTicks: [-1, 0, 1], yFormat: yF });
      ctx.save(); G.clip(ctx, box);
      ctx.strokeStyle = INK.edge; ctx.beginPath(); ctx.moveTo(m.X(0) + 0.5, box.top); ctx.lineTo(m.X(0) + 0.5, box.bottom); ctx.stroke();
      const R = m.X(1) - m.X(0);
      ctx.strokeStyle = '#7aa7ff40'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(m.X(0), m.Y(0), R, 0, 2 * Math.PI); ctx.stroke();
      // the path so far; each extra lap drawn a little further out so that laps can be told apart
      ctx.strokeStyle = colour; ctx.lineWidth = 2.5; ctx.beginPath();
      const steps = Math.max(2, Math.ceil(Math.abs(angle) * 30));
      for (let k = 0; k <= steps; k++) {
        const t = angle * k / steps, rr = R * (1 + 0.06 * Math.floor(Math.abs(t) / (2 * Math.PI) + 1e-9));
        const x = m.X(0) + rr * Math.cos(t), y = m.Y(0) - rr * Math.sin(t);
        if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(m.X(1), m.Y(0), 8, 0, 2 * Math.PI); ctx.stroke();
      dot(ctx, m.X(Math.cos(angle)), m.Y(Math.sin(angle)), INK.text, 5);
      dot(ctx, m.X(0), m.Y(0), INK.muted, 3);
      ctx.restore();
      text(ctx, label, box.left + 6, box.top + 14, INK.muted);
      text(ctx, name, m.X(Math.cos(angle) * 0.74), m.Y(Math.sin(angle) * 0.74) + (Math.abs(Math.sin(angle)) < 0.3 ? -6 : 5), INK.text, 'center', 'alphabetic', '600 14px system-ui, sans-serif');
      text(ctx, 'start', m.X(1) + 8, m.Y(0) + 24, '#fff');
    };
    panel(A, th, INK.approx, 'z goes round 0', 'z');
    panel(B, a * th, INK.smooth, `z^a with a = ${h.minus(a.toFixed(2))}`, 'zᵃ');
    const deg = (x) => h.minus(String(Math.round(x * 180 / Math.PI)));
    let msg = `z has gone <b>${deg(th)}°</b> round 0. z<sup>a</sup> = e<sup>iaθ</sup> has turned a times as far: <b>${deg(a * th)}°</b>.`;
    if (u === 1) {
      const whole = Math.abs(a - Math.round(a)) < 1e-9, f = [Math.cos(2 * Math.PI * a), Math.sin(2 * Math.PI * a)];
      msg += whole ? ` z is back at its start, and so is z<sup>a</sup>: e<sup>2πia</sup> = 1 when a is a whole number.`
        : ` z is back at its start, but z<sup>a</sup> has come back multiplied by e<sup>2πia</sup> = <b>${cText(f, 3)}</b>: not where it began.`;
    }
    h.$('rtu1').innerHTML = msg;
  }

  // Step 6: the loop round the cut, in three pieces.
  const khCache = { key: '' };
  // Where the cut falls: the rule "angles between -pi and pi" always jumps on the negative real
  // axis of whatever it is applied to. Applied to -x, that is the positive real axis for x.
  function cut1() {
    const neg = js.cuNeg, u = js.cuU, name = neg ? '−x' : 'x';
    setOut('cuUout', `${Math.round(u * 100)}%`);
    const { ctx, w, h: ht } = G.prepare(h.$('ccu1'));
    const wide = w >= 420;
    const side = wide ? Math.min(ht - 34, (w - 120) / 2) : Math.min(w - 50, (ht - 70) / 2);
    const A = wide ? { left: 46, top: 8, right: 46 + side, bottom: 8 + side } : { left: (w - side) / 2 + 12, top: 8, right: (w - side) / 2 + 12 + side, bottom: 8 + side };
    const B = wide ? { left: w - 12 - side, top: 8, right: w - 12, bottom: 8 + side } : { left: A.left, top: A.bottom + 34, right: A.right, bottom: A.bottom + 34 + side };
    const yF = (v) => (v === 0 ? '0' : `${h.minus(String(v))}i`);
    // The drawn point keeps a small gap from the positive real axis at each end.
    const gap = 0.12, th = gap + (2 * Math.PI - 2 * gap) * u, bold = '600 14px system-ui, sans-serif';
    const plane = (box) => {
      const m = G.axes(ctx, box, -2, 2, -2, 2, { xTicks: [-1, 0, 1], yTicks: [-1, 0, 1], yFormat: yF });
      ctx.save(); G.clip(ctx, box);
      ctx.strokeStyle = INK.edge; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(m.X(0) + 0.5, box.top); ctx.lineTo(m.X(0) + 0.5, box.bottom); ctx.stroke();
      return m;
    };
    const jump = (m, box, right) => {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(m.X(0), m.Y(0) + 0.5); ctx.lineTo(right ? box.right : box.left, m.Y(0) + 0.5); ctx.stroke(); ctx.setLineDash([]);
    };
    // Left: x on Riemann's path, and the cut.
    const m1 = plane(A), R = m1.X(1) - m1.X(0), cx = m1.X(0), cy = m1.Y(0), dy = R * Math.sin(gap);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK.smooth; ctx.beginPath(); ctx.moveTo(A.right, cy - dy); ctx.lineTo(cx + R * Math.cos(gap), cy - dy); ctx.stroke();
    ctx.strokeStyle = INK.j; ctx.beginPath(); ctx.arc(cx, cy, R, -gap, gap, true); ctx.stroke();
    ctx.strokeStyle = INK.approx; ctx.beginPath(); ctx.moveTo(cx + R * Math.cos(gap), cy + dy); ctx.lineTo(A.right, cy + dy); ctx.stroke();
    jump(m1, A, neg);
    dot(ctx, cx, cy, INK.muted, 3);
    dot(ctx, m1.X(Math.cos(th)), m1.Y(Math.sin(th)), INK.text, 6);
    ctx.restore();
    text(ctx, 'x, on Riemann’s path', A.left + 6, A.top + 14, INK.muted);
    text(ctx, 'cut', neg ? cx + R * 0.45 : A.left + 8, cy - 7, '#fff', neg ? 'center' : 'left');
    text(ctx, 'way in', A.right - 6, cy - dy - 8, INK.smooth, 'right');
    text(ctx, 'way out', A.right - 6, cy + dy + 17, INK.approx, 'right');
    text(ctx, 'x', m1.X(Math.cos(th) * 1.25), m1.Y(Math.sin(th) * 1.25) + 5, INK.text, 'center', 'alphabetic', bold);
    // Right: the number the rule is applied to, with its angle.
    const wth = neg ? th - Math.PI : th <= Math.PI ? th : th - 2 * Math.PI;
    const m2 = plane(B), ox = m2.X(0), oy = m2.Y(0);
    ctx.strokeStyle = '#7aa7ff40'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox, oy, R, 0, 2 * Math.PI); ctx.stroke();
    jump(m2, B, false);
    ctx.strokeStyle = INK.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(m2.X(Math.cos(wth)), m2.Y(Math.sin(wth))); ctx.stroke();
    ctx.strokeStyle = INK.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox, oy, R * 0.45, 0, -wth, wth > 0); ctx.stroke();
    dot(ctx, ox, oy, INK.muted, 3);
    dot(ctx, m2.X(Math.cos(wth)), m2.Y(Math.sin(wth)), INK.text, 6);
    ctx.restore();
    text(ctx, `${name}, and its angle`, B.left + 6, B.top + 14, INK.muted);
    text(ctx, 'angle jumps here', B.left + 6, oy - 7, '#fff');
    text(ctx, name, m2.X(Math.cos(wth) * 1.28), m2.Y(Math.sin(wth) * 1.28) + 5, INK.text, 'center', 'alphabetic', bold);
    const pi = (a) => { const k = a / Math.PI; return Math.abs(k) < 1e-9 ? '0' : Math.abs(Math.abs(k) - 1) < 1e-9 ? (k < 0 ? '−π' : 'π') : `${h.minus(k.toFixed(2))}π`; };
    const a = S.cutAngle(u, neg);
    const where = u === 0 ? 'x is just above the positive real axis, on the way in.' : u === 1 ? 'x is just below the positive real axis, on the way out.'
      : u === 0.5 ? 'x is on the negative real axis, halfway round.' : `x is ${Math.round(u * 100)}% of the way round.`;
    h.$('rcu1').innerHTML = !neg && u === 0.5 ? `${where} This is the cut: the angle of x jumps from <b>π</b> to <b>−π</b>.`
      : `${where} The angle of ${name} is <b>${pi(a)}</b>.`;
  }
  function keyhole1() {
    const s = js.khS, r = js.khR;
    setOut('khSout', h.minus(s.toFixed(2))); setOut('khRout', r.toFixed(2));
    const key = `${s}|${r}`;
    if (khCache.key !== key) Object.assign(khCache, { key, v: S.hankelPieces(s, r) });
    const v = khCache.v;
    const { ctx, w, h: ht } = G.prepare(h.$('ckh1'));
    // up to the first pole each way: 22 units across and 14 up, to the same scale
    const bw = Math.min(w - 50, (ht - 30) * 22 / 14), left = (w - bw) / 2 + 12;
    const box = { left, top: 6, right: left + bw, bottom: 6 + bw * 14 / 22 };
    const yF = (q) => (q === 0 ? '0' : `${h.minus(String(q))}i`);
    const map = G.axes(ctx, box, -8, 14, -7, 7, { xTicks: [-8, -4, 0, 4, 8, 12], yTicks: [-4, 0, 4], yFormat: yF });
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(map.X(0) + 0.5, box.top); ctx.lineTo(map.X(0) + 0.5, box.bottom); ctx.stroke();
    drawCut(ctx, map, box);
    for (const n of [-1, 1]) poleMark(ctx, map.X(0), map.Y(2 * Math.PI * n), false);
    drawLoop(ctx, map, box, r, [INK.smooth, INK.j, INK.approx]);
    crossMark(ctx, map.X(0), map.Y(0));
    ctx.restore();
    text(ctx, 'cut', box.right - 8, map.Y(0) - 10, INK.muted, 'right');
    text(ctx, 'upper leg (in)', box.right - 8, map.Y(0) - 26, INK.smooth, 'right');
    text(ctx, 'lower leg (out)', box.right - 8, map.Y(0) + 24, INK.approx, 'right');
    text(ctx, 'nearest poles, ±2πi', map.X(0) + 10, map.Y(2 * Math.PI) + 4, INK.muted);
    const R = map.X(r) - map.X(0); // the label goes inside a big circle, and just below a small one
    if (R > 64) text(ctx, 'pole at 0', map.X(0) - 10, map.Y(0) + 20, '#fff', 'right');
    else text(ctx, 'pole at 0', map.X(0) + 10, map.Y(0) + Math.max(R, 6) + 16, '#fff');
    const k = Math.round(s), whole = Math.abs(s - k) < 0.005;
    const f = -2 * Math.sin(Math.PI * s), g = S.gammaReal(s), q = v.total[1] / f;
    const num4 = (x) => cText([x, 0], 4);
    const above = s > 1 && !(whole && k === 1);
    const head = (name, colour) => `<th${colour ? ` style="color:${colour}"` : ''}>${name}</th>`;
    const cells = (list) => `<tr>${list.map((x) => `<td><b>${x}</b></td>`).join('')}</tr>`;
    const IL = 'I<sub>loop</sub>(s)';
    let note = '';
    if (whole) note = k === 1 ? 'At s = 1 the factor is 0 but the loop is not, so dividing by it gives an infinity. This is the pole of ζ.'
      : k > 1 ? `At s = ${k} the loop and the factor are both 0, so dividing them says nothing. Here ζ(s) comes from I(s) ÷ Γ(s).`
        : `At s = ${h.minus(String(k))} the factor is 0 and Γ(s) is infinite, so this way of working fails. The formula for ζ(s) further down does not have that trouble.`;
    h.$('rkh1').innerHTML = `<div class="pieces">`
      + `<table class="forms"><caption>Adding up the loop</caption><thead><tr>${head('Upper leg (in)', INK.smooth)}${head('Small circle', INK.j)}${head('Lower leg (out)', INK.approx)}${head(`Total, ${IL}`)}</tr></thead><tbody>`
      + cells([cText(v.upper, 4), cText(v.circle, 4), cText(v.lower, 4), cText(v.total, 4)]) + '</tbody></table>'
      + `<table class="forms"><caption>From the loop to ζ(s)</caption><thead><tr>${head(IL)}${head('Factor, −2i sin(πs)')}${head(`${IL} ÷ factor`)}${head('I(s)')}${head('Γ(s)')}${head('ζ(s)')}</tr></thead><tbody>`
      + cells([cText(v.total, 4), whole ? '0' : cText([0, f], 4), whole ? '–' : num4(q), above ? num4(g * Zt.zeta([s, 0])[0]) : '∞',
        whole && k < 1 ? '∞' : num4(g), !whole ? num4(q / g) : k > 1 ? num4(Zt.zeta([k, 0])[0]) : k === 1 ? '∞' : '–']) + '</tbody></table></div>'
      + (note ? `<p class="where">${note}</p>` : '');
  }

  // Step 7: stretch the loop past pairs of poles.
  const poCache = { key: '' };
  function pushout1() {
    const s = js.poS, N = js.poN, R = (2 * N + 1) * Math.PI;
    setOut('poSout', h.minus(s.toFixed(2))); setOut('poNout', String(N));
    const key = `${s}|${N}`;
    if (poCache.key !== key) {
      const H = S.hankelPieces(s, 1).total[1], D = S.hankelPieces(s, R, 4000 + 1200 * N).total[1];
      let sum = 0;
      for (let n = 1; n <= N; n++) sum += S.polePair(s, n);
      Object.assign(poCache, { key, H, D, P: -2 * Math.PI * sum });
    }
    const { H, D, P: Pp } = poCache;
    const { ctx, w, h: ht } = G.prepare(h.$('cpo1'));
    // the same 22 by 14 window as step 6, zoomed out far enough to show the next pair of poles
    const bw = Math.min(w - 50, (ht - 30) * 22 / 14), left = (w - bw) / 2 + 12;
    const box = { left, top: 6, right: left + bw, bottom: 6 + bw * 14 / 22 };
    const z = Math.max(1, (R + Math.PI) * 1.1 / 7);
    const yF = (q) => (q === 0 ? '0' : `${h.minus(String(q))}i`);
    const map = G.axes(ctx, box, -8 * z, 14 * z, -7 * z, 7 * z, z === 1 ? { xTicks: [-8, -4, 0, 4, 8, 12], yTicks: [-4, 0, 4], yFormat: yF } : { xCount: 5, yCount: 4, yFormat: yF });
    ctx.save(); G.clip(ctx, box);
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(map.X(0) + 0.5, box.top); ctx.lineTo(map.X(0) + 0.5, box.bottom); ctx.stroke();
    drawCut(ctx, map, box);
    for (let n = 1; 2 * Math.PI * n < 7.5 * z; n++) for (const sg of [1, -1]) poleMark(ctx, map.X(0), map.Y(sg * 2 * Math.PI * n), n <= N);
    drawLoop(ctx, map, box, R, [INK.j, INK.j, INK.j]);
    crossMark(ctx, map.X(0), map.Y(0));
    ctx.restore();
    text(ctx, 'cut', box.right - 8, map.Y(0) - 10, INK.muted, 'right');
    text(ctx, 'pole at 0', map.X(0) - 10, map.Y(0) + 18, '#fff', 'right');
    text(ctx, 'stretched loop', map.X(R * 0.72) + 10, map.Y(R * 0.72) - 4, INK.j);
    if (N) text(ctx, map.X(R) - map.X(0) > 92 ? 'poles passed' : 'passed', map.X(0) + 10, map.Y(0.35 * R) + 4, INK.smooth);
    else text(ctx, 'nearest poles, ±2πi', map.X(0) + 10, map.Y(2 * Math.PI) + 4, INK.muted);
    const zero = Math.abs(s) < 0.005, two = Math.abs(s + 2) < 0.005;
    const f = -4 * Math.PI * Math.pow(2 * Math.PI, s - 1) * Math.sin(Math.PI * s / 2);
    const head = (name, colour) => `<th${colour ? ` style="color:${colour}"` : ''}>${name}</th>`;
    const row = (list) => `<tr>${list.map((x) => `<td><b>${x}</b></td>`).join('')}</tr>`;
    const IL = 'I<sub>loop</sub>(s)';
    const note = two ? 'At s = −2 the loop and the factor are both 0, so dividing them says nothing. The loop is 0 because ζ(−2) = 0.'
      : zero ? 'At s = 0 the factor is 0 but the loop is not, so dividing by it gives an infinity: the pole of ζ, at 1 − s = 1.' : '';
    h.$('rpo1').innerHTML = '<div class="pieces">'
      + `<table class="forms"><caption>Where the total is</caption><thead><tr>${head('Poles passed', INK.smooth)}${head('Stretched loop', INK.j)}${head('Together')}${head(`Original loop, ${IL}`)}</tr></thead><tbody>`
      + row([imText(Pp), imText(D), imText(Pp + D), imText(H)]) + '</tbody></table>'
      + `<table class="forms"><caption>From the loop to ζ(1 − s)</caption><thead><tr>${head(IL)}${head('Factor, −4πi (2π)<sup>s−1</sup> sin(πs/2)')}${head(`${IL} ÷ factor`)}${head('<span style="white-space:nowrap">ζ<sub style="font-size:0.55em">Σ</sub>(1 − s)</span>')}${head('<span style="white-space:nowrap">ζ(1 − s)</span>')}</tr></thead><tbody>`
      + row([imText(H), zero || two ? '0' : imText(f), two ? '–' : zero ? '∞' : h.minus((H / f).toFixed(4)), s > -0.005 ? '∞' : Zt.zeta([1 - s, 0])[0].toFixed(4), zero ? '∞' : h.minus(Zt.zeta([1 - s, 0])[0].toFixed(4))]) + '</tbody></table></div>'
      + (note ? `<p class="where">${note}</p>` : '');
  }


  // ============================================================ steps 9 and 10: J(x) and log zeta
  const STEP_HEIGHT = { 1: '1', 2: '½', 3: '⅓', 4: '¼' };
  const powerInk = (k) => (k === 1 ? INK.smooth : k === 2 ? INK.approx : INK.wave);
  // The prime powers up to X: x, k and the height 1/k of J's step there.
  function powersTo(X) {
    const out = [];
    for (const p of PRIMES100) for (let q = p, k = 1; q <= X; q *= p, k++) out.push({ x: q, p, k });
    return out.sort((u, v) => u.x - v.x);
  }
  const plotBox = (w, ht) => ({ left: 46, top: 10, right: w - 12, bottom: ht - 24 });
  const steps = (list, height) => { let v = 0; return [list.map((q) => q.x), list.map((q) => (v += height(q)))]; };

  // J climbs 1 at primes and 1/k at p^k.
  function powers1() {
    const X = 30, x = js.pwX, all = powersTo(X);
    setOut('pwXout', String(x));
    const { ctx, w, h: ht } = G.prepare(h.$('cpw1')), box = plotBox(w, ht);
    const map = G.axes(ctx, box, 0, X, 0, 14.5, { xLabel: 'x' });
    ctx.save(); G.clip(ctx, box);
    G.staircase(ctx, map, ...steps(all.filter((q) => q.k === 1), () => 1), 0, INK.exact, 1.6);
    const [jx, jv] = steps(all, (q) => 1 / q.k);
    G.staircase(ctx, map, jx, jv, 0, INK.j, 2.2);
    all.forEach((q, i) => {
      if (q.k === 1) return;
      ctx.strokeStyle = powerInk(q.k); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(map.X(q.x), map.Y(jv[i] - 1 / q.k)); ctx.lineTo(map.X(q.x), map.Y(jv[i])); ctx.stroke();
      text(ctx, STEP_HEIGHT[q.k], map.X(q.x) - 6, map.Y(jv[i]) - 4, powerInk(q.k), 'right', 'alphabetic', '600 14px system-ui, sans-serif');
    });
    ctx.strokeStyle = INK.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(map.X(x), box.top); ctx.lineTo(map.X(x), box.bottom); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    h.legend(ctx, box, [[INK.j, 'J(x)'], [INK.exact, 'π(x)'], [INK.approx, 'step at a square'], [INK.wave, 'step at a higher power']]);
    const upTo = all.filter((q) => q.x <= x), names = ['', 'prime', 'square', 'cube', 'fourth power'];
    const parts = [1, 2, 3, 4].map((k) => ({ k, list: upTo.filter((q) => q.k === k).map((q) => q.x) })).filter((g) => g.list.length);
    h.$('rpw1').innerHTML = 'Up to ' + x + ': ' + parts.map(({ k, list }) => `${list.length} ${names[k]}${list.length > 1 ? 's' : ''} (${list.join(', ')})${k > 1 ? ` × ${STEP_HEIGHT[k]}` : ''}`).join(' + ')
      + ` = <b>J(${x}) = ${upTo.reduce((v, q) => v + 1 / q.k, 0).toFixed(3)}</b>. π(${x}) = ${parts[0].list.length}.`;
  }

  // J(x) as a stack of strips, one per prime power (above), and the same strips
  // with heights times s x^(-s-1) (below), so that their areas add up to log zeta(s).
  function layers1() {
    const s = js.lyS, N = js.lyN, X = 20, all = powersTo(X), used = all.slice(0, N);
    setOut('lySout', s.toFixed(2)); setOut('lyNout', String(N));
    const weight = (x) => s * Math.pow(x, -s - 1);
    let c = 0, peak = 0;
    for (const q of all) { c += 1 / q.k; peak = Math.max(peak, c * weight(q.x)); }
    const { ctx, w, h: ht } = G.prepare(h.$('cly1'));
    const mid = Math.round(ht * 0.5), sides = { left: 46, right: w - 12 };
    const above = { ...sides, top: 24, bottom: mid - 22 }, below = { ...sides, top: mid + 24, bottom: ht - 24 };
    const maps = [[above, () => 1, c * 1.08], [below, weight, peak * 1.12]].map(([box, f, top]) => {
      const map = G.axes(ctx, box, 1, X, 0, top, { xLabel: 'x', yCount: 4 });
      ctx.save(); G.clip(ctx, box);
      let lo = 0;
      used.forEach((q, i) => {
        const xs = Array.from({ length: 201 }, (_, n) => q.x + (X - q.x) * n / 200), hi = lo + 1 / q.k;
        ctx.globalAlpha = i === N - 1 ? 0.85 : 0.4; ctx.fillStyle = powerInk(q.k);
        ctx.beginPath();
        for (const x of xs) ctx.lineTo(map.X(x), map.Y(hi * f(x)));
        for (const x of xs.slice().reverse()) ctx.lineTo(map.X(x), map.Y(lo * f(x)));
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1; ctx.strokeStyle = INK.ground; ctx.lineWidth = 1; ctx.stroke();
        lo = hi;
      });
      // the top of the full stack
      ctx.strokeStyle = INK.j; ctx.lineWidth = 1.8; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(map.X(1), map.Y(0));
      let v = 0;
      all.forEach((q, i) => {
        ctx.lineTo(map.X(q.x), map.Y(v * f(q.x))); v += 1 / q.k;
        const end = i + 1 < all.length ? all[i + 1].x : X;
        for (let n = 0; n <= 20; n++) { const x = q.x + (end - q.x) * n / 20; ctx.lineTo(map.X(x), map.Y(v * f(x))); }
      });
      ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      return map;
    });
    h.maps.cly1 = maps[0];
    const hx = h.hoverX('cly1'), at = hx == null ? 4.5 : Math.max(1, Math.min(X, hx));
    ctx.strokeStyle = INK.text; ctx.lineWidth = 1.5;
    for (const box of [above, below]) { ctx.beginPath(); ctx.moveTo(maps[0].X(at), box.top); ctx.lineTo(maps[0].X(at), box.bottom); ctx.stroke(); }
    text(ctx, 'The strips: the full stack is J(x)', above.left, above.top - 8, INK.text);
    text(ctx, 'The same strips, heights × s·x^(−s−1)', below.left, below.top - 8, INK.text);
    h.legend(ctx, { ...below, left: Math.max(below.left, below.right - 200) }, [[INK.smooth, 'strip of a prime'], [INK.approx, 'strip of a square'], [INK.wave, 'strip of a higher power']]);
    const q = used.at(-1), area = (u) => Math.pow(u.x, -s) / u.k, begun = all.filter((u) => u.x <= at);
    const head = (name) => `<th>${name}</th>`;
    h.$('rly1').innerHTML = `<div class="pieces"><table class="forms"><caption>Areas of the weighted strips</caption><thead><tr>${head('Newest strip')}${head('Its area')}${head(N === 1 ? 'Strip so far' : `All ${N} so far`)}${head('log ζ(s)')}</tr></thead><tbody><tr>`
      + [`q = ${q.x}${q.k > 1 ? ` = ${q.p}${sup(q.k)}` : ''}`, area(q).toFixed(4), used.reduce((v, u) => v + area(u), 0).toFixed(4), Math.log(Zt.zeta([s, 0])[0]).toFixed(4)].map((x) => `<td><b>${x}</b></td>`).join('')
      + `</tr></tbody></table></div>The column at x = ${Number(at.toFixed(2))} crosses ${begun.length === 0 ? 'no strips, so J is 0 there' : `the strip${begun.length > 1 ? 's' : ''} of ${begun.map((u) => u.x).join(', ')} in the full stack: J = <b>${Number(begun.reduce((v, u) => v + 1 / u.k, 0).toFixed(3))}</b>`}.`;
  }

  // Step 10's switch: the line Re s = 1 closed into a rectangular loop, on the side where y^s dies away.
  const SW_R = [2, 3, 5, 10, 20, 50, 100], SW_FAR = '#ff8fc8';
  function switch1() {
    const y = Math.pow(2, js.swY / 4), R = SW_R[js.swR], left = js.swY >= 0, far = left ? 1 - R : 1 + R;
    setOut('swYout', y.toFixed(2)); setOut('swRout', String(R));
    const { ctx, w, h: ht } = G.prepare(h.$('csw1'));
    const box = { left: 50, top: 8, right: w - 12, bottom: ht - 24 };
    const half = R * 1.28, wide = half * (box.right - box.left) / (box.bottom - box.top);
    const map = G.axes(ctx, box, -wide, wide, -half, half, { xLabel: 'Re s', xFormat: (q) => h.minus(String(q)), yCount: 4, yFormat: (q) => (q === 0 ? '0' : `${h.minus(String(q))}i`) });
    ctx.save(); G.clip(ctx, box);
    // the size of y^s, which depends only on Re s: full strength on the line, fading as it dies away
    const n = Math.round(box.right - box.left);
    ctx.fillStyle = INK.approx;
    for (let i = 0; i < n; i++) {
      ctx.globalAlpha = 0.3 * Math.min(1, Math.pow(y, -wide + 2 * wide * (i + 0.5) / n - 1));
      ctx.fillRect(Math.round(box.left) + i, box.top, 1, box.bottom - box.top);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = INK.edge; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(map.X(0) + 0.5, box.top); ctx.lineTo(map.X(0) + 0.5, box.bottom); ctx.stroke();
    const x1 = map.X(1), xf = map.X(far), yt = map.Y(R), yb = map.Y(-R);
    const arrow = (px, py, ax, ay, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(px + ax * 7, py + ay * 7); ctx.lineTo(px - ax * 5 - ay * 5, py - ay * 5 + ax * 5); ctx.lineTo(px - ax * 5 + ay * 5, py - ay * 5 - ax * 5); ctx.fill(); };
    ctx.strokeStyle = INK.smooth; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(x1, yt); ctx.lineTo(xf, yt); ctx.moveTo(xf, yb); ctx.lineTo(x1, yb); ctx.stroke();
    ctx.strokeStyle = SW_FAR; ctx.beginPath(); ctx.moveTo(xf, yt); ctx.lineTo(xf, yb); ctx.stroke(); ctx.setLineDash([]);
    arrow((x1 + xf) / 2, yt, left ? -1 : 1, 0, INK.smooth); arrow(xf, map.Y(0.4 * R), 0, 1, SW_FAR); arrow((x1 + xf) / 2, yb, left ? 1 : -1, 0, INK.smooth);
    ctx.strokeStyle = INK.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x1, yb); ctx.lineTo(x1, yt); ctx.stroke();
    arrow(x1, map.Y(0.4 * R), 0, -1, INK.accent);
    crossMark(ctx, map.X(0), map.Y(0));
    ctx.restore();
    text(ctx, 'the line, a = 1', left ? x1 + 10 : x1 - 10, map.Y(0.7 * R), INK.accent, left ? 'left' : 'right');
    text(ctx, 'top and bottom', Math.min((x1 + xf) / 2, box.right - 84), Math.abs(x1 - xf) > 125 ? yb - 9 : yb + 17, INK.smooth, 'center');
    const farIn = !left && box.right - xf < 65; // no room outside the loop on a phone
    text(ctx, 'far side', left || farIn ? xf - 10 : xf + 10, map.Y(0.7 * R), SW_FAR, left || farIn ? 'right' : 'left');
    if (left && map.X(0) - xf < 85) text(ctx, 'pole at 0', x1 + 10, map.Y(0) + 18, '#fff');
    else text(ctx, 'pole at 0', map.X(0) - 10, map.Y(0) + 18, '#fff', 'right');
    const v = S.switchLoop(y, R), num4 = (q) => { const t = q.toFixed(4); return h.minus(t === '-0.0000' ? '0.0000' : t); };
    const head = (name, colour) => `<th${colour ? ` style="color:${colour}"` : ''}>${name}</th>`;
    h.$('rsw1').innerHTML = `<div class="pieces"><table class="forms"><caption>Each part of the loop, divided by 2πi</caption><thead><tr>${head('The line', INK.accent)}${head('Top and bottom', INK.smooth)}${head('Far side', SW_FAR)}${head('Whole loop')}${head('Pole at 0')}${head('The line as R&nbsp;→&nbsp;∞')}</tr></thead><tbody><tr>`
      + [num4(v.line), num4(v.ends), num4(v.far), num4(v.total), left ? 'inside' : 'outside', js.swY > 0 ? '1' : js.swY < 0 ? '0' : '½'].map((q) => `<td><b>${q}</b></td>`).join('') + '</tr></tbody></table></div>';
  }

  // J(x) again, from log zeta alone.
  const rbCache = { T: null };
  function rebuild1() {
    const T = js.rbT, X = 30, all = powersTo(X);
    setOut('rbTout', String(T));
    if (rbCache.T !== T) {
      const xs = Array.from({ length: 501 }, (_, i) => 1.1 + (X - 1.1) * i / 500);
      Object.assign(rbCache, { T, xs, ys: S.rebuildJ(xs, T) });
    }
    const { ctx, w, h: ht } = G.prepare(h.$('crb1')), box = plotBox(w, ht);
    const map = G.axes(ctx, box, 0, X, -1.5, 14.5, { xLabel: 'x' });
    h.maps.crb1 = map;
    const [jx, jv] = steps(all, (q) => 1 / q.k);
    ctx.save(); G.clip(ctx, box);
    G.staircase(ctx, map, jx, jv, 0, INK.j, 1.8);
    G.curve(ctx, map, rbCache.xs, rbCache.ys, INK.approx, 2);
    const hx = h.hoverX('crb1'), x = hx != null && hx > 1.1 ? Math.min(hx, X) : 10;
    h.cursor(ctx, map, x);
    ctx.restore();
    h.legend(ctx, box, [[INK.j, 'J(x), from the primes'], [INK.approx, `from ζ, with T = ${T}`]]);
    const v = S.rebuildJ([x], T)[0], J = all.reduce((u, q) => u + (q.x < x ? 1 / q.k : q.x === x ? 0.5 / q.k : 0), 0);
    h.$('rrb1').innerHTML = `At x = ${hx != null ? x.toFixed(2) : x}: from ζ alone <b>${h.minus(v.toFixed(3))}</b>; J(x) = <b>${J.toFixed(3)}</b>.${hx != null ? '' : ' Point at the graph to compare other values.'}`;
  }

  // Step 11: log ζ(s) for real s > 1, from the first M prime powers and from the first K pairs of zeros.
  const LZ = { lo: 1.02, hi: 8 };
  LZ.xs = Array.from({ length: 300 }, (_, i) => LZ.lo + (LZ.hi - LZ.lo) * (i / 299) ** 2); // closer together near 1
  function logz1() {
    const M = js.lzM, K = js.lzK, { xs, lo, hi } = LZ;
    LZ.powers = LZ.powers || S.primesUpTo(600).flatMap((p) => { const out = []; for (let q = p, k = 1; q <= 600; q *= p, k++) out.push({ q, k }); return out; }).sort((u, v) => u.q - v.q);
    const last = LZ.powers[M - 1].q;
    setOut('lzMout', `${M}, up to ${last}`);
    setOut('lzKout', K === 1 ? '1 pair' : `${K} pairs`);
    const exact = (s) => Math.log(Zt.zeta([s, 0])[0]);
    const primes = (s) => { let t = 0; for (let i = 0; i < M; i++) t += LZ.powers[i].q ** -s / LZ.powers[i].k; return t; };
    // A pair ½ ± iγ gives log(1 + (s² − s)/|ρ|²).
    const zeros = (s) => {
      let t = -Math.log(s - 1) - Math.LN2 - Zt.logGamma([s / 2 + 1, 0])[0] + s / 2 * Math.log(Math.PI);
      for (let k = 0; k < K; k++) t += Math.log1p((s * s - s) / (0.25 + ZEROS[k] ** 2));
      return t;
    };
    const { ctx, w, h: ht } = G.prepare(h.$('clz1')), box = plotBox(w, ht);
    const map = G.axes(ctx, box, 1, hi, -1.3, 2.5, { xLabel: 's' });
    h.maps.clz1 = map;
    LZ.exact = LZ.exact || xs.map(exact);
    ctx.save(); G.clip(ctx, box);
    G.curve(ctx, map, xs, xs.map(primes), INK.j, 2);
    G.curve(ctx, map, xs, xs.map(zeros), INK.approx, 2);
    ctx.setLineDash([5, 5]); G.curve(ctx, map, xs, LZ.exact, INK.exact, 1.4); ctx.setLineDash([]);
    const hx = h.hoverX('clz1'), s = hx != null ? Math.max(lo, Math.min(hx, hi)) : 2;
    h.cursor(ctx, map, s);
    ctx.restore();
    h.legend(ctx, { ...box, left: box.right - 210 }, [[INK.exact, 'log ζ(s)', [5, 5]], [INK.j, `from ${M} prime power${M === 1 ? '' : 's'}`], [INK.approx, `from ${K} pair${K === 1 ? '' : 's'} of zeros`]]);
    h.$('tlz1').caption.textContent = `At s = ${hx != null ? s.toFixed(2) : s} (point at the graph to choose s)`;
    [primes(s), zeros(s), exact(s)].forEach((v, i) => setOut(`lzV${i}`, h.minus(v.toFixed(4))));
  }

  // The four terms of the explicit formula, each on its own.
  const TM = { X: 30 };
  TM.xs = Array.from({ length: 721 }, (_, i) => 1.2 + (TM.X - 1.2) * i / 720);
  TM.sums = [TM.xs.map(() => 0)]; // the zeros' term with 0, 1, 2, … pairs
  function terms1() {
    const K = js.tmK, { X, xs, sums } = TM, all = powersTo(X), colours = [INK.smooth, INK.wave, INK.xlog, '#ffcf5c', INK.j], on = js.tmOn;
    setOut('tmKout', K === 1 ? '1 pair' : `${K} pairs`);
    while (sums.length <= K) {
      const g = ZEROS[sums.length - 1], last = sums[sums.length - 1];
      sums.push(xs.map((x, i) => last[i] + E.pairJ(g, Math.log(x))));
    }
    TM.li = TM.li || xs.map((x) => P.li(x));
    TM.tail = TM.tail || xs.map((x) => P.tail(x));
    const [jx, jv] = steps(all, (q) => 1 / q.k);
    // Fit the vertical scale to the terms showing.
    const curves = [TM.li, sums[K], [-Math.LN2], TM.tail, [0, ...jv]];
    let lo = Infinity, hi = -Infinity;
    curves.forEach((ys, i) => { if (on[i]) for (const y of ys) { lo = Math.min(lo, y); hi = Math.max(hi, y); } });
    if (lo > hi) { lo = -1; hi = 1; }
    if (hi - lo < 0.5) { lo -= 0.5; hi += 0.5; }
    const pad = (hi - lo) * 0.06;
    const { ctx, w, h: ht } = G.prepare(h.$('ctm1')), box = plotBox(w, ht);
    const map = G.axes(ctx, box, 0, X, lo - 2 * pad, hi + pad, { xLabel: 'x' });
    h.maps.ctm1 = map;
    ctx.save(); G.clip(ctx, box);
    if (on[4]) G.staircase(ctx, map, jx, jv, 0, colours[4], 1.2);
    if (on[2]) G.curve(ctx, map, [1, X], [-Math.LN2, -Math.LN2], colours[2], 2);
    if (on[3]) G.curve(ctx, map, xs, TM.tail, colours[3], 2);
    if (on[1]) G.curve(ctx, map, xs, sums[K], colours[1], 2);
    if (on[0]) G.curve(ctx, map, xs, TM.li, colours[0], 2);
    const hx = h.hoverX('ctm1'), x = hx != null && hx > 1.2 ? Math.min(hx, X) : 20;
    h.cursor(ctx, map, x);
    ctx.restore();
    const L = Math.log(x);
    let z = 0;
    for (let k = 0; k < K; k++) z += E.pairJ(ZEROS[k], L);
    const vals = [P.li(x), z, -Math.LN2, P.tail(x)];
    const J = all.reduce((u, q) => u + (q.x < x ? 1 / q.k : q.x === x ? 0.5 / q.k : 0), 0);
    h.$('ttm1').caption.textContent = `The four terms at x = ${hx != null ? x.toFixed(2) : x} (point at the graph to choose x)`;
    [...vals.map((v) => h.signed(v, 4)), J.toFixed(4)].forEach((v, i) => {
      setOut(`tmV${i}`, v);
      const tr = h.$(`tmV${i}`).parentNode;
      tr.style.color = colours[i];
      tr.classList.toggle('off', !on[i]);
    });
    setOut('tmTotal', h.minus(vals.reduce((a, b) => a + b, 0).toFixed(4)));
    h.$('tmAll').disabled = on.every(Boolean);
  }

  const DRAW = {
    'arrows/1': arrows1, 'arrows/2': arrows2, 'mirror/1': mirror1,
    'powers/1': powers1, 'layers/1': layers1, 'switch/1': switch1, 'rebuild/1': rebuild1, 'terms/1': terms1, 'logz/1': logz1, 'fold/1': fold1,
    'turn/1': turn1, 'cut/1': cut1, 'keyhole/1': keyhole1, 'pushout/1': pushout1,
    'integral/1': integral1, 'integral/2': integral2,
    'loops/1': loops1, 'loops/2': loops2, 'loops/3': loops3, 'loops/4': loops4, 'perron/1': perron1, 'bend/1': bend1,
    'sizes/1': sizes1, 'sizes/2': sizes2, 'sizes/3': sizes3,
    'gamma/1': gamma1, 'gamma/2': gamma2, 'gamma/3': gamma3, 'reflect/1': reflect1, 'reflect/2': reflect2,
    'area/1': area1, 'area/2': area2,
    'fourier/1': fourier1, 'fourier/2': fourier2,
    'eitheta/1': eitheta1, 'eitheta/2': eitheta2,
    'logs/1': logs1, 'logs/2': logs2, 'logs/3': logs3,
    'complex/1': complex1, 'complex/2': complex2, 'complex/3': complex3,
    'expand/1': expand1, 'expand/2': expand2,
    'fta/1': fta1, 'fta/2': fta2, 'fta/3': fta3,
    'euler/1': euler1, 'euler/2': euler2, 'euler/3': euler3, 'euler/4': euler4,
    'continuation/1': continuation1, 'continuation/2': continuation2, 'realline/1': realline1,
    'mobius/1': mobius1, 'mobius/2': mobius2,
    'waves/1': waves1, 'waves/2': waves2, 'waves/3': waves3,
    'geometric/1': geometric1, 'geometric/2': geometric2, 'geometric/3': geometric3, 'logseries/1': logseries1,
    'product/1': product1, 'product/2': product2, 'product/3': product3,
  };
  // A part that is all working has no figure to draw.
  const draw = (id, stop) => { const f = DRAW[`${id}/${stop}`]; if (f) f(); };

  function watch(id, stop) {
    switch (`${id}/${stop}`) {
      case 'arrows/1': if (js.arS1 <= 1) return js.arT1 < 0.01 ? 'With σ at or below 1 and t = 0, every arrow points right and the chain grows for ever: this is the harmonic series of step 3, or bigger. There is no total, so no ring.'
        : 'With σ at or below 1 there is no ring: add terms and the chain keeps going round without settling, drifting further out the further σ is below 1. The next part of this step explains why.';
        return js.arT1 < 0.01 ? 'With t = 0 nothing turns: every arrow points right, and the chain is the straight line of step 3’s sum 1 + 1/2ˢ + 1/3ˢ + ⋯. Now raise t.'
        : js.arN1 < 10 ? 'Each arrow is turned by t·log n, a little more than the one before, so the chain curls round. Add terms to see where it goes.'
        : 'The chain curls round, because each arrow is turned a little more than the one before, and it closes in on the ring, ζ(s), because the arrows also shrink fast enough. The ring is the value of ζ at this complex s.';
      case 'arrows/2': {
        const s = [js.arS2, js.arT2];
        const zeroHere = Math.hypot(...etaOf(s)) < 0.01;
        if (js.arAlt) {
          if (zeroHere) return 'The chain winds in to 0: η(s) = 0 here, and since ζ(s) = η(s)/(1 − 2¹⁻ˢ), ζ(s) = 0 too (the green dashed ring sits on the same point). This is the first zero of ζ above the real axis. Nudge σ off ½ and the chain ends just off 0.';
          if (js.arS2 < 0.3) return 'Close to σ = 0 the alternating chain still settles, but slowly: it zigzags about its end point for a long time. Add terms.';
          return 'With alternating signs each blue arrow, a subtracted term, nearly cancels the orange one before it. So the chain settles even for σ below 1, on the white ring, η(s). Dividing by 1 − 2¹⁻ˢ gives ζ(s), the green dashed ring. Now try the button for the first zero.';
        }
        if (js.arS2 > 1.005) return 'To the right of σ = 1 the chain settles on the ring, ζ(s). Slide σ below 1 and add terms.';
        if (js.arS2 >= 0.995) return js.arT2 < 0.01 ? 'At s = 1 every arrow points right, and the chain is the harmonic series: it grows for ever, slowly.'
          : 'At σ = 1 the chain ends up going round a circle for ever, centred on the green dashed ring, ζ(s). It never settles, so the series has no total here. Slide σ lower.';
        if (zeroHere) return 'ζ’s own chain never settles here: it spirals outwards. But the spiral is centred on 0, the green dashed ring, because after N terms the chain is ζ(s) plus an arrow that keeps growing and turning, and here ζ(s) = 0. Switch to the alternating signs to see a chain that actually reaches it.';
        return 'Below σ = 1 the chain spirals outwards: add terms and it ends further out each time, so ζ’s own series gives no value here. Yet the spiral is centred on one point, the green dashed ring: the chain is ζ(s), as η gives it, plus an arrow that keeps growing and turning. Now switch to the alternating signs.';
      }
      case 'powers/1': return js.pwX < 4 ? 'So far J and π agree: no prime power that is not itself a prime has turned up yet. Slide x past 4.'
        : 'J runs above π, but not by much: prime powers are rare, and they count for less. Up to 30 there are only 6 of them, against 10 primes.';
      case 'logz/1': return js.lzM < 10 && js.lzK < 30
        ? 'Each sum is good where the other is poor. Near s = 1 every prime counts, so a few are far too low, yet the blue curve is almost exact there with hardly any zeros. For large s the first few primes are enough, and it is the blue curve that falls short. Add more of each.'
        : js.lzK < 300 ? 'Every pair of zeros lifts the blue curve, most of all for large s. Keep adding: it closes in on the dashed curve from below.'
          : js.lzM < 60 ? 'With this many zeros the blue curve is on the dashed one, or nearly. Now add prime powers, and watch the green curve climb near s = 1.'
            : 'Both curves now follow the dashed one, except the green close to s = 1, where ζ has its pole and no finite number of primes is enough. One list is made of primes and the other of zeros, and they give the same function.';
      case 'layers/1': return js.lyN < 12 ? 'Each strip starts at its prime power. Add more: both stacks fill up to their dashed green lines, and the total area below closes in on log ζ(s).'
        : js.lyS < 1.5 ? 'With s near 1 the weighted strips thin out slowly, so a good part of the area belongs to prime powers beyond 20. Raise s.' : 'With 12 strips, every prime power up to 20, both stacks are full as far as they are drawn. What is missing from the total comes from the prime powers beyond 20.';
      case 'switch/1': return js.swY === 0 ? 'At y = 1, yˢ is 1 everywhere, so it dies away on neither side. So all four sides keep a share of the total: as R grows, the line tends to ½, the top and bottom together to ¼, and the far side to ¼.'
        : js.swR < 4 ? `The shading shows the size of yˢ. It fades to the ${js.swY > 0 ? 'left, so the loop closes on that side, with the pole inside' : 'right, so the loop closes on that side, and the pole is left outside'}. Raise R: the far side dies away first, then the top and bottom, and the line is left with the whole total.`
          : `With a loop this large the far side gives almost nothing, and the top and bottom very little, so the line alone gives nearly ${js.swY > 0 ? 1 : 0}. Now move y past 1 and watch the loop change sides.`;
      case 'rebuild/1': return js.rbT < 40 ? 'With a short line the curve only follows the general climb. Raise T: steps form at 2, 3, 4 and 5 first, where the prime powers are furthest apart for their size.'
        : 'No list of primes went into the blue curve, only values of ζ, yet it climbs at each prime power by the right amount. It crosses each jump about halfway up, and rings beside it. A longer line sharpens the steps.';
      case 'turn/1': return Math.abs(js.tuA - Math.round(js.tuA)) < 1e-9
        ? 'With a whole number a, zᵃ comes back to its start after one lap (z² goes round twice). Now try a = 0.5.'
        : js.tuU < 1 ? 'Drag the way round to 100%: z gets back to its start, but zᵃ does not.'
          : 'z is back at its start, but zᵃ has turned only a times as far, so it has not come back. With a = 0.5, √z ends at −1. The next section deals with this mismatch.';
      case 'cut/1': return js.cuNeg
        ? 'The angle of −x grows steadily from −π to π, and −x meets the jump only at the two ends. In terms of x, those ends are the two sides of the positive real axis, so the cut lies between the way in and the way out. Now switch to x.'
        : 'Now the rule is applied to x itself, so the cut is on the negative real axis. Halfway round, the angle jumps from π to −π: Riemann’s path would have to cross the cut there. Switch back to −x to move the cut out of the way.';
      case 'keyhole/1': {
        const k = Math.round(js.khS);
        if (k >= 1 && Math.abs(js.khS - k) < 0.005) return k === 1 ? 'At s = 1 the legs cancel exactly, but the circle still gives 2πi, from the pole at 0. Move s off 1.'
          : 'At s = 2, 3, … the power is a whole number, so there is no cut: the legs cancel exactly. There is no pole at 0 either, so the circle gives 0 too. Move s off the whole number.';
        if (Math.abs(js.khS - k) < 0.005) return 'At a whole number s the power has no cut, so the legs cancel exactly and the circle alone carries the total. Move s a little and shrink the circle: the legs and the circle then grow large in opposite directions.';
        return js.khS > 1 ? 'With s above 1, shrink the circle: its share heads for 0, and each leg heads for the first integral, turned. Now slide s below 1.'
          : 'Below s = 1, shrink the circle: the legs and the circle both grow large, in opposite directions, but the total does not move. I(s) is infinite here, so of the two integrals only the loop gives a value for ζ(s).';
      }
      case 'pushout/1':
        if (js.poN === 0) return 'Before it passes any pole the stretched loop has the same total as the small loop. Press + or drag the slider to pass the poles one pair at a time.';
        if (Math.abs(js.poS + 2) < 0.005) return 'At s = −2 the sine makes every pair 0, so the poles add nothing, and the loop’s total is 0. That is a zero of ζ. Move s off −2.';
        return js.poS < -0.005 ? 'Each pair passed moves part of the total onto the poles (orange), and what is left on the stretched loop shrinks towards 0. In the limit the loop is the sum over all the poles, which is where ζ(1 − s) comes from. Now slide s above 0.'
          : js.poS > 0.005 ? 'With s above 0 the stretched loop’s share grows as it stretches, and the poles never account for the total. The series at 1 − s has no total either, so the argument needs s below 0. But the loop divided by the factor still gives ζ(1 − s): rigidity carries the result to every s.'
            : 'At s = 0 each pair gives 0. Slide s below 0.';
      case 'mirror/1': return js.miV
        ? 'ζ(s) (orange) crosses 0 at each ring. ' + (js.miZ < 2.5 ? 'The other curves are mostly too tall for this scale and run off the graph. Zoom out to see more of the zeros.'
          : 'The product Λ(s) (blue) does not: to the left of 0 it stays well above 0, because Γ(s/2) blows up at the same places.')
        : 'None of the three factors is symmetric, but their product, the thick blue curve, is the same on both sides of the dotted line at ½. The rings mark the zeros of ζ(s), at −2, −4, −6 and so on. Γ(s/2) blows up at the same places, and the product stays finite. '
          + (js.miZ < 2.5 ? 'Stretch the vertical scale to see ζ(s) cross 0, or zoom out to see more of the line.' : 'Far to the left ζ(s) swings more and more widely, while Γ(s/2) shrinks towards 0 between its poles. The product is still the same on both sides of ½.')
          + ' Point anywhere to compare s with 1 − s.';
      case 'integral/1': return js.inN === 1 ? `With n = 1 this is Γ’s own curve, and the shaded area is Γ(s)${Math.abs(js.inS - 2) < 0.01 ? ' = 1' : ''}. Now choose n = 2.`
        : `Squeezed by ${js.inN}, the curve is ${js.inN} times narrower and lower too, so its area is 1/${js.inN}ˢ of Γ(s). Dividing by Γ(s) leaves exactly the term 1/${js.inN}ˢ of ζ’s series.`;
      case 'integral/2': return js.inK < 5 ? 'Each new squeezed curve is narrower and lower than the last, and is stacked on top. Add more: together they fill up towards the dashed curve.'
        : 'The stacked curves fill up to the dashed curve x^(s−1)/(eˣ − 1), the geometric series added up, and their total area approaches Γ(s) ζ(s). The gap near x = 0 is the slowest to close.';
      case 'logs/1': return js.lgK < 3 ? 'Multiply a few more times. On the top ruler each power is ' + js.lgM + ' times the last, so the gaps grow; on the bottom ruler every × ' + js.lgM + ' is the same green step.'
        : 'On the ordinary ruler all but the last few powers are crushed against 0. On the log ruler they are evenly spaced, one step of log₁₀ ' + js.lgM + ' each: multiplying has become adding.' + (js.lgM === 10 ? ' With 10 each step is exactly 1, and the position counts the zeros.' : '');
      case 'logs/2': return Math.abs(js.lgB - Math.E) < 0.01 ? 'At b = e the green tangent climbs exactly 1 for each 1 across, and the curve lies on the dashed eˣ. Point along the curve: everywhere its slope equals its height.'
        : 'Every curve bˣ passes through (0, 1). The orange triangle shows how steep it is there: ' + Math.log(js.lgB).toFixed(3) + ' up for 1 across. Find the base where the triangle is exactly 1 high, or press e.';
      case 'logs/3': return js.lgX < 4 ? 'Close to 100 the share jumps about, because a window of a few dozen numbers holds only a handful of primes. Slide x out: the dots settle on the curve.'
        : 'The dots follow 1/log x closely, and fall slowly: from a million to a billion, a thousand times further, the share only drops from 1 in 14 to 1 in 21. Primes thin out, but very gently, and they never stop.';
      case 'eitheta/1': return js.etN < 8 ? 'With only a few steps each one turns a fair amount and stretches a little, so the orange path spirals outwards and misses the green point. Add steps.'
        : js.etN < 40 ? 'More steps, each a smaller turn: the orange path hugs the circle more closely and ends nearer the green point at angle θ.'
        : 'With many tiny steps the orange path is almost the green arc itself: multiplying by 1 + iθ/n, n times, turns 1 through the angle θ. That is e^(iθ).' + (Math.abs(js.etT - Math.PI) < 0.01 ? ' At θ = π it ends at −1.' : '');
      case 'eitheta/2': return js.etT2 < 2 * Math.PI ? 'As θ grows the point goes round at a steady speed. Its shadow on the real line (blue) is cos θ, its height (green) is sin θ. Carry on past 2π.'
        : 'After a full turn, 2π, everything repeats: the waves cos θ and sin θ are the two shadows of one point going round a circle.';
      case 'fourier/1': return js.foN === 1 ? 'One wave is a poor square: smooth, and only roughly the right shape. Add the next, sin 3x / 3, and watch it fill in the corners.'
        : js.foN < 10 ? 'Each new wave is faster and smaller. Together they flatten the tops and steepen the sides, but the sum still wiggles, and it always passes through 0 halfway up each jump.'
        : 'With many waves the sum is nearly flat on each stretch and nearly vertical at each jump, yet it is still a smooth curve. Look at the corners: just after each jump it overshoots. The next part of this journey looks closely.';
      case 'fourier/2': return js.foN2 < 30 ? 'The pink dot marks the first peak, just after the jump. Add waves: the peak moves towards the jump and gets narrower, but stays at about 1.18.'
        : 'However many waves you add, the peak stays at the dotted line, 1.179: about 9% of the jump. The faint curves, with fewer waves, show the same spike, only wider.';
      case 'area/1': return js.arN < 10 ? 'With a few wide rectangles the steps miss the curve badly, above it in some places or below in others. Add rectangles: the gaps shrink and the total closes in on the green area.'
        : js.arWhere === 0.5 ? 'With thin rectangles the total is within a whisker of the area: that limit is the integral. Switch to the left or right edge to see the estimate land above or below.'
        : 'Measured at the ' + (js.arWhere === 0 ? 'left' : 'right') + ' edge, every rectangle is ' + (js.arWhere === 0 ? 'a little too tall, so the total is too big' : 'a little too short, so the total is too small') + ', since the curve falls. With more rectangles the error still shrinks to nothing.';
      case 'area/2': return js.arX < 2.5 ? 'Near the start, primes are common: the blocks are crowded and the curve is high. Slide x further: the blocks spread out just as the curve sinks.'
        : 'The blocks thin out exactly as the curve sinks, and the two running totals below climb together: the area under 1/log t counts the primes, and the gap between them, as a share of the count, keeps shrinking: 16% at x = 100, about 1% at 10 000.';
      case 'gamma/1': return js.gaS < 1 ? 'Below s = 1 the curve t^(s−1) e^(−t) shoots up at t = 0, yet the area under it is still finite. At s = ½ the area is √π = 1.7725.'
        : Math.abs(js.gaS - Math.round(js.gaS)) < 0.005 ? 'At a whole number the green dot sits on a factorial: the area under the lower curve is exactly (s − 1)!. Slide between whole numbers to see Γ fill in the gaps smoothly.'
        : 'Between the whole numbers the area changes smoothly, and Γ(s) follows a smooth curve through the factorials. It dips to its lowest, about 0.886, near s = 1.46, then climbs faster and faster.';
      case 'gamma/2': return js.gaS2 > 0 ? 'For positive s, Γ comes straight from the area. Slide s below 0 to reach it backwards.'
        : 'The orange dots step back from positive s, dividing by s each time. Each step past a whole number flips the sign, and close to 0, −1, −2, … the division by a tiny number sends Γ off to infinity.';
      case 'gamma/3': return js.gaF === 1 ? 'Bright points with all the colours meeting, on the negative real axis: the poles at 0, −1, −2, …. Away from them the colours change smoothly; the picture dims far from the real axis, where Γ is tiny, but no point has all the colours meeting in the dark: Γ has no zeros. Now show Γ(s/2).'
        : 'Γ(s/2) has its poles at 0, −2, −4, …, the even numbers: half as many poles as Γ(s), spread twice as far apart. Step 8 finds a zero of ζ at each of them except 0.';
      case 'reflect/2':
        if (Math.abs(js.gaC) < 0.005) return 'The circle runs straight through the pole, where f(x) is infinite. Move the radius to either side of 1.';
        return js.gaC < 0 ? 'With the circle inside the pole, the total is −2πi for every s. Shrink the circle: its share falls to 0, slowly when s is small, and the legs take over the whole total. Now grow it past −1.'
          : 'Past the pole the legs and the circle cancel exactly. Keep growing the circle: both fall towards 0, and the total stays at 0. The nearer s is to 1, the slower they fall.';
      case 'reflect/1': {
        const k = Math.round(js.gaR);
        if (Math.abs(js.gaR - k) < 0.005) return `At s = ${h.minus(String(k))} one of the two Γ factors has a pole, and the sine is 0. So both sides of the formula are infinite together.`;
        return js.gaR > 0 && js.gaR < 1 ? 'Between 0 and 1 both factors are positive, and the product is smallest in the middle, where it is π. Now slide s past a whole number.'
          : 'Each time s passes a whole number the product changes sign, and so does the sine. The dashed curve never leaves the product.';
      }
      case 'sizes/1': return js.szK < 8 ? 'Early on both ratios wander: x/log x is 14% low at 1000. Slide x out to 10²⁴ and watch both creep towards the dashed line at 1.'
        : 'Both ratios approach 1, so both ~ statements hold. But the green one is already on the line, while the orange one is still visibly above it, and the readout shows the differences growing all the while.';
      case 'sizes/2': return Math.abs(js.szC + 1.40024) < 0.006 ? 'With Schoenfeld\'s constant 1/(8π) every error from 10⁴ on lies under the pink line. The line and the dots rise together at the same slope: the error grows like √x log x, no faster.'
        : 'Changing C only slides the pink line up or down; its slope, set by √x log x, stays the same. Find the smallest C that keeps the dots from 10⁴ on underneath, or press 1/(8π).';
      case 'sizes/3': return 'Straight lines are powers: x climbs at slope 1, √x at slope ½. The log factors bend them only slightly. The gap between the blue count of primes and the pink error bound keeps widening: the error is a smaller and smaller share of the count.';
      case 'loops/2': return js.loF === 'bar' ? 'Follow the colours round. On the left they run anticlockwise; on the right, clockwise. A turn and a stretch can never do that. Smaller steps make no difference, so z̄ is not analytic.'
        : js.loH > 0.15 ? 'With big steps the shape on the right is not a circle, because the error is not yet small. Shrink the steps and watch it become one.'
        : 'With small steps the shape on the right is very nearly a circle, with the colours in the same order as on the left. One stretch and one turn fit all eight steps. Move a, and the stretch and the turn change, but the circle stays a circle.';
      case 'loops/3': return js.loN === 1 ? 'This is the big loop alone. Add squares to fill it in.'
        : js.loG === 'sq' ? 'Look at any edge between two squares: the two arrows beside it point opposite ways, so what they add cancels. Only the blue outside is left. Now switch to z̄ and 1/z.'
        : js.loG === 'bar' ? 'z̄ is not analytic anywhere, so no square gives 0. More squares are each worth less, but there are more of them, and the total does not change.'
        : 'Only the square with the pole in it is shaded. Change the number of squares: it is always one square, and it always gives 2πi. All the others give 0.';
      case 'loops/4': return js.loW === 0 && js.loC === -1 && js.loR < 2 ? 'This loop has only the pole at −1 inside. Change its size a little or bend it, and the total stays at 2πi. Then slide the centre to 1, and see what the other pole gives.'
        : 'Watch the total as you move the loop. It stays exactly the same until the loop crosses a pole, and then it jumps by 2πi × that pole’s residue.';
      case 'loops/1': return js.ctA === 0 ? 'With the loop centred on 0, every orange term dz/z points the same way, straight up, so the running total climbs the imaginary axis to 2πi. Move the centre a little: the terms tilt, but once round the total still ends at 2πi.'
        : Math.abs(js.ctA) < 1 ? 'Off-centre, the terms tilt this way and that and the running total wanders sideways, yet once round (100%) it lands exactly on 2πi, as long as 0 is inside. Slide the centre past ±1 to put 0 outside.'
        : 'With 0 outside, the terms on the near side of the loop point one way and those on the far side the other. The running total wanders off and comes back: once round, it is exactly 0. Move to 100% to see it close.';
      case 'bend/1': return js.ctB > 0 && ARC_R[js.ctR] >= 100 ? 'The arcs are now far away, and their share has become small. It still swings from side to side, because 10ˢ is still turning at the ends near the vertical line. In the limit nothing is left of it, and the straight line and the bent path agree.'
        : js.ctB === 0 ? 'The line and the bent path are the same so far, so there are no arcs. Bend the line first.'
        : 'The arcs are close in, so they still add a noticeable amount. The line is always the bent path and the arcs together. Move the arcs further away.';
      case 'fold/1': return js.ctF === 0 ? 'This is the original path. Move the slider to push it out to the left, and watch what stays put: the start, the end and the crossing at a.'
        : js.ctF < 100 ? 'This path is part of the way to the left. It has the same start and end as the original, and the cut is outside both shaded loops, so it gives the same integral.'
          : 'Follow the new path from start to end: round the lower arc, in below the cut, round 1, back above the cut, and round the upper arc. The cut is outside both shaded loops, so it gives the same integral as the original path.';
      case 'perron/1': return js.ctT < 30 ? 'A short line gives a gentle S-shaped curve: already 0 on the left and 1 on the right, roughly. Lengthen the line and the S steepens into a step at y = 1.'
        : 'With a long line the curve is a sharp step at y = 1, passing close to ½ there (exactly ½ in the limit), with ripples and a small overshoot beside it: the Gibbs overshoot, which the journey on building steps from waves (in step 13) explains. In step 10 one such step sits at every prime power.';
      case 'complex/1': return js.cxAdd
        ? 'Adding w = −1 + 2i moves z one step left and two up, whatever z is: the green arrow from z to z + w is always the same as the dashed arrow from 0 to w. Move z and watch the arrow keep its shape.'
        : (js.cxB === 0 ? 'With b = 0 the point sits on the horizontal line: an ordinary number is a complex number with no imaginary part. Now move b.' : 'The real part a moves the point across, the imaginary part b moves it up. Every point of the plane is exactly one complex number. Tick Add w to see adding as a move.');
      case 'complex/2': {
        const W = js.cxW;
        if (W === 'i') return 'Each multiplication by i swings the arrow a quarter turn anticlockwise without changing its length. Four turns bring it back to z: i⁴ = 1.';
        if (W === '-1') return 'Multiplying by −1 is a half turn: two quarter turns, which is why i² = −1.';
        if (W === '2') return 'Multiplying by 2 (angle 0°) only stretches: the arrow doubles each time and keeps its direction.';
        if (W === '1+i') return 'Each step turns by 45° and stretches by √2 ≈ 1.414, so after 8 steps the point is back on its first direction, 16 times further out: (1 + i)⁸ = 16.';
        return 'Size 0.9 and angle 30°: each step turns a twelfth of a circle and shrinks a little, so the points spiral inwards towards 0. The waves journey of step 13 has a point spiralling like this, only outwards.';
      }
      case 'complex/3': return js.cxN === 0 ? 'A constant has the same colour everywhere. Slide n back to 1.'
        : js.cxN > 0 ? `Around 0 every colour appears ${js.cxN === 1 ? 'once' : js.cxN + ' times'}, in the order red, yellow, green, blue anticlockwise, and the centre is black: a zero of order ${js.cxN}. Further out the picture gets paler, because |zⁿ| grows.`
        : `Now the centre is white, a pole, and the colours run the other way round, ${js.cxN === -1 ? 'once' : -js.cxN + ' times'}. Far from 0 the picture darkens, because 1/z${js.cxN < -1 ? sup(-js.cxN) : ''} shrinks there.`;
      case 'euler/1': return js.euS <= 0.5 ? 'Even at small s the terms still shrink by a fixed factor each time, so they still add up to a finite total.' :
        `Each term is the last one times 1/${js.euP}ˢ = ${Math.pow(js.euP, -js.euS).toFixed(3)}, so each bar is that fraction of the one before. However many you add, the total never passes the dashed line, but it gets as close as you like.`;
      case 'fta/1': {
        const n = js.faN, ways = S.splits(n);
        if (!ways.length) return 'A prime can’t be split into two smaller factors, so its tree is a single leaf. Slide n to a number that isn’t prime.';
        if (ways.length === 1) return `${n} = ${ways[0][0]} × ${ways[0][1]} is the only way to split it into two factors bigger than 1, so there is no choice to make. Try 360 or 840, which split in many ways.`;
        return `${n} has ${ways.length} first splits to choose from. Try several: the tree changes shape, but the leaves are always the same primes, ${times(S.treeLeaves(S.factorTree(n)).sort((a, b) => a - b))}.`;
      }
      case 'fta/2': {
        const kind = hilbertKind(js.faPick);
        if (kind === 'twice') return `${js.faPick} splits into Hilbert primes in two different ways. Below 1000 only 441 and 693 do this; beyond 1000 such numbers turn up more and more often. Compare the two splittings with the ordinary primes in the line above.`;
        if (kind === 'hprime') return `${js.faPick} is not an ordinary prime, but its ordinary prime factors leave remainder 3 when divided by 4, so they are not Hilbert numbers. Inside the system it can’t be split. Now find the pink squares.`;
        return 'Blue and purple squares are the Hilbert primes; the purple ones are not ordinary primes. Tap squares to see how they split, and find the two pink ones, which split into Hilbert primes in two different ways.';
      }
      case 'fta/3': {
        const p = FA_PRIMES[js.faP - 1];
        if (js.faA % p === 0) return 'Here p divides a, so the algorithm ends at p instead of 1. Move a off the multiples of p: then the last remainder before 0 is always 1.';
        if ((js.faA * js.faB) % p) return 'Each remainder is the number two rows above it minus a whole number times the number one row above it, so its recipe from a and p is the same mixture of their recipes. Now set b to a multiple of p, so that p divides a × b, to see the lemma at work.';
        return 'Change a or p: the table changes, but while p doesn’t divide a it always ends with 1 made from a and p. Multiplying that by b writes b as a sum of two multiples of p.';
      }
      case 'expand/1': {
        const n = js.exN, f = n > 1 ? S.factorise(n) : [];
        if (n === 1) return 'The choice of 1 from every bracket gives the very first term of the sum, 1.';
        if (f.length === 1 && f[0][1] === 1 && n > 13) return `${n} is a prime beyond 13, so its own bracket appears in the list: the one place where something other than 1 is chosen.`;
        return 'Only finitely many brackets give something other than 1. Slide n: every whole number has exactly one such choice, because it factorises into primes in only one way.';
      }
      case 'expand/2': return js.exK < 4
        ? 'Each extra bracket that gives something other than 1 multiplies the product by 1/pˢ, which is at most 1/2ˢ. Add brackets and watch the bars shrink.'
        : 'The bars race towards 0. A choice that keeps picking terms other than 1, from infinitely many brackets, gives 0: it adds nothing to the sum.';
      case 'euler/2': return 'Every cell of the grid is a different number, and the lit squares below are exactly the cells. Nothing is lit twice, and the gaps (5, 7, 10, 11 …) are the numbers with some other prime factor.';
      case 'euler/3': {
        const P = PRIMES100[js.euPrime - 1];
        if (P <= 3) return 'Only numbers built from 2s and 3s are lit. Slide P up: each new prime lights its own multiples among the numbers not yet lit, and the blue bar fills towards ζ(s).';
        if (P < 50) return `With primes up to ${P}, every number whose largest prime factor is at most ${P} is lit, each exactly once. The ones still dark have a prime factor bigger than ${P}.`;
        return 'Past 50, each new prime lights only itself among the numbers to 100, because 2 × 53 is already more than 100. By P = 97 all hundred are lit, and the product is within a whisker of ζ(s).';
      }
      case 'euler/4': return 'The blue product always stays above the white harmonic sum, which climbs like log N without limit. So the product cannot be finite, and the primes cannot run out. The pink sum of 1/p climbs too, but only like log log N.';
      case 'continuation/1': return js.coShow === 'function'
        ? 'This is the whole function 1/(1 − z): smooth everywhere except the pole at 1, where every colour circles round. Switch back to the series to see how much of it the series captures.'
        : js.coN < 20 ? 'Inside the dashed circle the colours already resemble 1/(1 − z). Add terms and they settle further. Outside, each new term changes the picture completely.' : 'With many terms the picture inside the circle matches 1/(1 − z), while outside the partial sums are enormous (pale) and never settle. The series knows only the disc; the formula knows the whole plane.';
      case 'continuation/2': return Math.round(10 ** js.coTerms) < 100
        ? 'With only a few terms the blue estimate swings to one side of ζ and then, with one more term, to the other: an alternating sum overshoots and undershoots by turns. Add terms and it closes in on the white curve, on both sides of s = 1, while the orange series still shoots off for s < 1.'
        : 'The orange series follows ζ for s > 1 but shoots off for s < 1, however many terms you take. The blue alternating version now lies almost on ζ on both sides of 1, all the way down to s = 0; it is furthest off near 0, where the terms shrink most slowly.';
      case 'realline/1': return js.coScale === 1 ? 'Three formulas, one curve: each colour takes over where the last cannot reach, and the joins are seamless because there is only one analytic continuation. Point at the curve to read values.' : 'Magnified, the green part crosses zero at −2, −4, −6 …: the trivial zeros, made by the sine in the functional equation.';
      case 'mobius/1': {
        const n = js.moPick;
        if (n === 1) return '1 has only itself as a divisor, so the sum is μ(1) = 1. For every other number the sum is 0.';
        return `The outlined cells are the divisors of ${n}. Blue (+1) and pink (−1) always come in equal numbers among them, and grey ones count 0, so they add to zero. Try a prime, a power of 2, and 30.`;
      }
      case 'mobius/2': return 'Colours repeat along each little diagonal n·k = m. Every group except m = 1 adds to zero, so the row totals (the terms of step 14) add up to exactly π(x).';
      case 'geometric/1': return js.geN < 4
        ? 'Each piece is half of the empty space left, so the pieces shrink by half each time. Add more pieces and watch the dashed gap.'
        : `With ${js.geN} pieces the gap is 1/${2 ** js.geN} of the square. It never quite closes, but it gets smaller than any amount you name: that is what "the sum is 1" means.`;
      case 'geometric/2': {
        const r = js.geR;
        if (Math.abs(r) < 1) return r < 0 ? 'With negative r the sums zig-zag above and below the dashed line, closing in from both sides.' : r > 0.85 ? 'Close to 1, the sums still settle, but slowly: each term is only a little smaller than the last.' : 'Between −1 and 1 the dots settle on the dashed line 1/(1 − r), quickly when r is small.';
        if (r === 1) return 'At r = 1 every term is 1, so after n terms the sum is n: it grows forever, and 1/(1 − r) means nothing.';
        if (r === -1) return 'At r = −1 the sums flip 1, 0, 1, 0, … forever and never settle.';
        return `With r = ${h.minus(r.toFixed(2))} the terms grow, and the sums run off the chart. The formula would claim ${h.minus((1 / (1 - r)).toFixed(3))}, but the sums never get there.`;
      }
      case 'geometric/3': return js.geS <= 1
        ? `At s = ${js.geS.toFixed(2)} the factor for ${js.geP} is finite (top), but the product over all primes keeps climbing (bottom): too many factors, not close enough to 1. Slide s above 1.`
        : `At s = ${js.geS.toFixed(2)} each factor is finite and the product of them all levels off at ζ(s). The nearer s is to 1, the more slowly it gets there.`;
      case 'logseries/1': return js.geM < 8
        ? 'Add terms and the green area climbs towards the blue curve. The pink gap closes quickly on the left, where t is small, and last of all near r.'
        : js.geQ > 0.9 ? 'With r close to 1 the pink part is slow to go: the terms shrink slowly, and the curve is steep there. It still goes to 0.'
        : 'Most of the pink is gone. The first and third numbers in the table now nearly agree, and what is left over is never more than the last number.';
      case 'product/1': return 'Each root is a point where every colour meets, going round once. Drag one and the colours shift everywhere, not just nearby: the roots, with p(0) = 1, fix the whole function.';
      case 'product/2': {
        const N = js.prN;
        if (N === 0) return 'With no factors the product is just 1. Add pairs of zeros ±n with the slider or +.';
        if (N < 6) return `Between −${N} and ${N} the dashed product already follows the sine curve and crosses zero at each ±n included. Beyond the last zero included it shoots off: the zeros further out are still missing.`;
        return `With ${N} pairs the product matches across the whole picture, and its x² coefficient, −(1 + 1/4 + … + 1/${N * N}), is closing in on −π²/6.`;
      }
      case 'product/3': {
        const K = js.prK;
        if (K === 0) return 'With no zeros the product is just 1, and magnified it simply climbs. Add pairs of zeros.';
        if (K < 13) return `Each pair puts one zero in place: the dashed product crosses zero at the first ${K} γ and follows Ξ up to about there, then drifts away.`;
        if (!js.prTail) return `All the zeros in view are included, yet the product still sits off the true curve, more so as t grows: the zeros higher up, out of sight, still matter. Add more, or tick "all 1000 pairs".`;
        return 'The dotted curve uses every zero in the table and estimates the rest: it lies on Ξ (within 0.04% up to t = 60). The zeros, and nothing else, determine Ξ: that is what lets Riemann replace ζ by its zeros.';
      }
      case 'waves/1': return js.waB1 <= 0.505 ? 'As x grows the arrow lengthens like √x, so the wave swings between −√x and √x. The arrow turns by equal amounts for equal steps in log x, so in x itself the swings get wider apart. Try a higher zero: the arrow turns faster, but its length is the same. Then raise β.'
        : `This zero is made up: no zero off the line is known. With β = ${js.waB1.toFixed(2)} the arrow turns exactly as before, but it grows faster: at x = 100 its length is ${(100 ** js.waB1).toFixed(1)}, against 10 for a zero on the line. The gap keeps widening as x grows, which is why the real parts of the zeros matter so much.`;
      case 'waves/2': return js.waK < 5 ? 'The exact wave (pink) and the simple approximation (dashed) agree closely except at small x. Try higher zeros: the waves get faster and smaller.' : `Zero ${js.waK} gives a wave about ${(Math.hypot(0.5, ZEROS[js.waK - 1]) / Math.hypot(0.5, ZEROS[0])).toFixed(1)} times smaller and faster than the first. Many such waves are needed to build sharp steps.`;
      case 'waves/3': {
        if (js.waBeta <= 0.505) return 'At β = ½ the two curves coincide: every zero on the line gives a wave of size about √x / log x, well inside the √x log x bound.';
        const g = ZEROS[0];
        let cross = null;
        for (let L = 1; L <= 30; L += 0.05) if (S.zeroWaveSize(10 ** L, js.waBeta, g) > Math.sqrt(10 ** L) * L * Math.LN10) { cross = L; break; }
        return `With β = ${js.waBeta.toFixed(2)} the pink wave grows like x${sup('β')}, faster than any wave from the line. ` + (cross
          ? `A single such wave passes the √x log x bound at about x = 10${sup(Math.round(cross))}, so RH would be false.`
          : 'At this β it overtakes the √x log x bound only beyond 10³⁰: the difference grows slowly, but it never stops growing.');
      }
    }
    return '';
  }

  function nudge(id, stop, dir, big) {
    const k = big ? 10 : 1;
    const set = (key, input, v, lo, hi) => { js[key] = Math.max(lo, Math.min(hi, v)); h.$(input).value = js[key]; };
    switch (`${id}/${stop}`) {
      case 'logs/1': set('lgK', 'lgK', js.lgK + dir * (big ? 5 : 1), 0, 10); break;
      case 'logs/2': set('lgB', 'lgB', Math.round((js.lgB + dir * 0.01 * k) * 100) / 100, 1.2, 5); break;
      case 'logs/3': set('lgX', 'lgX', Math.round((js.lgX + dir * 0.1 * k) * 10) / 10, 2, 9); break;
      case 'eitheta/1': set('etN', 'etN', js.etN + dir * k, 1, 100); break;
      case 'eitheta/2': set('etT2', 'etT2', Math.round((js.etT2 + dir * 0.1 * k) * 100) / 100, 0, 12.57); break;
      case 'fourier/1': set('foN', 'foN', js.foN + dir * k, 1, 50); break;
      case 'fourier/2': set('foN2', 'foN2', js.foN2 + dir * k, 1, 200); break;
      case 'area/1': set('arN', 'arN', js.arN + dir * k, 1, 60); break;
      case 'area/2': set('arX', 'arX', Math.round((js.arX + dir * 0.05 * k) * 100) / 100, 1.3, 4); break;
      case 'gamma/1': set('gaS', 'gaS', Math.round((js.gaS + dir * 0.05 * k) * 100) / 100, 0.2, 5); break;
      case 'gamma/2': set('gaS2', 'gaS2', Math.round((js.gaS2 + dir * 0.1 * k) * 100) / 100, -4.5, 4.5); break;
      case 'reflect/2': set('gaL', 'gaL', Math.round((js.gaL + dir * 0.05 * k) * 100) / 100, 0.05, 0.95); break;
      case 'reflect/1': set('gaR', 'gaR', Math.round((js.gaR + dir * 0.1 * k) * 100) / 100, -3.5, 4.5); break;
      case 'gamma/3': set('gaP', 'gaP', Math.round((js.gaP + dir * 0.5 * (big ? 4 : 1)) * 10) / 10, -6, 4); break;
      case 'sizes/1': set('szK', 'szK', js.szK + dir * (big ? 5 : 1), 1, 24); break;
      case 'sizes/2': set('szC', 'szC', Math.round((js.szC + dir * 0.05 * k) * 100) / 100, -3, 0); break;
      case 'sizes/3': set('szK3', 'szK3', Math.round((js.szK3 + dir * 0.5 * (big ? 4 : 1)) * 10) / 10, 1, 24); break;
      case 'loops/2': set('loH', 'loH', Math.round((js.loH + dir * 0.02 * k) * 100) / 100, 0.01, 0.8); break;
      case 'loops/3': set('loN', 'loN', js.loN + dir, 1, 6); break;
      case 'loops/4': set('loC', 'loC', Math.round((js.loC + dir * 0.1 * k) * 10) / 10, -2.5, 2.5); break;
      case 'loops/1': set('ctU', 'ctU', Math.round((js.ctU + dir * 0.05 * k) * 100) / 100, 0, 1); break;
      case 'fold/1': set('ctF', 'ctF', js.ctF + dir * k * 2, 0, 100); break;
      case 'bend/1': set('ctB', 'ctB', js.ctB + dir * k * 2, 0, 100); break;
      case 'perron/1': set('ctT', 'ctT', js.ctT + dir * k, 1, 200); break;
      case 'complex/1': set('cxA', 'cxA', js.cxA + dir * 0.5 * (big ? 4 : 1), -3, 3); break;
      case 'complex/2': set('cxK', 'cxK', js.cxK + dir * k, 0, 12); break;
      case 'complex/3': set('cxN', 'cxN', js.cxN + dir * (big ? 3 : 1), -3, 3); break;
      case 'fta/1': set('faN', 'faN', js.faN + dir * k, 2, 1000); break;
      case 'fta/2': js.faPick = Math.max(1, Math.min(997, js.faPick + dir * 4 * k)); break;
      case 'fta/3': set('faA', 'faA', js.faA + dir * k, 1, 100); break;
      case 'expand/1': set('exN', 'exN', js.exN + dir * k, 1, 60); break;
      case 'expand/2': set('exK', 'exK', js.exK + dir * k, 1, 10); break;
      case 'euler/1': set('euK', 'euK', js.euK + dir * k, 1, 12); break;
      case 'euler/3': set('euPrime', 'euPrime', js.euPrime + dir * k, 1, 25); break;
      case 'arrows/1': set('arT1', 'arT1', Math.round((js.arT1 + dir * 0.5 * k) * 100) / 100, 0, 20); break;
      case 'arrows/2': set('arT2', 'arT2', Math.round((js.arT2 + dir * 0.1 * k) * 100) / 100, 0, 30); break;
      case 'integral/1': set('inS', 'inS', Math.round((js.inS + dir * 0.05 * k) * 100) / 100, 1.5, 4); break;
      case 'integral/2': set('inK', 'inK', js.inK + dir * k, 1, 40); break;
      case 'cut/1': set('cuU', 'cuU', Math.round((js.cuU + dir * 0.05 * k) * 100) / 100, 0, 1); break;
      case 'rebuild/1': set('rbT', 'rbT', js.rbT + dir * k, 1, 200); break;
      case 'layers/1': set('lyN', 'lyN', js.lyN + dir * (big ? 4 : 1), 1, 12); break;
      case 'keyhole/1': set('khS', 'khS', Math.round((js.khS + dir * 0.05 * k) * 100) / 100, -2.5, 3.5); break;
      case 'pushout/1': set('poN', 'poN', js.poN + dir * (big ? 2 : 1), 0, 8); break;
      case 'continuation/1': set('coN', 'coN', js.coN + dir * k, 1, 60); break;
      case 'continuation/2': set('coTerms', 'coTerms', Math.round((js.coTerms + dir * 0.1 * k) * 100) / 100, 0, 3.3); break;
      case 'mobius/1': js.moPick = Math.max(1, Math.min(36, js.moPick + dir * k)); break;
      case 'geometric/1': set('geN', 'geN', js.geN + dir * k, 1, 12); break;
      case 'geometric/2': set('geR', 'geR', Math.round((js.geR + dir * 0.05 * k) * 100) / 100, -1.5, 1.5); break;
      case 'logseries/1': set('geM', 'geM', js.geM + dir * k, 1, 40); break;
      case 'geometric/3': set('geS', 'geS', Math.round((js.geS + dir * 0.05 * k) * 100) / 100, 0.3, 3); break;
      case 'product/2': set('prN', 'prN', js.prN + dir * k, 0, 40); break;
      case 'product/3': set('prK', 'prK', js.prK + dir * k, 0, 1000); break;
      case 'logz/1': set('lzK', 'lzK', js.lzK + dir * k, 0, 1000); break;
      case 'waves/1': set('waX', 'waX', Math.round((js.waX + dir * k) * 10) / 10, 1, 100); break;
      case 'waves/2': set('waK', 'waK', js.waK + dir * k, 1, 100); break;
      case 'waves/3': set('waBeta', 'waBeta', Math.round((js.waBeta + dir * 0.01 * k) * 100) / 100, 0.5, 0.95); break;
      default: return false;
    }
    h.redraw();
    return true;
  }

  root.Journeys = { JOURNEYS, init, draw, watch, nudge };
})(globalThis);
