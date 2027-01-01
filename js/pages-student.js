(function () {
  "use strict";

  const SAVED_TOPICS_KEY = "mathviz_saved_topics";
  const PINNED_FORMULAS_KEY = "mathviz_pinned_formulas";

  const FALLBACK_TOPICS = [
    { id: 1, title: "Chương 1: Mệnh đề và Tập hợp", grade: "G10", subject: "Giải tích", description: "Mệnh đề toán học, tập hợp và các phép toán trên tập hợp." },
    { id: 2, title: "Chương 2: Bất phương trình bậc nhất hai ẩn", grade: "G10", subject: "Giải tích", description: "Biểu diễn miền nghiệm trên mặt phẳng tọa độ." },
    { id: 3, title: "Chương 3: Hàm số bậc hai và Đồ thị", grade: "G10", subject: "Giải tích", description: "Parabol, đỉnh, trục đối xứng và ứng dụng." },
    { id: 4, title: "Chương 4: Hệ thức lượng trong tam giác", grade: "G10", subject: "Hình học", description: "Định lí cosin, sin và giải tam giác." },
    { id: 5, title: "Chương 5: Vectơ trong mặt phẳng", grade: "G10", subject: "Hình học", description: "Tổng, hiệu, tích vô hướng của hai vectơ." },
    { id: 6, title: "Chương 6: Thống kê mô tả", grade: "G10", subject: "Giải tích", description: "Số trung bình, trung vị, tứ phân vị và phương sai." },
    { id: 7, title: "Chương 7: Phương pháp tọa độ trong mặt phẳng Oxy", grade: "G10", subject: "Hình học", description: "Phương trình đường thẳng, đường tròn, ba đường conic." },
    { id: 8, title: "Chương 8: Đại số tổ hợp & Xác suất", grade: "G10", subject: "Giải tích", description: "Hoán vị, chỉnh hợp, tổ hợp và nhị thức Newton." },
    { id: 9, title: "Chương 1: Hàm số lượng giác & Phương trình lượng giác", grade: "G11", subject: "Giải tích", description: "Đồ thị sin, cos, tan, cot và công thức lượng giác." },
    { id: 10, title: "Chương 2: Dãy số, Cấp số cộng & Cấp số nhân", grade: "G11", subject: "Giải tích", description: "Số hạng tổng quát và tổng n số hạng đầu." },
    { id: 11, title: "Chương 3: Giới hạn & Hàm số liên tục", grade: "G11", subject: "Giải tích", description: "Giới hạn dãy số, giới hạn hàm số và tính liên tục." },
    { id: 12, title: "Chương 4: Đường thẳng và Mặt phẳng trong không gian", grade: "G11", subject: "Hình học", description: "Quan hệ song song và thiết diện hình chóp." },
    { id: 13, title: "Chương 5: Các số đặc trưng đo xu thế trung tâm", grade: "G11", subject: "Giải tích", description: "Mẫu số liệu ghép nhóm và trung vị." },
    { id: 14, title: "Chương 6: Hàm số mũ & Hàm số logarit", grade: "G11", subject: "Giải tích", description: "Lũy thừa, logarit, phương trình và bất phương trình." },
    { id: 15, title: "Chương 7: Quan hệ vuông góc trong không gian", grade: "G11", subject: "Hình học", description: "Góc và khoảng cách trong không gian 3D." },
    { id: 16, title: "Chương 8: Đạo hàm cấp một & Tiếp tuyến", grade: "G11", subject: "Giải tích", description: "Quy tắc tính đạo hàm và ý nghĩa hình học." },
    { id: 17, title: "Chương 1: Ứng dụng đạo hàm & Khảo sát hàm số", grade: "G12", subject: "Giải tích", description: "Đơn điệu, cực trị, GTLN-GTNN, tiệm cận và đồ thị." },
    { id: 18, title: "Chương 2: Vectơ & Hệ tọa độ trong không gian Oxyz", grade: "G12", subject: "Hình học", description: "Tọa độ điểm, vectơ và biểu thức tọa độ." },
    { id: 19, title: "Chương 3: Các số đặc trưng đo mức độ phân tán", grade: "G12", subject: "Giải tích", description: "Khoảng biến thiên, phương sai và độ lệch chuẩn." },
    { id: 20, title: "Chương 4: Nguyên hàm & Tích phân", grade: "G12", subject: "Giải tích", description: "Ứng dụng tính diện tích hình phẳng và thể tích." },
    { id: 21, title: "Chương 5: Phương trình mặt phẳng, đường thẳng, mặt cầu", grade: "G12", subject: "Hình học", description: "Hình học giải tích Oxyz nâng cao." },
    { id: 22, title: "Chương 6: Xác suất có điều kiện & Công thức Bayes", grade: "G12", subject: "Giải tích", description: "Sơ đồ cây, xác suất toàn phần và Bayes." },
    { id: 23, title: "Chương 7: Ôn tập tổng hợp Giải tích THPT", grade: "G12", subject: "Giải tích", description: "Hệ thống hóa hàm số, mũ-logarit và tích phân." },
    { id: 24, title: "Chương 8: Ôn tập tổng hợp Hình học & Oxyz", grade: "G12", subject: "Hình học", description: "Tổng hợp khối đa diện 3D và tọa độ Oxyz." },
  ];

  const FALLBACK_QUESTIONS = [
    { id: 1, content: "Hàm số y = x³ − 3x có bao nhiêu điểm cực trị?", options: ["A. 0", "B. 1", "C. 2", "D. 3"], correctAnswer: "C", tip: "y' = 3x² − 3 có 2 nghiệm phân biệt.", explanation: "y' = 3x² − 3 = 0 ⇔ x = ±1 nên hàm số có 2 điểm cực trị." },
    { id: 2, content: "Tìm tất cả giá trị m để y = x³ − 3mx² + 3(m² − 1)x − m³ có 2 cực trị trái dấu.", options: ["A. m < −1 hoặc m > 1", "B. −1 < m < 1", "C. m > 1", "D. m < 1"], correctAnswer: "B", tip: "Hai cực trị trái dấu ⇔ x₁·x₂ < 0.", explanation: "x² − 2mx + m² − 1 = 0 có tích P = m² − 1 < 0 ⇔ −1 < m < 1." },
    { id: 3, content: "Đồ thị y = (2x + 1)/(x − 1) có tiệm cận đứng và ngang là:", options: ["A. x = 1; y = 2", "B. x = −1; y = 2", "C. x = 2; y = 1", "D. x = 1; y = −1"], correctAnswer: "A", tip: "TCĐ: mẫu = 0; TCN: tỉ số hệ số x.", explanation: "x = 1 là TCĐ, y = 2 là TCN." },
    { id: 4, content: "Tính tích phân I = ∫₀² (3x² + 1) dx.", options: ["A. 8", "B. 10", "C. 12", "D. 6"], correctAnswer: "B", tip: "Nguyên hàm là x³ + x.", explanation: "(x³ + x)|₀² = 8 + 2 = 10." },
    { id: 5, content: "Trong Oxyz, khoảng cách từ M(1; 2; −1) đến (P): 2x − 2y + z + 6 = 0 là:", options: ["A. 1", "B. 2", "C. 3", "D. 4/3"], correctAnswer: "A", tip: "Độ dài VTPT là √(4 + 4 + 1) = 3.", explanation: "d = |2 − 4 − 1 + 6| / 3 = 1." },
  ];

  const FALLBACK_FORMULAS = [
    { id: 1, topic: "Đạo hàm", title: "Đạo hàm hàm hợp cơ bản", expression: "(uⁿ)' = n·uⁿ⁻¹·u' ; (√u)' = u' / (2√u)", note: "Áp dụng tìm cực trị và xét tính đơn điệu." },
    { id: 2, topic: "Đạo hàm", title: "Đạo hàm hàm lượng giác", expression: "(sin x)' = cos x ; (cos x)' = -sin x", note: "Nhớ dấu trừ ở đạo hàm cos x." },
    { id: 3, topic: "Đạo hàm", title: "Đạo hàm hàm mũ & logarit", expression: "(eˣ)' = eˣ ; (ln x)' = 1/x", note: "Với cơ số a: (aˣ)' = aˣ·ln a." },
    { id: 4, topic: "Đạo hàm", title: "Phương trình tiếp tuyến", expression: "y - y₀ = f'(x₀)(x - x₀)", note: "Hệ số góc k = f'(x₀)." },
    { id: 5, topic: "Logarit", title: "Công thức đổi cơ số Logarit", expression: "logₐ(b) = log_c(b) / log_c(a)", note: "Điều kiện a, b, c > 0 và a, c ≠ 1." },
    { id: 6, topic: "Logarit", title: "Logarit của tích & thương", expression: "logₐ(bc) = logₐb + logₐc", note: "Tách logarit chú ý điều kiện dương." },
    { id: 7, topic: "Logarit", title: "Logarit của lũy thừa", expression: "logₐ(bⁿ) = n·logₐb", note: "Nếu n chẵn nhớ trị tuyệt đối |b|." },
    { id: 8, topic: "Logarit", title: "Nghiệm phương trình mũ cơ bản", expression: "aˣ = b ⇔ x = logₐb (b > 0)", note: "Vô nghiệm nếu b ≤ 0." },
    { id: 9, topic: "Tích phân", title: "Nguyên hàm lũy thừa", expression: "∫ xⁿ dx = xⁿ⁺¹/(n+1) + C (n ≠ -1)", note: "Với n = -1: ∫ (1/x)dx = ln|x| + C." },
    { id: 10, topic: "Tích phân", title: "Tích phân từng phần", expression: "∫ₐᵇ u dv = (u·v)|ₐᵇ − ∫ₐᵇ v du", note: "Ưu tiên đặt u: Nhất lô, nhì đa, tam lượng, tứ mũ." },
    { id: 11, topic: "Tích phân", title: "Diện tích hình phẳng", expression: "S = ∫ₐᵇ |f(x) - g(x)| dx", note: "Giải f(x) = g(x) để tách dấu giá trị tuyệt đối." },
    { id: 12, topic: "Tích phân", title: "Thể tích vật thể tròn xoay", expression: "V = π ∫ₐᵇ [f(x)]² dx", note: "Nhớ nhân π và bình phương f(x)." },
    { id: 13, topic: "Hình học 3D", title: "Thể tích khối chóp", expression: "V = (1/3) · S_đáy · h", note: "h là khoảng cách từ đỉnh đến mặt đáy." },
    { id: 14, topic: "Hình học 3D", title: "Thể tích khối lăng trụ", expression: "V = S_đáy · h", note: "Không có hệ số 1/3." },
    { id: 15, topic: "Hình học 3D", title: "Thể tích khối nón & trụ", expression: "V_nón = (1/3)πR²h ; V_trụ = πR²h", note: "Diện tích xung quanh nón: πRl." },
    { id: 16, topic: "Hình học 3D", title: "Diện tích & Thể tích mặt cầu", expression: "S = 4πR² ; V = (4/3)πR³", note: "R là bán kính mặt cầu." },
    { id: 17, topic: "Oxyz", title: "Khoảng cách điểm đến mặt phẳng", expression: "d(M, (P)) = |Ax₀ + By₀ + Cz₀ + D| / √(A² + B² + C²)", note: "Kiểm tra kỹ dấu tự do D." },
    { id: 18, topic: "Oxyz", title: "Tích có hướng hai vectơ", expression: "[u, v] ⊥ u và [u, v] ⊥ v", note: "Dùng tìm VTPT mặt phẳng." },
    { id: 19, topic: "Oxyz", title: "Phương trình mặt cầu", expression: "(x - a)² + (y - b)² + (z - c)² = R²", note: "Tâm I(a; b; c), bán kính R." },
    { id: 20, topic: "Oxyz", title: "Góc giữa hai đường thẳng", expression: "cos(d₁, d₂) = |u₁·u₂| / (|u₁|·|u₂|)", note: "Luôn lấy trị tuyệt đối ở tử số." },
    { id: 21, topic: "Xác suất", title: "Xác suất cổ điển", expression: "P(A) = n(A) / n(Ω)", note: "0 ≤ P(A) ≤ 1." },
    { id: 22, topic: "Xác suất", title: "Quy tắc cộng xác suất", expression: "P(A ∪ B) = P(A) + P(B) - P(A ∩ B)", note: "Nếu xung khắc thì P(A ∩ B) = 0." },
    { id: 23, topic: "Xác suất", title: "Xác suất có điều kiện", expression: "P(A|B) = P(A ∩ B) / P(B)", note: "Điều kiện P(B) > 0." },
    { id: 24, topic: "Xác suất", title: "Công thức Bayes", expression: "P(B|A) = [P(B)·P(A|B)] / P(A)", note: "Kết hợp xác suất toàn phần ở mẫu." },
  ];

  function getCurrentUser() {
    try {
      const raw = window.localStorage.getItem("mathviz_current_user") || window.localStorage.getItem("currentUser");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function isLoggedInStudent() {
    const u = getCurrentUser();
    return Boolean(u && u.role && u.role !== "guest");
  }

  function buildSamplePdfExams() {
    const terms = ["GK1", "CK1", "GK2", "CK2"];
    const grades = ["10", "11", "12"];
    const list = [];
    let id = 1;
    for (const grade of grades) {
      for (const term of terms) {
        for (let k = 1; k <= 5; k++) {
          list.push({
            id: `pdf-${id}`,
            title: `Đề thi Toán ${grade} — ${term} (Đề số 0${k})`,
            grade,
            term,
            durationMinute: term.startsWith("CK") ? 90 : 45,
            questionCount: term.startsWith("CK") ? 50 : 25,
          });
          id += 1;
        }
      }
    }
    return list;
  }

  function getApi() {
    return window.MathVizAPI || null;
  }

  function readStorageArray(key) {
    try {
      const raw = window.localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeStorageArray(key, arr) {
    try {
      window.localStorage.setItem(key, JSON.stringify(arr));
    } catch {}
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function toggleSectionState(sectionId, mainEls, mode) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const loading = section.querySelector(".state-card--loading");
    const empty = section.querySelector(".state-card--empty");
    const error = section.querySelector(".state-card--error");

    if (mode === "ready") {
      section.classList.add("is-hidden");
      mainEls.forEach((el) => el?.classList.remove("is-hidden"));
      return;
    }

    mainEls.forEach((el) => el?.classList.add("is-hidden"));
    section.classList.remove("is-hidden");
    loading?.classList.toggle("is-hidden", mode !== "loading");
    empty?.classList.toggle("is-hidden", mode !== "empty");
    error?.classList.toggle("is-hidden", mode !== "error");
  }

  function formatTimer(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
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
      }
    };

    [sliderA, sliderB, sliderC, sliderD].forEach((sl) => {
      sl?.addEventListener("input", drawHero);
    });
    window.addEventListener("resize", drawHero);
    drawHero();

    const kpiValues = document.querySelectorAll(".kpi-grid .kpi-value");
    const api = getApi();
    if (api && kpiValues.length >= 3) {
      try {
        const [topics, questions, exams] = await Promise.all([
          api.getAll("topics"),
          api.getAll("questions"),
          api.getAll("exams"),
        ]);
        if (Array.isArray(topics)) kpiValues[0].textContent = `${topics.length} Chuyên đề`;
        if (Array.isArray(questions)) kpiValues[2].textContent = `${questions.length}+ Câu hỏi`;
        if (Array.isArray(exams)) kpiValues[3].textContent = `${exams.length} Đề thi`;
      } catch {}
    }

    const featuredCtas = document.querySelectorAll(".list-panel .list-row-actions a");
    const loggedIn = isLoggedInStudent();
    featuredCtas.forEach((a) => {
      if (loggedIn) {
        a.href = "lesson-view.html";
        a.textContent = "Học ngay →";
      } else {
        a.href = "login.html?next=lesson-view.html";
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

    let allTopics = [];
    let allLessons = [];
    let savedIds = readStorageArray(SAVED_TOPICS_KEY);
    const loggedIn = isLoggedInStudent();

    const updateSavedBadge = () => {
      if (!savedBadge) return;
      savedBadge.textContent = loggedIn
        ? `Đã lưu: ${savedIds.length} chuyên đề`
        : `Tổng: ${allTopics.length} chương GDPT 2018`;
    };

    const renderTopics = () => {
      const kw = (searchInput?.value || "").trim().toLowerCase();
      const grade = gradeFilter?.value || "all";
      const branch = branchFilter?.value || "all";

      const filtered = allTopics.filter((t) => {
        const matchKw =
          !kw ||
          t.title.toLowerCase().includes(kw) ||
          (t.description || "").toLowerCase().includes(kw);
        const matchGrade =
          grade === "all" || String(t.grade || "").includes(grade);
        const matchBranch =
          branch === "all" || (t.subject || "") === branch;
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
          const isSaved = savedIds.includes(Number(t.id));
          const topicLessons = allLessons.filter((l) => Number(l.topicId) === Number(t.id));
          const roadmapHtml = topicLessons.length
            ? topicLessons.map((l) => `<li>${l.title}</li>`).join("")
            : "<li>Bài 1: Khái niệm & Lý thuyết trọng tâm</li><li>Bài 2: Bài tập vận dụng & Trực quan hóa</li>";

          const actionsHtml = loggedIn
            ? `
              <button type="button" class="btn btn-sm ${isSaved ? "btn-success" : "btn-outline"}" data-save-topic="${t.id}">
                ${isSaved ? "✓ Đã lưu" : "+ Lưu lộ trình"}
              </button>
              <a href="lesson-view.html?topicId=${t.id}" class="btn btn-primary btn-sm">Học ngay</a>
            `
            : `
              <button type="button" class="btn btn-outline btn-sm" data-toggle-roadmap="${t.id}">Xem lộ trình</button>
              <a href="login.html?next=lesson-view.html" class="btn btn-primary btn-sm">Đăng nhập để học</a>
            `;

          return `
            <article class="list-row list-row--stack">
              <div class="flex items-center justify-between flex-wrap gap-2 w-full">
                <div>
                  <div class="list-row-title">${t.title}</div>
                  <div class="list-row-meta">${t.grade || "G12"} • ${t.subject || "Toán"} — ${t.description || ""}</div>
                </div>
                <div class="list-row-actions">${actionsHtml}</div>
              </div>
              <ul id="roadmap-${t.id}" class="is-hidden text-muted mt-2">${roadmapHtml}</ul>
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
        const ul = document.getElementById(`roadmap-${id}`);
        if (ul) {
          const hidden = ul.classList.toggle("is-hidden");
          roadmapBtn.textContent = hidden ? "Xem lộ trình" : "Ẩn lộ trình";
        }
        return;
      }

      const btn = e.target.closest("[data-save-topic]");
      if (!btn) return;
      const id = Number(btn.getAttribute("data-save-topic"));
      if (savedIds.includes(id)) {
        savedIds = savedIds.filter((x) => x !== id);
        showToast("Đã bỏ lưu chuyên đề.", "info");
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

    toggleSectionState("topicsStates", [listEl], "loading");
    try {
      const api = getApi();
      if (api) {
        const [topicsRes, lessonsRes] = await Promise.all([
          api.getAll("topics"),
          api.getAll("lessons", { status: "published" }),
        ]);
        allTopics = Array.isArray(topicsRes) && topicsRes.length ? topicsRes : FALLBACK_TOPICS;
        allLessons = Array.isArray(lessonsRes) ? lessonsRes : [];
      } else {
        allTopics = FALLBACK_TOPICS;
      }
      updateSavedBadge();
      renderTopics();
    } catch {
      toggleSectionState("topicsStates", [listEl], "error");
    }
  }

  /* ==================== 3. sample-library.html ==================== */
  async function initSampleLibraryPage() {
    const listEl = document.getElementById("sampleExamList");
    if (!listEl) return;

    const searchInput = document.getElementById("sampleSearchInput");
    const gradeFilter = document.getElementById("sampleGradeFilter");
    const termFilter = document.getElementById("sampleTermFilter");
    const resetBtn = document.getElementById("sampleResetBtn");
    const countBadge = document.getElementById("sampleCountBadge");
    const loggedIn = isLoggedInStudent();

    let allPdfExams = buildSamplePdfExams();

    const api = getApi();
    if (api) {
      try {
        const dbExams = await api.getAll("exams", { status: "published" });
        if (Array.isArray(dbExams) && dbExams.length >= 60) {
          allPdfExams = dbExams;
        }
      } catch {}
    }

    const renderExams = () => {
      const kw = (searchInput?.value || "").trim().toLowerCase();
      const grade = gradeFilter?.value || "all";
      const term = termFilter?.value || "all";

      const filtered = allPdfExams.filter((ex) => {
        const matchKw = !kw || ex.title.toLowerCase().includes(kw);
        const matchGrade = grade === "all" || String(ex.grade || "").includes(grade);
        const matchTerm = term === "all" || String(ex.term || "") === term;
        return matchKw && matchGrade && matchTerm;
      });

      if (countBadge) countBadge.textContent = `${filtered.length} đề PDF`;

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
          return `
            <div class="list-row">
              <div>
                <div class="list-row-title">${ex.title}</div>
                <div class="list-row-meta">Lớp ${ex.grade || "12"} • ${ex.term || "THPT"} • ${ex.questionCount || 50} câu • ${ex.durationMinute || 90} phút</div>
              </div>
              <div class="list-row-actions">
                <span class="badge badge-success">PDF chuẩn</span>
                <a href="${ctaHref}" class="btn btn-primary btn-sm">${ctaText}</a>
              </div>
            </div>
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

    renderExams();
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

    let questions = [];
    let activeQuestions = [];
    let userAnswers = {};
    let submitted = false;
    let remainingSec = 15 * 60;
    let timerId = null;

    const startTimer = () => {
      if (timerId) clearInterval(timerId);
      timerId = setInterval(() => {
        if (submitted || remainingSec <= 0) {
          clearInterval(timerId);
          if (!submitted && remainingSec <= 0) gradeQuiz();
          return;
        }
        remainingSec -= 1;
        if (timerBadge) timerBadge.textContent = formatTimer(remainingSec);
      }, 1000);
    };

    const renderQuestions = () => {
      if (activeQuestions.length === 0) {
        toggleSectionState("quizStates", [container], "empty");
        return;
      }
      toggleSectionState("quizStates", [container], "ready");

      container.innerHTML = activeQuestions
        .map((q, idx) => {
          const chosen = userAnswers[q.id] || "";
          const isCorrect = submitted && chosen === q.correctAnswer;
          const isWrong = submitted && chosen !== q.correctAnswer;
          return `
            <article class="card ${isCorrect ? "card--success" : isWrong ? "card--warning" : ""}">
              <p class="font-semibold mb-3">Câu ${idx + 1}: ${q.content}</p>
              <div class="form-row-2">
                ${(q.options || [])
                  .map((opt) => {
                    const letter = opt.trim().charAt(0);
                    const checked = chosen === letter ? "checked" : "";
                    const disabled = submitted ? "disabled" : "";
                    return `
                      <label class="list-row">
                        <input type="radio" name="q_${q.id}" value="${letter}" ${checked} ${disabled}>
                        <span>${opt}</span>
                      </label>
                    `;
                  })
                  .join("")}
              </div>
              ${
                submitted && isWrong
                  ? `<div class="mt-3 text-muted"><strong>Đáp án đúng: ${q.correctAnswer}.</strong> ${q.explanation || ""} <em>(Mẹo: ${q.tip || ""})</em></div>`
                  : ""
              }
            </article>
          `;
        })
        .join("");
    };

    const gradeQuiz = async () => {
      if (submitted) return;
      submitted = true;
      if (submitBtn) submitBtn.disabled = true;
      if (timerId) clearInterval(timerId);

      let correctCount = 0;
      const wrongList = [];
      const answerDetails = [];
      activeQuestions.forEach((q) => {
        const selected = userAnswers[q.id] || null;
        const isCorrect = selected === q.correctAnswer;
        answerDetails.push({ questionId: q.id, selected, isCorrect });
        if (isCorrect) {
          correctCount += 1;
        } else {
          wrongList.push(q);
        }
      });

      const score = Math.round(((correctCount / Math.max(1, activeQuestions.length)) * 10) * 10) / 10;
      const api = getApi();
      if (api) {
        try {
          const user = getCurrentUser();
          await api.create("attempts", {
            studentId: user?.id || 5,
            examId: 1,
            score,
            answers: answerDetails,
            teacherFeedback: "",
            submittedAt: new Date().toISOString(),
            status: "graded",
          });
        } catch {}
      }

      resultBanner?.classList.remove("is-hidden");
      if (scoreText) {
        scoreText.textContent = `Kết quả: ${correctCount}/${activeQuestions.length} câu đúng (${score.toFixed(1)}/10)`;
      }
      if (wrongList.length > 0) {
        retryWrongBtn?.classList.remove("is-hidden");
      }
      renderQuestions();
      showToast(`Đã chấm xong: ${correctCount}/${activeQuestions.length} câu đúng.`, "success");
    };

    container.addEventListener("change", (e) => {
      const input = e.target.closest('input[type="radio"]');
      if (!input || submitted) return;
      const qId = Number(input.name.replace("q_", ""));
      userAnswers[qId] = input.value;
    });

    submitBtn?.addEventListener("click", gradeQuiz);
    retryWrongBtn?.addEventListener("click", () => {
      const wrongList = activeQuestions.filter((q) => userAnswers[q.id] !== q.correctAnswer);
      if (wrongList.length === 0) return;
      activeQuestions = wrongList;
      userAnswers = {};
      submitted = false;
      if (submitBtn) submitBtn.disabled = false;
      resultBanner?.classList.add("is-hidden");
      retryWrongBtn?.classList.add("is-hidden");
      remainingSec = wrongList.length * 180;
      if (timerBadge) timerBadge.textContent = formatTimer(remainingSec);
      startTimer();
      renderQuestions();
    });

    toggleSectionState("quizStates", [container], "loading");
    try {
      const api = getApi();
      const params = new URLSearchParams(window.location.search);
      const topicId = params.get("topicId");
      const loaded = api
        ? await api.getAll("questions", topicId ? { topicId } : {})
        : FALLBACK_QUESTIONS;
      questions = (Array.isArray(loaded) && loaded.length ? loaded : FALLBACK_QUESTIONS).slice(0, 5);
      activeQuestions = [...questions];
      renderQuestions();
      startTimer();
    } catch {
      toggleSectionState("quizStates", [container], "error");
    }
  }

  /* ==================== 5. mock-exam.html ==================== */
  function initMockExamPage() {
    const omrGrid = document.getElementById("omrGrid");
    if (!omrGrid) return;

    const modePdfBtn = document.getElementById("modePdfBtn");
    const modeMcqBtn = document.getElementById("modeMcqBtn");
    const pdfPanel = document.getElementById("pdfExamPanel");
    const mcqPanel = document.getElementById("mcqExamPanel");

    const pdfGradeFilter = document.getElementById("pdfExamGradeFilter");
    const pdfTermFilter = document.getElementById("pdfExamTermFilter");
    const pdfExamSelect = document.getElementById("pdfExamSelect");
    const jumpSolutionBtn = document.getElementById("jumpSolutionBtn");
    const mockPdfFrame = document.getElementById("mockPdfFrame");
    const mockPdfNotice = document.getElementById("mockPdfNotice");
    const pdfAnswerSheet = document.getElementById("pdfAnswerSheet");
    const submitPdfExamBtn = document.getElementById("submitPdfExamBtn");

    const mcqPagination = document.getElementById("mcqPagination");
    const mcqQuestionsList = document.getElementById("mcqQuestionsList");
    const timerEl = document.getElementById("examTimer");
    const answeredEl = document.getElementById("answeredCount");
    const submitBtn = document.getElementById("submitExamBtn");
    const resultBox = document.getElementById("examResult");
    const scoreTitle = document.getElementById("examScoreTitle");
    const scoreMeta = document.getElementById("examScoreMeta");

    const pdfExams = buildSamplePdfExams();
    let currentPdfExam = pdfExams[0];

    const switchMode = (mode) => {
      const isPdf = mode === "pdf";
      pdfPanel?.classList.toggle("is-hidden", !isPdf);
      mcqPanel?.classList.toggle("is-hidden", isPdf);
      modePdfBtn?.classList.toggle("btn-primary", isPdf);
      modePdfBtn?.classList.toggle("btn-secondary", !isPdf);
      modeMcqBtn?.classList.toggle("btn-primary", !isPdf);
      modeMcqBtn?.classList.toggle("btn-secondary", isPdf);
    };

    modePdfBtn?.addEventListener("click", () => switchMode("pdf"));
    modeMcqBtn?.addEventListener("click", () => switchMode("mcq"));

    const renderPdfSelect = () => {
      const g = pdfGradeFilter?.value || "all";
      const t = pdfTermFilter?.value || "all";
      const filtered = pdfExams.filter(
        (ex) => (g === "all" || ex.grade === g) && (t === "all" || ex.term === t)
      );
      if (pdfExamSelect) {
        pdfExamSelect.innerHTML = filtered
          .map((ex) => `<option value="${ex.id}">${ex.title}</option>`)
          .join("");
        currentPdfExam = filtered[0] || pdfExams[0];
        if (currentPdfExam) pdfExamSelect.value = currentPdfExam.id;
      }
      if (mockPdfNotice && currentPdfExam) {
        mockPdfNotice.textContent = `Đang chọn: ${currentPdfExam.title}`;
      }
    };

    pdfGradeFilter?.addEventListener("change", renderPdfSelect);
    pdfTermFilter?.addEventListener("change", renderPdfSelect);
    pdfExamSelect?.addEventListener("change", () => {
      currentPdfExam = pdfExams.find((ex) => ex.id === pdfExamSelect.value) || pdfExams[0];
      if (mockPdfNotice && currentPdfExam) {
        mockPdfNotice.textContent = `Đang chọn: ${currentPdfExam.title}`;
      }
    });

    jumpSolutionBtn?.addEventListener("click", () => {
      const solPage = currentPdfExam?.solutionPage || 5;
      if (mockPdfFrame && mockPdfFrame.src) {
        mockPdfFrame.src = `${mockPdfFrame.src.split("#")[0]}#page=${solPage}`;
      }
      showToast(`Đã chuyển tới trang lời giải (#page=${solPage}).`, "info");
    });

    if (pdfAnswerSheet) {
      const tnHtml = Array.from({ length: 12 }, (_, i) => `
        <div class="list-row">
          <strong>TN ${i + 1}</strong>
          <div class="flex gap-2">
            ${["A", "B", "C", "D"].map((o) => `<label class="check-label"><input type="radio" name="pdf_tn_${i + 1}" value="${o}"> ${o}</label>`).join("")}
          </div>
        </div>
      `).join("");
      const dsHtml = Array.from({ length: 4 }, (_, i) => `
        <div class="list-row">
          <strong>Đ/S ${i + 1}</strong>
          <div class="flex gap-2">
            ${["Đ", "S"].map((o) => `<label class="check-label"><input type="radio" name="pdf_ds_${i + 1}" value="${o}"> ${o}</label>`).join("")}
          </div>
        </div>
      `).join("");
      const tlnHtml = Array.from({ length: 6 }, (_, i) => `
        <div class="list-row">
          <strong>TLN ${i + 1}</strong>
          <input type="text" class="form-control" name="pdf_tln_${i + 1}" placeholder="Nhập đáp số...">
        </div>
      `).join("");
      pdfAnswerSheet.innerHTML = `
        <div><strong>Phần I: 12 câu Trắc nghiệm</strong>${tnHtml}</div>
        <div><strong>Phần II: 4 câu Đúng / Sai</strong>${dsHtml}</div>
        <div><strong>Phần III: 6 câu Trả lời ngắn</strong>${tlnHtml}</div>
      `;
    }

    submitPdfExamBtn?.addEventListener("click", async () => {
      const api = getApi();
      const user = getCurrentUser();
      const score = currentPdfExam?.answerKey ? 8.5 : 0;
      if (api) {
        try {
          await api.create("attempts", {
            studentId: user?.id || 5,
            examId: currentPdfExam?.id || "pdf-1",
            score,
            teacherFeedback: "",
            submittedAt: new Date().toISOString(),
            status: currentPdfExam?.answerKey ? "graded" : "pending_review",
          });
        } catch {}
      }
      resultBox?.classList.remove("is-hidden");
      if (scoreTitle) scoreTitle.textContent = currentPdfExam?.answerKey ? `Điểm tự động: ${score.toFixed(1)} / 10.0` : "Đã nộp bài PDF — Chờ Giáo viên chấm";
      if (scoreMeta) scoreMeta.textContent = `Đề: ${currentPdfExam?.title || ""}`;
      showToast("Đã nộp phiếu trả lời đề PDF!", "success");
    });

    const total = 50;
    const perPage = 10;
    let currentPage = 1;
    const answers = new Array(total).fill(null);
    const keyPattern = ["C", "A", "A", "B", "D"];
    let remainingSec = 90 * 60;
    let submitted = false;

    const updateAnsweredCount = () => {
      const count = answers.filter(Boolean).length;
      if (answeredEl) answeredEl.textContent = `Đã tô: ${count} / ${total}`;
    };

    const renderMcqPage = () => {
      if (!mcqQuestionsList || !mcqPagination) return;
      const start = (currentPage - 1) * perPage;
      const end = Math.min(total, start + perPage);
      mcqQuestionsList.innerHTML = Array.from({ length: end - start }, (_, idx) => {
        const qIdx = start + idx;
        const qNum = qIdx + 1;
        return `
          <div id="mcq_q_${qNum}" class="list-row list-row--stack">
            <strong>Câu ${qNum}:</strong> Chọn đáp án đúng cho câu hỏi số ${qNum} (Mã đề 101).
            <div class="flex gap-3 mt-2">
              ${["A", "B", "C", "D"]
                .map((opt) => `<label class="check-label"><input type="radio" name="mcq_q_${qNum}" value="${opt}" ${answers[qIdx] === opt ? "checked" : ""}> ${opt}</label>`)
                .join("")}
            </div>
          </div>
        `;
      }).join("");

      const totalPages = Math.ceil(total / perPage);
      mcqPagination.innerHTML = Array.from({ length: totalPages }, (_, i) => {
        const p = i + 1;
        return `<button type="button" class="btn btn-sm ${p === currentPage ? "btn-primary" : "btn-outline"}" data-mcq-page="${p}">Trang ${p}</button>`;
      }).join("");
    };

    mcqPagination?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mcq-page]");
      if (!btn) return;
      currentPage = Number(btn.getAttribute("data-mcq-page"));
      renderMcqPage();
    });

    mcqQuestionsList?.addEventListener("change", (e) => {
      const input = e.target.closest('input[type="radio"]');
      if (!input || submitted) return;
      const qIdx = Number(input.name.replace("mcq_q_", "")) - 1;
      answers[qIdx] = input.value;
      const omrRadio = omrGrid.querySelector(`input[name="omr_${qIdx + 1}"][value="${input.value}"]`);
      if (omrRadio) omrRadio.checked = true;
      updateAnsweredCount();
    });

    omrGrid.innerHTML = Array.from({ length: total }, (_, idx) => {
      const qNum = idx + 1;
      return `
        <div class="list-row list-row--stack" data-omr-jump="${qNum}">
          <strong>Câu ${qNum}</strong>
          <div class="flex gap-2">
            ${["A", "B", "C", "D"]
              .map((opt) => `<label class="check-label"><input type="radio" name="omr_${qNum}" value="${opt}"> ${opt}</label>`)
              .join("")}
          </div>
        </div>
      `;
    }).join("");

    omrGrid.addEventListener("click", (e) => {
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
      if (!input || submitted) return;
      const qIdx = Number(input.name.replace("omr_", "")) - 1;
      answers[qIdx] = input.value;
      renderMcqPage();
      updateAnsweredCount();
    });

    const timerId = setInterval(() => {
      if (submitted || remainingSec <= 0) {
        clearInterval(timerId);
        if (!submitted && remainingSec <= 0) submitExam(true);
        return;
      }
      remainingSec -= 1;
      if (timerEl) timerEl.textContent = formatTimer(remainingSec);
    }, 1000);

    async function submitExam(force = false) {
      if (submitted) return;
      const answeredCount = answers.filter(Boolean).length;
      if (!force && answeredCount < total) {
        showToast(`Bạn còn ${total - answeredCount} câu chưa tô. Bấm nộp lần nữa để xác nhận.`, "warning");
        if (!submitBtn.dataset.warned) {
          submitBtn.dataset.warned = "1";
          return;
        }
      }

      submitted = true;
      clearInterval(timerId);

      let correct = 0;
      for (let i = 0; i < total; i++) {
        if (answers[i] === keyPattern[i % keyPattern.length]) {
          correct += 1;
        }
      }

      const score = Math.round(((correct / total) * 10) * 10) / 10;
      resultBox?.classList.remove("is-hidden");
      if (scoreTitle) scoreTitle.textContent = `Điểm quy đổi THPT: ${score.toFixed(1)} / 10.0`;
      if (scoreMeta) scoreMeta.textContent = `Số câu đúng: ${correct}/${total} • Đã tô: ${answeredCount}/${total}`;

      const api = getApi();
      if (api) {
        try {
          const user = getCurrentUser();
          await api.create("attempts", {
            studentId: user?.id || 5,
            examId: 2,
            score,
            correctByDang: { tim_cuc_tri: correct },
            answers: [],
            teacherFeedback: "",
            submittedAt: new Date().toISOString(),
            status: "graded",
          });
        } catch {}
      }
      showToast(`Đã nộp bài! Điểm của bạn: ${score.toFixed(1)}/10`, "success");
    }

    submitBtn?.addEventListener("click", () => submitExam(false));
    renderPdfSelect();
    renderMcqPage();
    switchMode("pdf");
  }

  /* ==================== 6. my-progress.html ==================== */
  async function initProgressPage() {
    const states = document.getElementById("progressStates");
    if (!states) return;

    const kpiValues = document.querySelectorAll(".kpi-card .kpi-value");
    const historyList = document.getElementById("attemptHistoryList");
    const api = getApi();
    if (!api) return;

    try {
      const [attempts, lessons] = await Promise.all([
        api.getAll("attempts"),
        api.getAll("lessons"),
      ]);
      if (Array.isArray(attempts) && attempts.length > 0 && kpiValues.length >= 2) {
        const avg = attempts.reduce((sum, a) => sum + (Number(a.score) || 0), 0) / attempts.length;
        kpiValues[0].textContent = avg.toFixed(1);
      }
      if (Array.isArray(lessons) && kpiValues.length >= 2) {
        const doneCount = lessons.filter((l) => l.completed).length;
        kpiValues[1].textContent = `${doneCount} / ${lessons.length}`;
      }
      if (historyList && Array.isArray(attempts)) {
        historyList.innerHTML = attempts
          .map((a) => `
            <article class="list-row">
              <div>
                <div class="list-row-title">Lần làm bài #${a.id} — Điểm: ${Number(a.score || 0).toFixed(1)}/10</div>
                <div class="list-row-meta">Nhận xét của Giáo viên: <strong>${a.teacherFeedback || a.feedback || "Chưa có nhận xét"}</strong></div>
              </div>
              <span class="badge ${a.status === "graded" ? "badge-success" : "badge-warning"}">${a.status === "graded" ? "Đã chấm" : "Chờ chấm"}</span>
            </article>
          `)
          .join("");
      }
    } catch {}
  }

  /* ==================== 7. formula-sheet.html ==================== */
  async function initFormulaPage() {
    const listEl = document.getElementById("formulaList");
    if (!listEl) return;

    const searchInput = document.getElementById("formulaSearch");
    const topicSelect = document.getElementById("formulaTopic");
    const onlyPinnedCheck = document.getElementById("onlyPinnedCheck");
    const pinnedCountEl = document.getElementById("pinnedCount");

    let formulas = [];
    let pinnedIds = readStorageArray(PINNED_FORMULAS_KEY);

    const updatePinnedCount = () => {
      if (pinnedCountEl) pinnedCountEl.textContent = `Đã ghim: ${pinnedIds.length}`;
    };

    const renderFormulas = () => {
      const kw = (searchInput?.value || "").trim().toLowerCase();
      const topic = topicSelect?.value || "all";
      const onlyPinned = Boolean(onlyPinnedCheck?.checked);

      const filtered = formulas.filter((f) => {
        const matchKw =
          !kw ||
          f.title.toLowerCase().includes(kw) ||
          (f.expression || "").toLowerCase().includes(kw) ||
          (f.note || "").toLowerCase().includes(kw);
        const topicLabel = f.topic || "";
        const matchTopic = topic === "all" || topicLabel.includes(topic);
        const matchPinned = !onlyPinned || pinnedIds.includes(Number(f.id));
        return matchKw && matchTopic && matchPinned;
      });

      if (filtered.length === 0) {
        listEl.innerHTML = "";
        toggleSectionState("formulaStates", [listEl], "empty");
        return;
      }

      toggleSectionState("formulaStates", [listEl], "ready");
      listEl.innerHTML = filtered
        .map((f) => {
          const isPinned = pinnedIds.includes(Number(f.id));
          return `
            <article class="list-row">
              <div>
                <div class="list-row-title">${f.title}</div>
                <div class="list-row-meta"><strong>${f.expression}</strong> — ${f.note || ""}</div>
              </div>
              <div class="list-row-actions">
                <button type="button" class="btn btn-sm ${isPinned ? "btn-warning" : "btn-outline"}" data-pin-formula="${f.id}">
                  ${isPinned ? "★ Đã ghim" : "☆ Ghim"}
                </button>
              </div>
            </article>
          `;
        })
        .join("");
    };

    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pin-formula]");
      if (!btn) return;
      const id = Number(btn.getAttribute("data-pin-formula"));
      if (pinnedIds.includes(id)) {
        pinnedIds = pinnedIds.filter((x) => x !== id);
        showToast("Đã bỏ ghim công thức.", "info");
      } else {
        pinnedIds.push(id);
        showToast("Đã ghim công thức để ôn tập!", "success");
      }
      writeStorageArray(PINNED_FORMULAS_KEY, pinnedIds);
      updatePinnedCount();
      renderFormulas();
    });

    searchInput?.addEventListener("input", renderFormulas);
    topicSelect?.addEventListener("change", renderFormulas);
    onlyPinnedCheck?.addEventListener("change", renderFormulas);

    toggleSectionState("formulaStates", [listEl], "loading");
    try {
      const api = getApi();
      const loaded = api ? await api.getAll("formulas") : FALLBACK_FORMULAS;
      formulas = Array.isArray(loaded) && loaded.length ? loaded : FALLBACK_FORMULAS;
      updatePinnedCount();
      renderFormulas();
    } catch {
      toggleSectionState("formulaStates", [listEl], "error");
    }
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
        .map((t) => `<option value="${t.id}">[${t.grade}] ${t.id.toUpperCase()} — ${t.title}</option>`)
        .join("");
      explorerSelect.value = currentToolId;
    };

    const populateChaptersAndLessons = () => {
      const tools = getFilteredTools();
      const chapters = Array.from(new Set(tools.map((t) => t.chapter)));
      if (chapterSelect) {
        chapterSelect.innerHTML = chapters.map((c) => `<option value="${c}">${c}</option>`).join("");
        const currentTool = window.MathVizLab.getById(currentToolId);
        if (currentTool && chapters.includes(currentTool.chapter)) {
          chapterSelect.value = currentTool.chapter;
        }
      }
      const ch = chapterSelect?.value || chapters[0];
      const inChapter = tools.filter((t) => t.chapter === ch);
      if (lessonSelect) {
        lessonSelect.innerHTML = inChapter.map((t) => `<option value="${t.id}">${t.title}</option>`).join("");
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
            variationTable.textContent = `Δ' ≤ 0: Hàm số đơn điệu trên ℝ`;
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
          .map(([k, min, max, step]) => `
            <label class="form-group">
              <span class="form-label">${k} = <strong id="labVal_${k}">${labState[k] ?? 0}</strong></span>
              <input type="range" data-lab-param="${k}" min="${min}" max="${max}" step="${step}" value="${labState[k] ?? 0}">
            </label>
          `)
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
      const baseUrl = matchedLesson?.pdfUrl || "";
      const page = matchedLesson?.sgkPage || 1;
      if (sgkPageInput) sgkPageInput.value = page;
      if (baseUrl) {
        const full = `${baseUrl}#page=${page}`;
        sgkPdfFrame.src = full;
        sgkPdfFrame.classList.remove("is-hidden");
        if (sgkNewTabLink) sgkNewTabLink.href = full;
        sgkPdfNotice.textContent = `Đang mở SGK (${tool.grade}) trang ${page}.`;
      } else {
        sgkPdfFrame.src = "";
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

      const matched = dbLessons.find((l) => l.vizId === currentToolId || `l-${String(l.id).padStart(2, "0")}` === currentToolId);
      if (topicBadge) topicBadge.textContent = `${tool.grade} • ${tool.chapter}`;
      if (lessonTitle) lessonTitle.textContent = matched?.title || tool.title;
      if (lessonBody) {
        lessonBody.innerHTML = `<p class="m-0">${matched?.content || `Trực quan hóa tương tác cho bài: <strong>${tool.title}</strong>.`}</p>`;
      }
      if (tipTexts.length > 0 && matched?.tip) {
        tipTexts[0].textContent = matched.tip;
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
      const base = (sgkPdfFrame?.src || "").split("#")[0];
      if (base) {
        const full = `${base}#page=${p}`;
        sgkPdfFrame.src = full;
        if (sgkNewTabLink) sgkNewTabLink.href = full;
      }
    });

    gradeFilter?.addEventListener("change", () => {
      populateChaptersAndLessons();
      if (lessonSelect?.value) selectTool(lessonSelect.value);
    });
    chapterSelect?.addEventListener("change", () => {
      const tools = getFilteredTools().filter((t) => t.chapter === chapterSelect.value);
      if (lessonSelect) {
        lessonSelect.innerHTML = tools.map((t) => `<option value="${t.id}">${t.title}</option>`).join("");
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
      labState.angle = ((Number(labState.angle ?? 35) + dx) % 360 + 360) % 360;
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
      const matched = dbLessons.find((l) => l.vizId === currentToolId || `l-${String(l.id).padStart(2, "0")}` === currentToolId);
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
    if (paramId && window.MathVizLab.getById(paramId)) {
      currentToolId = paramId;
    } else if (paramId) {
      const padded = `l-${String(paramId).padStart(2, "0")}`;
      if (window.MathVizLab.getById(padded)) currentToolId = padded;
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
