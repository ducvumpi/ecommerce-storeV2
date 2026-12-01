# Báo cáo retest 4 case lỗi luồng Auth

**Ngày:** 30/11/2026  
**Môi trường:** Production storefront và Botpress Webchat  
**Phiên:** AUTH-A đã đăng nhập; cùng hội thoại được giữ trong suốt retest  
**Phạm vi:** A04, A06, A07, A12. Không checkout, không tạo đơn và không đăng xuất.

## Kết quả

| Case | Kết quả | Bằng chứng retest |
|---|---|---|
| A04 — Đổi sản phẩm khi thêm giỏ | **Pass** | Sau các yêu cầu trước đó về Daily nam, gửi `Thêm 1 Áo len nữ Basic màu kem size M vào giỏ`. Bot nhận diện đúng Áo len nữ Basic, biến thể Kem/M còn 5; không còn trả nhầm biến thể Daily. Một sản phẩm thử được thêm và đã xóa khỏi giỏ sau retest. |
| A06 — Bổ sung màu/size | **Pass** | Gửi `Thêm áo thun nam Daily vào giỏ`; bot hỏi màu và size. Trả lời `Đen, size M`; bot xác nhận gửi thêm đúng Daily Đen/M. Dòng thử nghiệm đã xóa khỏi giỏ. |
| A07 — Số lượng vượt tồn | **Pass** | Với tồn hiển thị 24, gửi yêu cầu thêm 25 Daily Đen/M. Bot từ chối số lượng vượt tồn và hỏi chọn số lượng không quá 24; không có dòng hàng được thêm. |
| A12 — Quay lại đơn vừa tra | **Pass** | Tra đơn gần nhất `faa1156d`, tìm sản phẩm áo len nữ, rồi gửi `Quay lại đơn lúc nãy`. Bot chỉ trả lại đơn `faa1156d` (27/10/2026, hoàn tất, 349.000đ), không trả nhiều đơn và không báo nhầm là không có đơn. |

## Phạm vi Guest

Các thay đổi cart được đặt sau chốt kiểm tra đăng nhập hiện có; nhánh chặn Guest không bị thay đổi. Không đăng xuất để chạy lại Guest trong phiên này, vì vậy đây là kiểm tra phạm vi thay đổi chứ không phải kết quả retest Guest độc lập.

## Trạng thái sau retest

- Các cập nhật Botpress đã được publish thành công.
- Giỏ hàng AUTH-A đã được kiểm tra lại và đang trống.
- Không checkout, không tạo đơn và không thay đổi trạng thái đăng nhập.
