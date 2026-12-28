(function () {
  "use strict";

  const SAVED_TOPICS_KEY = "mathviz_saved_topics";
  const PINNED_FORMULAS_KEY = "mathviz_pinned_formulas";
  const LETTERS = ["A", "B", "C", "D"];
  const TF_SUB_LABELS = ["a", "b", "c", "d"];

  const TF_SCORE_MAP = { 0: 0, 1: 0.1, 2: 0.25, 3: 0.5, 4: 1.0 };

  let activePdfBlobUrl = null;

  function getApi() {
    return window.MathVizAPI || null;
  }

  function getUi() {
    return window.MathVizUI || null;
  }

  function escapeHtml(value) {
    const ui = getUi();
    if (ui && typeof ui.escapeHtml === "function") {
      return ui.escapeHtml(value);
    }
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getCurrentUser() {
    const ui = getUi();
    if (ui && typeof ui.getSession === "function") {
      const s = ui.getSession();
      if (s) return s;
    }
    const api = getApi();
    if (api && typeof api.getSession === "function") {
      const s = api.getSession();
      if (s) return s;
    }
    return null;
  }

  function isLoggedIn() {
    const u = getCurrentUser();
    return Boolean(u && u.role && u.role !== "guest");
  }

  function readStorageArray(key) {
    try {
      const raw = window.localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }

  function writeStorageArray(key, arr) {
    try {
      window.localStorage.setItem(key, JSON.stringify(arr.map(String)));
    } catch {}
  }

  function showToast(message, type = "info") {
    const ui = getUi();
    if (ui && typeof ui.showToast === "function") {
      ui.showToast(message, type);
      return;
    }
    const container = document.getElementById("toastContainer") || document.querySelector(".toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast toast--${type === "danger" ? "error" : type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function toggleSectionState(sectionId, mainEls, mode) {
    const section = document.getElementById(sectionId);
    const list = (mainEls || []).filter(Boolean);
    const ui = getUi();

    if (mode === "ready" || mode === "normal") {
      if (ui && typeof ui.setStateView === "function" && section) {
        ui.setStateView(section, "normal");
      } else if (section) {
        section.classList.add("is-hidden");
      }
      list.forEach((el) => el.classList.remove("is-hidden"));
      return;
    }

    list.forEach((el) => el.classList.add("is-hidden"));
    if (ui && typeof ui.setStateView === "function" && section) {
      ui.setStateView(section, mode);
    } else if (section) {
      section.classList.remove("is-hidden");
    }
  }

  function formatTimer(seconds) {
    const safe = Math.max(0, Math.floor(Number(seconds) || 0));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function formatDateVi(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("vi-VN");
  }

  function normalizeOption(opt, idx) {
    const letter = LETTERS[idx] || String.fromCharCode(65 + idx);
    const raw = String(opt === undefined || opt === null ? "" : opt).trim();
    const cleaned = raw.replace(/^[A-D]\s*[.):]\s*/i, "");
    return { letter, text: cleaned || raw };
  }

  function normalizeNumericAnswer(raw) {
    return String(raw === undefined || raw === null ? "" : raw)
      .trim()
      .replace(/,/g, ".")
      .replace(/\s+/g, "");
  }

  function isShortAnswerMatch(userVal, keyVal) {
    const u = normalizeNumericAnswer(userVal);
    const k = normalizeNumericAnswer(keyVal);
    if (!u) return false;
    const un = Number(u);
    const kn = Number(k);
    if (Number.isFinite(un) && Number.isFinite(kn)) {
      return Math.abs(un - kn) < 1e-4;
    }
    return u.toLowerCase() === k.toLowerCase();
  }

  function toAsciiPdfText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .replace(/[^\x20-\x7E]/g, " ")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function buildPreviewPdfBlobUrl(pdfExam) {
    if (activePdfBlobUrl) {
      try {
        URL.revokeObjectURL(activePdfBlobUrl);
      } catch {}
      activePdfBlobUrl = null;
    }

    const solutionPage = Number(pdfExam?.solutionPage) || 0;
    const totalPages = Math.max(solutionPage || 2, 2);
    const title = toAsciiPdfText(pdfExam?.title || "De thi Toan THPT");
    const school = toAsciiPdfText(pdfExam?.school || "MathViz THPT");
    const year = toAsciiPdfText(pdfExam?.year || "2025-2026");
    const grade = toAsciiPdfText(pdfExam?.grade || "12");
    const term = toAsciiPdfText(pdfExam?.term || "THPT");
    const duration = toAsciiPdfText(pdfExam?.durationMinute || 90);
    const hasKey = Boolean(pdfExam?.answerKey);

    function makePageStream(lines) {
      const ops = ["BT", "/F1 13 Tf", "48 770 Td", "18 TL"];
      lines.forEach((line, i) => {
        if (i === 0) ops.push(`(${toAsciiPdfText(line)}) Tj`);
        else ops.push(`T* (${toAsciiPdfText(line)}) Tj`);
      });
      ops.push("ET");
      return ops.join("\n");
    }

    const pageContents = [];
    for (let p = 1; p <= totalPages; p++) {
      if (p === 1) {
        pageContents.push(
          makePageStream([
            `MATHVIZ THPT - DE THI MAU (TRANG ${p}/${totalPages})`,
            "------------------------------------------------------------",
            title,
            `Truong: ${school} | Nam hoc: ${year}`,
            `Khoi lop: ${grade} | Ky thi: ${term} | Thoi gian: ${duration} phut`,
            "",
            "CAU TRUC PHIEU TRA LOI CHUAN BO GD&DT (THANG DIEM 10):",
            "  Phan I  : 12 cau Trac nghiem nhieu lua chon (0.25d / cau = 3.0d)",
            "  Phan II : 4 cau Dung / Sai (moi cau 4 y a, b, c, d = 4.0d)",
            "            (1 y = 0.1d | 2 y = 0.25d | 3 y = 0.5d | 4 y = 1.0d)",
            "  Phan III: 6 cau Tra loi ngan (0.5d / cau = 3.0d)",
            "",
            hasKey
              ? "De nay DA CO dap an chuan de he thong tu dong cham diem."
              : "De nay se duoc gui Giao vien cham va nhan xet sau khi nop.",
            solutionPage
              ? `Trang loi giai chi tiet: Trang ${solutionPage} (bam 'Xem loi giai PDF').`
              : "Luu y: Bai thi danh cho muc dich xem truoc khi chua nap file goc.",
            "",
            `Duong dan file goc: ${pdfExam?.pdfPath || ""}`,
          ])
        );
      } else if (solutionPage && p === solutionPage) {
        const keyLines = [
          `TRANG LOI GIAI & DAP AN CHI TIET (TRANG ${p}/${totalPages})`,
          "------------------------------------------------------------",
          title,
          "",
        ];
        if (hasKey && pdfExam.answerKey) {
          const p1 = (pdfExam.answerKey.part1 || []).map((x, idx) => `${idx + 1}:${x}`).join("  ");
          keyLines.push("Phan I (12 TN): " + p1);
          keyLines.push("Phan II (4 D/S):");
          (pdfExam.answerKey.part2 || []).forEach((q, idx) => {
            const txt = (q.sub || []).map((b, j) => `${TF_SUB_LABELS[j]}) ${b ? "D" : "S"}`).join("  ");
            keyLines.push(`  Cau ${idx + 1}: ${txt}`);
          });
          keyLines.push("Phan III (6 TLN): " + (pdfExam.answerKey.part3 || []).map((x, idx) => `${idx + 1}:${x}`).join("  "));
        } else {
          keyLines.push("1. Chuyen doi cong thuc va xet dieu kien xac dinh truoc khi giai.");
          keyLines.push("2. Kiem tra ky cac truong hop bien va dau dao ham / tham so.");
          keyLines.push("3. Doi chieu ket qua o phieu ben phai va nop bai de GV nhan xet.");
        }
        pageContents.push(makePageStream(keyLines));
      } else {
        const midLines = [
          `NOI DUNG DE THI - TRANG ${p}/${totalPages}`,
          "------------------------------------------------------------",
          title,
          "",
          `Cau hoi minh hoa trang ${p}: Hay su dung phieu tra loi 3 phan ben phai`,
          "de ghi nhan dap an cho tung cau trong bo de nay.",
        ];
        if (p === totalPages && hasKey && pdfExam.answerKey && !solutionPage) {
          midLines.push("");
          midLines.push("THONG TIN: De co dap an tu dong cham khi nop bai.");
        }
        pageContents.push(makePageStream(midLines));
      }
    }

    const objects = [];
    const pageObjNums = [];
    // 1: Catalog, 2: Pages, 3: Font
    objects.push(null); // placeholder 1
    objects.push(null); // placeholder 2
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"); // 3

    for (let i = 0; i < totalPages; i++) {
      const contentNum = 4 + i * 2;
      const pageNum = contentNum + 1;
      const stream = pageContents[i];
      objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      objects.push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentNum} 0 R >>`
      );
      pageObjNums.push(`${pageNum} 0 R`);
    }

    objects[0] = "<< /Type /Catalog /Pages 2 0 R >>";
    objects[1] = `<< /Type /Pages /Kids [ ${pageObjNums.join(" ")} ] /Count ${totalPages} >>`;

    const encoder = new TextEncoder();
    const parts = ["%PDF-1.4\n"];
    let offset = encoder.encode(parts[0]).length;
    const offsets = [0];

    for (let i = 0; i < objects.length; i++) {
      offsets.push(offset);
      const chunk = `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
      parts.push(chunk);
      offset += encoder.encode(chunk).length;
    }

    const xrefOffset = offset;
    parts.push(`xref\n0 ${objects.length + 1}\n`);
    parts.push("0000000000 65535 f \n");
    for (let i = 1; i < offsets.length; i++) {
      parts.push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
    }
    parts.push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

    const blob = new Blob([parts.join("")], { type: "application/pdf" });
    activePdfBlobUrl = URL.createObjectURL(blob);
    return activePdfBlobUrl;
  }

  /* ==================== 1. index.html ==================== */
  async function initIndexPage() {
    const canvas = document.getElementById("heroGraph");
    if (!canvas) return;

    const sliderA = document.getElementById("sliderA");
    const sliderB = document.getElementById("sliderB");
    const sliderC = document.getElementById("sliderC");
    const sliderD = document.getElementById("sliderD");
    const valA = document.getElementById("valA");
    const valB = document.getElementById("valB");
    const valC = document.getElementById("valC");
    const valD = document.getElementById("valD");
    const label = document.getElementById("heroFnLabel");
    const extremaEl = document.getElementById("heroExtremaInfo");

    const drawHero = () => {
      const a = parseFloat(sliderA?.value ?? "1") || 0;
      const b = parseFloat(sliderB?.value ?? "0") || 0;
      const c = parseFloat(sliderC?.value ?? "-3") || 0;
      const d = parseFloat(sliderD?.value ?? "2") || 0;

      if (valA) valA.textContent = a;
      if (valB) valB.textContent = b;
      if (valC) valC.textContent = c;
      if (valD) valD.textContent = d;

      if (window.MathViz && window.MathVizG12) {
        const prep = window.MathViz.prepareCanvas(canvas, 340);
        if (prep) {
          window.MathVizG12.renderCubic(prep.ctx, prep.w, prep.h, { a, b, c, d });
        }
        if (label) {
          label.textContent = `Đồ thị mẫu: ${window.MathVizG12.formatFormula(a, b, c, d)}`;
        }
        if (extremaEl && typeof window.MathVizG12.getExtrema === "function") {
          const extrema = window.MathVizG12.getExtrema(a, b, c, d);
          if (Math.abs(a) < 1e-9) {
            extremaEl.textContent = "Trường hợp suy biến (a = 0): đồ thị không phải hàm bậc 3.";
          } else if (extrema.length === 2) {
            const fmt = (n) => window.MathViz.formatNum(n);
            extremaEl.textContent =
              `2 cực trị tự động: C₁(${fmt(extrema[0].x)}; ${fmt(extrema[0].y)}) • C₂(${fmt(extrema[1].x)}; ${fmt(extrema[1].y)})`;
          } else {
            extremaEl.textContent = "Δ' = b² − 3ac ≤ 0: Hàm số không có cực trị (đơn điệu trên ℝ).";
          }
        }
      }
    };

    [sliderA, sliderB, sliderC, sliderD].forEach((sl) => {
      sl?.addEventListener("input", drawHero);
    });
    window.addEventListener("resize", drawHero);
    drawHero();

    const kpiTopics = document.getElementById("homeKpiTopics");
    const kpiTools = document.getElementById("homeKpiTools");
    const kpiQuestions = document.getElementById("homeKpiQuestions");
    const kpiExams = document.getElementById("homeKpiExams");
    const kpiValues = document.querySelectorAll(".kpi-grid .kpi-value");

    const api = getApi();
    if (api) {
      try {
        const [topics, lessons, questions, exams, pdfExams] = await Promise.all([
          api.getAll("topics"),
          api.getAll("lessons"),
          api.getAll("questions"),
          api.getAll("exams"),
          api.getAll("pdfExams"),
        ]);
        const tEl = kpiTopics || kpiValues[0];
        const toolEl = kpiTools || kpiValues[1];
        const qEl = kpiQuestions || kpiValues[2];
        const eEl = kpiExams || kpiValues[3];

        if (tEl && Array.isArray(topics)) tEl.textContent = `${topics.length} Chuyên đề`;
        if (toolEl && Array.isArray(lessons)) toolEl.textContent = `${lessons.length} Công cụ 2D/3D`;
        if (qEl && Array.isArray(questions)) {
          const pdfCount = Array.isArray(pdfExams) ? pdfExams.length : 0;
          qEl.textContent = pdfCount > 0 ? `${questions.length} Câu • ${pdfCount} Đề PDF` : `${questions.length} Câu hỏi`;
        }
        if (eEl && Array.isArray(exams)) eEl.textContent = `${exams.length} Đề luyện & Thi 90p`;
      } catch {}
    }

    const loggedIn = isLoggedIn();
    const featuredIds = ["t-12-01", "t-12-04", "t-11-06"];
    const featuredCtas = document.querySelectorAll(".list-panel .list-row-actions a");
    featuredCtas.forEach((a, idx) => {
      const tid = a.getAttribute("data-topic-id") || featuredIds[idx] || "t-12-01";
      const target = `lesson-view.html?topicId=${encodeURIComponent(tid)}`;
      if (loggedIn) {
        a.href = target;
        a.textContent = "Học ngay →";
      } else {
        a.href = `login.html?next=${encodeURIComponent(target)}`;
        a.textContent = "Đăng nhập để học";
      }
    });
  }

  /* ==================== 2. topics.html ==================== */
  async function initTopicsPage() {
    const listEl = document.getElementById("topicsList");
    if (!listEl) return;

    const searchInput = document.getElementById("searchInput");
    const gradeFilter = document.getElementById("gradeFilter");
    const branchFilter = document.getElementById("branchFilter");
    const resetBtn = document.getElementById("resetFilterBtn");
    const emptyResetBtn = document.getElementById("emptyResetBtn");
    const savedBadge = document.getElementById("savedCountBadge");
    const statesEl = document.getElementById("topicsStates");

    let allTopics = [];
    let allLessons = [];
    let savedIds = readStorageArray(SAVED_TOPICS_KEY);
    const loggedIn = isLoggedIn();

    const updateSavedBadge = () => {
      if (!savedBadge) return;
      savedBadge.textContent = loggedIn
        ? `Đã lưu: ${savedIds.length} / ${allTopics.length} chương`
        : `${allTopics.length} chương chuẩn GDPT 2018`;
    };

    const syncBranchOptions = () => {
      if (!branchFilter || allTopics.length === 0) return;
      const current = branchFilter.value || "all";
      const branches = Array.from(
        new Set(allTopics.map((t) => String(t.branch || t.subject || "").trim()).filter(Boolean))
      );
      if (branches.length === 0) return;
      branchFilter.innerHTML =
        '<option value="all">Tất cả phân môn</option>' +
        branches.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join("");
      if (branches.includes(current) || current === "all") {
        branchFilter.value = current;
      }
    };

    const renderTopics = () => {
      const kw = (searchInput?.value || "").trim().toLowerCase();
      const grade = gradeFilter?.value || "all";
      const branch = branchFilter?.value || "all";

      const filtered = allTopics.filter((t) => {
        const topicBranch = String(t.branch || t.subject || "");
        const matchKw =
          !kw ||
          String(t.title || "").toLowerCase().includes(kw) ||
          String(t.description || "").toLowerCase().includes(kw) ||
          topicBranch.toLowerCase().includes(kw);
        const matchGrade =
          grade === "all" || String(t.grade || "").replace(/\D/g, "") === String(grade);
        const matchBranch = branch === "all" || topicBranch === branch;
        return matchKw && matchGrade && matchBranch;
      });

      if (filtered.length === 0) {
        listEl.innerHTML = "";
        toggleSectionState("topicsStates", [listEl], "empty");
        return;
      }

      toggleSectionState("topicsStates", [listEl], "ready");
      listEl.innerHTML = filtered
        .map((t) => {
          const tid = String(t.id);
          const isSaved = savedIds.includes(tid);
          const gradeNum = String(t.grade || "12").replace(/\D/g, "") || "12";
          const topicBranch = t.branch || t.subject || "Toán THPT";
          const topicLessons = allLessons
            .filter((l) => String(l.topicId) === tid)
            .sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));

          const roadmapHtml = topicLessons.length
            ? topicLessons
                .map(
                  (l) =>
                    `<li class="mt-2">• <strong>${escapeHtml(l.title)}</strong>${l.vizTitle ? ` <span class="badge badge-secondary">${escapeHtml(l.vizTitle)}</span>` : ""}</li>`
                )
                .join("")
            : '<li class="mt-2">• Bài học đang được Giáo viên cập nhật.</li>';

          const nextLessonUrl = `lesson-view.html?topicId=${encodeURIComponent(tid)}`;
          const quizUrl = `quiz-taking.html?topicId=${encodeURIComponent(tid)}`;

          const actionsHtml = loggedIn
            ? `
              <button type="button" class="btn btn-outline btn-sm" data-toggle-roadmap="${escapeHtml(tid)}">Xem lộ trình (${topicLessons.length})</button>
              <button type="button" class="btn btn-sm ${isSaved ? "btn-success" : "btn-outline"}" data-save-topic="${escapeHtml(tid)}">
                ${isSaved ? "✓ Đã lưu" : "+ Lưu lộ trình"}
              </button>
              <a href="${quizUrl}" class="btn btn-secondary btn-sm">Luyện đề</a>
              <a href="${nextLessonUrl}" class="btn btn-primary btn-sm">Vào học →</a>
            `
            : `
              <button type="button" class="btn btn-outline btn-sm" data-toggle-roadmap="${escapeHtml(tid)}">Xem lộ trình (${topicLessons.length} bài)</button>
              <a href="login.html?next=${encodeURIComponent(nextLessonUrl)}" class="btn btn-primary btn-sm">Đăng nhập để học</a>
            `;

          return `
            <article class="list-row list-row--stack">
              <div class="flex items-center justify-between flex-wrap gap-2" style="width:100%">
                <div style="flex:1;min-width:220px">
                  <div class="list-row-title">${escapeHtml(t.title)}</div>
                  <div class="list-row-meta">Lớp ${escapeHtml(gradeNum)} • ${escapeHtml(topicBranch)} • ${topicLessons.length} bài học — ${escapeHtml(t.description || "")}</div>
                </div>
                <div class="list-row-actions flex-wrap">${actionsHtml}</div>
              </div>
              <div id="roadmap-${escapeHtml(tid)}" class="is-hidden mt-2" style="width:100%;padding:12px 14px;background:#FFFFFF;border:1px solid var(--color-border);border-radius:var(--radius-md)">
                <div class="flex items-center justify-between flex-wrap gap-2">
                  <strong class="text-primary">Lộ trình bài học (${topicLessons.length} bài)</strong>
                  ${
                    loggedIn
                      ? `<a href="${nextLessonUrl}" class="btn btn-primary btn-sm">Bắt đầu học →</a>`
                      : `<a href="login.html?next=${encodeURIComponent(nextLessonUrl)}" class="btn btn-primary btn-sm">Đăng nhập để học ngay</a>`
                  }
                </div>
                <ul class="text-muted">${roadmapHtml}</ul>
              </div>
            </article>
          `;
        })
        .join("");
    };

    const resetFilters = () => {
      if (searchInput) searchInput.value = "";
      if (gradeFilter) gradeFilter.value = "all";
      if (branchFilter) branchFilter.value = "all";
      renderTopics();
    };

    listEl.addEventListener("click", (e) => {
      const roadmapBtn = e.target.closest("[data-toggle-roadmap]");
      if (roadmapBtn) {
        const id = roadmapBtn.getAttribute("data-toggle-roadmap");
        const box = document.getElementById(`roadmap-${id}`);
        if (box) {
          const hidden = box.classList.toggle("is-hidden");
          const countMatch = (roadmapBtn.textContent || "").match(/\(\d+[^)]*\)/);
          const suffix = countMatch ? ` ${countMatch[0]}` : "";
          roadmapBtn.textContent = hidden ? `Xem lộ trình${suffix}` : "Ẩn lộ trình";
        }
        return;
      }

      const saveBtn = e.target.closest("[data-save-topic]");
      if (!saveBtn) return;
      const id = String(saveBtn.getAttribute("data-save-topic"));
      if (savedIds.includes(id)) {
        savedIds = savedIds.filter((x) => x !== id);
        showToast("Đã bỏ lưu chuyên đề khỏi lộ trình.", "info");
      } else {
        savedIds.push(id);
        showToast("Đã lưu chuyên đề vào lộ trình!", "success");
      }
      writeStorageArray(SAVED_TOPICS_KEY, savedIds);
      updateSavedBadge();
      renderTopics();
    });

    searchInput?.addEventListener("input", renderTopics);
    gradeFilter?.addEventListener("change", renderTopics);
    branchFilter?.addEventListener("change", renderTopics);
    resetBtn?.addEventListener("click", resetFilters);
    emptyResetBtn?.addEventListener("click", resetFilters);

    const loadData = async () => {
      toggleSectionState("topicsStates", [listEl], "loading");
      try {
        const api = getApi();
        if (!api) throw new Error("API chưa sẵn sàng.");
        const [topicsRes, lessonsRes] = await Promise.all([
          api.getAll("topics"),
          api.getAll("lessons", { status: "published" }),
        ]);
        allTopics = (Array.isArray(topicsRes) ? topicsRes : [])
          .filter((t) => t.status !== "cancelled")
          .sort((a, b) => {
            const ga = Number(String(a.grade || 12).replace(/\D/g, "")) || 12;
            const gb = Number(String(b.grade || 12).replace(/\D/g, "")) || 12;
            if (ga !== gb) return ga - gb;
            return (Number(a.order) || 99) - (Number(b.order) || 99);
          });
        allLessons = Array.isArray(lessonsRes) ? lessonsRes : [];
        syncBranchOptions();
        updateSavedBadge();
        renderTopics();
      } catch {
        toggleSectionState("topicsStates", [listEl], "error");
      }
    };

    if (statesEl) {
      statesEl.querySelector(".state-card--error button")?.addEventListener("click", loadData);
    }

    await loadData();
  }

  /* ==================== 3. sample-library.html ==================== */
  async function initSampleLibraryPage() {
    const listEl = document.getElementById("sampleExamList");
    if (!listEl) return;

    const searchInput = document.getElementById("sampleSearchInput");
    const gradeFilter = document.getElementById("sampleGradeFilter");
    const termFilter = document.getElementById("sampleTermFilter");
    const resetBtn = document.getElementById("sampleResetBtn");
    const emptyResetBtn = document.getElementById("sampleEmptyResetBtn");
    const countBadge = document.getElementById("sampleCountBadge");
    const headerCta = document.getElementById("sampleHeaderCta");
    const statesEl = document.getElementById("sampleStates");
    const loggedIn = isLoggedIn();

    if (headerCta) {
      if (loggedIn) {
        headerCta.href = "mock-exam.html?mode=mcq";
        headerCta.textContent = "Vào phòng thi thử 50 câu →";
      } else {
        headerCta.href = `login.html?next=${encodeURIComponent("mock-exam.html")}`;
        headerCta.textContent = "Đăng nhập để thi thử 50 câu";
      }
    }

    let allPdfExams = [];

    const renderExams = () => {
      const kw = (searchInput?.value || "").trim().toLowerCase();
      const grade = gradeFilter?.value || "all";
      const term = termFilter?.value || "all";

      const filtered = allPdfExams.filter((ex) => {
        const haystack = [ex.title, ex.school, ex.year, ex.term, `lớp ${ex.grade}`].join(" ").toLowerCase();
        const matchKw = !kw || haystack.includes(kw);
        const matchGrade = grade === "all" || String(ex.grade) === String(grade);
        const matchTerm = term === "all" || String(ex.term) === String(term);
        return matchKw && matchGrade && matchTerm;
      });

      if (countBadge) {
        countBadge.textContent = `${filtered.length} / ${allPdfExams.length} đề PDF`;
      }

      if (filtered.length === 0) {
        listEl.innerHTML = "";
        toggleSectionState("sampleStates", [listEl], "empty");
        return;
      }

      toggleSectionState("sampleStates", [listEl], "ready");
      listEl.innerHTML = filtered
        .map((ex) => {
          const targetUrl = `mock-exam.html?pdfExamId=${encodeURIComponent(ex.id)}`;
          const ctaHref = loggedIn ? targetUrl : `login.html?next=${encodeURIComponent(targetUrl)}`;
          const ctaText = loggedIn ? "Làm đề thi này →" : "Đăng nhập thi thử";
          const hasKey = Boolean(ex.hasAnswerKey || ex.answerKey);
          const badges = [];
          if (hasKey) badges.push('<span class="badge badge-success">Có đáp án tự chấm</span>');
          if (ex.solutionPage) badges.push(`<span class="badge badge-secondary">Lời giải tr. ${escapeHtml(ex.solutionPage)}</span>`);
          if (!hasKey && !ex.solutionPage) badges.push('<span class="badge badge-primary">PDF chuẩn</span>');

          return `
            <article class="list-row">
              <div>
                <div class="list-row-title">${escapeHtml(ex.title)}</div>
                <div class="list-row-meta">Lớp ${escapeHtml(ex.grade)} • ${escapeHtml(ex.term)} • ${escapeHtml(ex.school || "THPT")} • ${escapeHtml(ex.durationMinute || 90)} phút (${escapeHtml(ex.year || "2025-2026")})</div>
              </div>
              <div class="list-row-actions flex-wrap">
                ${badges.join("")}
                <a href="${ctaHref}" class="btn btn-primary btn-sm">${ctaText}</a>
              </div>
            </article>
          `;
        })
        .join("");
    };

    const reset = () => {
      if (searchInput) searchInput.value = "";
      if (gradeFilter) gradeFilter.value = "all";
      if (termFilter) termFilter.value = "all";
      renderExams();
    };

    searchInput?.addEventListener("input", renderExams);
    gradeFilter?.addEventListener("change", renderExams);
    termFilter?.addEventListener("change", renderExams);
    resetBtn?.addEventListener("click", reset);
    emptyResetBtn?.addEventListener("click", reset);

    const loadData = async () => {
      toggleSectionState("sampleStates", [listEl], "loading");
      try {
        const api = getApi();
        if (!api) throw new Error("API chưa sẵn sàng.");
        const dbPdfExams = await api.getAll("pdfExams");
        allPdfExams = (Array.isArray(dbPdfExams) ? dbPdfExams : []).filter((e) => e.status !== "cancelled");
        renderExams();
      } catch {
        toggleSectionState("sampleStates", [listEl], "error");
      }
    };

    if (statesEl) {
      statesEl.querySelector(".state-card--error button")?.addEventListener("click", loadData);
    }

    await loadData();
  }

  /* ==================== 4. quiz-taking.html ==================== */
  async function initQuizPage() {
    const container = document.getElementById("quizContainer");
    if (!container) return;

    const timerBadge = document.getElementById("timerBadge");
    const submitBtn = document.getElementById("submitQuizBtn");
    const retryWrongBtn = document.getElementById("retryWrongBtn");
    const resultBanner = document.getElementById("resultBanner");
    const scoreText = document.getElementById("scoreText");
    const titleEl = document.getElementById("quizPageTitle");
    const subtitleEl = document.getElementById("quizPageSubtitle");
    const topicSelect = document.getElementById("quizTopicSelect");
    const statesEl = document.getElementById("quizStates");

    const params = new URLSearchParams(window.location.search);
    let selectedTopicId = params.get("topicId") || "";
    let allTopics = [];
    let allQuestions = [];
    let activeQuestions = [];
    let userAnswers = {};
    let submitted = false;
    let remainingSec = 15 * 60;
    let timerId = null;

    const startTimer = (seconds) => {
      if (timerId) clearInterval(timerId);
      remainingSec = seconds;
      if (timerBadge) {
        timerBadge.textContent = formatTimer(remainingSec);
        timerBadge.classList.remove("badge-danger");
        timerBadge.classList.add("badge-warning");
      }
      timerId = setInterval(() => {
        if (submitted || remainingSec <= 0) {
          clearInterval(timerId);
          if (!submitted && remainingSec <= 0) gradeQuiz(true);
          return;
        }
        remainingSec -= 1;
        if (timerBadge) {
          timerBadge.textContent = formatTimer(remainingSec);
          if (remainingSec <= 120) {
            timerBadge.classList.remove("badge-warning");
            timerBadge.classList.add("badge-danger");
          }
        }
      }, 1000);
    };

    const renderQuestions = () => {
      if (activeQuestions.length === 0) {
        container.innerHTML = "";
        toggleSectionState("quizStates", [container], "empty");
        if (submitBtn) submitBtn.disabled = true;
        return;
      }

      toggleSectionState("quizStates", [container], "ready");
      if (submitBtn) submitBtn.disabled = submitted;

      container.innerHTML = activeQuestions
        .map((q, idx) => {
          const qid = String(q.id);
          const chosen = userAnswers[qid] || "";
          const isCorrect = submitted && chosen === q.correctAnswer;
          const isWrong = submitted && chosen !== q.correctAnswer;
          const options = Array.isArray(q.options) ? q.options : [];

          return `
            <article class="card ${isCorrect ? "card--success" : isWrong ? "card--warning" : ""}">
              <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                <p class="font-semibold m-0">Câu ${idx + 1}: ${escapeHtml(q.content)}</p>
                ${
                  submitted
                    ? `<span class="badge ${isCorrect ? "badge-success" : "badge-danger"}">${isCorrect ? "Đúng" : "Sai"}</span>`
                    : `<span class="badge badge-primary">${escapeHtml(q.difficulty || "luyện tập")}</span>`
                }
              </div>
              <div class="form-row-2">
                ${options
                  .map((opt, optIdx) => {
                    const norm = normalizeOption(opt, optIdx);
                    const isPicked = chosen === norm.letter;
                    const isKey = submitted && norm.letter === q.correctAnswer;
                    const checked = isPicked ? "checked" : "";
                    const disabled = submitted ? "disabled" : "";
                    return `
                      <label class="list-row ${isKey ? "list-row--correct" : ""}" style="cursor:${submitted ? "default" : "pointer"}">
                        <span class="flex items-center gap-2">
                          <input type="radio" name="q_${escapeHtml(qid)}" value="${escapeHtml(norm.letter)}" ${checked} ${disabled}>
                          <span><strong>${escapeHtml(norm.letter)}.</strong> ${escapeHtml(norm.text)}</span>
                        </span>
                      </label>
                    `;
                  })
                  .join("")}
              </div>
              ${
                submitted && isWrong
                  ? `
                    <div class="tip-box mt-4">
                      <strong class="tip-box-title">Đáp án đúng: ${escapeHtml(q.correctAnswer)}</strong>
                      ${q.explanation ? `<p class="tip-box-text"><strong>Lời giải:</strong> ${escapeHtml(q.explanation)}</p>` : ""}
                      ${q.tip ? `<p class="tip-box-text"><strong>Mẹo giải nhanh:</strong> ${escapeHtml(q.tip)}</p>` : ""}
                      ${q.trap ? `<p class="tip-box-text"><strong>Bẫy thường gặp:</strong> ${escapeHtml(q.trap)}</p>` : ""}
                    </div>
                  `
                  : ""
              }
            </article>
          `;
        })
        .join("");
    };

    const gradeQuiz = async (autoSubmit = false) => {
      if (submitted || activeQuestions.length === 0) return;
      submitted = true;
      if (submitBtn) submitBtn.disabled = true;
      if (timerId) clearInterval(timerId);

      let correctCount = 0;
      const wrongList = [];
      const answerDetails = [];

      activeQuestions.forEach((q) => {
        const qid = String(q.id);
        const selected = userAnswers[qid] || null;
        const correct = String(q.correctAnswer || "").trim();
        const isCorrect = Boolean(correct) && selected === correct;
        answerDetails.push({
          questionId: q.id,
          topicId: q.topicId || selectedTopicId || "",
          selected,
          correct,
          isCorrect,
        });
        if (isCorrect) correctCount += 1;
        else wrongList.push(q);
      });

      const score = Math.round(((correctCount / activeQuestions.length) * 10) * 100) / 100;
      const api = getApi();
      const user = getCurrentUser();

      if (api) {
        try {
          await api.create("attempts", {
            studentId: user ? user.id : "u-01",
            examId: selectedTopicId ? `quiz-${selectedTopicId}` : "e-01",
            topicId: selectedTopicId || (activeQuestions[0] && activeQuestions[0].topicId) || "",
            examType: "quiz",
            score,
            autoScore: score,
            answers: answerDetails,
            teacherFeedback: "",
            submittedAt: new Date().toISOString(),
            status: "graded",
          });
        } catch (err) {
          showToast(err?.message || "Không thể lưu kết quả bài làm.", "error");
        }
      }

      resultBanner?.classList.remove("is-hidden");
      if (scoreText) {
        scoreText.textContent = `Kết quả: ${correctCount}/${activeQuestions.length} câu đúng (${score.toFixed(2)}/10)`;
      }
      if (wrongList.length > 0) {
        retryWrongBtn?.classList.remove("is-hidden");
        retryWrongBtn.textContent = `Làm lại ${wrongList.length} câu sai`;
      } else {
        retryWrongBtn?.classList.add("is-hidden");
      }

      renderQuestions();
      showToast(
        autoSubmit
          ? `Hết giờ! Đã tự động nộp bài: ${score.toFixed(2)}/10.`
          : `Đã chấm xong: ${correctCount}/${activeQuestions.length} câu đúng (${score.toFixed(2)}/10).`,
        "success"
      );
    };

    const startTopicQuiz = (topicId) => {
      selectedTopicId = topicId || "";
      submitted = false;
      userAnswers = {};
      resultBanner?.classList.add("is-hidden");
      retryWrongBtn?.classList.add("is-hidden");

      const pool = selectedTopicId
        ? allQuestions.filter((q) => String(q.topicId) === String(selectedTopicId))
        : allQuestions;
      activeQuestions = pool.slice(0, 10);

      const topicObj = allTopics.find((t) => String(t.id) === String(selectedTopicId));
      if (titleEl) {
        titleEl.textContent = topicObj
          ? `Đề luyện: ${topicObj.title} (${activeQuestions.length} câu)`
          : `Đề luyện tổng hợp (${activeQuestions.length} câu)`;
      }
      if (subtitleEl) {
        subtitleEl.textContent = "Chọn đáp án, nộp bài để chấm tức thì, khóa nộp trùng và xem lời giải câu sai.";
      }

      if (activeQuestions.length > 0) {
        startTimer(Math.max(5, activeQuestions.length * 3) * 60);
      } else if (timerId) {
        clearInterval(timerId);
      }
      renderQuestions();
    };

    container.addEventListener("change", (e) => {
      const input = e.target.closest('input[type="radio"]');
      if (!input || submitted) return;
      const qId = String(input.name).replace(/^q_/, "");
      userAnswers[qId] = input.value;
    });

    submitBtn?.addEventListener("click", () => gradeQuiz(false));

    retryWrongBtn?.addEventListener("click", () => {
      const wrongList = activeQuestions.filter((q) => userAnswers[String(q.id)] !== q.correctAnswer);
      if (wrongList.length === 0) return;
      activeQuestions = wrongList;
      userAnswers = {};
      submitted = false;
      resultBanner?.classList.add("is-hidden");
      retryWrongBtn?.classList.add("is-hidden");
      startTimer(wrongList.length * 180);
      renderQuestions();
      showToast(`Bắt đầu làm lại ${wrongList.length} câu sai.`, "info");
    });

    topicSelect?.addEventListener("change", () => {
      startTopicQuiz(topicSelect.value);
    });

    const loadData = async () => {
      toggleSectionState("quizStates", [container], "loading");
      try {
        const api = getApi();
        if (!api) throw new Error("API chưa sẵn sàng.");
        const [topicsRes, questionsRes] = await Promise.all([
          api.getAll("topics"),
          api.getAll("questions", { status: "active" }),
        ]);
        allTopics = Array.isArray(topicsRes) ? topicsRes : [];
        allQuestions = Array.isArray(questionsRes) ? questionsRes : [];

        if (topicSelect) {
          const topicsWithQuestions = allTopics.filter((t) =>
            allQuestions.some((q) => String(q.topicId) === String(t.id))
          );
          topicSelect.innerHTML =
            '<option value="">Tất cả chuyên đề (Tổng hợp)</option>' +
            topicsWithQuestions
              .map((t) => `<option value="${escapeHtml(t.id)}">Lớp ${escapeHtml(t.grade)} — ${escapeHtml(t.title)}</option>`)
              .join("");
          topicSelect.value = selectedTopicId;
        }

        if (!selectedTopicId) {
          activeQuestions = allQuestions.slice(0, 5);
          if (titleEl) titleEl.textContent = `Đề luyện nhanh tổng hợp (${activeQuestions.length} câu)`;
          startTimer(15 * 60);
          renderQuestions();
        } else {
          startTopicQuiz(selectedTopicId);
        }
      } catch {
        toggleSectionState("quizStates", [container], "error");
      }
    };

    if (statesEl) {
      statesEl.querySelector(".state-card--error button")?.addEventListener("click", loadData);
    }

    await loadData();
  }

  /* ==================== 5. mock-exam.html ==================== */
  async function initMockExamPage() {
    const omrGrid = document.getElementById("omrGrid");
    const pdfPanel = document.getElementById("pdfExamPanel");
    if (!omrGrid || !pdfPanel) return;

    const modePdfBtn = document.getElementById("modePdfBtn");
    const modeMcqBtn = document.getElementById("modeMcqBtn");
    const mcqPanel = document.getElementById("mcqExamPanel");

    const pdfGradeFilter = document.getElementById("pdfExamGradeFilter");
    const pdfTermFilter = document.getElementById("pdfExamTermFilter");
    const pdfExamSelect = document.getElementById("pdfExamSelect");
    const jumpSolutionBtn = document.getElementById("jumpSolutionBtn");
    const openRawPdfLink = document.getElementById("openRawPdfLink");
    const mockPdfFrame = document.getElementById("mockPdfFrame");
    const mockPdfNotice = document.getElementById("mockPdfNotice");
    const pdfAnswerSheet = document.getElementById("pdfAnswerSheet");
    const submitPdfExamBtn = document.getElementById("submitPdfExamBtn");

    const mcqPagination = document.getElementById("mcqPagination");
    const mcqQuestionsList = document.getElementById("mcqQuestionsList");
    const timerEl = document.getElementById("examTimer");
    const answeredEl = document.getElementById("answeredCount");
    const submitTopBtn = document.getElementById("submitExamBtn");
    const resultBox = document.getElementById("examResult");
    const scoreTitle = document.getElementById("examScoreTitle");
    const scoreMeta = document.getElementById("examScoreMeta");

    const params = new URLSearchParams(window.location.search);
    const paramPdfId = params.get("pdfExamId") || "";
    const paramMode = params.get("mode") || "";

    let currentMode = paramMode === "mcq" && !paramPdfId ? "mcq" : "pdf";
    let allPdfExams = [];
    let currentPdfExam = null;
    let pdfSubmitted = false;
    let pdfAnswers = { part1: {}, part2: {}, part3: {} };

    let allQuestions = [];
    const perPage = 10;
    let currentPage = 1;
    let mcqAnswers = {};
    let mcqSubmitted = false;
    let remainingSec = 90 * 60;
    let timerId = null;

    const countPdfAnswered = () => {
      const p1 = Object.values(pdfAnswers.part1).filter(Boolean).length;
      let p2 = 0;
      for (let q = 1; q <= 4; q++) {
        const sub = pdfAnswers.part2[q] || {};
        if (Object.keys(sub).length > 0) p2 += 1;
      }
      const p3 = Object.values(pdfAnswers.part3).filter((v) => String(v || "").trim() !== "").length;
      return { p1, p2, p3, total: p1 + p2 + p3 };
    };

    const updateAnsweredBadge = () => {
      if (!answeredEl) return;
      if (currentMode === "pdf") {
        const c = countPdfAnswered();
        answeredEl.textContent = `Đã làm: ${c.total} / 22 (TN ${c.p1}/12 • Đ/S ${c.p2}/4 • TLN ${c.p3}/6)`;
      } else {
        const done = Object.values(mcqAnswers).filter(Boolean).length;
        answeredEl.textContent = `Đã tô: ${done} / ${allQuestions.length}`;
      }
    };

    const switchMode = (mode) => {
      currentMode = mode === "mcq" ? "mcq" : "pdf";
      const isPdf = currentMode === "pdf";
      pdfPanel.classList.toggle("is-hidden", !isPdf);
      mcqPanel?.classList.toggle("is-hidden", isPdf);
      modePdfBtn?.classList.toggle("btn-primary", isPdf);
      modePdfBtn?.classList.toggle("btn-secondary", !isPdf);
      modeMcqBtn?.classList.toggle("btn-primary", !isPdf);
      modeMcqBtn?.classList.toggle("btn-secondary", isPdf);
      if (submitTopBtn) {
        submitTopBtn.disabled = isPdf ? pdfSubmitted : mcqSubmitted;
        submitTopBtn.textContent = isPdf ? "Nộp bài PDF" : "Nộp bài 50 câu";
      }
      updateAnsweredBadge();
    };

    const renderPdfSheet = () => {
      if (!pdfAnswerSheet) return;
      const part1Html = Array.from({ length: 12 }, (_, i) => {
        const qNum = i + 1;
        const picked = pdfAnswers.part1[qNum] || "";
        return `
          <div class="list-row">
            <strong>Câu ${qNum}</strong>
            <div class="flex gap-2 flex-wrap">
              ${LETTERS.map(
                (opt) =>
                  `<label class="check-label"><input type="radio" name="pdf_p1_${qNum}" value="${opt}" ${picked === opt ? "checked" : ""} ${pdfSubmitted ? "disabled" : ""}> ${opt}</label>`
              ).join("")}
            </div>
          </div>
        `;
      }).join("");

      const part2Html = Array.from({ length: 4 }, (_, i) => {
        const qNum = i + 1;
        const subMap = pdfAnswers.part2[qNum] || {};
        return `
          <div class="tf-card">
            <strong>Câu ${qNum} (Đúng / Sai — 4 ý)</strong>
            ${TF_SUB_LABELS.map((sub, j) => {
              const val = subMap[j];
              return `
                <div class="tf-statement">
                  <span>Ý ${sub})</span>
                  <div class="tf-options">
                    <button type="button" class="tf-option-btn ${val === true ? "is-selected" : ""}" data-tf-q="${qNum}" data-tf-s="${j}" data-tf-v="true" ${pdfSubmitted ? "disabled" : ""}>Đúng</button>
                    <button type="button" class="tf-option-btn ${val === false ? "is-selected" : ""}" data-tf-q="${qNum}" data-tf-s="${j}" data-tf-v="false" ${pdfSubmitted ? "disabled" : ""}>Sai</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `;
      }).join("");

      const part3Html = Array.from({ length: 6 }, (_, i) => {
        const qNum = i + 1;
        const val = pdfAnswers.part3[qNum] || "";
        return `
          <label class="short-answer-item">
            <strong class="form-label">Câu ${qNum}</strong>
            <input type="text" class="short-answer-input" data-tln-q="${qNum}" value="${escapeHtml(val)}" placeholder="VD: 4.5" ${pdfSubmitted ? "disabled" : ""}>
          </label>
        `;
      }).join("");

      pdfAnswerSheet.innerHTML = `
        <div class="sheet-section">
          <div class="sheet-section-header">
            <h3 class="sheet-section-title">Phần I: 12 câu Trắc nghiệm (3.0đ)</h3>
            <span class="badge badge-primary">0.25đ / câu</span>
          </div>
          <div class="form-stack">${part1Html}</div>
        </div>
        <div class="sheet-section">
          <div class="sheet-section-header">
            <h3 class="sheet-section-title">Phần II: 4 câu Đúng / Sai (4.0đ)</h3>
            <span class="badge badge-secondary">1→0.1 | 2→0.25 | 3→0.5 | 4→1.0</span>
          </div>
          <div class="form-stack">${part2Html}</div>
        </div>
        <div class="sheet-section">
          <div class="sheet-section-header">
            <h3 class="sheet-section-title">Phần III: 6 câu Trả lời ngắn (3.0đ)</h3>
            <span class="badge badge-warning">0.5đ / câu</span>
          </div>
          <div class="short-answer-grid">${part3Html}</div>
        </div>
      `;
    };

    const loadSelectedPdf = (exam) => {
      currentPdfExam = exam || null;
      pdfSubmitted = false;
      pdfAnswers = { part1: {}, part2: {}, part3: {} };
      if (submitPdfExamBtn) submitPdfExamBtn.disabled = false;
      if (submitTopBtn && currentMode === "pdf") submitTopBtn.disabled = false;
      resultBox?.classList.add("is-hidden");

      if (!currentPdfExam) {
        if (mockPdfFrame) mockPdfFrame.src = "about:blank";
        if (mockPdfNotice) mockPdfNotice.textContent = "Không có đề PDF phù hợp với bộ lọc.";
        if (jumpSolutionBtn) jumpSolutionBtn.disabled = true;
        renderPdfSheet();
        updateAnsweredBadge();
        return;
      }

      const blobUrl = buildPreviewPdfBlobUrl(currentPdfExam);
      if (mockPdfFrame) {
        mockPdfFrame.src = `${blobUrl}#page=1`;
      }
      if (jumpSolutionBtn) {
        const hasSol = Boolean(currentPdfExam.solutionPage);
        jumpSolutionBtn.disabled = !hasSol;
        jumpSolutionBtn.textContent = hasSol
          ? `Xem lời giải PDF (tr. ${currentPdfExam.solutionPage})`
          : "Chưa có trang lời giải";
      }
      if (openRawPdfLink) {
        openRawPdfLink.href = currentPdfExam.pdfPath || "#";
        openRawPdfLink.classList.toggle("is-hidden", !currentPdfExam.pdfPath);
      }
      if (mockPdfNotice) {
        const statusTxt = currentPdfExam.answerKey
          ? "Có đáp án chuẩn (tự chấm thang 10 ngay khi nộp)."
          : "Chưa có đáp án tự động (nộp để Giáo viên chấm & nhận xét).";
        mockPdfNotice.textContent = `${currentPdfExam.title} • ${currentPdfExam.durationMinute || 90} phút • ${statusTxt}`;
      }

      renderPdfSheet();
      updateAnsweredBadge();
    };

    const renderPdfSelect = (preferredId) => {
      const g = pdfGradeFilter?.value || "all";
      const t = pdfTermFilter?.value || "all";
      const filtered = allPdfExams.filter(
        (ex) => (g === "all" || String(ex.grade) === String(g)) && (t === "all" || String(ex.term) === String(t))
      );
      if (pdfExamSelect) {
        pdfExamSelect.innerHTML = filtered
          .map((ex) => `<option value="${escapeHtml(ex.id)}">${escapeHtml(ex.title)}</option>`)
          .join("");
      }
      const chosen =
        filtered.find((ex) => preferredId && String(ex.id) === String(preferredId)) ||
        filtered[0] ||
        null;
      if (chosen && pdfExamSelect) pdfExamSelect.value = chosen.id;
      loadSelectedPdf(chosen);
    };

    pdfAnswerSheet?.addEventListener("change", (e) => {
      const radio = e.target.closest('input[type="radio"]');
      if (radio && !pdfSubmitted && String(radio.name).startsWith("pdf_p1_")) {
        const qNum = Number(radio.name.replace("pdf_p1_", ""));
        pdfAnswers.part1[qNum] = radio.value;
        updateAnsweredBadge();
      }
    });

    pdfAnswerSheet?.addEventListener("input", (e) => {
      const inp = e.target.closest("[data-tln-q]");
      if (!inp || pdfSubmitted) return;
      const qNum = Number(inp.getAttribute("data-tln-q"));
      pdfAnswers.part3[qNum] = inp.value;
      updateAnsweredBadge();
    });

    pdfAnswerSheet?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tf-q]");
      if (!btn || pdfSubmitted) return;
      const qNum = Number(btn.getAttribute("data-tf-q"));
      const subIdx = Number(btn.getAttribute("data-tf-s"));
      const val = btn.getAttribute("data-tf-v") === "true";
      if (!pdfAnswers.part2[qNum]) pdfAnswers.part2[qNum] = {};
      pdfAnswers.part2[qNum][subIdx] = val;

      const row = btn.closest(".tf-options");
      row?.querySelectorAll(".tf-option-btn").forEach((b) => {
        b.classList.toggle("is-selected", b === btn);
      });
      updateAnsweredBadge();
    });

    const submitPdfExam = async () => {
      if (pdfSubmitted || !currentPdfExam) return;
      pdfSubmitted = true;
      if (submitPdfExamBtn) submitPdfExamBtn.disabled = true;
      if (submitTopBtn && currentMode === "pdf") submitTopBtn.disabled = true;

      const key = currentPdfExam.answerKey || null;
      const answerRecords = [];
      let p1Score = 0;
      let p2Score = 0;
      let p3Score = 0;
      let p1Correct = 0;
      let p3Correct = 0;

      for (let i = 0; i < 12; i++) {
        const sel = pdfAnswers.part1[i + 1] || null;
        const cor = key && Array.isArray(key.part1) ? key.part1[i] : null;
        const ok = key ? sel === cor : false;
        if (ok) {
          p1Correct += 1;
          p1Score += 0.25;
        }
        answerRecords.push({ part: "I", label: `Câu ${i + 1} (TN)`, selected: sel, correct: cor, isCorrect: ok });
      }

      for (let i = 0; i < 4; i++) {
        const subObj = pdfAnswers.part2[i + 1] || {};
        const keySub = key && Array.isArray(key.part2) && key.part2[i] ? key.part2[i].sub : null;
        let subCorrect = 0;
        const selLabel = TF_SUB_LABELS.map((_, j) =>
          subObj[j] === true ? "Đ" : subObj[j] === false ? "S" : "_"
        ).join("-");
        const corLabel = keySub
          ? keySub.map((b) => (b ? "Đ" : "S")).join("-")
          : null;
        if (keySub) {
          for (let j = 0; j < 4; j++) {
            if (subObj[j] === keySub[j]) subCorrect += 1;
          }
          p2Score += TF_SCORE_MAP[subCorrect] || 0;
        }
        answerRecords.push({
          part: "II",
          label: `Câu ${i + 1} (Đ/S)`,
          selected: selLabel,
          correct: corLabel,
          isCorrect: keySub ? subCorrect === 4 : false,
        });
      }

      for (let i = 0; i < 6; i++) {
        const sel = String(pdfAnswers.part3[i + 1] || "").trim();
        const cor = key && Array.isArray(key.part3) ? String(key.part3[i] ?? "") : null;
        const ok = key ? isShortAnswerMatch(sel, cor) : false;
        if (ok) {
          p3Correct += 1;
          p3Score += 0.5;
        }
        answerRecords.push({ part: "III", label: `Câu ${i + 1} (TLN)`, selected: sel || null, correct: cor, isCorrect: ok });
      }

      const totalScore = key ? Math.round((p1Score + p2Score + p3Score) * 100) / 100 : 0;
      const api = getApi();
      const user = getCurrentUser();
      if (api) {
        try {
          await api.create("attempts", {
            studentId: user ? user.id : "u-01",
            examId: currentPdfExam.id,
            examType: "pdf_exam",
            score: totalScore,
            autoScore: key ? totalScore : null,
            answers: answerRecords,
            teacherFeedback: "",
            submittedAt: new Date().toISOString(),
            status: "pending_review",
          });
        } catch (err) {
          showToast(err?.message || "Không thể lưu bài làm PDF.", "error");
        }
      }

      renderPdfSheet();
      resultBox?.classList.remove("is-hidden");
      if (key) {
        if (scoreTitle) scoreTitle.textContent = `Điểm tự chấm đề PDF: ${totalScore.toFixed(2)} / 10.0`;
        if (scoreMeta) {
          scoreMeta.textContent = `Đề: ${currentPdfExam.title} • Phần I: ${p1Correct}/12 (${p1Score.toFixed(2)}đ) • Phần II: ${p2Score.toFixed(2)}/4.0đ • Phần III: ${p3Correct}/6 (${p3Score.toFixed(2)}đ). Đã lưu chờ Giáo viên nhận xét.`;
        }
        showToast(`Đã chấm đề PDF: ${totalScore.toFixed(2)}/10!`, "success");
      } else {
        if (scoreTitle) scoreTitle.textContent = "Đã nộp bài PDF — Chờ Giáo viên chấm";
        if (scoreMeta) scoreMeta.textContent = `Đề: ${currentPdfExam.title}. Phiếu trả lời 3 phần đã được gửi về mục Quản lý đề & chấm của Giáo viên.`;
        showToast("Đã nộp phiếu trả lời 3 phần cho Giáo viên chấm!", "success");
      }
    };

    pdfGradeFilter?.addEventListener("change", () => renderPdfSelect());
    pdfTermFilter?.addEventListener("change", () => renderPdfSelect());
    pdfExamSelect?.addEventListener("change", () => {
      const found = allPdfExams.find((ex) => String(ex.id) === String(pdfExamSelect.value));
      loadSelectedPdf(found || null);
    });
    jumpSolutionBtn?.addEventListener("click", () => {
      const solPage = Number(currentPdfExam?.solutionPage) || 0;
      if (!solPage || !mockPdfFrame) {
        showToast("Đề này chưa có thông tin trang lời giải PDF.", "warning");
        return;
      }
      const base = (mockPdfFrame.src || "").split("#")[0];
      if (base) mockPdfFrame.src = `${base}#page=${solPage}`;
      showToast(`Đã nhảy tới trang lời giải (#page=${solPage}).`, "info");
    });
    submitPdfExamBtn?.addEventListener("click", submitPdfExam);

    // Chế độ 2: 50 câu hỏi thật phân trang 10 câu/trang + OMR 50 ô
    const renderMcqPage = () => {
      if (!mcqQuestionsList || !mcqPagination) return;
      const total = allQuestions.length;
      const start = (currentPage - 1) * perPage;
      const end = Math.min(total, start + perPage);

      mcqQuestionsList.innerHTML = allQuestions
        .slice(start, end)
        .map((q, idx) => {
          const qNum = start + idx + 1;
          const picked = mcqAnswers[qNum] || "";
          const options = Array.isArray(q.options) ? q.options : [];
          const isCorrect = mcqSubmitted && picked === q.correctAnswer;
          const isWrong = mcqSubmitted && picked !== q.correctAnswer;
          return `
            <div id="mcq_q_${qNum}" class="list-row list-row--stack ${isCorrect ? "list-row--correct" : ""}">
              <div class="flex items-center justify-between flex-wrap gap-2" style="width:100%">
                <strong style="overflow-wrap:anywhere;min-width:0;flex:1">Câu ${qNum}: ${escapeHtml(q.content)}</strong>
                ${mcqSubmitted ? `<span class="badge ${isCorrect ? "badge-success" : "badge-danger"}">${isCorrect ? "Đúng" : `Đáp án ${escapeHtml(q.correctAnswer)}`}</span>` : ""}
              </div>
              <div class="form-row-2 mt-2" style="width:100%">
                ${options
                  .map((opt, optIdx) => {
                    const norm = normalizeOption(opt, optIdx);
                    return `
                      <label class="check-label">
                        <input type="radio" name="mcq_q_${qNum}" value="${escapeHtml(norm.letter)}" ${picked === norm.letter ? "checked" : ""} ${mcqSubmitted ? "disabled" : ""}>
                        <span><strong>${escapeHtml(norm.letter)}.</strong> ${escapeHtml(norm.text)}</span>
                      </label>
                    `;
                  })
                  .join("")}
              </div>
              ${isWrong && q.explanation ? `<p class="form-hint mt-2"><strong>Lời giải:</strong> ${escapeHtml(q.explanation)}</p>` : ""}
            </div>
          `;
        })
        .join("");

      const totalPages = Math.max(1, Math.ceil(total / perPage));
      mcqPagination.innerHTML = Array.from({ length: totalPages }, (_, i) => {
        const p = i + 1;
        return `<button type="button" class="btn btn-sm ${p === currentPage ? "btn-primary" : "btn-outline"}" data-mcq-page="${p}">Trang ${p}</button>`;
      }).join("");
    };

    const renderOmrGrid = () => {
      omrGrid.innerHTML = allQuestions
        .map((_, idx) => {
          const qNum = idx + 1;
          const picked = mcqAnswers[qNum] || "";
          return `
            <div class="list-row list-row--stack ${picked ? "card--info" : ""}" data-omr-jump="${qNum}" style="padding:8px 10px;cursor:pointer">
              <strong style="font-size:0.8rem">Câu ${qNum}${picked ? ` (${escapeHtml(picked)})` : ""}</strong>
              <div class="flex gap-2 flex-wrap">
                ${LETTERS.map(
                  (opt) =>
                    `<label class="check-label" style="font-size:0.78rem"><input type="radio" name="omr_${qNum}" value="${opt}" ${picked === opt ? "checked" : ""} ${mcqSubmitted ? "disabled" : ""}> ${opt}</label>`
                ).join("")}
              </div>
            </div>
          `;
        })
        .join("");
    };

    mcqPagination?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mcq-page]");
      if (!btn) return;
      currentPage = Number(btn.getAttribute("data-mcq-page"));
      renderMcqPage();
    });

    mcqQuestionsList?.addEventListener("change", (e) => {
      const input = e.target.closest('input[type="radio"]');
      if (!input || mcqSubmitted) return;
      const qNum = Number(String(input.name).replace("mcq_q_", ""));
      mcqAnswers[qNum] = input.value;
      renderOmrGrid();
      updateAnsweredBadge();
    });

    omrGrid.addEventListener("click", (e) => {
      if (e.target.closest('input[type="radio"], label')) return;
      const card = e.target.closest("[data-omr-jump]");
      if (!card) return;
      const qNum = Number(card.getAttribute("data-omr-jump"));
      const targetPage = Math.ceil(qNum / perPage);
      if (targetPage !== currentPage) {
        currentPage = targetPage;
        renderMcqPage();
      }
      document.getElementById(`mcq_q_${qNum}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    omrGrid.addEventListener("change", (e) => {
      const input = e.target.closest('input[type="radio"]');
      if (!input || mcqSubmitted) return;
      const qNum = Number(String(input.name).replace("omr_", ""));
      mcqAnswers[qNum] = input.value;
      const targetPage = Math.ceil(qNum / perPage);
      if (targetPage !== currentPage) currentPage = targetPage;
      renderMcqPage();
      renderOmrGrid();
      updateAnsweredBadge();
    });

    const submitMcqExam = async (force = false) => {
      if (mcqSubmitted) return;
      const total = allQuestions.length;
      const answeredCount = Object.values(mcqAnswers).filter(Boolean).length;

      if (!force && answeredCount < total) {
        if (!submitTopBtn?.dataset.warned) {
          if (submitTopBtn) submitTopBtn.dataset.warned = "1";
          showToast(`Bạn còn ${total - answeredCount} câu bỏ trống. Bấm "Nộp bài" lần nữa để xác nhận.`, "warning");
          return;
        }
      }

      mcqSubmitted = true;
      if (submitTopBtn) {
        submitTopBtn.disabled = true;
        delete submitTopBtn.dataset.warned;
      }
      if (timerId) clearInterval(timerId);

      let correct = 0;
      const answerDetails = allQuestions.map((q, idx) => {
        const qNum = idx + 1;
        const selected = mcqAnswers[qNum] || null;
        const isCorrect = selected === q.correctAnswer;
        if (isCorrect) correct += 1;
        return {
          questionId: q.id,
          topicId: q.topicId || "",
          selected,
          correct: q.correctAnswer,
          isCorrect,
        };
      });

      const score = total > 0 ? Math.round(((correct / total) * 10) * 100) / 100 : 0;
      const api = getApi();
      const user = getCurrentUser();
      if (api) {
        try {
          await api.create("attempts", {
            studentId: user ? user.id : "u-01",
            examId: "e-06",
            examType: "mock_exam",
            score,
            autoScore: score,
            answers: answerDetails,
            teacherFeedback: "",
            submittedAt: new Date().toISOString(),
            status: "graded",
          });
        } catch (err) {
          showToast(err?.message || "Không thể lưu kết quả thi thử.", "error");
        }
      }

      renderMcqPage();
      renderOmrGrid();
      resultBox?.classList.remove("is-hidden");
      if (scoreTitle) scoreTitle.textContent = `Điểm quy đổi THPT: ${score.toFixed(2)} / 10.0`;
      if (scoreMeta) scoreMeta.textContent = `Số câu đúng: ${correct}/${total} • Đã tô: ${answeredCount}/${total}`;
      showToast(`Đã nộp bài thi thử 50 câu! Điểm: ${score.toFixed(2)}/10.`, "success");
    };

    modePdfBtn?.addEventListener("click", () => switchMode("pdf"));
    modeMcqBtn?.addEventListener("click", () => switchMode("mcq"));
    submitTopBtn?.addEventListener("click", () => {
      if (currentMode === "pdf") submitPdfExam();
      else submitMcqExam(false);
    });

    const startExamTimer = () => {
      if (timerId) clearInterval(timerId);
      timerId = setInterval(() => {
        if (remainingSec <= 0) {
          clearInterval(timerId);
          if (currentMode === "mcq" && !mcqSubmitted) submitMcqExam(true);
          return;
        }
        remainingSec -= 1;
        if (timerEl) timerEl.textContent = formatTimer(remainingSec);
      }, 1000);
    };

    try {
      const api = getApi();
      if (!api) throw new Error("API chưa sẵn sàng.");
      const [pdfRes, qRes] = await Promise.all([
        api.getAll("pdfExams"),
        api.getAll("questions", { status: "active" }),
      ]);
      allPdfExams = (Array.isArray(pdfRes) ? pdfRes : []).filter((e) => e.status !== "cancelled");
      allQuestions = (Array.isArray(qRes) ? qRes : []).slice(0, 50);

      if (paramPdfId) {
        const target = allPdfExams.find((ex) => String(ex.id) === String(paramPdfId));
        if (target) {
          if (pdfGradeFilter) pdfGradeFilter.value = String(target.grade);
          if (pdfTermFilter) pdfTermFilter.value = String(target.term);
        }
      }

      renderPdfSelect(paramPdfId);
      renderMcqPage();
      renderOmrGrid();
      switchMode(currentMode);
      startExamTimer();
    } catch {
      toggleSectionState("mockExamStates", [pdfPanel, mcqPanel], "error");
    }
  }

  /* ==================== 6. my-progress.html ==================== */
  async function initProgressPage() {
    const historyList = document.getElementById("attemptHistoryList");
    const statesEl = document.getElementById("progressStates");
    if (!historyList || !statesEl) return;

    const avgEl = document.getElementById("progAvgScore") || document.querySelectorAll(".kpi-card .kpi-value")[0];
    const doneEl = document.getElementById("progLessonsDone") || document.querySelectorAll(".kpi-card .kpi-value")[1];
    const accEl = document.getElementById("progAccuracy") || document.querySelectorAll(".kpi-card .kpi-value")[2];
    const weakEl = document.getElementById("progWeakTopic") || document.querySelectorAll(".kpi-card .kpi-value")[3];
    const scoreChart = document.getElementById("scoreChart") || document.querySelector(".progress-chart");
    const topicAccuracyList = document.getElementById("topicAccuracyList");

    const api = getApi();
    if (!api) return;

    const loadData = async () => {
      toggleSectionState("progressStates", [historyList], "loading");
      try {
        const [attemptsRaw, lessons, questions, topics, exams, pdfExams] = await Promise.all([
          api.getAll("attempts"),
          api.getAll("lessons"),
          api.getAll("questions"),
          api.getAll("topics"),
          api.getAll("exams"),
          api.getAll("pdfExams"),
        ]);

        const user = getCurrentUser();
        const studentAttempts = (Array.isArray(attemptsRaw) ? attemptsRaw : [])
          .filter((a) => !user || user.role !== "student" || String(a.studentId) === String(user.id))
          .sort((a, b) => new Date(b.submittedAt || b.createdAt || 0) - new Date(a.submittedAt || a.createdAt || 0));

        const questionMap = new Map((questions || []).map((q) => [String(q.id), q]));
        const topicMap = new Map((topics || []).map((t) => [String(t.id), t]));
        const examTitleMap = new Map();
        (exams || []).forEach((e) => examTitleMap.set(String(e.id), e.title));
        (pdfExams || []).forEach((e) => examTitleMap.set(String(e.id), e.title));

        // Tính KPI 1: Điểm TB
        if (avgEl) {
          if (studentAttempts.length > 0) {
            const avg = studentAttempts.reduce((sum, a) => sum + (Number(a.score) || 0), 0) / studentAttempts.length;
            avgEl.textContent = avg.toFixed(2);
          } else {
            avgEl.textContent = "0.0";
          }
        }

        // Tính KPI 2: Bài giảng đã hoàn thành
        if (doneEl && Array.isArray(lessons)) {
          const doneCount = lessons.filter((l) => l.completed === true).length;
          doneEl.textContent = `${doneCount} / ${lessons.length}`;
        }

        // Phân tích đúng/sai theo từng câu & chuyên đề
        let totalAns = 0;
        let correctAns = 0;
        const topicStats = new Map();

        studentAttempts.forEach((a) => {
          (Array.isArray(a.answers) ? a.answers : []).forEach((ans) => {
            totalAns += 1;
            if (ans.isCorrect) correctAns += 1;
            const q = ans.questionId ? questionMap.get(String(ans.questionId)) : null;
            const tid = String(ans.topicId || q?.topicId || a.topicId || "");
            if (tid && topicMap.has(tid)) {
              const cur = topicStats.get(tid) || { topic: topicMap.get(tid), total: 0, correct: 0 };
              cur.total += 1;
              if (ans.isCorrect) cur.correct += 1;
              topicStats.set(tid, cur);
            }
          });
        });

        const accuracyPct = totalAns > 0 ? Math.round((correctAns / totalAns) * 100) : 0;
        if (accEl) accEl.textContent = `${accuracyPct}%`;

        const topicRows = Array.from(topicStats.values())
          .map((row) => ({ ...row, pct: row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0 }))
          .sort((a, b) => a.pct - b.pct);

        if (weakEl) {
          weakEl.textContent = topicRows.length > 0 ? topicRows[0].topic.title.replace(/^Chương\s+[IVX\d]+:\s*/i, "") : "Chưa có dữ liệu";
        }

        // Render biểu đồ điểm số (tối đa 6 lần gần nhất, từ cũ → mới)
        if (scoreChart) {
          const recent = studentAttempts.slice(0, 6).reverse();
          if (recent.length === 0) {
            scoreChart.innerHTML = '<p class="text-muted">Chưa có lần làm bài nào để vẽ biểu đồ.</p>';
          } else {
            scoreChart.innerHTML = recent
              .map((a, idx) => {
                const sc = Math.max(0, Math.min(10, Number(a.score) || 0));
                const barHeight = Math.max(18, Math.round((sc / 10) * 160));
                const barClass = sc >= 8 ? "progress-bar--success" : sc >= 5 ? "progress-bar--primary" : "progress-bar--secondary";
                return `
                  <div class="progress-chart-item">
                    <div class="progress-bar ${barClass}" style="height:${barHeight}px" title="Điểm: ${sc.toFixed(2)}/10"></div>
                    <small class="text-muted">Lần ${idx + 1} (${sc.toFixed(1)})</small>
                  </div>
                `;
              })
              .join("");
          }
        }

        // Render tỷ lệ đúng theo chuyên đề + gợi ý ôn tập
        if (topicAccuracyList) {
          if (topicRows.length === 0) {
            topicAccuracyList.innerHTML =
              '<div class="list-row"><div class="list-row-meta">Hãy làm đề luyện theo chuyên đề để hệ thống phân tích điểm yếu.</div><a href="quiz-taking.html" class="btn btn-primary btn-sm">Luyện ngay</a></div>';
          } else {
            topicAccuracyList.innerHTML = topicRows
              .map((row) => {
                const badgeClass = row.pct >= 80 ? "badge-success" : row.pct >= 50 ? "badge-primary" : "badge-warning";
                const needReview = row.pct < 70;
                return `
                  <div class="list-row">
                    <div>
                      <div class="list-row-title">${escapeHtml(row.topic.title)}</div>
                      <div class="list-row-meta">Đúng ${row.correct}/${row.total} câu${needReview ? " • Gợi ý ôn lại chuyên đề này" : ""}</div>
                    </div>
                    <div class="list-row-actions">
                      <span class="badge ${badgeClass}">${row.pct}%</span>
                      <a href="lesson-view.html?topicId=${encodeURIComponent(row.topic.id)}" class="btn btn-secondary btn-sm">Ôn bài</a>
                      <a href="quiz-taking.html?topicId=${encodeURIComponent(row.topic.id)}" class="btn btn-outline btn-sm">Luyện lại</a>
                    </div>
                  </div>
                `;
              })
              .join("");
          }
        }

        // Render lịch sử bài làm & nhận xét Giáo viên
        if (studentAttempts.length === 0) {
          historyList.innerHTML = "";
          toggleSectionState("progressStates", [historyList], "empty");
          return;
        }

        toggleSectionState("progressStates", [historyList], "ready");
        historyList.innerHTML = studentAttempts
          .map((a) => {
            const label =
              examTitleMap.get(String(a.examId)) ||
              (a.topicId && topicMap.has(String(a.topicId)) ? `Đề luyện: ${topicMap.get(String(a.topicId)).title}` : `Bài làm #${a.id}`);
            const typeLabel = a.examType === "pdf_exam" ? "Đề PDF" : a.examType === "mock_exam" ? "Thi thử 50 câu" : "Đề luyện";
            const feedback = String(a.teacherFeedback || a.feedback || "").trim();
            return `
              <article class="list-row">
                <div>
                  <div class="list-row-title">${escapeHtml(label)} — <span class="text-primary">${Number(a.score || 0).toFixed(2)}/10</span></div>
                  <div class="list-row-meta">Loại: ${typeLabel} • Nộp ngày ${escapeHtml(formatDateVi(a.submittedAt || a.createdAt))}</div>
                  <div class="list-row-meta mt-2">
                    Nhận xét của Giáo viên:
                    ${
                      feedback
                        ? `<strong class="text-success">${escapeHtml(feedback)}</strong>`
                        : '<span class="text-muted">Chưa có nhận xét</span>'
                    }
                  </div>
                </div>
                <div class="list-row-actions">
                  <span class="badge ${a.status === "graded" ? "badge-success" : "badge-warning"}">
                    ${a.status === "graded" ? "Đã chấm" : "Chờ GV chấm"}
                  </span>
                </div>
              </article>
            `;
          })
          .join("");
      } catch {
        toggleSectionState("progressStates", [historyList], "error");
      }
    };

    statesEl.querySelector(".state-card--error button")?.addEventListener("click", loadData);
    await loadData();
  }

  /* ==================== 7. formula-sheet.html ==================== */
  async function initFormulaPage() {
    const listEl = document.getElementById("formulaList");
    if (!listEl) return;

    const searchInput = document.getElementById("formulaSearch");
    const topicSelect = document.getElementById("formulaTopic");
    const onlyPinnedCheck = document.getElementById("onlyPinnedCheck");
    const pinnedCountEl = document.getElementById("pinnedCount");
    const emptyResetBtn = document.getElementById("formulaEmptyResetBtn");
    const statesEl = document.getElementById("formulaStates");

    let formulas = [];
    let pinnedIds = readStorageArray(PINNED_FORMULAS_KEY);

    const updatePinnedCount = () => {
      if (pinnedCountEl) pinnedCountEl.textContent = `Đã ghim: ${pinnedIds.length}`;
    };

    const syncGroupOptions = () => {
      if (!topicSelect || formulas.length === 0) return;
      const groups = Array.from(new Set(formulas.map((f) => String(f.group || f.topic || "").trim()).filter(Boolean)));
      topicSelect.innerHTML =
        '<option value="all">Tất cả 6 nhóm công thức</option>' +
        groups.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("");
    };

    const renderFormulas = () => {
      const kw = (searchInput?.value || "").trim().toLowerCase();
      const groupFilter = topicSelect?.value || "all";
      const onlyPinned = Boolean(onlyPinnedCheck?.checked);

      const filtered = formulas.filter((f) => {
        const fid = String(f.id);
        const fGroup = String(f.group || f.topic || "");
        const haystack = [f.title, f.expression, f.note, fGroup].join(" ").toLowerCase();
        const matchKw = !kw || haystack.includes(kw);
        const matchGroup = groupFilter === "all" || fGroup === groupFilter;
        const matchPinned = !onlyPinned || pinnedIds.includes(fid);
        return matchKw && matchGroup && matchPinned;
      });

      if (filtered.length === 0) {
        listEl.innerHTML = "";
        toggleSectionState("formulaStates", [listEl], "empty");
        return;
      }

      toggleSectionState("formulaStates", [listEl], "ready");

      // Gom theo nhóm để dễ tra cứu
      const grouped = new Map();
      filtered.forEach((f) => {
        const g = f.group || f.topic || "Công thức khác";
        if (!grouped.has(g)) grouped.set(g, []);
        grouped.get(g).push(f);
      });

      listEl.innerHTML = Array.from(grouped.entries())
        .map(([groupName, items]) => {
          const rowsHtml = items
            .map((f) => {
              const fid = String(f.id);
              const isPinned = pinnedIds.includes(fid);
              return `
                <article class="list-row ${isPinned ? "card--warning" : ""}">
                  <div>
                    <div class="list-row-title">${escapeHtml(f.title)}</div>
                    <div class="list-row-meta"><strong class="text-primary" style="font-family:var(--font-mono)">${escapeHtml(f.expression)}</strong></div>
                    ${f.note ? `<div class="list-row-meta">${escapeHtml(f.note)}</div>` : ""}
                  </div>
                  <div class="list-row-actions">
                    <span class="badge badge-secondary">${escapeHtml(f.group || f.topic || "")}</span>
                    <button type="button" class="btn btn-sm ${isPinned ? "btn-primary" : "btn-outline"}" data-pin-formula="${escapeHtml(fid)}">
                      ${isPinned ? "★ Đã ghim" : "☆ Ghim"}
                    </button>
                  </div>
                </article>
              `;
            })
            .join("");

          return `
            <section class="list-panel mb-4">
              <div class="card-header mb-0">
                <h2 class="card-title">${escapeHtml(groupName)}</h2>
                <span class="badge badge-primary">${items.length} công thức</span>
              </div>
              <div class="list-rows">${rowsHtml}</div>
            </section>
          `;
        })
        .join("");
    };

    const resetFilters = () => {
      if (searchInput) searchInput.value = "";
      if (topicSelect) topicSelect.value = "all";
      if (onlyPinnedCheck) onlyPinnedCheck.checked = false;
      renderFormulas();
    };

    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pin-formula]");
      if (!btn) return;
      const id = String(btn.getAttribute("data-pin-formula"));
      if (pinnedIds.includes(id)) {
        pinnedIds = pinnedIds.filter((x) => x !== id);
        showToast("Đã bỏ ghim công thức.", "info");
      } else {
        pinnedIds.push(id);
        showToast("Đã ghim công thức để ôn tập trước giờ thi!", "success");
      }
      writeStorageArray(PINNED_FORMULAS_KEY, pinnedIds);
      updatePinnedCount();
      renderFormulas();
    });

    searchInput?.addEventListener("input", renderFormulas);
    topicSelect?.addEventListener("change", renderFormulas);
    onlyPinnedCheck?.addEventListener("change", renderFormulas);
    emptyResetBtn?.addEventListener("click", resetFilters);

    const loadData = async () => {
      toggleSectionState("formulaStates", [listEl], "loading");
      try {
        const api = getApi();
        if (!api) throw new Error("API chưa sẵn sàng.");
        const loaded = await api.getAll("formulas");
        formulas = (Array.isArray(loaded) ? loaded : []).filter((f) => f.status !== "archived");
        syncGroupOptions();
        updatePinnedCount();
        renderFormulas();
      } catch {
        toggleSectionState("formulaStates", [listEl], "error");
      }
    };

    if (statesEl) {
      statesEl.querySelector(".state-card--error button")?.addEventListener("click", loadData);
      statesEl.querySelector(".state-card--empty button")?.addEventListener("click", resetFilters);
    }

    await loadData();
  }

  /* ==================== 8. lesson-view.html ==================== */
  async function initLessonViewPage() {
    const canvas = document.getElementById("lessonLabCanvas");
    if (!canvas || !window.MathVizLab) return;

    const gradeFilter = document.getElementById("lessonGradeFilter");
    const chapterSelect = document.getElementById("lessonChapterSelect");
    const lessonSelect = document.getElementById("lessonSelect");
    const prevBtn = document.getElementById("prevLessonBtn");
    const nextBtn = document.getElementById("nextLessonBtn");

    const leftSummaryBtn = document.getElementById("leftTabSummaryBtn");
    const leftPdfBtn = document.getElementById("leftTabPdfBtn");
    const leftSummaryPanel = document.getElementById("leftPanelSummary");
    const leftPdfPanel = document.getElementById("leftPanelPdf");

    const topicBadge = document.getElementById("lessonTopicBadge");
    const lessonTitle = document.getElementById("lessonTitle");
    const lessonBody = document.getElementById("lessonBody");
    const tipTexts = document.querySelectorAll("#tipBox .tip-box-text");
    const variationTitle = document.getElementById("variationTitle");
    const variationTable = document.getElementById("variationTable");
    const markDoneBtn = document.getElementById("markDoneBtn");

    const sgkPageInput = document.getElementById("sgkPageInput");
    const sgkGoPageBtn = document.getElementById("sgkGoPageBtn");
    const sgkNewTabLink = document.getElementById("sgkNewTabLink");
    const sgkPdfFrame = document.getElementById("sgkPdfFrame");
    const sgkPdfNotice = document.getElementById("sgkPdfNotice");

    const explorerSelect = document.getElementById("labExplorerSelect");
    const resetBtn = document.getElementById("labResetBtn");
    const controlsContainer = document.getElementById("labControls");
    const lessonGrid = document.querySelector(".lesson-grid");

    const allTools = window.MathVizLab.listAll();
    let currentToolId = allTools[0]?.id || "l-61";
    let labState = window.MathVizLab.createDefaultState(currentToolId);
    let dragging = false;
    let lastX = 0;

    const api = getApi();
    let dbLessons = [];
    if (api) {
      try {
        const res = await api.getAll("lessons", { status: "published" });
        if (Array.isArray(res)) dbLessons = res;
      } catch {}
    }

    const getFilteredTools = () => {
      const g = gradeFilter?.value || "all";
      return g === "all" ? allTools : allTools.filter((t) => t.grade === g);
    };

    const populateExplorer = () => {
      if (!explorerSelect) return;
      explorerSelect.innerHTML = allTools
        .map((t) => `<option value="${t.id}">[${t.grade}] ${t.id.toUpperCase()} — ${escapeHtml(t.title)}</option>`)
        .join("");
      explorerSelect.value = currentToolId;
    };

    const populateChaptersAndLessons = () => {
      const tools = getFilteredTools();
      const chapters = Array.from(new Set(tools.map((t) => t.chapter)));
      if (chapterSelect) {
        chapterSelect.innerHTML = chapters.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
        const currentTool = window.MathVizLab.getById(currentToolId);
        if (currentTool && chapters.includes(currentTool.chapter)) {
          chapterSelect.value = currentTool.chapter;
        }
      }
      const ch = chapterSelect?.value || chapters[0];
      const inChapter = tools.filter((t) => t.chapter === ch);
      if (lessonSelect) {
        lessonSelect.innerHTML = inChapter.map((t) => `<option value="${t.id}">${escapeHtml(t.title)}</option>`).join("");
        if (inChapter.some((t) => t.id === currentToolId)) {
          lessonSelect.value = currentToolId;
        } else if (inChapter[0]) {
          currentToolId = inChapter[0].id;
          lessonSelect.value = currentToolId;
        }
      }
    };

    const updateAnalysisBox = (tool) => {
      if (!variationTitle || !variationTable) return;
      if (tool.id === "l-61" || tool.id === "l-62" || tool.id === "l-64") {
        const a = Number(labState.a ?? 1);
        const b = Number(labState.b ?? 0);
        const c = Number(labState.c ?? -3);
        const d = Number(labState.d ?? 2);
        if (window.MathVizG12 && window.MathViz) {
          variationTitle.textContent = `Bảng biến thiên tự động (${window.MathVizG12.formatFormula(a, b, c, d)})`;
          const extrema = window.MathVizG12.getExtrema(a, b, c, d);
          if (extrema.length === 2) {
            const [e1, e2] = extrema;
            variationTable.textContent =
              `x  | -∞      ${window.MathViz.formatNum(e1.x)}      ${window.MathViz.formatNum(e2.x)}      +∞\n` +
              `y' |    ${a > 0 ? "+" : "-"}   0   ${a > 0 ? "-" : "+"}   0   ${a > 0 ? "+" : "-"}\n` +
              `y  |        ${window.MathViz.formatNum(e1.y)}        ${window.MathViz.formatNum(e2.y)}`;
          } else {
            variationTable.textContent = "Δ' ≤ 0: Hàm số đơn điệu trên ℝ";
          }
        }
      } else if (tool.mode === "3d") {
        variationTitle.textContent = "Phân tích mô phỏng 3D";
        variationTable.textContent = `Công cụ: ${tool.title}\nGóc xoay hiện tại: ${labState.angle ?? 35}° (kéo chuột trên Canvas để xoay)`;
      } else {
        variationTitle.textContent = "Phân tích trực quan 2D";
        variationTable.textContent = `Công cụ: ${tool.title}\nTham số: a=${labState.a ?? 1}, b=${labState.b ?? 0}, c=${labState.c ?? -2}, d=${labState.d ?? 0}`;
      }
    };

    const renderControls = (tool) => {
      if (!controlsContainer) return;
      if (tool.mode === "3d") {
        controlsContainer.innerHTML = `
          <label class="form-group">
            <span class="form-label">Góc xoay 3D: <strong id="labAngleVal">${labState.angle ?? 35}</strong>°</span>
            <input type="range" id="labAngleSlider" min="0" max="360" value="${labState.angle ?? 35}">
          </label>
          <label class="form-group">
            <span class="form-label">Khối 3D</span>
            <select id="labShapeSelect" class="form-select">
              <option value="pyramid" ${labState.shape === "cube" ? "" : "selected"}>Hình chóp S.ABCD</option>
              <option value="cube" ${labState.shape === "cube" ? "selected" : ""}>Hình lập phương</option>
            </select>
          </label>
        `;
        const angleSlider = document.getElementById("labAngleSlider");
        const angleVal = document.getElementById("labAngleVal");
        const shapeSelect = document.getElementById("labShapeSelect");
        angleSlider?.addEventListener("input", () => {
          labState.angle = Number(angleSlider.value);
          if (angleVal) angleVal.textContent = labState.angle;
          renderCurrentTool();
        });
        shapeSelect?.addEventListener("change", () => {
          labState.shape = shapeSelect.value;
          renderCurrentTool();
        });
      } else {
        const specs = [
          ["a", -3, 3, 0.5],
          ["b", -4, 4, 0.5],
          ["c", -5, 5, 0.5],
          ["d", -4, 4, 0.5],
        ];
        controlsContainer.innerHTML = specs
          .map(
            ([k, min, max, step]) => `
            <label class="form-group">
              <span class="form-label">${k} = <strong id="labVal_${k}">${labState[k] ?? 0}</strong></span>
              <input type="range" data-lab-param="${k}" min="${min}" max="${max}" step="${step}" value="${labState[k] ?? 0}">
            </label>
          `
          )
          .join("");
        controlsContainer.querySelectorAll("[data-lab-param]").forEach((sl) => {
          sl.addEventListener("input", () => {
            const key = sl.getAttribute("data-lab-param");
            labState[key] = parseFloat(sl.value);
            const valEl = document.getElementById(`labVal_${key}`);
            if (valEl) valEl.textContent = sl.value;
            renderCurrentTool();
          });
        });
      }
    };

    const updatePdfPanel = (matchedLesson, tool) => {
      if (!sgkPdfFrame || !sgkPdfNotice) return;
      const baseUrl = matchedLesson?.sgkPdfPath || matchedLesson?.pdfUrl || "";
      const page = matchedLesson?.sgkPage || 1;
      if (sgkPageInput) sgkPageInput.value = page;
      if (baseUrl) {
        const full = `${baseUrl}#page=${page}`;
        sgkPdfFrame.src = "about:blank";
        sgkPdfFrame.classList.add("is-hidden");
        if (sgkNewTabLink) sgkNewTabLink.href = full;
        sgkPdfNotice.textContent = `SGK tham chiếu (${tool.grade}) trang ${page}: ${baseUrl}`;
      } else {
        sgkPdfFrame.src = "about:blank";
        sgkPdfFrame.classList.add("is-hidden");
        if (sgkNewTabLink) sgkNewTabLink.href = "#";
        sgkPdfNotice.textContent = `Bài "${tool.title}" chưa gắn tệp PDF SGK trong db.json.`;
      }
    };

    const renderCurrentTool = () => {
      const tool = window.MathVizLab.getById(currentToolId);
      if (!tool) return;
      window.MathVizLab.render(canvas, currentToolId, labState);
      updateAnalysisBox(tool);
    };

    const selectTool = (toolId) => {
      const tool = window.MathVizLab.getById(toolId);
      if (!tool) return;
      currentToolId = tool.id;
      labState = window.MathVizLab.createDefaultState(currentToolId);

      const matched = dbLessons.find(
        (l) => String(l.id) === currentToolId || String(l.vizId) === currentToolId
      );
      if (topicBadge) topicBadge.textContent = `${tool.grade} • ${tool.chapter}`;
      if (lessonTitle) lessonTitle.textContent = matched?.title || tool.title;
      if (lessonBody) {
        lessonBody.innerHTML = `<p class="m-0">${escapeHtml(matched?.content || `Trực quan hóa tương tác cho bài: ${tool.title}.`)}</p>`;
      }
      if (tipTexts.length > 0 && matched?.tips) {
        tipTexts[0].textContent = matched.tips;
      }
      if (markDoneBtn) {
        const done = Boolean(matched?.completed);
        markDoneBtn.textContent = done ? "✓ Đã hoàn thành bài học" : "✓ Đánh dấu đã hoàn thành";
        markDoneBtn.disabled = done;
      }

      if (explorerSelect) explorerSelect.value = currentToolId;
      populateChaptersAndLessons();
      renderControls(tool);
      updatePdfPanel(matched, tool);
      renderCurrentTool();
    };

    const switchLeftTab = (tab) => {
      const isSummary = tab === "summary";
      leftSummaryPanel?.classList.toggle("is-hidden", !isSummary);
      leftPdfPanel?.classList.toggle("is-hidden", isSummary);
      leftSummaryBtn?.classList.toggle("btn-primary", isSummary);
      leftSummaryBtn?.classList.toggle("btn-secondary", !isSummary);
      leftPdfBtn?.classList.toggle("btn-primary", !isSummary);
      leftPdfBtn?.classList.toggle("btn-secondary", isSummary);
    };

    leftSummaryBtn?.addEventListener("click", () => switchLeftTab("summary"));
    leftPdfBtn?.addEventListener("click", () => switchLeftTab("pdf"));

    sgkGoPageBtn?.addEventListener("click", () => {
      const p = Math.max(1, parseInt(sgkPageInput?.value || "1", 10));
      const base = (sgkNewTabLink?.href || "").split("#")[0];
      if (base && base !== "#") {
        const full = `${base}#page=${p}`;
        if (sgkNewTabLink) sgkNewTabLink.href = full;
        showToast(`Đã cập nhật liên kết SGK tới trang ${p}.`, "info");
      }
    });

    gradeFilter?.addEventListener("change", () => {
      populateChaptersAndLessons();
      if (lessonSelect?.value) selectTool(lessonSelect.value);
    });
    chapterSelect?.addEventListener("change", () => {
      const tools = getFilteredTools().filter((t) => t.chapter === chapterSelect.value);
      if (lessonSelect) {
        lessonSelect.innerHTML = tools.map((t) => `<option value="${t.id}">${escapeHtml(t.title)}</option>`).join("");
      }
      if (tools[0]) selectTool(tools[0].id);
    });
    lessonSelect?.addEventListener("change", () => selectTool(lessonSelect.value));
    explorerSelect?.addEventListener("change", () => selectTool(explorerSelect.value));

    prevBtn?.addEventListener("click", () => {
      const idx = allTools.findIndex((t) => t.id === currentToolId);
      if (idx > 0) selectTool(allTools[idx - 1].id);
    });
    nextBtn?.addEventListener("click", () => {
      const idx = allTools.findIndex((t) => t.id === currentToolId);
      if (idx >= 0 && idx < allTools.length - 1) selectTool(allTools[idx + 1].id);
    });

    resetBtn?.addEventListener("click", () => {
      labState = window.MathVizLab.createDefaultState(currentToolId);
      const tool = window.MathVizLab.getById(currentToolId);
      if (tool) renderControls(tool);
      renderCurrentTool();
    });

    canvas.addEventListener("mousedown", (e) => {
      const tool = window.MathVizLab.getById(currentToolId);
      if (tool?.mode !== "3d") return;
      dragging = true;
      lastX = e.clientX;
    });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      labState.angle = (((Number(labState.angle ?? 35) + dx) % 360) + 360) % 360;
      const angleSlider = document.getElementById("labAngleSlider");
      const angleVal = document.getElementById("labAngleVal");
      if (angleSlider) angleSlider.value = Math.round(labState.angle);
      if (angleVal) angleVal.textContent = Math.round(labState.angle);
      renderCurrentTool();
    });
    window.addEventListener("mouseup", () => {
      dragging = false;
    });

    markDoneBtn?.addEventListener("click", async () => {
      const matched = dbLessons.find((l) => String(l.id) === currentToolId || String(l.vizId) === currentToolId);
      if (api && matched) {
        try {
          await api.update("lessons", matched.id, { completed: true });
          matched.completed = true;
        } catch {}
      }
      markDoneBtn.textContent = "✓ Đã hoàn thành bài học";
      markDoneBtn.disabled = true;
      showToast("Đã đánh dấu hoàn thành bài học!", "success");
    });

    window.addEventListener("resize", renderCurrentTool);

    const params = new URLSearchParams(window.location.search);
    const paramId = params.get("id") || params.get("vizId");
    const paramTopicId = params.get("topicId");
    if (paramId && window.MathVizLab.getById(paramId)) {
      currentToolId = paramId;
    } else if (paramTopicId && dbLessons.length > 0) {
      const firstLesson = dbLessons.find((l) => String(l.topicId) === String(paramTopicId));
      if (firstLesson && window.MathVizLab.getById(firstLesson.id)) {
        currentToolId = firstLesson.id;
      }
    }

    toggleSectionState("lessonStates", [lessonGrid], "ready");
    populateExplorer();
    selectTool(currentToolId);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initIndexPage();
    initTopicsPage();
    initSampleLibraryPage();
    initQuizPage();
    initMockExamPage();
    initProgressPage();
    initFormulaPage();
    initLessonViewPage();
  });
})();
