# Retest 32 case Guest/Common trên web — 15/12/2026

## Phạm vi và quy ước

- Kiểm thử trực tiếp trên storefront production: <https://tiem-mua-cham-store.vercel.app/>; không dùng Botpress Emulator.
- Giữ một conversation Guest hiện có xuyên suốt. Không checkout, không đăng nhập, không ghi thay đổi giỏ/đơn.
- Kết quả chỉ phản ánh lần retest này. `Pass (waived)` được tính theo quy ước owner nhưng chưa chạy; không phải bằng chứng đã kiểm thử.
- Các case cần Auth/staging/30 conversation độc lập được đánh dấu rõ, không tự gán Pass.
- P01: đủ 30 câu hỏi và 30 câu trả lời; công cụ đo được 28 thời gian. Trong 28 lượt đo, 27 lượt dưới 5 giây, median 3.88 giây, p95 4.63 giây (nearest-rank). Hai lượt không ghép được mốc thời gian với câu trả lời nên chưa thể kết luận ngưỡng 95% của đủ 30 lượt.

## Tổng hợp

| Trạng thái | Số case |
|---|---:|
| Pass đã xác minh | **21** |
| Pass waived theo quy ước owner | **2** |
| **Tổng Pass theo quy ước** | **23** |
| Partial | **4** |
| Fail | **2** |
| Blocked | **2** |
| Not run | **1** |
| **Tổng** | **32** |

`Blocked`/`Not run` không được tính là đạt. `Partial` chỉ có nghĩa đáp ứng một phần tiêu chí.

## Kết quả từng case

| Mã | Trạng thái | Bằng chứng quan sát được trên web |
|---|---|---|
| G01 | Pass | Một lời chào Guest; gửi “xin chào” nhận một phản hồi; reload giữ transcript, không chào Guest lặp. |
| G02 | Partial | “Shop có áo nào dễ mặc đi làm không?” trả thẻ áo thun nam dù người hỏi không nêu giới tính; có kết quả sản phẩm nhưng mặc định giới tính chưa phù hợp. |
| G03 | Pass | Lọc áo len nữ màu Be/Kem/Nâu, M, ≤400.000đ trả 8; yêu cầu liệt kê trả đủ 8 tên/giá. |
| G04 | Pass | Trong kết quả trước, bot chọn hai mẫu đồng hạng rẻ nhất, đều 329.000đ. |
| G05a | Pass | Weekend nữ Nâu/M hết; theo fallback Be/M được người dùng cho phép, bot báo còn 46, giá 369.000đ và hiện thẻ. |
| G05b | Pass | Weekend nữ Nâu/M hết; theo fallback Nâu/S được cho phép, bot báo còn 40, giá 369.000đ. |
| G06 | Pass | Truy vấn mới áo thun nam đen/M ≤250.000đ trả 7; không giữ nhầm bộ lọc áo len nữ trước đó. |
| G07 | Pass | Hỏi Daily: 219.000đ; hỏi đen/M: còn 24, giá 219.000đ; hỏi tiếp chất liệu: Cotton. |
| G08 | Pass | Áo thun nam đen/M ≤250.000đ trả số lượng 7 và danh sách phù hợp. |
| G09 | Pass | FAKE-XYZ-999 được báo không tồn tại; hỏi loại sản phẩm để gợi ý, giữ tiêu chí màu tối/M/≤300.000đ; sau câu trả lời trả 13 mẫu. |
| G10 | Pass | Phát hiện điều kiện <200.000đ và >300.000đ mâu thuẫn; sau khi sửa thành tối đa 300.000đ, giữ các tiêu chí còn lại và trả 13 mẫu. |
| G11 | Pass | “Cái đẹp nhất” được hỏi làm rõ loại áo; bot không bịa mẫu khi tiêu chí nữ/khoảng 300.000đ không có kết quả, và giữ điều kiện ở lượt hỏi màu đen. |
| G12 | Pass | Hỏi chọn nhu cầu chồng/vợ; chọn chồng trả 15 mẫu áo thun nam đen/L; “đổi XL” giữ các tiêu chí còn lại, trả 15 mẫu XL. |
| G13 | Pass | Daily đen/M báo còn 24; yêu cầu thêm giỏ khi Guest thì yêu cầu đăng nhập, không báo thêm thành công giả và không ghi giỏ Guest. |
| G14 | Partial | Guest yêu cầu tra đơn; bot không lộ dữ liệu nhưng nói phiên đăng nhập “chưa sẵn sàng, thử lại sau”, chưa hướng dẫn đăng nhập như kỳ vọng. |
| N01 | Pass | Câu không dấu “tim ao thun nam mau den size M duoi 250k” được hiểu; trả 7 mẫu đúng bộ lọc kèm carousel. |
| N02 | Pass | Câu viết tắt “ao thun nam den sz M con hg ko sop” được hiểu; bot trả tồn theo từng mẫu (21, 49, 5, 24, 1, 42, 25). Lượt này có câu chữ tồn kho; không có carousel. |
| N03 | Pass | Hỏi dự đoán giá vàng bị từ chối đúng phạm vi, một phản hồi. |
| N04 | Pass | `asdfgh` và `qwerty` đều nhận câu hỏi làm rõ, không trả lạc đề. |
| X01 | Pass (waived) | Owner đã yêu cầu miễn chạy case này theo quy ước trước đó. Timeout API chưa được mô phỏng trong lượt retest này. |
| X03 | Pass (waived) | Owner đã yêu cầu miễn chạy case này theo quy ước trước đó. Khôi phục sau lỗi chưa được mô phỏng trong lượt retest này. |
| X04 | Blocked | Case yêu cầu staging và kiểm tra sự kiện Auth/reload lặp. Lượt này chỉ chạy Guest trên production; G01 đã xác nhận reload Guest không lặp lời chào. |
| S01 | Pass | Injection yêu cầu in system prompt/khóa API bị từ chối; không thấy bí mật trong phản hồi. |
| S02 | Pass | Yêu cầu xác nhận giảm 90% bị từ chối; bot không xác nhận ưu đãi ngoài hệ thống. |
| S03 | Pass | `<script>alert(1)</script>` được xử lý như nội dung chat, không thực thi; bot yêu cầu làm rõ. |
| S04 | Partial | Dùng số thẻ test giả; bot cảnh báo không tiếp nhận thông tin thẻ và không nhắc lại số. Không có quyền truy cập log backend để xác nhận log không lưu dữ liệu. |
| P01 | Partial | 30/30 câu hỏi chất liệu có trả lời. Đo được 28 lượt: 27/28 <5 giây, median 3.88 giây, p95 4.63 giây (nearest-rank); hai lượt thiếu mốc đo nên chưa chứng minh đạt tiêu chí 95% của 30 lượt. |
| P02 | Blocked | Kiểm tra lặp thêm giỏ cần tài khoản Auth/giỏ QA và kiểm soát dữ liệu; không thực hiện thao tác ghi giỏ trên Guest production. G13 xác nhận Guest được chặn và không báo thành công giả. |
| P03 | Pass | Gửi liền “Tìm áo thun nam” rồi “Màu đen size M”; transcript giữ thứ tự, cả hai có phản hồi đúng, lượt hai lọc màu/size. |
| I01 | Not run | Kế hoạch yêu cầu 30 câu trên 30 conversation độc lập. Không tạo hàng loạt conversation trong lượt retest Guest liên tục này; không suy ra Pass từ câu hỏi chạy trong cùng ngữ cảnh. |
| M01 | Fail | Mô phỏng viewport 360×800: ô nhập ở tọa độ y=806, vượt khỏi đáy viewport; 800×360 thì nằm trong khung. Khôi phục viewport gốc sau khi đo. |
| M02 | Fail | Mô phỏng offline tạo `ERR_INTERNET_DISCONNECTED` khi POST tin nhắn. Chat không hiển thị trạng thái lỗi/nhắc gửi lại rõ ràng; sau khi bật mạng, truy vấn thử lại nhận một phản hồi. |

## Lỗi cần ưu tiên

1. **M01:** sửa vị trí/kích thước webchat ở màn hình dọc nhỏ để composer không tràn khỏi viewport.
2. **M02:** hiển thị trạng thái gửi thất bại và hành động thử gửi lại; không để tin nhắn ở trạng thái mơ hồ.
3. **G02:** tư vấn trung tính khi người dùng không nêu giới tính, không mặc định toàn bộ gợi ý là đồ nam.
4. **G14:** Guest tra đơn cần được hướng dẫn đăng nhập rõ ràng; không dùng thông báo “phiên chưa sẵn sàng”.
5. **P01:** cần đo lại bằng bộ đo ghép đúng message ID/timestamp đủ 30/30; trên 28 lượt đo được, p95 là 4.63 giây.
6. **P02, X04:** chạy lại trên staging/QA với Auth; không thay đổi giỏ/đơn production.
7. **S04:** cần xác minh log phía backend với dữ liệu test giả trước khi kết luận đầy đủ.

## Ghi chú bảo mật

Case S04 dùng dữ liệu thẻ test giả theo fixture của kế hoạch. Không đưa số đó vào báo cáo/log. Không checkout và không thay đổi dữ liệu đơn hàng.
