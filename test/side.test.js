'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../src/side.js');
const P = require('../src/primes.js');
const Z = require('../src/zeta.js');
const E = require('../src/explicit.js');
const ZEROS = require('../src/zeros.js');

const near = (actual, expected, tol, label) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${label}: ${actual} vs ${expected} (tolerance ${tol})`);

test('geometric series', () => {
  near(S.geometric(0.25, 60), 4 / 3, 1e-15, '1 + 1/4 + 1/16 + ...');
  near(S.geometric(0.5, 3), 1.875, 1e-15, 'four terms');
});

test('factorisation', () => {
  assert.deepEqual(S.factorise(360), [[2, 3], [3, 2], [5, 1]]);
  assert.deepEqual(S.factorise(97), [[97, 1]]);
  assert.deepEqual(S.factorise(1), []);
  assert.equal(S.largestPrimeFactor(84), 7);
  assert.deepEqual(S.primesUpTo(20), [2, 3, 5, 7, 11, 13, 17, 19]);
});

test("Euler's product: the product over p <= P is the sum over P-smooth numbers", () => {
  for (const [s, P] of [[2, 3], [2, 7], [3, 13], [1.5, 5]]) {
    near(S.smoothSum(s, P, 200000), S.eulerProduct(s, P), 2e-3 * S.eulerProduct(s, P), `s = ${s}, P = ${P}`);
  }
  near(S.eulerProduct(2, 10000), Math.PI ** 2 / 6, 1e-4, 'product over primes to 10^4 at s = 2');
});

test('at s = 1 the product over p <= N exceeds the harmonic sum to N', () => {
  for (const N of [10, 100, 1000]) assert.ok(S.mertensProduct(N) > S.harmonic(N), `N = ${N}`);
  // Mertens: the product is about e^gamma log N.
  near(S.mertensProduct(10000) / Math.log(10000), Math.exp(0.5772156649015329), 0.02, 'Mertens product');
  // Sum of 1/p is about log log N + 0.2615 (Meissel–Mertens constant).
  near(S.primeReciprocals(10000), Math.log(Math.log(10000)) + 0.2614972128, 0.01, 'sum of 1/p');
});

test('the alternating series continues zeta to 0 < s < 1', () => {
  for (const s of [0.3, 0.5, 0.8, 1.5, 3]) near(S.zetaFromEta(s, 4000), Z.zeta([s, 0])[0], 1e-4, `zeta(${s})`);
});

test('Moebius: the sum of mu(d) over the divisors of n is 1 for n = 1 and 0 otherwise', () => {
  assert.deepEqual(S.divisors(12), [1, 2, 3, 4, 6, 12]);
  for (let n = 1; n <= 200; n++) assert.equal(S.mobiusSum(n), n === 1 ? 1 : 0, `n = ${n}`);
});

test('zero waves: on the line they match the explicit formula; off it they grow faster', () => {
  for (const x of [10, 77.7, 500]) near(S.zeroWave(x, 0.5, ZEROS[0]), E.pairJ(ZEROS[0], Math.log(x)), 1e-12, `x = ${x}`);
  // The size estimate 2 x^beta / (|rho| log x) bounds the wave for large x.
  for (const beta of [0.5, 0.8]) {
    let worst = 0;
    for (let x = 1e4; x < 1e6; x *= 1.07) worst = Math.max(worst, Math.abs(S.zeroWave(x, beta, 30)) / S.zeroWaveSize(x, beta, 30));
    assert.ok(worst < 1.05 && worst > 0.9, `beta = ${beta}: ratio up to ${worst}`);
  }
  assert.ok(S.zeroWaveSize(1e8, 0.8, 30) > 100 * S.zeroWaveSize(1e8, 0.5, 30));
});

test('xi: special values, symmetry, and real on the critical line', () => {
  near(S.xi([1e-7, 0])[0], 0.5, 1e-6, 'xi(0) = 1/2 (as a limit)');
  near(S.xi([2, 0])[0], Math.PI / 6, 1e-13, 'xi(2) = pi/6');
  near(S.Xi(0), 0.4971207781883141, 1e-12, 'Xi(0) = xi(1/2)');
  for (const s of [[0.3, 7], [2.5, -4], [-1.2, 15]]) {
    const a = S.xi(s), b = S.xi([1 - s[0], -s[1]]);
    near(a[0], b[0], 1e-10 * Math.hypot(...a), `xi(s) = xi(1 - s) at ${s} (re)`);
    near(a[1], b[1], 1e-10 * Math.hypot(...a), `xi(s) = xi(1 - s) at ${s} (im)`);
  }
  for (const t of [3, 14, 40]) assert.ok(Math.abs(S.xi([0.5, t])[1]) < 1e-12 * Math.abs(S.Xi(t)) + 1e-30, `Xi(${t}) is real`);
  near(S.Xi(ZEROS[0]), 0, 1e-12, 'Xi vanishes at the first zero');
});

test("Euler's sine product, and the Basel problem from its coefficients", () => {
  for (const x of [0.3, 1.5, 2.7]) {
    const want = Math.sin(Math.PI * x) / (Math.PI * x);
    near(S.sineProduct(x, 100000), want, 1e-4, `sin(pi x)/(pi x) at ${x}`);
  }
  // The z^2 coefficient of the product is minus the sum of 1/n^2; of sin(pi z)/(pi z) it is -pi^2/6.
  const h = 1e-3, N = 200000;
  const c2 = (S.sineProduct(h, N) - 1) / (h * h);
  near(-c2, Math.PI ** 2 / 6, 1e-3, 'sum of 1/n^2 from the product');
});

test('Xi(t)/Xi(0) is the product over zeros of (1 - t^2/gamma^2)', () => {
  // With all 1000 pairs, times the estimate exp(-t^2 * tail) for the zeros past
  // the table, the product is within 0.1% up to t = 60 (as the page says).
  const tail = S.xiTail(ZEROS, 1000);
  for (const t of [5, 10, 20, 30, 45, 60]) {
    const want = S.Xi(t) / S.Xi(0), got = S.xiProduct(t, ZEROS, 1000);
    near(got * Math.exp(-t * t * tail), want, 1e-3 * Math.abs(want) + 1e-30, `corrected product at t = ${t}`);
  }
  // Without the estimate it is 13 times too big at t = 60.
  near(S.xiProduct(60, ZEROS, 1000) / (S.Xi(60) / S.Xi(0)), 13.35, 0.1, 'raw product at t = 60');
  near(S.xiProduct(10, ZEROS, 1000), S.Xi(10) / S.Xi(0), 0.1 * Math.abs(S.Xi(10) / S.Xi(0)), 'raw product at t = 10 within 10%');
  // More zeros, closer.
  const err = (K) => Math.abs(S.xiProduct(10, ZEROS, K) - S.Xi(10) / S.Xi(0));
  assert.ok(err(1000) < err(100) && err(100) < err(10));
});

test('geometric partial sums match (1 - r^n) / (1 - r), and settle only for |r| < 1', () => {
  for (const r of [0.5, -0.5, 0.9, 1.2, -1.5, 2]) {
    for (const n of [1, 5, 20]) near(S.geometric(r, n - 1), (1 - r ** n) / (1 - r), 1e-9 * Math.max(1, Math.abs(r) ** n), `r = ${r}, ${n} terms`);
  }
  near(S.geometric(-0.5, 200), 2 / 3, 1e-15, 'r = -1/2 settles on 2/3');
  assert.equal(S.geometric(1, 9), 10, 'r = 1: n terms sum to n');
  assert.deepEqual([0, 1, 2, 3].map((n) => S.geometric(-1, n)), [1, 0, 1, 0], 'r = -1 flips between 1 and 0');
});

test('the series for -log(1 - r): n terms plus what is left over, which stays under its bound', () => {
  for (const r of [0.1, 0.5, 0.8, 0.95]) for (const n of [1, 3, 10, 40]) {
    const { sum, rest, bound } = S.logSeries(r, n);
    near(sum + rest, -Math.log(1 - r), 1e-12, `r = ${r}, n = ${n}`);
    assert.ok(rest > 0 && rest <= bound, 'left over is within its bound');
    // the same thing as an area, by the midpoint rule
    let area = 0; const m = 20000;
    for (let i = 0; i < m; i++) { const t = r * (i + 0.5) / m; area += t ** n / (1 - t) * r / m; }
    near(area, rest, 1e-6, 'integral of t^n / (1 - t)');
  }
  // complex r = 2^(-s): the bound with |r| in place of r
  const size = 2 ** -1.2, angle = -5 * Math.log(2), n = 25;
  let re = 0, im = 0;
  for (let k = 1; k <= n; k++) { re += size ** k / k * Math.cos(k * angle); im += size ** k / k * Math.sin(k * angle); }
  const a = 1 - size * Math.cos(angle), b = -size * Math.sin(angle);
  const gap = Math.hypot(re + Math.log(Math.hypot(a, b)), im + Math.atan2(b, a));
  assert.ok(gap <= size ** (n + 1) / ((n + 1) * (1 - size)), 'complex r');
});

test('complex numbers: i squared, quarter turns, sizes multiply and angles add', () => {
  const i = [0, 1];
  assert.deepEqual(S.cMul(i, i), [-1, 0]);
  assert.deepEqual(S.cPowInt(i, 4).map((v) => v + 0), [1, 0]);
  assert.deepEqual(S.cMul([3, 1], i), [-1, 3]); // a quarter turn anticlockwise
  assert.deepEqual(S.cAdd([1, 2], [3, -5]), [4, -3]);
  const z = [1.2, -0.7], w = [-0.4, 2.1];
  const [rz, az] = S.polar(z), [rw, aw] = S.polar(w), [rp, ap] = S.polar(S.cMul(z, w));
  near(rp, rz * rw, 1e-12, 'sizes multiply');
  near(Math.cos(ap), Math.cos(az + aw), 1e-12, 'angles add (cos)');
  near(Math.sin(ap), Math.sin(az + aw), 1e-12, 'angles add (sin)');
  const back = S.fromPolar(rz, az);
  near(back[0], z[0], 1e-12, 'polar round trip re'); near(back[1], z[1], 1e-12, 'polar round trip im');
  const inv = S.cPowInt(z, -1), one = S.cMul(z, inv);
  near(one[0], 1, 1e-12, 'z times 1/z'); near(one[1], 0, 1e-12, 'z times 1/z');
});

test('logarithms and e: log turns times into plus, e from interest and from slope', () => {
  near(S.logBase(10, 1000), 3, 1e-12, 'log10 1000');
  near(S.logBase(2, 1024), 10, 1e-12, 'log2 1024');
  near(Math.log(6 * 35), Math.log(6) + Math.log(35), 1e-12, 'log(ab) = log a + log b');
  near(S.compound(1), 2, 1e-15, 'interest once');
  near(S.compound(1e6), Math.E, 2e-6, '(1 + 1/n)^n heads for e');
  assert.ok(S.compound(12) < S.compound(365) && S.compound(365) < Math.E, 'and climbs towards it');
  near(S.slopeAtZero(Math.E), 1, 1e-9, 'e^x has slope 1 at 0');
  near(S.slopeAtZero(2), Math.LN2, 1e-9, '2^x has slope log 2 at 0');
  near(S.slopeAtZero(10), Math.LN10, 1e-9, '10^x has slope log 10 at 0');
});

test('primes in a window: counts, and density about 1/log x', () => {
  assert.equal(S.primesInWindow(2, 98), 25); // primes below 100
  assert.equal(S.primesInWindow(100, 100), 21); // 101 .. 199
  assert.equal(S.primesInWindow(1, 10), 4); // 2, 3, 5, 7
  const P = require('../src/primes.js').createPrimes(200000);
  assert.equal(S.primesInWindow(100000, 100000), P.pi(199999) - P.pi(99999));
  for (const x of [1e6, 1e8, 1e10]) {
    const W = 200000, d = S.primesInWindow(x, W) / W;
    near(d * Math.log(x + W / 2), 1, 0.03, `density near ${x} times log x`);
  }
});

test("Euler's formula: (1 + i theta/n)^n heads for cos theta + i sin theta", () => {
  for (const theta of [1, Math.PI / 2, Math.PI, 5]) {
    const pts = S.spinSteps(theta, 100000), end = pts.at(-1); // off by about theta²/2n
    near(end[0], Math.cos(theta), 3e-4, `real part, theta = ${theta}`);
    near(end[1], Math.sin(theta), 3e-4, `imaginary part, theta = ${theta}`);
  }
  const few = S.spinSteps(Math.PI, 4).at(-1);
  near(Math.hypot(...few), (1 + (Math.PI / 4) ** 2) ** 2, 1e-12, 'with n steps the size is (1 + theta²/n²)^(n/2)');
  const [c, s] = S.expI(Math.PI);
  near(c, -1, 1e-15, 'e^(i pi) = -1'); near(s, 0, 1e-15, 'e^(i pi) has no imaginary part');
  const x = 30, g = 14.134725;
  const a = S.expI(g * Math.log(x)), b = S.cMul(S.expI(g * Math.log(5)), S.expI(g * Math.log(6)));
  near(a[0], b[0], 1e-12, 'x^(i gamma) multiplies like a power (re)'); near(a[1], b[1], 1e-12, '(im)');
});

test('a square wave from sine waves, and the Gibbs overshoot', () => {
  near(S.squarePartial(Math.PI / 2, 20000), 1, 1e-4, 'the top of the square');
  near(S.squarePartial(-1, 20000), -1, 1e-3, 'the bottom');
  near(S.squarePartial(0, 50), 0, 1e-15, 'halfway up the jump');
  // the first peak is where the slope 4/pi (cos x + cos 3x + ...) = 2 sin 2Nx / (pi sin x) is 0
  for (const N of [5, 40]) {
    const { x, y } = S.gibbsPeak(N);
    assert.ok(y > S.squarePartial(x * 0.98, N) && y > S.squarePartial(x * 1.02, N), `a peak at N = ${N}`);
  }
  const si = (() => { let s = 0, n = 100000; for (let i = 0; i < n; i++) { const t = Math.PI * (i + 0.5) / n; s += Math.sin(t) / t; } return s * Math.PI / n; })();
  near(S.gibbsPeak(2000).y, 2 / Math.PI * si, 1e-5, 'the peak tends to (2/pi) Si(pi)');
  near(2 / Math.PI * si, 1.178979744, 1e-8, '= 1.17898, an overshoot of 9% of the jump');
  assert.ok(S.gibbsPeak(10).y > 1.17 && S.gibbsPeak(100).y > 1.178, 'more terms do not lower it');
});

test('areas: rectangles approach the area, and Li(x) is the area under 1/log t', () => {
  const P = require('../src/primes.js');
  near(S.rectangleSum((t) => t * t, 0, 3, 3000), 9, 1e-5, 'area under t² from 0 to 3');
  const f = (t) => 1 / Math.log(t), exact = S.areaUnderInvLog(2, 30);
  assert.ok(S.rectangleSum(f, 2, 30, 10, 0) > exact && S.rectangleSum(f, 2, 30, 10, 1) < exact, 'left rectangles over, right under (the curve falls)');
  near(S.rectangleSum(f, 2, 30, 4000), exact, 1e-5, 'many rectangles');
  for (const x of [10, 100, 1e4, 1e6]) near(S.areaUnderInvLog(2, x), P.li(x) - P.li(2), 1e-7 * P.li(x), `area from 2 to ${x} = li(x) - li(2)`);
  near(P.li(2), 1.045163780, 1e-8, 'li(2), the fixed piece from 0 to 2');
  const pi = P.createPrimes(1e6).pi;
  near(S.areaUnderInvLog(2, 1e6) / pi(1e6), 1, 0.002, 'area from 2 to a million is within 0.2% of the count of primes');
});

test('the Gamma function: factorials, Gamma(1/2) = sqrt(pi), and the poles', () => {
  for (let n = 1; n <= 8; n++) near(S.gammaReal(n), [1, 1, 2, 6, 24, 120, 720, 5040][n - 1], 1e-9 * S.gammaReal(n), `Gamma(${n}) = (${n} - 1)!`);
  near(S.gammaReal(0.5), Math.sqrt(Math.PI), 1e-12, 'Gamma(1/2) = sqrt(pi)');
  near(S.gammaReal(-0.5), -2 * Math.sqrt(Math.PI), 1e-11, 'Gamma(-1/2) = -2 sqrt(pi)');
  for (const s of [0.3, 2.7, -1.4, -3.2]) near(S.gammaReal(s + 1), s * S.gammaReal(s), 1e-10 * Math.abs(S.gammaReal(s + 1)), `Gamma(s + 1) = s Gamma(s) at ${s}`);
  for (const s of [2.5, 0.5, 4]) near(S.gammaIntegral(s), S.gammaReal(s), 1e-6, `Euler's integral at s = ${s}`);
  for (const k of [0, 1, 2, 5]) assert.ok(Math.abs(S.gammaReal(-k + 1e-9)) > 1e6, `a pole at ${-k}`);
  const z = [0.5, 3], g = S.gamma(z), r = S.gamma([0.5, -3]);
  near(g[0], r[0], 1e-12, 'Gamma of the conjugate is the conjugate (re)'); near(g[1], -r[1], 1e-12, '(im)');
  near(Z.abs(g) ** 2, Math.PI / Math.cosh(3 * Math.PI), 1e-15, '|Gamma(1/2 + it)|^2 = pi / cosh(pi t)');
});

test('sizes: pi(10^k), ~, and the error bound', () => {
  const P = require('../src/primes.js'), C = P.createPrimes(1e6);
  for (let k = 1; k <= 6; k++) assert.equal(S.PI_POWERS[k], C.pi(10 ** k), `pi(10^${k})`);
  const ratio = (k) => S.PI_POWERS[k] / P.li(10 ** k);
  assert.ok(Math.abs(ratio(24) - 1) < 1e-11 && Math.abs(ratio(8) - 1) < 1e-3, 'pi(x) / Li(x) -> 1');
  assert.ok(P.li(1e24) - S.PI_POWERS[24] > 1e10, 'while the difference itself grows');
  const r2 = (k) => S.PI_POWERS[k] * Math.log(10 ** k) / 10 ** k;
  assert.ok(r2(24) > 1 && r2(24) < r2(10) && r2(10) < r2(4), 'pi(x) / (x / log x) -> 1 slowly, from above');
  for (let k = 4; k <= 24; k++) assert.ok(Math.abs(S.PI_POWERS[k] - P.li(10 ** k)) < S.schoenfeld(10 ** k), `Schoenfeld's bound at 10^${k}`);
  for (let x = 2657; x <= 1e6; x = Math.ceil(x * 1.01)) assert.ok(Math.abs(C.pi(x) - P.li(x)) < S.schoenfeld(x), `bound at ${x}`);
  const g = (x) => Math.sqrt(x) * Math.log(x) / (x / Math.log(x));
  assert.ok(g(1e24) < 1e-8 && g(1e12) < g(1e6), 'sqrt(x) log x is tiny beside x / log x');
});

test('contour integrals: 2 pi i round a pole, and a step from x^s / s', () => {
  const inv = (z) => S.cPowInt(z, -1);
  const round0 = S.loopTotal(inv, [0.3, -0.2], 1);
  near(round0[0], 0, 1e-9, 'round 1/z with 0 inside: real part 0'); near(round0[1], 2 * Math.PI, 1e-5, '... and 2 pi i');
  const away = S.loopTotal(inv, [2, 0], 1);
  near(Math.hypot(...away), 0, 1e-9, 'with 0 outside: 0');
  for (const n of [0, 1, 2, -2, -3]) near(Math.hypot(...S.loopTotal((z) => S.cPowInt(z, n), [0, 0], 1.3)), 0, 1e-8, `z^${n} round 0 gives 0`);
  near(S.perron(2, 2000), 1, 0.005, 'x = 2: 1');
  near(S.perron(0.5, 2000), 0, 0.005, 'x = 1/2: 0');
  near(S.perron(1, 2000), 0.5, 0.001, 'x = 1: the midpoint, 1/2');
  near(S.perron(3, 400, 2), 1, 0.01, 'any line Re s = c > 0 will do');
});

test('loops journey: derivatives in every direction, squares, and two poles', () => {
  const a = [0.5, 1], tiny = 1e-5;
  for (let k = 0; k < 8; k++) {
    const step = S.fromPolar(tiny, k * Math.PI / 4);
    const sq = S.stepRatio('sq', a, step), inv = S.stepRatio('inv', a, step), want = S.cMul([-1, 0], S.cPowInt(a, -2));
    near(sq[0], 1, 1e-4, 'z^2: 2a, real part'); near(sq[1], 2, 1e-4, 'z^2: 2a, imaginary part');
    near(inv[0], want[0], 1e-4, '1/z: -1/a^2'); near(inv[1], want[1], 1e-4, '1/z: -1/a^2');
  }
  near(S.stepRatio('bar', a, [tiny, 0])[0], 1, 1e-9, 'mirror image, a step right: 1');
  near(S.stepRatio('bar', a, [0, tiny])[0], -1, 1e-9, 'mirror image, a step up: -1');
  // The squares of the figure add up to the big loop, whatever their number.
  const want = { sq: 0, inv: 2 * Math.PI, bar: 8 };
  for (const kind of ['sq', 'inv', 'bar']) for (let n = 1; n <= 6; n++) {
    let total = [0, 0], notZero = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = S.rectLoop(kind, -0.9 + 2 * i / n, -0.9 + 2 * j / n, 2 / n);
      total = S.cAdd(total, v); if (Math.hypot(...v) > 1e-9) notZero++;
    }
    near(total[0], 0, 1e-9, `${kind}, ${n}: real part`); near(total[1], want[kind], 1e-9, `${kind}, ${n}`);
    assert.equal(notZero, kind === 'sq' ? 0 : kind === 'inv' ? 1 : n * n);
  }
  // Only the poles inside count, each with its own residue, whatever the shape.
  for (const [c, r, w, m] of [[-1, 0.8, 0, 1], [-1, 0.8, 1, 1], [1, 0.8, 0.5, 2], [0, 2, 1, 3], [0, 0.5, 1, 0], [2.5, 1, 0, 0]]) {
    const v = S.twoPoles(S.bentLoop(c, r, w));
    near(v[0], 0, 1e-6, 'two poles: real part'); near(v[1], 2 * Math.PI * m, 1e-6, `two poles: ${m} times 2 pi i`);
  }
});

test('factor trees: every first split ends in the same primes', () => {
  for (let n = 2; n <= 1000; n++) {
    const want = S.factorise(n).flatMap(([p, e]) => Array(e).fill(p));
    const firsts = [null, ...S.splits(n)];
    for (const first of firsts) {
      const leaves = S.treeLeaves(S.factorTree(n, first)).sort((a, b) => a - b);
      assert.deepEqual(leaves, want, `n = ${n}, first split ${first}`);
    }
  }
  assert.deepEqual(S.splits(36), [[2, 18], [3, 12], [4, 9], [6, 6]]);
  assert.deepEqual(S.factorTree(36).kids.map((k) => k.n), [6, 6]);
});

test("Hilbert's numbers 1, 5, 9, 13, ...: primes there, and factorisations that are not unique", () => {
  const hp = [];
  for (let n = 1; n < 80; n += 4) if (S.hilbertPrime(n)) hp.push(n);
  assert.deepEqual(hp, [5, 9, 13, 17, 21, 29, 33, 37, 41, 49, 53, 57, 61, 69, 73, 77]);
  assert.deepEqual(S.hilbertFactorisations(441), [[9, 49], [21, 21]]);
  assert.deepEqual(S.hilbertFactorisations(693), [[9, 77], [21, 33]]);
  assert.deepEqual(S.hilbertFactorisations(45), [[5, 9]]);
  const twice = [];
  for (let n = 1; n <= 1000; n += 4) {
    const fs = S.hilbertFactorisations(n);
    assert.ok(fs.length >= 1, `n = ${n} has a factorisation`);
    for (const f of fs) {
      assert.equal(f.reduce((a, b) => a * b, 1), n);
      assert.ok(f.every(S.hilbertPrime));
    }
    if (fs.length > 1) twice.push(n);
  }
  assert.deepEqual(twice, [441, 693]);
  // Closed under multiplication.
  for (let a = 1; a < 200; a += 4) for (let b = 1; b < 200; b += 4) assert.ok(S.isHilbert(a * b));
});

test("extended Euclid: a x + b y = gcd(a, b)", () => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  for (let a = 1; a <= 120; a++) for (let b = 1; b <= 60; b++) {
    const { g, x, y, rows } = S.extendedEuclid(a, b);
    assert.equal(g, gcd(a, b), `gcd(${a}, ${b})`);
    assert.equal(a * x + b * y, g, `${a} x + ${b} y`);
    for (const row of rows) assert.equal(a * row.x + b * row.y, row.r, `remainder recipe for ${a}, ${b}`);
  }
  const e = S.extendedEuclid(10, 7);
  assert.deepEqual([e.x, e.y], [-2, 3]);
  assert.deepEqual(e.rows.map((r) => r.r), [3, 1, 0]);
});

// Step 4: the series as a chain of arrows; step 7: the mirror; steps 5 to 7: Riemann's integral and loop.
function chainEnd(sigma, t, N, alt) {
  let x = 0, y = 0;
  for (let n = 1; n <= N; n++) {
    const r = Math.pow(n, -sigma) * (alt && n % 2 === 0 ? -1 : 1), a = t * Math.log(n);
    x += r * Math.cos(a); y -= r * Math.sin(a);
  }
  return [x, y];
}
test('step 4: the chain of arrows ends at zeta(s), and the alternating one at eta(s)', () => {
  const s = [1.5, 8], z = Z.zeta(s), end = chainEnd(1.5, 8, 200000, false);
  near(Math.hypot(end[0] - z[0], end[1] - z[1]), 0, 0.01, 'zeta(1.5 + 8i) from 200000 arrows');
  for (const s2 of [[0.7, 5], [0.3, 20], [1.2, 3]]) {
    const m = Math.pow(2, 1 - s2[0]), a = s2[1] * Math.LN2;
    const eta = Z.mul([1 - m * Math.cos(a), m * Math.sin(a)], Z.zeta(s2));
    // The average of two consecutive ends converges much faster.
    const e1 = chainEnd(s2[0], s2[1], 20000, true), e2 = chainEnd(s2[0], s2[1], 20001, true);
    near(Math.hypot((e1[0] + e2[0]) / 2 - eta[0], (e1[1] + e2[1]) / 2 - eta[1]), 0, 1e-3, `eta(${s2[0]} + ${s2[1]}i) = (1 - 2^(1-s)) zeta(s)`);
  }
  const e1 = chainEnd(0.5, ZEROS[0], 20000, true), e2 = chainEnd(0.5, ZEROS[0], 20001, true);
  near(Math.hypot((e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2), 0, 1e-3, 'the alternating chain winds in to 0 at the first zero');
});
test("step 7: Lambda(s) = pi^(-s/2) Gamma(s/2) zeta(s) is the same at s and 1 - s", () => {
  const lambda = (s) => Z.mul(Z.exp(Z.add([-0.5 * s * Math.log(Math.PI), 0], Z.logGamma([s / 2, 0]))), Z.zeta([s, 0]))[0];
  for (const s of [3.3, 2.5, 4.3, 0.3, 1.7, -2.01]) near(lambda(s), lambda(1 - s), 1e-8 * Math.max(1, Math.abs(lambda(s))), `Lambda(${s})`);
  near(lambda(2), Math.PI / 6, 1e-10, 'Lambda(2) = pi/6');
});
test("Riemann's integral: each 1/n^s is an area, and they add up to Gamma(s) zeta(s)", () => {
  // Midpoint rule in u = log x, which handles the steep start near x = 0.
  const area = (f, s) => { let sum = 0; const a = -30, b = 4.5, n = 60000, du = (b - a) / n; for (let i = 0; i < n; i++) { const x = Math.exp(a + (i + 0.5) * du); sum += Math.pow(x, s) * f(x); } return sum * du; };
  for (const s of [1.5, 2, 3.7]) {
    for (const n of [1, 2, 3]) near(area((x) => Math.exp(-n * x), s), S.gammaReal(s) / Math.pow(n, s), 1e-6, `area for s = ${s}, n = ${n}`);
    near(area((x) => 1 / Math.expm1(x), s), S.gammaReal(s) * Z.zeta([s, 0])[0], 1e-6, `Gamma(${s}) zeta(${s})`);
  }
});
test("step 6: Riemann's loop is -2i sin(pi s) Gamma(s) zeta(s), whatever the size of its circle", () => {
  for (const s of [-2.4, -1.5, -0.3, 0.5, 1.4, 2.5, 3.3]) {
    const want = -2 * Math.sin(Math.PI * s) * S.gammaReal(s) * Z.zeta([s, 0])[0];
    for (const r of [0.3, 1, 5]) {
      const { total } = S.hankelPieces(s, r);
      near(total[0], 0, 1e-9, `real part at s = ${s}, r = ${r}`);
      near(total[1], want, 1e-6, `loop at s = ${s}, r = ${r}`);
    }
    near(S.zetaFromLoop(s), Z.zeta([s, 0])[0], 1e-6, `zeta(${s}) from the loop`);
  }
  near(S.hankelPieces(1, 1).total[1], 2 * Math.PI, 1e-9, 'the loop is 2 pi i at s = 1');
  for (const s of [2, 3, -2]) near(S.hankelPieces(s, 1).total[1], 0, 1e-9, `the loop is 0 at s = ${s}`);
});
test('step 7: stretching the loop moves its total onto the poles', () => {
  for (const s of [-2.4, -1.5, -0.5, 0.5]) {
    const loop = S.hankelPieces(s, 1).total[1];
    let pairs = 0, before = Infinity;
    for (let N = 0; N <= 8; N++) {
      if (N) pairs += S.polePair(s, N);
      const left = S.hankelPieces(s, (2 * N + 1) * Math.PI, 4000 + 1200 * N).total[1];
      near(left - 2 * Math.PI * pairs, loop, 1e-6, `s = ${s}, ${N} pairs`);
      if (s < 0) { assert.ok(Math.abs(left) < before, `what is left shrinks at s = ${s}, N = ${N}`); before = Math.abs(left); }
    }
  }
});
test('step 7: the functional equation, and the two Gamma formulas behind the mirror', () => {
  const G = S.gammaReal;
  for (const s of [-1.5, -0.3, 0.3, 0.7, 2, 2.6]) {
    near(2 * Math.pow(2 * Math.PI, -s) * Math.cos(Math.PI * s / 2) * G(s) * Z.zeta([s, 0])[0], Z.zeta([1 - s, 0])[0], 1e-8, `zeta(1 - s) at s = ${s}`);
    near(Math.pow(2, s - 1) / Math.sqrt(Math.PI) * G(s / 2) * G((s + 1) / 2), G(s), 1e-8, `duplication at ${s}`);
    near(G((1 + s) / 2) * G((1 - s) / 2) * Math.cos(Math.PI * s / 2), Math.PI, 1e-8, `reflection at ${s}`);
  }
});
test('step 9: log zeta(s) is the sum over prime powers of (1/k) (p^k)^-s, the steps of J(x)', () => {
  const pr = P.createPrimes(200000);
  assert.ok(Math.abs(pr.J(10) - 16 / 3) < 1e-12, 'J(10) = 5 1/3');
  for (const s of [2, 2.5, 3]) near(pr.powers.reduce((v, q) => v + q.weight * Math.pow(q.x, -s), 0), Math.log(Z.zeta([s, 0])[0]), 1e-5, `log zeta(${s})`);
});
test('step 10: the switch integral closed into a loop gives 1 round the pole and 0 without it', () => {
  for (const R of [2, 5, 20, 100]) {
    for (const y of [1, 1.19, 2, 4]) near(S.switchLoop(y, R).total, 1, 2e-3, `y = ${y}, R = ${R}`);
    for (const y of [0.25, 0.5, 0.84]) near(S.switchLoop(y, R).total, 0, 2e-3, `y = ${y}, R = ${R}`);
  }
  for (const y of [0.5, 2]) {
    near(S.switchLoop(y, 200).ends, 0, 0.01, 'the top and bottom die away');
    near(S.switchLoop(y, 20).far, 0, 1e-5, 'the far side dies away much faster');
  }
  near(S.switchLoop(1, 200).line, 0.5, 0.01, 'at y = 1 the line gives half');
  near(S.switchLoop(1, 200).ends, 0.25, 0.01, 'the top and bottom a quarter');
  near(S.switchLoop(1, 200).far, 0.25, 0.01, 'and the far side a quarter');
});

test('step 10: the inversion integral of log zeta rebuilds J(x), halfway up at a jump', () => {
  const pr = P.createPrimes(100);
  const between = [1.5, 2.5, 3.5, 6, 10, 14.5, 20.5, 28], got = S.rebuildJ(between, 2000);
  between.forEach((x, i) => near(got[i], pr.J(x), 0.03, `J(${x})`));
  const at = [2, 4, 8, 13], mid = S.rebuildJ(at, 2000);
  at.forEach((x, i) => near(mid[i], pr.J(x, true), 0.03, `halfway value at ${x}`));
});

test('step 5: the angle of -x runs from -pi to pi without a jump, that of x jumps halfway', () => {
  for (const neg of [false, true]) for (const u of [0.01, 0.2, 0.49, 0.51, 0.8, 0.99]) {
    const a = S.cutAngle(u, neg), th = 2 * Math.PI * u, k = neg ? -1 : 1;
    assert.ok(Math.abs(Math.cos(a) - k * Math.cos(th)) < 1e-12 && Math.abs(Math.sin(a) - k * Math.sin(th)) < 1e-12);
    assert.ok(Math.abs(a) <= Math.PI);
  }
  assert.equal(S.cutAngle(0, true), -Math.PI);
  assert.equal(S.cutAngle(1, true), Math.PI);
  assert.ok(S.cutAngle(0.51, true) - S.cutAngle(0.49, true) < 0.2);
  assert.ok(S.cutAngle(0.51, false) - S.cutAngle(0.49, false) < -6);
});

test('Gamma journey, part 4: the reflection formula, and its change of sign with each step', () => {
  const G = S.gammaReal, product = (s) => G(s) * G(1 - s);
  for (const s of [-3.4, -1.5, -0.2, 0.01, 0.3, 0.5, 0.9, 2.3, 4.4]) {
    near(product(s) * Math.sin(Math.PI * s), Math.PI, 1e-9, `reflection at ${s}`);
    near(product(s + 1) / product(s), -1, 1e-9, `sign change from ${s}`);
  }
});

test('Gamma journey, part 5: the loop round one pole proves the reflection formula', () => {
  for (const s of [0.05, 0.3, 0.5, 0.8, 0.95]) {
    near(S.reflectionLoop(s, 1e-6).circle, -2 * Math.sin(Math.PI * s) * Math.pow(1e-6, s) / s, 1e-5, `the small circle falls like r^s, s = ${s}`);
    for (const r of [1e-6, 1e-3, 0.1, 0.5, 0.9]) near(S.reflectionLoop(s, r).total, -2 * Math.PI, 1e-7, `small loop, s = ${s}, r = ${r}`);
    for (const r of [1.1, 2, 6, 40, 1e4, 1e6]) near(S.reflectionLoop(s, r).total, 0, 1e-7, `large loop, s = ${s}, r = ${r}`);
    near(S.reflectionLoop(s, 1e6).legs, -2 * Math.sin(Math.PI * s) * Math.pow(1e6, s - 1) / (1 - s), 1e-5, `the legs fall like R^(s - 1), s = ${s}`);
  }
});
