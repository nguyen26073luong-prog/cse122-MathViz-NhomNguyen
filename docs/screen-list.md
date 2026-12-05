# Bảng Kiểm Kê Màn Hình (Screen List) — MathViz THPT

Tổng số: **15 màn hình nền tảng** (chia theo 4 vai trò) + **6 màn hình dùng chung**.
- **Nhóm thực hiện**: Nhóm Nguyên — **SV1**: Nguyễn Xuân Quân | **SV2**: Hoàng Trần Phương | **SV3**: Lương Vũ Đức Nguyên

---

## 1. Vai trò Khách (Guest) — 3 màn hình
| STT | Tệp HTML | Tên màn hình | Thao tác CRUD | Chức năng & Điểm nhấn chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 1 | `index.html` | Trang chủ giới thiệu | R | Giới thiệu khóa học, khung demo đồ thị động kéo thanh trượt, thống kê nổi bật, CTA học thử/đăng ký | SV1 (Nguyễn Xuân Quân) | Đã thiết kế Figma |
| 2 | `topics.html` | Danh sách chuyên đề | R / C (lưu lộ trình) | Tìm kiếm chuyên đề, lọc theo lớp (10/11/12) & phân môn (Giải tích/Hình học), lưu lộ trình | SV1 (Nguyễn Xuân Quân) | Đã thiết kế Figma |
| 3 | `sample-library.html` | Thư viện đề mẫu | R | Xem trước đề minh họa THPT, câu hỏi mẫu kèm Mẹo giải nhanh & Bẫy thường gặp | SV1 (Nguyễn Xuân Quân) | Đã thiết kế Figma |

## 2. Vai trò Học sinh (Student) — 5 màn hình
| STT | Tệp HTML | Tên màn hình | Thao tác CRUD | Chức năng & Điểm nhấn chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 4 | `lesson-view.html` | Học bài tương tác | R / U (đánh dấu xong) | Bài giảng lý thuyết + Đồ thị hàm số động 2D + Mô phỏng hình không gian 3D + Hộp Mẹo/Bẫy | SV1 (Nguyễn Xuân Quân) | Đã thiết kế Figma |
| 5 | `quiz-taking.html` | Làm đề luyện | R / C (nộp bài) | Trắc nghiệm có đồng hồ đếm ngược, bảng câu hỏi, chấm tức thì, lời giải câu sai & làm lại câu sai | SV1 (Nguyễn Xuân Quân) | Đã thiết kế Figma |
| 6 | `mock-exam.html` | Thi thử toàn đề | R / C (nộp bài) | Phòng thi 90 phút / 50 câu, phiếu tô đáp án OMR, cảnh báo câu bỏ trống, quy đổi điểm THPT | SV1 (Nguyễn Xuân Quân) | Đã thiết kế Figma |
| 7 | `my-progress.html` | Bảng điểm & Tiến độ | R | 4 thẻ KPI, biểu đồ điểm số theo lần làm, tỷ lệ đúng theo dạng bài, gợi ý chuyên đề cần ôn | SV1 (Nguyễn Xuân Quân) | Đã thiết kế Figma |
| 8 | `formula-sheet.html` | Bảng công thức | R / U (ghim) | Tổng hợp công thức Toán THPT, tìm kiếm nhanh, lọc và ghim công thức hay quên | SV1 (Nguyễn Xuân Quân) | Đã thiết kế Figma |

## 3. Vai trò Giáo viên (Teacher) — 4 màn hình
| STT | Tệp HTML | Tên màn hình | Thao tác CRUD | Chức năng & Điểm nhấn chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 9 | `lesson-editor.html` | Soạn bài giảng | C / R / U / Đóng | Tạo/sửa bài giảng, cấu hình `graphConfig`, validation biểu mẫu, trạng thái Nháp/Xuất bản/Đóng | SV2 (Hoàng Trần Phương) | Đã thiết kế Figma |
| 10 | `question-bank.html` | Ngân hàng câu hỏi | C / R / U / Lưu trữ | Quản lý câu hỏi theo dạng bài & độ khó, gắn Mẹo giải nhanh/Bẫy, lưu trữ thay cho xóa cứng | SV2 (Hoàng Trần Phương) | Đã thiết kế Figma |
| 11 | `exam-manager.html` | Quản lý đề & Chấm | C / R / U / Hủy | Tạo/hủy đề thi, xem danh sách bài nộp của học sinh và nhập nhận xét phản hồi | SV2 (Hoàng Trần Phương) | Đã thiết kế Figma |
| 12 | `class-stats.html` | Thống kê lớp | R | KPI lớp học, biểu đồ phổ điểm 0–10, danh sách học sinh điểm `< 5.0` cần kèm cặp | SV2 (Hoàng Trần Phương) | Đã thiết kế Figma |

## 4. Vai trò Quản trị viên (Admin) — 3 màn hình
| STT | Tệp HTML | Tên màn hình | Thao tác CRUD | Chức năng & Điểm nhấn chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 13 | `admin-dashboard.html` | Bảng điều khiển Admin | R / U (duyệt nhanh) | Thống kê tổng người dùng, chuyên đề, đề thi, lượt làm bài; duyệt nhanh giáo viên chờ | SV3 (Lương Vũ Đức Nguyên) | Đã thiết kế Figma |
| 14 | `admin-users.html` | Quản lý tài khoản | C / R / U / Vô hiệu hóa | Tìm kiếm, lọc theo vai trò, duyệt tài khoản chờ, phân quyền & vô hiệu hóa tài khoản | SV3 (Lương Vũ Đức Nguyên) | Đã thiết kế Figma |
| 15 | `admin-topics.html` | Quản lý chuyên đề | C / R / U / Hủy | Thêm/sửa chuyên đề, gắn khối lớp & phân môn, sắp xếp thứ tự, hủy chuyên đề cũ | SV3 (Lương Vũ Đức Nguyên) | Đã thiết kế Figma |

## 5. Nhóm màn hình dùng chung (Shared) — 6 màn hình
| STT | Tệp HTML | Tên màn hình | Vai trò sử dụng | Chức năng chính | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|
| 16 | `login.html` | Đăng nhập | Tất cả | Đăng nhập email/mật khẩu, validation, chuyển hướng theo vai trò | SV3 (Lương Vũ Đức Nguyên) | Đã thiết kế Figma |
| 17 | `register.html` | Đăng ký | Khách | Tạo tài khoản Học sinh / Giáo viên (chờ duyệt), validation | SV3 (Lương Vũ Đức Nguyên) | Đã thiết kế Figma |
| 18 | `forgot-password.html` | Quên mật khẩu | Khách | Khôi phục mật khẩu qua email | SV3 (Lương Vũ Đức Nguyên) | Đã thiết kế Figma |
| 19 | `profile.html` | Hồ sơ cá nhân | SV / GV / Admin | Xem & cập nhật thông tin cá nhân, khối lớp | SV3 (Lương Vũ Đức Nguyên) | Đã thiết kế Figma |
| 20 | `403.html` | Lỗi phân quyền | Tất cả | Thông báo không có quyền truy cập + điều hướng về trang chủ | SV3 (Lương Vũ Đức Nguyên) | Đã thiết kế Figma |
| 21 | `404.html` | Không tìm thấy trang | Tất cả | Thông báo đường dẫn không tồn tại + nút quay về | SV3 (Lương Vũ Đức Nguyên) | Đã thiết kế Figma |
