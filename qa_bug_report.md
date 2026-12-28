# Báo cáo Kiểm thử Chéo (QA Bug Report) — Task T2.4 (LMS #91)

- **Dự án:** BTL-03 — MathViz THPT (CSE122 · Nhóm Nguyên)
- **Người thực hiện:** SV2 – Hoàng Trần Phương (`2551261070` / `phuongw035-sys`)
- **Nhánh:** `feature/t2-4-qa-testing` *(tách từ `origin/dev` tại `9351503`)*
- **Ngày kiểm thử:** 28/12/2026
- **Trạng thái tích hợp:** Đã merge đủ **PR #13 (T3.3)**, **PR #14 (T1.3/T1.4)**, **PR #15 (T2.3)** trên `origin/dev`
- **Kết quả tổng thể:** **21/21 màn hình ĐẠT · 0 lỗi Console · 0 lỗi Network**

---

## 1. Lỗi tích hợp phát hiện & đã sửa dứt điểm

| Mã lỗi | Mức độ | Khu vực | Mô tả lỗi | Cách sửa | Trạng thái |
|---|---|---|---|---|---|
| `BUG-001` | **Critical** | 9 trang Auth / Admin / Error | `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `403.html`, `404.html`, `admin-dashboard.html`, `admin-users.html`, `admin-topics.html` thiếu `<script src="../js/api.js"></script>` nên rơi vào fallback API (`mathviz_db_v1` / `mathviz_session`) của `main.js`, tách biệt dữ liệu & session với các trang Khách/HS/GV. | Thêm `<script src="../js/api.js"></script>` trước `../js/main.js` trên cả 9 trang HTML. | **Đã sửa** |
| `BUG-002` | **Critical** | `js/api.js` | Lệch khóa phiên đăng nhập (`mathviz_session_v1` so với `mathviz_session` trong `js/main.js`) gây nguy cơ mất đăng nhập khi chuyển trang, và thiếu các phương thức mà Auth/Admin gọi (`list`, `getConfig`, `saveConfig`, `register`, `requestPasswordReset`, `resetDb`, `clearSession`). | Đồng bộ `SESSION_STORAGE_KEY = "mathviz_session"` và bổ sung đầy đủ phương thức tương thích trong `js/api.js`. | **Đã sửa** |
| `BUG-003` | Info | Môi trường test | Cổng `5500` đang chạy dự án khác (`BookStore`) nên chạy kiểm thử trực tiếp trên `http://localhost:5505/`. Máy test chưa cài `node`/`npx` trong `PATH` nên chưa chạy được `node --check js/*.js` tự động. | Ghi nhận để thành viên có Node.js chạy lại `node --check js/*.js` trước khi demo. | Lưu ý |
| `BUG-004` | Low | Mobile (`390×844`) | Khi sidebar mobile đang mở, `#sidebarOverlay.is-open` phủ lên trên nút `☰`; bấm vào vùng tối overlay vẫn đóng sidebar mượt. | Không chặn thao tác người dùng (có thể tinh chỉnh `z-index` nút đóng ở bản sau). | Theo dõi |

---

## 2. Kiểm tra tĩnh toàn bộ repo
- **21/21 file HTML (`page/*.html`):** `0` inline CSS (`style="..."`), `0` link tương đối `.html` hỏng, **21/21** trang đã nạp đúng `../js/api.js` + `../js/main.js`.
- **`js/*.js` & `js/modules/*.js`:** `0` lần sử dụng `alert()` / `confirm()` / `prompt()`.
- **`db.json`:** Đủ 9 collection (`users`: 8, `topics`: 24, `lessons`: 78 với **78 `vizType` duy nhất**, `questions`: 50, `exams`: 6, `attempts`: 6, `formulas`: 24, `textbooks`: 6, `pdfExams`: 60).

---

## 3. Kết quả kiểm thử trực tiếp 21 màn hình theo 4 vai trò (`http://localhost:5505`)

| Vai trò | Màn hình | HTTP | Điều hướng / Xác minh chính | Console / Network | Kết quả |
|---|---|---:|---|---|---|
| Khách | `page/index.html` | 200 | Render nội dung & đồ thị mẫu đầy đủ | 0 / 0 | **PASS** |
| Khách | `page/topics.html` | 200 | Render danh sách 24 chương | 0 / 0 | **PASS** |
| Khách | `page/sample-library.html` | 200 | Render thư viện đề mẫu | 0 / 0 | **PASS** |
| Khách (Guard) | `page/lesson-view.html` | 200 | Tự chuyển sang `login.html?next=lesson-view.html` | 0 / 0 | **PASS** |
| Học sinh | `page/login.html` | 200 | Đăng nhập `quan.12a1@thpt.edu.vn` → `lesson-view.html` | 0 / 0 | **PASS** |
| Học sinh | `page/lesson-view.html` | 200 | Chọn lớp/chương/78 công cụ, `<canvas>` & slider | 0 / 0 | **PASS** |
| Học sinh | `page/quiz-taking.html` | 200 | 5 câu trắc nghiệm + đồng hồ `15:00` | 0 / 0 | **PASS** |
| Học sinh | `page/mock-exam.html` | 200 | 50 câu / `90:00`, chế độ OMR & đề PDF | 0 / 0 | **PASS** |
| Học sinh | `page/my-progress.html` | 200 | KPI tiến độ (`6.8`, `0 / 77`, `82%`, `Hình học 3D`) | 0 / 0 | **PASS** |
| Học sinh | `page/formula-sheet.html` | 200 | Bảng công thức, tìm kiếm, lọc, ghim | 0 / 0 | **PASS** |
| Học sinh (RBAC) | `page/admin-dashboard.html` | 200 | Bị chặn chuyển sang `403.html` | 0 / 0 | **PASS** |
| Học sinh (RBAC) | `page/lesson-editor.html` | 200 | Bị chặn chuyển sang `403.html` | 0 / 0 | **PASS** |
| Giáo viên | `page/login.html` | 200 | Đăng nhập `phuong.gv@mathviz.edu.vn` → `lesson-editor.html` | 0 / 0 | **PASS** |
| Giáo viên | `page/lesson-editor.html` | 200 | KPI `75 / 2 / 1`, 3 modal mở/đóng mượt | 0 / 0 | **PASS** |
| Giáo viên | `page/question-bank.html` | 200 | KPI `49 / 1 / 100%` | 0 / 0 | **PASS** |
| Giáo viên | `page/exam-manager.html` | 200 | KPI `4 / 6 / 3`, modal chấm bài mở/đóng mượt | 0 / 0 | **PASS** |
| Giáo viên | `page/class-stats.html` | 200 | Biểu đồ SVG 7 cột + lọc `< 5.0` đúng 1 HS (`4.80`) | 0 / 0 | **PASS** |
| Admin | `page/login.html` | 200 | Đăng nhập `admin@mathviz.edu.vn` → `admin-dashboard.html` | 0 / 0 | **PASS** |
| Admin | `page/admin-dashboard.html` | 200 | KPI `8 / 24 / 5 / 6`, hiện 1 GV `pending` | 0 / 0 | **PASS** |
| Admin | `page/admin-users.html` | 200 | Thống kê & bảng người dùng thực | 0 / 0 | **PASS** |
| Admin | `page/admin-topics.html` | 200 | Thống kê & danh sách chuyên đề thực | 0 / 0 | **PASS** |
| Dùng chung | `page/profile.html` | 200 | Hiển thị đúng hồ sơ tài khoản đang đăng nhập | 0 / 0 | **PASS** |
| Dùng chung | `page/register.html` | 200 | Render biểu mẫu đăng ký | 0 / 0 | **PASS** |
| Dùng chung | `page/forgot-password.html` | 200 | Render biểu mẫu khôi phục mật khẩu | 0 / 0 | **PASS** |
| Dùng chung | `page/403.html` & `404.html` | 200 | Render trang lỗi phân quyền & không tìm thấy | 0 / 0 | **PASS** |
| **Mobile `390×844`** | `page/admin-dashboard.html` | 200 | Không tràn ngang (`374.67px`), `☰` mở sidebar, overlay đóng mượt | 0 / 0 | **PASS** |
