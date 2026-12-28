(function () {
  "use strict";

  const state = {
    lesson: null,
    activeTab: "2d",
    a: 1,
    b: 0,
    c: -3,
    d: 2,
    angle3d: 35,
    shape3d: "pyramid",
    graphType: "cubic",
  };

  const dom = {};

  function cacheDom() {
    dom.lessonGrid = document.querySelector(".lesson-grid");
    dom.badge = document.querySelector(".lesson-card .badge");
    dom.title = document.querySelector(".lesson-title");
    dom.lessonBody = document.querySelector(".lesson-body");
    dom.tipTexts = document.querySelectorAll(".tip-box .tip-box-text");
    dom.variationTitle = document.querySelector(".variation-box-title");
    dom.variationTable = document.querySelector(".variation-table");
    dom.markDoneBtn = document.getElementById("markDoneBtn");

    dom.tab2dBtn = document.getElementById("tab2dBtn");
    dom.tab3dBtn = document.getElementById("tab3dBtn");
    dom.tabPdfBtn = document.getElementById("tabPdfBtn");
    dom.panel2d = document.getElementById("panel2d");
    dom.panel3d = document.getElementById("panel3d");
    dom.panelPdf = document.getElementById("panelPdf");
    dom.sgkPdfFrame = document.getElementById("sgkPdfFrame");
    dom.sgkPdfNotice = document.getElementById("sgkPdfNotice");

    dom.canvas2d = document.getElementById("lesson2dCanvas");
    dom.aSlider = document.getElementById("a2dSlider");
    dom.bSlider = document.getElementById("b2dSlider");
    dom.cSlider = document.getElementById("c2dSlider");
    dom.dSlider = document.getElementById("d2dSlider");
    dom.aVal = document.getElementById("a2dVal");
    dom.bVal = document.getElementById("b2dVal");
    dom.cVal = document.getElementById("c2dVal");
    dom.dVal = document.getElementById("d2dVal");

    dom.canvas3d = document.getElementById("lesson3dCanvas");
    dom.angleSlider = document.getElementById("angleSlider");
    dom.angleVal = document.getElementById("angleVal");
    dom.shape3dSelect = document.getElementById("shape3dSelect");

    dom.statesSection = document.getElementById("lessonStates");
    dom.loadingCard = dom.statesSection?.querySelector(".state-card--loading");
    dom.emptyCard = dom.statesSection?.querySelector(".state-card--empty");
    dom.errorCard = dom.statesSection?.querySelector(".state-card--error");
    dom.retryBtn = dom.errorCard?.querySelector("button");

    dom.toastContainer = document.getElementById("toastContainer");
  }

  function getApi() {
    return window.MathVizAPI || null;
  }

  function setViewState(mode) {
    if (!dom.statesSection || !dom.lessonGrid) return;

    if (mode === "ready") {
      dom.lessonGrid.classList.remove("is-hidden");
      dom.statesSection.classList.add("is-hidden");
      return;
    }

    dom.lessonGrid.classList.add("is-hidden");
    dom.statesSection.classList.remove("is-hidden");
    dom.loadingCard?.classList.toggle("is-hidden", mode !== "loading");
    dom.emptyCard?.classList.toggle("is-hidden", mode !== "empty");
    dom.errorCard?.classList.toggle("is-hidden", mode !== "error");
  }

  function showToast(message, type = "info") {
    if (!dom.toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function updateVariationTable() {
    if (!dom.variationTitle || !dom.variationTable || !window.MathVizG12 || !window.MathViz) return;
    const { a, b, c, d } = state;
    const { formatFormula, getExtrema } = window.MathVizG12;
    const { formatNum } = window.MathViz;

    dom.variationTitle.textContent = `Bảng biến thiên tự động (${formatFormula(a, b, c, d)})`;

    if (state.graphType === "rational") {
      if (Math.abs(c) < 1e-9) {
        dom.variationTable.textContent = "Lưu ý: c = 0 (không phải hàm phân thức bậc nhất trên bậc nhất)";
        return;
      }
      const va = formatNum(-d / c);
      const ha = formatNum(a / c);
      dom.variationTable.textContent =
        `Tiệm cận đứng: x = ${va}\n` +
        `Tiệm cận ngang: y = ${ha}`;
      return;
    }

    if (Math.abs(a) < 1e-9) {
      dom.variationTable.textContent =
        `Lưu ý: a = 0 (không phải hàm số bậc 3)\n` +
        `Đang xét hàm số bậc thấp hơn: ${formatFormula(a, b, c, d)}`;
      return;
    }

    const extrema = getExtrema(a, b, c, d);
    if (extrema.length === 2) {
      const [e1, e2] = extrema;
      const s1 = a > 0 ? "+" : "-";
      const s2 = a > 0 ? "-" : "+";
      const s3 = a > 0 ? "+" : "-";
      const arrow1 = a > 0 ? "↗" : "↘";
      const arrow2 = a > 0 ? "↘" : "↗";
      const arrow3 = a > 0 ? "↗" : "↘";
      const endLeft = a > 0 ? "-∞" : "+∞";
      const endRight = a > 0 ? "+∞" : "-∞";

      dom.variationTable.textContent =
        `x    | -∞        ${formatNum(e1.x).padStart(5)}      ${formatNum(e2.x).padStart(5)}      +∞\n` +
        `y'   |      ${s1}     0    ${s2}    0     ${s3}\n` +
        `y    | ${endLeft}   ${arrow1}   ${formatNum(e1.y).padStart(5)}    ${arrow2}  ${formatNum(e2.y).padStart(5)}    ${arrow3}  ${endRight}`;
    } else {
      const sign = a > 0 ? "+" : "-";
      const arrow = a > 0 ? "↗" : "↘";
      const endLeft = a > 0 ? "-∞" : "+∞";
      const endRight = a > 0 ? "+∞" : "-∞";
      const xu = formatNum(-b / (3 * a));
      dom.variationTable.textContent =
        `Δ' = b² - 3ac ≤ 0 (Hàm số không có cực trị, tâm uốn x_u = ${xu})\n` +
        `y'   |        ${sign}        \n` +
        `y    | ${endLeft}     ${arrow}     ${endRight}`;
    }
  }

  function render2DGraph() {
    const canvas = dom.canvas2d;
    if (!canvas || !window.MathVizG12 || !window.MathViz) return;
    const prep = window.MathViz.prepareCanvas(canvas, 340);
    if (!prep) return;
    const params = { a: state.a, b: state.b, c: state.c, d: state.d };
    if (state.graphType === "rational") {
      window.MathVizG12.renderRational(prep.ctx, prep.w, prep.h, params);
    } else {
      window.MathVizG12.renderCubic(prep.ctx, prep.w, prep.h, params);
    }
  }

  function render3DShape() {
    const canvas = dom.canvas3d;
    if (!canvas || !window.MathVizG12 || !window.MathViz) return;
    const prep = window.MathViz.prepareCanvas(canvas, 340);
    if (!prep) return;
    window.MathVizG12.render3D(prep.ctx, prep.w, prep.h, state.shape3d, state.angle3d);
  }

  function updatePdfViewer(lesson) {
    if (!dom.sgkPdfFrame || !dom.sgkPdfNotice) return;
    const pdfUrl = lesson && lesson.pdfUrl ? String(lesson.pdfUrl).trim() : "";
    if (pdfUrl) {
      dom.sgkPdfFrame.src = pdfUrl;
      dom.sgkPdfFrame.classList.remove("is-hidden");
      dom.sgkPdfNotice.textContent = `Đang hiển thị SGK PDF: ${pdfUrl}`;
    } else {
      dom.sgkPdfFrame.src = "";
      dom.sgkPdfFrame.classList.add("is-hidden");
      dom.sgkPdfNotice.textContent = "Bài giảng này chưa gắn đường dẫn pdfUrl SGK gốc.";
    }
  }

  function switchTab(tab) {
    state.activeTab = tab;
    const is2D = tab === "2d";
    const is3D = tab === "3d";
    const isPdf = tab === "pdf";

    dom.panel2d?.classList.toggle("is-hidden", !is2D);
    dom.panel3d?.classList.toggle("is-hidden", !is3D);
    dom.panelPdf?.classList.toggle("is-hidden", !isPdf);

    dom.tab2dBtn?.classList.toggle("btn-primary", is2D);
    dom.tab2dBtn?.classList.toggle("btn-secondary", !is2D);
    dom.tab3dBtn?.classList.toggle("btn-primary", is3D);
    dom.tab3dBtn?.classList.toggle("btn-secondary", !is3D);
    dom.tabPdfBtn?.classList.toggle("btn-primary", isPdf);
    dom.tabPdfBtn?.classList.toggle("btn-secondary", !isPdf);

    if (is2D) render2DGraph();
    if (is3D) render3DShape();
  }

  function syncSlidersToState() {
    if (dom.aSlider) dom.aSlider.value = state.a;
    if (dom.bSlider) dom.bSlider.value = state.b;
    if (dom.cSlider) dom.cSlider.value = state.c;
    if (dom.dSlider) dom.dSlider.value = state.d;
    if (dom.aVal) dom.aVal.textContent = state.a;
    if (dom.bVal) dom.bVal.textContent = state.b;
    if (dom.cVal) dom.cVal.textContent = state.c;
    if (dom.dVal) dom.dVal.textContent = state.d;
    if (dom.angleSlider) dom.angleSlider.value = state.angle3d;
    if (dom.angleVal) dom.angleVal.textContent = state.angle3d;
    if (dom.shape3dSelect) dom.shape3dSelect.value = state.shape3d;
  }

  function updateLessonContent(lesson, topic) {
    if (dom.badge) {
      dom.badge.textContent = topic
        ? `${topic.subject} • ${topic.title}`
        : `Chuyên đề #${lesson.topicId}`;
    }
    if (dom.title && lesson.title) {
      dom.title.textContent = lesson.title;
    }
    if (dom.lessonBody && lesson.content) {
      dom.lessonBody.innerHTML = `<p class="m-0">${lesson.content}</p>`;
    }
    if (dom.tipTexts && dom.tipTexts.length > 0 && lesson.tip) {
      dom.tipTexts[0].textContent = lesson.tip;
      if (dom.tipTexts[1]) dom.tipTexts[1].textContent = "";
    }
  }

  function updateDoneButton(completed) {
    if (!dom.markDoneBtn) return;
    dom.markDoneBtn.textContent = completed
      ? "✓ Đã hoàn thành bài học"
      : "✓ Đánh dấu đã hoàn thành";
    dom.markDoneBtn.disabled = Boolean(completed);
  }

  function bindEvents() {
    dom.tab2dBtn?.addEventListener("click", () => switchTab("2d"));
    dom.tab3dBtn?.addEventListener("click", () => switchTab("3d"));
    dom.tabPdfBtn?.addEventListener("click", () => switchTab("pdf"));

    const bindCoef = (slider, valEl, key) => {
      slider?.addEventListener("input", () => {
        state[key] = parseFloat(slider.value);
        if (valEl) valEl.textContent = slider.value;
        updateVariationTable();
        render2DGraph();
      });
    };
    bindCoef(dom.aSlider, dom.aVal, "a");
    bindCoef(dom.bSlider, dom.bVal, "b");
    bindCoef(dom.cSlider, dom.cVal, "c");
    bindCoef(dom.dSlider, dom.dVal, "d");

    dom.angleSlider?.addEventListener("input", () => {
      state.angle3d = parseInt(dom.angleSlider.value, 10);
      if (dom.angleVal) dom.angleVal.textContent = dom.angleSlider.value;
      render3DShape();
    });

    dom.shape3dSelect?.addEventListener("change", () => {
      state.shape3d = dom.shape3dSelect.value;
      render3DShape();
    });

    dom.markDoneBtn?.addEventListener("click", async () => {
      if (!state.lesson) return;
      const api = getApi();
      try {
        if (api) {
          await api.update("lessons", state.lesson.id, { completed: true });
        }
        state.lesson.completed = true;
        updateDoneButton(true);
        showToast("Đã đánh dấu hoàn thành bài học!", "success");
      } catch {
        showToast("Không thể lưu trạng thái hoàn thành. Vui lòng thử lại.", "error");
      }
    });

    dom.retryBtn?.addEventListener("click", () => loadLesson());
  }

  async function loadLesson() {
    setViewState("loading");
    const api = getApi();
    if (!api) {
      console.error("[lesson-view] Không tìm thấy window.MathVizAPI (js/api.js).");
      setViewState("error");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const lessonId = params.get("id");

    try {
      let lesson = null;
      if (lessonId) {
        lesson = await api.getById("lessons", lessonId);
      } else {
        const list = await api.getAll("lessons", { status: "published" });
        lesson = Array.isArray(list) ? list[0] : null;
      }

      if (
        !lesson ||
        lesson.isDeleted === true ||
        lesson.status === "closed" ||
        lesson.status === "archived" ||
        lesson.status === "draft"
      ) {
        setViewState("empty");
        return;
      }

      const topic = lesson.topicId
        ? await api.getById("topics", lesson.topicId)
        : null;

      state.lesson = lesson;
      const cfg = lesson.graphConfig || {};
      state.graphType = cfg.type === "rational" ? "rational" : "cubic";
      state.a = typeof cfg.a === "number" ? cfg.a : 1;
      state.b = typeof cfg.b === "number" ? cfg.b : 0;
      state.c = typeof cfg.c === "number" ? cfg.c : -3;
      state.d = typeof cfg.d === "number" ? cfg.d : 2;
      state.shape3d = "pyramid";
      state.angle3d = 35;

      updateLessonContent(lesson, topic);
      updatePdfViewer(lesson);
      updateDoneButton(Boolean(lesson.completed));
      syncSlidersToState();
      updateVariationTable();

      const defaultTab = lesson.has3D && !lesson.graphConfig ? "3d" : "2d";
      switchTab(defaultTab);
      setViewState("ready");
    } catch (err) {
      console.error("[lesson-view] Lỗi tải bài giảng:", err);
      setViewState("error");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    cacheDom();
    bindEvents();
    loadLesson();
  });
})();
