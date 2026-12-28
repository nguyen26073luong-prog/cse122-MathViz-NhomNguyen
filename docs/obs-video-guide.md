# Hướng Dẫn Quay Video OBS (Mục 18), Checklist & Phát Hành Mốc 3 / Mốc 4 — MathViz THPT

> Áp dụng cho **Task T3.4 (LMS #95)** — **Mốc 3 (hạn 23:59 03/01/2027)** và **Mốc 4 (hạn 23:59 15/01/2027)** trên `vietcodedi.id.vn/student/projects/44`.

---

## 1. Yêu cầu kỹ thuật khi quay bằng OBS Studio

- **Độ phân giải**: `1920×1080` (hoặc tối thiểu `1280×720`), `30 FPS`, định dạng xuất **`.mp4`** (H.264).
- **Hình ảnh & Âm thanh**: Bật **Webcam hiển thị rõ khuôn mặt** ở góc màn hình (không che code/nút chính) + **Micro thu giọng nói rõ ràng**, ít tạp âm.
- **Tính liền mạch**: Quay liền mạch **không cắt ghép** trong suốt 7 bước. Cỡ chữ VS Code tối thiểu `14–16px`, trình duyệt zoom `100%`.
- **Chuẩn bị trước khi bấm Record**:
  1. Chạy local server bằng `npx serve . -l 5500` (hoặc `python -m http.server 5500`).
  2. Mở sẵn tab **Figma** (`https://www.figma.com/design/xaDHgBzoBp1xAEh41m9g5l`), tab **Web** (`http://localhost:5500/page/index.html`), **VS Code** và **GitHub repo**.
  3. Mở DevTools (`F12` → tab **Console**) xác nhận **0 lỗi đỏ**.

---

## 2. Kịch bản chuẩn 7 bước (Mục 18 đề bài — gợi ý 3–5 phút/video)

| Bước | Thời lượng | Nội dung bắt buộc phải thể hiện |
|---|---|---|
| **1. Khuôn mặt + giọng nói** | ~20s | Chào giảng viên, nêu rõ **Họ tên, MSSV, vai trò (SV1/SV2/SV3)** và tên màn hình/file đang chứng minh. |
| **2. Mở Figma** | ~25s | Chỉ đúng frame thiết kế màn hình tương ứng trên Figma, nêu bố cục chính và trạng thái Loading/Empty/Error. |
| **3. Mở Code HTML/CSS/JS** | ~30s | Mở đúng file HTML trong `page/`, CSS (`css/style.css`, `css/responsive.css`) và file JS phụ trách (`pages-student.js`, `math-viz*.js`, `api.js`, `main.js`, `pages-manage.js`). |
| **4. Giải thích logic cốt lõi** | ~60–90s | Demo chạy thật trên trình duyệt kèm giải thích 1–2 hàm quan trọng (tính toán đồ thị, validation, RBAC, Modal/Toast, Soft-Delete, lọc/sắp xếp, chấm điểm...). |
| **5. Sửa 1 chi tiết trực tiếp tại chỗ** | ~30–45s | Sửa trực tiếp 1 chi tiết nhỏ trong code (tiêu đề, badge, màu/khoảng cách, logic validation hoặc giá trị mặc định) → `Ctrl+S` → `F5` trình duyệt cho thấy thay đổi ngay (hoàn nguyên lại nếu không giữ thay đổi). |
| **6. Commit GitHub** | ~25s | Chạy `git status`, `git diff`, `git add`, `git commit -m "..."` (hoặc mở commit/PR thật của màn hình đó trên GitHub chứng minh lịch sử đóng góp chính chủ). |
| **7. Chứng minh làm lại được** | ~30s | Thực hiện lại trực tiếp 1 thao tác cốt lõi (thêm/lọc/chấm điểm/đổi tham số/mở mobile `390×844` bấm `☰`) và giải thích ngắn gọn tại sao hoạt động như vậy. |

---

## 3. Checklist 18 Video OBS & Quy tắc đặt tên bắt buộc

> **Quy tắc đặt tên**: `SV<số>-<STT 2 chữ số>-<tên-màn-hình>.mp4` (không dấu, không khoảng trắng).

### 3.1. SV1 — Nguyễn Xuân Quân (8 video: `SV1-01` → `SV1-08`)
| Hoàn thành | Tên tệp video | Màn hình / Chức năng | File code chính & Logic cần giải thích | Gợi ý sửa trực tiếp tại chỗ (Bước 5) |
|---|---|---|---|---|
| [ ] | `SV1-01-index.mp4` | Trang chủ (`page/index.html`) | `js/math-viz-g12.js`, `initIndexPage()` — đồ thị bậc 3 `#heroGraph`, 4 slider `a, b, c, d`, nạp KPI | Đổi giá trị mặc định `sliderC` hoặc nhãn nút CTA |
| [ ] | `SV1-02-topics.mp4` | Danh sách chuyên đề (`page/topics.html`) | `initTopicsPage()` — nạp 24 chương GDPT 2018, lọc lớp/phân môn, chế độ Khách **"Xem lộ trình"** | Đổi placeholder `#searchInput` hoặc nhãn badge |
| [ ] | `SV1-03-sample-library.mp4` | Thư viện đề mẫu (`page/sample-library.html`) | `initSampleLibraryPage()` — 60 đề PDF, lọc `GK1/CK1/GK2/CK2`, CTA kèm `?pdfExamId=` | Đổi nhãn nút CTA hoặc số lượng hiển thị |
| [ ] | `SV1-04-lesson-view.mp4` | Học bài tương tác (`page/lesson-view.html`) | `js/math-viz*.js`, `js/modules/lesson-view.js` — 78 công cụ 2D/3D, xoay khối chóp 3D | Đổi màu đường cong hoặc góc xoay mặc định 3D |
| [ ] | `SV1-05-quiz-taking.mp4` | Làm đề luyện (`page/quiz-taking.html`) | `initQuizPage()` — đồng hồ đếm ngược, chấm tức thì, lưu `attempts`, **"Làm lại câu sai"** | Đổi thời lượng mặc định đồng hồ đếm ngược |
| [ ] | `SV1-06-mock-exam.mp4` | Thi thử toàn đề (`page/mock-exam.html`) | `initMockExamPage()` — Chế độ 1 (PDF 3 phần + `#page=solutionPage`) & Chế độ 2 (50 câu + OMR) | Đổi số câu mỗi trang hoặc nhãn chế độ |
| [ ] | `SV1-07-my-progress.mp4` | Bảng điểm & Tiến độ (`page/my-progress.html`) | `initProgressPage()` — 4 KPI thật, biểu đồ cột, tỷ lệ đúng & hiển thị `teacherFeedback` | Đổi ngưỡng màu badge tỷ lệ đúng hoặc tiêu đề |
| [ ] | `SV1-08-formula-sheet.mp4` | Bảng công thức (`page/formula-sheet.html`) | `initFormulaPage()` — 24 công thức / 6 nhóm, tìm kiếm, ghim lưu `localStorage` | Đổi nhãn nút ghim (`☆ Ghim` / `Đã ghim`) |

### 3.2. SV2 — Hoàng Trần Phương (4 video: `SV2-01` → `SV2-04`)
| Hoàn thành | Tên tệp video | Màn hình / Chức năng | File code chính & Logic cần giải thích | Gợi ý sửa trực tiếp tại chỗ (Bước 5) |
|---|---|---|---|---|
| [ ] | `SV2-01-lesson-editor.mp4` | Soạn bài giảng (`page/lesson-editor.html`) | `js/api.js`, `js/pages-manage.js` — CRUD bài giảng, thanh công cụ ký hiệu Toán, trạng thái Đóng (`closed`) | Đổi placeholder hoặc thêm 1 ký hiệu Toán mẫu |
| [ ] | `SV2-02-question-bank.mp4` | Ngân hàng câu hỏi (`page/question-bank.html`) | `js/pages-manage.js` — CRUD câu hỏi, gắn Mẹo/Bẫy, lưu trữ mềm (`archived`) không xóa cứng | Đổi nhãn badge độ khó hoặc thông báo Toast |
| [ ] | `SV2-03-exam-manager.mp4` | Quản lý đề & Chấm (`page/exam-manager.html`) | `js/pages-manage.js` — tạo/hủy mềm đề (`cancelled`), chấm phản hồi `teacherFeedback` đồng bộ HS | Đổi nội dung gợi ý nhận xét phản hồi |
| [ ] | `SV2-04-class-stats.mp4` | Thống kê lớp (`page/class-stats.html`) | `js/pages-manage.js` — KPI lớp, biểu đồ phổ điểm 0–10 SVG, lọc học sinh yếu `< 5.0` | Đổi tiêu đề biểu đồ hoặc ngưỡng tô màu cảnh báo |

### 3.3. SV3 — Lương Vũ Đức Nguyên (6 video: `SV3-01` → `SV3-06`)
| Hoàn thành | Tên tệp video | Màn hình / Chức năng | File code chính & Logic cần giải thích | Gợi ý sửa trực tiếp tại chỗ (Bước 5) |
|---|---|---|---|---|
| [ ] | `SV3-01-admin-dashboard.mp4` | Bảng điều khiển Admin (`page/admin-dashboard.html`) | `js/pages-manage.js` — 4 KPI tính từ dữ liệu thật, duyệt nhanh GV `pending`, duyệt/từ chối chuyên đề `pending`, Modal cấu hình | Đổi tiêu đề hoặc thông báo Toast khi duyệt |
| [ ] | `SV3-02-admin-users.mp4` | Quản lý tài khoản (`page/admin-users.html`) | `js/pages-manage.js` — tìm/lọc, Modal Thêm/Sửa/Phân quyền (không `prompt`), `softDelete` (`disabled`/`active`) | Đổi placeholder tìm kiếm hoặc nhãn nút mở lại |
| [ ] | `SV3-03-admin-topics.mp4` | Quản lý chuyên đề (`page/admin-topics.html`) | `js/pages-manage.js` — lọc lớp/phân môn, Modal Thêm/Sửa, hủy/khôi phục mềm, đảo thứ tự `order` (`↑`/`↓`) | Đổi giá trị số bài giảng mặc định khi mở Modal thêm |
| [ ] | `SV3-04-login-register.mp4` | Đăng nhập & Đăng ký (`page/login.html`, `page/register.html`) | `js/main.js` (`initRBAC`), `js/pages-manage.js` — `?next=`, chặn `pending`/`disabled`, ẩn khối lớp khi chọn GV | Đổi câu thông báo lỗi validation hoặc gợi ý mật khẩu |
| [ ] | `SV3-05-forgot-errors.mp4` | Quên mật khẩu & Trang lỗi (`forgot-password.html`, `403.html`, `404.html`) | `js/main.js` — RBAC chuyển hướng `403.html`, `404.html` tự nhận diện trang chủ theo vai trò | Đổi dòng mô tả hướng dẫn trên `403.html` / `404.html` |
| [ ] | `SV3-06-auth-profile.mp4` | Hồ sơ cá nhân & Core `main.js` (`page/profile.html`) | `js/main.js` (`escapeHtml`, `showToast`, Modal, Sidebar `☰` mobile `390×844`) & cập nhật hồ sơ thật | Đổi thông báo Toast khi lưu hồ sơ thành công |

---

## 4. Hướng dẫn SV3 Merge `dev → main`, Triển khai Demo & Nộp Báo Cáo

### 4.1. Merge `dev → main` (chỉ SV3 thực hiện)
Sau khi PR của nhánh `docs/t3-4-release-and-ai-report` được **1 thành viên Approve** và merge vào `dev`:
```powershell
git checkout main
git pull origin main
git merge --no-ff dev -m "release(v1.0.0): merge dev -> main for Milestone 3 & 4"
git tag -a v1.0.0 -m "MathViz THPT v1.0.0 — Milestone 3 & 4 Release"
git push origin main --tags
```
*(Hoặc tạo Pull Request `dev → main` trên GitHub, review checklist 0 lỗi console/network, bấm **Create a merge commit** rồi gắn tag `v1.0.0`.)*

### 4.2. Triển khai bản Demo công khai (chọn 1 nền tảng — khuyến nghị GitHub Pages hoặc Vercel)
- **Cách 1 — GitHub Pages (miễn phí, trực tiếp từ repo)**:
  1. Vào **GitHub Repo → Settings → Pages**.
  2. Mục **Build and deployment → Source**: chọn **Deploy from a branch**.
  3. Chọn nhánh **`main`**, thư mục **`/ (root)`** → bấm **Save**.
  4. Chờ ~1–2 phút sẽ nhận link công khai: `https://nguyen26073luong-prog.github.io/cse122-MathViz-NhomNguyen/` (nhờ `index.html` ở gốc tự chuyển hướng sang `./page/index.html`).
- **Cách 2 — Vercel**:
  1. Đăng nhập `vercel.com` → **Add New Project** → chọn repo `cse122-MathViz-NhomNguyen`.
  2. **Framework Preset**: `Other`, **Root Directory**: `./`, **Production Branch**: `main` → bấm **Deploy** (tự nhận cấu hình `serve.json` với `{"cleanUrls": false}`).
- **Cách 3 — Netlify**:
  1. Đăng nhập `app.netlify.com` → **Add new site → Import an existing project** → chọn repo GitHub.
  2. **Branch to deploy**: `main`, để trống Build command, **Publish directory**: `.` → bấm **Deploy site**.

> **Lưu ý kiểm tra sau khi Deploy**: Mở link công khai ở chế độ ẩn danh, đăng nhập đủ 3 tài khoản demo (`quan.12a1@thpt.edu.vn`, `phuong.gv@mathviz.edu.vn`, `admin@mathviz.edu.vn` / `123456`), nhấn `F12` kiểm tra **0 lỗi console / 0 lỗi 404** và thu nhỏ `390×844` kiểm tra menu mobile `☰`.

### 4.3. Mẫu nội dung nộp Mốc 3 (hạn 23:59 03/01/2027) & Mốc 4 (hạn 23:59 15/01/2027)
Nộp tại: `https://vietcodedi.id.vn/student/projects/44`

```text
[BÁO CÁO NỘP MỐC 3 & MỐC 4 — BTL-03: MATHVIZ THPT (NHÓM NGUYÊN)]

1. Thông tin nhóm:
   - SV1: Nguyễn Xuân Quân — Khách (3 màn hình) & Học sinh (5 màn hình), 78 công cụ 2D/3D
   - SV2: Hoàng Trần Phương — Giáo viên (4 màn hình), db.json, js/api.js, QA chéo T2.4
   - SV3 (Nhóm trưởng): Lương Vũ Đức Nguyên (MSSV: 2551261061) — Design System, Auth/Shared (6 màn hình), Admin (3 màn hình), js/main.js, tích hợp & phát hành

2. Liên kết nghiệm thu:
   - GitHub Repository (nhánh main, tag v1.0.0): https://github.com/nguyen26073luong-prog/cse122-MathViz-NhomNguyen
   - Bản Demo công khai: <DÁN LINK GITHUB PAGES / VERCEL / NETLIFY>
   - Thiết kế Figma: https://www.figma.com/design/xaDHgBzoBp1xAEh41m9g5l
   - Báo cáo sử dụng AI (Mục 21): https://github.com/nguyen26073luong-prog/cse122-MathViz-NhomNguyen/blob/main/docs/ai-usage-report.md
   - Checklist & Video OBS (Mục 18): <DÁN LINK GOOGLE DRIVE CHỨA ĐỦ 18 VIDEO>

3. Tài khoản demo (mật khẩu chung: 123456):
   - Học sinh: quan.12a1@thpt.edu.vn
   - Giáo viên: phuong.gv@mathviz.edu.vn
   - Quản trị viên: admin@mathviz.edu.vn
   - Giáo viên chờ duyệt (test duyệt nhanh Admin): huong.gv@mathviz.edu.vn

4. Tóm tắt kết quả hoàn thành:
   - 21/21 màn hình (15 nền tảng + 6 dùng chung) + đầy đủ trạng thái Loading/Empty/Success/Error
   - 78 công cụ trực quan hóa Toán 2D/3D (Lớp 10: 27, Lớp 11: 27, Lớp 12: 24)
   - 24 chương GDPT 2018, 60 đề thi PDF 3 phần (17 đề có answerKey, 33 đề có solutionPage), 6 SGK Kết nối tri thức, 50 câu hỏi ngân hàng, 24 công thức (6 nhóm)
   - Phân quyền RBAC, Soft-Delete (không xóa cứng), 0 window.alert/prompt/confirm, Responsive Mobile 390×844 mượt, 0 lỗi console/network.
```
