/**
 * MathViz THPT — Engine trực quan hóa Toán học 2D/3D & Hệ thống 78 Phòng thí nghiệm (js/math-viz.js)
 * Giữ tương thích 100% MathVizEngine.drawGraph2D / drawShape3D cho trang chủ & bổ sung MathVizLab.
 */

(function (global) {
  'use strict';

  // ==================== LEGACY ENGINE (index.html & fallback) ====================

  function drawGraph2D(canvasOrId, options) {
    var canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var width = Math.round(canvas.clientWidth || 600);
    var height = Math.round(canvas.clientHeight || 340);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var opts = Object.assign({
      fn: function (x) { return x * x * x - 3 * x; },
      xMin: -5,
      xMax: 5,
      yMin: -5,
      yMax: 5,
      color: '#2563EB',
      asymptotes: [],
      extrema: []
    }, options || {});

    function toPxX(x) {
      return ((x - opts.xMin) / (opts.xMax - opts.xMin)) * width;
    }
    function toPxY(y) {
      return height - ((y - opts.yMin) / (opts.yMax - opts.yMin)) * height;
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var gx = Math.ceil(opts.xMin); gx <= Math.floor(opts.xMax); gx++) {
      var px = toPxX(gx);
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
    }
    for (var gy = Math.ceil(opts.yMin); gy <= Math.floor(opts.yMax); gy++) {
      var py = toPxY(gy);
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
    }
    ctx.stroke();

    var originX = toPxX(0);
    var originY = toPxY(0);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (originY >= 0 && originY <= height) {
      ctx.moveTo(0, originY);
      ctx.lineTo(width, originY);
    }
    if (originX >= 0 && originX <= width) {
      ctx.moveTo(originX, 0);
      ctx.lineTo(originX, height);
    }
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'center';
    for (var lx = Math.ceil(opts.xMin); lx <= Math.floor(opts.xMax); lx++) {
      if (lx === 0) continue;
      var lpx = toPxX(lx);
      if (lpx < 16 || lpx > width - 16) continue;
      if (originY >= 12 && originY <= height - 14) {
        ctx.fillText(String(lx), lpx, originY + 14);
      }
    }
    ctx.textAlign = 'right';
    for (var ly = Math.ceil(opts.yMin); ly <= Math.floor(opts.yMax); ly++) {
      if (ly === 0) continue;
      var lpy = toPxY(ly);
      if (lpy < 14 || lpy > height - 10) continue;
      if (originX >= 20 && originX <= width - 8) {
        ctx.fillText(String(ly), originX - 6, lpy + 4);
      }
    }

    if (opts.asymptotes && opts.asymptotes.length) {
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 1.2;
      opts.asymptotes.forEach(function (ax) {
        var apx = toPxX(ax);
        ctx.beginPath();
        ctx.moveTo(apx, 0);
        ctx.lineTo(apx, height);
        ctx.stroke();
      });
      ctx.restore();
    }

    ctx.strokeStyle = opts.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    var started = false;
    var prevY = null;
    var steps = Math.max(300, Math.floor(width));
    for (var i = 0; i <= steps; i++) {
      var x = opts.xMin + (i / steps) * (opts.xMax - opts.xMin);
      var y = opts.fn(x);
      if (!isFinite(y) || isNaN(y) || Math.abs(y) > 50) {
        started = false;
        prevY = null;
        continue;
      }
      if (prevY !== null && Math.abs(y - prevY) > (opts.yMax - opts.yMin) * 0.8) {
        started = false;
      }
      var cx = toPxX(x);
      var cy = toPxY(y);
      if (!started) {
        ctx.moveTo(cx, cy);
        started = true;
      } else {
        ctx.lineTo(cx, cy);
      }
      prevY = y;
    }
    ctx.stroke();

    if (opts.extrema && opts.extrema.length) {
      opts.extrema.forEach(function (pt) {
        var ex = toPxX(pt.x);
        var ey = toPxY(pt.y);
        ctx.fillStyle = '#7C3AED';
        ctx.beginPath();
        ctx.arc(ex, ey, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (pt.label) {
          ctx.fillStyle = '#0F172A';
          ctx.font = '600 12px Inter, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(pt.label, ex + 8, ey - 6);
        }
      });
    }
  }

  function drawShape3D(canvasOrId, options) {
    var canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var width = Math.round(canvas.clientWidth || 500);
    var height = Math.round(canvas.clientHeight || 340);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var opts = Object.assign({
      shape: 'pyramid',
      yaw: 0.6,
      pitch: 0.35,
      scale: 90
    }, options || {});

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    var cosY = Math.cos(opts.yaw), sinY = Math.sin(opts.yaw);
    var cosP = Math.cos(opts.pitch), sinP = Math.sin(opts.pitch);
    var effectiveScale = Math.min(opts.scale, Math.min(width, height) * 0.28);

    function project(p) {
      var x1 = p[0] * cosY - p[2] * sinY;
      var z1 = p[0] * sinY + p[2] * cosY;
      var y2 = p[1] * cosP - z1 * sinP;
      return [
        width / 2 + x1 * effectiveScale,
        height / 2 - y2 * effectiveScale
      ];
    }

    var vertices, edges, labels;
    if (opts.shape === 'cube') {
      vertices = [
        [-0.85, -0.85, -0.85], [0.85, -0.85, -0.85], [0.85, -0.85, 0.85], [-0.85, -0.85, 0.85],
        [-0.85, 0.85, -0.85], [0.85, 0.85, -0.85], [0.85, 0.85, 0.85], [-0.85, 0.85, 0.85]
      ];
      edges = [
        [0, 1, true], [1, 2, false], [2, 3, false], [3, 0, true],
        [4, 5, false], [5, 6, false], [6, 7, false], [7, 4, false],
        [0, 4, true], [1, 5, false], [2, 6, false], [3, 7, false]
      ];
      labels = ['A', 'B', 'C', 'D', "A'", "B'", "C'", "D'"];
    } else if (opts.shape === 'prism') {
      vertices = [
        [-1, -0.8, -0.8], [1, -0.8, -0.8], [0, -0.8, 1.0],
        [-1, 0.9, -0.8], [1, 0.9, -0.8], [0, 0.9, 1.0]
      ];
      edges = [
        [0, 1, false], [1, 2, false], [2, 0, true],
        [3, 4, false], [4, 5, false], [5, 3, false],
        [0, 3, false], [1, 4, false], [2, 5, false]
      ];
      labels = ['A', 'B', 'C', "A'", "B'", "C'"];
    } else {
      vertices = [
        [-1, -0.7, -1], [1, -0.7, -1], [1, -0.7, 1], [-1, -0.7, 1],
        [0, 1.15, 0]
      ];
      edges = [
        [0, 1, true], [1, 2, false], [2, 3, false], [3, 0, true],
        [4, 0, true], [4, 1, false], [4, 2, false], [4, 3, false]
      ];
      labels = ['A', 'B', 'C', 'D', 'S'];
    }

    var pts = vertices.map(project);
    ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
    ctx.beginPath();
    var baseCount = opts.shape === 'prism' ? 3 : 4;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < baseCount; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();

    edges.forEach(function (e) {
      var p1 = pts[e[0]], p2 = pts[e[1]];
      ctx.save();
      ctx.strokeStyle = e[2] ? '#94A3B8' : '#2563EB';
      ctx.lineWidth = e[2] ? 1.5 : 2.2;
      if (e[2]) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.stroke();
      ctx.restore();
    });

    pts.forEach(function (p, idx) {
      ctx.fillStyle = idx === pts.length - 1 ? '#7C3AED' : '#0F172A';
      ctx.beginPath();
      ctx.arc(p[0], p[1], 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 13px Inter, sans-serif';
      ctx.fillText(labels[idx], p[0] + 7, p[1] - 6);
    });
  }

  // ==================== SHARED LAB HELPERS (H) ====================

  var COLORS = {
    primary: '#2563EB',
    secondary: '#7C3AED',
    success: '#059669',
    danger: '#DC2626',
    warning: '#D97706',
    teal: '#0891B2',
    ink: '#0F172A',
    muted: '#64748B',
    grid: '#E2E8F0',
    subtle: '#F8FAFC'
  };

  function fmt(n, digits) {
    if (n === null || n === undefined || !isFinite(n) || isNaN(n)) return '—';
    var d = digits == null ? 2 : digits;
    if (Math.abs(n) < 1e-9) return '0';
    return Number(n.toFixed(d)).toString();
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function clear(ctx, w, h, bg) {
    ctx.fillStyle = bg || '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r || 6, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function badge(ctx, text, x, y, bg, fg) {
    ctx.save();
    ctx.font = '600 11.5px Inter, sans-serif';
    var tw = ctx.measureText(text).width;
    var pw = tw + 14;
    var ph = 22;
    roundRect(ctx, x, y, pw, ph, 11);
    ctx.fillStyle = bg || 'rgba(37,99,235,0.1)';
    ctx.fill();
    ctx.fillStyle = fg || '#1D4ED8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 7, y + ph / 2 + 0.5);
    ctx.restore();
    return pw;
  }

  function label(ctx, text, x, y, opts) {
    var o = opts || {};
    ctx.save();
    ctx.font = o.font || '600 12px Inter, sans-serif';
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'middle';
    if (o.pill !== false) {
      var tw = ctx.measureText(text).width;
      var rx = x;
      if (ctx.textAlign === 'center') rx = x - tw / 2;
      else if (ctx.textAlign === 'right') rx = x - tw;
      ctx.fillStyle = o.bg || 'rgba(255,255,255,0.88)';
      roundRect(ctx, rx - 3, y - 8, tw + 6, 16, 4);
      ctx.fill();
    }
    ctx.fillStyle = o.color || COLORS.ink;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function dot(ctx, x, y, r, fill, stroke) {
    ctx.save();
    ctx.fillStyle = fill || COLORS.primary;
    ctx.beginPath();
    ctx.arc(x, y, r || 5, 0, Math.PI * 2);
    ctx.fill();
    if (stroke !== false) {
      ctx.strokeStyle = typeof stroke === 'string' ? stroke : '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  function openDot(ctx, x, y, r, stroke) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x, y, r || 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = stroke || COLORS.danger;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  function arrow(ctx, x1, y1, x2, y2, color, width, head) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 1e-4) return;
    var h = head || 9;
    var ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color || COLORS.primary;
    ctx.fillStyle = color || COLORS.primary;
    ctx.lineWidth = width || 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(ang) * (h * 0.7), y2 - Math.sin(ang) * (h * 0.7));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - h * Math.cos(ang - 0.42), y2 - h * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - h * Math.cos(ang + 0.42), y2 - h * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function plane2D(ctx, w, h, opts) {
    var o = Object.assign({
      xMin: -6, xMax: 6, yMin: -4, yMax: 4,
      padL: 28, padR: 20, padT: 20, padB: 26,
      gridStepX: 1, gridStepY: 1,
      equalAspect: false,
      xLabel: 'x', yLabel: 'y',
      showGrid: true, showTicks: true
    }, opts || {});

    var iw = w - o.padL - o.padR;
    var ih = h - o.padT - o.padB;

    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    if (o.equalAspect) {
      var cx = (xMin + xMax) / 2;
      var cy = (yMin + yMax) / 2;
      var rx = (xMax - xMin) / iw;
      var ry = (yMax - yMin) / ih;
      var r = Math.max(rx, ry);
      xMin = cx - (r * iw) / 2;
      xMax = cx + (r * iw) / 2;
      yMin = cy - (r * ih) / 2;
      yMax = cy + (r * ih) / 2;
    }

    function toX(x) { return o.padL + ((x - xMin) / (xMax - xMin)) * iw; }
    function toY(y) { return o.padT + ih - ((y - yMin) / (yMax - yMin)) * ih; }
    function fromX(px) { return xMin + ((px - o.padL) / iw) * (xMax - xMin); }
    function fromY(py) { return yMin + ((o.padT + ih - py) / ih) * (yMax - yMin); }

    if (o.showGrid) {
      ctx.save();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      var sx = o.gridStepX || 1;
      var sy = o.gridStepY || 1;
      for (var gx = Math.ceil(xMin / sx) * sx; gx <= xMax; gx += sx) {
        var px = toX(gx);
        ctx.moveTo(px, o.padT);
        ctx.lineTo(px, o.padT + ih);
      }
      for (var gy = Math.ceil(yMin / sy) * sy; gy <= yMax; gy += sy) {
        var py = toY(gy);
        ctx.moveTo(o.padL, py);
        ctx.lineTo(o.padL + iw, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    var ox = toX(0);
    var oy = toY(0);
    ctx.save();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    if (oy >= o.padT && oy <= o.padT + ih) {
      arrow(ctx, o.padL, oy, o.padL + iw + 6, oy, '#475569', 1.5, 7);
      ctx.fillStyle = '#334155';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(o.xLabel, o.padL + iw + 4, oy - 8);
    }
    if (ox >= o.padL && ox <= o.padL + iw) {
      arrow(ctx, ox, o.padT + ih, ox, o.padT - 6, '#475569', 1.5, 7);
      ctx.fillStyle = '#334155';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(o.yLabel, ox + 7, o.padT + 4);
    }

    if (o.showTicks) {
      ctx.fillStyle = '#64748B';
      ctx.font = '10.5px Inter, sans-serif';
      var tsx = o.tickStepX || o.gridStepX || 1;
      var tsy = o.tickStepY || o.gridStepY || 1;
      ctx.textAlign = 'center';
      for (var lx = Math.ceil(xMin / tsx) * tsx; lx <= xMax; lx += tsx) {
        if (Math.abs(lx) < 1e-6) continue;
        var lpx = toX(lx);
        if (lpx < o.padL + 10 || lpx > o.padL + iw - 14) continue;
        var lyPos = oy >= o.padT + 8 && oy <= o.padT + ih - 14 ? oy + 13 : o.padT + ih + 14;
        ctx.fillText(fmt(lx, 1), lpx, lyPos);
      }
      ctx.textAlign = 'right';
      for (var ly = Math.ceil(yMin / tsy) * tsy; ly <= yMax; ly += tsy) {
        if (Math.abs(ly) < 1e-6) continue;
        var lpy = toY(ly);
        if (lpy < o.padT + 10 || lpy > o.padT + ih - 8) continue;
        var lxPos = ox >= o.padL + 18 && ox <= o.padL + iw - 6 ? ox - 6 : o.padL - 4;
        ctx.fillText(fmt(ly, 1), lxPos, lpy + 3.5);
      }
    }
    ctx.restore();

    return {
      toX: toX, toY: toY, fromX: fromX, fromY: fromY,
      xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax,
      padL: o.padL, padR: o.padR, padT: o.padT, padB: o.padB,
      iw: iw, ih: ih, ox: ox, oy: oy
    };
  }

  function plotFn(ctx, P, fn, opts) {
    var o = Object.assign({
      color: COLORS.primary,
      width: 2.5,
      dash: null,
      xFrom: P.xMin,
      xTo: P.xMax,
      steps: 420
    }, opts || {});

    ctx.save();
    ctx.beginPath();
    ctx.rect(P.padL, P.padT, P.iw, P.ih);
    ctx.clip();

    ctx.strokeStyle = o.color;
    ctx.lineWidth = o.width;
    if (o.dash) ctx.setLineDash(o.dash);

    ctx.beginPath();
    var started = false;
    var prevY = null;
    var jumpMax = (P.yMax - P.yMin) * 0.75;
    for (var i = 0; i <= o.steps; i++) {
      var x = o.xFrom + (i / o.steps) * (o.xTo - o.xFrom);
      var y = fn(x);
      if (!isFinite(y) || isNaN(y) || Math.abs(y) > 1e4) {
        started = false;
        prevY = null;
        continue;
      }
      if (prevY !== null && Math.abs(y - prevY) > jumpMax) {
        started = false;
      }
      var px = P.toX(x);
      var py = P.toY(y);
      if (!started) {
        ctx.moveTo(px, py);
        started = true;
      } else {
        ctx.lineTo(px, py);
      }
      prevY = y;
    }
    ctx.stroke();
    ctx.restore();
  }

  // Standard Vietnamese Oxyz right-handed 3D projection:
  // x: forward-left, y: right, z: up
  function proj3D(w, h, yawDeg, pitchDeg, scale, offsetY) {
    var yaw = ((yawDeg == null ? 32 : yawDeg) * Math.PI) / 180;
    var pitch = ((pitchDeg == null ? 24 : pitchDeg) * Math.PI) / 180;
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var sc = Math.min(scale || 68, Math.min(w, h) * 0.24);
    var cx = w / 2;
    var oy = h / 2 + (offsetY || 14);

    function rot(pt) {
      // Standard math Z-up rotation: rotate around Z by yaw, then tilt by pitch
      var x = pt[0], y = pt[1], z = pt[2];
      // Screen X ~ y*cy - x*sy; depth ~ x*cy + y*sy; Screen Y ~ z*cp - depth*sp
      var sx = y * cy - x * sy;
      var depth = x * cy + y * sy;
      var sy2 = z * cp - depth * sp;
      return [cx + sx * sc, oy - sy2 * sc, depth];
    }

    return {
      p: rot,
      scale: sc,
      cx: cx,
      cy: oy
    };
  }

  function line3D(ctx, P3, a, b, color, width, dashed) {
    var p1 = P3.p(a);
    var p2 = P3.p(b);
    ctx.save();
    ctx.strokeStyle = color || COLORS.primary;
    ctx.lineWidth = width || 2;
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.stroke();
    ctx.restore();
  }

  function arrow3D(ctx, P3, a, b, color, width) {
    var p1 = P3.p(a);
    var p2 = P3.p(b);
    arrow(ctx, p1[0], p1[1], p2[0], p2[1], color || COLORS.primary, width || 2.2, 8);
  }

  function poly3D(ctx, P3, pts, fill, stroke, lineWidth) {
    var proj = pts.map(P3.p);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(proj[0][0], proj[0][1]);
    for (var i = 1; i < proj.length; i++) ctx.lineTo(proj[i][0], proj[i][1]);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  function point3D(ctx, P3, pt, text, color) {
    var pp = P3.p(pt);
    dot(ctx, pp[0], pp[1], 4.2, color || COLORS.ink);
    if (text) {
      label(ctx, text, pp[0] + 7, pp[1] - 7, { color: color || COLORS.ink, font: '700 12px Inter, sans-serif' });
    }
    return pp;
  }

  function drawAxes3D(ctx, P3, len) {
    var L = len || 2.6;
    arrow3D(ctx, P3, [0, 0, 0], [L, 0, 0], '#DC2626', 1.8);
    arrow3D(ctx, P3, [0, 0, 0], [0, L, 0], '#059669', 1.8);
    arrow3D(ctx, P3, [0, 0, 0], [0, 0, L], '#2563EB', 1.8);
    var px = P3.p([L + 0.25, 0, 0]);
    var py = P3.p([0, L + 0.25, 0]);
    var pz = P3.p([0, 0, L + 0.25]);
    var po = P3.p([0, 0, 0]);
    label(ctx, 'x', px[0], px[1], { color: '#DC2626', font: '700 12px Inter, sans-serif' });
    label(ctx, 'y', py[0], py[1], { color: '#059669', font: '700 12px Inter, sans-serif' });
    label(ctx, 'z', pz[0], pz[1], { color: '#2563EB', font: '700 12px Inter, sans-serif' });
    label(ctx, 'O', po[0] - 11, po[1] + 9, { color: '#475569', font: '700 11px Inter, sans-serif' });
  }

  function rightAngle3D(ctx, P3, o, u, v, size, color) {
    var s = size || 0.28;
    var nu = Math.hypot(u[0], u[1], u[2]) || 1;
    var nv = Math.hypot(v[0], v[1], v[2]) || 1;
    var du = [u[0] / nu * s, u[1] / nu * s, u[2] / nu * s];
    var dv = [v[0] / nv * s, v[1] / nv * s, v[2] / nv * s];
    var p1 = [o[0] + du[0], o[1] + du[1], o[2] + du[2]];
    var p2 = [o[0] + du[0] + dv[0], o[1] + du[1] + dv[1], o[2] + du[2] + dv[2]];
    var p3 = [o[0] + dv[0], o[1] + dv[1], o[2] + dv[2]];
    line3D(ctx, P3, p1, p2, color || COLORS.danger, 1.8);
    line3D(ctx, P3, p2, p3, color || COLORS.danger, 1.8);
  }

  function fact(n) {
    var r = 1;
    for (var i = 2; i <= n; i++) r *= i;
    return r;
  }
  function perm(n, k) {
    if (k < 0 || k > n) return 0;
    var r = 1;
    for (var i = 0; i < k; i++) r *= (n - i);
    return r;
  }
  function comb(n, k) {
    if (k < 0 || k > n) return 0;
    if (k > n - k) k = n - k;
    var r = 1;
    for (var i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
    return Math.round(r);
  }

  function seededRand(seed) {
    var s = (seed || 1) % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  var H = {
    COLORS: COLORS,
    fmt: fmt,
    clamp: clamp,
    clear: clear,
    roundRect: roundRect,
    badge: badge,
    label: label,
    dot: dot,
    openDot: openDot,
    arrow: arrow,
    plane2D: plane2D,
    plotFn: plotFn,
    proj3D: proj3D,
    line3D: line3D,
    arrow3D: arrow3D,
    poly3D: poly3D,
    point3D: point3D,
    drawAxes3D: drawAxes3D,
    rightAngle3D: rightAngle3D,
    fact: fact,
    perm: perm,
    comb: comb,
    seededRand: seededRand
  };

  // ==================== LAB REGISTRY & RUNTIME ====================

  var registryById = {};
  var registryByLesson = {};
  var orderedLabs = [];

  function normalizeGrade(g) {
    var s = String(g == null ? '12' : g).trim().toUpperCase();
    if (s === 'G10' || s === '10') return 'G10';
    if (s === 'G11' || s === '11') return 'G11';
    if (s === 'G12' || s === '12') return 'G12';
    return s;
  }

  function register(specOrId, maybeConfig) {
    var spec = typeof specOrId === 'string' && maybeConfig && typeof maybeConfig === 'object'
      ? Object.assign({ id: specOrId }, maybeConfig)
      : specOrId;
    if (!spec || !spec.id) return;
    if (!spec.gradeNum) {
      spec.gradeNum = String(spec.grade || '12').replace(/^G/i, '');
    }
    spec.grade = normalizeGrade(spec.grade);
    if (!spec.chapter && spec.category) {
      spec.chapter = spec.category;
    }
    if (!spec.category && spec.chapter) {
      spec.category = spec.chapter;
    }
    if (!spec.mode) {
      spec.mode = spec.is3D ? '3d' : '2d';
    }
    if (spec.is3D == null) {
      spec.is3D = spec.mode === '3d';
    }
    registryById[spec.id] = spec;
    if (spec.lessonId) {
      registryByLesson[spec.lessonId] = spec;
    }
    orderedLabs.push(spec);
  }

  function getById(id) {
    if (!id) return null;
    var key = String(id);
    if (registryById[key]) return registryById[key];
    if (registryByLesson[key]) return registryByLesson[key];
    var padded = /^l-\d+$/i.test(key) ? key.toLowerCase() : ('l-' + key.padStart(2, '0'));
    if (registryByLesson[padded]) return registryByLesson[padded];
    return null;
  }

  function getForLesson(lesson) {
    if (!lesson) return orderedLabs[0] || null;
    if (lesson.vizType && getById(lesson.vizType)) return getById(lesson.vizType);
    if (lesson.vizId && getById(lesson.vizId)) return getById(lesson.vizId);
    if (lesson.id && getById(lesson.id)) return getById(lesson.id);
    if (lesson.topicId) {
      for (var i = 0; i < orderedLabs.length; i++) {
        if (orderedLabs[i].topicId === lesson.topicId) return orderedLabs[i];
      }
    }
    return orderedLabs[0] || null;
  }

  function listAll() {
    return orderedLabs.slice();
  }

  function getCatalog() {
    return orderedLabs.map(function (lab) {
      return {
        type: lab.id,
        id: lab.id,
        lessonId: lab.lessonId || lab.id,
        title: lab.title,
        category: lab.category || lab.chapter || 'Tổng hợp',
        grade: lab.grade
      };
    });
  }

  function createDefaultState(labOrId) {
    var lab = typeof labOrId === 'string' ? getById(labOrId) : labOrId;
    var st = {};
    if (!lab) return { a: 1, b: 0, c: -3, d: 2, angle: 35 };
    if (Array.isArray(lab.controls) && lab.controls.length) {
      lab.controls.forEach(function (c) {
        if (c.type === 'button') st[c.key] = c.default != null ? c.default : 1;
        else st[c.key] = c.default;
      });
    } else if (lab.defaultState && typeof lab.defaultState === 'object') {
      Object.assign(st, lab.defaultState);
    }
    return st;
  }

  function renderLabToCanvas(canvas, labOrId, state) {
    var lab = typeof labOrId === 'string' ? getById(labOrId) : labOrId;
    if (!canvas || !canvas.getContext || !lab || typeof lab.render !== 'function') return null;
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var w = Math.round(canvas.clientWidth || canvas.width || 580);
    var h = Math.round(canvas.clientHeight || canvas.height || 340);
    if (w < 60) w = 580;
    if (h < 60) h = 340;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    clear(ctx, w, h, '#FFFFFF');
    var finalState = state || createDefaultState(lab);
    var result = lab.render(ctx, w, h, finalState, H) || {};
    if (lab.is3D) {
      badge(ctx, 'Kéo chuột để xoay 3D', w - 144, h - 28, 'rgba(15,23,42,0.08)', '#475569');
    }
    return result;
  }

  // ==================== BACKWARD-COMPAT SHIM (index.html & modules/lesson-view.js) ====================

  function formatNum(n) {
    return fmt(n, 2);
  }

  function prepareCanvas(canvas, defaultHeight) {
    if (!canvas || !canvas.getContext) return null;
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var w = Math.round(canvas.clientWidth || canvas.width || 580);
    var h = Math.round(canvas.clientHeight || defaultHeight || canvas.height || 340);
    if (w < 60) w = 580;
    if (h < 60) h = defaultHeight || 340;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function evalCubic(x, a, b, c, d) {
    return a * x * x * x + b * x * x + c * x + d;
  }

  function formatFormula(a, b, c, d) {
    var terms = [];
    function pushTerm(coef, suffix) {
      if (Math.abs(coef) < 1e-9) return;
      var sign = coef < 0 ? '-' : (terms.length ? '+' : '');
      var abs = Math.abs(coef);
      var numStr = suffix && abs === 1 ? '' : formatNum(abs);
      terms.push(terms.length ? (sign + ' ' + numStr + suffix) : (sign + numStr + suffix));
    }
    pushTerm(a, 'x³');
    pushTerm(b, 'x²');
    pushTerm(c, 'x');
    pushTerm(d, '');
    return 'y = ' + (terms.length ? terms.join(' ') : '0');
  }

  function getExtrema(a, b, c, d) {
    if (Math.abs(a) < 1e-9) return [];
    var deltaPrime = b * b - 3 * a * c;
    if (deltaPrime <= 1e-9) return [];
    var s = Math.sqrt(deltaPrime);
    var x1 = (-b - s) / (3 * a);
    var x2 = (-b + s) / (3 * a);
    var minX = x1 < x2 ? x1 : x2;
    var maxX = x1 < x2 ? x2 : x1;
    return [
      { x: minX, y: evalCubic(minX, a, b, c, d) },
      { x: maxX, y: evalCubic(maxX, a, b, c, d) }
    ];
  }

  function renderCubic(ctx, w, h, p) {
    p = p || {};
    var a = Number(p.a != null ? p.a : 1);
    var b = Number(p.b != null ? p.b : 0);
    var c = Number(p.c != null ? p.c : -3);
    var d = Number(p.d != null ? p.d : 2);
    clear(ctx, w, h, '#FFFFFF');
    var P = plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -6, yMax: 6, stepX: 1, stepY: 1 });
    plotFn(ctx, P, function (x) { return evalCubic(x, a, b, c, d); }, { color: COLORS.primary, width: 2.6 });

    if (Math.abs(a) >= 1e-9) {
      var xu = -b / (3 * a);
      var yu = evalCubic(xu, a, b, c, d);
      if (xu >= -5 && xu <= 5 && yu >= -6 && yu <= 6) {
        dot(ctx, P.toX(xu), P.toY(yu), 5, COLORS.warning, '#FFFFFF');
        label(ctx, 'I(' + formatNum(xu) + '; ' + formatNum(yu) + ')', P.toX(xu) + 8, P.toY(yu) - 6, { color: COLORS.warning, size: 11, weight: '700' });
      }
    }

    var extrema = getExtrema(a, b, c, d);
    extrema.forEach(function (pt, idx) {
      if (pt.x < -5 || pt.x > 5 || pt.y < -6 || pt.y > 6) return;
      var px = P.toX(pt.x);
      var py = P.toY(pt.y);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, P.toY(0));
      ctx.lineTo(px, py);
      ctx.lineTo(P.toX(0), py);
      ctx.stroke();
      ctx.restore();
      dot(ctx, px, py, 5.5, COLORS.danger, '#FFFFFF');
      label(ctx, (idx === 0 ? 'C₁' : 'C₂') + '(' + formatNum(pt.x) + '; ' + formatNum(pt.y) + ')', px + 8, py - 8, { color: COLORS.danger, size: 11, weight: '700' });
    });

    badge(ctx, formatFormula(a, b, c, d), 12, 12, 'rgba(37,99,235,0.1)', '#1D4ED8');
  }

  function renderRational(ctx, w, h, p) {
    p = p || {};
    var a = Number(p.a != null ? p.a : 2);
    var b = Number(p.b != null ? p.b : 1);
    var c = Number(p.c != null ? p.c : 1);
    var d = Number(p.d != null ? p.d : -1);
    clear(ctx, w, h, '#FFFFFF');
    var P = plane2D(ctx, w, h, { xMin: -6, xMax: 6, yMin: -6, yMax: 6, stepX: 1, stepY: 1 });
    if (Math.abs(c) >= 1e-9) {
      var va = -d / c;
      var ha = a / c;
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = COLORS.danger;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(P.toX(va), P.padT);
      ctx.lineTo(P.toX(va), P.padT + P.ih);
      ctx.moveTo(P.padL, P.toY(ha));
      ctx.lineTo(P.padL + P.iw, P.toY(ha));
      ctx.stroke();
      ctx.restore();
    }
    plotFn(ctx, P, function (x) {
      var denom = c * x + d;
      return Math.abs(denom) < 0.08 ? NaN : (a * x + b) / denom;
    }, { color: COLORS.primary, width: 2.5 });
    badge(ctx, 'y = (' + formatNum(a) + 'x + ' + formatNum(b) + ') / (' + formatNum(c) + 'x + ' + formatNum(d) + ')', 12, 12, 'rgba(37,99,235,0.1)', '#1D4ED8');
  }

  function render3D(ctx, w, h, shape, angleDeg) {
    clear(ctx, w, h, '#FFFFFF');
    var P3 = proj3D(w, h, Number(angleDeg != null ? angleDeg : 35), 24, Math.min(w, h) * 0.22, 10);
    drawAxes3D(ctx, P3, 2.2);
    if (shape === 'cube') {
      var s = 0.85;
      var b0 = [-s, -s, 0], b1 = [s, -s, 0], b2 = [s, s, 0], b3 = [-s, s, 0];
      var t0 = [-s, -s, 2 * s], t1 = [s, -s, 2 * s], t2 = [s, s, 2 * s], t3 = [-s, s, 2 * s];
      poly3D(ctx, P3, [b0, b1, b2, b3], 'rgba(37,99,235,0.08)', COLORS.primary, 1.8);
      poly3D(ctx, P3, [t0, t1, t2, t3], 'rgba(124,58,237,0.08)', COLORS.secondary, 1.8);
      line3D(ctx, P3, b0, t0, COLORS.primary, 1.8);
      line3D(ctx, P3, b1, t1, COLORS.primary, 1.8);
      line3D(ctx, P3, b2, t2, COLORS.primary, 1.8);
      line3D(ctx, P3, b3, t3, COLORS.primary, 1.8);
      badge(ctx, "Hình lập phương ABCD.A'B'C'D' (V = a³)", 12, 12, 'rgba(124,58,237,0.1)', '#6D28D9');
    } else {
      var a = 1.0, hP = 1.8;
      var A = [-a, -a, 0], B = [a, -a, 0], C = [a, a, 0], D = [-a, a, 0], S = [0, 0, hP], O = [0, 0, 0];
      poly3D(ctx, P3, [A, B, C, D], 'rgba(37,99,235,0.1)', COLORS.primary, 2);
      line3D(ctx, P3, S, A, COLORS.primary, 2);
      line3D(ctx, P3, S, B, COLORS.primary, 2);
      line3D(ctx, P3, S, C, COLORS.primary, 2);
      line3D(ctx, P3, S, D, COLORS.primary, 2);
      line3D(ctx, P3, S, O, COLORS.danger, 1.8, true);
      point3D(ctx, P3, S, 'S', COLORS.danger);
      point3D(ctx, P3, O, 'O', COLORS.muted);
      badge(ctx, 'Hình chóp S.ABCD (V = 1/3 · S_đáy · h)', 12, 12, 'rgba(124,58,237,0.1)', '#6D28D9');
    }
  }

  global.MathVizEngine = {
    drawGraph2D: function (canvasOrId, options) {
      if (options && typeof options.fn !== 'function' && ('a' in options || 'b' in options || 'c' in options || 'd' in options)) {
        var canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
        var prep = prepareCanvas(canvas, 340);
        if (prep) renderCubic(prep.ctx, prep.w, prep.h, options);
        return;
      }
      drawGraph2D(canvasOrId, options);
    },
    drawShape3D: function (canvasOrId, shapeOrOptions, angleDeg) {
      if (typeof shapeOrOptions === 'string') {
        drawShape3D(canvasOrId, { shape: shapeOrOptions, angle: angleDeg != null ? angleDeg : 35 });
        return;
      }
      drawShape3D(canvasOrId, shapeOrOptions);
    }
  };

  global.MathViz = {
    prepareCanvas: prepareCanvas,
    formatNum: formatNum
  };

  global.MathVizG12 = {
    evalCubic: evalCubic,
    formatFormula: formatFormula,
    getExtrema: getExtrema,
    renderCubic: renderCubic,
    renderRational: renderRational,
    render3D: render3D
  };

  global.MathVizLab = {
    H: H,
    register: register,
    getById: getById,
    getForLesson: getForLesson,
    listAll: listAll,
    getCatalog: getCatalog,
    listTools: getCatalog,
    createDefaultState: createDefaultState,
    render: renderLabToCanvas
  };
})(window);
