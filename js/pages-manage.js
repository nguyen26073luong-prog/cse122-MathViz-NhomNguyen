(function () {
  'use strict';

  var API = window.MathVizAPI;
  var UI = window.MathVizUI;

  if (!API || !UI) return;

  var escapeHtml = UI.escapeHtml;
  var showToast = UI.showToast;
  var setStateView = UI.setStateView;
  var openModal = UI.openModal;
  var closeModal = UI.closeModal;
  var roleHome = UI.roleHome;
  var roleLabel = UI.roleLabel;

  function safeNextUrl(raw) {
    if (!raw) return '';
    var trimmed = String(raw).trim();
    if (!trimmed) return '';
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return '';
    if (trimmed.indexOf('//') === 0 || trimmed.indexOf('..') !== -1 || trimmed.indexOf('\\') !== -1) return '';
    var base = trimmed.split('?')[0].split('#')[0];
    if (!/^[a-zA-Z0-9_-]+\.html$/.test(base)) return '';
    return trimmed;
  }

  function formatDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('vi-VN');
  }

  function statusBadge(status) {
    if (status === 'active') return '<span class="badge badge-success">Hoạt động</span>';
    if (status === 'pending') return '<span class="badge badge-warning">Chờ duyệt</span>';
    if (status === 'disabled') return '<span class="badge badge-danger">Vô hiệu hóa</span>';
    if (status === 'cancelled') return '<span class="badge badge-danger">Đã hủy</span>';
    if (status === 'draft') return '<span class="badge badge-neutral">Bản nháp</span>';
    return '<span class="badge badge-neutral">' + escapeHtml(status || 'Không rõ') + '</span>';
  }

  function topicStatusBadge(status) {
    if (status === 'active') return '<span class="badge badge-success">Đang mở</span>';
    if (status === 'pending') return '<span class="badge badge-warning">Chờ duyệt</span>';
    if (status === 'cancelled') return '<span class="badge badge-danger">Đã hủy</span>';
    return '<span class="badge badge-neutral">' + escapeHtml(status || 'Không rõ') + '</span>';
  }

  function toggleFormFeedback(els, state, message) {
    if (els.error) {
      els.error.classList.toggle('is-hidden', state !== 'error');
      if (state === 'error' && message) els.error.textContent = message;
    }
    if (els.success) {
      els.success.classList.toggle('is-hidden', state !== 'success');
      if (state === 'success' && message) els.success.innerHTML = message;
    }
    if (els.loading) {
      els.loading.classList.toggle('is-hidden', state !== 'loading');
    }
    if (els.submit) {
      els.submit.disabled = state === 'loading';
    }
  }

  /* ------------------------------------------------------------------ */
  /* 1. login.html                                                      */
  /* ------------------------------------------------------------------ */
  function initLoginPage() {
    var form = document.getElementById('loginForm');
    if (!form) return;

    var emailInput = document.getElementById('loginEmail');
    var passwordInput = document.getElementById('loginPassword');
    var params = new URLSearchParams(window.location.search);
    var nextUrl = safeNextUrl(params.get('next'));

    var feedback = {
      error: document.getElementById('loginError'),
      success: document.getElementById('loginSuccess'),
      loading: document.getElementById('loginLoading'),
      submit: form.querySelector('button[type="submit"]')
    };

    document.querySelectorAll('[data-demo-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (emailInput) emailInput.value = btn.getAttribute('data-demo-email') || '';
        if (passwordInput) passwordInput.value = btn.getAttribute('data-demo-password') || '123456';
        toggleFormFeedback(feedback, 'none');
        if (emailInput) emailInput.focus();
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = (emailInput ? emailInput.value : '').trim();
      var password = passwordInput ? passwordInput.value : '';

      if (!email) {
        toggleFormFeedback(feedback, 'error', 'Vui lòng nhập email đăng nhập.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toggleFormFeedback(feedback, 'error', 'Địa chỉ email chưa đúng định dạng.');
        return;
      }
      if (!password || password.length < 6) {
        toggleFormFeedback(feedback, 'error', 'Vui lòng nhập mật khẩu (tối thiểu 6 ký tự).');
        return;
      }

      toggleFormFeedback(feedback, 'loading');
      API.login(email, password)
        .then(function (user) {
          var target = nextUrl || roleHome(user.role);
          toggleFormFeedback(
            feedback,
            'success',
            '<strong class="text-success">Đăng nhập thành công!</strong> Xin chào ' +
              escapeHtml(user.fullName) + ' (' + escapeHtml(roleLabel(user.role)) + '). Đang chuyển hướng...'
          );
          showToast('Đăng nhập thành công! Xin chào ' + user.fullName + '.', 'success');
          window.setTimeout(function () {
            window.location.href = target;
          }, 300);
        })
        .catch(function (err) {
          var msg = err && err.message ? err.message : 'Email hoặc mật khẩu không chính xác.';
          toggleFormFeedback(feedback, 'error', msg);
          showToast(msg, 'error');
        });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 2. register.html                                                   */
  /* ------------------------------------------------------------------ */
  function initRegisterPage() {
    var form = document.getElementById('registerForm');
    if (!form) return;

    var fullNameInput = document.getElementById('registerFullName');
    var emailInput = document.getElementById('registerEmail');
    var roleSelect = document.getElementById('registerRole');
    var gradeSelect = document.getElementById('registerGrade');
    var gradeHint = document.getElementById('registerRoleHint');
    var passwordInput = document.getElementById('registerPassword');

    var feedback = {
      error: document.getElementById('registerError'),
      success: document.getElementById('registerSuccess'),
      loading: document.getElementById('registerLoading'),
      submit: form.querySelector('button[type="submit"]')
    };

    function syncRoleGradeVisibility() {
      var isTeacher = roleSelect && roleSelect.value === 'teacher';
      if (gradeSelect) {
        gradeSelect.classList.toggle('is-hidden', isTeacher);
        gradeSelect.disabled = isTeacher;
      }
      if (gradeHint) {
        gradeHint.textContent = isTeacher
          ? 'Tài khoản Giáo viên sẽ ở trạng thái Chờ duyệt cho đến khi Quản trị viên phê duyệt.'
          : 'Chọn khối lớp để hệ thống gợi ý lộ trình Toán phù hợp.';
      }
    }

    if (roleSelect) {
      roleSelect.addEventListener('change', syncRoleGradeVisibility);
      syncRoleGradeVisibility();
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var fullName = (fullNameInput ? fullNameInput.value : '').trim();
      var email = (emailInput ? emailInput.value : '').trim().toLowerCase();
      var role = roleSelect ? roleSelect.value : 'student';
      var grade = role === 'student' && gradeSelect ? gradeSelect.value : null;
      var password = passwordInput ? passwordInput.value : '';

      if (fullName.length < 2) {
        toggleFormFeedback(feedback, 'error', 'Vui lòng nhập họ và tên tối thiểu 2 ký tự.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toggleFormFeedback(feedback, 'error', 'Địa chỉ email chưa đúng định dạng.');
        return;
      }
      if (password.length < 6) {
        toggleFormFeedback(feedback, 'error', 'Mật khẩu phải có tối thiểu 6 ký tự.');
        return;
      }
      if (role === 'student' && !grade) {
        toggleFormFeedback(feedback, 'error', 'Vui lòng chọn khối lớp.');
        return;
      }

      toggleFormFeedback(feedback, 'loading');
      API.register({
        fullName: fullName,
        email: email,
        role: role,
        grade: grade,
        password: password
      })
        .then(function (created) {
          if (created.role === 'teacher') {
            toggleFormFeedback(
              feedback,
              'success',
              '<strong class="text-success">Đăng ký thành công!</strong> Tài khoản Giáo viên đang ở trạng thái <strong>Chờ duyệt</strong>. Vui lòng chờ Quản trị viên phê duyệt trước khi đăng nhập.'
            );
            showToast('Đã tạo tài khoản Giáo viên (chờ duyệt).', 'warning');
          } else {
            toggleFormFeedback(
              feedback,
              'success',
              '<strong class="text-success">Tạo tài khoản thành công!</strong> Bạn có thể đăng nhập ngay bây giờ. Đang chuyển hướng...'
            );
            showToast('Tạo tài khoản Học sinh thành công!', 'success');
            window.setTimeout(function () {
              window.location.href = 'login.html';
            }, 900);
          }
          form.reset();
          syncRoleGradeVisibility();
        })
        .catch(function (err) {
          var msg = err && err.message ? err.message : 'Không thể tạo tài khoản. Vui lòng kiểm tra lại.';
          toggleFormFeedback(feedback, 'error', msg);
          showToast(msg, 'error');
        });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. forgot-password.html                                            */
  /* ------------------------------------------------------------------ */
  function initForgotPasswordPage() {
    var form = document.getElementById('forgotPasswordForm');
    if (!form) return;

    var emailInput = document.getElementById('forgotEmail');
    var feedback = {
      error: document.getElementById('forgotError'),
      success: document.getElementById('forgotSuccess'),
      loading: document.getElementById('forgotLoading'),
      submit: form.querySelector('button[type="submit"]')
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = (emailInput ? emailInput.value : '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toggleFormFeedback(feedback, 'error', 'Vui lòng nhập địa chỉ email hợp lệ.');
        return;
      }

      toggleFormFeedback(feedback, 'loading');
      API.requestPasswordReset(email)
        .then(function () {
          toggleFormFeedback(
            feedback,
            'success',
            '<strong class="text-success">Đã gửi liên kết khôi phục!</strong> Vui lòng kiểm tra hộp thư <strong>' +
              escapeHtml(email) + '</strong>.'
          );
          showToast('Đã gửi liên kết khôi phục mật khẩu.', 'success');
        })
        .catch(function (err) {
          var msg = err && err.message ? err.message : 'Không tìm thấy tài khoản với email này.';
          toggleFormFeedback(feedback, 'error', msg);
          showToast(msg, 'error');
        });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. profile.html                                                    */
  /* ------------------------------------------------------------------ */
  function initProfilePage() {
    var form = document.getElementById('profileForm');
    if (!form) return;

    var session = UI.getSession();
    if (!session) return;

    var heading = document.getElementById('profileHeading');
    var roleBadge = document.getElementById('profileRoleBadge');
    var emailInput = document.getElementById('profileEmail');
    var fullNameInput = document.getElementById('profileFullName');
    var gradeGroup = document.getElementById('profileGradeGroup');
    var gradeSelect = document.getElementById('profileGrade');
    var dashLink = document.getElementById('profileDashboardLink');
    var backLink = document.getElementById('profileBackLink');

    var feedback = {
      error: document.getElementById('profileError'),
      success: document.getElementById('profileSuccess'),
      loading: document.getElementById('profileLoading'),
      submit: form.querySelector('button[type="submit"]')
    };

    function applyUserToView(user) {
      var label = roleLabel(user.role);
      var suffix = user.role === 'student' && user.grade ? ' — ' + label + ' lớp ' + user.grade : ' — ' + label;
      if (heading) heading.textContent = (user.fullName || 'Người dùng') + suffix;
      if (roleBadge) roleBadge.textContent = label;
      if (emailInput) emailInput.value = user.email || '';
      if (fullNameInput) fullNameInput.value = user.fullName || '';
      if (gradeGroup) gradeGroup.classList.toggle('is-hidden', user.role !== 'student');
      if (gradeSelect && user.grade) gradeSelect.value = String(user.grade);
      var home = roleHome(user.role);
      if (dashLink) dashLink.setAttribute('href', home);
      if (backLink) backLink.setAttribute('href', home);
    }

    applyUserToView(session);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var fullName = (fullNameInput ? fullNameInput.value : '').trim();
      var grade = session.role === 'student' && gradeSelect ? gradeSelect.value : null;

      if (fullName.length < 2) {
        toggleFormFeedback(feedback, 'error', 'Họ và tên hiển thị phải có tối thiểu 2 ký tự.');
        return;
      }

      var patch = { fullName: fullName };
      if (session.role === 'student') {
        patch.grade = grade;
        patch.className = grade + 'A1';
      }

      toggleFormFeedback(feedback, 'loading');
      API.update('users', session.id, patch)
        .then(function (updated) {
          API.setSession(updated);
          session = updated;
          applyUserToView(updated);
          UI.syncNavigation();
          toggleFormFeedback(feedback, 'success', '<strong class="text-success">Đã lưu thay đổi hồ sơ thành công!</strong>');
          showToast('Đã cập nhật hồ sơ cá nhân.', 'success');
        })
        .catch(function (err) {
          var msg = err && err.message ? err.message : 'Không thể lưu thay đổi hồ sơ.';
          toggleFormFeedback(feedback, 'error', msg);
          showToast(msg, 'error');
        });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. 403.html & 404.html                                             */
  /* ------------------------------------------------------------------ */
  function initErrorPages() {
    var page = UI.getCurrentPage();
    var session = UI.getSession();

    if (page === '403.html') {
      var homeLink403 = document.getElementById('error403HomeLink');
      var roleInfo = document.getElementById('error403RoleInfo');
      var switchBtn = document.getElementById('error403SwitchBtn');
      if (session) {
        if (homeLink403) {
          homeLink403.setAttribute('href', roleHome(session.role));
          homeLink403.textContent = 'Về trang ' + roleLabel(session.role);
        }
        if (roleInfo) {
          roleInfo.textContent = 'Tài khoản hiện tại: ' + session.fullName + ' (' + roleLabel(session.role) + ').';
          roleInfo.classList.remove('is-hidden');
        }
        if (switchBtn) switchBtn.classList.remove('is-hidden');
      }
    }

    if (page === '404.html') {
      var homeLink404 = document.getElementById('error404HomeLink');
      var backBtn = document.getElementById('error404BackBtn');
      if (session && homeLink404) {
        homeLink404.setAttribute('href', roleHome(session.role));
        homeLink404.textContent = 'Về trang ' + roleLabel(session.role);
      }
      if (backBtn) {
        backBtn.addEventListener('click', function () {
          if (window.history.length > 1) {
            window.history.back();
          } else {
            window.location.href = session ? roleHome(session.role) : 'index.html';
          }
        });
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* 6. admin-dashboard.html                                            */
  /* ------------------------------------------------------------------ */
  function initAdminDashboardPage() {
    var kpiUsers = document.getElementById('kpiTotalUsers');
    var kpiTopics = document.getElementById('kpiTotalTopics');
    var kpiExams = document.getElementById('kpiTotalExams');
    var kpiAttempts = document.getElementById('kpiTotalAttempts');
    var pendingTeachersList = document.getElementById('pendingTeachersList');
    var pendingTopicsList = document.getElementById('pendingTopicsList');
    var pendingTeacherCount = document.getElementById('pendingTeacherCount');
    var pendingTopicCount = document.getElementById('pendingTopicCount');
    var recentActivitiesList = document.getElementById('recentActivitiesList');
    var statesEl = document.getElementById('admin-dashboard-states');
    var configForm = document.getElementById('systemConfigForm');
    var resetDemoBtn = document.getElementById('resetDemoDataBtn');

    function loadDashboard() {
      setStateView(statesEl, 'loading');
      return Promise.all([
        API.list('users'),
        API.list('topics'),
        API.list('exams'),
        API.list('attempts')
      ])
        .then(function (results) {
          var users = results[0] || [];
          var topics = results[1] || [];
          var exams = results[2] || [];
          var attempts = results[3] || [];

          var activeTopics = topics.filter(function (t) { return t.status === 'active'; });
          var activeExams = exams.filter(function (e) { return e.status !== 'cancelled'; });
          var pendingTeachers = users.filter(function (u) { return u.role === 'teacher' && u.status === 'pending'; });
          var pendingTopics = topics.filter(function (t) { return t.status === 'pending'; });

          if (kpiUsers) kpiUsers.textContent = String(users.length);
          if (kpiTopics) kpiTopics.textContent = String(activeTopics.length);
          if (kpiExams) kpiExams.textContent = String(activeExams.length);
          if (kpiAttempts) kpiAttempts.textContent = String(attempts.length);

          if (pendingTeacherCount) pendingTeacherCount.textContent = pendingTeachers.length + ' chờ duyệt';
          if (pendingTopicCount) pendingTopicCount.textContent = pendingTopics.length + ' chờ duyệt';

          if (pendingTeachersList) {
            if (pendingTeachers.length === 0) {
              pendingTeachersList.innerHTML =
                '<li class="list-row"><span class="list-row-meta">Không có tài khoản Giáo viên nào đang chờ duyệt.</span></li>';
            } else {
              pendingTeachersList.innerHTML = pendingTeachers
                .map(function (teacher) {
                  return (
                    '<li class="list-row">' +
                      '<span class="list-row-title">' + escapeHtml(teacher.fullName) + '</span>' +
                      '<span class="list-row-meta">' + escapeHtml(teacher.email) + ' • Đăng ký ' + escapeHtml(formatDate(teacher.createdAt)) + '</span>' +
                      '<div class="list-row-actions">' +
                        '<span class="badge badge-warning">Chờ duyệt</span>' +
                        '<button type="button" class="btn btn-success btn-sm" data-action="approve-teacher" data-id="' + escapeHtml(teacher.id) + '">Duyệt</button>' +
                        '<button type="button" class="btn btn-danger btn-sm" data-action="reject-teacher" data-id="' + escapeHtml(teacher.id) + '">Từ chối</button>' +
                      '</div>' +
                    '</li>'
                  );
                })
                .join('');
            }
          }

          if (pendingTopicsList) {
            if (pendingTopics.length === 0) {
              pendingTopicsList.innerHTML =
                '<li class="list-row"><span class="list-row-meta">Không có chuyên đề đề xuất nào đang chờ duyệt.</span></li>';
            } else {
              pendingTopicsList.innerHTML = pendingTopics
                .map(function (topic) {
                  return (
                    '<li class="list-row">' +
                      '<span class="list-row-title">' + escapeHtml(topic.title) + '</span>' +
                      '<span class="list-row-meta">Lớp ' + escapeHtml(topic.grade) + ' • ' + escapeHtml(topic.branch) + ' • Đề xuất: ' + escapeHtml(topic.proposedBy || 'Giáo viên') + '</span>' +
                      '<div class="list-row-actions">' +
                        '<span class="badge badge-warning">Chờ duyệt</span>' +
                        '<button type="button" class="btn btn-success btn-sm" data-action="approve-topic" data-id="' + escapeHtml(topic.id) + '">Duyệt mở</button>' +
                        '<button type="button" class="btn btn-danger btn-sm" data-action="reject-topic" data-id="' + escapeHtml(topic.id) + '">Từ chối</button>' +
                      '</div>' +
                    '</li>'
                  );
                })
                .join('');
            }
          }

          if (recentActivitiesList) {
            var disabledUsers = users.filter(function (u) { return u.status === 'disabled'; }).length;
            var cancelledTopics = topics.filter(function (t) { return t.status === 'cancelled'; }).length;
            recentActivitiesList.innerHTML =
              '<li class="list-row">' +
                '<span class="list-row-title">Tài khoản đang hoạt động</span>' +
                '<span class="list-row-meta">' + (users.length - pendingTeachers.length - disabledUsers) + ' hoạt động • ' + pendingTeachers.length + ' chờ duyệt • ' + disabledUsers + ' vô hiệu hóa</span>' +
                '<div class="list-row-actions"><a href="admin-users.html" class="btn btn-outline btn-sm">Quản lý</a></div>' +
              '</li>' +
              '<li class="list-row">' +
                '<span class="list-row-title">Danh mục chuyên đề THPT</span>' +
                '<span class="list-row-meta">' + activeTopics.length + ' đang mở • ' + pendingTopics.length + ' đề xuất • ' + cancelledTopics + ' đã hủy</span>' +
                '<div class="list-row-actions"><a href="admin-topics.html" class="btn btn-outline btn-sm">Quản lý</a></div>' +
              '</li>' +
              '<li class="list-row">' +
                '<span class="list-row-title">Kho đề thi &amp; Lượt làm bài</span>' +
                '<span class="list-row-meta">' + activeExams.length + ' đề đang mở • ' + attempts.length + ' lượt nộp bài</span>' +
                '<div class="list-row-actions"><span class="badge badge-success">Ổn định</span></div>' +
              '</li>';
          }

          setStateView(statesEl, 'normal');
        })
        .catch(function (err) {
          setStateView(statesEl, 'error');
          showToast(err && err.message ? err.message : 'Không thể tải dữ liệu bảng điều khiển.', 'error');
        });
    }

    if (pendingTeachersList) {
      pendingTeachersList.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');
        var id = btn.getAttribute('data-id');
        if (action === 'approve-teacher') {
          API.update('users', id, { status: 'active' }).then(function () {
            showToast('Đã phê duyệt tài khoản Giáo viên.', 'success');
            loadDashboard();
          });
        } else if (action === 'reject-teacher') {
          API.softDelete('users', id, 'disabled').then(function () {
            showToast('Đã từ chối và vô hiệu hóa tài khoản Giáo viên.', 'warning');
            loadDashboard();
          });
        }
      });
    }

    if (pendingTopicsList) {
      pendingTopicsList.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');
        var id = btn.getAttribute('data-id');
        if (action === 'approve-topic') {
          API.update('topics', id, { status: 'active' }).then(function () {
            showToast('Đã duyệt mở chuyên đề mới.', 'success');
            loadDashboard();
          });
        } else if (action === 'reject-topic') {
          API.softDelete('topics', id, 'cancelled').then(function () {
            showToast('Đã từ chối chuyên đề đề xuất.', 'warning');
            loadDashboard();
          });
        }
      });
    }

    if (configForm) {
      var siteNameInput = document.getElementById('cfgSiteName');
      var yearInput = document.getElementById('cfgAcademicYear');
      var allowRegCheck = document.getElementById('cfgAllowRegister');

      if (typeof API.getConfig === 'function') {
        var cfg = API.getConfig();
        if (siteNameInput) siteNameInput.value = cfg.siteName || 'MathViz THPT';
        if (yearInput) yearInput.value = cfg.academicYear || '2026–2027';
        if (allowRegCheck) allowRegCheck.checked = cfg.allowTeacherSelfRegister !== false;
      }

      configForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var nextCfg = {
          siteName: siteNameInput ? siteNameInput.value.trim() || 'MathViz THPT' : 'MathViz THPT',
          academicYear: yearInput ? yearInput.value.trim() || '2026–2027' : '2026–2027',
          allowTeacherSelfRegister: allowRegCheck ? allowRegCheck.checked : true
        };
        if (typeof API.saveConfig === 'function') {
          API.saveConfig(nextCfg).then(function () {
            showToast('Đã lưu cấu hình hệ thống.', 'success');
            closeModal('system-config-modal');
          });
        } else {
          showToast('Đã lưu cấu hình hệ thống.', 'success');
          closeModal('system-config-modal');
        }
      });
    }

    if (resetDemoBtn && typeof API.resetDb === 'function') {
      resetDemoBtn.addEventListener('click', function () {
        API.resetDb().then(function () {
          UI.syncNavigation();
          showToast('Đã khôi phục dữ liệu mẫu ban đầu.', 'info');
          closeModal('system-config-modal');
          loadDashboard();
        });
      });
    }

    if (statesEl) {
      var retryBtn = statesEl.querySelector('.state-card--error button');
      var refreshBtn = statesEl.querySelector('.state-card--empty button');
      if (retryBtn) retryBtn.addEventListener('click', loadDashboard);
      if (refreshBtn) refreshBtn.addEventListener('click', loadDashboard);
    }

    loadDashboard();
  }

  /* ------------------------------------------------------------------ */
  /* 7. admin-users.html                                                */
  /* ------------------------------------------------------------------ */
  function initAdminUsersPage() {
    var listEl = document.getElementById('adminUsersList');
    var searchInput = document.getElementById('userSearchInput');
    var roleFilter = document.getElementById('userRoleFilter');
    var statusFilter = document.getElementById('userStatusFilter');
    var resetBtn = document.getElementById('userResetFilterBtn');
    var emptyResetBtn = document.getElementById('userEmptyResetBtn');
    var addBtn = document.getElementById('btnAddUser');
    var statesEl = document.getElementById('admin-users-states');
    var resultCountEl = document.getElementById('userResultCount');

    var kpiStudents = document.getElementById('kpiStudents');
    var kpiTeachers = document.getElementById('kpiTeachers');
    var kpiPending = document.getElementById('kpiPendingUsers');
    var kpiDisabled = document.getElementById('kpiDisabledUsers');

    var modalId = 'user-form-modal';
    var modalTitle = document.getElementById('userFormModalTitle');
    var form = document.getElementById('userForm');
    var idInput = document.getElementById('userFormId');
    var nameInput = document.getElementById('userFormFullName');
    var emailInput = document.getElementById('userFormEmail');
    var roleSelect = document.getElementById('userFormRole');
    var gradeGroup = document.getElementById('userFormGradeGroup');
    var gradeSelect = document.getElementById('userFormGrade');
    var statusSelect = document.getElementById('userFormStatus');
    var passwordInput = document.getElementById('userFormPassword');
    var passwordHint = document.getElementById('userFormPasswordHint');
    var formError = document.getElementById('userFormError');

    var session = UI.getSession();
    var allUsers = [];

    function syncUserRoleField() {
      var isStudent = roleSelect && roleSelect.value === 'student';
      if (gradeGroup) gradeGroup.classList.toggle('is-hidden', !isStudent);
      if (gradeSelect) gradeSelect.disabled = !isStudent;
    }

    function openCreateUserModal() {
      if (form) form.reset();
      if (idInput) idInput.value = '';
      if (modalTitle) modalTitle.textContent = 'Thêm tài khoản mới';
      if (emailInput) emailInput.disabled = false;
      if (roleSelect) roleSelect.value = 'student';
      if (gradeSelect) gradeSelect.value = '12';
      if (statusSelect) statusSelect.value = 'active';
      if (passwordHint) passwordHint.textContent = 'Bắt buộc tối thiểu 6 ký tự khi tạo mới.';
      if (formError) formError.classList.add('is-hidden');
      syncUserRoleField();
      openModal(modalId);
    }

    function openEditUserModal(user) {
      if (!user) return;
      if (form) form.reset();
      if (idInput) idInput.value = user.id;
      if (modalTitle) modalTitle.textContent = 'Sửa & Phân quyền tài khoản';
      if (nameInput) nameInput.value = user.fullName || '';
      if (emailInput) {
        emailInput.value = user.email || '';
        emailInput.disabled = false;
      }
      if (roleSelect) roleSelect.value = user.role || 'student';
      if (gradeSelect) gradeSelect.value = user.grade ? String(user.grade) : '12';
      if (statusSelect) statusSelect.value = user.status || 'active';
      if (passwordInput) passwordInput.value = '';
      if (passwordHint) passwordHint.textContent = 'Để trống nếu không muốn đổi mật khẩu.';
      if (formError) formError.classList.add('is-hidden');
      syncUserRoleField();
      openModal(modalId);
    }

    function updateKpis() {
      var students = allUsers.filter(function (u) { return u.role === 'student'; }).length;
      var teachers = allUsers.filter(function (u) { return u.role === 'teacher'; }).length;
      var pending = allUsers.filter(function (u) { return u.status === 'pending'; }).length;
      var disabled = allUsers.filter(function (u) { return u.status === 'disabled'; }).length;

      if (kpiStudents) kpiStudents.textContent = String(students);
      if (kpiTeachers) kpiTeachers.textContent = String(teachers);
      if (kpiPending) kpiPending.textContent = String(pending);
      if (kpiDisabled) kpiDisabled.textContent = String(disabled);
    }

    function renderUsers() {
      if (!listEl) return;
      var keyword = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var roleVal = roleFilter ? roleFilter.value : 'all';
      var statusVal = statusFilter ? statusFilter.value : 'all';

      var filtered = allUsers.filter(function (user) {
        if (roleVal !== 'all' && user.role !== roleVal) return false;
        if (statusVal !== 'all' && user.status !== statusVal) return false;
        if (keyword) {
          var haystack = [user.fullName, user.email, roleLabel(user.role), user.className].join(' ').toLowerCase();
          if (haystack.indexOf(keyword) === -1) return false;
        }
        return true;
      });

      if (resultCountEl) {
        resultCountEl.textContent = 'Hiển thị ' + filtered.length + ' / ' + allUsers.length + ' tài khoản';
      }

      if (filtered.length === 0) {
        listEl.innerHTML = '';
        setStateView(statesEl, 'empty');
        return;
      }

      setStateView(statesEl, 'normal');
      listEl.innerHTML = filtered
        .map(function (user) {
          var isSelf = session && String(session.id) === String(user.id);
          var isDisabled = user.status === 'disabled';
          var isPending = user.status === 'pending';
          var metaParts = ['Vai trò: ' + roleLabel(user.role)];
          if (user.role === 'student' && user.grade) metaParts.push('Lớp ' + user.grade);
          if (user.className && user.role !== 'student') metaParts.push(user.className);
          if (isSelf) metaParts.push('Tài khoản của bạn');

          var actionsHtml = statusBadge(user.status);
          if (isPending) {
            actionsHtml +=
              ' <button type="button" class="btn btn-success btn-sm" data-action="approve" data-id="' + escapeHtml(user.id) + '">Duyệt</button>';
          }
          actionsHtml +=
            ' <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="' + escapeHtml(user.id) + '">Sửa / Phân quyền</button>';

          if (isDisabled) {
            actionsHtml +=
              ' <button type="button" class="btn btn-secondary btn-sm" data-action="restore" data-id="' + escapeHtml(user.id) + '">Mở lại</button>';
          } else if (!isSelf) {
            actionsHtml +=
              ' <button type="button" class="btn btn-danger btn-sm" data-action="disable" data-id="' + escapeHtml(user.id) + '">Vô hiệu hóa</button>';
          }

          return (
            '<li class="list-row' + (isDisabled ? ' list-row--muted' : '') + '">' +
              '<span class="list-row-title">' + escapeHtml(user.fullName) + ' — <span class="text-muted">' + escapeHtml(user.email) + '</span></span>' +
              '<span class="list-row-meta">' + escapeHtml(metaParts.join(' • ')) + '</span>' +
              '<div class="list-row-actions">' + actionsHtml + '</div>' +
            '</li>'
          );
        })
        .join('');
    }

    function loadUsers() {
      setStateView(statesEl, 'loading');
      API.list('users')
        .then(function (rows) {
          allUsers = rows || [];
          updateKpis();
          renderUsers();
        })
        .catch(function (err) {
          setStateView(statesEl, 'error');
          showToast(err && err.message ? err.message : 'Không thể tải danh sách tài khoản.', 'error');
        });
    }

    function resetFilters() {
      if (searchInput) searchInput.value = '';
      if (roleFilter) roleFilter.value = 'all';
      if (statusFilter) statusFilter.value = 'all';
      renderUsers();
    }

    if (addBtn) addBtn.addEventListener('click', openCreateUserModal);
    if (roleSelect) roleSelect.addEventListener('change', syncUserRoleField);
    if (searchInput) searchInput.addEventListener('input', renderUsers);
    if (roleFilter) roleFilter.addEventListener('change', renderUsers);
    if (statusFilter) statusFilter.addEventListener('change', renderUsers);
    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);

    if (statesEl) {
      var retryBtn = statesEl.querySelector('.state-card--error button');
      if (retryBtn) retryBtn.addEventListener('click', loadUsers);
    }

    if (listEl) {
      listEl.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');
        var id = btn.getAttribute('data-id');
        var user = allUsers.find(function (u) { return String(u.id) === String(id); });
        if (!user) return;

        if (action === 'approve') {
          API.update('users', id, { status: 'active' }).then(function () {
            showToast('Đã duyệt tài khoản ' + user.fullName + '.', 'success');
            loadUsers();
          });
        } else if (action === 'edit') {
          openEditUserModal(user);
        } else if (action === 'disable') {
          API.softDelete('users', id, 'disabled').then(function () {
            showToast('Đã vô hiệu hóa tài khoản ' + user.fullName + ' (giữ lịch sử).', 'warning');
            loadUsers();
          });
        } else if (action === 'restore') {
          API.softDelete('users', id, 'active').then(function () {
            showToast('Đã mở lại tài khoản ' + user.fullName + '.', 'success');
            loadUsers();
          });
        }
      });
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var editId = idInput ? idInput.value : '';
        var fullName = (nameInput ? nameInput.value : '').trim();
        var email = (emailInput ? emailInput.value : '').trim().toLowerCase();
        var role = roleSelect ? roleSelect.value : 'student';
        var grade = role === 'student' && gradeSelect ? gradeSelect.value : null;
        var status = statusSelect ? statusSelect.value : 'active';
        var password = passwordInput ? passwordInput.value : '';

        function showErr(message) {
          if (formError) {
            formError.textContent = message;
            formError.classList.remove('is-hidden');
          }
        }

        if (fullName.length < 2) {
          showErr('Vui lòng nhập họ và tên tối thiểu 2 ký tự.');
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showErr('Địa chỉ email không hợp lệ.');
          return;
        }
        if (!editId && password.length < 6) {
          showErr('Vui lòng nhập mật khẩu tối thiểu 6 ký tự khi tạo tài khoản mới.');
          return;
        }
        if (editId && password && password.length < 6) {
          showErr('Mật khẩu mới phải có tối thiểu 6 ký tự.');
          return;
        }
        if (formError) formError.classList.add('is-hidden');

        var payload = {
          fullName: fullName,
          email: email,
          role: role,
          grade: grade,
          className: role === 'student' ? (grade + 'A1') : (role === 'teacher' ? 'Tổ Toán THPT' : ''),
          status: status
        };
        if (password) payload.password = password;

        var req = editId ? API.update('users', editId, payload) : API.create('users', payload);
        req
          .then(function () {
            if (editId && session && String(session.id) === String(editId)) {
              session = UI.getSession();
              UI.syncNavigation();
            }
            closeModal(modalId);
            showToast(editId ? 'Đã cập nhật tài khoản thành công.' : 'Đã thêm tài khoản mới.', 'success');
            loadUsers();
          })
          .catch(function (err) {
            showErr(err && err.message ? err.message : 'Không thể lưu tài khoản.');
          });
      });
    }

    loadUsers();
  }

  /* ------------------------------------------------------------------ */
  /* 8. admin-topics.html                                               */
  /* ------------------------------------------------------------------ */
  function initAdminTopicsPage() {
    var listEl = document.getElementById('adminTopicsList');
    var searchInput = document.getElementById('topicSearchInput');
    var gradeFilter = document.getElementById('topicGradeFilter');
    var branchFilter = document.getElementById('topicBranchFilter');
    var statusFilter = document.getElementById('topicStatusFilter');
    var resetBtn = document.getElementById('topicResetFilterBtn');
    var addBtn = document.getElementById('btnAddTopic');
    var emptyAddBtn = document.getElementById('topicEmptyAddBtn');
    var statesEl = document.getElementById('admin-topics-states');
    var resultCountEl = document.getElementById('topicResultCount');

    var kpi12 = document.getElementById('kpiGrade12');
    var kpi11 = document.getElementById('kpiGrade11');
    var kpi10 = document.getElementById('kpiGrade10');
    var kpiPending = document.getElementById('kpiPendingTopics');

    var modalId = 'topic-form-modal';
    var modalTitle = document.getElementById('topicFormModalTitle');
    var form = document.getElementById('topicForm');
    var idInput = document.getElementById('topicFormId');
    var titleInput = document.getElementById('topicFormTitle');
    var gradeSelect = document.getElementById('topicFormGrade');
    var branchSelect = document.getElementById('topicFormBranch');
    var orderInput = document.getElementById('topicFormOrder');
    var lessonsInput = document.getElementById('topicFormLessonCount');
    var statusSelect = document.getElementById('topicFormStatus');
    var descInput = document.getElementById('topicFormDesc');
    var formError = document.getElementById('topicFormError');

    var allTopics = [];

    function sortTopics(rows) {
      return rows.slice().sort(function (a, b) {
        var oa = Number(a.order) || 999;
        var ob = Number(b.order) || 999;
        if (oa !== ob) return oa - ob;
        return String(a.title || '').localeCompare(String(b.title || ''), 'vi');
      });
    }

    function openCreateTopicModal() {
      if (form) form.reset();
      var maxOrder = allTopics.reduce(function (max, t) {
        var o = Number(t.order) || 0;
        return o > max ? o : max;
      }, 0);
      if (idInput) idInput.value = '';
      if (modalTitle) modalTitle.textContent = 'Thêm chuyên đề mới';
      if (orderInput) orderInput.value = String(maxOrder + 1);
      if (lessonsInput) lessonsInput.value = '6';
      if (statusSelect) statusSelect.value = 'active';
      if (formError) formError.classList.add('is-hidden');
      openModal(modalId);
    }

    function openEditTopicModal(topic) {
      if (!topic) return;
      if (form) form.reset();
      if (idInput) idInput.value = topic.id;
      if (modalTitle) modalTitle.textContent = 'Chỉnh sửa chuyên đề';
      if (titleInput) titleInput.value = topic.title || '';
      if (gradeSelect) gradeSelect.value = String(topic.grade || '12');
      if (branchSelect) branchSelect.value = topic.branch || 'Giải tích';
      if (orderInput) orderInput.value = String(topic.order || 1);
      if (lessonsInput) lessonsInput.value = String(topic.lessonCount || 0);
      if (statusSelect) statusSelect.value = topic.status || 'active';
      if (descInput) descInput.value = topic.description || '';
      if (formError) formError.classList.add('is-hidden');
      openModal(modalId);
    }

    function updateKpis() {
      var activeOrPending = allTopics.filter(function (t) { return t.status !== 'cancelled'; });
      var g12 = activeOrPending.filter(function (t) { return String(t.grade) === '12'; }).length;
      var g11 = activeOrPending.filter(function (t) { return String(t.grade) === '11'; }).length;
      var g10 = activeOrPending.filter(function (t) { return String(t.grade) === '10'; }).length;
      var pending = allTopics.filter(function (t) { return t.status === 'pending'; }).length;
      var cancelled = allTopics.filter(function (t) { return t.status === 'cancelled'; }).length;

      if (kpi12) kpi12.textContent = String(g12);
      if (kpi11) kpi11.textContent = String(g11);
      if (kpi10) kpi10.textContent = String(g10);
      if (kpiPending) kpiPending.textContent = pending + ' / ' + cancelled;
    }

    function renderTopics() {
      if (!listEl) return;
      var keyword = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var gradeVal = gradeFilter ? gradeFilter.value : 'all';
      var branchVal = branchFilter ? branchFilter.value : 'all';
      var statusVal = statusFilter ? statusFilter.value : 'all';

      var filtered = allTopics.filter(function (topic) {
        if (gradeVal !== 'all' && String(topic.grade) !== String(gradeVal)) return false;
        if (branchVal !== 'all' && topic.branch !== branchVal) return false;
        if (statusVal !== 'all' && topic.status !== statusVal) return false;
        if (keyword) {
          var haystack = [topic.title, topic.description, topic.branch, 'Lớp ' + topic.grade].join(' ').toLowerCase();
          if (haystack.indexOf(keyword) === -1) return false;
        }
        return true;
      });

      if (resultCountEl) {
        resultCountEl.textContent = 'Hiển thị ' + filtered.length + ' / ' + allTopics.length + ' chuyên đề';
      }

      if (filtered.length === 0) {
        listEl.innerHTML = '';
        setStateView(statesEl, 'empty');
        return;
      }

      setStateView(statesEl, 'normal');
      listEl.innerHTML = filtered
        .map(function (topic, idx) {
          var isCancelled = topic.status === 'cancelled';
          var isPending = topic.status === 'pending';
          var disableUp = idx === 0;
          var disableDown = idx === filtered.length - 1;

          var actionsHtml =
            '<span class="order-controls">' +
              '<button type="button" class="btn btn-outline btn-icon" title="Chuyển lên" aria-label="Chuyển chuyên đề lên" data-action="move-up" data-id="' + escapeHtml(topic.id) + '"' + (disableUp ? ' disabled' : '') + '>↑</button>' +
              '<button type="button" class="btn btn-outline btn-icon" title="Chuyển xuống" aria-label="Chuyển chuyên đề xuống" data-action="move-down" data-id="' + escapeHtml(topic.id) + '"' + (disableDown ? ' disabled' : '') + '>↓</button>' +
            '</span>' +
            topicStatusBadge(topic.status);

          if (isPending) {
            actionsHtml +=
              ' <button type="button" class="btn btn-success btn-sm" data-action="approve" data-id="' + escapeHtml(topic.id) + '">Duyệt mở</button>';
          }
          actionsHtml +=
            ' <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="' + escapeHtml(topic.id) + '">Sửa</button>';

          if (isCancelled) {
            actionsHtml +=
              ' <button type="button" class="btn btn-secondary btn-sm" data-action="restore" data-id="' + escapeHtml(topic.id) + '">Khôi phục</button>';
          } else {
            actionsHtml +=
              ' <button type="button" class="btn btn-danger btn-sm" data-action="cancel" data-id="' + escapeHtml(topic.id) + '">Hủy</button>';
          }

          return (
            '<li class="list-row' + (isCancelled ? ' list-row--muted' : '') + '">' +
              '<span class="list-row-title">#' + escapeHtml(topic.order) + ' ' + escapeHtml(topic.title) + '</span>' +
              '<span class="list-row-meta">Lớp ' + escapeHtml(topic.grade) + ' • ' + escapeHtml(topic.branch) + ' • ' + escapeHtml(topic.lessonCount || 0) + ' bài giảng</span>' +
              '<div class="list-row-actions">' + actionsHtml + '</div>' +
            '</li>'
          );
        })
        .join('');
    }

    function swapOrder(idA, direction) {
      var sorted = sortTopics(allTopics);
      var idx = sorted.findIndex(function (t) { return String(t.id) === String(idA); });
      var targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx === -1 || targetIdx < 0 || targetIdx >= sorted.length) return;

      var current = sorted[idx];
      var neighbor = sorted[targetIdx];
      var currentOrder = Number(current.order) || (idx + 1);
      var neighborOrder = Number(neighbor.order) || (targetIdx + 1);
      if (currentOrder === neighborOrder) {
        currentOrder = idx + 1;
        neighborOrder = targetIdx + 1;
      }

      Promise.all([
        API.update('topics', current.id, { order: neighborOrder }),
        API.update('topics', neighbor.id, { order: currentOrder })
      ]).then(function () {
        showToast('Đã cập nhật thứ tự chuyên đề #' + neighborOrder + '.', 'success');
        loadTopics();
      });
    }

    function loadTopics() {
      setStateView(statesEl, 'loading');
      API.list('topics')
        .then(function (rows) {
          allTopics = sortTopics(rows || []);
          updateKpis();
          renderTopics();
        })
        .catch(function (err) {
          setStateView(statesEl, 'error');
          showToast(err && err.message ? err.message : 'Không thể tải danh mục chuyên đề.', 'error');
        });
    }

    function resetFilters() {
      if (searchInput) searchInput.value = '';
      if (gradeFilter) gradeFilter.value = 'all';
      if (branchFilter) branchFilter.value = 'all';
      if (statusFilter) statusFilter.value = 'all';
      renderTopics();
    }

    if (addBtn) addBtn.addEventListener('click', openCreateTopicModal);
    if (emptyAddBtn) emptyAddBtn.addEventListener('click', openCreateTopicModal);
    if (searchInput) searchInput.addEventListener('input', renderTopics);
    if (gradeFilter) gradeFilter.addEventListener('change', renderTopics);
    if (branchFilter) branchFilter.addEventListener('change', renderTopics);
    if (statusFilter) statusFilter.addEventListener('change', renderTopics);
    if (resetBtn) resetBtn.addEventListener('click', resetFilters);

    if (statesEl) {
      var retryBtn = statesEl.querySelector('.state-card--error button');
      if (retryBtn) retryBtn.addEventListener('click', loadTopics);
    }

    if (listEl) {
      listEl.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');
        var id = btn.getAttribute('data-id');
        var topic = allTopics.find(function (t) { return String(t.id) === String(id); });
        if (!topic) return;

        if (action === 'move-up') {
          swapOrder(id, 'up');
        } else if (action === 'move-down') {
          swapOrder(id, 'down');
        } else if (action === 'approve') {
          API.update('topics', id, { status: 'active' }).then(function () {
            showToast('Đã duyệt mở chuyên đề "' + topic.title + '".', 'success');
            loadTopics();
          });
        } else if (action === 'edit') {
          openEditTopicModal(topic);
        } else if (action === 'cancel') {
          API.softDelete('topics', id, 'cancelled').then(function () {
            showToast('Đã hủy chuyên đề "' + topic.title + '" (giữ lịch sử).', 'warning');
            loadTopics();
          });
        } else if (action === 'restore') {
          API.softDelete('topics', id, 'active').then(function () {
            showToast('Đã khôi phục chuyên đề "' + topic.title + '".', 'success');
            loadTopics();
          });
        }
      });
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var editId = idInput ? idInput.value : '';
        var title = (titleInput ? titleInput.value : '').trim();
        var grade = gradeSelect ? gradeSelect.value : '12';
        var branch = branchSelect ? branchSelect.value : 'Giải tích';
        var order = Number(orderInput ? orderInput.value : 1);
        var lessonCount = Number(lessonsInput ? lessonsInput.value : 0);
        var status = statusSelect ? statusSelect.value : 'active';
        var description = (descInput ? descInput.value : '').trim();

        function showErr(message) {
          if (formError) {
            formError.textContent = message;
            formError.classList.remove('is-hidden');
          }
        }

        if (title.length < 3) {
          showErr('Tên chuyên đề phải có tối thiểu 3 ký tự.');
          return;
        }
        if (!Number.isFinite(order) || order < 1) {
          showErr('Thứ tự hiển thị phải là số lớn hơn hoặc bằng 1.');
          return;
        }
        if (!Number.isFinite(lessonCount) || lessonCount < 0) {
          showErr('Số lượng bài giảng không được âm.');
          return;
        }
        if (formError) formError.classList.add('is-hidden');

        var session = UI.getSession();
        var payload = {
          title: title,
          grade: grade,
          branch: branch,
          order: Math.floor(order),
          lessonCount: Math.floor(lessonCount),
          status: status,
          description: description
        };
        if (!editId) {
          payload.proposedBy = session ? session.fullName : 'Quản trị viên';
        }

        var req = editId ? API.update('topics', editId, payload) : API.create('topics', payload);
        req
          .then(function () {
            closeModal(modalId);
            showToast(editId ? 'Đã cập nhật chuyên đề thành công.' : 'Đã thêm chuyên đề mới.', 'success');
            loadTopics();
          })
          .catch(function (err) {
            showErr(err && err.message ? err.message : 'Không thể lưu chuyên đề.');
          });
      });
    }

    loadTopics();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var page = UI.getCurrentPage();
    if (page === 'login.html') initLoginPage();
    else if (page === 'register.html') initRegisterPage();
    else if (page === 'forgot-password.html') initForgotPasswordPage();
    else if (page === 'profile.html') initProfilePage();
    else if (page === '403.html' || page === '404.html') initErrorPages();
    else if (page === 'admin-dashboard.html') initAdminDashboardPage();
    else if (page === 'admin-users.html') initAdminUsersPage();
    else if (page === 'admin-topics.html') initAdminTopicsPage();
  });
})();
