# Báo Cáo Kiểm Thử Toàn Diện (QA Test Report) — MathViz THPT

- **Dự án**: **BTL-03 — MathViz THPT** (Hệ thống hỗ trợ giảng dạy và học tập môn Toán THPT — CSE122)
- **Nhánh kiểm thử**: `dev` (sau PR #21 + cập nhật xóa khung tài khoản demo ở `page/login.html` và đồng bộ `README.md`, `docs/ai-usage-report.md`)
- **Ngày thực hiện**: `02/01/2027`
- **Môi trường kiểm thử**:
  - **Server cục bộ**: `npx serve .` (`serve.json` với `{"cleanUrls": false}`) tại `http://localhost:58636`
  - **Trình duyệt**: Chromium (Desktop `1440×900`, Tablet `768×1024`, Mobile `390×844`)
  - **Chế độ dữ liệu**: Mock API `localStorage` (`mathviz_db_v11`, khởi tạo từ `data/db.json`)
  - **Công cụ kiểm tra tĩnh**: Node.js (`--check`, kiểm tra schema/tham chiếu JSON, quét 22 tệp HTML & 9 tệp JS)

---

## 1. Tổng Quan Kết Quả Kiểm Thử (Executive Summary)

| Hạng mục kiểm thử | Tổng số ca / mục | Đạt (PASS) | Thất bại (FAIL) | Tỷ lệ Đạt |
|---|---:|---:|---:|---:|
| **1. Kiểm tra tĩnh (JS Syntax, HTML, Security/Code Smells)** | 8 nhóm kiểm tra | 8 | 0 | **100%** |
| **2. Toàn vẹn dữ liệu (`data/*.json` & `MathVizLab`)** | 10 tiêu chí | 10 | 0 | **100%** |
| **3. Luồng Khách, Auth, Trang lỗi & RBAC (Desktop)** | 9 kịch bản | 9 | 0 | **100%** |
| **4. Luồng Học sinh (Student E2E + RBAC chéo)** | 9 kịch bản | 9 | 0 | **100%** |
| **5. Luồng Giáo viên (Teacher E2E + RBAC chéo)** | 7 kịch bản | 7 | 0 | **100%** |
| **6. Luồng Quản trị viên (Admin E2E + Reset DB)** | 5 kịch bản | 5 | 0 | **100%** |
| **7. Responsive Mobile (`390×844` — 18 trang + 4 Drawer)** | 22 kiểm tra | 22 | 0 | **100%** |
| **8. Responsive Tablet (`768×1024` — 4 trang đại diện)** | 4 kiểm tra | 4 | 0 | **100%** |
| **Tổng cộng** | **74 hạng mục** | **74** | **0** | **100%** |

### Kết luận nghiệm thu (QA Sign-off)
- **Đánh giá chung**: **ĐẠT YÊU CẦU PHÁT HÀNH (GO — Ready for Release)** với **0 lỗi nghiêm trọng**, **0 lỗi console / uncaught exception**, **0 lỗi tải tài nguyên nội bộ (`HTTP >= 400`)** và **0 lỗi tràn ngang (horizontal overflow)** trên cả Desktop, Tablet và Mobile.

---

## 2. Kết Quả Kiểm Tra Tĩnh & Toàn Vẹn Dữ Liệu

### 2.1. Kiểm tra mã nguồn tĩnh (Static Code & HTML Audit)
| Tiêu chí kiểm tra | Phạm vi | Kết quả | Chi tiết đo đạc |
|---|---|---|---|
| Cú pháp JavaScript (`node --check`) | 9 tệp (`js/*.js`, `js/modules/*.js`) | **PASS** | `0` lỗi cú pháp |
| Liên kết tài nguyên nội bộ (`href`, `src`) | 22 tệp HTML (`index.html` + 21 tệp `page/*.html`) | **PASS** | `0` liên kết hỏng |
| Trùng lặp thuộc tính `id` trong HTML | 22 tệp HTML | **PASS** | `0` ID trùng lặp |
| Thẻ `<title>`, favicon SVG & `alt` ảnh | 22 tệp HTML | **PASS** | `22/22` đủ `<title>` & favicon, `0` `<img>` thiếu `alt` |
| Không dùng CSS inline (`style="..."`) | 22 tệp HTML | **PASS** | `0` thuộc tính `style="..."` |
| Không dùng `alert` / `confirm` / `prompt` | 9 tệp JS | **PASS** | `0` lời gọi hộp thoại trình duyệt (dùng Modal & Toast 100%) |
| Không sót `console.log` gỡ lỗi | 9 tệp JS | **PASS** | `0` câu lệnh `console.log` |
| Phòng chống XSS (`escapeHtml`) | 9 tệp JS | **PASS** | `148` lượt gọi `escapeHtml()` trên `79` điểm gán `innerHTML` |

### 2.2. Kiểm tra toàn vẹn dữ liệu (`data/*.json` & `MathVizLab`)
| Tiêu chí kiểm tra | Kết quả | Chi tiết đo đạc |
|---|---|---|
| Cú pháp JSON 5 tệp dữ liệu | **PASS** | `db.json` (40.034 dòng, ~1,07 MB minified), `formulas.json`, `sgk-g10/11/12.json` hợp lệ |
| Toàn vẹn khóa ngoại (`topicId`, `lessonId`, `userId`, `examId`) | **PASS** | `0` bản ghi mồ côi trên toàn bộ 9 collections |
| Trùng lặp khóa chính `id` | **PASS** | `0` ID trùng lặp trên toàn bộ 9 collections & `formulas.json` |
| Độ phủ ngân hàng câu hỏi theo bài học | **PASS** | `78/78` bài học có đủ `>= 15` câu hỏi (`1.171` câu hợp lệ, `0` câu lỗi cấu trúc) |
| Độ phủ SGK điện tử cấu trúc (`sgk-g10/11/12.json`) | **PASS** | `78/78` bài học được ánh xạ đầy đủ nội dung SGK |
| Độ phủ công cụ trực quan hóa `MathVizLab` | **PASS** | `78/78` bài học khớp công cụ qua `MathVizLab.getForLesson()` (Lớp 10: 27, Lớp 11: 33, Lớp 12: 18) |
| Bảng công thức KaTeX (`data/formulas.json`) | **PASS** | `72/72` công thức hợp lệ (Lớp 10: 27, Lớp 11: 23, Lớp 12: 22), `0` trùng ID |
| Liên kết học liệu SGK (`db.textbooks`) | **PASS** | `6/6` cuốn có đủ `driveFileId`, `pdfPath` (`/preview`), `pdfViewUrl` (`/view`) |
| Kho 60 đề thi PDF (`db.pdfExams`) — Đáp án tự chấm | **PASS** | `57/60` đề có `answerKey` tự chấm thang 10; `3/60` đề tự động chuyển sang chế độ *"Chưa có đáp án tự động (GV chấm)"* |
| Kho 60 đề thi PDF (`db.pdfExams`) — Trang lời giải | **PASS** | `58/60` đề có `solutionPage` nhảy trực tiếp tới trang lời giải |

---

## 3. Kiểm Thử Chức Năng Đầu-Cuối Trên Trình Duyệt (Desktop `1440×900`)

### 3.1. Nhóm Khách (Guest), Xác thực (Auth), Trang lỗi & RBAC
| Mã TC | Màn hình / Luồng | Các bước kiểm thử chính | Kết quả thực tế quan sát | Trạng thái |
|---|---|---|---|---|
| `TC-G01` | Chuyển hướng gốc `/` | Truy cập `http://localhost:58636/` | Chuyển hướng sạch về `/page/index.html` (`200 OK`) | **PASS** |
| `TC-G02` | `page/index.html` | Kiểm tra KPI từ `db.json`, canvas `#heroGraph` và kéo 4 thanh trượt `a, b, c, d` | KPI hiển thị `24 Chuyên đề`, `1170+ Câu hỏi`; kéo `a=2, b=1, c=-2, d=1` cập nhật phương trình `y = 2x³ + x² - 2x + 1` và cực trị `C1(-0.77; 2.22), I(-0.17; 1.35), C2(0.43; 0.48)` tức thì | **PASS** |
| `TC-G03` | `page/topics.html` | Kiểm tra đủ 24 chương, tìm `"hàm số"`, lọc Lớp 10/12, tìm chuỗi không tồn tại & bấm `Xóa bộ lọc` | Nạp 24 chương; tìm `"hàm số"` → 5 kết quả; Lớp 10 → 9, Lớp 12 → 6; chuỗi lạ hiện Empty State; `Xóa bộ lọc` khôi phục đủ 24 chương | **PASS** |
| `TC-G04` | `page/sample-library.html` | Nạp 60 đề PDF, lọc Lớp 12 + CK1, test Empty State & `Xóa bộ lọc` | Nạp 60 đề PDF + câu hỏi mẫu kèm Mẹo/Bẫy; Lớp 12 → 20 đề; Lớp 12 + CK1 → 5 đề; Empty State & reset hoạt động chuẩn | **PASS** |
| `TC-G05` | `page/404.html` & `page/403.html` | Truy cập trực tiếp hai trang lỗi, kiểm tra tiêu đề, nút quay về & lỗi console | Tiêu đề & nút điều hướng đúng; 0 lỗi console | **PASS** |
| `TC-A01` | `page/login.html` | Xác nhận đã xóa `.demo-accounts-box`; kiểm tra validation (rỗng, email sai, MK `< 6` ký tự, sai thông tin, tài khoản `pending`) | `.demo-accounts-box` = `0` phần tử; đủ 5 thông báo lỗi chuẩn; chặn đúng `huong.gv@mathviz.edu.vn` với thông báo *"Tài khoản đang chờ Quản trị viên phê duyệt."* | **PASS** |
| `TC-A02` | `page/register.html` | Validation rỗng; đổi vai trò HS ↔ GV kiểm tra ẩn/hiện khối lớp; đăng ký tài khoản HS mới `qa.student@thpt.edu.vn` | Ẩn khối lớp khi chọn GV; đăng ký thành công, chuyển về `login.html` và đăng nhập được vào `lesson-view.html` | **PASS** |
| `TC-A03` | `page/forgot-password.html` | Thử email sai định dạng, email chưa tồn tại và email thật `quan.12a1@thpt.edu.vn` | Hiển thị đúng trạng thái lỗi và trạng thái thành công kèm email mục tiêu | **PASS** |
| `TC-R01` | RBAC Khách → Trang bảo vệ | Ở trạng thái chưa đăng nhập, truy cập `lesson-view.html`, `admin-dashboard.html`, `lesson-editor.html` | Tự động chặn và chuyển hướng sang `login.html?next=<tên-trang>` | **PASS** |

### 3.2. Nhóm Học sinh (Student — `quan.12a1@thpt.edu.vn`)
| Mã TC | Màn hình / Luồng | Các bước kiểm thử chính | Kết quả thực tế quan sát | Trạng thái |
|---|---|---|---|---|
| `TC-S01` | Đăng nhập HS | Đăng nhập `quan.12a1@thpt.edu.vn` / `123456` | Chuyển hướng tới `page/lesson-view.html`, topbar hiển thị `XQ Nguyễn Xuân Quân (Lớp 12)` | **PASS** |
| `TC-S02` | RBAC chéo (HS) | Truy cập `admin-dashboard.html` và `lesson-editor.html` | Chuyển hướng sang `page/403.html` (*"Bạn không có quyền truy cập trang này"*) | **PASS** |
| `TC-S03` | `page/lesson-view.html` | Kiểm tra canvas 2D/3D cả 3 khối (G12 Bài 61, G11 Bài 37 hình chóp 3D `S.ABCD`, G10 Bài 1), tab SGK KaTeX & nút hoàn thành | Cả 3 khối vẽ mượt không trống; tab SGK Bài 61 render `41` công thức KaTeX (`0` `.katex-error`); đánh dấu hoàn thành hiện Toast thành công | **PASS** |
| `TC-S04` | `page/quiz-taking.html` | Làm 15 câu đồng bộ theo Bài 61, trả lời 6/15 câu và nộp qua Modal xác nhận | Hiển thị điểm (`5/15` — `3.3/10`), phân tích theo mức độ (`Nhận biết 100%`, `Thông hiểu 0%`, `Vận dụng 0%`), chẩn đoán năng lực và lưu bài làm `#a-07` vào lịch sử | **PASS** |
| `TC-S05` | `page/mock-exam.html` | Lọc 60 đề PDF, làm & nộp đề có `answerKey` (`Mã 2601`), kiểm tra đề chưa có `answerKey` (`pdf-11-ck2-04`) | Lọc ngang hoạt động đúng (`60 → 20 → 5 → 60`); đề có `answerKey` tự chấm thang 10 và lưu `#a-08`; đề chưa có `answerKey` hiển thị đúng nhãn *"Chưa có đáp án tự động (GV chấm)"* | **PASS** |
| `TC-S06` | `page/my-progress.html` | Kiểm tra KPI, biểu đồ cột tiến độ, tỷ lệ theo chuyên đề và lịch sử bài nộp | Cập nhật đầy đủ bài `#a-07`, `#a-08` vừa nộp kèm lịch sử `#a-01`, `#a-04` và trạng thái nhận xét GV | **PASS** |
| `TC-S07` | `page/formula-sheet.html` | Kiểm tra 72 công thức KaTeX, lọc Lớp 10/11/12, tìm `"đạo hàm"`, ghim & tải lại trang | Render 72 công thức (`0` `.katex-error`), lọc đúng (`27 / 23 / 22`), tìm `"đạo hàm"` → 5; trạng thái ghim bền vững qua `reload` (`localStorage`) | **PASS** |
| `TC-S08` | `page/profile.html` | Sửa tên hiển thị → Lưu → kiểm tra đồng bộ trên topbar → hoàn nguyên tên gốc | Đồng bộ tức thì tên & avatar chữ viết tắt trên topbar; lưu và hoàn nguyên chính xác | **PASS** |
| `TC-S09` | Đăng xuất HS | Bấm `Đăng xuất` | Xóa phiên đăng nhập và chuyển về `page/login.html` | **PASS** |

### 3.3. Nhóm Giáo viên (Teacher — `phuong.gv@mathviz.edu.vn`)
| Mã TC | Màn hình / Luồng | Các bước kiểm thử chính | Kết quả thực tế quan sát | Trạng thái |
|---|---|---|---|---|
| `TC-T01` | Đăng nhập GV & RBAC chéo | Đăng nhập GV; thử truy cập `admin-dashboard.html` | Chuyển về `page/lesson-editor.html`; truy cập trang Admin bị chặn về `page/403.html` | **PASS** |
| `TC-T02` | `page/lesson-editor.html` | Nạp 78 bài (`75` xuất bản, `2` nháp, `1` đóng); đóng/mở mềm Bài 1; tạo bài nháp mới qua Modal | Đóng/mở mềm cập nhật KPI (`75↔74`, `1↔2`); tạo bài mới hiện trong danh sách | **PASS** |
| `TC-T03` | `page/question-bank.html` | Nạp `1.171` câu (40 trang), phân trang, lọc kết hợp (`Lớp 12` + `Vận dụng` + `"tiệm cận"`), thêm câu mới & lưu trữ mềm (`archived`) | Lọc kết hợp trả đúng `4` câu; thêm câu & lưu trữ mềm hoạt động đúng (không xóa cứng, có nút `Khôi phục`) | **PASS** |
| `TC-T04` | `page/exam-manager.html` | Nạp `80` đề & `8` bài nộp; hủy/mở mềm đề; tạo đề mới; mở Modal chấm & lưu `teacherFeedback` | Hủy/mở mềm (`78↔77`), tạo đề (`78→79`), lưu `teacherFeedback` hiển thị ngay trên thẻ bài nộp với nhãn `Đã chấm` | **PASS** |
| `TC-T05` | `page/class-stats.html` | Kiểm tra KPI lớp, biểu đồ phổ điểm SVG và bộ lọc học sinh `< 5.0` | Hiển thị `5.49` ĐTB lớp, biểu đồ SVG 7 cột phổ điểm, lọc `< 5.0` trả đúng 2 học sinh cần kèm cặp | **PASS** |
| `TC-T06` | Đăng xuất GV | Bấm `Đăng xuất` | Xóa phiên và chuyển về `page/login.html` | **PASS** |

### 3.4. Nhóm Quản trị viên (Admin — `admin@mathviz.edu.vn`)
| Mã TC | Màn hình / Luồng | Các bước kiểm thử chính | Kết quả thực tế quan sát | Trạng thái |
|---|---|---|---|---|
| `TC-AD01` | `page/admin-dashboard.html` | Kiểm tra 4 KPI thật, duyệt nhanh GV `huong.gv@mathviz.edu.vn`, mở/đóng Modal cấu hình hệ thống | KPI khớp dữ liệu thật; duyệt nhanh chuyển GV từ `pending` → `active` (`0 chờ duyệt`); Modal cấu hình mở/đóng chuẩn | **PASS** |
| `TC-AD02` | `page/admin-users.html` | Tìm kiếm, lọc vai trò, mở Modal Thêm mới, vô hiệu hóa mềm & mở lại tài khoản `qa.student@thpt.edu.vn` | Bộ lọc hoạt động đúng; vô hiệu hóa mềm đổi trạng thái `Vô hiệu hóa` + nút `Mở lại` (không xóa cứng) và khôi phục thành công | **PASS** |
| `TC-AD03` | `page/admin-topics.html` | Nạp 24 chuyên đề, lọc kết hợp, sắp xếp thứ tự (`↓`/`↑`), hủy mềm & khôi phục chuyên đề | Đổi thứ tự `#1 ↔ #2` có Toast xác nhận; hủy mềm cập nhật KPI (`9→8`, `0/0→0/1`) và khôi phục lại nguyên trạng | **PASS** |
| `TC-AD04` | Khôi phục dữ liệu mẫu | Bấm `Khôi phục dữ liệu mẫu` trong Modal cấu hình hệ thống | Reset toàn bộ DB về trạng thái chuẩn (`8` tài khoản, `24` chuyên đề, `78` đề thi, `6` lượt làm bài, `huong.gv` về `Chờ duyệt`) | **PASS** |
| `TC-AD05` | Đăng xuất Admin | Bấm `Đăng xuất` | Xóa phiên và chuyển về `page/login.html` | **PASS** |

---

## 4. Kiểm Thử Responsive (Mobile `390×844` & Tablet `768×1024`)

### 4.1. Mobile `390×844` (18 trang + 4 Mobile Drawer `☰`)
*(Ghi chú: trong khung `390px`, thanh cuộn dọc chiếm `15px`, nên chiều rộng tối đa không tràn là `375px`.)*

| Vai trò | Các trang đã đo | Tràn ngang (`scrollWidth > innerWidth`) | Mobile Drawer `☰` | Lỗi Console / Local HTTP |
|---|---|---|---|---|
| **Khách** | `index`, `topics`, `sample-library`, `login`, `register` | `0 / 5` trang (`htmlW = bodyW = 375px`) | **PASS** (`index.html`) | `0` / `0` |
| **Học sinh** | `lesson-view`, `quiz-taking`, `mock-exam`, `my-progress`, `formula-sheet`, `profile` | `0 / 6` trang (`htmlW = bodyW = 375px`, `maxRight = 359px`) | **PASS** (`lesson-view.html`) | `0` / `0` |
| **Giáo viên** | `lesson-editor`, `question-bank`, `exam-manager`, `class-stats` | `0 / 4` trang (`htmlW = bodyW = 375px`, `maxRight = 359px`) | **PASS** (`lesson-editor.html`) | `0` / `0` |
| **Quản trị viên** | `admin-dashboard`, `admin-users`, `admin-topics` | `0 / 3` trang (`htmlW = bodyW = 375px`) | **PASS** (`admin-dashboard.html`) | `0` / `0` |

### 4.2. Tablet `768×1024` (4 trang đại diện)
| Trang | Kết quả | Quan sát bố cục |
|---|---|---|
| `page/index.html` | **PASS** | `bodyW = 753px`, khối Hero xếp dọc gọn trên biểu đồ động, lưới KPI 2 cột cân đối, 0 tràn ngang |
| `page/lesson-view.html` | **PASS** | Topbar hiển thị đủ logo, user pill, `Đăng xuất` và nút `☰`, 0 tràn ngang |
| `page/question-bank.html` | **PASS** | Sidebar trái `220px` + hàng 3 KPI + bộ lọc vừa khít `768px`, 0 cắt chữ |
| `page/admin-dashboard.html` | **PASS** | Sidebar trái `220px` + lưới KPI 2×2 gọn gàng (`mainW = 533px`), 0 tràn ngang |

---

## 5. Kiểm Toán Console & Network

- **Lỗi JavaScript / Console Error**: **`0`** lỗi xuyên suốt toàn bộ 3 pha kiểm thử (Desktop, Tablet, Mobile).
- **Lỗi tài nguyên nội bộ (`http://localhost:58636/*`)**: **`0`** lỗi `4xx`/`5xx` (mọi file HTML, CSS, JS, JSON và inline SVG favicon đều tải sạch `200 OK`).
- **Tài nguyên ngoài (`drive.google.com`)**: Khi chuyển đề thi nhanh hoặc rời trang `page/mock-exam.html`, iframe Google Drive Preview ghi nhận `net::ERR_ABORTED` (`status: 0`) do trình duyệt hủy yêu cầu iframe cũ đang tải — đây là hành vi bình thường của trình duyệt khi đổi `iframe.src` sang URL khác.

---

## 6. Checklist Nghiệm Thu

- [x] Kiểm thử tĩnh 22 file HTML, 9 file JS, 5 file JSON (`0` lỗi cú pháp, `0` lỗi khóa ngoại).
- [x] Kiểm thử đầu-cuối toàn bộ 4 vai trò (Khách, Học sinh, Giáo viên, Admin) + RBAC + Soft-Delete (`0` lỗi console/network).
- [x] Xác nhận đã gỡ khung điền nhanh tài khoản demo khỏi `page/login.html`.
- [x] Kiểm thử Responsive trên Desktop (`1440×900`), Tablet (`768×1024`) và Mobile (`390×844`) (`0` lỗi tràn ngang).
- [x] Cập nhật số liệu thực tế cho `README.md` và `docs/ai-usage-report.md`.
