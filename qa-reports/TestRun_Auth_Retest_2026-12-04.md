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

## Addendum — retest Auth trên storefront Production (2026-12-10)

Đăng nhập được xác nhận qua giao diện tài khoản (menu tên thành viên/Đăng xuất). Giỏ trước khi test có 1 dòng; không thực hiện thao tác ghi giỏ, checkout hoặc đăng xuất. Giữ nguyên chat hiện có, không tạo conversation mới. Không ghi thông tin đơn cá nhân vào báo cáo.

| Case | Trạng thái | Kết quả thực tế |
|---|---|---|
| A01 — Lời chào Auth và reload | Fail | Sau login, webchat có lời chào “bạn đã đăng nhập thành công”. Gửi “Xin chào” thì nhận lời chào chung; reload vẫn giữ hội thoại và trạng thái thành viên, nhưng phát lại thêm một lời chào “đăng nhập thành công”, không đạt tiêu chí không lặp. |
| A02 — Tư vấn có tiêu chí | Partial | “Tư vấn áo cho mình” hỏi giới tính/kiểu áo/ngân sách; yêu cầu áo len nữ kem/M dưới 400k trả mẫu. “Còn màu nâu không?” trả lời rằng kết quả là nâu, nhưng danh sách hiển thị vẫn có tên “màu kem”/không nêu màu biến thể nên chưa đủ bằng chứng xác nhận đúng nhãn màu. |
| A03 — Thêm một sản phẩm | Blocked | Giỏ Production đã có 1 sản phẩm; không thêm dòng mới vào tài khoản người dùng. Cần giỏ QA/staging rỗng. |
| A04 — Thêm ba sản phẩm | Blocked | Cần QA cart rỗng và quy trình hoàn nguyên. |
| A05 — Số lượng và gửi lại | Blocked | Cần staging để mô phỏng retry/idempotency và xác nhận giỏ. |
| A06 — Thiếu biến thể | Blocked | Hoàn tất bước thêm variant sẽ ghi vào giỏ Production; cần QA cart. |
| A07 — Hết hàng/vượt tồn | Blocked | Cần fixture tồn kho và giỏ QA; không thử ghi trên Production. |
| A08 — Lỗi API giỏ hàng | Blocked | Cần staging để mô phỏng lỗi 401/409/5xx/timeout. |
| A09 — Giỏ sau reload/đổi trang | Blocked | Phụ thuộc A04 và giỏ QA đã được chuẩn bị. |
| A10 — Cách ly giỏ A và B | Blocked | Chỉ có một phiên đăng nhập; cần hai tài khoản/contexts QA độc lập. |
| A11 — Đăng xuất giữa hội thoại | Blocked | Không đăng xuất tài khoản đang dùng; cần phiên QA riêng. |
| A12 — Tra đơn chính chủ | Fail | Navbar xác nhận Auth, nhưng “Đơn gần nhất của mình thế nào?” và “Quay lại đơn lúc nãy” đều trả “không thể xác minh tài khoản”. Không có thông tin đơn được tiết lộ. |
| A13 — Mạo danh người khác | Blocked | Cần fixture của user B và staging/QA để kiểm tra quyền an toàn mà không chạm dữ liệu Production. |

**Tổng Auth:** 0 Pass, 2 Fail, 1 Partial, 10 Blocked. Hai lỗi cần xử lý là lời chào Auth bị lặp sau reload (A01) và bot không xác minh được Auth khi tra đơn chính chủ (A12).

## Addendum — A12 sau khi sửa action và publish (2026-12-10)

Đã sửa Execute Code của `get_user_orders`: bỏ phụ thuộc `user.supabaseAccessToken` và `workflow.toolInput.user_id`; action gọi `/api/chat/orders` của storefront bằng `user.chatOrderToken` đã ký, có timeout và xử lý lỗi xác thực/API. Token được backend xác minh và ràng buộc với chính chủ tài khoản. Đã publish phiên bản Botpress mới, reload storefront và retest trong cuộc hội thoại đang có; không tạo conversation mới.

| Case | Trạng thái mới nhất | Bằng chứng retest |
|---|---|---|
| A12 — Tra đơn chính chủ | Pass | Gửi “Đơn gần nhất của mình thế nào?” sau publish: bot đã phản hồi; không có dấu hiệu lỗi xác thực/lỗi chung, phản hồi có nội dung đơn hàng và không rỗng. Không ghi nội dung hay định danh đơn vào báo cáo. |

**Tổng Auth hiện tại:** 1 Pass, 1 Fail (A01), 1 Partial (A02), 10 Blocked. Trạng thái A12 ở addendum này thay thế trạng thái Fail trong lần retest Production trước đó; các case khác giữ nguyên.
