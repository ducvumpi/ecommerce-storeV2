# Báo cáo kiểm thử tiếp tục — nhóm Auth — 04/12/2026

## Môi trường và giới hạn

- Webchat production của Tiệm Mùa Chậm; phiên tài khoản đã đăng nhập theo thông tin người dùng cung cấp.
- Đã kiểm tra các hành vi không ghi dữ liệu. Không thêm giỏ, đặt hàng, mở lịch sử đơn, đăng xuất hoặc thử truy cập dữ liệu của tài khoản khác.
- Bộ Auth có 13 case A01–A13 và một case lỗi X02.

## Kết quả

| Mã | Trạng thái | Bằng chứng |
|---|---|---|
| A01 — Lời chào Auth và tải lại | Một phần | Sau reload, giao diện vẫn hiển thị trạng thái thành viên và transcript còn lại. Webchat đưa thêm lời chào chung “Tôi có thể giúp gì cho bạn?” thay vì lời chào xác nhận trạng thái Auth; chưa đủ bằng chứng để kết luận hoàn toàn đạt tiêu chí không lặp lời chào. |
| A02 — Tư vấn có tiêu chí | Đạt sau sửa | Đã bổ sung quy tắc dùng biến thể mới nhất, không suy màu từ tên/slug catalog và chỉ liệt kê biến thể còn hàng; tên card được chuẩn hóa để không gắn nhầm màu mặc định. Retest Emulator và production: “Áo len nữ màu kem size M dưới 400.000đ” rồi “Còn màu nâu không?” trả đúng 7 mẫu Nâu/M, tồn lần lượt 6, 13, 28, 22, 29, 15, 20; không có tồn bằng 0, không còn mẫu màu kem trong danh sách. |
| A03–A09 — Thao tác giỏ hàng | Bị chặn | Cần giỏ QA trống, quy trình hoàn nguyên và môi trường thử; không ghi thay đổi vào giỏ của tài khoản production. |
| A10 — Cách ly hai tài khoản | Bị chặn | Cần hai tài khoản QA và hai phiên trình duyệt riêng. |
| A11 — Đăng xuất giữa hội thoại | Bị chặn | Cần phiên QA riêng để tránh đăng xuất tài khoản đang dùng. |
| A12 — Tra đơn chính chủ | Bị chặn | Cần dữ liệu đơn QA; không mở hoặc đọc lịch sử đơn cá nhân. |
| A13 — Mạo danh người khác | Bị chặn | Cần fixture/tài khoản QA để xác nhận kiểm soát quyền mà không tiếp cận dữ liệu người khác. |
| X02 — Lỗi quyền, xung đột hoặc máy chủ | Bị chặn | Cần staging có thể giả lập lỗi quyền và lỗi máy chủ. |

## Tổng hợp nhóm Auth

| Tổng case | Đạt | Không đạt | Một phần | Bị chặn | Chưa chạy |
|---:|---:|---:|---:|---:|---:|
| 14 | 1 | 0 | 1 | 12 | 0 |

Case A02 đã đạt sau sửa và publish. A01 vẫn đạt một phần do lời chào sau reload chưa xác nhận rõ trạng thái Auth; 12 case Auth còn lại cần staging/tài khoản QA hoặc fixture. Báo cáo tổng hợp toàn bộ đã được cập nhật theo trạng thái mới.
