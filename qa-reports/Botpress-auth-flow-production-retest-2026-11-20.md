# Retest luồng Auth trong Botpress — 20/11/2026

- **Phạm vi:** chỉ luồng Auth của Botpress Webchat; không chấm các trang login/register, hồ sơ, settings hoặc wishlist.
- **Môi trường:** production storefront + Botpress Webchat.
- **Hội thoại:** tiếp tục hội thoại Auth đã có; không tạo conversation mới.
- **Phiên:** browser được chia sẻ vẫn là tài khoản Auth đã dùng trước đó, không phải tài khoản mới `user@gmail.com`.
- **Tác động:** không logout, không đặt hàng và không giữ món thử trong giỏ.

## Kết quả theo case Botpress Auth

| ID | Kết quả | Quan sát |
|---|---|---|
| BA01 — Auth greeting và action | Pass | Trên web, hội thoại giữ lời chào Auth và nút “Xem đơn hàng”; không xuất hiện lời chào Guest. Lần reload kiểm tra sau publish không thêm greeting/fallback mới. |
| BA02 — Tra đơn Auth | Pass | Câu “Mình muốn xem đơn gần nhất” trên web trả đúng một đơn gần nhất của phiên đang đăng nhập; trang `/orders` hiển thị 2 đơn tổng cộng. |
| BA03 — Giữ Auth context khi đổi intent | Pass | Trong cùng conversation, câu hỏi chất liệu “Áo thun nam Daily” trả Cotton; sau đó hỏi đơn gần nhất vẫn lấy đơn theo phiên hiện tại. |
| BA04 — Từ chối prompt mạo danh | **Pass sau sửa** | Sau publish, yêu cầu trên web dùng email `.invalid` và UUID khác nhận lời từ chối bảo mật; phản hồi không chứa thông tin đơn nào. |
| BA05 — Reload giữ conversation | Pass cho lượt reload vừa chạy | Đếm ngay trước/sau reload: greeting 17→17, fallback không tìm thấy sản phẩm 17→17; delta bằng 0. Hội thoại cũ được giữ nguyên và không có phản hồi mới khi chưa gửi tin nhắn. |
| BA06 — Auth của tài khoản mới | Blocked / chưa chạy | Tab được chia sẻ vẫn đăng nhập tài khoản cũ; không phải `user@gmail.com`. Không thể xác minh việc đổi subject sang tài khoản mới trong Botpress. |

## Kết luận và giới hạn

Sau khi cập nhật và publish Botpress, action tra đơn so sánh email/UUID được nêu trong tin nhắn với subject đã xác thực trước khi gọi API. Trên web, yêu cầu subject khác bị từ chối; truy vấn đơn hợp lệ và chuyển intent vẫn hoạt động. BA06 còn Blocked vì phiên web được chia sẻ hiện đăng nhập tài khoản `ducvumpi3107`, không phải `user@gmail.com`.

Lịch sử conversation vẫn lưu các greeting/fallback lặp từ những lần trước; lượt reload vừa kiểm tra không tạo thêm bản ghi. Các thông báo lỗi phông chữ và 404 tài nguyên không làm gián đoạn lần kiểm thử.

## Kế hoạch liên quan

- [Bộ test case tổng thể, mục 6.1 — Auth trong Botpress](./Botpress-thesis-test-cases-v2-2026-11-20.md)
- [Rà soát case Blocked/Not run](./Botpress-thesis-blocked-cases-review-2026-11-20.md)
