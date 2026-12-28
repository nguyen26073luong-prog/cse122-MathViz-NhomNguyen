# Bảng Kiểm Kê Màn Hình (Screen List) — MathViz THPT

Tổng số: **15 màn hình nền tảng** (4 vai trò) + **6 màn hình dùng chung** = **21 màn hình hoàn chỉnh**.
- **Nhóm thực hiện**: Nhóm Nguyên — **SV1**: Nguyễn Xuân Quân | **SV2**: Hoàng Trần Phương | **SV3**: Lương Vũ Đức Nguyên (MSSV: `2551261061`)
- **Cập nhật lần cuối**: Mốc 3 / Mốc 4 (`T3.4` — đã tích hợp đầy đủ trên nhánh `dev`).

---

## 1. Vai trò Khách (Guest) — 3 màn hình
| STT | Tệp HTML | Tên màn hình | Thao tác CRUD | Chức năng & Điểm nhấn chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 1 | `page/index.html` | Trang chủ giới thiệu | R | Giới thiệu nền tảng, đồ thị hàm bậc 3 động (`#heroGraph`, 4 slider `a, b, c, d`), KPI nổi bật từ `MathVizAPI`, CTA học thử/đăng nhập | SV1 (Nguyễn Xuân Quân) | Hoàn thành |
| 2 | `page/topics.html` | Danh sách chuyên đề | R / C (lưu lộ trình) | Nạp 24 chương GDPT 2018, tìm kiếm, lọc theo lớp (`10/11/12`) & phân môn, xem lộ trình bài học & CTA đăng nhập | SV1 (Nguyễn Xuân Quân) | Hoàn thành |
| 3 | `page/sample-library.html` | Thư viện đề mẫu | R | Kho 60 đề thi PDF thật lọc theo Lớp (`10/11/12`) & Kỳ thi (`GK1/CK1/GK2/CK2`), câu hỏi mẫu kèm Mẹo/Bẫy | SV1 (Nguyễn Xuân Quân) | Hoàn thành |

## 2. Vai trò Học sinh (Student) — 5 màn hình
| STT | Tệp HTML | Tên màn hình | Thao tác CRUD | Chức năng & Điểm nhấn chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 4 | `page/lesson-view.html` | Học bài tương tác | R / U (đánh dấu xong) | Phòng thí nghiệm **78 công cụ 2D/3D** (Lớp 10: 27, 11: 27, 12: 24), bảng biến thiên, Mẹo/Bẫy, liên kết 6 SGK | SV1 (Nguyễn Xuân Quân) | Hoàn thành |
| 5 | `page/quiz-taking.html` | Làm đề luyện | R / C (nộp bài) | Đồng hồ đếm ngược, chấm tức thì, lưu chi tiết `answers` vào `attempts`, lời giải câu sai & làm lại câu sai | SV1 (Nguyễn Xuân Quân) | Hoàn thành |
| 6 | `page/mock-exam.html` | Thi thử toàn đề | R / C (nộp bài) | 2 chế độ: **Kho 60 đề PDF** (phiếu 3 phần 12 TN + 4 Đ/S + 6 TLN) & **Đề trắc nghiệm 50 câu** (OMR 50 ô, phân trang, cảnh báo câu trống) | SV1 (Nguyễn Xuân Quân) | Hoàn thành |
| 7 | `page/my-progress.html` | Bảng điểm & Tiến độ | R | KPI tiến độ, biểu đồ điểm số, tỷ lệ đúng theo chuyên đề, lịch sử bài làm & nhận xét `teacherFeedback` từ GV | SV1 (Nguyễn Xuân Quân) | Hoàn thành |
| 8 | `page/formula-sheet.html` | Bảng công thức | R / U (ghim) | 24 công thức Toán THPT chia 6 nhóm, tìm kiếm nhanh, lọc nhóm & ghim lưu `localStorage` | SV1 (Nguyễn Xuân Quân) | Hoàn thành |

## 3. Vai trò Giáo viên (Teacher) — 4 màn hình
| STT | Tệp HTML | Tên màn hình | Thao tác CRUD | Chức năng & Điểm nhấn chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 9 | `page/lesson-editor.html` | Soạn bài giảng | C / R / U / Đóng | Tạo/sửa bài giảng, thanh công cụ ký hiệu Toán + xem trước trực quan, trạng thái Nháp/Xuất bản/Đóng (`closed`) | SV2 (Hoàng Trần Phương) | Hoàn thành |
| 10 | `page/question-bank.html` | Ngân hàng câu hỏi | C / R / U / Lưu trữ | Quản lý 50 câu hỏi theo dạng bài & độ khó, gắn Mẹo/Bẫy, lưu trữ mềm (`archived`) thay cho xóa cứng | SV2 (Hoàng Trần Phương) | Hoàn thành |
| 11 | `page/exam-manager.html` | Quản lý đề & Chấm | C / R / U / Hủy | Tạo/hủy mềm đề thi (`cancelled`), xem danh sách bài nộp của học sinh và nhập nhận xét phản hồi `teacherFeedback` | SV2 (Hoàng Trần Phương) | Hoàn thành |
| 12 | `page/class-stats.html` | Thống kê lớp | R | KPI lớp học, biểu đồ phổ điểm 0–10 (SVG), danh sách học sinh điểm `< 5.0` cần kèm cặp | SV2 (Hoàng Trần Phương) | Hoàn thành |

## 4. Vai trò Quản trị viên (Admin) — 3 màn hình
| STT | Tệp HTML | Tên màn hình | Thao tác CRUD | Chức năng & Điểm nhấn chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 13 | `page/admin-dashboard.html` | Bảng điều khiển Admin | R / U (duyệt nhanh) | 4 KPI khớp dữ liệu thật, duyệt nhanh GV `pending`, duyệt/từ chối chuyên đề `pending`, Modal cấu hình hệ thống | SV3 (Lương Vũ Đức Nguyên) | Hoàn thành |
| 14 | `page/admin-users.html` | Quản lý tài khoản | C / R / U / Vô hiệu hóa | Tìm kiếm, lọc vai trò/trạng thái, Modal Thêm/Sửa/Phân quyền, Duyệt & Vô hiệu hóa/Mở lại mềm (`disabled`/`active`) | SV3 (Lương Vũ Đức Nguyên) | Hoàn thành |
| 15 | `page/admin-topics.html` | Quản lý chuyên đề | C / R / U / Hủy | Tìm kiếm, lọc lớp/phân môn/trạng thái, Modal Thêm/Sửa, sắp xếp thứ tự `order`, Hủy/Khôi phục mềm (`cancelled`/`active`) | SV3 (Lương Vũ Đức Nguyên) | Hoàn thành |

## 5. Nhóm màn hình dùng chung (Shared) — 6 màn hình
| STT | Tệp HTML | Tên màn hình | Vai trò sử dụng | Chức năng chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 16 | `page/login.html` | Đăng nhập | Tất cả | Đăng nhập qua `MathVizAPI`, hỗ trợ `?next=...`, chặn `pending`/`disabled`, điền nhanh 3 tài khoản demo | SV3 (Lương Vũ Đức Nguyên) | Hoàn thành |
| 17 | `page/register.html` | Đăng ký | Khách | Validation đầy đủ, ẩn khối lớp khi chọn GV (trạng thái `pending`), HS ở trạng thái `active` | SV3 (Lương Vũ Đức Nguyên) | Hoàn thành |
| 18 | `page/forgot-password.html` | Quên mật khẩu | Khách | Khôi phục mật khẩu qua email kèm validation & trạng thái Loading/Success/Error | SV3 (Lương Vũ Đức Nguyên) | Hoàn thành |
| 19 | `page/profile.html` | Hồ sơ cá nhân | SV / GV / Admin | Xem & cập nhật họ tên/khối lớp thật, đồng bộ topbar/sidebar | SV3 (Lương Vũ Đức Nguyên) | Hoàn thành |
| 20 | `page/403.html` | Lỗi phân quyền | Tất cả | Thông báo không có quyền truy cập, hiển thị vai trò hiện tại & nút về trang chính / đăng xuất | SV3 (Lương Vũ Đức Nguyên) | Hoàn thành |
| 21 | `page/404.html` | Không tìm thấy trang | Tất cả | Thông báo đường dẫn không tồn tại + nút quay về trang chủ theo vai trò / quay lại trang trước | SV3 (Lương Vũ Đức Nguyên) | Hoàn thành |
