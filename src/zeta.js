// The Riemann zeta function in the complex plane.
//
// Complex numbers are pairs [re, im]. Everything here is plain double-precision
// arithmetic: no tables, no libraries.
//
//   zeta(s)       Euler–Maclaurin summation for Re s >= 0; the functional
//                 equation zeta(s) = chi(s) zeta(1 - s) to the left of that.
//   theta(t)      the Riemann–Siegel theta function, from log Gamma.
//   Z(t)          Hardy's function e^{i theta(t)} zeta(1/2 + it). It is real for
//                 real t, so a zero of zeta on the critical line is a sign change.
//   logGamma(z)   Stirling's series after shifting z to the right.
//
// Accuracy: about 1e-10 relative for |Im s| up to a few thousand with the
// default settings; the plane picture asks for less and runs faster.
(function (root) {
  'use strict';

  const TAU = 2 * Math.PI;

  // --- complex arithmetic -------------------------------------------------
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const scale = (a, k) => [a[0] * k, a[1] * k];
  function div(a, b) {
    // Smith's method, to avoid overflow in |b|^2.
    if (Math.abs(b[0]) >= Math.abs(b[1])) {
      const r = b[1] / b[0], d = b[0] + b[1] * r;
      return [(a[0] + a[1] * r) / d, (a[1] - a[0] * r) / d];
    }
    const r = b[0] / b[1], d = b[0] * r + b[1];
    return [(a[0] * r + a[1]) / d, (a[1] * r - a[0]) / d];
  }
  const abs = (a) => Math.hypot(a[0], a[1]);
  const arg = (a) => Math.atan2(a[1], a[0]);
  const exp = (a) => { const m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; };
  const log = (a) => [Math.log(abs(a)), arg(a)];
  const conj = (a) => [a[0], -a[1]];

  // --- Bernoulli numbers B_2 .. B_30 --------------------------------------
  const BERNOULLI = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730, 7 / 6, -3617 / 510,
    43867 / 798, -174611 / 330, 854513 / 138, -236364091 / 2730, 8553103 / 6,
    -23749461029 / 870, 8615841276005 / 14322];
  // B_{2k} / (2k)!, used by Euler–Maclaurin.
  const EM_COEF = BERNOULLI.map((b, i) => {
    let f = 1;
    for (let j = 2; j <= 2 * (i + 1); j++) f *= j;
    return b / f;
  });
  // B_{2k} / (2k (2k - 1)), used by Stirling's series.
  const STIRLING = BERNOULLI.slice(0, 10).map((b, i) => b / ((2 * i + 2) * (2 * i + 1)));

  // log Gamma(z), on the principal branch (continuous off the negative real
  // axis), so that its imaginary part gives theta(t) without jumps.
  function logGamma(z) {
    let [x, y] = z;
    let shiftRe = 0, shiftIm = 0; // sum of log(z + k) for the shift
    while (x < 10) {
      shiftRe += 0.5 * Math.log(x * x + y * y);
      shiftIm += Math.atan2(y, x);
      x += 1;
    }
    const w = [x, y];
    const lw = log(w);
    // (w - 1/2) log w - w + log(2 pi) / 2 + sum B_2k / (2k(2k-1) w^{2k-1})
    let r = sub(mul([x - 0.5, y], lw), w);
    r[0] += 0.5 * Math.log(TAU);
    const inv = div([1, 0], w), inv2 = mul(inv, inv);
    let p = inv;
    for (const c of STIRLING) {
      r = add(r, scale(p, c));
      p = mul(p, inv2);
    }
    return [r[0] - shiftRe, r[1] - shiftIm];
  }

  // log sin(pi z), computed without overflow for large |Im z|. Its imaginary
  // part is only defined up to multiples of 2 pi, which is fine once it is
  // exponentiated.
  function logSinPi(z) {
    if (z[1] < 0) return conj(logSinPi(conj(z)));
    // sin w = (i/2) e^{-iw} (1 - e^{2iw}), and |e^{2iw}| <= 1 when Im w >= 0.
    const w = scale(z, Math.PI);
    const e2 = exp([-2 * w[1], 2 * w[0]]);
    const l = log([1 - e2[0], -e2[1]]);
    return [w[1] + l[0] - Math.LN2, -w[0] + l[1] + Math.PI / 2];
  }

  // Euler–Maclaurin: sum_{n<N} n^-s + N^{1-s}/(s-1) + N^-s/2 + sum_k B_2k/(2k)! s(s+1)..(s+2k-2) N^{-s-2k+1}.
  // N is chosen so that |s + 2P| / (2 pi N) <= ratio; the error then falls off
  // like ratio^{2P}.
  function zetaEM(s, ratio = 0.33, P = 12) {
    const [sr, si] = s;
    const size = Math.hypot(sr + 2 * P, si);
    const N = Math.max(4, Math.ceil(size / (TAU * ratio)));
    let re = 0, im = 0;
    for (let n = 1; n < N; n++) {
      const l = Math.log(n), m = Math.exp(-sr * l), a = -si * l;
      re += m * Math.cos(a);
      im += m * Math.sin(a);
    }
    const lN = Math.log(N), mN = Math.exp(-sr * lN), aN = -si * lN;
    const Ns = [mN * Math.cos(aN), mN * Math.sin(aN)]; // N^-s
    let total = [re + Ns[0] / 2, im + Ns[1] / 2];
    total = add(total, div(scale(Ns, N), [sr - 1, si]));
    let prod = s; // s (s+1) ... (s+2k-2)
    let Np = scale(Ns, 1 / N); // N^{-s-2k+1}
    const invN2 = 1 / (N * N);
    for (let k = 0; k < P; k++) {
      total = add(total, scale(mul(prod, Np), EM_COEF[k]));
      prod = mul(mul(prod, [sr + 2 * k + 1, si]), [sr + 2 * k + 2, si]);
      Np = scale(Np, invN2);
    }
    return total;
  }

  // log chi(s), where zeta(s) = chi(s) zeta(1-s):
  // chi(s) = 2^s pi^{s-1} sin(pi s / 2) Gamma(1 - s).
  function logChi(s) {
    let r = scale(s, Math.LN2);
    r = add(r, scale([s[0] - 1, s[1]], Math.log(Math.PI)));
    r = add(r, logSinPi(scale(s, 0.5)));
    return add(r, logGamma([1 - s[0], -s[1]]));
  }

  // zeta(s) for any complex s other than 1. opts.ratio and opts.terms trade
  // accuracy for speed (see zetaEM).
  function zeta(s, opts) {
    const ratio = opts && opts.ratio, P = opts && opts.terms;
    if (s[0] >= 0) return zetaEM(s, ratio, P);
    const reflected = zetaEM([1 - s[0], -s[1]], ratio, P);
    return mul(exp(logChi(s)), reflected);
  }

  // Riemann–Siegel theta: theta(t) = arg Gamma(1/4 + it/2) - (t/2) log pi,
  // the continuous branch with theta(0) = 0.
  const theta = (t) => logGamma([0.25, t / 2])[1] - (t / 2) * Math.log(Math.PI);

  // Hardy's Z(t) = e^{i theta(t)} zeta(1/2 + it), real for real t.
  function Z(t) {
    const th = theta(t);
    const z = zetaEM([0.5, t]);
    return Math.cos(th) * z[0] - Math.sin(th) * z[1];
  }

  // Riemann–von Mangoldt: the smooth part of the number of zeros with
  // 0 < Im rho <= T, N(T) = theta(T)/pi + 1 + S(T), where S(T) is small.
  const zeroCountSmooth = (T) => theta(T) / Math.PI + 1;

  const api = {
    add, sub, mul, div, scale, abs, arg, exp, log, conj,
    logGamma, logSinPi, logChi, zeta, zetaEM, theta, Z, zeroCountSmooth,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Zeta = api;
})(globalThis);
