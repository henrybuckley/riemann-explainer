'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Z = require('../src/zeta.js');

const near = (actual, expected, tol, label) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${label}: ${actual} vs ${expected} (tolerance ${tol})`);
const nearC = (a, b, tol, label) => {
  near(a[0], b[0], tol, `${label} (re)`);
  near(a[1], b[1], tol, `${label} (im)`);
};

test('zeta at known real points', () => {
  near(Z.zeta([2, 0])[0], Math.PI ** 2 / 6, 1e-14, 'zeta(2) = pi^2/6');
  near(Z.zeta([4, 0])[0], Math.PI ** 4 / 90, 1e-14, 'zeta(4) = pi^4/90');
  near(Z.zeta([3, 0])[0], 1.2020569031595942, 1e-14, "zeta(3), Apery's constant");
  near(Z.zeta([0.5, 0])[0], -1.4603545088095868, 1e-13, 'zeta(1/2)');
  near(Z.zeta([0, 0])[0], -0.5, 1e-13, 'zeta(0)');
  near(Z.zeta([-1, 0])[0], -1 / 12, 1e-13, 'zeta(-1)');
  near(Z.zeta([-3, 0])[0], 1 / 120, 1e-13, 'zeta(-3)');
  near(Z.zeta([-13, 0])[0], -1 / 12, 1e-12, 'zeta(-13) = -B_14/14');
});

test('trivial zeros at the negative even integers', () => {
  for (const n of [-2, -4, -6, -10, -20]) assert.ok(Z.abs(Z.zeta([n, 0])) < 1e-12, `zeta(${n})`);
});

test('zeta high on the critical line', () => {
  // Published value, e.g. in Odlyzko's and mpmath's tables.
  nearC(Z.zeta([0.5, 1000]), [0.3563343671943960, 0.9319978312329937], 1e-9, 'zeta(1/2 + 1000i)');
});

test('the functional equation agrees with direct summation', () => {
  // Euler–Maclaurin itself works left of the line too, given enough terms;
  // zeta() switches to the functional equation there. (Far to the left, direct
  // summation loses digits to cancellation, which is why zeta() reflects.)
  for (const s of [[-0.7, 3], [-3.5, 20], [-2.5, 1], [-2.2, -45]]) {
    nearC(Z.zeta(s), Z.zetaEM(s, 0.2, 15), 1e-9 * Z.abs(Z.zeta(s)), `zeta(${s})`);
  }
});

test('zeta of the conjugate is the conjugate', () => {
  for (const s of [[0.5, 21], [2.5, 7], [-4, 11]]) nearC(Z.zeta(Z.conj(s)), Z.conj(Z.zeta(s)), 1e-12, `${s}`);
});

test('log Gamma matches the factorial and the reflection formula', () => {
  near(Z.logGamma([5, 0])[0], Math.log(24), 1e-13, 'log Gamma(5)');
  near(Z.logGamma([0.5, 0])[0], 0.5 * Math.log(Math.PI), 1e-13, 'log Gamma(1/2)');
  // |Gamma(1/2 + it)|^2 = pi / cosh(pi t)
  for (const t of [1, 7, 30]) near(2 * Z.logGamma([0.5, t])[0], Math.log(Math.PI / Math.cosh(Math.PI * t)), 1e-11, `t = ${t}`);
});

test('theta and Z', () => {
  near(Z.theta(0), 0, 1e-15, 'theta(0)');
  near(Z.theta(17.8455995405), 0, 1e-9, 'Gram point g0, where theta = 0');
  near(Z.theta(23.1702827012), Math.PI, 1e-9, 'Gram point g1, where theta = pi');
  // Z is real and its absolute value is |zeta| on the line.
  for (const t of [3, 14, 50.5, 333]) near(Math.abs(Z.Z(t)), Z.abs(Z.zeta([0.5, t])), 1e-11, `|Z(${t})|`);
  near(Z.Z(14.134725141734693790), 0, 1e-12, 'Z at the first zero');
});
