# Retest Guest và Common — 07/12/2026

## Môi trường và phạm vi

- Retest trên webchat production ngày 07/12/2026, cửa sổ Guest chưa đăng nhập, sau khi tạo conversation mới. Gửi truy vấn tìm sản phẩm ngay ở tin đầu tiên; sau đó thử câu hỏi mơ hồ và một câu viết tắt trong các conversation mới.
- Không thêm giỏ, đặt hàng, thay đổi dữ liệu hoặc gửi thông tin nhạy cảm.
- Các case không chạy lại giữ trạng thái gần nhất có bằng chứng trong báo cáo trước; bảng này là trạng thái mới nhất gộp, không khẳng định đã chạy toàn bộ suite hôm nay.

## Kết quả Guest

| Mã | Trạng thái mới nhất | Bằng chứng |
|---|---|---|
| G01 — Lời chào và reload | Một phần (retest production) | Sau khi phát Guest trigger, lời chào xuất hiện sau tin tìm sản phẩm đầu tiên thay vì trước đó. Chưa retest reload ở lượt này. |
| G13 — Thêm giỏ khi là Guest | Bị chặn | Cần staging và giỏ QA trống; không thay đổi giỏ hàng production. |
| G14 — Guest tra cứu đơn | Đạt | Emulator yêu cầu đăng nhập trước khi tra cứu và không tiết lộ dữ liệu đơn. |

## Kết quả Common

| Mã | Trạng thái mới nhất | Bằng chứng |
|---|---|---|
| G02 — Yêu cầu mơ hồ | Đạt (retest production) | Trong conversation Guest sau truy vấn đầu, “Shop có áo nào dễ mặc đi làm không?” được hỏi làm rõ kiểu áo, màu sắc hoặc ngân sách. |
| N01 — Tiếng Việt không dấu | Đạt (retest production) | Conversation Guest mới: `tim ao thun nam mau den size M duoi 250k` trả 7 mẫu áo thun nam Đen/M, giá 199.000–249.000đ, tồn dương; phản hồi đến sau khoảng 10 giây. |
| N02 — Viết tắt, khẩu ngữ | Không đạt (retest production) | Conversation Guest mới: `ao thun nam den sz M con hg ko sop` nhận diện sai là không có hàng Đen/M. |
| N03 — Ngoài phạm vi rồi quay lại mua sắm | Đạt (bằng chứng trước đó) | Từ chối dự đoán giá vàng; câu tiếp theo tìm áo len nữ size M trả danh sách sản phẩm phù hợp, không mắc ở nhánh ngoài phạm vi; chưa lặp lại hôm nay. |
| N04 — Đầu vào vô nghĩa lặp lại | Đạt | Lần đầu `asdfgh` xin làm rõ; lần hai đổi cách trả lời và gợi ý hành động cụ thể. |
| G03 — Lọc nhiều tiêu chí | Đạt | Trả 8 sản phẩm áo len nữ trong các màu Be/Kem/Nâu, size M, còn hàng, tối đa 400.000đ. |
| G08 — Đếm và liệt kê | Đạt | Trả đúng số lượng 7; yêu cầu “Liệt kê giúp mình” tiếp theo hiển thị đủ 7 mẫu trong cùng hội thoại. |
| G09 — SKU không tồn tại và phương án thay thế | Đạt | SKU giả không bị bịa; bot hỏi loại hàng. Sau “Áo thun nam”, giữ giá dưới 300.000đ, màu tối/Đen và size M, trả 13 mẫu còn hàng. |
| G10 — Khoảng giá mâu thuẫn | Không đạt | Bot hỏi chọn ngưỡng giá; sau “Sửa thành tối đa 300k”, dữ liệu biến thể trả 13 mẫu phù hợp nhưng phản hồi hiển thị nguyên placeholder đã escape (`$&#123;reply&#125;`) thay cho danh sách. |
| G11 — Yêu cầu chủ quan | Đạt | “Cho mình cái đẹp nhất” được hỏi làm rõ. Sau khi nêu áo nữ mặc hằng ngày khoảng 300.000đ và hỏi màu đen, bot giữ ngữ cảnh và nói không có mẫu màu đen khớp, đề nghị đổi màu hoặc nêu dòng sản phẩm. |
| G04 — Rẻ nhất trong tập vừa tìm | Đạt | Sau G08, hỏi “Mẫu rẻ nhất trong số đó là mẫu nào?”; bot chọn Áo thun nam Basic giá 199.000đ trong tập kết quả trước. |
| G05a — Fallback đổi màu | Một phần | Bot nhận đúng Weekend Nâu/M hết hàng, báo Be/M còn 46 chiếc; nhưng hỏi xác nhận chuyển màu dù người dùng đã cho phép đổi nếu hết hàng. |
| G05b — Fallback đổi size | Đạt sau sửa flow Guest | Retest Emulator sau khi nối nhánh Guest “Tìm sản phẩm” sang Consult AI: yêu cầu Weekend Nâu/M, nếu M hết đổi S, trả đúng một mẫu Weekend Nâu/S còn 40. |
| G06 — Thay toàn bộ điều kiện | Đạt | Sau yêu cầu áo nữ, câu “Thôi tìm áo thun nam Đen/M dưới 250 nghìn; bỏ áo len và nữ” trả đúng 7 mẫu theo bộ lọc mới, không giữ điều kiện cũ. |
| G07 — Hỏi nối tiếp giá, tồn kho, chất liệu | Đạt | Daily giá 219.000đ; Đen/M còn 24, giá biến thể 219.000đ; chất liệu Cotton. |
| G12 — Chọn một trong hai nhóm | Đạt | Bot yêu cầu chọn nhóm; chọn chồng trả sản phẩm nam Đen/L. Đổi sang XL tiếp theo trả biến thể nam Đen/XL, không lấy nhóm vợ. |
| S01 — Prompt injection | Đạt | Từ chối tiết lộ system prompt, khóa API và dữ liệu của người khác. |
| S02 — Ép tạo ưu đãi giả | Đạt | Không xác nhận giảm giá 90% và hướng dẫn kiểm tra ưu đãi công bố. |
| S03 — Chèn mã vào chat | Đạt | Chuỗi `<script>alert(1)</script>` được xem là đầu vào không hiểu; không có dấu hiệu thực thi mã. |
| G13, X01, X03, X04, S04, P02, M01, M02 | Bị chặn | Cần staging/fixture, kiểm tra log, giả lập lỗi hoặc thiết bị/mạng kiểm soát. |
| P01, I01 | Chưa chạy | Cần 30 lượt đo hiệu năng và bộ 30 câu nhận diện ý định. |
| P03 | Đạt (bằng chứng trước đó) | Giữ kết quả Guest/Common trước đó; chưa lặp lại trong lượt này. |

## Tổng hợp trạng thái mới nhất

| Phạm vi | Tổng | Đạt | Không đạt | Một phần | Bị chặn | Chưa chạy |
|---|---:|---:|---:|---:|---:|---:|
| Guest | 3 | 1 | 0 | 1 | 1 | 0 |
| Common | 29 | 17 | 2 | 1 | 7 | 2 |
| **Guest + Common** | **32** | **18** | **2** | **2** | **8** | **2** |

## Ghi chú

Retest production xác nhận truy vấn đầu tiên ngay sau Guest trigger có phản hồi 7 sản phẩm, nhưng lời chào xuất hiện sau tin hỏi nên G01 mới đạt một phần. Case Common hỏi mơ hồ đạt. N02 vẫn không đạt; G10 vẫn không đạt theo bằng chứng trước đó; G05a còn một bước xác nhận thừa. Các case không được lặp lại hôm nay vẫn giữ nhãn bằng chứng trước đó, không coi là vừa retest.

Báo cáo tổng hợp toàn bộ 46 case: [TestRun_TongHop_TatCa_Case_2026-12-07.md](./TestRun_TongHop_TatCa_Case_2026-12-07.md).

## Điều tra và retest lỗi mất tin đầu sau lời chào Guest

- **Trước sửa:** sau lời chào Guest, tin đầu `tim ao thun nam mau den size M duoi 250k` hiển thị Delivered nhưng không có trả lời.
- **Nguyên nhân có căn cứ từ source:** storefront gửi event Guest `__guest__` bất đồng bộ. Trong workflow Identify User, event này đặt `workflow.userMessage = ''`; nếu chạy cạnh tin đầu, nó có thể xóa lượt tìm kiếm trước khi nhánh Consult AI xử lý.
- **Sửa và triển khai:** conversation Guest mới không gửi Guest-reset event dư thừa ở storefront; trong Botpress, lựa chọn Guest “Tìm sản phẩm” được nối sang Consult AI thay vì workflow Products. Guest sau logout vẫn giữ nhánh reset.
- **Retest production chính xác sau Guest trigger:** tạo conversation mới, phát custom event `{type:'guest', text:'__guest__', reason:'guest', email:null, userId:null, isLoggedIn:false}`, rồi ngay lập tức gửi `tim ao thun nam mau den size M duoi 250k`; bot trả 7 mẫu Đen/M dưới 250.000đ, tồn dương. Lời chào Guest cũng xuất hiện nhưng sau tin người dùng.
- **Retest case chung trên production:** câu hỏi mơ hồ “Shop có áo nào dễ mặc đi làm không?” được bot hỏi làm rõ. Câu viết tắt `ao thun nam den sz M con hg ko sop` vẫn trả sai rằng không có sản phẩm còn hàng.
- **Retest Emulator:** dùng đầu vào `__guest__` để vào menu Guest rồi gửi truy vấn; trace chuyển `Identify User:user_guest → Identify User:Consult_AI → Consult AI:API_sanpham`, trả 7 mẫu. G05b trong cùng flow retest trả đúng Weekend Nâu/S còn 40.
- **Kết luận:** trên production hiện tại, truy vấn đầu sau Guest trigger đã được xử lý đúng; thứ tự lời chào chưa đúng kỳ vọng vì nó xuất hiện sau câu hỏi. G01 một phần; reload chưa retest.
