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
    var roleLabelEl = document.getElementById('registerRoleLabel');
    var gradeSelect = document.getElementById('registerGrade');
    var gradeHint = document.getElementById('registerRoleHint');
    var passwordInput = document.getElementById('registerPassword');
    var confirmPasswordInput = document.getElementById('registerConfirmPassword');

    var feedback = {
      error: document.getElementById('registerError'),
      success: document.getElementById('registerSuccess'),
      loading: document.getElementById('registerLoading'),
      submit: form.querySelector('button[type="submit"]')
    };

    var cfg = typeof API.getConfig === 'function' ? API.getConfig() : {};
    var allowTeacherReg = cfg.allowTeacherSelfRegister !== false;

    if (roleSelect && !allowTeacherReg) {
      var teacherOpt = roleSelect.querySelector('option[value="teacher"]');
      if (teacherOpt) {
        teacherOpt.disabled = true;
        teacherOpt.hidden = true;
      }
      if (roleSelect.value === 'teacher') {
        roleSelect.value = 'student';
      }
    }

    function syncRoleGradeVisibility() {
      var isTeacher = allowTeacherReg && roleSelect && roleSelect.value === 'teacher';
      if (roleLabelEl) {
        roleLabelEl.textContent = isTeacher ? 'Vai trò' : 'Vai trò & Khối lớp';
      }
      if (gradeSelect) {
        gradeSelect.classList.toggle('is-hidden', isTeacher);
        gradeSelect.disabled = isTeacher;
      }
      if (gradeHint) {
        if (!allowTeacherReg) {
          gradeHint.textContent = 'Quản trị viên đang tạm tắt đăng ký Giáo viên. Chỉ hỗ trợ tự đăng ký tài khoản Học sinh.';
        } else {
          gradeHint.textContent = isTeacher
            ? 'Tài khoản Giáo viên sẽ ở trạng thái Chờ duyệt cho đến khi Quản trị viên phê duyệt.'
            : 'Chọn khối lớp để hệ thống gợi ý lộ trình Toán phù hợp.';
        }
      }
    }

    if (roleSelect) {
      roleSelect.addEventListener('change', syncRoleGradeVisibility);
      syncRoleGradeVisibility();
    }

    function clearRegisterError() {
      if (feedback.error) feedback.error.classList.add('is-hidden');
    }
    [fullNameInput, emailInput, roleSelect, gradeSelect, passwordInput, confirmPasswordInput].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', clearRegisterError);
      el.addEventListener('change', clearRegisterError);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var fullName = (fullNameInput ? fullNameInput.value : '').trim();
      var email = (emailInput ? emailInput.value : '').trim().toLowerCase();
      var role = roleSelect ? roleSelect.value : 'student';
      var grade = role === 'student' && gradeSelect ? gradeSelect.value : null;
      var password = passwordInput ? passwordInput.value : '';
      var confirmPassword = confirmPasswordInput ? confirmPasswordInput.value : password;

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
      if (confirmPasswordInput && confirmPassword !== password) {
        toggleFormFeedback(feedback, 'error', 'Mật khẩu nhập lại không khớp.');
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
        patch.className = (String(grade) === String(session.grade) && session.className)
          ? session.className
          : (grade + 'A1');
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
      var desc403 = document.getElementById('error403Desc') || document.querySelector('.error-desc');
      var roleInfo = document.getElementById('error403RoleInfo');
      var switchBtn = document.getElementById('error403SwitchBtn');
      if (session) {
        if (desc403) {
          if (session.role === 'teacher') {
            desc403.textContent = 'Trang này dành riêng cho vai trò Quản trị viên (Admin).';
          } else if (session.role === 'student') {
            desc403.textContent = 'Trang này dành riêng cho vai trò Giáo viên hoặc Quản trị viên.';
          } else {
            desc403.textContent = 'Tài khoản hiện tại không đủ quyền để truy cập trang này.';
          }
        }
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
        API.list('users', { includeDeleted: true }),
        API.list('topics', { includeDeleted: true }),
        API.list('exams', { includeDeleted: true }),
        API.list('attempts')
      ])
        .then(function (results) {
          var users = results[0] || [];
          var topics = results[1] || [];
          var exams = results[2] || [];
          var attempts = results[3] || [];

          var activeTopics = topics.filter(function (t) { return t.status === 'active'; });
          var activeExams = exams.filter(function (e) { return e.status === 'published' && !e.isDeleted; });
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
          if (user.role === 'teacher') {
            metaParts.push(user.className && !/^\d+[A-Za-z]\d*$/.test(user.className) ? user.className : 'Tổ Toán THPT');
          } else if (user.className && user.role !== 'student') {
            metaParts.push(user.className);
          }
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
      API.list('users', { includeDeleted: true })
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
          var doDisable = function () {
            API.softDelete('users', id, 'disabled').then(function () {
              showToast('Đã vô hiệu hóa tài khoản ' + user.fullName + ' (giữ lịch sử).', 'warning');
              loadUsers();
            });
          };
          if (UI && typeof UI.openConfirmModal === 'function') {
            UI.openConfirmModal({
              title: 'Xác nhận vô hiệu hóa tài khoản',
              message: 'Bạn có chắc chắn muốn vô hiệu hóa tài khoản "' + user.fullName + '" (' + user.email + ')? Dữ liệu lịch sử vẫn được giữ nguyên và có thể mở lại sau.',
              confirmText: 'Vô hiệu hóa',
              onConfirm: doDisable
            });
          } else {
            doDisable();
          }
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

        var existingUser = editId
          ? allUsers.find(function (u) { return String(u.id) === String(editId); })
          : null;
        var nextClassName = '';
        if (role === 'student') {
          nextClassName = (existingUser && existingUser.role === 'student' && String(existingUser.grade) === String(grade) && existingUser.className)
            ? existingUser.className
            : (grade + 'A1');
        } else if (role === 'teacher') {
          nextClassName = (existingUser && existingUser.role === 'teacher' && existingUser.className)
            ? existingUser.className
            : 'Tổ Toán THPT';
        }
        var payload = {
          fullName: fullName,
          email: email,
          role: role,
          grade: grade,
          className: nextClassName,
          status: status,
          isDeleted: status === 'disabled'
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
    var lessonCountByTopic = {};

    function normalizeBranch(val) {
      return String(val || '').replace(/\s*[-–—&]\s*/g, ' & ').replace(/\s+/g, ' ').trim();
    }

    function sortTopics(rows) {
      return rows.slice().sort(function (a, b) {
        var ga = Number(a.grade) || 0;
        var gb = Number(b.grade) || 0;
        if (ga !== gb) return ga - gb;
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
      if (lessonsInput) lessonsInput.value = '0';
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
      if (branchSelect) {
        var normBranch = normalizeBranch(topic.branch || 'Giải tích');
        branchSelect.value = normBranch;
        if (!branchSelect.value) branchSelect.value = topic.branch || 'Giải tích';
      }
      if (orderInput) orderInput.value = String(topic.order || 1);
      var realLessons = lessonCountByTopic[String(topic.id)];
      if (lessonsInput) lessonsInput.value = String(realLessons != null ? realLessons : (topic.lessonCount || 0));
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
        if (branchVal !== 'all' && normalizeBranch(topic.branch) !== normalizeBranch(branchVal)) return false;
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

          var computedLessons = lessonCountByTopic[String(topic.id)] || 0;
          var displayLessonCount = computedLessons;
          return (
            '<li class="list-row' + (isCancelled ? ' list-row--muted' : '') + '">' +
              '<span class="list-row-title">#' + escapeHtml(topic.order) + ' ' + escapeHtml(topic.title) + '</span>' +
              '<span class="list-row-meta">Lớp ' + escapeHtml(topic.grade) + ' • ' + escapeHtml(topic.branch) + ' • ' + escapeHtml(displayLessonCount) + ' bài giảng</span>' +
              '<div class="list-row-actions">' + actionsHtml + '</div>' +
            '</li>'
          );
        })
        .join('');
    }

    function swapOrder(idA, direction) {
      var target = allTopics.find(function (t) { return String(t.id) === String(idA); });
      if (!target) return;
      var sameGrade = sortTopics(allTopics.filter(function (t) { return String(t.grade) === String(target.grade); }));
      var idx = sameGrade.findIndex(function (t) { return String(t.id) === String(idA); });
      var targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx === -1 || targetIdx < 0 || targetIdx >= sameGrade.length) {
        showToast('Chuyên đề đã nằm ở vị trí đầu/cuối của Lớp ' + target.grade + '.', 'info');
        return;
      }

      var current = sameGrade[idx];
      var neighbor = sameGrade[targetIdx];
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
        showToast('Đã cập nhật thứ tự chuyên đề Lớp ' + target.grade + ' (#' + neighborOrder + ').', 'success');
        loadTopics();
      });
    }

    function loadTopics() {
      setStateView(statesEl, 'loading');
      Promise.all([
        API.list('topics', { includeDeleted: true }),
        API.list('lessons', { includeDeleted: true })
      ])
        .then(function (results) {
          var rows = results[0] || [];
          var lessons = results[1] || [];
          lessonCountByTopic = {};
          lessons.forEach(function (l) {
            if (!l || l.topicId == null) return;
            var k = String(l.topicId);
            lessonCountByTopic[k] = (lessonCountByTopic[k] || 0) + 1;
          });
          allTopics = sortTopics(rows);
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

    var emptyResetBtn = document.getElementById('topicEmptyResetBtn');
    if (addBtn) addBtn.addEventListener('click', openCreateTopicModal);
    if (emptyAddBtn) emptyAddBtn.addEventListener('click', openCreateTopicModal);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);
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
          var doCancelTopic = function () {
            API.softDelete('topics', id, 'cancelled').then(function () {
              showToast('Đã hủy chuyên đề "' + topic.title + '" (giữ lịch sử).', 'warning');
              loadTopics();
            });
          };
          if (UI && typeof UI.openConfirmModal === 'function') {
            UI.openConfirmModal({
              title: 'Xác nhận hủy chuyên đề',
              message: 'Bạn có chắc chắn muốn hủy mềm chuyên đề "' + topic.title + '"? Bạn có thể khôi phục lại bất cứ lúc nào.',
              confirmText: 'Hủy chuyên đề',
              onConfirm: doCancelTopic
            });
          } else {
            doCancelTopic();
          }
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
          isDeleted: status === 'cancelled',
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

(function (global) {
  "use strict";

  const API = global.MathVizAPI;
  if (!API) {
    console.error("[pages-manage] Thiếu window.MathVizAPI. Hãy nạp ../js/api.js trước.");
    return;
  }

  const SYMBOL_INSERT_MAP = {
    "a/b": "(a)/(b)",
    "√": "√()",
    "xⁿ": "x²",
    "xₙ": "x₁",
    "∫": "∫ₐᵇ f(x) dx",
    "lim": "lim_{x→x₀} ",
    "∞": "∞",
    "y'": "y'",
    "ln": "ln()",
    "π": "π",
    "⊥": " ⊥ ",
    "∥": " ∥ ",
    "≤": " ≤ ",
    "≥": " ≥ ",
    "≠": " ≠ ",
    "∈": " ∈ ",
    "⇔": " ⇔ ",
  };

  const DANG_BAI_LABELS = {
    tim_cuc_tri: "Tìm cực trị",
    tiem_can: "Đường tiệm cận",
    don_dieu: "Tính đơn điệu",
    min_max: "GTLN / GTNN",
    tich_phan: "Nguyên hàm & Tích phân",
    hinh_3d: "Hình học không gian / Oxyz",
    mu_logarit: "Mũ & Logarit",
    luong_giac: "Lượng giác",
    day_so: "Dãy số / CSC / CSN",
    gioi_han: "Giới hạn",
    dao_ham: "Đạo hàm",
    xac_suat: "Xác suất",
    thong_ke: "Thống kê",
    tap_hop: "Mệnh đề & Tập hợp",
    ham_so: "Hàm số & Parabol",
    hinh_hoc: "Hình học phẳng / Vectơ",
  };

  const DIFF_LABELS = {
    nhan_biet: "Nhận biết",
    thong_hieu: "Thông hiểu",
    van_dung: "Vận dụng",
    van_dung_cao: "Vận dụng cao",
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type) {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast" + (type ? " toast--" + type : "");
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3200);
  }

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("is-open");
    const firstInput = modal.querySelector("input:not([type='hidden']), select, textarea");
    if (firstInput) firstInput.focus();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("is-open");
  }

  function bindModalCloseEvents(modal) {
    if (!modal) return;
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
    modal.querySelectorAll("[data-modal-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(modal));
    });
  }

  function clearFieldError(input) {
    if (!input) return;
    input.classList.remove("is-invalid");
    const next = input.parentNode.querySelector(".form-error");
    if (next) next.remove();
  }

  function setFieldError(input, msg) {
    if (!input) return;
    clearFieldError(input);
    input.classList.add("is-invalid");
    const span = document.createElement("span");
    span.className = "form-error";
    span.textContent = msg;
    input.parentNode.appendChild(span);
  }

  function clearFormErrors(form) {
    if (!form) return;
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    form.querySelectorAll(".form-error").forEach((el) => el.remove());
  }

  function initSidebar() {
    const toggle = document.querySelector(".menu-toggle-btn");
    const sidebar = document.querySelector(".sidebar");
    const overlay = document.querySelector(".sidebar-overlay");
    if (!toggle || !sidebar || !overlay) return;

    function close() {
      sidebar.classList.remove("is-open");
      overlay.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", () => {
      const open = sidebar.classList.toggle("is-open");
      overlay.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    overlay.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        close();
        document.querySelectorAll(".modal-backdrop.is-open").forEach(closeModal);
      }
    });
  }

  function renderMathPreview(text) {
    let html = escapeHtml(text || "");
    html = html.replace(/\^([0-9a-zA-Z+\-−]+)/g, "<sup>$1</sup>");
    html = html.replace(/_\{([^}]+)\}/g, "<sub>$1</sub>");
    html = html.replace(/_([0-9a-zA-Z]+)/g, "<sub>$1</sub>");
    html = html.replace(/\n/g, "<br>");
    return html || "<em>Chưa có nội dung để xem trước.</em>";
  }

  function initMathToolbar(toolbarEl, textareaEl, previewEl) {
    if (!toolbarEl || !textareaEl) return;
    const updatePreview = () => {
      if (previewEl) {
        previewEl.innerHTML = "<strong>Xem trước:</strong> " + renderMathPreview(textareaEl.value);
      }
    };
    toolbarEl.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const label = btn.textContent.trim();
        const insertText = SYMBOL_INSERT_MAP[label] || label;
        const start = textareaEl.selectionStart || 0;
        const end = textareaEl.selectionEnd || 0;
        const val = textareaEl.value;
        textareaEl.value = val.slice(0, start) + insertText + val.slice(end);
        const nextPos = start + insertText.length;
        textareaEl.focus();
        if (typeof textareaEl.setSelectionRange === "function") {
          textareaEl.setSelectionRange(nextPos, nextPos);
        }
        updatePreview();
        clearFieldError(textareaEl);
      });
    });
    textareaEl.addEventListener("input", updatePreview);
    updatePreview();
  }

  function getVizCatalog(lessons) {
    if (global.MathVizLab) {
      if (typeof global.MathVizLab.getCatalog === "function") {
        const list = global.MathVizLab.getCatalog();
        if (Array.isArray(list) && list.length) return list;
      }
      if (typeof global.MathVizLab.listTools === "function") {
        const list = global.MathVizLab.listTools();
        if (Array.isArray(list) && list.length) return list;
      }
      if (Array.isArray(global.MathVizLab.CATALOG) && global.MathVizLab.CATALOG.length) {
        return global.MathVizLab.CATALOG;
      }
    }
    const seen = new Set();
    const catalog = [];
    (lessons || []).forEach((l) => {
      if (l.vizType && !seen.has(l.vizType)) {
        seen.add(l.vizType);
        catalog.push({
          type: l.vizType,
          title: l.vizTitle || l.vizType,
          category: l.vizCategory || "Tổng hợp",
        });
      }
    });
    return catalog;
  }

  function setSectionState(statesSection, contentEls, mode) {
    if (!statesSection) return;
    const isReady = mode === "ready";
    contentEls.forEach((el) => {
      if (el) el.classList.toggle("is-hidden", !isReady);
    });
    statesSection.classList.toggle("is-hidden", isReady);
    statesSection.classList.toggle("state-grid--single", !isReady);
    const loading = statesSection.querySelector(".state-card--loading");
    const empty = statesSection.querySelector(".state-card--empty");
    const error = statesSection.querySelector(".state-card--error");
    if (loading) loading.classList.toggle("is-hidden", mode !== "loading");
    if (empty) empty.classList.toggle("is-hidden", mode !== "empty");
    if (error) error.classList.toggle("is-hidden", mode !== "error");
  }

  function statusBadgeClass(status) {
    if (status === "published" || status === "active" || status === "graded") return "badge-success";
    if (status === "draft" || status === "pending") return "badge-primary";
    if (status === "pending_review") return "badge-warning";
    if (status === "closed" || status === "archived") return "badge-warning";
    if (status === "cancelled" || status === "disabled") return "badge-danger";
    return "badge-secondary";
  }

  function statusLabel(status) {
    const map = {
      published: "Xuất bản",
      draft: "Bản nháp",
      closed: "Đã đóng",
      active: "Đang dùng",
      archived: "Đã lưu trữ",
      cancelled: "Đã hủy",
      pending: "Chờ duyệt",
      pending_review: "Chờ chấm",
      graded: "Đã chấm",
      disabled: "Vô hiệu hóa",
    };
    return map[status] || status;
  }

  async function initLessonEditor() {
    const listContainer = document.getElementById("lesson-list-rows");
    const statesSection = document.getElementById("lesson-system-states");
    const listPanel = document.querySelector(".list-panel");
    const modal = document.getElementById("lesson-editor-modal");
    const form = document.getElementById("lesson-editor-form");
    const topicModal = document.getElementById("topic-propose-modal");
    const topicForm = document.getElementById("topic-propose-form");
    if (!listContainer || !form) return;

    bindModalCloseEvents(modal);
    bindModalCloseEvents(topicModal);

    const kpiPublished = document.getElementById("kpi-lesson-published");
    const kpiDraft = document.getElementById("kpi-lesson-draft");
    const kpiClosed = document.getElementById("kpi-lesson-closed");

    const filterSearch = document.getElementById("lesson-filter-search");
    const filterGrade = document.getElementById("lesson-filter-grade");
    const filterStatus = document.getElementById("lesson-filter-status");

    const lessonIdInput = document.getElementById("lesson-id");
    const titleInput = document.getElementById("lesson-title");
    const topicSelect = document.getElementById("lesson-topic");
    const vizSelect = document.getElementById("lesson-viz-type");
    const contentInput = document.getElementById("lesson-content");
    const tipsInput = document.getElementById("lesson-tips");
    const trapsInput = document.getElementById("lesson-traps");
    const previewEl = document.getElementById("lesson-math-preview");
    const modalTitle = document.getElementById("lesson-form-heading");
    const saveDraftBtn = document.getElementById("lesson-save-draft-btn");

    initMathToolbar(modal.querySelector(".toolbar"), contentInput, previewEl);

    let allLessons = [];
    let allTopics = [];
    let vizCatalog = [];

    function populateDropdowns() {
      if (topicSelect) {
        topicSelect.innerHTML = allTopics
          .filter((t) => !t.isDeleted)
          .map(
            (t) =>
              `<option value="${escapeHtml(t.id)}">Lớp ${escapeHtml(t.grade)} — ${escapeHtml(t.title)}${t.status === "pending" ? " (Chờ duyệt)" : ""}</option>`,
          )
          .join("");
      }
      if (vizSelect) {
        vizSelect.innerHTML = vizCatalog
          .map(
            (v) =>
              `<option value="${escapeHtml(v.type)}">${escapeHtml(v.title)} (${escapeHtml(v.category || "Trực quan")})</option>`,
          )
          .join("");
      }
    }

    function updateKPIs() {
      const pub = allLessons.filter((l) => l.status === "published" && !l.isDeleted).length;
      const draft = allLessons.filter((l) => l.status === "draft" && !l.isDeleted).length;
      const closed = allLessons.filter((l) => l.status === "closed" || l.isDeleted).length;
      if (kpiPublished) kpiPublished.textContent = String(pub);
      if (kpiDraft) kpiDraft.textContent = String(draft);
      if (kpiClosed) kpiClosed.textContent = String(closed);
    }

    function renderList() {
      const kw = (filterSearch ? filterSearch.value : "").trim().toLowerCase();
      const grade = filterGrade ? filterGrade.value : "all";
      const status = filterStatus ? filterStatus.value : "all";

      const filtered = allLessons.filter((l) => {
        if (grade !== "all" && String(l.grade) !== String(grade)) return false;
        if (status !== "all" && l.status !== status) return false;
        if (kw) {
          const hay = `${l.title} ${l.vizTitle || ""} ${l.vizCategory || ""} ${l.id}`.toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        listContainer.innerHTML = "";
        setSectionState(statesSection, [listContainer], "empty");
        return;
      }
      setSectionState(statesSection, [listContainer], "ready");

      listContainer.innerHTML = filtered
        .slice(0, 30)
        .map((l) => {
          const isClosed = l.status === "closed" || l.isDeleted;
          const topic = allTopics.find((t) => t.id === l.topicId);
          return `
            <article class="list-row">
              <div>
                <div class="list-row-title">${escapeHtml(l.title)}</div>
                <div class="list-row-meta">
                  Lớp ${escapeHtml(l.grade || 12)} • ${escapeHtml(topic ? topic.title : l.topicId)}
                  <br>
                  <span class="viz-chip">🧪 ${escapeHtml(l.vizTitle || l.vizType || "Chưa gắn công cụ")}</span>
                </div>
              </div>
              <div class="list-row-actions btn-group-wrap">
                <span class="badge ${statusBadgeClass(l.status)}">${statusLabel(l.status)}</span>
                <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${escapeHtml(l.id)}">Sửa</button>
                <button type="button" class="btn ${isClosed ? "btn-outline" : "btn-danger"} btn-sm" data-action="toggle-status" data-id="${escapeHtml(l.id)}">
                  ${isClosed ? "Mở lại" : "Đóng bài"}
                </button>
              </div>
            </article>`;
        })
        .join("");

      if (filtered.length > 30) {
        const note = document.createElement("p");
        note.className = "text-muted text-note";
        note.textContent = `Đang hiển thị 30 / ${filtered.length} bài giảng. Hãy dùng bộ lọc để tìm nhanh hơn.`;
        listContainer.appendChild(note);
      }
    }

    async function loadData() {
      setSectionState(statesSection, [listContainer], "loading");
      try {
        const [lessons, topics] = await Promise.all([
          API.getAll("lessons", { includeDeleted: true }),
          API.getAll("topics", { includeDeleted: true }),
        ]);
        allLessons = lessons;
        allTopics = topics;
        vizCatalog = getVizCatalog(lessons);
        populateDropdowns();
        updateKPIs();
        renderList();
      } catch (err) {
        console.error("[lesson-editor]", err);
        setSectionState(statesSection, [listContainer], "error");
      }
    }

    function openCreateModal() {
      clearFormErrors(form);
      form.reset();
      if (lessonIdInput) lessonIdInput.value = "";
      if (modalTitle) modalTitle.textContent = "Tạo bài giảng mới";
      populateDropdowns();
      if (contentInput) {
        contentInput.value = "";
        contentInput.dispatchEvent(new Event("input"));
      }
      openModal(modal);
    }

    function openEditModal(id) {
      const lesson = allLessons.find((l) => l.id === id);
      if (!lesson) return;
      clearFormErrors(form);
      if (lessonIdInput) lessonIdInput.value = lesson.id;
      if (modalTitle) modalTitle.textContent = "Chỉnh sửa bài giảng";
      populateDropdowns();
      if (titleInput) titleInput.value = lesson.title || "";
      if (topicSelect) topicSelect.value = lesson.topicId || "";
      if (vizSelect && lesson.vizType) vizSelect.value = lesson.vizType;
      if (contentInput) {
        contentInput.value = lesson.content || "";
        contentInput.dispatchEvent(new Event("input"));
      }
      if (tipsInput) tipsInput.value = lesson.tips || "";
      if (trapsInput) trapsInput.value = lesson.traps || "";
      openModal(modal);
    }

    async function saveLesson(targetStatus) {
      clearFormErrors(form);
      let valid = true;
      const title = (titleInput ? titleInput.value : "").trim();
      const content = (contentInput ? contentInput.value : "").trim();
      if (title.length < 5) {
        setFieldError(titleInput, "Tiêu đề bài giảng phải có ít nhất 5 ký tự.");
        valid = false;
      }
      if (content.length < 10) {
        setFieldError(contentInput, "Nội dung lý thuyết phải có ít nhất 10 ký tự.");
        valid = false;
      }
      if (!valid) return;

      const topicId = topicSelect ? topicSelect.value : "t-12-01";
      const topic = allTopics.find((t) => t.id === topicId);
      const vizType = vizSelect ? vizSelect.value : "";
      const vizInfo = vizCatalog.find((v) => v.type === vizType);

      const payload = {
        title,
        topicId,
        grade: topic ? topic.grade : 12,
        branch: topic ? topic.branch : "Giải tích",
        content,
        tips: (tipsInput ? tipsInput.value : "").trim(),
        traps: (trapsInput ? trapsInput.value : "").trim(),
        hasGraph: true,
        vizType,
        vizTitle: vizInfo ? vizInfo.title : vizType,
        vizCategory: vizInfo ? vizInfo.category : "Tổng hợp",
        status: targetStatus,
        isDeleted: targetStatus === "closed",
      };

      try {
        const id = lessonIdInput ? lessonIdInput.value : "";
        if (id) {
          await API.update("lessons", id, payload);
          showToast(targetStatus === "draft" ? "Đã lưu bản nháp bài giảng." : "Đã cập nhật & xuất bản bài giảng!", "success");
        } else {
          await API.create("lessons", { ...payload, authorId: "u-02" });
          showToast(targetStatus === "draft" ? "Đã tạo bản nháp bài giảng mới." : "Đã xuất bản bài giảng mới!", "success");
        }
        closeModal(modal);
        await loadData();
      } catch (err) {
        console.error(err);
        showToast("Không thể lưu bài giảng: " + err.message, "error");
      }
    }

    document.querySelectorAll("[data-open-lesson-modal]").forEach((btn) => {
      btn.addEventListener("click", openCreateModal);
    });
    document.querySelectorAll("[data-open-topic-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!topicModal || !topicForm) return;
        clearFormErrors(topicForm);
        topicForm.reset();
        openModal(topicModal);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      saveLesson("published");
    });
    if (saveDraftBtn) {
      saveDraftBtn.addEventListener("click", () => saveLesson("draft"));
    }

    if (topicForm) {
      topicForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearFormErrors(topicForm);
        const tTitle = document.getElementById("propose-topic-title");
        const tGrade = document.getElementById("propose-topic-grade");
        const tBranch = document.getElementById("propose-topic-branch");
        const tDesc = document.getElementById("propose-topic-desc");
        if (!tTitle || tTitle.value.trim().length < 4) {
          setFieldError(tTitle, "Vui lòng nhập tên chuyên đề (tối thiểu 4 ký tự).");
          return;
        }
        try {
          await API.create("topics", {
            title: tTitle.value.trim(),
            grade: Number(tGrade ? tGrade.value : 12),
            branch: tBranch ? tBranch.value : "Giải tích",
            description: tDesc ? tDesc.value.trim() : "",
            order: allTopics.length + 1,
            createdBy: "u-02",
            status: "pending",
          });
          closeModal(topicModal);
          showToast("Đã gửi đề xuất chuyên đề mới cho Quản trị viên duyệt!", "success");
          await loadData();
        } catch (err) {
          console.error(err);
          showToast("Không thể gửi đề xuất: " + err.message, "error");
        }
      });
    }

    listContainer.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const action = btn.getAttribute("data-action");
      if (action === "edit") {
        openEditModal(id);
      } else if (action === "toggle-status") {
        const lesson = allLessons.find((l) => l.id === id);
        if (!lesson) return;
        const isClosed = lesson.status === "closed" || lesson.isDeleted;
        const applyLessonToggle = async () => {
          try {
            if (isClosed) {
              const restoreStatus = lesson.previousStatus === "draft" ? "draft" : "published";
              await API.update("lessons", id, { status: restoreStatus, isDeleted: false, deletedAt: null });
              showToast(
                restoreStatus === "draft" ? "Đã mở lại bài giảng (khôi phục về Bản nháp)." : "Đã mở lại bài giảng.",
                "success"
              );
            } else {
              await API.update("lessons", id, {
                previousStatus: lesson.status || "published",
                status: "closed",
                isDeleted: true,
                deletedAt: new Date().toISOString(),
              });
              showToast("Đã đóng bài giảng (lưu trữ an toàn).", "warning");
            }
            await loadData();
          } catch (err) {
            console.error(err);
            showToast("Lỗi cập nhật trạng thái: " + err.message, "error");
          }
        };
        if (!isClosed && global.MathVizUI && typeof global.MathVizUI.openConfirmModal === "function") {
          global.MathVizUI.openConfirmModal({
            title: "Xác nhận đóng bài giảng",
            message: `Bạn có chắc chắn muốn đóng bài giảng "${lesson.title}"? Dữ liệu sẽ được lưu trữ an toàn và có thể mở lại sau.`,
            confirmText: "Đóng bài giảng",
            onConfirm: applyLessonToggle,
          });
        } else {
          await applyLessonToggle();
        }
      }
    });

    if (filterSearch) filterSearch.addEventListener("input", renderList);
    if (filterGrade) filterGrade.addEventListener("change", renderList);
    if (filterStatus) filterStatus.addEventListener("change", renderList);

    const lessonResetBtn = document.getElementById("lesson-empty-reset-btn");
    if (lessonResetBtn) {
      lessonResetBtn.addEventListener("click", () => {
        if (filterSearch) filterSearch.value = "";
        if (filterGrade) filterGrade.value = "all";
        if (filterStatus) filterStatus.value = "all";
        renderList();
      });
    }

    const retryBtn = statesSection ? statesSection.querySelector(".state-card--error button") : null;
    if (retryBtn) retryBtn.addEventListener("click", loadData);

    await loadData();
  }

  async function initQuestionBank() {
    const listContainer = document.getElementById("qb-list-rows");
    const statesSection = document.getElementById("qb-system-states");
    const listPanel = document.querySelector(".list-panel");
    const modal = document.getElementById("question-form-modal");
    const form = document.getElementById("question-form");
    if (!listContainer || !form) return;

    bindModalCloseEvents(modal);

    const kpiActive = document.getElementById("kpi-q-active");
    const kpiArchived = document.getElementById("kpi-q-archived");
    const kpiExplained = document.getElementById("kpi-q-explained");

    const filterSearch = document.getElementById("qb-filter-search");
    const filterGrade = document.getElementById("qb-filter-grade");
    const filterDang = document.getElementById("qb-filter-dang");
    const filterDiff = document.getElementById("qb-filter-diff");
    const filterStatus = document.getElementById("qb-filter-status");
    const countBadge = document.getElementById("qb-count-badge");
    const paginationEl = document.getElementById("qb-pagination");

    let qbPage = 1;
    const QB_PAGE_SIZE = 30;

    const qId = document.getElementById("q-id");
    const qTopic = document.getElementById("q-topic");
    const qDang = document.getElementById("q-dang");
    const qDiff = document.getElementById("q-difficulty");
    const qContent = document.getElementById("q-content");
    const qOptA = document.getElementById("q-opt-a");
    const qOptB = document.getElementById("q-opt-b");
    const qOptC = document.getElementById("q-opt-c");
    const qOptD = document.getElementById("q-opt-d");
    const qAnswer = document.getElementById("q-answer");
    const qTip = document.getElementById("q-tip");
    const qTrap = document.getElementById("q-trap");
    const qExplanation = document.getElementById("q-explanation");
    const previewEl = document.getElementById("q-math-preview");
    const modalTitle = document.getElementById("q-form-heading");

    initMathToolbar(modal.querySelector(".toolbar"), qContent, previewEl);

    let allQuestions = [];
    let allTopics = [];

    function populateTopics() {
      if (!qTopic) return;
      qTopic.innerHTML = allTopics
        .filter((t) => !t.isDeleted && t.status === "active")
        .map((t) => `<option value="${escapeHtml(t.id)}">Lớp ${escapeHtml(t.grade)} — ${escapeHtml(t.title)}</option>`)
        .join("");
    }

    function updateKPIs() {
      const active = allQuestions.filter((q) => q.status !== "archived" && !q.isDeleted).length;
      const archived = allQuestions.filter((q) => q.status === "archived" || q.isDeleted).length;
      const explained = allQuestions.filter((q) => q.explanation && q.explanation.trim().length > 0).length;
      const pct = allQuestions.length ? Math.round((explained / allQuestions.length) * 100) : 0;
      if (kpiActive) kpiActive.textContent = String(active);
      if (kpiArchived) kpiArchived.textContent = String(archived);
      if (kpiExplained) kpiExplained.textContent = pct + "%";
    }

    function renderList() {
      const kw = (filterSearch ? filterSearch.value : "").trim().toLowerCase();
      const grade = filterGrade ? filterGrade.value : "all";
      const dang = filterDang ? filterDang.value : "all";
      const diff = filterDiff ? filterDiff.value : "all";
      const status = filterStatus ? filterStatus.value : "all";

      const filtered = allQuestions.filter((q) => {
        const isArchived = q.status === "archived" || q.isDeleted === true;
        if (grade !== "all" && String(q.grade || "") !== String(grade)) return false;
        if (dang !== "all" && q.dangBai !== dang) return false;
        if (diff !== "all" && q.difficulty !== diff) return false;
        if (status === "archived" && !isArchived) return false;
        if (status === "active" && isArchived) return false;
        if (kw) {
          const hay = `${q.content} ${q.tip || ""} ${q.trap || ""} ${q.dangBai} ${q.lessonId || ""}`.toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });

      if (countBadge) countBadge.textContent = `${filtered.length} câu hỏi`;

      if (filtered.length === 0) {
        listContainer.innerHTML = "";
        if (paginationEl) paginationEl.classList.add("is-hidden");
        setSectionState(statesSection, [listContainer], "empty");
        return;
      }
      setSectionState(statesSection, [listContainer], "ready");

      const totalPages = Math.max(1, Math.ceil(filtered.length / QB_PAGE_SIZE));
      if (qbPage > totalPages) qbPage = totalPages;
      const startIdx = (qbPage - 1) * QB_PAGE_SIZE;
      const slice = filtered.slice(startIdx, startIdx + QB_PAGE_SIZE);

      listContainer.innerHTML = slice
        .map((q) => {
          const isArchived = q.status === "archived" || q.isDeleted;
          const lessonTag = q.lessonId ? ` • ${String(q.lessonId).toUpperCase()}` : "";
          return `
            <article class="list-row">
              <div>
                <div class="list-row-title">${escapeHtml(q.content)}</div>
                <div class="list-row-meta">
                  Lớp ${escapeHtml(q.grade || 12)}${escapeHtml(lessonTag)} •
                  Dạng: ${escapeHtml(DANG_BAI_LABELS[q.dangBai] || q.dangBai)} •
                  Độ khó: ${escapeHtml(DIFF_LABELS[q.difficulty] || q.difficulty)} •
                  Đáp án đúng: <strong>${escapeHtml(q.correctAnswer || q.answer || "A")}</strong>
                  ${q.trap ? " • Có cảnh báo bẫy" : ""}
                </div>
              </div>
              <div class="list-row-actions btn-group-wrap">
                <span class="badge ${statusBadgeClass(q.status)}">${statusLabel(q.status)}</span>
                <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${escapeHtml(q.id)}">Sửa</button>
                <button type="button" class="btn ${isArchived ? "btn-outline" : "btn-danger"} btn-sm" data-action="toggle-archive" data-id="${escapeHtml(q.id)}">
                  ${isArchived ? "Khôi phục" : "Lưu trữ"}
                </button>
              </div>
            </article>`;
        })
        .join("");

      if (paginationEl) {
        if (totalPages <= 1) {
          paginationEl.classList.add("is-hidden");
        } else {
          paginationEl.classList.remove("is-hidden");
          const endIdx = Math.min(filtered.length, startIdx + QB_PAGE_SIZE);
          paginationEl.innerHTML = `
            <span class="text-note text-muted">Hiển thị ${startIdx + 1}–${endIdx} / ${filtered.length} câu hỏi (Trang ${qbPage}/${totalPages})</span>
            <div class="flex gap-2">
              <button type="button" class="btn btn-outline btn-sm" data-qb-page="${qbPage - 1}" ${qbPage <= 1 ? "disabled" : ""}>← Trang trước</button>
              <button type="button" class="btn btn-outline btn-sm" data-qb-page="${qbPage + 1}" ${qbPage >= totalPages ? "disabled" : ""}>Trang sau →</button>
            </div>
          `;
        }
      }
    }

    async function loadData() {
      setSectionState(statesSection, [listContainer], "loading");
      try {
        const [questions, topics] = await Promise.all([
          API.getAll("questions", { includeDeleted: true }),
          API.getAll("topics", { includeDeleted: true }),
        ]);
        allQuestions = questions;
        allTopics = topics;
        populateTopics();
        updateKPIs();
        renderList();
      } catch (err) {
        console.error("[question-bank]", err);
        setSectionState(statesSection, [listContainer], "error");
      }
    }

    function openCreateModal() {
      clearFormErrors(form);
      form.reset();
      if (qId) qId.value = "";
      if (modalTitle) modalTitle.textContent = "Thêm câu hỏi mới";
      populateTopics();
      if (qContent) {
        qContent.value = "";
        qContent.dispatchEvent(new Event("input"));
      }
      openModal(modal);
    }

    function openEditModal(id) {
      const q = allQuestions.find((item) => item.id === id);
      if (!q) return;
      clearFormErrors(form);
      if (qId) qId.value = q.id;
      if (modalTitle) modalTitle.textContent = "Chỉnh sửa câu hỏi";
      populateTopics();
      if (qTopic && q.topicId) qTopic.value = q.topicId;
      if (qDang) qDang.value = q.dangBai || "tim_cuc_tri";
      if (qDiff) qDiff.value = q.difficulty || "thong_hieu";
      if (qContent) {
        qContent.value = q.content || "";
        qContent.dispatchEvent(new Event("input"));
      }
      const opts = Array.isArray(q.options) ? q.options : ["", "", "", ""];
      if (qOptA) qOptA.value = opts[0] || "";
      if (qOptB) qOptB.value = opts[1] || "";
      if (qOptC) qOptC.value = opts[2] || "";
      if (qOptD) qOptD.value = opts[3] || "";
      if (qAnswer) qAnswer.value = q.correctAnswer || q.answer || "A";
      if (qTip) qTip.value = q.tip || "";
      if (qTrap) qTrap.value = q.trap || "";
      if (qExplanation) qExplanation.value = q.explanation || "";
      openModal(modal);
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormErrors(form);
      let valid = true;
      const content = (qContent ? qContent.value : "").trim();
      const opts = [qOptA, qOptB, qOptC, qOptD].map((el) => (el ? el.value.trim() : ""));
      if (content.length < 8) {
        setFieldError(qContent, "Nội dung câu hỏi tối thiểu 8 ký tự.");
        valid = false;
      }
      [qOptA, qOptB, qOptC, qOptD].forEach((el, idx) => {
        if (!opts[idx]) {
          setFieldError(el, "Vui lòng nhập đáp án " + ["A", "B", "C", "D"][idx] + ".");
          valid = false;
        }
      });
      if (!valid) return;

      const topicId = qTopic ? qTopic.value : "t-12-01";
      const topic = allTopics.find((t) => t.id === topicId);
      const id = qId ? qId.value : "";
      const existingQ = id ? allQuestions.find((item) => item.id === id) : null;
      const payload = {
        topicId,
        grade: topic ? topic.grade : 12,
        dangBai: qDang ? qDang.value : "tim_cuc_tri",
        difficulty: qDiff ? qDiff.value : "thong_hieu",
        content,
        options: opts,
        correctAnswer: qAnswer ? qAnswer.value : "A",
        answer: qAnswer ? qAnswer.value : "A",
        tip: (qTip ? qTip.value : "").trim(),
        trap: (qTrap ? qTrap.value : "").trim(),
        explanation: (qExplanation ? qExplanation.value : "").trim(),
        status: existingQ ? (existingQ.status || "active") : "active",
        isDeleted: existingQ ? Boolean(existingQ.isDeleted) : false,
      };

      try {
        if (id) {
          await API.update("questions", id, payload);
          showToast("Đã cập nhật câu hỏi thành công!", "success");
        } else {
          await API.create("questions", { ...payload, authorId: "u-02" });
          showToast("Đã thêm câu hỏi mới vào ngân hàng!", "success");
        }
        closeModal(modal);
        await loadData();
      } catch (err) {
        console.error(err);
        showToast("Lỗi lưu câu hỏi: " + err.message, "error");
      }
    });

    document.querySelectorAll("[data-open-question-modal]").forEach((btn) => {
      btn.addEventListener("click", openCreateModal);
    });

    listContainer.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const action = btn.getAttribute("data-action");
      if (action === "edit") {
        openEditModal(id);
      } else if (action === "toggle-archive") {
        const q = allQuestions.find((item) => item.id === id);
        if (!q) return;
        const isArchived = q.status === "archived" || q.isDeleted;
        const applyArchiveToggle = async () => {
          try {
            await API.softDelete("questions", id, isArchived ? "active" : "archived");
            showToast(isArchived ? "Đã khôi phục câu hỏi." : "Đã lưu trữ câu hỏi an toàn.", isArchived ? "success" : "warning");
            await loadData();
          } catch (err) {
            console.error(err);
            showToast("Lỗi cập nhật trạng thái: " + err.message, "error");
          }
        };
        if (!isArchived && global.MathVizUI && typeof global.MathVizUI.openConfirmModal === "function") {
          global.MathVizUI.openConfirmModal({
            title: "Xác nhận lưu trữ câu hỏi",
            message: "Bạn có chắc chắn muốn chuyển câu hỏi này vào kho lưu trữ? Câu hỏi sẽ không bị xóa cứng và có thể khôi phục sau.",
            confirmText: "Lưu trữ câu hỏi",
            onConfirm: applyArchiveToggle,
          });
        } else {
          await applyArchiveToggle();
        }
      }
    });

    const resetQbAndRender = () => {
      qbPage = 1;
      renderList();
    };
    if (filterSearch) filterSearch.addEventListener("input", resetQbAndRender);
    if (filterGrade) filterGrade.addEventListener("change", resetQbAndRender);
    if (filterDang) filterDang.addEventListener("change", resetQbAndRender);
    if (filterDiff) filterDiff.addEventListener("change", resetQbAndRender);
    if (filterStatus) filterStatus.addEventListener("change", resetQbAndRender);
    if (paginationEl) {
      paginationEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-qb-page]");
        if (!btn || btn.disabled) return;
        qbPage = Math.max(1, Number(btn.getAttribute("data-qb-page")) || 1);
        renderList();
      });
    }

    const clearFilterBtn = statesSection ? statesSection.querySelector(".state-card--empty button") : null;
    if (clearFilterBtn) {
      clearFilterBtn.addEventListener("click", () => {
        if (filterSearch) filterSearch.value = "";
        if (filterGrade) filterGrade.value = "all";
        if (filterDang) filterDang.value = "all";
        if (filterDiff) filterDiff.value = "all";
        if (filterStatus) filterStatus.value = "all";
        qbPage = 1;
        renderList();
      });
    }

    const retryBtn = statesSection ? statesSection.querySelector(".state-card--error button") : null;
    if (retryBtn) retryBtn.addEventListener("click", loadData);

    await loadData();
  }

  async function initExamManager() {
    const examListEl = document.getElementById("exam-list-rows");
    const attemptListEl = document.getElementById("attempt-list-rows");
    const statesSection = document.getElementById("exam-system-states");
    const listPanels = Array.from(document.querySelectorAll(".list-panel"));
    const examModal = document.getElementById("exam-create-modal");
    const examForm = document.getElementById("exam-create-form");
    const gradeModal = document.getElementById("attempt-grade-modal");
    const gradeForm = document.getElementById("attempt-grade-form");
    if (!examListEl || !examForm) return;

    bindModalCloseEvents(examModal);
    bindModalCloseEvents(gradeModal);

    const kpiOpen = document.getElementById("kpi-exam-open");
    const kpiAttempts = document.getElementById("kpi-exam-attempts");
    const kpiPending = document.getElementById("kpi-exam-pending");

    const examIdInput = document.getElementById("exam-id");
    const examTitleInput = document.getElementById("exam-title");
    const examTopicSelect = document.getElementById("exam-topic");
    const examDurationInput = document.getElementById("exam-duration");
    const examStatusSelect = document.getElementById("exam-status");
    const examModalHeading = document.getElementById("exam-form-heading");

    const attemptIdInput = document.getElementById("grade-attempt-id");
    const attemptSummaryEl = document.getElementById("grade-attempt-summary");
    const attemptMasteryBox = document.getElementById("grade-mastery-box");
    const attemptAnswersEl = document.getElementById("grade-attempt-answers");
    const attemptScoreInput = document.getElementById("grade-score");
    const attemptFeedbackInput = document.getElementById("grade-feedback");

    const examFilterSearch = document.getElementById("exam-filter-search");
    const examFilterGrade = document.getElementById("exam-filter-grade");
    const examFilterStatus = document.getElementById("exam-filter-status");
    const examCountBadge = document.getElementById("exam-count-badge");
    const examPaginationEl = document.getElementById("exam-pagination");
    const attemptMasteryFilter = document.getElementById("attempt-mastery-filter");

    let allExams = [];
    let allAttempts = [];
    let allTopics = [];
    let allUsers = [];
    let allPdfExams = [];
    let allQuestions = [];
    let examPage = 1;
    const EXAM_PAGE_SIZE = 15;

    function evalAttemptMastery(att) {
      if (global.MathVizUI && typeof global.MathVizUI.evaluateMastery === "function") {
        return global.MathVizUI.evaluateMastery(att);
      }
      const sc = Number(att.score || 0);
      return {
        level: sc >= 8 ? "thanh_thao" : sc >= 6.5 ? "hieu_kha" : sc >= 5 ? "nam_co_ban" : "chua_hieu",
        label: sc >= 8 ? "Hiểu sâu / Thành thạo" : sc >= 6.5 ? "Hiểu khá" : sc >= 5 ? "Mới nắm cơ bản" : "Chưa hiểu bài",
        shortLabel: sc >= 8 ? "Thành thạo" : sc >= 6.5 ? "Hiểu khá" : sc >= 5 ? "Nắm cơ bản" : "Chưa hiểu bài",
        badgeClass: sc >= 8 ? "badge-success" : sc >= 6.5 ? "badge-primary" : sc >= 5 ? "badge-warning" : "badge-danger",
        advice: "",
        difficultyStats: att.difficultyStats || null,
        nbPct: 0,
        thPct: 0,
        vdPct: 0,
      };
    }

    function fmtDuration(sec) {
      const s = Number(sec);
      if (!Number.isFinite(s) || s <= 0) return "";
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${m}p ${String(r).padStart(2, "0")}s`;
    }

    function updateKPIs() {
      const openCount = allExams.filter((e) => e.status === "published" && !e.isDeleted).length;
      const pendingCount = allAttempts.filter((a) => a.status === "pending_review").length;
      if (kpiOpen) kpiOpen.textContent = String(openCount);
      if (kpiAttempts) kpiAttempts.textContent = String(allAttempts.length);
      if (kpiPending) kpiPending.textContent = String(pendingCount);
    }

    function populateTopics() {
      if (!examTopicSelect) return;
      examTopicSelect.innerHTML =
        allTopics
          .filter((t) => !t.isDeleted && t.status === "active")
          .map((t) => `<option value="${escapeHtml(t.id)}">Lớp ${escapeHtml(t.grade)} — ${escapeHtml(t.title)}</option>`)
          .join("") + `<option value="0">Tổng hợp toàn chương trình</option>`;
    }

    function renderLists() {
      if (allExams.length === 0 && allAttempts.length === 0) {
        setSectionState(statesSection, listPanels, "empty");
        return;
      }
      setSectionState(statesSection, listPanels, "ready");

      const kw = (examFilterSearch ? examFilterSearch.value : "").trim().toLowerCase();
      const gradeVal = examFilterGrade ? examFilterGrade.value : "all";
      const statusVal = examFilterStatus ? examFilterStatus.value : "all";

      const filteredExams = allExams.filter((ex) => {
        if (gradeVal !== "all" && String(ex.grade || "") !== String(gradeVal)) return false;
        if (statusVal !== "all" && ex.status !== statusVal) return false;
        if (kw) {
          const hay = `${ex.title} ${ex.id} ${ex.lessonId || ""}`.toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });

      if (examCountBadge) examCountBadge.textContent = `${filteredExams.length} đề`;

      const totalPages = Math.max(1, Math.ceil(filteredExams.length / EXAM_PAGE_SIZE));
      if (examPage > totalPages) examPage = totalPages;
      const startIdx = (examPage - 1) * EXAM_PAGE_SIZE;
      const pageSlice = filteredExams.slice(startIdx, startIdx + EXAM_PAGE_SIZE);

      if (pageSlice.length === 0) {
        examListEl.innerHTML = `<p class="text-muted text-note">Không tìm thấy đề luyện phù hợp với bộ lọc.</p>`;
      } else {
        examListEl.innerHTML = pageSlice
          .map((ex) => {
            const isCancelled = ex.status === "cancelled" || ex.isDeleted;
            const qCount = Array.isArray(ex.questionIds) ? ex.questionIds.length : 0;
            const subCount = allAttempts.filter((a) => a.examId === ex.id).length;
            const timeLabel =
              ex.isUntimed || Number(ex.durationMinute) === 0
                ? "Không giới hạn thời gian"
                : `${escapeHtml(ex.durationMinute)} phút`;
            return `
              <article class="list-row">
                <div>
                  <div class="list-row-title">${escapeHtml(ex.title)}</div>
                  <div class="list-row-meta">${qCount} câu (Dễ → Vận dụng) • ${timeLabel} • ${subCount} bài nộp</div>
                </div>
                <div class="list-row-actions btn-group-wrap">
                  <span class="badge ${statusBadgeClass(ex.status)}">${statusLabel(ex.status)}</span>
                  <button type="button" class="btn btn-outline btn-sm" data-exam-action="edit" data-id="${escapeHtml(ex.id)}">Sửa</button>
                  <button type="button" class="btn ${isCancelled ? "btn-outline" : "btn-danger"} btn-sm" data-exam-action="toggle-cancel" data-id="${escapeHtml(ex.id)}">
                    ${isCancelled ? "Mở lại" : "Hủy đề"}
                  </button>
                </div>
              </article>`;
          })
          .join("");
      }

      if (examPaginationEl) {
        if (totalPages <= 1) {
          examPaginationEl.classList.add("is-hidden");
        } else {
          examPaginationEl.classList.remove("is-hidden");
          const endIdx = Math.min(filteredExams.length, startIdx + EXAM_PAGE_SIZE);
          examPaginationEl.innerHTML = `
            <span class="text-note text-muted">Hiển thị ${startIdx + 1}–${endIdx} / ${filteredExams.length} đề (Trang ${examPage}/${totalPages})</span>
            <div class="flex gap-2">
              <button type="button" class="btn btn-outline btn-sm" data-exam-page="${examPage - 1}" ${examPage <= 1 ? "disabled" : ""}>← Trang trước</button>
              <button type="button" class="btn btn-outline btn-sm" data-exam-page="${examPage + 1}" ${examPage >= totalPages ? "disabled" : ""}>Trang sau →</button>
            </div>
          `;
        }
      }

      if (attemptListEl) {
        const masteryFilter = attemptMasteryFilter ? attemptMasteryFilter.value : "all";
        const visibleAttempts = allAttempts.filter((att) => {
          if (masteryFilter === "all") return true;
          return evalAttemptMastery(att).level === masteryFilter;
        });

        if (visibleAttempts.length === 0) {
          attemptListEl.innerHTML = `<p class="text-muted text-note">Không có bài nộp nào thuộc mức độ hiểu bài đang lọc.</p>`;
        } else {
          attemptListEl.innerHTML = visibleAttempts
            .map((att) => {
              const stu = allUsers.find((u) => u.id === att.studentId);
              const ex = allExams.find((e) => e.id === att.examId);
              const pdf = allPdfExams.find((p) => p.id === att.examId);
              const examName =
                att.examTitle ||
                (att.examId === "mock-50"
                  ? "Đề thi thử THPT Quốc gia (50 câu)"
                  : ex
                    ? ex.title
                    : pdf
                      ? pdf.title
                      : att.examId);
              const m = evalAttemptMastery(att);
              const ds = m.difficultyStats;
              const diffLine = ds
                ? ` • NB: ${ds.nhan_biet.correct}/${ds.nhan_biet.total} | TH: ${ds.thong_hieu.correct}/${ds.thong_hieu.total} | VD: ${ds.van_dung.correct}/${ds.van_dung.total}`
                : "";
              const durText = fmtDuration(att.elapsedSeconds);
              return `
                <article class="list-row">
                  <div>
                    <div class="list-row-title">
                      ${escapeHtml(stu ? stu.fullName : att.studentId)} — ${Number(att.score).toFixed(2)} điểm
                    </div>
                    <div class="list-row-meta">
                      ${escapeHtml(examName)} ${att.examType === "pdf_exam" ? "• Đề PDF 3 phần" : ""}${escapeHtml(diffLine)}${durText ? ` • Làm trong ${durText}` : ""}
                      ${att.teacherFeedback ? `<br><em>Nhận xét GV: ${escapeHtml(att.teacherFeedback)}</em>` : ""}
                    </div>
                  </div>
                  <div class="list-row-actions btn-group-wrap">
                    <span class="badge ${m.badgeClass}">${escapeHtml(m.shortLabel)}</span>
                    <span class="badge ${statusBadgeClass(att.status)}">${statusLabel(att.status)}</span>
                    <button type="button" class="btn btn-primary btn-sm" data-attempt-action="grade" data-id="${escapeHtml(att.id)}">Xem bài &amp; Đánh giá</button>
                  </div>
                </article>`;
            })
            .join("");
        }
      }
    }

    async function loadData() {
      setSectionState(statesSection, listPanels, "loading");
      try {
        const [exams, attempts, topics, users, pdfExams, questions] = await Promise.all([
          API.getAll("exams", { includeDeleted: true }),
          API.getAll("attempts", { includeDeleted: true }),
          API.getAll("topics", { includeDeleted: true }),
          API.getAll("users", { includeDeleted: true }),
          API.getAll("pdfExams", { includeDeleted: true }),
          API.getAll("questions", { includeDeleted: false }),
        ]);
        allExams = exams;
        allAttempts = attempts;
        allTopics = topics;
        allUsers = users;
        allPdfExams = pdfExams;
        allQuestions = questions || [];
        populateTopics();
        updateKPIs();
        renderLists();
      } catch (err) {
        console.error("[exam-manager]", err);
        setSectionState(statesSection, listPanels, "error");
      }
    }

    function openCreateExamModal() {
      clearFormErrors(examForm);
      examForm.reset();
      if (examIdInput) examIdInput.value = "";
      if (examModalHeading) examModalHeading.textContent = "Tạo đề thi mới";
      populateTopics();
      openModal(examModal);
    }

    function openEditExamModal(id) {
      const ex = allExams.find((item) => item.id === id);
      if (!ex) return;
      clearFormErrors(examForm);
      if (examIdInput) examIdInput.value = ex.id;
      if (examModalHeading) examModalHeading.textContent = "Chỉnh sửa đề thi";
      populateTopics();
      if (examTitleInput) examTitleInput.value = ex.title || "";
      if (examTopicSelect) examTopicSelect.value = ex.topicId || "0";
      if (examDurationInput) examDurationInput.value = ex.durationMinute != null ? ex.durationMinute : 0;
      if (examStatusSelect) examStatusSelect.value = ex.status || "published";
      openModal(examModal);
    }

    function openGradeModal(attemptId) {
      const att = allAttempts.find((a) => a.id === attemptId);
      if (!att || !gradeModal || !gradeForm) return;
      clearFormErrors(gradeForm);
      const stu = allUsers.find((u) => u.id === att.studentId);
      const ex = allExams.find((e) => e.id === att.examId);
      const pdf = allPdfExams.find((p) => p.id === att.examId);
      const examTitle =
        att.examTitle ||
        (att.examId === "mock-50"
          ? "Đề thi thử THPT Quốc gia (50 câu)"
          : ex
            ? ex.title
            : pdf
              ? pdf.title
              : att.examId);

      if (attemptIdInput) attemptIdInput.value = att.id;
      if (attemptScoreInput) attemptScoreInput.value = Number(att.score).toFixed(2);
      if (attemptFeedbackInput) attemptFeedbackInput.value = att.teacherFeedback || "";

      if (attemptSummaryEl) {
        const pdfLink =
          pdf && pdf.pdfPath
            ? ` • <a href="${escapeHtml(pdf.pdfPath)}" target="_blank" rel="noopener">Mở file đề PDF</a>${pdf.solutionPage ? ` (Lời giải trang ${pdf.solutionPage})` : ""}`
            : "";
        const durText = fmtDuration(att.elapsedSeconds);
        attemptSummaryEl.innerHTML = `<strong>${escapeHtml(stu ? stu.fullName : att.studentId)}</strong> — ${escapeHtml(examTitle)}${durText ? ` • Thời gian làm: ${durText}` : ""}${pdfLink}`;
      }

      if (attemptMasteryBox) {
        const m = evalAttemptMastery(att);
        const ds = m.difficultyStats;
        const barsHtml = ds
          ? `<div class="mastery-bars">
              <div class="mastery-bar-card">
                <div class="mastery-bar-head"><span>Nhận biết (Dễ)</span><span>${ds.nhan_biet.correct}/${ds.nhan_biet.total} (${m.nbPct}%)</span></div>
                <div class="mastery-bar-track"><div class="mastery-bar-fill mastery-bar-fill--nb" style="width:${m.nbPct}%"></div></div>
              </div>
              <div class="mastery-bar-card">
                <div class="mastery-bar-head"><span>Thông hiểu (TB)</span><span>${ds.thong_hieu.correct}/${ds.thong_hieu.total} (${m.thPct}%)</span></div>
                <div class="mastery-bar-track"><div class="mastery-bar-fill mastery-bar-fill--th" style="width:${m.thPct}%"></div></div>
              </div>
              <div class="mastery-bar-card">
                <div class="mastery-bar-head"><span>Vận dụng</span><span>${ds.van_dung.correct}/${ds.van_dung.total} (${m.vdPct}%)</span></div>
                <div class="mastery-bar-track"><div class="mastery-bar-fill mastery-bar-fill--vd" style="width:${m.vdPct}%"></div></div>
              </div>
            </div>`
          : "";
        attemptMasteryBox.classList.remove("is-hidden");
        attemptMasteryBox.innerHTML = `
          <div class="flex items-center justify-between flex-wrap gap-2">
            <strong>Đánh giá mức độ hiểu bài của học sinh</strong>
            <span class="badge ${m.badgeClass}">${escapeHtml(m.label)}</span>
          </div>
          ${barsHtml}
          <p class="text-note text-muted m-0">${escapeHtml(m.advice)}</p>
          <div>
            <button type="button" class="btn btn-outline btn-sm" id="grade-insert-advice-btn">Chèn nhận định vào ô nhận xét GV</button>
          </div>
        `;
        const insertBtn = attemptMasteryBox.querySelector("#grade-insert-advice-btn");
        if (insertBtn && attemptFeedbackInput) {
          insertBtn.addEventListener("click", () => {
            attemptFeedbackInput.value = `[${m.label}] ${m.advice}`;
            attemptFeedbackInput.focus();
          });
        }
      }

      if (attemptAnswersEl) {
        const answers = Array.isArray(att.answers) ? att.answers : [];
        if (answers.length === 0) {
          attemptAnswersEl.innerHTML = `<p class="text-muted text-note">Không có chi tiết từng câu cho lượt làm bài này.</p>`;
        } else {
          attemptAnswersEl.innerHTML = answers
            .map((ans, idx) => {
              const label = ans.label || (ans.part ? `Phần ${ans.part} — Câu ${idx + 1}` : `Câu ${idx + 1} (${ans.questionId || ""})`);
              const ok = ans.isCorrect === true;
              return `
                <div class="attempt-answer-row ${ok ? "is-correct" : "is-wrong"}">
                  <div>
                    <strong>${escapeHtml(label)}</strong>
                    <div class="text-note text-muted">HS chọn: <strong>${escapeHtml(ans.selected)}</strong> • Đáp án đúng: <strong>${escapeHtml(ans.correct)}</strong></div>
                  </div>
                  <span class="badge ${ok ? "badge-success" : "badge-danger"}">${ok ? "Đúng" : "Sai"}</span>
                </div>`;
            })
            .join("");
        }
      }

      openModal(gradeModal);
    }

    document.querySelectorAll("[data-open-exam-modal]").forEach((btn) => {
      btn.addEventListener("click", openCreateExamModal);
    });

    examForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormErrors(examForm);
      const title = (examTitleInput ? examTitleInput.value : "").trim();
      const duration = Number(examDurationInput ? examDurationInput.value : 0);
      let valid = true;
      if (title.length < 5) {
        setFieldError(examTitleInput, "Tên đề thi phải có ít nhất 5 ký tự.");
        valid = false;
      }
      if (!Number.isFinite(duration) || duration < 0) {
        setFieldError(examDurationInput, "Thời gian làm bài không được âm (nhập 0 nếu không giới hạn).");
        valid = false;
      }
      if (!valid) return;

      const examStatus = examStatusSelect ? examStatusSelect.value : "published";
      const chosenTopicId = examTopicSelect ? examTopicSelect.value : "0";
      const matchedTopic = allTopics.find((t) => String(t.id) === String(chosenTopicId));
      const payload = {
        title,
        topicId: chosenTopicId,
        grade: matchedTopic ? matchedTopic.grade : 12,
        durationMinute: duration,
        isUntimed: duration === 0,
        status: examStatus,
        isDeleted: examStatus === "cancelled",
      };

      try {
        const id = examIdInput ? examIdInput.value : "";
        if (id) {
          await API.update("exams", id, payload);
          showToast("Đã cập nhật đề thi thành công!", "success");
        } else {
          let qPool = allQuestions.filter((q) => q.difficulty !== "van_dung_cao");
          if (chosenTopicId !== "0") {
            const byTopic = qPool.filter((q) => String(q.topicId) === String(chosenTopicId));
            if (byTopic.length >= 15) qPool = byTopic;
          }
          const pickedIds = qPool.slice(0, 15).map((q) => q.id);
          await API.create("exams", { ...payload, authorId: "u-02", questionIds: pickedIds });
          showToast("Đã tạo đề luyện mới (15 câu) thành công!", "success");
        }
        closeModal(examModal);
        await loadData();
      } catch (err) {
        console.error(err);
        showToast("Lỗi lưu đề thi: " + err.message, "error");
      }
    });

    if (gradeForm) {
      gradeForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearFormErrors(gradeForm);
        const id = attemptIdInput ? attemptIdInput.value : "";
        const scoreVal = Number(attemptScoreInput ? attemptScoreInput.value : NaN);
        const feedbackVal = (attemptFeedbackInput ? attemptFeedbackInput.value : "").trim();
        if (!Number.isFinite(scoreVal) || scoreVal < 0 || scoreVal > 10) {
          setFieldError(attemptScoreInput, "Điểm chốt phải nằm trong khoảng 0 đến 10.");
          return;
        }
        try {
          await API.update("attempts", id, {
            score: scoreVal,
            teacherFeedback: feedbackVal,
            status: "graded",
          });
          closeModal(gradeModal);
          showToast("Đã lưu điểm chốt và nhận xét cho học sinh!", "success");
          await loadData();
        } catch (err) {
          console.error(err);
          showToast("Không thể lưu chấm bài: " + err.message, "error");
        }
      });
    }

    examListEl.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-exam-action]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const action = btn.getAttribute("data-exam-action");
      if (action === "edit") {
        openEditExamModal(id);
      } else if (action === "toggle-cancel") {
        const ex = allExams.find((item) => item.id === id);
        if (!ex) return;
        const isCancelled = ex.status === "cancelled" || ex.isDeleted;
        const applyCancelToggle = async () => {
          try {
            await API.softDelete("exams", id, isCancelled ? "published" : "cancelled");
            showToast(isCancelled ? "Đã mở lại đề thi." : "Đã hủy đề thi an toàn.", isCancelled ? "success" : "warning");
            await loadData();
          } catch (err) {
            console.error(err);
            showToast("Lỗi cập nhật đề thi: " + err.message, "error");
          }
        };
        if (!isCancelled && global.MathVizUI && typeof global.MathVizUI.openConfirmModal === "function") {
          global.MathVizUI.openConfirmModal({
            title: "Xác nhận hủy đề thi",
            message: `Bạn có chắc chắn muốn hủy mềm đề thi "${ex.title}"? Lịch sử bài làm vẫn được giữ nguyên và có thể mở lại sau.`,
            confirmText: "Hủy đề thi",
            onConfirm: applyCancelToggle,
          });
        } else {
          await applyCancelToggle();
        }
      }
    });

    if (attemptListEl) {
      attemptListEl.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-attempt-action='grade']");
        if (!btn) return;
        openGradeModal(btn.getAttribute("data-id"));
      });
    }

    const resetExamPageAndRender = () => {
      examPage = 1;
      renderLists();
    };
    if (examFilterSearch) examFilterSearch.addEventListener("input", resetExamPageAndRender);
    if (examFilterGrade) examFilterGrade.addEventListener("change", resetExamPageAndRender);
    if (examFilterStatus) examFilterStatus.addEventListener("change", resetExamPageAndRender);
    if (attemptMasteryFilter) attemptMasteryFilter.addEventListener("change", renderLists);
    if (examPaginationEl) {
      examPaginationEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-exam-page]");
        if (!btn || btn.disabled) return;
        examPage = Math.max(1, Number(btn.getAttribute("data-exam-page")) || 1);
        renderLists();
      });
    }

    const retryBtn = statesSection ? statesSection.querySelector(".state-card--error button") : null;
    if (retryBtn) retryBtn.addEventListener("click", loadData);

    await loadData();
  }

  async function initClassStats() {
    const svgEl = document.getElementById("score-dist-svg");
    const studentListEl = document.getElementById("stats-student-rows");
    const lessonMasteryEl = document.getElementById("stats-lesson-mastery-rows");
    const lessonCountBadge = document.getElementById("stats-lesson-count");
    const statesSection = document.getElementById("stats-system-states");
    const chartCard = document.querySelector(".card");
    const listPanels = Array.from(document.querySelectorAll(".list-panel"));
    const filterSelect = document.getElementById("stats-filter-select");
    const exportBtn = document.getElementById("stats-export-csv-btn");
    if (!svgEl || !studentListEl) return;

    const kpiAvg = document.getElementById("kpi-stats-avg");
    const kpiGood = document.getElementById("kpi-stats-good");
    const kpiWeak = document.getElementById("kpi-stats-weak");
    const kpiTotal = document.getElementById("kpi-stats-total");

    let allAttempts = [];
    let allUsers = [];
    let allExams = [];
    let allPdfExams = [];

    function resolveExamTitle(att) {
      if (att.examTitle) return att.examTitle;
      if (att.examId === "mock-50") return "Đề thi thử THPT Quốc gia (50 câu)";
      const ex = allExams.find((e) => e.id === att.examId || (att.lessonId && e.lessonId === att.lessonId));
      if (ex) return ex.title;
      const pdf = allPdfExams.find((p) => p.id === att.examId);
      if (pdf) return pdf.title;
      return att.examId || att.lessonId || "Đề luyện tập";
    }

    function evalM(att) {
      if (global.MathVizUI && typeof global.MathVizUI.evaluateMastery === "function") {
        return global.MathVizUI.evaluateMastery(att);
      }
      const sc = Number(att.score || 0);
      return {
        level: sc >= 8 ? "thanh_thao" : sc >= 6.5 ? "hieu_kha" : sc >= 5 ? "nam_co_ban" : "chua_hieu",
        label: sc >= 8 ? "Hiểu sâu / Thành thạo" : sc >= 6.5 ? "Hiểu khá" : sc >= 5 ? "Mới nắm cơ bản" : "Chưa hiểu bài",
        shortLabel: sc >= 8 ? "Thành thạo" : sc >= 6.5 ? "Hiểu khá" : sc >= 5 ? "Nắm cơ bản" : "Chưa hiểu bài",
        badgeClass: sc >= 8 ? "badge-success" : sc >= 6.5 ? "badge-primary" : sc >= 5 ? "badge-warning" : "badge-danger",
        difficultyStats: att.difficultyStats || null,
      };
    }

    function renderChart(scores) {
      const bins = [
        { label: "<4", min: 0, max: 4, color: "#DC2626", count: 0 },
        { label: "4–5", min: 4, max: 5, color: "#DC2626", count: 0 },
        { label: "5–6", min: 5, max: 6, color: "#D97706", count: 0 },
        { label: "6–7", min: 6, max: 7, color: "#2563EB", count: 0 },
        { label: "7–8", min: 7, max: 8, color: "#2563EB", count: 0 },
        { label: "8–9", min: 8, max: 9, color: "#16A34A", count: 0 },
        { label: "9–10", min: 9, max: 10.01, color: "#16A34A", count: 0 },
      ];
      scores.forEach((s) => {
        const idx = bins.findIndex((b) => s >= b.min && s < b.max);
        if (idx !== -1) bins[idx].count++;
      });
      const maxCount = Math.max(1, ...bins.map((b) => b.count));
      const baseBottom = 132;
      const maxBarH = 100;

      svgEl.innerHTML = bins
        .map((b, i) => {
          const x = i * 88;
          const barH = b.count === 0 ? 4 : Math.max(16, Math.round((b.count / maxCount) * maxBarH));
          const y = baseBottom - barH;
          return `
            <g>
              <text x="${x + 35}" y="${y - 6}" text-anchor="middle" fill="${b.color}" font-size="11" font-weight="700">${b.count} bài</text>
              <rect x="${x}" y="${y}" width="70" height="${barH}" rx="6" fill="${b.color}" />
              <text x="${x + 35}" y="150" text-anchor="middle" fill="#64748B" font-size="12" font-weight="500">${b.label}</text>
            </g>`;
        })
        .join("");
    }

    function getStudentRows() {
      const grouped = {};
      allAttempts.forEach((a) => {
        if (!grouped[a.studentId]) grouped[a.studentId] = [];
        grouped[a.studentId].push(a);
      });
      return Object.keys(grouped).map((sid) => {
        const stu = allUsers.find((u) => u.id === sid);
        const list = grouped[sid];
        const avg = list.reduce((sum, a) => sum + Number(a.score || 0), 0) / list.length;
        const aggDs = {
          nhan_biet: { correct: 0, total: 0 },
          thong_hieu: { correct: 0, total: 0 },
          van_dung: { correct: 0, total: 0 },
        };
        let hasDs = false;
        const lessonDetails = list.map((a) => {
          const m = evalM(a);
          if (m.difficultyStats) {
            hasDs = true;
            ["nhan_biet", "thong_hieu", "van_dung"].forEach((k) => {
              aggDs[k].correct += m.difficultyStats[k]?.correct || 0;
              aggDs[k].total += m.difficultyStats[k]?.total || 0;
            });
          }
          const title = resolveExamTitle(a);
          return `${title}: ${Number(a.score).toFixed(1)}đ (${m.shortLabel})`;
        });
        const overall = evalM({ score: avg, difficultyStats: hasDs ? aggDs : null });
        return {
          id: sid,
          name: stu ? stu.fullName : sid,
          className: stu && stu.className ? stu.className : "—",
          avg: Number(avg.toFixed(2)),
          count: list.length,
          isWeak: avg < 5.0,
          overall,
          hasDs,
          aggDs,
          lessonDetails,
        };
      });
    }

    function renderLessonMastery() {
      if (!lessonMasteryEl) return;
      const byExam = {};
      allAttempts.forEach((a) => {
        const key = a.lessonId || a.examId;
        if (!key) return;
        if (!byExam[key]) {
          byExam[key] = {
            title: resolveExamTitle(a),
            attempts: [],
          };
        }
        byExam[key].attempts.push(a);
      });
      const rows = Object.values(byExam).map((grp) => {
        const avg = grp.attempts.reduce((s, a) => s + Number(a.score || 0), 0) / grp.attempts.length;
        const agg = { nhan_biet: { correct: 0, total: 0 }, thong_hieu: { correct: 0, total: 0 }, van_dung: { correct: 0, total: 0 } };
        let hasDs = false;
        grp.attempts.forEach((a) => {
          const m = evalM(a);
          if (m.difficultyStats) {
            hasDs = true;
            ["nhan_biet", "thong_hieu", "van_dung"].forEach((k) => {
              agg[k].correct += m.difficultyStats[k]?.correct || 0;
              agg[k].total += m.difficultyStats[k]?.total || 0;
            });
          }
        });
        const overall = evalM({ score: avg, difficultyStats: hasDs ? agg : null });
        return { title: grp.title, count: grp.attempts.length, avg, hasDs, agg, overall };
      }).sort((a, b) => a.avg - b.avg);

      if (lessonCountBadge) lessonCountBadge.textContent = `${rows.length} bài đã có bài nộp`;

      if (rows.length === 0) {
        lessonMasteryEl.innerHTML = `<p class="text-muted text-note">Chưa có bài nộp nào để tổng hợp theo bài học.</p>`;
        return;
      }

      lessonMasteryEl.innerHTML = rows
        .map((r) => {
          const dsSummary = r.hasDs
            ? ` • Nhận biết: ${Math.round((r.agg.nhan_biet.correct / Math.max(1, r.agg.nhan_biet.total)) * 100)}% • Thông hiểu: ${Math.round((r.agg.thong_hieu.correct / Math.max(1, r.agg.thong_hieu.total)) * 100)}% • Vận dụng: ${Math.round((r.agg.van_dung.correct / Math.max(1, r.agg.van_dung.total)) * 100)}%`
            : "";
          return `
            <article class="list-row">
              <div>
                <div class="list-row-title">${escapeHtml(r.title)}</div>
                <div class="list-row-meta">${r.count} lượt làm • Điểm TB: <strong>${r.avg.toFixed(2)}/10</strong>${escapeHtml(dsSummary)}</div>
              </div>
              <div class="list-row-actions">
                <span class="badge ${r.overall.badgeClass}">${escapeHtml(r.overall.shortLabel)}</span>
              </div>
            </article>`;
        })
        .join("");
    }

    function renderStats() {
      if (allAttempts.length === 0) {
        setSectionState(statesSection, [chartCard, ...listPanels], "empty");
        return;
      }
      setSectionState(statesSection, [chartCard, ...listPanels], "ready");

      const scores = allAttempts.map((a) => Number(a.score));
      const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
      const goodPct = Math.round((scores.filter((s) => s >= 6.5).length / scores.length) * 100);
      const studentRows = getStudentRows();
      const weakCount = studentRows.filter((r) => r.isWeak).length;

      if (kpiAvg) kpiAvg.textContent = avg.toFixed(2);
      if (kpiGood) kpiGood.textContent = goodPct + "%";
      if (kpiWeak) kpiWeak.textContent = weakCount + " HS";
      if (kpiTotal) kpiTotal.textContent = String(allAttempts.length);

      renderChart(scores);
      renderLessonMastery();

      const mode = filterSelect ? filterSelect.value : "all";
      const visible = studentRows
        .filter((r) => {
          if (mode === "weak") return r.avg < 5.0;
          if (mode === "basic") return r.avg >= 5.0 && r.avg < 6.5;
          if (mode === "good") return r.avg >= 6.5;
          return true;
        })
        .sort((a, b) => a.avg - b.avg);

      if (visible.length === 0) {
        studentListEl.innerHTML = `<p class="text-muted text-note">Không có học sinh nào thuộc nhóm bộ lọc này.</p>`;
        return;
      }

      studentListEl.innerHTML = visible
        .map((r) => {
          const dsLine = r.hasDs
            ? ` • NB: ${r.aggDs.nhan_biet.correct}/${r.aggDs.nhan_biet.total} | TH: ${r.aggDs.thong_hieu.correct}/${r.aggDs.thong_hieu.total} | VD: ${r.aggDs.van_dung.correct}/${r.aggDs.van_dung.total}`
            : "";
          const recentLessons = r.lessonDetails.slice(0, 3).join(" ; ");
          return `
            <article class="list-row">
              <div>
                <div class="list-row-title">${escapeHtml(r.name)} (${escapeHtml(r.className)}) — TB: ${r.avg.toFixed(2)} điểm</div>
                <div class="list-row-meta">
                  Số bài đã nộp: ${r.count} bài${escapeHtml(dsLine)}
                  ${recentLessons ? `<br><em>Chi tiết: ${escapeHtml(recentLessons)}</em>` : ""}
                </div>
              </div>
              <div class="list-row-actions">
                <span class="badge ${r.overall.badgeClass}">${escapeHtml(r.overall.shortLabel)}</span>
              </div>
            </article>`;
        })
        .join("");
    }

    function exportCsv() {
      const rows = getStudentRows();
      if (rows.length === 0) {
        showToast("Chưa có dữ liệu để xuất báo cáo CSV.", "warning");
        return;
      }
      const header = ["Mã HS", "Họ và tên", "Lớp", "Số bài nộp", "Điểm TB", "Mức độ hiểu bài"];
      const lines = [header.join(",")];
      rows.forEach((r) => {
        lines.push([r.id, `"${r.name.replace(/"/g, '""')}"`, r.className, r.count, r.avg.toFixed(2), `"${r.overall.label}"`].join(","));
      });
      const csvContent = "\uFEFF" + lines.join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "bao-cao-thong-ke-lop-mathviz.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Đã xuất báo cáo CSV (UTF-8 BOM) thành công!", "success");
    }

    async function loadData() {
      setSectionState(statesSection, [chartCard, ...listPanels], "loading");
      try {
        const [attempts, users, exams, pdfExams] = await Promise.all([
          API.getAll("attempts", { includeDeleted: false }),
          API.getAll("users", { includeDeleted: true }),
          API.getAll("exams", { includeDeleted: true }),
          API.getAll("pdfExams", { includeDeleted: true }),
        ]);
        allAttempts = attempts;
        allUsers = users;
        allExams = exams || [];
        allPdfExams = pdfExams || [];
        renderStats();
      } catch (err) {
        console.error("[class-stats]", err);
        setSectionState(statesSection, [chartCard, ...listPanels], "error");
      }
    }

    if (filterSelect) filterSelect.addEventListener("change", renderStats);
    if (exportBtn) exportBtn.addEventListener("click", exportCsv);

    const retryBtn = statesSection ? statesSection.querySelector(".state-card--error button") : null;
    if (retryBtn) retryBtn.addEventListener("click", loadData);

    await loadData();
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!global.MathVizUI) initSidebar();
    const page = document.body.getAttribute("data-page") || "";
    if (page === "lesson-editor") initLessonEditor();
    else if (page === "question-bank") initQuestionBank();
    else if (page === "exam-manager") initExamManager();
    else if (page === "class-stats") initClassStats();
  });
})(window);
