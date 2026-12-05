# Đề xuất Dự án (Project Proposal) — BTL-03: MathViz THPT

- **Học phần**: Phát triển ứng dụng Web cơ bản (CSE122)
- **Tên sản phẩm**: **MathViz THPT** — Hệ thống hỗ trợ giảng dạy và học tập môn Toán THPT
- **Loại sản phẩm**: Web Frontend nguyên mẫu (đa vai trò, CRUD mô phỏng qua Mock API `db.json` / `localStorage`, Responsive Desktop/Mobile, tương tác JS & Canvas/SVG).

---

## 1. Bối cảnh & Mục tiêu
Học sinh THPT thường gặp khó khăn khi hình dung sự biến thiên của đồ thị hàm số theo tham số, hình học không gian Oxyz và dễ mắc các bẫy trắc nghiệm thường gặp. **MathViz THPT** giải quyết bài toán này bằng cách kết hợp:
1. **Truyền đạt kiến thức trực quan**: Đồ thị hàm số động, mô phỏng 3D, sơ đồ phân loại dạng bài kèm mẹo giải nhanh & bẫy.
2. **Chu trình Học – Luyện – Thi – Theo dõi khép kín**: Học bài → Làm đề luyện có giải thích câu sai → Thi thử 90 phút → Thống kê điểm yếu để ôn lại.
3. **Hỗ trợ Giáo viên & Quản trị viên**: Soạn bài giảng gắn cấu hình đồ thị, quản lý ngân hàng câu hỏi, chấm phản hồi và thống kê phổ điểm lớp.

## 2. Phạm vi chức năng theo 4 Vai trò
| Vai trò | Số màn hình | Chức năng cốt lõi |
|---|---|---|
| **Khách (Guest)** | 3 | Xem trang chủ & đồ thị demo, tìm kiếm/lọc chuyên đề lớp 10–12, xem thư viện đề mẫu & mẹo giải nhanh. |
| **Học sinh (Student)** | 5 | Học bài tương tác (2D/3D), làm đề luyện có đồng hồ & giải thích câu sai, thi thử 90 phút (50 câu), xem biểu đồ tiến độ, tra cứu & ghim công thức. |
| **Giáo viên (Teacher)** | 4 | Soạn bài & cấu hình `graphConfig`, CRUD + Lưu trữ câu hỏi, tạo/hủy đề & nhận xét bài làm, thống kê phổ điểm lớp & học sinh yếu (`< 5.0`). |
| **Quản trị viên (Admin)** | 3 | Xem bảng điều khiển tổng quan, duyệt/vô hiệu hóa/phân quyền tài khoản, CRUD + Hủy chuyên đề & sắp xếp thứ tự. |
| **Dùng chung** | 6+ | `login`, `register`, `forgot-password`, `profile`, `403`, `404` và đầy đủ trạng thái Loading / Empty / Error. |

## 3. Điểm nhấn truyền đạt kiến thức trực quan
1. **Đồ thị hàm số động (Canvas/SVG)**: Thay đổi hệ số `a, b, c, d` bằng thanh trượt và quan sát ngay sự thay đổi cực trị, tiệm cận.
2. **Mô phỏng hình học không gian 3D**: Xoay hình chóp / hệ trục Oxyz trực tiếp trên trình duyệt.
3. **Sơ đồ dạng bài & Hộp Mẹo/Bẫy**: Gắn trực tiếp vào từng bài giảng và câu hỏi trắc nghiệm.
4. **Phòng thi thử thông minh**: Đồng hồ đếm ngược đổi màu cảnh báo, phiếu tô đáp án, chấm tức thì và cho phép làm lại các câu làm sai.

## 4. Quy tắc nghiệp vụ & Chất lượng giao diện
- **Không xóa cứng dữ liệu nghiệp vụ**: Sử dụng trường `status` (`closed`, `archived`, `cancelled`, `disabled`).
- **Bao phủ trạng thái bắt buộc**: Đang tải (Skeleton), Rỗng (Empty + nút đặt lại), Lỗi (Error + nút thử lại), Nháp, Chờ duyệt, Hoàn thành, Đã hủy/Lưu trữ.
- **Responsive & Accessibility**: Tương thích Desktop (`>= 1024px`), Tablet (`768–1023px`), Mobile (`< 768px`), kiểm tra hợp lệ biểu mẫu (form validation) đầy đủ.
