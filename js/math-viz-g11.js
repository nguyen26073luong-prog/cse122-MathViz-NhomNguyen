/**
 * MathViz THPT — 33 Công cụ trực quan hóa Lớp 11 (Chương I – IX, l-28..l-60)
 */
(function (global) {
  'use strict';
  if (!global.MathVizLab) return;
  var reg = global.MathVizLab.register;

  // ==================== CHƯƠNG I (t-11-01): LƯỢNG GIÁC ====================

  reg({
    id: 'unit_circle_full',
    lessonId: 'l-28',
    topicId: 't-11-01',
    grade: '11',
    category: 'Chương I • Góc lượng giác',
    icon: '🧭',
    title: 'Đường Tròn Lượng Giác Đầy Đủ (Độ, Radian & 4 Góc Phần Tư)',
    hint: 'Quay góc lượng giác α (cả góc âm và > 360°) để xem vị trí M, cung xoắn ốc và dấu của sin, cos, tan, cot.',
    controls: [
      { key: 'deg', type: 'range', label: 'Góc lượng giác α', min: -360, max: 720, step: 5, default: 135, unit: '°' }
    ],
    render: function (ctx, w, h, st, H) {
      var cx = w * 0.48, cy = h / 2 + 8, R = Math.min(w * 0.3, h * 0.38);
      var rad = (st.deg * Math.PI) / 180;
      var s = Math.sin(rad), c = Math.cos(rad);
      var norm = ((st.deg % 360) + 360) % 360;
      var quad = norm < 90 ? 'I (+,+)' : norm < 180 ? 'II (−,+)' : norm < 270 ? 'III (−,−)' : 'IV (+,−)';

      H.arrow(ctx, cx - R - 34, cy, cx + R + 38, cy, '#475569', 1.5, 7);
      H.arrow(ctx, cx, cy + R + 28, cx, cy - R - 28, '#475569', 1.5, 7);
      H.label(ctx, 'cos', cx + R + 24, cy + 14, { color: '#059669' });
      H.label(ctx, 'sin', cx + 14, cy - R - 18, { color: '#DC2626' });

      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(37,99,235,0.04)'; ctx.fill();
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.2; ctx.stroke();

      // Spiral arc showing multi-turn angle
      ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2;
      ctx.beginPath();
      var steps = Math.max(24, Math.abs(st.deg) / 4);
      for (var i = 0; i <= steps; i++) {
        var t = (i / steps) * rad;
        var rr = 22 + Math.abs(t) * 5;
        var px = cx + Math.cos(t) * Math.min(R - 14, rr);
        var py = cy - Math.sin(t) * Math.min(R - 14, rr);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      var mx = cx + c * R, my = cy - s * R;
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(mx, cy); ctx.lineTo(mx, my); ctx.stroke();
      ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, cy); ctx.stroke();
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.stroke();
      ctx.restore();

      H.dot(ctx, mx, my, 6, '#7C3AED');
      H.label(ctx, 'M(' + H.fmt(c, 2) + '; ' + H.fmt(s, 2) + ')', mx + (c >= 0 ? 10 : -110), my - 10, { color: '#6D28D9' });
      H.badge(ctx, 'α = ' + st.deg + '° = ' + H.fmt(st.deg / 180, 2) + 'π rad  |  Góc phần tư ' + quad, 16, 14, 'rgba(37,99,235,0.1)', '#1D4ED8');

      return {
        title: 'Giá trị lượng giác góc α = ' + st.deg + '°',
        table: 'Đổi sang radian: α = ' + H.fmt(rad, 3) + ' rad ≈ ' + H.fmt(st.deg / 180, 2) + 'π\n' +
          'sin α = ' + H.fmt(s, 4) + '   |   cos α = ' + H.fmt(c, 4) + '\n' +
          'tan α = ' + (Math.abs(c) < 1e-6 ? 'KXĐ' : H.fmt(s / c, 4)) + '   |   Góc phần tư: ' + quad
      };
    }
  });

  reg({
    id: 'trig_identity_viz',
    lessonId: 'l-29',
    topicId: 't-11-01',
    grade: '11',
    category: 'Chương I • Công thức lượng giác',
    icon: '🧩',
    title: 'Kiểm Chứng Trực Quan Công Thức Cộng sin(a + b) & Nhân Đôi',
    hint: 'Điều chỉnh 2 góc a, b để so sánh sin(a + b) với sin a·cos b + cos a·sin b và công thức nhân đôi.',
    controls: [
      { key: 'a', type: 'range', label: 'Góc a', min: 0, max: 180, step: 5, default: 40, unit: '°' },
      { key: 'b', type: 'range', label: 'Góc b', min: 0, max: 180, step: 5, default: 25, unit: '°' }
    ],
    render: function (ctx, w, h, st, H) {
      var ra = (st.a * Math.PI) / 180, rb = (st.b * Math.PI) / 180;
      var rab = ra + rb;
      var cx = w * 0.28, cy = h * 0.56, R = Math.min(w * 0.2, h * 0.34);

      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.8; ctx.stroke();
      // Sector a
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, 0, -ra, true); ctx.closePath();
      ctx.fillStyle = 'rgba(37,99,235,0.22)'; ctx.fill();
      // Sector b
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -ra, -rab, true); ctx.closePath();
      ctx.fillStyle = 'rgba(5,150,105,0.24)'; ctx.fill();
      ctx.restore();

      H.arrow(ctx, cx, cy, cx + R * Math.cos(ra), cy - R * Math.sin(ra), '#2563EB', 2.2, 7);
      H.arrow(ctx, cx, cy, cx + R * Math.cos(rab), cy - R * Math.sin(rab), '#7C3AED', 2.6, 8);
      H.label(ctx, 'a=' + st.a + '°', cx + R * 0.55 * Math.cos(ra / 2), cy - R * 0.55 * Math.sin(ra / 2), { color: '#1D4ED8' });
      H.label(ctx, 'a+b=' + (st.a + st.b) + '°', cx + R * Math.cos(rab) + 8, cy - R * Math.sin(rab) - 8, { color: '#6D28D9' });

      // Right side: horizontal comparison bars
      var t1 = Math.sin(ra) * Math.cos(rb);
      var t2 = Math.cos(ra) * Math.sin(rb);
      var sumSin = Math.sin(rab);
      var cosSum = Math.cos(rab);
      var bx = w * 0.54, bw = w * 0.4, midX = bx + bw / 2;

      var bars = [
        { label: 'sin a·cos b', val: t1, col: '#2563EB', y: 78 },
        { label: 'cos a·sin b', val: t2, col: '#059669', y: 132 },
        { label: 'sin(a + b)', val: sumSin, col: '#7C3AED', y: 186 },
        { label: 'cos(a + b)', val: cosSum, col: '#D97706', y: 240 }
      ];
      ctx.strokeStyle = '#94A3B8'; ctx.beginPath(); ctx.moveTo(midX, 60); ctx.lineTo(midX, 276); ctx.stroke();
      bars.forEach(function (bar) {
        var len = (bar.val * bw) / 2.2;
        ctx.fillStyle = bar.col;
        H.roundRect(ctx, len >= 0 ? midX : midX + len, bar.y, Math.max(3, Math.abs(len)), 22, 5);
        ctx.fill();
        ctx.fillStyle = '#334155'; ctx.font = '600 11.5px Inter, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(bar.label + ' = ' + H.fmt(bar.val, 3), bx, bar.y - 6);
      });

      H.badge(ctx, 'sin(' + (st.a + st.b) + '°) = ' + H.fmt(t1, 3) + ' + ' + H.fmt(t2, 3) + ' = ' + H.fmt(sumSin, 3), 16, 14, 'rgba(124,58,237,0.12)', '#6D28D9');
      return {
        title: 'Kiểm chứng công thức lượng giác',
        table: 'sin(a+b) = sin a·cos b + cos a·sin b = ' + H.fmt(t1, 3) + ' + ' + H.fmt(t2, 3) + ' = ' + H.fmt(sumSin, 4) + '\n' +
          'cos(a+b) = cos a·cos b − sin a·sin b = ' + H.fmt(cosSum, 4) + '\n' +
          'Nhân đôi: sin(2a) = ' + H.fmt(Math.sin(2 * ra), 4) + '  |  cos(2a) = ' + H.fmt(Math.cos(2 * ra), 4)
      };
    }
  });

  reg({
    id: 'trig_wave_graph',
    lessonId: 'l-30',
    topicId: 't-11-01',
    grade: '11',
    category: 'Chương I • Hàm số lượng giác',
    icon: '🌊',
    title: 'Sóng Lượng Giác Tương Tác y = A·sin(ωx + φ) / cos / tan',
    hint: 'Kéo biên độ A, tần số góc ω và pha φ để quan sát chu kỳ T và tính chẵn/lẻ của hàm lượng giác.',
    controls: [
      { key: 'fn', type: 'select', label: 'Hàm lượng giác', default: 'sin', options: [{ value: 'sin', label: 'y = A·sin(ωx + φ)' }, { value: 'cos', label: 'y = A·cos(ωx + φ)' }, { value: 'tan', label: 'y = A·tan(ωx + φ)' }] },
      { key: 'A', type: 'range', label: 'Biên độ A', min: 0.5, max: 3, step: 0.5, default: 2 },
      { key: 'w', type: 'range', label: 'Tần số ω', min: 0.5, max: 3, step: 0.5, default: 1 },
      { key: 'phi', type: 'range', label: 'Pha φ (×π/4)', min: -4, max: 4, step: 1, default: 0 }
    ],
    render: function (ctx, w, h, st, H) {
      var phi = (st.phi * Math.PI) / 4;
      var P = H.plane2D(ctx, w, h, { xMin: -2 * Math.PI, xMax: 2 * Math.PI, yMin: -3.8, yMax: 3.8, gridStepX: Math.PI / 2, tickStepX: Math.PI });
      var fn = function (x) {
        var u = st.w * x + phi;
        if (st.fn === 'sin') return st.A * Math.sin(u);
        if (st.fn === 'cos') return st.A * Math.cos(u);
        return st.A * Math.tan(u);
      };

      if (st.fn !== 'tan') {
        ctx.save();
        ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(5,150,105,0.5)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(P.padL, P.toY(st.A)); ctx.lineTo(P.padL + P.iw, P.toY(st.A)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(P.padL, P.toY(-st.A)); ctx.lineTo(P.padL + P.iw, P.toY(-st.A)); ctx.stroke();
        ctx.restore();
      }

      H.plotFn(ctx, P, fn, { color: '#2563EB', width: 2.6, steps: 600 });
      var period = (st.fn === 'tan' ? Math.PI : 2 * Math.PI) / st.w;
      H.badge(ctx, 'Chu kỳ T = ' + H.fmt(period / Math.PI, 2) + 'π  |  ' + (st.fn === 'tan' ? 'Tập giá trị ℝ' : 'Tập giá trị [' + (-st.A) + '; ' + st.A + ']'), 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');

      return {
        title: 'Đặc trưng hàm số y = ' + st.A + '·' + st.fn + '(' + st.w + 'x + ' + H.fmt(st.phi / 4, 2) + 'π)',
        table: 'Chu kỳ tuần hoàn cơ sở: T = ' + H.fmt(period / Math.PI, 2) + 'π ≈ ' + H.fmt(period, 3) + '\n' +
          'Tập giá trị: ' + (st.fn === 'tan' ? 'ℝ (có tiệm cận đứng khi cos(ωx+φ) = 0)' : '[−' + st.A + '; ' + st.A + ']')
      };
    }
  });

  reg({
    id: 'trig_equation_viz',
    lessonId: 'l-31',
    topicId: 't-11-01',
    grade: '11',
    category: 'Chương I • Phương trình lượng giác',
    icon: '🎯',
    title: 'Giải Phương Trình sin x = m / cos x = m Trên Đường Tròn',
    hint: 'Kéo tham số m (thử kéo |m| > 1!) để thấy ngay điều kiện có nghiệm và 2 điểm biểu diễn họ nghiệm.',
    controls: [
      { key: 'eq', type: 'select', label: 'Phương trình', default: 'sin', options: [{ value: 'sin', label: 'sin x = m' }, { value: 'cos', label: 'cos x = m' }] },
      { key: 'm', type: 'range', label: 'Tham số m', min: -1.4, max: 1.4, step: 0.1, default: 0.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var cx = w / 2, cy = h / 2 + 10, R = Math.min(w, h) * 0.36;
      H.arrow(ctx, cx - R - 40, cy, cx + R + 44, cy, '#475569', 1.5, 7);
      H.arrow(ctx, cx, cy + R + 32, cx, cy - R - 32, '#475569', 1.5, 7);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.2; ctx.stroke();

      var hasSol = Math.abs(st.m) <= 1.0001;
      var solTxt = 'VÔ NGHIỆM vì |m| = ' + H.fmt(Math.abs(st.m), 2) + ' > 1';

      ctx.save();
      ctx.strokeStyle = hasSol ? '#059669' : '#DC2626';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      if (st.eq === 'sin') {
        var ly = cy - st.m * R;
        ctx.beginPath(); ctx.moveTo(cx - R - 34, ly); ctx.lineTo(cx + R + 34, ly); ctx.stroke();
        ctx.restore();
        if (hasSol) {
          var a1 = Math.asin(H.clamp(st.m, -1, 1));
          var a2 = Math.PI - a1;
          var d1 = (a1 * 180) / Math.PI, d2 = (a2 * 180) / Math.PI;
          [a1, a2].forEach(function (ang, idx) {
            var px = cx + Math.cos(ang) * R, py = cy - Math.sin(ang) * R;
            ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
            H.dot(ctx, px, py, 6, '#7C3AED');
            H.label(ctx, idx === 0 ? 'α=' + H.fmt(d1, 1) + '°' : 'π−α=' + H.fmt(d2, 1) + '°', px + (idx === 0 ? 10 : -82), py - 10, { color: '#6D28D9' });
          });
          solTxt = 'x = ' + H.fmt(d1, 1) + '° + k·360°  hoặc  x = ' + H.fmt(d2, 1) + '° + k·360° (k∈ℤ)';
        }
      } else {
        var lx = cx + st.m * R;
        ctx.beginPath(); ctx.moveTo(lx, cy - R - 28); ctx.lineTo(lx, cy + R + 28); ctx.stroke();
        ctx.restore();
        if (hasSol) {
          var c1 = Math.acos(H.clamp(st.m, -1, 1));
          var dc1 = (c1 * 180) / Math.PI;
          [c1, -c1].forEach(function (ang, idx) {
            var px = cx + Math.cos(ang) * R, py = cy - Math.sin(ang) * R;
            ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
            H.dot(ctx, px, py, 6, '#7C3AED');
            H.label(ctx, (idx === 0 ? '+' : '−') + H.fmt(dc1, 1) + '°', px + 10, py + (idx === 0 ? -10 : 12), { color: '#6D28D9' });
          });
          solTxt = 'x = ±' + H.fmt(dc1, 1) + '° + k·360° (k∈ℤ)';
        }
      }

      H.badge(ctx, st.eq + ' x = ' + H.fmt(st.m, 1) + ' • ' + (hasSol ? 'Có 2 điểm nghiệm trên vòng tròn' : 'VÔ NGHIỆM (|m| > 1)'), 16, 14, hasSol ? 'rgba(5,150,105,0.12)' : 'rgba(220,38,38,0.14)', hasSol ? '#047857' : '#B91C1C');
      return { title: 'Họ nghiệm phương trình ' + st.eq + ' x = ' + H.fmt(st.m, 1), table: solTxt };
    }
  });

  // ==================== CHƯƠNG II (t-11-02): DÃY SỐ, CSC, CSN ====================

  reg({
    id: 'sequence_plot',
    lessonId: 'l-32',
    topicId: 't-11-02',
    grade: '11',
    category: 'Chương II • Dãy số',
    icon: '⚫',
    title: 'Đồ Thị Rời Rạc Dãy Số (n, u_n) — Tăng/Giảm & Bị Chặn',
    hint: 'Chọn mẫu dãy số và số hạng N để quan sát tính đơn điệu và dải bị chặn [m; M].',
    controls: [
      { key: 'seq', type: 'select', label: 'Công thức tổng quát u_n', default: 'frac', options: [{ value: 'frac', label: 'u_n = n / (n + 1) (Tăng, bị chặn)' }, { value: 'alt', label: 'u_n = (−1)ⁿ / n (Đan dấu, bị chặn)' }, { value: 'dec', label: 'u_n = 2 + 1/n (Giảm, bị chặn)' }, { value: 'quad', label: 'u_n = 0.15·n² (Tăng, không bị chặn trên)' }] },
      { key: 'N', type: 'range', label: 'Số hạng hiển thị N', min: 6, max: 18, step: 1, default: 12 }
    ],
    render: function (ctx, w, h, st, H) {
      var vals = [];
      for (var n = 1; n <= st.N; n++) {
        var u = st.seq === 'frac' ? n / (n + 1) : st.seq === 'alt' ? Math.pow(-1, n) / n : st.seq === 'dec' ? 2 + 1 / n : 0.15 * n * n;
        vals.push(u);
      }
      var yMin = Math.min(-0.5, Math.min.apply(null, vals) - 0.5);
      var yMax = Math.max(1.5, Math.max.apply(null, vals) + 0.8);
      var P = H.plane2D(ctx, w, h, { xMin: 0, xMax: st.N + 1, yMin: yMin, yMax: yMax, gridStepX: 2, gridStepY: Math.max(0.5, Math.round((yMax - yMin) / 5)), xLabel: 'n', yLabel: 'u_n' });

      // Bound lines if bounded
      if (st.seq !== 'quad') {
        var lo = st.seq === 'frac' ? 0 : st.seq === 'alt' ? -1 : 2;
        var hi = st.seq === 'frac' ? 1 : st.seq === 'alt' ? 1 : 3;
        ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#059669'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(P.padL, P.toY(hi)); ctx.lineTo(P.padL + P.iw, P.toY(hi)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(P.padL, P.toY(lo)); ctx.lineTo(P.padL + P.iw, P.toY(lo)); ctx.stroke();
        ctx.restore();
      }

      vals.forEach(function (u, idx) {
        var px = P.toX(idx + 1), py = P.toY(u);
        ctx.strokeStyle = 'rgba(37,99,235,0.35)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(px, P.toY(0)); ctx.lineTo(px, py); ctx.stroke();
        H.dot(ctx, px, py, 5, '#2563EB');
      });

      H.badge(ctx, 'u₁ = ' + H.fmt(vals[0], 3) + '  →  u_' + st.N + ' = ' + H.fmt(vals[vals.length - 1], 3), 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Khảo sát dãy số (u_n)',
        table: '5 số hạng đầu: ' + vals.slice(0, 5).map(function (v) { return H.fmt(v, 3); }).join(', ') + ' ...\n' +
          'u_' + st.N + ' = ' + H.fmt(vals[vals.length - 1], 4) + '  |  Tính chất: ' + (st.seq === 'frac' ? 'Dãy tăng, bị chặn trong (0; 1)' : st.seq === 'alt' ? 'Đan dấu, bị chặn trong [−1; 1]' : st.seq === 'dec' ? 'Dãy giảm, bị chặn trong (2; 3]' : 'Dãy tăng, bị chặn dưới bởi 0')
      };
    }
  });

  reg({
    id: 'arithmetic_seq',
    lessonId: 'l-33',
    topicId: 't-11-02',
    grade: '11',
    category: 'Chương II • Cấp số cộng',
    icon: '📶',
    title: 'Bậc Thang Cấp Số Cộng (u₁, d) & Tổng S_n (Ghép Cặp Gauss)',
    hint: 'Kéo số hạng đầu u₁, công sai d và n để quan sát sự tăng/giảm đều dạng bậc thang tuyến tính.',
    controls: [
      { key: 'u1', type: 'range', label: 'Số hạng đầu u₁', min: -4, max: 6, step: 1, default: 2 },
      { key: 'd', type: 'range', label: 'Công sai d', min: -3, max: 4, step: 0.5, default: 1.5 },
      { key: 'n', type: 'range', label: 'Số lượng n', min: 4, max: 10, step: 1, default: 7 }
    ],
    render: function (ctx, w, h, st, H) {
      var vals = [];
      for (var i = 0; i < st.n; i++) vals.push(st.u1 + i * st.d);
      var un = vals[vals.length - 1];
      var sn = (st.n * (st.u1 + un)) / 2;

      var yMin = Math.min(0, Math.min.apply(null, vals)) - 2;
      var yMax = Math.max(2, Math.max.apply(null, vals)) + 2;
      var P = H.plane2D(ctx, w, h, { xMin: 0, xMax: st.n + 1, yMin: yMin, yMax: yMax, gridStepX: 1, gridStepY: Math.max(1, Math.round((yMax - yMin) / 5)), xLabel: 'k', yLabel: 'u_k' });

      var bw = Math.min(34, (P.iw / (st.n + 1)) * 0.65);
      vals.forEach(function (v, idx) {
        var cx = P.toX(idx + 1), y0 = P.toY(0), yv = P.toY(v);
        ctx.fillStyle = v >= 0 ? 'rgba(37,99,235,0.75)' : 'rgba(220,38,38,0.72)';
        H.roundRect(ctx, cx - bw / 2, Math.min(y0, yv), bw, Math.max(2, Math.abs(yv - y0)), 4);
        ctx.fill();
        H.label(ctx, H.fmt(v, 1), cx, v >= 0 ? yv - 11 : yv + 12, { align: 'center', font: '600 10.5px Inter, sans-serif' });
      });

      // Linear trend line through tops
      ctx.save(); ctx.setLineDash([5, 3]); ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(P.toX(1), P.toY(vals[0])); ctx.lineTo(P.toX(st.n), P.toY(un)); ctx.stroke();
      ctx.restore();

      H.badge(ctx, 'u_' + st.n + ' = ' + H.fmt(un, 1) + '  |  Tổng S_' + st.n + ' = ' + H.fmt(sn, 1), 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Cấp số cộng: u_n = u₁ + (n − 1)d',
        table: 'Dãy: ' + vals.map(function (v) { return H.fmt(v, 1); }).join(' ; ') + '\n' +
          'u_' + st.n + ' = ' + st.u1 + ' + ' + (st.n - 1) + '×(' + st.d + ') = ' + H.fmt(un, 2) + '\n' +
          'Tổng S_' + st.n + ' = ' + st.n + '·(' + st.u1 + ' + ' + H.fmt(un, 1) + ')/2 = ' + H.fmt(sn, 2)
      };
    }
  });

  reg({
    id: 'geometric_seq',
    lessonId: 'l-34',
    topicId: 't-11-02',
    grade: '11',
    category: 'Chương II • Cấp số nhân',
    icon: '🚀',
    title: 'Tăng Trưởng / Hội Tụ Cấp Số Nhân (u₁, q) & Tổng S_n',
    hint: 'Kéo công bội q (thử q > 1, 0 < q < 1, và q < 0 đan dấu!) để xem hành vi cấp số nhân.',
    controls: [
      { key: 'u1', type: 'range', label: 'Số hạng đầu u₁', min: 1, max: 5, step: 0.5, default: 2 },
      { key: 'q', type: 'range', label: 'Công bội q', min: -1.6, max: 1.8, step: 0.1, default: 1.4 },
      { key: 'n', type: 'range', label: 'Số hạng n', min: 4, max: 8, step: 1, default: 7 }
    ],
    render: function (ctx, w, h, st, H) {
      var vals = [];
      for (var i = 0; i < st.n; i++) vals.push(st.u1 * Math.pow(st.q, i));
      var sn = Math.abs(st.q - 1) < 1e-6 ? st.u1 * st.n : (st.u1 * (1 - Math.pow(st.q, st.n))) / (1 - st.q);
      var yMin = Math.min(0, Math.min.apply(null, vals)) * 1.15 - 0.5;
      var yMax = Math.max(2, Math.max.apply(null, vals)) * 1.15 + 0.5;
      var P = H.plane2D(ctx, w, h, { xMin: 0, xMax: st.n + 1, yMin: yMin, yMax: yMax, gridStepX: 1, gridStepY: Math.max(1, Math.round((yMax - yMin) / 5)), xLabel: 'k', yLabel: 'u_k' });

      var bw = Math.min(34, (P.iw / (st.n + 1)) * 0.62);
      vals.forEach(function (v, idx) {
        var cx = P.toX(idx + 1), y0 = P.toY(0), yv = P.toY(v);
        ctx.fillStyle = v >= 0 ? '#7C3AED' : '#DC2626';
        H.roundRect(ctx, cx - bw / 2, Math.min(y0, yv), bw, Math.max(2, Math.abs(yv - y0)), 4);
        ctx.fill();
        H.label(ctx, H.fmt(v, 1), cx, v >= 0 ? yv - 10 : yv + 11, { align: 'center', font: '600 10px Inter, sans-serif' });
      });

      var behavior = Math.abs(st.q) < 1 ? 'Cấp số nhân lùi vô hạn (hội tụ về 0!)' : st.q < 0 ? 'Đan dấu, phân kỳ' : 'Tăng trưởng theo hàm mũ';
      H.badge(ctx, 'q = ' + H.fmt(st.q, 1) + ' • ' + behavior, 34, 24, 'rgba(124,58,237,0.12)', '#6D28D9');
      return {
        title: 'Cấp số nhân: u_n = u₁ · q^(n−1)',
        table: 'u_' + st.n + ' = ' + H.fmt(vals[vals.length - 1], 3) + '  |  Tổng S_' + st.n + ' = ' + H.fmt(sn, 3) + '\n' +
          (Math.abs(st.q) < 1 ? 'Tổng vô hạn S = u₁/(1−q) = ' + H.fmt(st.u1 / (1 - st.q), 3) : 'Công thức tổng: S_n = u₁(1 − qⁿ)/(1 − q)')
      };
    }
  });

  // ==================== CHƯƠNG III (t-11-03): THỐNG KÊ GHÉP NHÓM ====================

  reg({
    id: 'grouped_histogram',
    lessonId: 'l-35',
    topicId: 't-11-03',
    grade: '11',
    category: 'Chương III • Mẫu ghép nhóm',
    icon: '📊',
    title: 'Biểu Đồ Tần Số Ghép Nhóm (Histogram) & Giá Trị Đại Diện',
    hint: 'Điều chỉnh tâm phân bố và độ rộng nhóm để xem bảng tần số ghép nhóm [a_i; a_{i+1}) và đường đa giác tần số.',
    controls: [
      { key: 'peak', type: 'range', label: 'Nhóm cao nhất (đỉnh)', min: 1, max: 5, step: 1, default: 3 },
      { key: 'total', type: 'range', label: 'Cỡ mẫu n', min: 30, max: 100, step: 10, default: 50 }
    ],
    render: function (ctx, w, h, st, H) {
      var weights = [1, 2, 3, 4, 5].map(function (i) { return Math.max(1, 5 - Math.abs(i - st.peak) * 1.4); });
      var wSum = weights.reduce(function (a, b) { return a + b; }, 0);
      var freqs = weights.map(function (wt) { return Math.max(2, Math.round((wt / wSum) * st.total)); });
      var nSum = freqs.reduce(function (a, b) { return a + b; }, 0);
      var edges = [0, 2, 4, 6, 8, 10];
      var maxF = Math.max.apply(null, freqs) + 4;

      var P = H.plane2D(ctx, w, h, { xMin: 0, xMax: 10.5, yMin: 0, yMax: maxF, gridStepX: 2, gridStepY: Math.max(2, Math.round(maxF / 5)), xLabel: 'Điểm', yLabel: 'Tần số' });
      var centers = [];
      freqs.forEach(function (f, i) {
        var x1 = P.toX(edges[i]), x2 = P.toX(edges[i + 1]), yf = P.toY(f), y0 = P.toY(0);
        ctx.fillStyle = i + 1 === st.peak ? 'rgba(37,99,235,0.75)' : 'rgba(37,99,235,0.35)';
        ctx.fillRect(x1 + 1, yf, x2 - x1 - 2, y0 - yf);
        ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 1.5;
        ctx.strokeRect(x1 + 1, yf, x2 - x1 - 2, y0 - yf);
        var cx = (x1 + x2) / 2;
        centers.push([cx, yf]);
        H.label(ctx, String(f), cx, yf - 10, { align: 'center', color: '#1E3A8A' });
      });

      // Frequency polygon
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      centers.forEach(function (pt, idx) { if (idx === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); });
      ctx.stroke();
      centers.forEach(function (pt) { H.dot(ctx, pt[0], pt[1], 4, '#DC2626'); });

      H.badge(ctx, '5 nhóm độ rộng 2  |  Cỡ mẫu n = ' + nSum, 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Bảng tần số ghép nhóm & Giá trị đại diện c_i',
        table: 'Nhóm: [0;2)=' + freqs[0] + ' | [2;4)=' + freqs[1] + ' | [4;6)=' + freqs[2] + ' | [6;8)=' + freqs[3] + ' | [8;10]=' + freqs[4] + '\n' +
          'Giá trị đại diện c_i: 1, 3, 5, 7, 9  |  Tổng tần số n = ' + nSum
      };
    }
  });

  reg({
    id: 'grouped_central_viz',
    lessonId: 'l-36',
    topicId: 't-11-03',
    grade: '11',
    category: 'Chương III • Xu thế trung tâm ghép nhóm',
    icon: '📐',
    title: 'Đường Tích Lũy (Ogive) & Nội Suy Trung Vị M_e, Mốt M_o',
    hint: 'Thay đổi tần số nhóm [4; 6) và [6; 8) để xem công thức nội suy Trung vị M_e và Mốt M_o tự động cập nhật.',
    controls: [
      { key: 'f3', type: 'range', label: 'Tần số nhóm [4; 6)', min: 4, max: 24, step: 2, default: 16 },
      { key: 'f4', type: 'range', label: 'Tần số nhóm [6; 8)', min: 4, max: 24, step: 2, default: 12 }
    ],
    render: function (ctx, w, h, st, H) {
      var freqs = [4, 8, st.f3, st.f4, 6];
      var edges = [0, 2, 4, 6, 8, 10];
      var n = freqs.reduce(function (a, b) { return a + b; }, 0);
      var cum = [0];
      freqs.forEach(function (f) { cum.push(cum[cum.length - 1] + f); });

      // Mean
      var mean = freqs.reduce(function (s, f, i) { return s + f * (edges[i] + 1); }, 0) / n;
      // Median
      var half = n / 2;
      var mIdx = 0;
      for (var i = 0; i < freqs.length; i++) { if (cum[i + 1] >= half) { mIdx = i; break; } }
      var Me = edges[mIdx] + ((half - cum[mIdx]) / freqs[mIdx]) * 2;
      // Mode
      var moIdx = freqs.indexOf(Math.max.apply(null, freqs));
      var prevF = moIdx > 0 ? freqs[moIdx - 1] : 0;
      var nextF = moIdx < freqs.length - 1 ? freqs[moIdx + 1] : 0;
      var Mo = edges[moIdx] + ((freqs[moIdx] - prevF) / Math.max(1, (freqs[moIdx] - prevF) + (freqs[moIdx] - nextF))) * 2;

      var P = H.plane2D(ctx, w, h, { xMin: 0, xMax: 10.5, yMin: 0, yMax: n + 4, gridStepX: 2, gridStepY: Math.max(5, Math.round(n / 4)), xLabel: 'Giá trị', yLabel: 'Tích lũy' });

      // Ogive curve
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      cum.forEach(function (c, idx) {
        var px = P.toX(edges[idx]), py = P.toY(c);
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
      cum.forEach(function (c, idx) { H.dot(ctx, P.toX(edges[idx]), P.toY(c), 4.5, '#2563EB'); });

      // Median horizontal n/2 -> drop down to Me
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#059669'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(P.toX(0), P.toY(half));
      ctx.lineTo(P.toX(Me), P.toY(half));
      ctx.lineTo(P.toX(Me), P.toY(0));
      ctx.stroke();
      ctx.restore();
      H.dot(ctx, P.toX(Me), P.toY(half), 6, '#059669');
      H.label(ctx, 'M_e = ' + H.fmt(Me, 2), P.toX(Me) + 8, P.toY(half) - 10, { color: '#047857' });

      H.badge(ctx, 'x̄ = ' + H.fmt(mean, 2) + '  |  M_e = ' + H.fmt(Me, 2) + '  |  M_o = ' + H.fmt(Mo, 2), 34, 24, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Nội suy số trung bình, trung vị & mốt ghép nhóm',
        table: 'Cỡ mẫu n = ' + n + '  |  Số trung bình x̄ = ' + H.fmt(mean, 3) + '\n' +
          'Trung vị M_e = ' + edges[mIdx] + ' + ((' + half + ' − ' + cum[mIdx] + ')/' + freqs[mIdx] + ')·2 = ' + H.fmt(Me, 3) + '\n' +
          'Mốt M_o ≈ ' + H.fmt(Mo, 3) + ' (nhóm [' + edges[moIdx] + '; ' + edges[moIdx + 1] + '))'
      };
    }
  });

  // ==================== CHƯƠNG IV (t-11-04): QUAN HỆ SONG SONG 3D ====================

  reg({
    id: 'space_intersection_3d',
    lessonId: 'l-37',
    topicId: 't-11-04',
    grade: '11',
    category: 'Chương IV • Giao tuyến 3D',
    icon: '🧊',
    is3D: true,
    title: '3D Giao Tuyến Hai Mặt Phẳng (SAC) ∩ (SBD) = SO',
    hint: 'Kéo chuột trên khung hình (hoặc thanh trượt) để xoay 3D hình chóp S.ABCD và quan sát giao tuyến SO.',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay ngang', min: 0, max: 360, step: 5, default: 30, unit: '°' },
      { key: 'pitch', type: 'range', label: 'Góc nhìn cao', min: 10, max: 65, step: 5, default: 25, unit: '°' },
      { key: 'showPlanes', type: 'toggle', label: 'Tô 2 mặt phẳng (SAC) & (SBD)', default: true }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, st.pitch, 82, 24);
      var A = [-1.1, -1.1, 0], B = [1.1, -1.1, 0], C = [1.2, 1.1, 0], D = [-1.0, 1.0, 0];
      var S = [0, 0, 2.2];
      // Intersection O of AC and BD
      var O = [0.05, -0.02, 0];

      H.poly3D(ctx, P3, [A, B, C, D], 'rgba(37,99,235,0.08)', '#2563EB', 1.6);
      if (st.showPlanes) {
        H.poly3D(ctx, P3, [S, A, C], 'rgba(124,58,237,0.16)', '#7C3AED', 1.4);
        H.poly3D(ctx, P3, [S, B, D], 'rgba(5,150,105,0.16)', '#059669', 1.4);
      }
      [[A, B], [B, C], [C, D], [D, A], [S, A], [S, B], [S, C], [S, D]].forEach(function (e) {
        H.line3D(ctx, P3, e[0], e[1], '#2563EB', 2);
      });
      H.line3D(ctx, P3, A, C, '#7C3AED', 1.6, true);
      H.line3D(ctx, P3, B, D, '#059669', 1.6, true);
      // Highlight intersection SO
      H.line3D(ctx, P3, S, O, '#DC2626', 3.4);

      H.point3D(ctx, P3, S, 'S', '#DC2626');
      H.point3D(ctx, P3, A, 'A'); H.point3D(ctx, P3, B, 'B'); H.point3D(ctx, P3, C, 'C'); H.point3D(ctx, P3, D, 'D');
      H.point3D(ctx, P3, O, 'O = AC ∩ BD', '#DC2626');
      H.badge(ctx, '(SAC) ∩ (SBD) = SO (đỏ)', 16, 14, 'rgba(220,38,38,0.12)', '#B91C1C');
      return {
        title: 'Cách tìm giao tuyến hai mặt phẳng phân biệt',
        table: '1) Điểm chung thứ nhất: S ∈ (SAC) ∩ (SBD)\n' +
          '2) Trong đáy (ABCD), gọi O = AC ∩ BD ⇒ O ∈ (SAC) ∩ (SBD)\n' +
          '⇒ Giao tuyến duy nhất của (SAC) và (SBD) là đường thẳng SO.'
      };
    }
  });

  reg({
    id: 'space_parallel_lines_3d',
    lessonId: 'l-38',
    topicId: 't-11-04',
    grade: '11',
    category: 'Chương IV • Hai đường thẳng song song',
    icon: '⏸️',
    is3D: true,
    title: '3D Vị Trí Tương Đối: Song Song (MN ∥ BC) vs Chéo Nhau',
    hint: 'Chuyển cặp đường thẳng trong chóp S.ABCD và xoay 3D để phân biệt song song và chéo nhau.',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 38, unit: '°' },
      { key: 'pitch', type: 'range', label: 'Góc nghiêng', min: 10, max: 65, step: 5, default: 24, unit: '°' },
      { key: 'pair', type: 'select', label: 'Cặp đường thẳng', default: 'mid', options: [{ value: 'mid', label: 'Đường trung bình MN ∥ BC (Song song)' }, { value: 'skew', label: 'SA và BC (Chéo nhau)' }, { value: 'base', label: 'AB ∥ CD (Song song trong đáy)' }] }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, st.pitch, 82, 24);
      var A = [-1.1, -1.1, 0], B = [1.1, -1.1, 0], C = [1.1, 1.1, 0], D = [-1.1, 1.1, 0], S = [0, 0, 2.2];
      var M = [(S[0] + B[0]) / 2, (S[1] + B[1]) / 2, S[2] / 2];
      var N = [(S[0] + C[0]) / 2, (S[1] + C[1]) / 2, S[2] / 2];

      H.poly3D(ctx, P3, [A, B, C, D], 'rgba(37,99,235,0.06)', '#94A3B8', 1.4);
      [[S, A], [S, B], [S, C], [S, D]].forEach(function (e) { H.line3D(ctx, P3, e[0], e[1], '#94A3B8', 1.5); });

      var desc = '';
      if (st.pair === 'mid') {
        H.line3D(ctx, P3, M, N, '#059669', 3.4);
        H.line3D(ctx, P3, B, C, '#059669', 3.4);
        H.point3D(ctx, P3, M, 'M', '#059669'); H.point3D(ctx, P3, N, 'N', '#059669');
        desc = 'MN là đường trung bình ΔSBC ⇒ MN ∥ BC (cùng thuộc mặt phẳng (SBC), không giao nhau).';
      } else if (st.pair === 'skew') {
        H.line3D(ctx, P3, S, A, '#DC2626', 3.4);
        H.line3D(ctx, P3, B, C, '#D97706', 3.4);
        desc = 'SA và BC CHÉO NHAU: không tồn tại mặt phẳng nào đồng thời chứa cả SA và BC.';
      } else {
        H.line3D(ctx, P3, A, B, '#2563EB', 3.4);
        H.line3D(ctx, P3, C, D, '#2563EB', 3.4);
        desc = 'Đáy ABCD là hình bình hành ⇒ AB ∥ CD.';
      }
      H.point3D(ctx, P3, S, 'S'); H.point3D(ctx, P3, A, 'A'); H.point3D(ctx, P3, B, 'B'); H.point3D(ctx, P3, C, 'C'); H.point3D(ctx, P3, D, 'D');
      H.badge(ctx, st.pair === 'skew' ? 'CHÉO NHAU (không đồng phẳng)' : 'SONG SONG (đồng phẳng, không giao)', 16, 14, st.pair === 'skew' ? 'rgba(220,38,38,0.12)' : 'rgba(5,150,105,0.12)', st.pair === 'skew' ? '#B91C1C' : '#047857');
      return { title: 'Quan hệ hai đường thẳng trong không gian', table: desc };
    }
  });

  reg({
    id: 'space_line_plane_par_3d',
    lessonId: 'l-39',
    topicId: 't-11-04',
    grade: '11',
    category: 'Chương IV • Đường ∥ Mặt',
    icon: '📐',
    is3D: true,
    title: '3D Đường Thẳng Song Song Mặt Phẳng (MN ∥ (ABCD))',
    hint: 'Kéo tỉ lệ k trên cạnh bên để trượt đoạn thẳng MN luôn song song với cạnh đáy AB ⊂ (ABCD).',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 35, unit: '°' },
      { key: 'k', type: 'range', label: 'Tỉ lệ SM / SA = k', min: 0.2, max: 0.85, step: 0.05, default: 0.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 82, 24);
      var A = [-1.1, -1.1, 0], B = [1.1, -1.1, 0], C = [1.1, 1.1, 0], D = [-1.1, 1.1, 0], S = [0, 0, 2.2];
      var lerp = function (p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; };
      var M = lerp(S, A, st.k), N = lerp(S, B, st.k);

      H.poly3D(ctx, P3, [A, B, C, D], 'rgba(37,99,235,0.18)', '#2563EB', 2);
      [[S, A], [S, B], [S, C], [S, D]].forEach(function (e) { H.line3D(ctx, P3, e[0], e[1], '#64748B', 1.6); });
      H.line3D(ctx, P3, A, B, '#059669', 3);
      H.line3D(ctx, P3, M, N, '#DC2626', 3.4);
      H.point3D(ctx, P3, S, 'S'); H.point3D(ctx, P3, A, 'A'); H.point3D(ctx, P3, B, 'B'); H.point3D(ctx, P3, C, 'C'); H.point3D(ctx, P3, D, 'D');
      H.point3D(ctx, P3, M, 'M', '#DC2626'); H.point3D(ctx, P3, N, 'N', '#DC2626');

      H.badge(ctx, 'MN ∥ AB ⊂ (ABCD)  ⇒  MN ∥ (ABCD)', 16, 14, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Dấu hiệu nhận biết đường thẳng song song mặt phẳng',
        table: 'Tỉ lệ SM/SA = SN/SB = ' + H.fmt(st.k, 2) + ' ⇒ MN ∥ AB (định lý Thalès)\n' +
          'Vì MN ⊄ (ABCD) và AB ⊂ (ABCD) ⇒ Đường thẳng MN ∥ (ABCD).'
      };
    }
  });

  reg({
    id: 'space_parallel_planes_3d',
    lessonId: 'l-40',
    topicId: 't-11-04',
    grade: '11',
    category: 'Chương IV • Hai mặt phẳng ∥',
    icon: '🥞',
    is3D: true,
    title: '3D Hai Mặt Phẳng Song Song & Thiết Diện Đồng Dạng',
    hint: 'Kéo tỉ lệ cắt k để trượt mặt phẳng (α) ∥ (ABCD) cắt hình chóp theo thiết diện đồng dạng tỉ số k.',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 36, unit: '°' },
      { key: 'k', type: 'range', label: 'Vị trí lát cắt k', min: 0.25, max: 0.85, step: 0.05, default: 0.55 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 25, 82, 24);
      var A = [-1.15, -1.15, 0], B = [1.15, -1.15, 0], C = [1.15, 1.15, 0], D = [-1.15, 1.15, 0], S = [0, 0, 2.3];
      var lerp = function (p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; };
      var A1 = lerp(S, A, st.k), B1 = lerp(S, B, st.k), C1 = lerp(S, C, st.k), D1 = lerp(S, D, st.k);

      H.poly3D(ctx, P3, [A, B, C, D], 'rgba(37,99,235,0.14)', '#2563EB', 2);
      [[S, A], [S, B], [S, C], [S, D]].forEach(function (e) { H.line3D(ctx, P3, e[0], e[1], '#64748B', 1.6); });
      H.poly3D(ctx, P3, [A1, B1, C1, D1], 'rgba(5,150,105,0.28)', '#059669', 2.8);

      H.point3D(ctx, P3, S, 'S');
      H.point3D(ctx, P3, A1, "A'", '#059669'); H.point3D(ctx, P3, B1, "B'", '#059669');
      H.point3D(ctx, P3, C1, "C'", '#059669'); H.point3D(ctx, P3, D1, "D'", '#059669');

      H.badge(ctx, "(A'B'C'D') ∥ (ABCD)  |  Tỉ số diện tích = k² = " + H.fmt(st.k * st.k, 3), 16, 14, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Hai mặt phẳng song song & Định lý Thalès không gian',
        table: "Mặt phẳng (α) ∥ (ABCD) cắt 4 cạnh bên tại A', B', C', D' theo tỉ số k = " + H.fmt(st.k, 2) + '\n' +
          "Tỉ số chu vi = k = " + H.fmt(st.k, 2) + "   |   Tỉ số diện tích S(A'B'C'D')/S(ABCD) = k² = " + H.fmt(st.k * st.k, 3)
      };
    }
  });

  reg({
    id: 'space_parallel_proj_3d',
    lessonId: 'l-41',
    topicId: 't-11-04',
    grade: '11',
    category: 'Chương IV • Phép chiếu song song',
    icon: '☀️',
    is3D: true,
    title: '3D Phép Chiếu Song Song & Bảo Toàn Tỉ Số Đoạn Thẳng',
    hint: 'Thay đổi góc tia chiếu l để thấy bóng tam giác ABC in lên mặt phẳng (P) luôn bảo toàn trung điểm M → M\'.',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 30, unit: '°' },
      { key: 'slant', type: 'range', label: 'Độ nghiêng tia chiếu l', min: -0.9, max: 0.9, step: 0.1, default: 0.4 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 78, 22);
      // Ground plane (P): z = 0
      H.poly3D(ctx, P3, [[-1.9, -1.7, 0], [1.9, -1.7, 0], [1.9, 1.7, 0], [-1.9, 1.7, 0]], 'rgba(148,163,184,0.14)', '#94A3B8', 1.4);
      var A = [-0.8, -0.6, 1.5], B = [0.9, -0.5, 1.9], C = [0.1, 0.8, 1.2];
      var M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
      function projPt(pt) { return [pt[0] + st.slant * pt[2], pt[1] + st.slant * 0.4 * pt[2], 0]; }
      var Ap = projPt(A), Bp = projPt(B), Cp = projPt(C), Mp = projPt(M);

      [[A, Ap], [B, Bp], [C, Cp], [M, Mp]].forEach(function (pair) {
        H.line3D(ctx, P3, pair[0], pair[1], '#D97706', 1.4, true);
      });
      H.poly3D(ctx, P3, [Ap, Bp, Cp], 'rgba(15,23,42,0.16)', '#334155', 2.2);
      H.poly3D(ctx, P3, [A, B, C], 'rgba(37,99,235,0.22)', '#2563EB', 2.4);

      H.point3D(ctx, P3, A, 'A', '#2563EB'); H.point3D(ctx, P3, B, 'B', '#2563EB'); H.point3D(ctx, P3, C, 'C', '#2563EB');
      H.point3D(ctx, P3, M, 'M', '#DC2626');
      H.point3D(ctx, P3, Ap, "A'", '#334155'); H.point3D(ctx, P3, Bp, "B'", '#334155'); H.point3D(ctx, P3, Cp, "C'", '#334155');
      H.point3D(ctx, P3, Mp, "M'", '#DC2626');

      H.badge(ctx, "Phép chiếu song song phương l: MA/MB = M'A'/M'B' = 1", 16, 14, 'rgba(217,119,6,0.14)', '#B45309');
      return {
        title: 'Tính chất bảo toàn của phép chiếu song song',
        table: "M là trung điểm AB ⇒ Hình chiếu M' LUÔN là trung điểm A'B' bất kể góc chiếu!\n" +
          'Phép chiếu song song biến đường thẳng song song thành song song và giữ nguyên tỉ số đoạn thẳng.'
      };
    }
  });

  // ==================== CHƯƠNG V (t-11-05): GIỚI HẠN & LIÊN TỤC ====================

  reg({
    id: 'seq_limit_eps',
    lessonId: 'l-42',
    topicId: 't-11-05',
    grade: '11',
    category: 'Chương V • Giới hạn dãy số',
    icon: '🎯',
    title: 'Dải Băng ε Quanh Giới Hạn L (lim u_n = L)',
    hint: 'Thu nhỏ bán kính ε để xem từ chỉ số N(ε) trở đi, mọi chấm u_n đều nằm gọn trong dải xanh (L − ε; L + ε)!',
    controls: [
      { key: 'seq', type: 'select', label: 'Dãy số hội tụ', default: 'rat', options: [{ value: 'rat', label: 'u_n = (2n + 1) / (n + 1) → L = 2' }, { value: 'inv', label: 'u_n = 1 / n → L = 0' }, { value: 'alt', label: 'u_n = 1 + (−0.8)ⁿ → L = 1' }] },
      { key: 'eps', type: 'range', label: 'Bán kính ε', min: 0.06, max: 0.5, step: 0.02, default: 0.2 }
    ],
    render: function (ctx, w, h, st, H) {
      var L = st.seq === 'rat' ? 2 : st.seq === 'inv' ? 0 : 1;
      var Nmax = 24;
      var P = H.plane2D(ctx, w, h, { xMin: 0, xMax: Nmax + 1, yMin: L - 1.2, yMax: L + 1.2, gridStepX: 4, gridStepY: 0.5, xLabel: 'n', yLabel: 'u_n' });

      // Epsilon band
      ctx.fillStyle = 'rgba(5,150,105,0.14)';
      ctx.fillRect(P.padL, P.toY(L + st.eps), P.iw, P.toY(L - st.eps) - P.toY(L + st.eps));
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#059669'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(P.padL, P.toY(L)); ctx.lineTo(P.padL + P.iw, P.toY(L)); ctx.stroke();
      ctx.restore();

      var firstIn = null;
      for (var n = 1; n <= Nmax; n++) {
        var u = st.seq === 'rat' ? (2 * n + 1) / (n + 1) : st.seq === 'inv' ? 1 / n : 1 + Math.pow(-0.8, n);
        var inside = Math.abs(u - L) < st.eps;
        if (inside && firstIn === null) firstIn = n;
        if (!inside) firstIn = null;
        H.dot(ctx, P.toX(n), P.toY(u), 4.5, inside ? '#059669' : '#DC2626');
      }

      H.badge(ctx, 'L = ' + L + ', ε = ' + H.fmt(st.eps, 2) + '  |  Vào dải từ N ≥ ' + (firstIn || '>24'), 34, 24, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Định nghĩa giới hạn hữu hạn lim u_n = ' + L,
        table: 'Dải (L − ε; L + ε) = (' + H.fmt(L - st.eps, 2) + '; ' + H.fmt(L + st.eps, 2) + ')\n' +
          'Chỉ số hội tụ: Với mọi n ≥ ' + (firstIn || '>24') + ', ta luôn có |u_n − ' + L + '| < ' + H.fmt(st.eps, 2)
      };
    }
  });

  reg({
    id: 'func_limit_viz',
    lessonId: 'l-43',
    topicId: 't-11-05',
    grade: '11',
    category: 'Chương V • Giới hạn hàm số',
    icon: '🔬',
    title: 'Giới Hạn Trái / Phải & Khử Dạng Vô Định 0/0',
    hint: 'Kéo điểm x tiến sát về x₀ = 1 từ bên trái và bên phải để quan sát giới hạn một bên.',
    controls: [
      { key: 'mode', type: 'select', label: 'Dạng hàm số tại x₀ = 1', default: 'hole', options: [{ value: 'hole', label: 'Dạng 0/0: (x² − 1)/(x − 1) (Lỗ hổng)' }, { value: 'jump', label: 'Bước nhảy: giới hạn trái ≠ phải' }, { value: 'inf', label: 'Vô cực: 1 / (x − 1)' }] },
      { key: 'dx', type: 'range', label: 'Độ lệch x − 1 (âm=trái, dương=phải)', min: -2, max: 2, step: 0.1, default: -0.6 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -2.5, xMax: 4.5, yMin: -4, yMax: 5 });
      var x = 1 + (Math.abs(st.dx) < 0.05 ? (st.dx >= 0 ? 0.05 : -0.05) : st.dx);
      var fn, leftLim, rightLim, val;
      if (st.mode === 'hole') {
        fn = function (t) { return Math.abs(t - 1) < 0.03 ? NaN : (t * t - 1) / (t - 1); };
        leftLim = '2'; rightLim = '2'; val = fn(x);
        H.plotFn(ctx, P, fn, { color: '#2563EB', width: 2.6 });
        H.openDot(ctx, P.toX(1), P.toY(2), 6, '#DC2626');
      } else if (st.mode === 'jump') {
        fn = function (t) { return t < 1 ? 0.5 * t + 0.5 : 0.5 * t + 2; };
        leftLim = '1'; rightLim = '2.5'; val = fn(x);
        H.plotFn(ctx, P, function (t) { return t < 0.99 ? 0.5 * t + 0.5 : NaN; }, { color: '#2563EB', width: 2.6 });
        H.plotFn(ctx, P, function (t) { return t > 1.01 ? 0.5 * t + 2 : NaN; }, { color: '#7C3AED', width: 2.6 });
        H.openDot(ctx, P.toX(1), P.toY(1), 5.5, '#2563EB');
        H.dot(ctx, P.toX(1), P.toY(2.5), 5.5, '#7C3AED');
      } else {
        fn = function (t) { return Math.abs(t - 1) < 0.04 ? NaN : 1 / (t - 1); };
        leftLim = '−∞'; rightLim = '+∞'; val = fn(x);
        H.plotFn(ctx, P, fn, { color: '#2563EB', width: 2.6 });
        ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#DC2626';
        ctx.beginPath(); ctx.moveTo(P.toX(1), P.padT); ctx.lineTo(P.toX(1), P.padT + P.ih); ctx.stroke();
        ctx.restore();
      }

      if (isFinite(val)) {
        H.dot(ctx, P.toX(x), P.toY(H.clamp(val, P.yMin, P.yMax)), 6, '#059669');
        H.label(ctx, 'x=' + H.fmt(x, 2) + ', f(x)=' + H.fmt(val, 2), P.toX(x) + 8, P.toY(H.clamp(val, P.yMin, P.yMax)) - 12, { color: '#047857' });
      }
      H.badge(ctx, 'lim(x→1⁻) = ' + leftLim + '  |  lim(x→1⁺) = ' + rightLim, 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'So sánh giới hạn trái & giới hạn phải tại x₀ = 1',
        table: 'lim(x→1⁻) f(x) = ' + leftLim + '   |   lim(x→1⁺) f(x) = ' + rightLim + '\n' +
          'Kết luận: ' + (leftLim === rightLim ? 'Tồn tại giới hạn lim(x→1) f(x) = ' + leftLim : 'KHÔNG tồn tại giới hạn hữu hạn tại x = 1')
      };
    }
  });

  reg({
    id: 'continuity_ivt',
    lessonId: 'l-44',
    topicId: 't-11-05',
    grade: '11',
    category: 'Chương V • Hàm số liên tục',
    icon: '🔗',
    title: 'Kiểm Tra Liên Tục Tại x₀ & Định Lý Giá Trị Trung Gian',
    hint: 'Kéo độ lệch nhảy δ về đúng 0 để "hàn liền" đồ thị thành hàm số liên tục trên đoạn [−2; 2]!',
    controls: [
      { key: 'gap', type: 'range', label: 'Độ lệch nhảy δ tại x = 0', min: -2, max: 2, step: 0.25, default: 1 },
      { key: 'shift', type: 'range', label: 'Dịch đồ thị theo Oy', min: -1.5, max: 1.5, step: 0.25, default: 0 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -3, xMax: 3, yMin: -3.5, yMax: 3.5 });
      var isCont = Math.abs(st.gap) < 1e-6;
      var fL = function (x) { return 0.6 * x + st.shift; };
      var fR = function (x) { return 0.6 * x + st.shift + st.gap; };

      H.plotFn(ctx, P, function (x) { return x <= 0 ? fL(x) : NaN; }, { color: '#2563EB', width: 2.8 });
      H.plotFn(ctx, P, function (x) { return x > 0 ? fR(x) : NaN; }, { color: isCont ? '#2563EB' : '#DC2626', width: 2.8 });

      H.dot(ctx, P.toX(0), P.toY(fL(0)), 6, isCont ? '#059669' : '#2563EB');
      if (!isCont) H.openDot(ctx, P.toX(0), P.toY(fR(0)), 6, '#DC2626');

      var fa = fL(-2), fb = fR(2);
      H.dot(ctx, P.toX(-2), P.toY(fa), 5, '#7C3AED');
      H.dot(ctx, P.toX(2), P.toY(fb), 5, '#7C3AED');
      var ivtOk = isCont && fa * fb < 0;

      H.badge(ctx, isCont ? '✓ Hàm số LIÊN TỤC tại x = 0' : '✗ GIÁN ĐOẠN tại x = 0 (độ nhảy δ = ' + H.fmt(st.gap, 2) + ')', 34, 24, isCont ? 'rgba(5,150,105,0.14)' : 'rgba(220,38,38,0.14)', isCont ? '#047857' : '#B91C1C');
      return {
        title: 'Điều kiện liên tục & Định lý nghiệm phương trình f(x) = 0',
        table: 'f(0⁻) = f(0) = ' + H.fmt(fL(0), 2) + '  |  f(0⁺) = ' + H.fmt(fR(0), 2) + '\n' +
          'f(−2)·f(2) = ' + H.fmt(fa * fb, 2) + (ivtOk ? ' < 0 và liên tục ⇒ Chắc chắn có nghiệm trong (−2; 2)!' : (isCont ? ' ≥ 0 (chưa đủ điều kiện trái dấu)' : ' (KHÔNG áp dụng được định lý vì hàm gián đoạn!)'))
      };
    }
  });

  // ==================== CHƯƠNG VI (t-11-06): MŨ & LÔGARIT ====================

  reg({
    id: 'power_func_viz',
    lessonId: 'l-45',
    topicId: 't-11-06',
    grade: '11',
    category: 'Chương VI • Lũy thừa số mũ thực',
    icon: '⚡',
    title: 'Họ Đồ Thị Lũy Thừa y = x^α Trên (0; +∞)',
    hint: 'Kéo số mũ thực α qua các mốc −1, 0, 0.5, 1, 2 để thấy hình dáng đường cong xoay quanh điểm cố định (1; 1).',
    controls: [
      { key: 'alpha', type: 'range', label: 'Số mũ thực α', min: -2, max: 3, step: 0.25, default: 0.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -0.5, xMax: 4.5, yMin: -0.5, yMax: 5 });
      // Reference curves
      H.plotFn(ctx, P, function (x) { return x > 0 ? x : NaN; }, { color: '#CBD5E1', width: 1.4, dash: [4, 4] });
      H.plotFn(ctx, P, function (x) { return x > 0.02 ? Math.pow(x, st.alpha) : NaN; }, { color: '#2563EB', width: 3 });
      H.dot(ctx, P.toX(1), P.toY(1), 6, '#DC2626');
      H.label(ctx, 'Điểm cố định (1; 1)', P.toX(1) + 10, P.toY(1) - 10, { color: '#B91C1C' });

      var shape = st.alpha < 0 ? 'Nghịch biến (có 2 tiệm cận Ox, Oy)' : st.alpha === 0 ? 'Hàm hằng y = 1' : st.alpha < 1 ? 'Đồng biến, bề lõm úp xuống' : st.alpha === 1 ? 'Đường thẳng y = x' : 'Đồng biến, bề lõm ngửa lên';
      H.badge(ctx, 'y = x^(' + H.fmt(st.alpha, 2) + ') • ' + shape, 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Khảo sát hàm lũy thừa y = x^α (x > 0)',
        table: 'Số mũ α = ' + H.fmt(st.alpha, 2) + '  |  Đạo hàm y\' = ' + H.fmt(st.alpha, 2) + '·x^(' + H.fmt(st.alpha - 1, 2) + ')\n' +
          'Hình dạng: ' + shape + ' — luôn đi qua (1; 1).'
      };
    }
  });

  reg({
    id: 'log_scale_viz',
    lessonId: 'l-46',
    topicId: 't-11-06',
    grade: '11',
    category: 'Chương VI • Lôgarit',
    icon: '📏',
    title: 'Thước Trượt Lôgarit — Biến Phép Nhân Thành Phép Cộng',
    hint: 'Chỉnh cơ số a và hai số x, y để thấy trực quan log_a(x·y) = log_a(x) + log_a(y) trên thanh đo.',
    controls: [
      { key: 'a', type: 'select', label: 'Cơ số a', default: 2, options: [{ value: 2, label: 'a = 2 (log₂)' }, { value: 3, label: 'a = 3 (log₃)' }, { value: 10, label: 'a = 10 (log₁₀)' }] },
      { key: 'x', type: 'range', label: 'Số x', min: 1, max: 16, step: 1, default: 4 },
      { key: 'y', type: 'range', label: 'Số y', min: 1, max: 16, step: 1, default: 8 }
    ],
    render: function (ctx, w, h, st, H) {
      var a = Number(st.a);
      var lx = Math.log(st.x) / Math.log(a);
      var ly = Math.log(st.y) / Math.log(a);
      var lxy = lx + ly;
      var maxL = Math.max(4, lxy * 1.15);

      var pad = 42, barW = w - 2 * pad;
      function len(v) { return (v / maxL) * barW; }

      H.badge(ctx, 'log_' + a + '(' + st.x + ' × ' + st.y + ') = log_' + a + '(' + (st.x * st.y) + ') = ' + H.fmt(lxy, 3), 20, 16, 'rgba(37,99,235,0.1)', '#1D4ED8');

      // Bar 1: log_a(x)
      H.roundRect(ctx, pad, 76, Math.max(8, len(lx)), 36, 7);
      ctx.fillStyle = '#2563EB'; ctx.fill();
      H.label(ctx, 'log_' + a + '(' + st.x + ') = ' + H.fmt(lx, 3), pad + 10, 94, { color: '#FFFFFF', pill: false });

      // Bar 2: log_a(y)
      H.roundRect(ctx, pad, 134, Math.max(8, len(ly)), 36, 7);
      ctx.fillStyle = '#059669'; ctx.fill();
      H.label(ctx, 'log_' + a + '(' + st.y + ') = ' + H.fmt(ly, 3), pad + 10, 152, { color: '#FFFFFF', pill: false });

      // Bar 3: Stacked sum = log_a(x*y)
      H.roundRect(ctx, pad, 206, Math.max(6, len(lx)), 42, 7);
      ctx.fillStyle = 'rgba(37,99,235,0.85)'; ctx.fill();
      H.roundRect(ctx, pad + len(lx), 206, Math.max(6, len(ly)), 42, 7);
      ctx.fillStyle = 'rgba(5,150,105,0.85)'; ctx.fill();
      H.label(ctx, 'Nối liền: log_' + a + '(' + st.x + ') + log_' + a + '(' + st.y + ') = ' + H.fmt(lxy, 3), pad, 194, { color: '#0F172A' });
      H.label(ctx, '= log_' + a + '(' + (st.x * st.y) + ')   (Tích ' + st.x + '×' + st.y + ' = ' + (st.x * st.y) + ')', pad, 266, { color: '#6D28D9' });

      return {
        title: 'Quy tắc tính Lôgarit cơ số ' + a,
        table: 'log_' + a + '(' + st.x + '·' + st.y + ') = log_' + a + '(' + st.x + ') + log_' + a + '(' + st.y + ') = ' + H.fmt(lx, 3) + ' + ' + H.fmt(ly, 3) + ' = ' + H.fmt(lxy, 3) + '\n' +
          'Thương: log_' + a + '(' + st.x + '/' + st.y + ') = ' + H.fmt(lx - ly, 3) + '  |  Đổi cơ số: ln(x)/ln(a) = ' + H.fmt(lx, 3)
      };
    }
  });

  reg({
    id: 'exp_log_mirror',
    lessonId: 'l-47',
    topicId: 't-11-06',
    grade: '11',
    category: 'Chương VI • Hàm mũ & Lôgarit',
    icon: '🪞',
    title: 'Đối Xứng Hàm Mũ y = aˣ và y = log_a(x) Qua Đường y = x',
    hint: 'Kéo cơ số a qua mốc 1 (0 < a < 1 và a > 1) để thấy cả hai hàm cùng đảo chiều đơn điệu!',
    controls: [
      { key: 'a', type: 'range', label: 'Cơ số a (a > 0, a ≠ 1)', min: 0.25, max: 3.5, step: 0.25, default: 2 }
    ],
    render: function (ctx, w, h, st, H) {
      var a = Math.abs(st.a - 1) < 0.05 ? 1.25 : st.a;
      var P = H.plane2D(ctx, w, h, { xMin: -4, xMax: 5, yMin: -4, yMax: 5, equalAspect: true });

      H.plotFn(ctx, P, function (x) { return x; }, { color: '#94A3B8', width: 1.5, dash: [5, 4] });
      H.plotFn(ctx, P, function (x) { return Math.pow(a, x); }, { color: '#2563EB', width: 2.8 });
      H.plotFn(ctx, P, function (x) { return x > 0.02 ? Math.log(x) / Math.log(a) : NaN; }, { color: '#7C3AED', width: 2.8 });

      H.dot(ctx, P.toX(0), P.toY(1), 5.5, '#2563EB');
      H.dot(ctx, P.toX(1), P.toY(0), 5.5, '#7C3AED');
      H.label(ctx, '(0; 1) — y=' + H.fmt(a, 2) + 'ˣ', P.toX(0) + 10, P.toY(1) - 10, { color: '#1D4ED8' });
      H.label(ctx, '(1; 0) — log', P.toX(1) + 8, P.toY(0) + 16, { color: '#6D28D9' });

      var mono = a > 1 ? 'Cả hai hàm ĐỒNG BIẾN (a > 1)' : 'Cả hai hàm NGHỊCH BIẾN (0 < a < 1)';
      H.badge(ctx, 'a = ' + H.fmt(a, 2) + ' • ' + mono, 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Đối xứng gương giữa hàm mũ & hàm lôgarit',
        table: 'Cơ số a = ' + H.fmt(a, 2) + ' ⇒ ' + mono + '\n' +
          'y = aˣ: TXĐ ℝ, TGT (0; +∞), tiệm cận ngang y = 0\n' +
          'y = log_a(x): TXĐ (0; +∞), TGT ℝ, tiệm cận đứng x = 0'
      };
    }
  });

  reg({
    id: 'exp_log_eq',
    lessonId: 'l-48',
    topicId: 't-11-06',
    grade: '11',
    category: 'Chương VI • PT & BPT Mũ – Lôgarit',
    icon: '✂️',
    title: 'Giải Đồ Thị Phương Trình & BPT Mũ aˣ ≥ b / Lôgarit',
    hint: 'Chỉnh cơ số a và vế phải b để xem giao điểm nghiệm và miền bất phương trình (chú ý đảo chiều khi 0 < a < 1!).',
    controls: [
      { key: 'kind', type: 'select', label: 'Dạng bài', default: 'exp', options: [{ value: 'exp', label: 'Mũ: aˣ ≥ b' }, { value: 'log', label: 'Lôgarit: log_a(x) ≥ b' }] },
      { key: 'a', type: 'range', label: 'Cơ số a', min: 0.5, max: 3, step: 0.5, default: 2 },
      { key: 'b', type: 'range', label: 'Vế phải b', min: -1, max: 4, step: 0.5, default: 2 }
    ],
    render: function (ctx, w, h, st, H) {
      var a = Math.abs(st.a - 1) < 0.05 ? 1.5 : st.a;
      var P = H.plane2D(ctx, w, h, { xMin: -3, xMax: 5, yMin: -2.5, yMax: 5 });
      var solStr = '';
      if (st.kind === 'exp') {
        H.plotFn(ctx, P, function (x) { return Math.pow(a, x); }, { color: '#2563EB', width: 2.8 });
        H.plotFn(ctx, P, function () { return st.b; }, { color: '#DC2626', width: 2, dash: [6, 4] });
        if (st.b <= 0) {
          solStr = 'Với mọi x ∈ ℝ (vì aˣ > 0 ≥ ' + st.b + ')';
        } else {
          var xr = Math.log(st.b) / Math.log(a);
          H.dot(ctx, P.toX(xr), P.toY(st.b), 6, '#059669');
          H.label(ctx, 'x₀ = ' + H.fmt(xr, 2), P.toX(xr) + 8, P.toY(st.b) - 12, { color: '#047857' });
          var xStart = a > 1 ? xr : P.xMin, xEnd = a > 1 ? P.xMax : xr;
          ctx.fillStyle = 'rgba(5,150,105,0.16)';
          ctx.fillRect(P.toX(Math.max(P.xMin, xStart)), P.padT, P.toX(Math.min(P.xMax, xEnd)) - P.toX(Math.max(P.xMin, xStart)), P.ih);
          solStr = a > 1 ? 'x ≥ log_' + a + '(' + st.b + ') ≈ ' + H.fmt(xr, 3) : 'x ≤ log_' + a + '(' + st.b + ') ≈ ' + H.fmt(xr, 3) + ' (ĐẢO CHIỀU vì 0 < a < 1!)';
        }
      } else {
        H.plotFn(ctx, P, function (x) { return x > 0.02 ? Math.log(x) / Math.log(a) : NaN; }, { color: '#7C3AED', width: 2.8 });
        H.plotFn(ctx, P, function () { return st.b; }, { color: '#DC2626', width: 2, dash: [6, 4] });
        var xl = Math.pow(a, st.b);
        if (xl <= P.xMax) {
          H.dot(ctx, P.toX(xl), P.toY(st.b), 6, '#059669');
          H.label(ctx, 'x₀ = ' + H.fmt(xl, 2), P.toX(xl) + 8, P.toY(st.b) - 12, { color: '#047857' });
        }
        var l1 = a > 1 ? xl : 0, l2 = a > 1 ? P.xMax : Math.min(P.xMax, xl);
        if (l2 > l1) {
          ctx.fillStyle = 'rgba(5,150,105,0.16)';
          ctx.fillRect(P.toX(l1), P.padT, P.toX(l2) - P.toX(l1), P.ih);
        }
        solStr = a > 1 ? 'x ≥ ' + H.fmt(xl, 3) : '0 < x ≤ ' + H.fmt(xl, 3) + ' (Nhớ ĐK x > 0 & đảo chiều!)';
      }
      H.badge(ctx, 'Tập nghiệm (vùng xanh): ' + solStr, 34, 24, 'rgba(5,150,105,0.12)', '#047857');
      return { title: 'Biện luận & Tập nghiệm BPT', table: 'Cơ số a = ' + a + ', vế phải b = ' + st.b + '\nTập nghiệm: ' + solStr };
    }
  });

  // ==================== CHƯƠNG VII (t-11-07): QUAN HỆ VUÔNG GÓC 3D ====================

  reg({
    id: 'space_perp_lines_3d',
    lessonId: 'l-49',
    topicId: 't-11-07',
    grade: '11',
    category: 'Chương VII • Hai đường thẳng ⊥',
    icon: '📐',
    is3D: true,
    title: '3D Tịnh Tiến Để Xác Định Góc Giữa 2 Đường Chéo Nhau (90°)',
    hint: 'Kéo thanh tịnh tiến t (0 → 1) để đưa đường chéo A\'C\' xuống trùng AC và thấy ngay AC ⊥ BD = 90°!',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 32, unit: '°' },
      { key: 'slide', type: 'range', label: 'Tịnh tiến A\'C\' → AC', min: 0, max: 1, step: 0.05, default: 0.6 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 25, 82, 20);
      var z0 = -0.8, z1 = 0.8;
      var A = [-0.9, -0.9, z0], B = [0.9, -0.9, z0], C = [0.9, 0.9, z0], D = [-0.9, 0.9, z0];
      var A1 = [-0.9, -0.9, z1], B1 = [0.9, -0.9, z1], C1 = [0.9, 0.9, z1], D1 = [-0.9, 0.9, z1];
      [[A, B], [B, C], [C, D], [D, A], [A1, B1], [B1, C1], [C1, D1], [D1, A1], [A, A1], [B, B1], [C, C1], [D, D1]].forEach(function (e) {
        H.line3D(ctx, P3, e[0], e[1], '#94A3B8', 1.4);
      });

      H.line3D(ctx, P3, B, D, '#2563EB', 3.2);
      H.line3D(ctx, P3, A1, C1, '#DC2626', 2.4, true);
      var zm = z1 - st.slide * (z1 - z0);
      H.line3D(ctx, P3, [-0.9, -0.9, zm], [0.9, 0.9, zm], '#DC2626', 3.2);
      if (st.slide > 0.9) H.rightAngle3D(ctx, P3, [0, 0, z0], [1, 1, 0], [1, -1, 0], 0.3, '#059669');

      H.point3D(ctx, P3, A, 'A'); H.point3D(ctx, P3, B, 'B'); H.point3D(ctx, P3, C, 'C'); H.point3D(ctx, P3, D, 'D');
      H.point3D(ctx, P3, A1, "A'"); H.point3D(ctx, P3, C1, "C'");
      H.badge(ctx, "(A'C', BD) = (AC, BD) = 90° ⇒ A'C' ⊥ BD", 16, 14, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Góc giữa hai đường thẳng chéo nhau trong lập phương',
        table: "Vì A'C' ∥ AC nên góc (A'C', BD) = góc (AC, BD).\nTrong hình vuông ABCD, hai đường chéo AC ⊥ BD ⇒ A'C' ⊥ BD (90°)."
      };
    }
  });

  reg({
    id: 'space_line_perp_plane_3d',
    lessonId: 'l-50',
    topicId: 't-11-07',
    grade: '11',
    category: 'Chương VII • Đường ⊥ Mặt',
    icon: '📍',
    is3D: true,
    title: '3D Chóp S.ABCD Có Cạnh Bên SA ⊥ (ABCD)',
    hint: 'Xoay hình và kéo chiều cao SA để quan sát đồng thời 2 góc vuông SA ⊥ AB và SA ⊥ AD.',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 40, unit: '°' },
      { key: 'h', type: 'range', label: 'Chiều cao SA', min: 1.2, max: 2.8, step: 0.2, default: 2.2 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 54, Math.round(h * 0.2));
      var A = [-1, -1, 0], B = [1, -1, 0], C = [1, 1, 0], D = [-1, 1, 0], S = [-1, -1, st.h];
      H.poly3D(ctx, P3, [A, B, C, D], 'rgba(37,99,235,0.14)', '#2563EB', 2);
      [[S, B], [S, C], [S, D]].forEach(function (e) { H.line3D(ctx, P3, e[0], e[1], '#475569', 1.8); });
      H.line3D(ctx, P3, S, A, '#DC2626', 3.4);
      H.rightAngle3D(ctx, P3, A, [0, 0, 1], [1, 0, 0], 0.32, '#DC2626');
      H.rightAngle3D(ctx, P3, A, [0, 0, 1], [0, 1, 0], 0.32, '#059669');
      H.point3D(ctx, P3, S, 'S', '#DC2626'); H.point3D(ctx, P3, A, 'A'); H.point3D(ctx, P3, B, 'B'); H.point3D(ctx, P3, C, 'C'); H.point3D(ctx, P3, D, 'D');

      H.badge(ctx, 'SA ⊥ AB & SA ⊥ AD  ⇒  SA ⊥ (ABCD)', 16, 14, 'rgba(220,38,38,0.12)', '#B91C1C');
      return {
        title: 'Định lý đường thẳng vuông góc với mặt phẳng',
        table: 'SA ⊥ AB, SA ⊥ AD và AB ∩ AD = A trong (ABCD) ⇒ SA ⊥ (ABCD).\n' +
          'Hệ quả: SA vuông góc với MỌI đường thẳng nằm trong (ABCD) (như AC, BD, BC...).'
      };
    }
  });

  reg({
    id: 'space_line_plane_angle_3d',
    lessonId: 'l-51',
    topicId: 't-11-07',
    grade: '11',
    category: 'Chương VII • Góc đường & mặt',
    icon: '📐',
    is3D: true,
    title: '3D Hình Chiếu Vuông Góc & Góc φ = (SC, (ABCD))',
    hint: 'Kéo chiều cao SA để tính trực tiếp góc φ = ∠SCA giữa cạnh bên SC và mặt đáy (ABCD).',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 36, unit: '°' },
      { key: 'h', type: 'range', label: 'Chiều cao SA (đáy a=2)', min: 1, max: 4, step: 0.25, default: 2 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 54, Math.round(h * 0.2));
      var A = [-1, -1, 0], B = [1, -1, 0], C = [1, 1, 0], D = [-1, 1, 0], S = [-1, -1, st.h * 0.75];
      H.poly3D(ctx, P3, [A, B, C, D], 'rgba(37,99,235,0.08)', '#94A3B8', 1.5);
      H.poly3D(ctx, P3, [S, A, C], 'rgba(5,150,105,0.22)', '#059669', 2);
      [[S, B], [S, D]].forEach(function (e) { H.line3D(ctx, P3, e[0], e[1], '#94A3B8', 1.3); });
      H.line3D(ctx, P3, S, A, '#DC2626', 2.8);
      H.line3D(ctx, P3, A, C, '#2563EB', 2.8);
      H.line3D(ctx, P3, S, C, '#7C3AED', 3.2);
      H.rightAngle3D(ctx, P3, A, [0, 0, 1], [1, 1, 0], 0.3, '#DC2626');
      H.point3D(ctx, P3, S, 'S'); H.point3D(ctx, P3, A, 'A'); H.point3D(ctx, P3, C, 'C (góc φ)', '#7C3AED');

      var ac = 2 * Math.SQRT2;
      var phi = (Math.atan(st.h / ac) * 180) / Math.PI;
      H.badge(ctx, 'tan φ = SA / AC = ' + H.fmt(st.h / ac, 3) + '  ⇒  φ = ' + H.fmt(phi, 1) + '°', 16, 14, 'rgba(124,58,237,0.12)', '#6D28D9');
      return {
        title: 'Xác định góc giữa đường thẳng SC và mặt phẳng (ABCD)',
        table: 'Hình chiếu vuông góc của SC lên (ABCD) là AC = a√2 = ' + H.fmt(ac, 3) + '\n' +
          'Góc (SC, (ABCD)) = ∠SCA = arctan(' + st.h + ' / ' + H.fmt(ac, 2) + ') = ' + H.fmt(phi, 2) + '°'
      };
    }
  });

  reg({
    id: 'space_dihedral_3d',
    lessonId: 'l-52',
    topicId: 't-11-07',
    grade: '11',
    category: 'Chương VII • Hai mặt phẳng ⊥',
    icon: '📖',
    is3D: true,
    title: '3D Góc Nhị Diện & Hai Mặt Phẳng Vuông Góc (θ = 90°)',
    hint: 'Mở/gập góc nhị diện θ từ 25° đến 150° quanh giao tuyến d; khi θ = 90° hai mặt phẳng vuông góc!',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 28, unit: '°' },
      { key: 'theta', type: 'range', label: 'Góc nhị diện θ', min: 25, max: 150, step: 5, default: 90, unit: '°' }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 76, 18);
      var rad = (st.theta * Math.PI) / 180;
      var isPerp = Math.abs(st.theta - 90) < 1;
      // Plane P on xy (y >= 0)
      H.poly3D(ctx, P3, [[-1.4, 0, 0], [1.4, 0, 0], [1.4, 1.8, 0], [-1.4, 1.8, 0]], 'rgba(37,99,235,0.18)', '#2563EB', 2);
      // Plane Q rotated by theta around x-axis
      var qy = 1.8 * Math.cos(rad), qz = 1.8 * Math.sin(rad);
      H.poly3D(ctx, P3, [[-1.4, 0, 0], [1.4, 0, 0], [1.4, qy, qz], [-1.4, qy, qz]], isPerp ? 'rgba(5,150,105,0.24)' : 'rgba(124,58,237,0.2)', isPerp ? '#059669' : '#7C3AED', 2);
      H.line3D(ctx, P3, [-1.5, 0, 0], [1.5, 0, 0], '#0F172A', 3);
      // Angle rays at x=0
      H.line3D(ctx, P3, [0, 0, 0], [0, 1.4, 0], '#DC2626', 2.6);
      H.line3D(ctx, P3, [0, 0, 0], [0, 1.4 * Math.cos(rad), 1.4 * Math.sin(rad)], '#DC2626', 2.6);
      if (isPerp) H.rightAngle3D(ctx, P3, [0, 0, 0], [0, 1, 0], [0, 0, 1], 0.35, '#059669');

      H.point3D(ctx, P3, [0, 0, 0], 'O', '#DC2626');
      H.badge(ctx, 'Góc nhị diện θ = ' + st.theta + '°' + (isPerp ? ' ⇒ (P) ⊥ (Q)!' : ''), 16, 14, isPerp ? 'rgba(5,150,105,0.14)' : 'rgba(124,58,237,0.12)', isPerp ? '#047857' : '#6D28D9');
      return {
        title: 'Góc phẳng nhị diện & Hai mặt phẳng vuông góc',
        table: 'Góc phẳng nhị diện [P, d, Q] đo bằng góc giữa 2 tia Ox, Oy cùng vuông góc giao tuyến d.\n' +
          'Hiện tại θ = ' + st.theta + '° ⇒ ' + (isPerp ? 'Hai mặt phẳng VUÔNG GÓC (P) ⊥ (Q).' : 'Chưa vuông góc (kéo về 90° để thấy (P) ⊥ (Q)).')
      };
    }
  });

  reg({
    id: 'space_distance_3d',
    lessonId: 'l-53',
    topicId: 't-11-07',
    grade: '11',
    category: 'Chương VII • Khoảng cách 3D',
    icon: '📏',
    is3D: true,
    title: '3D Dựng Khoảng Cách d(A, (SBD)) Bằng 2 Nét Phụ',
    hint: 'Xoay 3D và chỉnh chiều cao SA: (1) kẻ AO ⊥ BD, (2) kẻ AH ⊥ SO ⇒ d(A, (SBD)) = AH!',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 36, unit: '°' },
      { key: 'h', type: 'range', label: 'Chiều cao SA (đáy vuông a=2)', min: 1, max: 4, step: 0.25, default: 2.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 54, Math.round(h * 0.2));
      var A = [-1, -1, 0], B = [1, -1, 0], C = [1, 1, 0], D = [-1, 1, 0], S = [-1, -1, st.h * 0.72];
      var O = [0, 0, 0];
      // Foot H of A onto SO
      var so = [O[0] - S[0], O[1] - S[1], O[2] - S[2]];
      var t = ((A[0] - S[0]) * so[0] + (A[1] - S[1]) * so[1] + (A[2] - S[2]) * so[2]) / (so[0] * so[0] + so[1] * so[1] + so[2] * so[2]);
      var Hpt = [S[0] + t * so[0], S[1] + t * so[1], S[2] + t * so[2]];

      H.poly3D(ctx, P3, [A, B, C, D], 'rgba(37,99,235,0.08)', '#94A3B8', 1.4);
      H.poly3D(ctx, P3, [S, B, D], 'rgba(124,58,237,0.18)', '#7C3AED', 2);
      H.line3D(ctx, P3, S, A, '#2563EB', 2.4);
      H.line3D(ctx, P3, A, O, '#059669', 2.4);
      H.line3D(ctx, P3, S, O, '#7C3AED', 2.2);
      H.line3D(ctx, P3, A, Hpt, '#DC2626', 3.5);

      H.point3D(ctx, P3, S, 'S'); H.point3D(ctx, P3, A, 'A'); H.point3D(ctx, P3, O, 'O', '#059669');
      H.point3D(ctx, P3, Hpt, 'H (AH ⊥ SO)', '#DC2626');

      var ao = Math.SQRT2;
      var ah = (st.h * ao) / Math.hypot(st.h, ao);
      H.badge(ctx, 'd(A, (SBD)) = AH = ' + H.fmt(ah, 3), 16, 14, 'rgba(220,38,38,0.12)', '#B91C1C');
      return {
        title: 'Công thức hệ thức lượng 1/AH² = 1/SA² + 1/AO²',
        table: 'SA = ' + st.h + ',  AO = a√2/2 = ' + H.fmt(ao, 3) + '\n' +
          '⇒ d(A, (SBD)) = AH = (SA·AO)/√(SA² + AO²) = ' + H.fmt(ah, 4)
      };
    }
  });

  reg({
    id: 'space_volume_3d',
    lessonId: 'l-54',
    topicId: 't-11-07',
    grade: '11',
    category: 'Chương VII • Thể tích khối đa diện',
    icon: '📦',
    is3D: true,
    title: '3D So Sánh Thể Tích Khối Chóp (⅓Bh) & Khối Lăng Trụ (Bh)',
    hint: 'Chuyển đổi giữa Khối chóp và Lăng trụ cùng đáy a×a, cùng chiều cao h để so sánh trực tiếp tỉ lệ 1/3!',
    controls: [
      { key: 'yaw', type: 'range', label: 'Góc xoay 3D', min: 0, max: 360, step: 5, default: 34, unit: '°' },
      { key: 'solid', type: 'select', label: 'Khối đa diện', default: 'both', options: [{ value: 'both', label: 'Chóp nằm gọn trong Lăng trụ (Tỉ lệ 1/3)' }, { value: 'pyramid', label: 'Chỉ Hình chóp S.ABCD (V = ⅓Bh)' }, { value: 'prism', label: 'Chỉ Lăng trụ đứng (V = Bh)' }] },
      { key: 'a', type: 'range', label: 'Cạnh đáy a', min: 1.5, max: 4, step: 0.5, default: 3 },
      { key: 'h', type: 'range', label: 'Chiều cao h', min: 1.5, max: 4.5, step: 0.5, default: 3 }
    ],
    render: function (ctx, w, h, st, H) {
      var P3 = H.proj3D(w, h, st.yaw, 24, 48, 34);
      var s = st.a * 0.5, hh = st.h * 0.72;
      var A = [-s, -s, 0], B = [s, -s, 0], C = [s, s, 0], D = [-s, s, 0];
      var A1 = [-s, -s, hh], B1 = [s, -s, hh], C1 = [s, s, hh], D1 = [-s, s, hh];
      var S = [0, 0, hh];

      H.poly3D(ctx, P3, [A, B, C, D], 'rgba(37,99,235,0.14)', '#2563EB', 2);
      if (st.solid === 'prism' || st.solid === 'both') {
        var col = st.solid === 'both' ? '#94A3B8' : '#2563EB';
        [[A1, B1], [B1, C1], [C1, D1], [D1, A1], [A, A1], [B, B1], [C, C1], [D, D1]].forEach(function (e) {
          H.line3D(ctx, P3, e[0], e[1], col, st.solid === 'both' ? 1.4 : 2.2, st.solid === 'both');
        });
      }
      if (st.solid === 'pyramid' || st.solid === 'both') {
        H.poly3D(ctx, P3, [S, A, B], 'rgba(124,58,237,0.16)', '#7C3AED', 2);
        H.poly3D(ctx, P3, [S, B, C], 'rgba(124,58,237,0.12)', '#7C3AED', 2);
        [[S, A], [S, B], [S, C], [S, D]].forEach(function (e) { H.line3D(ctx, P3, e[0], e[1], '#7C3AED', 2.4); });
        H.line3D(ctx, P3, S, [0, 0, 0], '#DC2626', 2, true);
        H.point3D(ctx, P3, S, 'S', '#7C3AED');
      }

      var Barea = st.a * st.a, Vprism = Barea * st.h, Vpyr = Vprism / 3;
      H.badge(ctx, 'V_chóp = ' + H.fmt(Vpyr, 2) + '  |  V_lăng trụ = ' + H.fmt(Vprism, 2) + '  (1 : 3)', 16, 14, 'rgba(124,58,237,0.12)', '#6D28D9');
      return {
        title: 'Thể tích khối chóp & khối lăng trụ',
        table: 'Diện tích đáy B = a² = ' + H.fmt(Barea, 2) + ',  Chiều cao h = ' + st.h + '\n' +
          'V_lăng trụ = B·h = ' + H.fmt(Vprism, 2) + '   |   V_chóp = ⅓·B·h = ' + H.fmt(Vpyr, 2)
      };
    }
  });

  // ==================== CHƯƠNG VIII (t-11-08): QUY TẮC TÍNH XÁC SUẤT ====================

  reg({
    id: 'prob_venn_ops',
    lessonId: 'l-55',
    topicId: 't-11-08',
    grade: '11',
    category: 'Chương VIII • Hợp, Giao & Độc lập',
    icon: '⭕',
    title: 'Biểu Đồ Venn Biến Cố Hợp (A∪B), Giao (A∩B) & Độc Lập',
    hint: 'Chỉnh P(A), P(B), P(A∩B) để kiểm tra ngay hai biến cố có xung khắc (P(AB)=0) hay độc lập (P(AB)=P(A)P(B))!',
    controls: [
      { key: 'pa', type: 'range', label: 'P(A)', min: 0.1, max: 0.8, step: 0.05, default: 0.5 },
      { key: 'pb', type: 'range', label: 'P(B)', min: 0.1, max: 0.8, step: 0.05, default: 0.4 },
      { key: 'pab', type: 'range', label: 'P(A ∩ B)', min: 0, max: 0.4, step: 0.02, default: 0.2 }
    ],
    render: function (ctx, w, h, st, H) {
      var pab = Math.min(st.pab, st.pa, st.pb);
      var paUb = Math.min(1, st.pa + st.pb - pab);
      var isIndep = Math.abs(pab - st.pa * st.pb) < 0.015;
      var isDisj = pab < 0.005;

      var rA = Math.sqrt(st.pa) * 95, rB = Math.sqrt(st.pb) * 95;
      var dist = isDisj ? rA + rB + 22 : (rA + rB) * (1 - 0.65 * (pab / Math.min(st.pa, st.pb)));
      var cx1 = w / 2 - dist / 2, cx2 = w / 2 + dist / 2, cy = h * 0.56;

      H.roundRect(ctx, 24, 48, w - 48, h - 72, 12);
      ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.strokeStyle = '#CBD5E1'; ctx.stroke();
      H.label(ctx, 'Ω (100%)', 40, 66, { color: '#64748B' });

      ctx.save();
      ctx.fillStyle = 'rgba(37,99,235,0.22)'; ctx.beginPath(); ctx.arc(cx1, cy, rA, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(124,58,237,0.22)'; ctx.beginPath(); ctx.arc(cx2, cy, rB, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx1, cy, rA, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx2, cy, rB, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      H.label(ctx, 'A (' + H.fmt(st.pa, 2) + ')', cx1 - rA * 0.35, cy, { align: 'center', color: '#1D4ED8' });
      H.label(ctx, 'B (' + H.fmt(st.pb, 2) + ')', cx2 + rB * 0.35, cy, { align: 'center', color: '#6D28D9' });
      if (!isDisj) H.label(ctx, 'A∩B=' + H.fmt(pab, 2), (cx1 + cx2) / 2, cy + 28, { align: 'center', color: '#047857' });

      var tag = isDisj ? 'XUNG KHẮC (A∩B = ∅)' : (isIndep ? '✓ ĐỘC LẬP: P(AB) = P(A)·P(B)!' : 'Không độc lập (P(A)P(B)=' + H.fmt(st.pa * st.pb, 3) + ')');
      H.badge(ctx, tag, 18, 14, isIndep || isDisj ? 'rgba(5,150,105,0.14)' : 'rgba(37,99,235,0.1)', isIndep || isDisj ? '#047857' : '#1D4ED8');
      return {
        title: 'Phân tích quan hệ biến cố A và B',
        table: 'P(A) = ' + H.fmt(st.pa, 2) + ',  P(B) = ' + H.fmt(st.pb, 2) + ',  P(A∩B) = ' + H.fmt(pab, 2) + '\n' +
          'P(A)·P(B) = ' + H.fmt(st.pa * st.pb, 3) + '  |  P(A∪B) = ' + H.fmt(paUb, 2) + '\n' +
          'Kết luận: ' + tag
      };
    }
  });

  reg({
    id: 'prob_addition_viz',
    lessonId: 'l-56',
    topicId: 't-11-08',
    grade: '11',
    category: 'Chương VIII • Công thức cộng',
    icon: '➕',
    title: 'Trực Quan Công Thức Cộng P(A∪B) = P(A) + P(B) − P(A∩B)',
    hint: 'Trượt thanh chồng lấn P(A∩B) để thấy trực tiếp phần trùng bị đếm hai lần cần phải trừ đi!',
    controls: [
      { key: 'pa', type: 'range', label: 'P(A)', min: 0.2, max: 0.7, step: 0.05, default: 0.55 },
      { key: 'pb', type: 'range', label: 'P(B)', min: 0.2, max: 0.7, step: 0.05, default: 0.45 },
      { key: 'ov', type: 'range', label: 'Phần trùng P(A ∩ B)', min: 0, max: 0.4, step: 0.05, default: 0.2 }
    ],
    render: function (ctx, w, h, st, H) {
      var ov = Math.min(st.ov, st.pa, st.pb);
      var union = Math.min(1, st.pa + st.pb - ov);
      var pad = 36, bw = w - 2 * pad;

      H.badge(ctx, 'P(A∪B) = ' + H.fmt(st.pa, 2) + ' + ' + H.fmt(st.pb, 2) + ' − ' + H.fmt(ov, 2) + ' = ' + H.fmt(union, 2), 18, 16, 'rgba(37,99,235,0.1)', '#1D4ED8');

      // Row 1: P(A)
      H.roundRect(ctx, pad, 76, st.pa * bw, 34, 6);
      ctx.fillStyle = 'rgba(37,99,235,0.75)'; ctx.fill();
      H.label(ctx, 'P(A) = ' + H.fmt(st.pa, 2), pad + 8, 93, { color: '#FFFFFF', pill: false });

      // Row 2: P(B) shifted left by overlap!
      var bx = pad + (st.pa - ov) * bw;
      H.roundRect(ctx, bx, 122, st.pb * bw, 34, 6);
      ctx.fillStyle = 'rgba(124,58,237,0.72)'; ctx.fill();
      H.label(ctx, 'P(B) = ' + H.fmt(st.pb, 2), bx + 8, 139, { color: '#FFFFFF', pill: false });

      // Overlap highlight column
      if (ov > 0.001) {
        ctx.fillStyle = 'rgba(220,38,38,0.22)';
        ctx.fillRect(bx, 68, ov * bw, 98);
        ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]);
        ctx.strokeRect(bx, 68, ov * bw, 98);
        ctx.setLineDash([]);
        H.label(ctx, 'Trùng P(A∩B)=' + H.fmt(ov, 2), bx + (ov * bw) / 2, 180, { align: 'center', color: '#B91C1C' });
      }

      // Row 3: Final Union bar
      H.roundRect(ctx, pad, 220, union * bw, 42, 8);
      ctx.fillStyle = '#059669'; ctx.fill();
      H.label(ctx, 'P(A ∪ B) = ' + H.fmt(union, 2) + ' (' + H.fmt(union * 100, 0) + '%)', pad + 12, 241, { color: '#FFFFFF', pill: false, font: '700 13px Inter, sans-serif' });

      return {
        title: 'Quy tắc cộng xác suất (Nguyên lý bù trừ)',
        table: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = ' + H.fmt(st.pa, 2) + ' + ' + H.fmt(st.pb, 2) + ' − ' + H.fmt(ov, 2) + ' = ' + H.fmt(union, 2) + '\n' +
          (ov < 0.005 ? 'Trường hợp đặc biệt: A, B xung khắc ⇒ P(A ∪ B) = P(A) + P(B).' : 'Nếu không trừ P(A∩B), phần trùng bị cộng 2 lần!')
      };
    }
  });

  reg({
    id: 'prob_mult_area',
    lessonId: 'l-57',
    topicId: 't-11-08',
    grade: '11',
    category: 'Chương VIII • Công thức nhân độc lập',
    icon: '⬛',
    title: 'Bản Đồ Diện Tích 1×1 Cho P(A∩B) = P(A)·P(B)',
    hint: 'Kéo P(A) theo chiều ngang và P(B) theo chiều dọc để chia hình vuông đơn vị thành 4 ô xác suất độc lập.',
    controls: [
      { key: 'pa', type: 'range', label: 'P(A) (ngang)', min: 0.1, max: 0.9, step: 0.05, default: 0.6 },
      { key: 'pb', type: 'range', label: 'P(B) (dọc)', min: 0.1, max: 0.9, step: 0.05, default: 0.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var side = Math.min(w - 140, h - 92);
      var ox = (w - side) / 2, oy = 56;
      var wA = st.pa * side, hB = st.pb * side;

      var cells = [
        { x: ox, y: oy, w: wA, h: hB, col: 'rgba(5,150,105,0.32)', stroke: '#059669', txt: 'A∩B', val: st.pa * st.pb },
        { x: ox + wA, y: oy, w: side - wA, h: hB, col: 'rgba(37,99,235,0.16)', stroke: '#2563EB', txt: 'Ā∩B', val: (1 - st.pa) * st.pb },
        { x: ox, y: oy + hB, w: wA, h: side - hB, col: 'rgba(124,58,237,0.16)', stroke: '#7C3AED', txt: 'A∩B̄', val: st.pa * (1 - st.pb) },
        { x: ox + wA, y: oy + hB, w: side - wA, h: side - hB, col: 'rgba(148,163,184,0.16)', stroke: '#64748B', txt: 'Ā∩B̄', val: (1 - st.pa) * (1 - st.pb) }
      ];
      cells.forEach(function (c) {
        ctx.fillStyle = c.col; ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.strokeStyle = c.stroke; ctx.lineWidth = 1.6; ctx.strokeRect(c.x, c.y, c.w, c.h);
        if (c.w > 46 && c.h > 28) {
          ctx.fillStyle = '#0F172A'; ctx.font = '700 11.5px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(c.txt + '=' + H.fmt(c.val, 2), c.x + c.w / 2, c.y + c.h / 2);
        }
      });

      H.label(ctx, 'P(A)=' + H.fmt(st.pa, 2), ox + wA / 2, oy - 12, { align: 'center', color: '#047857' });
      H.label(ctx, 'P(B)=' + H.fmt(st.pb, 2), ox - 36, oy + hB / 2, { align: 'center', color: '#1D4ED8' });
      H.badge(ctx, 'P(A∩B) = ' + H.fmt(st.pa, 2) + ' × ' + H.fmt(st.pb, 2) + ' = ' + H.fmt(st.pa * st.pb, 3), 18, 14, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Quy tắc nhân cho 2 biến cố độc lập',
        table: 'P(A∩B) = ' + H.fmt(st.pa * st.pb, 4) + '   |   P(A∩B̄) = ' + H.fmt(st.pa * (1 - st.pb), 4) + '\n' +
          'P(Ā∩B) = ' + H.fmt((1 - st.pa) * st.pb, 4) + '   |   P(Ā∩B̄) = ' + H.fmt((1 - st.pa) * (1 - st.pb), 4)
      };
    }
  });

  // ==================== CHƯƠNG IX (t-11-09): ĐẠO HÀM ====================

  reg({
    id: 'secant_to_tangent',
    lessonId: 'l-58',
    topicId: 't-11-09',
    grade: '11',
    category: 'Chương IX • Định nghĩa đạo hàm',
    icon: '📐',
    title: 'Cát Tuyến PQ Tiến Dần Về Tiếp Tuyến Khi Δx → 0',
    hint: 'Kéo Δx giảm dần về 0.05 để thấy cát tuyến màu cam quay dần và trùng khít vào tiếp tuyến màu tím!',
    controls: [
      { key: 'x0', type: 'range', label: 'Điểm x₀', min: -1.5, max: 2, step: 0.25, default: 1 },
      { key: 'dx', type: 'range', label: 'Số gia Δx', min: 0.05, max: 2, step: 0.05, default: 1.2 }
    ],
    render: function (ctx, w, h, st, H) {
      var fn = function (x) { return 0.5 * x * x; };
      var df = function (x) { return x; };
      var P = H.plane2D(ctx, w, h, { xMin: -2.5, xMax: 4, yMin: -1, yMax: 5.5 });
      H.plotFn(ctx, P, fn, { color: '#2563EB', width: 2.8 });

      var x0 = st.x0, y0 = fn(x0);
      var x1 = x0 + st.dx, y1 = fn(x1);
      var kSec = (y1 - y0) / st.dx;
      var kTan = df(x0);

      // True tangent at x0
      H.plotFn(ctx, P, function (x) { return y0 + kTan * (x - x0); }, { color: '#7C3AED', width: 2.2, dash: [6, 4] });
      // Secant through P, Q
      H.plotFn(ctx, P, function (x) { return y0 + kSec * (x - x0); }, { color: '#D97706', width: 2.4 });

      H.dot(ctx, P.toX(x0), P.toY(y0), 6, '#7C3AED');
      H.dot(ctx, P.toX(x1), P.toY(y1), 6, '#D97706');
      H.label(ctx, 'P(' + H.fmt(x0, 2) + ')', P.toX(x0) - 10, P.toY(y0) + 16, { color: '#6D28D9' });
      H.label(ctx, 'Q(x₀+Δx)', P.toX(x1) + 8, P.toY(y1) - 10, { color: '#B45309' });

      H.badge(ctx, 'Hệ số góc cát tuyến Δy/Δx = ' + H.fmt(kSec, 3) + '  →  f\'(x₀) = ' + H.fmt(kTan, 3), 34, 24, 'rgba(124,58,237,0.12)', '#6D28D9');
      return {
        title: 'Ý nghĩa hình học của đạo hàm trên y = 0.5x²',
        table: 'Tại x₀ = ' + H.fmt(x0, 2) + ', Δx = ' + H.fmt(st.dx, 2) + ':\n' +
          'Tỉ số cát tuyến Δy/Δx = ' + H.fmt(kSec, 4) + '   |   Đạo hàm f\'(x₀) = ' + H.fmt(kTan, 4) + '\n' +
          'Phương trình tiếp tuyến: y = ' + H.fmt(kTan, 2) + '(x − ' + H.fmt(x0, 2) + ') + ' + H.fmt(y0, 2)
      };
    }
  });

  reg({
    id: 'func_and_deriv',
    lessonId: 'l-59',
    topicId: 't-11-09',
    grade: '11',
    category: 'Chương IX • Quy tắc đạo hàm',
    icon: '📊',
    title: 'Đồ Thị Song Hành f(x) và Đạo Hàm f\'(x)',
    hint: 'Chọn hàm số và trượt điểm x₀ để thấy: khi tiếp tuyến dốc lên thì f\'(x₀) > 0, nằm ngang thì f\'(x₀) = 0!',
    controls: [
      { key: 'fn', type: 'select', label: 'Hàm số f(x)', default: 'cubic', options: [{ value: 'cubic', label: 'f(x) = ⅓x³ − x  ⇒  f\'(x) = x² − 1' }, { value: 'sin', label: 'f(x) = 2sin(x)  ⇒  f\'(x) = 2cos(x)' }, { value: 'quad', label: 'f(x) = x² − 2x  ⇒  f\'(x) = 2x − 2' }] },
      { key: 'x0', type: 'range', label: 'Hoành độ x₀', min: -2.5, max: 2.5, step: 0.1, default: 1 }
    ],
    render: function (ctx, w, h, st, H) {
      var f, df, formula;
      if (st.fn === 'cubic') { f = function (x) { return (x * x * x) / 3 - x; }; df = function (x) { return x * x - 1; }; formula = "f(x)=⅓x³−x  |  f'(x)=x²−1"; }
      else if (st.fn === 'sin') { f = function (x) { return 2 * Math.sin(x); }; df = function (x) { return 2 * Math.cos(x); }; formula = "f(x)=2sinx  |  f'(x)=2cosx"; }
      else { f = function (x) { return x * x - 2 * x; }; df = function (x) { return 2 * x - 2; }; formula = "f(x)=x²−2x  |  f'(x)=2x−2"; }

      var P = H.plane2D(ctx, w, h, { xMin: -3.2, xMax: 3.2, yMin: -3.5, yMax: 3.5 });
      H.plotFn(ctx, P, f, { color: '#2563EB', width: 2.8 });
      H.plotFn(ctx, P, df, { color: '#DC2626', width: 2.2, dash: [6, 4] });

      var y0 = f(st.x0), dy0 = df(st.x0);
      // Short tangent segment at (x0, y0)
      H.plotFn(ctx, P, function (x) { return Math.abs(x - st.x0) <= 0.9 ? y0 + dy0 * (x - st.x0) : NaN; }, { color: '#059669', width: 2.6 });

      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = '#94A3B8';
      ctx.beginPath(); ctx.moveTo(P.toX(st.x0), P.padT); ctx.lineTo(P.toX(st.x0), P.padT + P.ih); ctx.stroke();
      ctx.restore();

      H.dot(ctx, P.toX(st.x0), P.toY(y0), 6, '#2563EB');
      H.dot(ctx, P.toX(st.x0), P.toY(dy0), 6, '#DC2626');
      H.label(ctx, "f'(x₀)=" + H.fmt(dy0, 2), P.toX(st.x0) + 8, P.toY(dy0) - 10, { color: '#B91C1C' });

      H.badge(ctx, 'Xanh: f(x)  •  Đỏ đứt: f\'(x)  |  ' + formula, 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Liên hệ giữa f(x) và đạo hàm f\'(x)',
        table: formula + '\nTại x₀ = ' + H.fmt(st.x0, 2) + ': f(x₀) = ' + H.fmt(y0, 3) + ',  f\'(x₀) = ' + H.fmt(dy0, 3) + '\n' +
          (Math.abs(dy0) < 0.08 ? 'Tiếp tuyến NẰM NGANG (điểm dừng / cực trị)!' : (dy0 > 0 ? 'f\'(x₀) > 0 ⇒ Đồ thị đang ĐI LÊN.' : 'f\'(x₀) < 0 ⇒ Đồ thị đang ĐI XUỐNG.'))
      };
    }
  });

  reg({
    id: 'second_deriv_motion',
    lessonId: 'l-60',
    topicId: 't-11-09',
    grade: '11',
    category: 'Chương IX • Đạo hàm cấp hai',
    icon: '🏎️',
    title: 'Vật Lý Chuyển Động: Quãng Đường s(t), Vận Tốc v(t) & Gia Tốc a(t)',
    hint: 'Kéo thời gian t (0 → 5s) để xem vị trí hạt chuyển động theo s(t) = t³ − 6t² + 9t và gia tốc a(t) = s\'\'(t)!',
    controls: [
      { key: 't', type: 'range', label: 'Thời điểm t (giây)', min: 0, max: 4.5, step: 0.1, default: 1.5, unit: 's' }
    ],
    render: function (ctx, w, h, st, H) {
      var sFn = function (t) { return (t * t * t) / 3 - 2 * t * t + 3 * t; };
      var vFn = function (t) { return t * t - 4 * t + 3; };
      var aFn = function (t) { return 2 * t - 4; };
      var P = H.plane2D(ctx, w, h, { xMin: 0, xMax: 4.8, yMin: -4.5, yMax: 5.5, padT: 48, xLabel: 't(s)', yLabel: 'Giá trị' });

      H.plotFn(ctx, P, sFn, { color: '#2563EB', width: 2.6 });
      H.plotFn(ctx, P, vFn, { color: '#059669', width: 2.2 });
      H.plotFn(ctx, P, aFn, { color: '#DC2626', width: 2, dash: [5, 4] });

      var sv = sFn(st.t), vv = vFn(st.t), av = aFn(st.t);
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = '#64748B';
      ctx.beginPath(); ctx.moveTo(P.toX(st.t), P.padT); ctx.lineTo(P.toX(st.t), P.padT + P.ih); ctx.stroke();
      ctx.restore();
      H.dot(ctx, P.toX(st.t), P.toY(sv), 5.5, '#2563EB');
      H.dot(ctx, P.toX(st.t), P.toY(vv), 5.5, '#059669');
      H.dot(ctx, P.toX(st.t), P.toY(av), 5.5, '#DC2626');

      // Mini 1D particle track at top
      var trackY = 26, tx1 = 150, tx2 = w - 26;
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx1, trackY); ctx.lineTo(tx2, trackY); ctx.stroke();
      var pPos = tx1 + H.clamp(sv / 4.5, 0, 1) * (tx2 - tx1);
      H.dot(ctx, pPos, trackY, 7, '#2563EB');
      H.badge(ctx, 't = ' + H.fmt(st.t, 1) + 's', 18, 15, 'rgba(37,99,235,0.1)', '#1D4ED8');

      return {
        title: 'Ý nghĩa cơ học của đạo hàm cấp 1 và cấp 2',
        table: 's(t) = ⅓t³ − 2t² + 3t  |  v(t) = s\'(t) = t² − 4t + 3  |  a(t) = s\'\'(t) = 2t − 4\n' +
          'Tại t = ' + H.fmt(st.t, 1) + 's:  s = ' + H.fmt(sv, 2) + 'm,  v = ' + H.fmt(vv, 2) + 'm/s,  a = ' + H.fmt(av, 2) + 'm/s²'
      };
    }
  });
})(window);
