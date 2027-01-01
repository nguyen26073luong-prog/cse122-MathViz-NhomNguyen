(function (global) {
  "use strict";

  const registry = new Map();
  const labRegistry = new Map();

  function formatNum(n) {
    if (!Number.isFinite(n)) return "0";
    const rounded = Math.round(n * 100) / 100;
    return Object.is(rounded, -0) ? "0" : String(rounded);
  }

  function prepareCanvas(canvas, fixedHeight = 340) {
    if (!canvas) return null;
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    const cssWidth = Math.max(280, Math.round(canvas.clientWidth || canvas.getAttribute("width") || 580));
    const cssHeight = fixedHeight;
    canvas.style.width = "100%";
    canvas.style.height = `${cssHeight}px`;
    const targetW = Math.round(cssWidth * dpr);
    const targetH = Math.round(cssHeight * dpr);
    if (canvas.width !== targetW) canvas.width = targetW;
    if (canvas.height !== targetH) canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: cssWidth, h: cssHeight };
  }

  function setupAxes2D(ctx, w, h, scale = 38, offsetY = 20) {
    const originX = w / 2;
    const originY = h / 2 + offsetY;
    const toX = (x) => originX + x * scale;
    const toY = (y) => originY - y * scale;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = Math.floor(-originX / scale); gx <= Math.ceil((w - originX) / scale); gx++) {
      const px = toX(gx);
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
    }
    for (let gy = Math.floor(-(h - originY) / scale); gy <= Math.ceil(originY / scale); gy++) {
      const py = toY(gy);
      ctx.moveTo(0, py);
      ctx.lineTo(w, py);
    }
    ctx.stroke();

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(w, originY);
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, h);
    ctx.stroke();

    ctx.fillStyle = "#334155";
    ctx.font = "600 12px Inter, sans-serif";
    ctx.fillText("x", w - 16, originY - 8);
    ctx.fillText("y", originX + 8, 16);
    ctx.fillText("O", originX - 14, originY + 14);

    return { originX, originY, scale, toX, toY };
  }

  function plotCurve(ctx, w, h, axes, fn, color = "#2563eb", lineWidth = 2.6) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    let started = false;
    for (let px = 0; px <= w; px += 2) {
      const x = (px - axes.originX) / axes.scale;
      let y;
      try {
        y = fn(x);
      } catch {
        started = false;
        continue;
      }
      if (!Number.isFinite(y)) {
        started = false;
        continue;
      }
      const py = axes.toY(y);
      if (!Number.isFinite(py) || py < -200 || py > h + 200) {
        started = false;
        continue;
      }
      if (!started) {
        ctx.moveTo(px, py);
        started = true;
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();
  }

  function drawPoint(ctx, axes, x, y, label, color = "#ef4444") {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const px = axes.toX(x);
    const py = axes.toY(y);
    if (!Number.isFinite(px) || !Number.isFinite(py)) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    if (label) {
      ctx.fillStyle = color;
      ctx.font = "600 11px Inter, sans-serif";
      ctx.fillText(label, px + 8, py - 8);
    }
  }

  function drawLabelBox(ctx, text, x = 10, y = 10, width = 260, height = 30, color = "#0f172a") {
    ctx.fillStyle = "rgba(248, 250, 252, 0.94)";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = color;
    ctx.font = "600 13px Inter, sans-serif";
    ctx.fillText(text, x + 10, y + 20);
  }

  function project3D([x, y, z], yawRad, pitchRad, w, h) {
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);
    const rx = x * cosY - z * sinY;
    const rz = x * sinY + z * cosY;

    const cosP = Math.cos(pitchRad);
    const sinP = Math.sin(pitchRad);
    const ry = y * cosP - rz * sinP;
    const fz = y * sinP + rz * cosP;

    const dist = 5.2;
    const fov = 340;
    const factor = fov / (dist + fz);
    return {
      x: w / 2 + rx * factor,
      y: h / 2 + 18 - ry * factor,
      z: fz,
    };
  }

  function renderWireframe3D(ctx, w, h, shapeData, angleDeg) {
    const yawRad = (angleDeg * Math.PI) / 180;
    const pitchRad = 0.42;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, w, h);

    const { vertices, labels, edges, title, volumeFormula, hasHeight } = shapeData;
    const projected = vertices.map((v) => project3D(v, yawRad, pitchRad, w, h));

    const sorted = edges
      .map(([i, j]) => ({ i, j, z: (projected[i].z + projected[j].z) / 2 }))
      .sort((a, b) => b.z - a.z);
    const zThreshold = sorted[Math.floor(sorted.length * 0.35)]?.z ?? 0;

    sorted.forEach(({ i, j, z }) => {
      const p1 = projected[i];
      const p2 = projected[j];
      const isHidden = z >= zThreshold;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = isHidden ? "#64748b" : "#2563eb";
      ctx.lineWidth = isHidden ? 1.5 : 2.4;
      if (isHidden) ctx.setLineDash([6, 5]);
      ctx.stroke();
      ctx.restore();
    });

    if (hasHeight && projected.length >= 6) {
      const pS = projected[4];
      const pO = projected[5];
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(pS.x, pS.y);
      ctx.lineTo(pO.x, pO.y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#b91c1c";
      ctx.font = "600 12px Inter, sans-serif";
      ctx.fillText("h", (pS.x + pO.x) / 2 + 6, (pS.y + pO.y) / 2);
    }

    projected.forEach((p, idx) => {
      const isAccent = hasHeight && (idx === 4 || idx === 5);
      ctx.fillStyle = isAccent ? "#ef4444" : "#0f172a";
      ctx.beginPath();
      ctx.arc(p.x, p.y, idx === 5 && hasHeight ? 3.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "700 12px Inter, sans-serif";
      ctx.fillText(labels[idx] || "", p.x + 7, p.y - 7);
    });

    ctx.fillStyle = "#0f172a";
    ctx.font = "600 13px Inter, sans-serif";
    ctx.fillText(`${title} — Góc xoay: ${angleDeg}°`, 14, 24);

    if (volumeFormula) {
      drawLabelBox(ctx, volumeFormula, w - 210, h - 46, 198, 34, "#1d4ed8");
    }
  }

  function registerViz(id, config) {
    if (!id || typeof config !== "object") return;
    registry.set(String(id), config);
  }

  function getViz(id) {
    return registry.get(String(id)) || null;
  }

  function getAllViz() {
    return Array.from(registry.entries()).map(([id, cfg]) => ({
      id,
      grade: cfg.grade || "G12",
      chapter: cfg.chapter || "",
      title: cfg.title || id,
      mode: cfg.mode || "2d",
    }));
  }

  const H = {
    plane2D(ctx, w, h, scale = 38, offsetY = 20) {
      return setupAxes2D(ctx, w, h, scale, offsetY);
    },

    plotFn(ctx, w, h, axes, fn, color = "#2563eb", lineWidth = 2.5) {
      plotCurve(ctx, w, h, axes, fn, color, lineWidth);
    },

    arrow(ctx, x1, y1, x2, y2, color = "#2563eb", lineWidth = 2) {
      if (![x1, y1, x2, y2].every(Number.isFinite)) return;
      const headLen = 9;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },

    dot(ctx, axes, x, y, label = "", color = "#ef4444") {
      drawPoint(ctx, axes, x, y, label, color);
    },

    openDot(ctx, axes, x, y, label = "", color = "#ef4444") {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const px = axes.toX(x);
      const py = axes.toY(y);
      if (!Number.isFinite(px) || !Number.isFinite(py)) return;
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (label) {
        ctx.fillStyle = color;
        ctx.font = "600 11px Inter, sans-serif";
        ctx.fillText(label, px + 8, py - 8);
      }
      ctx.restore();
    },

    label(ctx, text, x, y, color = "#0f172a", font = "600 12px Inter, sans-serif") {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      ctx.save();
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.fillText(String(text), x, y);
      ctx.restore();
    },

    badge(ctx, text, x = 10, y = 10, color = "#1d4ed8") {
      const width = Math.max(120, String(text).length * 7.8 + 20);
      drawLabelBox(ctx, text, x, y, width, 30, color);
    },

    proj3D(x, y, z, w, h, yawDeg = 35, scale = 42) {
      const yaw = (yawDeg * Math.PI) / 180;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const ox = w / 2;
      const oy = h / 2 + 28;
      const sx = ox + (y * cosY - x * sinY * 0.72) * scale;
      const sy = oy - (z - x * cosY * 0.42 - y * sinY * 0.35) * scale;
      return { x: sx, y: sy };
    },

    drawAxes3D(ctx, w, h, yawDeg = 35, len = 2.6, scale = 42) {
      const o = H.proj3D(0, 0, 0, w, h, yawDeg, scale);
      const px = H.proj3D(len, 0, 0, w, h, yawDeg, scale);
      const py = H.proj3D(0, len, 0, w, h, yawDeg, scale);
      const pz = H.proj3D(0, 0, len, w, h, yawDeg, scale);
      H.arrow(ctx, o.x, o.y, px.x, px.y, "#ef4444", 1.8);
      H.arrow(ctx, o.x, o.y, py.x, py.y, "#16a34a", 1.8);
      H.arrow(ctx, o.x, o.y, pz.x, pz.y, "#2563eb", 1.8);
      H.label(ctx, "x", px.x + 6, px.y + 4, "#ef4444");
      H.label(ctx, "y", py.x + 6, py.y + 4, "#16a34a");
      H.label(ctx, "z", pz.x + 6, pz.y - 4, "#2563eb");
      H.label(ctx, "O", o.x - 14, o.y + 14, "#334155");
    },

    line3D(ctx, p1, p2, w, h, yawDeg = 35, color = "#2563eb", dashed = false, scale = 42) {
      const a = H.proj3D(p1[0], p1[1], p1[2], w, h, yawDeg, scale);
      const b = H.proj3D(p2[0], p2[1], p2[2], w, h, yawDeg, scale);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = dashed ? 1.5 : 2.2;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    },

    arrow3D(ctx, p1, p2, w, h, yawDeg = 35, color = "#2563eb", scale = 42) {
      const a = H.proj3D(p1[0], p1[1], p1[2], w, h, yawDeg, scale);
      const b = H.proj3D(p2[0], p2[1], p2[2], w, h, yawDeg, scale);
      H.arrow(ctx, a.x, a.y, b.x, b.y, color, 2.2);
    },

    poly3D(ctx, pts, w, h, yawDeg = 35, fill = "rgba(37, 99, 235, 0.12)", stroke = "#2563eb", scale = 42) {
      if (!Array.isArray(pts) || pts.length < 3) return;
      const proj = pts.map((p) => H.proj3D(p[0], p[1], p[2], w, h, yawDeg, scale));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(proj[0].x, proj[0].y);
      for (let i = 1; i < proj.length; i++) {
        ctx.lineTo(proj[i].x, proj[i].y);
      }
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    },

    point3D(ctx, p, label, w, h, yawDeg = 35, color = "#ef4444", scale = 42) {
      const pt = H.proj3D(p[0], p[1], p[2], w, h, yawDeg, scale);
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (label) H.label(ctx, label, pt.x + 7, pt.y - 7, color);
      ctx.restore();
    },

    rightAngle3D(ctx, vertex, dirA, dirB, w, h, yawDeg = 35, size = 0.25, color = "#ef4444", scale = 42) {
      const p1 = [vertex[0] + dirA[0] * size, vertex[1] + dirA[1] * size, vertex[2] + dirA[2] * size];
      const p2 = [p1[0] + dirB[0] * size, p1[1] + dirB[1] * size, p1[2] + dirB[2] * size];
      const p3 = [vertex[0] + dirB[0] * size, vertex[1] + dirB[1] * size, vertex[2] + dirB[2] * size];
      H.line3D(ctx, p1, p2, w, h, yawDeg, color, false, scale);
      H.line3D(ctx, p2, p3, w, h, yawDeg, color, false, scale);
    },

    fact(n) {
      const k = Math.max(0, Math.floor(n));
      let res = 1;
      for (let i = 2; i <= k; i++) res *= i;
      return res;
    },

    perm(n, k) {
      if (k < 0 || k > n) return 0;
      let res = 1;
      for (let i = 0; i < k; i++) res *= n - i;
      return res;
    },

    comb(n, k) {
      if (k < 0 || k > n) return 0;
      const r = Math.min(k, n - k);
      let num = 1;
      let den = 1;
      for (let i = 1; i <= r; i++) {
        num *= n - r + i;
        den *= i;
      }
      return Math.round(num / den);
    },

    seededRand(seed) {
      let s = (Number(seed) || 1) % 2147483647;
      if (s <= 0) s += 2147483646;
      return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    },
  };

  const MathVizLab = {
    H,
    register(id, config) {
      if (!id || typeof config !== "object") return;
      labRegistry.set(String(id), config);
      registry.set(String(id), config);
    },
    getById(id) {
      return labRegistry.get(String(id)) || registry.get(String(id)) || null;
    },
    getForLesson(lesson) {
      if (!lesson) return null;
      if (lesson.vizId && this.getById(lesson.vizId)) return this.getById(lesson.vizId);
      const idStr = String(lesson.id || "");
      if (this.getById(idStr)) return this.getById(idStr);
      const padded = `l-${idStr.padStart(2, "0")}`;
      if (this.getById(padded)) return this.getById(padded);
      if (lesson.graphConfig?.type === "rational") return this.getById("l-63");
      if (lesson.has3D && !lesson.graphConfig) return this.getById("l-66");
      return this.getById("l-61");
    },
    listAll() {
      return Array.from(labRegistry.entries()).map(([id, cfg]) => ({
        id,
        ...cfg,
      }));
    },
    createDefaultState(id) {
      const cfg = this.getById(id);
      if (!cfg || !cfg.defaultState) return { a: 1, b: 0, c: -3, d: 2, angle: 35 };
      return { ...cfg.defaultState };
    },
    render(canvas, id, state) {
      const cfg = this.getById(id);
      if (!cfg || typeof cfg.render !== "function") return false;
      const prep = prepareCanvas(canvas, 340);
      if (!prep) return false;
      cfg.render(prep.ctx, prep.w, prep.h, state || this.createDefaultState(id), H);
      return true;
    },
  };

  const MathVizEngine = {
    drawGraph2D(canvas, params = {}) {
      const prep = prepareCanvas(canvas, 340);
      if (!prep) return;
      const a = Number(params.a ?? 1);
      const b = Number(params.b ?? 0);
      const c = Number(params.c ?? -3);
      const d = Number(params.d ?? 2);
      if (global.MathVizG12) {
        global.MathVizG12.renderCubic(prep.ctx, prep.w, prep.h, { a, b, c, d });
      } else {
        const axes = setupAxes2D(prep.ctx, prep.w, prep.h);
        plotCurve(prep.ctx, prep.w, prep.h, axes, (x) => a * x ** 3 + b * x ** 2 + c * x + d);
      }
    },
    drawShape3D(canvas, shape = "pyramid", angleDeg = 35) {
      const prep = prepareCanvas(canvas, 340);
      if (!prep) return;
      if (global.MathVizG12) {
        global.MathVizG12.render3D(prep.ctx, prep.w, prep.h, shape, angleDeg);
      } else {
        H.drawAxes3D(prep.ctx, prep.w, prep.h, angleDeg);
      }
    },
  };

  global.MathViz = {
    registerViz,
    getViz,
    getAllViz,
    formatNum,
    prepareCanvas,
    setupAxes2D,
    plotCurve,
    drawPoint,
    drawLabelBox,
    project3D,
    renderWireframe3D,
  };
  global.MathVizLab = MathVizLab;
  global.MathVizEngine = MathVizEngine;
})(window);
