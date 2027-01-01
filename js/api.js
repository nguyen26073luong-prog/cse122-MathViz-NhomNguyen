(function (global) {
  "use strict";

  const DB_STORAGE_KEY = "mathviz_db_v10";
  const MODE_STORAGE_KEY = "mathviz_api_mode";
  const SESSION_STORAGE_KEY = "mathviz_session";
  const CONFIG_STORAGE_KEY = "mathviz_system_config";
  const JSON_SERVER_BASE = "http://localhost:3000";
  const SIMULATED_DELAY_MS = 120;

  const COLLECTIONS = [
    "users",
    "topics",
    "lessons",
    "questions",
    "exams",
    "attempts",
    "formulas",
    "textbooks",
    "pdfExams",
  ];

  const DEFAULT_ARCHIVED_STATUS = {
    users: "disabled",
    topics: "cancelled",
    lessons: "closed",
    questions: "archived",
    exams: "cancelled",
    attempts: "disabled",
    formulas: "archived",
    textbooks: "archived",
    pdfExams: "cancelled",
  };

  const DEFAULT_ACTIVE_STATUS = {
    users: "active",
    topics: "active",
    lessons: "published",
    questions: "active",
    exams: "published",
    attempts: "graded",
    formulas: "active",
    textbooks: "active",
    pdfExams: "published",
  };

  function clone(obj) {
    return obj === undefined ? undefined : JSON.parse(JSON.stringify(obj));
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function getUrlParam(name) {
    try {
      return new URLSearchParams(global.location.search).get(name);
    } catch (e) {
      return null;
    }
  }

  function getMode() {
    const param = getUrlParam("api");
    if (param === "server" || param === "json-server") {
      try {
        global.localStorage.setItem(MODE_STORAGE_KEY, "json-server");
      } catch (e) {}
      return "json-server";
    }
    if (param === "local") {
      try {
        global.localStorage.setItem(MODE_STORAGE_KEY, "local");
      } catch (e) {}
      return "local";
    }
    try {
      const saved = global.localStorage.getItem(MODE_STORAGE_KEY);
      return saved === "json-server" ? "json-server" : "local";
    } catch (e) {
      return "local";
    }
  }

  function setMode(mode) {
    const normalized = mode === "json-server" || mode === "server" ? "json-server" : "local";
    try {
      global.localStorage.setItem(MODE_STORAGE_KEY, normalized);
    } catch (e) {}
    return normalized;
  }

  function assertCollection(col) {
    if (!COLLECTIONS.includes(col)) {
      throw new Error('Collection "' + col + '" không hợp lệ.');
    }
  }

  function readLocalDB() {
    try {
      const raw = global.localStorage.getItem(DB_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function writeLocalDB(db) {
    try {
      global.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn("[MathVizAPI] Không thể ghi localStorage:", e);
    }
  }

  function normalizeDB(data) {
    const normalized = data && typeof data === "object" ? clone(data) : {};
    COLLECTIONS.forEach((col) => {
      if (!Array.isArray(normalized[col])) {
        normalized[col] = [];
      }
    });
    normalized.questions = normalized.questions.map((q) => {
      if (!q || typeof q !== "object") return q;
      const ans = String(q.correctAnswer || q.answer || "").trim().toUpperCase();
      if (ans) {
        q.correctAnswer = ans;
        q.answer = ans;
      }
      return q;
    });
    normalized.users = normalized.users.map((u) => {
      if (!u || typeof u !== "object") return u;
      if (!u.fullName && u.name) u.fullName = u.name;
      return u;
    });
    return normalized;
  }

  function getDbJsonPaths() {
    const path = (global.location && global.location.pathname) || "";
    if (path.includes("/page/")) {
      return ["../data/db.json", "/data/db.json", "./data/db.json"];
    }
    return ["./data/db.json", "/data/db.json", "../data/db.json"];
  }

  async function fetchSeedFromJson() {
    const paths = getDbJsonPaths();
    for (let i = 0; i < paths.length; i++) {
      try {
        const res = await fetch(paths[i], { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data === "object") {
            return normalizeDB(data);
          }
        }
      } catch (e) {
      }
    }
    throw new Error("Không thể tải dữ liệu khởi tạo từ data/db.json.");
  }

  let initPromise = null;

  async function ensureLocalDB() {
    const existing = readLocalDB();
    if (existing) {
      return normalizeDB(existing);
    }
    if (!initPromise) {
      initPromise = fetchSeedFromJson()
        .then((seed) => {
          writeLocalDB(seed);
          initPromise = null;
          return seed;
        })
        .catch((err) => {
          initPromise = null;
          throw err;
        });
    }
    return initPromise;
  }

  function matchesFilters(item, filters) {
    const opts = filters || {};
    const includeDeleted = opts.includeDeleted === true;
    if (!includeDeleted && item.isDeleted === true) {
      return false;
    }
    const keys = Object.keys(opts);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k === "includeDeleted" || k === "search" || k === "q") continue;
      const val = opts[k];
      if (val === undefined || val === null || val === "" || val === "all") continue;
      if (String(item[k]) !== String(val)) {
        return false;
      }
    }
    const keyword = (opts.search || opts.q || "").toString().trim().toLowerCase();
    if (keyword) {
      const haystack = JSON.stringify(item).toLowerCase();
      if (!haystack.includes(keyword)) {
        return false;
      }
    }
    return true;
  }

  function generateId(col, list) {
    const prefixMap = {
      users: "u",
      topics: "t",
      lessons: "l",
      questions: "q",
      exams: "e",
      attempts: "a",
      formulas: "f",
      textbooks: "sgk",
      pdfExams: "pdf",
    };
    const prefix = prefixMap[col] || col.slice(0, 2);
    let maxNum = 0;
    (list || []).forEach((item) => {
      const m = String(item.id || "").match(/(\d+)$/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    const next = maxNum + 1;
    return prefix + "-" + (next < 10 ? "0" + next : String(next));
  }

  function sanitizeUser(user) {
    if (!user) return null;
    const safe = clone(user);
    if (!safe.fullName && safe.name) {
      safe.fullName = safe.name;
    }
    delete safe.password;
    return safe;
  }

  async function serverRequest(path, options) {
    const res = await fetch(JSON_SERVER_BASE + path, {
      headers: { "Content-Type": "application/json" },
      ...(options || {}),
    });
    if (!res.ok) {
      throw new Error("Lỗi JSON Server (" + res.status + ") tại " + path);
    }
    return res.json();
  }

  const MathVizAPI = {
    STORAGE_KEY: DB_STORAGE_KEY,
    COLLECTIONS,
    DEFAULT_ARCHIVED_STATUS,
    DEFAULT_ACTIVE_STATUS,

    getMode,
    setMode,

    async getAll(col, filters) {
      assertCollection(col);
      if (getMode() === "json-server") {
        const rows = await serverRequest("/" + col);
        return clone(rows.filter((item) => matchesFilters(item, filters)));
      }
      await delay(SIMULATED_DELAY_MS);
      const db = await ensureLocalDB();
      return clone(db[col].filter((item) => matchesFilters(item, filters)));
    },

    async getById(col, id) {
      assertCollection(col);
      if (getMode() === "json-server") {
        try {
          const item = await serverRequest("/" + col + "/" + encodeURIComponent(id));
          return clone(item);
        } catch (e) {
          return null;
        }
      }
      await delay(SIMULATED_DELAY_MS);
      const db = await ensureLocalDB();
      const found = db[col].find((item) => String(item.id) === String(id));
      return found ? clone(found) : null;
    },

    async create(col, item) {
      assertCollection(col);
      const now = new Date().toISOString();
      const input = clone(item) || {};
      const statusVal = input.status || DEFAULT_ACTIVE_STATUS[col] || "active";
      const archivedStatuses = ["disabled", "cancelled", "closed", "archived"];
      const isDeletedFlag = input.isDeleted !== undefined ? Boolean(input.isDeleted) : archivedStatuses.includes(statusVal);

      if (col === "users") {
        const normalizedEmail = String(input.email || "").trim().toLowerCase();
        if (!normalizedEmail) {
          throw new Error("Email không được để trống.");
        }
        const existingUsers = await this.getAll("users", { includeDeleted: true });
        if (existingUsers.some((u) => String(u.email || "").trim().toLowerCase() === normalizedEmail)) {
          throw new Error("Email này đã tồn tại trong hệ thống.");
        }
        input.email = normalizedEmail;
      }

      if (getMode() === "json-server") {
        const payload = {
          ...input,
          status: statusVal,
          isDeleted: isDeletedFlag,
          createdAt: now,
          updatedAt: now,
        };
        const created = await serverRequest("/" + col, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        return col === "users" ? sanitizeUser(created) : clone(created);
      }
      await delay(SIMULATED_DELAY_MS);
      const db = await ensureLocalDB();
      const record = {
        ...input,
        id: input.id || generateId(col, db[col]),
        status: statusVal,
        isDeleted: isDeletedFlag,
        createdAt: now,
        updatedAt: now,
        deletedAt: isDeletedFlag ? now : null,
      };
      db[col].unshift(record);
      writeLocalDB(db);
      return col === "users" ? sanitizeUser(record) : clone(record);
    },

    async update(col, id, patch) {
      assertCollection(col);
      const now = new Date().toISOString();
      const nextPatch = clone(patch) || {};
      const archivedStatuses = ["disabled", "cancelled", "closed", "archived"];
      const activeStatuses = ["active", "published", "draft", "pending", "graded", "pending_review"];

      if (nextPatch.status !== undefined && nextPatch.isDeleted === undefined) {
        if (archivedStatuses.includes(nextPatch.status)) {
          nextPatch.isDeleted = true;
          nextPatch.deletedAt = now;
        } else if (activeStatuses.includes(nextPatch.status)) {
          nextPatch.isDeleted = false;
          nextPatch.deletedAt = null;
        }
      }

      if (col === "users") {
        if (nextPatch.email !== undefined) {
          const normalizedEmail = String(nextPatch.email || "").trim().toLowerCase();
          if (!normalizedEmail) {
            throw new Error("Email không được để trống.");
          }
          const existingUsers = await this.getAll("users", { includeDeleted: true });
          const dup = existingUsers.some(
            (u) => String(u.id) !== String(id) && String(u.email || "").trim().toLowerCase() === normalizedEmail
          );
          if (dup) {
            throw new Error("Email này đã được sử dụng bởi tài khoản khác.");
          }
          nextPatch.email = normalizedEmail;
        }
        if (!nextPatch.password) {
          delete nextPatch.password;
        }
      }

      if (getMode() === "json-server") {
        const updated = await serverRequest("/" + col + "/" + encodeURIComponent(id), {
          method: "PATCH",
          body: JSON.stringify({ ...nextPatch, updatedAt: now }),
        });
        if (col === "users") {
          const session = this.getSession();
          if (session && String(session.id) === String(updated.id)) {
            this.setSession(updated);
          }
          return sanitizeUser(updated);
        }
        return clone(updated);
      }
      await delay(SIMULATED_DELAY_MS);
      const db = await ensureLocalDB();
      const idx = db[col].findIndex((item) => String(item.id) === String(id));
      if (idx === -1) {
        throw new Error('Không tìm thấy bản ghi "' + id + '" trong "' + col + '".');
      }
      const current = db[col][idx];
      const next = {
        ...current,
        ...nextPatch,
        id: current.id,
        createdAt: current.createdAt,
        updatedAt: now,
      };
      db[col][idx] = next;
      writeLocalDB(db);
      if (col === "users") {
        const session = this.getSession();
        if (session && String(session.id) === String(next.id)) {
          this.setSession(next);
        }
        return sanitizeUser(next);
      }
      return clone(next);
    },

    async softDelete(col, id, nextStatus) {
      assertCollection(col);
      const now = new Date().toISOString();
      const archivedStatus = nextStatus || DEFAULT_ARCHIVED_STATUS[col] || "archived";
      const isRestoring =
        archivedStatus === "active" ||
        archivedStatus === "published" ||
        archivedStatus === "draft" ||
        archivedStatus === "graded" ||
        archivedStatus === "pending_review";
      const patch = {
        status: archivedStatus,
        isDeleted: !isRestoring,
        deletedAt: isRestoring ? null : now,
        updatedAt: now,
      };
      return this.update(col, id, patch);
    },

    async restore(col, id, activeStatus) {
      assertCollection(col);
      return this.softDelete(col, id, activeStatus || DEFAULT_ACTIVE_STATUS[col] || "active");
    },

    async resetDB() {
      const seed = await fetchSeedFromJson();
      writeLocalDB(seed);
      return clone(seed);
    },

    async resetDb() {
      return this.resetDB();
    },

    async list(col, filters) {
      return this.getAll(col, filters);
    },

    getConfig() {
      const defaults = {
        siteName: "MathViz THPT",
        academicYear: "2026–2027",
        allowSelfRegister: true,
        allowTeacherSelfRegister: true,
        requireTeacherApproval: true,
        defaultExamDuration: 90,
        maintenanceMode: false,
      };
      try {
        const raw = global.localStorage.getItem(CONFIG_STORAGE_KEY);
        if (!raw) return defaults;
        return { ...defaults, ...JSON.parse(raw) };
      } catch (e) {
        return defaults;
      }
    },

    async saveConfig(patch) {
      const next = { ...this.getConfig(), ...(patch || {}) };
      try {
        global.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(next));
      } catch (e) {}
      return next;
    },

    async register(payload) {
      const data = payload || {};
      const email = String(data.email || "").trim().toLowerCase();
      const password = String(data.password || "");
      const fullName = String(data.fullName || data.name || "").trim();
      const role = data.role === "teacher" ? "teacher" : "student";
      const cfg = this.getConfig();
      if (role === "teacher" && cfg.allowTeacherSelfRegister === false) {
        throw new Error("Quản trị viên hiện đang tạm tắt tính năng tự đăng ký tài khoản Giáo viên.");
      }
      if (!fullName || !email || password.length < 6) {
        throw new Error("Vui lòng nhập đầy đủ họ tên, email và mật khẩu (>= 6 ký tự).");
      }
      const users = await this.getAll("users", { includeDeleted: true });
      if (users.some((u) => String(u.email || "").toLowerCase() === email)) {
        throw new Error("Email này đã được đăng ký trong hệ thống.");
      }
      const created = await this.create("users", {
        fullName,
        email,
        password,
        role,
        grade: data.grade ? Number(data.grade) : 12,
        className: data.className || (role === "teacher" ? "GV" : "12A1"),
        status: role === "teacher" ? "pending" : "active",
      });
      return sanitizeUser(created);
    },

    async requestPasswordReset(email) {
      const normalized = String(email || "").trim().toLowerCase();
      if (!normalized || !normalized.includes("@")) {
        throw new Error("Vui lòng nhập địa chỉ email hợp lệ.");
      }
      const users = await this.getAll("users", { includeDeleted: true });
      const exists = users.some((u) => String(u.email || "").toLowerCase() === normalized);
      if (!exists) {
        throw new Error("Không tìm thấy tài khoản với email này.");
      }
      return { ok: true, email: normalized };
    },

    clearSession() {
      this.logout();
    },

    async login(email, password) {
      const normalizedEmail = String(email || "").trim().toLowerCase();
      const normalizedPass = String(password || "");
      if (!normalizedEmail || !normalizedPass) {
        throw new Error("Vui lòng nhập đầy đủ email và mật khẩu.");
      }
      const users = await this.getAll("users", { includeDeleted: true });
      const user = users.find((u) => String(u.email || "").toLowerCase() === normalizedEmail);
      if (!user || String(user.password || "") !== normalizedPass) {
        throw new Error("Email hoặc mật khẩu không chính xác.");
      }
      if (user.status === "disabled" || user.isDeleted) {
        throw new Error("Tài khoản đã bị vô hiệu hóa.");
      }
      if (user.status === "pending") {
        throw new Error("Tài khoản đang chờ Quản trị viên phê duyệt.");
      }
      const sessionUser = sanitizeUser(user);
      this.setSession(sessionUser);
      return sessionUser;
    },

    getSession() {
      try {
        const raw = global.localStorage.getItem(SESSION_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && !parsed.fullName && parsed.name) {
          parsed.fullName = parsed.name;
        }
        return parsed;
      } catch (e) {
        return null;
      }
    },

    setSession(user) {
      try {
        if (!user) {
          global.localStorage.removeItem(SESSION_STORAGE_KEY);
          return null;
        }
        const safe = sanitizeUser(user);
        global.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safe));
        return safe;
      } catch (e) {
        return null;
      }
    },

    logout() {
      try {
        global.localStorage.removeItem(SESSION_STORAGE_KEY);
      } catch (e) {}
    },
  };

  global.MathVizAPI = MathVizAPI;
})(window);
