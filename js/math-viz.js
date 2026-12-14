/**
 * MathViz THPT — Engine vẽ đồ thị 2D & mô phỏng hình không gian 3D (js/math-viz.js)
 * Tác giả: SV1 – Nguyễn Xuân Quân
 */
(function (global) {
  'use strict';

  function drawGraph2D(canvasOrId, options) {
    var canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var width = rect.width || canvas.width || 600;
    var height = rect.height || canvas.height || 360;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var opts = Object.assign({
      fn: function (x) { return x * x * x - 3 * x; },
      xMin: -5, xMax: 5, yMin: -5, yMax: 5, color: '#2563EB'
    }, options || {});

    function toPxX(x) { return ((x - opts.xMin) / (opts.xMax - opts.xMin)) * width; }
    function toPxY(y) { return height - ((y - opts.yMin) / (opts.yMax - opts.yMin)) * height; }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var gx = Math.ceil(opts.xMin); gx <= Math.floor(opts.xMax); gx++) {
      ctx.moveTo(toPxX(gx), 0); ctx.lineTo(toPxX(gx), height);
    }
    for (var gy = Math.ceil(opts.yMin); gy <= Math.floor(opts.yMax); gy++) {
      ctx.moveTo(0, toPxY(gy)); ctx.lineTo(width, toPxY(gy));
    }
    ctx.stroke();

    var ox = toPxX(0), oy = toPxY(0);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (oy >= 0 && oy <= height) { ctx.moveTo(0, oy); ctx.lineTo(width, oy); }
    if (ox >= 0 && ox <= width) { ctx.moveTo(ox, 0); ctx.lineTo(ox, height); }
    ctx.stroke();

    ctx.strokeStyle = opts.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    var started = false, prevY = null;
    var steps = Math.max(300, Math.floor(width));
    for (var i = 0; i <= steps; i++) {
      var x = opts.xMin + (i / steps) * (opts.xMax - opts.xMin);
      var y = opts.fn(x);
      if (!isFinite(y) || isNaN(y) || Math.abs(y) > 50) { started = false; prevY = null; continue; }
      if (prevY !== null && Math.abs(y - prevY) > (opts.yMax - opts.yMin) * 0.8) started = false;
      var cx = toPxX(x), cy = toPxY(y);
      if (!started) { ctx.moveTo(cx, cy); started = true; } else { ctx.lineTo(cx, cy); }
      prevY = y;
    }
    ctx.stroke();
  }

  function drawShape3D(canvasOrId, options) {
    var canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var width = rect.width || canvas.width || 500;
    var height = rect.height || canvas.height || 340;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var opts = Object.assign({ shape: 'pyramid', yaw: 0.6, pitch: 0.35, scale: 90 }, options || {});
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    var cosY = Math.cos(opts.yaw), sinY = Math.sin(opts.yaw);
    var cosP = Math.cos(opts.pitch), sinP = Math.sin(opts.pitch);
    function project(p) {
      var x1 = p[0] * cosY - p[2] * sinY;
      var z1 = p[0] * sinY + p[2] * cosY;
      var y2 = p[1] * cosP - z1 * sinP;
      return [width / 2 + x1 * opts.scale, height / 2 - y2 * opts.scale];
    }

    var vertices, edges, labels;
    if (opts.shape === 'prism') {
      vertices = [[-1,-0.8,-0.8],[1,-0.8,-0.8],[0,-0.8,1],[-1,0.9,-0.8],[1,0.9,-0.8],[0,0.9,1]];
      edges = [[0,1,false],[1,2,false],[2,0,true],[3,4,false],[4,5,false],[5,3,false],[0,3,false],[1,4,false],[2,5,false]];
      labels = ['A','B','C',"A'","B'","C'"];
    } else {
      vertices = [[-1,-0.7,-1],[1,-0.7,-1],[1,-0.7,1],[-1,-0.7,1],[0,1.15,0]];
      edges = [[0,1,true],[1,2,false],[2,3,false],[3,0,true],[4,0,true],[4,1,false],[4,2,false],[4,3,false]];
      labels = ['A','B','C','D','S'];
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
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      ctx.restore();
    });

    pts.forEach(function (p, idx) {
      ctx.fillStyle = idx === pts.length - 1 ? '#7C3AED' : '#0F172A';
      ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, Math.PI * 2); ctx.fill();
      ctx.font = '700 13px Inter, sans-serif';
      ctx.fillText(labels[idx], p[0] + 7, p[1] - 6);
    });
  }

  global.MathVizEngine = { drawGraph2D: drawGraph2D, drawShape3D: drawShape3D };
})(window);
