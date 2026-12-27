// Counting primes, and the real functions in Riemann's formula.
//
//   createPrimes(limit)   a sieve, with pi(x), Riemann's J(x), the prime powers
//                         and the Moebius function mu(n) up to limit
//   ei(u), e1(u)          exponential integrals of a real argument
//   li(x)                 the logarithmic integral, li(x) = Ei(log x), taken as a
//                         principal value through the singularity at x = 1
//   tail(x)               the last term of the explicit formula,
//                         integral from x to infinity of dt / (t (t^2 - 1) log t)
(function (root) {
  'use strict';

  const EULER_GAMMA = 0.5772156649015329;

  function createPrimes(limit) {
    limit = Math.max(2, Math.floor(limit));
    const composite = new Uint8Array(limit + 1);
    const primes = [];
    for (let n = 2; n <= limit; n++) {
      if (composite[n]) continue;
      primes.push(n);
      for (let m = n * n; m <= limit; m += n) composite[m] = 1;
    }
    // Prime powers p^k <= limit with weight 1/k, sorted: the jumps of J(x).
    const powers = [];
    for (const p of primes) {
      for (let q = p, k = 1; q <= limit; q *= p, k++) powers.push({ x: q, p, k, weight: 1 / k });
    }
    powers.sort((a, b) => a.x - b.x);
    const jumpX = powers.map((q) => q.x);
    const jumpTotal = []; // J just after each jump
    powers.reduce((sum, q, i) => (jumpTotal[i] = sum + q.weight), 0);

    // Number of entries of the sorted array a that are <= x.
    function countUpTo(a, x) {
      let lo = 0, hi = a.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (a[mid] <= x) lo = mid + 1; else hi = mid;
      }
      return lo;
    }
    const check = (x) => {
      if (x > limit) throw new RangeError(`x = ${x} is past the sieve limit ${limit}`);
    };

    // pi(x): the number of primes <= x. With midpoint true, at a prime it is
    // the average of the values either side, as in Riemann's formula.
    function pi(x, midpoint = false) {
      check(x);
      const n = countUpTo(primes, x);
      return midpoint && n > 0 && primes[n - 1] === x ? n - 0.5 : n;
    }

    // Riemann's J(x) (his f(x)): every prime power p^k <= x counts 1/k.
    function J(x, midpoint = false) {
      check(x);
      const i = countUpTo(jumpX, x);
      if (i === 0) return 0;
      const value = jumpTotal[i - 1];
      return midpoint && jumpX[i - 1] === x ? value - powers[i - 1].weight / 2 : value;
    }

    return { limit, primes, powers, pi, J };
  }

  // Moebius mu(n): 0 if n has a square factor, else (-1)^(number of prime factors).
  function mobius(n) {
    let result = 1;
    for (let p = 2; p * p <= n; p++) {
      if (n % p) continue;
      n /= p;
      if (n % p === 0) return 0;
      result = -result;
    }
    return n > 1 ? -result : result;
  }

  // E1(u) for u > 0: series for small u, continued fraction (modified Lentz) beyond.
  function e1(u) {
    if (!(u > 0)) throw new RangeError('e1 needs u > 0');
    if (u <= 1) {
      let sum = 0, term = 1;
      for (let k = 1; k < 60; k++) {
        term *= -u / k;
        sum -= term / k;
        if (Math.abs(term) < 1e-18) break;
      }
      return -EULER_GAMMA - Math.log(u) + sum;
    }
    // E1(u) = e^-u / (u + 1 - 1/(u + 3 - 4/(u + 5 - ...)))
    const tiny = 1e-300;
    let b = u + 1, c = 1 / tiny, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) {
      const a = -i * i;
      b += 2;
      d = 1 / (a * d + b);
      c = b + a / c;
      const delta = c * d;
      h *= delta;
      if (Math.abs(delta - 1) < 1e-16) break;
    }
    return h * Math.exp(-u);
  }

  // Ei(u), u real and nonzero: the principal value of the integral of e^t / t up to u.
  function ei(u) {
    if (u === 0) return -Infinity;
    if (u < -1) return -e1(-u);
    if (u <= 40) {
      let sum = 0, term = 1;
      for (let k = 1; k < 200; k++) {
        term *= u / k;
        sum += term / k;
        if (Math.abs(term / k) < 1e-17 * Math.abs(sum)) break;
      }
      return EULER_GAMMA + Math.log(Math.abs(u)) + sum;
    }
    // Asymptotic series e^u / u * sum k! / u^k, stopped at its smallest term.
    let sum = 1, term = 1;
    for (let k = 1; k < u; k++) {
      const next = term * k / u;
      if (next > term) break;
      term = next;
      sum += term;
      if (term < 1e-17) break;
    }
    return Math.exp(u) / u * sum;
  }

  const li = (x) => ei(Math.log(x));

  // integral_x^inf dt / (t (t^2 - 1) log t). With t = e^v the integrand is
  // 1 / ((e^{2v} - 1) v) = sum_k e^{-2kv} / v, so the integral is sum_k E1(2k log x).
  function tail(x) {
    if (!(x > 1)) throw new RangeError('tail needs x > 1');
    const L = Math.log(x);
    let sum = 0;
    for (let k = 1; k < 100000; k++) {
      const term = e1(2 * k * L);
      sum += term;
      if (term < 1e-17 * sum) break;
    }
    return sum;
  }

  const api = { EULER_GAMMA, createPrimes, mobius, e1, ei, li, tail };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Primes = api;
})(globalThis);
