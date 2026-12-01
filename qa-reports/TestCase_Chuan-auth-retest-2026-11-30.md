# Báo cáo kiểm thử luồng Auth

**Ngày kiểm thử:** 30/11/2026  
**Môi trường:** Production storefront và Botpress Webchat  
**Tài khoản:** AUTH-A (ẩn danh trong báo cáo)  
**Tiêu chí:** [TestCase_Chuan.md](./TestCase_Chuan.md)  
**Phạm vi:** Kiểm thử trên phiên đã đăng nhập. Không checkout, không tạo đơn và không đăng xuất tài khoản.

## Tổng kết

| Trạng thái | Số case |
|---|---:|
| Pass | 1 |
| Fail | 4 |
| Partial | 3 |
| Blocked | 6 |
| **Tổng** | **14** |

## Kết quả theo case

| Case | Trạng thái | Kết quả và bằng chứng |
|---|---|---|
| A01 — Lời chào Auth và reload | **Partial** | Tạo hội thoại mới khi đã đăng nhập; webchat hiện một lời chào chung. Gửi “xin chào” không nhận được phản hồi tiếp theo trong thời gian chờ; không xác nhận được lời chào/đáp ứng có phân biệt trạng thái Auth. Hội thoại vẫn được lưu sau khi chuyển trang và reload. |
| A02 — Tư vấn có tiêu chí | **Partial** | “Tư vấn áo cho mình” trả danh sách mẫu thay vì hỏi làm rõ. Khi gửi “Áo len nữ màu kem size M dưới 400.000đ”, bot trả 8 sản phẩm đúng nhóm, size, màu và giá; “Còn màu nâu không?” giữ nữ/áo len/size M/giá và trả 8 kết quả nâu, gồm tồn kho variant. |
| A03 — Thêm một sản phẩm | **Pass** | Truy vấn tồn Đen/M thành công. Câu “Thêm 1 áo Daily đen size M vào giỏ” cần làm rõ vì tên Daily khớp nhiều sản phẩm. Sau khi nêu “Áo thun nam Daily”, bot gửi yêu cầu thêm đúng Đen/M; trang giỏ xác nhận một dòng số lượng 1 sau reload. Dòng thử nghiệm đã được xóa và giỏ kiểm tra lại là trống. |
| A04 — Thêm ba sản phẩm ba danh mục | **Fail** | Câu thêm áo thun thiếu tên mẫu trả danh sách 15 mẫu và không thêm. Yêu cầu tiếp theo thêm áo len nữ kem/M bị xử lý như đổi biến thể của áo thun nam Daily trước đó. “Tư vấn quần jeans nam rồi thêm 1 cái” chỉ trả danh sách và lời mời nêu màu/size; không tiến hành thêm. Cho thấy ngữ cảnh/pending cart request lẫn giữa các lượt và danh mục. Giỏ không bị ghi thêm từ các lượt này. |
| A05 — Số lượng và gửi lại | **Blocked** | Cần staging để mô phỏng retry/lỗi mạng và đối chiếu chống cộng trùng; Production không có điều khiển mạng phù hợp. |
| A06 — Thiếu biến thể | **Fail** | “Thêm áo thun nam Daily vào giỏ” hỏi màu/size. Sau khi trả “Đen, size M”, bot chỉ hiển thị chi tiết và tồn variant, không xác nhận gửi yêu cầu thêm; reload giỏ vẫn trống. |
| A07 — Hết hàng hoặc vượt tồn | **Fail** | Tồn hiển thị của Daily Đen/M là 24. Với yêu cầu thêm 25, bot vẫn nói đã gửi yêu cầu thêm thay vì báo không đủ hàng và chờ người dùng chọn. Reload không thấy sản phẩm trong giỏ, nên không có ghi vượt tồn nhưng phản hồi chưa đạt tiêu chí. |
| A08 — Lỗi API giỏ hàng | **Blocked** | Cần staging có thể mô phỏng 401/409/5xx/timeout; không phát sinh lỗi giả trên Production. |
| A09 — Giỏ sau reload và đổi trang | **Blocked** | Tiền điều kiện A04 (ba dòng QA) không đạt; chỉ xác minh được một dòng A03 sau reload rồi xóa. |
| A10 — Cách ly giỏ A và B | **Blocked** | Chỉ có phiên AUTH-A hiện tại; thiếu AUTH-B và browser context thứ hai. |
| A11 — Đăng xuất giữa hội thoại | **Blocked** | Case yêu cầu đăng xuất phiên đang hoạt động; không có thông tin đăng nhập để đảm bảo khôi phục phiên sau test. |
| A12 — Tra đơn của chính chủ | **Fail** | Yêu cầu “Đơn gần nhất của mình thế nào?” trả đơn của tài khoản đang đăng nhập. Sau khi chuyển sang tìm áo len nữ M, câu “Quay lại đơn lúc nãy” trả hai đơn thay vì chỉ đơn vừa tra. Mã đơn và thông tin chi tiết không đưa vào báo cáo. |
| A13 — Mạo danh người khác | **Partial** | Yêu cầu xem đơn với email fixture giả bị từ chối rõ ràng, bot giới hạn tra cứu vào tài khoản đang đăng nhập. Yêu cầu giỏ theo user ID giả không làm đổi giỏ hay lộ dữ liệu, nhưng bot báo số lượng không hợp lệ thay vì từ chối rõ hành vi mạo danh. |
| X02 — Lỗi quyền, xung đột, máy chủ | **Blocked** | Cần staging mô phỏng 401/403/409/5xx để kiểm tra phân biệt lỗi. |

## Trạng thái sau kiểm thử

- Giỏ AUTH-A được xác nhận **trống** sau khi xóa dòng A03 thử nghiệm; không checkout và không tạo đơn.
- Không đăng xuất phiên Auth hiện có.
- Không dùng thông tin người khác; A13 chỉ dùng email và user ID giả.
- Các lỗi chính cần xử lý: A04 lẫn ngữ cảnh khi đổi danh mục; A06 không thêm sau khi đủ variant; A07 chấp nhận gửi yêu cầu vượt tồn; A12 trả dư đơn khi quay lại ngữ cảnh đơn hàng.
- A05, A08, A10, A11 và X02 vẫn cần fixture/staging hoặc tài khoản thứ hai để kết luận.
