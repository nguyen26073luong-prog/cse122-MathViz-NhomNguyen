(function (global) {
  "use strict";

  const DB_NAME = "MathVizPdfStorageDB";
  const STORE_NAME = "pdf_blobs";
  const memFallback = new Map();
  const objectUrlCache = new Map();
  let dbPromise = null;

  function openDb() {
    if (!global.indexedDB) return Promise.resolve(null);
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      try {
        const req = global.indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function saveBlob(key, blob) {
    memFallback.set(key, blob);
    if (objectUrlCache.has(key)) {
      try {
        URL.revokeObjectURL(objectUrlCache.get(key));
      } catch (_) {}
      objectUrlCache.delete(key);
    }
    const db = await openDb();
    if (!db) return key;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(blob, key);
        tx.oncomplete = () => resolve(key);
        tx.onerror = () => resolve(key);
      } catch (_) {
        resolve(key);
      }
    });
  }

  async function getBlob(key) {
    if (memFallback.has(key)) return memFallback.get(key);
    const db = await openDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function resolvePdfUrl(pdfPath) {
    if (!pdfPath) return "";
    if (!String(pdfPath).startsWith("idb://")) return String(pdfPath);
    if (objectUrlCache.has(pdfPath)) return objectUrlCache.get(pdfPath);
    const blob = await getBlob(pdfPath);
    if (!blob) return "";
    const url = URL.createObjectURL(blob);
    objectUrlCache.set(pdfPath, url);
    return url;
  }

  function ensurePdfJsWorker() {
    if (global.pdfjsLib && !global.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      global.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    }
  }

  function cleanPdfText(str) {
    return String(str || "")
      .replace(/\u00a0/g, " ")
      .replace(/[\u00ad\u2212\u2013]/g, "-")
      .replace(/\u037e/g, ";")
      .replace(/[ \t]+/g, " ")
      .trim();
  }

  async function extractPdfPages(arrayBuffer, onProgress) {
    ensurePdfJsWorker();
    if (!global.pdfjsLib) {
      throw new Error("Thư viện PDF.js chưa tải được (vui lòng kiểm tra kết nối mạng).");
    }
    const pdf = await global.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      if (onProgress) onProgress(p, pdf.numPages);
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const lines = [];
      let currentY = null;
      let buf = [];
      for (const item of content.items) {
        if (!item.str) continue;
        const y = Math.round((item.transform && item.transform[5]) || 0);
        if (currentY !== null && Math.abs(y - currentY) > 4) {
          const lineText = cleanPdfText(buf.join(" "));
          if (lineText) lines.push(lineText);
          buf = [];
        }
        buf.push(item.str);
        currentY = y;
      }
      if (buf.length) {
        const lineText = cleanPdfText(buf.join(" "));
        if (lineText) lines.push(lineText);
      }
      pages.push({ pageNumber: p, lines, text: lines.join("\n") });
    }
    return { numPages: pdf.numPages, pages };
  }

  function prettifyMathText(text) {
    if (!text) return "";
    let s = cleanPdfText(text);
    s = s.replace(/\(\s*-\s*vo\s*cuc\s*;\s*([^)]+)\)/gi, "$(-\\infty; $1)$");
    s = s.replace(/\(([^;(]+);\s*\+?\s*vo\s*cuc\s*\)/gi, "$($1; +\\infty)$");
    s = s.replace(/-\s*vo\s*cuc/gi, "$-\\infty$");
    s = s.replace(/\+?\s*vo\s*cuc/gi, "$+\\infty$");

    const mathExprRe =
      /(?<!\$)\b((?:f'?\(x\)|f'?\(x0\)|y'|y_CD|y_CT|y0|y|D)\s*(?:>=|<=|=|>|<)\s*[A-Za-z0-9()^'+\-*/= ]+?)(?=\s+[a-zà-ỹ]{2,}|\s*[.,;:!?]|\s*$)/g;
    s = s.replace(mathExprRe, (match) => {
      const trimmed = match.trim();
      const words = trimmed.match(/[A-Za-zÀ-ỹ]{3,}/g) || [];
      const badWord = words.some((w) => !/^(sin|cos|tan|cot|log|ln|lim|max|min|CD|CT)$/i.test(w));
      if (badWord || trimmed.includes("$") || trimmed.length > 48) return match;
      const normalized = trimmed
        .replace(/>=/g, "\\ge")
        .replace(/<=/g, "\\le")
        .replace(/y_CD/g, "y_{\\text{CĐ}}")
        .replace(/y_CT/g, "y_{\\text{CT}}")
        .replace(/\bx0\b/g, "x_0")
        .replace(/\by0\b/g, "y_0");
      return `$${normalized}$`;
    });
    return s;
  }

  function detectGradeAndViz(fullText, vizCatalog) {
    const t = fullText.toLowerCase();
    let grade = 12;
    if (/toán\s*10|lớp\s*10|mệnh đề|tập hợp|bất phương trình bậc nhất|hệ thức lượng|vectơ trong mặt phẳng|parabol/.test(t)) {
      grade = 10;
    } else if (/toán\s*11|lớp\s*11|lượng giác|dãy số|cấp số cộng|cấp số nhân|giới hạn dãy|mũ và logarit|quan hệ song song|vuông góc trong không gian/.test(t)) {
      grade = 11;
    } else if (/toán\s*12|lớp\s*12|đơn điệu|cực trị|tiệm cận|nguyên hàm|tích phân|oxyz|phương trình mặt phẳng|mặt cầu/.test(t)) {
      grade = 12;
    }

    const keywords = [
      { re: /đơn điệu|cực trị|khảo sát hàm số/i, hint: "đơn điệu" },
      { re: /tiệm cận/i, hint: "tiệm cận" },
      { re: /tích phân|nguyên hàm/i, hint: "tích phân" },
      { re: /oxyz|mặt phẳng|mặt cầu/i, hint: "oxyz" },
      { re: /lượng giác|sin|cos/i, hint: "lượng giác" },
      { re: /mũ|logarit/i, hint: "logarit" },
      { re: /parabol|hàm số bậc hai/i, hint: "bậc hai" },
      { re: /vectơ/i, hint: "vectơ" },
      { re: /tập hợp|mệnh đề/i, hint: "tập hợp" },
      { re: /xác suất|thống kê/i, hint: "xác suất" },
    ];
    let vizType = "";
    let vizTitle = "";
    if (Array.isArray(vizCatalog) && vizCatalog.length) {
      for (const kw of keywords) {
        if (kw.re.test(fullText)) {
          const found = vizCatalog.find((v) =>
            `${v.title || ""} ${v.category || ""} ${v.type || ""}`.toLowerCase().includes(kw.hint)
          );
          if (found) {
            vizType = found.type;
            vizTitle = found.title;
            break;
          }
        }
      }
      if (!vizType) {
        vizType = vizCatalog[0].type;
        vizTitle = vizCatalog[0].title;
      }
    }
    return { grade, vizType, vizTitle };
  }

  function mergeParagraphs(allLines) {
    const startBlockRe =
      /^(CHƯƠNG\s+[IVX0-9]+|Bài\s+\d+|Khối lớp\s*:|Thuật ngữ\s*:|Từ khóa\s*:|Mục tiêu\s*:|Kiến thức\s*:|\d+\.\s+[A-ZÀ-Ỹ]|[IVX]+\.\s+|Định nghĩa\s*:|Định lý\s*:|Định lí\s*:|Tính chất\s*:|Hệ quả\s*:|Quy tắc\s*:|Công thức\s*:|Ghi nhớ\s*:|Ví dụ\s*\d*\s*:|Giải\s*:|Lời giải\s*:|Chú ý\s*:|Lưu ý[^:]*:|Bẫy thường gặp\s*:|Nhận xét\s*:|Câu\s+\d+\s*[:.]|A\.\s|Đáp án\s*:)/i;
    const paras = [];
    for (const raw of allLines) {
      const line = cleanPdfText(raw);
      if (!line) continue;
      if (paras.length === 0 || startBlockRe.test(line)) {
        paras.push(line);
      } else {
        paras[paras.length - 1] += " " + line;
      }
    }
    return paras;
  }

  function parsePdfToSgkLesson(extracted, fileName, vizCatalog) {
    const allLines = extracted.pages.flatMap((p) => p.lines);
    const fullText = extracted.pages.map((p) => p.text).join("\n\n");
    const paras = mergeParagraphs(allLines);
    const { grade, vizType, vizTitle } = detectGradeAndViz(fullText, vizCatalog);

    let title = fileName.replace(/\.pdf$/i, "").replace(/[-_]+/g, " ");
    let chapter = `Chuyên đề Toán ${grade}`;
    const terms = [];
    const objectives = [];
    const traps = [];
    const tips = [];
    const sections = [];
    const quickCheck = [];

    let currentSection = null;
    let pendingExample = null;
    let pendingQc = null;

    function ensureSection(heading) {
      if (!currentSection) {
        currentSection = { heading: heading || "1. Kiến thức trọng tâm", keyBoxes: [], examples: [] };
        sections.push(currentSection);
      }
      return currentSection;
    }

    for (const p of paras) {
      if (/^CHƯƠNG\s+/i.test(p)) {
        chapter = p;
        continue;
      }
      if (/^Bài\s+\d+\s*[:.]/i.test(p)) {
        title = p;
        continue;
      }
      if (/^Khối lớp\s*:/i.test(p)) continue;

      if (/^(Thuật ngữ|Từ khóa)\s*:/i.test(p)) {
        const body = p.replace(/^[^:]+:\s*/, "").replace(/\.$/, "");
        body.split(/[;,]/).forEach((t) => {
          const v = t.trim();
          if (v) terms.push(v);
        });
        continue;
      }

      if (/^(Mục tiêu|Kiến thức\s*&\s*k[ĩi]\s*năng|Yêu cầu cần đạt)\s*:/i.test(p)) {
        const body = p.replace(/^[^:]+:\s*/, "");
        body.split(/[;.]\s+/).forEach((o) => {
          const v = o.trim().replace(/\.$/, "");
          if (v.length > 4) objectives.push(v);
        });
        continue;
      }

      if (/^(\d+|[IVX]+)\.\s+\S+/.test(p) && p.length < 110 && !/^(\d+\.)\s*(A|B|C|D)\./.test(p)) {
        pendingExample = null;
        if (/luyện tập|câu hỏi trắc nghiệm|bài tập nhanh/i.test(p)) {
          currentSection = null;
        } else {
          currentSection = { heading: p, keyBoxes: [], examples: [] };
          sections.push(currentSection);
        }
        continue;
      }

      if (/^Câu\s+\d+\s*[:.]/i.test(p)) {
        pendingQc = {
          question: prettifyMathText(p.replace(/^Câu\s+\d+\s*[:.]\s*/i, "")),
          options: [],
          answerIndex: 0,
          explain: "Đối chiếu lại phần kiến thức trọng tâm ở trên.",
        };
        quickCheck.push(pendingQc);
        continue;
      }
      if (pendingQc && /^A\.\s+/i.test(p)) {
        const parts = p.split(/\s+(?=[B-D]\.\s+)/);
        pendingQc.options = parts.map((x) => prettifyMathText(x.trim()));
        continue;
      }
      if (pendingQc && /^Đáp án\s*:/i.test(p)) {
        const m = p.match(/Đáp án\s*:\s*([A-D])/i);
        if (m) pendingQc.answerIndex = "ABCD".indexOf(m[1].toUpperCase());
        const expMatch = p.match(/(?:Giải|Giải thích)\s*:\s*(.+)$/i);
        if (expMatch) pendingQc.explain = prettifyMathText(expMatch[1]);
        pendingQc = null;
        continue;
      }

      if (/^(Chú ý|Lưu ý[^:]*|Bẫy thường gặp)\s*:/i.test(p)) {
        traps.push(prettifyMathText(p.replace(/^[^:]+:\s*/, "")));
        continue;
      }
      if (/^(Nhận xét|Mẹo|Ghi nhớ nhanh)\s*:/i.test(p)) {
        tips.push(prettifyMathText(p.replace(/^[^:]+:\s*/, "")));
        continue;
      }

      if (/^Ví dụ\s*\d*\s*[:.]/i.test(p)) {
        const sec = ensureSection();
        const m = p.match(/^(Ví dụ\s*\d*)\s*[:.]\s*(.*)$/i);
        pendingExample = {
          title: m ? m[1] : "Ví dụ minh họa",
          prompt: prettifyMathText(m ? m[2] : p),
          solution: "",
        };
        sec.examples.push(pendingExample);
        continue;
      }
      if (pendingExample && /^(Lời giải|Giải|Hướng dẫn)\s*[:.]/i.test(p)) {
        pendingExample.solution = prettifyMathText(p.replace(/^[^:.]+[:.]\s*/, ""));
        pendingExample = null;
        continue;
      }

      if (/^(Định nghĩa|Định lý|Định lí|Tính chất|Hệ quả|Quy tắc|Công thức|Ghi nhớ)\s*:/i.test(p)) {
        const sec = ensureSection();
        const m = p.match(/^([^:]+):\s*(.+)$/);
        sec.keyBoxes.push(m ? `**${m[1]}:** ${prettifyMathText(m[2])}` : prettifyMathText(p));
        continue;
      }

      if (p.length > 15) {
        const sec = ensureSection("1. Nội dung chính trích từ PDF");
        sec.keyBoxes.push(prettifyMathText(p));
      }
    }

    if (terms.length === 0) terms.push("Khái niệm trọng tâm", "Phương pháp giải");
    if (objectives.length === 0) objectives.push("Nắm vững định nghĩa, tính chất và vận dụng giải các ví dụ trong bài.");
    if (sections.length === 0) {
      sections.push({
        heading: "1. Nội dung bài giảng",
        keyBoxes: ["(PDF ít văn bản hoặc dạng ảnh scan — Giáo viên hãy bổ sung tóm tắt kiến thức hoặc đính kèm file PDF gốc.)"],
        examples: [],
      });
    }

    const sgkData = {
      grade,
      volume: "Bài giảng GV (PDF)",
      chapter,
      title,
      sgkPages: `${extracted.numPages} trang • ${fileName}`,
      terms,
      objectives,
      sections,
      commonTraps: traps.length ? traps : ["Đọc kỹ điều kiện xác định và kiểm tra lại bước biến đổi cuối."],
      quickCheck: quickCheck.filter((q) => q.options.length >= 2),
    };

    const flatContent = sections
      .map((sec) => {
        const body = [...sec.keyBoxes];
        sec.examples.forEach((ex) => {
          body.push(`${ex.title}: ${ex.prompt}${ex.solution ? "\nLời giải: " + ex.solution : ""}`);
        });
        return `${sec.heading}\n${body.join("\n")}`;
      })
      .join("\n\n");

    return {
      title,
      grade,
      chapter,
      vizType,
      vizTitle,
      content: flatContent,
      tips: tips[0] || objectives[0] || "",
      traps: traps[0] || sgkData.commonTraps[0] || "",
      sgkData,
      rawCharCount: fullText.trim().length,
      numPages: extracted.numPages,
    };
  }

  // ==================== BULK QUESTION PARSER ====================
  function parseBulkQuestionsText(rawText) {
    const text = String(rawText || "").replace(/\r\n/g, "\n").trim();
    if (!text) return { items: [], errors: [] };

    const blocks = text.split(/(?=^Câu\s+\d+\s*[:.])/im).map((b) => b.trim()).filter(Boolean);
    const items = [];
    const errors = [];

    blocks.forEach((block, idx) => {
      const cleanBlock = block.replace(/^Câu\s+\d+\s*[:.]\s*/i, "").trim();
      let answer = "A";
      let difficulty = "thong_hieu";
      let explanation = "";
      let tip = "";

      const metaLineMatch = cleanBlock.match(/(?:^|\n)(Đáp án\s*:[^\n]*)/i);
      let body = cleanBlock;
      if (metaLineMatch) {
        const metaLine = metaLineMatch[1];
        body = cleanBlock.slice(0, metaLineMatch.index).trim();
        const ansM = metaLine.match(/Đáp án\s*:\s*([A-D])/i);
        if (ansM) answer = ansM[1].toUpperCase();
        if (/nhận biết|dễ/i.test(metaLine)) difficulty = "nhan_biet";
        else if (/vận dụng/i.test(metaLine)) difficulty = "van_dung";
        else if (/thông hiểu|trung bình/i.test(metaLine)) difficulty = "thong_hieu";
        const expM = metaLine.match(/(?:Giải|Lời giải|Giải thích)\s*:\s*([^|]+)/i);
        if (expM) explanation = expM[1].trim();
        const tipM = metaLine.match(/Mẹo\s*:\s*([^|]+)/i);
        if (tipM) tip = tipM[1].trim();
      }

      // Extract A. B. C. D.
      const optMatch = body.match(/([\s\S]*?)(?:^|\s)A[.)]\s+([\s\S]*?)(?:^|\s)B[.)]\s+([\s\S]*?)(?:^|\s)C[.)]\s+([\s\S]*?)(?:^|\s)D[.)]\s+([\s\S]*)$/i);
      if (!optMatch) {
        errors.push(`Khối #${idx + 1}: Không tách đủ 4 đáp án A. / B. / C. / D.`);
        return;
      }

      const content = optMatch[1].replace(/\n+/g, " ").trim();
      const options = [optMatch[2], optMatch[3], optMatch[4], optMatch[5]].map((o) =>
        o.replace(/\n+/g, " ").trim()
      );
      if (content.length < 5) {
        errors.push(`Khối #${idx + 1}: Nội dung câu hỏi quá ngắn.`);
        return;
      }
      items.push({
        content,
        options,
        correctAnswer: answer,
        answer,
        difficulty,
        explanation,
        tip,
      });
    });

    return { items, errors };
  }

  function parseCsvRow(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function parseBulkQuestionsCsv(csvText) {
    const lines = String(csvText || "")
      .replace(/^\uFEFF/, "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const items = [];
    const errors = [];

    lines.forEach((line, idx) => {
      const cols = parseCsvRow(line);
      if (idx === 0 && /nội dung|content|câu hỏi/i.test(cols[0] || "")) return;
      if (cols.length < 6) {
        errors.push(`Dòng ${idx + 1}: Cần tối thiểu 6 cột (Nội dung, A, B, C, D, Đáp án).`);
        return;
      }
      const ans = String(cols[5] || "A").trim().toUpperCase().charAt(0);
      const validAns = ["A", "B", "C", "D"].includes(ans) ? ans : "A";
      const diffRaw = String(cols[6] || "thong_hieu").toLowerCase();
      let difficulty = "thong_hieu";
      if (/nhan_biet|nhận biết|dễ/.test(diffRaw)) difficulty = "nhan_biet";
      else if (/van_dung|vận dụng/.test(diffRaw)) difficulty = "van_dung";

      items.push({
        content: cols[0],
        options: [cols[1], cols[2], cols[3], cols[4]],
        correctAnswer: validAns,
        answer: validAns,
        difficulty,
        explanation: cols[7] || "",
        tip: cols[8] || "",
      });
    });

    return { items, errors };
  }

  function parseQuickAnswerString(raw, maxCount) {
    const s = String(raw || "").toUpperCase();
    const result = {};
    const numbered = [...s.matchAll(/(\d{1,2})\s*[:.)\-]?\s*([ABCD])\b/g)];
    if (numbered.length >= 2) {
      numbered.forEach((m) => {
        const idx = Number(m[1]) - 1;
        if (idx >= 0 && idx < maxCount) result[idx] = m[2];
      });
    } else {
      const letters = s.replace(/[^ABCD]/g, "");
      for (let i = 0; i < Math.min(letters.length, maxCount); i++) {
        result[i] = letters[i];
      }
    }
    return result;
  }

  async function scanAnswerKeyFromPdf(arrayBuffer, maxCount) {
    const extracted = await extractPdfPages(arrayBuffer.slice(0));
    const fullText = extracted.pages.map((p) => p.text).join("\n");
    const result = {};
    const matches = [...fullText.toUpperCase().matchAll(/(?:^|\s)(\d{1,2})\s*[:.)\-]\s*([ABCD])(?=\s|$)/g)];
    matches.forEach((m) => {
      const idx = Number(m[1]) - 1;
      if (idx >= 0 && idx < maxCount) result[idx] = m[2];
    });
    return { map: result, numPages: extracted.numPages };
  }

  function renderKatexPreview(el, rawText) {
    if (!el) return;
    const text = String(rawText || "").trim();
    if (!text) {
      el.innerHTML = "<strong>Xem trước KaTeX:</strong> <em>Chưa có nội dung để xem trước.</em>";
      return;
    }
    const esc = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
    el.innerHTML = `<strong>Xem trước KaTeX:</strong><div class="mt-1">${esc}</div>`;
    if (typeof global.renderMathInElement === "function") {
      try {
        global.renderMathInElement(el, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
            { left: "\\(", right: "\\)", display: false },
            { left: "\\[", right: "\\]", display: true },
          ],
          throwOnError: false,
        });
      } catch (_) {}
    }
  }

  global.MathVizPdfTools = {
    saveBlob,
    getBlob,
    resolvePdfUrl,
    extractPdfPages,
    parsePdfToSgkLesson,
    parseBulkQuestionsText,
    parseBulkQuestionsCsv,
    parseQuickAnswerString,
    scanAnswerKeyFromPdf,
    renderKatexPreview,
  };
})(window);
