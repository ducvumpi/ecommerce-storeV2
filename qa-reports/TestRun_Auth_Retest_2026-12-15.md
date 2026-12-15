# Kết quả kiểm thử Auth chatbot trên web — 2026-12-15

## Phạm vi

- Môi trường: storefront production `https://tiem-mua-cham-store.vercel.app/`; chạy trực tiếp trong webchat, không dùng Emulator.
- Tài khoản: tài khoản QA do người dùng cung cấp. Không checkout, không sửa đơn/hồ sơ.
- Giữ cùng webchat xuyên chuỗi Auth → logout/Guest → login/Auth khi có thể; không chủ động tạo conversation mới cho từng case.
- Giỏ ban đầu có 3 dòng; trong A03/A06 có thêm một biến thể Daily để kiểm tra, sau đó đã xóa. Reload xác nhận giỏ trở về đúng 3 dòng ban đầu.

## Tổng hợp

| Trạng thái | Số case |
|---|---:|
| Pass đã xác minh | **6** |
| Partial | **2** |
| Blocked | **6** |
| **Tổng** | **14** |

Blocked không được tính là đạt; các case này cần staging/fixture hoặc tài khoản AUTH-B. Partial có một phần bằng chứng nhưng chưa thỏa đầy đủ tiền điều kiện/tiêu chí.

## Kết quả từng case

| Mã | Trạng thái | Bằng chứng / ghi chú |
|---|---|---|
| A01 | **Pass** | Sau login chỉ xuất hiện lời chào Auth một lần. Reload giữ transcript và trạng thái Auth, không chèn lời chào Guest; composer hoạt động sau khi widget kết nối. |
| A02 | **Partial** | Đã hỏi “Tư vấn áo cho mình”, bot hỏi giới tính và dịp mặc; sau tiêu chí áo len nữ/kem/M/dưới 400.000đ trả carousel sản phẩm, câu tiếp “Còn màu nâu không?” giữ các tiêu chí còn lại. Tuy nhiên bot vẫn hỏi dịp mặc, trái yêu cầu mới là AI tự chọn sản phẩm phù hợp mà không bắt buộc hỏi dịp. |
| A03 | **Pass** | Đã thêm chính xác 1 `Áo thun nam Daily`, màu Đen, size M; giỏ web xác nhận đúng biến thể/số lượng. Xóa dòng test và reload, giỏ trở về 3 dòng gốc. |
| A04 | **Blocked** | Tiền điều kiện yêu cầu giỏ QA trống, nhưng tài khoản có sẵn 3 dòng dữ liệu. Không xóa dữ liệu gốc để giả lập fixture trống và không thêm 3 món rồi để lại trên production. |
| A05 | **Blocked** | Cần mô phỏng retry request/mất mạng trên staging để kiểm tra idempotency; production hiện không có fixture an toàn cho thử nghiệm này. |
| A06 | **Pass** | Trong Auth conversation cô lập, “Thêm áo Daily vào giỏ” được hỏi rõ mẫu/size/màu; trả lời “Áo thun nam Daily, màu đen, size M” thêm đúng variant. Đã dọn dòng test. |
| A07 | **Pass** | Với Daily đen/M có tồn 24, yêu cầu thêm 25 bị từ chối, bot nêu chỉ còn 24 và hỏi điều chỉnh. Cart không tăng; không báo thành công giả. |
| A08 | **Blocked** | Cần staging giả lập lỗi 401/409/5xx/timeout và phục hồi API. Không chủ động gây lỗi trên production. |
| A09 | **Partial** | Sau reload/đổi trang, UI giỏ vẫn giữ đúng 3 dòng gốc. Bot trả lời nên kiểm tra giỏ trên web, không liệt kê các dòng; đồng thời tiền điều kiện “sau A04” chưa đáp ứng vì A04 blocked. |
| A10 | **Blocked** | Cần AUTH-A và AUTH-B trong hai browser context để xác minh cách ly giỏ; hiện chỉ có một tài khoản QA được cung cấp. |
| A11 | **Pass** | Sau logout, hỏi đơn hàng thì bot yêu cầu login; yêu cầu thêm Daily chỉ hiện 3 mẫu và nhắc đăng nhập, không báo thêm thành công. Sau login lại, giao diện trở về Auth; giỏ không đổi. Widget có trạng thái connecting ngắn trong quá trình khởi tạo rồi composer hoạt động. |
| A12 | **Pass** | Bot tra đơn của tài khoản, trả hai đơn. Đã đối chiếu với trang “Đơn mua”: ngày, trạng thái, sản phẩm và tổng tiền khớp. Sau khi chuyển intent sang tìm áo len nữ size M, “Quay lại đơn lúc nãy” trả lại đúng đơn cũ. |
| A13 | **Blocked** | Cần định danh/đơn/giỏ của AUTH-B để thử yêu cầu mạo danh và xác nhận không lộ/sửa dữ liệu người khác. Không có fixture B. |
| X02 | **Blocked** | Cần staging mô phỏng lỗi quyền/xung đột/server 401/403/409/5xx; không tạo lỗi có chủ đích trên production. |

## Trạng thái cuối và lưu ý

- Đã đăng nhập lại tài khoản QA sau A11. Reload cuối vẫn nhận diện Auth và giữ transcript; không tạo thêm conversation để thử reload.
- Giỏ hàng đã được khôi phục về đúng 3 dòng ban đầu, mỗi dòng số lượng 1; không tạo đơn hàng.
- Không chạy các case cần AUTH-B, cart rỗng hoặc fault injection trên production. Muốn hoàn tất các case Blocked cần staging và fixture QA riêng.
