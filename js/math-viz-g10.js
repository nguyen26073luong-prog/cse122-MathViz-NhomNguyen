/**
 * MathViz THPT — 27 Công cụ trực quan hóa Lớp 10 (Chương I – IX, l-01..l-27)
 */
(function (global) {
  'use strict';
  if (!global.MathVizLab) return;
  var reg = global.MathVizLab.register;

  // ==================== CHƯƠNG I (t-10-01): MỆNH ĐỀ & TẬP HỢP ====================

  reg({
    id: 'logic_truth_table',
    lessonId: 'l-01',
    topicId: 't-10-01',
    grade: '10',
    category: 'Chương I • Mệnh đề',
    icon: '⚡',
    title: 'Mạch Logic & Bảng Chân Trị Mệnh Đề',
    hint: 'Đổi chân trị của P, Q và phép toán để quan sát giá trị chân lý và dòng nổi bật trong bảng chân trị.',
    controls: [
      { key: 'p', type: 'select', label: 'Mệnh đề P', default: 1, options: [{ value: 1, label: 'Đúng (Đ)' }, { value: 0, label: 'Sai (S)' }] },
      { key: 'q', type: 'select', label: 'Mệnh đề Q', default: 0, options: [{ value: 1, label: 'Đúng (Đ)' }, { value: 0, label: 'Sai (S)' }] },
      {
        key: 'op', type: 'select', label: 'Phép toán mệnh đề', default: 'imp',
        options: [
          { value: 'imp', label: 'P ⇒ Q (Kéo theo)' },
          { value: 'iff', label: 'P ⇔ Q (Tương đương)' },
          { value: 'converse', label: 'Q ⇒ P (Mệnh đề đảo)' },
          { value: 'contra', label: '¬Q ⇒ ¬P (Phản đảo)' },
          { value: 'and', label: 'P ∧ Q (Hội)' },
          { value: 'or', label: 'P ∨ Q (Tuyển)' }
        ]
      }
    ],
    render: function (ctx, w, h, st, H) {
      var P = Number(st.p) === 1;
      var Q = Number(st.q) === 1;
      function evalOp(p, q, op) {
        if (op === 'imp') return !p || q;
        if (op === 'iff') return p === q;
        if (op === 'converse') return !q || p;
        if (op === 'contra') return q || !p;
        if (op === 'and') return p && q;
        return p || q;
      }
      var opNames = { imp: 'P ⇒ Q', iff: 'P ⇔ Q', converse: 'Q ⇒ P', contra: '¬Q ⇒ ¬P', and: 'P ∧ Q', or: 'P ∨ Q' };
      var opLabel = opNames[st.op] || 'P ⇒ Q';
      var res = evalOp(P, Q, st.op);

      // Left: Logic circuit diagram
      var lx = 26, topY = 54;
      H.badge(ctx, 'Sơ đồ mạch chân trị', lx, 16, 'rgba(37,99,235,0.1)', '#1D4ED8');

      function drawNode(x, y, name, val) {
        ctx.save();
        H.roundRect(ctx, x, y, 64, 42, 10);
        ctx.fillStyle = val ? '#DCFCE7' : '#FEE2E2';
        ctx.fill();
        ctx.strokeStyle = val ? '#059669' : '#DC2626';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = val ? '#065F46' : '#991B1B';
        ctx.font = '700 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(name + ' = ' + (val ? 'Đ' : 'S'), x + 32, y + 21);
        ctx.restore();
      }

      drawNode(lx, topY + 20, 'P', P);
      drawNode(lx, topY + 120, 'Q', Q);

      var gateX = lx + 110, gateY = topY + 62;
      ctx.save();
      ctx.strokeStyle = P ? '#059669' : '#DC2626';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(lx + 64, topY + 41);
      ctx.lineTo(lx + 88, topY + 41);
      ctx.lineTo(lx + 88, gateY + 18);
      ctx.lineTo(gateX, gateY + 18);
      ctx.stroke();

      ctx.strokeStyle = Q ? '#059669' : '#DC2626';
      ctx.beginPath();
      ctx.moveTo(lx + 64, topY + 141);
      ctx.lineTo(lx + 88, topY + 141);
      ctx.lineTo(lx + 88, gateY + 42);
      ctx.lineTo(gateX, gateY + 42);
      ctx.stroke();

      H.roundRect(ctx, gateX, gateY, 82, 60, 12);
      ctx.fillStyle = '#EFF6FF';
      ctx.fill();
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#1E3A8A';
      ctx.font = '700 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(opLabel, gateX + 41, gateY + 30);

      H.arrow(ctx, gateX + 82, gateY + 30, gateX + 114, gateY + 30, res ? '#059669' : '#DC2626', 2.4, 8);
      ctx.restore();

      var outX = gateX + 118, outY = gateY + 9;
      ctx.save();
      H.roundRect(ctx, outX, outY, 64, 42, 10);
      ctx.fillStyle = res ? '#059669' : '#DC2626';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(res ? 'ĐÚNG' : 'SAI', outX + 32, outY + 21);
      ctx.restore();

      // Right: Truth Table
      var tx = Math.max(w * 0.57, outX + 76);
      var tw = w - tx - 18;
      if (tw > 140) {
        H.badge(ctx, 'Bảng chân trị đầy đủ', tx, 16, 'rgba(124,58,237,0.1)', '#6D28D9');
        var rows = [[true, true], [true, false], [false, true], [false, false]];
        var rowH = 38;
        var startY = 56;
        var col1 = tx + tw * 0.16, col2 = tx + tw * 0.42, col3 = tx + tw * 0.76;

        ctx.save();
        H.roundRect(ctx, tx, startY, tw, 32, 6);
        ctx.fillStyle = '#F1F5F9';
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.font = '700 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', col1, startY + 16);
        ctx.fillText('Q', col2, startY + 16);
        ctx.fillText(opLabel, col3, startY + 16);

        rows.forEach(function (pair, idx) {
          var ry = startY + 36 + idx * rowH;
          var active = pair[0] === P && pair[1] === Q;
          var val = evalOp(pair[0], pair[1], st.op);
          H.roundRect(ctx, tx, ry, tw, rowH - 4, 6);
          ctx.fillStyle = active ? (val ? '#DCFCE7' : '#FEE2E2') : '#FFFFFF';
          ctx.fill();
          ctx.strokeStyle = active ? (val ? '#059669' : '#DC2626') : '#E2E8F0';
          ctx.lineWidth = active ? 2 : 1;
          ctx.stroke();

          ctx.font = active ? '700 12.5px Inter, sans-serif' : '500 12px Inter, sans-serif';
          ctx.fillStyle = '#0F172A';
          ctx.fillText(pair[0] ? 'Đ' : 'S', col1, ry + (rowH - 4) / 2);
          ctx.fillText(pair[1] ? 'Đ' : 'S', col2, ry + (rowH - 4) / 2);
          ctx.fillStyle = val ? '#059669' : '#DC2626';
          ctx.fillText(val ? 'Đúng' : 'Sai', col3, ry + (rowH - 4) / 2);
        });
        ctx.restore();
      }

      // Bottom quantifier note
      ctx.save();
      H.roundRect(ctx, 20, h - 54, w - 40, 38, 8);
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = '#E2E8F0';
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.font = '500 12px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Nhận xét: (P ⇒ Q) luôn tương đương mệnh đề phản đảo (¬Q ⇒ ¬P). Phủ định ∀x∈X, P(x) là ∃x∈X, ¬P(x).', 32, h - 35);
      ctx.restore();

      return {
        title: 'Phân tích mệnh đề ' + opLabel,
        table: 'P = ' + (P ? 'Đúng' : 'Sai') + '  |  Q = ' + (Q ? 'Đúng' : 'Sai') + '\n' +
          'Kết quả (' + opLabel + ') = ' + (res ? 'ĐÚNG (True)' : 'SAI (False)') + '\n' +
          'Lưu ý: P ⇒ Q chỉ SAI duy nhất khi P Đúng và Q Sai.'
      };
    }
  });

  reg({
    id: 'venn_intervals',
    lessonId: 'l-02',
    topicId: 't-10-01',
    grade: '10',
    category: 'Chương I • Tập hợp',
    icon: '⭕',
    title: 'Biểu Đồ Venn & Phép Toán Tập Khoảng Trên Trục Số',
    hint: 'Điều chỉnh hai đoạn A = [a₁; a₂], B = [b₁; b₂] và chọn phép toán tập hợp.',
    controls: [
      { key: 'a1', type: 'range', label: 'a₁ (đầu A)', min: -6, max: 4, step: 1, default: -3 },
      { key: 'a2', type: 'range', label: 'a₂ (cuối A)', min: -4, max: 6, step: 1, default: 2 },
      { key: 'b1', type: 'range', label: 'b₁ (đầu B)', min: -6, max: 4, step: 1, default: 0 },
      { key: 'b2', type: 'range', label: 'b₂ (cuối B)', min: -4, max: 6, step: 1, default: 5 },
      {
        key: 'op', type: 'select', label: 'Phép toán', default: 'inter',
        options: [
          { value: 'inter', label: 'A ∩ B (Giao)' },
          { value: 'union', label: 'A ∪ B (Hợp)' },
          { value: 'diffAB', label: 'A \\ B (Hiệu A trừ B)' },
          { value: 'diffBA', label: 'B \\ A (Hiệu B trừ A)' },
          { value: 'compA', label: 'C_ℝ(A) (Phần bù của A)' }
        ]
      }
    ],
    render: function (ctx, w, h, st, H) {
      var a1 = Math.min(st.a1, st.a2), a2 = Math.max(st.a1, st.a2);
      var b1 = Math.min(st.b1, st.b2), b2 = Math.max(st.b1, st.b2);

      // Top half: Venn diagram
      var cy = 96, cx1 = w * 0.42, cx2 = w * 0.58, r = 56;
      H.badge(ctx, 'Biểu đồ Venn minh họa', 16, 14, 'rgba(37,99,235,0.1)', '#1D4ED8');

      ctx.save();
      if (st.op === 'compA') {
        H.roundRect(ctx, w * 0.2, 28, w * 0.6, 134, 10);
        ctx.fillStyle = 'rgba(124,58,237,0.16)';
        ctx.fill();
        ctx.strokeStyle = '#7C3AED';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx1, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      } else if (st.op === 'union') {
        ctx.fillStyle = 'rgba(37,99,235,0.22)';
        ctx.beginPath(); ctx.arc(cx1, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx2, cy, r, 0, Math.PI * 2); ctx.fill();
      } else if (st.op === 'inter') {
        ctx.save();
        ctx.beginPath(); ctx.arc(cx1, cy, r, 0, Math.PI * 2); ctx.clip();
        ctx.beginPath(); ctx.arc(cx2, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(5,150,105,0.34)';
        ctx.fill();
        ctx.restore();
      } else if (st.op === 'diffAB') {
        ctx.beginPath(); ctx.arc(cx1, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(217,119,6,0.3)'; ctx.fill();
        ctx.beginPath(); ctx.arc(cx2, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
      } else if (st.op === 'diffBA') {
        ctx.beginPath(); ctx.arc(cx2, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(217,119,6,0.3)'; ctx.fill();
        ctx.beginPath(); ctx.arc(cx1, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
      }

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#2563EB';
      ctx.beginPath(); ctx.arc(cx1, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#7C3AED';
      ctx.beginPath(); ctx.arc(cx2, cy, r, 0, Math.PI * 2); ctx.stroke();
      H.label(ctx, 'A', cx1 - 30, cy, { color: '#1D4ED8', font: '700 14px Inter, sans-serif' });
      H.label(ctx, 'B', cx2 + 30, cy, { color: '#6D28D9', font: '700 14px Inter, sans-serif' });
      ctx.restore();

      // Bottom half: Number line [-7, 7]
      var pad = 34, xMin = -7, xMax = 7;
      function toX(v) { return pad + ((v - xMin) / (xMax - xMin)) * (w - 2 * pad); }

      function drawLine(y, title, segs, color) {
        H.arrow(ctx, pad - 10, y, w - pad + 12, y, '#64748B', 1.4, 7);
        ctx.fillStyle = '#475569';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(title, pad - 8, y - 14);
        for (var t = -6; t <= 6; t++) {
          var px = toX(t);
          ctx.beginPath();
          ctx.moveTo(px, y - 3);
          ctx.lineTo(px, y + 3);
          ctx.strokeStyle = '#94A3B8';
          ctx.stroke();
          if (y > 260) {
            ctx.fillStyle = '#64748B';
            ctx.textAlign = 'center';
            ctx.font = '10px Inter, sans-serif';
            ctx.fillText(String(t), px, y + 15);
          }
        }
        segs.forEach(function (s) {
          var x1 = toX(Math.max(xMin, s[0]));
          var x2 = toX(Math.min(xMax, s[1]));
          ctx.strokeStyle = color;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();
          if (s[0] > xMin) (s[2] ? H.dot(ctx, x1, y, 4.5, color) : H.openDot(ctx, x1, y, 4.5, color));
          if (s[1] < xMax) (s[3] ? H.dot(ctx, x2, y, 4.5, color) : H.openDot(ctx, x2, y, 4.5, color));
        });
      }

      drawLine(200, 'A = [' + a1 + '; ' + a2 + ']', [[a1, a2, true, true]], '#2563EB');
      drawLine(246, 'B = [' + b1 + '; ' + b2 + ']', [[b1, b2, true, true]], '#7C3AED');

      var resSegs = [];
      var resText = '';
      if (st.op === 'inter') {
        var lo = Math.max(a1, b1), hi = Math.min(a2, b2);
        if (lo <= hi) { resSegs.push([lo, hi, true, true]); resText = '[' + lo + '; ' + hi + ']'; }
        else resText = '∅ (Tập rỗng)';
      } else if (st.op === 'union') {
        if (Math.max(a1, b1) <= Math.min(a2, b2)) {
          var u1 = Math.min(a1, b1), u2 = Math.max(a2, b2);
          resSegs.push([u1, u2, true, true]);
          resText = '[' + u1 + '; ' + u2 + ']';
        } else {
          resSegs.push([a1, a2, true, true], [b1, b2, true, true]);
          resText = '[' + a1 + '; ' + a2 + '] ∪ [' + b1 + '; ' + b2 + ']';
        }
      } else if (st.op === 'diffAB') {
        if (b2 < a1 || b1 > a2) { resSegs.push([a1, a2, true, true]); resText = '[' + a1 + '; ' + a2 + ']'; }
        else {
          var parts = [];
          if (a1 < b1) { resSegs.push([a1, b1, true, false]); parts.push('[' + a1 + '; ' + b1 + ')'); }
          if (b2 < a2) { resSegs.push([b2, a2, false, true]); parts.push('(' + b2 + '; ' + a2 + ']'); }
          resText = parts.length ? parts.join(' ∪ ') : '∅';
        }
      } else if (st.op === 'diffBA') {
        if (a2 < b1 || a1 > b2) { resSegs.push([b1, b2, true, true]); resText = '[' + b1 + '; ' + b2 + ']'; }
        else {
          var parts2 = [];
          if (b1 < a1) { resSegs.push([b1, a1, true, false]); parts2.push('[' + b1 + '; ' + a1 + ')'); }
          if (a2 < b2) { resSegs.push([a2, b2, false, true]); parts2.push('(' + a2 + '; ' + b2 + ']'); }
          resText = parts2.length ? parts2.join(' ∪ ') : '∅';
        }
      } else {
        resSegs.push([xMin, a1, false, false], [a2, xMax, false, false]);
        resText = '(-∞; ' + a1 + ') ∪ (' + a2 + '; +∞)';
      }

      drawLine(294, 'Kết quả = ' + resText, resSegs, '#059669');
      return {
        title: 'Kết quả phép toán tập hợp trên ℝ',
        table: 'Tập A = [' + a1 + '; ' + a2 + ']   |   Tập B = [' + b1 + '; ' + b2 + ']\n' +
          'Kết quả = ' + resText
      };
    }
  });

  // ==================== CHƯƠNG II (t-10-02): BẤT PHƯƠNG TRÌNH BẬC NHẤT 2 ẨN ====================

  reg({
    id: 'half_plane',
    lessonId: 'l-03',
    topicId: 't-10-02',
    grade: '10',
    category: 'Chương II • BPT bậc nhất 2 ẩn',
    icon: '📐',
    title: 'Miền Nghiệm Nửa Mặt Phẳng ax + by ≤ c',
    hint: 'Thay đổi a, b, c và di chuyển điểm thử M(x₀, y₀) để kiểm tra miền nghiệm nửa mặt phẳng.',
    controls: [
      { key: 'a', type: 'range', label: 'a', min: -3, max: 3, step: 0.5, default: 1 },
      { key: 'b', type: 'range', label: 'b', min: -3, max: 3, step: 0.5, default: 1 },
      { key: 'c', type: 'range', label: 'c', min: -4, max: 4, step: 0.5, default: 2 },
      { key: 'sign', type: 'select', label: 'Dấu BPT', default: '<=', options: [{ value: '<=', label: '≤ (lấy bờ)' }, { value: '<', label: '< (không lấy bờ)' }, { value: '>=', label: '≥ (lấy bờ)' }, { value: '>', label: '> (không lấy bờ)' }] },
      { key: 'mx', type: 'range', label: 'Điểm thử x₀', min: -4, max: 4, step: 0.5, default: 0 },
      { key: 'my', type: 'range', label: 'Điểm thử y₀', min: -3, max: 3, step: 0.5, default: 0 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -4, yMax: 4 });
      var a = st.a, b = st.b, c = st.c;
      if (Math.abs(a) < 1e-6 && Math.abs(b) < 1e-6) a = 1;

      function holds(x, y) {
        var v = a * x + b * y;
        if (st.sign === '<=') return v <= c + 1e-9;
        if (st.sign === '<') return v < c - 1e-9;
        if (st.sign === '>=') return v >= c - 1e-9;
        return v > c + 1e-9;
      }

      // Shade valid half-plane via coarse pixel grid inside plot box
      ctx.save();
      ctx.beginPath();
      ctx.rect(P.padL, P.padT, P.iw, P.ih);
      ctx.clip();
      var cell = 6;
      ctx.fillStyle = 'rgba(37, 99, 235, 0.14)';
      for (var px = P.padL; px < P.padL + P.iw; px += cell) {
        for (var py = P.padT; py < P.padT + P.ih; py += cell) {
          if (holds(P.fromX(px + cell / 2), P.fromY(py + cell / 2))) {
            ctx.fillRect(px, py, cell, cell);
          }
        }
      }

      // Draw boundary line ax + by = c
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 2.4;
      if (st.sign === '<' || st.sign === '>') ctx.setLineDash([7, 5]);
      ctx.beginPath();
      if (Math.abs(b) > 1e-6) {
        ctx.moveTo(P.toX(P.xMin), P.toY((c - a * P.xMin) / b));
        ctx.lineTo(P.toX(P.xMax), P.toY((c - a * P.xMax) / b));
      } else {
        var xv = c / a;
        ctx.moveTo(P.toX(xv), P.toY(P.yMin));
        ctx.lineTo(P.toX(xv), P.toY(P.yMax));
      }
      ctx.stroke();
      ctx.restore();

      var ok = holds(st.mx, st.my);
      var mpx = P.toX(st.mx), mpy = P.toY(st.my);
      H.dot(ctx, mpx, mpy, 6, ok ? '#059669' : '#DC2626');
      H.label(ctx, 'M(' + H.fmt(st.mx, 1) + ';' + H.fmt(st.my, 1) + ') ' + (ok ? '✓ Thuộc' : '✗ Loại'), mpx + 10, mpy - 10, { color: ok ? '#047857' : '#B91C1C' });

      var expr = H.fmt(a, 1) + 'x + ' + H.fmt(b, 1) + 'y ' + st.sign + ' ' + H.fmt(c, 1);
      H.badge(ctx, 'Miền tô xanh: ' + expr, 36, 26, 'rgba(37,99,235,0.12)', '#1D4ED8');

      var valM = a * st.mx + b * st.my;
      return {
        title: 'Kiểm tra điểm thử cho ' + expr,
        table: 'Bất phương trình: ' + expr + '\n' +
          'Thay M(' + H.fmt(st.mx, 1) + '; ' + H.fmt(st.my, 1) + ') ⇒ VT = ' + H.fmt(valM, 2) + (ok ? ' thỏa ' : ' không thỏa ') + st.sign + ' ' + H.fmt(c, 1) + '\n' +
          'Bờ đường thẳng d: ' + ((st.sign === '<=' || st.sign === '>=') ? 'Nét liền (kể cả bờ)' : 'Nét đứt (không kể bờ)')
      };
    }
  });

  reg({
    id: 'linear_prog',
    lessonId: 'l-04',
    topicId: 't-10-02',
    grade: '10',
    category: 'Chương II • Hệ BPT & Tối ưu',
    icon: '🔷',
    title: 'Đa Giác Miền Nghiệm & Tối Ưu Hàm F(x, y)',
    hint: 'Kéo hệ số p, q của F(x, y) = px + qy và dịch đường mức k để thấy cực trị đạt tại đỉnh đa giác!',
    controls: [
      { key: 'p', type: 'range', label: 'Hệ số p (của x)', min: 1, max: 6, step: 1, default: 3 },
      { key: 'q', type: 'range', label: 'Hệ số q (của y)', min: 1, max: 6, step: 1, default: 2 },
      { key: 'lim', type: 'range', label: 'Ràng buộc x + y ≤ m', min: 4, max: 8, step: 0.5, default: 6 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -1, xMax: 8, yMin: -1, yMax: 7 });
      var m = st.lim;
      // Constraints: x>=0, y>=0, x<=5, y<=4, x+y<=m
      // Compute vertices of feasible convex polygon
      var cand = [
        [0, 0], [Math.min(5, m), 0], [0, Math.min(4, m)],
        [5, m - 5], [m - 4, 4], [5, 4]
      ];
      var verts = cand.filter(function (pt) {
        return pt[0] >= -1e-6 && pt[1] >= -1e-6 && pt[0] <= 5.001 && pt[1] <= 4.001 && pt[0] + pt[1] <= m + 1e-6;
      });
      // Deduplicate & sort CCW around centroid
      var uniq = [];
      verts.forEach(function (v) {
        if (!uniq.some(function (u) { return Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.05; })) uniq.push(v);
      });
      var cx = uniq.reduce(function (s, v) { return s + v[0]; }, 0) / uniq.length;
      var cy = uniq.reduce(function (s, v) { return s + v[1]; }, 0) / uniq.length;
      uniq.sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); });

      // Draw polygon
      ctx.save();
      ctx.beginPath();
      uniq.forEach(function (v, idx) {
        if (idx === 0) ctx.moveTo(P.toX(v[0]), P.toY(v[1]));
        else ctx.lineTo(P.toX(v[0]), P.toY(v[1]));
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(5, 150, 105, 0.18)';
      ctx.fill();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Constraint line x+y=m
      ctx.strokeStyle = '#DC2626';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(P.toX(0), P.toY(m));
      ctx.lineTo(P.toX(m), P.toY(0));
      ctx.stroke();
      ctx.restore();

      // Evaluate F at all vertices
      var best = uniq[0], bestVal = -Infinity;
      var names = ['O', 'A', 'B', 'C', 'D', 'E'];
      var lines = [];
      uniq.forEach(function (v, idx) {
        var fv = st.p * v[0] + st.q * v[1];
        if (fv > bestVal) { bestVal = fv; best = v; }
        lines.push(names[idx] + '(' + H.fmt(v[0], 1) + '; ' + H.fmt(v[1], 1) + ') ⇒ F = ' + H.fmt(fv, 1));
      });

      // Draw level line F = bestVal
      ctx.save();
      ctx.strokeStyle = '#7C3AED';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(P.toX(-1), P.toY((bestVal - st.p * -1) / st.q));
      ctx.lineTo(P.toX(8), P.toY((bestVal - st.p * 8) / st.q));
      ctx.stroke();
      ctx.restore();

      uniq.forEach(function (v, idx) {
        var isMax = Math.hypot(v[0] - best[0], v[1] - best[1]) < 0.05;
        H.dot(ctx, P.toX(v[0]), P.toY(v[1]), isMax ? 7 : 4.5, isMax ? '#7C3AED' : '#059669');
        H.label(ctx, names[idx] + (isMax ? ' ★ Max=' + H.fmt(bestVal, 1) : ''), P.toX(v[0]) + 8, P.toY(v[1]) - 9, { color: isMax ? '#6D28D9' : '#065F46' });
      });

      H.badge(ctx, 'F(x,y) = ' + st.p + 'x + ' + st.q + 'y  |  Max = ' + H.fmt(bestVal, 1), 36, 24, 'rgba(124,58,237,0.12)', '#6D28D9');
      return {
        title: 'Giá trị F(x, y) = ' + st.p + 'x + ' + st.q + 'y tại các đỉnh',
        table: 'Hệ: x ≥ 0, y ≥ 0, x ≤ 5, y ≤ 4, x + y ≤ ' + H.fmt(m, 1) + '\n' + lines.join('   |   ') + '\n⇒ GTLN F_max = ' + H.fmt(bestVal, 1) + ' tại (' + H.fmt(best[0], 1) + '; ' + H.fmt(best[1], 1) + ')'
      };
    }
  });

  // ==================== CHƯƠNG III (t-10-03): HỆ THỨC LƯỢNG TRONG TAM GIÁC ====================

  reg({
    id: 'semicircle_trig',
    lessonId: 'l-05',
    topicId: 't-10-03',
    grade: '10',
    category: 'Chương III • Lượng giác 0°–180°',
    icon: '🌓',
    title: 'Nửa Đường Tròn Đơn Vị (0° – 180°) & Góc Bù',
    hint: 'Kéo góc α từ 0° đến 180° để quan sát sin α, cos α và đối xứng của góc bù (180° − α).',
    controls: [
      { key: 'deg', type: 'range', label: 'Góc α', min: 0, max: 180, step: 1, default: 60, unit: '°' },
      { key: 'showSupp', type: 'toggle', label: 'Hiện góc bù 180° − α', default: true }
    ],
    render: function (ctx, w, h, st, H) {
      var cx = w / 2, cy = h - 52, R = Math.min(w * 0.38, h - 92);
      var rad = (st.deg * Math.PI) / 180;
      var s = Math.sin(rad), c = Math.cos(rad);

      // Axes
      H.arrow(ctx, cx - R - 34, cy, cx + R + 38, cy, '#475569', 1.6, 8);
      H.arrow(ctx, cx, cy + 20, cx, cy - R - 28, '#475569', 1.6, 8);
      H.label(ctx, 'x', cx + R + 28, cy + 14, { color: '#475569' });
      H.label(ctx, 'y', cx + 12, cy - R - 22, { color: '#475569' });

      // Semicircle
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, Math.PI, 0, false);
      ctx.fillStyle = 'rgba(37,99,235,0.05)';
      ctx.fill();
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();

      // Supplementary angle 180-deg
      var mx = cx + c * R, my = cy - s * R;
      if (st.showSupp && st.deg !== 90) {
        var sx = cx - c * R, sy = my;
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(sx, sy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(sx, sy); ctx.stroke();
        ctx.restore();
        H.dot(ctx, sx, sy, 4.5, '#7C3AED');
        H.label(ctx, "M' (" + (180 - st.deg) + '°)', sx + (c > 0 ? -70 : 8), sy - 10, { color: '#6D28D9' });
      }

      // Angle sector
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 34, 0, -rad, true);
      ctx.closePath();
      ctx.fillStyle = 'rgba(217,119,6,0.22)';
      ctx.fill();
      ctx.restore();

      // Projections: sin (red), cos (green)
      ctx.save();
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(mx, cy); ctx.lineTo(mx, my); ctx.stroke();
      ctx.strokeStyle = '#059669'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, cy); ctx.stroke();
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.stroke();
      ctx.restore();

      H.dot(ctx, mx, my, 6, '#2563EB');
      H.label(ctx, 'M(' + H.fmt(c, 2) + '; ' + H.fmt(s, 2) + ')', mx + (c >= 0 ? 10 : -112), my - 12, { color: '#1D4ED8' });
      H.label(ctx, 'sin α = ' + H.fmt(s, 3), mx + 8, (cy + my) / 2, { color: '#DC2626' });
      H.label(ctx, 'cos α = ' + H.fmt(c, 3), (cx + mx) / 2, cy + 16, { align: 'center', color: '#059669' });

      var tanStr = Math.abs(c) < 1e-6 ? 'Không xác định' : H.fmt(s / c, 3);
      var cotStr = Math.abs(s) < 1e-6 ? 'Không xác định' : H.fmt(c / s, 3);
      H.badge(ctx, 'α = ' + st.deg + '° | Góc bù = ' + (180 - st.deg) + '°', 16, 14, 'rgba(37,99,235,0.1)', '#1D4ED8');

      return {
        title: 'Giá trị lượng giác tại α = ' + st.deg + '°',
        table: 'sin(' + st.deg + '°) = ' + H.fmt(s, 4) + '   |   cos(' + st.deg + '°) = ' + H.fmt(c, 4) + '\n' +
          'tan(' + st.deg + '°) = ' + tanStr + '   |   cot(' + st.deg + '°) = ' + cotStr + '\n' +
          'Góc bù: sin(180°−α) = sin α = ' + H.fmt(s, 3) + ';  cos(180°−α) = −cos α = ' + H.fmt(-c, 3)
      };
    }
  });

  reg({
    id: 'triangle_solver',
    lessonId: 'l-06',
    topicId: 't-10-03',
    grade: '10',
    category: 'Chương III • Giải tam giác',
    icon: '🔺',
    title: 'Phòng Thí Nghiệm Tam Giác (Định Lý Côsin, Sin & R)',
    hint: 'Kéo cạnh b, c và góc xen giữa A để tính cạnh a, diện tích S và đường tròn ngoại tiếp R.',
    controls: [
      { key: 'b', type: 'range', label: 'Cạnh b = AC', min: 3, max: 10, step: 0.5, default: 6 },
      { key: 'c', type: 'range', label: 'Cạnh c = AB', min: 3, max: 10, step: 0.5, default: 7 },
      { key: 'angA', type: 'range', label: 'Góc A', min: 25, max: 145, step: 1, default: 60, unit: '°' },
      { key: 'showCircle', type: 'toggle', label: 'Hiện đường tròn ngoại tiếp (R)', default: true }
    ],
    render: function (ctx, w, h, st, H) {
      var b = st.b, c = st.c, radA = (st.angA * Math.PI) / 180;
      var a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(radA));
      var S = 0.5 * b * c * Math.sin(radA);
      var R = a / (2 * Math.sin(radA));
      var p = (a + b + c) / 2;
      var rIn = S / p;
      var angB = (Math.acos(H.clamp((a * a + c * c - b * b) / (2 * a * c), -1, 1)) * 180) / Math.PI;
      var angC = 180 - st.angA - angB;

      // Coordinates in model space: A=(0,0), B=(c,0), C=(b cosA, b sinA)
      var A = [0, 0], B = [c, 0], C = [b * Math.cos(radA), b * Math.sin(radA)];
      // Circumcenter O
      var D = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
      var Ox = ((A[0] * A[0] + A[1] * A[1]) * (B[1] - C[1]) + (B[0] * B[0] + B[1] * B[1]) * (C[1] - A[1]) + (C[0] * C[0] + C[1] * C[1]) * (A[1] - B[1])) / D;
      var Oy = ((A[0] * A[0] + A[1] * A[1]) * (C[0] - B[0]) + (B[0] * B[0] + B[1] * B[1]) * (A[0] - C[0]) + (C[0] * C[0] + C[1] * C[1]) * (B[0] - A[0])) / D;

      var minX = Math.min(A[0], B[0], C[0], st.showCircle ? Ox - R : 0) - 0.8;
      var maxX = Math.max(A[0], B[0], C[0], st.showCircle ? Ox + R : c) + 0.8;
      var minY = Math.min(A[1], B[1], C[1], st.showCircle ? Oy - R : 0) - 0.8;
      var maxY = Math.max(A[1], B[1], C[1], st.showCircle ? Oy + R : C[1]) + 0.8;
      var scale = Math.min((w - 60) / (maxX - minX), (h - 70) / (maxY - minY));
      var midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
      function tx(x) { return w / 2 + (x - midX) * scale; }
      function ty(y) { return h / 2 + 12 - (y - midY) * scale; }

      if (st.showCircle) {
        ctx.save();
        ctx.strokeStyle = 'rgba(124,58,237,0.45)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(tx(Ox), ty(Oy), R * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        H.dot(ctx, tx(Ox), ty(Oy), 3.5, '#7C3AED');
        H.label(ctx, 'O (R=' + H.fmt(R, 2) + ')', tx(Ox) + 7, ty(Oy), { color: '#6D28D9', font: '600 11px Inter, sans-serif' });
      }

      // Triangle
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(tx(A[0]), ty(A[1]));
      ctx.lineTo(tx(B[0]), ty(B[1]));
      ctx.lineTo(tx(C[0]), ty(C[1]));
      ctx.closePath();
      ctx.fillStyle = 'rgba(37,99,235,0.12)';
      ctx.fill();
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();

      H.dot(ctx, tx(A[0]), ty(A[1]), 5, '#0F172A');
      H.dot(ctx, tx(B[0]), ty(B[1]), 5, '#0F172A');
      H.dot(ctx, tx(C[0]), ty(C[1]), 5, '#DC2626');
      H.label(ctx, 'A (' + st.angA + '°)', tx(A[0]) - 24, ty(A[1]) + 15);
      H.label(ctx, 'B (' + H.fmt(angB, 1) + '°)', tx(B[0]) + 8, ty(B[1]) + 15);
      H.label(ctx, 'C (' + H.fmt(angC, 1) + '°)', tx(C[0]), ty(C[1]) - 14, { align: 'center', color: '#B91C1C' });

      H.label(ctx, 'c=' + H.fmt(c, 1), (tx(A[0]) + tx(B[0])) / 2, ty(0) + 14, { align: 'center', color: '#1D4ED8' });
      H.label(ctx, 'b=' + H.fmt(b, 1), (tx(A[0]) + tx(C[0])) / 2 - 20, (ty(A[1]) + ty(C[1])) / 2, { color: '#1D4ED8' });
      H.label(ctx, 'a=' + H.fmt(a, 2), (tx(B[0]) + tx(C[0])) / 2 + 12, (ty(B[1]) + ty(C[1])) / 2, { color: '#059669' });

      H.badge(ctx, 'a = √(b²+c²−2bc·cosA) = ' + H.fmt(a, 2) + '  |  S = ' + H.fmt(S, 2), 16, 14, 'rgba(5,150,105,0.12)', '#047857');

      return {
        title: 'Kết quả giải tam giác ABC',
        table: 'Cạnh: a = ' + H.fmt(a, 3) + ',  b = ' + H.fmt(b, 1) + ',  c = ' + H.fmt(c, 1) + '\n' +
          'Góc:  A = ' + st.angA + '°,  B = ' + H.fmt(angB, 1) + '°,  C = ' + H.fmt(angC, 1) + '°\n' +
          'Diện tích S = ' + H.fmt(S, 3) + '  |  R = ' + H.fmt(R, 3) + '  |  r = ' + H.fmt(rIn, 3)
      };
    }
  });

  // ==================== CHƯƠNG IV (t-10-04): VECTƠ ====================

  reg({
    id: 'vector_basics',
    lessonId: 'l-07',
    topicId: 't-10-04',
    grade: '10',
    category: 'Chương IV • Khái niệm Vectơ',
    icon: '➡️',
    title: 'Quan Hệ Cùng Phương, Cùng Hướng & Vectơ Bằng Nhau',
    hint: 'Xoay hướng và chỉnh độ dài hai vectơ →a, →b để kiểm tra cùng phương, cùng hướng, đối nhau, bằng nhau.',
    controls: [
      { key: 'ang1', type: 'range', label: 'Hướng vectơ →a', min: 0, max: 360, step: 15, default: 30, unit: '°' },
      { key: 'len1', type: 'range', label: 'Độ dài |→a|', min: 1, max: 4, step: 0.5, default: 2.5 },
      { key: 'ang2', type: 'range', label: 'Hướng vectơ →b', min: 0, max: 360, step: 15, default: 210, unit: '°' },
      { key: 'len2', type: 'range', label: 'Độ dài |→b|', min: 1, max: 4, step: 0.5, default: 2.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -3.5, yMax: 3.5, equalAspect: true });
      var r1 = (st.ang1 * Math.PI) / 180, r2 = (st.ang2 * Math.PI) / 180;
      var a0 = [-2.5, -0.5], a1 = [a0[0] + st.len1 * Math.cos(r1), a0[1] + st.len1 * Math.sin(r1)];
      var b0 = [0.5, -0.5], b1 = [b0[0] + st.len2 * Math.cos(r2), b0[1] + st.len2 * Math.sin(r2)];

      // Draw support lines (giá)
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(37,99,235,0.35)';
      ctx.beginPath();
      ctx.moveTo(P.toX(a0[0] - 5 * Math.cos(r1)), P.toY(a0[1] - 5 * Math.sin(r1)));
      ctx.lineTo(P.toX(a0[0] + 5 * Math.cos(r1)), P.toY(a0[1] + 5 * Math.sin(r1)));
      ctx.stroke();
      ctx.strokeStyle = 'rgba(124,58,237,0.35)';
      ctx.beginPath();
      ctx.moveTo(P.toX(b0[0] - 5 * Math.cos(r2)), P.toY(b0[1] - 5 * Math.sin(r2)));
      ctx.lineTo(P.toX(b0[0] + 5 * Math.cos(r2)), P.toY(b0[1] + 5 * Math.sin(r2)));
      ctx.stroke();
      ctx.restore();

      H.arrow(ctx, P.toX(a0[0]), P.toY(a0[1]), P.toX(a1[0]), P.toY(a1[1]), '#2563EB', 3, 10);
      H.arrow(ctx, P.toX(b0[0]), P.toY(b0[1]), P.toX(b1[0]), P.toY(b1[1]), '#7C3AED', 3, 10);
      H.label(ctx, '→a (|' + H.fmt(st.len1, 1) + '|)', P.toX(a1[0]) + 8, P.toY(a1[1]) - 8, { color: '#1D4ED8' });
      H.label(ctx, '→b (|' + H.fmt(st.len2, 1) + '|)', P.toX(b1[0]) + 8, P.toY(b1[1]) - 8, { color: '#6D28D9' });

      var diff = ((st.ang2 - st.ang1) % 360 + 360) % 360;
      var sameDir = diff === 0 || diff === 360;
      var oppDir = diff === 180;
      var parallel = sameDir || oppDir;
      var eqLen = Math.abs(st.len1 - st.len2) < 1e-6;
      var status = 'Không cùng phương';
      if (sameDir && eqLen) status = '→a = →b (Hai vectơ BẰNG NHAU)';
      else if (oppDir && eqLen) status = '→a = −→b (Hai vectơ ĐỐI NHAU)';
      else if (sameDir) status = 'Cùng phương, CÙNG HƯỚNG';
      else if (oppDir) status = 'Cùng phương, NGƯỢC HƯỚNG';

      H.badge(ctx, status, 32, 22, parallel ? 'rgba(5,150,105,0.14)' : 'rgba(217,119,6,0.14)', parallel ? '#047857' : '#B45309');
      return {
        title: 'Phân loại quan hệ giữa →a và →b',
        table: '|→a| = ' + H.fmt(st.len1, 1) + ' (hướng ' + st.ang1 + '°)  |  |→b| = ' + H.fmt(st.len2, 1) + ' (hướng ' + st.ang2 + '°)\n' +
          'Kết luận: ' + status
      };
    }
  });

  reg({
    id: 'vector_add_sub',
    lessonId: 'l-08',
    topicId: 't-10-04',
    grade: '10',
    category: 'Chương IV • Tổng & Hiệu Vectơ',
    icon: '➕',
    title: 'Quy Tắc Hình Bình Hành & Hiệu Hai Vectơ',
    hint: 'Chỉnh tọa độ →u, →v và chuyển đổi giữa quy tắc tổng (→u + →v) và hiệu (→u − →v).',
    controls: [
      { key: 'ux', type: 'range', label: 'uₓ', min: -3, max: 4, step: 0.5, default: 3 },
      { key: 'uy', type: 'range', label: 'uᵧ', min: -3, max: 3, step: 0.5, default: 1 },
      { key: 'vx', type: 'range', label: 'vₓ', min: -3, max: 4, step: 0.5, default: 1 },
      { key: 'vy', type: 'range', label: 'vᵧ', min: -3, max: 3, step: 0.5, default: 2.5 },
      { key: 'mode', type: 'select', label: 'Phép toán', default: 'add', options: [{ value: 'add', label: '→u + →v (Hình bình hành)' }, { value: 'sub', label: '→u − →v (Quy tắc hiệu)' }] }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 6, yMin: -4, yMax: 5, equalAspect: true });
      var ox = P.toX(0), oy = P.toY(0);
      var ux = P.toX(st.ux), uy = P.toY(st.uy);
      var vx = P.toX(st.vx), vy = P.toY(st.vy);

      H.arrow(ctx, ox, oy, ux, uy, '#2563EB', 2.8, 9);
      H.arrow(ctx, ox, oy, vx, vy, '#7C3AED', 2.8, 9);
      H.label(ctx, '→u', ux + 8, uy - 8, { color: '#1D4ED8' });
      H.label(ctx, '→v', vx + 8, vy - 8, { color: '#6D28D9' });

      var rx, ry, txt;
      if (st.mode === 'add') {
        rx = st.ux + st.vx; ry = st.uy + st.vy;
        var sx = P.toX(rx), sy = P.toY(ry);
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(sx, sy); ctx.lineTo(vx, vy); ctx.stroke();
        ctx.restore();
        H.arrow(ctx, ox, oy, sx, sy, '#059669', 3.2, 11);
        H.label(ctx, '→u + →v = (' + H.fmt(rx, 1) + '; ' + H.fmt(ry, 1) + ')', sx + 8, sy - 8, { color: '#047857' });
        txt = '→u + →v';
      } else {
        rx = st.ux - st.vx; ry = st.uy - st.vy;
        H.arrow(ctx, vx, vy, ux, uy, '#DC2626', 3.2, 11);
        H.label(ctx, '→u − →v = (' + H.fmt(rx, 1) + '; ' + H.fmt(ry, 1) + ')', (ux + vx) / 2 + 8, (uy + vy) / 2 - 10, { color: '#B91C1C' });
        txt = '→u − →v';
      }

      H.badge(ctx, txt + ' = (' + H.fmt(rx, 1) + '; ' + H.fmt(ry, 1) + ')  |  Độ dài = ' + H.fmt(Math.hypot(rx, ry), 2), 34, 24, 'rgba(5,150,105,0.12)', '#047857');
      return {
        title: 'Phép tính ' + txt,
        table: '→u = (' + st.ux + '; ' + st.uy + ')   |   →v = (' + st.vx + '; ' + st.vy + ')\n' +
          txt + ' = (' + H.fmt(rx, 1) + '; ' + H.fmt(ry, 1) + ')   |   |' + txt + '| = ' + H.fmt(Math.hypot(rx, ry), 3)
      };
    }
  });

  reg({
    id: 'vector_scalar',
    lessonId: 'l-09',
    topicId: 't-10-04',
    grade: '10',
    category: 'Chương IV • Nhân Vectơ với Số',
    icon: '✖️',
    title: 'Phép Nhân Vectơ Với Số k·→a (Co Giãn & Đổi Chiều)',
    hint: 'Kéo hệ số k từ −3 đến 3 để xem k·→a đổi độ dài và đảo ngược hướng khi k < 0.',
    controls: [
      { key: 'k', type: 'range', label: 'Hệ số k', min: -3, max: 3, step: 0.25, default: -1.5 },
      { key: 'ax', type: 'range', label: 'aₓ', min: -2, max: 2, step: 0.5, default: 1.5 },
      { key: 'ay', type: 'range', label: 'aᵧ', min: -2, max: 2, step: 0.5, default: 1 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -6, xMax: 6, yMin: -4, yMax: 4, equalAspect: true });
      var ox = P.toX(0), oy = P.toY(0);
      var kx = st.k * st.ax, ky = st.k * st.ay;

      // Support line
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.moveTo(P.toX(-st.ax * 4), P.toY(-st.ay * 4));
      ctx.lineTo(P.toX(st.ax * 4), P.toY(st.ay * 4));
      ctx.stroke();
      ctx.restore();

      H.arrow(ctx, ox, oy, P.toX(st.ax), P.toY(st.ay), '#2563EB', 2.8, 9);
      H.label(ctx, '→a', P.toX(st.ax) + 8, P.toY(st.ay) - 8, { color: '#1D4ED8' });

      if (Math.abs(st.k) > 1e-6) {
        var col = st.k > 0 ? '#059669' : '#DC2626';
        H.arrow(ctx, ox, oy + 4, P.toX(kx), P.toY(ky) + 4, col, 3.2, 10);
        H.label(ctx, H.fmt(st.k, 2) + '·→a', P.toX(kx) + 8, P.toY(ky) + 12, { color: col });
      } else {
        H.dot(ctx, ox, oy, 6, '#D97706');
        H.label(ctx, '→0', ox + 10, oy - 10, { color: '#B45309' });
      }

      var dirTxt = st.k > 0 ? 'Cùng hướng với →a' : (st.k < 0 ? 'Ngược hướng với →a' : 'Vectơ không (→0)');
      H.badge(ctx, 'k = ' + H.fmt(st.k, 2) + ' • ' + dirTxt, 34, 24, st.k >= 0 ? 'rgba(5,150,105,0.12)' : 'rgba(220,38,38,0.12)', st.k >= 0 ? '#047857' : '#B91C1C');
      return {
        title: 'Tích số k với vectơ →a',
        table: '→a = (' + st.ax + '; ' + st.ay + '),  |→a| = ' + H.fmt(Math.hypot(st.ax, st.ay), 2) + '\n' +
          'k·→a = (' + H.fmt(kx, 2) + '; ' + H.fmt(ky, 2) + '),  |k·→a| = |k|·|→a| = ' + H.fmt(Math.abs(st.k) * Math.hypot(st.ax, st.ay), 2) + '\n' +
          'Chiều: ' + dirTxt
      };
    }
  });

  reg({
    id: 'vector_coord_2d',
    lessonId: 'l-10',
    topicId: 't-10-04',
    grade: '10',
    category: 'Chương IV • Tọa độ Vectơ Oxy',
    icon: '🧭',
    title: 'Hệ Trục Oxy, Vectơ →AB & Phân Tích Theo →i, →j',
    hint: 'Di chuyển tọa độ A, B để xem vectơ →AB, trung điểm M và hình chiếu lên hai trục.',
    controls: [
      { key: 'ax', type: 'range', label: 'x_A', min: -4, max: 4, step: 0.5, default: -2 },
      { key: 'ay', type: 'range', label: 'y_A', min: -3, max: 3, step: 0.5, default: -1 },
      { key: 'bx', type: 'range', label: 'x_B', min: -4, max: 4, step: 0.5, default: 3 },
      { key: 'by', type: 'range', label: 'y_B', min: -3, max: 3, step: 0.5, default: 2 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -4, yMax: 4, equalAspect: true });
      // Unit vectors i, j
      H.arrow(ctx, P.toX(0), P.toY(0), P.toX(1), P.toY(0), '#DC2626', 2.4, 7);
      H.arrow(ctx, P.toX(0), P.toY(0), P.toX(0), P.toY(1), '#059669', 2.4, 7);
      H.label(ctx, '→i', P.toX(1) + 4, P.toY(0) + 12, { color: '#DC2626', font: '700 11px Inter, sans-serif' });
      H.label(ctx, '→j', P.toX(0) - 12, P.toY(1), { color: '#059669', font: '700 11px Inter, sans-serif' });

      var vx = st.bx - st.ax, vy = st.by - st.ay;
      var mx = (st.ax + st.bx) / 2, my = (st.ay + st.by) / 2;

      // Right triangle components
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#94A3B8';
      ctx.beginPath();
      ctx.moveTo(P.toX(st.ax), P.toY(st.ay));
      ctx.lineTo(P.toX(st.bx), P.toY(st.ay));
      ctx.lineTo(P.toX(st.bx), P.toY(st.by));
      ctx.stroke();
      ctx.restore();

      H.arrow(ctx, P.toX(st.ax), P.toY(st.ay), P.toX(st.bx), P.toY(st.by), '#2563EB', 3, 10);
      H.dot(ctx, P.toX(st.ax), P.toY(st.ay), 5, '#0F172A');
      H.dot(ctx, P.toX(st.bx), P.toY(st.by), 5, '#2563EB');
      H.dot(ctx, P.toX(mx), P.toY(my), 5, '#7C3AED');

      H.label(ctx, 'A(' + st.ax + ';' + st.ay + ')', P.toX(st.ax) - 10, P.toY(st.ay) + 14);
      H.label(ctx, 'B(' + st.bx + ';' + st.by + ')', P.toX(st.bx) + 8, P.toY(st.by) - 8, { color: '#1D4ED8' });
      H.label(ctx, 'M(' + H.fmt(mx, 1) + ';' + H.fmt(my, 1) + ')', P.toX(mx) + 8, P.toY(my) + 12, { color: '#6D28D9' });

      H.badge(ctx, '→AB = (' + H.fmt(vx, 1) + '; ' + H.fmt(vy, 1) + ') = ' + H.fmt(vx, 1) + '→i + ' + H.fmt(vy, 1) + '→j', 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Biểu diễn tọa độ vectơ →AB',
        table: '→AB = (x_B − x_A; y_B − y_A) = (' + H.fmt(vx, 1) + '; ' + H.fmt(vy, 1) + ')\n' +
          'Độ dài AB = √(' + H.fmt(vx, 1) + '² + ' + H.fmt(vy, 1) + '²) = ' + H.fmt(Math.hypot(vx, vy), 3) + '\n' +
          'Trung điểm M = (' + H.fmt(mx, 2) + '; ' + H.fmt(my, 2) + ')'
      };
    }
  });

  reg({
    id: 'vector_dot_2d',
    lessonId: 'l-11',
    topicId: 't-10-04',
    grade: '10',
    category: 'Chương IV • Tích vô hướng',
    icon: '⊥',
    title: 'Hình Chiếu Trực Giao & Tích Vô Hướng →u · →v',
    hint: 'Xoay góc của →u để quan sát dấu của →u·→v: góc nhọn (>0), vuông góc (=0), góc tù (<0).',
    controls: [
      { key: 'deg', type: 'range', label: 'Góc φ = (→u, →v)', min: 0, max: 180, step: 5, default: 60, unit: '°' },
      { key: 'lu', type: 'range', label: 'Độ dài |→u|', min: 1, max: 4, step: 0.5, default: 3 },
      { key: 'lv', type: 'range', label: 'Độ dài |→v|', min: 1, max: 4, step: 0.5, default: 3.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -4.5, xMax: 5, yMin: -2, yMax: 4.5, equalAspect: true });
      var rad = (st.deg * Math.PI) / 180;
      var ux = st.lu * Math.cos(rad), uy = st.lu * Math.sin(rad);
      var vx = st.lv, vy = 0;
      var dotVal = ux * vx + uy * vy;
      var projX = ux;

      // Orthogonal projection drop line
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(P.toX(ux), P.toY(uy));
      ctx.lineTo(P.toX(projX), P.toY(0));
      ctx.stroke();
      ctx.restore();

      // Projection highlight segment on v
      var col = Math.abs(dotVal) < 1e-6 ? '#7C3AED' : (dotVal > 0 ? '#059669' : '#DC2626');
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(P.toX(0), P.toY(0));
      ctx.lineTo(P.toX(projX), P.toY(0));
      ctx.stroke();
      ctx.restore();

      H.arrow(ctx, P.toX(0), P.toY(0), P.toX(vx), P.toY(vy), '#0F172A', 2.8, 9);
      H.arrow(ctx, P.toX(0), P.toY(0), P.toX(ux), P.toY(uy), '#2563EB', 3, 10);
      H.dot(ctx, P.toX(projX), P.toY(0), 4.5, col);

      // Angle arc
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(P.toX(0), P.toY(0), 28, 0, -rad, true);
      ctx.stroke();
      ctx.restore();

      H.label(ctx, '→u', P.toX(ux) + 8, P.toY(uy) - 8, { color: '#1D4ED8' });
      H.label(ctx, '→v', P.toX(vx) + 8, P.toY(vy) + 14);
      H.label(ctx, 'H (chiếu)', P.toX(projX), P.toY(0) + 18, { align: 'center', color: col });

      var tag = Math.abs(dotVal) < 1e-6 ? 'VUÔNG GÓC (→u ⊥ →v ⇒ →u·→v = 0)' : (dotVal > 0 ? 'Góc nhọn (→u·→v > 0)' : 'Góc tù (→u·→v < 0)');
      H.badge(ctx, '→u·→v = ' + H.fmt(dotVal, 2) + ' • ' + tag, 34, 22, 'rgba(37,99,235,0.1)', col);
      return {
        title: 'Tích vô hướng →u · →v = |→u|·|→v|·cos φ',
        table: '→u·→v = ' + H.fmt(st.lu, 1) + ' × ' + H.fmt(st.lv, 1) + ' × cos(' + st.deg + '°) = ' + H.fmt(dotVal, 3) + '\n' +
          'Hình chiếu đại số của →u lên →v: |→u|cos φ = ' + H.fmt(projX, 3) + '\n' +
          'Trạng thái: ' + tag
      };
    }
  });

  // ==================== CHƯƠNG V (t-10-05): THỐNG KÊ KHÔNG GHÉP NHÓM ====================

  reg({
    id: 'approx_error',
    lessonId: 'l-12',
    topicId: 't-10-05',
    grade: '10',
    category: 'Chương V • Số gần đúng & Sai số',
    icon: '📏',
    title: 'Thước Đo Sai Số Tuyệt Đối, Tương Đối & Quy Tròn',
    hint: 'Điều chỉnh số gần đúng a và độ chính xác d để xem khoảng tin cậy [a − d; a + d] trên trục số.',
    controls: [
      { key: 'exact', type: 'select', label: 'Số đúng ā', default: 'pi', options: [{ value: 'pi', label: 'π ≈ 3.14159265' }, { value: 'sqrt2', label: '√2 ≈ 1.41421356' }, { value: 'e', label: 'e ≈ 2.71828183' }] },
      { key: 'aOffset', type: 'range', label: 'Độ lệch a − ā', min: -0.05, max: 0.05, step: 0.005, default: -0.0015 },
      { key: 'd', type: 'range', label: 'Độ chính xác d', min: 0.005, max: 0.06, step: 0.005, default: 0.01 }
    ],
    render: function (ctx, w, h, st, H) {
      var exactMap = { pi: Math.PI, sqrt2: Math.SQRT2, e: Math.E };
      var exactNames = { pi: 'π', sqrt2: '√2', e: 'e' };
      var exact = exactMap[st.exact] || Math.PI;
      var a = exact + st.aOffset;
      var d = st.d;
      var absErr = Math.abs(exact - a);
      var relErr = (d / Math.abs(a)) * 100;
      var inside = absErr <= d + 1e-9;

      var span = 0.09;
      var lo = exact - span, hi = exact + span;
      var pad = 42, yMid = h * 0.54;
      function toX(v) { return pad + ((v - lo) / (hi - lo)) * (w - 2 * pad); }

      H.badge(ctx, inside ? '✓ Hợp lệ: ā ∈ [a − d; a + d]' : '✗ Sai số vượt quá độ chính xác d!', 24, 18, inside ? 'rgba(5,150,105,0.14)' : 'rgba(220,38,38,0.14)', inside ? '#047857' : '#B91C1C');

      // Confidence band
      var xL = toX(a - d), xR = toX(a + d);
      ctx.save();
      H.roundRect(ctx, xL, yMid - 36, xR - xL, 72, 10);
      ctx.fillStyle = inside ? 'rgba(5,150,105,0.16)' : 'rgba(220,38,38,0.14)';
      ctx.fill();
      ctx.strokeStyle = inside ? '#059669' : '#DC2626';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      H.arrow(ctx, pad - 14, yMid, w - pad + 16, yMid, '#475569', 1.8, 8);
      H.dot(ctx, toX(a), yMid, 6, '#2563EB');
      H.label(ctx, 'a = ' + a.toFixed(4), toX(a), yMid + 26, { align: 'center', color: '#1D4ED8' });

      H.dot(ctx, toX(exact), yMid - 2, 6.5, '#7C3AED');
      H.label(ctx, exactNames[st.exact] + ' = ' + exact.toFixed(5), toX(exact), yMid - 50, { align: 'center', color: '#6D28D9' });

      H.label(ctx, 'a − d', xL, yMid + 50, { align: 'center', color: '#475569' });
      H.label(ctx, 'a + d', xR, yMid + 50, { align: 'center', color: '#475569' });

      // Round rule: hàng quy tròn liền lớn hơn d
      var roundPlace = d >= 0.05 ? 1 : (d >= 0.005 ? 1 : 2);
      var rounded = Number(a.toFixed(roundPlace));
      return {
        title: 'Đánh giá sai số & Quy tròn số gần đúng',
        table: 'Số đúng ' + exactNames[st.exact] + ' ≈ ' + exact.toFixed(6) + '  |  Số gần đúng a = ' + a.toFixed(4) + '\n' +
          'Sai số tuyệt đối Δ_a = |ā − a| = ' + absErr.toFixed(5) + (inside ? ' ≤ d' : ' > d') + '\n' +
          'Sai số tương đối δ_a ≤ d/|a| ≈ ' + relErr.toFixed(3) + '%  |  Quy tròn chuẩn: ' + rounded
      };
    }
  });

  reg({
    id: 'central_tendency_raw',
    lessonId: 'l-13',
    topicId: 't-10-05',
    grade: '10',
    category: 'Chương V • Xu thế trung tâm',
    icon: '⚖️',
    title: 'Đòn Bẩy Số Trung Bình (Mean) vs Trung Vị (Median)',
    hint: 'Kéo điểm ngoại lệ (giá trị thứ 9) tăng mạnh để thấy Mean bị kéo lệch còn Median đứng vững!',
    controls: [
      { key: 'outlier', type: 'range', label: 'Giá trị điểm #9 (Outlier)', min: 5, max: 30, step: 1, default: 10 },
      { key: 'shift', type: 'range', label: 'Dịch toàn bộ mẫu', min: -2, max: 4, step: 1, default: 0 }
    ],
    render: function (ctx, w, h, st, H) {
      var base = [4, 5, 6, 6, 7, 8, 8, 9].map(function (v) { return v + st.shift; });
      base.push(st.outlier + st.shift);
      var sorted = base.slice().sort(function (a, b) { return a - b; });
      var mean = sorted.reduce(function (s, v) { return s + v; }, 0) / sorted.length;
      var median = sorted[4]; // n=9 => index 4
      var q1 = (sorted[1] + sorted[2]) / 2;
      var q3 = (sorted[6] + sorted[7]) / 2;

      var pad = 36, lo = 0, hi = 36, yLine = h * 0.58;
      function toX(v) { return pad + ((v - lo) / (hi - lo)) * (w - 2 * pad); }

      H.arrow(ctx, pad - 10, yLine, w - pad + 14, yLine, '#475569', 2, 8);
      for (var t = 0; t <= 35; t += 5) {
        var px = toX(t);
        ctx.strokeStyle = '#94A3B8';
        ctx.beginPath(); ctx.moveTo(px, yLine - 4); ctx.lineTo(px, yLine + 4); ctx.stroke();
        ctx.fillStyle = '#64748B'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(t), px, yLine + 18);
      }

      // Dot plot stacked
      var counts = {};
      sorted.forEach(function (v, idx) {
        counts[v] = (counts[v] || 0) + 1;
        var isOut = idx === sorted.length - 1 && st.outlier >= 16;
        H.dot(ctx, toX(v), yLine - 14 - (counts[v] - 1) * 16, 6.5, isOut ? '#DC2626' : '#2563EB');
      });

      // Mean triangle fulcrum
      var mx = toX(mean);
      ctx.save();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(mx, yLine + 4);
      ctx.lineTo(mx - 10, yLine + 24);
      ctx.lineTo(mx + 10, yLine + 24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      H.label(ctx, 'x̄ = ' + H.fmt(mean, 2), mx, yLine + 42, { align: 'center', color: '#B91C1C' });

      // Median vertical marker
      var medX = toX(median);
      ctx.save();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(medX, 58); ctx.lineTo(medX, yLine); ctx.stroke();
      ctx.restore();
      H.label(ctx, 'Trung vị M_e = ' + H.fmt(median, 1), medX, 46, { align: 'center', color: '#047857' });

      H.badge(ctx, 'Chênh lệch |x̄ − M_e| = ' + H.fmt(Math.abs(mean - median), 2), 18, 14, 'rgba(124,58,237,0.12)', '#6D28D9');
      return {
        title: 'Các số đặc trưng đo xu thế trung tâm',
        table: 'Mẫu đã sắp xếp: [' + sorted.join(', ') + ']\n' +
          'Số trung bình x̄ = ' + H.fmt(mean, 2) + '   |   Trung vị M_e = Q₂ = ' + H.fmt(median, 1) + '\n' +
          'Tứ phân vị: Q₁ = ' + H.fmt(q1, 2) + ',  Q₂ = ' + H.fmt(median, 2) + ',  Q₃ = ' + H.fmt(q3, 2)
      };
    }
  });

  reg({
    id: 'boxplot_spread',
    lessonId: 'l-14',
    topicId: 't-10-05',
    grade: '10',
    category: 'Chương V • Độ phân tán',
    icon: '📦',
    title: 'Biểu Đồ Hộp Râu (Box Plot) & Rào Phát Hiện Ngoại Lệ',
    hint: 'Chỉnh độ trải rộng dữ liệu và giá trị cực đại để thấy rào Q₃ + 1.5·Δ_Q tự động bắt giá trị bất thường.',
    controls: [
      { key: 'spread', type: 'range', label: 'Độ trải rộng dữ liệu', min: 1, max: 4, step: 0.5, default: 2 },
      { key: 'maxVal', type: 'range', label: 'Điểm lớn nhất (Max)', min: 14, max: 35, step: 1, default: 26 }
    ],
    render: function (ctx, w, h, st, H) {
      var s = st.spread;
      var arr = [10 - 2 * s, 10 - s, 10 - 0.5 * s, 10, 10.5, 11 + 0.5 * s, 11 + s, 11 + 1.5 * s, st.maxVal];
      arr.sort(function (a, b) { return a - b; });
      var q1 = (arr[1] + arr[2]) / 2;
      var q2 = arr[4];
      var q3 = (arr[6] + arr[7]) / 2;
      var iqr = q3 - q1;
      var upperFence = q3 + 1.5 * iqr;
      var lowerFence = q1 - 1.5 * iqr;
      var mean = arr.reduce(function (acc, v) { return acc + v; }, 0) / arr.length;
      var variance = arr.reduce(function (acc, v) { return acc + (v - mean) * (v - mean); }, 0) / arr.length;
      var sd = Math.sqrt(variance);
      var isOutlier = st.maxVal > upperFence;

      var pad = 38, lo = 0, hi = 38, yBox = h * 0.52;
      function toX(v) { return pad + ((v - lo) / (hi - lo)) * (w - 2 * pad); }

      // Axis
      H.arrow(ctx, pad - 10, yBox + 62, w - pad + 14, yBox + 62, '#475569', 1.6, 7);
      for (var t = 0; t <= 35; t += 5) {
        ctx.fillStyle = '#64748B'; ctx.font = '10.5px Inter, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(t), toX(t), yBox + 78);
      }

      // Upper fence dashed line
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(toX(upperFence), yBox - 62); ctx.lineTo(toX(upperFence), yBox + 58); ctx.stroke();
      ctx.restore();
      H.label(ctx, 'Rào trên = ' + H.fmt(upperFence, 1), toX(upperFence), yBox - 72, { align: 'center', color: '#B91C1C' });

      // Box [Q1, Q3]
      var xQ1 = toX(q1), xQ2 = toX(q2), xQ3 = toX(q3);
      var xMin = toX(arr[0]);
      var whiskerRight = isOutlier ? arr[arr.length - 2] : arr[arr.length - 1];
      var xWR = toX(whiskerRight);

      ctx.save();
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(xMin, yBox); ctx.lineTo(xQ1, yBox); ctx.moveTo(xQ3, yBox); ctx.lineTo(xWR, yBox); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(xMin, yBox - 16); ctx.lineTo(xMin, yBox + 16); ctx.moveTo(xWR, yBox - 16); ctx.lineTo(xWR, yBox + 16); ctx.stroke();

      H.roundRect(ctx, xQ1, yBox - 28, Math.max(8, xQ3 - xQ1), 56, 6);
      ctx.fillStyle = 'rgba(37,99,235,0.18)'; ctx.fill();
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.4; ctx.stroke();

      ctx.strokeStyle = '#059669'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(xQ2, yBox - 28); ctx.lineTo(xQ2, yBox + 28); ctx.stroke();
      ctx.restore();

      H.label(ctx, 'Q₁=' + H.fmt(q1, 1), xQ1, yBox + 42, { align: 'center', color: '#1D4ED8' });
      H.label(ctx, 'Q₃=' + H.fmt(q3, 1), xQ3, yBox - 40, { align: 'center', color: '#1D4ED8' });

      if (isOutlier) {
        H.dot(ctx, toX(st.maxVal), yBox, 7, '#DC2626');
        H.label(ctx, 'Ngoại lệ (' + st.maxVal + ')!', toX(st.maxVal), yBox - 20, { align: 'center', color: '#B91C1C' });
      }

      H.badge(ctx, 'IQR = Δ_Q = ' + H.fmt(iqr, 2) + '  |  Độ lệch chuẩn s = ' + H.fmt(sd, 2), 18, 16, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Phân tích độ phân tán & Giá trị bất thường',
        table: 'Khoảng biến thiên R = ' + H.fmt(arr[arr.length - 1] - arr[0], 2) + '  |  Δ_Q = Q₃ − Q₁ = ' + H.fmt(iqr, 2) + '\n' +
          'Phương sai s² = ' + H.fmt(variance, 2) + '  |  Độ lệch chuẩn s = ' + H.fmt(sd, 2) + '\n' +
          'Rào trên Q₃ + 1.5·Δ_Q = ' + H.fmt(upperFence, 2) + (isOutlier ? ' ⇒ Giá trị ' + st.maxVal + ' là NGOẠI LỆ!' : ' ⇒ Không có giá trị ngoại lệ.')
      };
    }
  });

  // ==================== CHƯƠNG VI (t-10-06): HÀM SỐ & ĐỒ THỊ ====================

  reg({
    id: 'function_domain',
    lessonId: 'l-15',
    topicId: 't-10-06',
    grade: '10',
    category: 'Chương VI • Hàm số',
    icon: '🔍',
    title: 'Quét Đường Thẳng Đứng — Tập Xác Định & Tập Giá Trị',
    hint: 'Kéo thanh quét x₀ để kiểm tra tập xác định D (trục Ox) và tập giá trị T (trục Oy) của hàm số.',
    controls: [
      { key: 'fnType', type: 'select', label: 'Chọn hàm số', default: 'sqrt', options: [{ value: 'sqrt', label: 'y = √(x − a)' }, { value: 'inv', label: 'y = 1 / (x − a)' }, { value: 'abs', label: 'y = |x − a| − 1' }] },
      { key: 'a', type: 'range', label: 'Tham số dịch a', min: -3, max: 3, step: 0.5, default: -1 },
      { key: 'x0', type: 'range', label: 'Điểm quét x₀', min: -4.5, max: 4.5, step: 0.25, default: 1 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -4, yMax: 4 });
      var a = st.a;
      var fn, domainText, rangeText, valid;
      if (st.fnType === 'sqrt') {
        fn = function (x) { return x >= a ? Math.sqrt(x - a) : NaN; };
        valid = st.x0 >= a;
        domainText = 'D = [' + H.fmt(a, 1) + '; +∞)';
        rangeText = 'T = [0; +∞)';
        // Highlight domain on Ox
        ctx.strokeStyle = 'rgba(5,150,105,0.45)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(P.toX(a), P.oy); ctx.lineTo(P.toX(5), P.oy); ctx.stroke();
      } else if (st.fnType === 'inv') {
        fn = function (x) { return Math.abs(x - a) < 0.04 ? NaN : 1 / (x - a); };
        valid = Math.abs(st.x0 - a) > 0.05;
        domainText = 'D = ℝ \\ {' + H.fmt(a, 1) + '}';
        rangeText = 'T = ℝ \\ {0}';
        ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#DC2626';
        ctx.beginPath(); ctx.moveTo(P.toX(a), P.padT); ctx.lineTo(P.toX(a), P.padT + P.ih); ctx.stroke();
        ctx.restore();
      } else {
        fn = function (x) { return Math.abs(x - a) - 1; };
        valid = true;
        domainText = 'D = ℝ';
        rangeText = 'T = [−1; +∞)';
      }

      H.plotFn(ctx, P, fn, { color: '#2563EB', width: 2.8 });

      // Vertical scan line x = x0
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = valid ? '#7C3AED' : '#DC2626';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(P.toX(st.x0), P.padT); ctx.lineTo(P.toX(st.x0), P.padT + P.ih); ctx.stroke();
      ctx.restore();

      var y0 = fn(st.x0);
      if (valid && isFinite(y0)) {
        H.dot(ctx, P.toX(st.x0), P.toY(y0), 6, '#7C3AED');
        H.label(ctx, 'f(' + H.fmt(st.x0, 2) + ') = ' + H.fmt(y0, 2), P.toX(st.x0) + 10, P.toY(y0) - 10, { color: '#6D28D9' });
      } else {
        H.label(ctx, 'x₀ = ' + H.fmt(st.x0, 2) + ' ∉ D (Không xác định!)', P.toX(st.x0) + 8, P.padT + 38, { color: '#B91C1C' });
      }

      H.badge(ctx, domainText + '  |  ' + rangeText, 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Phân tích Tập xác định & Giá trị hàm số',
        table: 'Tập xác định: ' + domainText + '   |   Tập giá trị: ' + rangeText + '\n' +
          'Tại x₀ = ' + H.fmt(st.x0, 2) + ': ' + (valid && isFinite(y0) ? 'f(x₀) = ' + H.fmt(y0, 3) + ' (duy nhất 1 giá trị y)' : 'KHÔNG XÁC ĐỊNH')
      };
    }
  });

  reg({
    id: 'parabola_lab',
    lessonId: 'l-16',
    topicId: 't-10-06',
    grade: '10',
    category: 'Chương VI • Hàm số bậc hai',
    icon: '📈',
    title: 'Parabol Tương Tác y = ax² + bx + c & Trục Đối Xứng',
    hint: 'Kéo a, b, c để quan sát bề lõm, đỉnh I(−b/2a; −Δ/4a) và trục đối xứng của Parabol.',
    controls: [
      { key: 'a', type: 'range', label: 'a (a ≠ 0)', min: -2, max: 2, step: 0.5, default: 1 },
      { key: 'b', type: 'range', label: 'b', min: -4, max: 4, step: 0.5, default: -2 },
      { key: 'c', type: 'range', label: 'c', min: -4, max: 4, step: 0.5, default: -3 }
    ],
    render: function (ctx, w, h, st, H) {
      var a = Math.abs(st.a) < 1e-6 ? 0.5 : st.a;
      var b = st.b, c = st.c;
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -6, yMax: 6 });
      var xv = -b / (2 * a);
      var yv = a * xv * xv + b * xv + c;

      // Axis of symmetry
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#7C3AED';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(P.toX(xv), P.padT); ctx.lineTo(P.toX(xv), P.padT + P.ih); ctx.stroke();
      ctx.restore();

      H.plotFn(ctx, P, function (x) { return a * x * x + b * x + c; }, { color: '#2563EB', width: 2.8 });
      H.dot(ctx, P.toX(xv), P.toY(yv), 6, '#7C3AED');
      H.label(ctx, 'Đỉnh I(' + H.fmt(xv, 2) + '; ' + H.fmt(yv, 2) + ')', P.toX(xv) + 8, P.toY(yv) + (a > 0 ? 16 : -14), { color: '#6D28D9' });
      H.dot(ctx, P.toX(0), P.toY(c), 4.5, '#059669');

      var dir = a > 0 ? 'Bề lõm hướng LÊN (GTNN tại I)' : 'Bề lõm hướng XUỐNG (GTLN tại I)';
      var quadTerms = [];
      quadTerms.push(Math.abs(a - 1) < 1e-6 ? 'x²' : Math.abs(a + 1) < 1e-6 ? '-x²' : H.fmt(a, 1) + 'x²');
      if (Math.abs(b) > 1e-6) {
        var bAbs = Math.abs(b);
        quadTerms.push((b > 0 ? ' + ' : ' - ') + (Math.abs(bAbs - 1) < 1e-6 ? 'x' : H.fmt(bAbs, 1) + 'x'));
      }
      if (Math.abs(c) > 1e-6) {
        quadTerms.push((c > 0 ? ' + ' : ' - ') + H.fmt(Math.abs(c), 1));
      }
      H.badge(ctx, 'y = ' + quadTerms.join(''), 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Bảng biến thiên Parabol (' + dir + ')',
        table: 'Đỉnh I(' + H.fmt(xv, 2) + '; ' + H.fmt(yv, 2) + ')  |  Trục đối xứng x = ' + H.fmt(xv, 2) + '\n' +
          'x | -∞        ' + H.fmt(xv, 2) + '        +∞\n' +
          'y | ' + (a > 0 ? '+∞   ↘   ' + H.fmt(yv, 2) + '   ↗   +∞' : '-∞   ↗   ' + H.fmt(yv, 2) + '   ↘   -∞')
      };
    }
  });

  reg({
    id: 'quadratic_sign',
    lessonId: 'l-17',
    topicId: 't-10-06',
    grade: '10',
    category: 'Chương VI • Dấu tam thức bậc 2',
    icon: '➕',
    title: 'Định Lý Dấu Tam Thức Bậc Hai ("Trong Trái, Ngoài Cùng")',
    hint: 'Kéo a, b, c để theo dõi Δ đổi dấu và miền f(x) > 0 (xanh), f(x) < 0 (đỏ) ngay trên đồ thị.',
    controls: [
      { key: 'a', type: 'range', label: 'a', min: -2, max: 2, step: 0.5, default: 1 },
      { key: 'b', type: 'range', label: 'b', min: -4, max: 4, step: 0.5, default: -1 },
      { key: 'c', type: 'range', label: 'c', min: -4, max: 4, step: 0.5, default: -2 }
    ],
    render: function (ctx, w, h, st, H) {
      var a = Math.abs(st.a) < 1e-6 ? 1 : st.a;
      var b = st.b, c = st.c;
      var delta = b * b - 4 * a * c;
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -5, yMax: 5 });

      // Color intervals on Ox according to sign of f(x)
      for (var i = 0; i < 200; i++) {
        var x1 = P.xMin + (i / 200) * (P.xMax - P.xMin);
        var x2 = P.xMin + ((i + 1) / 200) * (P.xMax - P.xMin);
        var fv = a * x1 * x1 + b * x1 + c;
        ctx.fillStyle = fv > 0 ? 'rgba(5,150,105,0.22)' : 'rgba(220,38,38,0.22)';
        var pyTop = Math.min(P.oy, P.toY(H.clamp(fv, P.yMin, P.yMax)));
        var pyBot = Math.max(P.oy, P.toY(H.clamp(fv, P.yMin, P.yMax)));
        ctx.fillRect(P.toX(x1), pyTop, Math.max(1.5, P.toX(x2) - P.toX(x1)), pyBot - pyTop);
      }

      H.plotFn(ctx, P, function (x) { return a * x * x + b * x + c; }, { color: '#1E293B', width: 2.4 });

      var signSummary;
      if (delta > 1e-6) {
        var sd = Math.sqrt(delta);
        var r1 = (-b - sd) / (2 * a), r2 = (-b + sd) / (2 * a);
        var x1r = Math.min(r1, r2), x2r = Math.max(r1, r2);
        H.dot(ctx, P.toX(x1r), P.oy, 5.5, '#7C3AED');
        H.dot(ctx, P.toX(x2r), P.oy, 5.5, '#7C3AED');
        H.label(ctx, 'x₁=' + H.fmt(x1r, 2), P.toX(x1r), P.oy - 14, { align: 'center', color: '#6D28D9' });
        H.label(ctx, 'x₂=' + H.fmt(x2r, 2), P.toX(x2r), P.oy - 14, { align: 'center', color: '#6D28D9' });
        var outS = a > 0 ? '+' : '−', inS = a > 0 ? '−' : '+';
        signSummary = 'Δ = ' + H.fmt(delta, 2) + ' > 0 ⇒ Trong trái, ngoài cùng:\n' +
          'x    | -∞    ' + H.fmt(x1r, 2) + '    ' + H.fmt(x2r, 2) + '    +∞\n' +
          'f(x) |   ' + outS + '     0    ' + inS + '    0    ' + outS;
      } else if (Math.abs(delta) <= 1e-6) {
        var x0 = -b / (2 * a);
        H.dot(ctx, P.toX(x0), P.oy, 5.5, '#D97706');
        signSummary = 'Δ = 0 ⇒ Nghiệm kép x₀ = ' + H.fmt(x0, 2) + ', f(x) cùng dấu a (' + (a > 0 ? '+' : '−') + ') với mọi x ≠ x₀.';
      } else {
        signSummary = 'Δ = ' + H.fmt(delta, 2) + ' < 0 ⇒ f(x) LUÔN cùng dấu với a (' + (a > 0 ? 'f(x) > 0 ∀x∈ℝ' : 'f(x) < 0 ∀x∈ℝ') + ').';
      }

      H.badge(ctx, 'Δ = ' + H.fmt(delta, 2) + '  |  Xanh: f(x)>0 • Đỏ: f(x)<0', 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return { title: 'Bảng xét dấu tam thức f(x)', table: signSummary };
    }
  });

  reg({
    id: 'radical_eq_viz',
    lessonId: 'l-18',
    topicId: 't-10-06',
    grade: '10',
    category: 'Chương VI • Phương trình căn thức',
    icon: '√',
    title: 'Đồ Thị √(x² + 2x + c) = mx + n & Nhận Diện Nghiệm Ngoại Lai',
    hint: 'Chỉnh đường thẳng y = mx + n để thấy nghiệm thật (phần y ≥ 0) khác với nghiệm ngoại lai khi bình phương 2 vế!',
    controls: [
      { key: 'c', type: 'range', label: 'Hằng số c trong căn', min: 1, max: 6, step: 0.5, default: 2 },
      { key: 'm', type: 'range', label: 'Hệ số góc m', min: -1.5, max: 1.5, step: 0.25, default: 0.5 },
      { key: 'n', type: 'range', label: 'Tung độ gốc n', min: -2, max: 3, step: 0.5, default: 1.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -3, yMax: 5 });
      // Shade y >= 0 valid condition zone lightly
      ctx.fillStyle = 'rgba(5,150,105,0.06)';
      ctx.fillRect(P.padL, P.padT, P.iw, P.oy - P.padT);

      // Upper radical branch y = +sqrt(x^2 + 2x + c)
      H.plotFn(ctx, P, function (x) {
        var inside = x * x + 2 * x + st.c;
        return inside >= 0 ? Math.sqrt(inside) : NaN;
      }, { color: '#2563EB', width: 2.8 });

      // Lower phantom branch y = -sqrt(...) dashed to explain extraneous roots!
      H.plotFn(ctx, P, function (x) {
        var inside = x * x + 2 * x + st.c;
        return inside >= 0 ? -Math.sqrt(inside) : NaN;
      }, { color: '#94A3B8', width: 1.5, dash: [5, 4] });

      // Line y = mx + n
      H.plotFn(ctx, P, function (x) { return st.m * x + st.n; }, { color: '#7C3AED', width: 2.4 });

      // Solve (1 - m^2)x^2 + (2 - 2mn)x + (c - n^2) = 0
      var A = 1 - st.m * st.m, B = 2 - 2 * st.m * st.n, C = st.c - st.n * st.n;
      var roots = [];
      if (Math.abs(A) < 1e-6) {
        if (Math.abs(B) > 1e-6) roots.push(-C / B);
      } else {
        var d = B * B - 4 * A * C;
        if (d >= 0) {
          roots.push((-B - Math.sqrt(d)) / (2 * A));
          if (d > 1e-6) roots.push((-B + Math.sqrt(d)) / (2 * A));
        }
      }

      var validList = [], extraList = [];
      roots.forEach(function (xr) {
        var yr = st.m * xr + st.n;
        var ok = yr >= -1e-6;
        if (ok) {
          validList.push(H.fmt(xr, 2));
          H.dot(ctx, P.toX(xr), P.toY(yr), 6.5, '#059669');
          H.label(ctx, '✓ x=' + H.fmt(xr, 2), P.toX(xr) + 8, P.toY(yr) - 10, { color: '#047857' });
        } else {
          extraList.push(H.fmt(xr, 2));
          H.openDot(ctx, P.toX(xr), P.toY(yr), 6, '#DC2626');
          H.label(ctx, '✗ Ngoại lai x=' + H.fmt(xr, 2), P.toX(xr) + 8, P.toY(yr) + 12, { color: '#B91C1C' });
        }
      });

      H.badge(ctx, 'Nghiệm thật: ' + validList.length + '  |  Nghiệm ngoại lai (bị loại): ' + extraList.length, 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Giải √(x² + 2x + ' + H.fmt(st.c, 1) + ') = ' + H.fmt(st.m, 2) + 'x + ' + H.fmt(st.n, 1),
        table: 'Điều kiện thử lại: vế phải mx + n ≥ 0 (nửa trên trục Ox).\n' +
          'Nghiệm nhận: ' + (validList.length ? validList.join(', ') : 'Vô nghiệm') + '\n' +
          'Nghiệm ngoại lai (cắt nhánh âm nét đứt): ' + (extraList.length ? extraList.join(', ') : 'Không có')
      };
    }
  });

  // ==================== CHƯƠNG VII (t-10-07): TỌA ĐỘ TRONG MẶT PHẲNG ====================

  reg({
    id: 'line_2d_vectors',
    lessonId: 'l-19',
    topicId: 't-10-07',
    grade: '10',
    category: 'Chương VII • Đường thẳng Oxy',
    icon: '📏',
    title: 'Đường Thẳng Δ, Vectơ Pháp Tuyến →n & Chỉ Phương →u',
    hint: 'Chỉnh điểm M₀(x₀, y₀) và pháp tuyến →n(a, b) để thấy →n ⊥ Δ, →u(−b, a) ∥ Δ và 2 dạng phương trình.',
    controls: [
      { key: 'x0', type: 'range', label: 'x₀', min: -3, max: 3, step: 0.5, default: 1 },
      { key: 'y0', type: 'range', label: 'y₀', min: -2, max: 2, step: 0.5, default: 1 },
      { key: 'a', type: 'range', label: 'nₓ = a', min: -3, max: 3, step: 0.5, default: 1 },
      { key: 'b', type: 'range', label: 'nᵧ = b', min: -3, max: 3, step: 0.5, default: 2 }
    ],
    render: function (ctx, w, h, st, H) {
      var a = st.a, b = st.b;
      if (Math.abs(a) < 1e-6 && Math.abs(b) < 1e-6) a = 1;
      var c = -(a * st.x0 + b * st.y0);
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -4, yMax: 4, equalAspect: true });

      // Line through M0 with direction u = (-b, a)
      var len = Math.hypot(a, b);
      var ux = -b / len, uy = a / len;
      ctx.save();
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(P.toX(st.x0 - ux * 10), P.toY(st.y0 - uy * 10));
      ctx.lineTo(P.toX(st.x0 + ux * 10), P.toY(st.y0 + uy * 10));
      ctx.stroke();
      ctx.restore();

      // Normal vector n = (a,b) scaled to length 1.5
      var nx = (a / len) * 1.5, ny = (b / len) * 1.5;
      H.arrow(ctx, P.toX(st.x0), P.toY(st.y0), P.toX(st.x0 + nx), P.toY(st.y0 + ny), '#DC2626', 2.8, 9);
      H.arrow(ctx, P.toX(st.x0), P.toY(st.y0), P.toX(st.x0 + ux * 1.6), P.toY(st.y0 + uy * 1.6), '#059669', 2.8, 9);
      H.dot(ctx, P.toX(st.x0), P.toY(st.y0), 5.5, '#0F172A');

      H.label(ctx, '→n(' + a + ';' + b + ') ⊥ Δ', P.toX(st.x0 + nx) + 8, P.toY(st.y0 + ny) - 6, { color: '#B91C1C' });
      H.label(ctx, '→u(' + (-b) + ';' + a + ') ∥ Δ', P.toX(st.x0 + ux * 1.6) + 8, P.toY(st.y0 + uy * 1.6) + 12, { color: '#047857' });
      H.label(ctx, 'M₀(' + st.x0 + ';' + st.y0 + ')', P.toX(st.x0) - 10, P.toY(st.y0) + 15);

      var eq = H.fmt(a, 1) + 'x + ' + H.fmt(b, 1) + 'y + ' + H.fmt(c, 1) + ' = 0';
      H.badge(ctx, 'PTTQ: ' + eq, 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Hai dạng phương trình đường thẳng Δ',
        table: 'PT tổng quát: ' + eq + '\n' +
          'PT tham số: x = ' + st.x0 + ' + (' + (-b) + ')t ;  y = ' + st.y0 + ' + (' + a + ')t\n' +
          'Kiểm tra vuông góc: →n·→u = (' + a + ')(' + (-b) + ') + (' + b + ')(' + a + ') = 0'
      };
    }
  });

  reg({
    id: 'line_rel_dist',
    lessonId: 'l-20',
    topicId: 't-10-07',
    grade: '10',
    category: 'Chương VII • Góc & Khoảng cách',
    icon: '📐',
    title: 'Góc Giữa Hai Đường Thẳng & Khoảng Cách d(M, Δ₁)',
    hint: 'Xoay đường thẳng Δ₂ để đổi góc φ và kéo điểm M để đo khoảng cách vuông góc d(M, Δ₁).',
    controls: [
      { key: 'deg2', type: 'range', label: 'Góc nghiêng Δ₂', min: 0, max: 180, step: 5, default: 75, unit: '°' },
      { key: 'mx', type: 'range', label: 'M (x_M)', min: -4, max: 4, step: 0.5, default: -2 },
      { key: 'my', type: 'range', label: 'M (y_M)', min: -3, max: 3, step: 0.5, default: 2.5 }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -4, yMax: 4, equalAspect: true });
      // Line 1 fixed: x - 2y + 2 = 0 (n1 = (1, -2), angle ~ 26.57 deg)
      var a1 = 1, b1 = -2, c1 = 2;
      H.plotFn(ctx, P, function (x) { return (x + 2) / 2; }, { color: '#2563EB', width: 2.6 });

      // Line 2 through (0,0) with angle deg2
      var r2 = (st.deg2 * Math.PI) / 180;
      var a2 = Math.sin(r2), b2 = -Math.cos(r2);
      ctx.save();
      ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(P.toX(-6 * Math.cos(r2)), P.toY(-6 * Math.sin(r2)));
      ctx.lineTo(P.toX(6 * Math.cos(r2)), P.toY(6 * Math.sin(r2)));
      ctx.stroke();
      ctx.restore();

      // Foot of perpendicular H from M to Δ1
      var denom = a1 * a1 + b1 * b1;
      var t = -(a1 * st.mx + b1 * st.my + c1) / denom;
      var hx = st.mx + a1 * t, hy = st.my + b1 * t;
      var dist = Math.abs(a1 * st.mx + b1 * st.my + c1) / Math.sqrt(denom);

      ctx.save();
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2.4; ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(P.toX(st.mx), P.toY(st.my)); ctx.lineTo(P.toX(hx), P.toY(hy)); ctx.stroke();
      ctx.restore();

      H.dot(ctx, P.toX(st.mx), P.toY(st.my), 5.5, '#DC2626');
      H.dot(ctx, P.toX(hx), P.toY(hy), 4.5, '#059669');
      H.label(ctx, 'M(' + st.mx + ';' + st.my + ')', P.toX(st.mx) + 8, P.toY(st.my) - 8, { color: '#B91C1C' });
      H.label(ctx, 'd = ' + H.fmt(dist, 2), (P.toX(st.mx) + P.toX(hx)) / 2 + 8, (P.toY(st.my) + P.toY(hy)) / 2, { color: '#DC2626' });

      var cosPhi = Math.abs(a1 * a2 + b1 * b2) / (Math.hypot(a1, b1) * Math.hypot(a2, b2));
      var phi = (Math.acos(H.clamp(cosPhi, 0, 1)) * 180) / Math.PI;
      var rel = phi < 1 ? 'Song song (Δ₁ ∥ Δ₂)' : (Math.abs(phi - 90) < 1 ? 'Vuông góc (Δ₁ ⊥ Δ₂)' : 'Cắt nhau, góc φ = ' + H.fmt(phi, 1) + '°');

      H.badge(ctx, rel + '  |  d(M, Δ₁) = ' + H.fmt(dist, 2), 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Vị trí tương đối, Góc & Khoảng cách',
        table: 'Δ₁: x − 2y + 2 = 0   |   Góc (Δ₁, Δ₂) = ' + H.fmt(phi, 1) + '° (' + rel + ')\n' +
          'd(M, Δ₁) = |x_M − 2y_M + 2| / √5 = ' + H.fmt(dist, 3) + '\n' +
          'Chân đường vuông góc H(' + H.fmt(hx, 2) + '; ' + H.fmt(hy, 2) + ')'
      };
    }
  });

  reg({
    id: 'circle_tangent',
    lessonId: 'l-21',
    topicId: 't-10-07',
    grade: '10',
    category: 'Chương VII • Đường tròn Oxy',
    icon: '⚪',
    title: 'Đường Tròn (I, R) & Phương Trình Tiếp Tuyến Tại M',
    hint: 'Chỉnh tâm I(a, b), bán kính R và xoay góc θ để kéo tiếp điểm M chạy quanh đường tròn.',
    controls: [
      { key: 'a', type: 'range', label: 'Tâm a', min: -2, max: 2, step: 0.5, default: 1 },
      { key: 'b', type: 'range', label: 'Tâm b', min: -2, max: 2, step: 0.5, default: 0.5 },
      { key: 'r', type: 'range', label: 'Bán kính R', min: 1, max: 3, step: 0.25, default: 2 },
      { key: 'theta', type: 'range', label: 'Góc tiếp điểm θ', min: 0, max: 360, step: 10, default: 50, unit: '°' }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -5, xMax: 5, yMin: -4, yMax: 4, equalAspect: true });
      var rad = (st.theta * Math.PI) / 180;
      var mx = st.a + st.r * Math.cos(rad), my = st.b + st.r * Math.sin(rad);
      var pxR = Math.abs(P.toX(st.a + st.r) - P.toX(st.a));

      ctx.save();
      ctx.beginPath();
      ctx.arc(P.toX(st.a), P.toY(st.b), pxR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(37,99,235,0.08)';
      ctx.fill();
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Radius IM
      ctx.strokeStyle = '#059669'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(P.toX(st.a), P.toY(st.b)); ctx.lineTo(P.toX(mx), P.toY(my)); ctx.stroke();

      // Tangent perpendicular to IM
      var tx = -Math.sin(rad), ty = Math.cos(rad);
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(P.toX(mx - tx * 3.5), P.toY(my - ty * 3.5));
      ctx.lineTo(P.toX(mx + tx * 3.5), P.toY(my + ty * 3.5));
      ctx.stroke();
      ctx.restore();

      H.dot(ctx, P.toX(st.a), P.toY(st.b), 5, '#0F172A');
      H.dot(ctx, P.toX(mx), P.toY(my), 6, '#DC2626');
      H.label(ctx, 'I(' + st.a + ';' + st.b + ')', P.toX(st.a) + 8, P.toY(st.b) + 12);
      H.label(ctx, 'M(' + H.fmt(mx, 2) + ';' + H.fmt(my, 2) + ')', P.toX(mx) + 10, P.toY(my) - 10, { color: '#B91C1C' });

      var cEq = '(x − ' + st.a + ')² + (y − ' + st.b + ')² = ' + H.fmt(st.r * st.r, 2);
      H.badge(ctx, '(C): ' + cEq, 34, 24, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Đường tròn & Tiếp tuyến vuông góc bán kính IM',
        table: 'PT đường tròn: ' + cEq + '\n' +
          'Tiếp điểm M(' + H.fmt(mx, 2) + '; ' + H.fmt(my, 2) + ')  |  →IM = (' + H.fmt(mx - st.a, 2) + '; ' + H.fmt(my - st.b, 2) + ')\n' +
          'Tiếp tuyến: ' + H.fmt(mx - st.a, 2) + '(x − ' + H.fmt(mx, 2) + ') + ' + H.fmt(my - st.b, 2) + '(y − ' + H.fmt(my, 2) + ') = 0'
      };
    }
  });

  reg({
    id: 'conic_sections',
    lessonId: 'l-22',
    topicId: 't-10-07',
    grade: '10',
    category: 'Chương VII • Ba đường Conic',
    icon: '🪐',
    title: 'Phòng Thí Nghiệm Ba Đường Conic (Elip – Hypebol – Parabol)',
    hint: 'Đổi loại đường conic, chỉnh bán trục a, b và kéo điểm M để kiểm chứng tính chất tiêu điểm!',
    controls: [
      { key: 'kind', type: 'select', label: 'Đường Conic', default: 'ellipse', options: [{ value: 'ellipse', label: 'Elip (MF₁ + MF₂ = 2a)' }, { value: 'hyperbola', label: 'Hypebol (|MF₁ − MF₂| = 2a)' }, { value: 'parabola', label: 'Parabol (MF = d(M, Δ))' }] },
      { key: 'a', type: 'range', label: 'Tham số a (hoặc p)', min: 1.5, max: 4, step: 0.5, default: 3.5 },
      { key: 'b', type: 'range', label: 'Tham số b', min: 1, max: 3, step: 0.5, default: 2 },
      { key: 't', type: 'range', label: 'Vị trí điểm M', min: 0, max: 360, step: 10, default: 50, unit: '°' }
    ],
    render: function (ctx, w, h, st, H) {
      var P = H.plane2D(ctx, w, h, { xMin: -6, xMax: 6, yMin: -4.2, yMax: 4.2, equalAspect: true });
      var info = '';
      if (st.kind === 'ellipse') {
        var a = Math.max(st.a, st.b + 0.3), b = Math.min(st.b, a - 0.3);
        var c = Math.sqrt(a * a - b * b);
        var rad = (st.t * Math.PI) / 180;
        var mx = a * Math.cos(rad), my = b * Math.sin(rad);
        ctx.save();
        ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (var i = 0; i <= 180; i++) {
          var th = (i / 180) * Math.PI * 2;
          var px = P.toX(a * Math.cos(th)), py = P.toY(b * Math.sin(th));
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(P.toX(-c), P.toY(0)); ctx.lineTo(P.toX(mx), P.toY(my)); ctx.lineTo(P.toX(c), P.toY(0));
        ctx.stroke();
        ctx.restore();
        H.dot(ctx, P.toX(-c), P.toY(0), 5, '#DC2626');
        H.dot(ctx, P.toX(c), P.toY(0), 5, '#DC2626');
        H.dot(ctx, P.toX(mx), P.toY(my), 6, '#7C3AED');
        H.label(ctx, 'F₁', P.toX(-c), P.oy + 16, { align: 'center', color: '#B91C1C' });
        H.label(ctx, 'F₂', P.toX(c), P.oy + 16, { align: 'center', color: '#B91C1C' });
        var mf1 = Math.hypot(mx + c, my), mf2 = Math.hypot(mx - c, my);
        H.badge(ctx, 'MF₁ + MF₂ = ' + H.fmt(mf1, 2) + ' + ' + H.fmt(mf2, 2) + ' = 2a = ' + H.fmt(2 * a, 2), 34, 24, 'rgba(5,150,105,0.12)', '#047857');
        info = 'Elip: x²/' + H.fmt(a * a, 2) + ' + y²/' + H.fmt(b * b, 2) + ' = 1\nTiêu cự 2c = ' + H.fmt(2 * c, 2) + ', tâm sai e = c/a = ' + H.fmt(c / a, 3) + '\nKiểm chứng: MF₁ + MF₂ = ' + H.fmt(mf1 + mf2, 2) + ' = 2a';
      } else if (st.kind === 'hyperbola') {
        var ah = Math.min(st.a, 3), bh = st.b;
        var ch = Math.sqrt(ah * ah + bh * bh);
        // Asymptotes y = ±(b/a)x
        H.plotFn(ctx, P, function (x) { return (bh / ah) * x; }, { color: '#94A3B8', width: 1.4, dash: [5, 4] });
        H.plotFn(ctx, P, function (x) { return -(bh / ah) * x; }, { color: '#94A3B8', width: 1.4, dash: [5, 4] });
        // Two branches
        H.plotFn(ctx, P, function (x) { return x >= ah ? bh * Math.sqrt((x * x) / (ah * ah) - 1) : NaN; }, { color: '#2563EB', width: 2.5 });
        H.plotFn(ctx, P, function (x) { return x >= ah ? -bh * Math.sqrt((x * x) / (ah * ah) - 1) : NaN; }, { color: '#2563EB', width: 2.5 });
        H.plotFn(ctx, P, function (x) { return x <= -ah ? bh * Math.sqrt((x * x) / (ah * ah) - 1) : NaN; }, { color: '#2563EB', width: 2.5 });
        H.plotFn(ctx, P, function (x) { return x <= -ah ? -bh * Math.sqrt((x * x) / (ah * ah) - 1) : NaN; }, { color: '#2563EB', width: 2.5 });
        var u = ((st.t - 180) / 180) * 1.1;
        var hmx = ah * Math.cosh(u), hmy = bh * Math.sinh(u);
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(P.toX(-ch), P.oy); ctx.lineTo(P.toX(hmx), P.toY(hmy)); ctx.lineTo(P.toX(ch), P.oy); ctx.stroke();
        H.dot(ctx, P.toX(-ch), P.oy, 5, '#DC2626'); H.dot(ctx, P.toX(ch), P.oy, 5, '#DC2626');
        H.dot(ctx, P.toX(hmx), P.toY(hmy), 6, '#7C3AED');
        var d1 = Math.hypot(hmx + ch, hmy), d2 = Math.hypot(hmx - ch, hmy);
        H.badge(ctx, '|MF₁ − MF₂| = ' + H.fmt(Math.abs(d1 - d2), 2) + ' = 2a', 34, 24, 'rgba(5,150,105,0.12)', '#047857');
        info = 'Hypebol: x²/' + H.fmt(ah * ah, 2) + ' − y²/' + H.fmt(bh * bh, 2) + ' = 1\nTiêu điểm F(±' + H.fmt(ch, 2) + '; 0) | Kiểm chứng |MF₁ − MF₂| = ' + H.fmt(Math.abs(d1 - d2), 2);
      } else {
        var p = st.a * 0.8;
        // Directrix x = -p/2
        ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(P.toX(-p / 2), P.padT); ctx.lineTo(P.toX(-p / 2), P.padT + P.ih); ctx.stroke();
        ctx.restore();
        H.plotFn(ctx, P, function (x) { return x >= 0 ? Math.sqrt(2 * p * x) : NaN; }, { color: '#2563EB', width: 2.6 });
        H.plotFn(ctx, P, function (x) { return x >= 0 ? -Math.sqrt(2 * p * x) : NaN; }, { color: '#2563EB', width: 2.6 });
        var pyVal = ((st.t - 180) / 180) * 3.2;
        var pxVal = (pyVal * pyVal) / (2 * p);
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(P.toX(p / 2), P.oy); ctx.lineTo(P.toX(pxVal), P.toY(pyVal)); ctx.lineTo(P.toX(-p / 2), P.toY(pyVal)); ctx.stroke();
        H.dot(ctx, P.toX(p / 2), P.oy, 5, '#DC2626');
        H.dot(ctx, P.toX(pxVal), P.toY(pyVal), 6, '#7C3AED');
        var mf = Math.hypot(pxVal - p / 2, pyVal);
        H.badge(ctx, 'MF = d(M, Δ) = ' + H.fmt(mf, 2), 34, 24, 'rgba(5,150,105,0.12)', '#047857');
        info = 'Parabol: y² = ' + H.fmt(2 * p, 2) + 'x  |  Tiêu điểm F(' + H.fmt(p / 2, 2) + '; 0), đường chuẩn Δ: x = ' + H.fmt(-p / 2, 2) + '\nKiểm chứng: MF = ' + H.fmt(mf, 2) + ' = d(M, Δ)';
      }
      return { title: 'Tính chất tiêu điểm của đường Conic', table: info };
    }
  });

  // ==================== CHƯƠNG VIII (t-10-08): ĐẠI SỐ TỔ HỢP ====================

  reg({
    id: 'counting_tree',
    lessonId: 'l-23',
    topicId: 't-10-08',
    grade: '10',
    category: 'Chương VIII • Quy tắc đếm',
    icon: '🌳',
    title: 'Sơ Đồ Cây Quy Tắc Cộng & Quy Tắc Nhân',
    hint: 'Đổi giữa Quy tắc Nhân (liên tiếp các bước) và Quy tắc Cộng (phương án rời nhau) rồi chỉnh số lựa chọn.',
    controls: [
      { key: 'rule', type: 'select', label: 'Quy tắc', default: 'mul', options: [{ value: 'mul', label: 'Quy tắc Nhân (m × n)' }, { value: 'add', label: 'Quy tắc Cộng (m + n)' }] },
      { key: 'm', type: 'range', label: 'Số cách bước/nhóm 1 (m)', min: 2, max: 4, step: 1, default: 3 },
      { key: 'n', type: 'range', label: 'Số cách bước/nhóm 2 (n)', min: 2, max: 4, step: 1, default: 3 }
    ],
    render: function (ctx, w, h, st, H) {
      var m = st.m, n = st.n;
      var total = st.rule === 'mul' ? m * n : m + n;
      H.badge(ctx, (st.rule === 'mul' ? 'Quy tắc Nhân: ' + m + ' × ' + n : 'Quy tắc Cộng: ' + m + ' + ' + n) + ' = ' + total + ' cách', 18, 16, 'rgba(37,99,235,0.1)', '#1D4ED8');

      var root = [56, h / 2 + 8];
      if (st.rule === 'mul') {
        var x1 = w * 0.38, x2 = w * 0.78;
        var leafIdx = 0;
        for (var i = 0; i < m; i++) {
          var y1 = 64 + ((i + 0.5) / m) * (h - 90);
          ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(root[0], root[1]); ctx.lineTo(x1, y1); ctx.stroke();
          for (var j = 0; j < n; j++) {
            var y2 = 54 + ((leafIdx + 0.5) / (m * n)) * (h - 72);
            leafIdx++;
            ctx.strokeStyle = '#059669'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            H.dot(ctx, x2, y2, 4.5, '#059669');
            H.label(ctx, '(A' + (i + 1) + ', B' + (j + 1) + ')', x2 + 10, y2, { color: '#065F46', font: '600 11px Inter, sans-serif' });
          }
          H.dot(ctx, x1, y1, 5.5, '#2563EB');
          H.label(ctx, 'A' + (i + 1), x1 - 24, y1, { color: '#1D4ED8' });
        }
      } else {
        var xG = w * 0.36, xLeaf = w * 0.75;
        var yTop = h * 0.34, yBot = h * 0.72;
        ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(root[0], root[1]); ctx.lineTo(xG, yTop); ctx.stroke();
        ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(root[0], root[1]); ctx.lineTo(xG, yBot); ctx.stroke();

        for (var a = 0; a < m; a++) {
          var ya = 56 + ((a + 0.5) / m) * (h * 0.42);
          ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(xG, yTop); ctx.lineTo(xLeaf, ya); ctx.stroke();
          H.dot(ctx, xLeaf, ya, 4.5, '#2563EB');
          H.label(ctx, 'PA1-' + (a + 1), xLeaf + 10, ya, { color: '#1D4ED8' });
        }
        for (var b = 0; b < n; b++) {
          var yb = h * 0.54 + ((b + 0.5) / n) * (h * 0.4);
          ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(xG, yBot); ctx.lineTo(xLeaf, yb); ctx.stroke();
          H.dot(ctx, xLeaf, yb, 4.5, '#7C3AED');
          H.label(ctx, 'PA2-' + (b + 1), xLeaf + 10, yb, { color: '#6D28D9' });
        }
        H.dot(ctx, xG, yTop, 6, '#2563EB');
        H.dot(ctx, xG, yBot, 6, '#7C3AED');
        H.label(ctx, 'Phương án 1 (' + m + ')', xG - 10, yTop - 16, { align: 'center', color: '#1D4ED8' });
        H.label(ctx, 'Phương án 2 (' + n + ')', xG - 10, yBot + 18, { align: 'center', color: '#6D28D9' });
      }
      H.dot(ctx, root[0], root[1], 7, '#0F172A');
      H.label(ctx, 'Bắt đầu', root[0], root[1] + 20, { align: 'center' });

      return {
        title: st.rule === 'mul' ? 'Quy tắc Nhân (hoàn thành 2 bước liên tiếp)' : 'Quy tắc Cộng (chọn 1 trong 2 phương án rời nhau)',
        table: 'm = ' + m + ',  n = ' + n + ' ⇒ Tổng số kết quả = ' + total + ' cách.\n' +
          (st.rule === 'mul' ? 'Mỗi nhánh bước 1 rẽ tiếp n nhánh bước 2 ⇒ ' + m + ' × ' + n + ' = ' + total : 'Hai phương án không trùng lặp ⇒ ' + m + ' + ' + n + ' = ' + total)
      };
    }
  });

  reg({
    id: 'perm_comb_viz',
    lessonId: 'l-24',
    topicId: 't-10-08',
    grade: '10',
    category: 'Chương VIII • Hoán vị – Chỉnh hợp – Tổ hợp',
    icon: '🔢',
    title: 'So Sánh Trực Quan P_n, A_n^k và C_n^k',
    hint: 'Chỉnh n và k để so sánh tốc độ tăng của Hoán vị, Chỉnh hợp (có thứ tự) và Tổ hợp (không thứ tự).',
    controls: [
      { key: 'n', type: 'range', label: 'Số phần tử n', min: 3, max: 7, step: 1, default: 5 },
      { key: 'k', type: 'range', label: 'Số phần tử chọn k', min: 1, max: 6, step: 1, default: 3 }
    ],
    render: function (ctx, w, h, st, H) {
      var n = st.n, k = Math.min(st.k, n);
      var pn = H.fact(n), ank = H.perm(n, k), cnk = H.comb(n, k);

      H.badge(ctx, 'n = ' + n + ', k = ' + k + '  |  A_n^k = k! · C_n^k', 18, 16, 'rgba(37,99,235,0.1)', '#1D4ED8');

      // Top visual: n colored balls, k selected slots
      var colors = ['#2563EB', '#7C3AED', '#059669', '#D97706', '#DC2626', '#0891B2', '#4F46E5'];
      var letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
      var startX = 44;
      for (var i = 0; i < n; i++) {
        var bx = startX + i * 42;
        ctx.fillStyle = colors[i];
        ctx.beginPath(); ctx.arc(bx, 74, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '700 12px Inter, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(letters[i], bx, 74);
      }
      ctx.fillStyle = '#475569'; ctx.font = '600 11.5px Inter, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('Tập ' + n + ' phần tử khác nhau → chọn ' + k + ' phần tử', startX + n * 42 + 6, 74);

      // Bar chart comparing log-scaled heights with exact labels
      var items = [
        { name: 'Tổ hợp C(' + n + ',' + k + ')', sub: 'Không thứ tự', val: cnk, col: '#059669' },
        { name: 'Chỉnh hợp A(' + n + ',' + k + ')', sub: 'Có thứ tự', val: ank, col: '#2563EB' },
        { name: 'Hoán vị P(' + n + ')', sub: 'Sắp xếp đủ ' + n, val: pn, col: '#7C3AED' }
      ];
      var maxLog = Math.log10(Math.max(10, pn));
      var baseY = h - 54, maxBarH = 148, barW = Math.min(115, (w - 90) / 3 - 20);
      items.forEach(function (it, idx) {
        var cx = 65 + idx * ((w - 130) / 2);
        var bh = Math.max(22, (Math.log10(Math.max(1, it.val)) / maxLog) * maxBarH);
        H.roundRect(ctx, cx - barW / 2, baseY - bh, barW, bh, 8);
        ctx.fillStyle = it.col;
        ctx.fill();
        ctx.fillStyle = '#0F172A'; ctx.font = '700 14px Inter, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(it.val), cx, baseY - bh - 12);
        ctx.font = '600 11.5px Inter, sans-serif';
        ctx.fillText(it.name, cx, baseY + 18);
        ctx.fillStyle = '#64748B'; ctx.font = '10.5px Inter, sans-serif';
        ctx.fillText(it.sub, cx, baseY + 34);
      });

      return {
        title: 'Công thức Hoán vị – Chỉnh hợp – Tổ hợp',
        table: 'Hoán vị P_' + n + ' = ' + n + '! = ' + pn + '\n' +
          'Chỉnh hợp A_' + n + '^' + k + ' = ' + n + '! / (' + n + '−' + k + ')! = ' + ank + '  (quan tâm thứ tự)\n' +
          'Tổ hợp C_' + n + '^' + k + ' = A_' + n + '^' + k + ' / ' + k + '! = ' + cnk + '  (không quan tâm thứ tự)'
      };
    }
  });

  reg({
    id: 'pascal_newton',
    lessonId: 'l-25',
    topicId: 't-10-08',
    grade: '10',
    category: 'Chương VIII • Nhị thức Newton',
    icon: '🔺',
    title: 'Tam Giác Pascal & Khai Triển Nhị Thức (a + b)ⁿ',
    hint: 'Kéo bậc n và chỉ số hạng tử k để chiếu sáng hệ số C_n^k và quy tắc cộng Pascal C_{n-1}^{k-1} + C_{n-1}^k.',
    controls: [
      { key: 'n', type: 'range', label: 'Số mũ n', min: 1, max: 6, step: 1, default: 5 },
      { key: 'k', type: 'range', label: 'Hạng tử thứ k', min: 0, max: 6, step: 1, default: 2 }
    ],
    render: function (ctx, w, h, st, H) {
      var n = st.n, k = Math.min(st.k, n);
      var rows = 7;
      var cellW = 46, rowH = 38, startY = 48;

      for (var r = 0; r < rows; r++) {
        var rowW = (r + 1) * cellW;
        var sx = (w - rowW) / 2;
        var isRowN = r === n;
        for (var c = 0; c <= r; c++) {
          var val = H.comb(r, c);
          var cx = sx + c * cellW + cellW / 2;
          var cy = startY + r * rowH;
          var isTarget = r === n && c === k;
          var isParent = r === n - 1 && (c === k - 1 || c === k);

          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, 15, 0, Math.PI * 2);
          ctx.fillStyle = isTarget ? '#2563EB' : (isParent ? '#FEF3C7' : (isRowN ? '#EFF6FF' : '#F8FAFC'));
          ctx.fill();
          ctx.strokeStyle = isTarget ? '#1D4ED8' : (isParent ? '#D97706' : (isRowN ? '#93C5FD' : '#E2E8F0'));
          ctx.lineWidth = isTarget || isParent ? 2.2 : 1;
          ctx.stroke();

          ctx.fillStyle = isTarget ? '#FFFFFF' : (isParent ? '#92400E' : '#0F172A');
          ctx.font = (isTarget || isRowN ? '700 ' : '500 ') + '12px Inter, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(String(val), cx, cy);
          ctx.restore();
        }
        ctx.fillStyle = isRowN ? '#1D4ED8' : '#94A3B8';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('n=' + r, 16, startY + r * rowH + 4);
      }

      var terms = [];
      for (var j = 0; j <= n; j++) {
        var coef = H.comb(n, j);
        var pa = n - j, pb = j;
        var part = (coef > 1 ? String(coef) : '') + (pa > 0 ? 'a' + (pa > 1 ? '^' + pa : '') : '') + (pb > 0 ? 'b' + (pb > 1 ? '^' + pb : '') : '');
        terms.push(part || '1');
      }
      var targetVal = H.comb(n, k);
      H.badge(ctx, 'C(' + n + ',' + k + ') = ' + targetVal + '  |  Tổng hệ số = 2^' + n + ' = ' + Math.pow(2, n), 16, 10, 'rgba(37,99,235,0.1)', '#1D4ED8');

      return {
        title: 'Khai triển (a + b)^' + n + ' theo Tam giác Pascal',
        table: '(a + b)^' + n + ' = ' + terms.join(' + ') + '\n' +
          'Số hạng thứ ' + (k + 1) + ' (k = ' + k + '): C_' + n + '^' + k + '·a^' + (n - k) + '·b^' + k + ' = ' + targetVal + '·a^' + (n - k) + '·b^' + k
      };
    }
  });

  // ==================== CHƯƠNG IX (t-10-09): XÁC SUẤT CỔ ĐIỂN ====================

  reg({
    id: 'sample_space_grid',
    lessonId: 'l-26',
    topicId: 't-10-09',
    grade: '10',
    category: 'Chương IX • Không gian mẫu Ω',
    icon: '🎲',
    title: 'Lưới Không Gian Mẫu Ω (Gieo 2 Con Xúc Xắc — 36 Kết Quả)',
    hint: 'Chọn biến cố A và ngưỡng s để tô sáng tất cả các ô thuận lợi n(A) trên lưới 6×6.',
    controls: [
      {
        key: 'event', type: 'select', label: 'Biến cố A', default: 'sumEq',
        options: [
          { value: 'sumEq', label: 'Tổng 2 mặt bằng s' },
          { value: 'sumGe', label: 'Tổng 2 mặt ≥ s' },
          { value: 'bothEven', label: 'Cả 2 mặt đều chẵn' },
          { value: 'same', label: 'Hai mặt giống nhau (kép)' },
          { value: 'hasSix', label: 'Có ít nhất một mặt 6' }
        ]
      },
      { key: 's', type: 'range', label: 'Ngưỡng tổng s', min: 2, max: 12, step: 1, default: 7 }
    ],
    render: function (ctx, w, h, st, H) {
      var cell = Math.min(38, Math.floor((h - 86) / 6));
      var gridW = cell * 6;
      var ox = (w - gridW) / 2, oy = 56;
      var fav = 0;

      for (var i = 1; i <= 6; i++) {
        ctx.fillStyle = '#475569'; ctx.font = '700 11.5px Inter, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(i), ox + (i - 0.5) * cell, oy - 10);
        ctx.fillText(String(i), ox - 14, oy + (i - 0.5) * cell + 4);
        for (var j = 1; j <= 6; j++) {
          var hit = false;
          if (st.event === 'sumEq') hit = (i + j) === st.s;
          else if (st.event === 'sumGe') hit = (i + j) >= st.s;
          else if (st.event === 'bothEven') hit = (i % 2 === 0 && j % 2 === 0);
          else if (st.event === 'same') hit = i === j;
          else if (st.event === 'hasSix') hit = (i === 6 || j === 6);
          if (hit) fav++;

          var rx = ox + (j - 1) * cell, ry = oy + (i - 1) * cell;
          H.roundRect(ctx, rx + 2, ry + 2, cell - 4, cell - 4, 5);
          ctx.fillStyle = hit ? '#2563EB' : '#F8FAFC';
          ctx.fill();
          ctx.strokeStyle = hit ? '#1D4ED8' : '#CBD5E1';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.fillStyle = hit ? '#FFFFFF' : '#475569';
          ctx.font = (hit ? '700 ' : '500 ') + '10.5px Inter, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(i + ',' + j, rx + cell / 2, ry + cell / 2);
        }
      }

      var prob = fav / 36;
      H.badge(ctx, 'n(A) = ' + fav + ' / 36  ⇒  P(A) = ' + H.fmt(prob, 4) + ' (' + H.fmt(prob * 100, 1) + '%)', 18, 14, 'rgba(37,99,235,0.1)', '#1D4ED8');
      return {
        title: 'Xác suất cổ điển P(A) = n(A) / n(Ω)',
        table: 'Không gian mẫu n(Ω) = 6 × 6 = 36\n' +
          'Số kết quả thuận lợi n(A) = ' + fav + '  ⇒  P(A) = ' + fav + '/36 ≈ ' + H.fmt(prob, 4) + '\n' +
          'Biến cố đối P(Ā) = 1 − P(A) = ' + (36 - fav) + '/36 ≈ ' + H.fmt(1 - prob, 4)
      };
    }
  });

  reg({
    id: 'monte_carlo_sim',
    lessonId: 'l-27',
    topicId: 't-10-09',
    grade: '10',
    category: 'Chương IX • Thực hành Xác suất',
    icon: '📊',
    title: 'Mô Phỏng Thực Nghiệm Monte Carlo (Tần Suất → Xác Suất)',
    hint: 'Tăng số phép thử N để quan sát tần suất thực nghiệm hội tụ sát đường xác suất lý thuyết!',
    controls: [
      { key: 'exp', type: 'select', label: 'Bài toán mô phỏng', default: 'coin', options: [{ value: 'coin', label: 'Tung đồng xu (Mặt Ngửa, P = 0.5)' }, { value: 'dice6', label: 'Tung xúc xắc (Mặt 6, P = 1/6)' }, { value: 'urn', label: 'Rút bi hộp (3 Đỏ / 7 Xanh, P = 0.3)' }] },
      { key: 'trials', type: 'range', label: 'Số lần thử N', min: 20, max: 1000, step: 20, default: 300 },
      { key: 'seed', type: 'button', label: '🎲 Chạy lại mô phỏng', default: 1 }
    ],
    render: function (ctx, w, h, st, H) {
      var pTheory = st.exp === 'coin' ? 0.5 : (st.exp === 'dice6' ? 1 / 6 : 0.3);
      var rng = H.seededRand(st.seed * 97 + (st.exp === 'coin' ? 11 : st.exp === 'dice6' ? 37 : 71));
      var N = st.trials;
      var hits = 0;
      var pts = [];
      for (var i = 1; i <= N; i++) {
        if (rng() < pTheory) hits++;
        pts.push([i, hits / i]);
      }
      var finalFreq = hits / N;

      var P = H.plane2D(ctx, w, h, { xMin: 0, xMax: N, yMin: 0, yMax: 1, gridStepX: Math.max(20, Math.round(N / 5)), gridStepY: 0.2, xLabel: 'N', yLabel: 'f(N)' });

      // Theory line
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(P.toX(0), P.toY(pTheory)); ctx.lineTo(P.toX(N), P.toY(pTheory)); ctx.stroke();
      ctx.restore();
      H.label(ctx, 'Lý thuyết P = ' + H.fmt(pTheory, 3), P.toX(N) - 125, P.toY(pTheory) - 12, { color: '#B91C1C' });

      // Frequency curve
      ctx.save();
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      pts.forEach(function (pt, idx) {
        var px = P.toX(pt[0]), py = P.toY(pt[1]);
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();

      H.dot(ctx, P.toX(N), P.toY(finalFreq), 5.5, '#059669');
      H.badge(ctx, 'Sau N=' + N + ' lần: Tần suất = ' + H.fmt(finalFreq, 4) + ' (sai lệch ' + H.fmt(Math.abs(finalFreq - pTheory), 4) + ')', 34, 24, 'rgba(5,150,105,0.12)', '#047857');

      return {
        title: 'Luật số lớn — Hội tụ tần suất thực nghiệm',
        table: 'Xác suất lý thuyết P(A) = ' + H.fmt(pTheory, 4) + '\n' +
          'Kết quả thực nghiệm: ' + hits + ' / ' + N + ' lần xảy ra ⇒ f_N = ' + H.fmt(finalFreq, 4) + '\n' +
          'Độ lệch |f_N − P(A)| = ' + H.fmt(Math.abs(finalFreq - pTheory), 4)
      };
    }
  });
})(window);
