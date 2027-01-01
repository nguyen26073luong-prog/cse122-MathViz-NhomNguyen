# MathViz THPT — Hệ thống hỗ trợ giảng dạy và học tập môn Toán THPT

- **Học phần**: Phát triển ứng dụng Web cơ bản — **CSE122**
- **Đề tài**: **BTL-03 — MathViz THPT**
- **Nhóm thực hiện**: **Nhóm Nguyên** — **SV1**: Nguyễn Xuân Quân | **SV2**: Hoàng Trần Phương | **SV3 (Nhóm trưởng)**: Lương Vũ Đức Nguyên (MSSV: `2551261061`)
- **Kho mã nguồn**: https://github.com/nguyen26073luong-prog/cse122-MathViz-NhomNguyen
- **Thiết kế Figma**: https://www.figma.com/design/xaDHgBzoBp1xAEh41m9g5l
- **Bản Demo công khai**: *(Cập nhật link GitHub Pages / Vercel / Netlify sau khi SV3 merge `dev → main`)*

---

## 1. Giới thiệu sản phẩm

**MathViz THPT** là ứng dụng Web nguyên mẫu hỗ trợ giảng dạy và học tập môn Toán THPT (Lớp 10, 11, 12) theo chương trình **GDPT 2018** với định hướng **trực quan hóa kiến thức**:

- **78 công cụ trực quan hóa 2D/3D** (HTML5 Canvas & SVG): **Lớp 10 (27)**, **Lớp 11 (33)**, **Lớp 12 (18)** — kéo thanh trượt hệ số `a, b, c, d` quan sát cực trị/điểm uốn/tiệm cận và xoay khối hình học không gian 3D (`0–360°`).
- **24 chương GDPT 2018** (Lớp 10: 9, Lớp 11: 9, Lớp 12: 6) gắn **6 cuốn SGK Toán THPT – Kết nối tri thức** (siêu dữ liệu trong `data/db.json` collection `textbooks` cùng nội dung cấu trúc 78 bài học trong `data/sgk-g10.json`, `data/sgk-g11.json`, `data/sgk-g12.json` hiển thị bằng KaTeX).
- **Kho 60 đề thi PDF chuẩn cấu trúc 3 phần Bộ GD&ĐT** (20 đề/khối lớp; **60/60 đề** có `answerKey` tự chấm thang 10 và **58/60 đề** có `solutionPage` nhảy thẳng tới lời giải).
- **Ngân hàng 1.171 câu hỏi** & **80 đề thi** (`data/db.json`) gắn **Mẹo giải nhanh & Bẫy thường gặp**, phòng **luyện đề theo bài (15 câu/bài không giới hạn giờ, tự động đồng bộ bài đang học)**, **thi thử đề PDF** (phiếu trả lời 3 phần chấm tự động) và **72 công thức** (`data/formulas.json` — Lớp 10: 27, Lớp 11: 23, Lớp 12: 22; render KaTeX, lọc theo khối lớp & ghim `localStorage`).
- **Phân quyền đa vai trò (RBAC)** và **quy tắc không xóa cứng dữ liệu** (`disabled`, `cancelled`, `closed`, `archived`), không dùng `window.alert/prompt/confirm` (sử dụng Modal `.is-open` và Toast).

---

## 2. Hướng dẫn chạy dự án cục bộ

### Cách 1 — Khuyến nghị (dùng `serve` với `serve.json`)
```bash
npx serve . -l 5500
```
Mở trình duyệt tại **`http://localhost:5500`** (tệp `index.html` gốc tự chuyển hướng sang `./page/index.html`). Tệp `serve.json` ở thư mục gốc đã tắt `cleanUrls` (`{"cleanUrls": false}`) để giữ nguyên đuôi `.html` và tránh lỗi chuyển hướng `301`. *(Trên PowerShell nếu bị chặn `.ps1`, chạy `npx.cmd serve . -l 5500`.)*

### Cách 2 — Dùng Python (không cần Node.js)
```bash
python -m http.server 5500
```

### Tùy chọn chạy kèm JSON Server (Mock REST API)
Mặc định ứng dụng dùng `localStorage` khởi tạo từ `data/db.json`. Nếu muốn chạy API thật trên cổng `3000`:
```bash
npx json-server --watch data/db.json --port 3000
```
Sau đó mở trang kèm tham số **`?api=server`** (ví dụ: `http://localhost:5500/page/index.html?api=server`), hoặc đổi về **`?api=local`** để dùng lại `localStorage`.

---

## 3. Tài khoản demo (mật khẩu chung: `123456`)

| Vai trò | Email đăng nhập | Mật khẩu | Trang đích sau đăng nhập | Ghi chú |
|---|---|---|---|---|
| **Học sinh** | `quan.12a1@thpt.edu.vn` | `123456` | `page/lesson-view.html` | Học sinh lớp 12A1 |
| **Giáo viên** | `phuong.gv@mathviz.edu.vn` | `123456` | `page/lesson-editor.html` | Giáo viên Toán đang hoạt động |
| **Quản trị viên** | `admin@mathviz.edu.vn` | `123456` | `page/admin-dashboard.html` | Toàn quyền duyệt GV, chuyên đề & cấu hình |

> Tài khoản phụ để test luồng **Duyệt nhanh Giáo viên chờ duyệt**: `huong.gv@mathviz.edu.vn` / `123456` (trạng thái `pending`).

---

## 4. Phân công 3 thành viên & Phạm vi màn hình

| Thành viên | Vai trò phụ trách | Đầu ra chính |
|---|---|---|
| **SV1 – Nguyễn Xuân Quân** | **Khách (3)** & **Học sinh (5)** | `index`, `topics`, `sample-library`, `lesson-view`, `quiz-taking`, `mock-exam`, `my-progress`, `formula-sheet`; 78 công cụ 2D/3D (`js/math-viz*.js`) & `js/pages-student.js`. |
| **SV2 – Hoàng Trần Phương** | **Giáo viên (4)** | `lesson-editor`, `question-bank`, `exam-manager`, `class-stats`; `data/db.json` (9 collections), `js/api.js` (Mock API + Soft-Delete), logic GV trong `js/pages-manage.js`, QA chéo (`T2.4`). |
| **SV3 – Lương Vũ Đức Nguyên** *(Nhóm trưởng — `2551261061`)* | **Dùng chung (6)** & **Admin (3)** | `css/style.css`, `css/responsive.css`, `js/main.js` (RBAC, Modal, Toast, Mobile `☰`), `login`, `register`, `forgot-password`, `profile`, `403`, `404`, `admin-dashboard`, `admin-users`, `admin-topics`, `serve.json`, `docs/*` & phát hành `dev → main`. |

---

## 5. Công nghệ & Dữ liệu

- **Frontend**: HTML5 ngữ nghĩa (ARIA), CSS3 Responsive (`1440px` / `768px` / `390×844`, Light Mode), JavaScript (ES6+), HTML5 Canvas & SVG.
- **Mock API & Cơ sở dữ liệu**: `data/db.json` gồm **9 collections** (`users`: 8, `topics`: 24, `lessons`: 78, `questions`: 1.171, `exams`: 80, `attempts`: 6, `formulas`: 24, `textbooks`: 6, `pdfExams`: 60) + các tệp dữ liệu chuyên biệt (`data/formulas.json` gồm 72 công thức KaTeX, `data/sgk-g10/11/12.json` cho 78 bài học SGK) + `js/api.js` hỗ trợ CRUD, **Soft-Delete** & chuyển đổi `localStorage` / `json-server`.
- **Học liệu SGK**: 6 cuốn **SGK Toán 10, 11, 12 (Tập 1 & Tập 2 — Kết nối tri thức)** được khai báo metadata trong `data/db.json` và nội dung cấu trúc trong `data/sgk-g*.json` (file PDF gốc dung lượng lớn được loại trừ khỏi Git qua `.gitignore`).

---

## 6. Cấu trúc thư mục

```text
cse122-MathViz-NhomNguyen/
├── index.html                    # Chuyển hướng gốc → ./page/index.html
├── serve.json                    # Cấu hình {"cleanUrls": false} cho npx serve (đặt ở gốc để tự nhận)
├── data/
│   ├── db.json                   # Cơ sở dữ liệu mẫu (9 collections GDPT 2018, 40.034 dòng)
│   ├── formulas.json             # 72 công thức Toán 10–12 (render KaTeX, 20 nhóm)
│   ├── sgk-g10.json              # Nội dung cấu trúc SGK Toán 10 (Kết nối tri thức)
│   ├── sgk-g11.json              # Nội dung cấu trúc SGK Toán 11 (Kết nối tri thức)
│   └── sgk-g12.json              # Nội dung cấu trúc SGK Toán 12 (Kết nối tri thức)
├── .gitignore
├── README.md
├── css/
│   ├── style.css                 # Design System, Modal, Toast, Lab, OMR, States
│   └── responsive.css            # Tablet (<=1023px) & Mobile (390×844)
├── js/
│   ├── api.js                    # Mock API (localStorage / json-server + Soft-Delete)
│   ├── main.js                   # MathVizUI (RBAC, Modal, Toast, Navigation, Sidebar ☰)
│   ├── math-viz.js               # Engine lõi 2D/3D & MathVizLab registry
│   ├── math-viz-g10.js           # Công cụ trực quan hóa Toán 10 (27 công cụ)
│   ├── math-viz-g11.js           # Công cụ trực quan hóa Toán 11 (33 công cụ)
│   ├── math-viz-g12.js           # Công cụ trực quan hóa Toán 12 (18 công cụ)
│   ├── pages-student.js          # Logic 8 màn hình Khách & Học sinh
│   ├── pages-manage.js           # Logic 6 trang Auth/Shared, 3 Admin & 4 Giáo viên
│   └── modules/
│       └── lesson-view.js        # Module hỗ trợ phòng thí nghiệm bài giảng
├── page/                         # 21 màn hình HTML (15 nền tảng + 6 dùng chung)
├── design/
│   └── figma-link.txt            # Liên kết chính thức Figma & cấu trúc 3 Page
└── docs/
    ├── project-proposal.md       # Đề xuất & phân tích nghiệp vụ dự án
    ├── screen-list.md            # Bảng kiểm kê 21 màn hình & trạng thái hoàn thành
    ├── team-assignment.md        # Bảng phân công & tiến độ T1.1 → T3.4
    └── ai-usage-report.md        # Báo cáo sử dụng AI (Mục 21 đề bài)
```

---

## 7. Triển khai Demo công khai & Quy trình Git

- **Gitflow**: `feature/*` hoặc `docs/*` tách từ `dev` → tạo Pull Request vào `dev` (ít nhất 1 thành viên Approve) → sau khi QA đạt mới merge `dev → main` (chỉ SV3 – Nhóm trưởng thực hiện) và gắn tag `v1.0.0`.
- **Deploy tĩnh**: Hỗ trợ trực tiếp trên **GitHub Pages** (`main` / `/`), **Vercel** hoặc **Netlify** (không cần bước build).
