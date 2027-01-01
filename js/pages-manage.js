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

  function getCurrentTeacherId() {
    try {
      const u = API && typeof API.getCurrentUser === "function" ? API.getCurrentUser() : null;
      return (u && u.id) || "u-02";
    } catch (_) {
      return "u-02";
    }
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
      if (!previewEl) return;
      if (global.MathVizPdfTools && typeof global.MathVizPdfTools.renderKatexPreview === "function") {
        global.MathVizPdfTools.renderKatexPreview(previewEl, textareaEl.value);
      } else {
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
    const countBadge = document.getElementById("lesson-count-badge");
    const paginationEl = document.getElementById("lesson-pagination");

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

    const pdfDropzone = document.getElementById("lesson-pdf-dropzone");
    const pdfFileInput = document.getElementById("lesson-pdf-input");
    const pdfStatusEl = document.getElementById("lesson-pdf-status");
    const openPdfLessonBtn = document.getElementById("btn-open-pdf-lesson");

    initMathToolbar(modal.querySelector(".toolbar"), contentInput, previewEl);

    let allLessons = [];
    let allTopics = [];
    let vizCatalog = [];
    let lessonPage = 1;
    const LESSON_PAGE_SIZE = 20;
    let pendingLessonSgkData = null;
    let pendingLessonPdfKey = "";

    function setLessonPdfStatus(msg, type) {
      if (!pdfStatusEl) return;
      if (!msg) {
        pdfStatusEl.classList.add("is-hidden");
        pdfStatusEl.textContent = "";
        return;
      }
      pdfStatusEl.textContent = msg;
      pdfStatusEl.className = "teacher-pdf-status" + (type ? " is-" + type : "");
    }

    async function handleLessonPdfFile(file) {
      if (!file || !/\.pdf$/i.test(file.name)) {
        showToast("Vui lòng chọn tệp định dạng .pdf.", "warning");
        return;
      }
      if (!global.MathVizPdfTools) {
        showToast("Chưa tải được bộ đọc PDF.js.", "error");
        return;
      }
      try {
        setLessonPdfStatus(`⏳ Đang đọc và phân tích "${file.name}"...`, "");
        const buf = await file.arrayBuffer();
        const extracted = await global.MathVizPdfTools.extractPdfPages(buf.slice(0), (p, total) => {
          setLessonPdfStatus(`⏳ PDF.js đang đọc trang ${p} / ${total} của "${file.name}"...`, "");
        });
        const parsed = global.MathVizPdfTools.parsePdfToSgkLesson(extracted, file.name, vizCatalog);
        const pdfKey = "idb://lesson-" + Date.now();
        await global.MathVizPdfTools.saveBlob(pdfKey, file);
        pendingLessonPdfKey = pdfKey;
        pendingLessonSgkData = parsed.sgkData;

        if (titleInput) titleInput.value = parsed.title;
        if (topicSelect) {
          const matchingTopic = allTopics.find(
            (t) => !t.isDeleted && String(t.grade) === String(parsed.grade)
          );
          if (matchingTopic) topicSelect.value = matchingTopic.id;
        }
        if (vizSelect && parsed.vizType) vizSelect.value = parsed.vizType;
        if (contentInput) {
          contentInput.value = parsed.content;
          contentInput.dispatchEvent(new Event("input"));
        }
        if (tipsInput) tipsInput.value = parsed.tips || "";
        if (trapsInput) trapsInput.value = parsed.traps || "";

        if (parsed.rawCharCount < 40) {
          setLessonPdfStatus(
            `⚠️ "${file.name}" (${parsed.numPages} trang) dường như là PDF ảnh scan. Đã đính kèm file PDF gốc để học sinh xem; hãy gõ tóm tắt vào ô nội dung.`,
            "warn"
          );
        } else {
          const exCount = (parsed.sgkData.sections || []).reduce((s, x) => s + (x.examples || []).length, 0);
          setLessonPdfStatus(
            `✅ Đã tự sinh bài giảng từ "${file.name}" (${parsed.numPages} trang → ${parsed.sgkData.sections.length} mục, ${exCount} ví dụ, ${(parsed.sgkData.quickCheck || []).length} câu luyện tập nhanh).`,
            "success"
          );
        }
        showToast("Đã tự động sinh nội dung bài giảng từ PDF!", "success");
      } catch (err) {
        console.error("[lesson-pdf]", err);
        setLessonPdfStatus("❌ Không thể đọc PDF: " + err.message, "error");
        showToast("Lỗi đọc PDF: " + err.message, "error");
      }
    }

    if (pdfDropzone && pdfFileInput) {
      pdfDropzone.addEventListener("click", () => pdfFileInput.click());
      pdfDropzone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pdfFileInput.click();
        }
      });
      pdfDropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        pdfDropzone.classList.add("is-dragover");
      });
      pdfDropzone.addEventListener("dragleave", () => pdfDropzone.classList.remove("is-dragover"));
      pdfDropzone.addEventListener("drop", async (e) => {
        e.preventDefault();
        pdfDropzone.classList.remove("is-dragover");
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) await handleLessonPdfFile(f);
      });
      pdfFileInput.addEventListener("change", async () => {
        const f = pdfFileInput.files && pdfFileInput.files[0];
        if (f) await handleLessonPdfFile(f);
        pdfFileInput.value = "";
      });
    }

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

      if (countBadge) countBadge.textContent = `${filtered.length} bài`;

      if (filtered.length === 0) {
        listContainer.innerHTML = "";
        if (paginationEl) paginationEl.classList.add("is-hidden");
        setSectionState(statesSection, [listContainer], "empty");
        return;
      }
      setSectionState(statesSection, [listContainer], "ready");

      const totalPages = Math.max(1, Math.ceil(filtered.length / LESSON_PAGE_SIZE));
      if (lessonPage > totalPages) lessonPage = totalPages;
      const startIdx = (lessonPage - 1) * LESSON_PAGE_SIZE;
      const slice = filtered.slice(startIdx, startIdx + LESSON_PAGE_SIZE);

      listContainer.innerHTML = slice
        .map((l) => {
          const isClosed = l.status === "closed" || l.isDeleted;
          const topic = allTopics.find((t) => t.id === l.topicId);
          const viewHref = `./lesson-view.html?lessonId=${encodeURIComponent(l.id)}`;
          return `
            <article class="list-row">
              <div>
                <div class="list-row-title">${escapeHtml(l.title)}</div>
                <div class="list-row-meta">
                  Lớp ${escapeHtml(l.grade || 12)} • ${escapeHtml(topic ? topic.title : l.topicId)}
                  ${l.pdfIdbKey ? " • 📄 Đính kèm PDF giáo án" : ""}
                  <br>
                  <span class="viz-chip">🧪 ${escapeHtml(l.vizTitle || l.vizType || "Chưa gắn công cụ")}</span>
                </div>
              </div>
              <div class="list-row-actions btn-group-wrap">
                <span class="badge ${statusBadgeClass(l.status)}">${statusLabel(l.status)}</span>
                <a class="btn btn-secondary btn-sm" href="${viewHref}" target="_blank" rel="noopener">👁️ Xem bài</a>
                <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${escapeHtml(l.id)}">Sửa</button>
                <button type="button" class="btn ${isClosed ? "btn-outline" : "btn-danger"} btn-sm" data-action="toggle-status" data-id="${escapeHtml(l.id)}">
                  ${isClosed ? "Mở lại" : "Đóng bài"}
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
          const endIdx = Math.min(filtered.length, startIdx + LESSON_PAGE_SIZE);
          paginationEl.innerHTML = `
            <span class="text-note text-muted">Hiển thị ${startIdx + 1}–${endIdx} / ${filtered.length} bài giảng (Trang ${lessonPage}/${totalPages})</span>
            <div class="flex gap-2">
              <button type="button" class="btn btn-outline btn-sm" data-lesson-page="${lessonPage - 1}" ${lessonPage <= 1 ? "disabled" : ""}>← Trang trước</button>
              <button type="button" class="btn btn-outline btn-sm" data-lesson-page="${lessonPage + 1}" ${lessonPage >= totalPages ? "disabled" : ""}>Trang sau →</button>
            </div>
          `;
        }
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
      pendingLessonSgkData = null;
      pendingLessonPdfKey = "";
      setLessonPdfStatus("");
      if (lessonIdInput) lessonIdInput.value = "";
      if (modalTitle) modalTitle.textContent = "Tạo bài giảng mới (Nhập tay hoặc từ PDF)";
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
      pendingLessonSgkData = lesson.sgkData || null;
      pendingLessonPdfKey = lesson.pdfIdbKey || "";
      setLessonPdfStatus(
        lesson.pdfIdbKey ? "📄 Bài giảng này đang đính kèm file PDF giáo án gốc (có thể kéo thả PDF mới để thay thế)." : "",
        lesson.pdfIdbKey ? "success" : ""
      );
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
      if (pendingLessonSgkData) {
        payload.sgkData = Object.assign({}, pendingLessonSgkData, {
          title,
          grade: payload.grade,
        });
      }
      if (pendingLessonPdfKey) {
        payload.pdfIdbKey = pendingLessonPdfKey;
      }

      try {
        const id = lessonIdInput ? lessonIdInput.value : "";
        if (id) {
          await API.update("lessons", id, payload);
          showToast(targetStatus === "draft" ? "Đã lưu bản nháp bài giảng." : "Đã cập nhật & xuất bản bài giảng!", "success");
        } else {
          await API.create("lessons", { ...payload, authorId: getCurrentTeacherId() });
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
    if (openPdfLessonBtn) {
      openPdfLessonBtn.addEventListener("click", () => {
        openCreateModal();
        if (pdfFileInput) setTimeout(() => pdfFileInput.click(), 80);
      });
    }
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

    const resetLessonPageAndRender = () => {
      lessonPage = 1;
      renderList();
    };
    if (filterSearch) filterSearch.addEventListener("input", resetLessonPageAndRender);
    if (filterGrade) filterGrade.addEventListener("change", resetLessonPageAndRender);
    if (filterStatus) filterStatus.addEventListener("change", resetLessonPageAndRender);
    if (paginationEl) {
      paginationEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-lesson-page]");
        if (!btn || btn.disabled) return;
        lessonPage = Math.max(1, Number(btn.getAttribute("data-lesson-page")) || 1);
        renderList();
      });
    }

    const lessonResetBtn = document.getElementById("lesson-empty-reset-btn");
    if (lessonResetBtn) {
      lessonResetBtn.addEventListener("click", () => {
        if (filterSearch) filterSearch.value = "";
        if (filterGrade) filterGrade.value = "all";
        if (filterStatus) filterStatus.value = "all";
        lessonPage = 1;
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
    const filterLesson = document.getElementById("qb-filter-lesson");
    const filterDang = document.getElementById("qb-filter-dang");
    const filterDiff = document.getElementById("qb-filter-diff");
    const filterStatus = document.getElementById("qb-filter-status");
    const countBadge = document.getElementById("qb-count-badge");
    const paginationEl = document.getElementById("qb-pagination");

    const bulkModal = document.getElementById("bulk-question-modal");
    bindModalCloseEvents(bulkModal);
    const bulkTopicSelect = document.getElementById("bulk-q-topic");
    const bulkLessonSelect = document.getElementById("bulk-q-lesson");
    const bulkDangSelect = document.getElementById("bulk-q-dang");
    const bulkTextarea = document.getElementById("bulk-q-textarea");
    const bulkCsvInput = document.getElementById("bulk-q-csv-input");
    const bulkPickCsvBtn = document.getElementById("btn-pick-q-csv");
    const bulkTemplateBtn = document.getElementById("btn-download-q-csv-template");
    const bulkSampleBtn = document.getElementById("btn-fill-bulk-sample");
    const bulkPreviewBox = document.getElementById("bulk-q-preview-box");
    const bulkSummaryBadge = document.getElementById("bulk-q-summary");
    const bulkSaveBtn = document.getElementById("btn-bulk-q-save");

    let qbPage = 1;
    const QB_PAGE_SIZE = 30;
    let parsedBulkItems = [];

    const qId = document.getElementById("q-id");
    const qTopic = document.getElementById("q-topic");
    const qLesson = document.getElementById("q-lesson");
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
    let allLessons = [];

    function populateTopics() {
      const topicOpts = allTopics
        .filter((t) => !t.isDeleted && t.status === "active")
        .map((t) => `<option value="${escapeHtml(t.id)}">Lớp ${escapeHtml(t.grade)} — ${escapeHtml(t.title)}</option>`)
        .join("");
      if (qTopic) qTopic.innerHTML = topicOpts;
      if (bulkTopicSelect) bulkTopicSelect.innerHTML = topicOpts;

      const activeLessons = allLessons.filter((l) => !l.isDeleted);
      const lessonOpts =
        `<option value="">-- Không gắn riêng bài học --</option>` +
        activeLessons
          .map((l) => `<option value="${escapeHtml(l.id)}">[Lớp ${escapeHtml(l.grade || 12)}] ${escapeHtml(l.title)}</option>`)
          .join("");
      if (qLesson) qLesson.innerHTML = lessonOpts;
      if (bulkLessonSelect) bulkLessonSelect.innerHTML = lessonOpts;
      if (filterLesson) {
        filterLesson.innerHTML =
          `<option value="all">Tất cả bài học</option>` +
          activeLessons
            .map((l) => `<option value="${escapeHtml(l.id)}">[Lớp ${escapeHtml(l.grade || 12)}] ${escapeHtml(l.title)}</option>`)
            .join("");
      }
    }

    function renderBulkPreview(parsed) {
      parsedBulkItems = parsed.items || [];
      if (bulkSummaryBadge) {
        bulkSummaryBadge.textContent = `${parsedBulkItems.length} câu hợp lệ${parsed.errors.length ? ` • ${parsed.errors.length} lỗi` : ""}`;
        bulkSummaryBadge.className = "badge " + (parsedBulkItems.length > 0 ? "badge-success" : "badge-neutral");
      }
      if (bulkSaveBtn) bulkSaveBtn.disabled = parsedBulkItems.length === 0;
      if (!bulkPreviewBox) return;
      if (parsedBulkItems.length === 0 && parsed.errors.length === 0) {
        bulkPreviewBox.innerHTML = `<span class="text-muted text-note">Dán nội dung hoặc chọn file CSV để hệ thống tự tách và xem trước danh sách câu hỏi...</span>`;
        return;
      }
      const errHtml = parsed.errors
        .map((e) => `<div class="bulk-preview-err">⚠️ ${escapeHtml(e)}</div>`)
        .join("");
      const itemHtml = parsedBulkItems
        .slice(0, 20)
        .map(
          (it, idx) => `
          <div class="bulk-preview-item">
            <strong>Câu ${idx + 1}:</strong> ${escapeHtml(it.content)}
            <div class="text-note text-muted">Đáp án: <strong>${escapeHtml(it.correctAnswer)}</strong> • ${escapeHtml(DIFF_LABELS[it.difficulty] || it.difficulty)}${it.explanation ? " • Có lời giải" : ""}</div>
          </div>`
        )
        .join("");
      const more = parsedBulkItems.length > 20 ? `<div class="text-note text-muted">... và ${parsedBulkItems.length - 20} câu hợp lệ khác.</div>` : "";
      bulkPreviewBox.innerHTML = errHtml + itemHtml + more;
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
      const lessonVal = filterLesson ? filterLesson.value : "all";
      const dang = filterDang ? filterDang.value : "all";
      const diff = filterDiff ? filterDiff.value : "all";
      const status = filterStatus ? filterStatus.value : "all";

      const filtered = allQuestions.filter((q) => {
        const isArchived = q.status === "archived" || q.isDeleted === true;
        if (grade !== "all" && String(q.grade || "") !== String(grade)) return false;
        if (lessonVal !== "all" && String(q.lessonId || "") !== String(lessonVal)) return false;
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
                <button type="button" class="btn btn-outline btn-sm" data-action="duplicate" data-id="${escapeHtml(q.id)}">Nhân bản</button>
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
        const [questions, topics, lessons] = await Promise.all([
          API.getAll("questions", { includeDeleted: true }),
          API.getAll("topics", { includeDeleted: true }),
          API.getAll("lessons", { includeDeleted: true }),
        ]);
        allQuestions = questions;
        allTopics = topics;
        allLessons = lessons || [];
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
      if (qLesson) qLesson.value = "";
      if (modalTitle) modalTitle.textContent = "Thêm câu hỏi mới";
      populateTopics();
      if (qContent) {
        qContent.value = "";
        qContent.dispatchEvent(new Event("input"));
      }
      openModal(modal);
    }

    function openEditModal(id, isDuplicate) {
      const q = allQuestions.find((item) => item.id === id);
      if (!q) return;
      clearFormErrors(form);
      if (qId) qId.value = isDuplicate ? "" : q.id;
      if (modalTitle) modalTitle.textContent = isDuplicate ? "Nhân bản câu hỏi (Tạo biến thể)" : "Chỉnh sửa câu hỏi";
      populateTopics();
      if (qTopic && q.topicId) qTopic.value = q.topicId;
      if (qLesson) qLesson.value = q.lessonId || "";
      if (qDang) qDang.value = q.dangBai || "tim_cuc_tri";
      if (qDiff) qDiff.value = q.difficulty || "thong_hieu";
      if (qContent) {
        qContent.value = (isDuplicate ? "[Bản sao] " : "") + (q.content || "");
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
      const lessonId = qLesson ? qLesson.value : "";
      const topic = allTopics.find((t) => t.id === topicId);
      const id = qId ? qId.value : "";
      const existingQ = id ? allQuestions.find((item) => item.id === id) : null;
      const payload = {
        topicId,
        lessonId: lessonId || (existingQ ? existingQ.lessonId || "" : ""),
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
          await API.create("questions", { ...payload, authorId: getCurrentTeacherId() });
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
    document.querySelectorAll("[data-open-bulk-q-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!bulkModal) return;
        populateTopics();
        if (bulkTextarea) bulkTextarea.value = "";
        renderBulkPreview({ items: [], errors: [] });
        openModal(bulkModal);
      });
    });

    if (bulkTextarea) {
      bulkTextarea.addEventListener("input", () => {
        if (!global.MathVizPdfTools) return;
        renderBulkPreview(global.MathVizPdfTools.parseBulkQuestionsText(bulkTextarea.value));
      });
    }
    if (bulkPickCsvBtn && bulkCsvInput) {
      bulkPickCsvBtn.addEventListener("click", () => bulkCsvInput.click());
      bulkCsvInput.addEventListener("change", async () => {
        const f = bulkCsvInput.files && bulkCsvInput.files[0];
        if (!f || !global.MathVizPdfTools) return;
        const txt = await f.text();
        renderBulkPreview(global.MathVizPdfTools.parseBulkQuestionsCsv(txt));
        showToast(`Đã đọc file CSV "${f.name}".`, "info");
        bulkCsvInput.value = "";
      });
    }
    if (bulkTemplateBtn) {
      bulkTemplateBtn.addEventListener("click", () => {
        const sampleCsv =
          "\uFEFFNoiDung,A,B,C,D,DapAn,DoKho,LoiGiai,Meo\r\n" +
          '"Đạo hàm của hàm số y = x^3 - 3x là:",3x^2 - 3,3x^2 + 3,x^2 - 3,3x - 3,A,nhan_biet,"Áp dụng (x^n)\' = n.x^(n-1)","Tính đạo hàm từng hạng tử"\r\n' +
          '"Hàm số y = x^3 - 3x nghịch biến trên khoảng nào?",(-1; 1),(1; +∞),(-∞; -1),(0; 2),A,thong_hieu,"y\' = 3x^2 - 3 < 0 ⇔ -1 < x < 1","Xét dấu tam thức bậc hai trong trái ngoài cùng"\r\n';
        const blob = new Blob([sampleCsv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "mau-nhap-cau-hoi-mathviz.csv";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast("Đã tải file mẫu CSV (UTF-8).", "success");
      });
    }
    if (bulkSampleBtn && bulkTextarea) {
      bulkSampleBtn.addEventListener("click", () => {
        bulkTextarea.value =
          "Câu 1: Đạo hàm của hàm số y = x^3 - 3x^2 + 2 là:\n" +
          "A. y' = 3x^2 - 6x   B. y' = 3x^2 + 6x   C. y' = x^2 - 6x   D. y' = 3x^2 - 3x\n" +
          "Đáp án: A | Mức độ: Nhận biết | Giải: Áp dụng công thức (x^n)' = n.x^(n-1).\n\n" +
          "Câu 2: Hàm số y = x^3 - 3x + 1 nghịch biến trên khoảng nào sau đây?\n" +
          "A. (-1; 1)   B. (1; +∞)   C. (-∞; -1)   D. (0; 2)\n" +
          "Đáp án: A | Mức độ: Thông hiểu | Giải: y' = 3x^2 - 3 < 0 khi -1 < x < 1.\n\n" +
          "Câu 3: Giá trị cực tiểu của hàm số y = x^4 - 2x^2 + 3 là:\n" +
          "A. 3   B. 2   C. 1   D. 0\n" +
          "Đáp án: B | Mức độ: Vận dụng | Giải: Đạt cực tiểu tại x = ±1 nên y_CT = 1 - 2 + 3 = 2.";
        bulkTextarea.dispatchEvent(new Event("input"));
      });
    }
    if (bulkSaveBtn) {
      bulkSaveBtn.addEventListener("click", async () => {
        if (!parsedBulkItems.length) return;
        const topicId = bulkTopicSelect ? bulkTopicSelect.value : "t-12-01";
        const lessonId = bulkLessonSelect ? bulkLessonSelect.value : "";
        const dangBai = bulkDangSelect ? bulkDangSelect.value : "tim_cuc_tri";
        const topic = allTopics.find((t) => t.id === topicId);
        const authorId = getCurrentTeacherId();
        bulkSaveBtn.disabled = true;
        try {
          for (let i = 0; i < parsedBulkItems.length; i++) {
            const item = parsedBulkItems[i];
            await API.create("questions", {
              topicId,
              lessonId,
              grade: topic ? topic.grade : 12,
              dangBai,
              difficulty: item.difficulty || "thong_hieu",
              content: item.content,
              options: item.options,
              correctAnswer: item.correctAnswer,
              answer: item.correctAnswer,
              tip: item.tip || "",
              trap: "",
              explanation: item.explanation || "",
              status: "active",
              isDeleted: false,
              authorId,
            });
          }
          showToast(`Đã nhập nhanh ${parsedBulkItems.length} câu hỏi vào ngân hàng!`, "success");
          closeModal(bulkModal);
          await loadData();
        } catch (err) {
          console.error(err);
          showToast("Lỗi khi lưu hàng loạt: " + err.message, "error");
        } finally {
          bulkSaveBtn.disabled = false;
        }
      });
    }

    listContainer.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const action = btn.getAttribute("data-action");
      if (action === "edit") {
        openEditModal(id, false);
      } else if (action === "duplicate") {
        openEditModal(id, true);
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
    if (filterLesson) filterLesson.addEventListener("change", resetQbAndRender);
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
        if (filterLesson) filterLesson.value = "all";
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
    const pdfExamModal = document.getElementById("pdf-exam-modal");
    if (!examListEl || !examForm) return;

    bindModalCloseEvents(examModal);
    bindModalCloseEvents(gradeModal);
    bindModalCloseEvents(pdfExamModal);

    // Clear PDF preview iframe when modal closes to prevent Chromium compositor overlay
    if (pdfExamModal) {
      const clearPreviewOnClose = () => {
        const f = document.getElementById("t-pdf-preview-frame");
        if (f && !pdfExamModal.classList.contains("is-open")) {
          f.src = "about:blank";
        }
      };
      pdfExamModal.querySelectorAll("[data-modal-close]").forEach((b) => b.addEventListener("click", clearPreviewOnClose));
      pdfExamModal.addEventListener("click", (e) => {
        if (e.target === pdfExamModal) clearPreviewOnClose();
      });
    }

    const kpiOpen = document.getElementById("kpi-exam-open");
    const kpiPdfCount = document.getElementById("kpi-pdf-exam-count");
    const kpiAttempts = document.getElementById("kpi-exam-attempts");
    const kpiPending = document.getElementById("kpi-exam-pending");

    const examIdInput = document.getElementById("exam-id");
    const examTitleInput = document.getElementById("exam-title");
    const examTopicSelect = document.getElementById("exam-topic");
    const examLessonSelect = document.getElementById("exam-lesson");
    const examDurationInput = document.getElementById("exam-duration");
    const examStatusSelect = document.getElementById("exam-status");
    const examModalHeading = document.getElementById("exam-form-heading");

    const examCntNb = document.getElementById("exam-cnt-nb");
    const examCntTh = document.getElementById("exam-cnt-th");
    const examCntVd = document.getElementById("exam-cnt-vd");
    const btnGenMatrix = document.getElementById("btn-generate-exam-matrix");
    const qPickerSearch = document.getElementById("exam-q-picker-search");
    const qPickerCount = document.getElementById("exam-q-picker-count");
    const qPickerList = document.getElementById("exam-q-picker-list");

    const pdfExamListEl = document.getElementById("pdf-exam-list-rows");
    const pdfExamCountBadge = document.getElementById("pdf-exam-count-badge");
    const pdfExamPaginationEl = document.getElementById("pdf-exam-pagination");
    const pdfExamFilterSearch = document.getElementById("pdf-exam-filter-search");
    const pdfExamFilterGrade = document.getElementById("pdf-exam-filter-grade");
    const pdfExamFilterKey = document.getElementById("pdf-exam-filter-key");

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

    const attemptSearchInput = document.getElementById("attempt-search-input");
    const attemptStatusFilter = document.getElementById("attempt-status-filter");
    const attemptClassFilter = document.getElementById("attempt-class-filter");
    const attemptMasteryFilter = document.getElementById("attempt-mastery-filter");
    const attemptCountBadge = document.getElementById("attempt-count-badge");
    const attemptPaginationEl = document.getElementById("attempt-pagination");

    let allExams = [];
    let allAttempts = [];
    let allTopics = [];
    let allLessons = [];
    let allUsers = [];
    let allPdfExams = [];
    let allQuestions = [];
    let examPage = 1;
    let pdfExamPage = 1;
    let attemptPage = 1;
    const EXAM_PAGE_SIZE = 15;
    const PDF_EXAM_PAGE_SIZE = 10;
    const ATTEMPT_PAGE_SIZE = 15;
    let selectedExamQIds = new Set();

    function shuffleCopy(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
      }
      return a;
    }

    function getCandidateQuestionsForExam() {
      const chosenTopic = examTopicSelect ? examTopicSelect.value : "0";
      const chosenLesson = examLessonSelect ? examLessonSelect.value : "";
      let pool = allQuestions.filter((q) => q.difficulty !== "van_dung_cao" && q.status !== "archived" && !q.isDeleted);
      if (chosenLesson) {
        const byLesson = pool.filter((q) => String(q.lessonId || "") === String(chosenLesson));
        if (byLesson.length > 0) return byLesson;
      }
      if (chosenTopic && chosenTopic !== "0") {
        const byTopic = pool.filter((q) => String(q.topicId || "") === String(chosenTopic));
        if (byTopic.length > 0) return byTopic;
      }
      return pool;
    }

    function renderQuestionPicker() {
      if (!qPickerList) return;
      if (qPickerCount) qPickerCount.textContent = `Đã chọn: ${selectedExamQIds.size} câu`;
      const kw = (qPickerSearch ? qPickerSearch.value : "").trim().toLowerCase();
      const pool = getCandidateQuestionsForExam();
      // Keep already-selected questions visible even if topic changed
      const extraSelected = allQuestions.filter(
        (q) => selectedExamQIds.has(q.id) && !pool.some((p) => p.id === q.id)
      );
      const combined = extraSelected.concat(pool).filter((q) => {
        if (!kw) return true;
        return `${q.content} ${q.dangBai || ""} ${q.difficulty || ""}`.toLowerCase().includes(kw);
      });

      if (combined.length === 0) {
        qPickerList.innerHTML = `<p class="text-muted text-note m-0">Không có câu hỏi nào khớp chuyên đề / bộ lọc.</p>`;
        return;
      }
      qPickerList.innerHTML = combined
        .slice(0, 60)
        .map((q) => {
          const checked = selectedExamQIds.has(q.id);
          return `
            <label class="exam-q-pick-item ${checked ? "is-selected" : ""}">
              <input type="checkbox" data-pick-qid="${escapeHtml(q.id)}" ${checked ? "checked" : ""} />
              <div>
                <div>${escapeHtml(q.content)}</div>
                <div class="text-note text-muted">
                  ${escapeHtml(DIFF_LABELS[q.difficulty] || q.difficulty)} • ĐA: <strong>${escapeHtml(q.correctAnswer || q.answer || "A")}</strong>
                  ${q.lessonId ? ` • ${escapeHtml(String(q.lessonId).toUpperCase())}` : ""}
                </div>
              </div>
            </label>`;
        })
        .join("");
    }

    function generateMatrixSelection() {
      const nb = Math.max(0, Number(examCntNb ? examCntNb.value : 5) || 0);
      const th = Math.max(0, Number(examCntTh ? examCntTh.value : 5) || 0);
      const vd = Math.max(0, Number(examCntVd ? examCntVd.value : 5) || 0);
      const pool = getCandidateQuestionsForExam();
      const pickByDiff = (diff, count) => {
        const sub = shuffleCopy(pool.filter((q) => q.difficulty === diff));
        return sub.slice(0, count);
      };
      const chosen = [
        ...pickByDiff("nhan_biet", nb),
        ...pickByDiff("thong_hieu", th),
        ...pickByDiff("van_dung", vd),
      ];
      // Fill shortfall if needed from remaining pool
      const desiredTotal = nb + th + vd;
      if (chosen.length < desiredTotal) {
        const chosenSet = new Set(chosen.map((q) => q.id));
        const rem = shuffleCopy(pool.filter((q) => !chosenSet.has(q.id)));
        chosen.push(...rem.slice(0, desiredTotal - chosen.length));
      }
      selectedExamQIds = new Set(chosen.map((q) => q.id));
      renderQuestionPicker();
      showToast(`Đã rút ngẫu nhiên ${selectedExamQIds.size} câu hỏi theo ma trận!`, "success");
    }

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
      const pdfCount = allPdfExams.filter((p) => !p.isDeleted && p.status !== "cancelled").length;
      const pendingCount = allAttempts.filter((a) => a.status === "pending_review").length;
      if (kpiOpen) kpiOpen.textContent = String(openCount);
      if (kpiPdfCount) kpiPdfCount.textContent = String(pdfCount);
      if (kpiAttempts) kpiAttempts.textContent = String(allAttempts.length);
      if (kpiPending) kpiPending.textContent = String(pendingCount);
    }

    function populateTopics() {
      if (examTopicSelect) {
        examTopicSelect.innerHTML =
          allTopics
            .filter((t) => !t.isDeleted && t.status === "active")
            .map((t) => `<option value="${escapeHtml(t.id)}">Lớp ${escapeHtml(t.grade)} — ${escapeHtml(t.title)}</option>`)
            .join("") + `<option value="0">Tổng hợp toàn chương trình</option>`;
      }
      if (examLessonSelect) {
        examLessonSelect.innerHTML =
          `<option value="">-- Không gắn riêng bài học --</option>` +
          allLessons
            .filter((l) => !l.isDeleted)
            .map((l) => `<option value="${escapeHtml(l.id)}">[Lớp ${escapeHtml(l.grade || 12)}] ${escapeHtml(l.title)}</option>`)
            .join("");
      }
      if (attemptClassFilter) {
        const classes = Array.from(
          new Set(allUsers.filter((u) => u.role === "student" && u.className).map((u) => u.className))
        ).sort();
        const prev = attemptClassFilter.value || "all";
        attemptClassFilter.innerHTML =
          `<option value="all">Tất cả các lớp</option>` +
          classes.map((c) => `<option value="${escapeHtml(c)}">Lớp ${escapeHtml(c)}</option>`).join("");
        attemptClassFilter.value = classes.includes(prev) ? prev : "all";
      }
    }

    function renderPdfExamList() {
      if (!pdfExamListEl) return;
      const kw = (pdfExamFilterSearch ? pdfExamFilterSearch.value : "").trim().toLowerCase();
      const gVal = pdfExamFilterGrade ? pdfExamFilterGrade.value : "all";
      const kVal = pdfExamFilterKey ? pdfExamFilterKey.value : "all";

      const filtered = allPdfExams.filter((p) => {
        if (gVal !== "all" && String(p.grade || "") !== String(gVal)) return false;
        if (kVal === "has_key" && !p.hasAnswerKey) return false;
        if (kVal === "missing_key" && p.hasAnswerKey) return false;
        if (kw) {
          const hay = `${p.title} ${p.school || ""} ${p.examCode || ""} ${p.id}`.toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });

      if (pdfExamCountBadge) pdfExamCountBadge.textContent = `${filtered.length} đề PDF`;

      const totalPages = Math.max(1, Math.ceil(filtered.length / PDF_EXAM_PAGE_SIZE));
      if (pdfExamPage > totalPages) pdfExamPage = totalPages;
      const startIdx = (pdfExamPage - 1) * PDF_EXAM_PAGE_SIZE;
      const slice = filtered.slice(startIdx, startIdx + PDF_EXAM_PAGE_SIZE);

      if (slice.length === 0) {
        pdfExamListEl.innerHTML = `<p class="text-muted text-note">Không tìm thấy đề thi thử PDF khớp bộ lọc.</p>`;
      } else {
        pdfExamListEl.innerHTML = slice
          .map((p) => {
            const isCancelled = p.status === "cancelled" || p.isDeleted;
            const st = p.structure || {};
            const p1 = st.part1 != null ? st.part1 : (p.answerKey?.part1?.length || 0);
            const p2 = st.part2 != null ? st.part2 : (p.answerKey?.part2?.length || 0);
            const p3 = st.part3 != null ? st.part3 : (p.answerKey?.part3?.length || 0);
            const keyBadge = p.hasAnswerKey
              ? `<span class="badge badge-success">Tự chấm (${Number(p.maxAutoScore || 10).toFixed(1)}đ)</span>`
              : `<span class="badge badge-warning">Thiếu đáp án</span>`;
            const mockHref = `./mock-exam.html?pdfExamId=${encodeURIComponent(p.id)}`;
            return `
              <article class="list-row">
                <div>
                  <div class="list-row-title">${escapeHtml(p.title)}${p.examCode ? ` (Mã ${escapeHtml(p.examCode)})` : ""}</div>
                  <div class="list-row-meta">
                    Lớp ${escapeHtml(p.grade || 12)} • ${escapeHtml(p.term || "Thi thử")} • ${p1} TN + ${p2} Đ/S + ${p3} TLN • ${escapeHtml(p.durationMinute || 90)} phút
                    ${String(p.pdfPath || "").startsWith("idb://") ? " • 📄 File PDF tải từ máy" : ""}
                  </div>
                </div>
                <div class="list-row-actions btn-group-wrap">
                  ${keyBadge}
                  <a class="btn btn-secondary btn-sm" href="${mockHref}" target="_blank" rel="noopener">👁️ Thi thử</a>
                  <button type="button" class="btn btn-outline btn-sm" data-pdf-action="edit" data-id="${escapeHtml(p.id)}">${p.hasAnswerKey ? "Sửa / Đáp án" : "✏️ Điền đáp án"}</button>
                  <button type="button" class="btn ${isCancelled ? "btn-outline" : "btn-danger"} btn-sm" data-pdf-action="toggle" data-id="${escapeHtml(p.id)}">${isCancelled ? "Mở lại" : "Hủy mềm"}</button>
                </div>
              </article>`;
          })
          .join("");
      }

      if (pdfExamPaginationEl) {
        if (totalPages <= 1) {
          pdfExamPaginationEl.classList.add("is-hidden");
        } else {
          pdfExamPaginationEl.classList.remove("is-hidden");
          const endIdx = Math.min(filtered.length, startIdx + PDF_EXAM_PAGE_SIZE);
          pdfExamPaginationEl.innerHTML = `
            <span class="text-note text-muted">Hiển thị ${startIdx + 1}–${endIdx} / ${filtered.length} đề PDF (Trang ${pdfExamPage}/${totalPages})</span>
            <div class="flex gap-2">
              <button type="button" class="btn btn-outline btn-sm" data-pdf-page="${pdfExamPage - 1}" ${pdfExamPage <= 1 ? "disabled" : ""}>← Trang trước</button>
              <button type="button" class="btn btn-outline btn-sm" data-pdf-page="${pdfExamPage + 1}" ${pdfExamPage >= totalPages ? "disabled" : ""}>Trang sau →</button>
            </div>
          `;
        }
      }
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

      renderPdfExamList();

      if (attemptListEl) {
        const masteryFilter = attemptMasteryFilter ? attemptMasteryFilter.value : "all";
        const statusFilter = attemptStatusFilter ? attemptStatusFilter.value : "all";
        const classFilter = attemptClassFilter ? attemptClassFilter.value : "all";
        const searchKw = (attemptSearchInput ? attemptSearchInput.value : "").trim().toLowerCase();

        const visibleAttempts = allAttempts.filter((att) => {
          const stu = allUsers.find((u) => u.id === att.studentId);
          if (masteryFilter !== "all" && evalAttemptMastery(att).level !== masteryFilter) return false;
          if (statusFilter === "pending" && att.status !== "pending_review" && att.teacherFeedback) return false;
          if (statusFilter === "pending" && att.status === "graded" && att.teacherFeedback) return false;
          if (statusFilter === "graded" && (!att.teacherFeedback && att.status !== "graded")) return false;
          if (classFilter !== "all" && (!stu || stu.className !== classFilter)) return false;
          if (searchKw) {
            const ex = allExams.find((e) => e.id === att.examId);
            const pdf = allPdfExams.find((p) => p.id === att.examId);
            const hay = `${stu ? stu.fullName : att.studentId} ${att.examTitle || (ex ? ex.title : pdf ? pdf.title : att.examId)}`.toLowerCase();
            if (!hay.includes(searchKw)) return false;
          }
          return true;
        });

        if (attemptCountBadge) attemptCountBadge.textContent = `${visibleAttempts.length} bài nộp`;

        const totalAttPages = Math.max(1, Math.ceil(visibleAttempts.length / ATTEMPT_PAGE_SIZE));
        if (attemptPage > totalAttPages) attemptPage = totalAttPages;
        const attStart = (attemptPage - 1) * ATTEMPT_PAGE_SIZE;
        const attSlice = visibleAttempts.slice(attStart, attStart + ATTEMPT_PAGE_SIZE);

        if (attSlice.length === 0) {
          attemptListEl.innerHTML = `<p class="text-muted text-note">Không có bài nộp nào khớp bộ lọc hiện tại.</p>`;
        } else {
          attemptListEl.innerHTML = attSlice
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
                      ${escapeHtml(stu ? stu.fullName : att.studentId)}${stu && stu.className ? ` (${escapeHtml(stu.className)})` : ""} — ${Number(att.score).toFixed(2)} điểm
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

        if (attemptPaginationEl) {
          if (totalAttPages <= 1) {
            attemptPaginationEl.classList.add("is-hidden");
          } else {
            attemptPaginationEl.classList.remove("is-hidden");
            const attEnd = Math.min(visibleAttempts.length, attStart + ATTEMPT_PAGE_SIZE);
            attemptPaginationEl.innerHTML = `
              <span class="text-note text-muted">Hiển thị ${attStart + 1}–${attEnd} / ${visibleAttempts.length} bài nộp (Trang ${attemptPage}/${totalAttPages})</span>
              <div class="flex gap-2">
                <button type="button" class="btn btn-outline btn-sm" data-att-page="${attemptPage - 1}" ${attemptPage <= 1 ? "disabled" : ""}>← Trang trước</button>
                <button type="button" class="btn btn-outline btn-sm" data-att-page="${attemptPage + 1}" ${attemptPage >= totalAttPages ? "disabled" : ""}>Trang sau →</button>
              </div>
            `;
          }
        }
      }
    }

    async function loadData() {
      setSectionState(statesSection, listPanels, "loading");
      try {
        const [exams, attempts, topics, lessons, users, pdfExams, questions] = await Promise.all([
          API.getAll("exams", { includeDeleted: true }),
          API.getAll("attempts", { includeDeleted: true }),
          API.getAll("topics", { includeDeleted: true }),
          API.getAll("lessons", { includeDeleted: true }),
          API.getAll("users", { includeDeleted: true }),
          API.getAll("pdfExams", { includeDeleted: true }),
          API.getAll("questions", { includeDeleted: false }),
        ]);
        allExams = exams;
        allAttempts = attempts;
        allTopics = topics;
        allLessons = lessons || [];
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
      if (examModalHeading) examModalHeading.textContent = "Tạo đề luyện mới (Ma trận & Chọn câu hỏi)";
      populateTopics();
      selectedExamQIds = new Set();
      if (qPickerSearch) qPickerSearch.value = "";
      generateMatrixSelection();
      openModal(examModal);
    }

    function openEditExamModal(id) {
      const ex = allExams.find((item) => item.id === id);
      if (!ex) return;
      clearFormErrors(examForm);
      if (examIdInput) examIdInput.value = ex.id;
      if (examModalHeading) examModalHeading.textContent = "Chỉnh sửa đề luyện & Danh sách câu hỏi";
      populateTopics();
      if (examTitleInput) examTitleInput.value = ex.title || "";
      if (examTopicSelect) examTopicSelect.value = ex.topicId || "0";
      if (examLessonSelect) examLessonSelect.value = ex.lessonId || "";
      if (examDurationInput) examDurationInput.value = ex.durationMinute != null ? ex.durationMinute : 0;
      if (examStatusSelect) examStatusSelect.value = ex.status || "published";
      selectedExamQIds = new Set(Array.isArray(ex.questionIds) ? ex.questionIds : []);
      if (qPickerSearch) qPickerSearch.value = "";
      renderQuestionPicker();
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

    if (btnGenMatrix) btnGenMatrix.addEventListener("click", generateMatrixSelection);
    if (qPickerSearch) qPickerSearch.addEventListener("input", renderQuestionPicker);
    if (examTopicSelect) examTopicSelect.addEventListener("change", renderQuestionPicker);
    if (examLessonSelect) examLessonSelect.addEventListener("change", renderQuestionPicker);
    if (qPickerList) {
      qPickerList.addEventListener("change", (e) => {
        const cb = e.target.closest("input[data-pick-qid]");
        if (!cb) return;
        const qid = cb.getAttribute("data-pick-qid");
        if (cb.checked) selectedExamQIds.add(qid);
        else selectedExamQIds.delete(qid);
        const item = cb.closest(".exam-q-pick-item");
        if (item) item.classList.toggle("is-selected", cb.checked);
        if (qPickerCount) qPickerCount.textContent = `Đã chọn: ${selectedExamQIds.size} câu`;
      });
    }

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
      const pickedIds = Array.from(selectedExamQIds);
      if (pickedIds.length === 0) {
        showToast("Vui lòng chọn ít nhất 1 câu hỏi (hoặc bấm Rút ngẫu nhiên).", "warning");
        valid = false;
      }
      if (!valid) return;

      const examStatus = examStatusSelect ? examStatusSelect.value : "published";
      const chosenTopicId = examTopicSelect ? examTopicSelect.value : "0";
      const chosenLessonId = examLessonSelect ? examLessonSelect.value : "";
      const matchedTopic = allTopics.find((t) => String(t.id) === String(chosenTopicId));
      const payload = {
        title,
        topicId: chosenTopicId,
        lessonId: chosenLessonId || undefined,
        grade: matchedTopic ? matchedTopic.grade : 12,
        durationMinute: duration,
        isUntimed: duration === 0,
        questionIds: pickedIds,
        status: examStatus,
        isDeleted: examStatus === "cancelled",
      };

      try {
        const id = examIdInput ? examIdInput.value : "";
        if (id) {
          await API.update("exams", id, payload);
          showToast(`Đã cập nhật đề luyện (${pickedIds.length} câu)!`, "success");
        } else {
          await API.create("exams", { ...payload, authorId: getCurrentTeacherId() });
          showToast(`Đã tạo đề luyện mới (${pickedIds.length} câu) thành công!`, "success");
        }
        closeModal(examModal);
        await loadData();
      } catch (err) {
        console.error(err);
        showToast("Lỗi lưu đề thi: " + err.message, "error");
      }
    });

    // ==================== PDF EXAM 2025 BUILDER ====================
    const pdfBuilderState = {
      editId: "",
      pdfPath: "",
      pdfBlob: null,
      pdfArrayBuffer: null,
      pdfFileName: "",
      c1: 12,
      c2: 4,
      c3: 6,
      p1: {},
      p2: {},
      p3: {},
    };

    const tPdfDropzone = document.getElementById("t-pdf-dropzone");
    const tPdfInput = document.getElementById("t-pdf-input");
    const tPdfFileBadge = document.getElementById("t-pdf-file-badge");
    const tPdfUrlInput = document.getElementById("t-pdf-url");
    const tPdfPreviewEmpty = document.getElementById("t-pdf-preview-empty");
    const tPdfPreviewFrame = document.getElementById("t-pdf-preview-frame");
    const tPdfModalHeading = document.getElementById("pdf-exam-modal-heading");
    const tPdfTitle = document.getElementById("t-pdf-title");
    const tPdfGrade = document.getElementById("t-pdf-grade");
    const tPdfTerm = document.getElementById("t-pdf-term");
    const tPdfCode = document.getElementById("t-pdf-code");
    const tPdfDuration = document.getElementById("t-pdf-duration");
    const tPdfC1 = document.getElementById("t-pdf-c1");
    const tPdfC2 = document.getElementById("t-pdf-c2");
    const tPdfC3 = document.getElementById("t-pdf-c3");
    const tPdfScoreSummary = document.getElementById("t-pdf-score-summary");
    const tPdfKeyProgress = document.getElementById("t-pdf-key-progress");
    const tPdfAnswerGrid = document.getElementById("t-pdf-answer-grid");
    const tPdfQuickPaste = document.getElementById("t-pdf-quick-paste");
    const btnTPdfApplyPaste = document.getElementById("btn-t-pdf-apply-paste");
    const btnTPdfScan = document.getElementById("btn-t-pdf-scan");
    const btnTPdfFillSample = document.getElementById("btn-t-pdf-fill-sample");
    const btnTPdfClear = document.getElementById("btn-t-pdf-clear");
    const btnTPdfSave = document.getElementById("btn-t-pdf-save");

    function calcPdfScoreMeta() {
      const { c1, c2, c3 } = pdfBuilderState;
      const isPureMcq = c1 > 0 && c2 === 0 && c3 === 0;
      const p1Step = isPureMcq ? Math.round((10 / c1) * 1000) / 1000 : 0.25;
      const maxAuto = Math.round((c1 * p1Step + c2 * 1.0 + c3 * 0.5) * 100) / 100;
      return { isPureMcq, p1Step, maxAuto };
    }

    function updatePdfBuilderSummary() {
      const { c1, c2, c3, p1, p2, p3 } = pdfBuilderState;
      const total = c1 + c2 + c3;
      let filled = 0;
      for (let i = 0; i < c1; i++) if (p1[i]) filled++;
      for (let i = 0; i < c2; i++) {
        const o = p2[i] || {};
        if (o.a && o.b && o.c && o.d) filled++;
      }
      for (let i = 0; i < c3; i++) if ((p3[i] || "").trim() !== "") filled++;

      if (tPdfKeyProgress) {
        tPdfKeyProgress.textContent = `Đã điền: ${filled} / ${total}`;
        tPdfKeyProgress.className = "badge " + (filled === total && total > 0 ? "badge-success" : "badge-primary");
      }
      const { isPureMcq, p1Step, maxAuto } = calcPdfScoreMeta();
      if (tPdfScoreSummary) {
        tPdfScoreSummary.innerHTML = `
          <span><strong>Cấu trúc:</strong> ${c1} TN + ${c2} Đ/S + ${c3} TLN (${total} câu)</span>
          <span><strong>Thang điểm:</strong> ${maxAuto.toFixed(2).replace(/\.00$/, "")}đ ${isPureMcq ? `(${p1Step}đ/TN)` : "(0,25 / 1,0 / 0,5đ)"}</span>
        `;
      }
    }

    function renderPdfBuilderGrid() {
      if (!tPdfAnswerGrid) return;
      const { c1, c2, c3, p1, p2, p3 } = pdfBuilderState;
      let html = "";
      if (c1 > 0) {
        html += `<div class="tpdf-part-title">Phần I — Trắc nghiệm (${c1} câu)</div><div class="tpdf-mcq-grid">`;
        for (let i = 0; i < c1; i++) {
          const cur = p1[i] || "";
          html += `
            <div class="tpdf-mcq-row ${cur ? "is-filled" : ""}" id="tpdf-p1-r-${i}">
              <strong>Câu ${i + 1}</strong>
              <div class="flex gap-1">
                ${["A", "B", "C", "D"]
                  .map((o) => `<button type="button" class="tpdf-key-btn ${cur === o ? "is-selected" : ""}" data-tp1="${i}" data-v="${o}">${o}</button>`)
                  .join("")}
              </div>
            </div>`;
        }
        html += `</div>`;
      }
      if (c2 > 0) {
        html += `<div class="tpdf-part-title">Phần II — Đúng / Sai (${c2} câu × 4 ý)</div>`;
        for (let i = 0; i < c2; i++) {
          const o = p2[i] || {};
          html += `
            <div class="tpdf-tf-card">
              <div class="flex items-center justify-between">
                <strong class="text-note">Câu ${i + 1}</strong>
                <span class="badge badge-neutral">${["a", "b", "c", "d"].filter((s) => o[s]).length}/4 ý</span>
              </div>
              <div class="tpdf-tf-subs">
                ${["a", "b", "c", "d"]
                  .map(
                    (s) => `
                  <div class="tpdf-tf-sub">
                    <strong>${s})</strong>
                    <div class="flex gap-1">
                      <button type="button" class="tpdf-key-btn ${o[s] === "Đ" ? "is-d" : ""}" data-tp2="${i}" data-s="${s}" data-v="Đ">Đ</button>
                      <button type="button" class="tpdf-key-btn ${o[s] === "S" ? "is-s" : ""}" data-tp2="${i}" data-s="${s}" data-v="S">S</button>
                    </div>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>`;
        }
      }
      if (c3 > 0) {
        html += `<div class="tpdf-part-title">Phần III — Trả lời ngắn (${c3} câu)</div><div class="tpdf-short-grid">`;
        for (let i = 0; i < c3; i++) {
          const v = p3[i] || "";
          html += `
            <div class="form-group">
              <label class="form-label" for="tpdf-p3-${i}">Câu ${i + 1}</label>
              <input id="tpdf-p3-${i}" type="text" class="form-control" value="${escapeHtml(v)}" placeholder="VD: 23,2" data-tp3="${i}" />
            </div>`;
        }
        html += `</div>`;
      }
      tPdfAnswerGrid.innerHTML = html || `<p class="text-muted text-note">Nhập số câu > 0 ở ít nhất một phần.</p>`;
      updatePdfBuilderSummary();
    }

    async function showPdfInBuilderFrame(srcUrl, label) {
      if (!tPdfPreviewFrame || !tPdfPreviewEmpty) return;
      if (srcUrl) {
        const resolved = srcUrl.startsWith("idb://") && global.MathVizPdfTools
          ? await global.MathVizPdfTools.resolvePdfUrl(srcUrl)
          : srcUrl;
        if (resolved) {
          tPdfPreviewEmpty.classList.add("is-hidden");
          tPdfPreviewFrame.classList.remove("is-hidden");
          tPdfPreviewFrame.src = resolved;
          if (tPdfFileBadge && label) {
            tPdfFileBadge.textContent = label;
            tPdfFileBadge.className = "badge badge-success";
          }
          return;
        }
      }
      tPdfPreviewFrame.src = "about:blank";
      tPdfPreviewFrame.classList.add("is-hidden");
      tPdfPreviewEmpty.classList.remove("is-hidden");
      if (tPdfFileBadge) tPdfFileBadge.classList.add("is-hidden");
    }

    async function openPdfExamBuilder(existingId) {
      if (!pdfExamModal) return;
      const existing = existingId ? allPdfExams.find((x) => String(x.id) === String(existingId)) : null;
      pdfBuilderState.editId = existing ? existing.id : "";
      pdfBuilderState.pdfBlob = null;
      pdfBuilderState.pdfArrayBuffer = null;
      pdfBuilderState.pdfFileName = "";
      pdfBuilderState.pdfPath = existing ? (existing.pdfPath || existing.pdfUrl || "") : "";
      pdfBuilderState.p1 = {};
      pdfBuilderState.p2 = {};
      pdfBuilderState.p3 = {};

      if (tPdfModalHeading) {
        tPdfModalHeading.textContent = existing
          ? `Cập nhật đề PDF & Đáp án: ${existing.title}`
          : "Nhập đề thi PDF mới & Cấu hình đáp án 2025";
      }
      if (tPdfTitle) tPdfTitle.value = existing ? (existing.title || "") : "";
      if (tPdfGrade) tPdfGrade.value = String(existing ? (existing.grade || 12) : 12);
      if (tPdfTerm) tPdfTerm.value = existing ? (existing.term || "Cuối kỳ 2") : "Cuối kỳ 2";
      if (tPdfCode) tPdfCode.value = existing ? (existing.examCode || "101") : "101";
      if (tPdfDuration) tPdfDuration.value = String(existing ? (existing.durationMinute || 90) : 90);
      if (tPdfUrlInput) tPdfUrlInput.value = existing && !String(pdfBuilderState.pdfPath).startsWith("idb://") ? pdfBuilderState.pdfPath : "";
      if (tPdfQuickPaste) tPdfQuickPaste.value = "";

      const ak = (existing && existing.answerKey) || {};
      const st = (existing && existing.structure) || {};
      pdfBuilderState.c1 = st.part1 != null ? Number(st.part1) : (Array.isArray(ak.part1) ? ak.part1.length : 12);
      pdfBuilderState.c2 = st.part2 != null ? Number(st.part2) : (Array.isArray(ak.part2) ? ak.part2.length : 4);
      pdfBuilderState.c3 = st.part3 != null ? Number(st.part3) : (Array.isArray(ak.part3) ? ak.part3.length : 6);

      if (Array.isArray(ak.part1)) ak.part1.forEach((v, i) => { if (v) pdfBuilderState.p1[i] = String(v).toUpperCase(); });
      if (Array.isArray(ak.part2)) {
        ak.part2.forEach((arr, i) => {
          if (Array.isArray(arr) && arr.length === 4) {
            pdfBuilderState.p2[i] = {
              a: arr[0] === "D" ? "Đ" : arr[0],
              b: arr[1] === "D" ? "Đ" : arr[1],
              c: arr[2] === "D" ? "Đ" : arr[2],
              d: arr[3] === "D" ? "Đ" : arr[3],
            };
          }
        });
      }
      if (Array.isArray(ak.part3)) ak.part3.forEach((v, i) => { if (v != null) pdfBuilderState.p3[i] = String(v); });

      if (tPdfC1) tPdfC1.value = String(pdfBuilderState.c1);
      if (tPdfC2) tPdfC2.value = String(pdfBuilderState.c2);
      if (tPdfC3) tPdfC3.value = String(pdfBuilderState.c3);

      renderPdfBuilderGrid();
      openModal(pdfExamModal);
      await showPdfInBuilderFrame(pdfBuilderState.pdfPath, existing ? "✓ Đề PDF có sẵn" : "");
    }

    document.querySelectorAll("[data-open-pdf-exam-modal]").forEach((btn) => {
      btn.addEventListener("click", () => openPdfExamBuilder(""));
    });

    async function handlePdfExamFile(file) {
      if (!file || !/\.pdf$/i.test(file.name)) {
        showToast("Vui lòng chọn tệp định dạng .pdf.", "warning");
        return;
      }
      pdfBuilderState.pdfBlob = file;
      pdfBuilderState.pdfArrayBuffer = await file.arrayBuffer();
      pdfBuilderState.pdfFileName = file.name;
      pdfBuilderState.pdfPath = "";
      if (tPdfUrlInput) tPdfUrlInput.value = "";
      if (tPdfTitle && !tPdfTitle.value.trim()) {
        tPdfTitle.value = file.name.replace(/\.pdf$/i, "").replace(/[-_]+/g, " ");
      }
      const objUrl = URL.createObjectURL(file);
      await showPdfInBuilderFrame(objUrl, `✓ ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`);
      showToast(`Đã nạp file đề PDF "${file.name}"!`, "success");
    }

    if (tPdfDropzone && tPdfInput) {
      tPdfDropzone.addEventListener("click", () => tPdfInput.click());
      tPdfDropzone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          tPdfInput.click();
        }
      });
      tPdfDropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        tPdfDropzone.classList.add("is-dragover");
      });
      tPdfDropzone.addEventListener("dragleave", () => tPdfDropzone.classList.remove("is-dragover"));
      tPdfDropzone.addEventListener("drop", async (e) => {
        e.preventDefault();
        tPdfDropzone.classList.remove("is-dragover");
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) await handlePdfExamFile(f);
      });
      tPdfInput.addEventListener("change", async () => {
        const f = tPdfInput.files && tPdfInput.files[0];
        if (f) await handlePdfExamFile(f);
        tPdfInput.value = "";
      });
    }

    if (tPdfUrlInput) {
      tPdfUrlInput.addEventListener("change", async () => {
        const url = tPdfUrlInput.value.trim();
        pdfBuilderState.pdfPath = url;
        pdfBuilderState.pdfBlob = null;
        await showPdfInBuilderFrame(url, url ? "✓ Link PDF ngoài" : "");
      });
    }

    document.querySelectorAll("[data-tpdf-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [a, b, c] = btn.getAttribute("data-tpdf-preset").split(",").map(Number);
        pdfBuilderState.c1 = a;
        pdfBuilderState.c2 = b;
        pdfBuilderState.c3 = c;
        if (tPdfC1) tPdfC1.value = String(a);
        if (tPdfC2) tPdfC2.value = String(b);
        if (tPdfC3) tPdfC3.value = String(c);
        renderPdfBuilderGrid();
      });
    });

    const syncPdfCounts = () => {
      pdfBuilderState.c1 = Math.max(0, Math.min(60, Number(tPdfC1 ? tPdfC1.value : 0) || 0));
      pdfBuilderState.c2 = Math.max(0, Math.min(10, Number(tPdfC2 ? tPdfC2.value : 0) || 0));
      pdfBuilderState.c3 = Math.max(0, Math.min(20, Number(tPdfC3 ? tPdfC3.value : 0) || 0));
      renderPdfBuilderGrid();
    };
    [tPdfC1, tPdfC2, tPdfC3].forEach((el) => {
      if (el) {
        el.addEventListener("input", syncPdfCounts);
        el.addEventListener("change", syncPdfCounts);
      }
    });

    if (tPdfAnswerGrid) {
      tPdfAnswerGrid.addEventListener("click", (e) => {
        const b1 = e.target.closest("[data-tp1]");
        if (b1) {
          const i = Number(b1.getAttribute("data-tp1"));
          const v = b1.getAttribute("data-v");
          pdfBuilderState.p1[i] = v;
          const row = document.getElementById(`tpdf-p1-r-${i}`);
          if (row) {
            row.classList.add("is-filled");
            row.querySelectorAll("[data-tp1]").forEach((x) => x.classList.toggle("is-selected", x.getAttribute("data-v") === v));
          }
          updatePdfBuilderSummary();
          return;
        }
        const b2 = e.target.closest("[data-tp2]");
        if (b2) {
          const i = Number(b2.getAttribute("data-tp2"));
          const s = b2.getAttribute("data-s");
          const v = b2.getAttribute("data-v");
          if (!pdfBuilderState.p2[i]) pdfBuilderState.p2[i] = {};
          pdfBuilderState.p2[i][s] = v;
          renderPdfBuilderGrid();
        }
      });
      tPdfAnswerGrid.addEventListener("input", (e) => {
        const inp = e.target.closest("[data-tp3]");
        if (!inp) return;
        pdfBuilderState.p3[Number(inp.getAttribute("data-tp3"))] = inp.value;
        updatePdfBuilderSummary();
      });
    }

    if (btnTPdfApplyPaste) {
      btnTPdfApplyPaste.addEventListener("click", () => {
        if (!global.MathVizPdfTools) return;
        const map = global.MathVizPdfTools.parseQuickAnswerString(tPdfQuickPaste ? tPdfQuickPaste.value : "", pdfBuilderState.c1);
        const count = Object.keys(map).length;
        if (count === 0) {
          showToast("Không nhận diện được đáp án. VD: 1A 2B 3C 4D hoặc ABCD...", "warning");
          return;
        }
        Object.assign(pdfBuilderState.p1, map);
        renderPdfBuilderGrid();
        showToast(`Đã điền nhanh ${count} đáp án Phần I!`, "success");
      });
    }

    if (btnTPdfScan) {
      btnTPdfScan.addEventListener("click", async () => {
        if (!pdfBuilderState.pdfArrayBuffer || !global.MathVizPdfTools) {
          showToast("Hãy tải file PDF từ máy trước khi quét bảng đáp án.", "warning");
          return;
        }
        try {
          const res = await global.MathVizPdfTools.scanAnswerKeyFromPdf(pdfBuilderState.pdfArrayBuffer, pdfBuilderState.c1);
          const count = Object.keys(res.map).length;
          if (count > 0) {
            Object.assign(pdfBuilderState.p1, res.map);
            renderPdfBuilderGrid();
            showToast(`Quét thành công ${count} đáp án Phần I từ PDF!`, "success");
          } else {
            showToast("Không thấy bảng đáp án trong PDF. Hãy bấm chọn hoặc dán đáp án bên dưới.", "warning");
          }
        } catch (err) {
          showToast("Lỗi quét PDF: " + err.message, "error");
        }
      });
    }

    if (btnTPdfFillSample) {
      btnTPdfFillSample.addEventListener("click", () => {
        const opts = ["A", "B", "C", "D"];
        for (let i = 0; i < pdfBuilderState.c1; i++) pdfBuilderState.p1[i] = opts[i % 4];
        for (let i = 0; i < pdfBuilderState.c2; i++) {
          pdfBuilderState.p2[i] = { a: "Đ", b: i % 2 === 0 ? "S" : "Đ", c: "Đ", d: "S" };
        }
        for (let i = 0; i < pdfBuilderState.c3; i++) {
          pdfBuilderState.p3[i] = String((i + 1) * 2.5).replace(".", ",");
        }
        renderPdfBuilderGrid();
        showToast("Đã điền bộ đáp án mẫu cho toàn bộ các câu.", "success");
      });
    }

    if (btnTPdfClear) {
      btnTPdfClear.addEventListener("click", () => {
        pdfBuilderState.p1 = {};
        pdfBuilderState.p2 = {};
        pdfBuilderState.p3 = {};
        renderPdfBuilderGrid();
        showToast("Đã xóa toàn bộ đáp án đang chọn.", "info");
      });
    }

    if (btnTPdfSave) {
      btnTPdfSave.addEventListener("click", async () => {
        const title = (tPdfTitle ? tPdfTitle.value : "").trim();
        if (title.length < 4) {
          showToast("Vui lòng nhập tên đề thi PDF (tối thiểu 4 ký tự).", "warning");
          return;
        }
        const { c1, c2, c3, p1, p2, p3 } = pdfBuilderState;
        if (c1 + c2 + c3 === 0) {
          showToast("Đề thi phải có ít nhất 1 câu hỏi.", "warning");
          return;
        }

        const missing = [];
        for (let i = 0; i < c1; i++) if (!p1[i]) missing.push(`P1-C${i + 1}`);
        for (let i = 0; i < c2; i++) {
          const o = p2[i] || {};
          if (!o.a || !o.b || !o.c || !o.d) missing.push(`P2-C${i + 1}`);
        }
        for (let i = 0; i < c3; i++) if (!(p3[i] || "").trim()) missing.push(`P3-C${i + 1}`);
        if (missing.length > 0) {
          showToast(`Còn ${missing.length} câu chưa chọn đáp án (${missing.slice(0, 4).join(", ")}...). Hãy điền đủ hoặc bấm "Điền mẫu".`, "warning");
          return;
        }

        let storedPath = (tPdfUrlInput ? tPdfUrlInput.value.trim() : "") || pdfBuilderState.pdfPath;
        if (pdfBuilderState.pdfBlob && global.MathVizPdfTools) {
          const idbKey = "idb://pdf-exam-" + Date.now();
          await global.MathVizPdfTools.saveBlob(idbKey, pdfBuilderState.pdfBlob);
          storedPath = idbKey;
        }
        if (!storedPath) {
          showToast("Vui lòng chọn file đề PDF từ máy hoặc dán link PDF.", "warning");
          return;
        }

        const part1 = Array.from({ length: c1 }, (_, i) => p1[i]);
        const part2 = Array.from({ length: c2 }, (_, i) => [p2[i].a, p2[i].b, p2[i].c, p2[i].d]);
        const part3 = Array.from({ length: c3 }, (_, i) => p3[i].trim());
        const { isPureMcq, p1Step, maxAuto } = calcPdfScoreMeta();

        const payload = {
          title,
          grade: Number(tPdfGrade ? tPdfGrade.value : 12),
          term: tPdfTerm ? tPdfTerm.value : "Cuối kỳ 2",
          examCode: (tPdfCode ? tPdfCode.value : "101").trim() || "101",
          durationMinute: Number(tPdfDuration ? tPdfDuration.value : 90) || 90,
          pdfPath: storedPath,
          hasAnswerKey: true,
          maxAutoScore: maxAuto,
          customPart1Score: isPureMcq ? p1Step : null,
          structure: { part1: c1, part2: c2, part3: c3, hasEssay: maxAuto < 10 },
          answerKey: { part1, part2, part3 },
          note: `Cấu hình bởi Giáo viên (${c1} TN + ${c2} Đ/S + ${c3} TLN — tối đa ${maxAuto}đ tự động).`,
          status: "published",
          isDeleted: false,
        };

        try {
          if (pdfBuilderState.editId) {
            await API.update("pdfExams", pdfBuilderState.editId, payload);
            showToast(`Đã cập nhật đáp án & cấu trúc cho "${title}"!`, "success");
          } else {
            await API.create("pdfExams", { ...payload, authorId: getCurrentTeacherId(), school: "Giáo viên biên soạn" });
            showToast(`Đã xuất bản đề PDF "${title}" — sẵn sàng chấm tự động ở trang Thi thử!`, "success");
          }
          if (tPdfPreviewFrame) tPdfPreviewFrame.src = "about:blank";
          closeModal(pdfExamModal);
          await loadData();
        } catch (err) {
          console.error(err);
          showToast("Lỗi lưu đề PDF: " + err.message, "error");
        }
      });
    }

    if (pdfExamListEl) {
      pdfExamListEl.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-pdf-action]");
        if (!btn) return;
        const id = btn.getAttribute("data-id");
        const act = btn.getAttribute("data-pdf-action");
        if (act === "edit") {
          await openPdfExamBuilder(id);
        } else if (act === "toggle") {
          const item = allPdfExams.find((p) => String(p.id) === String(id));
          if (!item) return;
          const isCancelled = item.status === "cancelled" || item.isDeleted;
          const applyToggle = async () => {
            await API.softDelete("pdfExams", id, isCancelled ? "published" : "cancelled");
            showToast(isCancelled ? "Đã mở lại đề PDF." : "Đã hủy mềm đề PDF an toàn.", isCancelled ? "success" : "warning");
            await loadData();
          };
          if (!isCancelled && global.MathVizUI && typeof global.MathVizUI.openConfirmModal === "function") {
            global.MathVizUI.openConfirmModal({
              title: "Xác nhận hủy mềm đề PDF",
              message: `Bạn có chắc chắn muốn ẩn đề PDF "${item.title}" khỏi trang thi thử? Có thể mở lại bất cứ lúc nào.`,
              confirmText: "Hủy mềm đề PDF",
              onConfirm: applyToggle,
            });
          } else {
            await applyToggle();
          }
        }
      });
    }

    const resetPdfPageAndRender = () => {
      pdfExamPage = 1;
      renderPdfExamList();
    };
    if (pdfExamFilterSearch) pdfExamFilterSearch.addEventListener("input", resetPdfPageAndRender);
    if (pdfExamFilterGrade) pdfExamFilterGrade.addEventListener("change", resetPdfPageAndRender);
    if (pdfExamFilterKey) pdfExamFilterKey.addEventListener("change", resetPdfPageAndRender);
    if (pdfExamPaginationEl) {
      pdfExamPaginationEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-pdf-page]");
        if (!btn || btn.disabled) return;
        pdfExamPage = Math.max(1, Number(btn.getAttribute("data-pdf-page")) || 1);
        renderPdfExamList();
      });
    }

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
    const resetAttemptPageAndRender = () => {
      attemptPage = 1;
      renderLists();
    };
    if (examFilterSearch) examFilterSearch.addEventListener("input", resetExamPageAndRender);
    if (examFilterGrade) examFilterGrade.addEventListener("change", resetExamPageAndRender);
    if (examFilterStatus) examFilterStatus.addEventListener("change", resetExamPageAndRender);
    if (attemptSearchInput) attemptSearchInput.addEventListener("input", resetAttemptPageAndRender);
    if (attemptStatusFilter) attemptStatusFilter.addEventListener("change", resetAttemptPageAndRender);
    if (attemptClassFilter) attemptClassFilter.addEventListener("change", resetAttemptPageAndRender);
    if (attemptMasteryFilter) attemptMasteryFilter.addEventListener("change", resetAttemptPageAndRender);
    if (attemptPaginationEl) {
      attemptPaginationEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-att-page]");
        if (!btn || btn.disabled) return;
        attemptPage = Math.max(1, Number(btn.getAttribute("data-att-page")) || 1);
        renderLists();
      });
    }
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
    const classFilterEl = document.getElementById("stats-class-filter");
    const gradeFilterEl = document.getElementById("stats-grade-filter");
    const examFilterEl = document.getElementById("stats-exam-filter");
    const missingCountBadge = document.getElementById("stats-missing-count");
    const missingRowsEl = document.getElementById("stats-missing-rows");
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

    function populateStatsFilters() {
      const students = allUsers.filter((u) => u.role === "student" && !u.isDeleted);
      if (classFilterEl) {
        const classes = Array.from(new Set(students.map((s) => s.className).filter(Boolean))).sort();
        classFilterEl.innerHTML =
          `<option value="all">Tất cả các lớp (${classes.length})</option>` +
          classes.map((c) => `<option value="${escapeHtml(c)}">Lớp ${escapeHtml(c)}</option>`).join("");
      }
      if (examFilterEl) {
        const usedIds = Array.from(new Set(allAttempts.map((a) => a.examId).filter(Boolean)));
        examFilterEl.innerHTML =
          `<option value="all">Tất cả đề luyện &amp; thi thử (${usedIds.length})</option>` +
          usedIds
            .map((eid) => {
              const sampleAtt = allAttempts.find((a) => a.examId === eid);
              return `<option value="${escapeHtml(eid)}">${escapeHtml(resolveExamTitle(sampleAtt || { examId: eid }))}</option>`;
            })
            .join("");
      }
    }

    function getFilteredAttempts() {
      const clsVal = classFilterEl ? classFilterEl.value : "all";
      const grdVal = gradeFilterEl ? gradeFilterEl.value : "all";
      const exVal = examFilterEl ? examFilterEl.value : "all";
      return allAttempts.filter((a) => {
        const stu = allUsers.find((u) => u.id === a.studentId);
        if (clsVal !== "all" && (!stu || stu.className !== clsVal)) return false;
        if (grdVal !== "all") {
          const stuGrade = stu ? String(stu.grade || (stu.className ? stu.className.slice(0, 2) : "")) : "";
          if (stuGrade !== String(grdVal)) return false;
        }
        if (exVal !== "all" && String(a.examId || "") !== String(exVal)) return false;
        return true;
      });
    }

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

    function getStudentRows(attemptsSource) {
      const src = attemptsSource || getFilteredAttempts();
      const grouped = {};
      src.forEach((a) => {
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

    function renderLessonMastery(attemptsSource) {
      if (!lessonMasteryEl) return;
      const src = attemptsSource || getFilteredAttempts();
      const byExam = {};
      src.forEach((a) => {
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

    function renderMissingStudents(attemptsSource) {
      if (!missingRowsEl) return;
      const clsVal = classFilterEl ? classFilterEl.value : "all";
      const grdVal = gradeFilterEl ? gradeFilterEl.value : "all";
      const submittedIds = new Set((attemptsSource || []).map((a) => String(a.studentId)));
      const missing = allUsers.filter((u) => {
        if (u.role !== "student" || u.isDeleted || u.status === "disabled") return false;
        if (clsVal !== "all" && u.className !== clsVal) return false;
        if (grdVal !== "all") {
          const g = String(u.grade || (u.className ? u.className.slice(0, 2) : ""));
          if (g !== String(grdVal)) return false;
        }
        return !submittedIds.has(String(u.id));
      });
      if (missingCountBadge) missingCountBadge.textContent = `${missing.length} HS chưa làm`;
      if (missing.length === 0) {
        missingRowsEl.innerHTML = `<p class="text-muted text-note">🎉 Toàn bộ học sinh trong nhóm đang lọc đều đã nộp bài!</p>`;
        return;
      }
      missingRowsEl.innerHTML = missing
        .map(
          (u) => `
          <article class="list-row">
            <div>
              <div class="list-row-title">${escapeHtml(u.fullName || u.name || u.id)} (${escapeHtml(u.className || "Chưa rõ lớp")})</div>
              <div class="list-row-meta">Email: ${escapeHtml(u.email || "—")} • Chưa có bài nộp khớp bộ lọc hiện tại</div>
            </div>
            <div class="list-row-actions">
              <span class="badge badge-warning">Chưa nộp bài</span>
            </div>
          </article>`
        )
        .join("");
    }

    function renderStats() {
      if (allAttempts.length === 0) {
        setSectionState(statesSection, [chartCard, ...listPanels], "empty");
        return;
      }
      setSectionState(statesSection, [chartCard, ...listPanels], "ready");

      const filteredAttempts = getFilteredAttempts();
      renderMissingStudents(filteredAttempts);

      const scores = filteredAttempts.map((a) => Number(a.score));
      const avg = scores.length ? scores.reduce((s, v) => s + v, 0) / scores.length : 0;
      const goodPct = scores.length ? Math.round((scores.filter((s) => s >= 6.5).length / scores.length) * 100) : 0;
      const studentRows = getStudentRows(filteredAttempts);
      const weakCount = studentRows.filter((r) => r.isWeak).length;

      if (kpiAvg) kpiAvg.textContent = avg.toFixed(2);
      if (kpiGood) kpiGood.textContent = goodPct + "%";
      if (kpiWeak) kpiWeak.textContent = weakCount + " HS";
      if (kpiTotal) kpiTotal.textContent = String(filteredAttempts.length);

      renderChart(scores);
      renderLessonMastery(filteredAttempts);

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
              <div class="list-row-actions btn-group-wrap">
                <span class="badge ${r.overall.badgeClass}">${escapeHtml(r.overall.shortLabel)}</span>
                <a class="btn btn-outline btn-sm" href="./exam-manager.html">Xem bài nộp</a>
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
        populateStatsFilters();
        renderStats();
      } catch (err) {
        console.error("[class-stats]", err);
        setSectionState(statesSection, [chartCard, ...listPanels], "error");
      }
    }

    if (filterSelect) filterSelect.addEventListener("change", renderStats);
    if (classFilterEl) classFilterEl.addEventListener("change", renderStats);
    if (gradeFilterEl) gradeFilterEl.addEventListener("change", renderStats);
    if (examFilterEl) examFilterEl.addEventListener("change", renderStats);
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
