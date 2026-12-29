// Small canvas plotting helpers: a sharp canvas at any pixel ratio, axes with
// round-number ticks, staircases and curves.
(function (root) {
  'use strict';

  const FONT = '12px system-ui, sans-serif';
  const INK = { grid: '#1d2330', axis: '#3a4357', label: '#96a0b2' };

  // Size the canvas to its CSS box at the device pixel ratio; returns the
  // context, scaled so that drawing is in CSS pixels.
  function prepare(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.font = FONT;
    return { ctx, w, h, dpr };
  }

  // Round-number ticks covering [lo, hi], about count of them.
  function ticks(lo, hi, count = 6) {
    const span = hi - lo;
    if (!(span > 0)) return [lo];
    const raw = span / count, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || 10 * mag;
    const out = [];
    for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
    return out;
  }
  const fmt = (v) => {
    const a = Math.abs(v);
    if (a >= 10000) return v.toLocaleString('en-GB');
    if (a >= 100 || Number.isInteger(v)) return String(Math.round(v * 100) / 100);
    return String(Number(v.toPrecision(3)));
  };

  // Axes in the box {left, top, right, bottom} (CSS pixels) for the ranges
  // x: [x0, x1], y: [y0, y1]. Returns the mapping functions.
  function axes(ctx, box, x0, x1, y0, y1, opts = {}) {
    const X = (x) => box.left + (x - x0) / (x1 - x0) * (box.right - box.left);
    const Y = (y) => box.bottom - (y - y0) / (y1 - y0) * (box.bottom - box.top);
    const xt = opts.xTicks || ticks(x0, x1, opts.xCount || Math.max(2, Math.floor((box.right - box.left) / 80)));
    const yt = opts.yTicks || ticks(y0, y1, opts.yCount || Math.max(2, Math.floor((box.bottom - box.top) / 50)));
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = INK.grid;
    ctx.beginPath();
    for (const v of xt) { const x = Math.round(X(v)) + 0.5; ctx.moveTo(x, box.top); ctx.lineTo(x, box.bottom); }
    for (const v of yt) { const y = Math.round(Y(v)) + 0.5; ctx.moveTo(box.left, y); ctx.lineTo(box.right, y); }
    ctx.stroke();
    ctx.strokeStyle = INK.axis;
    ctx.beginPath();
    ctx.moveTo(box.left + 0.5, box.top); ctx.lineTo(box.left + 0.5, box.bottom + 0.5); ctx.lineTo(box.right, box.bottom + 0.5);
    if (y0 < 0 && y1 > 0) { const y = Math.round(Y(0)) + 0.5; ctx.moveTo(box.left, y); ctx.lineTo(box.right, y); }
    ctx.stroke();
    ctx.fillStyle = INK.label;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const xf = opts.xFormat || fmt, yf = opts.yFormat || fmt;
    for (const v of xt) ctx.fillText(xf(v), X(v), box.bottom + 5);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const v of yt) ctx.fillText(yf(v), box.left - 6, Y(v));
    if (opts.xLabel) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(opts.xLabel, box.right, box.bottom - 4); }
    if (opts.yLabel) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(opts.yLabel, box.left + 6, box.top + 2); }
    ctx.restore();
    return { X, Y, box, x0, x1, y0, y1 };
  }

  // A step function given by sorted jump positions xs, with the value after
  // each jump in values (and start before the first), drawn from x0 to x1.
  function staircase(ctx, map, jumps, values, start, color, width = 1.5) {
    const { X, Y, x0, x1 } = map;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    let v = start;
    ctx.moveTo(X(x0), Y(v));
    for (let i = 0; i < jumps.length && jumps[i] <= x1; i++) {
      if (jumps[i] < x0) { v = values[i]; ctx.moveTo(X(x0), Y(v)); continue; }
      ctx.lineTo(X(jumps[i]), Y(v));
      v = values[i];
      ctx.lineTo(X(jumps[i]), Y(v));
    }
    ctx.lineTo(X(x1), Y(v));
    ctx.stroke();
    ctx.restore();
  }

  // A curve through the points (xs[i], ys[i]); NaN breaks it.
  function curve(ctx, map, xs, ys, color, width = 1.5, dash) {
    const { X, Y } = map;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i < xs.length; i++) {
      const y = ys[i];
      if (!Number.isFinite(y)) { pen = false; continue; }
      const px = X(xs[i]), py = Y(y);
      if (pen) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      pen = true;
    }
    ctx.stroke();
    ctx.restore();
  }

  // A curve of a function sampled once per CSS pixel across the plot.
  function fn(ctx, map, f, color, width = 1.5, dash, from = map.x0, to = map.x1) {
    const { box, x0, x1 } = map;
    from = Math.max(from, x0); to = Math.min(to, x1);
    if (!(to > from)) return;
    const xs = [], ys = [];
    const n = Math.max(2, Math.ceil((box.right - box.left) * (to - from) / (x1 - x0)));
    for (let i = 0; i <= n; i++) { const x = from + (to - from) * i / n; xs.push(x); ys.push(f(x)); }
    curve(ctx, map, xs, ys, color, width, dash);
  }

  // Keep drawing inside the plot box.
  function clip(ctx, box) {
    ctx.beginPath();
    ctx.rect(box.left, box.top - 1, box.right - box.left + 1, box.bottom - box.top + 2);
    ctx.clip();
  }

  // Colour for a complex value [re, im] in a domain-colouring picture: the hue is
  // the argument (red for positive reals), the lightness grows with the size, dark
  // at a zero and pale where the value is large, with a faint band at each doubling.
  function hsl(hue, sat, light) {
    // hue in turns; returns [r, g, b] 0..255
    const a = sat * Math.min(light, 1 - light);
    const f = (n) => {
      const k = (n + hue * 12) % 12;
      return 255 * (light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
    };
    return [f(0), f(8), f(4)];
  }
  function phaseColour(z) {
    const size = Math.hypot(z[0], z[1]);
    if (!Number.isFinite(size)) return [255, 255, 255];
    const l2 = Math.log2(size);
    let hue = Math.atan2(z[1], z[0]) / (2 * Math.PI);
    if (hue < 0) hue += 1;
    const band = l2 - Math.floor(l2);
    const light = 0.12 + 0.6 * (1 - 1 / (1 + Math.pow(size, 0.7))) + 0.06 * (band - 0.5);
    return hsl(hue, 0.8, light);
  }

  // Text that may hold a power such as x^ρ, drawn with the power raised. Left-aligned text only.
  function label(ctx, str, x, y) {
    const parts = str.split(/\^(ρ\u0304|ρ|β)/);
    if (parts.length === 1) { ctx.fillText(str, x, y); return; }
    const font = ctx.font, small = font.replace(/([\d.]+)px/, (_, v) => `${v * 0.8}px`);
    parts.forEach((t, i) => {
      ctx.font = i % 2 ? small : font;
      ctx.fillText(t, x, i % 2 ? y - 5 : y);
      x += ctx.measureText(t).width + (i % 2 ? 1 : 0);
    });
    ctx.font = font;
  }

  const api = { label, FONT, INK, prepare, ticks, fmt, axes, staircase, curve, fn, clip, hsl, phaseColour };
  root.Plot = api;
})(globalThis);
