// Riemann's explicit formula, and the same formula for pi(x).
//
//   J(x) = Li(x) - sum_rho Li(x^rho) - log 2 + integral_x^inf dt / (t (t^2 - 1) log t)
//   pi(x) = sum_n mu(n)/n J(x^{1/n})
//
// Li(x^rho) has to be read as Ei(rho log x), not as Li of the complex number
// x^rho: that is the branch that makes the formula true. Zeros come in pairs
// rho = 1/2 +- i gamma, and each pair contributes
//   -(Ei(rho log x) + Ei(conj(rho) log x)) = -2 Re Ei(rho log x).
// The sum over zeros converges only conditionally, so it is taken pair by
// pair in order of increasing gamma, as von Mangoldt did.
(function (root) {
  'use strict';

  const P = typeof module !== 'undefined' ? require('./primes.js') : root.Primes;
  const { mobius, li, tail, EULER_GAMMA } = P;

  // Ei(z) for complex z with Im z != 0 (on the principal branch, so that
  // Ei(z) = gamma + log z + sum z^k / (k k!)).
  function ei(zr, zi) {
    const r = Math.hypot(zr, zi);
    const sign = zi > 0 ? 1 : zi < 0 ? -1 : 0;
    if (r > 40) {
      // e^z / z * sum k! / z^k, plus i pi sign(Im z), stopped once the terms
      // are below 1e-15 or start to grow.
      const [qr, qi] = expOverZ(zr, zi);
      const [sr, si] = asymptoticSum(zr, zi);
      return [qr * sr - qi * si, qr * si + qi * sr + Math.PI * sign];
    }
    if (r <= 4 || (zr > 0 && Math.abs(zi) < 0.6 * zr)) {
      // gamma + log z + sum z^k / (k k!)
      let sr = 0, si = 0, tr = 1, ti = 0;
      for (let k = 1; k < 400; k++) {
        const nr = (tr * zr - ti * zi) / k, ni = (tr * zi + ti * zr) / k;
        tr = nr; ti = ni;
        sr += tr / k; si += ti / k;
        if (Math.hypot(tr, ti) / k < 1e-17 * Math.max(1, Math.hypot(sr, si))) break;
      }
      return [EULER_GAMMA + Math.log(r) + sr, Math.atan2(zi, zr) + si];
    }
    // Ei(z) = -E1(-z) + i pi sign(Im z), with E1(w) = e^-w / (w + 1 - 1/(w + 3 - 4/(w + 5 - ...))).
    const wr = -zr, wi = -zi;
    const tiny = 1e-300;
    let br = wr + 1, bi = wi;
    let cr = 1 / tiny, ci = 0;
    let [dr, di] = inv(br, bi);
    let hr = dr, hi = di;
    for (let i = 1; i < 1000; i++) {
      const a = -i * i;
      br += 2;
      [dr, di] = inv(a * dr + br, a * di + bi);
      [cr, ci] = (() => { const [qr, qi] = inv(cr, ci); return [br + a * qr, bi + a * qi]; })();
      const deltaR = cr * dr - ci * di, deltaI = cr * di + ci * dr;
      const nhr = hr * deltaR - hi * deltaI;
      hi = hr * deltaI + hi * deltaR;
      hr = nhr;
      if (Math.hypot(deltaR - 1, deltaI) < 1e-16) break;
    }
    const m = Math.exp(-wr), er = m * Math.cos(-wi), eim = m * Math.sin(-wi);
    const e1r = hr * er - hi * eim, e1i = hr * eim + hi * er;
    return [-e1r, -e1i + Math.PI * sign];
  }
  // e^z / z
  function expOverZ(zr, zi) {
    const d = zr * zr + zi * zi, m = Math.exp(zr) / d, c = Math.cos(zi), sn = Math.sin(zi);
    return [m * (c * zr + sn * zi), m * (sn * zr - c * zi)];
  }
  // sum_k k! / z^k, for |z| > 40.
  function asymptoticSum(zr, zi) {
    const d = zr * zr + zi * zi, ir = zr / d, ii = -zi / d;
    let sr = 1, si = 0, tr = 1, ti = 0, size = 1;
    for (let k = 1; k * k < d; k++) {
      const nr = (tr * ir - ti * ii) * k, ni = (tr * ii + ti * ir) * k;
      const nsize = nr * nr + ni * ni;
      if (nsize > size) break;
      tr = nr; ti = ni; size = nsize;
      sr += tr; si += ti;
      if (size < 1e-30) break;
    }
    return [sr, si];
  }
  function inv(a, b) {
    const d = a * a + b * b;
    return [a / d, -b / d];
  }

  // The contribution of the pair of zeros 1/2 +- i gamma to J(x), where L = log x:
  // -2 Re Ei((1/2 + i gamma) L).
  function pairJ(gamma, L) {
    const zr = 0.5 * L, zi = gamma * L;
    if (zi > 40) {
      const [qr, qi] = expOverZ(zr, zi);
      const [sr, si] = asymptoticSum(zr, zi);
      return -2 * (qr * sr - qi * si);
    }
    return -2 * ei(zr, zi)[0];
  }

  // J(x) without the zeros: Li(x) - log 2 + the tail integral.
  const smoothJ = (x) => li(x) - Math.LN2 + tail(x);

  // The explicit formula for J(x), with the first count pairs of zeros.
  function explicitJ(x, zeros, count = zeros.length) {
    const L = Math.log(x);
    let sum = smoothJ(x);
    for (let k = 0; k < count; k++) sum += pairJ(zeros[k], L);
    return sum;
  }

  // The terms of pi(x) = sum_n mu(n)/n J(x^{1/n}) that are not zero. J(y) = 0
  // exactly for y < 2, so only n up to log2(x) count.
  function mobiusTerms(x) {
    const terms = [];
    for (let n = 1; Math.pow(x, 1 / n) >= 2; n++) {
      const mu = mobius(n);
      if (mu) terms.push({ n, coef: mu / n, y: Math.pow(x, 1 / n) });
    }
    return terms;
  }

  // The explicit formula for pi(x), with the first count pairs of zeros.
  function explicitPi(x, zeros, count = zeros.length) {
    let sum = 0;
    for (const t of mobiusTerms(x)) sum += t.coef * explicitJ(t.y, zeros, count);
    return sum;
  }

  // The same, sampled at the points xs and built up one pair of zeros at a
  // time, so that a slider can move through the number of zeros quickly.
  // kind is 'J' or 'pi'. smooth[i] is the value with no zeros; sum(count)
  // gives the values with count pairs; wave(k) the contribution of pair k.
  function createSeries(xs, zeros, kind) {
    const n = xs.length;
    const parts = []; // for each x, coef and log y of each term, one after the other
    const smooth = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const terms = kind === 'pi' ? mobiusTerms(xs[i]) : (xs[i] >= 2 ? [{ coef: 1, y: xs[i] }] : []);
      parts.push(terms.flatMap((t) => [t.coef, Math.log(t.y)]));
      for (const t of terms) smooth[i] += t.coef * smoothJ(t.y);
    }
    const waves = [];
    const sums = [smooth];
    function wave(k) {
      if (!waves[k]) {
        const g = zeros[k], w = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          let s = 0;
          const part = parts[i];
          for (let j = 0; j < part.length; j += 2) s += part[j] * pairJ(g, part[j + 1]);
          w[i] = s;
        }
        waves[k] = w;
      }
      return waves[k];
    }
    // Values with count pairs of zeros; computes any that are missing.
    function sum(count) {
      count = Math.min(count, zeros.length);
      while (sums.length <= count) {
        const k = sums.length - 1, prev = sums[k], w = wave(k), next = new Float32Array(n);
        for (let i = 0; i < n; i++) next[i] = prev[i] + w[i];
        sums.push(next);
      }
      return sums[count];
    }
    // Work ahead for up to ms milliseconds; returns true while more remains.
    function precompute(ms) {
      const end = Date.now() + ms;
      while (sums.length <= zeros.length && Date.now() < end) sum(sums.length);
      return sums.length <= zeros.length;
    }
    const ready = () => sums.length - 1;
    return { xs, kind, smooth, wave, sum, precompute, ready };
  }

  const api = { ei, pairJ, smoothJ, explicitJ, explicitPi, mobiusTerms, createSeries };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Explicit = api;
})(globalThis);
