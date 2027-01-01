/**
 * MathViz THPT — 18 Công cụ trực quan hóa Lớp 12 (Chương I – VI, l-61..l-78)
 */
(function (global) {
  'use strict';
  if (!global.MathVizLab) return;
  var reg = global.MathVizLab.register;

  // ==================== CHƯƠNG I (t-12-01): ỨNG DỤNG ĐẠO HÀM ====================

  reg({
    id: 'cubic_extrema',
    lessonId: 'l-61',
    topicId: 't-12-01',
    grade: '12',
    category: 'Chương I • Đơn điệu & Cực trị',
    icon: '📈',
    title: 'Khảo Sát Hàm Bậc 3, Miền Đơn Điệu & Bảng Biến Thiên Tự Động',
    hint: 'Kéo a, b, c, d để thấy đồ thị tô màu xanh (đồng biến), đỏ (nghịch biến) và bảng biến thiên cập nhật tức thì!',
    controls: [
      { key: 'a', type: 'range', label: 'a', min: -2, max: 2, step: 0.5, default: 1 },
      { key: 'b', type: 'range', label: 'b', min: -3, max: 3, step: 0.5, default: 0 },
      { key: 'c', type: 'range', label: 'c', min: -5, max: 5, step: 0.5, default: -3 },
      { key: 'd', type: 'range', label: 'd', min: -4, max: 4, step: 0.5, default: 2 }
    ],
    render: function (ctx, w, h, st, H) {
      var a = st.a, b = st.b, c = st.c, d = st.d;
      var f = function (x) { return a * x * x * x + b * x * x + c * x + d; };
      var df = function (x) { return 3 * a * x * x + 2 * b * x + c; };
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -6, yMax: 6 });

      // Color curve segments by monotonicity (green increasing, red decreasing)
      ctx.save();
      ctx.beginPath(); ctx.rect(P.padL, P.padT, P.iw, P.ih); ctx.clip();
      var steps = 360;
      for (var i = 0; i < steps; i++) {
        var x1 = P.xMin + (i / steps) * (P.xMax - P.xMin);
        var x2 = P.xMin + ((i + 1) / steps) * (P.xMax - P.xMin);
        var y1 = f(x1), y2 = f(x2);
        if (Math.abs(y1) > 40 || Math.abs(y2) > 40) continue;
        var inc = df((x1 + x2) / 2) >= 0;
        ctx.strokeStyle = inc ? '#059669' : '#DC2626';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(P.toX(x1), P.toY(y1));
        ctx.lineTo(P.toX(x2), P.toY(y2));
        ctx.stroke();
      }
      ctx.restore();

      // Extrema & variation table
      var table = '';
      if (Math.abs(a) < 1e-6) {
        if (Math.abs(b) < 1e-6) {
          table = "Hàm bậc nhất / hằng: y' = " + H.fmt(c, 1);
        } else {
          var xv = -c / (2 * b), yv = f(xv);
          H.dot(ctx, P.toX(xv), P.toY(yv), 6, '#7C3AED');
          H.label(ctx, 'Cực trị (' + H.fmt(xv, 1) + '; ' + H.fmt(yv, 1) + ')', P.toX(xv) + 8, P.toY(yv) - 10, { color: '#6D28D9' });
          table = 'x  | -∞      ' + H.fmt(xv, 1) + '      +∞\ny\' |    ' + (b > 0 ? '−' : '+') + '    0    ' + (b > 0 ? '+' : '−') + '\ny  |  ' + (b > 0 ? '+∞ ↘ ' + H.fmt(yv, 1) + ' ↗ +∞' : '−∞ ↗ ' + H.fmt(yv, 1) + ' ↘ −∞');
        }
      } else {
        var disc = b * b - 3 * a * c;
        if (disc > 1e-9) {
          var sd = Math.sqrt(disc);
          var roots = [(-b - sd) / (3 * a), (-b + sd) / (3 * a)].sort(function (u, v) { return u - v; });
          var y1r = f(roots[0]), y2r = f(roots[1]);
          roots.forEach(function (xr, idx) {
            var yr = f(xr);
            var isMax = (a > 0 && idx === 0) || (a < 0 && idx === 1);
            var px = P.toX(xr), py = P.toY(yr);
            H.dot(ctx, px, py, 6, '#7C3AED');
            var lbl = (isMax ? 'CĐ' : 'CT') + '(' + H.fmt(xr, 1) + ';' + H.fmt(yr, 1) + ')';
            var dx = xr < 0 ? -74 : 8;
            var dy = isMax ? -12 : 16;
            H.label(ctx, lbl, Math.max(P.padL + 4, Math.min(w - 88, px + dx)), Math.max(P.padT + 14, Math.min(P.padT + P.ih - 34, py + dy)), { color: '#6D28D9' });
          });
          var up = a > 0;
          table = 'x  | -∞     ' + H.fmt(roots[0], 1) + '      ' + H.fmt(roots[1], 1) + '     +∞\n' +
            'y\' |    ' + (up ? '+' : '−') + '    0    ' + (up ? '−' : '+') + '    0    ' + (up ? '+' : '−') + '\n' +
            'y  | ' + (up ? '−∞ ↗ ' + H.fmt(y1r, 1) + ' ↘ ' + H.fmt(y2r, 1) + ' ↗ +∞' : '+∞ ↘ ' + H.fmt(y1r, 1) + ' ↗ ' + H.fmt(y2r, 1) + ' ↘ −∞');
        } else {
          table = 'Δ\' = ' + H.fmt(disc, 2) + ' ≤ 0 ⇒ Không có cực trị, hàm luôn ' + (a > 0 ? 'ĐỒNG BIẾN trên ℝ' : 'NGHỊCH BIẾN trên ℝ');
        }
      }

      var legendTxt = w < 460 ? 'Xanh: Đồng biến • Đỏ: Nghịch biến' : 'Xanh: Đồng biến (y\'>0) • Đỏ: Nghịch biến (y\'<0)';
      H.badge(ctx, legendTxt, 12, h - 28, 'rgba(5,150,105,0.12)', '#047857');
      var formulaStr = (global.MathVizG12 && typeof global.MathVizG12.formatFormula === 'function')
        ? global.MathVizG12.formatFormula(a, b, c, d)
        : ('y = ' + H.fmt(a, 1) + 'x³ + ' + H.fmt(b, 1) + 'x² + ' + H.fmt(c, 1) + 'x + ' + H.fmt(d, 1));
      return { title: 'Bảng biến thiên tự động (' + formulaStr + ')', table: table };
    }
  });

  reg({
    id: 'minmax_interval',
    lessonId: 'l-62',
    topicId: 't-12-01',
    grade: '12',
    category: 'Chương I • GTLN & GTNN',
    icon: '⭐',
    title: 'Tìm GTLN (Max) & GTNN (Min) Trên Đoạn [α; β]',
    hint: 'Kéo hai đầu mút α và β để thu hẹp/mở rộng đoạn xét — hệ thống tự tìm điểm Max và Min (tại cực trị hoặc đầu mút)!',
    controls: [
      { key: 'lo', type: 'range', label: 'Đầu mút trái α', min: -3, max: 1, step: 0.25, default: -2 },
      { key: 'hi', type: 'range', label: 'Đầu mút phải β', min: -0.5, max: 3, step: 0.25, default: 2.25 }
    ],
    render: function (ctx, w, h, st, H) {
      var a = Math.min(st.lo, st.hi - 0.25), b = Math.max(st.hi, a + 0.25);
      var f = function (x) { return x * x * x - 3 * x + 1; };
      var P = H.plane2D(ctx, w, h, { xMin: -3.5, xMax: 3.5, yMin: -6, yMax: 7 });

      // Shaded interval band [a, b]
      ctx.fillStyle = 'rgba(37,99,235,0.08)';
      ctx.fillRect(P.toX(a), P.padT, P.toX(b) - P.toX(a), P.ih);
      // Full curve faint
      H.plotFn(ctx, P, f, { color: '#CBD5E1', width: 2 });
      // Active segment bright
      H.plotFn(ctx, P, f, { color: '#2563EB', width: 3.2, xFrom: a, xTo: b });

      // Candidates: endpoints + critical points -1, 1 if inside [a, b]
      var cands = [a, b];
      if (-1 > a && -1 < b) cands.push(-1);
      if (1 > a && 1 < b) cands.push(1);
      var maxPt = { x: cands[0], y: f(cands[0]) }, minPt = { x: cands[0], y: f(cands[0]) };
      cands.forEach(function (x) {
        var y = f(x);
        if (y > maxPt.y) maxPt = { x: x, y: y };
        if (y < minPt.y) minPt = { x: x, y: y };
      });

      H.dot(ctx, P.toX(maxPt.x), P.toY(H.clamp(maxPt.y, P.yMin, P.yMax)), 7, '#059669');
      H.label(ctx, '★ MAX = ' + H.fmt(maxPt.y, 2) + ' (x=' + H.fmt(maxPt.x, 2) + ')', P.toX(maxPt.x) + 8, P.toY(H.clamp(maxPt.y, P.yMin, P.yMax)) - 12, { color: '#047857' });
      H.dot(ctx, P.toX(minPt.x), P.toY(H.clamp(minPt.y, P.yMin, P.yMax)), 7, '#DC2626');
      H.label(ctx, '▼ MIN = ' + H.fmt(minPt.y, 2) + ' (x=' + H.fmt(minPt.x, 2) + ')', P.toX(minPt.x) + 8, P.toY(H.clamp(minPt.y, P.yMin, P.yMax)) + 14, { color: '#B91C1C' });

      H.badge(ctx, 'Đoạn [' + H.fmt(a, 2) + '; ' + H.fmt(b, 2) + ']  |  Max = ' + H.fmt(maxPt.y, 2) + '  |  Min = ' + H.fmt(minPt.y, 2), 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'GTLN & GTNN của f(x) = x³ − 3x + 1 trên [' + H.fmt(a, 2) + '; ' + H.fmt(b, 2) + ']',
        table: 'Điểm kiểm tra (đầu mút & cực trị trong đoạn): ' + cands.map(function (x) { return 'f(' + H.fmt(x, 2) + ')=' + H.fmt(f(x), 2); }).join(' | ') + '\n' +
          '⇒ MAX = ' + H.fmt(maxPt.y, 3) + ' tại x = ' + H.fmt(maxPt.x, 2) + '   |   MIN = ' + H.fmt(minPt.y, 3) + ' tại x = ' + H.fmt(minPt.x, 2)
      };
    }
  });

  reg({
    id: 'asymptotes_lab',
    lessonId: 'l-63',
    topicId: 't-12-01',
    grade: '12',
    category: 'Chương I • Đường tiệm cận',
    icon: '✂️',
    title: 'Đường Tiệm Cận Đứng, Ngang & Tiệm Cận Xiên (Hàm Phân Thức)',
    hint: 'Đổi giữa hàm bậc 1/bậc 1 (TCĐ + TCN) và bậc 2/bậc 1 (TCĐ + Tiệm cận xiên!) rồi chỉnh các tham số.',
    controls: [
      { key: 'kind', type: 'select', label: 'Dạng hàm phân thức', default: 'oblique', options: [{ value: 'oblique', label: 'Bậc 2/Bậc 1: y = kx + b + m/(x − x₀) (Tiệm cận xiên)' }, { value: 'horiz', label: 'Bậc 1/Bậc 1: y = b + m/(x − x₀) (Tiệm cận ngang)' }] },
      { key: 'x0', type: 'range', label: 'TCĐ x = x₀', min: -2, max: 2, step: 0.5, default: 1 },
      { key: 'b', type: 'range', label: 'Tung độ b', min: -2, max: 2, step: 0.5, default: 1 },
      { key: 'm', type: 'range', label: 'Hệ số dư m', min: -3, max: 3, step: 0.5, default: 1.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var m = Math.abs(st.m) < 0.1 ? 1 : st.m;
      var k = st.kind === 'oblique' ? 1 : 0;
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 6, yMin: -6, yMax: 6 });

      // Vertical asymptote x = x0
      ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(P.toX(st.x0), P.padT); ctx.lineTo(P.toX(st.x0), P.padT + P.ih); ctx.stroke();
      ctx.restore();
      // Horizontal or oblique asymptote y = kx + b
      H.plotFn(ctx, P, function (x) { return k * x + st.b; }, { color: '#D97706', width: 1.8, dash: [6, 4] });
      // Function curve
      H.plotFn(ctx, P, function (x) { return Math.abs(x - st.x0) < 0.04 ? NaN : k * x + st.b + m / (x - st.x0); }, { color: '#2563EB', width: 2.8, steps: 550 });

      // Symmetry center I(x0, k*x0 + b)
      var iy = k * st.x0 + st.b;
      H.dot(ctx, P.toX(st.x0), P.toY(iy), 5.5, '#7C3AED');
      H.label(ctx, 'Tâm ĐX I(' + st.x0 + ';' + H.fmt(iy, 1) + ')', P.toX(st.x0) + 8, P.toY(iy) - 10, { color: '#6D28D9' });

      var asym2 = st.kind === 'oblique' ? 'TC Xiên: y = x + ' + H.fmt(st.b, 1) : 'TC Ngang: y = ' + H.fmt(st.b, 1);
      H.badge(ctx, 'TC Đứng: x = ' + st.x0 + '  |  ' + asym2, 34, 24, 'rgba(220,38,38,0.12)', '#B91C1C');
      return {
        title: 'Phân tích tiệm cận & Tâm đối xứng',
        table: 'Tiệm cận đứng: x = ' + st.x0 + ' (nghiệm mẫu)\n' +
          asym2 + '\n' +
          'Tâm đối xứng của đồ thị là giao điểm 2 tiệm cận: I(' + st.x0 + '; ' + H.fmt(iy, 1) + ')'
      };
    }
  });

  reg({
    id: 'curve_survey_m',
    lessonId: 'l-64',
    topicId: 't-12-01',
    grade: '12',
    category: 'Chương I • Tương giao f(x) = m',
    icon: '🔎',
    title: 'Khảo Sát Đa Hàm & Đếm Số Nghiệm Phương Trình f(x) = m',
    hint: 'Chọn dạng hàm (Bậc 3 / Trùng phương / Phân thức) rồi kéo đường thẳng ngang y = m để đếm trực tiếp số giao điểm!',
    controls: [
      { key: 'fn', type: 'select', label: 'Dạng đồ thị', default: 'quartic', options: [{ value: 'quartic', label: 'Trùng phương: y = 0.5x⁴ − 2x²' }, { value: 'cubic', label: 'Bậc 3: y = x³ − 3x' }, { value: 'rat', label: 'Phân thức: y = (x + 1)/(x − 1)' }] },
      { key: 'm', type: 'range', label: 'Đường thẳng y = m', min: -3.5, max: 3.5, step: 0.25, default: -1 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -4, xMax: 4, yMin: -4.5, yMax: 4.5 });
      var f = st.fn === 'quartic' ? function (x) { return 0.5 * x * x * x * x - 2 * x * x; } :
        st.fn === 'cubic' ? function (x) { return x * x * x - 3 * x; } :
          function (x) { return Math.abs(x - 1) < 0.04 ? NaN : (x + 1) / (x - 1); };

      H.plotFn(ctx, P, f, { color: '#2563EB', width: 2.8, steps: 550 });
      H.plotFn(ctx, P, function () { return st.m; }, { color: '#DC2626', width: 2.2, dash: [6, 4] });

      // Numerical root finder for f(x) = m on [-3.9, 3.9]
      var roots = [];
      var N = 800;
      for (var i = 0; i < N; i++) {
        var x1 = -3.9 + (i / N) * 7.8, x2 = -3.9 + ((i + 1) / N) * 7.8;
        var v1 = f(x1) - st.m, v2 = f(x2) - st.m;
        if (!isFinite(v1) || !isFinite(v2) || Math.abs(v1 - v2) > 4) continue;
        if (Math.abs(v1) < 1e-4 || v1 * v2 < 0) {
          var xr = (x1 + x2) / 2;
          if (!roots.some(function (r) { return Math.abs(r - xr) < 0.08; })) roots.push(xr);
        }
      }
      roots.forEach(function (xr) {
        H.dot(ctx, P.toX(xr), P.toY(st.m), 6, '#059669');
      });

      H.badge(ctx, 'y = ' + H.fmt(st.m, 2) + ' cắt đồ thị tại ' + roots.length + ' điểm ⇒ ' + roots.length + ' nghiệm', 34, 24, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Biện luận số nghiệm bằng tương giao đồ thị',
        table: 'Số giao điểm của (C) và đường thẳng y = ' + H.fmt(st.m, 2) + ': ' + roots.length + ' nghiệm\n' +
          'Hoành độ x ≈ ' + (roots.length ? roots.map(function (r) { return H.fmt(r, 2); }).join(' ; ') : 'Vô nghiệm')
      };
    }
  });

  reg({
    id: 'box_optimization',
    lessonId: 'l-65',
    topicId: 't-12-01',
    grade: '12',
    category: 'Chương I • Bài toán tối ưu thực tiễn',
    icon: '📦',
    title: 'Bài Toán Tối Ưu Thực Tiễn: Cắt 4 Góc Tạo Hộp Thể Tích Max',
    hint: 'Kéo cạnh hình vuông cắt x trên tấm bìa 12×12 cm để xem hình trải 2D và đồ thị thể tích V(x) đạt cực đại tại x = 2 cm!',
    controls: [
      { key: 'x', type: 'range', label: 'Cạnh góc cắt x (cm)', min: 0.25, max: 5.5, step: 0.25, default: 2, unit: ' cm' }
    ],
    render: function (ctx, w, h, st, H) {
      var L = 12;
      var x = st.x;
      var V = x * (L - 2 * x) * (L - 2 * x);
      var Vmax = 2 * 8 * 8; // 128

      // Left: 2D sheet net
      var sq = Math.min(w * 0.38, h - 90);
      var sx = 28, sy = 62;
      var cutPx = (x / L) * sq;

      ctx.fillStyle = 'rgba(37,99,235,0.14)';
      ctx.fillRect(sx, sy, sq, sq);
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, sq, sq);

      // 4 cut corners in red
      ctx.fillStyle = 'rgba(220,38,38,0.28)';
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 1.4;
      [[sx, sy], [sx + sq - cutPx, sy], [sx, sy + sq - cutPx], [sx + sq - cutPx, sy + sq - cutPx]].forEach(function (c) {
        ctx.fillRect(c[0], c[1], cutPx, cutPx);
        ctx.strokeRect(c[0], c[1], cutPx, cutPx);
      });
      // Base inner square
      ctx.strokeStyle = '#059669'; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
      ctx.strokeRect(sx + cutPx, sy + cutPx, sq - 2 * cutPx, sq - 2 * cutPx);
      ctx.setLineDash([]);
      H.label(ctx, 'Đáy ' + H.fmt(L - 2 * x, 1) + '×' + H.fmt(L - 2 * x, 1), sx + sq / 2, sy + sq / 2, { align: 'center', color: '#047857' });

      // Right: V(x) graph
      var gx = sx + sq + 36, gw = w - gx - 20, gy = 54, gh = h - 88;
      var toGX = function (xv) { return gx + (xv / 6) * gw; };
      var toGY = function (vv) { return gy + gh - (vv / 145) * gh; };
      H.arrow(ctx, gx, gy + gh, gx + gw + 8, gy + gh, '#475569', 1.5, 7);
      H.arrow(ctx, gx, gy + gh, gx, gy - 8, '#475569', 1.5, 7);

      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (var i = 0; i <= 120; i++) {
        var xi = (i / 120) * 6;
        var vi = xi * (12 - 2 * xi) * (12 - 2 * xi);
        if (i === 0) ctx.moveTo(toGX(xi), toGY(vi)); else ctx.lineTo(toGX(xi), toGY(vi));
      }
      ctx.stroke();

      H.dot(ctx, toGX(2), toGY(Vmax), 5.5, '#059669');
      H.label(ctx, 'Max 128 (x=2)', toGX(2) + 8, toGY(Vmax) - 8, { color: '#047857', font: '600 11px Inter, sans-serif' });
      H.dot(ctx, toGX(x), toGY(V), 6.5, '#DC2626');

      H.badge(ctx, 'x = ' + H.fmt(x, 2) + ' cm  ⇒  Thể tích V(x) = ' + H.fmt(V, 1) + ' cm³ (Max = 128)', 18, 14, Math.abs(x - 2) < 0.05 ? 'rgba(5,150,105,0.14)' : 'rgba(37,99,235,0.1)', Math.abs(x - 2) < 0.05 ? '#047857' : '#1D4ED8');
      return {
        title: 'Mô hình hóa tối ưu V(x) = x(12 − 2x)² trên (0; 6)',
        table: "V'(x) = (12 − 2x)(12 − 6x) = 0 ⇔ x = 2 (nhận) hoặc x = 6 (loại)\n" +
          'Hiện tại x = ' + H.fmt(x, 2) + ' cm ⇒ V = ' + H.fmt(V, 2) + ' cm³ (đạt ' + H.fmt((V / Vmax) * 100, 1) + '% tối ưu)'
      };
    }
  });

  // ==================== CHƯƠNG II (t-12-02): VECTƠ & OXYZ ====================

  reg({
    id: 'vector_box_rule_3d',
    lessonId: 'l-66',
    topicId: 't-12-02',
    grade: '12',
    category: 'Chương II • Vectơ trong không gian',
    icon: '📦',
    is3D: true,
    title: '3D Quy Tắc Hình Hộp: →AC\' = →AB + →AD + →AA\'',
    hint: 'Xoay 3D và chỉnh 3 cạnh a, b, c của hình hộp để thấy đường chéo →AC\' là tổng 3 vectơ đồng quy tại A!',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 34, unit: '°' },
      { key: 'a', type: 'range', label: 'AB = a', min: 1, max: 2.5, step: 0.25, default: 2 },
      { key: 'b', type: 'range', label: 'AD = b', min: 1, max: 2.5, step: 0.25, default: 1.75 },
      { key: 'c', type: 'range', label: "AA' = c", min: 1, max: 2.5, step: 0.25, default: 1.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 62, 34);
      var a = st.a, b = st.b, c = st.c;
      var A = [0, 0, 0], B = [a, 0, 0], D = [0, b, 0], C = [a, b, 0];
      var A1 = [0, 0, c], B1 = [a, 0, c], D1 = [0, b, c], C1 = [a, b, c];

      [[B, C], [D, C], [A1, B1], [B1, C1], [C1, D1], [D1, A1], [B, B1], [C, C1], [D, D1]].forEach(function (e) {
        H.line3D(ctx, P3, e[0], e[1], '#94A3B8', 1.4, true);
      });
      H.arrow3D(ctx, P3, A, B, '#2563EB', 2.8);
      H.arrow3D(ctx, P3, A, D, '#059669', 2.8);
      H.arrow3D(ctx, P3, A, A1, '#7C3AED', 2.8);
      H.arrow3D(ctx, P3, A, C1, '#DC2626', 3.4);

      H.point3D(ctx, P3, A, 'A'); H.point3D(ctx, P3, B, 'B', '#2563EB'); H.point3D(ctx, P3, D, 'D', '#059669');
      H.point3D(ctx, P3, A1, "A'", '#7C3AED'); H.point3D(ctx, P3, C1, "C'", '#DC2626');

      var diag = Math.hypot(a, b, c);
      H.badge(ctx, "|→AC'| = √(a²+b²+c²) = " + H.fmt(diag, 3), 16, 14, 'rgba(220,38,38,0.12)', '#B91C1C');
      return {
        title: 'Quy tắc hình hộp trong không gian 3 chiều',
        table: "→AC' = →AB + →AD + →AA' = (" + a + '; ' + b + '; ' + c + ')\n' +
          "Độ dài đường chéo không gian AC' = √(" + a + '² + ' + b + '² + ' + c + '²) = ' + H.fmt(diag, 3)
      };
    }
  });

  reg({
    id: 'oxyz_point_3d',
    lessonId: 'l-67',
    topicId: 't-12-02',
    grade: '12',
    category: 'Chương II • Hệ trục Oxyz',
    icon: '🧭',
    is3D: true,
    title: '3D Hệ Trục Oxyz & Hình Chiếu Tọa Độ Điểm M(x; y; z)',
    hint: 'Kéo tọa độ x, y, z để thấy điểm M(x; y; z) và các đường gióng vuông góc lên 3 mặt phẳng tọa độ (Oxy), (Oyz), (Oxz).',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 32, unit: '°' },
      { key: 'x', type: 'range', label: 'Hoành độ x', min: -2, max: 2.5, step: 0.5, default: 2 },
      { key: 'y', type: 'range', label: 'Tung độ y', min: -2, max: 2.5, step: 0.5, default: 1.5 },
      { key: 'z', type: 'range', label: 'Cao độ z', min: -2, max: 2.5, step: 0.5, default: 2 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 58, 22);
      H.drawAxes3D(ctx, P3, 2.8);
      var x = st.x, y = st.y, z = st.z;
      var M = [x, y, z], Mxy = [x, y, 0];
      H.line3D(ctx, P3, [x, 0, 0], Mxy, '#94A3B8', 1.4, true);
      H.line3D(ctx, P3, [0, y, 0], Mxy, '#94A3B8', 1.4, true);
      H.line3D(ctx, P3, Mxy, M, '#2563EB', 1.8, true);
      H.line3D(ctx, P3, [0, 0, z], M, '#94A3B8', 1.4, true);
      H.arrow3D(ctx, P3, [0, 0, 0], M, '#7C3AED', 2.8);

      H.point3D(ctx, P3, Mxy, 'H(' + x + ';' + y + ';0)', '#059669');
      H.point3D(ctx, P3, M, 'M(' + x + ';' + y + ';' + z + ')', '#7C3AED');

      H.badge(ctx, 'OM = √(x²+y²+z²) = ' + H.fmt(Math.hypot(x, y, z), 3), 16, 14, 'rgba(124,58,237,0.12)', '#6D28D9');
      return {
        title: 'Phân tích tọa độ điểm M trong hệ trục Oxyz',
        table: '→OM = ' + x + '→i + ' + y + '→j + ' + z + '→k   |   Độ dài OM = ' + H.fmt(Math.hypot(x, y, z), 3) + '\n' +
          'Hình chiếu lên (Oxy): (' + x + '; ' + y + '; 0)  |  (Oyz): (0; ' + y + '; ' + z + ')  |  (Oxz): (' + x + '; 0; ' + z + ')'
      };
    }
  });

  reg({
    id: 'oxyz_cross_dot_3d',
    lessonId: 'l-68',
    topicId: 't-12-02',
    grade: '12',
    category: 'Chương II • Tọa độ phép toán Vectơ',
    icon: '✖️',
    is3D: true,
    title: '3D Tích Vô Hướng →u·→v & Tích Có Hướng [→u, →v] Trong Oxyz',
    hint: 'Chỉnh tọa độ →u, →v để thấy vectơ tích có hướng →n = [→u, →v] luôn vuông góc với mặt phẳng hình bình hành (→u, →v)!',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 30, unit: '°' },
      { key: 'ux', type: 'range', label: 'uₓ', min: -2, max: 2, step: 0.5, default: 2 },
      { key: 'uy', type: 'range', label: 'uᵧ', min: -2, max: 2, step: 0.5, default: 0.5 },
      { key: 'vy', type: 'range', label: 'vᵧ (v = (0, vᵧ, v_z))', min: -2, max: 2, step: 0.5, default: 1.5 },
      { key: 'vz', type: 'range', label: 'v_z', min: -2, max: 2, step: 0.5, default: 1 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 52, 20);
      H.drawAxes3D(ctx, P3, 2.5);
      var u = [st.ux, st.uy, 0], v = [0, st.vy, st.vz];
      var sum = [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
      var cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      var dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      var area = Math.hypot(cross[0], cross[1], cross[2]);
      var lu = Math.hypot(u[0], u[1], u[2]) || 1, lv = Math.hypot(v[0], v[1], v[2]) || 1;
      var ang = (Math.acos(H.clamp(dot / (lu * lv), -1, 1)) * 180) / Math.PI;

      H.poly3D(ctx, P3, [[0, 0, 0], u, sum, v], 'rgba(37,99,235,0.16)', '#2563EB', 1.4);
      H.arrow3D(ctx, P3, [0, 0, 0], u, '#2563EB', 2.8);
      H.arrow3D(ctx, P3, [0, 0, 0], v, '#059669', 2.8);
      // Scale cross slightly if huge so it stays on screen
      var sc = area > 2.8 ? 2.8 / area : 1;
      H.arrow3D(ctx, P3, [0, 0, 0], [cross[0] * sc, cross[1] * sc, cross[2] * sc], '#DC2626', 3.2);

      H.point3D(ctx, P3, u, '→u', '#2563EB');
      H.point3D(ctx, P3, v, '→v', '#059669');
      H.point3D(ctx, P3, [cross[0] * sc, cross[1] * sc, cross[2] * sc], '[→u,→v]', '#DC2626');

      H.badge(ctx, '→u·→v = ' + H.fmt(dot, 2) + '  |  Góc = ' + H.fmt(ang, 1) + '°  |  S_HBH = ' + H.fmt(area, 2), 16, 14, 'rgba(220,38,38,0.12)', '#B91C1C');
      return {
        title: 'Biểu thức tọa độ tích vô hướng & tích có hướng',
        table: '→u = (' + u.join('; ') + '),  →v = (' + v.join('; ') + ')\n' +
          'Tích vô hướng →u·→v = ' + H.fmt(dot, 2) + '  ⇒  Góc (→u, →v) = ' + H.fmt(ang, 1) + '°\n' +
          'Tích có hướng [→u, →v] = (' + cross.map(function (c) { return H.fmt(c, 2); }).join('; ') + ')  |  |[→u,→v]| = ' + H.fmt(area, 3)
      };
    }
  });

  // ==================== CHƯƠNG III (t-12-03): ĐỘ PHÂN TÁN GHÉP NHÓM ====================

  reg({
    id: 'grouped_iqr_viz',
    lessonId: 'l-69',
    topicId: 't-12-03',
    grade: '12',
    category: 'Chương III • Khoảng biến thiên & Δ_Q',
    icon: '📏',
    title: 'So Sánh Khoảng Biến Thiên R & Khoảng Tứ Phân Vị Δ_Q (2 Mẫu)',
    hint: 'Tăng độ tập trung của Mẫu A so với Mẫu B để thấy vùng 50% dữ liệu trung tâm Δ_Q = Q₃ − Q₁ co lại rõ rệt!',
    controls: [
      { key: 'concA', type: 'range', label: 'Độ tập trung Mẫu A', min: 1, max: 5, step: 1, default: 4 },
      { key: 'concB', type: 'range', label: 'Độ tập trung Mẫu B', min: 1, max: 5, step: 1, default: 1 }
    ],
    render: function (ctx, w, h, st, H) {
      function makeStats(conc) {
        var f = conc === 5 ? [2, 8, 30, 8, 2] : conc === 4 ? [4, 10, 22, 10, 4] : conc === 3 ? [6, 11, 16, 11, 6] : conc === 2 ? [9, 10, 12, 10, 9] : [13, 8, 8, 8, 13];
        var edges = [0, 2, 4, 6, 8, 10];
        var n = 50, cum = [0];
        f.forEach(function (v) { cum.push(cum[cum.length - 1] + v); });
        function qAt(p) {
          var target = p * n;
          for (var i = 0; i < 5; i++) {
            if (cum[i + 1] >= target) return edges[i] + ((target - cum[i]) / f[i]) * 2;
          }
          return 10;
        }
        return { f: f, q1: qAt(0.25), q2: qAt(0.5), q3: qAt(0.75) };
      }
      var sA = makeStats(st.concA), sB = makeStats(st.concB);
      var pad = 42;
      var toX = function (v) { return pad + (v / 10) * (w - 2 * pad); };

      function drawRow(y, name, s, col) {
        H.label(ctx, name + ' (Δ_Q = ' + H.fmt(s.q3 - s.q1, 2) + ')', pad, y - 34, { color: col });
        ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(toX(0), y); ctx.lineTo(toX(10), y); ctx.stroke();
        // IQR Box
        H.roundRect(ctx, toX(s.q1), y - 18, toX(s.q3) - toX(s.q1), 36, 6);
        ctx.fillStyle = col === '#2563EB' ? 'rgba(37,99,235,0.25)' : 'rgba(217,119,6,0.25)'; ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(toX(s.q2), y - 18); ctx.lineTo(toX(s.q2), y + 18); ctx.stroke();
        H.label(ctx, 'Q₁=' + H.fmt(s.q1, 2), toX(s.q1), y + 30, { align: 'center', font: '600 10.5px Inter, sans-serif', color: col });
        H.label(ctx, 'Q₃=' + H.fmt(s.q3, 2), toX(s.q3), y + 30, { align: 'center', font: '600 10.5px Inter, sans-serif', color: col });
      }

      drawRow(120, 'Mẫu A', sA, '#2563EB');
      drawRow(244, 'Mẫu B', sB, '#D97706');

      var iqrA = sA.q3 - sA.q1, iqrB = sB.q3 - sB.q1;
      var cmp = Math.abs(iqrA - iqrB) < 0.05 ? 'Độ phân tán bằng nhau' : (iqrA < iqrB ? 'Mẫu A ĐỒNG ĐỀU hơn Mẫu B' : 'Mẫu B ĐỒNG ĐỀU hơn Mẫu A');
      H.badge(ctx, 'Cùng R = 10, nhưng ' + cmp, 18, 14, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'So sánh Khoảng biến thiên R & Khoảng tứ phân vị Δ_Q',
        table: 'Cả 2 mẫu cùng có Khoảng biến thiên R = 10 − 0 = 10.\n' +
          'Mẫu A: Q₁=' + H.fmt(sA.q1, 2) + ', Q₃=' + H.fmt(sA.q3, 2) + ' ⇒ Δ_Q(A) = ' + H.fmt(iqrA, 2) + '\n' +
          'Mẫu B: Q₁=' + H.fmt(sB.q1, 2) + ', Q₃=' + H.fmt(sB.q3, 2) + ' ⇒ Δ_Q(B) = ' + H.fmt(iqrB, 2) + ' ⇒ ' + cmp
      };
    }
  });

  reg({
    id: 'grouped_variance_viz',
    lessonId: 'l-70',
    topicId: 't-12-03',
    grade: '12',
    category: 'Chương III • Phương sai & Độ lệch chuẩn',
    icon: '🔔',
    title: 'Đường Cong Phân Bố, Phương Sai s² & Dải Độ Lệch Chuẩn [x̄ − s; x̄ + s]',
    hint: 'Kéo độ lệch chuẩn s để thấy đường cong phân bố dẹt rộng ra hay nhọn cao lên quanh số trung bình x̄ = 5.',
    controls: [
      { key: 'mu', type: 'range', label: 'Số trung bình x̄', min: 3, max: 7, step: 0.5, default: 5 },
      { key: 'sd', type: 'range', label: 'Độ lệch chuẩn s', min: 0.6, max: 2.5, step: 0.1, default: 1.2 }
    ],
    render: function (ctx, w, h, st, H) {
      var mu = st.mu, s = st.sd;
      var pdf = function (x) { return (1 / (s * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((x - mu) / s, 2)); };
      var P = H.plane2D(ctx, w, h, { xMin: 0, xMax: 10, yMin: 0, yMax: 0.72, gridStepX: 1, gridStepY: 0.2, xLabel: 'x', yLabel: 'Mật độ' });

      // Fill [mu - s, mu + s] (~68%)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(P.toX(Math.max(0, mu - s)), P.toY(0));
      for (var i = 0; i <= 60; i++) {
        var xi = Math.max(0, mu - s) + (i / 60) * (Math.min(10, mu + s) - Math.max(0, mu - s));
        ctx.lineTo(P.toX(xi), P.toY(pdf(xi)));
      }
      ctx.lineTo(P.toX(Math.min(10, mu + s)), P.toY(0));
      ctx.closePath();
      ctx.fillStyle = 'rgba(37,99,235,0.22)';
      ctx.fill();
      ctx.restore();

      H.plotFn(ctx, P, pdf, { color: '#2563EB', width: 2.8 });
      // Mean line
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(P.toX(mu), P.toY(0)); ctx.lineTo(P.toX(mu), P.toY(pdf(mu))); ctx.stroke();
      ctx.restore();
      H.label(ctx, 'x̄=' + mu, P.toX(mu), P.toY(pdf(mu)) - 12, { align: 'center', color: '#B91C1C' });

      H.badge(ctx, 'Phương sai s² = ' + H.fmt(s * s, 2) + '  |  Độ lệch chuẩn s = ' + H.fmt(s, 2), 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Ý nghĩa của Phương sai s² và Độ lệch chuẩn s',
        table: 'Trung bình x̄ = ' + mu + '  |  Phương sai s² = ' + H.fmt(s * s, 3) + '  |  Độ lệch chuẩn s = ' + H.fmt(s, 2) + '\n' +
          'Vùng tô xanh [x̄ − s; x̄ + s] = [' + H.fmt(mu - s, 2) + '; ' + H.fmt(mu + s, 2) + '] (s càng nhỏ ⇒ dữ liệu càng ít phân tán).'
      };
    }
  });

  // ==================== CHƯƠNG IV (t-12-04): NGUYÊN HÀM & TÍCH PHÂN ====================

  reg({
    id: 'antiderivative_family',
    lessonId: 'l-71',
    topicId: 't-12-04',
    grade: '12',
    category: 'Chương IV • Nguyên hàm',
    icon: '〰️',
    title: 'Trường Hướng f(x) & Họ Đường Cong Nguyên Hàm F(x) + C',
    hint: 'Kéo hằng số C để thấy họ các đường cong nguyên hàm dịch chuyển tịnh tiến theo trục Oy và luôn tiếp xúc trường hướng f(x)!',
    controls: [
      { key: 'fn', type: 'select', label: 'Hàm số f(x)', default: 'x2', options: [{ value: 'x2', label: 'f(x) = x  ⇒  F(x) = ½x² + C' }, { value: 'cos', label: 'f(x) = cos(x)  ⇒  F(x) = sin(x) + C' }, { value: 'cub', label: 'f(x) = x² − 1  ⇒  F(x) = ⅓x³ − x + C' }] },
      { key: 'C', type: 'range', label: 'Hằng số C', min: -2.5, max: 2.5, step: 0.25, default: 0.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -3.5, xMax: 3.5, yMin: -4, yMax: 4 });
      var f = st.fn === 'x2' ? function (x) { return x; } : st.fn === 'cos' ? Math.cos : function (x) { return x * x - 1; };
      var F = st.fn === 'x2' ? function (x) { return 0.5 * x * x; } : st.fn === 'cos' ? Math.sin : function (x) { return (x * x * x) / 3 - x; };

      // Slope field dashes
      ctx.save();
      ctx.strokeStyle = 'rgba(148,163,184,0.65)'; ctx.lineWidth = 1.2;
      for (var gx = -3; gx <= 3; gx += 0.6) {
        var slope = f(gx);
        var ang = Math.atan(slope);
        var dx = 0.18 * Math.cos(ang), dy = 0.18 * Math.sin(ang);
        for (var gy = -3.2; gy <= 3.2; gy += 0.8) {
          ctx.beginPath();
          ctx.moveTo(P.toX(gx - dx), P.toY(gy - dy));
          ctx.lineTo(P.toX(gx + dx), P.toY(gy + dy));
          ctx.stroke();
        }
      }
      ctx.restore();

      // Family members in light blue
      [-2, -1, 0, 1, 2].forEach(function (cVal) {
        H.plotFn(ctx, P, function (x) { return F(x) + cVal; }, { color: 'rgba(37,99,235,0.22)', width: 1.5 });
      });
      // Highlighted member F(x) + C
      H.plotFn(ctx, P, function (x) { return F(x) + st.C; }, { color: '#7C3AED', width: 3 });
      H.dot(ctx, P.toX(0), P.toY(F(0) + st.C), 5.5, '#7C3AED');

      H.badge(ctx, 'Đang chọn hằng số C = ' + H.fmt(st.C, 2) + ' (tịnh tiến dọc Oy)', 34, 24, 'rgba(124,58,237,0.12)', '#6D28D9');
      return {
        title: 'Họ nguyên hàm ∫ f(x)dx = F(x) + C',
        table: 'Mọi đường cong trong họ đều có cùng đạo hàm F\'(x) = f(x) tại cùng hoành độ x.\n' +
          'Biết thêm 1 điểm đi qua F(0) = ' + H.fmt(F(0) + st.C, 2) + ' ⇒ xác định duy nhất C = ' + H.fmt(st.C, 2)
      };
    }
  });

  reg({
    id: 'riemann_integral',
    lessonId: 'l-72',
    topicId: 't-12-04',
    grade: '12',
    category: 'Chương IV • Tích phân',
    icon: '∫',
    title: 'Tổng Riemann & Diện Tích Có Dấu ∫ₐᵇ f(x)dx',
    hint: 'Tăng số hình chữ nhật chia n (từ 4 → 48) và kéo cận [a; b] để thấy tổng Riemann hội tụ về tích phân chính xác!',
    controls: [
      { key: 'fn', type: 'select', label: 'Hàm số f(x)', default: 'quad', options: [{ value: 'quad', label: 'f(x) = 0.5x² + 0.5' }, { value: 'sin', label: 'f(x) = 2·sin(x)' }, { value: 'lin', label: 'f(x) = x − 1' }] },
      { key: 'a', type: 'range', label: 'Cận dưới a', min: -1, max: 2, step: 0.5, default: 0 },
      { key: 'b', type: 'range', label: 'Cận trên b', min: 1, max: 4.5, step: 0.5, default: 3 },
      { key: 'n', type: 'range', label: 'Số cột Riemann n', min: 3, max: 40, step: 1, default: 10 }
    ],
    render: function (ctx, w, h, st, H) {
      var a = Math.min(st.a, st.b - 0.5), b = Math.max(st.b, a + 0.5);
      var f = st.fn === 'quad' ? function (x) { return 0.5 * x * x + 0.5; } :
        st.fn === 'sin' ? function (x) { return 2 * Math.sin(x); } :
          function (x) { return x - 1; };
      var exactFn = st.fn === 'quad' ? function (x) { return (x * x * x) / 6 + 0.5 * x; } :
        st.fn === 'sin' ? function (x) { return -2 * Math.cos(x); } :
          function (x) { return 0.5 * x * x - x; };
      var exact = exactFn(b) - exactFn(a);

      var P = H.plane2D(ctx, w, h, { xMin: -1.5, xMax: 5, yMin: -2.8, yMax: 6 });

      // Midpoint Riemann rectangles
      var dx = (b - a) / st.n;
      var rSum = 0;
      for (var i = 0; i < st.n; i++) {
        var xL = a + i * dx, xM = xL + dx / 2;
        var ym = f(xM);
        rSum += ym * dx;
        var px1 = P.toX(xL), px2 = P.toX(xL + dx);
        var py0 = P.toY(0), pym = P.toY(ym);
        ctx.fillStyle = ym >= 0 ? 'rgba(5,150,105,0.28)' : 'rgba(220,38,38,0.28)';
        ctx.fillRect(px1, Math.min(py0, pym), Math.max(1, px2 - px1), Math.abs(pym - py0));
        ctx.strokeStyle = ym >= 0 ? '#059669' : '#DC2626'; ctx.lineWidth = 1;
        ctx.strokeRect(px1, Math.min(py0, pym), Math.max(1, px2 - px1), Math.abs(pym - py0));
      }

      H.plotFn(ctx, P, f, { color: '#2563EB', width: 2.8 });
      H.badge(ctx, 'Riemann (' + st.n + ' cột) = ' + H.fmt(rSum, 4) + '  |  Tích phân đúng = ' + H.fmt(exact, 4), 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Định lý Newton–Leibniz ∫_' + a + '^' + b + ' f(x)dx = F(b) − F(a)',
        table: 'Tổng Riemann trung điểm (n=' + st.n + '): ' + H.fmt(rSum, 4) + '\n' +
          'Giá trị tích phân chính xác: ' + H.fmt(exact, 4) + '  |  Sai số = ' + H.fmt(Math.abs(rSum - exact), 4)
      };
    }
  });

  reg({
    id: 'integral_apps_viz',
    lessonId: 'l-73',
    topicId: 't-12-04',
    grade: '12',
    category: 'Chương IV • Ứng dụng tích phân',
    icon: '🏺',
    title: 'Diện Tích Hình Phẳng & Khối Tròn Xoay Quanh Trục Ox',
    hint: 'Chuyển giữa tính Diện tích kẹp giữa 2 đồ thị và Thể tích khối tròn xoay V = π∫f²(x)dx (hiển thị lát cắt đĩa 3D)!',
    controls: [
      { key: 'mode', type: 'select', label: 'Ứng dụng hình học', default: 'volume', options: [{ value: 'volume', label: 'Khối tròn xoay quanh Ox (V = π∫f²dx)' }, { value: 'area', label: 'Diện tích giữa 2 đồ thị S = ∫|f−g|dx' }] },
      { key: 'b', type: 'range', label: 'Cận trên b (a = 0)', min: 1, max: 3.5, step: 0.25, default: 2.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -0.5, xMax: 4, yMin: -3, yMax: 3 });
      if (st.mode === 'volume') {
        var f = function (x) { return 0.6 + 0.55 * Math.sqrt(Math.max(0, x)); };
        // Draw 3D-like elliptical cross-section discs along [0, b]
        var slices = 16;
        for (var i = slices; i >= 0; i--) {
          var xi = (i / slices) * st.b;
          var ri = f(xi);
          var cx = P.toX(xi);
          var ry = Math.abs(P.toY(ri) - P.toY(0));
          var rx = Math.max(4, ry * 0.28);
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, P.oy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fillStyle = i === slices ? 'rgba(124,58,237,0.28)' : 'rgba(37,99,235,0.12)';
          ctx.fill();
          ctx.strokeStyle = i === slices ? '#7C3AED' : 'rgba(37,99,235,0.5)';
          ctx.lineWidth = i === slices ? 2 : 1.1;
          ctx.stroke();
          ctx.restore();
        }
        H.plotFn(ctx, P, f, { color: '#2563EB', width: 2.6, xFrom: 0, xTo: st.b });
        H.plotFn(ctx, P, function (x) { return -f(x); }, { color: '#2563EB', width: 2.2, dash: [4, 3], xFrom: 0, xTo: st.b });
        // Numerical V = pi * int f^2 dx
        var vol = 0, steps = 200, dx = st.b / steps;
        for (var k = 0; k < steps; k++) {
          var xm = (k + 0.5) * dx;
          vol += Math.PI * f(xm) * f(xm) * dx;
        }
        H.badge(ctx, 'Thể tích tròn xoay V = π∫₀^' + st.b + ' f²(x)dx ≈ ' + H.fmt(vol, 2) + ' (' + H.fmt(vol / Math.PI, 2) + 'π)', 34, 24, 'rgba(124,58,237,0.12)', '#6D28D9');
        return {
          title: 'Thể tích vật thể tròn xoay quanh trục Ox',
          table: 'Đường sinh y = 0.6 + 0.55√x trên [0; ' + st.b + ']\nV = π·∫ f²(x)dx ≈ ' + H.fmt(vol / Math.PI, 3) + 'π ≈ ' + H.fmt(vol, 3)
        };
      } else {
        var f1 = function (x) { return 0.5 * x + 0.6; };
        var g1 = function (x) { return 0.35 * x * x - 0.3; };
        ctx.save();
        ctx.beginPath();
        for (var j = 0; j <= 80; j++) {
          var xj = (j / 80) * st.b;
          if (j === 0) ctx.moveTo(P.toX(xj), P.toY(f1(xj))); else ctx.lineTo(P.toX(xj), P.toY(f1(xj)));
        }
        for (var j2 = 80; j2 >= 0; j2--) {
          var xj2 = (j2 / 80) * st.b;
          ctx.lineTo(P.toX(xj2), P.toY(g1(xj2)));
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(5,150,105,0.22)'; ctx.fill();
        ctx.restore();
        H.plotFn(ctx, P, f1, { color: '#2563EB', width: 2.6 });
        H.plotFn(ctx, P, g1, { color: '#DC2626', width: 2.6 });
        var area = 0, stp = 200, hdx = st.b / stp;
        for (var m = 0; m < stp; m++) { var xm2 = (m + 0.5) * hdx; area += Math.abs(f1(xm2) - g1(xm2)) * hdx; }
        H.badge(ctx, 'Diện tích hình phẳng S = ∫₀^' + st.b + ' |f(x)−g(x)|dx ≈ ' + H.fmt(area, 3), 34, 24, 'rgba(5,150,105,0.12)', '#047857');
        return {
          title: 'Diện tích hình phẳng giới hạn bởi 2 đường cong',
          table: 'f(x) = 0.5x + 0.6 (xanh)  |  g(x) = 0.35x² − 0.3 (đỏ)\nS = ∫₀^' + st.b + ' |f(x) − g(x)| dx ≈ ' + H.fmt(area, 4)
        };
      }
    }
  });

  // ==================== CHƯƠNG V (t-12-05): TỌA ĐỘ TRONG KHÔNG GIAN OXYZ ====================

  reg({
    id: 'oxyz_plane_3d',
    lessonId: 'l-74',
    topicId: 't-12-05',
    grade: '12',
    category: 'Chương V • Phương trình mặt phẳng',
    icon: '📄',
    is3D: true,
    title: '3D Mặt Phẳng Chắn (P): x/a + y/b + z/c = 1 & Pháp Tuyến →n',
    hint: 'Chỉnh 3 giao điểm a, b, c trên 3 trục Ox, Oy, Oz để thấy mặt phẳng chắn và vectơ pháp tuyến →n ⊥ (P)!',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 34, unit: '°' },
      { key: 'a', type: 'range', label: 'Chắn Ox (a)', min: 1, max: 3, step: 0.5, default: 2.5 },
      { key: 'b', type: 'range', label: 'Chắn Oy (b)', min: 1, max: 3, step: 0.5, default: 2 },
      { key: 'c', type: 'range', label: 'Chắn Oz (c)', min: 1, max: 3, step: 0.5, default: 2 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 56, 26);
      H.drawAxes3D(ctx, P3, 3.2);
      var A = [st.a, 0, 0], B = [0, st.b, 0], C = [0, 0, st.c];
      H.poly3D(ctx, P3, [A, B, C], 'rgba(37,99,235,0.22)', '#2563EB', 2.4);

      // Normal vector n = (1/a, 1/b, 1/c) drawn from centroid G
      var G = [st.a / 3, st.b / 3, st.c / 3];
      var nx = 1 / st.a, ny = 1 / st.b, nz = 1 / st.c;
      var nl = Math.hypot(nx, ny, nz);
      var tip = [G[0] + (nx / nl) * 1.3, G[1] + (ny / nl) * 1.3, G[2] + (nz / nl) * 1.3];
      H.arrow3D(ctx, P3, G, tip, '#DC2626', 3);

      H.point3D(ctx, P3, A, 'A(' + st.a + ';0;0)', '#2563EB');
      H.point3D(ctx, P3, B, 'B(0;' + st.b + ';0)', '#059669');
      H.point3D(ctx, P3, C, 'C(0;0;' + st.c + ')', '#7C3AED');
      H.point3D(ctx, P3, tip, '→n ⊥ (P)', '#DC2626');

      var dO = 1 / nl;
      H.badge(ctx, 'd(O, (P)) = ' + H.fmt(dO, 3) + '  |  PT chắn: x/' + st.a + ' + y/' + st.b + ' + z/' + st.c + ' = 1', 16, 14, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Phương trình mặt phẳng theo đoạn chắn & Vectơ pháp tuyến',
        table: 'Phương trình: x/' + st.a + ' + y/' + st.b + ' + z/' + st.c + ' = 1\n' +
          'Một vectơ pháp tuyến: →n = (' + H.fmt(st.b * st.c, 1) + '; ' + H.fmt(st.a * st.c, 1) + '; ' + H.fmt(st.a * st.b, 1) + ')\n' +
          'Khoảng cách từ gốc O đến (P): d(O, (P)) = 1/√(1/a² + 1/b² + 1/c²) = ' + H.fmt(dO, 3)
      };
    }
  });

  reg({
    id: 'oxyz_line_3d',
    lessonId: 'l-75',
    topicId: 't-12-05',
    grade: '12',
    category: 'Chương V • Đường thẳng Oxyz',
    icon: '↗️',
    is3D: true,
    title: '3D Đường Thẳng Tham Số Trong Oxyz & Điểm Động M(t)',
    hint: 'Kéo tham số t để điểm M(t) = M₀ + t·→u trượt dọc đường thẳng Δ trong không gian và giao với mặt phẳng (Oxy)!',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 34, unit: '°' },
      { key: 't', type: 'range', label: 'Tham số t', min: -1.5, max: 2, step: 0.1, default: 0.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 56, 20);
      H.poly3D(ctx, P3, [[-2.2, -2.2, 0], [2.5, -2.2, 0], [2.5, 2.5, 0], [-2.2, 2.5, 0]], 'rgba(148,163,184,0.1)', '#CBD5E1', 1);
      H.drawAxes3D(ctx, P3, 2.8);

      var M0 = [0.5, 0.5, 1.0], u = [1, 0.5, -1];
      var ptAt = function (tv) { return [M0[0] + tv * u[0], M0[1] + tv * u[1], M0[2] + tv * u[2]]; };
      var M = ptAt(st.t);
      var hitOxy = ptAt(1); // z = 1 - t = 0 => t = 1

      H.line3D(ctx, P3, ptAt(-1.6), ptAt(2.2), '#2563EB', 2.6);
      H.arrow3D(ctx, P3, M0, [M0[0] + u[0], M0[1] + u[1], M0[2] + u[2]], '#059669', 2.8);
      H.point3D(ctx, P3, M0, 'M₀(0.5;0.5;1)', '#0F172A');
      H.point3D(ctx, P3, hitOxy, 'Giao (Oxy)', '#D97706');
      H.point3D(ctx, P3, M, 'M(t=' + H.fmt(st.t, 1) + ')', '#DC2626');

      H.badge(ctx, 'M(' + H.fmt(M[0], 1) + '; ' + H.fmt(M[1], 1) + '; ' + H.fmt(M[2], 1) + ')', 16, 14, 'rgba(220,38,38,0.12)', '#B91C1C');
      return {
        title: 'Phương trình tham số & chính tắc của đường thẳng Δ',
        table: 'PT tham số: x = 0.5 + t ;  y = 0.5 + 0.5t ;  z = 1 − t\n' +
          'Vectơ chỉ phương →u = (1; 0.5; −1)  |  Tại t = ' + H.fmt(st.t, 1) + ': M(' + M.map(function (v) { return H.fmt(v, 2); }).join('; ') + ')\n' +
          'Giao điểm với (Oxy) (z = 0 ⇒ t = 1): K(1.5; 1; 0)'
      };
    }
  });

  reg({
    id: 'oxyz_sphere_3d',
    lessonId: 'l-76',
    topicId: 't-12-05',
    grade: '12',
    category: 'Chương V • Phương trình mặt cầu',
    icon: '🌐',
    is3D: true,
    title: '3D Mặt Cầu (I, R) & Giao Tuyến Đường Tròn Với Mặt Phẳng (P)',
    hint: 'Kéo khoảng cách d của mặt phẳng cắt (P) để thấy: d < R (cắt đường tròn r = √(R²−d²)), d = R (tiếp xúc), d > R (không giao)!',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 26, unit: '°' },
      { key: 'R', type: 'range', label: 'Bán kính mặt cầu R', min: 1.4, max: 2.4, step: 0.2, default: 2 },
      { key: 'd', type: 'range', label: 'Khoảng cách mặt cắt d', min: 0, max: 2.6, step: 0.2, default: 1.2 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 22, 62, 10);
      var R = st.R, d = st.d;
      var center = P3.p([0, 0, 0]);
      var pxR = R * P3.scale;

      // Sphere outer contour & wireframe latitude/longitude
      ctx.save();
      ctx.beginPath(); ctx.arc(center[0], center[1], pxR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(37,99,235,0.08)'; ctx.fill();
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();

      // Equator & meridian
      function drawCircle3D(zc, rad, col, lw, dashed) {
        ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw;
        if (dashed) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        for (var i = 0; i <= 72; i++) {
          var th = (i / 72) * Math.PI * 2;
          var pt = P3.p([rad * Math.cos(th), rad * Math.sin(th), zc]);
          if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
        }
        ctx.stroke(); ctx.restore();
      }
      drawCircle3D(0, R, 'rgba(37,99,235,0.35)', 1.2, true);

      // Cutting plane z = d
      H.poly3D(ctx, P3, [[-2.4, -2.4, d], [2.4, -2.4, d], [2.4, 2.4, d], [-2.4, 2.4, d]], 'rgba(5,150,105,0.12)', '#059669', 1.6);

      var status, rCut = 0;
      if (d < R - 0.01) {
        rCut = Math.sqrt(R * R - d * d);
        drawCircle3D(d, rCut, '#DC2626', 3, false);
        H.line3D(ctx, P3, [0, 0, 0], [0, 0, d], '#7C3AED', 2.2);
        H.line3D(ctx, P3, [0, 0, d], [rCut, 0, d], '#DC2626', 2.2);
        H.line3D(ctx, P3, [0, 0, 0], [rCut, 0, d], '#0F172A', 1.8, true);
        status = 'Cắt nhau theo đường tròn r = √(R²−d²) = ' + H.fmt(rCut, 3);
      } else if (Math.abs(d - R) <= 0.01) {
        H.point3D(ctx, P3, [0, 0, d], 'Tiếp điểm H', '#DC2626');
        status = 'TIẾP XÚC mặt cầu tại 1 điểm (d = R)!';
      } else {
        status = 'KHÔNG GIAO NHAU (d > R)';
      }
      H.point3D(ctx, P3, [0, 0, 0], 'I', '#0F172A');

      H.badge(ctx, 'R=' + R + ', d=' + d + ' • ' + status, 16, 14, d <= R ? 'rgba(5,150,105,0.12)' : 'rgba(220,38,38,0.12)', d <= R ? '#047857' : '#B91C1C');
      return {
        title: 'Mặt cầu (S): x² + y² + z² = ' + H.fmt(R * R, 2) + ' & Mặt phẳng (P): z = ' + d,
        table: 'Bán kính R = ' + R + '  |  Khoảng cách d(I, (P)) = ' + d + '\n' +
          'Vị trí tương đối: ' + status
      };
    }
  });

  // ==================== CHƯƠNG VI (t-12-06): XÁC SUẤT CÓ ĐIỀU KIỆN & BAYES ====================

  reg({
    id: 'cond_prob_viz',
    lessonId: 'l-77',
    topicId: 't-12-06',
    grade: '12',
    category: 'Chương VI • Xác suất có điều kiện',
    icon: '🔍',
    title: 'Thu Hẹp Không Gian Mẫu Về B Để Tính P(A | B)',
    hint: 'Bật công tắc "Biết B đã xảy ra" để cô lập toàn bộ tập B làm không gian mẫu mới 100% và xem tỉ lệ A trong B!',
    controls: [
      { key: 'pb', type: 'range', label: 'P(B)', min: 0.2, max: 0.8, step: 0.05, default: 0.5 },
      { key: 'pab', type: 'range', label: 'P(A ∩ B)', min: 0.05, max: 0.5, step: 0.05, default: 0.2 },
      { key: 'condOn', type: 'toggle', label: '🔍 Biết biến cố B đã xảy ra (Thu hẹp Ω → B)', default: true }
    ],
    render: function (ctx, w, h, st, H) {
      var pab = Math.min(st.pab, st.pb);
      var pGiven = pab / st.pb;

      var pad = 34, boxW = w - 2 * pad, boxH = 148, topY = 82;
      if (!st.condOn) {
        // Full sample space Omega = 1
        H.roundRect(ctx, pad, topY, boxW, boxH, 10);
        ctx.fillStyle = '#F1F5F9'; ctx.fill(); ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.6; ctx.stroke();

        var wB = st.pb * boxW;
        var wAB = pab * boxW;
        H.roundRect(ctx, pad, topY, wB, boxH, 10);
        ctx.fillStyle = 'rgba(37,99,235,0.22)'; ctx.fill();
        ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2; ctx.stroke();

        H.roundRect(ctx, pad, topY, wAB, boxH, 10);
        ctx.fillStyle = 'rgba(5,150,105,0.45)'; ctx.fill();
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 2; ctx.stroke();

        H.label(ctx, 'A∩B (' + H.fmt(pab, 2) + ')', pad + wAB / 2, topY + boxH / 2, { align: 'center', color: '#065F46' });
        H.label(ctx, 'B \\ A', pad + wAB + (wB - wAB) / 2, topY + boxH / 2, { align: 'center', color: '#1E3A8A' });
        H.label(ctx, 'B̄ (Bị loại khi biết B xảy ra)', pad + wB + (boxW - wB) / 2, topY + boxH / 2, { align: 'center', color: '#64748B' });
      } else {
        // Zoomed-in B becomes 100% of bar!
        H.roundRect(ctx, pad, topY, boxW, boxH, 10);
        ctx.fillStyle = 'rgba(37,99,235,0.18)'; ctx.fill();
        ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.4; ctx.stroke();

        var wRatio = pGiven * boxW;
        H.roundRect(ctx, pad, topY, wRatio, boxH, 10);
        ctx.fillStyle = 'rgba(5,150,105,0.5)'; ctx.fill();
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.4; ctx.stroke();

        H.label(ctx, 'Tỉ lệ A trong B = ' + H.fmt(pGiven * 100, 1) + '%', pad + wRatio / 2, topY + boxH / 2, { align: 'center', color: '#065F46', font: '700 13px Inter, sans-serif' });
        H.label(ctx, 'Không gian mẫu mới: B = 100%', pad + boxW / 2, topY - 16, { align: 'center', color: '#1D4ED8' });
      }

      H.badge(ctx, 'P(A | B) = P(A∩B) / P(B) = ' + H.fmt(pab, 2) + ' / ' + H.fmt(st.pb, 2) + ' = ' + H.fmt(pGiven, 4), 18, 16, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Công thức xác suất có điều kiện P(A | B)',
        table: 'P(A ∩ B) = ' + H.fmt(pab, 2) + '   |   P(B) = ' + H.fmt(st.pb, 2) + '\n' +
          '⇒ P(A | B) = ' + H.fmt(pab, 2) + ' / ' + H.fmt(st.pb, 2) + ' = ' + H.fmt(pGiven, 4) + ' (' + H.fmt(pGiven * 100, 1) + '%)'
      };
    }
  });

  reg({
    id: 'bayes_tree_viz',
    lessonId: 'l-78',
    topicId: 't-12-06',
    grade: '12',
    category: 'Chương VI • Xác suất toàn phần & Bayes',
    icon: '🌿',
    title: 'Sơ Đồ Cây Xác Suất Toàn Phần & Cập Nhật Công Thức Bayes',
    hint: 'Chỉnh tỉ lệ tiền nghiệm P(A), độ nhạy P(B|A) và dương tính giả P(B|Ā) để xem xác suất hậu nghiệm Bayes P(A|B)!',
    controls: [
      { key: 'pa', type: 'range', label: 'Tiền nghiệm P(A)', min: 0.05, max: 0.6, step: 0.05, default: 0.1 },
      { key: 'pba', type: 'range', label: 'Độ nhạy P(B | A)', min: 0.5, max: 0.99, step: 0.05, default: 0.9 },
      { key: 'pbna', type: 'range', label: 'Dương giả P(B | Ā)', min: 0.02, max: 0.4, step: 0.02, default: 0.1 }
    ],
    render: function (ctx, w, h, st, H) {
      var pa = st.pa, pna = 1 - pa;
      var pba = st.pba, pbna = st.pbna;
      var jointAB = pa * pba;
      var jointnAB = pna * pbna;
      var pb = jointAB + jointnAB;
      var pAgivenB = jointAB / pb;

      var x0 = 46, x1 = w * 0.36, x2 = w * 0.72;
      var yRoot = h * 0.54;
      var yA = h * 0.3, yNA = h * 0.78;
      var yAB = h * 0.19, yAnB = h * 0.41, ynAB = h * 0.67, ynAnB = h * 0.89;

      function branch(ax, ay, bx, by, col, thick, lbl) {
        ctx.save();
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, thick);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        ctx.restore();
        H.label(ctx, lbl, (ax + bx) / 2, (ay + by) / 2 - 8, { align: 'center', color: col, font: '600 10.5px Inter, sans-serif' });
      }

      branch(x0, yRoot, x1, yA, '#2563EB', 2 + pa * 6, 'P(A)=' + H.fmt(pa, 2));
      branch(x0, yRoot, x1, yNA, '#64748B', 2 + pna * 6, 'P(Ā)=' + H.fmt(pna, 2));

      branch(x1, yA, x2, yAB, '#059669', 2 + jointAB * 14, 'P(B|A)=' + H.fmt(pba, 2));
      branch(x1, yA, x2, yAnB, '#94A3B8', 1.4, H.fmt(1 - pba, 2));
      branch(x1, yNA, x2, ynAB, '#DC2626', 2 + jointnAB * 14, 'P(B|Ā)=' + H.fmt(pbna, 2));
      branch(x1, yNA, x2, ynAnB, '#94A3B8', 1.4, H.fmt(1 - pbna, 2));

      H.dot(ctx, x0, yRoot, 6, '#0F172A');
      H.dot(ctx, x1, yA, 6, '#2563EB'); H.dot(ctx, x1, yNA, 6, '#64748B');
      H.dot(ctx, x2, yAB, 6, '#059669'); H.dot(ctx, x2, ynAB, 6, '#DC2626');
      H.dot(ctx, x2, yAnB, 4, '#94A3B8'); H.dot(ctx, x2, ynAnB, 4, '#94A3B8');

      H.label(ctx, 'A∩B = ' + H.fmt(jointAB, 3), x2 + 10, yAB, { color: '#047857' });
      H.label(ctx, 'Ā∩B = ' + H.fmt(jointnAB, 3), x2 + 10, ynAB, { color: '#B91C1C' });

      H.badge(ctx, 'Toàn phần P(B) = ' + H.fmt(pb, 3) + '  ⇒  Bayes P(A|B) = ' + H.fmt(pAgivenB * 100, 1) + '%', 16, 12, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Công thức Xác suất toàn phần & Công thức Bayes',
        table: 'Xác suất toàn phần: P(B) = P(A)P(B|A) + P(Ā)P(B|Ā) = ' + H.fmt(jointAB, 4) + ' + ' + H.fmt(jointnAB, 4) + ' = ' + H.fmt(pb, 4) + '\n' +
          'Công thức Bayes: P(A|B) = ' + H.fmt(jointAB, 4) + ' / ' + H.fmt(pb, 4) + ' = ' + H.fmt(pAgivenB, 4) + ' (' + H.fmt(pAgivenB * 100, 1) + '%)'
      };
    }
  });
})(window);
