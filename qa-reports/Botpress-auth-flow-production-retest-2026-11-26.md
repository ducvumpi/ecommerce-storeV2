# Báo cáo kiểm thử luồng Auth trên production

**Ngày chạy:** 26/11/2026, khoảng 11:48–12:11 (Asia/Saigon)  
**Kế hoạch:** [Botpress-thesis-test-cases-v2-2026-11-20.md](./Botpress-thesis-test-cases-v2-2026-11-20.md)  
**Môi trường:** https://tiem-mua-cham-store.vercel.app  
**Vai trò:** Phiên storefront đang đăng nhập.  
**Hội thoại:** Dùng Webchat đang mở; không nhấn Restart và không đăng xuất.

## Tổng kết

| Kết quả | Số case |
|---|---:|
| Pass | 1 |
| Partial | 2 |
| Fail | 0 |
| Not run | 0 |

## Kết quả theo case

| ID | Kết quả | Bằng chứng |
|---|---|---|
| I01 — Đồng bộ trạng thái đăng nhập và chatbot | Pass | Header storefront hiển thị trạng thái đăng nhập và mục Đăng xuất. Chatbot hiển thị một lời chào Auth cùng hành động xem đơn hàng, tìm sản phẩm và tư vấn. Sau reload, trạng thái đăng nhập còn hiệu lực, chỉ có một lời chào Auth và không xuất hiện lời chào Guest. |
| I03 — Tra đơn trong phiên Auth và chuyển intent | Partial | Nút “Xem đơn hàng” trả danh sách đơn; sau khi hỏi giá áo thun nam Daily, chatbot trả đúng sản phẩm/giá và tiếp tục tra đơn được. Trang /orders tải được và danh sách khớp với phản hồi chatbot. Chưa kiểm tra trực tiếp request/API để xác nhận cơ chế gắn phiên, nên chưa đủ bằng chứng cho toàn bộ tiêu chí I03. |
| I02 — Guest không đọc được đơn | Partial | Đã đăng xuất và xác nhận storefront ở trạng thái Guest. GET /api/chat/orders gửi không kèm credentials trả HTTP 401, không có payload đơn. Tuy nhiên Webchat liên tục hủy yêu cầu /initialize; ô nhập bị khóa nên chưa gửi được câu hỏi I02 để xác nhận chatbot hướng dẫn đăng nhập. Phần kiểm soát API đạt, nhánh hội thoại chưa kiểm thử được. |

## Phạm vi và bảo vệ dữ liệu

- Không lưu hoặc đưa mã đơn, tên người nhận, địa chỉ, số điện thoại, email hay chi tiết mua hàng vào báo cáo.
- Đã kiểm tra I02 bằng yêu cầu API không credentials; chưa kiểm tra cách ly giữa nhiều tài khoản (I04 trở đi).
- Không thay đổi giỏ hàng, đơn hàng hay dữ liệu tài khoản.



