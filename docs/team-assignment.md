# Phân công Công việc Nhóm (Team Assignment) — MathViz THPT

- **Nhóm thực hiện**: Nhóm Nguyên (3 thành viên: **SV1 – Nguyễn Xuân Quân**, **SV2 – Hoàng Trần Phương**, **SV3 – Lương Vũ Đức Nguyên**)
- **Kho mã nguồn**: `cse122-MathViz-NhomNguyen` (`main`, `dev`, `feature/*`)

---

## 1. Bảng phân công tổng quát theo Vai trò
| Thành viên | Vai trò phụ trách chính | Nhiệm vụ chéo & Tích hợp |
|---|---|---|
| **SV1 – Nguyễn Xuân Quân** | **Khách (3 màn hình)** & **Học sinh (5 màn hình)** | Thiết kế Design System + Mockup SV1; xây dựng engine vẽ đồ thị & mô phỏng 3D (`Canvas/SVG`); kiểm thử Responsive. |
| **SV2 – Hoàng Trần Phương** | **Giáo viên (4 màn hình)** | Thiết kế Mockup SV2 & Schema `db.json`; khởi tạo Mock API (`js/api.js`); review code JS/API cho SV1 & SV3. |
| **SV3 – Lương Vũ Đức Nguyên** | **Quản trị viên (3 màn hình)** & **Màn hình dùng chung (Auth/Error)** | Khởi tạo Repo GitHub, bộ khung `docs/`, Bảng công việc LMS/Trello; xây dựng điều hướng chung (`js/main.js`), tích hợp & kiểm tra link chéo toàn dự án. |

---

## 2. Bảng phân công công việc chi tiết
| STT | Mã Task | Công việc & Đầu ra chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|
| 1 | `T1.1` | Thiết kế UI/UX & Figma cho 8 màn hình Khách (`index`, `topics`, `sample-library`) và Học sinh (`lesson-view`, `quiz-taking`, `mock-exam`, `my-progress`, `formula-sheet`) + `design/t1-1-design-spec.md` | **SV1 – Nguyễn Xuân Quân** | Hoàn thành |
| 2 | `T1.2` | Code nhóm màn hình Khách (`index.html`, `topics.html`, `sample-library.html`) + Responsive & tìm kiếm/lọc | **SV1 – Nguyễn Xuân Quân** | Chưa bắt đầu |
| 3 | `T1.3` | Code `lesson-view.html` + Engine vẽ đồ thị hàm số 2D & mô phỏng 3D (`js/math-viz.js`) | **SV1 – Nguyễn Xuân Quân** | Chưa bắt đầu |
| 4 | `T1.4` | Code `quiz-taking.html`, `mock-exam.html` (đếm giờ, chấm tức thì, phiếu tô 50 câu), `my-progress.html`, `formula-sheet.html` | **SV1 – Nguyễn Xuân Quân** | Chưa bắt đầu |
| 5 | `T2.1` | Thiết kế UI/UX & Figma cho 4 màn hình Giáo viên + Schema `db.json` (`design/t2-1-design-spec-and-schema.md`) | **SV2 – Hoàng Trần Phương** | Hoàn thành |
| 6 | `T2.2` | Khởi tạo Mock API (`db.json`, `js/api.js`) hỗ trợ CRUD + Soft-Delete + xử lý trạng thái Loading/Empty/Error | **SV2 – Hoàng Trần Phương** | Chưa bắt đầu |
| 7 | `T2.3` | Code 4 màn hình Giáo viên: `lesson-editor.html`, `question-bank.html`, `exam-manager.html`, `class-stats.html` | **SV2 – Hoàng Trần Phương** | Chưa bắt đầu |
| 8 | `T2.4` | Review chéo JS/API cho SV1 & SV3, kiểm tra không có lỗi console | **SV2 – Hoàng Trần Phương** | Chưa bắt đầu |
| 9 | `T3.1` | Khởi tạo Repo GitHub (`main`, `dev`), bộ khung tài liệu (`README.md`, `docs/*`), thiết kế Figma phần Admin & Dùng chung + System States | **SV3 – Lương Vũ Đức Nguyên** | Hoàn thành |
| 10 | `T3.2` | Xây dựng Design System (`css/style.css`), điều hướng & Auth chung (`js/main.js`) + nhóm trang `login`, `register`, `forgot-password`, `profile`, `403`, `404` | **SV3 – Lương Vũ Đức Nguyên** | Chưa bắt đầu |
| 11 | `T3.3` | Code 3 màn hình Quản trị viên: `admin-dashboard.html`, `admin-users.html`, `admin-topics.html` | **SV3 – Lương Vũ Đức Nguyên** | Chưa bắt đầu |
| 12 | `T3.4` | Kiểm thử link điều hướng chéo toàn dự án, tổng hợp `docs/ai-usage-report.md`, merge `dev` → `main` & quay video OBS | **SV1, SV2, SV3** | Chưa bắt đầu |
