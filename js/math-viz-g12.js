(function (global) {
  "use strict";

  const MV = global.MathViz;
  const Lab = global.MathVizLab;
  if (!MV) return;

  function evalCubic(x, a, b, c, d) {
    return a * x ** 3 + b * x ** 2 + c * x + d;
  }

  function formatFormula(a, b, c, d) {
    const terms = [];
    const pushTerm = (coef, suffix) => {
      if (Math.abs(coef) < 1e-9) return;
      const sign = coef < 0 ? "-" : terms.length ? "+" : "";
      const abs = Math.abs(coef);
      const numStr = suffix && abs === 1 ? "" : MV.formatNum(abs);
      terms.push(terms.length ? `${sign} ${numStr}${suffix}` : `${sign}${numStr}${suffix}`);
    };
    pushTerm(a, "x³");
    pushTerm(b, "x²");
    pushTerm(c, "x");
    pushTerm(d, "");
    return `y = ${terms.length ? terms.join(" ") : "0"}`;
  }

  function getExtrema(a, b, c, d) {
    if (Math.abs(a) < 1e-9) return [];
    const deltaPrime = b * b - 3 * a * c;
    if (deltaPrime <= 1e-9) return [];
    const s = Math.sqrt(deltaPrime);
    const x1 = (-b - s) / (3 * a);
    const x2 = (-b + s) / (3 * a);
    const [minX, maxX] = x1 < x2 ? [x1, x2] : [x2, x1];
    return [
      { x: minX, y: evalCubic(minX, a, b, c, d) },
      { x: maxX, y: evalCubic(maxX, a, b, c, d) },
    ];
  }

  function renderCubic(ctx, w, h, p) {
    const a = Number(p.a ?? 1);
    const b = Number(p.b ?? 0);
    const c = Number(p.c ?? -3);
    const d = Number(p.d ?? 2);
    const axes = MV.setupAxes2D(ctx, w, h, 38, 20);
    MV.plotCurve(ctx, w, h, axes, (x) => evalCubic(x, a, b, c, d), "#2563eb");

    if (Math.abs(a) >= 1e-9) {
      const xu = -b / (3 * a);
      const yu = evalCubic(xu, a, b, c, d);
      MV.drawPoint(ctx, axes, xu, yu, `I(${MV.formatNum(xu)}; ${MV.formatNum(yu)})`, "#f59e0b");
    }

    const extrema = getExtrema(a, b, c, d);
    extrema.forEach((pt, idx) => {
      const px = axes.toX(pt.x);
      const py = axes.toY(pt.y);
      if (!Number.isFinite(px) || !Number.isFinite(py)) return;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, axes.originY);
      ctx.lineTo(px, py);
      ctx.lineTo(axes.originX, py);
      ctx.stroke();
      ctx.restore();
      const label = idx === 0 ? "C₁" : "C₂";
      MV.drawPoint(ctx, axes, pt.x, pt.y, `${label}(${MV.formatNum(pt.x)}; ${MV.formatNum(pt.y)})`, "#ef4444");
    });

    MV.drawLabelBox(ctx, formatFormula(a, b, c, d), 10, 10, 235, 30);
  }

  function renderRational(ctx, w, h, p) {
    const a = Number(p.a ?? 2);
    const b = Number(p.b ?? 1);
    const c = Number(p.c ?? 1);
    const d = Number(p.d ?? -1);
    const axes = MV.setupAxes2D(ctx, w, h, 38, 0);
    if (Math.abs(c) >= 1e-9) {
      const va = -d / c;
      const ha = a / c;
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(axes.toX(va), 0);
      ctx.lineTo(axes.toX(va), h);
      ctx.moveTo(0, axes.toY(ha));
      ctx.lineTo(w, axes.toY(ha));
      ctx.stroke();
      ctx.restore();
    }
    MV.plotCurve(ctx, w, h, axes, (x) => {
      const denom = c * x + d;
      return Math.abs(denom) < 0.08 ? NaN : (a * x + b) / denom;
    }, "#2563eb");
    MV.drawLabelBox(ctx, `y = (${MV.formatNum(a)}x + ${MV.formatNum(b)}) / (${MV.formatNum(c)}x + ${MV.formatNum(d)})`, 10, 10, 285, 30);
  }

  function getShape3DData(shape) {
    if (shape === "cube") {
      const s = 1.1;
      return {
        vertices: [
          [-s, -s, -s], [s, -s, -s], [s, -s, s], [-s, -s, s],
          [-s, s, -s], [s, s, -s], [s, s, s], [-s, s, s],
        ],
        labels: ["A", "B", "C", "D", "A'", "B'", "C'", "D'"],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7],
        ],
        title: "Hình lập phương ABCD.A'B'C'D'",
        volumeFormula: "V = a³",
        hasHeight: false,
      };
    }

    const s = 1.25;
    return {
      vertices: [
        [-s, -0.9, -s], [s, -0.9, -s], [s, -0.9, s], [-s, -0.9, s],
        [0, 1.35, 0],
        [0, -0.9, 0],
      ],
      labels: ["A", "B", "C", "D", "S", "O"],
      edges: [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 0], [4, 1], [4, 2], [4, 3],
      ],
      title: "Hình chóp S.ABCD",
      volumeFormula: "V = (1/3) · S_đáy · h",
      hasHeight: true,
    };
  }

  function render3D(ctx, w, h, shape, angleDeg) {
    MV.renderWireframe3D(ctx, w, h, getShape3DData(shape), angleDeg);
  }

  if (Lab) {
    const tools = [
      ["l-61", "Chương 1 • Khảo sát hàm số", "Khảo sát hàm bậc 3 & Cực trị", "2d", (ctx, w, h, s) => renderCubic(ctx, w, h, s)],
      ["l-62", "Chương 1 • Khảo sát hàm số", "GTLN - GTNN trên đoạn [α; β]", "2d", (ctx, w, h, s, H) => {
        renderCubic(ctx, w, h, s);
        H.badge(ctx, "Max / Min trên [α; β]", 10, 48, "#16a34a");
      }],
      ["l-63", "Chương 1 • Khảo sát hàm số", "Tiệm cận đứng, ngang, xiên", "2d", (ctx, w, h, s) => renderRational(ctx, w, h, s)],
      ["l-64", "Chương 1 • Khảo sát hàm số", "Tương giao đếm nghiệm f(x) = m", "2d", (ctx, w, h, s, H) => {
        renderCubic(ctx, w, h, s);
        const m = Number(s.d ?? 1);
        const axes = H.plane2D(ctx, w, h, 38, 20);
        H.plotFn(ctx, w, h, axes, (x) => evalCubic(x, s.a ?? 1, s.b ?? 0, s.c ?? -3, 0), "#2563eb");
        H.plotFn(ctx, w, h, axes, () => m, "#ef4444");
        H.badge(ctx, `Tương giao y = f(x) và y = ${m}`);
      }],
      ["l-65", "Chương 1 • Khảo sát hàm số", "Bài toán tối ưu cắt góc tạo hộp", "2d", (ctx, w, h, s, H) => {
        const axes = H.plane2D(ctx, w, h, 38, 35);
        H.plotFn(ctx, w, h, axes, (x) => (x >= 0 && x <= 3 ? x * (3 - x) * (3 - x) : NaN), "#2563eb");
        H.dot(ctx, axes, 1, 4, "x=1 ⇒ V_max=4", "#ef4444");
        H.badge(ctx, "V(x) = x(a - 2x)² đạt max tại x = a/6");
      }],
      ["l-66", "Chương 2 • Vectơ & Oxyz 3D", "Hệ tọa độ Oxyz", "3d", (ctx, w, h, s, H) => {
        const yaw = s.angle ?? 35;
        H.drawAxes3D(ctx, w, h, yaw);
        H.point3D(ctx, [1.4, 1.2, 1.5], "M(x;y;z)", w, h, yaw);
        H.badge(ctx, "Hệ trục Oxyz chuẩn THPT");
      }],
      ["l-67", "Chương 2 • Vectơ & Oxyz 3D", "Vectơ & Tích có hướng Oxyz", "3d", (ctx, w, h, s, H) => {
        const yaw = s.angle ?? 35;
        H.drawAxes3D(ctx, w, h, yaw);
        H.arrow3D(ctx, [0, 0, 0], [1.6, 0.8, 1.0], w, h, yaw, "#2563eb");
        H.arrow3D(ctx, [0, 0, 0], [0.5, 1.7, 0.9], w, h, yaw, "#16a34a");
        H.badge(ctx, "Tích có hướng [u, v]");
      }],
      ["l-68", "Chương 2 • Vectơ & Oxyz 3D", "Khoảng cách & Góc hai vectơ Oxyz", "3d", (ctx, w, h, s, H) => {
        const yaw = s.angle ?? 35;
        H.drawAxes3D(ctx, w, h, yaw);
        H.line3D(ctx, [0.4, 0.4, 0.4], [1.8, 1.5, 1.6], w, h, yaw, "#ef4444");
        H.point3D(ctx, [0.4, 0.4, 0.4], "A", w, h, yaw);
        H.point3D(ctx, [1.8, 1.5, 1.6], "B", w, h, yaw, "#2563eb");
        H.badge(ctx, "AB = √((xB-xA)²+(yB-yA)²+(zB-zA)²)");
      }],
      ["l-69", "Chương 3 • Độ phân tán ghép nhóm", "Khoảng biến thiên & Khoảng tứ phân vị", "2d", (ctx, w, h, s, H) => {
        const axes = H.plane2D(ctx, w, h, 38, 0);
        H.dot(ctx, axes, -2.5, 0, "min", "#ef4444");
        H.dot(ctx, axes, 2.5, 0, "max", "#ef4444");
        H.badge(ctx, "R = x_max - x_min | ΔQ = Q₃ - Q₁");
      }],
      ["l-70", "Chương 3 • Độ phân tán ghép nhóm", "Phương sai & Độ lệch chuẩn ghép nhóm", "2d", (ctx, w, h, s, H) => {
        const axes = H.plane2D(ctx, w, h, 38, 25);
        H.plotFn(ctx, w, h, axes, (x) => 3.2 * Math.exp(-0.6 * x * x), "#2563eb");
        H.badge(ctx, "Độ lệch chuẩn s đo mức phân tán");
      }],
      ["l-71", "Chương 4 • Nguyên hàm & Tích phân", "Trường hướng nguyên hàm F(x) + C", "2d", (ctx, w, h, s, H) => {
        const axes = H.plane2D(ctx, w, h, 38, 10);
        for (let gx = -4; gx <= 4; gx += 1) {
          for (let gy = -2; gy <= 2; gy += 1) {
            const slope = gx * 0.5;
            const dx = 0.28 / Math.hypot(1, slope);
            const dy = slope * dx;
            H.arrow(ctx, axes.toX(gx - dx), axes.toY(gy - dy), axes.toX(gx + dx), axes.toY(gy + dy), "#94a3b8", 1.2);
          }
        }
        H.plotFn(ctx, w, h, axes, (x) => 0.25 * x * x, "#2563eb");
        H.badge(ctx, "Trường hướng y' = f(x)");
      }],
      ["l-72", "Chương 4 • Nguyên hàm & Tích phân", "Tổng Riemann ∫ₐᵇ f(x)dx", "2d", (ctx, w, h, s, H) => {
        const axes = H.plane2D(ctx, w, h, 38, 30);
        const n = 8;
        const dx = 4 / n;
        for (let i = 0; i < n; i++) {
          const x = -2 + i * dx;
          const y = 0.4 * x * x + 0.5;
          ctx.fillStyle = "rgba(37, 99, 235, 0.22)";
          ctx.fillRect(axes.toX(x), axes.toY(y), dx * axes.scale - 1, y * axes.scale);
        }
        H.plotFn(ctx, w, h, axes, (x) => 0.4 * x * x + 0.5, "#2563eb");
        H.badge(ctx, `Tổng Riemann (${n} hình chữ nhật)`);
      }],
      ["l-73", "Chương 4 • Nguyên hàm & Tích phân", "Diện tích & Khối tròn xoay 3D", "2d", (ctx, w, h, s, H) => {
        const axes = H.plane2D(ctx, w, h, 38, 0);
        H.plotFn(ctx, w, h, axes, (x) => (x >= 0 ? Math.sqrt(x) : NaN), "#2563eb");
        H.plotFn(ctx, w, h, axes, (x) => (x >= 0 ? -Math.sqrt(x) : NaN), "#2563eb");
        H.badge(ctx, "V = π ∫ₐᵇ [f(x)]² dx");
      }],
      ["l-74", "Chương 5 • Mặt phẳng, Đường thẳng, Mặt cầu Oxyz", "Phương trình mặt phẳng Oxyz", "3d", (ctx, w, h, s, H) => {
        const yaw = s.angle ?? 35;
        H.drawAxes3D(ctx, w, h, yaw);
        H.poly3D(ctx, [[2, 0, 0], [0, 2, 0], [0, 0, 2]], w, h, yaw);
        H.badge(ctx, "(P): Ax + By + Cz + D = 0");
      }],
      ["l-75", "Chương 5 • Mặt phẳng, Đường thẳng, Mặt cầu Oxyz", "Phương trình đường thẳng Oxyz", "3d", (ctx, w, h, s, H) => {
        const yaw = s.angle ?? 35;
        H.drawAxes3D(ctx, w, h, yaw);
        H.line3D(ctx, [-1, -0.5, 0.5], [1.8, 1.5, 2], w, h, yaw, "#ef4444");
        H.badge(ctx, "Δ: (x-x₀)/a = (y-y₀)/b = (z-z₀)/c");
      }],
      ["l-76", "Chương 5 • Mặt phẳng, Đường thẳng, Mặt cầu Oxyz", "Phương trình mặt cầu Oxyz", "3d", (ctx, w, h, s, H) => {
        const yaw = s.angle ?? 35;
        H.drawAxes3D(ctx, w, h, yaw);
        const o = H.proj3D(0.5, 0.5, 0.5, w, h, yaw);
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(o.x, o.y, 58, 0, Math.PI * 2);
        ctx.stroke();
        H.point3D(ctx, [0.5, 0.5, 0.5], "I", w, h, yaw);
        H.badge(ctx, "(x-a)² + (y-b)² + (z-c)² = R²");
      }],
      ["l-77", "Chương 6 • Xác suất có điều kiện & Bayes", "Xác suất có điều kiện P(A|B)", "2d", (ctx, w, h, s, H) => {
        const axes = H.plane2D(ctx, w, h, 38, 0);
        ctx.fillStyle = "rgba(37, 99, 235, 0.16)";
        ctx.beginPath();
        ctx.arc(axes.toX(-0.7), axes.originY, 1.6 * axes.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(22, 163, 74, 0.16)";
        ctx.beginPath();
        ctx.arc(axes.toX(0.7), axes.originY, 1.6 * axes.scale, 0, Math.PI * 2);
        ctx.fill();
        H.badge(ctx, "P(A|B) = P(A ∩ B) / P(B)");
      }],
      ["l-78", "Chương 6 • Xác suất có điều kiện & Bayes", "Sơ đồ cây công thức Bayes", "2d", (ctx, w, h, s, H) => {
        const axes = H.plane2D(ctx, w, h, 38, 0);
        H.arrow(ctx, axes.toX(-3), axes.toY(0), axes.toX(-0.5), axes.toY(1.4), "#2563eb");
        H.arrow(ctx, axes.toX(-3), axes.toY(0), axes.toX(-0.5), axes.toY(-1.4), "#16a34a");
        H.arrow(ctx, axes.toX(-0.5), axes.toY(1.4), axes.toX(2.4), axes.toY(2.1), "#ef4444");
        H.arrow(ctx, axes.toX(-0.5), axes.toY(-1.4), axes.toX(2.4), axes.toY(-0.7), "#ef4444");
        H.badge(ctx, "P(B|A) = [P(B)·P(A|B)] / P(A)");
      }],
    ];

    tools.forEach(([id, chapter, title, mode, render]) => {
      Lab.register(id, { id, grade: "G12", chapter, title, mode, defaultState: { a: 1, b: 0, c: -3, d: 2, angle: 35 }, render });
    });
  }

  global.MathVizG12 = {
    evalCubic,
    formatFormula,
    getExtrema,
    renderCubic,
    renderRational,
    render3D,
  };
})(window);
