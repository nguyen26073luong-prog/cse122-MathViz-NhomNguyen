# Báo Cáo Sử Dụng AI (AI Usage Report) — MathViz THPT

> Tài liệu tuân thủ **Mục 21** đề bài **BTL-03 — Phát triển ứng dụng Web cơ bản (CSE122)** và phục vụ nghiệm thu **Mốc 3 (hạn 23:59 03/01/2027)** & **Mốc 4 (hạn 23:59 15/01/2027)** trên `vietcodedi.id.vn/student/projects/44`.

---

## 1. Thông tin dự án & Nhóm thực hiện

| Thông tin | Chi tiết |
|---|---|
| **Học phần** | Phát triển ứng dụng Web cơ bản (**CSE122**) |
| **Đề tài** | **BTL-03 — MathViz THPT** (Hệ thống hỗ trợ giảng dạy & học tập môn Toán THPT trực quan) |
| **Nhóm thực hiện** | **Nhóm Nguyên** |
| **SV1** | Nguyễn Xuân Quân — Phụ trách **Khách (3 màn hình)** & **Học sinh (5 màn hình)**, engine 78 công cụ 2D/3D |
| **SV2** | Hoàng Trần Phương — Phụ trách **Giáo viên (4 màn hình)**, `db.json`, `js/api.js`, QA chéo (`T2.4`) |
| **SV3 (Nhóm trưởng)** | Lương Vũ Đức Nguyên (MSSV: `2551261061`, GitHub: `nguyen26073luong-prog`) — Phụ trách **Design System**, **Dùng chung (6 màn hình)**, **Admin (3 màn hình)**, `js/main.js`, tích hợp & phát hành |
| **Kho mã nguồn** | https://github.com/nguyen26073luong-prog/cse122-MathViz-NhomNguyen |
| **Thiết kế Figma** | https://www.figma.com/design/xaDHgBzoBp1xAEh41m9g5l |

---

## 2. Danh sách công cụ AI sử dụng

| Công cụ AI | Vai trò & Mục đích sử dụng | Phạm vi áp dụng |
|---|---|---|
| **Trợ lý lập trình AI (Antigravity / LLM Code Assistant)** | Tư vấn kiến trúc thư mục, phác thảo mã nguồn HTML5/CSS3/JS, hỗ trợ tối ưu responsive, rà soát lỗi cú pháp & kiểm tra bảo mật XSS (`escapeHtml`), viết tài liệu Markdown. | Thiết kế khung `css/style.css`, `css/responsive.css`, `js/main.js`, `js/pages-manage.js`, `js/pages-student.js`, `js/math-viz*.js`, `js/api.js`, `docs/*`. |
| **Công cụ hỗ trợ thiết kế Figma AI / Auto-layout** | Gợi ý phân cấp thị giác (visual hierarchy), kiểm tra độ tương phản màu sắc Light Mode và bố cục component nút bấm, badge, card, trạng thái Loading/Empty/Error. | 3 Page trong file Figma chính thức (`xaDHgBzoBp1xAEh41m9g5l`). |
| **Trình kiểm thử tự động / Browser QA Assistant** | Hỗ trợ kiểm tra luồng điều hướng chéo, RBAC theo vai trò, kích thước mobile `390×844` (`scrollWidth <= innerWidth`), audit lỗi console & network (`4xx/5xx`). | Kiểm thử trên `http://localhost:5500` trước khi tạo Pull Request vào `dev`. |

> **Nguyên tắc sử dụng**: AI chỉ đóng vai trò **trợ lý kỹ thuật & phản biện**. Toàn bộ mã nguồn, dữ liệu `db.json`, quy tắc nghiệp vụ (không xóa cứng, không dùng `window.alert/prompt/confirm`, kiểm tra RBAC) đều do từng thành viên trong nhóm đọc hiểu, chỉnh sửa trực tiếp, kiểm thử trên trình duyệt và tự chịu trách nhiệm giải trình trong video OBS.

---

## 3. Nhật ký Prompt chính theo từng thành viên

### 3.1. SV1 — Nguyễn Xuân Quân (Khách & Học sinh + Engine 2D/3D)
| Hạng mục | Tóm tắt Prompt chính | Đầu ra được rà soát & tích hợp |
|---|---|---|
| Giao diện Khách & Học sinh (`T1.2`) | *"Xây dựng HTML5 ngữ nghĩa cho 8 màn hình Khách (`index`, `topics`, `sample-library`) và Học sinh (`lesson-view`, `quiz-taking`, `mock-exam`, `my-progress`, `formula-sheet`) sử dụng class từ `css/style.css`, không viết CSS inline."* | 8 file HTML trong `page/` (đã gộp qua PR #8, #10, #11). |
| Engine 78 công cụ 2D/3D (`T1.3`) | *"Thiết kế module Canvas 2D/3D thuần JavaScript chia theo khối lớp (`math-viz.js`, `math-viz-g10.js`, `math-viz-g11.js`, `math-viz-g12.js`) với `prepareCanvas`, trục tọa độ Oxy, vẽ đồ thị hàm bậc 3 kèm cực trị/điểm uốn và mô phỏng hình chóp/lập phương xoay bằng chuột."* | `js/math-viz.js` + 3 file khối lớp (tổng 78 công cụ: Lớp 10: 27, Lớp 11: 27, Lớp 12: 24) qua PR #14. |
| Luồng tương tác Khách & Học sinh (`T1.4`) | *"Viết `js/pages-student.js` cho đồ thị demo `#heroGraph`, danh sách 24 chương GDPT 2018, kho 60 đề PDF 3 phần (12 TN + 4 Đ/S + 6 TLN), thi thử 50 câu có phiếu OMR phân trang, làm đề luyện đếm ngược có 'Làm lại câu sai', bảng tiến độ và bảng công thức ghim `localStorage`."* | `js/pages-student.js` & `js/modules/lesson-view.js` qua PR #14. |

### 3.2. SV2 — Hoàng Trần Phương (Giáo viên + Mock API & QA chéo)
| Hạng mục | Tóm tắt Prompt chính | Đầu ra được rà soát & tích hợp |
|---|---|---|
| Schema & Dữ liệu mẫu `db.json` (`T2.1`–`T2.2`) | *"Thiết kế `db.json` chuẩn chương trình Toán THPT GDPT 2018 gồm 9 collections (`users`, `topics`, `lessons`, `questions`, `exams`, `attempts`, `formulas`, `textbooks`, `pdfExams`), có đủ 6 SGK Kết nối tri thức, 60 đề PDF (gắn `solutionPage` và `answerKey`) và 50 câu hỏi kèm `tip`/`trap`/`explanation`."* | `db.json` (6.369 dòng) & `.gitignore` (bỏ qua file PDF SGK dung lượng lớn) qua PR #15. |
| Lớp Mock API (`T2.2`) | *"Xây dựng `js/api.js` (`window.MathVizAPI`) hỗ trợ song song chế độ `localStorage` và `json-server` (`?api=server`), bắt buộc hàm `softDelete` thay vì xóa cứng (`disabled`/`cancelled`/`closed`/`archived`), hỗ trợ `restore` và `login` kiểm tra trạng thái tài khoản."* | `js/api.js` (CRUD + Soft-Delete + Session `mathviz_session_v1`) qua PR #15. |
| 4 màn hình Giáo viên & QA (`T2.3`–`T2.4`) | *"Hoàn thiện JS cho `lesson-editor.html`, `question-bank.html`, `exam-manager.html` (chấm & nhập `teacherFeedback`), `class-stats.html` (phổ điểm & lọc học sinh `< 5.0`) gộp vào `js/pages-manage.js`; kiểm tra chéo không có lỗi console/network."* | 4 trang Giáo viên + logic trong `js/pages-manage.js` qua PR #4, #6, #15. |

### 3.3. SV3 — Lương Vũ Đức Nguyên (Design System, Core/RBAC, Auth/Shared, Admin & Release)
| Hạng mục | Tóm tắt Prompt chính | Đầu ra được rà soát & tích hợp |
|---|---|---|
| Design System & System States (`T3.1`–`T3.2`) | *"Xây dựng `css/style.css` và `css/responsive.css` chuẩn Light Mode (Inter, grid/flex responsive `1440px` / `768px` / `390×844`), không CSS inline, đủ 4 trạng thái Loading (Skeleton), Empty, Success, Error trên toàn bộ 21 trang."* | `css/style.css`, `css/responsive.css`, 6 trang Auth/Shared + 3 trang Admin qua PR #5, #9, #12. |
| Core `js/main.js` & Admin (`T3.3`) | *"Xây dựng `serve.json` (`{\"cleanUrls\": false}`), `index.html` gốc chuyển hướng về `./page/index.html`, `js/main.js` (`window.MathVizUI`: `escapeHtml`, `showToast`, `setStateView`, `openModal`, `closeModal`, `roleHome`, `roleLabel`, RBAC tự động, đồng bộ Topbar/Sidebar, mobile drawer `☰`), và `js/pages-manage.js` cho 6 trang Auth/Shared + 3 trang Admin (KPI thật, duyệt nhanh GV/chuyên đề `pending`, CRUD bằng Modal, sắp xếp `order`, soft-delete)."* | `serve.json`, `index.html`, `js/main.js`, phần Auth/Admin trong `js/pages-manage.js`, CSS mở rộng (`.modal--wide`, `.lab-*`, `.pdf-viewer-frame`, `.tf-card`, `.short-answer-grid`, `.sgk-toolbar`) qua PR #13. |
| Nghiệm thu & Phát hành (`T3.4`) | *"Tổng hợp `docs/ai-usage-report.md`, cập nhật `README.md`, `docs/screen-list.md`, `docs/team-assignment.md`, lập kịch bản quay video OBS 7 bước cho 18 video theo quy tắc đặt tên, và hướng dẫn merge `dev → main` + triển khai Demo công khai."* | Bộ tài liệu hoàn chỉnh nhánh `docs/t3-4-release-and-ai-report`. |

---

## 4. Phân định rõ: Phần AI hỗ trợ sinh vs Phần sinh viên tự kiểm chứng & chỉnh sửa

| Hạng mục | Phần AI hỗ trợ tạo khung | Phần sinh viên tự kiểm chứng, chỉnh sửa & làm chủ |
|---|---|---|
| **Kiến trúc CSS & Responsive (`css/*`)** | Gợi ý biến `:root`, layout Grid/Flex, component Modal/Toast/Skeleton. | SV3 chốt bảng màu khớp Figma, khóa chiều cao `.viz-canvas` (`340px` desktop / `260px` mobile), sửa triệt để tràn ngang `390×844` ở topbar, bảng lọc (`toolbar-group`) và sidebar trượt `☰`. |
| **Đồ thị 2D & Hình 3D (`js/math-viz*.js`)** | Khung hàm `setupAxes2D`, `plotCurve`, công thức chiếu 3D. | SV1 tự kiểm chứng công thức đạo hàm/cực trị bậc 3 (`Δ' = b² − 3ac`, điểm uốn `x = -b/(3a)`), tiệm cận hàm phân thức, kéo chuột xoay 3D và tách thành 78 công cụ đúng bài học SGK. |
| **Dữ liệu & Mock API (`db.json`, `js/api.js`)** | Gợi ý cấu trúc JSON ban đầu & hàm wrapper `localStorage`/`fetch`. | SV2 biên soạn nội dung 24 chương GDPT 2018, 60 đề PDF 3 phần (17 đề có `answerKey`, 33 đề có `solutionPage`), 50 câu hỏi kèm mẹo/bẫy, kiểm thử luồng `softDelete`/`restore` không xóa cứng. |
| **Core, RBAC & Admin (`js/main.js`, `js/pages-manage.js`)** | Phác thảo helper `escapeHtml`, `showToast`, cơ chế đóng/mở Modal, skeleton CRUD. | SV3 rà soát an toàn đường dẫn `?next=` (chống open redirect), bỏ hoàn toàn `window.alert/prompt/confirm`, sửa lỗi đồng bộ tên sidebar sau khi khôi phục dữ liệu mẫu, gắn favicon SVG nội tuyến triệt tiêu lỗi 404 `/favicon.ico`. |
| **Tài liệu & Video OBS (`docs/*`, `README.md`)** | Dựng bố cục bảng biểu, checklist Markdown. | Cả 3 thành viên đối chiếu số liệu thật trong `db.json`, tự quay video OBS có khuôn mặt + giọng nói, sửa code trực tiếp & commit trên GitHub. |

---

## 5. Các lỗi thực tế gặp phải & Cách khắc phục

| STT | Lỗi gặp phải | Nguyên nhân gốc | Cách khắc phục triệt để |
|---|---|---|---|
| 1 | **Lỗi 301 strip `.html` gây `404` khi chạy local** | `npx serve` mặc định bật `cleanUrls: true`, tự chuyển `page/lesson-view.html` → `/page/lesson-view`, khiến trình duyệt lưu cache `301`. | Thêm `serve.json` cấu hình `{"cleanUrls": false}` ở thư mục gốc và `index.html` chuyển hướng sang `./page/index.html` (PR #13). |
| 2 | **Liên kết điều hướng chéo hỏng giữa `page/` và trang lỗi** | Một số trang dùng `./index.html` hoặc `/index.html` không nhất quán khi đặt file trong thư mục `page/`. | Chuẩn hóa đường dẫn tương đối (`index.html`, `lesson-view.html`, `admin-dashboard.html`...) và kiểm tra lại trong PR #10. |
| 3 | **CSS inline rải rác & thiếu trạng thái hệ thống** | Giai đoạn đầu ghép nhanh HTML ở các trang Khách/Học sinh còn `style="..."` và chưa có khung Loading/Empty/Error. | Tách toàn bộ CSS vào `css/style.css` & `css/responsive.css` (PR #11) và bổ sung khối `state-grid` đủ trạng thái cho toàn bộ 21 trang (PR #12). |
| 4 | **Tràn ngang trên Mobile `390×844` & thanh lọc xuống 2 dòng trên Desktop** | `.form-select` mặc định `width: 100%` trong `.toolbar-group` flex; `.topbar-inner` 3 cột cứng; chuỗi text dài không ngắt dòng. | Bổ sung `overflow-x: clip`, `overflow-wrap: anywhere`, flex responsive cho `.topbar-inner` + nút `☰`, `.toolbar-group .form-select { width: auto; min-width: 150px }` trên desktop và `flex: 1 1 100%` trên mobile (PR #13). |
| 5 | **Lỗi `404 /favicon.ico` làm bẩn tab Console/Network** | Trình duyệt tự yêu cầu `/favicon.ico` khi các trang HTML không khai báo `<link rel="icon">`. | Gắn inline SVG favicon (`∑` nền `#2563EB`) vào `<head>` của toàn bộ 21 trang + `index.html` gốc (PR #13). |
| 6 | **Tên người dùng trên Sidebar không cập nhật lại khi khôi phục dữ liệu mẫu** | Sau khi sửa hồ sơ trên `profile.html`, bấm *"Khôi phục dữ liệu mẫu"* ghi đè `db` nhưng chưa đồng bộ lại `session` hiện tại. | Cập nhật `resetDb()` đồng bộ lại `session` theo bản ghi gốc và gọi `UI.syncNavigation()` ngay sau khi reset (PR #13). |
| 7 | **Dùng `window.alert`/`window.prompt`/`window.confirm` gây chặn luồng UI** | Một số thao tác thêm/sửa/xác nhận xóa ở bản nháp ban đầu dùng hộp thoại trình duyệt mặc định. | Chuyển 100% sang hệ thống Modal `.is-open` + nút xác nhận hai bước + Toast thông báo (PR #13, #15). |
| 8 | **File PDF SGK dung lượng lớn làm nặng kho Git** | File `Học liệu/SGK*.pdf` vượt giới hạn phù hợp của GitHub repo frontend. | Bổ sung quy tắc vào `.gitignore` (`Học liệu/SGK*.pdf`, `Học liệu/**/SGK*.pdf`) và quản lý siêu dữ liệu trong collection `textbooks` của `db.json` (PR #15). |

---

## 6. Kiến thức & Kỹ năng nhóm học được

- **HTML5 & CSS3 Design System**: Thiết kế ngữ nghĩa (ARIA, `role="dialog"`, `aria-live`), xây dựng hệ biến `:root`, CSS Grid/Flexbox responsive 3 điểm gãy (`>= 1024px`, `768–1023px`, `< 768px`), xử lý mobile drawer `☰` và các trạng thái giao diện chuẩn (Loading Skeleton / Empty / Success / Error).
- **JavaScript & Trực quan hóa toán học**: Tổ chức module IIFE sạch không xung đột biến toàn cục, thao tác DOM an toàn chống XSS (`escapeHtml`), lưu trữ bền vững bằng `localStorage`, đồng bộ 2 chiều đề thi ↔ phiếu OMR, sử dụng HTML5 Canvas DPI-aware vẽ đồ thị hàm số động 2D & chiếu hình 3D xoay tương tác.
- **Kiến trúc Mock API & Quy tắc nghiệp vụ**: Thiết kế mô hình dữ liệu quan hệ bằng JSON (`db.json`), trừu tượng hóa lớp API (`js/api.js`) chuyển đổi linh hoạt giữa `localStorage` và `json-server`, áp dụng **Soft-Delete** bảo toàn lịch sử học tập & kiểm toán.
- **Quy trình Gitflow chuyên nghiệp**: Làm việc nhóm 3 người không ghi đè lẫn nhau thông qua nhánh `feature/*` tách từ `dev`, tạo Pull Request có review chéo, giải quyết xung đột merge có kiểm soát, viết commit theo chuẩn Conventional Commits và chỉ nhóm trưởng merge `dev → main`.

---

## 7. Phân biệt rõ: Phần Mock (Nguyên mẫu hiện tại) vs Hệ thống thật (Production)

| Khía cạnh | Nguyên mẫu hiện tại (Mock / Frontend) | Hệ thống thật (Production Backend) |
|---|---|---|
| **Xác thực & Mật khẩu** | So khớp email/mật khẩu trực tiếp trong `db.json` / `localStorage` (mật khẩu plain text phục vụ demo: `123456`), lưu phiên tại `localStorage`. | Backend hash mật khẩu bằng **bcrypt/Argon2**, cấp **JWT / HttpOnly Secure Cookie**, giới hạn số lần đăng nhập sai (rate limiting), có CSRF protection. |
| **Cơ sở dữ liệu & API** | `db.json` đọc vào `localStorage` (`mathviz_db_v6`) hoặc chạy `json-server` local tại cổng `3000`. Dữ liệu chỉ tồn tại trên trình duyệt/máy cá nhân. | Hệ quản trị CSDL tập trung (**PostgreSQL / MySQL / MongoDB**) qua RESTful/GraphQL API có phân trang, transaction và backup định kỳ. |
| **Phân quyền (RBAC)** | Kiểm tra phía client trong `js/main.js` (ẩn UI & chuyển hướng `login.html` / `403.html`). Người dùng kỹ thuật có thể sửa `localStorage`. | Xác thực & phân quyền bắt buộc tại **server middleware** cho mọi endpoint API; client RBAC chỉ để cải thiện trải nghiệm UX. |
| **Quên mật khẩu & Thông báo email** | Giả lập kiểm tra email tồn tại và hiển thị Toast/thông báo thành công trên giao diện. | Tích hợp dịch vụ SMTP (**SendGrid / AWS SES / Resend**) gửi token đặt lại mật khẩu có thời hạn (15–30 phút). |
| **Lưu trữ học liệu PDF & SGK** | Đường dẫn tương đối tới thư mục `Học liệu/` cục bộ (loại trừ file SGK nặng qua `.gitignore`). | Lưu trữ trên Cloud Object Storage (**AWS S3 / Cloudflare R2 / Google Cloud Storage**) phân phối qua CDN có signed URL chống tải trái phép. |
| **Chấm điểm & Phòng thi chống gian lận** | Chấm điểm phía trình duyệt bằng `answerKey` có sẵn trong `db.json`; đồng hồ đếm ngược chạy client-side. | Chấm điểm hoàn toàn trên **server** (không gửi đáp án xuống trình duyệt trước khi nộp), đồng bộ thời gian thực theo server clock, lưu log hành vi thi. |
| **Triển khai & Giám sát** | Triển khai tĩnh (GitHub Pages / Vercel / Netlify) phục vụ kiểm thử và demo học phần. | CI/CD tự động chạy unit/E2E tests, HTTPS, logging/monitoring (**Sentry / Prometheus**), tách môi trường `staging` / `production`. |

---

## 8. Cam kết liêm chính học thuật

Ba thành viên **Nhóm Nguyên** cam kết:
1. Đã đọc hiểu, kiểm thử trực tiếp và làm chủ toàn bộ mã nguồn thuộc phần phụ trách của mình.
2. Không sử dụng AI để gian lận hay nộp sản phẩm không hiểu bản chất; minh bạch đầy đủ phần AI hỗ trợ và phần sinh viên tự làm.
3. Sẵn sàng trình bày, giải thích logic, sửa code trực tiếp tại chỗ và tái hiện quy trình commit GitHub trong **Video OBS** và buổi vấn đáp nghiệm thu cùng giảng viên.
