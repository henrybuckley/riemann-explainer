# Riemann Prime Formula

An interactive, step-by-step walk through Bernhard Riemann's 1859 paper *On the Number
of Primes Less Than a Given Magnitude*: from the primes to the zeta function and its
zeros, and back to an exact formula for the count of primes.

**Read it at <https://henrybuckley.github.io/riemann-explainer/>**

It is a plain web page with no build step. To run it on your own computer, serve this
folder with any web server and open `index.html`. The formulas are typeset with
[KaTeX](https://katex.org), from the copy in `vendor/katex` (MIT licence).

## How the numbers are computed

Everything is computed in the page, in plain JavaScript with double-precision numbers.

- **ζ(s)** (`src/zeta.js`): Euler–Maclaurin summation for Re s ≥ 0, and the functional
  equation to the left of that.
- **Li and Ei** (`src/primes.js`, `src/explicit.js`): power series, continued fraction or
  asymptotic expansion, depending on the argument. Li(x^ρ) is read as Ei(ρ log x).
- **The zeros** (`src/zeros.js`): the first 1000, computed beforehand. Each is a sign
  change of Hardy's real function Z(t), so it lies exactly on the critical line, and the
  count matches the Riemann–von Mangoldt formula, so none is missing. Twelve were compared
  with Andrew Odlyzko's published tables.

## Checking the numbers

With [Node.js](https://nodejs.org) installed, run

    npm test

There is nothing to install first. The tests compare ζ(s), Li and the prime counts with known values,
and 12 of the zeros with Odlyzko's tables. They check that each of the 1000 zeros is a sign change of Z(t)
and that none is missing, and that the explicit formula gives back π(x) and J(x). `tools/compute-zeros.js`
is the script that computed the zeros.

## Versions

This repository holds finished versions of the page, each with a tag such as `v78`. It was made with
[Claude Code](https://claude.com/claude-code).

## Author and licence

By Henry Buckley. Copyright 2026 Henry Buckley.

The text and figures are under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/),
and the code under the
[PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0).
You may share and adapt them, but not commercially without permission. To ask for permission,
or to report a mistake, open an issue. [LICENSE.md](LICENSE.md) has the full terms.
