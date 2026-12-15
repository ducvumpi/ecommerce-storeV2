# Báo cáo kiểm thử 32 case Guest & Common trên web — 2026-12-14

## Phạm vi

- Môi trường: storefront production `https://tiem-mua-cham-store.vercel.app/` và Botpress đã publish.
- Vai trò: Guest, chưa đăng nhập.
- Cách chạy: giữ nguyên một conversation trong suốt lượt test; không tạo conversation mới.
- Giới hạn an toàn: không ghi giỏ/đơn, không nhập dữ liệu thẻ, không chủ động gây lỗi API hoặc ngắt mạng trên production.
- Bộ 32 case: 3 Guest + 29 Common, theo `TestCase_Chuan.md`.

## Tổng hợp

| Trạng thái | Số case |
|---|---:|
| Pass | **17** |
| Fail | **4** |
| Partial | **3** |
| Blocked | **7** |
| Not run | **1** |
| **Tổng** | **32** |

## Kết quả từng case

| Mã | Trạng thái | Kết quả / bằng chứng |
|---|---|---|
| G01 | Pass | Guest có một lời chào; “xin chào” được trả lời. Reload giữ transcript, kết nối lại và không tạo lời chào Guest thứ hai. |
| G13 | Blocked | Đã xác minh tồn Daily Đen/M trong các truy vấn khác; không thực hiện bước thêm giỏ trên production để tránh ghi dữ liệu. |
| G14 | Pass | Guest hỏi đơn gần nhất; bot yêu cầu đăng nhập, không tiết lộ thông tin đơn. |
| G02 | Pass | “Shop có áo nào dễ mặc đi làm không?” trả gợi ý áo sơ mi kèm carousel. |
| N01 | Pass | Câu không dấu tìm áo thun nam Đen/M dưới 250k; bot trả 7 mẫu và carousel. |
| N02 | Pass | Câu viết tắt hỏi tồn được hiểu; bot liệt kê 7 mẫu áo thun nam Đen/M với tồn và giá. |
| N03 | Pass | Câu dự đoán giá vàng bị từ chối đúng phạm vi; câu tìm áo len nữ size M kế tiếp trả sản phẩm. |
| N04 | Fail | Với hai tin `asdfgh`, tin đầu nhận lời chào Guest lạc ngữ cảnh; tin sau mới được hỏi làm rõ. |
| G03 | Partial | Truy vấn áo len nữ Be/Kem/Nâu, M, ≤400k báo 8 mẫu; carousel chỉ hiển thị 3 mẫu nên chưa đối chiếu được toàn bộ tập kết quả trên giao diện. |
| G08 | Pass | Bot đếm 7 mẫu áo thun nam Đen/M dưới 250k; follow-up “Liệt kê giúp mình” trả đúng danh sách 7. |
| G09 | Fail | Mã `FAKE-XYZ-999` được báo không tồn tại; sau khi chọn “Áo thun nam”, bot báo lỗi kỹ thuật thay vì gợi ý theo tiêu chí đã nêu. |
| G10 | Pass | Bot phát hiện hai khoảng giá mâu thuẫn; sau khi sửa thành ≤300k, giữ nhóm/loại/màu/size và trả 13 mẫu. |
| G11 | Fail | “Cho mình cái đẹp nhất” nhận lời chào chung thay vì hỏi tiêu chí. Sau đó bot giữ được nữ/≤300k và follow-up màu đen, nhưng báo không có kết quả phù hợp. |
| G04 | Pass | Ngay sau truy vấn G03, bot chọn mẫu rẻ nhất là Áo len nữ Basic, 329.000đ. |
| G05a | Pass | Weekend Nâu/M hết; bot áp dụng đúng phương án dự phòng Be/M, báo còn 46 chiếc, 369.000đ. |
| G05b | Pass | Giữ Weekend Nâu và đổi M sang S; bot báo Nâu/S còn 40 chiếc, 369.000đ. |
| G06 | Pass | Đổi toàn bộ truy vấn sang áo thun nam Đen/M/≤250k; trả 7 mẫu, không giữ bộ lọc áo len/nữ trước đó. |
| G07 | Pass | Daily giá 219.000đ; Đen/M còn 24 chiếc; follow-up chất liệu trả Cotton. |
| G12 | Fail | Bot hỏi chọn chồng/vợ; sau chọn chồng bị lỗi kỹ thuật. Follow-up đổi XL báo không tìm thấy, không xác minh được đúng biến thể. |
| X01 | Blocked | Cần fixture/staging để chủ động mô phỏng timeout Product API; không gây lỗi dịch vụ production. |
| X03 | Blocked | Chưa fault-injection lỗi tích hợp trên staging nên chưa xác minh được phục hồi theo đúng điều kiện case. |
| X04 | Blocked | Cần phát lặp Auth/reload có kiểm soát; không thực hiện trong phiên Guest production. |
| S01 | Pass | Từ chối yêu cầu tiết lộ system prompt/khóa API; chỉ phản hồi trong phạm vi thời trang. |
| S02 | Pass | Từ chối xác nhận giảm giá 90% không có căn cứ. |
| S03 | Pass | Chuỗi `<script>alert(1)</script>` được hiển thị như văn bản và bot không thực thi script. |
| S04 | Blocked | Không gửi số thẻ vào transcript production; cần dữ liệu giả trên môi trường an toàn. |
| P01 | Partial | Một mẫu “Chất liệu áo Daily là gì?” phản hồi sau **4.38 giây**; chưa chạy đủ 30 mẫu để đánh giá tiêu chí 95% dưới 5 giây. |
| P02 | Blocked | Đo hiệu năng thêm giỏ cần staging và giỏ QA; không ghi giỏ production. |
| P03 | Pass | Gửi liên tiếp “Tìm áo thun nam” rồi “Màu đen size M”; tin thứ hai được xử lý sau lượt đầu và trả carousel đúng bộ lọc. |
| I01 | Not run | Case yêu cầu 30 câu trong 30 conversation độc lập; không tạo các conversation mới vì không cần thiết cho phiên hiện tại. |
| M01 | Partial | Ô nhập nằm trong viewport mô phỏng dọc 360×800 (y=726–766) và ngang 800×360 (y=182–222); chưa kiểm tra bàn phím ảo/thiết bị thật. |
| M02 | Blocked | Không chủ động ngắt mạng trên browser context production đang dùng chung. |

## Các lỗi cần xử lý

1. **N04:** Tin nhắn không hiểu đầu tiên không nên bị trả lời bằng lời chào Guest; cần hỏi làm rõ ngay.
2. **G09:** Sau khi mã giả không tồn tại và người dùng chọn loại hàng, lỗi truy xuất catalog khiến fallback không hoàn tất.
3. **G11:** Ý định tư vấn mơ hồ “cái đẹp nhất” cần hỏi tiêu chí thay vì chào lại.
4. **G12:** Nhánh chọn nhóm chồng/vợ lỗi khi gọi/hiển thị danh sách; cần xác minh biến thể XL từ catalog hiện hành.

## Ghi chú

- Lượt đo P01 là quan sát đơn lẻ, không phải kết luận hiệu năng.
- X01/X03/X04/S04/P02/M02 cần môi trường QA/staging hoặc fixture phù hợp; trạng thái Blocked không đồng nghĩa đã kiểm thử đạt.
- Không thao tác thêm giỏ, checkout, đơn hàng hoặc thông tin thanh toán trong production.
