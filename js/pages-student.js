(function () {
  "use strict";

  const SAVED_TOPICS_KEY = "mathviz_saved_topics";
  const PINNED_FORMULAS_KEY = "mathviz_pinned_formulas";
  const COMPLETED_BY_USER_KEY = "mathviz_completed_by_user";

  function getCompletedLessonIds(userId) {
    try {
      const raw = window.localStorage.getItem(COMPLETED_BY_USER_KEY);
      const map = raw ? JSON.parse(raw) : {};
      const key = String(userId || "guest");
      return Array.isArray(map[key]) ? map[key].map(String) : [];
    } catch {
      return [];
    }
  }

  function addCompletedLessonId(userId, lessonId) {
    try {
      const raw = window.localStorage.getItem(COMPLETED_BY_USER_KEY);
      const map = raw && typeof JSON.parse(raw) === "object" ? JSON.parse(raw) : {};
      const key = String(userId || "guest");
      const list = Array.isArray(map[key]) ? map[key].map(String) : [];
      const lid = String(lessonId);
      if (!list.includes(lid)) list.push(lid);
      map[key] = list;
      window.localStorage.setItem(COMPLETED_BY_USER_KEY, JSON.stringify(map));
    } catch {}
  }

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
      if (window.MathVizAPI && typeof window.MathVizAPI.getSession === "function") {
        const s = window.MathVizAPI.getSession();
        if (s) return s;
      }
      const raw =
        window.localStorage.getItem("mathviz_session") ||
        window.localStorage.getItem("mathviz_current_user") ||
        window.localStorage.getItem("currentUser");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getQuestionCorrectAnswer(q) {
    if (!q || typeof q !== "object") return "";
    return String(q.correctAnswer || q.answer || "").trim().toUpperCase();
  }

  function escapeHtml(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeBranchName(val) {
    return String(val || "")
      .replace(/\s*[-–—&]\s*/g, " & ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function isDrivePreviewUrl(url) {
    return /^https?:\/\/drive\.google\.com\/file\/d\/[^/]+\/(preview|view)/i.test(String(url || ""));
  }

  function toDriveViewUrl(url) {
    return String(url || "").replace(/\/preview(\?.*)?$/i, "/view");
  }

  const pdfAvailabilityCache = new Map();
  async function checkPdfAvailable(url) {
    if (!url) return false;
    const key = String(url);
    if (isDrivePreviewUrl(key)) return true;
    if (pdfAvailabilityCache.has(key)) return pdfAvailabilityCache.get(key);
    try {
      const res = await fetch(encodeURI(key), { method: "HEAD" });
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      const ok = res.ok && (ct.includes("pdf") || ct.includes("octet-stream"));
      pdfAvailabilityCache.set(key, ok);
      return ok;
    } catch {
      pdfAvailabilityCache.set(key, false);
      return false;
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
    if (window.MathVizUI && typeof window.MathVizUI.showToast === "function") {
      window.MathVizUI.showToast(message, type);
      return;
    }
    const container = document.getElementById("toastContainer") || document.querySelector(".toast-container");
    if (!container) return;
    const variant = type === "danger" ? "error" : type;
    const toast = document.createElement("div");
    toast.className = `toast toast--${variant}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function toggleSectionState(sectionId, mainEls, mode) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const loading = section.querySelector(".state-card--loading");
    const empty = section.querySelector(".state-card--empty");
    const error = section.querySelector(".state-card--error");

    if (mode === "ready") {
      section.classList.add("is-hidden");
      section.classList.remove("state-grid--single");
      mainEls.forEach((el) => el?.classList.remove("is-hidden"));
      return;
    }

    mainEls.forEach((el) => el?.classList.add("is-hidden"));
    section.classList.remove("is-hidden");
    section.classList.add("state-grid--single");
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
    const featuredList = document.getElementById("featuredTopicsList");
    const loggedIn = isLoggedInStudent();
    const api = getApi();
    if (api) {
      try {
        const [topics, lessons, questions] = await Promise.all([
          api.getAll("topics"),
          api.getAll("lessons"),
          api.getAll("questions"),
        ]);
        if (kpiValues.length >= 3) {
          if (Array.isArray(topics)) kpiValues[0].textContent = `${topics.length} Chuyên đề`;
          if (Array.isArray(questions)) kpiValues[2].textContent = `${questions.length}+ Câu hỏi`;
        }
        if (featuredList && Array.isArray(topics) && topics.length > 0) {
          const featuredMeta = [
            { id: "t-12-01", badge: "Trọng tâm THPT", badgeCls: "badge-primary", btnCls: "btn-primary", guestLabel: "Đăng nhập để học" },
            { id: "t-12-05", badge: "Mô phỏng 3D", badgeCls: "badge-secondary", btnCls: "btn-secondary", guestLabel: "Đăng nhập để xem" },
            { id: "t-11-06", badge: "Nền tảng", badgeCls: "badge-success", btnCls: "btn-outline", guestLabel: "Đăng nhập luyện đề" },
          ];
          const lessonList = Array.isArray(lessons) ? lessons.filter((l) => !l.isDeleted && l.status !== "closed") : [];
          const rows = featuredMeta
            .map((cfg) => {
              const t = topics.find((x) => String(x.id) === cfg.id);
              if (!t) return "";
              const cnt = lessonList.filter((l) => String(l.topicId) === String(t.id)).length;
              const target = `lesson-view.html?topicId=${encodeURIComponent(t.id)}`;
              const href = loggedIn ? target : `login.html?next=${encodeURIComponent(target)}`;
              const ctaText = loggedIn ? "Học ngay →" : cfg.guestLabel;
              return `
                <article class="list-row">
                  <div class="list-row-title">${escapeHtml(t.title)}</div>
                  <div class="list-row-meta">Lớp ${escapeHtml(t.grade)} • ${escapeHtml(t.branch)} • ${cnt} bài giảng</div>
                  <div class="list-row-actions">
                    <span class="badge ${cfg.badgeCls}">${cfg.badge}</span>
                    <a href="${href}" class="btn ${cfg.btnCls} btn-sm">${ctaText}</a>
                  </div>
                </article>
              `;
            })
            .filter(Boolean);
          if (rows.length > 0) {
            featuredList.innerHTML = rows.join("");
          }
        }
      } catch {}
    }

    if (!featuredList) {
      const featuredCtas = document.querySelectorAll(".list-panel .list-row-actions a");
      featuredCtas.forEach((a) => {
        if (loggedIn) {
          a.href = "lesson-view.html";
          a.textContent = "Học ngay →";
        } else {
          a.href = "login.html?next=lesson-view.html";
        }
      });
    }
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
        const topicBranch = t.branch || t.subject || "";
        const matchBranch =
          branch === "all" || normalizeBranchName(topicBranch) === normalizeBranchName(branch);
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
          const isSaved = savedIds.map(String).includes(tid);
          const topicBranch = t.branch || t.subject || "Toán THPT";
          const gradeLabel = String(t.grade || "12").startsWith("G") ? String(t.grade) : `Lớp ${t.grade || "12"}`;
          const topicLessons = allLessons.filter((l) => String(l.topicId) === tid);
          const roadmapHtml = topicLessons.length
            ? topicLessons.map((l) => `<li>${escapeHtml(l.title)}</li>`).join("")
            : "<li>Chưa có bài giảng xuất bản trong chuyên đề này.</li>";

          const actionsHtml = loggedIn
            ? `
              <button type="button" class="btn btn-outline btn-sm" data-toggle-roadmap="${escapeHtml(tid)}" data-lesson-count="${topicLessons.length}">Xem lộ trình (${topicLessons.length} bài)</button>
              <button type="button" class="btn btn-sm ${isSaved ? "btn-success" : "btn-outline"}" data-save-topic="${escapeHtml(tid)}">
                ${isSaved ? "✓ Đã lưu" : "+ Lưu lộ trình"}
              </button>
              <a href="lesson-view.html?topicId=${encodeURIComponent(tid)}" class="btn btn-primary btn-sm">Học ngay</a>
            `
            : `
              <button type="button" class="btn btn-outline btn-sm" data-toggle-roadmap="${escapeHtml(tid)}" data-lesson-count="${topicLessons.length}">Xem lộ trình (${topicLessons.length} bài)</button>
              <a href="login.html?next=${encodeURIComponent("lesson-view.html?topicId=" + tid)}" class="btn btn-primary btn-sm">Đăng nhập để học</a>
            `;

          return `
            <article class="list-row list-row--stack">
              <div class="flex items-center justify-between flex-wrap gap-2 w-full">
                <div>
                  <div class="list-row-title">${escapeHtml(t.title)}</div>
                  <div class="list-row-meta">${escapeHtml(gradeLabel)} • ${escapeHtml(topicBranch)} — ${escapeHtml(t.description || "")}</div>
                </div>
                <div class="list-row-actions">${actionsHtml}</div>
              </div>
              <ul id="roadmap-${escapeHtml(tid)}" class="is-hidden text-muted mt-2">${roadmapHtml}</ul>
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
          const count = roadmapBtn.getAttribute("data-lesson-count");
          roadmapBtn.textContent = hidden
            ? (count !== null ? `Xem lộ trình (${count} bài)` : "Xem lộ trình")
            : "Ẩn lộ trình";
        }
        return;
      }

      const btn = e.target.closest("[data-save-topic]");
      if (!btn) return;
      const id = String(btn.getAttribute("data-save-topic"));
      const normalized = savedIds.map(String);
      if (normalized.includes(id)) {
        savedIds = normalized.filter((x) => x !== id);
        showToast("Đã bỏ lưu chuyên đề.", "info");
      } else {
        savedIds = [...normalized, id];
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
        const dbPdfExams = await api.getAll("pdfExams");
        if (Array.isArray(dbPdfExams) && dbPdfExams.length > 0) {
          allPdfExams = dbPdfExams;
        }
      } catch {}
    }

    const emptyResetBtn = document.getElementById("sampleEmptyResetBtn");

    const renderExams = () => {
      const kw = (searchInput?.value || "").trim().toLowerCase();
      const grade = gradeFilter?.value || "all";
      const term = termFilter?.value || "all";

      const filtered = allPdfExams.filter((ex) => {
        const matchKw =
          !kw ||
          (ex.title || "").toLowerCase().includes(kw) ||
          (ex.school || "").toLowerCase().includes(kw);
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
                <div class="list-row-title">${escapeHtml(ex.title)}</div>
                <div class="list-row-meta">Lớp ${escapeHtml(ex.grade || "12")} • ${escapeHtml(ex.term || "THPT")} • ${escapeHtml(ex.durationMinute || 90)} phút${ex.school ? " • " + escapeHtml(ex.school) : ""}</div>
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
    emptyResetBtn?.addEventListener("click", reset);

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
    const quizTitleEl = document.getElementById("quizTitle");
    const quizGradeFilter = document.getElementById("quizGradeFilter");
    const quizExamSelect = document.getElementById("quizExamSelect");
    const quizAnsweredBadge = document.getElementById("quizAnsweredBadge");
    const quizBackToLessonBtn = document.getElementById("quizBackToLessonBtn");
    const quizMasteryBadge = document.getElementById("quizMasteryBadge");
    const quizMasterySummary = document.getElementById("quizMasterySummary");
    const quizMasteryBreakdown = document.getElementById("quizMasteryBreakdown");
    const quizConfirmMsg = document.getElementById("quizConfirmMessage");
    const quizConfirmSubmitBtn = document.getElementById("quizConfirmSubmitBtn");

    const DIFF_META = {
      nhan_biet: { label: "Nhận biết", badge: "badge-success" },
      thong_hieu: { label: "Thông hiểu", badge: "badge-primary" },
      van_dung: { label: "Vận dụng", badge: "badge-warning" },
    };

    let allQuestions = [];
    let allExams = [];
    let currentExam = null;
    let isRetryMode = false;
    let questions = [];
    let activeQuestions = [];
    let userAnswers = {};
    let submitted = false;
    let elapsedSec = 0;
    let timerId = null;

    const syncBackLink = () => {
      if (!quizBackToLessonBtn) return;
      if (currentExam && currentExam.lessonId) {
        quizBackToLessonBtn.href = `lesson-view.html?id=${encodeURIComponent(currentExam.lessonId)}`;
        quizBackToLessonBtn.classList.remove("is-hidden");
      } else {
        quizBackToLessonBtn.href = "lesson-view.html";
      }
    };

    const updateQuizHeader = () => {
      const count = activeQuestions.length;
      if (quizTitleEl) {
        if (isRetryMode) {
          quizTitleEl.textContent = `Làm lại câu sai (${count} câu)`;
        } else if (currentExam && currentExam.title) {
          quizTitleEl.textContent = `${currentExam.title} (${count} câu)`;
        } else {
          quizTitleEl.textContent = `Bài tập luyện theo bài học (${count} câu)`;
        }
      }
      if (quizAnsweredBadge) {
        const answered = activeQuestions.filter((q) => Boolean(userAnswers[String(q.id)])).length;
        quizAnsweredBadge.textContent = `Đã chọn: ${answered} / ${count}`;
      }
      syncBackLink();
    };

    // Không giới hạn thời gian: chỉ ghi nhận thời gian đã làm (không đếm ngược, không tự nộp)
    const startElapsedClock = () => {
      if (timerId) clearInterval(timerId);
      elapsedSec = 0;
      if (timerBadge) timerBadge.textContent = "∞ Không giới hạn thời gian";
      timerId = setInterval(() => {
        if (submitted) {
          clearInterval(timerId);
          return;
        }
        elapsedSec += 1;
      }, 1000);
    };

    const renderMasteryBanner = (mastery, correctCount, totalQ, score) => {
      if (scoreText) {
        scoreText.textContent = `Kết quả: ${correctCount}/${totalQ} câu đúng (${score.toFixed(1)}/10) • Thời gian làm: ${formatTimer(elapsedSec)} (Không giới hạn)`;
      }
      if (quizMasteryBadge) {
        quizMasteryBadge.className = `badge ${mastery.badgeClass}`;
        quizMasteryBadge.textContent = mastery.label;
      }
      if (quizMasterySummary) {
        quizMasterySummary.textContent = mastery.advice;
      }
      if (quizMasteryBreakdown && mastery.difficultyStats) {
        const ds = mastery.difficultyStats;
        const cards = [
          { key: "nhan_biet", name: "Nhận biết (Dễ)", fill: "mastery-bar-fill--nb", pct: mastery.nbPct },
          { key: "thong_hieu", name: "Thông hiểu (TB)", fill: "mastery-bar-fill--th", pct: mastery.thPct },
          { key: "van_dung", name: "Vận dụng", fill: "mastery-bar-fill--vd", pct: mastery.vdPct },
        ];
        quizMasteryBreakdown.innerHTML = cards
          .map((c) => {
            const st = ds[c.key] || { correct: 0, total: 0 };
            return `
              <div class="mastery-bar-card">
                <div class="mastery-bar-head">
                  <span>${c.name}</span>
                  <span>${st.correct}/${st.total} (${st.total ? c.pct : 0}%)</span>
                </div>
                <div class="mastery-bar-track">
                  <div class="mastery-bar-fill ${c.fill}" style="width:${st.total ? c.pct : 0}%"></div>
                </div>
              </div>
            `;
          })
          .join("");
      }
    };

    const renderQuestions = () => {
      updateQuizHeader();
      if (activeQuestions.length === 0) {
        toggleSectionState("quizStates", [container], "empty");
        return;
      }
      toggleSectionState("quizStates", [container], "ready");

      const LETTERS = ["A", "B", "C", "D"];
      container.innerHTML = activeQuestions
        .map((q, idx) => {
          const qKey = String(q.id);
          const chosen = userAnswers[qKey] || "";
          const expected = getQuestionCorrectAnswer(q);
          const isCorrect = submitted && Boolean(expected) && chosen === expected;
          const isWrong = submitted && !isCorrect;
          const dm = DIFF_META[q.difficulty] || { label: "Luyện tập", badge: "badge-neutral" };
          return `
            <article class="card ${isCorrect ? "card--success" : isWrong ? "card--warning" : ""}">
              <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                <p class="font-semibold m-0">Câu ${idx + 1}: ${escapeHtml(q.content)}</p>
                <span class="badge ${dm.badge}">${dm.label}</span>
              </div>
              <div class="form-row-2">
                ${(q.options || [])
                  .map((opt, optIdx) => {
                    const optText = String(opt == null ? "" : opt).trim();
                    const letter = LETTERS[optIdx] || String.fromCharCode(65 + optIdx);
                    const displayText = /^[A-D]\.\s*/i.test(optText) ? optText : `${letter}. ${optText}`;
                    const checked = chosen === letter ? "checked" : "";
                    const disabled = submitted ? "disabled" : "";
                    return `
                      <label class="quiz-option-row">
                        <input type="radio" name="q_${escapeHtml(qKey)}" value="${letter}" ${checked} ${disabled}>
                        <span>${escapeHtml(displayText)}</span>
                      </label>
                    `;
                  })
                  .join("")}
              </div>
              ${
                submitted && isWrong
                  ? `<div class="mt-3 text-muted"><strong>Đáp án đúng: ${escapeHtml(expected)}.</strong> ${escapeHtml(q.explanation || "")}${q.tip ? ` <em>(Mẹo: ${escapeHtml(q.tip)})</em>` : ""}</div>`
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
      const correctByDang = {};
      const difficultyStats = {
        nhan_biet: { correct: 0, total: 0 },
        thong_hieu: { correct: 0, total: 0 },
        van_dung: { correct: 0, total: 0 },
      };

      activeQuestions.forEach((q) => {
        const qKey = String(q.id);
        const selected = userAnswers[qKey] || null;
        const expected = getQuestionCorrectAnswer(q);
        const isCorrect = Boolean(expected) && selected === expected;
        const diff = difficultyStats[q.difficulty] ? q.difficulty : "thong_hieu";
        difficultyStats[diff].total += 1;
        if (isCorrect) difficultyStats[diff].correct += 1;

        answerDetails.push({
          questionId: q.id,
          difficulty: diff,
          selected: selected || "(Bỏ trống)",
          correct: expected,
          isCorrect,
        });
        if (q.dangBai) {
          if (!correctByDang[q.dangBai]) correctByDang[q.dangBai] = 0;
          if (isCorrect) correctByDang[q.dangBai] += 1;
        }
        if (isCorrect) {
          correctCount += 1;
        } else {
          wrongList.push(q);
        }
      });

      const score = Math.round(((correctCount / Math.max(1, activeQuestions.length)) * 10) * 10) / 10;
      const mastery =
        window.MathVizUI && typeof window.MathVizUI.evaluateMastery === "function"
          ? window.MathVizUI.evaluateMastery({ score, difficultyStats, answers: answerDetails })
          : {
              level: score >= 8 ? "thanh_thao" : score >= 6.5 ? "hieu_kha" : score >= 5 ? "nam_co_ban" : "chua_hieu",
              label: score >= 8 ? "Hiểu sâu / Thành thạo" : score >= 6.5 ? "Hiểu khá" : score >= 5 ? "Mới nắm cơ bản" : "Chưa hiểu bài",
              badgeClass: score >= 8 ? "badge-success" : score >= 6.5 ? "badge-primary" : score >= 5 ? "badge-warning" : "badge-danger",
              advice: "Xem lại chi tiết câu sai bên dưới để củng cố kiến thức.",
              difficultyStats,
              nbPct: 0,
              thPct: 0,
              vdPct: 0,
            };

      const api = getApi();
      if (api) {
        try {
          const user = getCurrentUser();
          await api.create("attempts", {
            studentId: user?.id || "u-01",
            lessonId: currentExam?.lessonId || null,
            examId: currentExam ? currentExam.id : "ex-l-61",
            examTitle: currentExam ? currentExam.title : "Bài tập luyện theo bài học",
            examType: "lesson_quiz",
            score,
            autoScore: score,
            correctCount,
            totalQuestions: activeQuestions.length,
            elapsedSeconds: elapsedSec,
            difficultyStats,
            masteryLevel: mastery.level,
            masteryLabel: mastery.label,
            masteryAdvice: mastery.advice,
            correctByDang,
            answers: answerDetails,
            teacherFeedback: "",
            submittedAt: new Date().toISOString(),
            status: "graded",
          });
        } catch {}
      }

      resultBanner?.classList.remove("is-hidden");
      renderMasteryBanner(mastery, correctCount, activeQuestions.length, score);
      if (wrongList.length > 0) {
        retryWrongBtn?.classList.remove("is-hidden");
      } else {
        retryWrongBtn?.classList.add("is-hidden");
      }
      renderQuestions();
      showToast(`Đã nộp bài: ${correctCount}/${activeQuestions.length} câu đúng — ${mastery.label}.`, "success");
    };

    const populateExamSelect = (selectedId) => {
      if (!quizExamSelect) return;
      const gradeVal = quizGradeFilter ? quizGradeFilter.value : "all";
      const list =
        gradeVal === "all"
          ? allExams
          : allExams.filter((ex) => String(ex.grade || "") === String(gradeVal));

      if (list.length === 0) {
        quizExamSelect.innerHTML = `<option value="">Không có đề luyện cho khối lớp này</option>`;
        return list;
      }

      const byGrade = { 10: [], 11: [], 12: [] };
      list.forEach((ex) => {
        const g = Number(ex.grade) || 12;
        if (!byGrade[g]) byGrade[g] = [];
        byGrade[g].push(ex);
      });
      quizExamSelect.innerHTML = [10, 11, 12]
        .map((g) => {
          const items = byGrade[g] || [];
          if (!items.length) return "";
          const opts = items
            .map((ex) => {
              const tag = ex.lessonId ? `[${String(ex.lessonId).toUpperCase()}] ` : "";
              return `<option value="${escapeHtml(ex.id)}">${tag}${escapeHtml(ex.title)}</option>`;
            })
            .join("");
          return `<optgroup label="Toán Lớp ${g} (${items.length} đề)">${opts}</optgroup>`;
        })
        .join("");

      if (selectedId && list.some((ex) => String(ex.id) === String(selectedId))) {
        quizExamSelect.value = selectedId;
      } else if (list[0]) {
        quizExamSelect.value = list[0].id;
      }
      return list;
    };

    const loadSelectedExam = (examObj, fallbackLessonId, fallbackTopicId) => {
      currentExam = examObj || null;
      isRetryMode = false;
      userAnswers = {};
      submitted = false;
      if (submitBtn) submitBtn.disabled = false;
      resultBanner?.classList.add("is-hidden");
      retryWrongBtn?.classList.add("is-hidden");

      let picked = [];
      if (currentExam && Array.isArray(currentExam.questionIds) && currentExam.questionIds.length > 0) {
        picked = currentExam.questionIds
          .map((qid) => allQuestions.find((q) => String(q.id) === String(qid)))
          .filter(Boolean);
      }
      if (picked.length === 0 && (currentExam?.lessonId || fallbackLessonId)) {
        const lid = currentExam?.lessonId || fallbackLessonId;
        picked = allQuestions.filter((q) => String(q.lessonId) === String(lid) && q.difficulty !== "van_dung_cao").slice(0, 15);
      }
      if (picked.length === 0 && (currentExam?.topicId || fallbackTopicId)) {
        const tid = currentExam?.topicId || fallbackTopicId;
        picked = allQuestions.filter((q) => String(q.topicId) === String(tid) && q.difficulty !== "van_dung_cao").slice(0, 15);
      }
      if (picked.length === 0) {
        picked = (allQuestions.length ? allQuestions : FALLBACK_QUESTIONS).slice(0, 15);
      }

      // Đảm bảo sắp xếp thứ tự từ dễ -> vận dụng (không vận dụng cao)
      const diffRank = { nhan_biet: 1, thong_hieu: 2, van_dung: 3 };
      picked = picked
        .filter((q) => q.difficulty !== "van_dung_cao")
        .sort((a, b) => (diffRank[a.difficulty] || 2) - (diffRank[b.difficulty] || 2));

      questions = picked;
      activeQuestions = [...questions];
      renderQuestions();
      startElapsedClock();
    };

    container.addEventListener("change", (e) => {
      const input = e.target.closest('input[type="radio"]');
      if (!input || submitted) return;
      const qKey = String(input.name).replace(/^q_/, "");
      userAnswers[qKey] = input.value;
      updateQuizHeader();
    });

    submitBtn?.addEventListener("click", () => {
      if (submitted) return;
      const answeredCount = activeQuestions.filter((q) => Boolean(userAnswers[String(q.id)])).length;
      const unanswered = activeQuestions.length - answeredCount;
      if (unanswered > 0 && window.MathVizUI && typeof window.MathVizUI.openModal === "function" && document.getElementById("quizConfirmModal")) {
        if (quizConfirmMsg) {
          quizConfirmMsg.textContent = `Bạn mới chọn ${answeredCount}/${activeQuestions.length} câu (còn ${unanswered} câu bỏ trống). Bạn có chắc chắn muốn nộp bài để đánh giá ngay không?`;
        }
        window.MathVizUI.openModal("quizConfirmModal");
        return;
      }
      gradeQuiz();
    });

    quizConfirmSubmitBtn?.addEventListener("click", () => {
      if (window.MathVizUI && typeof window.MathVizUI.closeModal === "function") {
        window.MathVizUI.closeModal("quizConfirmModal");
      }
      gradeQuiz();
    });

    retryWrongBtn?.addEventListener("click", () => {
      const wrongList = activeQuestions.filter(
        (q) => userAnswers[String(q.id)] !== getQuestionCorrectAnswer(q)
      );
      if (wrongList.length === 0) return;
      isRetryMode = true;
      activeQuestions = wrongList;
      userAnswers = {};
      submitted = false;
      if (submitBtn) submitBtn.disabled = false;
      resultBanner?.classList.add("is-hidden");
      retryWrongBtn?.classList.add("is-hidden");
      startElapsedClock();
      renderQuestions();
    });

    quizGradeFilter?.addEventListener("change", () => {
      const list = populateExamSelect(null);
      if (list && list[0]) {
        loadSelectedExam(list[0], list[0].lessonId, list[0].topicId);
      }
    });

    quizExamSelect?.addEventListener("change", () => {
      const chosen = allExams.find((ex) => String(ex.id) === String(quizExamSelect.value)) || null;
      loadSelectedExam(chosen, chosen?.lessonId || null, chosen?.topicId || null);
    });

    toggleSectionState("quizStates", [container], "loading");
    try {
      const api = getApi();
      const params = new URLSearchParams(window.location.search);
      const urlLessonId = params.get("lessonId");
      const urlExamId = params.get("examId");
      const urlTopicId = params.get("topicId");
      if (api) {
        const [loadedQs, loadedExams] = await Promise.all([
          api.getAll("questions"),
          api.getAll("exams"),
        ]);
        allQuestions = Array.isArray(loadedQs) ? loadedQs.filter((q) => q.status !== "archived") : [];
        allExams = Array.isArray(loadedExams) ? loadedExams.filter((e) => e.status === "published" && !e.isDeleted) : [];
      }
      if (allQuestions.length === 0) allQuestions = FALLBACK_QUESTIONS;

      let initialExam = null;
      if (urlLessonId) {
        initialExam =
          allExams.find((ex) => String(ex.lessonId) === String(urlLessonId)) ||
          allExams.find((ex) => String(ex.id) === `ex-${urlLessonId}`) ||
          null;
      }
      if (!initialExam && urlExamId) {
        initialExam = allExams.find((ex) => String(ex.id) === String(urlExamId)) || null;
      }
      if (!initialExam && urlTopicId) {
        initialExam = allExams.find((ex) => String(ex.topicId) === String(urlTopicId)) || null;
      }
      if (!initialExam && allExams.length > 0) {
        initialExam = allExams.find((ex) => ex.lessonId === "l-61") || allExams[0];
      }

      if (quizGradeFilter && initialExam && (urlLessonId || urlExamId || urlTopicId)) {
        quizGradeFilter.value = String(initialExam.grade || "all");
      }
      populateExamSelect(initialExam ? initialExam.id : null);
      loadSelectedExam(initialExam, urlLessonId, urlTopicId);
    } catch {
      toggleSectionState("quizStates", [container], "error");
    }
  }

  /* ==================== 5. mock-exam.html ==================== */
  async function initMockExamPage() {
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
    const pdfExamMetaBar = document.getElementById("pdfExamMetaBar");
    const pdfExamNote = document.getElementById("pdfExamNote");
    const pdfSheetHeading = document.getElementById("pdfSheetHeading");
    const resetPdfExamBtn = document.getElementById("resetPdfExamBtn");
    const mockPdfFrame = document.getElementById("mockPdfFrame");
    const mockPdfFallback = document.getElementById("mockPdfFallback");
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
    const scoreBreakdown = document.getElementById("examScoreBreakdown");
    const mockPageTitle = document.getElementById("mockPageTitle");
    const mockPageSubtitle = document.getElementById("mockPageSubtitle");
    const mockConfirmTitle = document.getElementById("mockConfirmTitle");
    const mockConfirmMessage = document.getElementById("mockConfirmMessage");
    const mockConfirmSubmitBtn = document.getElementById("mockConfirmSubmitBtn");

    let pendingConfirmMode = null;
    let pdfResultState = null;
    let mcqResultState = null;

    const api = getApi();
    let pdfExams = buildSamplePdfExams();
    let mcqBank = [];

    if (api) {
      try {
        const [dbPdfs, dbQs] = await Promise.all([
          api.getAll("pdfExams"),
          api.getAll("questions"),
        ]);
        if (Array.isArray(dbPdfs) && dbPdfs.length > 0) pdfExams = dbPdfs;
        if (Array.isArray(dbQs) && dbQs.length > 0) mcqBank = dbQs;
      } catch {}
    }
    if (mcqBank.length === 0) mcqBank = FALLBACK_QUESTIONS;

    const total = 50;
    const examQuestions = Array.from({ length: total }, (_, idx) => {
      const base = mcqBank[idx % mcqBank.length];
      return {
        num: idx + 1,
        id: base.id || `q-${idx + 1}`,
        content: base.content,
        options: Array.isArray(base.options) && base.options.length === 4 ? base.options : ["0", "1", "2", "3"],
        correctAnswer: getQuestionCorrectAnswer(base) || "A",
        dangBai: base.dangBai || "tong_hop",
      };
    });

    let activeMode = "pdf";
    let currentPdfExam = pdfExams[0];
    let currentPdfAvailable = false;
    let pdfSubmitted = false;

    const normDsVal = (v) => {
      const s = String(v == null ? "" : v).trim().toUpperCase();
      if (s === "Đ" || s === "D" || s === "ĐÚNG") return "Đ";
      if (s === "S" || s === "SAI") return "S";
      return "";
    };

    const extractDsRow = (item) => {
      const subs = ["a", "b", "c", "d"];
      if (Array.isArray(item) && item.length === 4) {
        return item.map(normDsVal);
      }
      if (item && typeof item === "object") {
        const arr = subs.map((s) => normDsVal(item[s]));
        if (arr.every(Boolean)) return arr;
      }
      return [];
    };

    const getPdfExamMeta = (exam) => {
      const key = exam?.answerKey || {};
      const p1Key = Array.isArray(key.part1) ? key.part1.map((x) => String(x || "").trim().toUpperCase()).filter(Boolean) : [];
      const p2Key = Array.isArray(key.part2) ? key.part2.map(extractDsRow).filter((r) => r.length === 4) : [];
      const p3Key = Array.isArray(key.part3) ? key.part3.map((x) => String(x == null ? "" : x).trim()).filter(Boolean) : [];
      const hasAutoKey = p1Key.length > 0 || p2Key.length > 0 || p3Key.length > 0;
      const st = exam?.structure || {};
      const p1Count = hasAutoKey ? p1Key.length : Number(st.part1) || 12;
      const p2Count = hasAutoKey ? p2Key.length : Number(st.part2) || 2;
      const p3Count = hasAutoKey ? p3Key.length : Number(st.part3) || 4;
      const totalItems = p1Count + p2Count + p3Count;
      const maxAutoScore = hasAutoKey
        ? Math.round((p1Key.length * 0.25 + p2Key.length * 1.0 + p3Key.length * 0.5) * 100) / 100
        : 0;
      return {
        p1Key,
        p2Key,
        p3Key,
        p1Count,
        p2Count,
        p3Count,
        totalItems,
        hasAutoKey,
        maxAutoScore,
        hasEssay: Boolean(st.hasEssay) || (hasAutoKey && maxAutoScore < 9.99),
      };
    };

    const countPdfAnswered = () => {
      if (!pdfAnswerSheet) return 0;
      const meta = getPdfExamMeta(currentPdfExam);
      let count = 0;
      for (let i = 1; i <= meta.p1Count; i++) {
        if (pdfAnswerSheet.querySelector(`input[name="pdf_tn_${i}"]:checked`)) count += 1;
      }
      for (let i = 1; i <= meta.p2Count; i++) {
        const hasAnySub = ["a", "b", "c", "d"].some((sub) =>
          pdfAnswerSheet.querySelector(`input[name="pdf_ds_${i}_${sub}"]:checked`)
        );
        if (hasAnySub) count += 1;
      }
      for (let i = 1; i <= meta.p3Count; i++) {
        const inp = pdfAnswerSheet.querySelector(`input[name="pdf_tln_${i}"]`);
        if (inp && inp.value.trim() !== "") count += 1;
      }
      return count;
    };

    const syncSubmitBtnDisabled = () => {
      if (submitBtn) {
        submitBtn.disabled = activeMode === "pdf" ? pdfSubmitted : submitted;
      }
    };

    const renderResultBox = () => {
      const state = activeMode === "pdf" ? pdfResultState : mcqResultState;
      if (!resultBox) return;
      if (!state) {
        resultBox.classList.add("is-hidden");
        if (scoreBreakdown) scoreBreakdown.classList.add("is-hidden");
        return;
      }
      resultBox.classList.remove("is-hidden");
      if (scoreTitle) scoreTitle.textContent = state.title;
      if (scoreMeta) scoreMeta.textContent = state.meta;
      if (scoreBreakdown) {
        if (state.breakdownHtml) {
          scoreBreakdown.innerHTML = state.breakdownHtml;
          scoreBreakdown.classList.remove("is-hidden");
        } else {
          scoreBreakdown.innerHTML = "";
          scoreBreakdown.classList.add("is-hidden");
        }
      }
    };

    const renderPdfAnswerSheet = () => {
      const meta = getPdfExamMeta(currentPdfExam);
      const ex = currentPdfExam || {};

      if (pdfExamMetaBar) {
        const badges = [];
        if (ex.examCode) badges.push(`<span class="badge badge-primary">Mã đề ${escapeHtml(ex.examCode)}</span>`);
        if (meta.p1Count > 0) badges.push(`<span class="badge badge-neutral">${meta.p1Count} TN</span>`);
        if (meta.p2Count > 0) badges.push(`<span class="badge badge-neutral">${meta.p2Count} Đúng/Sai</span>`);
        if (meta.p3Count > 0) badges.push(`<span class="badge badge-neutral">${meta.p3Count} Trả lời ngắn</span>`);
        if (meta.hasAutoKey) {
          badges.push(`<span class="badge badge-success">Chấm tự động tối đa ${meta.maxAutoScore.toFixed(1)}đ</span>`);
        } else {
          badges.push(`<span class="badge badge-warning">Chưa có đáp án tự động (GV chấm)</span>`);
        }
        pdfExamMetaBar.innerHTML = badges.join("");
      }

      if (pdfExamNote) {
        if (ex.note) {
          pdfExamNote.textContent = ex.note;
          pdfExamNote.classList.remove("is-hidden");
        } else {
          pdfExamNote.classList.add("is-hidden");
        }
      }

      if (pdfSheetHeading) {
        pdfSheetHeading.textContent = `Phiếu trả lời (${meta.totalItems} câu theo cấu trúc đề)`;
      }

      if (!pdfAnswerSheet) return;
      let html = "";

      if (meta.p1Count > 0) {
        const tnHtml = Array.from({ length: meta.p1Count }, (_, i) => `
          <div class="list-row pdf-ans-row" id="pdf-p1-row-${i}">
            <strong>Câu ${i + 1}</strong>
            <div class="flex flex-wrap gap-2 items-center">
              ${["A", "B", "C", "D"]
                .map(
                  (o) =>
                    `<label class="check-label" id="pdf-p1-lbl-${i}-${o}"><input type="radio" name="pdf_tn_${i + 1}" value="${o}"> ${o}</label>`
                )
                .join("")}
              <span class="pdf-ans-key-tag is-hidden" id="pdf-p1-key-${i}"></span>
            </div>
          </div>
        `).join("");
        html += `<div class="pdf-sheet-section"><div class="pdf-sheet-part-title">Phần I — Trắc nghiệm nhiều lựa chọn (${meta.p1Count} câu × 0,25đ)</div>${tnHtml}</div>`;
      }

      if (meta.p2Count > 0) {
        const dsHtml = Array.from({ length: meta.p2Count }, (_, i) => `
          <div class="list-row list-row--stack pdf-ans-row" id="pdf-p2-card-${i}">
            <div class="flex items-center justify-between w-full gap-2">
              <strong>Câu Đ/S ${i + 1}</strong>
              <span class="badge badge-neutral is-hidden" id="pdf-p2-score-${i}"></span>
            </div>
            <div class="form-row-2 w-full">
              ${["a", "b", "c", "d"]
                .map(
                  (sub) => `
                <div class="pdf-sub-item" id="pdf-p2-sub-${i}-${sub}">
                  <span class="font-semibold">${sub})</span>
                  <div class="flex items-center gap-2">
                    ${["Đ", "S"]
                      .map((o) => `<label class="check-label"><input type="radio" name="pdf_ds_${i + 1}_${sub}" value="${o}"> ${o}</label>`)
                      .join("")}
                  </div>
                  <span class="pdf-ans-key-tag is-hidden" id="pdf-p2-key-${i}-${sub}"></span>
                </div>`
                )
                .join("")}
            </div>
          </div>
        `).join("");
        html += `<div class="pdf-sheet-section"><div class="pdf-sheet-part-title">Phần II — Trắc nghiệm Đúng / Sai (${meta.p2Count} câu × tối đa 1,0đ)</div>${dsHtml}</div>`;
      }

      if (meta.p3Count > 0) {
        const tlnHtml = Array.from({ length: meta.p3Count }, (_, i) => `
          <div class="list-row list-row--stack pdf-ans-row" id="pdf-p3-row-${i}">
            <div class="flex items-center justify-between w-full gap-2">
              <label class="font-semibold" for="pdf-p3-inp-${i}">Câu ${i + 1}</label>
              <span class="pdf-ans-key-tag is-hidden" id="pdf-p3-key-${i}"></span>
            </div>
            <input id="pdf-p3-inp-${i}" type="text" class="form-control" name="pdf_tln_${i + 1}" placeholder="Nhập đáp số (vd: 23,2 hoặc -15)...">
          </div>
        `).join("");
        html += `<div class="pdf-sheet-section"><div class="pdf-sheet-part-title">Phần III — Trả lời ngắn (${meta.p3Count} câu × 0,5đ)</div>${tlnHtml}</div>`;
      }

      pdfAnswerSheet.innerHTML = html;
    };

    const resetPdfSheet = () => {
      pdfSubmitted = false;
      pdfResultState = null;
      if (submitPdfExamBtn) {
        submitPdfExamBtn.disabled = false;
        submitPdfExamBtn.textContent = "Nộp bài PDF & Chấm điểm";
      }
      renderPdfAnswerSheet();
      renderResultBox();
      updateAnsweredCount();
      syncSubmitBtnDisabled();
    };

    const updateAnsweredCount = () => {
      if (!answeredEl) return;
      if (activeMode === "pdf") {
        const meta = getPdfExamMeta(currentPdfExam);
        answeredEl.textContent = `Đã trả lời: ${countPdfAnswered()} / ${meta.totalItems}`;
      } else {
        const count = answers.filter(Boolean).length;
        answeredEl.textContent = `Đã tô: ${count} / ${total}`;
      }
    };

    const updateMockPdfViewer = async () => {
      if (!currentPdfExam) return;
      const meta = getPdfExamMeta(currentPdfExam);
      const pdfUrl = currentPdfExam.pdfPath || currentPdfExam.pdfUrl || "";
      currentPdfAvailable = pdfUrl ? await checkPdfAvailable(pdfUrl) : false;

      if (currentPdfAvailable && mockPdfFrame) {
        const isDrive = isDrivePreviewUrl(pdfUrl);
        mockPdfFrame.src = isDrive ? pdfUrl : encodeURI(pdfUrl);
        mockPdfFrame.classList.remove("is-hidden");
        mockPdfFallback?.classList.add("is-hidden");
        if (mockPdfNotice) {
          const viewHref = currentPdfExam.pdfViewUrl || (isDrive ? toDriveViewUrl(pdfUrl) : encodeURI(pdfUrl));
          const codeHint = currentPdfExam.examCode ? ` (Mã đề ${escapeHtml(currentPdfExam.examCode)})` : "";
          mockPdfNotice.innerHTML =
            `Đang xem đề: <strong>${escapeHtml(currentPdfExam.title)}</strong>${codeHint} • ` +
            `<a href="${escapeHtml(viewHref)}" target="_blank" rel="noopener" class="text-primary">Mở toàn màn hình trên Drive ↗</a>`;
        }
      } else {
        if (mockPdfFrame) {
          mockPdfFrame.src = "about:blank";
          mockPdfFrame.classList.add("is-hidden");
        }
        if (mockPdfFallback) {
          mockPdfFallback.classList.remove("is-hidden");
          mockPdfFallback.innerHTML = `
            <span class="badge badge-primary">Đề minh họa chuẩn Bộ GD&amp;ĐT (Lớp ${escapeHtml(currentPdfExam.grade || 12)} • ${escapeHtml(currentPdfExam.term || "THPT")})</span>
            <h3 class="card-title m-0">${escapeHtml(currentPdfExam.title)}</h3>
            <p class="text-muted m-0">
              ${currentPdfExam.school ? `Nguồn: <strong>${escapeHtml(currentPdfExam.school)}</strong> • ` : ""}
              Thời gian: <strong>${escapeHtml(currentPdfExam.durationMinute || 90)} phút</strong> •
              Cấu trúc: <strong>${meta.p1Count} TN</strong> + <strong>${meta.p2Count} Đúng/Sai</strong> + <strong>${meta.p3Count} Trả lời ngắn</strong>.
            </p>
            <p class="text-muted m-0">
              <em>Tệp PDF gốc chưa khả dụng ngoại tuyến. Bạn vẫn có thể điền phiếu trả lời bên cạnh để chấm điểm tự động, hoặc chuyển sang tab <strong>"Đề trắc nghiệm 50 câu"</strong>.</em>
            </p>
          `;
        }
        if (mockPdfNotice) {
          mockPdfNotice.textContent = `Đang chọn: ${currentPdfExam.title}`;
        }
      }
    };

    const switchMode = (mode) => {
      activeMode = mode;
      const isPdf = mode === "pdf";
      pdfPanel?.classList.toggle("is-hidden", !isPdf);
      mcqPanel?.classList.toggle("is-hidden", isPdf);
      modePdfBtn?.classList.toggle("btn-primary", isPdf);
      modePdfBtn?.classList.toggle("btn-outline", !isPdf);
      modePdfBtn?.classList.remove("btn-secondary");
      modeMcqBtn?.classList.toggle("btn-primary", !isPdf);
      modeMcqBtn?.classList.toggle("btn-outline", isPdf);
      modeMcqBtn?.classList.remove("btn-secondary");
      if (mockPageTitle) {
        mockPageTitle.textContent = isPdf
          ? "Kho 60 đề thi thử PDF chuẩn Bộ GD&ĐT"
          : "Phòng thi thử THPT Quốc gia — 50 câu / 90 phút";
      }
      if (mockPageSubtitle) {
        mockPageSubtitle.textContent = isPdf
          ? "Xem đề PDF trực tuyến và điền phiếu trả lời tự động sinh đúng theo cấu trúc từng đề (TN / Đúng-Sai / Trả lời ngắn). Chấm điểm tự động chuẩn Bộ GD&ĐT 2025."
          : "Tô đáp án trên phiếu OMR tương ứng. Hệ thống sẽ cảnh báo nếu còn câu bỏ trống.";
      }
      renderResultBox();
      updateAnsweredCount();
      syncSubmitBtnDisabled();
    };

    modePdfBtn?.addEventListener("click", () => switchMode("pdf"));
    modeMcqBtn?.addEventListener("click", () => switchMode("mcq"));

    const renderPdfSelect = () => {
      const g = pdfGradeFilter?.value || "all";
      const t = pdfTermFilter?.value || "all";
      const filtered = pdfExams.filter(
        (ex) => (g === "all" || String(ex.grade) === String(g)) && (t === "all" || ex.term === t)
      );
      if (pdfExamSelect) {
        pdfExamSelect.innerHTML = filtered
          .map((ex) => {
            const codeTag = ex.examCode ? ` [Mã ${ex.examCode}]` : "";
            const keyTag = ex.hasAnswerKey ? "" : " (GV chấm)";
            return `<option value="${escapeHtml(ex.id)}">${escapeHtml(ex.title)}${escapeHtml(codeTag)}${escapeHtml(keyTag)}</option>`;
          })
          .join("");
        const urlPdfId = new URLSearchParams(window.location.search).get("pdfExamId");
        const fromUrl = urlPdfId ? filtered.find((ex) => String(ex.id) === String(urlPdfId)) : null;
        currentPdfExam = fromUrl || filtered[0] || pdfExams[0];
        if (currentPdfExam) pdfExamSelect.value = currentPdfExam.id;
      }
      updateMockPdfViewer();
      resetPdfSheet();
    };

    pdfGradeFilter?.addEventListener("change", renderPdfSelect);
    pdfTermFilter?.addEventListener("change", renderPdfSelect);
    pdfExamSelect?.addEventListener("change", () => {
      currentPdfExam = pdfExams.find((ex) => String(ex.id) === String(pdfExamSelect.value)) || pdfExams[0];
      updateMockPdfViewer();
      resetPdfSheet();
    });
    resetPdfExamBtn?.addEventListener("click", () => {
      resetPdfSheet();
      showToast("Đã làm mới phiếu trả lời.", "info");
    });

    jumpSolutionBtn?.addEventListener("click", () => {
      const solPage = currentPdfExam?.solutionPage || 5;
      const pdfUrl = currentPdfExam?.pdfPath || currentPdfExam?.pdfUrl || "";
      if (currentPdfAvailable && isDrivePreviewUrl(pdfUrl)) {
        showToast(`Lời giải chi tiết nằm từ trang ${solPage} trong khung PDF Google Drive ở trên (cuộn xuống trang ${solPage}).`, "info");
      } else if (currentPdfAvailable && mockPdfFrame && mockPdfFrame.src && mockPdfFrame.src !== "about:blank") {
        mockPdfFrame.src = `${mockPdfFrame.src.split("#")[0]}#page=${solPage}`;
        showToast(`Đã chuyển tới trang lời giải (#page=${solPage}).`, "info");
      } else {
        showToast(`Lời giải chi tiết nằm ở trang ${solPage} của tệp PDF gốc.`, "info");
      }
    });

    if (pdfAnswerSheet) {
      pdfAnswerSheet.addEventListener("change", updateAnsweredCount);
      pdfAnswerSheet.addEventListener("input", updateAnsweredCount);
    }

    const normalizeShortAns = (v) =>
      String(v == null ? "" : v)
        .trim()
        .replace(/[–−]/g, "-")
        .replace(/,/g, ".")
        .replace(/\s+/g, "")
        .toLowerCase();

    const submitPdfExam = async (force = false) => {
      if (pdfSubmitted) return;
      const meta = getPdfExamMeta(currentPdfExam);
      const answeredPdf = countPdfAnswered();
      const missingPdf = meta.totalItems - answeredPdf;
      if (!force && missingPdf > 0 && window.MathVizUI && typeof window.MathVizUI.openModal === "function" && document.getElementById("mockConfirmModal")) {
        pendingConfirmMode = "pdf";
        if (mockConfirmTitle) mockConfirmTitle.textContent = "Xác nhận nộp phiếu trả lời PDF";
        if (mockConfirmMessage) {
          mockConfirmMessage.textContent = `Bạn mới điền ${answeredPdf}/${meta.totalItems} mục (còn ${missingPdf} mục bỏ trống). Bạn có chắc chắn muốn nộp bài PDF ngay bây giờ không?`;
        }
        window.MathVizUI.openModal("mockConfirmModal");
        return;
      }

      const user = getCurrentUser();
      const { p1Key, p2Key, p3Key, p1Count, p2Count, p3Count, totalItems, hasAutoKey } = meta;

      let p1Correct = 0;
      let p1Score = 0;
      let p2SubCorrect = 0;
      let p2Score = 0;
      let p3Correct = 0;
      let p3Score = 0;
      let maxPoints = 0;
      const answerDetails = [];

      // Phần I: 0.25đ / câu
      for (let i = 0; i < p1Count; i++) {
        const sel = pdfAnswerSheet?.querySelector(`input[name="pdf_tn_${i + 1}"]:checked`)?.value || "";
        const expected = p1Key[i] || "";
        const row = document.getElementById(`pdf-p1-row-${i}`);
        const keyTag = document.getElementById(`pdf-p1-key-${i}`);
        if (expected) {
          maxPoints += 0.25;
          const ok = sel === expected;
          if (ok) {
            p1Correct += 1;
            p1Score += 0.25;
          }
          const keyLbl = document.getElementById(`pdf-p1-lbl-${i}-${expected}`);
          if (keyLbl) keyLbl.classList.add("pdf-ans-key-opt");
          if (row) row.classList.add(ok ? "pdf-ans-correct" : "pdf-ans-wrong");
          if (keyTag) {
            keyTag.classList.remove("is-hidden");
            keyTag.className = `pdf-ans-key-tag ${ok ? "pdf-ans-key-tag--ok" : "pdf-ans-key-tag--err"}`;
            keyTag.textContent = ok ? "✓ +0,25đ" : `ĐA: ${expected}`;
          }
          answerDetails.push({
            part: "I",
            label: `Phần I — Câu ${i + 1}`,
            selected: sel || "(Bỏ trống)",
            correct: expected,
            isCorrect: ok,
          });
        }
      }

      // Phần II: 1 ý = 0.1, 2 ý = 0.25, 3 ý = 0.5, 4 ý = 1.0
      const dsScale = [0, 0.1, 0.25, 0.5, 1.0];
      const subs = ["a", "b", "c", "d"];
      for (let i = 0; i < p2Count; i++) {
        const expArr = p2Key[i] || [];
        const selArr = subs.map(
          (sub) => pdfAnswerSheet?.querySelector(`input[name="pdf_ds_${i + 1}_${sub}"]:checked`)?.value || "-"
        );
        if (expArr.length === 4) {
          maxPoints += 1.0;
          let rightSubs = 0;
          for (let j = 0; j < 4; j++) {
            const sub = subs[j];
            const subBox = document.getElementById(`pdf-p2-sub-${i}-${sub}`);
            const subKey = document.getElementById(`pdf-p2-key-${i}-${sub}`);
            const okSub = selArr[j] === expArr[j];
            if (okSub) {
              rightSubs += 1;
              p2SubCorrect += 1;
            }
            if (subBox) subBox.classList.add(okSub ? "pdf-ans-correct" : "pdf-ans-wrong");
            if (subKey) {
              subKey.classList.remove("is-hidden");
              subKey.className = `pdf-ans-key-tag ${okSub ? "pdf-ans-key-tag--ok" : "pdf-ans-key-tag--err"}`;
              subKey.textContent = `(${expArr[j]})`;
            }
          }
          const qScore = dsScale[rightSubs] || 0;
          p2Score += qScore;
          const badge = document.getElementById(`pdf-p2-score-${i}`);
          if (badge) {
            badge.classList.remove("is-hidden");
            badge.className = `badge ${rightSubs === 4 ? "badge-success" : rightSubs >= 2 ? "badge-warning" : "badge-danger"}`;
            badge.textContent = `+${qScore.toFixed(2).replace(/\.?0+$/, "")}đ (${rightSubs}/4 ý)`;
          }
          answerDetails.push({
            part: "II",
            label: `Phần II — Đ/S ${i + 1}`,
            selected: selArr.join(""),
            correct: expArr.join(""),
            isCorrect: rightSubs === 4,
          });
        }
      }

      // Phần III: 0.5đ / câu
      for (let i = 0; i < p3Count; i++) {
        const inp = pdfAnswerSheet?.querySelector(`input[name="pdf_tln_${i + 1}"]`);
        const rawSel = inp ? inp.value.trim() : "";
        const expected = p3Key[i] || "";
        const row = document.getElementById(`pdf-p3-row-${i}`);
        const keyEl = document.getElementById(`pdf-p3-key-${i}`);
        if (expected) {
          maxPoints += 0.5;
          const ok = rawSel !== "" && normalizeShortAns(rawSel) === normalizeShortAns(expected);
          if (ok) {
            p3Correct += 1;
            p3Score += 0.5;
          }
          if (row) row.classList.add(ok ? "pdf-ans-correct" : "pdf-ans-wrong");
          if (keyEl) {
            keyEl.classList.remove("is-hidden");
            keyEl.className = `pdf-ans-key-tag ${ok ? "pdf-ans-key-tag--ok" : "pdf-ans-key-tag--err"}`;
            keyEl.textContent = ok ? `✓ Đúng (+0,5đ) • ĐA: ${expected}` : `Đáp án đúng: ${expected}`;
          }
          answerDetails.push({
            part: "III",
            label: `Phần III — TLN ${i + 1}`,
            selected: rawSel || "(Bỏ trống)",
            correct: expected,
            isCorrect: ok,
          });
        }
      }

      const rawEarned = Math.round((p1Score + p2Score + p3Score) * 100) / 100;
      const scaledScore = hasAutoKey && maxPoints > 0 ? Math.round((rawEarned / maxPoints) * 100) / 10 : 0;
      const attemptStatus = hasAutoKey ? "graded" : "pending_review";

      pdfSubmitted = true;
      if (submitPdfExamBtn) {
        submitPdfExamBtn.disabled = true;
        submitPdfExamBtn.textContent = "Đã nộp bài PDF";
      }
      if (pdfAnswerSheet) {
        pdfAnswerSheet.querySelectorAll("input").forEach((inp) => {
          inp.disabled = true;
        });
      }
      syncSubmitBtnDisabled();

      if (api) {
        try {
          await api.create("attempts", {
            studentId: user?.id || "u-01",
            examId: currentPdfExam?.id || "pdf-10-gk1-01",
            examTitle: currentPdfExam?.title || "Đề PDF chuẩn Bộ GD&ĐT",
            examType: "pdf_exam",
            score: scaledScore,
            autoScore: rawEarned,
            maxAutoScore: maxPoints,
            answeredCount: answeredPdf,
            totalQuestions: totalItems,
            answers: answerDetails,
            teacherFeedback: "",
            submittedAt: new Date().toISOString(),
            status: attemptStatus,
          });
        } catch {}
      }

      const breakdownParts = [];
      if (hasAutoKey && p1Key.length > 0) {
        breakdownParts.push(`<span class="badge badge-primary">Phần I: ${p1Correct}/${p1Key.length} (${p1Score.toFixed(2)}đ)</span>`);
      }
      if (hasAutoKey && p2Key.length > 0) {
        breakdownParts.push(`<span class="badge badge-primary">Phần II: ${p2SubCorrect}/${p2Key.length * 4} ý (${p2Score.toFixed(2)}đ)</span>`);
      }
      if (hasAutoKey && p3Key.length > 0) {
        breakdownParts.push(`<span class="badge badge-primary">Phần III: ${p3Correct}/${p3Key.length} (${p3Score.toFixed(2)}đ)</span>`);
      }
      if (hasAutoKey && maxPoints > 0 && maxPoints < 9.99) {
        breakdownParts.push(`<span class="badge badge-success">Quy đổi thang 10: ${scaledScore.toFixed(1)}/10</span>`);
      }

      pdfResultState = {
        title: hasAutoKey
          ? `Điểm tự động: ${rawEarned.toFixed(2).replace(/\.?0+$/, "")} / ${maxPoints.toFixed(1)} điểm`
          : "Đã nộp bài PDF — Chờ Giáo viên chấm",
        meta: hasAutoKey
          ? `Đề: ${currentPdfExam?.title || ""}${currentPdfExam?.examCode ? ` (Mã ${currentPdfExam.examCode})` : ""} • Đã điền: ${answeredPdf}/${totalItems} mục • Đã tô xanh/đỏ và hiển thị đáp án đúng bên dưới.`
          : `Đề: ${currentPdfExam?.title || ""} • Đã điền: ${answeredPdf}/${totalItems} mục • PDF gốc chưa kèm bảng đáp án (đã gửi Giáo viên chấm).`,
        breakdownHtml: breakdownParts.join(""),
      };
      renderResultBox();
      resultBox?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      showToast(
        hasAutoKey
          ? `Đã chấm tự động: ${rawEarned.toFixed(2).replace(/\.?0+$/, "")}/${maxPoints.toFixed(1)} điểm!`
          : "Đã nộp phiếu trả lời — chờ Giáo viên chấm!",
        "success"
      );
    };

    submitPdfExamBtn?.addEventListener("click", () => submitPdfExam(false));

    const perPage = 10;
    let currentPage = 1;
    const answers = new Array(total).fill(null);
    let remainingSec = 90 * 60;
    let submitted = false;

    const renderMcqPage = () => {
      if (!mcqQuestionsList || !mcqPagination) return;
      const LETTERS = ["A", "B", "C", "D"];
      const start = (currentPage - 1) * perPage;
      const end = Math.min(total, start + perPage);
      mcqQuestionsList.innerHTML = Array.from({ length: end - start }, (_, idx) => {
        const qIdx = start + idx;
        const q = examQuestions[qIdx];
        const qNum = q.num;
        return `
          <div id="mcq_q_${qNum}" class="list-row list-row--stack">
            <div><strong>Câu ${qNum}:</strong> ${escapeHtml(q.content)}</div>
            <div class="form-row-2 mt-2 w-full">
              ${q.options
                .map((opt, optIdx) => {
                  const letter = LETTERS[optIdx] || "A";
                  const optStr = String(opt == null ? "" : opt).trim();
                  const display = /^[A-D]\.\s*/i.test(optStr) ? optStr : `${letter}. ${optStr}`;
                  return `<label class="quiz-option-row"><input type="radio" name="mcq_q_${qNum}" value="${letter}" ${answers[qIdx] === letter ? "checked" : ""} ${submitted ? "disabled" : ""}><span>${escapeHtml(display)}</span></label>`;
                })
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
      const missingCount = total - answeredCount;
      if (!force && missingCount > 0 && window.MathVizUI && typeof window.MathVizUI.openModal === "function" && document.getElementById("mockConfirmModal")) {
        pendingConfirmMode = "mcq";
        if (mockConfirmTitle) mockConfirmTitle.textContent = "Cảnh báo còn câu bỏ trống";
        if (mockConfirmMessage) {
          mockConfirmMessage.textContent = `Bạn mới tô ${answeredCount}/${total} câu (còn ${missingCount} câu bỏ trống). Bạn có chắc chắn muốn nộp bài thi ngay bây giờ không?`;
        }
        window.MathVizUI.openModal("mockConfirmModal");
        return;
      }

      submitted = true;
      clearInterval(timerId);
      omrGrid.querySelectorAll('input[type="radio"]').forEach((inp) => {
        inp.disabled = true;
      });
      syncSubmitBtnDisabled();

      let correct = 0;
      const correctByDang = {};
      const answerDetails = [];
      for (let i = 0; i < total; i++) {
        const q = examQuestions[i];
        const ok = answers[i] === q.correctAnswer;
        answerDetails.push({
          questionId: q.id,
          label: `Câu ${q.num}`,
          selected: answers[i] || "(Bỏ trống)",
          correct: q.correctAnswer,
          isCorrect: ok,
        });
        if (ok) {
          correct += 1;
          correctByDang[q.dangBai] = (correctByDang[q.dangBai] || 0) + 1;
        }
      }

      const score = Math.round(((correct / total) * 10) * 10) / 10;
      mcqResultState = {
        title: `Điểm quy đổi THPT: ${score.toFixed(1)} / 10.0`,
        meta: `Đề thi thử THPT Quốc gia (50 câu) • Số câu đúng: ${correct}/${total} • Đã tô: ${answeredCount}/${total}`,
      };
      renderResultBox();

      if (api) {
        try {
          const user = getCurrentUser();
          await api.create("attempts", {
            studentId: user?.id || "u-01",
            examId: "mock-50",
            examTitle: "Đề thi thử THPT Quốc gia (50 câu)",
            examType: "mock_mcq",
            score,
            autoScore: score,
            correctCount: correct,
            totalQuestions: total,
            correctByDang,
            answers: answerDetails,
            teacherFeedback: "",
            submittedAt: new Date().toISOString(),
            status: "graded",
          });
        } catch {}
      }
      renderMcqPage();
      showToast(`Đã nộp bài! Điểm của bạn: ${score.toFixed(1)}/10`, "success");
    }

    mockConfirmSubmitBtn?.addEventListener("click", () => {
      if (window.MathVizUI && typeof window.MathVizUI.closeModal === "function") {
        window.MathVizUI.closeModal("mockConfirmModal");
      }
      const modeToSubmit = pendingConfirmMode;
      pendingConfirmMode = null;
      if (modeToSubmit === "pdf") {
        submitPdfExam(true);
      } else if (modeToSubmit === "mcq") {
        submitExam(true);
      }
    });

    submitBtn?.addEventListener("click", () => {
      if (activeMode === "pdf") {
        submitPdfExam(false);
      } else {
        submitExam(false);
      }
    });
    renderPdfSelect();
    renderMcqPage();
    switchMode("pdf");
  }

  /* ==================== 6. my-progress.html ==================== */
  async function initProgressPage() {
    const states = document.getElementById("progressStates");
    if (!states) return;

    const kpiValues = document.querySelectorAll(".kpi-card .kpi-value");
    const chartEl = document.getElementById("progressChart") || document.querySelector(".progress-chart");
    const breakdownEl = document.getElementById("topicBreakdownList");
    const historyList = document.getElementById("attemptHistoryList");
    const api = getApi();
    if (!api) return;

    const DANG_LABELS = {
      tim_cuc_tri: "Cực trị & Khảo sát hàm số",
      tiem_can: "Đường tiệm cận",
      don_dieu: "Tính đơn điệu hàm số",
      min_max: "GTLN / GTNN",
      tich_phan: "Nguyên hàm & Tích phân",
      hinh_3d: "Hình học không gian 3D & Oxyz",
      mu_logarit: "Mũ & Logarit",
      luong_giac: "Lượng giác",
      xac_suat: "Xác suất & Thống kê",
      thong_ke: "Thống kê mô tả",
      day_so: "Dãy số & Cấp số",
      gioi_han: "Giới hạn & Liên tục",
      dao_ham: "Đạo hàm",
      tong_hop: "Tổng hợp THPT",
    };

    try {
      const [allAttempts, lessons, exams, topics, pdfExams] = await Promise.all([
        api.getAll("attempts"),
        api.getAll("lessons"),
        api.getAll("exams"),
        api.getAll("topics"),
        api.getAll("pdfExams"),
      ]);
      const user = getCurrentUser();
      const attempts = Array.isArray(allAttempts)
        ? (user && user.role === "student"
            ? allAttempts.filter((a) => String(a.studentId) === String(user.id))
            : allAttempts)
        : [];
      const graded = attempts.filter(
        (a) => a.status === "graded" && a.score !== null && a.score !== undefined && !Number.isNaN(Number(a.score))
      );

      const avg = graded.length
        ? graded.reduce((sum, a) => sum + (Number(a.score) || 0), 0) / graded.length
        : 0;
      const accuracyPct = Math.round(Math.max(0, Math.min(100, avg * 10)));

      if (kpiValues.length >= 1) kpiValues[0].textContent = graded.length ? avg.toFixed(1) : "0.0";
      if (Array.isArray(lessons) && kpiValues.length >= 2) {
        const userDoneIds = getCompletedLessonIds(user?.id);
        const publishedLessons = lessons.filter((l) => l.status === "published" && !l.isDeleted);
        const doneCount = publishedLessons.filter((l) => userDoneIds.includes(String(l.id))).length;
        kpiValues[1].textContent = `${doneCount} / ${publishedLessons.length || lessons.length}`;
      }
      if (kpiValues.length >= 3) {
        kpiValues[2].textContent = `${accuracyPct}%`;
      }

      // Dynamic 5-attempt bar chart (đồng bộ với tập graded dùng tính điểm TB)
      if (chartEl) {
        const chartSource = graded.length > 0 ? graded : attempts;
        const recent5 = chartSource.slice(0, 5).reverse();
        if (recent5.length === 0) {
          chartEl.innerHTML = `<p class="text-muted m-0">Chưa có dữ liệu điểm để vẽ biểu đồ.</p>`;
        } else {
          chartEl.innerHTML = recent5
            .map((a, idx) => {
              const sc = Math.max(0, Math.min(10, Number(a.score) || 0));
              const hPx = Math.max(14, Math.round((sc / 10) * 140));
              const barClass = sc >= 8 ? "progress-bar--success" : sc >= 6.5 ? "progress-bar--primary" : sc >= 5 ? "progress-bar--secondary" : "progress-bar--warning";
              return `
                <div class="progress-chart-item">
                  <div class="progress-bar progress-bar-dynamic ${barClass}" style="height:${hPx}px" title="${sc.toFixed(1)}/10"></div>
                  <small class="text-muted">Lần ${idx + 1} (${sc.toFixed(1)})</small>
                </div>
              `;
            })
            .join("");
        }
      }

      // Dynamic topic/dạng bài breakdown from attempts
      const dangStats = {};
      attempts.forEach((a) => {
        const scorePct = Math.round(Math.max(0, Math.min(100, (Number(a.score) || 0) * 10)));
        if (a.correctByDang && typeof a.correctByDang === "object" && Object.keys(a.correctByDang).length > 0) {
          Object.keys(a.correctByDang).forEach((k) => {
            if (!dangStats[k]) dangStats[k] = { sumPct: 0, count: 0 };
            dangStats[k].sumPct += scorePct;
            dangStats[k].count += 1;
          });
        } else {
          const ex = (exams || []).find((e) => String(e.id) === String(a.examId));
          const topic = ex && ex.topicId ? (topics || []).find((t) => String(t.id) === String(ex.topicId)) : null;
          const key = topic
            ? topic.title
            : a.examId === "mock-50"
              ? "tong_hop"
              : a.examType === "pdf_exam"
                ? "Đề PDF chuẩn Bộ GD&ĐT"
                : "tong_hop";
          if (!dangStats[key]) dangStats[key] = { sumPct: 0, count: 0 };
          dangStats[key].sumPct += scorePct;
          dangStats[key].count += 1;
        }
      });

      const breakdownRows = Object.entries(dangStats)
        .map(([k, v]) => ({
          key: k,
          label: DANG_LABELS[k] || k,
          pct: Math.round(v.sumPct / Math.max(1, v.count)),
        }))
        .sort((a, b) => b.pct - a.pct);

      if (kpiValues.length >= 4) {
        const weakest = breakdownRows.length ? breakdownRows[breakdownRows.length - 1] : null;
        kpiValues[3].textContent = weakest ? weakest.label : "Chưa có dữ liệu";
      }

      if (breakdownEl) {
        if (breakdownRows.length === 0) {
          breakdownEl.innerHTML = `<div class="list-row"><span class="text-muted">Làm đề luyện để hệ thống phân tích tỷ lệ đúng theo chuyên đề.</span></div>`;
        } else {
          breakdownEl.innerHTML = breakdownRows
            .slice(0, 6)
            .map((row) => {
              const badgeCls = row.pct >= 80 ? "badge-success" : row.pct >= 60 ? "badge-primary" : "badge-warning";
              return `
                <div class="list-row">
                  <div class="list-row-title">${escapeHtml(row.label)}</div>
                  <div class="list-row-actions">
                    <span class="badge ${badgeCls}">${row.pct}%</span>
                    ${row.pct < 70 ? '<a href="lesson-view.html" class="btn btn-secondary btn-sm">Ôn ngay</a>' : ""}
                  </div>
                </div>
              `;
            })
            .join("");
        }
      }

      if (historyList && Array.isArray(attempts)) {
        if (attempts.length === 0) {
          historyList.innerHTML = `<div class="list-row"><span class="text-muted">Bạn chưa có lượt làm bài nào. Hãy bắt đầu với "Làm đề luyện" hoặc "Thi thử".</span></div>`;
        } else {
          historyList.innerHTML = attempts
            .map((a) => {
              const ex = (exams || []).find((e) => String(e.id) === String(a.examId));
              const pdf = (pdfExams || []).find((p) => String(p.id) === String(a.examId));
              const exLabel = a.examTitle || (a.examId === "mock-50" ? "Đề thi thử THPT Quốc gia (50 câu)" : (ex?.title || pdf?.title || ""));
              const m =
                window.MathVizUI && typeof window.MathVizUI.evaluateMastery === "function"
                  ? window.MathVizUI.evaluateMastery(a)
                  : null;
              const ds = m && m.difficultyStats;
              const diffText = ds
                ? ` • NB: ${ds.nhan_biet.correct}/${ds.nhan_biet.total}, TH: ${ds.thong_hieu.correct}/${ds.thong_hieu.total}, VD: ${ds.van_dung.correct}/${ds.van_dung.total}`
                : "";
              return `
                <article class="list-row">
                  <div>
                    <div class="list-row-title">Lần làm bài #${escapeHtml(a.id)}${exLabel ? ` — ${escapeHtml(exLabel)}` : ""} — Điểm: ${Number(a.score || 0).toFixed(1)}/10</div>
                    <div class="list-row-meta">
                      ${m ? `Mức độ hiểu bài: <strong>${escapeHtml(m.shortLabel)}</strong>${escapeHtml(diffText)}<br>` : ""}
                      Nhận xét của Giáo viên: <strong>${escapeHtml(a.teacherFeedback || a.feedback || "Chưa có nhận xét")}</strong>
                    </div>
                  </div>
                  <div class="list-row-actions">
                    ${m ? `<span class="badge ${m.badgeClass}">${escapeHtml(m.shortLabel)}</span>` : ""}
                    <span class="badge ${a.status === "graded" ? "badge-success" : "badge-warning"}">${a.status === "graded" ? "Đã chấm" : "Chờ chấm"}</span>
                  </div>
                </article>
              `;
            })
            .join("");
        }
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
    const emptyResetBtn = document.getElementById("formulaEmptyResetBtn");

    let formulas = [];
    let pinnedIds = readStorageArray(PINNED_FORMULAS_KEY).map(String).filter((x) => x && x !== "NaN" && x !== "null");

    const updatePinnedCount = () => {
      if (pinnedCountEl) pinnedCountEl.textContent = `Đã ghim: ${pinnedIds.length}`;
    };

    const populateTopicOptions = () => {
      if (!topicSelect) return;
      const groups = Array.from(
        new Set(formulas.map((f) => String(f.group || f.topic || "").trim()).filter(Boolean))
      );
      if (groups.length > 0) {
        topicSelect.innerHTML =
          `<option value="all">Tất cả chuyên đề (${groups.length} nhóm)</option>` +
          groups.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("");
      }
    };

    const renderFormulas = () => {
      const kw = (searchInput?.value || "").trim().toLowerCase();
      const topic = topicSelect?.value || "all";
      const onlyPinned = Boolean(onlyPinnedCheck?.checked);

      const filtered = formulas.filter((f) => {
        const fid = String(f.id);
        const matchKw =
          !kw ||
          (f.title || "").toLowerCase().includes(kw) ||
          (f.expression || "").toLowerCase().includes(kw) ||
          (f.note || "").toLowerCase().includes(kw);
        const topicLabel = String(f.group || f.topic || "");
        const matchTopic = topic === "all" || topicLabel === topic || topicLabel.includes(topic);
        const matchPinned = !onlyPinned || pinnedIds.includes(fid);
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
          const fid = String(f.id);
          const isPinned = pinnedIds.includes(fid);
          const grp = f.group || f.topic || "";
          return `
            <article class="list-row">
              <div>
                <div class="list-row-title">${escapeHtml(f.title)}${grp ? ` <span class="badge badge-neutral">${escapeHtml(grp)}</span>` : ""}</div>
                <div class="list-row-meta"><strong>${escapeHtml(f.expression)}</strong> — ${escapeHtml(f.note || "")}</div>
              </div>
              <div class="list-row-actions">
                <button type="button" class="btn btn-sm ${isPinned ? "btn-warning" : "btn-outline"}" data-pin-formula="${escapeHtml(fid)}">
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
      const id = String(btn.getAttribute("data-pin-formula"));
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
    emptyResetBtn?.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      if (topicSelect) topicSelect.value = "all";
      if (onlyPinnedCheck) onlyPinnedCheck.checked = false;
      renderFormulas();
    });

    toggleSectionState("formulaStates", [listEl], "loading");
    try {
      const api = getApi();
      const loaded = api ? await api.getAll("formulas") : FALLBACK_FORMULAS;
      formulas = Array.isArray(loaded) && loaded.length ? loaded : FALLBACK_FORMULAS;
      populateTopicOptions();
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
    const lessonSgkPageBadge = document.getElementById("lessonSgkPageBadge");
    const lessonTitle = document.getElementById("lessonTitle");
    const lessonBody = document.getElementById("lessonBody");
    const tipTexts = document.querySelectorAll("#tipBox .tip-box-text");
    const variationTitle = document.getElementById("variationTitle");
    const variationTable = document.getElementById("variationTable");
    const markDoneBtn = document.getElementById("markDoneBtn");
    const openSgkJsonQuickBtn = document.getElementById("openSgkJsonQuickBtn");
    const lessonPracticeLink = document.getElementById("lessonPracticeLink");

    const sgkModeJsonBtn = document.getElementById("sgkModeJsonBtn");
    const sgkModeDriveBtn = document.getElementById("sgkModeDriveBtn");
    const sgkJsonView = document.getElementById("sgkJsonView");
    const sgkDriveView = document.getElementById("sgkDriveView");
    const sgkSearchInput = document.getElementById("sgkSearchInput");
    const sgkJsonContainer = document.getElementById("sgkJsonContainer");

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
    let currentToolId = allTools[0]?.id || "cubic_extrema";
    let labState = window.MathVizLab.createDefaultState(currentToolId);
    let controlRefs = {};
    let drag3D = null;

    const api = getApi();
    let dbLessons = [];
    let dbTextbooks = [];
    if (api) {
      try {
        const [resLessons, resTextbooks] = await Promise.all([
          api.getAll("lessons", { includeDeleted: true }),
          api.getAll("textbooks"),
        ]);
        if (Array.isArray(resLessons)) dbLessons = resLessons;
        if (Array.isArray(resTextbooks)) dbTextbooks = resTextbooks;
      } catch {}
    }

    const escLab = (v) =>
      String(v == null ? "" : v)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const findMatchedLesson = (tool) => {
      if (!tool) return null;
      const exactViz = dbLessons.find(
        (l) => l.vizType === tool.id || l.vizId === tool.id
      );
      if (exactViz) return exactViz;
      const byTopic = dbLessons.filter((l) => tool.topicId && String(l.topicId) === String(tool.topicId));
      const byIdInTopic = byTopic.find((l) => tool.lessonId && String(l.id) === String(tool.lessonId));
      if (byIdInTopic) return byIdInTopic;
      return byTopic[0] || null;
    };

    const getFilteredTools = () => {
      const g = gradeFilter?.value || "all";
      return g === "all" ? allTools : allTools.filter((t) => t.grade === g);
    };

    const populateExplorer = () => {
      if (!explorerSelect) return;
      const byGrade = { G10: [], G11: [], G12: [] };
      allTools.forEach((t) => {
        const g = byGrade[t.grade] ? t.grade : "G12";
        byGrade[g].push(t);
      });
      explorerSelect.innerHTML = ["G10", "G11", "G12"]
        .map((g) => {
          const items = byGrade[g];
          if (!items.length) return "";
          const label = `Toán Lớp ${g.replace("G", "")} (${items.length} công cụ)`;
          const opts = items
            .map((t) => {
              const code = (t.lessonId || t.id).toUpperCase();
              const icon = t.icon ? `${t.icon} ` : "";
              return `<option value="${escLab(t.id)}">${icon}[${code}] ${escLab(t.chapter || "")} — ${escLab(t.title)}</option>`;
            })
            .join("");
          return `<optgroup label="${label}">${opts}</optgroup>`;
        })
        .join("");
      explorerSelect.value = currentToolId;
    };

    const populateChaptersAndLessons = () => {
      const tools = getFilteredTools();
      const chapters = Array.from(new Set(tools.map((t) => t.chapter)));
      if (chapterSelect) {
        chapterSelect.innerHTML = chapters.map((c) => `<option value="${escLab(c)}">${escLab(c)}</option>`).join("");
        const currentTool = window.MathVizLab.getById(currentToolId);
        if (currentTool && chapters.includes(currentTool.chapter)) {
          chapterSelect.value = currentTool.chapter;
        }
      }
      const ch = chapterSelect?.value || chapters[0];
      const inChapter = tools.filter((t) => t.chapter === ch);
      if (lessonSelect) {
        lessonSelect.innerHTML = inChapter
          .map((t) => `<option value="${escLab(t.id)}">${escLab(t.title)}</option>`)
          .join("");
        if (inChapter.some((t) => t.id === currentToolId)) {
          lessonSelect.value = currentToolId;
        } else if (inChapter[0]) {
          currentToolId = inChapter[0].id;
          lessonSelect.value = currentToolId;
        }
      }
    };

    const updateAnalysisBox = (tool, renderOut) => {
      if (!variationTitle || !variationTable) return;
      if (renderOut && (renderOut.title || renderOut.table != null)) {
        if (renderOut.title) variationTitle.textContent = renderOut.title;
        if (renderOut.table != null) variationTable.textContent = renderOut.table;
        return;
      }
      if (tool.is3D || tool.mode === "3d") {
        variationTitle.textContent = `Phân tích mô phỏng 3D — ${tool.title}`;
        variationTable.textContent = `Góc xoay: yaw=${labState.yaw ?? labState.angle ?? 35}° (kéo chuột trực tiếp trên Canvas để xoay 3D)`;
      } else {
        variationTitle.textContent = `Phân tích trực quan 2D — ${tool.title}`;
        variationTable.textContent = tool.hint || "Kéo các thanh trượt để quan sát sự thay đổi của đồ thị.";
      }
    };

    const renderControls = (tool) => {
      if (!controlsContainer) return;
      controlRefs = {};
      controlsContainer.innerHTML = "";

      if (tool.hint) {
        const hintEl = document.createElement("p");
        hintEl.className = "lab-hint-bar lab-control-item--wide";
        hintEl.textContent = `${tool.icon || "🧪"} ${tool.hint}`;
        controlsContainer.appendChild(hintEl);
      }

      if (Array.isArray(tool.controls) && tool.controls.length > 0) {
        tool.controls.forEach((ctrl) => {
          const wrap = document.createElement("div");
          wrap.className = "form-group lab-control-item";
          if (ctrl.type === "select" || ctrl.type === "toggle") {
            wrap.classList.add("lab-control-item--wide");
          }

          if (ctrl.type === "range") {
            const valId = `labVal_${ctrl.key}`;
            const unit = ctrl.unit || "";
            wrap.innerHTML =
              `<label class="form-label" for="labCtrl_${escLab(ctrl.key)}">${escLab(ctrl.label)}: <strong id="${escLab(valId)}">${escLab(labState[ctrl.key])}${escLab(unit)}</strong></label>` +
              `<input type="range" id="labCtrl_${escLab(ctrl.key)}" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step}" value="${labState[ctrl.key]}">`;
            const input = wrap.querySelector("input");
            const valSpan = wrap.querySelector(`#${valId}`);
            controlRefs[ctrl.key] = { input, valSpan, unit };
            input?.addEventListener("input", () => {
              const num = parseFloat(input.value);
              labState[ctrl.key] = num;
              if (valSpan) valSpan.textContent = `${num}${unit}`;
              renderCurrentTool();
            });
          } else if (ctrl.type === "select") {
            const optsHtml = (ctrl.options || [])
              .map(
                (o) =>
                  `<option value="${escLab(o.value)}"${String(o.value) === String(labState[ctrl.key]) ? " selected" : ""}>${escLab(o.label)}</option>`
              )
              .join("");
            wrap.innerHTML =
              `<label class="form-label" for="labCtrl_${escLab(ctrl.key)}">${escLab(ctrl.label)}</label>` +
              `<select id="labCtrl_${escLab(ctrl.key)}" class="form-select">${optsHtml}</select>`;
            const sel = wrap.querySelector("select");
            controlRefs[ctrl.key] = { input: sel };
            sel?.addEventListener("change", () => {
              const raw = sel.value;
              const num = Number(raw);
              labState[ctrl.key] = raw !== "" && !Number.isNaN(num) && typeof ctrl.default === "number" ? num : raw;
              renderCurrentTool();
            });
          } else if (ctrl.type === "toggle") {
            wrap.innerHTML =
              `<label class="lab-toggle-row"><input type="checkbox" id="labCtrl_${escLab(ctrl.key)}"${labState[ctrl.key] ? " checked" : ""}><span>${escLab(ctrl.label)}</span></label>`;
            const cb = wrap.querySelector("input");
            controlRefs[ctrl.key] = { input: cb };
            cb?.addEventListener("change", () => {
              labState[ctrl.key] = cb.checked;
              renderCurrentTool();
            });
          } else if (ctrl.type === "button") {
            wrap.innerHTML = `<button type="button" class="btn btn-secondary btn-sm lab-action-btn">${escLab(ctrl.label)}</button>`;
            const btn = wrap.querySelector("button");
            btn?.addEventListener("click", () => {
              labState[ctrl.key] = (Number(labState[ctrl.key]) || 0) + 1;
              renderCurrentTool();
            });
          }

          controlsContainer.appendChild(wrap);
        });
        return;
      }

      // Fallback controls if a custom tool has no controls[]
      const specs = [
        ["a", -3, 3, 0.5],
        ["b", -4, 4, 0.5],
        ["c", -5, 5, 0.5],
        ["d", -4, 4, 0.5],
      ];
      specs.forEach(([k, min, max, step]) => {
        const wrap = document.createElement("label");
        wrap.className = "form-group lab-control-item";
        wrap.innerHTML =
          `<span class="form-label">${k} = <strong id="labVal_${k}">${labState[k] ?? 0}</strong></span>` +
          `<input type="range" data-lab-param="${k}" min="${min}" max="${max}" step="${step}" value="${labState[k] ?? 0}">`;
        const sl = wrap.querySelector("input");
        const valEl = wrap.querySelector(`#labVal_${k}`);
        sl?.addEventListener("input", () => {
          labState[k] = parseFloat(sl.value);
          if (valEl) valEl.textContent = sl.value;
          renderCurrentTool();
        });
        controlsContainer.appendChild(wrap);
      });
    };

    let sgkViewMode = "json";
    let currentSgkLesson = null;
    let currentMatchedLesson = null;
    let currentActiveTool = null;
    let driveIframeLoadedForId = null;
    const sgkGradeCache = {};

    const renderKatexMath = (el) => {
      if (el && typeof window.renderMathInElement === "function") {
        try {
          window.renderMathInElement(el, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "$", right: "$", display: false },
            ],
            throwOnError: false,
          });
        } catch {}
      }
    };

    const formatSgkInline = (str) =>
      escLab(str)
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, "<em>$1</em>")
        .replace(/`([^`]+?)`/g, "<code>$1</code>");

    const loadSgkGradeData = async (gradeNum) => {
      const g = [10, 11, 12].includes(Number(gradeNum)) ? Number(gradeNum) : 12;
      if (sgkGradeCache[g]) return sgkGradeCache[g];
      try {
        const res = await fetch(`../data/sgk-g${g}.json`);
        if (res.ok) {
          const data = await res.json();
          const map = {};
          (data.lessons || []).forEach((item) => {
            map[String(item.id)] = item;
          });
          sgkGradeCache[g] = map;
          return map;
        }
      } catch {}
      sgkGradeCache[g] = {};
      return {};
    };

    const renderSgkJsonContent = (sgkLesson, query = "") => {
      if (!sgkJsonContainer) return;
      if (!sgkLesson) {
        sgkJsonContainer.innerHTML = `<p class="text-muted m-0">Đang cập nhật nội dung SGK chắt lọc cho bài học này. Bạn có thể mở tab <strong>"Xem PDF gốc (Drive)"</strong> để xem trang sách gốc.</p>`;
        return;
      }

      const q = String(query || "").trim().toLowerCase();
      const sections = Array.isArray(sgkLesson.sections) ? sgkLesson.sections : [];
      const filteredSections = sections.filter((sec) => {
        if (!q) return true;
        const blob = [
          sec.heading || "",
          ...(sec.keyBoxes || []),
          ...(sec.examples || []).map((ex) => `${ex.title || ""} ${ex.prompt || ""} ${ex.solution || ""}`),
        ]
          .join(" ")
          .toLowerCase();
        return blob.includes(q);
      });

      const sectionsHtml = filteredSections
        .map((sec, sIdx) => {
          const boxesHtml = (sec.keyBoxes || [])
            .map((b) => `<div class="sgk-key-box">${formatSgkInline(b)}</div>`)
            .join("");
          const exHtml = (sec.examples || [])
            .map(
              (ex, eIdx) => `
              <div class="sgk-example-card">
                <div class="sgk-example-head">
                  <span class="sgk-example-title">📘 ${formatSgkInline(ex.title || "Ví dụ minh họa")}</span>
                  <button type="button" class="btn btn-outline btn-sm js-toggle-sgk-sol" data-sol-id="sgkSol_${sIdx}_${eIdx}">Hiện lời giải</button>
                </div>
                <div class="sgk-example-prompt">${formatSgkInline(ex.prompt || "")}</div>
                <div id="sgkSol_${sIdx}_${eIdx}" class="sgk-example-solution is-hidden">
                  <strong>Lời giải:</strong><br>${formatSgkInline(ex.solution || "")}
                </div>
              </div>`
            )
            .join("");
          return `<section class="sgk-section"><h3 class="sgk-section-heading">${escLab(sec.heading || "")}</h3>${boxesHtml}${exHtml}</section>`;
        })
        .join("");

      const qcList = Array.isArray(sgkLesson.quickCheck) ? sgkLesson.quickCheck : [];
      const qcHtml = qcList
        .map(
          (qc, idx) => `
          <div class="sgk-qc-item" data-qc-idx="${idx}">
            <div class="sgk-qc-q">Câu ${idx + 1}. ${formatSgkInline(qc.question || "")}</div>
            <div class="sgk-qc-opts">
              ${(qc.options || [])
                .map(
                  (opt, oIdx) =>
                    `<button type="button" class="sgk-qc-opt" data-qc-idx="${idx}" data-opt-idx="${oIdx}">${formatSgkInline(opt)}</button>`
                )
                .join("")}
            </div>
            <div class="sgk-qc-feedback text-muted" id="sgkQcFb_${idx}"></div>
          </div>`
        )
        .join("");

      sgkJsonContainer.innerHTML = `
        <div class="sgk-header-meta">
          <span class="badge badge-primary">Toán ${escLab(sgkLesson.grade)} • ${escLab(sgkLesson.volume || "KNTT")}</span>
          <span class="badge badge-neutral">${escLab(sgkLesson.chapter || "")}</span>
          <span class="badge badge-success">SGK KNTT: ${escLab(sgkLesson.sgkPages || "")}</span>
        </div>
        <h2 class="sgk-title">${escLab(sgkLesson.title || "")}</h2>

        <div class="sgk-meta-grid">
          <div class="sgk-meta-box">
            <h4>Thuật ngữ chính</h4>
            <ul>${(sgkLesson.terms || []).map((t) => `<li>${formatSgkInline(t)}</li>`).join("")}</ul>
          </div>
          <div class="sgk-meta-box">
            <h4>Kiến thức &amp; Kĩ năng</h4>
            <ul>${(sgkLesson.objectives || []).map((o) => `<li>${formatSgkInline(o)}</li>`).join("")}</ul>
          </div>
        </div>

        ${sectionsHtml || `<p class="text-muted m-0">Không tìm thấy mục nào khớp từ khóa "${escLab(query)}".</p>`}

        ${
          (sgkLesson.commonTraps || []).length
            ? `<div class="sgk-trap-box">
                <h4>⚠️ Lưu ý &amp; Bẫy thường gặp</h4>
                <ul>${sgkLesson.commonTraps.map((t) => `<li>${formatSgkInline(t)}</li>`).join("")}</ul>
              </div>`
            : ""
        }

        ${
          qcList.length
            ? `<div class="sgk-quick-check">
                <h4>🎯 Luyện tập nhanh (Tương tác ngay trong bài)</h4>
                ${qcHtml}
              </div>`
            : ""
        }
      `;

      renderKatexMath(sgkJsonContainer);
    };

    const loadDrivePdfLazy = async (matchedLesson, tool) => {
      if (!sgkPdfFrame || !sgkPdfNotice || !tool) return;
      const gradeNum = Number(String(tool.grade || "12").replace(/\D/g, "") || 12);
      const tbById = matchedLesson?.textbookId
        ? dbTextbooks.find((tb) => String(tb.id) === String(matchedLesson.textbookId))
        : null;
      const fallbackTb = tbById || dbTextbooks.find((tb) => Number(tb.grade) === gradeNum) || dbTextbooks[0] || null;
      const baseUrl = matchedLesson?.pdfUrl || matchedLesson?.sgkPdfPath || fallbackTb?.pdfPath || "";
      const page = matchedLesson?.sgkPage || currentSgkLesson?.sgkPageStart || 1;
      if (sgkPageInput) sgkPageInput.value = page;

      const isDrive = isDrivePreviewUrl(baseUrl);
      const openUrl = isDrive ? (matchedLesson?.pdfViewUrl || fallbackTb?.pdfViewUrl || toDriveViewUrl(baseUrl)) : `${encodeURI(baseUrl)}#page=${page}`;
      if (sgkNewTabLink) {
        if (baseUrl) {
          sgkNewTabLink.href = openUrl;
          sgkNewTabLink.classList.remove("is-hidden");
        } else {
          sgkNewTabLink.href = "#";
          sgkNewTabLink.classList.add("is-hidden");
        }
      }

      if (sgkViewMode !== "drive") return;
      const targetKey = `${matchedLesson?.id || tool.id}:${baseUrl}:${page}`;
      if (driveIframeLoadedForId === targetKey) return;

      const available = baseUrl ? await checkPdfAvailable(baseUrl) : false;
      if (available) {
        const iframeUrl = isDrive ? baseUrl : `${encodeURI(baseUrl)}#page=${page}`;
        sgkPdfFrame.src = iframeUrl;
        sgkPdfFrame.classList.remove("is-hidden");
        sgkPdfNotice.textContent = isDrive
          ? `Đang mở SGK (${fallbackTb?.title || tool.grade}) từ Google Drive — nội dung bài bắt đầu ở trang ${page}.`
          : `Đang mở SGK (${tool.grade}) trang ${page}.`;
        driveIframeLoadedForId = targetKey;
      } else {
        sgkPdfFrame.src = "about:blank";
        sgkPdfFrame.classList.add("is-hidden");
        sgkPdfNotice.textContent = `Tệp SGK gốc (${tool.grade}, trang ${page}) chưa khả dụng trực tiếp. Bạn hãy dùng tab "SGK JSON (Tải tức thì)" để đọc đầy đủ kiến thức & công thức LaTeX.`;
      }
    };

    const updatePdfPanel = async (matchedLesson, tool) => {
      currentMatchedLesson = matchedLesson;
      currentActiveTool = tool;
      const gradeNum = Number(String(tool.grade || "12").replace(/\D/g, "") || 12);
      const targetLid = matchedLesson ? String(matchedLesson.id) : String(tool.lessonId || tool.id);
      const gradeMap = await loadSgkGradeData(gradeNum);
      currentSgkLesson = gradeMap[targetLid] || null;
      if (lessonSgkPageBadge) {
        if (currentSgkLesson?.sgkPages) {
          lessonSgkPageBadge.textContent = `SGK KNTT (${currentSgkLesson.volume}): ${currentSgkLesson.sgkPages}`;
          lessonSgkPageBadge.classList.remove("is-hidden");
        } else {
          lessonSgkPageBadge.classList.add("is-hidden");
        }
      }
      if (sgkSearchInput) sgkSearchInput.value = "";
      renderSgkJsonContent(currentSgkLesson, "");
      await loadDrivePdfLazy(matchedLesson, tool);
    };

    const setSgkViewMode = (mode) => {
      sgkViewMode = mode;
      const isJson = mode === "json";
      sgkJsonView?.classList.toggle("is-hidden", !isJson);
      sgkDriveView?.classList.toggle("is-hidden", isJson);
      sgkModeJsonBtn?.classList.toggle("btn-primary", isJson);
      sgkModeJsonBtn?.classList.toggle("btn-outline", !isJson);
      sgkModeDriveBtn?.classList.toggle("btn-primary", !isJson);
      sgkModeDriveBtn?.classList.toggle("btn-outline", isJson);
      if (!isJson && currentActiveTool) {
        loadDrivePdfLazy(currentMatchedLesson, currentActiveTool);
      }
    };

    sgkModeJsonBtn?.addEventListener("click", () => setSgkViewMode("json"));
    sgkModeDriveBtn?.addEventListener("click", () => setSgkViewMode("drive"));
    sgkSearchInput?.addEventListener("input", () => {
      renderSgkJsonContent(currentSgkLesson, sgkSearchInput.value);
    });
    sgkJsonContainer?.addEventListener("click", (e) => {
      const solBtn = e.target.closest(".js-toggle-sgk-sol");
      if (solBtn) {
        const box = document.getElementById(solBtn.getAttribute("data-sol-id") || "");
        if (box) {
          const hidden = box.classList.toggle("is-hidden");
          solBtn.textContent = hidden ? "Hiện lời giải" : "Ẩn lời giải";
          if (!hidden) renderKatexMath(box);
        }
        return;
      }
      const qcBtn = e.target.closest(".sgk-qc-opt");
      if (qcBtn && currentSgkLesson) {
        const qIdx = Number(qcBtn.getAttribute("data-qc-idx"));
        const oIdx = Number(qcBtn.getAttribute("data-opt-idx"));
        const qc = (currentSgkLesson.quickCheck || [])[qIdx];
        if (!qc) return;
        const itemEl = qcBtn.closest(".sgk-qc-item");
        itemEl?.querySelectorAll(".sgk-qc-opt").forEach((b, i) => {
          b.classList.remove("is-correct", "is-wrong");
          if (i === qc.answerIndex) b.classList.add("is-correct");
          else if (i === oIdx) b.classList.add("is-wrong");
        });
        const fb = document.getElementById(`sgkQcFb_${qIdx}`);
        if (fb) {
          fb.innerHTML =
            (oIdx === qc.answerIndex ? "✅ <strong>Chính xác!</strong> " : "❌ <strong>Chưa đúng.</strong> ") +
            formatSgkInline(qc.explain || "");
          renderKatexMath(fb);
        }
      }
    });

    window.addEventListener("load", () => {
      if (sgkJsonContainer) renderKatexMath(sgkJsonContainer);
    });

    const renderCurrentTool = () => {
      const tool = window.MathVizLab.getById(currentToolId);
      if (!tool) return;
      const out = window.MathVizLab.render(canvas, tool, labState);
      updateAnalysisBox(tool, out);
    };

    const selectTool = (toolId) => {
      const tool = window.MathVizLab.getById(toolId);
      if (!tool) return;
      currentToolId = tool.id;
      labState = window.MathVizLab.createDefaultState(tool);
      canvas.classList.toggle("viz-canvas--3d", Boolean(tool.is3D || tool.mode === "3d"));

      // Đồng bộ bộ lọc khối lớp & chương trước khi cập nhật dropdown để không ghi đè currentToolId
      if (gradeFilter && gradeFilter.value !== "all" && gradeFilter.value !== tool.grade) {
        gradeFilter.value = tool.grade;
      }

      const matched = findMatchedLesson(tool);
      const exactTitleMatch = matched && (matched.vizType === tool.id || matched.vizId === tool.id);
      if (topicBadge) topicBadge.textContent = `${tool.grade} • ${tool.chapter}`;
      if (lessonTitle) lessonTitle.textContent = exactTitleMatch && matched.title ? matched.title : tool.title;
      if (lessonBody) {
        if (exactTitleMatch && (matched.summary || matched.content)) {
          const summaryHtml = matched.summary
            ? `<p class="m-0"><strong>Trọng tâm:</strong> ${escLab(matched.summary)}</p>`
            : "";
          lessonBody.innerHTML = summaryHtml + `<p class="m-0">${escLab(matched.content || "")}</p>`;
        } else {
          lessonBody.innerHTML =
            `<p class="m-0"><strong>Trọng tâm (${escLab(tool.grade)} • ${escLab(tool.chapter)}):</strong> ${escLab(tool.title)}.</p>` +
            `<p class="m-0">${escLab(tool.hint || "Kéo các thanh trượt ở khung trực quan hóa để quan sát sự biến thiên và kết quả phân tích tự động.")}</p>`;
        }
      }
      if (tipTexts.length > 0) {
        if (exactTitleMatch && (matched.traps || matched.tip)) {
          tipTexts[0].textContent = matched.traps ? `Bẫy hay gặp: ${matched.traps}` : matched.tip;
        } else {
          tipTexts[0].textContent = `Lưu ý (${tool.chapter}): Kiểm tra kỹ điều kiện xác định, đơn vị đo và miền giá trị của tham số trước khi kết luận.`;
        }
      }
      if (tipTexts.length > 1) {
        if (exactTitleMatch && matched.tips) {
          tipTexts[1].textContent = `Mẹo: ${matched.tips}`;
        } else {
          tipTexts[1].textContent = `Mẹo thực hành: Thử thay đổi từng tham số một trong khung bên cạnh và đối chiếu ngay với bảng phân tích bên dưới.`;
        }
      }
      const targetLid = matched ? String(matched.id) : String(tool.lessonId || tool.id);
      if (lessonPracticeLink) {
        lessonPracticeLink.href = `quiz-taking.html?lessonId=${encodeURIComponent(targetLid)}`;
        lessonPracticeLink.textContent = "Làm bài tập bài này (15 câu) →";
      }
      if (markDoneBtn) {
        const user = getCurrentUser();
        const doneIds = getCompletedLessonIds(user?.id);
        const done = doneIds.includes(targetLid);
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
    leftPdfBtn?.addEventListener("click", () => {
      switchLeftTab("pdf");
      if (sgkJsonContainer) renderKatexMath(sgkJsonContainer);
    });
    openSgkJsonQuickBtn?.addEventListener("click", () => {
      switchLeftTab("pdf");
      setSgkViewMode("json");
      if (sgkJsonContainer) renderKatexMath(sgkJsonContainer);
    });

    sgkGoPageBtn?.addEventListener("click", () => {
      const p = Math.max(1, parseInt(sgkPageInput?.value || "1", 10));
      const base = (sgkPdfFrame?.src || "").split("#")[0];
      if (!base) return;
      if (isDrivePreviewUrl(base)) {
        showToast(`Trình xem Google Drive không hỗ trợ nhảy trang tự động — hãy cuộn tới trang ${p} trong khung PDF hoặc bấm "Mở tab mới ↗".`, "info");
        return;
      }
      const full = `${base}#page=${p}`;
      sgkPdfFrame.src = full;
      if (sgkNewTabLink) sgkNewTabLink.href = full;
    });

    gradeFilter?.addEventListener("change", () => {
      populateChaptersAndLessons();
      if (lessonSelect?.value) selectTool(lessonSelect.value);
    });
    chapterSelect?.addEventListener("change", () => {
      const tools = getFilteredTools().filter((t) => t.chapter === chapterSelect.value);
      if (lessonSelect) {
        lessonSelect.innerHTML = tools
          .map((t) => `<option value="${escLab(t.id)}">${escLab(t.title)}</option>`)
          .join("");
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
      const tool = window.MathVizLab.getById(currentToolId);
      if (!tool) return;
      labState = window.MathVizLab.createDefaultState(tool);
      renderControls(tool);
      renderCurrentTool();
    });

    canvas.addEventListener("pointerdown", (e) => {
      const tool = window.MathVizLab.getById(currentToolId);
      if (!tool || (!tool.is3D && tool.mode !== "3d")) return;
      drag3D = {
        x: e.clientX,
        y: e.clientY,
        yaw: Number(labState.yaw != null ? labState.yaw : (labState.angle ?? 35)),
        pitch: Number(labState.pitch != null ? labState.pitch : 24),
      };
      canvas.classList.add("is-dragging");
      if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag3D) return;
      const tool = window.MathVizLab.getById(currentToolId);
      if (!tool || (!tool.is3D && tool.mode !== "3d")) return;
      const dx = e.clientX - drag3D.x;
      const dy = e.clientY - drag3D.y;
      const nextYaw = ((Math.round(drag3D.yaw + dx * 0.65) % 360) + 360) % 360;
      if ("yaw" in labState || !("angle" in labState)) {
        labState.yaw = nextYaw;
        if (controlRefs.yaw?.input) {
          controlRefs.yaw.input.value = String(nextYaw);
          if (controlRefs.yaw.valSpan) controlRefs.yaw.valSpan.textContent = `${nextYaw}${controlRefs.yaw.unit || ""}`;
        }
      }
      if ("angle" in labState) {
        labState.angle = nextYaw;
        if (controlRefs.angle?.input) {
          controlRefs.angle.input.value = String(nextYaw);
          if (controlRefs.angle.valSpan) controlRefs.angle.valSpan.textContent = `${nextYaw}${controlRefs.angle.unit || ""}`;
        }
      }
      if ("pitch" in labState) {
        const nextPitch = Math.max(10, Math.min(65, Math.round(drag3D.pitch + dy * 0.4)));
        labState.pitch = nextPitch;
        if (controlRefs.pitch?.input) {
          controlRefs.pitch.input.value = String(nextPitch);
          if (controlRefs.pitch.valSpan) controlRefs.pitch.valSpan.textContent = `${nextPitch}${controlRefs.pitch.unit || ""}`;
        }
      }
      renderCurrentTool();
    });
    const endDrag3D = () => {
      drag3D = null;
      canvas.classList.remove("is-dragging");
    };
    canvas.addEventListener("pointerup", endDrag3D);
    canvas.addEventListener("pointercancel", endDrag3D);

    markDoneBtn?.addEventListener("click", async () => {
      const tool = window.MathVizLab.getById(currentToolId);
      const matched = findMatchedLesson(tool);
      const user = getCurrentUser();
      const targetLid = matched ? String(matched.id) : String(tool?.lessonId || tool?.id || "");
      if (targetLid) {
        addCompletedLessonId(user?.id, targetLid);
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
      currentToolId = window.MathVizLab.getById(paramId).id;
    } else if (paramTopicId) {
      const byTopic = allTools.find((t) => String(t.topicId) === String(paramTopicId));
      if (byTopic) currentToolId = byTopic.id;
    } else if (window.MathVizLab.getById("l-61")) {
      currentToolId = window.MathVizLab.getById("l-61").id;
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
