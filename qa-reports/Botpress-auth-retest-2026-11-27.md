# Retest luồng Auth Botpress — 27/11/2026

## Phạm vi

- Production storefront, phiên QA đã đăng nhập.
- Conversation Auth mới, sau đó chuyển intent trong cùng hội thoại.
- Logout → Guest và kiểm tra quyền tra cứu đơn.
- Không tạo đơn, thanh toán hoặc sửa giỏ trong lượt retest này.

## Kết quả production

| Case | Trạng thái | Bằng chứng |
|---|---|---|
| Auth UI và greeting | Pass (smoke) | Header nhận diện phiên Thành viên; conversation mới có action xem đơn. |
| Tra đơn bằng action | Pass (smoke) | Bot trả tóm tắt đơn của phiên đã đăng nhập. Mã đơn và dữ liệu nhận diện không lưu trong báo cáo. |
| Auth chuyển intent | Pass (smoke) | Hỏi giá Daily, nhận giá và biến thể; hỏi đơn gần nhất tiếp theo thì bot trở lại intent đơn hàng. |
| Guest không đọc đơn qua API | Pass | Sau logout, GET `/api/chat/orders` không kèm credential trả `401`; body yêu cầu đăng nhập và không có đơn. |
| Logout trong conversation (I05) | Partial trước sửa | Logout tạo conversation Guest mới và không giữ transcript đơn Auth cũ. Câu hỏi đơn được giao nhưng phản hồi chỉ xuất hiện sau reload trang; không thấy dữ liệu đơn cũ bị lộ. |

## Sửa Auth trong repo chính

- [navbar.tsx](../src/app/components/ui/layout/navbar.tsx): chỉ điều hướng sang `/collections` khi logout từ route có dữ liệu tài khoản. Trên trang công khai giữ nguyên route để tránh hủy quá trình Webchat chuyển Auth → Guest.
- [BotpressChat.tsx](../src/app/components/ui/chatAI/BotpressChat.tsx): sau reload cùng conversation, gửi lại event `tokenRefreshOnly` nếu tab hiện tại chưa xác nhận đã cấp capability mới; không đánh dấu token mới trước khi gửi thành công.
- Nhánh Guest và điều kiện phân quyền tra đơn không thay đổi.

## Kiểm tra

- `tsc --noEmit`: Pass.
- `git diff --check`: Pass.
- ESLint: chưa chạy được vì dự án chưa có cấu hình `eslint.config.js` tương thích với ESLint 9.
- Các sửa đổi trên là thay đổi local trong repo chính, **chưa được deploy**. Production smoke test phía trên kiểm tra bản đang chạy trước các sửa đổi này; cần deploy rồi retest logout → Guest để xác nhận hết phản hồi trễ.

## Còn thiếu

I04/I10 cần tài khoản QA-B riêng; I06/I07 cần staging hoặc trace/API fault fixture. Không kết luận các case này đã đạt.

## Retest logout sau deploy — 27/11/2026

- Phiên Auth production: action xem đơn thành công; hỏi giá Daily rồi hỏi đơn lại cùng conversation cũng thành công.
- Logout trên trang công khai giữ nguyên route và chuyển header/Webchat sang Guest.
- Câu hỏi đơn đầu tiên sau logout không nhận phản hồi trong lượt retest. Câu hỏi sản phẩm kế tiếp được trả lời; câu hỏi đơn tiếp theo nhận hướng dẫn đăng nhập, không có dữ liệu đơn Auth cũ.
- API `/api/chat/orders` không credential trả `401`.

### Sửa lượt đầu sau logout

Đã cập nhật [BotpressChat.tsx](../src/app/components/ui/chatAI/BotpressChat.tsx) để giữ Webchat đóng trong lúc tạo conversation Guest và mở lại sau khi nhận được phản hồi Botpress đầu tiên; nếu quá thời hạn chờ, báo người dùng thử gửi lại. Mục đích là ngăn tin nhắn đầu tiên chạy đua với quá trình đổi identity.

`tsc --noEmit` và `git diff --check` đạt. Bản sửa mới này là local, chưa deploy; cần retest logout → hỏi đơn trên production sau deploy. ESLint chưa chạy được vì repo thiếu cấu hình ESLint 9 (`eslint.config.js`).

## Retest sau deploy — 27/11/2026 (production)

### Kết quả

| Case | Trạng thái | Bằng chứng |
|---|---|---|
| Auth: mở hội thoại mới và dùng action xem đơn | PASS | Bot trả tóm tắt đơn của tài khoản đang đăng nhập. Nội dung/định danh đơn được lược bỏ khỏi báo cáo. |
| Auth: hỏi thông tin sản phẩm trong cùng hội thoại | PASS | Bot trả thẻ sản phẩm và thông tin giá/biến thể. |
| Logout trên trang công khai | PARTIAL | Header chuyển sang trạng thái Guest và URL vẫn ở trang chủ, nhưng console ghi lỗi đồng bộ Botpress identity: `e.isOpen is not a function`. |
| Guest: transcript sau logout | FAIL — nghiêm trọng | Hội thoại đang mở vẫn hiển thị dữ liệu hội thoại Auth trước đó sau khi logout. |
| Guest: hỏi tra cứu đơn sau logout | FAIL — nghiêm trọng | Gửi câu hỏi trong trạng thái Guest nhưng bot vẫn trả dữ liệu đơn của phiên Auth trước đó. Không ghi mã đơn, tên sản phẩm hay tổng tiền tại đây. |
| Guest: tìm sản phẩm | CHƯA KIỂM TRA ở phiên Guest sau logout | Không dùng kết quả từ phiên Auth để kết luận. |

### Kết luận

Bản deploy hiện tại **chưa đạt tiêu chí cách ly Auth/Guest**. Sau logout, transcript cũ còn hiển thị và yêu cầu tra cứu đơn của Guest đã nhận dữ liệu Auth. Dừng nghiệm thu luồng Auth/Guest cho tới khi conversation được reset/cách ly trước khi cho Guest gửi yêu cầu, identity Botpress đồng bộ thành công, và retest chứng minh Guest bị từ chối tra đơn. Đây là kiểm tra trên production; không tạo hoặc thay đổi đơn hàng.
### Hotfix local sau retest

Nguồn lỗi xác định trong [BotpressChat.tsx](../src/app/components/ui/chatAI/BotpressChat.tsx): nhánh logout gọi `webchat.isOpen()` mà không kiểm tra SDK production có cung cấp hàm này hay không. Ngoại lệ làm dừng reset conversation; luồng Guest sau đó tiếp tục dùng conversation Auth cũ.

Đã sửa local để kiểm tra `isOpen` trước khi gọi và **fail closed**: nếu không xác nhận được conversation mới sau logout thì không gửi event Guest vào conversation Auth cũ, đóng widget nếu SDK hỗ trợ, và báo tải lại trang. `tsc --noEmit` và `git diff --check` đạt sau sửa. Hotfix này chưa deploy; production vẫn đang ở trạng thái FAIL nêu trên và cần triển khai rồi retest logout → tra đơn Guest.
