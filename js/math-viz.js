/**
 * MathViz THPT — Engine vẽ đồ thị 2D & mô phỏng hình không gian 3D (js/math-viz.js)
 * Tác giả: SV1 – Nguyễn Xuân Quân
 */

(function (global) {
  'use strict';

  /**
   * Vẽ đồ thị hàm số 2D trên Canvas với hệ trục tọa độ Oxy, lưới, và đường cong mượt.
   * @param {HTMLCanvasElement|string} canvasOrId
   * @param {Object} options
   *   - fn: function(x) => number
   *   - xMin, xMax, yMin, yMax: giới hạn trục (mặc định -6..6)
   *   - color: màu đường cong (mặc định #2563EB)
   *   - asymptotes: mảng x tiệm cận đứng (nếu có)
   *   - extrema: mảng {x, y, label} điểm cực trị
   */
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

    // Nền trắng
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Lưới tọa độ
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

    // Trục Ox, Oy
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

    // Nhãn số trên trục
    ctx.fillStyle = '#64748B';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'center';
    for (var lx = Math.ceil(opts.xMin); lx <= Math.floor(opts.xMax); lx++) {
      if (lx === 0) continue;
      var lpx = toPxX(lx);
      if (originY >= 12 && originY <= height - 14) {
        ctx.fillText(String(lx), lpx, originY + 14);
      }
    }
    ctx.textAlign = 'right';
    for (var ly = Math.ceil(opts.yMin); ly <= Math.floor(opts.yMax); ly++) {
      if (ly === 0) continue;
      var lpy = toPxY(ly);
      if (originX >= 20 && originX <= width - 8) {
        ctx.fillText(String(ly), originX - 6, lpy + 4);
      }
    }

    // Tiệm cận đứng (nếu có)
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

    // Vẽ đường cong hàm số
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

    // Vẽ điểm cực trị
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

  /**
   * Mô phỏng hình không gian 3D (Hình chóp S.ABCD hoặc Lăng trụ) xoay theo góc yaw/pitch
   */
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

    var opts = Object.assign({
      shape: 'pyramid', // 'pyramid' | 'prism'
      yaw: 0.6,
      pitch: 0.35,
      scale: 90
    }, options || {});

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    var cosY = Math.cos(opts.yaw), sinY = Math.sin(opts.yaw);
    var cosP = Math.cos(opts.pitch), sinP = Math.sin(opts.pitch);

    function project(p) {
      var x1 = p[0] * cosY - p[2] * sinY;
      var z1 = p[0] * sinY + p[2] * cosY;
      var y2 = p[1] * cosP - z1 * sinP;
      return [
        width / 2 + x1 * opts.scale,
        height / 2 - y2 * opts.scale
      ];
    }

    var vertices, edges, labels;
    if (opts.shape === 'prism') {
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
      // Hình chóp S.ABCD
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

    // Tô mặt đáy nhẹ
    ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
    ctx.beginPath();
    var baseCount = opts.shape === 'prism' ? 3 : 4;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < baseCount; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();

    // Vẽ cạnh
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

    // Vẽ đỉnh & nhãn
    pts.forEach(function (p, idx) {
      ctx.fillStyle = idx === pts.length - 1 ? '#7C3AED' : '#0F172A';
      ctx.beginPath();
      ctx.arc(p[0], p[1], 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 13px Inter, sans-serif';
      ctx.fillText(labels[idx], p[0] + 7, p[1] - 6);
    });
  }

  global.MathVizEngine = {
    drawGraph2D: drawGraph2D,
    drawShape3D: drawShape3D
  };
})(window);
