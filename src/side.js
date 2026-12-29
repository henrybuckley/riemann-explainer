// Maths for the side journeys, kept apart from the page so that it can be tested.
//
//   geometric(r, n)        1 + r + ... + r^n
//   logSeries(r, n)        n terms of -log(1 - r), what is left over, and its bound
//   factorise(n)           [[p, e], ...] with p increasing
//   largestPrimeFactor(n)
//   eulerProduct(s, P)     product over primes p <= P of 1 / (1 - p^-s)
//   smoothSum(s, P, N)     sum of n^-s over n <= N whose prime factors are all <= P
//   harmonic(N), primeReciprocals(N), mertensProduct(N)   the s = 1 versions
//   etaPartial(s, n)       the alternating series 1 - 2^-s + 3^-s - ... to n terms
//   zetaFromEta(s, n)      eta / (1 - 2^{1-s}): zeta for real s > 0, s != 1
//   divisors(n), mobiusSum(n)   sum over d | n of mu(d) (1 for n = 1, else 0)
//   zeroWave(x, beta, gamma)    the real wave from zeros beta +- i gamma in J(x),
//                               -2 Re Ei((beta + i gamma) log x), and its rough size
//   xi(s), Xi(t)           Riemann's xi(s) = s(s-1)/2 pi^{-s/2} Gamma(s/2) zeta(s), and
//                          Xi(t) = xi(1/2 + it), which is real
//   sineProduct(x, N)      product over n <= N of (1 - x^2/n^2), towards sin(pi x)/(pi x)
//   xiProduct(t, zeros, K) product over the first K zeros of (1 - t^2/gamma^2), towards Xi(t)/Xi(0)
//   xiTail(zeros, K)       sum over the zeros after the K-th of 1/gamma^2 (the table's
//                          rest exactly, beyond it estimated), so that the missing factor
//                          is about exp(-t^2 xiTail)
//   cAdd, cMul(z, w), cPowInt(z, n)   complex arithmetic on [re, im] pairs
//   polar(z) -> [size, angle], fromPolar(r, theta)   modulus and argument
//   logBase(b, x), compound(n) = (1 + 1/n)^n, slopeAtZero(b): slope of b^x at 0 (= log b)
//   spinSteps(theta, n)   the points (1 + i theta/n)^k for k = 0..n, heading for e^(i theta)
//   expI(theta)            e^(i theta) = cos theta + i sin theta
//   squarePartial(x, N)    (4/pi)(sin x + sin 3x/3 + ... ), N terms, towards a square wave
//   rectangleSum(f, a, b, n, where)   n rectangles under f from a to b (where: 0 left, 0.5 middle)
//   areaUnderInvLog(a, b)  the area under 1/log t from a to b (1 < a < b) = li(b) - li(a)
//   gamma(z), gammaReal(s)  the Gamma function; gammaIntegral(s): Euler's integral, for s > 0
//   PI_POWERS[k] = pi(10^k) for k <= 24; schoenfeld(x) = sqrt(x) log x / 8 pi, the RH bound
//   loopTotal(f, centre, r, u)   the integral of f(z) dz round a circle (u = share of the way round)
//   LOOP_F                 three functions for the loops journey: sq = z^2, inv = 1/z, bar = conj(z)
//   stepRatio(kind, a, h)  (f(a + h) - f(a)) / h: for an analytic f nearly the same in every direction of h
//   rectLoop(kind, x0, y0, side)   the integral of f round a square, anticlockwise, exactly
//   bentLoop(c, r, wobble) a loop round c on the real axis, a circle for wobble = 0: t -> {z, dz/dt}
//   twoPoles(loop)         the integral of 1/(z + 1) + 2/(z - 1) round such a loop, added up in steps
//   perron(x, T, c)        (1/2 pi i) integral of x^s/s ds from c - iT to c + iT: a step at x = 1
//   switchLoop(y, R)      that line closed into a loop: the line, the top and bottom, the far side, and the total
//   gibbsPeak(N)           its first peak after the jump at 0: {x, y}, y -> 1.17898 (Gibbs)
//   primesInWindow(a, width)   how many primes p have a <= p < a + width
//   splits(n)              the ways n = a x b with 1 < a <= b, as [[a, b], ...]
//   factorTree(n, first)   a factor tree {n, kids}: first split as given (or the most even),
//                          every later split the most even; treeLeaves(tree) its primes in order
//   isHilbert(n), hilbertPrime(n), hilbertFactorisations(n)   Hilbert's numbers 1, 5, 9, 13, ...
//                          (one more than a multiple of 4); a Hilbert prime is one above 1 that is
//                          not a product of two smaller ones; every way to write n as a product
//                          of Hilbert primes, each list in increasing order
//   rebuildJ(xs, T)        Riemann's inversion integral cut off at height T: (1/2 pi i) times the
//                          integral of log zeta(s) x^s ds/s up Re s = 1.25 from -iT to iT, at each x.
//                          It tends to J(x), with the halfway value at a jump
//   negPow(x, a)           (-x)^a for complex x and real a, with the angle of -x kept in (-pi, pi]:
//                          the positive real axis is the cut
//   reflectionLoop(s, r)   the same loop for (-x)^(s-1) / (1 + x), which proves the reflection formula
//   hankelPieces(s, r)     Riemann's loop for real s: the integral of (-x)^(s-1) / (e^x - 1) dx in
//                          from +infinity above the cut, round the circle |x| = r, and back out below
//                          it, as {upper, lower, circle, total}. For r < 2 pi the total is
//                          -2i sin(pi s) Gamma(s) zeta(s), whatever r is; for r = (2N + 1) pi it is the
//                          loop stretched past the poles 2 pi i n, |n| <= N
//   zetaFromLoop(s)        zeta(s) = -Gamma(1 - s) / (2 pi i) times the loop total
//   polePair(s, n)         the residues at 2 pi i n and -2 pi i n together: 2 (2 pi n)^(s-1) sin(pi s / 2)
//   extendedEuclid(a, b)   Euclid's algorithm with each remainder kept as a x + b y:
//                          {rows: [{big, small, q, r, x, y}], g, x, y} with a x + b y = g = gcd
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const P = isNode ? require('./primes.js') : root.Primes;
  const Zt = isNode ? require('./zeta.js') : root.Zeta;
  const E = isNode ? require('./explicit.js') : root.Explicit;

  function geometric(r, n) {
    let sum = 0, term = 1;
    for (let k = 0; k <= n; k++) { sum += term; term *= r; }
    return sum;
  }

  // -log(1 - r) = r + r^2/2 + ... + r^n/n + rest, for 0 < r < 1. The rest is the
  // integral of t^n / (1 - t) from 0 to r, added up here from its own terms.
  function logSeries(r, n) {
    let sum = 0, term = 1, rest = 0;
    for (let k = 1; k <= n; k++) { term *= r; sum += term / k; }
    for (let k = n + 1; k < n + 5000; k++) { term *= r; rest += term / k; if (term < 1e-18 * rest) break; }
    return { sum, rest, bound: r ** (n + 1) / ((n + 1) * (1 - r)) };
  }

  function factorise(n) {
    const out = [];
    for (let p = 2; p * p <= n; p++) {
      if (n % p) continue;
      let e = 0;
      while (n % p === 0) { n /= p; e++; }
      out.push([p, e]);
    }
    if (n > 1) out.push([n, 1]);
    return out;
  }
  const largestPrimeFactor = (n) => (n < 2 ? 1 : factorise(n).at(-1)[0]);

  function primesUpTo(P) {
    const out = [];
    for (let n = 2; n <= P; n++) if (factorise(n).length === 1 && factorise(n)[0][1] === 1) out.push(n);
    return out;
  }

  function eulerProduct(s, P) {
    let prod = 1;
    for (const p of primesUpTo(P)) prod /= 1 - Math.pow(p, -s);
    return prod;
  }

  function smoothSum(s, P, N) {
    let sum = 0;
    for (let n = 1; n <= N; n++) if (largestPrimeFactor(n) <= P) sum += Math.pow(n, -s);
    return sum;
  }

  function harmonic(N) {
    let sum = 0;
    for (let n = 1; n <= N; n++) sum += 1 / n;
    return sum;
  }
  const primeReciprocals = (N) => primesUpTo(N).reduce((sum, p) => sum + 1 / p, 0);
  const mertensProduct = (N) => eulerProduct(1, N);

  function etaPartial(s, n) {
    let sum = 0;
    for (let k = 1; k <= n; k++) sum += (k % 2 ? 1 : -1) * Math.pow(k, -s);
    return sum;
  }
  // The average of two consecutive partial sums converges much faster for an
  // alternating series; the page uses it so that a few hundred terms suffice.
  const etaSmoothed = (s, n) => (etaPartial(s, n) + etaPartial(s, n + 1)) / 2;
  const zetaFromEta = (s, n) => etaSmoothed(s, n) / (1 - Math.pow(2, 1 - s));

  function divisors(n) {
    const out = [];
    for (let d = 1; d <= n; d++) if (n % d === 0) out.push(d);
    return out;
  }
  const mobiusSum = (n) => divisors(n).reduce((sum, d) => sum + P.mobius(d), 0);

  // The pair of zeros beta +- i gamma adds -2 Re Ei((beta + i gamma) log x) to J(x).
  // Its size is roughly 2 x^beta / (|rho| log x).
  function zeroWave(x, beta, gamma) {
    const L = Math.log(x);
    return -2 * E.ei(beta * L, gamma * L)[0];
  }
  const zeroWaveSize = (x, beta, gamma) => 2 * Math.pow(x, beta) / (Math.hypot(beta, gamma) * Math.log(x));

  function xi(s) {
    // s(s-1)/2 * exp(-(s/2) log pi + log Gamma(s/2)) * zeta(s)
    const front = Zt.scale(Zt.mul(s, [s[0] - 1, s[1]]), 0.5);
    const g = Zt.exp(Zt.add(Zt.scale(s, -0.5 * Math.log(Math.PI)), Zt.logGamma(Zt.scale(s, 0.5))));
    return Zt.mul(Zt.mul(front, g), Zt.zeta(s));
  }
  const Xi = (t) => xi([0.5, t])[0];

  function sineProduct(x, N) {
    let prod = 1;
    for (let n = 1; n <= N; n++) prod *= 1 - (x * x) / (n * n);
    return prod;
  }
  function xiProduct(t, zeros, K) {
    let prod = 1;
    for (let k = 0; k < K; k++) prod *= 1 - (t * t) / (zeros[k] * zeros[k]);
    return prod;
  }
  // Beyond the table, zeros near height g have density log(g / 2 pi) / 2 pi, so
  // the rest of the sum is about the integral of that over g^2: (log(G/2pi) + 1) / (2 pi G).
  function xiTail(zeros, K) {
    let sum = 0;
    for (let k = K; k < zeros.length; k++) sum += 1 / (zeros[k] * zeros[k]);
    const G = zeros[zeros.length - 1];
    return sum + (Math.log(G / (2 * Math.PI)) + 1) / (2 * Math.PI * G);
  }

  // ---- complex numbers, as [re, im]
  const cAdd = (z, w) => [z[0] + w[0], z[1] + w[1]];
  const cMul = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
  function cPowInt(z, n) {
    let v = [1, 0];
    const q = z[0] * z[0] + z[1] * z[1];
    const base = n < 0 ? [z[0] / q, -z[1] / q] : z;
    for (let k = 0; k < Math.abs(n); k++) v = cMul(v, base);
    return v;
  }
  const polar = (z) => [Math.hypot(z[0], z[1]), Math.atan2(z[1], z[0])];
  const fromPolar = (r, t) => [r * Math.cos(t), r * Math.sin(t)];

  // ---- logarithms and e
  const logBase = (b, x) => Math.log(x) / Math.log(b);
  const compound = (n) => Math.pow(1 + 1 / n, n);
  // slope of b^x at x = 0, measured from a small chord (it is exactly log b)
  const slopeAtZero = (b, h = 1e-6) => (Math.pow(b, h) - Math.pow(b, -h)) / (2 * h);
  // A quick sieve for the small primes a window needs, kept between calls.
  let small = { n: 1, primes: [] };
  function smallPrimes(n) {
    if (n > small.n) {
      const m = Math.max(n, 2 * small.n), comp = new Uint8Array(m + 1), out = [];
      for (let i = 2; i <= m; i++) { if (comp[i]) continue; out.push(i); for (let j = i * i; j <= m; j += i) comp[j] = 1; }
      small = { n: m, primes: out };
    }
    return small.primes;
  }
  // How many primes p have a <= p < a + width (a segmented sieve, fine up to ~1e12).
  function primesInWindow(a, width) {
    const end = Math.floor(a) + width;
    a = Math.max(2, Math.floor(a));
    if (end <= a) return 0;
    const root = Math.floor(Math.sqrt(end - 1));
    const comp = new Uint8Array(end - a);
    for (const p of smallPrimes(Math.max(2, root))) {
      if (p > root) break;
      for (let m = Math.max(p * p, Math.ceil(a / p) * p); m < end; m += p) comp[m - a] = 1;
    }
    let count = 0;
    for (let i = 0; i < comp.length; i++) if (!comp[i]) count++;
    return count;
  }

  // ---- e^(i theta): the points (1 + i theta/n)^k, k = 0..n, which end near the unit circle
  function spinSteps(theta, n) {
    const step = [1, theta / n], out = [[1, 0]];
    for (let k = 1; k <= n; k++) out.push(cMul(out[k - 1], step));
    return out;
  }
  const expI = (theta) => [Math.cos(theta), Math.sin(theta)];

  // ---- a square wave from sine waves: +1 on (0, pi), -1 on (-pi, 0), repeating
  function squarePartial(x, N) {
    let sum = 0;
    for (let k = 1; k <= N; k++) { const m = 2 * k - 1; sum += Math.sin(m * x) / m; }
    return 4 / Math.PI * sum;
  }
  // The first peak after the jump at 0, where the slope vanishes: x = pi / 2N.
  const gibbsPeak = (N) => ({ x: Math.PI / (2 * N), y: squarePartial(Math.PI / (2 * N), N) });

  // ---- areas: rectangles under a curve, and the area under 1/log t
  // where: 0 = left edge, 0.5 = middle, 1 = right edge of each rectangle
  function rectangleSum(f, a, b, n, where = 0.5) {
    const dx = (b - a) / n;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += f(a + (i + where) * dx) * dx;
    return sum;
  }
  // Simpson's rule on a log scale (t = e^u), accurate for 1 < a < b
  function areaUnderInvLog(a, b, n = 2000) {
    const ua = Math.log(a), ub = Math.log(b), du = (ub - ua) / n;
    const g = (u) => Math.exp(u) / u; // dt / log t = e^u du / u
    let sum = g(ua) + g(ub);
    for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * g(ua + i * du);
    return sum * du / 3;
  }

  // ---- the Gamma function
  const gamma = (z) => Zt.exp(Zt.logGamma(z)); // any complex z except 0, -1, -2, ...
  const gammaReal = (s) => gamma([s, 0])[0];
  // Euler's integral: the area under t^(s-1) e^(-t) from 0 to infinity, for s > 0.
  // With t = e^v it becomes the integral of e^(sv - e^v) dv, smooth and quickly
  // small at both ends, so plain midpoint sums are very accurate.
  function gammaIntegral(s, n = 4000) {
    const v0 = -40 / s, v1 = 5, dv = (v1 - v0) / n;
    let sum = 0;
    for (let i = 0; i < n; i++) { const v = v0 + (i + 0.5) * dv; sum += Math.exp(s * v - Math.exp(v)); }
    return sum * dv;
  }

  // ---- sizes: pi(10^k), computed by others (OEIS A006880); doubles keep ~16 digits, plenty for ratios
  // ------------------------------------------------------------ the line bent round the cut (contour journey, part 3)
  // (1/2πi) ∫ -log(s-1) x^s ds/s for x > 1 along the line Re s = 1 + r (bend = 0), bent round 1
  // until its halves lie along the two sides of the cut (bend = 1). The path is symmetric
  // about the real axis, so the total is Im(upper half)/π. The upper half is an arc of radius r
  // round 1 and then a ray; beyond R the ray's tail comes from integrating by parts.
  function bentLine(x, bend, r = 0.35, R = 60, n = 6000) {
    const L = Math.log(x), turn = bend * Math.PI / 2, u = [-Math.sin(turn), Math.cos(turn)];
    const P = [1 + r * Math.cos(turn), r * Math.sin(turn)];
    const log1 = (s) => [Math.log(Math.hypot(s[0] - 1, s[1])), Math.atan2(s[1], s[0] - 1)];
    const inv = (z) => { const m = z[0] * z[0] + z[1] * z[1]; return [z[0] / m, -z[1] / m]; };
    const xs = (s) => { const m = Math.exp(s[0] * L); return [m * Math.cos(s[1] * L), m * Math.sin(s[1] * L)]; };
    const g = (s) => { const v = cMul(log1(s), inv(s)); return [-v[0], -v[1]]; };
    const simpson = (f, a, b, m) => {
      let sum = 0;
      for (let i = 0; i <= m; i++) sum += f(a + (b - a) * i / m) * (i === 0 || i === m ? 1 : i % 2 ? 4 : 2);
      return sum * (b - a) / m / 3;
    };
    const f = (s) => cMul(g(s), xs(s));
    const arc = turn ? simpson((t) => { const e = [r * Math.cos(t), r * Math.sin(t)]; return cMul(f([1 + e[0], e[1]]), [-e[1], e[0]])[1]; }, 0, turn, 200) : 0;
    const ray = simpson((q) => cMul(f([P[0] + q * u[0], P[1] + q * u[1]]), u)[1], 0, R, n);
    const E = [P[0] + R * u[0], P[1] + R * u[1]], i0 = inv(E), i1 = inv([E[0] - 1, E[1]]), l = log1(E);
    const a = cMul(i0, i1), b = cMul(l, cMul(i0, i0)), g1 = [b[0] - a[0], b[1] - a[1]], g0 = g(E); // g and g'
    const tail = cMul(xs(E), [-g0[0] / L + g1[0] / (L * L), -g0[1] / L + g1[1] / (L * L)])[1];
    return (arc + ray + tail) / Math.PI;
  }

  // The same integral cut off at distance R from 1: along the bent path, and along the two arcs
  // that lead from the ends of the straight line to the ends of the bent path and back.
  // Straight line = bent path + arcs. The straight line itself is bentPieces(x, 0, r, R).path.
  function bentPieces(x, bend, r, R) {
    const L = Math.log(x), turn = bend * Math.PI / 2, H = Math.sqrt(R * R - r * r), a0 = Math.acos(r / R);
    // Im of -log(s-1) x^s / s ds, with s = 1 + (c, d) and ds = (p, q)
    const f = (c, d, p, q) => {
      const X = 1 + c;
      if (X * L < -60) return 0; // far to the left x^s is nothing
      const m = Math.exp(X * L) / (X * X + d * d), l = Math.log(c * c + d * d) / 2, t = Math.atan2(d, c);
      const re = -(l * X + t * d), im = -(t * X - l * d), C = Math.cos(d * L), S = Math.sin(d * L);
      return m * ((re * C - im * S) * q + (re * S + im * C) * p);
    };
    const simpson = (g, a, b, step) => {
      const n = 2 * Math.max(20, Math.ceil((b - a) / step / 2));
      let sum = 0;
      for (let i = 0; i <= n; i++) sum += g(a + (b - a) * i / n) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
      return sum * (b - a) / n / 3;
    };
    const round = (rad, a, b, step) => (b > a ? simpson((t) => f(rad * Math.cos(t), rad * Math.sin(t), -rad * Math.sin(t), rad * Math.cos(t)), a, b, step) : 0);
    const co = Math.cos(turn), si = Math.sin(turn), ray = (q) => f(r * co - q * si, r * si + q * co, -si, co);
    const m = Math.min(H, 10);
    const path = round(r, 0, turn, 0.01) + simpson(ray, 0, m, 0.01) + (H > m ? simpson(ray, m, H, 0.05) : 0);
    return { path: path / Math.PI, arcs: -round(R, a0, a0 + turn, 0.05 / R) / Math.PI };
  }

  // ------------------------------------------------------------ gaps between zeros (step 16)
  // The gaps between neighbouring zeros, each measured against the average gap at its
  // height: the smooth count N(T) goes up by 1, on average, from one zero to the next.
  function zeroGaps(zeros, smoothCount) {
    const at = zeros.map(smoothCount);
    return at.slice(1).map((v, i) => v - at[i]);
  }
  // Wigner's close approximation to the density of gaps for random (Hermitian)
  // matrices, with average gap 1, and the share of gaps up to s.
  const gapMatrix = (s) => 32 / Math.PI ** 2 * s * s * Math.exp(-4 * s * s / Math.PI);
  function gapMatrixUpTo(s, n = 200) {
    let sum = 0; // midpoint rule
    for (let i = 0; i < n; i++) sum += gapMatrix((i + 0.5) * s / n);
    return sum * s / n;
  }
  // The same for points placed independently at random.
  const gapChance = (s) => Math.exp(-s);

  const PI_POWERS = [0, 4, 25, 168, 1229, 9592, 78498, 664579, 5761455, 50847534, 455052511, 4118054813,
    37607912018, 346065536839, 3204941750802, 29844570422669, 279238341033925, 2623557157654233,
    24739954287740860, 234057667276344607, 2220819602560918840, 21127269486018731928,
    201467286689315906290, 1925320391606803968923, 18435599767349200867866];
  // Schoenfeld (1976): if RH holds, |pi(x) - li(x)| < sqrt(x) log x / (8 pi) for x >= 2657.
  const schoenfeld = (x) => Math.sqrt(x) * Math.log(x) / (8 * Math.PI);

  // ---- contour integrals
  // The running total of f(z) dz once round the circle |z - centre| = r, up to the share u of the way.
  function loopTotal(f, centre, r, u = 1, n = 2000) {
    let total = [0, 0];
    const steps = Math.max(1, Math.round(n * u)), dt = 2 * Math.PI * u / steps;
    for (let k = 0; k < steps; k++) {
      const t = (k + 0.5) * dt, z = [centre[0] + r * Math.cos(t), centre[1] + r * Math.sin(t)];
      const dz = [-r * Math.sin(t) * dt, r * Math.cos(t) * dt];
      total = cAdd(total, cMul(f(z), dz));
    }
    return total;
  }
  const LOOP_F = {
    sq: (z) => cMul(z, z),
    inv: (z) => cPowInt(z, -1),
    bar: (z) => [z[0], -z[1]],
  };
  function stepRatio(kind, a, step) {
    const f = LOOP_F[kind], p = f(cAdd(a, step)), q = f(a);
    return cMul([p[0] - q[0], p[1] - q[1]], cPowInt(step, -1));
  }
  // One side at a time. For 1/z a side adds the change in log z: the angle turned along a straight
  // side that misses 0 is always less than half a turn, so it can be read off from the two ends.
  function rectLoop(kind, x0, y0, side) {
    const c = [[x0, y0], [x0 + side, y0], [x0 + side, y0 + side], [x0, y0 + side]];
    let total = [0, 0];
    for (let k = 0; k < 4; k++) {
      const p = c[k], q = c[(k + 1) % 4];
      if (kind === 'inv') {
        const v = polar(cMul(q, cPowInt(p, -1)));
        total = cAdd(total, [Math.log(v[0]), v[1]]);
      } else if (kind === 'bar') { // conj(z) is linear along a side, so its middle value is exact
        total = cAdd(total, cMul([(p[0] + q[0]) / 2, -(p[1] + q[1]) / 2], [q[0] - p[0], q[1] - p[1]]));
      } else {
        const u = cPowInt(p, 3), v = cPowInt(q, 3);
        total = cAdd(total, [(v[0] - u[0]) / 3, (v[1] - u[1]) / 3]);
      }
    }
    return total;
  }
  const bentLoop = (c, r, wobble) => (t) => {
    const R = r * (1 + 0.35 * wobble * Math.cos(3 * t)), dR = -1.05 * r * wobble * Math.sin(3 * t);
    return { z: [c + R * Math.cos(t), R * Math.sin(t)], d: [dR * Math.cos(t) - R * Math.sin(t), dR * Math.sin(t) + R * Math.cos(t)] };
  };
  function twoPoles(loop, n = 6000) {
    let total = [0, 0];
    const dt = 2 * Math.PI / n;
    for (let k = 0; k < n; k++) {
      const { z, d } = loop((k + 0.5) * dt);
      const u = cPowInt([z[0] + 1, z[1]], -1), v = cPowInt([z[0] - 1, z[1]], -1);
      total = cAdd(total, cMul([u[0] + 2 * v[0], u[1] + 2 * v[1]], [d[0] * dt, d[1] * dt]));
    }
    return total;
  }
  // Perron: (1/2 pi i) times the integral of x^s / s ds up the line Re s = c from c - iT to c + iT.
  // By symmetry it is (1/pi) times the integral over 0..T of Re(x^(c+it) / (c+it)) dt.
  // It tends to 1 for x > 1, 0 for x < 1, and 1/2 at x = 1.
  function perron(x, T, c = 1, n = Math.max(2000, Math.ceil(T * 40))) {
    const L = Math.log(x), xc = Math.pow(x, c), dt = T / n;
    let sum = 0;
    for (let k = 0; k < n; k++) { const t = (k + 0.5) * dt; sum += (c * Math.cos(t * L) + t * Math.sin(t * L)) / (c * c + t * t); }
    return xc * sum * dt / Math.PI;
  }

  // The line of perron(y, R), from 1 - iR to 1 + iR, closed into a rectangular loop on the side where
  // y^s dies away: to the left for y >= 1, round the pole at 0, and to the right for y < 1.
  // Each part is (1/2 pi i) times the integral of y^s / s ds, up the line and back round:
  // ends is the top and bottom sides together, far is the side opposite the line.
  function switchLoop(y, R, n = 4000) {
    const L = Math.log(y), far = y >= 1 ? 1 - R : 1 + R;
    const f = (s, t) => { const m = Math.pow(y, s) / (s * s + t * t), c = Math.cos(t * L), d = Math.sin(t * L); return [m * (s * c + t * d), m * (s * d - t * c)]; };
    let across = 0, down = 0;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      across += f(1 + (far - 1) * u, R)[1]; // the top side, from the line to the far side; the bottom one matches it
      down += f(far, R * u)[0];
    }
    const line = perron(y, R), ends = across * (far - 1) / (Math.PI * n), side = -down * R / (Math.PI * n);
    return { line, ends, far: side, total: line + ends + side };
  }

  // ---- the fundamental theorem of arithmetic
  function splits(n) {
    const out = [];
    for (let a = 2; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]);
    return out;
  }
  function factorTree(n, first) {
    const ways = splits(n);
    if (!ways.length) return { n, kids: [] };
    const [a, b] = first && first[0] * first[1] === n ? first : ways.at(-1);
    return { n, kids: [factorTree(a), factorTree(b)] };
  }
  const treeLeaves = (t) => (t.kids.length ? t.kids.flatMap(treeLeaves) : [t.n]);

  const isHilbert = (n) => Number.isInteger(n) && n > 0 && n % 4 === 1;
  function hilbertPrime(n) {
    if (!isHilbert(n) || n === 1) return false;
    for (let a = 5; a * a <= n; a += 4) if (n % a === 0 && isHilbert(n / a)) return false;
    return true;
  }
  // Every list of Hilbert primes, in increasing order, whose product is n (n = 1: the empty list).
  function hilbertFactorisations(n, least = 5) {
    if (n === 1) return [[]];
    const out = [];
    for (let a = least; a <= n; a += 4) {
      if (n % a || !hilbertPrime(a)) continue;
      if (a * a > n && a !== n) continue; // a would have to be the largest factor, so a = n
      for (const rest of hilbertFactorisations(n / a, a)) out.push([a, ...rest]);
    }
    return out;
  }

  function extendedEuclid(a, b) {
    let first = { r: a, x: 1, y: 0 }, second = { r: b, x: 0, y: 1 };
    if (b > a) [first, second] = [second, first];
    const rows = [];
    while (second.r > 0) {
      const q = Math.floor(first.r / second.r);
      const next = { r: first.r - q * second.r, x: first.x - q * second.x, y: first.y - q * second.y };
      rows.push({ big: first.r, small: second.r, q, r: next.r, x: next.x, y: next.y });
      first = second; second = next;
    }
    return { rows, g: first.r, x: first.x, y: first.y };
  }

  // ---- getting J(x) back from log zeta (step 10)
  // On Re s = 1.25, |log zeta(s)| <= log zeta(1.25) < pi, so the principal logarithm is the right one.
  const INV_A = 1.25, INV_DT = 0.05, invSamples = []; // log zeta(s) / s at t = (k + 1/2) dt
  function rebuildJ(xs, T) {
    const n = Math.max(1, Math.round(T / INV_DT));
    for (let k = invSamples.length; k < n; k++) {
      const s = [INV_A, (k + 0.5) * INV_DT];
      invSamples.push(Zt.div(Zt.log(Zt.zeta(s)), s));
    }
    return xs.map((x) => {
      const L = Math.log(x), c = Math.cos(INV_DT * L), d = Math.sin(INV_DT * L);
      let re = Math.cos(INV_DT * L / 2), im = Math.sin(INV_DT * L / 2), sum = 0; // x^{it}, turned on step by step
      for (let k = 0; k < n; k++) {
        const v = invSamples[k];
        sum += v[0] * re - v[1] * im;
        const r = re * c - im * d; im = re * d + im * c; re = r;
      }
      return Math.pow(x, INV_A) * sum * INV_DT / Math.PI;
    });
  }

  // ---- Riemann's loop (steps 6 and 7), for real s
  function negPow(x, a) {
    const r = Math.hypot(x[0], x[1]), th = Math.atan2(-x[1], -x[0]);
    const m = Math.pow(r, a);
    return [m * Math.cos(a * th), m * Math.sin(a * th)];
  }
  // The integral of t^(s-1) / (e^t - 1) from r to infinity (r > 0), on a log scale: t = r e^u.
  function legIntegral(s, r, n = 1600) {
    const top = Math.log(Math.max(80, r * 2) / r), du = top / n;
    let sum = 0;
    for (let k = 0; k <= n; k++) {
      const t = r * Math.exp(k * du), v = Math.pow(t, s) / Math.expm1(t);
      sum += (k === 0 || k === n ? 1 : k % 2 ? 4 : 2) * v;
    }
    return sum * du / 3;
  }
  // The angle, between -pi and pi, of x (neg false) or -x (neg true), when x has gone a
  // fraction u of the way round 0, anticlockwise from the positive real axis.
  function cutAngle(u, neg) {
    const th = 2 * Math.PI * u;
    return neg ? th - Math.PI : th <= Math.PI ? th : th - 2 * Math.PI;
  }
  function hankelPieces(s, r, n = 4000) {
    const I = legIntegral(s, r), a = Math.PI * (s - 1);
    const upper = [-Math.cos(a) * I, Math.sin(a) * I]; // -e^{-i pi (s-1)} I
    const lower = [Math.cos(a) * I, Math.sin(a) * I]; //   e^{+i pi (s-1)} I
    // Three-point Gauss on each piece: the integrand jumps across the cut, so the ends matter.
    let circle = [0, 0];
    const m = Math.ceil(n / 3), dt = 2 * Math.PI / m, G3 = [[-Math.sqrt(0.6), 5 / 18], [0, 8 / 18], [Math.sqrt(0.6), 5 / 18]];
    for (let k = 0; k < m * 3; k++) {
      const [g, wt] = G3[k % 3], t = (Math.floor(k / 3) + 0.5 + g / 2) * dt, x = [r * Math.cos(t), r * Math.sin(t)];
      const dx = [-r * Math.sin(t) * dt * wt, r * Math.cos(t) * dt * wt];
      const ex = Math.exp(x[0]), den = [ex * Math.cos(x[1]) - 1, ex * Math.sin(x[1])];
      const num = cMul(negPow(x, s - 1), dx), d2 = den[0] * den[0] + den[1] * den[1];
      circle = cAdd(circle, [(num[0] * den[0] + num[1] * den[1]) / d2, (num[1] * den[0] - num[0] * den[1]) / d2]);
    }
    const total = cAdd(cAdd(upper, lower), circle);
    return { upper, lower, circle, total };
  }
  // zeta(s) = -Gamma(1 - s) / (2 pi i) * total = Gamma(1 - s) * (i total) / (2 pi); real for real s.
  function zetaFromLoop(s, r = 1) {
    const T = hankelPieces(s, r).total;
    return -gammaReal(1 - s) * T[1] / (2 * Math.PI);
  }
  // The same loop for (-x)^(s-1) / (1 + x), 0 < s < 1, with its one pole at -1. Everything on it is
  // imaginary: this returns the imaginary parts of the two legs together, the circle and the total.
  function reflectionLoop(s, r) {
    const simpson = (f, a, b, n) => { const d = (b - a) / n; let t = 0; for (let k = 0; k <= n; k++) t += (k === 0 || k === n ? 1 : k % 2 ? 4 : 2) * f(a + k * d); return t * d / 3; };
    // the integral of x^(s-1) / (1 + x) from r up: x = e^u as far as A, then a series in 1/x
    const A = Math.max(r, 20);
    let area = simpson((u) => Math.exp(s * u) / (1 + Math.exp(u)), Math.log(r), Math.log(A), 1000);
    for (let k = 0; k < 20; k++) area += (k % 2 ? -1 : 1) * Math.pow(A, s - 1 - k) / (k + 1 - s);
    const legs = -2 * Math.sin(Math.PI * s) * area;
    // on the circle -x = r e^(ip), with p from -pi to pi
    const re = (p) => { const c = 1 - r * Math.cos(p), d = -r * Math.sin(p); return (Math.cos(s * p) * c + Math.sin(s * p) * d) / (c * c + d * d); };
    const circle = -Math.pow(r, s) * simpson(re, -Math.PI, Math.PI, 6000);
    return { legs, circle, total: legs + circle };
  }
  const polePair = (s, n) => 2 * Math.pow(2 * Math.PI * n, s - 1) * Math.sin(Math.PI * s / 2);

  const api = {
    rebuildJ,
    negPow, cutAngle, hankelPieces, zetaFromLoop, polePair, reflectionLoop,
    splits, factorTree, treeLeaves, isHilbert, hilbertPrime, hilbertFactorisations, extendedEuclid,
    LOOP_F, stepRatio, rectLoop, bentLoop, twoPoles, loopTotal, perron, switchLoop,
    PI_POWERS, schoenfeld,
    gamma, gammaReal, gammaIntegral,
    rectangleSum, areaUnderInvLog,
    squarePartial, gibbsPeak,
    spinSteps, expI,
    logBase, compound, slopeAtZero, primesInWindow,
    cAdd, cMul, cPowInt, polar, fromPolar,
    geometric, logSeries, factorise, largestPrimeFactor, primesUpTo, eulerProduct, smoothSum,
    harmonic, primeReciprocals, mertensProduct, etaPartial, etaSmoothed, zetaFromEta,
    divisors, mobiusSum, zeroWave, zeroWaveSize,
    xi, Xi, sineProduct, xiProduct, xiTail,
    bentLine, bentPieces,
    zeroGaps, gapMatrix, gapMatrixUpTo, gapChance,
  };
  if (isNode) module.exports = api;
  else root.Side = api;
})(globalThis);
