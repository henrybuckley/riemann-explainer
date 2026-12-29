'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../src/explicit.js');
const P = require('../src/primes.js');
const ZEROS = require('../src/zeros.js');

const near = (actual, expected, tol, label) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${label}: ${actual} vs ${expected} (tolerance ${tol})`);

test('complex Ei: derivative e^z / z, symmetry, and agreement across methods', () => {
  // Points on both sides of each change of method (|z| = 4, |z| = 40, the 0.6 slope).
  const points = [[1, 2], [3, 3], [2.9, 2.6], [4, 1], [10, 5.9], [10, 6.1], [-6, 7], [5, 30], [1, 39.9], [1, 40.1], [30, 26], [-20, 40], [0.35, 980]];
  for (const [x, y] of points) {
    const h = 1e-5;
    const a = E.ei(x + h, y), b = E.ei(x - h, y);
    const d = x * x + y * y, m = Math.exp(x);
    const want = [m * (Math.cos(y) * x + Math.sin(y) * y) / d, m * (Math.sin(y) * x - Math.cos(y) * y) / d];
    const scale = Math.hypot(...want) + 1e-3;
    near((a[0] - b[0]) / (2 * h), want[0], 1e-5 * scale, `d/dz Ei at ${x}+${y}i (re)`);
    near((a[1] - b[1]) / (2 * h), want[1], 1e-5 * scale, `d/dz Ei at ${x}+${y}i (im)`);
    const c = E.ei(x, -y), z = E.ei(x, y);
    near(c[0], z[0], 1e-12 * Math.hypot(...z), `conjugate at ${x}+${y}i`);
  }
  // Each method against an independent value: Ei(a) for real a = 1, plus the
  // integral of e^w / w dw along the path a -> a + iy -> x + iy, which stays
  // clear of the branch cut along the negative real axis.
  const path = (x, y) => {
    const n = 20000;
    const segment = (from, to) => { // Simpson's rule on a straight segment
      const dr = (to[0] - from[0]) / n, di = (to[1] - from[1]) / n;
      let sr = 0, si = 0;
      for (let i = 0; i <= n; i++) {
        const wr = from[0] + i * dr, wi = from[1] + i * di;
        const m = Math.exp(wr), d = wr * wr + wi * wi;
        const fr = m * (Math.cos(wi) * wr + Math.sin(wi) * wi) / d, fi = m * (Math.sin(wi) * wr - Math.cos(wi) * wi) / d;
        const c = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
        sr += c * (fr * dr - fi * di); si += c * (fr * di + fi * dr);
      }
      return [sr / 3, si / 3];
    };
    const one = segment([1, 0], [1, y]), two = segment([1, y], [x, y]);
    return [P.ei(1) + one[0] + two[0], one[1] + two[1]];
  };
  for (const [x, y] of [[-6, 7], [5, 30], [-10, 25], [1, 41], [3, 45], [0.35, 300], [12, 3]]) {
    const want = path(x, y), got = E.ei(x, y);
    near(got[0], want[0], 1e-9 * Math.hypot(...want), `Ei(${x}+${y}i) re`);
    near(got[1], want[1], 1e-9 * Math.hypot(...want), `Ei(${x}+${y}i) im`);
  }
});

test('the explicit formula reproduces J(x) and pi(x) with 1000 pairs of zeros', () => {
  const pr = P.createPrimes(2000);
  let worstPi = 0, worstJ = 0, worstSmall = 0;
  for (let x = 2.5; x <= 1000; x += 1) {
    const pi = E.explicitPi(x, ZEROS);
    worstPi = Math.max(worstPi, Math.abs(pi - pr.pi(x)));
    if (x < 150) worstSmall = Math.max(worstSmall, Math.abs(pi - pr.pi(x)));
    assert.equal(Math.round(pi), pr.pi(x), `pi(${x}) rounds correctly`);
    if (x % 10 === 0.5) worstJ = Math.max(worstJ, Math.abs(E.explicitJ(x, ZEROS) - pr.J(x)));
  }
  // The truncated sum smooths each jump over a width of about x / gamma_1000, so
  // the error at a half-integer grows with x: under 0.1 up to 150, under 0.5 to 1000.
  assert.ok(worstPi < 0.5, `largest error in pi at half-integers up to 1000: ${worstPi}`);
  assert.ok(worstSmall < 0.1, `largest error in pi at half-integers up to 150: ${worstSmall}`);
  assert.ok(worstJ < 0.5, `largest error in J at x = 10.5, 20.5, ... 990.5: ${worstJ}`);
});

test('at a prime the formula gives the midpoint of the jump', () => {
  near(E.explicitPi(97, ZEROS), 24.5, 0.05, 'pi(97)');
  near(E.explicitPi(101, ZEROS), 25.5, 0.05, 'pi(101)');
});

test('step 15: a pair of zeros adds its wave at x^(1/n), weighted mu(n)/n, for each n', () => {
  const mu = { 1: 1, 2: -1, 3: -1, 5: -1, 6: 1 }, g = ZEROS[0];
  let whole = 0, rest = 0;
  for (let x = 10.5; x < 100; x += 0.5) {
    const L = Math.log(x), adds = E.explicitPi(x, ZEROS, 1) - E.explicitPi(x, ZEROS, 0);
    let sum = 0;
    for (const n of [1, 2, 3, 5, 6]) if (x >= 2 ** n) sum += mu[n] / n * E.pairJ(g, L / n);
    near(adds, sum, 1e-9, `x = ${x}`);
    whole += adds ** 2; rest += (adds - E.pairJ(g, L)) ** 2;
  }
  near(Math.sqrt(rest / whole), 0.5, 0.05, 'the slower waves are about half the size of the whole');
});

test('step 15: a step takes a width of about 2.8 x / gamma to climb from 10% to 90%', () => {
  // A jump built from waves up to frequency gamma is 1/2 + Si(gamma u) / pi, which gives 2.80. Walk out from the middle of the step.
  for (const [p, below, K] of [[29, 9, 100], [97, 24, 100], [97, 24, 1000], [541, 99, 1000]]) {
    const w = p / ZEROS[K - 1], f = (x) => E.explicitPi(x, ZEROS, K) - below;
    let lo = p, hi = p;
    while (f(lo) > 0.1) lo -= w / 50;
    while (f(hi) < 0.9) hi += w / 50;
    near((hi - lo) / w, 2.8, 0.2, `step at ${p} with ${K} pairs`);
  }
});

test('more zeros, closer: error at x = 100.5 falls as zeros are added', () => {
  const err = (k) => Math.abs(E.explicitPi(100.5, ZEROS, k) - 25);
  assert.ok(err(1000) < err(100) && err(100) < err(10), `${err(10)}, ${err(100)}, ${err(1000)}`);
});

test('the sampled series matches the direct formula', () => {
  const xs = [3.3, 17.9, 64.2, 99.1];
  for (const kind of ['J', 'pi']) {
    const s = E.createSeries(xs, ZEROS, kind);
    const f = kind === 'J' ? E.explicitJ : E.explicitPi;
    for (const k of [0, 1, 37, 400]) {
      const got = s.sum(k);
      xs.forEach((x, i) => near(got[i], f(x, ZEROS, k), 1e-4, `${kind} with ${k} pairs at ${x}`));
    }
  }
});

test('step 13: Li(x^rho) is the integral of t^(rho-1) / log t from 0 to x, the spikes at t = 1 cancelling', () => {
  // With t = e^u it is the integral of e^(rho u) / u. Pair u with -u near 0, where the spikes are.
  for (const x of [2, 10, 100]) for (const g of [0, 14.134725, 21.02204]) {
    const L = Math.log(x), n = 40000, b = g ? 0.5 : 1;
    const f = (u) => [Math.exp(b * u) * Math.cos(g * u) / u, Math.exp(b * u) * Math.sin(g * u) / u];
    let re = 0, im = 0;
    for (let k = 0; k < n; k++) {
      const u = L * (k + 0.5) / n, p = f(u), q = f(-u);
      re += (p[0] + q[0]) * L / n; im += (p[1] + q[1]) * L / n;
      const v = -L - 80 * (k + 0.5) / n, r = f(v);
      re += r[0] * 80 / n; im += r[1] * 80 / n;
    }
    const want = g ? E.ei(b * L, g * L) : [P.li(x), 0];
    assert.ok(Math.hypot(re - want[0], im - want[1]) < 1e-4, `x = ${x}, gamma = ${g}: ${re}, ${im} against ${want}`);
  }
});

test('step 11: log zeta(s) is a sum of a pole term, one term per zero, a constant, a Gamma term and a power of pi', () => {
  const Zt = require('../src/zeta.js');
  const T = ZEROS.at(-1), tail = (Math.log(T / (2 * Math.PI)) + 1) / (2 * Math.PI * T); // the sum of 1/gamma^2 beyond the table
  for (const s of [1.5, 2, 3, 5]) {
    // For real s the pair 1/2 ± i gamma gives log(1 + (s^2 - s)/|rho|^2).
    const zeros = ZEROS.reduce((u, g) => u + Math.log(1 + (s * s - s) / (0.25 + g * g)), 0) + (s * s - s) * tail;
    const sum = -Math.log(s - 1) + zeros - Math.log(2) - Zt.logGamma([s / 2 + 1, 0])[0] + s / 2 * Math.log(Math.PI);
    near(sum, Math.log(Zt.zeta([s, 0])[0]), 1e-4, `s = ${s}`);
  }
});

test('step 13: after integrating by parts, each piece of log zeta(s) settles on its own term of the formula', () => {
  const Zt = require('../src/zeta.js'), x = 10, L = Math.log(x), a = 1.25, T = 200, n = 12000, e = 1e-3;
  const over = (p, s) => { const d = s[0] ** 2 + s[1] ** 2; return [(p[0] * s[0] + p[1] * s[1]) / d, (p[1] * s[0] - p[0] * s[1]) / d]; };
  const line = (piece) => {
    let u = 0;
    for (let j = 0; j < n; j++) {
      const t = T * (j + 0.5) / n, p = over(piece([a + e, t]), [a + e, t]), q = over(piece([a - e, t]), [a - e, t]);
      u += (p[0] - q[0]) / (2 * e) * Math.cos(t * L) - (p[1] - q[1]) / (2 * e) * Math.sin(t * L);
    }
    return -u * T / n * x ** a / (Math.PI * L);
  };
  near(line((s) => [-Math.log(Math.hypot(s[0] - 1, s[1])), -Math.atan2(s[1], s[0] - 1)]), P.li(x), 2e-3, 'the pole');
  near(line(() => [-Math.LN2, 0]), -Math.LN2, 2e-3, '-log 2');
  near(line((s) => Zt.logGamma([s[0] / 2 + 1, s[1] / 2]).map((v) => -v)), P.tail(x), 3e-3, 'the trivial zeros');
  near(line((s) => s.map((v) => v * Math.log(Math.PI) / 2)), 0, 1e-6, 'the power of pi');
  // Without it, the piece with pi keeps swinging: the total up to T is x^a sin(T log x) log(pi) / (2 pi log x).
  near(x ** a * Math.log(Math.PI) / (2 * Math.PI * L), 1.41, 0.005, 'the size of the swing');
});

test('step 13: the slope of each zero\'s term, and the trivial zeros adding up to the small integral', () => {
  const x = 10, L = Math.log(x), d = 1e-4;
  // A pair 1/2 ± i gamma: the slope of Li(x^rho) is x^(rho - 1) / log x.
  const g = ZEROS[0], li = (v) => E.ei(Math.log(v) / 2, g * Math.log(v))[0];
  near((li(x + d) - li(x - d)) / (2 * d), Math.pow(x, -0.5) * Math.cos(g * L) / L, 1e-6, 'slope at a zero');
  let sum = 0;
  for (let n = 1; n < 40; n++) sum += Math.pow(x, -2 * n - 1) / L;
  near(sum, 1 / (x * (x * x - 1) * L), 1e-15, 'the trivial zeros at -2, -4, -6, ...');
});

test('contour journey: the piece -log(s - 1) gives Li(x), up the line and along the cut', () => {
  for (const x of [2, 10]) {
    const L = Math.log(x), li = E.ei(L, 0)[0];
    // Along the cut: x^sigma / sigma from -infinity to 1, the two sides of 0 cancelling.
    let cut = 0;
    const d = 1e-4;
    for (let v = d / 2; v < 1; v += d) cut += (Math.exp(v * L) - Math.exp(-v * L)) / v * d;
    for (let v = 1 + d / 2; v < 1 + 40 / L; v += d) cut -= Math.exp(-v * L) / v * d;
    near(cut, li, 1e-5, `along the cut, x = ${x}`);
    // Up the line Re s = 2, after integrating by parts so that the sum settles quickly.
    let line = 0;
    const h = 2e-3;
    for (let t = h / 2; t < 2000; t += h) {
      const p = 4 + t * t, q = 1 + t * t, a = [2 / p, -t / p], b = [1 / q, -t / q], l = [Math.log(q) / 2, Math.atan2(t, 1)];
      const A = [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], S = [a[0] * a[0] - a[1] * a[1], 2 * a[0] * a[1]];
      const g = [A[0] - l[0] * S[0] + l[1] * S[1], A[1] - l[0] * S[1] - l[1] * S[0]];
      line += (g[0] * Math.cos(t * L) - g[1] * Math.sin(t * L)) * h;
    }
    near(line * x * x / (Math.PI * L), li, 1e-3, `up the line, x = ${x}`);
  }
});

test('contour journey: the trivial zeros, each -Li(x^(-2n)), add up to the small integral', () => {
  for (const x of [2, 10]) {
    const L = Math.log(x), h = 1e-4;
    let zeros = 0, integral = 0;
    for (let n = 1; n < 200; n++) zeros -= E.ei(-2 * n * L, 0)[0];
    for (let v = L + h / 2; v < 40; v += h) integral += h / ((Math.exp(2 * v) - 1) * v); // t = e^v
    near(zeros, integral, 1e-7, `x = ${x}`);
  }
});

test('contour journey: bending the line round the cut leaves the integral at Li(x)', () => {
  const S = require('../src/side.js');
  for (const bend of [0, 0.02, 0.25, 0.5, 0.75, 1]) near(S.bentLine(10, bend), E.ei(Math.log(10), 0)[0], 2e-5, `bend ${bend}`);
  for (const bend of [0, 0.5, 1]) near(S.bentLine(3, bend), E.ei(Math.log(3), 0)[0], 1e-4, `x = 3, bend ${bend}`);
});

test('contour journey: the cut-off line is the bent path plus the arcs, whose share dies away', () => {
  const S = require('../src/side.js');
  for (const R of [3, 30, 1000, 10000]) {
    const line = S.bentPieces(10, 0, 0.5, R);
    near(line.arcs, 0, 1e-12, 'no arcs before bending');
    for (const bend of [0.1, 0.5, 1]) { const p = S.bentPieces(10, bend, 0.5, R); near(p.path + p.arcs, line.path, 2e-5, `R ${R}, bend ${bend}`); }
  }
  assert.ok(Math.abs(S.bentPieces(10, 1, 0.5, 10000).arcs) < 0.01);
});

test('steps 12 and 13: the sum of x^s / s along the cut from 1 is Li(x), and along the cut from a zero it is Li(x^rho) less pi i', () => {
  const along = (b, g, x, h, far = 20) => { // midpoints of steps of h, running left from b + ig
    const L = Math.log(x);
    let re = 0, im = 0;
    for (let v = h / 2; v < far; v += h) {
      const a = b - v, m = h * Math.exp(a * L) / (a * a + g * g), c = Math.cos(g * L), d = Math.sin(g * L);
      re += m * (c * a + d * g); im += m * (d * a - c * g);
    }
    return [re, im];
  };
  near(along(1, 0, 10, 0.2)[0], 6.144, 5e-4, 'steps of 0.2');
  near(along(1, 0, 10, 0.02)[0], 6.1654, 5e-5, 'steps of 0.02');
  const g = 14.134725142, [re, im] = along(0.5, g, 10, 1e-3), [er, ei] = E.ei(0.5 * Math.log(10), g * Math.log(10));
  near(re, er, 1e-5, 'real part');
  near(im, ei - Math.PI, 1e-5, 'imaginary part');
  near(re, 0.088, 5e-4, 'as printed'); near(im, -0.041, 5e-4, 'as printed'); near(ei, 3.101, 5e-4, 'as printed');
});
