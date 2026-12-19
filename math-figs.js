/* 中考数学专项练习 · 题目配图引擎
 * 说明：所有图都是按题目参数现算现画的内联 SVG，不依赖任何外部图片，
 *      离线双击也能显示；图形为示意图，标注的数字与题干完全一致。
 */
(function () {
  "use strict";
  var M = window.MATH = window.MATH || {};
  var F = M.FIG = {};

  var C = {
    ink: "#1F2329", soft: "#6B7280", faint: "#9AA0A6",
    line: "#CBD5E1", grid: "#EEF2F7",
    blue: "#1D4ED8", red: "#DC2626", green: "#15803D", orange: "#C2410C"
  };

  function wrap(w, h, inner) {
    return '<svg class="q-fig-svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h +
      '" fill="none" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + "</svg>";
  }
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 11) + '" fill="' + (o.fill || C.ink) +
      '" font-weight="' + (o.weight || 600) + '" text-anchor="' + (o.anchor || "middle") +
      '" font-family="system-ui,-apple-system,Segoe UI,Microsoft YaHei,sans-serif">' + s + "</text>";
  }
  function ln(x1, y1, x2, y2, o) {
    o = o || {};
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (o.stroke || C.line) +
      '" stroke-width="' + (o.w || 1.4) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") +
      (o.cap ? ' stroke-linecap="round"' : "") + "/>";
  }
  function dot(x, y, o) {
    o = o || {};
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (o.r || 3) + '" fill="' + (o.fill || C.blue) + '"/>';
  }
  function poly(pts, o) {
    o = o || {};
    return '<polygon points="' + pts.map(function (p) { return p[0] + "," + p[1]; }).join(" ") +
      '" fill="' + (o.fill || "none") + '" stroke="' + (o.stroke || C.ink) + '" stroke-width="' + (o.w || 1.5) +
      '" stroke-linejoin="round"/>';
  }
  function path(d, o) {
    o = o || {};
    return '<path d="' + d + '" fill="' + (o.fill || "none") + '" stroke="' + (o.stroke || C.ink) +
      '" stroke-width="' + (o.w || 1.5) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") + "/>";
  }

  /* ---------- 1. 数轴 ---------- */
  function numline(o) {
    o = o || {};
    var lo = o.lo != null ? o.lo : -8, hi = o.hi != null ? o.hi : 8;
    var W = 320, H = o.h || 78, pad = 22;
    var y = 44, sx = (W - pad * 2) / (hi - lo);
    var px = function (v) { return pad + (v - lo) * sx; };
    var s = "";
    var span = hi - lo;
    var step = span > 60 ? 20 : span > 30 ? 10 : span > 16 ? 5 : span > 10 ? 2 : 1;
    s += ln(pad - 6, y, W - pad + 6, y, { stroke: C.ink, w: 1.6, cap: 1 }) +
      path("M" + (W - pad + 6) + " " + y + " l-7 -4 l0 8 z", { fill: C.ink, stroke: C.ink });
    var v;
    for (v = Math.ceil(lo / step) * step; v <= hi; v += step) {
      if (Math.abs(v) < 1e-9) continue;
      s += ln(px(v), y - 4, px(v), y + 4, { stroke: C.line, w: 1.2 });
      s += t(px(v), y + 16, v, { size: 9.5, fill: C.faint });
    }
    s += ln(px(0), y - 5, px(0), y + 5, { stroke: C.ink, w: 1.3 });
    s += t(px(0) + 0.1, y + 18, "0", { size: 10.5 });
    (o.points || []).forEach(function (p) {
      var X = px(p.v);
      s += dot(X, y, { fill: p.color || C.red, r: 3.6 });
      s += t(X, y - 12, p.label, { size: 12, fill: p.color || C.red, weight: 700 });
      if (p.tick != null) s += ln(X, y - 6, X, y + 6, { stroke: p.color || C.red, w: 1.6 });
    });
    (o.spans || []).forEach(function (sp) {
      var x1 = px(sp.a), x2 = px(sp.b);
      s += ln(x1, y - 22, x2, y - 22, { stroke: sp.color || C.blue, w: 1.4, dash: "4 3" });
      s += t((x1 + x2) / 2, y - 27, sp.label, { size: 11, fill: sp.color || C.blue });
    });
    return wrap(W, H, s);
  }
  F.numline = numline;

  /* ---------- 2. 平面直角坐标系 ---------- */
  function axes(o) {
    o = o || {};
    var pad = 26, H = o.h || 210;
    var xr = o.xr || [-6, 6], yr = o.yr || [-5, 5];
    /* 先按纵向范围定出「一格多少像素」，横轴宽度由它反推，保证方格是正方形、
       且网格与坐标轴长度一致（否则会出现网格很窄、轴线很长、大量留白的怪图） */
    var sc = (H - pad * 2) / (yr[1] - yr[0]);
    var half = Math.max(Math.abs(xr[0]), Math.abs(xr[1]));
    var W = Math.round(half * sc * 2 + pad * 2);
    var cx = W / 2, cy = H - pad - (0 - yr[0]) * sc;
    var s = "";
    /* 网格 */
    for (var gx = -half; gx <= half; gx++) {
      var X = cx + gx * sc;
      s += ln(X, pad - 4, X, H - pad + 4, { stroke: C.grid, w: 1 });
    }
    for (var gy = yr[0]; gy <= yr[1]; gy++) {
      var Y = cy - gy * sc;
      s += ln(pad - 4, Y, W - pad + 4, Y, { stroke: C.grid, w: 1 });
    }
    /* 坐标轴（与网格同宽同高，末端出箭头） */
    s += ln(pad - 12, cy, W - pad + 12, cy, { stroke: C.ink, w: 1.4 }) +
      path("M" + (W - pad + 12) + " " + cy + " l-7 -3.5 l0 7 z", { fill: C.ink, stroke: C.ink });
    s += ln(cx, H - pad + 12, cx, pad - 12, { stroke: C.ink, w: 1.4 }) +
      path("M" + cx + " " + (pad - 12) + " l-3.5 7 l7 0 z", { fill: C.ink, stroke: C.ink });
    s += t(W - pad + 18, cy + 14, "x", { size: 11, fill: C.soft });
    s += t(cx - 12, pad - 6, "y", { size: 11, fill: C.soft });
    s += t(cx - 9, cy + 13, "O", { size: 10, fill: C.faint });
    return { s: s, X: function (v) { return cx + v * sc; }, Y: function (v) { return cy - v * sc; }, sc: sc, W: W, H: H, cx: cx, cy: cy };
  }

  /* 直线 y=kx+b（可带标注点） */
  function lineFig(k, b, pts) {
    var A = axes({ xr: [-6, 6], yr: [-6, 6], h: 220 });
    var s = A.s;
    var x1 = -6, x2 = 6, y1 = k * x1 + b, y2 = k * x2 + b;
    s += ln(A.X(x1), A.Y(y1), A.X(x2), A.Y(y2), { stroke: C.blue, w: 2 });
    (pts || []).forEach(function (p) {
      s += dot(A.X(p[0]), A.Y(p[1]), { fill: C.red, r: 3.4 });
      s += t(A.X(p[0]) + 12, A.Y(p[1]) - 8, p[2] || ("(" + p[0] + "," + p[1] + ")"), { size: 10.5, fill: C.red });
    });
    return wrap(A.W, A.H, s);
  }
  F.line = lineFig;

  /* 含参直线族：画两条不同 k 的直线，标出交点（不标注数值） */
  function familyFig(a, b) {
    var A = axes({ xr: [-6, 6], yr: [-6, 6], h: 220 });
    var s = A.s;
    [1, 2].forEach(function (k, i) {
      var x1 = -6, x2 = 6;
      var y1 = k * x1 - a * k + b, y2 = k * x2 - a * k + b;
      s += ln(A.X(x1), A.Y(y1), A.X(x2), A.Y(y2), { stroke: i ? "#93C5FD" : C.blue, w: 1.8, dash: i ? "6 4" : "" });
    });
    s += dot(A.X(a), A.Y(b), { fill: C.red, r: 3.6 });
    s += t(A.X(a) + 24, A.Y(b) - 8, "定点？", { size: 10.5, fill: C.red });
    return wrap(A.W, A.H, s);
  }
  F.family = familyFig;

  /* 抛物线 y=a x² + b x + c（可标对称轴、顶点、区间）
     画不进去的（顶点跑出视野、开口太陡）一律返回空串，宁可不画也不画一张误导人的图 */
  function paraFig(a, b, c, opt) {
    opt = opt || {};
    var x0 = -b / (2 * a), y0 = c - b * b / (4 * a);
    var half = 6, ymin = 0, ymax = 0;
    for (var xx = -half; xx <= half + 1e-9; xx += 0.25) {
      var yy = a * xx * xx + b * xx + c;
      if (yy < ymin) ymin = yy;
      if (yy > ymax) ymax = yy;
    }
    ymin = Math.min(ymin, y0); ymax = Math.max(ymax, y0);
    var lim = Math.max(Math.abs(ymin), Math.abs(ymax)) + 1;
    if (Math.abs(x0) > half - 1 || lim > 14) return "";
    var yr = [-Math.ceil(lim), Math.ceil(lim)];
    var A = axes({ xr: [-half, half], yr: yr, h: 230 });
    var s = A.s;
    var d = "";
    for (var x = -half; x <= half + 1e-9; x += 0.1) {
      var y = a * x * x + b * x + c;
      if (y < yr[0] || y > yr[1]) { d = ""; continue; }
      d += (d ? " L" : "M") + A.X(x).toFixed(1) + " " + A.Y(y).toFixed(1);
    }
    s += path(d, { stroke: C.orange, w: 2 });
    if (opt.axis != null) {
      s += ln(A.X(opt.axis), A.H - 26, A.X(opt.axis), 22, { stroke: C.green, w: 1.2, dash: "5 4" });
      s += t(A.X(opt.axis) + 22, 26, opt.axisText || ("x=" + opt.axis), { size: 10.5, fill: C.green });
    }
    (opt.pts || []).forEach(function (p) {
      s += dot(A.X(p[0]), A.Y(p[1]), { fill: C.red, r: 3.4 });
      s += t(A.X(p[0]) + 14, A.Y(p[1]) - 8, p[2], { size: 10.5, fill: C.red });
    });
    return wrap(A.W, A.H, s);
  }
  F.para = paraFig;

  /* 反比例函数 y=k/x */
  function hyperFig(k, pt) {
    /* 纵轴范围跟着标注点走，避免 (3,7) 这种点被画到坐标区外面 */
    var lim = 6;
    (pt || []).forEach(function (p) { lim = Math.max(lim, Math.abs(p[1]) + 1); });
    lim = Math.ceil(lim);
    var A = axes({ xr: [-6, 6], yr: [-lim, lim], h: 220 });
    var s = A.s;
    ["p", "n"].forEach(function (sign) {
      var d = "";
      var sg = sign === "p" ? 1 : -1;
      for (var x = 0.35; x <= 6; x += 0.12) {
        var y = sg * k / x;
        if (Math.abs(y) > lim) { d = ""; continue; }
        d += (d ? " L" : "M") + A.X(sg * x).toFixed(1) + " " + A.Y(y).toFixed(1);
      }
      s += path(d, { stroke: C.blue, w: 1.8 });
    });
    (pt || []).forEach(function (p) {
      s += dot(A.X(p[0]), A.Y(p[1]), { fill: C.red, r: 3.4 });
      s += t(A.X(p[0]) + 14, A.Y(p[1]) - 8, p[2] || ("(" + p[0] + "," + p[1] + ")"), { size: 10.5, fill: C.red });
    });
    return wrap(A.W, A.H, s);
  }
  F.hyper = hyperFig;

  /* 三角形（按角度示意，边不按比例） */
  function triFig(o) {
    o = o || {};
    var W = 300, H = 190;
    var A = [150, 26], B = [26, 160], Cc = [274, 160];
    if (o.shape === "iso") { A = [150, 24]; B = [60, 162]; Cc = [240, 162]; }
    if (o.shape === "right") { A = [40, 30]; B = [40, 160]; Cc = [250, 160]; }
    var s = poly([A, B, Cc], { stroke: C.ink, w: 1.8 });
    function lab(P, txt, dx, dy) { return t(P[0] + dx, P[1] + dy, txt, { size: 12, weight: 800, fill: C.blue }); }
    s += lab(A, "A", 0, -8) + lab(B, "B", -2, 18) + lab(Cc, "C", 4, 18);
    (o.marks || []).forEach(function (m) {
      s += t(m.x, m.y, m.txt, { size: 10.5, fill: m.color || C.soft, anchor: m.anchor || "middle" });
    });
    (o.rightAngleAtB) && (s += path("M" + (B[0] + 14) + " " + B[1] + " l0 -14 l14 0", { stroke: C.soft, w: 1.2 }));
    (o.extra || []).forEach(function (e) {
      if (e.type === "line") s += ln(e.x1, e.y1, e.x2, e.y2, { stroke: e.color || C.green, w: 1.4, dash: e.dash });
      if (e.type === "dot") s += dot(e.x, e.y, { fill: e.color || C.green });
      if (e.type === "text") s += t(e.x, e.y, e.txt, { size: 10.5, fill: e.color || C.green });
    });
    return wrap(W, H, s);
  }
  F.tri = triFig;

  /* 直角三角形（两直角边标注） */
  function rightTriFig(aTxt, bTxt, hTxt) {
    var W = 300, H = 190, A = [46, 30], B = [46, 158], Cc = [252, 158];
    var s = poly([A, B, Cc], { stroke: C.ink, w: 1.8 });
    s += path("M" + (B[0] + 14) + " " + B[1] + " l0 -14 l14 0", { stroke: C.soft, w: 1.2 });
    s += t(A[0] + 2, A[1] - 8, "A", { size: 12, weight: 800, fill: C.blue });
    s += t(B[0] - 12, B[1] + 4, "B", { size: 12, weight: 800, fill: C.blue });
    s += t(Cc[0] + 10, Cc[1] + 4, "C", { size: 12, weight: 800, fill: C.blue });
    if (aTxt) s += t(A[0] - 16, (A[1] + B[1]) / 2, aTxt, { size: 11, fill: C.soft });
    if (bTxt) s += t((B[0] + Cc[0]) / 2, B[1] + 16, bTxt, { size: 11, fill: C.soft });
    /* 斜边上的高：从直角顶点 B 向斜边 AC 作垂线，标出垂足与直角标记，文字放在垂线左侧不压斜边 */
    if (hTxt) {
      var vx = Cc[0] - A[0], vy = Cc[1] - A[1], vv = vx * vx + vy * vy;
      var tt = ((B[0] - A[0]) * vx + (B[1] - A[1]) * vy) / vv;
      var F = [A[0] + tt * vx, A[1] + tt * vy];
      var len = Math.sqrt(vv), ux = vx / len, uy = vy / len;
      s += ln(B[0], B[1], F[0], F[1], { stroke: C.green, w: 1.4, dash: "5 3" });
      s += dot(F[0], F[1], { fill: C.green, r: 2.4 });
      /* 垂足处的直角小方块 */
      s += path("M" + (F[0] - ux * 10 - uy * 0) + " " + (F[1] - uy * 10) +
        " l" + (-uy * 10).toFixed(1) + " " + (ux * 10).toFixed(1) +
        " l" + (ux * 10).toFixed(1) + " " + (uy * 10).toFixed(1), { stroke: C.soft, w: 1.1 });
      var mx = (B[0] + F[0]) / 2, my = (B[1] + F[1]) / 2;
      s += t(mx + 56, my + 2, hTxt, { size: 11, fill: C.red });
    }
    return wrap(W, H, s);
  }
  F.rightTri = rightTriFig;

  /* 平行四边形 */
  /* 平行四边形 */
  function parallelogramFig(angleTxt) {
    var W = 300, H = 180, pts = [[62, 40], [232, 40], [262, 150], [32, 150]];
    var s = poly(pts, { stroke: C.ink, w: 1.8 });
    s += t(62, 30, "A", { size: 12, weight: 800, fill: C.blue }) + t(236, 30, "B", { size: 12, weight: 800, fill: C.blue });
    s += t(272, 164, "C", { size: 12, weight: 800, fill: C.blue }) + t(22, 164, "D", { size: 12, weight: 800, fill: C.blue });
    if (angleTxt) s += t(96, 62, angleTxt, { size: 11, fill: C.red });
    return wrap(W, H, s);
  }
  F.parallelogram = parallelogramFig;

  /* 圆（带直径或半径） */
  function circleFig(o) {
    o = o || {};
    var W = 260, H = 200, cx = 130, cy = 100, r = o.r || 72;
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" stroke="' + C.ink + '" stroke-width="1.8" fill="none"/>';
    s += dot(cx, cy, { fill: C.ink, r: 2.6 }) + t(cx + 10, cy - 6, "O", { size: 11, fill: C.soft });
    if (o.diameter) {
      s += ln(cx - r, cy, cx + r, cy, { stroke: C.blue, w: 1.6 });
      s += dot(cx - r, cy, { fill: C.blue }) + dot(cx + r, cy, { fill: C.blue });
      s += t(cx - r - 4, cy - 10, "A", { size: 11, fill: C.blue }) + t(cx + r + 4, cy - 10, "B", { size: 11, fill: C.blue });
      if (o.label) s += t(cx, cy + 22, o.label, { size: 11, fill: C.red });
    }
    (o.marks || []).forEach(function (m) { s += t(m.x, m.y, m.txt, { size: 10.5, fill: m.color || C.soft }); });
    return wrap(W, H, s);
  }
  F.circle = circleFig;

  /* 圆与圆周角：圆心 O、A B 在圆上、C 在圆上 */
  function circleAngleFig(centerDeg) {
    var W = 300, H = 220, cx = 150, cy = 112, r = 78;
    var rad = function (d) { return (d - 90) * Math.PI / 180; };
    var P = function (d) { return [cx + r * Math.cos(rad(d)), cy + r * Math.sin(rad(d))]; };
    var half = (centerDeg || 100) / 2;
    var A = P(-half), B = P(half), Cp = P(200);
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" stroke="' + C.ink + '" stroke-width="1.8" fill="none"/>';
    s += dot(cx, cy, { fill: C.ink, r: 2.6 }) + t(cx + 10, cy + 14, "O", { size: 11, fill: C.soft });
    s += ln(cx, cy, A[0], A[1], { stroke: C.blue, w: 1.5 }) + ln(cx, cy, B[0], B[1], { stroke: C.blue, w: 1.5 });
    s += ln(Cp[0], Cp[1], A[0], A[1], { stroke: C.red, w: 1.5 }) + ln(Cp[0], Cp[1], B[0], B[1], { stroke: C.red, w: 1.5 });
    s += dot(A[0], A[1], { fill: C.blue }) + dot(B[0], B[1], { fill: C.blue }) + dot(Cp[0], Cp[1], { fill: C.red });
    s += t(A[0] - 10, A[1] - 4, "A", { size: 11, fill: C.blue }) + t(B[0] + 10, B[1] - 4, "B", { size: 11, fill: C.blue });
    s += t(Cp[0], Cp[1] + 16, "C", { size: 11, fill: C.red });
    s += t(cx, cy - 12, "∠AOB", { size: 10, fill: C.blue });
    s += t(Cp[0], Cp[1] - 12, "∠ACB", { size: 10, fill: C.red });
    return wrap(W, H, s);
  }
  F.circleAngle = circleAngleFig;

  /* 垂径：圆 + 弦 + 弦心距 */
  function chordFig(Rtxt, dtxt) {
    var W = 280, H = 220, cx = 140, cy = 110, r = 80;
    var yc = cy + 34, half = Math.sqrt(r * r - 34 * 34);
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" stroke="' + C.ink + '" stroke-width="1.8" fill="none"/>';
    s += ln(cx - half, yc, cx + half, yc, { stroke: C.blue, w: 1.8 });
    s += ln(cx, cy, cx, yc, { stroke: C.red, w: 1.5, dash: "5 4" });
    s += path("M" + (cx - 12) + " " + (yc - 12) + " l12 0 l0 12", { stroke: C.soft, w: 1.2 });
    s += dot(cx, cy, { fill: C.ink, r: 2.6 }) + t(cx + 10, cy + 14, "O", { size: 11, fill: C.soft });
    s += dot(cx - half, yc, { fill: C.blue }) + dot(cx + half, yc, { fill: C.blue });
    s += t(cx - half - 12, yc + 4, "A", { size: 11, fill: C.blue }) + t(cx + half + 12, yc + 4, "B", { size: 11, fill: C.blue });
    s += t(cx + 16, (cy + yc) / 2, dtxt || "d", { size: 11, fill: C.red });
    if (Rtxt) s += ln(cx, cy, cx + r * 0.72, cy - r * 0.69, { stroke: C.line, w: 1.1, dash: "4 3" }) +
      t(cx + r * 0.5, cy - r * 0.62, Rtxt, { size: 10.5, fill: C.soft });
    return wrap(W, H, s);
  }
  F.chord = chordFig;

  /* 扇形 */
  function sectorFig(deg) {
    var W = 260, H = 210, cx = 130, cy = 150, r = 92;
    var d0 = -90, d1 = -90 + (deg || 90);
    var rad = function (d) { return d * Math.PI / 180; };
    var x0 = cx + r * Math.cos(rad(-90)), y0 = cy + r * Math.sin(rad(-90));
    var x1 = cx + r * Math.cos(rad(d1)), y1 = cy + r * Math.sin(rad(d1));
    var large = (d1 - d0) > 180 ? 1 : 0;
    var s = path("M" + cx + " " + cy + " L" + x0 + " " + y0 + " A" + r + " " + r + " 0 " + large + " 1 " + x1 + " " + y1 + " Z",
      { fill: "rgba(37,99,235,.10)", stroke: C.blue, w: 1.8 });
    s += dot(cx, cy, { fill: C.ink, r: 2.6 }) + t(cx - 6, cy + 16, "O", { size: 11, fill: C.soft });
    s += t(cx + 26, cy - 10, (deg || 90) + "°", { size: 11, fill: C.red });
    s += t((cx + x0) / 2 - 14, (cy + y0) / 2, "r", { size: 11, fill: C.soft });
    return wrap(W, H, s);
  }
  F.sector = sectorFig;

  /* 切线 PA、PB */
  function tangentFig(pDeg) {
    /* ∠APB 很小的时候，切点 P 会离圆非常远（OP=r/sin(∠APB/2)），画进一张小图必然失真。
       这时宁可不画，也不画一张「P 落在圆上」的错图 */
    if (!pDeg || pDeg < 90) return "";
    var W = 300, H = 220, cx = 150, cy = 150, r = 66;
    var rad = function (d) { return d * Math.PI / 180; };
    var half = (pDeg || 60) / 2;
    var A = [cx - r * Math.sin(rad(half)), cy - r * Math.cos(rad(half))];
    var B = [cx + r * Math.sin(rad(half)), cy - r * Math.cos(rad(half))];
    var P = [cx, cy - r / Math.cos(rad(half))];
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" stroke="' + C.ink + '" stroke-width="1.8" fill="none"/>';
    s += ln(P[0], P[1], A[0], A[1], { stroke: C.blue, w: 1.8 }) + ln(P[0], P[1], B[0], B[1], { stroke: C.blue, w: 1.8 });
    s += ln(cx, cy, A[0], A[1], { stroke: C.line, w: 1.2, dash: "4 3" }) + ln(cx, cy, B[0], B[1], { stroke: C.line, w: 1.2, dash: "4 3" });
    s += dot(cx, cy, { fill: C.ink, r: 2.6 }) + t(cx + 10, cy + 14, "O", { size: 11, fill: C.soft });
    s += t(P[0], P[1] - 8, "P", { size: 11, fill: C.ink, weight: 800 });
    s += t(A[0] - 12, A[1] - 4, "A", { size: 11, fill: C.blue }) + t(B[0] + 12, B[1] - 4, "B", { size: 11, fill: C.blue });
    s += t(P[0] + 30, P[1] + 18, (pDeg || 60) + "°", { size: 10.5, fill: C.red });
    return wrap(W, H, s);
  }
  F.tangent = tangentFig;

  /* 正方形 + 四分之一圆（阴影） */
  function squareQuarterFig() {
    var W = 260, H = 210, x = 52, y = 26, a = 132;
    var s = '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + a + '" fill="rgba(29,78,216,.10)" stroke="' + C.ink + '" stroke-width="1.8"/>';
    s += path("M" + x + " " + (y + a) + " A" + a + " " + a + " 0 0 1 " + (x + a) + " " + y, { stroke: C.blue, w: 1.6 });
    s += t(x - 10, y - 6, "A", { size: 11, weight: 800, fill: C.blue });
    s += t(x + a + 10, y - 6, "B", { size: 11, weight: 800, fill: C.blue });
    s += t(x + a + 10, y + a + 6, "C", { size: 11, weight: 800, fill: C.blue });
    s += t(x - 10, y + a + 6, "D", { size: 11, weight: 800, fill: C.blue });
    s += t(x + a / 2, y + a + 22, "边长 a", { size: 10.5, fill: C.soft });
    return wrap(W, H, s);
  }
  F.squareQuarter = squareQuarterFig;

  /* 圆内接正方形 */
  function circleSquareFig() {
    var W = 240, H = 210, cx = 120, cy = 105, r = 82;
    var d = r / Math.SQRT2;
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="rgba(29,78,216,.08)" stroke="' + C.ink + '" stroke-width="1.8"/>';
    s += poly([[cx - d, cy - d], [cx + d, cy - d], [cx + d, cy + d], [cx - d, cy + d]], { stroke: C.blue, w: 1.6, fill: "#fff" });
    s += ln(cx - r, cy, cx + r, cy, { stroke: C.line, w: 1, dash: "4 3" });
    s += t(cx, cy + r + 16, "半径 r", { size: 10.5, fill: C.soft });
    return wrap(W, H, s);
  }
  F.circleSquare = circleSquareFig;

  /* 柱状图 */
  function barsFig(items) {
    var W = 300, H = 180, pad = 30, base = H - 28, max = 0;
    items.forEach(function (it) { max = Math.max(max, it.v); });
    var bw = (W - pad * 2) / items.length * 0.56, step = (W - pad * 2) / items.length;
    var s = ln(pad, base, W - pad + 6, base, { stroke: C.ink, w: 1.4 });
    items.forEach(function (it, i) {
      var h = (base - 26) * it.v / (max || 1);
      var x = pad + step * i + (step - bw) / 2;
      s += '<rect x="' + x + '" y="' + (base - h) + '" width="' + bw + '" height="' + h + '" rx="3" fill="' + (it.fill || "#93C5FD") + '" stroke="' + (it.stroke || C.blue) + '" stroke-width="1.2"/>';
      s += t(x + bw / 2, base - h - 6, it.v, { size: 10.5, fill: C.ink, weight: 700 });
      s += t(x + bw / 2, base + 14, it.label, { size: 10.5, fill: C.soft });
    });
    return wrap(W, H, s);
  }
  F.bars = barsFig;

  /* 相似三角形（一大一小） */
  function similarFig(k) {
    var W = 300, H = 190;
    var A = [26, 152], B = [122, 152], Cc = [74, 62];
    var s = poly([A, B, Cc], { stroke: C.ink, w: 1.8 });
    var f = 1 / (k || 2);
    var A2 = [176, 168], B2 = [176 + 120, 168], C2 = [176 + 60, 168 - 90 * f - 20];
    s += poly([A2, B2, C2], { stroke: C.blue, w: 1.8 });
    s += t(A[0] - 8, A[1] + 12, "A", { size: 11, weight: 800, fill: C.ink }) + t(B[0] + 8, B[1] + 12, "B", { size: 11, weight: 800, fill: C.ink }) + t(Cc[0], Cc[1] - 8, "C", { size: 11, weight: 800, fill: C.ink });
    s += t(A2[0] - 8, A2[1] + 12, "D", { size: 11, weight: 800, fill: C.blue }) + t(B2[0] + 8, B2[1] + 12, "E", { size: 11, weight: 800, fill: C.blue }) + t(C2[0], C2[1] - 8, "F", { size: 11, weight: 800, fill: C.blue });
    s += t(74, 178, "△ABC", { size: 10, fill: C.faint }) + t(236, 186, "△DEF", { size: 10, fill: C.faint });
    return wrap(W, H, s);
  }
  F.similar = similarFig;

  /* 仰角测高 */
  function elevationFig(deg, distTxt) {
    var W = 300, H = 200, gx = 26, gy = 168, bx = 246, by = 168;
    var rad = (deg || 45) * Math.PI / 180;
    var h = Math.min(120, (bx - gx) * Math.tan(rad));
    var s = ln(gx, gy, bx, gy, { stroke: C.ink, w: 1.6 }) + ln(bx, gy, bx, gy - h, { stroke: C.blue, w: 1.8 });
    s += ln(gx, gy, bx, gy - h, { stroke: C.red, w: 1.4, dash: "5 4" });
    s += path("M" + (gx + 26) + " " + gy + " A 26 26 0 0 0 " + (gx + 26 * Math.cos(rad)) + " " + (gy - 26 * Math.sin(rad)), { stroke: C.soft, w: 1.2 });
    s += t(gx + 40, gy - 8, (deg || 45) + "°", { size: 10.5, fill: C.red });
    s += t((gx + bx) / 2, gy + 16, distTxt || "", { size: 10.5, fill: C.soft });
    s += t(bx + 16, gy - h / 2, "楼高", { size: 10.5, fill: C.blue, anchor: "start" });
    return wrap(W, H, s);
  }
  F.elevation = elevationFig;

  /* 菱形（两条对角线） */
  function rhombusFig() {
    var W = 280, H = 190, cx = 140, cy = 95;
    var pts = [[cx, cy - 72], [cx + 96, cy], [cx, cy + 72], [cx - 96, cy]];
    var s = poly(pts, { stroke: C.ink, w: 1.8 });
    s += ln(pts[0][0], pts[0][1], pts[2][0], pts[2][1], { stroke: C.blue, w: 1.4, dash: "5 4" });
    s += ln(pts[1][0], pts[1][1], pts[3][0], pts[3][1], { stroke: C.blue, w: 1.4, dash: "5 4" });
    s += t(cx + 14, cy - 36, "d₁", { size: 11, fill: C.blue });
    s += t(cx + 52, cy + 4, "d₂", { size: 11, fill: C.blue });
    s += t(cx, cy - 80, "A", { size: 11, weight: 800, fill: C.ink }) + t(cx + 106, cy + 4, "B", { size: 11, weight: 800, fill: C.ink });
    s += t(cx, cy + 88, "C", { size: 11, weight: 800, fill: C.ink }) + t(cx - 106, cy + 4, "D", { size: 11, weight: 800, fill: C.ink });
    return wrap(W, H, s);
  }
  F.rhombus = rhombusFig;
})();