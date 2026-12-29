'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const ZEROS = require('../src/zeros.js');
const { Z, zeroCountSmooth } = require('../src/zeta.js');

// Published values (A. Odlyzko, "Tables of zeros of the Riemann zeta function").
const PUBLISHED = {
  1: 14.134725141734693790, 2: 21.022039638771554993, 3: 25.010857580145688763,
  4: 30.424876125859513210, 5: 32.935061587739189691, 6: 37.586178158825671257,
  7: 40.918719012147495187, 8: 43.327073280914999519, 9: 48.005150881167159728,
  10: 49.773832477672302182, 100: 236.524229665816205802, 1000: 1419.422480945995686466,
};

test('the bundled zeros match published values', () => {
  assert.equal(ZEROS.length, 1000);
  for (const [n, gamma] of Object.entries(PUBLISHED)) {
    assert.ok(Math.abs(ZEROS[n - 1] - gamma) < 1e-8, `zero ${n}: ${ZEROS[n - 1]} vs ${gamma}`);
  }
});

test('each bundled value is a sign change of Z(t)', () => {
  for (let k = 0; k < ZEROS.length; k++) {
    const g = ZEROS[k];
    assert.ok(k === 0 || g > ZEROS[k - 1], `zeros in increasing order at ${k}`);
    assert.ok(Z(g - 2e-8) * Z(g + 2e-8) < 0, `Z changes sign at zero ${k + 1}, ${g}`);
  }
});

test('none are missing: the count agrees with N(T) = theta(T)/pi + 1 + S(T)', () => {
  // Between the k-th and (k+1)-th zeros exactly k lie below. S(T) is small and
  // averages zero; a missed pair would shift it by -2 from there on.
  let sum = 0;
  for (let k = 1; k < ZEROS.length; k++) {
    const S = k - zeroCountSmooth((ZEROS[k - 1] + ZEROS[k]) / 2);
    assert.ok(Math.abs(S) < 1.5, `S(T) = ${S} after zero ${k}`);
    sum += S;
  }
  assert.ok(Math.abs(sum / (ZEROS.length - 1)) < 0.1, 'S(T) averages zero');
});

test('step 16: the gaps between zeros follow random matrices, not chance', () => {
  const S = require('../src/side.js');
  const gaps = S.zeroGaps(ZEROS, zeroCountSmooth);
  assert.equal(gaps.length, 999);
  const mean = gaps.reduce((a, b) => a + b) / gaps.length;
  assert.ok(Math.abs(mean - 1) < 1e-3, `average gap ${mean}`);
  assert.equal(gaps.filter((g) => g < 0.25).length, 7); // chance would give about 221
  assert.ok(Math.abs(S.gapMatrixUpTo(8) - 1) < 1e-6, 'the density has total 1');
  // The largest difference between the share of gaps up to s and each prediction.
  let matrix = 0, chance = 0;
  for (let s = 0.1; s < 3; s += 0.1) {
    const share = gaps.filter((g) => g <= s).length / gaps.length;
    matrix = Math.max(matrix, Math.abs(share - S.gapMatrixUpTo(s)));
    chance = Math.max(chance, Math.abs(share - (1 - S.gapChance(s))));
  }
  assert.ok(matrix < 0.06, `random matrices: ${matrix}`);
  assert.ok(chance > 0.3, `chance: ${chance}`);
});
