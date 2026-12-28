# Phân công Công việc Nhóm (Team Assignment) — MathViz THPT

- **Nhóm thực hiện**: Nhóm Nguyên (3 thành viên: **SV1 – Nguyễn Xuân Quân**, **SV2 – Hoàng Trần Phương**, **SV3 – Lương Vũ Đức Nguyên**, MSSV: `2551261061`, Nhóm trưởng)
- **Kho mã nguồn**: `cse122-MathViz-NhomNguyen` (`main`, `dev`, `feature/*`, `docs/*`)

---

## 1. Bảng phân công tổng quát theo Vai trò
| Thành viên | Vai trò phụ trách chính | Nhiệm vụ chéo & Tích hợp |
|---|---|---|
| **SV1 – Nguyễn Xuân Quân** | **Khách (3 màn hình)** & **Học sinh (5 màn hình)** | Thiết kế Design System + Mockup SV1; xây dựng engine **78 công cụ trực quan hóa 2D/3D** (`js/math-viz*.js`); `js/pages-student.js`; kiểm thử Responsive. |
| **SV2 – Hoàng Trần Phương** | **Giáo viên (4 màn hình)** | Thiết kế Mockup SV2 & Schema `db.json` (9 collections); xây dựng Mock API (`js/api.js`); logic 4 màn hình Giáo viên (`js/pages-manage.js`); QA chéo JS/API (`T2.4`). |
| **SV3 – Lương Vũ Đức Nguyên** | **Quản trị viên (3 màn hình)** & **Màn hình dùng chung (Auth/Error)** | Khởi tạo Repo GitHub, bộ khung `docs/`, Design System (`css/*`), `js/main.js` (RBAC, Modal, Toast, Mobile `☰`), Auth/Admin (`js/pages-manage.js`), tổng hợp `docs/ai-usage-report.md`, `docs/obs-video-guide.md`, merge `dev → main` & triển khai Demo. |

---

## 2. Bảng phân công công việc chi tiết
| STT | Mã Task | Công việc & Đầu ra chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|
| 1 | `T1.1` | Thiết kế UI/UX & Figma cho 8 màn hình Khách (`index`, `topics`, `sample-library`) và Học sinh (`lesson-view`, `quiz-taking`, `mock-exam`, `my-progress`, `formula-sheet`) | **SV1 – Nguyễn Xuân Quân** | Hoàn thành |
| 2 | `T1.2` | Code HTML/CSS nhóm màn hình Khách (`index.html`, `topics.html`, `sample-library.html`) + Responsive & tìm kiếm/lọc (PR #8, #10, #11) | **SV1 – Nguyễn Xuân Quân** | Hoàn thành |
| 3 | `T1.3` | Code `lesson-view.html` + Engine vẽ đồ thị hàm số 2D & mô phỏng 3D gồm 78 công cụ (`js/math-viz.js`, `math-viz-g10/11/12.js`, `modules/lesson-view.js` — PR #14) | **SV1 – Nguyễn Xuân Quân** | Hoàn thành |
| 4 | `T1.4` | Code JS luồng Khách & Học sinh (`js/pages-student.js`: `quiz-taking`, `mock-exam` PDF/50 câu, `my-progress`, `formula-sheet` — PR #14) | **SV1 – Nguyễn Xuân Quân** | Hoàn thành |
| 5 | `T2.1` | Thiết kế UI/UX & Figma cho 4 màn hình Giáo viên + Schema `db.json` (9 collections chuẩn GDPT 2018) | **SV2 – Hoàng Trần Phương** | Hoàn thành |
| 6 | `T2.2` | Khởi tạo Mock API (`db.json`, `js/api.js`) hỗ trợ CRUD + Soft-Delete + chế độ `localStorage` / `json-server` (PR #4, #6, #15) | **SV2 – Hoàng Trần Phương** | Hoàn thành |
| 7 | `T2.3` | Code HTML/CSS/JS cho 4 màn hình Giáo viên: `lesson-editor.html`, `question-bank.html`, `exam-manager.html`, `class-stats.html` (PR #15) | **SV2 – Hoàng Trần Phương** | Hoàn thành |
| 8 | `T2.4` | Review chéo & QA JS/API cho SV1 & SV3, đảm bảo 0 lỗi console/network | **SV2 – Hoàng Trần Phương** | Hoàn thành |
| 9 | `T3.1` | Khởi tạo Repo GitHub (`main`, `dev`), bộ khung tài liệu (`README.md`, `docs/*`), thiết kế Figma phần Admin & Dùng chung + System States (PR #1, #2) | **SV3 – Lương Vũ Đức Nguyên** | Hoàn thành |
| 10 | `T3.2` | Xây dựng Design System (`css/style.css`, `css/responsive.css`) + HTML 6 trang dùng chung & 3 trang Admin + System States (PR #5, #9, #12) | **SV3 – Lương Vũ Đức Nguyên** | Hoàn thành |
| 11 | `T3.3` | Xây dựng `serve.json`, `index.html` gốc, `js/main.js` (RBAC, Modal, Toast, Navigation, Mobile `☰`), JS 6 trang Auth/Shared & 3 trang Admin trong `js/pages-manage.js` (PR #13) | **SV3 – Lương Vũ Đức Nguyên** | Hoàn thành |
| 12 | `T3.4` | Viết `docs/ai-usage-report.md`, `docs/obs-video-guide.md`, cập nhật `README.md`/`docs/*`, điều phối quay 18 video OBS, merge `dev → main` & triển khai Demo công khai | **SV3 (chủ trì), SV1, SV2** | Đang hoàn tất phát hành |
