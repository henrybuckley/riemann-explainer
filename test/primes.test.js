'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../src/primes.js');

const near = (actual, expected, tol, label) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${label}: ${actual} vs ${expected} (tolerance ${tol})`);

// Simpson's rule, for independent checks.
function simpson(f, a, b, n = 20000) {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return s * h / 3;
}

test('prime counts', () => {
  const pr = P.createPrimes(100000);
  near(pr.pi(10), 4, 0, 'pi(10)');
  near(pr.pi(100), 25, 0, 'pi(100)');
  near(pr.pi(1000), 168, 0, 'pi(1000)');
  near(pr.pi(100000), 9592, 0, 'pi(10^5)');
  near(pr.pi(97, true), 24.5, 0, 'pi at a prime, midpoint');
  near(pr.pi(1.5), 0, 0, 'pi(1.5)');
});

test("Riemann's J(x) counts prime powers p^k with weight 1/k", () => {
  const pr = P.createPrimes(1000);
  // J(100) = pi(100) + pi(10)/2 + pi(4.64)/3 + pi(3.16)/4 + pi(2.51)/5 + pi(2.15)/6
  near(pr.J(100), 25 + 4 / 2 + 2 / 3 + 2 / 4 + 1 / 5 + 1 / 6, 1e-12, 'J(100)');
  near(pr.J(8), 4 + 1 / 2 + 1 / 3, 1e-12, 'J(8): 2, 3, 5, 7, 4, 8');
  near(pr.J(8, true), 4 + 1 / 2 + 1 / 6, 1e-12, 'J at a prime power, midpoint');
  // Moebius inversion recovers pi exactly.
  for (const x of [10, 100, 523.7, 1000]) {
    let s = 0;
    for (let n = 1; Math.pow(x, 1 / n) >= 2; n++) s += P.mobius(n) / n * pr.J(Math.pow(x, 1 / n));
    near(s, pr.pi(x), 1e-12, `sum mu(n)/n J(x^(1/n)) at ${x}`);
  }
});

test('Moebius function', () => {
  const expected = [1, -1, -1, 0, -1, 1, -1, 0, 0, 1, -1, 0, -1, 1, 1, 0, -1, 0, -1, 0];
  expected.forEach((mu, i) => assert.equal(P.mobius(i + 1), mu, `mu(${i + 1})`));
  assert.equal(P.mobius(30), -1);
  assert.equal(P.mobius(210), 1);
});

test('exponential integrals', () => {
  near(P.ei(1), 1.8951178163559368, 1e-14, 'Ei(1)');
  near(P.e1(1), 0.21938393439552029, 1e-15, 'E1(1)');
  near(P.ei(-2), -P.e1(2), 1e-16, 'Ei(-x) = -E1(x)');
  // Continuity where the methods change over.
  // Ei changes method at 40: across it, the slope must be e^40 / 40.
  const h = 1e-6;
  near(P.ei(40 + h) - P.ei(40 - h), 2 * h * Math.exp(40) / 40, 1e-11 * P.ei(40), 'Ei across 40');
  near(P.e1(1 - 1e-12), P.e1(1 + 1e-12), 1e-11, 'E1 at 1');
});

test('Li(x)', () => {
  near(P.li(2), 1.045163780117492784844588889, 1e-14, 'li(2)');
  near(P.li(1.4513692348833810502839684858920274494), 0, 1e-14, "Soldner's constant");
  // li(x) = li(2) + integral_2^x dt / log t = li(2) + integral_{log 2}^{log x} e^v / v dv,
  // checked by Simpson's rule.
  for (const x of [10, 100, 1000, 1e6]) {
    near(P.li(x), P.li(2) + simpson((v) => Math.exp(v) / v, Math.LN2, Math.log(x), 200000), 1e-10 * P.li(x), `li(${x})`);
  }
  near(P.li(1e6), 78627.549159462181919, 1e-8, 'li(10^6)');
});

test('the tail integral of the explicit formula', () => {
  // integral_x^inf dt / (t (t^2-1) log t); with t = e^v it is integral_{log x}^inf dv / ((e^{2v}-1) v).
  for (const x of [2, 3, 10, 100]) {
    const L = Math.log(x);
    const direct = simpson((v) => 1 / ((Math.exp(2 * v) - 1) * v), L, L + 25, 200000);
    near(P.tail(x), direct, 1e-12, `tail(${x})`);
  }
  near(P.tail(2), 0.14001010114328717, 1e-14, 'tail(2)');
});

test('step 14: the worked example at x = 100, one term at a time', () => {
  const primes = P.createPrimes(10000);
  const J = (n) => primes.J(Math.pow(100, 1 / n) + 1e-9) / n;
  const totals = [J(1)];
  for (const [n, sign] of [[2, -1], [3, -1], [5, -1], [6, 1]]) totals.push(totals.at(-1) + sign * J(n));
  assert.deepEqual(totals.map((v) => v.toFixed(3)), ['28.533', '25.867', '25.033', '24.833', '25.000']);
  // What J(100) holds: pi at each root, divided by the power.
  const parts = [1, 2, 3, 4, 5, 6, 7].map((k) => primes.pi(Math.pow(100, 1 / k) + 1e-9));
  assert.deepEqual(parts, [25, 4, 2, 2, 1, 1, 0]);
});
