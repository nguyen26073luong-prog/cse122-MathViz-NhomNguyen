(function (global) {
  "use strict";

  const Lab = global.MathVizLab;
  if (!Lab) return;

  const tools = [
    ["l-28", "Chương 1 • Lượng giác", "Đường tròn lượng giác & Góc α", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 80, 0);
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(axes.originX, axes.originY, axes.scale, 0, Math.PI * 2);
      ctx.stroke();
      const rad = ((s.angle ?? 45) * Math.PI) / 180;
      H.arrow(ctx, axes.originX, axes.originY, axes.toX(Math.cos(rad)), axes.toY(Math.sin(rad)), "#ef4444");
      H.badge(ctx, `sin²α + cos²α = 1 (α = ${s.angle ?? 45}°)`);
    }],
    ["l-29", "Chương 1 • Lượng giác", "Đồ thị y = a·sin(bx)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      const a = Number(s.a ?? 1);
      const b = Number(s.b ?? 1) || 1;
      H.plotFn(ctx, w, h, axes, (x) => a * Math.sin(b * x), "#2563eb");
      H.badge(ctx, `y = ${a}·sin(${b}x)`);
    }],
    ["l-30", "Chương 1 • Lượng giác", "Đồ thị y = a·cos(bx)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      const a = Number(s.a ?? 1);
      const b = Number(s.b ?? 1) || 1;
      H.plotFn(ctx, w, h, axes, (x) => a * Math.cos(b * x), "#16a34a");
      H.badge(ctx, `y = ${a}·cos(${b}x)`);
    }],
    ["l-31", "Chương 1 • Lượng giác", "Phương trình lượng giác sin(x) = m", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.plotFn(ctx, w, h, axes, (x) => Math.sin(x), "#2563eb");
      H.plotFn(ctx, w, h, axes, () => 0.5, "#ef4444");
      H.badge(ctx, "Nghiệm giao điểm sin(x) = m");
    }],
    ["l-32", "Chương 2 • Dãy số, CSC, CSN", "Dãy số tăng, giảm & bị chặn", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 25);
      for (let n = 1; n <= 7; n++) H.dot(ctx, axes, n - 4, 2 / n, `u${n}`, "#2563eb");
      H.badge(ctx, "Dãy uₙ = 2/n giảm và bị chặn");
    }],
    ["l-33", "Chương 2 • Dãy số, CSC, CSN", "Cấp số cộng uₙ = u₁ + (n-1)d", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 20);
      const d = Number(s.a ?? 0.6);
      for (let n = 1; n <= 6; n++) H.dot(ctx, axes, n - 3.5, (n - 1) * d - 1, `u${n}`, "#2563eb");
      H.badge(ctx, `Cấp số cộng công sai d = ${d}`);
    }],
    ["l-34", "Chương 2 • Dãy số, CSC, CSN", "Cấp số nhân uₙ = u₁·qⁿ⁻¹", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 25);
      for (let n = 0; n < 5; n++) H.dot(ctx, axes, n - 2, 0.3 * Math.pow(1.6, n), `u${n + 1}`, "#16a34a");
      H.badge(ctx, "Cấp số nhân công bội q = 1.6");
    }],
    ["l-35", "Chương 3 • Thống kê ghép nhóm", "Biểu đồ tần số Histogram", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 30);
      [1.0, 2.2, 3.4, 1.8].forEach((v, i) => {
        ctx.fillStyle = "#2563eb";
        ctx.fillRect(axes.toX(i - 2), axes.toY(v), 32, v * axes.scale);
      });
      H.badge(ctx, "Histogram mẫu số liệu ghép nhóm");
    }],
    ["l-36", "Chương 3 • Thống kê ghép nhóm", "Đường tích lũy Ogive & Tứ phân vị", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 35);
      H.plotFn(ctx, w, h, axes, (x) => 3 / (1 + Math.exp(-x)), "#16a34a");
      H.dot(ctx, axes, 0, 1.5, "Me (50%)", "#ef4444");
      H.badge(ctx, "Đường Ogive tần số tích lũy");
    }],
    ["l-37", "Chương 4 • Quan hệ song song 3D", "Điểm, Đường thẳng & Mặt phẳng 3D", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.drawAxes3D(ctx, w, h, yaw);
      H.poly3D(ctx, [[-1.4, -1, 0], [1.4, -1, 0], [1.4, 1, 0], [-1.4, 1, 0]], w, h, yaw);
      H.point3D(ctx, [0, 0, 1.8], "S", w, h, yaw);
      H.badge(ctx, "Hình chóp S.ABCD");
    }],
    ["l-38", "Chương 4 • Quan hệ song song 3D", "Hai đường thẳng song song & chéo nhau", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.drawAxes3D(ctx, w, h, yaw);
      H.line3D(ctx, [-1.4, -1, 0], [1.4, -1, 0], w, h, yaw, "#2563eb");
      H.line3D(ctx, [-1.4, 1, 1.2], [1.4, 1, 1.2], w, h, yaw, "#ef4444");
      H.badge(ctx, "Song song & chéo nhau trong 3D");
    }],
    ["l-39", "Chương 4 • Quan hệ song song 3D", "Đường thẳng song song mặt phẳng", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.poly3D(ctx, [[-1.5, -1.2, 0], [1.5, -1.2, 0], [1.5, 1.2, 0], [-1.5, 1.2, 0]], w, h, yaw);
      H.line3D(ctx, [-1, 0, 1.4], [1.2, 0, 1.4], w, h, yaw, "#ef4444");
      H.badge(ctx, "d // (P)");
    }],
    ["l-40", "Chương 4 • Quan hệ song song 3D", "Hai mặt phẳng song song", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.poly3D(ctx, [[-1.3, -1, 0], [1.3, -1, 0], [1.3, 1, 0], [-1.3, 1, 0]], w, h, yaw);
      H.poly3D(ctx, [[-1.3, -1, 1.4], [1.3, -1, 1.4], [1.3, 1, 1.4], [-1.3, 1, 1.4]], w, h, yaw, "rgba(22,163,74,0.12)", "#16a34a");
      H.badge(ctx, "(P) // (Q)");
    }],
    ["l-41", "Chương 4 • Quan hệ song song 3D", "Phép chiếu song song & Hình lăng trụ", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.poly3D(ctx, [[-1, -1, 0], [1, -1, 0], [0, 1, 0]], w, h, yaw);
      H.poly3D(ctx, [[-0.6, -0.6, 1.6], [1.4, -0.6, 1.6], [0.4, 1.4, 1.6]], w, h, yaw);
      H.line3D(ctx, [-1, -1, 0], [-0.6, -0.6, 1.6], w, h, yaw);
      H.line3D(ctx, [1, -1, 0], [1.4, -0.6, 1.6], w, h, yaw);
      H.line3D(ctx, [0, 1, 0], [0.4, 1.4, 1.6], w, h, yaw);
      H.badge(ctx, "Hình lăng trụ tam giác");
    }],
    ["l-42", "Chương 5 • Giới hạn & Liên tục", "Giới hạn dãy số lim uₙ = L", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 20);
      H.plotFn(ctx, w, h, axes, (x) => (x > 0.2 ? 1 + 1 / x : NaN), "#2563eb");
      H.plotFn(ctx, w, h, axes, () => 1, "#ef4444");
      H.badge(ctx, "lim (1 + 1/n) = 1");
    }],
    ["l-43", "Chương 5 • Giới hạn & Liên tục", "Giới hạn hàm số lim(x→x₀) f(x)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.plotFn(ctx, w, h, axes, (x) => (Math.abs(x - 1) < 0.05 ? NaN : x + 1), "#2563eb");
      H.openDot(ctx, axes, 1, 2, "L = 2", "#ef4444");
      H.badge(ctx, "lim(x→1) (x²-1)/(x-1) = 2");
    }],
    ["l-44", "Chương 5 • Giới hạn & Liên tục", "Hàm số liên tục tại điểm x₀", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.plotFn(ctx, w, h, axes, (x) => 0.5 * x * x, "#2563eb");
      H.dot(ctx, axes, 0, 0, "f(0)=lim", "#16a34a");
      H.badge(ctx, "Liên tục tại x₀");
    }],
    ["l-45", "Chương 6 • Mũ & Lôgarit", "Phép tính lũy thừa y = x^α", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 20);
      H.plotFn(ctx, w, h, axes, (x) => x ** 3, "#2563eb");
      H.badge(ctx, "Hàm lũy thừa y = x³");
    }],
    ["l-46", "Chương 6 • Mũ & Lôgarit", "Phép tính lôgarit y = logₐ(x)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.plotFn(ctx, w, h, axes, (x) => (x > 0.03 ? Math.log2(x) : NaN), "#2563eb");
      H.dot(ctx, axes, 1, 0, "(1; 0)", "#ef4444");
      H.badge(ctx, "y = log₂(x)");
    }],
    ["l-47", "Chương 6 • Mũ & Lôgarit", "Hàm số mũ & Lôgarit đối xứng y = x", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 10);
      const base = Math.max(0.25, Math.abs(s.a ?? 2));
      H.plotFn(ctx, w, h, axes, (x) => Math.pow(base, x), "#2563eb");
      H.plotFn(ctx, w, h, axes, (x) => (x > 0.03 ? Math.log(x) / Math.log(base) : NaN), "#16a34a");
      H.plotFn(ctx, w, h, axes, (x) => x, "#94a3b8", 1.2);
      H.badge(ctx, "aˣ & logₐ(x) đối xứng y = x");
    }],
    ["l-48", "Chương 6 • Mũ & Lôgarit", "Phương trình & BPT mũ, lôgarit", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 20);
      H.plotFn(ctx, w, h, axes, (x) => Math.pow(2, x), "#2563eb");
      H.plotFn(ctx, w, h, axes, () => 4, "#ef4444");
      H.dot(ctx, axes, 2, 4, "x = 2", "#ef4444");
      H.badge(ctx, "2ˣ = 4 ⇔ x = 2");
    }],
    ["l-49", "Chương 7 • Vuông góc & Thể tích 3D", "Hai đường thẳng vuông góc 3D", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.drawAxes3D(ctx, w, h, yaw);
      H.rightAngle3D(ctx, [0, 0, 0], [1, 0, 0], [0, 1, 0], w, h, yaw);
      H.badge(ctx, "a ⊥ b ⇔ (a, b) = 90°");
    }],
    ["l-50", "Chương 7 • Vuông góc & Thể tích 3D", "Đường thẳng vuông góc mặt phẳng", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.poly3D(ctx, [[-1.4, -1.2, 0], [1.4, -1.2, 0], [1.4, 1.2, 0], [-1.4, 1.2, 0]], w, h, yaw);
      H.line3D(ctx, [0, 0, 0], [0, 0, 2.2], w, h, yaw, "#ef4444");
      H.rightAngle3D(ctx, [0, 0, 0], [1, 0, 0], [0, 0, 1], w, h, yaw);
      H.badge(ctx, "SA ⊥ (ABCD)");
    }],
    ["l-51", "Chương 7 • Vuông góc & Thể tích 3D", "Hai mặt phẳng vuông góc", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.poly3D(ctx, [[-1.4, -1.2, 0], [1.4, -1.2, 0], [1.4, 1.2, 0], [-1.4, 1.2, 0]], w, h, yaw);
      H.poly3D(ctx, [[-1.4, 0, 0], [1.4, 0, 0], [1.4, 0, 1.8], [-1.4, 0, 1.8]], w, h, yaw, "rgba(239,68,68,0.12)", "#ef4444");
      H.badge(ctx, "(P) ⊥ (Q)");
    }],
    ["l-52", "Chương 7 • Vuông góc & Thể tích 3D", "Khoảng cách trong không gian", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.poly3D(ctx, [[-1.4, -1.2, 0], [1.4, -1.2, 0], [1.4, 1.2, 0], [-1.4, 1.2, 0]], w, h, yaw);
      H.line3D(ctx, [0, 0, 0], [0, 0, 2], w, h, yaw, "#ef4444", true);
      H.point3D(ctx, [0, 0, 2], "M", w, h, yaw);
      H.point3D(ctx, [0, 0, 0], "H", w, h, yaw, "#2563eb");
      H.badge(ctx, "d(M, (P)) = MH");
    }],
    ["l-53", "Chương 7 • Vuông góc & Thể tích 3D", "Góc giữa đường thẳng và mặt phẳng", "3d", (ctx, w, h, s, H) => {
      const yaw = s.angle ?? 35;
      H.poly3D(ctx, [[-1.4, -1.2, 0], [1.4, -1.2, 0], [1.4, 1.2, 0], [-1.4, 1.2, 0]], w, h, yaw);
      H.line3D(ctx, [-1, 0, 0], [0.6, 0, 1.8], w, h, yaw, "#2563eb");
      H.line3D(ctx, [0.6, 0, 1.8], [0.6, 0, 0], w, h, yaw, "#ef4444", true);
      H.line3D(ctx, [-1, 0, 0], [0.6, 0, 0], w, h, yaw, "#16a34a");
      H.badge(ctx, "Góc (SA, (P)) = ∠SAH");
    }],
    ["l-54", "Chương 7 • Vuông góc & Thể tích 3D", "Thể tích khối chóp & lăng trụ 3D", "3d", (ctx, w, h, s) => {
      if (global.MathVizG12) global.MathVizG12.render3D(ctx, w, h, s.shape || "pyramid", s.angle ?? 35);
    }],
    ["l-55", "Chương 8 • Quy tắc xác suất", "Biến cố hợp & Quy tắc cộng", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 0);
      H.badge(ctx, "P(A ∪ B) = P(A) + P(B) - P(A ∩ B)");
    }],
    ["l-56", "Chương 8 • Quy tắc xác suất", "Biến cố độc lập & Quy tắc nhân", "2d", (ctx, w, h, s, H) => {
      H.plane2D(ctx, w, h, 38, 0);
      H.badge(ctx, "P(A ∩ B) = P(A)·P(B) (Độc lập)");
    }],
    ["l-57", "Chương 8 • Quy tắc xác suất", "Xác suất biến cố đối", "2d", (ctx, w, h, s, H) => {
      H.plane2D(ctx, w, h, 38, 0);
      H.badge(ctx, "P(Ā) = 1 - P(A)");
    }],
    ["l-58", "Chương 9 • Đạo hàm & Chuyển động", "Ý nghĩa hình học đạo hàm (Tiếp tuyến)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 20);
      const x0 = Number(s.a ?? 1);
      H.plotFn(ctx, w, h, axes, (x) => 0.5 * x * x, "#2563eb");
      H.plotFn(ctx, w, h, axes, (x) => x0 * (x - x0) + 0.5 * x0 * x0, "#ef4444");
      H.dot(ctx, axes, x0, 0.5 * x0 * x0, "M₀", "#ef4444");
      H.badge(ctx, `k = f'(${x0}) = ${x0}`);
    }],
    ["l-59", "Chương 9 • Đạo hàm & Chuyển động", "Quy tắc tính đạo hàm f(x) & f'(x)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 10);
      H.plotFn(ctx, w, h, axes, (x) => x ** 3 - 3 * x, "#2563eb");
      H.plotFn(ctx, w, h, axes, (x) => 3 * x * x - 3, "#16a34a");
      H.badge(ctx, "f(x) (xanh dương) & f'(x) (xanh lá)");
    }],
    ["l-60", "Chương 9 • Đạo hàm & Chuyển động", "Chuyển động s(t), v(t)=s'(t), a(t)=v'(t)", "2d", (ctx, w, h, s, H) => {
      const axes = H.plane2D(ctx, w, h, 38, 20);
      H.plotFn(ctx, w, h, axes, (t) => (t >= 0 ? 0.5 * t * t : NaN), "#2563eb");
      H.plotFn(ctx, w, h, axes, (t) => (t >= 0 ? t : NaN), "#16a34a");
      H.plotFn(ctx, w, h, axes, (t) => (t >= 0 ? 1 : NaN), "#ef4444");
      H.badge(ctx, "s(t) (xanh) | v(t) (lá) | a(t) (đỏ)");
    }],
  ];

  tools.forEach(([id, chapter, title, mode, render]) => {
    Lab.register(id, { id, grade: "G11", chapter, title, mode, defaultState: { a: 1, b: 1, c: 0, d: 0, angle: 35 }, render });
  });
})(window);
