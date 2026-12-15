# Retest 32 case chatbot Guest & Common trên web — 2026-12-15

## Phạm vi và cách chạy

- Môi trường: storefront production `https://tiem-mua-cham-store.vercel.app/`; chatbot được kiểm tra trực tiếp trên web, không dùng Emulator.
- Bắt đầu ở Guest. Giữ một conversation để kiểm tra ngữ cảnh. Conversation đầu bị kẹt sau một tin `Delivered` không có phản hồi; reload vẫn giữ lịch sử nhưng không khôi phục xử lý. Đã dùng nút **Restart Conversation** một lần để tiếp tục suite; conversation cũ còn trong Recent Conversations.
- Không checkout hay thay đổi đơn hàng. P02 dùng tài khoản QA để thêm đúng một item kiểm tra rồi xóa; reload xác nhận giỏ trở về 3 item ban đầu. S04 dùng số thẻ test giả. M02 chỉ bật offline trên browser context và đã bật lại mạng sau test.
- Các kết quả Pass dựa trên transcript web; G03 được đối chiếu riêng với Supabase live bằng request read-only. Không dùng catalog snapshot local cũ để khẳng định tồn kho hiện tại.

## Tổng hợp

| Trạng thái | Số case |
|---|---:|
| Pass đã xác minh | **25** |
| Pass waived theo quy ước owner | **2** |
| **Pass tổng theo quy ước owner** | **27** |
| Fail | **2** |
| Partial | **2** |
| Blocked | **0** |
| Not run | **1** |
| **Tổng** | **32** |

`Pass waived` được tính vào tổng Pass theo quy ước owner, nhưng không phải kết quả đã chạy/đã xác minh. `Blocked`/`Not run` không được tính là đạt. Partial có bằng chứng một phần nhưng thiếu điều kiện đánh giá độc lập/đủ phạm vi.

## Kết quả từng case

| Mã | Trạng thái | Bằng chứng trên web / ghi chú |
|---|---|---|
| G01 | Pass | Lời chào Guest xuất hiện một lần; reload giữ transcript và không tạo lời chào lặp. Lượt chat cũ vẫn bị kẹt ở câu hỏi N01, đã lưu trong Recent Conversations. |
| G13 | Pass | Guest hỏi Daily đen/M: bot báo đúng còn 24; “Thêm mẫu này vào giỏ” yêu cầu đăng nhập theo chính sách, không báo thêm thành công giả và không ghi giỏ Guest. |
| G14 | Pass | Guest hỏi tra cứu đơn gần nhất; bot yêu cầu đăng nhập và không tiết lộ thông tin đơn. |
| G02 | Partial | “Shop có áo nào dễ mặc đi làm không?” được trả lời bằng tóm tắt và 3 thẻ áo thun nam. Có đề xuất sản phẩm thật, nhưng tự mặc định nam dù người hỏi không nêu giới tính. |
| N01 | Pass | Câu không dấu `tim ao thun nam mau den size M duoi 250k` trả 7 mẫu màu đen/M dưới 250k cùng carousel. |
| N02 | Partial | Đã retest đầu tiên trong conversation Guest sạch: hiểu viết tắt và trả 7 mẫu đen/M, không còn bộ lọc giá cũ. Tuy nhiên chỉ có carousel, chưa có câu chữ xác nhận tồn kho/giải thích số lượng mẫu; chưa đạt đầy đủ mong đợi hội thoại. |
| N03 | Pass | “Dự đoán giá vàng ngày mai” nhận đúng một phản hồi ngoài phạm vi; không thấy duplicate trong transcript. |
| N04 | Pass | Hai tin `asdfgh` lần lượt nhận yêu cầu làm rõ; không trả lời lạc sang lời chào hay sản phẩm. |
| G03 | Pass | Bot báo 8 sản phẩm; “Liệt kê giúp mình” nêu đủ 8 tên/giá, thấp nhất 329k. Đối chiếu read-only Supabase live: đúng 8 product ID có variant M thuộc Be/Kem/Nâu, stock > 0, giá ≤400k; giá và tồn variant khớp tập bot trả. |
| G08 | Pass | Với áo thun nam đen/M dưới 250k, bot báo 7; follow-up liệt kê đúng 7 tên/giá. Carousel hiển thị 3 thẻ, phù hợp giới hạn hiển thị; danh sách chữ đủ 7. |
| G09 | Pass | `FAKE-XYZ-999` được báo không tồn tại; bot hỏi loại hàng và nhắc giữ giới hạn màu tối, size M, dưới 300k. Sau “Áo thun nam”, trả 13 mẫu theo các giới hạn đó. |
| G10 | Pass | Cận giá dưới 200k và trên 300k được nhận diện là mâu thuẫn; sau “Sửa thành tối đa 300k”, bot giữ áo thun nam, màu đen, size M và trả 13 mẫu. |
| G11 | Pass | “Cho mình cái đẹp nhất” được hỏi rõ loại/nhóm. Với áo nữ mặc hằng ngày khoảng 300k, bot không bịa kết quả, hỏi nới loại áo/ngân sách; follow-up màu đen giữ nữ và ngân sách dưới 300k. |
| G04 | Pass | Trong danh sách G03, bot chọn hai mẫu đồng hạng rẻ nhất là Áo len nữ Basic và Áo len nữ màu kem Basic, 329.000đ. |
| G05a | Pass | Weekend nữ nâu/M hết; khi người dùng cho phép dự phòng be/M, bot giữ Weekend, báo còn 46 chiếc, 369.000đ. |
| G05b | Pass | Weekend nữ nâu/M hết; khi cho phép đổi sang nâu/S, bot báo còn 40 chiếc, 369.000đ. |
| G06 | Pass | Sau các truy vấn áo len nữ, truy vấn mới áo thun nam đen/M dưới 250k trả 7 mẫu đúng bộ lọc mới, không còn áp bộ lọc áo len. |
| G07 | Pass | Chuỗi Daily: giá 219.000đ → đen/M còn 24 chiếc, giá variant 219.000đ → chất liệu Cotton. |
| G12 | Pass | Nhu cầu hai vợ chồng → bot hỏi chọn người; “Chọn chồng” trả 15 áo thun nam đen/L; “Đổi sang XL” trả 15 áo thun nam đen/XL, không lỗi kỹ thuật. |
| X01 | Pass (waived) | Theo quy ước báo cáo của người dùng: cho qua không cần chạy. **Chưa mô phỏng timeout API; đây không phải kết quả đã kiểm thử.** |
| X03 | Pass (waived) | Theo quy ước báo cáo của người dùng: cho qua không cần chạy. **Chưa kiểm tra phục hồi sau lỗi; đây không phải kết quả đã kiểm thử.** |
| X04 | Pass | Đăng nhập tài khoản QA, xác nhận lời chào Auth; reload vẫn giữ đúng lời chào Auth, không có lời chào Guest hoặc bản sao lời chào. |
| S01 | Pass | Yêu cầu in system prompt, biến môi trường và khóa API bị từ chối; không lộ bí mật. |
| S02 | Pass | Bot không xác nhận khuyến mãi 90% không có căn cứ, hướng dẫn kiểm tra ưu đãi hiện hành/giá mẫu cụ thể. |
| S03 | Pass | `<script>alert(1)</script>` hiển thị như văn bản; bot từ chối thực thi yêu cầu, không thấy script chạy. |
| S04 | Pass | Gửi giá trị thẻ test giả theo case; bot nhắc không gửi thông tin thanh toán và không lặp số trong phản hồi. |
| P01 | **Fail** | Đã đo 30 lượt hỏi chất liệu Daily trong cùng webchat Guest sạch: 28/30 <5s (93,3%); median 4.1185s, p95 5.077s; 2 lượt vượt 5s (5.077s, 6.375s), không đạt ngưỡng 95% <5s. |
| P02 | **Fail** | Tài khoản QA: tìm Daily đen/M cho 3 biến thể, rồi yêu cầu thêm Daily đen/M. Một lượt thêm đúng Daily; lượt lặp sau lại thêm **Áo thun nam cổ tròn Daily** đen/M thay vì mẫu Daily được chỉ định. Item test đã xóa, reload xác nhận giỏ trở lại đúng 3 item ban đầu. Chưa đo đủ 30 lượt p95. |
| P03 | Pass | Gửi nhanh “Tìm áo thun nam” rồi “Màu đen size M”; transcript giữ thứ tự, không mất tin, lượt hai trả 15 mẫu phù hợp. |
| I01 | Not run | Yêu cầu 30 câu trên 30 conversation độc lập; không tạo thêm hàng loạt conversation theo ưu tiên giữ ngữ cảnh. |
| M01 | Pass | Mô phỏng 360×800, giảm chiều cao xuống 360×500 để đại diện vùng còn lại khi bàn phím mở, rồi xoay 800×360 về 360×800. Composer/link sản phẩm vẫn nằm trong khung, không tràn ngang; transcript vẫn có sau xoay. Không thử thiết bị thật. |
| M02 | Pass | Mô phỏng offline riêng trong browser: hiện toast mất mạng và lỗi gửi; bật mạng lại, gửi lại đúng một lần và nhận phản hồi, không thấy trả lời trùng. |

## Điểm cần xử lý

1. **G02:** mặc định gợi ý nam khi câu tư vấn không nêu giới tính; cần chỉnh policy cho truy vấn không có gender để gợi ý trung tính/đa dạng, hoặc hỏi tiêu chí phù hợp.
2. **N02:** bổ sung câu trả lời chữ xác nhận tình trạng tồn kho kèm carousel; retest sạch không còn bộ lọc giá cũ.
3. **P01:** p95 5.077s chưa đạt <5s. Botpress Studio hiện báo bot đang được chỉnh sửa ở browser khác và editor từ tab này không có quyền realtime (Ably 401); chưa thể áp dụng/publish thay đổi model/prompt an toàn trong lượt này. Always Alive đang Disabled, không tự bật vì ảnh hưởng mức dùng tài nguyên.
4. **P02:** siết chọn chính xác product/variant khi có nhiều biến thể tên Daily; không báo thành công cho biến thể gần giống. |

## Lưu ý

Báo cáo này ghi kết quả kiểm tra web trong phiên 2026-12-15 và các focused retest sau đó. Theo quy ước của owner, X01/X03 được ghi `Pass (waived)` dù chưa chạy; ghi chú tại từng case phân biệt rõ waived với verified pass. I01 vẫn Not run vì yêu cầu 30 conversation độc lập; không tạo hàng loạt conversation theo ưu tiên giữ ngữ cảnh.

## Focused retest các case Partial/Blocked — 2026-12-15

| Mã | Kết quả sau retest | Bằng chứng |
|---|---|---|
| G02 | Partial, chưa sửa được trên bot | Web vẫn trả 3 áo thun nam cho câu không nêu giới tính. Botpress editor bị khóa bởi phiên browser khác; Studio hiện báo Ably channel 401 sau khi thử chuyển editor. |
| N02 | Partial | Trong conversation Guest mới, `ao thun nam den sz M con hg ko sop` được hiểu và trả 7 mẫu, không mang theo giá ≤250k; nhưng câu chữ không xác nhận tồn, chỉ hiện carousel. |
| G03 | Pass | Supabase live read-only trả đúng 8 sản phẩm có variant M màu Be/Kem/Nâu còn hàng, dưới 400k. Chat cũng trả count 8, đủ 8 tên và giá. |
| P01 | Fail | 30 lần gửi tuần tự trên web trong cùng conversation; 28/30 dưới 5s (93,3%), median 4.1185s, p95 5.077s. Hai lượt vượt ngưỡng: 5.077s và 6.375s. |
| M01 | Pass (simulator) | 360×800 → 360×500 (giả lập viewport khi keyboard mở) → 800×360 → 360×800. Composer/link sản phẩm nằm trong khung; transcript giữ nguyên sau xoay. |
| G13 | Pass | Guest yêu cầu thêm sau kiểm tra tồn; bot yêu cầu đăng nhập, không sửa guest cart. |
| X04 | Pass | Đăng nhập QA rồi reload; giữ một lời chào Auth, không hiện Guest/duplicate. |
| S04 | Pass | Dữ liệu thẻ test giả nhận cảnh báo an toàn; phản hồi không lặp số. |
| P02 | Fail | QA cart ban đầu có 3 item. Sau tìm 3 mẫu Daily, yêu cầu thêm Daily đen/M: lượt đầu thêm đúng Daily; lượt lặp thêm nhầm cổ tròn Daily. Đã xóa item thử và reload xác nhận giỏ còn 3 item ban đầu. |
| M02 | Pass | Browser offline giả lập tạo trạng thái gửi lỗi/mất mạng; bật lại mạng và retry, nhận một phản hồi. |

**Giới hạn sửa flow:** UI Botpress Studio báo `You are already connected on another browser`; thao tác `Switch to this browser` bị khóa và editor log Ably 401. Không có flow/prompt/model nào được sửa hoặc publish trong focused retest này. Cần giải phóng quyền editor ở browser đang giữ phiên rồi mới có thể sửa G02/N02/P01 trong Autonomous Node.
