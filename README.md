# MathViz THPT — Hệ thống hỗ trợ giảng dạy và học tập môn Toán THPT

- **Học phần**: Phát triển ứng dụng Web cơ bản — **CSE122**
- **Đề tài**: **BTL-03 — MathViz THPT**
- **Nhóm thực hiện**: **Nhóm Nguyên** — SV1: Nguyễn Xuân Quân | SV2: Hoàng Trần Phương | SV3: Lương Vũ Đức Nguyên
- **Kho mã nguồn**: https://github.com/nguyen26073luong-prog/cse122-MathViz-NhomNguyen
- **Thiết kế Figma**: https://www.figma.com/design/xaDHgBzoBp1xAEh41m9g5l

---

## 1. Giới thiệu sản phẩm
**MathViz THPT** là ứng dụng Web nguyên mẫu hỗ trợ giảng dạy và học tập môn Toán bậc THPT (lớp 10, 11, 12) theo định hướng **trực quan hóa kiến thức**:
- Vẽ **đồ thị khảo sát hàm số động** bằng HTML5 Canvas / SVG (kéo thanh trượt thay đổi hệ số `a, b, c, d`, tự động đánh dấu cực trị & tiệm cận).
- **Mô phỏng hình học không gian 3D** trực quan (xoay góc `0–360°`).
- Hệ thống **Mẹo giải nhanh & Bẫy thường gặp** gắn theo từng dạng bài.
- Phòng **Luyện đề & Thi thử 90 phút** với đồng hồ đếm ngược, phiếu tô đáp án 50 câu, chấm điểm tức thì, hiển thị lời giải câu sai và làm lại câu sai.

## 2. Vai trò & Kiến trúc hệ thống
Hệ thống phục vụ **4 vai trò** với **15 màn hình nền tảng** cùng nhóm màn hình dùng chung:
1. **Khách (Guest)**: Khám phá trang chủ, tra cứu chuyên đề, xem trước đề minh họa.
2. **Học sinh (Student)**: Học bài tương tác, làm đề luyện, thi thử toàn đề, theo dõi tiến độ & bảng công thức.
3. **Giáo viên (Teacher)**: Soạn bài giảng & cấu hình đồ thị, quản lý ngân hàng câu hỏi, quản lý đề & chấm phản hồi, xem thống kê phổ điểm lớp.
4. **Quản trị viên (Admin)**: Quản lý tài khoản/phân quyền, quản lý chuyên đề, bảng điều khiển tổng quan hệ thống.

## 3. Công nghệ sử dụng
- **Frontend**: HTML5 ngữ nghĩa (semantic), CSS3 Responsive (Design System chuẩn Light mode), JavaScript (ES6+ Modules), HTML5 Canvas/SVG.
- **Mock API & Dữ liệu**: `db.json` (JSON Server / LocalStorage fallback) với 7 thực thể (`users`, `topics`, `lessons`, `questions`, `exams`, `attempts`, `formulas`).
- **Quy ước nghiệp vụ**: Không xóa cứng dữ liệu nghiệp vụ — sử dụng trạng thái (`closed`, `archived`, `cancelled`, `disabled`).

## 4. Cấu trúc thư mục
```text
cse122-MathViz-NhomNguyen/
├── README.md
├── assets/                       # Tài nguyên hình ảnh, biểu tượng
├── css/                          # Stylesheet (CSS)
├── design/
│   └── figma-link.txt            # Liên kết chính thức Figma
├── docs/
│   ├── project-proposal.md       # Đề xuất & phân tích nghiệp vụ dự án
│   ├── screen-list.md            # Bảng kiểm kê đầy đủ màn hình theo 4 vai trò
│   └── team-assignment.md        # Phân công công việc nhóm
├── js/                           # Mã nguồn JavaScript
└── pages/                        # Các trang giao diện HTML
```

## 5. Quy trình làm việc Git
- `main`: Nhánh ổn định để nghiệm thu & nộp bài.
- `dev`: Nhánh tích hợp chung giữa các thành viên.
- `feature/<svx>-<ten-tinh-nang>`: Nhánh phát triển từng màn hình/chức năng, sử dụng Conventional Commits (`feat:`, `fix:`, `style:`, `refactor:`, `docs:`).
