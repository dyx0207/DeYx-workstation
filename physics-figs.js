/* 中考物理专项练习 · 题目配图引擎
 * 说明：电路图与受力图全部按题目给的数据现算现画（内联 SVG），
 *      不联网、不加载外部图片，离线双击也能正常显示。
 */
(function () {
  "use strict";
  var PHY = window.PHY = window.PHY || {};
  var F = PHY.FIG = {};

  var C = {
    ink: "#1F2329", soft: "#6B7280", faint: "#9AA0A6",
    wire: "#2B3445", line: "#CBD5E1",
    blue: "#1D4ED8", red: "#DC2626", green: "#15803D", orange: "#C2410C", purple: "#6D28D9"
  };

  function wrap(w, h, inner) {
    return '<svg class="q-fig-svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h +
      '" fill="none" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + "</svg>";
  }
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 11) + '" fill="' + (o.fill || C.ink) +
      '" font-weight="' + (o.weight || 600) + '" text-anchor="' + (o.anchor || "middle") +
      '"' + (o.halo ? ' stroke="#fff" stroke-width="3.4" paint-order="stroke"' : "") +
      ' font-family="system-ui,-apple-system,Segoe UI,Microsoft YaHei,sans-serif">' + s + "</text>";
  }
  function ln(x1, y1, x2, y2, o) {
    o = o || {};
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (o.stroke || C.wire) +
      '" stroke-width="' + (o.w || 1.6) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") +
      (o.cap ? ' stroke-linecap="round"' : "") + "/>";
  }
  function wire(pts, o) {
    var d = "";
    for (var i = 0; i < pts.length; i++) d += (i ? " L" : "M") + pts[i][0] + " " + pts[i][1];
    return '<path d="' + d + '" stroke="' + ((o && o.stroke) || C.wire) + '" stroke-width="' + ((o && o.w) || 1.6) +
      '" fill="none"' + ((o && o.dash) ? ' stroke-dasharray="' + o.dash + '"' : "") + "/>";
  }
  function rect(x, y, w, h, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.rx == null ? 2 : o.rx) +
      '" fill="' + (o.fill || "#fff") + '" stroke="' + (o.stroke || C.wire) + '" stroke-width="' + (o.w || 1.6) + '"/>';
  }
  function circle(cx, cy, r, o) {
    o = o || {};
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (o.fill || "#fff") +
      '" stroke="' + (o.stroke || C.wire) + '" stroke-width="' + (o.w || 1.6) + '"/>';
  }
  function dot(x, y, o) {
    o = o || {};
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (o.r || 3) + '" fill="' + (o.fill || C.ink) + '"/>';
  }
  function poly(pts, o) {
    o = o || {};
    var d = "";
    for (var i = 0; i < pts.length; i++) d += (i ? " L" : "M") + pts[i][0] + " " + pts[i][1];
    return '<path d="' + d + ' Z" fill="' + (o.fill || "none") + '" stroke="' + (o.stroke || C.ink) +
      '" stroke-width="' + (o.w || 1.6) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") + "/>";
  }
  /* 带箭头的力：从 (x1,y1) 指向 (x2,y2) */
  function arrow(x1, y1, x2, y2, o) {
    o = o || {};
    var col = o.color || C.red, w = o.w || 2;
    var a = Math.atan2(y2 - y1, x2 - x1), h = o.head || 7.5;
    var s = '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + (x2 - Math.cos(a) * h * 0.8) + '" y2="' + (y2 - Math.sin(a) * h * 0.8) +
      '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    var p1 = [x2, y2];
    var p2 = [x2 - Math.cos(a - 0.42) * h, y2 - Math.sin(a - 0.42) * h];
    var p3 = [x2 - Math.cos(a + 0.42) * h, y2 - Math.sin(a + 0.42) * h];
    s += '<path d="M' + p1[0] + " " + p1[1] + " L" + p2[0].toFixed(1) + " " + p2[1].toFixed(1) + " L" + p3[0].toFixed(1) + " " + p3[1].toFixed(1) +
      ' Z" fill="' + col + '"/>';
    return s;
  }
  /* 电池（横放在导线上，x 为左极板位置） */
  function batteryH(x, y, label) {
    var s = ln(x, y - 11, x, y + 11, { w: 2.4 }) + ln(x + 9, y - 6, x + 9, y + 6, { w: 2.4 });
    s += ln(x - 8, y, x, y) + ln(x + 9, y, x + 17, y);
    if (label) s += t(x + 4, y + 26, label, { size: 10.5, fill: C.soft });
    return s;
  }
  /* 电阻（横放） */
  function resistorH(x, y, w, label) {
    var s = rect(x, y - 11, w, 22, { fill: "#fff", stroke: C.wire, w: 1.8, rx: 3 });
    if (label) s += t(x + w / 2, y - 18, label, { size: 10.5, fill: C.blue });
    return s;
  }
  /* 开关 */
  function switchSW(x, y, closed) {
    var s = ln(x, y, x + 8, y) + ln(x + 30, y, x + 38, y);
    s += dot(x + 8, y, { r: 3 }) + dot(x + 30, y, { r: 3 });
    s += ln(x + 8, y, closed ? x + 30 : x + 27, closed ? y : y - 13, { w: 2 });
    s += t(x + 19, y - 19, "S", { size: 10.5, fill: C.soft });
    return s;
  }
  /* 灯泡 */
  function lamp(cx, cy, label) {
    var s = circle(cx, cy, 13, { w: 1.8 });
    s += ln(cx - 9, cy - 9, cx + 9, cy + 9, { w: 1.3 }) + ln(cx + 9, cy - 9, cx - 9, cy + 9, { w: 1.3 });
    if (label) s += t(cx, cy - 20, label, { size: 10.5, fill: C.ink });
    return s;
  }
  /* 电表 */
  function meter(cx, cy, letter) {
    return circle(cx, cy, 12, { w: 1.8 }) + t(cx, cy + 4, letter, { size: 12, weight: 800, fill: C.wire });
  }

  /* ---------------- 1. 串联电路 ---------------- */
  F.series = function (R1, R2, U, hasA) {
    var W = 300, H = 178, x1 = 38, x2 = 258, yT = 56, yB = 140;
    var s = wire([[x1, yT], [x2, yT], [x2, yB], [x1, yB], [x1, yT]]);
    s += switchSW(58, yT);
    s += resistorH(112, yT, 50, "R1=" + R1 + "Ω");
    s += resistorH(184, yT, 50, "R2=" + R2 + "Ω");
    s += batteryH(142, yB, "U=" + U + "V");
    if (hasA) s += meter(x1, 98, "A");
    return wrap(W, H, s);
  };

  /* ---------------- 1b. 串联 + 开关与 R2 并联 ---------------- */
  F.seriesS = function (R1, R2, U) {
    var W = 300, H = 190, x1 = 38, x2 = 258, yT = 56, yB = 148;
    var s = wire([[x1, yT], [x2, yT], [x2, yB], [x1, yB], [x1, yT]]);
    s += resistorH(72, yT, 46, "R1=" + R1 + "Ω");
    s += resistorH(176, yT, 50, "R2=" + R2 + "Ω");
    s += batteryH(142, yB, "U=" + U + "V");
    /* 开关与 R2 并联（接点在 R2 两侧的导线上） */
    var a = 166, b = 236, ys = 112;
    s += dot(a, yT, { r: 3 }) + dot(b, yT, { r: 3 });
    s += wire([[a, yT], [a, ys], [a + 6, ys]]);
    s += wire([[a + 32, ys], [b, ys], [b, yT]]);
    s += dot(a + 6, ys, { r: 3 }) + dot(a + 28, ys, { r: 3 });
    s += ln(a + 6, ys, a + 26, ys - 13, { w: 2 });
    s += t(a + 18, ys + 18, "S", { size: 10.5, fill: C.blue });
    return wrap(W, H, s);
  };

  /* ---------------- 2b. 先并后串（混联） ---------------- */
  F.mixed = function (R1, R2, R3) {
    var W = 312, H = 194, yT = 56, yB = 158, yM = 104, xL = 40, xR = 272;
    var s = wire([[xL, yT], [xR, yT], [xR, yB], [xL, yB], [xL, yT]]);
    s += resistorH(60, yT, 44, "R3=" + R3 + "Ω");
    var a = 118, b = 232;
    s += dot(a, yT, { r: 3 }) + dot(b, yT, { r: 3 });
    s += wire([[a, yT], [a, yM], [b, yM], [b, yT]]);
    s += dot(a, yM, { r: 3 }) + dot(b, yM, { r: 3 });
    s += resistorH(148, yT, 54, "R1=" + R1 + "Ω");
    s += resistorH(148, yM, 54, "R2=" + R2 + "Ω");
    s += batteryH(140, yB, "电源");
    return wrap(W, H, s);
  };

  /* ---------------- 2. 并联电路 ---------------- */
  F.parallel = function (R1, R2, U) {
    var W = 300, H = 196, xL = 56, xR = 252, yT = 62, yM = 108, yB = 168;
    var s = wire([[xL, yT], [xL, yB], [xR, yB], [xR, yT]]);
    s += wire([[xL, yT], [xR, yT]]);
    s += wire([[xL, yM], [xR, yM]]);
    s += dot(xL, yT, { r: 3 }) + dot(xR, yT, { r: 3 }) + dot(xL, yM, { r: 3 }) + dot(xR, yM, { r: 3 });
    s += resistorH(120, yT, 56, "R1=" + R1 + "Ω");
    s += resistorH(120, yM, 56, "R2=" + R2 + "Ω");
    s += batteryH(138, yB, "U=" + U + "V");
    return wrap(W, H, s);
  };

  /* ---------------- 3. 欧姆定律：电流表串联、电压表并联 ---------------- */
  F.meter = function (R, U) {
    var W = 300, H = 200, x1 = 48, x2 = 252, yT = 52, yB = 146;
    var s = wire([[x1, yT], [x2, yT], [x2, yB], [x1, yB], [x1, yT]]);
    s += resistorH(126, yT, 60, "R=" + R + "Ω");
    s += batteryH(140, yB, "U=" + U + "V");
    s += meter(x1, 100, "A");
    /* 电压表并联在 R 两端 */
    s += wire([[126, yT], [126, 108], [138, 108]]);
    s += wire([[186, yT], [186, 108], [162, 108]]);
    s += meter(150, 108, "V");
    return wrap(W, H, s);
  };

  /* ---------------- 4. 滑动变阻器 ---------------- */
  F.rheostat = function (Rmax, R0) {
    var W = 300, H = 186;
    var s = wire([[40, 130], [74, 130]]);
    s += rect(74, 96, 168, 34, { fill: "#F7F9FC", stroke: C.wire, w: 1.8, rx: 4 });
    /* 线圈 */
    var coil = "";
    for (var i = 0; i < 13; i++) {
      var x = 84 + i * 12;
      coil += (i ? " L" : "M") + x + " 122 L" + (x + 6) + " 104";
    }
    s += '<path d="' + coil + '" stroke="' + C.orange + '" stroke-width="1.5" fill="none"/>';
    /* 滑片 */
    s += ln(158, 60, 158, 96, { w: 2, stroke: C.blue });
    s += arrow(158, 62, 158, 92, { color: C.blue, w: 0, head: 9 });
    s += t(158, 52, "滑片 P", { size: 10.5, fill: C.blue });
    /* 四个接线柱 */
    var tp = [[74, 96, "C"], [242, 96, "D"], [74, 130, "A"], [242, 130, "B"]];
    for (var k = 0; k < tp.length; k++) {
      s += circle(tp[k][0], tp[k][1], 4, { fill: "#fff", w: 1.8 });
      s += t(tp[k][0] + (k < 2 ? 8 : -8), tp[k][1] + (k < 2 ? -9 : 17), tp[k][2], { size: 10, fill: C.soft });
    }
    s += ln(242, 130, 268, 130) + ln(268, 130, 268, 170) + ln(268, 170, 40, 170) + ln(40, 170, 40, 130);
    return wrap(W, H, s);
  };

  /* ---------------- 5. 故障判断：两灯串联 + 电压表并在 L1 ---------------- */
  F.fault = function (U) {
    var W = 300, H = 188, x1 = 44, x2 = 258, yT = 54, yB = 142;
    var s = wire([[x1, yT], [x2, yT], [x2, yB], [x1, yB], [x1, yT]]);
    s += lamp(112, yT, "L1");
    s += lamp(200, yT, "L2");
    s += batteryH(144, yB, "U=" + U + "V");
    /* 电压表并联在 L1 两端：两条引线分别从 L1 的两个接线端向下 */
    s += wire([[99, yT], [99, 114], [138, 114]]);
    s += wire([[125, yT], [125, 114], [162, 114]]);
    s += meter(150, 114, "V");
    return wrap(W, H, s);
  };

  /* ---------------- 6. 水平面物块受力 ---------------- */
  F.block = function (Flabel, flabel) {
    var W = 280, H = 190;
    var s = ln(24, 158, 256, 158, { w: 2, stroke: C.ink });
    for (var x = 30; x < 256; x += 16) s += ln(x, 158, x - 8, 168, { w: 1, stroke: C.line });
    s += rect(108, 96, 74, 62, { fill: "rgba(29,78,216,.06)", stroke: C.ink, w: 1.8, rx: 3 });
    s += dot(145, 127, { r: 3.2 });
    s += arrow(145, 127, 145, 156, { color: C.red });
    s += t(160, 166, "G", { size: 11, fill: C.red });
    s += arrow(145, 127, 145, 76, { color: C.green });
    s += t(156, 78, "N", { size: 11, fill: C.green });
    s += arrow(182, 118, 244, 118, { color: C.blue });
    s += t(238, 110, Flabel || "F", { size: 11, fill: C.blue });
    if (flabel) {
      s += arrow(108, 136, 46, 136, { color: C.orange });
      s += t(58, 128, flabel, { size: 11, fill: C.orange });
    }
    return wrap(W, H, s);
  };

  /* ---------------- 7. 斜面 ---------------- */
  F.incline = function (h, L, G) {
    var W = 300, H = 200;
    var x0 = 46, y0 = 168, x1 = 262, y1 = 168;
    var ang = Math.atan2(h, Math.sqrt(Math.max(L * L - h * h, 0.0001)));
    var yTop = y0 - Math.tan(ang) * (x1 - x0);
    if (!isFinite(yTop) || yTop < 26) yTop = 26;
    var s = poly([[x0, y0], [x1, y1], [x1, yTop]], { fill: "rgba(107,114,128,.07)", stroke: C.ink, w: 1.8 });
    /* 倾角弧线 */
    s += '<path d="M' + (x0 + 46) + " " + y0 + " A46 46 0 0 0 " + (x0 + 46 * Math.cos(ang)) + " " + (y0 - 46 * Math.sin(ang)) +
      '" stroke="' + C.soft + '" stroke-width="1.2" fill="none"/>';
    s += t(x0 + 62, y0 - 10, "α", { size: 11, fill: C.soft });
    /* 物块（贴着斜面） */
    var ux = Math.cos(ang), uy = -Math.sin(ang);
    var nx = -Math.sin(ang), ny = -Math.cos(ang);
    var bx = x0 + (x1 - x0) * 0.52, by = y0 + (yTop - y0) * 0.52;
    var w2 = 26, d2 = 22;
    var p = [
      [bx + ux * w2 - nx * 0, by + uy * w2],
      [bx + ux * w2 + nx * d2, by + uy * w2 + ny * d2],
      [bx - ux * w2 + nx * d2, by - uy * w2 + ny * d2],
      [bx - ux * w2, by - uy * w2]
    ];
    s += poly(p, { fill: "rgba(21,128,61,.10)", stroke: C.ink, w: 1.6 });
    var cx = bx, cy = by - ny * d2 / 2;
    s += arrow(cx, cy, cx, cy + 44, { color: C.red });
    s += t(cx + 30, cy + 50, "G=" + G + "N", { size: 10.5, fill: C.red, anchor: "start" });
    s += arrow(cx, cy, cx + nx * 40, cy + ny * 40, { color: C.green });
    s += t(cx + nx * 50 - 4, cy + ny * 50, "N", { size: 11, fill: C.green });
    s += arrow(cx, cy, cx + ux * 44, cy + uy * 44, { color: C.blue });
    s += t(cx + ux * 56, cy + uy * 56 - 4, "F", { size: 11, fill: C.blue });
    s += t(x0 + 68, 24, "斜面长 " + L + "m，高 " + h + "m", { size: 10.5, fill: C.soft, anchor: "start" });
    return wrap(W, H, s);
  };

  /* ---------------- 8. 滑轮组 ---------------- */
  F.pulley = function (n, G, Gd) {
    var W = 300, H = 230;
    var s = ln(20, 26, 280, 26, { w: 2, stroke: C.ink });
    for (var x = 32; x < 280; x += 18) s += ln(x, 26, x - 9, 16, { w: 1, stroke: C.line });
    n = Math.max(1, Math.min(5, n || 2));
    var my = 116, mr = 18, mx = 140, ceiling = 26;
    /* n 段承担物重的绳子：内侧若干段落在动滑轮上，最外一段为自由端 */
    var inner = Math.min(n - 1, 2);
    var innerX = inner === 2 ? [mx - 12, mx + 8] : [mx - 10];
    for (var i = 0; i < innerX.length; i++) s += ln(innerX[i], ceiling, innerX[i], my - mr + 4, { w: 1.5 });
    var freeX = mx + mr + 12;
    s += ln(freeX, ceiling, freeX, 186, { w: 1.5 });
    s += arrow(freeX, 180, freeX, 206, { color: C.blue });
    s += t(freeX + 18, 202, "F", { size: 11, fill: C.blue });
    /* 动滑轮与物体 */
    s += circle(mx, my, mr, { w: 1.8 }) + dot(mx, my, { r: 2.4 });
    s += ln(mx, my + mr, mx, my + mr + 14, { w: 1.6 });
    s += rect(mx - 26, my + mr + 14, 52, 30, { fill: "rgba(21,128,61,.10)", stroke: C.ink, w: 1.6, rx: 2 });
    var glabel = typeof G === "number" ? "G=" + G + "N" : (G || "G");
    s += t(mx, my + mr + 34, glabel, { size: 10.5, fill: C.green });
    s += t(150, 222, "承担物重的绳子 n=" + n + " 段" + (Gd ? "，动滑轮重 " + Gd + "N" : "") + "（示意）", { size: 10, fill: C.soft });
    return wrap(W, H, s);
  };

  /* ---------------- 9. 杠杆 ---------------- */
  F.lever = function (L1, L2, lab1, lab2) {
    var W = 300, H = 200, y = 100, fx = 150;
    var a1 = Math.abs(parseFloat(L1)) || 1, a2 = Math.abs(parseFloat(L2)) || 1;
    var total = a1 + a2;
    var la = 42 + 54 * (a1 / total), lb = 42 + 54 * (a2 / total);
    var xa = Math.round(fx - la), xb = Math.round(fx + lb);
    var s = rect(xa, y - 4, xb - xa, 8, { fill: "#EEF2F7", stroke: C.ink, w: 1.4, rx: 4 });
    s += poly([[fx, y + 4], [fx - 12, y + 38], [fx + 12, y + 38]], { fill: "rgba(31,35,41,.08)", stroke: C.ink, w: 1.4 });
    s += t(fx, y + 54, "支点 O", { size: 10.5, fill: C.soft });
    s += arrow(xa, y + 4, xa, y + 56, { color: C.blue });
    s += t(xa, y + 72, lab1 || "F1", { size: 10.5, fill: C.blue });
    s += arrow(xb, y + 4, xb, y + 56, { color: C.orange });
    s += t(xb, y + 72, lab2 || "F2", { size: 10.5, fill: C.orange });
    /* 力臂（虚线，自支点量到力的作用线） */
    s += ln(fx, y + 16, xa, y + 16, { w: 1.2, dash: "4 3", stroke: C.blue });
    s += ln(fx, y + 30, xb, y + 30, { w: 1.2, dash: "4 3", stroke: C.orange });
    s += t((fx + xa) / 2, y + 20, "L1=" + L1 + "m", { size: 10.5, fill: C.blue, halo: true });
    s += t((fx + xb) / 2 + 8, y + 42, "L2=" + L2 + "m", { size: 10.5, fill: C.orange, halo: true });
    return wrap(W, H, s);
  };

  /* ---------------- 10. 浮力 ---------------- */
  F.buoyancy = function (Gtxt, Ftxt) {
    var W = 280, H = 200;
    var s = rect(58, 56, 168, 120, { fill: "rgba(56,189,248,.10)", stroke: C.ink, w: 1.8, rx: 4 });
    s += '<rect x="60" y="100" width="164" height="74" fill="rgba(56,189,248,.28)"/>';
    s += ln(60, 100, 224, 100, { w: 1.2, stroke: "#38BDF8" });
    s += t(214, 96, "液面", { size: 9.5, fill: "#0284C7" });
    s += rect(112, 82, 60, 52, { fill: "rgba(21,128,61,.14)", stroke: C.ink, w: 1.6, rx: 2 });
    s += dot(142, 108, { r: 3 });
    s += arrow(142, 108, 142, 172, { color: C.red });
    s += t(162, 172, Gtxt || "G", { size: 10.5, fill: C.red, anchor: "start" });
    s += arrow(142, 108, 142, 52, { color: C.blue });
    s += t(162, 52, Ftxt || "F浮", { size: 10.5, fill: C.blue, anchor: "start" });
    return wrap(W, H, s);
  };

  /* ---------------- 11. 液体压强（深度） ---------------- */
  F.liquid = function (h, rho) {
    var W = 280, H = 200;
    var s = rect(62, 46, 160, 128, { fill: "rgba(56,189,248,.08)", stroke: C.ink, w: 1.8, rx: 4 });
    s += '<rect x="64" y="72" width="156" height="100" fill="rgba(56,189,248,.26)"/>';
    s += ln(64, 72, 220, 72, { w: 1.2, stroke: "#38BDF8" });
    s += t(214, 66, "液面", { size: 9.5, fill: "#0284C7" });
    /* 深度标尺 */
    s += ln(96, 72, 96, 172, { w: 1.2, dash: "4 3", stroke: C.soft });
    s += arrow(96, 172, 96, 74, { color: C.soft, w: 1.2, head: 6 });
    s += arrow(96, 72, 96, 170, { color: C.soft, w: 1.2, head: 6 });
    s += t(120, 126, "h=" + h + "cm", { size: 10.5, fill: C.ink });
    s += t(150, 190, "液体密度 " + rho + "kg/m³", { size: 10.5, fill: C.soft });
    return wrap(W, H, s);
  };

  /* ---------------- 12. 固体压强（压力÷受力面积） ---------------- */
  F.pressBlock = function (Ftxt, Stxt) {
    var W = 280, H = 190;
    var s = ln(24, 158, 256, 158, { w: 2, stroke: C.ink });
    for (var x = 30; x < 256; x += 16) s += ln(x, 158, x - 8, 168, { w: 1, stroke: C.line });
    s += rect(100, 92, 80, 66, { fill: "rgba(109,40,217,.07)", stroke: C.ink, w: 1.8, rx: 3 });
    s += arrow(140, 60, 140, 90, { color: C.blue });
    s += t(140, 52, Ftxt || "F", { size: 11, fill: C.blue });
    s += ln(100, 172, 180, 172, { w: 1.2, stroke: C.soft });
    s += t(140, 184, Stxt || "S", { size: 10.5, fill: C.soft });
    return wrap(W, H, s);
  };
/* ---------------- 13. 容器底部压强与面积 ---------------- */
  F.vessel = function (ptxt, Stxt) {
    var W = 280, H = 196;
    var s = rect(60, 56, 160, 108, { fill: "rgba(56,189,248,.08)", stroke: C.ink, w: 1.8, rx: 3 });
    s += '<rect x="62" y="80" width="156" height="82" fill="rgba(56,189,248,.24)"/>';
    s += ln(62, 80, 218, 80, { w: 1.2, stroke: "#38BDF8" });
    s += t(210, 74, "液面", { size: 9.5, fill: "#0284C7" });
    s += ln(60, 164, 220, 164, { w: 3, stroke: C.ink });
    s += t(140, 156, ptxt || "p", { size: 10.5, fill: C.red });
    s += ln(60, 180, 220, 180, { w: 1.2, stroke: C.soft });
    s += ln(60, 174, 60, 186, { w: 1.2, stroke: C.soft }) + ln(220, 174, 220, 186, { w: 1.2, stroke: C.soft });
    s += t(140, 194, Stxt || "S", { size: 10.5, fill: C.soft });
    return wrap(W, H, s);
  };
/* ---------------- 14. 推力做功（力 + 位移） ---------------- */
  F.push = function (Ftxt, stxt) {
    var W = 300, H = 190;
    var s = ln(20, 150, 282, 150, { w: 2, stroke: C.ink });
    for (var x = 26; x < 282; x += 16) s += ln(x, 150, x - 8, 160, { w: 1, stroke: C.line });
    s += rect(96, 96, 66, 54, { fill: "rgba(29,78,216,.06)", stroke: C.ink, w: 1.8, rx: 3 });
    s += arrow(70, 123, 92, 123, { color: C.blue });
    s += t(56, 118, Ftxt || "F", { size: 10.5, fill: C.blue, anchor: "end" });
    /* 位移 */
    s += ln(96, 172, 240, 172, { w: 1.2, stroke: C.soft });
    s += ln(96, 164, 96, 180, { w: 1.2, stroke: C.soft }) + ln(240, 164, 240, 180, { w: 1.2, stroke: C.soft });
    s += arrow(110, 172, 236, 172, { color: C.soft, w: 1.2, head: 7 });
    s += t(168, 166, stxt || "s", { size: 10.5, fill: C.soft, halo: true });
    return wrap(W, H, s);
  };
/* ---------------- 15. 漂浮 ---------------- */
  F.floating = function () {
    var W = 280, H = 200;
    var s = rect(58, 56, 168, 118, { fill: "rgba(56,189,248,.10)", stroke: C.ink, w: 1.8, rx: 4 });
    s += '<rect x="60" y="100" width="164" height="72" fill="rgba(56,189,248,.26)"/>';
    s += ln(60, 100, 224, 100, { w: 1.2, stroke: "#38BDF8" });
    s += t(214, 96, "液面", { size: 9.5, fill: "#0284C7" });
    /* 物体一部分露出液面 */
    s += rect(112, 76, 58, 52, { fill: "rgba(21,128,61,.14)", stroke: C.ink, w: 1.6, rx: 2 });
    s += ln(112, 100, 170, 100, { w: 1.4, stroke: "#38BDF8" });
    s += arrow(141, 102, 141, 44, { color: C.blue });
    s += t(176, 44, "F浮", { size: 10.5, fill: C.blue, anchor: "start" });
    s += arrow(141, 102, 141, 168, { color: C.red });
    s += t(176, 168, "G", { size: 10.5, fill: C.red, anchor: "start" });
    return wrap(W, H, s);
  };
/* ---------------- 16. 光的反射（镜面 + 法线） ---------------- */
  F.reflect = function (angDeg) {
    var W = 300, H = 210;
    var ang = (Math.abs(parseFloat(angDeg)) || 40) * Math.PI / 180;
    var ox = 150, oy = 158, L = 104;
    var ax = ox - Math.cos(ang) * L, ay = oy - Math.sin(ang) * L;
    var bx = ox + Math.cos(ang) * L, by = oy - Math.sin(ang) * L;
    var s = ln(30, oy, 270, oy, { w: 2.2, stroke: C.ink });
    for (var x = 36; x < 270; x += 14) s += ln(x, oy, x - 8, oy + 9, { w: 1, stroke: C.line });
    s += ln(ox, oy, ox, oy - L - 12, { w: 1.3, dash: "5 4", stroke: C.soft });
    s += arrow(ax, ay, ox, oy, { color: C.blue });
    s += arrow(ox, oy, bx, by, { color: C.orange });
    s += dot(ox, oy, { r: 3 });
    s += t(ax - 4, ay - 6, "入射光线", { size: 10, fill: C.blue, anchor: "end" });
    s += t(bx + 4, by - 6, "反射光线", { size: 10, fill: C.orange, anchor: "start" });
    s += t(ox + 8, oy - L - 14, "法线", { size: 10, fill: C.soft, anchor: "start" });
    s += t(ox - 4, oy + 16, "O", { size: 10.5, fill: C.ink });
    /* 入射光线与镜面的夹角 */
    s += '<path d="M' + (ox - 44) + " " + oy + " A44 44 0 0 0 " + (ox - 44 * Math.cos(ang)).toFixed(1) + " " + (oy - 44 * Math.sin(ang)).toFixed(1) +
      '" stroke="' + C.soft + '" stroke-width="1.2" fill="none"/>';
    s += t(ox - 56, oy - 12, angDeg + "°", { size: 10.5, fill: C.soft });
    s += t(150, oy + 30, "平面镜", { size: 10, fill: C.soft });
    return wrap(W, H, s);
  };
})();