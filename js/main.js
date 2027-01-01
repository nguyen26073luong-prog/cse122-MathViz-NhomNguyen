(function (global) {
  'use strict';

  var DB_KEY = 'mathviz_db_v1';
  var SESSION_KEY = 'mathviz_session';
  var CONFIG_KEY = 'mathviz_system_config';

  var STUDENT_PAGES = [
    'lesson-view.html',
    'quiz-taking.html',
    'mock-exam.html',
    'my-progress.html',
    'formula-sheet.html'
  ];

  var TEACHER_PAGES = [
    'lesson-editor.html',
    'question-bank.html',
    'exam-manager.html',
    'class-stats.html'
  ];

  var ADMIN_PAGES = [
    'admin-dashboard.html',
    'admin-users.html',
    'admin-topics.html'
  ];

  var SOFT_DELETE_DEFAULT_STATUS = {
    users: 'disabled',
    topics: 'cancelled',
    exams: 'cancelled',
    questions: 'archived',
    lessons: 'closed'
  };

  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function buildSeedDb() {
    var now = '2026-12-28T08:00:00.000Z';
    return {
      users: [
        {
          id: 'u-admin-1',
          fullName: 'Lương Vũ Đức Nguyên',
          email: 'admin@mathviz.edu.vn',
          password: '123456',
          role: 'admin',
          grade: null,
          className: '',
          status: 'active',
          createdAt: '2026-10-01T08:00:00.000Z'
        },
        {
          id: 'u-teacher-1',
          fullName: 'Thầy Hoàng Trần Phương',
          email: 'teacher@mathviz.edu.vn',
          password: '123456',
          role: 'teacher',
          grade: null,
          className: 'Tổ Toán THPT',
          status: 'active',
          createdAt: '2026-10-05T08:00:00.000Z'
        },
        {
          id: 'u-teacher-2',
          fullName: 'Cô Phạm Lan Anh',
          email: 'gv_lananh@thpt.edu.vn',
          password: '123456',
          role: 'teacher',
          grade: null,
          className: 'Tổ Toán 12',
          status: 'pending',
          createdAt: '2026-12-26T09:15:00.000Z'
        },
        {
          id: 'u-teacher-3',
          fullName: 'Thầy Trần Quốc Bảo',
          email: 'gv_quocbao@thpt.edu.vn',
          password: '123456',
          role: 'teacher',
          grade: null,
          className: 'Tổ Toán 11',
          status: 'pending',
          createdAt: '2026-12-27T14:20:00.000Z'
        },
        {
          id: 'u-student-1',
          fullName: 'Nguyễn Minh Quân',
          email: 'student@mathviz.edu.vn',
          password: '123456',
          role: 'student',
          grade: '12',
          className: '12A1',
          status: 'active',
          createdAt: '2026-10-12T07:30:00.000Z'
        },
        {
          id: 'u-student-2',
          fullName: 'Trần Thị Minh Thư',
          email: 'minhthu.11a2@thpt.edu.vn',
          password: '123456',
          role: 'student',
          grade: '11',
          className: '11A2',
          status: 'active',
          createdAt: '2026-10-15T10:00:00.000Z'
        },
        {
          id: 'u-student-3',
          fullName: 'Lê Hoàng Nam',
          email: 'hoangnam.10a3@thpt.edu.vn',
          password: '123456',
          role: 'student',
          grade: '10',
          className: '10A3',
          status: 'active',
          createdAt: '2026-10-20T15:45:00.000Z'
        },
        {
          id: 'u-student-4',
          fullName: 'Tài khoản cũ',
          email: 'user_test01@thpt.edu.vn',
          password: '123456',
          role: 'student',
          grade: '12',
          className: '12A4',
          status: 'disabled',
          createdAt: '2026-09-10T08:00:00.000Z'
        }
      ],
      topics: [
        {
          id: 't-1',
          order: 1,
          title: 'Ứng dụng đạo hàm & Khảo sát hàm số',
          grade: '12',
          branch: 'Giải tích',
          lessonCount: 12,
          description: 'Tính đơn điệu, cực trị, giá trị lớn nhất/nhỏ nhất, đường tiệm cận và đồ thị hàm số.',
          status: 'active',
          proposedBy: 'Thầy Hoàng Trần Phương',
          updatedAt: now
        },
        {
          id: 't-2',
          order: 2,
          title: 'Hàm số Lũy thừa, Mũ và Logarit',
          grade: '12',
          branch: 'Giải tích',
          lessonCount: 10,
          description: 'Phương trình, bất phương trình mũ và logarit cùng bài toán lãi suất thực tế.',
          status: 'active',
          proposedBy: 'Thầy Hoàng Trần Phương',
          updatedAt: now
        },
        {
          id: 't-3',
          order: 3,
          title: 'Nguyên hàm, Tích phân & Ứng dụng',
          grade: '12',
          branch: 'Giải tích',
          lessonCount: 9,
          description: 'Tính diện tích hình phẳng và thể tích vật thể tròn xoay bằng tích phân.',
          status: 'active',
          proposedBy: 'Thầy Hoàng Trần Phương',
          updatedAt: now
        },
        {
          id: 't-4',
          order: 4,
          title: 'Phương pháp tọa độ trong không gian Oxyz',
          grade: '12',
          branch: 'Hình học',
          lessonCount: 8,
          description: 'Vectơ không gian, phương trình mặt phẳng, đường thẳng và mặt cầu.',
          status: 'active',
          proposedBy: 'Thầy Hoàng Trần Phương',
          updatedAt: now
        },
        {
          id: 't-5',
          order: 5,
          title: 'Lượng giác & Phương trình lượng giác',
          grade: '11',
          branch: 'Đại số',
          lessonCount: 7,
          description: 'Công thức biến đổi lượng giác và phương trình cơ bản lớp 11.',
          status: 'active',
          proposedBy: 'Thầy Hoàng Trần Phương',
          updatedAt: now
        },
        {
          id: 't-6',
          order: 6,
          title: 'Dãy số, Cấp số cộng và Cấp số nhân',
          grade: '11',
          branch: 'Đại số',
          lessonCount: 6,
          description: 'Số hạng tổng quát và công thức tính tổng n số hạng đầu.',
          status: 'active',
          proposedBy: 'Thầy Hoàng Trần Phương',
          updatedAt: now
        },
        {
          id: 't-7',
          order: 7,
          title: 'Quan hệ song song & vuông góc trong không gian',
          grade: '11',
          branch: 'Hình học',
          lessonCount: 9,
          description: 'Định lý giao tuyến, góc và khoảng cách giữa đường thẳng với mặt phẳng.',
          status: 'active',
          proposedBy: 'Thầy Hoàng Trần Phương',
          updatedAt: now
        },
        {
          id: 't-8',
          order: 8,
          title: 'Hàm số bậc hai & Phương trình quy về bậc hai',
          grade: '10',
          branch: 'Đại số',
          lessonCount: 6,
          description: 'Khảo sát parabol, dấu tam thức bậc hai và bất phương trình bậc hai.',
          status: 'active',
          proposedBy: 'Thầy Hoàng Trần Phương',
          updatedAt: now
        },
        {
          id: 't-9',
          order: 9,
          title: 'Số phức (Chương trình cũ)',
          grade: '12',
          branch: 'Đại số',
          lessonCount: 5,
          description: 'Đã tạm hủy khỏi lộ trình theo chương trình SGK GDPT 2018.',
          status: 'cancelled',
          proposedBy: 'Hệ thống',
          updatedAt: '2026-11-12T08:00:00.000Z'
        },
        {
          id: 't-10',
          order: 10,
          title: 'Xác suất có điều kiện & Công thức Bayes',
          grade: '12',
          branch: 'Xác suất - Thống kê',
          lessonCount: 5,
          description: 'Chuyên đề đề xuất bám sát cấu trúc đề minh họa THPT 2026.',
          status: 'pending',
          proposedBy: 'Thầy Hoàng Trần Phương',
          updatedAt: '2026-12-26T10:30:00.000Z'
        },
        {
          id: 't-11',
          order: 11,
          title: 'Bài toán tối ưu thực tế với Đạo hàm',
          grade: '12',
          branch: 'Giải tích',
          lessonCount: 4,
          description: 'Tổng hợp câu hỏi mô hình hóa hình học và kinh tế phần trả lời ngắn.',
          status: 'pending',
          proposedBy: 'Cô Phạm Lan Anh',
          updatedAt: '2026-12-27T16:40:00.000Z'
        }
      ],
      lessons: [
        {
          id: 'l-1',
          topicId: 't-1',
          title: 'Bài 1: Tính đơn điệu của hàm số bậc 3',
          status: 'published',
          hasGraph: true,
          has3D: false
        },
        {
          id: 'l-2',
          topicId: 't-1',
          title: 'Bài 2: Cực trị của hàm số bậc 3',
          status: 'published',
          hasGraph: true,
          has3D: true
        },
        {
          id: 'l-3',
          topicId: 't-4',
          title: 'Bài 3: Khoảng cách trong không gian Oxyz',
          status: 'draft',
          hasGraph: false,
          has3D: true
        }
      ],
      questions: [
        { id: 'q-1', topicId: 't-1', type: 'tim_cuc_tri', difficulty: 'thong_hieu', status: 'active' },
        { id: 'q-2', topicId: 't-3', type: 'tich_phan', difficulty: 'van_dung', status: 'active' },
        { id: 'q-3', topicId: 't-4', type: 'hinh_3d', difficulty: 'thong_hieu', status: 'active' },
        { id: 'q-4', topicId: 't-9', type: 'so_phuc', difficulty: 'nhan_biet', status: 'archived' }
      ],
      exams: [
        { id: 'e-1', title: 'Đề kiểm tra 45p Giải tích 12 — Chương 1', topicId: 't-1', duration: 45, status: 'active' },
        { id: 'e-2', title: 'Đề minh họa Toán THPT 2026 (Mã 101)', topicId: 't-1', duration: 90, status: 'active' },
        { id: 'e-3', title: 'Đề luyện Mũ & Logarit (Mức 7+)', topicId: 't-2', duration: 30, status: 'active' },
        { id: 'e-4', title: 'Đề ôn tập Nguyên hàm & Tích phân', topicId: 't-3', duration: 45, status: 'draft' },
        { id: 'e-5', title: 'Đề ôn tập giữa kỳ (Phiên bản cũ)', topicId: 't-9', duration: 60, status: 'cancelled' }
      ],
      attempts: [
        { id: 'a-1', examId: 'e-1', userId: 'u-student-1', score: 8.6, submittedAt: '2026-12-20T09:00:00.000Z' },
        { id: 'a-2', examId: 'e-2', userId: 'u-student-1', score: 9.0, submittedAt: '2026-12-22T15:30:00.000Z' },
        { id: 'a-3', examId: 'e-1', userId: 'u-student-2', score: 7.4, submittedAt: '2026-12-23T19:15:00.000Z' },
        { id: 'a-4', examId: 'e-3', userId: 'u-student-2', score: 8.2, submittedAt: '2026-12-24T20:05:00.000Z' },
        { id: 'a-5', examId: 'e-1', userId: 'u-student-3', score: 6.8, submittedAt: '2026-12-25T11:20:00.000Z' },
        { id: 'a-6', examId: 'e-2', userId: 'u-student-3', score: 7.6, submittedAt: '2026-12-27T16:00:00.000Z' }
      ],
      formulas: [
        { id: 'f-1', topic: 'Đạo hàm', title: 'Đạo hàm hàm hợp', expression: "(u^n)' = n·u^(n-1)·u'" },
        { id: 'f-2', topic: 'Logarit', title: 'Đổi cơ số logarit', expression: 'log_a(b) = log_c(b) / log_c(a)' },
        { id: 'f-3', topic: 'Hình học 3D', title: 'Thể tích khối chóp', expression: 'V = (1/3)·S_đáy·h' }
      ]
    };
  }

  function createFallbackAPI() {
    function readDb() {
      var parsed = safeJsonParse(localStorage.getItem(DB_KEY), null);
      if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.topics)) {
        parsed = buildSeedDb();
        localStorage.setItem(DB_KEY, JSON.stringify(parsed));
      }
      return parsed;
    }

    function writeDb(db) {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    }

    function sanitizeUser(user) {
      if (!user) return null;
      var safe = clone(user);
      delete safe.password;
      return safe;
    }

    function getSession() {
      return safeJsonParse(localStorage.getItem(SESSION_KEY), null);
    }

    function setSession(user) {
      if (!user) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      var safe = sanitizeUser(user);
      localStorage.setItem(SESSION_KEY, JSON.stringify(safe));
      return safe;
    }

    function clearSession() {
      localStorage.removeItem(SESSION_KEY);
    }

    function makeId(prefix) {
      return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    }

    function matchesFilter(item, filter) {
      if (!filter || typeof filter !== 'object') return true;
      var keys = Object.keys(filter);
      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var val = filter[key];
        if (val === undefined || val === null || val === '' || val === 'all') continue;
        if (String(item[key]) !== String(val)) return false;
      }
      return true;
    }

    function list(entity, filter) {
      var db = readDb();
      var rows = Array.isArray(db[entity]) ? db[entity] : [];
      var filtered = rows.filter(function (row) {
        return matchesFilter(row, filter);
      });
      if (entity === 'users') {
        filtered = filtered.map(sanitizeUser);
      } else {
        filtered = clone(filtered);
      }
      return Promise.resolve(filtered);
    }

    function get(entity, id) {
      var db = readDb();
      var rows = Array.isArray(db[entity]) ? db[entity] : [];
      var found = rows.find(function (row) {
        return String(row.id) === String(id);
      });
      if (!found) return Promise.resolve(null);
      return Promise.resolve(entity === 'users' ? sanitizeUser(found) : clone(found));
    }

    function create(entity, payload) {
      var db = readDb();
      if (!Array.isArray(db[entity])) db[entity] = [];
      var item = clone(payload || {});
      if (!item.id) item.id = makeId(entity.slice(0, 1));
      if (!item.createdAt) item.createdAt = new Date().toISOString();
      item.updatedAt = new Date().toISOString();
      if (entity === 'users') {
        var normalizedEmail = String(item.email || '').trim().toLowerCase();
        if (!normalizedEmail) {
          return Promise.reject(new Error('Email không được để trống.'));
        }
        var exists = db.users.some(function (u) {
          return String(u.email || '').trim().toLowerCase() === normalizedEmail;
        });
        if (exists) {
          return Promise.reject(new Error('Email này đã tồn tại trong hệ thống.'));
        }
        item.email = normalizedEmail;
        if (!item.status) item.status = item.role === 'teacher' ? 'pending' : 'active';
      }
      db[entity].push(item);
      writeDb(db);
      return Promise.resolve(entity === 'users' ? sanitizeUser(item) : clone(item));
    }

    function update(entity, id, patch) {
      var db = readDb();
      var rows = Array.isArray(db[entity]) ? db[entity] : [];
      var index = rows.findIndex(function (row) {
        return String(row.id) === String(id);
      });
      if (index === -1) {
        return Promise.reject(new Error('Không tìm thấy dữ liệu cần cập nhật.'));
      }
      var current = rows[index];
      var nextPatch = clone(patch || {});
      if (entity === 'users' && nextPatch.email !== undefined) {
        var normalizedEmail = String(nextPatch.email || '').trim().toLowerCase();
        var duplicate = db.users.some(function (u, idx) {
          return idx !== index && String(u.email || '').trim().toLowerCase() === normalizedEmail;
        });
        if (duplicate) {
          return Promise.reject(new Error('Email này đã được sử dụng bởi tài khoản khác.'));
        }
        nextPatch.email = normalizedEmail;
      }
      if (entity === 'users' && !nextPatch.password) {
        delete nextPatch.password;
      }
      var updated = Object.assign({}, current, nextPatch, {
        id: current.id,
        updatedAt: new Date().toISOString()
      });
      rows[index] = updated;
      writeDb(db);

      if (entity === 'users') {
        var session = getSession();
        if (session && String(session.id) === String(updated.id)) {
          setSession(updated);
        }
        return Promise.resolve(sanitizeUser(updated));
      }
      return Promise.resolve(clone(updated));
    }

    function softDelete(entity, id, status) {
      var targetStatus = status || SOFT_DELETE_DEFAULT_STATUS[entity] || 'cancelled';
      return update(entity, id, { status: targetStatus });
    }

    function login(email, password) {
      var db = readDb();
      var normalized = String(email || '').trim().toLowerCase();
      var user = db.users.find(function (u) {
        return String(u.email || '').trim().toLowerCase() === normalized;
      });
      if (!user || String(user.password) !== String(password || '')) {
        return Promise.reject(new Error('Email hoặc mật khẩu không chính xác.'));
      }
      if (user.status === 'pending') {
        return Promise.reject(new Error('Tài khoản Giáo viên đang chờ Quản trị viên phê duyệt.'));
      }
      if (user.status === 'disabled') {
        return Promise.reject(new Error('Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ Quản trị viên.'));
      }
      var safe = setSession(user);
      return Promise.resolve(safe);
    }

    function register(payload) {
      var data = payload || {};
      var role = data.role === 'teacher' ? 'teacher' : 'student';
      var fullName = String(data.fullName || '').trim();
      var email = String(data.email || '').trim().toLowerCase();
      var password = String(data.password || '');

      if (fullName.length < 2) {
        return Promise.reject(new Error('Vui lòng nhập họ và tên tối thiểu 2 ký tự.'));
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return Promise.reject(new Error('Địa chỉ email không hợp lệ.'));
      }
      if (password.length < 6) {
        return Promise.reject(new Error('Mật khẩu phải có tối thiểu 6 ký tự.'));
      }

      return create('users', {
        fullName: fullName,
        email: email,
        password: password,
        role: role,
        grade: role === 'student' ? String(data.grade || '12') : null,
        className: role === 'student' ? (String(data.grade || '12') + 'A1') : 'Chờ phân công',
        status: role === 'teacher' ? 'pending' : 'active'
      });
    }

    function requestPasswordReset(email) {
      var db = readDb();
      var normalized = String(email || '').trim().toLowerCase();
      var user = db.users.find(function (u) {
        return String(u.email || '').trim().toLowerCase() === normalized;
      });
      if (!user) {
        return Promise.reject(new Error('Không tìm thấy tài khoản nào với email này.'));
      }
      if (user.status === 'disabled') {
        return Promise.reject(new Error('Tài khoản này đang bị vô hiệu hóa. Vui lòng liên hệ Quản trị viên.'));
      }
      return Promise.resolve({ ok: true, email: normalized });
    }

    function getConfig() {
      return safeJsonParse(localStorage.getItem(CONFIG_KEY), {
        siteName: 'MathViz THPT',
        academicYear: '2026–2027',
        allowTeacherSelfRegister: true,
        maintenanceMode: false
      });
    }

    function saveConfig(cfg) {
      var merged = Object.assign({}, getConfig(), cfg || {}, {
        updatedAt: new Date().toISOString()
      });
      localStorage.setItem(CONFIG_KEY, JSON.stringify(merged));
      return Promise.resolve(merged);
    }

    function resetDb() {
      var seeded = buildSeedDb();
      writeDb(seeded);
      var currentSession = getSession();
      if (currentSession) {
        var matchingSeedUser = seeded.users.find(function (u) {
          return String(u.id) === String(currentSession.id);
        });
        if (matchingSeedUser) {
          setSession(matchingSeedUser);
        }
      }
      return Promise.resolve(true);
    }

    return {
      isFallback: true,
      list: list,
      getAll: list,
      get: get,
      getById: get,
      create: create,
      update: update,
      softDelete: softDelete,
      login: login,
      register: register,
      requestPasswordReset: requestPasswordReset,
      getSession: getSession,
      setSession: setSession,
      clearSession: clearSession,
      logout: clearSession,
      getConfig: getConfig,
      saveConfig: saveConfig,
      resetDb: resetDb
    };
  }

  if (!global.MathVizAPI) {
    global.MathVizAPI = createFallbackAPI();
  }

  function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCurrentPage() {
    var path = window.location.pathname || '';
    var parts = path.split('/');
    var last = parts[parts.length - 1];
    return (last || 'index.html').toLowerCase();
  }

  function getSession() {
    if (global.MathVizAPI && typeof global.MathVizAPI.getSession === 'function') {
      return global.MathVizAPI.getSession();
    }
    return safeJsonParse(localStorage.getItem(SESSION_KEY), null);
  }

  function roleHome(role) {
    if (role === 'admin') return 'admin-dashboard.html';
    if (role === 'teacher') return 'lesson-editor.html';
    if (role === 'student') return 'lesson-view.html';
    return 'index.html';
  }

  function roleLabel(role) {
    if (role === 'admin') return 'Quản trị viên';
    if (role === 'teacher') return 'Giáo viên';
    if (role === 'student') return 'Học sinh';
    return 'Khách';
  }

  function getInitials(fullName) {
    var words = String(fullName || 'MV').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return 'MV';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[words.length - 2].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
  }

  function ensureToastContainer() {
    var container = document.querySelector('.toast-container');
    if (!container && document.body) {
      container = document.createElement('div');
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(msg, type) {
    var container = ensureToastContainer();
    if (!container) return;
    var variant = type || 'info';
    if (variant === 'danger') variant = 'error';

    var toast = document.createElement('div');
    toast.className = 'toast toast--' + variant;
    toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');
    toast.textContent = String(msg || '');
    container.appendChild(toast);

    window.setTimeout(function () {
      toast.classList.add('is-hiding');
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }, 3200);
  }

  function setStateView(el, mode) {
    var target = typeof el === 'string' ? document.querySelector(el) : el;
    if (!target) return;
    var normalized = String(mode || 'normal').toLowerCase();
    var cards = target.querySelectorAll('.state-card');

    if (normalized === 'normal' || normalized === 'none' || normalized === 'hidden') {
      target.classList.add('is-hidden');
      target.classList.remove('state-grid--single');
      cards.forEach(function (card) {
        card.classList.remove('is-hidden');
      });
      return;
    }

    target.classList.remove('is-hidden');
    if (normalized === 'all') {
      target.classList.remove('state-grid--single');
      cards.forEach(function (card) {
        card.classList.remove('is-hidden');
      });
      return;
    }

    target.classList.add('state-grid--single');
    cards.forEach(function (card) {
      var match = card.classList.contains('state-card--' + normalized);
      card.classList.toggle('is-hidden', !match);
    });
  }

  function resolveModalBackdrop(elOrId) {
    if (!elOrId) return null;
    if (typeof elOrId === 'string') {
      return document.getElementById(elOrId);
    }
    if (elOrId.classList && elOrId.classList.contains('modal-backdrop')) {
      return elOrId;
    }
    return elOrId.closest ? elOrId.closest('.modal-backdrop') : null;
  }

  function syncModalBodyLock() {
    var anyOpen = document.querySelector('.modal-backdrop.is-open');
    document.body.classList.toggle('modal-open', Boolean(anyOpen));
  }

  function openModal(id) {
    var backdrop = resolveModalBackdrop(id);
    if (!backdrop) return null;
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    syncModalBodyLock();

    var focusable = backdrop.querySelector(
      'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])'
    );
    if (focusable) {
      window.setTimeout(function () {
        try {
          focusable.focus();
        } catch (_err) {
          // Bỏ qua nếu phần tử không thể focus
        }
      }, 20);
    }
    return backdrop;
  }

  function closeModal(el) {
    if (!el) {
      document.querySelectorAll('.modal-backdrop.is-open').forEach(function (backdrop) {
        backdrop.classList.remove('is-open');
        backdrop.setAttribute('aria-hidden', 'true');
      });
      syncModalBodyLock();
      return;
    }
    var backdrop = resolveModalBackdrop(el);
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    syncModalBodyLock();
  }

  var activeConfirmCallback = null;

  function openConfirmModal(options) {
    var opts = options || {};
    var backdrop = document.getElementById('systemConfirmModal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'systemConfirmModal';
      backdrop.className = 'modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-hidden', 'true');
      backdrop.setAttribute('aria-labelledby', 'systemConfirmTitle');
      backdrop.innerHTML =
        '<div class="modal">' +
          '<div class="modal-header">' +
            '<h2 class="card-title" id="systemConfirmTitle">Xác nhận thao tác</h2>' +
            '<button type="button" class="btn btn-outline btn-sm js-close-modal">Đóng</button>' +
          '</div>' +
          '<p class="text-muted mb-4" id="systemConfirmMessage"></p>' +
          '<div class="flex flex-wrap gap-3 justify-end">' +
            '<button type="button" class="btn btn-outline js-close-modal">Hủy</button>' +
            '<button type="button" class="btn btn-danger-solid" id="systemConfirmOkBtn">Xác nhận</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(backdrop);

      var okBtnEl = backdrop.querySelector('#systemConfirmOkBtn');
      if (okBtnEl) {
        okBtnEl.addEventListener('click', function () {
          var cb = activeConfirmCallback;
          activeConfirmCallback = null;
          closeModal(backdrop);
          if (typeof cb === 'function') cb();
        });
      }
    }

    var titleEl = backdrop.querySelector('#systemConfirmTitle');
    var msgEl = backdrop.querySelector('#systemConfirmMessage');
    var okBtn = backdrop.querySelector('#systemConfirmOkBtn');
    if (titleEl) titleEl.textContent = opts.title || 'Xác nhận thao tác';
    if (msgEl) msgEl.textContent = opts.message || 'Bạn có chắc chắn muốn thực hiện thao tác này?';
    if (okBtn) {
      okBtn.textContent = opts.confirmText || 'Xác nhận';
      okBtn.className = 'btn ' + (opts.confirmClass || 'btn-danger-solid');
    }
    activeConfirmCallback = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
    return openModal(backdrop);
  }

  /**
   * Đánh giá mức độ hiểu bài của học sinh dựa trên kết quả làm đề luyện (Nhận biết / Thông hiểu / Vận dụng)
   */
  function evaluateMastery(input) {
    var data = input || {};
    var score = Number(data.score);
    if (!Number.isFinite(score)) score = 0;

    var ds = data.difficultyStats || null;
    if (!ds && Array.isArray(data.answers) && data.answers.length > 0) {
      var computed = {
        nhan_biet: { correct: 0, total: 0 },
        thong_hieu: { correct: 0, total: 0 },
        van_dung: { correct: 0, total: 0 }
      };
      var hasDiff = false;
      data.answers.forEach(function (ans) {
        var d = ans && ans.difficulty;
        if (d && computed[d]) {
          hasDiff = true;
          computed[d].total += 1;
          if (ans.isCorrect) computed[d].correct += 1;
        }
      });
      if (hasDiff) ds = computed;
    }

    var nb = ds && ds.nhan_biet ? ds.nhan_biet : null;
    var th = ds && ds.thong_hieu ? ds.thong_hieu : null;
    var vd = ds && ds.van_dung ? ds.van_dung : null;

    var nbPct = nb && nb.total > 0 ? Math.round((nb.correct / nb.total) * 100) : Math.round(score * 10);
    var thPct = th && th.total > 0 ? Math.round((th.correct / th.total) * 100) : Math.round(score * 10);
    var vdPct = vd && vd.total > 0 ? Math.round((vd.correct / vd.total) * 100) : Math.round(score * 10);

    var level = 'chua_hieu';
    var label = 'Chưa hiểu bài — cần kèm cặp';
    var shortLabel = 'Chưa hiểu bài';
    var badgeClass = 'badge-danger';
    var advice = '';

    if (score >= 8.0 && nbPct >= 80 && thPct >= 80 && vdPct >= 60) {
      level = 'thanh_thao';
      label = 'Hiểu sâu / Thành thạo';
      shortLabel = 'Thành thạo';
      badgeClass = 'badge-success';
      advice = nb && th && vd
        ? 'Học sinh nắm rất chắc cả lý thuyết lẫn vận dụng (' + nb.correct + '/' + nb.total + ' Nhận biết, ' + th.correct + '/' + th.total + ' Thông hiểu, ' + vd.correct + '/' + vd.total + ' Vận dụng). Có thể chuyển sang bài tiếp theo.'
        : 'Học sinh đạt điểm giỏi (' + score.toFixed(1) + '/10), nắm vững kiến thức trọng tâm của bài.';
    } else if (score >= 6.5 && nbPct >= 60) {
      level = 'hieu_kha';
      label = 'Hiểu khá — cần luyện thêm Vận dụng';
      shortLabel = 'Hiểu khá';
      badgeClass = 'badge-primary';
      advice = nb && th && vd
        ? 'Nắm tốt kiến thức cơ bản và thông hiểu (' + nb.correct + '/' + nb.total + ' Nhận biết, ' + th.correct + '/' + th.total + ' Thông hiểu), nhưng còn lúng túng ở câu Vận dụng (' + vd.correct + '/' + vd.total + '). Nên luyện thêm các câu vận dụng.'
        : 'Học sinh hiểu khá tốt nội dung bài (' + score.toFixed(1) + '/10), cần rèn thêm bài tập vận dụng.';
    } else if (score >= 5.0 && nbPct >= 60) {
      level = 'nam_co_ban';
      label = 'Mới nắm cơ bản';
      shortLabel = 'Nắm cơ bản';
      badgeClass = 'badge-warning';
      advice = nb && th && vd
        ? 'Nhận biết được công thức cơ bản (' + nb.correct + '/' + nb.total + ' Nhận biết) nhưng còn yếu ở Thông hiểu (' + th.correct + '/' + th.total + ') và Vận dụng (' + vd.correct + '/' + vd.total + '). Cần ôn lại ví dụ mẫu và làm lại câu sai.'
        : 'Học sinh mới nắm mức cơ bản (' + score.toFixed(1) + '/10), cần củng cố kỹ năng áp dụng công thức.';
    } else {
      advice = nb && th && vd
        ? 'Chưa nắm vững kiến thức nền tảng của bài (' + nb.correct + '/' + nb.total + ' Nhận biết, ' + th.correct + '/' + th.total + ' Thông hiểu, ' + vd.correct + '/' + vd.total + ' Vận dụng). Giáo viên cần hướng dẫn ôn lại lý thuyết gốc và phòng lab trực quan.'
        : 'Học sinh chưa đạt yêu cầu (' + score.toFixed(1) + '/10), cần giáo viên kèm cặp và ôn lại lý thuyết bài học.';
    }

    return {
      level: level,
      label: label,
      shortLabel: shortLabel,
      badgeClass: badgeClass,
      advice: advice,
      difficultyStats: ds,
      nbPct: nbPct,
      thPct: thPct,
      vdPct: vdPct
    };
  }

  function logout(redirectUrl) {
    if (global.MathVizAPI && typeof global.MathVizAPI.clearSession === 'function') {
      global.MathVizAPI.clearSession();
    } else if (global.MathVizAPI && typeof global.MathVizAPI.logout === 'function') {
      global.MathVizAPI.logout();
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    showToast('Đã đăng xuất khỏi hệ thống.', 'info');
    window.setTimeout(function () {
      window.location.href = redirectUrl || 'login.html';
    }, 180);
  }

  function initRBAC() {
    var page = getCurrentPage();
    var session = getSession();
    var nextTarget = page + (window.location.search || '');

    var requiresAuth =
      STUDENT_PAGES.indexOf(page) !== -1 ||
      TEACHER_PAGES.indexOf(page) !== -1 ||
      ADMIN_PAGES.indexOf(page) !== -1 ||
      page === 'profile.html';

    if (requiresAuth && !session) {
      window.location.replace('login.html?next=' + encodeURIComponent(nextTarget));
      return false;
    }

    if (session) {
      if (session.role === 'student' && (TEACHER_PAGES.indexOf(page) !== -1 || ADMIN_PAGES.indexOf(page) !== -1)) {
        window.location.replace('403.html');
        return false;
      }
      if (session.role === 'teacher' && ADMIN_PAGES.indexOf(page) !== -1) {
        window.location.replace('403.html');
        return false;
      }
    }
    return true;
  }

  function syncTopbar(session) {
    var topbar = document.querySelector('.topbar');
    if (!topbar) return;

    var actions = topbar.querySelector('.topbar-actions');
    var nav = topbar.querySelector('.topbar-nav');
    var page = getCurrentPage();

    // Đảm bảo có nút ☰ trên tablet/mobile (<=1023px) cho trang topbar không dùng sidebar
    if (nav && !document.querySelector('.sidebar') && !topbar.querySelector('.topbar-menu-btn')) {
      var menuBtn = document.createElement('button');
      menuBtn.type = 'button';
      menuBtn.className = 'topbar-menu-btn';
      menuBtn.setAttribute('aria-label', 'Mở menu điều hướng');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = '☰';

      function setTopbarMenuOpen(open) {
        nav.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.textContent = open ? '✕' : '☰';
        menuBtn.setAttribute('aria-label', open ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
      }

      menuBtn.addEventListener('click', function () {
        setTopbarMenuOpen(!nav.classList.contains('is-open'));
      });
      nav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          if (window.innerWidth < 1024) setTopbarMenuOpen(false);
        });
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth >= 1024 && nav.classList.contains('is-open')) {
          setTopbarMenuOpen(false);
        }
      });
      var inner = topbar.querySelector('.topbar-inner');
      if (inner) {
        inner.appendChild(menuBtn);
      }
    }

    if (!actions) return;

    var isGuestPage = page === 'index.html' || page === 'topics.html' || page === 'sample-library.html';
    var isProfilePage = page === 'profile.html';

    if (isProfilePage) {
      var dashLink = topbar.querySelector('#profileDashboardLink') || topbar.querySelector('.topbar-nav a[href*="dashboard"], .topbar-nav a[href*="lesson-"]');
      if (dashLink && session) {
        dashLink.setAttribute('href', roleHome(session.role));
      }
      actions.innerHTML = session
        ? '<span class="badge badge-secondary">' + escapeHtml(roleLabel(session.role)) + '</span>' +
          '<a href="login.html" class="btn btn-outline btn-sm js-logout-link">Đăng xuất</a>'
        : '<a href="login.html" class="btn btn-outline btn-sm">Đăng nhập</a>';
      return;
    }

    if (isGuestPage) {
      if (session) {
        actions.innerHTML =
          '<a href="' + escapeHtml(roleHome(session.role)) + '" class="btn btn-secondary btn-sm">Vào ' + escapeHtml(roleLabel(session.role)) + '</a>' +
          '<a href="profile.html" class="user-pill user-pill--compact">' +
            '<span class="badge badge-primary user-pill-avatar">' + escapeHtml(getInitials(session.fullName || session.name)) + '</span>' +
            '<span class="user-pill-name">' + escapeHtml(session.fullName || session.name || 'Người dùng') + '</span>' +
          '</a>' +
          '<a href="login.html" class="btn btn-outline btn-sm js-logout-link">Đăng xuất</a>';
      } else {
        actions.innerHTML =
          '<a href="login.html" class="btn btn-outline btn-sm">Đăng nhập</a>' +
          '<a href="register.html" class="btn btn-primary btn-sm">Đăng ký miễn phí</a>';
      }
      return;
    }

    // Các trang Học sinh: giữ nguyên timer/count badges, chỉ đồng bộ user-pill & đăng xuất
    if (session) {
      var pill = actions.querySelector('.user-pill');
      var displayName = session.fullName || session.name || 'Người dùng';
      var shortMeta = session.role === 'student' && session.grade
        ? displayName + ' (Lớp ' + session.grade + ')'
        : displayName;

      if (pill) {
        var avatar = pill.querySelector('.user-pill-avatar');
        var nameEl = pill.querySelector('.user-pill-name');
        if (avatar) avatar.textContent = getInitials(displayName);
        if (nameEl) nameEl.textContent = pill.classList.contains('user-pill--compact') ? displayName : shortMeta;
      }

      if (!actions.querySelector('.js-logout-link')) {
        var logoutBtn = document.createElement('a');
        logoutBtn.href = 'login.html';
        logoutBtn.className = 'btn btn-outline btn-sm js-logout-link';
        logoutBtn.textContent = 'Đăng xuất';
        actions.appendChild(logoutBtn);
      }
    }
  }

  function syncSidebar(session) {
    var sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    var header = sidebar.querySelector('.sidebar-header');
    if (header && session) {
      var userMeta = header.querySelector('.sidebar-user-meta');
      if (!userMeta) {
        userMeta = document.createElement('div');
        userMeta.className = 'sidebar-user-meta';
        header.appendChild(userMeta);
      }
      userMeta.innerHTML =
        '<span class="sidebar-user-name">' + escapeHtml(session.fullName || session.name || 'Người dùng') + '</span>' +
        '<span>' + escapeHtml(session.email || roleLabel(session.role)) + '</span>';
    }

    var footer = sidebar.querySelector('.sidebar-footer');
    if (!footer) {
      footer = document.createElement('div');
      footer.className = 'sidebar-footer';
      footer.innerHTML =
        '<a href="profile.html" class="sidebar-link">Hồ sơ cá nhân</a>' +
        '<a href="login.html" class="sidebar-link js-logout-link">Đăng xuất</a>';
      sidebar.appendChild(footer);
    } else {
      footer.querySelectorAll('a[href="login.html"]').forEach(function (link) {
        if (!link.classList.contains('js-logout-link')) {
          link.classList.add('js-logout-link');
        }
      });
    }
  }

  function syncNavigation() {
    var session = getSession();
    syncTopbar(session);
    syncSidebar(session);
  }

  function initMobileSidebar() {
    var sidebar = document.querySelector('.sidebar');
    var overlay = document.querySelector('.sidebar-overlay');
    var toggleBtn = document.querySelector('.menu-toggle-btn');

    if (!sidebar || !toggleBtn) return;

    function setOpen(open) {
      sidebar.classList.toggle('is-open', open);
      if (overlay) {
        overlay.classList.toggle('is-open', open);
        overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
      }
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggleBtn.textContent = open ? '✕' : '☰';
      toggleBtn.setAttribute('aria-label', open ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
      document.body.classList.toggle('sidebar-open', open);
    }

    toggleBtn.addEventListener('click', function () {
      setOpen(!sidebar.classList.contains('is-open'));
    });

    if (overlay) {
      overlay.addEventListener('click', function () {
        setOpen(false);
      });
    }

    sidebar.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < 768) setOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
        setOpen(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && sidebar.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  function initSystemModals() {
    document.addEventListener('click', function (event) {
      var logoutLink = event.target.closest('.js-logout-link');
      if (logoutLink) {
        event.preventDefault();
        logout('login.html');
        return;
      }

      var openTrigger = event.target.closest('[aria-controls$="-modal"]');
      if (openTrigger) {
        var modalId = openTrigger.getAttribute('aria-controls');
        if (modalId && document.getElementById(modalId)) {
          event.preventDefault();
          openModal(modalId);
          return;
        }
      }

      var closeTrigger = event.target.closest('.js-close-modal, [data-modal-close]');
      if (closeTrigger) {
        event.preventDefault();
        closeModal(closeTrigger);
        return;
      }

      var modalBtn = event.target.closest('.modal button[type="button"]');
      if (modalBtn) {
        var label = (modalBtn.textContent || '').trim();
        if (label === 'Đóng' || label === 'Hủy') {
          event.preventDefault();
          closeModal(modalBtn);
          return;
        }
      }

      if (event.target.classList && event.target.classList.contains('modal-backdrop')) {
        closeModal(event.target);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      var openModals = document.querySelectorAll('.modal-backdrop.is-open');
      if (openModals.length > 0) {
        closeModal(openModals[openModals.length - 1]);
      }
    });
  }

  global.MathVizUI = {
    escapeHtml: escapeHtml,
    showToast: showToast,
    setStateView: setStateView,
    openModal: openModal,
    closeModal: closeModal,
    openConfirmModal: openConfirmModal,
    evaluateMastery: evaluateMastery,
    roleHome: roleHome,
    roleLabel: roleLabel,
    getCurrentPage: getCurrentPage,
    getSession: getSession,
    logout: logout,
    syncNavigation: syncNavigation,
    initMobileSidebar: initMobileSidebar,
    initSystemModals: initSystemModals,
    initRBAC: initRBAC
  };

  // Kiểm tra RBAC ngay khi nạp script để ngăn nhấp nháy nội dung không hợp lệ
  var allowed = initRBAC();
  if (!allowed) return;

  document.addEventListener('DOMContentLoaded', function () {
    syncNavigation();
    initMobileSidebar();
    initSystemModals();
  });
})(window);
