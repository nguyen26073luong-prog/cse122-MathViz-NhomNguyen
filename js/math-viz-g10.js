(function (global) {
  "use strict";

  const Lab = global.MathVizLab;
  if (!Lab) return;

  const tools = [
    ["l-01", "Chương 1 • Mệnh đề & Tập hợp", "Mạch logic & Bảng chân trị", "2d", (ctx, w, h, s, H) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      const p = (s.a ?? 1) > 0 ? 1 : 0;
      const q = (s.b ?? 0) > 0 ? 1 : 0;
      const imp = !p || q ? 1 : 0;
      H.label(ctx, `P = ${p ? "Đúng (1)" : "Sai (0)"}   |   Q = ${q ? "Đúng (1)" : "Sai (0)"}`, 24, 52, "#0f172a", "600 14px Inter, sans-serif");
      H.label(ctx, `P ∧ Q = ${p && q}   |   P ∨ Q = ${p || q}   |   P ⇒ Q = ${imp}`, 24, 88, "#2563eb", "700 15px Inter, sans-serif");
      const rows = [["P", "Q", "P⇒Q"], ["1", "1", "1"], ["1", "0", "0"], ["0", "1", "1"], ["0", "0", "1"]];
      rows.forEach((r, idx) => {
        const y = 135 + idx * 36;
        ctx.fillStyle = idx === 0 ? "#eff6ff" : "#f8fafc";
        ctx.fillRect(24, y - 22, 320, 30);
        ctx.strokeStyle = "#cbd5e1";
        ctx.strokeRect(24, y - 22, 320, 30);
        H.label(ctx, `${r[0]}          ${r[1]}          ${r[2]}`, 44, y - 2, idx === 0 ? "#1d4ed8" : "#0f172a");
      });
      H.badge(ctx, "Bảng chân trị mệnh đề P ⇒ Q", 10, 10);
    }],
    ["l-02", "Chương 1 • Mệnh đề & Tập hợp", "Biểu đồ Venn & Trục số khoảng", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      const r = Math.max(0.8, Math.abs(s.a ?? 1.8));
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(axes.toX(-1), axes.originY - 25, r * 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#16a34a";
      ctx.beginPath();
      ctx.arc(axes.toX(1), axes.originY - 25, r * 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(axes.toX(-2), axes.originY);
      ctx.lineTo(axes.toX(3), axes.originY);
      ctx.stroke();
      H.dot(ctx, axes, -2, 0, "[-2", "#ef4444");
      H.openDot(ctx, axes, 3, 0, "3)", "#ef4444");
      H.badge(ctx, "Venn A ∩ B & Đoạn [-2; 3)");
    }],
    ["l-03", "Chương 2 • Bất phương trình bậc nhất 2 ẩn", "Miền nghiệm BPT ax + by ≤ c", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      const a = Number(s.a ?? 1);
      const b = Number(s.b ?? 2);
      ctx.fillStyle = "rgba(37, 99, 235, 0.14)";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, axes.toY(a * -10 + b));
      ctx.lineTo(w, axes.toY(a * 10 + b));
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      H.plotFn(ctx, w, h, axes, (x) => a * x + b, "#2563eb");
      H.badge(ctx, `Miền nghiệm y ≤ ${a}x + ${b}`);
    }],
    ["l-04", "Chương 2 • Bất phương trình bậc nhất 2 ẩn", "Đa giác nghiệm tối ưu F(x, y)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 25);
      const pts = [[0, 0], [3, 0], [2, 2.5], [0, 3]];
      ctx.fillStyle = "rgba(22, 163, 74, 0.16)";
      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(axes.toX(x), axes.toY(y)) : ctx.lineTo(axes.toX(x), axes.toY(y))));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      H.dot(ctx, axes, 2, 2.5, "M(2; 2.5) max F", "#ef4444");
      H.badge(ctx, "Tối ưu F(x,y) trên đa giác nghiệm");
    }],
    ["l-05", "Chương 3 • Hệ thức lượng trong tam giác", "Nửa đường tròn lượng giác 0°–180°", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 85, 50);
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(axes.originX, axes.originY, axes.scale, Math.PI, 0);
      ctx.stroke();
      const deg = Math.min(180, Math.max(0, Number(s.angle ?? 60)));
      const rad = (deg * Math.PI) / 180;
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(Math.cos(rad)), axes.toY(Math.sin(rad)), "#ef4444");
      H.badge(ctx, `α=${deg}° | sin=${Math.sin(rad).toFixed(2)} | cos=${Math.cos(rad).toFixed(2)}`);
    }],
    ["l-06", "Chương 3 • Hệ thức lượng trong tam giác", "Giải tam giác & Đường tròn ngoại tiếp R", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 42, 0);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(axes.originX, axes.originY, 2.2 * axes.scale, 0, Math.PI * 2);
      ctx.stroke();
      const A = [0, 2.2];
      const B = [-1.9, -1.1];
      const C = [1.9, -1.1];
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(axes.toX(A[0]), axes.toY(A[1]));
      ctx.lineTo(axes.toX(B[0]), axes.toY(B[1]));
      ctx.lineTo(axes.toX(C[0]), axes.toY(C[1]));
      ctx.closePath();
      ctx.stroke();
      H.dot(ctx, axes, 0, 0, "O (R)", "#ef4444");
      H.badge(ctx, "a/sinA = b/sinB = c/sinC = 2R");
    }],
    ["l-07", "Chương 4 • Vectơ Oxy", "Khái niệm & Độ dài vectơ", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      const x = Number(s.a ?? 2);
      const y = Number(s.b ?? 2);
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(x), axes.toY(y), "#2563eb", 2.5);
      H.badge(ctx, `|u| = √(${x}²+${y}²) = ${Math.hypot(x, y).toFixed(2)}`);
    }],
    ["l-08", "Chương 4 • Vectơ Oxy", "Tổng hai vectơ (Hình bình hành)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(2), axes.toY(1), "#2563eb");
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(1), axes.toY(2), "#16a34a");
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(3), axes.toY(3), "#ef4444");
      H.badge(ctx, "u(2;1) + v(1;2) = (3;3)");
    }],
    ["l-09", "Chương 4 • Vectơ Oxy", "Hiệu hai vectơ u - v", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(2), axes.toY(2), "#2563eb");
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(3), axes.toY(0.5), "#16a34a");
      H.arrow(ctx, axes.toX(3), axes.toY(0.5), axes.toX(2), axes.toY(2), "#ef4444");
      H.badge(ctx, "OB - OA = AB");
    }],
    ["l-10", "Chương 4 • Vectơ Oxy", "Tích một số với vectơ k·u", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      const k = Number(s.a ?? 2);
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(1), axes.toY(1), "#2563eb");
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(k), axes.toY(k), "#ef4444");
      H.badge(ctx, `k·u với k = ${k}`);
    }],
    ["l-11", "Chương 4 • Vectơ Oxy", "Tích vô hướng u·v & Góc", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(3), axes.toY(0), "#2563eb");
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(1.5), axes.toY(2), "#16a34a");
      H.badge(ctx, "u·v = |u|·|v|·cos(u, v)");
    }],
    ["l-12", "Chương 5 • Thống kê không ghép nhóm", "Số gần đúng & Sai số", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 42, 0);
      H.dot(ctx, axes, 0, 0, "ā", "#2563eb");
      H.dot(ctx, axes, -1.2, 0, "ā - d", "#ef4444");
      H.dot(ctx, axes, 1.2, 0, "ā + d", "#ef4444");
      H.badge(ctx, "Sai số tuyệt đối Δ ≤ d");
    }],
    ["l-13", "Chương 5 • Thống kê không ghép nhóm", "Số trung bình (Mean) & Trung vị (Median)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 40);
      [1.2, 2.0, 2.8, 1.9, 1.3].forEach((v, i) => {
        ctx.fillStyle = i === 2 ? "#ef4444" : "#3b82f6";
        ctx.fillRect(axes.toX(i - 2.5), axes.toY(v), 28, v * axes.scale);
      });
      H.badge(ctx, "Mean = 1.84 | Median = 2.0");
    }],
    ["l-14", "Chương 5 • Thống kê không ghép nhóm", "Biểu đồ hộp Box Plot & Ngoại lệ", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2;
      ctx.strokeRect(axes.toX(-1.5), axes.toY(0.7), 3 * axes.scale, 1.4 * axes.scale);
      ctx.beginPath();
      ctx.moveTo(axes.toX(-3), axes.originY);
      ctx.lineTo(axes.toX(-1.5), axes.originY);
      ctx.moveTo(axes.toX(1.5), axes.originY);
      ctx.lineTo(axes.toX(2.8), axes.originY);
      ctx.stroke();
      H.dot(ctx, axes, 4.2, 0, "Outlier", "#ef4444");
      H.badge(ctx, "Box Plot: Q₁, Q₂, Q₃ & Điểm ngoại lệ");
    }],
    ["l-15", "Chương 6 • Hàm số & Đồ thị bậc 2", "Hàm số & Tập xác định", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      const a = Number(s.a ?? 0);
      H.plotFn(ctx, w, h, axes, (x) => (x >= a ? Math.sqrt(x - a) : NaN), "#2563eb");
      H.dot(ctx, axes, a, 0, `D=[${a};+∞)`, "#ef4444");
      H.badge(ctx, `y = √(x - ${a})`);
    }],
    ["l-16", "Chương 6 • Hàm số & Đồ thị bậc 2", "Parabol y = ax² + bx + c", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 15);
      const a = Number(s.a ?? 1);
      const b = Number(s.b ?? 0);
      const c = Number(s.c ?? -2);
      H.plotFn(ctx, w, h, axes, (x) => a * x * x + b * x + c, "#2563eb");
      if (Math.abs(a) > 1e-6) {
        const vx = -b / (2 * a);
        const vy = a * vx * vx + b * vx + c;
        H.dot(ctx, axes, vx, vy, `I(${global.MathViz.formatNum(vx)}; ${global.MathViz.formatNum(vy)})`, "#ef4444");
      }
      H.badge(ctx, `y = ${a}x² + ${b}x + ${c}`);
    }],
    ["l-17", "Chương 6 • Hàm số & Đồ thị bậc 2", "Dấu tam thức bậc hai", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 15);
      H.plotFn(ctx, w, h, axes, (x) => (s.a || 1) * (x * x - 4), "#2563eb");
      H.dot(ctx, axes, -2, 0, "x₁=-2", "#ef4444");
      H.dot(ctx, axes, 2, 0, "x₂=2", "#ef4444");
      H.badge(ctx, "Quy tắc: Trong trái ngoài cùng");
    }],
    ["l-18", "Chương 6 • Hàm số & Đồ thị bậc 2", "Phương trình căn & Nghiệm ngoại lai", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 10);
      H.plotFn(ctx, w, h, axes, (x) => (x >= -1 ? Math.sqrt(x + 1) : NaN), "#2563eb");
      H.plotFn(ctx, w, h, axes, (x) => x - 1, "#16a34a");
      H.dot(ctx, axes, 3, 2, "x=3 (Nhận)", "#16a34a");
      H.openDot(ctx, axes, 0, -1, "x=0 (Loại)", "#ef4444");
      H.badge(ctx, "√(x+1) = x - 1 (ĐK: x ≥ 1)");
    }],
    ["l-19", "Chương 7 • Tọa độ Oxy & Ba đường Conic", "Phương trình đường thẳng Oxy", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.plotFn(ctx, w, h, axes, (x) => (s.a || 1) * x + (s.b || 1), "#2563eb");
      H.badge(ctx, "Δ: ax + by + c = 0");
    }],
    ["l-20", "Chương 7 • Tọa độ Oxy & Ba đường Conic", "Phương trình đường tròn", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      const r = Math.max(0.8, Math.abs(s.a ?? 2));
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(axes.originX, axes.originY, r * axes.scale, 0, Math.PI * 2);
      ctx.stroke();
      H.dot(ctx, axes, 0, 0, `R=${r}`, "#ef4444");
      H.badge(ctx, `x² + y² = ${r * r}`);
    }],
    ["l-21", "Chương 7 • Tọa độ Oxy & Ba đường Conic", "Elip (x²/a² + y²/b² = 1)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(axes.originX, axes.originY, 3 * axes.scale, 1.8 * axes.scale, 0, 0, Math.PI * 2);
      ctx.stroke();
      H.dot(ctx, axes, -2.4, 0, "F₁", "#ef4444");
      H.dot(ctx, axes, 2.4, 0, "F₂", "#ef4444");
      H.badge(ctx, "Elip: MF₁ + MF₂ = 2a");
    }],
    ["l-22", "Chương 7 • Tọa độ Oxy & Ba đường Conic", "Hypebol & Parabol chính tắc", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.plotFn(ctx, w, h, axes, (x) => (Math.abs(x) >= 1.2 ? Math.sqrt(x * x - 1.44) : NaN), "#2563eb");
      H.plotFn(ctx, w, h, axes, (x) => (Math.abs(x) >= 1.2 ? -Math.sqrt(x * x - 1.44) : NaN), "#2563eb");
      H.badge(ctx, "Hypebol: |MF₁ - MF₂| = 2a");
    }],
    ["l-23", "Chương 8 • Đại số tổ hợp", "Sơ đồ cây đếm & Quy tắc nhân", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.arrow(ctx, axes.toX(-3), axes.toY(0), axes.toX(-0.5), axes.toY(1.5), "#2563eb");
      H.arrow(ctx, axes.toX(-3), axes.toY(0), axes.toX(-0.5), axes.toY(-1.5), "#16a34a");
      H.arrow(ctx, axes.toX(-0.5), axes.toY(1.5), axes.toX(2.5), axes.toY(2.2), "#ef4444");
      H.arrow(ctx, axes.toX(-0.5), axes.toY(1.5), axes.toX(2.5), axes.toY(0.8), "#ef4444");
      H.badge(ctx, "Quy tắc cộng & Quy tắc nhân");
    }],
    ["l-24", "Chương 8 • Đại số tổ hợp", "Hoán vị Pₙ, Chỉnh hợp Aₙᵏ, Tổ hợp Cₙᵏ", "2d", (ctx, w, h, s, H) => {
      H.plane2D(ctx, w, h, 38, 0);
      const n = Math.min(8, Math.max(3, Math.round(Math.abs(s.a ?? 5))));
      const k = 2;
      H.badge(ctx, `n=${n}, k=${k} ⇒ P=${H.fact(n)} | A=${H.perm(n, k)} | C=${H.comb(n, k)}`);
    }],
    ["l-25", "Chương 8 • Đại số tổ hợp", "Tam giác Pascal & Nhị thức Newton", "2d", (ctx, w, h, s, H) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n <= 5; n++) {
        const line = Array.from({ length: n + 1 }, (_, k) => H.comb(n, k)).join("   ");
        H.label(ctx, line, w / 2 - line.length * 3.5, 65 + n * 38, "#1d4ed8", "700 15px Inter, sans-serif");
      }
      H.badge(ctx, "Tam giác Pascal (a + b)ⁿ");
    }],
    ["l-26", "Chương 9 • Xác suất cổ điển", "Lưới 6×6 tung 2 con xúc xắc", "2d", (ctx, w, h, s, H) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      const size = 38;
      const startX = (w - 6 * size) / 2;
      const startY = 62;
      for (let r = 1; r <= 6; r++) {
        for (let c = 1; c <= 6; c++) {
          const hit = r + c === 7;
          ctx.fillStyle = hit ? "#dbeafe" : "#f8fafc";
          ctx.fillRect(startX + (c - 1) * size, startY + (r - 1) * size, size - 2, size - 2);
          ctx.strokeStyle = hit ? "#2563eb" : "#cbd5e1";
          ctx.strokeRect(startX + (c - 1) * size, startY + (r - 1) * size, size - 2, size - 2);
          H.label(ctx, `${r + c}`, startX + (c - 1) * size + 12, startY + (r - 1) * size + 23, hit ? "#1d4ed8" : "#475569");
        }
      }
      H.badge(ctx, "Không gian mẫu 36 ô: P(Tổng = 7) = 6/36");
    }],
    ["l-27", "Chương 9 • Xác suất cổ điển", "Mô phỏng Monte Carlo ước lượng π", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 95, 0);
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2;
      ctx.strokeRect(axes.toX(-1), axes.toY(1), 2 * axes.scale, 2 * axes.scale);
      ctx.beginPath();
      ctx.arc(axes.originX, axes.originY, axes.scale, 0, Math.PI * 2);
      ctx.stroke();
      const rand = H.seededRand(123);
      let inside = 0;
      const total = 120;
      for (let i = 0; i < total; i++) {
        const x = rand() * 2 - 1;
        const y = rand() * 2 - 1;
        const ok = x * x + y * y <= 1;
        if (ok) inside += 1;
        H.dot(ctx, axes, x, y, "", ok ? "#16a34a" : "#ef4444");
      }
      H.badge(ctx, `Monte Carlo (${total} điểm): π ≈ ${((4 * inside) / total).toFixed(2)}`);
    }],
  ];

  tools.forEach(([id, chapter, title, mode, render]) => {
    Lab.register(id, { id, grade: "G10", chapter, title, mode, defaultState: { a: 1, b: 0, c: -2, d: 0, angle: 45 }, render });
  });
})(window);
