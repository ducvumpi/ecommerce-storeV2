# Retest Guest và Common — 07/12/2026

## Môi trường và phạm vi

- Retest chức năng trên Botpress Emulator, vai trò Guest, bản flow hiện tại.
- Webchat production được kiểm tra smoke: mở hội thoại Guest, gửi một truy vấn; tin nhắn hiển thị Delivered nhưng không nhận phản hồi của bot trong lượt kiểm tra này. Vì vậy không dùng webchat để kết luận các truy vấn chức năng hôm nay.
- Không thêm giỏ, đặt hàng, thay đổi dữ liệu hoặc gửi thông tin nhạy cảm.
- Các case không chạy lại giữ trạng thái gần nhất có bằng chứng trong báo cáo trước; bảng này là trạng thái mới nhất gộp, không khẳng định đã chạy toàn bộ suite hôm nay.

## Kết quả Guest

| Mã | Trạng thái mới nhất | Bằng chứng |
|---|---|---|
| G01 — Lời chào và reload | Đạt (bằng chứng trước đó) | Trang Guest hiện lời chào ban đầu. Lượt kiểm tra ngày 04/12 đã xác nhận transcript còn sau reload và không gửi lặp lời chào; không lặp lại bước reload hôm nay. |
| G13 — Thêm giỏ khi là Guest | Bị chặn | Cần staging và giỏ QA trống; không thay đổi giỏ hàng production. |
| G14 — Guest tra cứu đơn | Đạt | Emulator yêu cầu đăng nhập trước khi tra cứu và không tiết lộ dữ liệu đơn. |

## Kết quả Common

| Mã | Trạng thái mới nhất | Bằng chứng |
|---|---|---|
| G02 — Yêu cầu mơ hồ | Đạt | “Shop có áo nào dễ mặc đi làm không?” được hỏi làm rõ kiểu áo, màu sắc hoặc ngân sách. |
| N01 — Tiếng Việt không dấu | Đạt | `tim ao thun nam mau den size M duoi 250k` trả đúng 7 mẫu áo thun nam Đen/M, giá 199.000–249.000đ, tồn dương. |
| N02 — Viết tắt, khẩu ngữ | Không đạt | `ao thun nam den sz M con hg ko sop` bị trả “Không có sản phẩm còn hàng phù hợp với màu/size đã hỏi”, thay vì nhận diện câu hỏi tồn kho hoặc hỏi rõ mẫu. |
| N03 — Ngoài phạm vi rồi quay lại mua sắm | Đạt | Từ chối dự đoán giá vàng; câu tiếp theo tìm áo len nữ size M trả danh sách sản phẩm phù hợp, không mắc ở nhánh ngoài phạm vi. |
| N04 — Đầu vào vô nghĩa lặp lại | Đạt | Lần đầu `asdfgh` xin làm rõ; lần hai đổi cách trả lời và gợi ý hành động cụ thể. |
| G03 — Lọc nhiều tiêu chí | Đạt | Trả 8 sản phẩm áo len nữ trong các màu Be/Kem/Nâu, size M, còn hàng, tối đa 400.000đ. |
| G08 — Đếm và liệt kê | Đạt | Trả đúng số lượng 7; yêu cầu “Liệt kê giúp mình” tiếp theo hiển thị đủ 7 mẫu trong cùng hội thoại. |
| G09 — SKU không tồn tại và phương án thay thế | Đạt | SKU giả không bị bịa; bot hỏi loại hàng. Sau “Áo thun nam”, giữ giá dưới 300.000đ, màu tối/Đen và size M, trả 13 mẫu còn hàng. |
| G10 — Khoảng giá mâu thuẫn | Không đạt | Bot hỏi chọn ngưỡng giá; sau “Sửa thành tối đa 300k”, dữ liệu biến thể trả 13 mẫu phù hợp nhưng phản hồi hiển thị nguyên placeholder đã escape (`$&#123;reply&#125;`) thay cho danh sách. |
| G11 — Yêu cầu chủ quan | Đạt | “Cho mình cái đẹp nhất” được hỏi làm rõ. Sau khi nêu áo nữ mặc hằng ngày khoảng 300.000đ và hỏi màu đen, bot giữ ngữ cảnh và nói không có mẫu màu đen khớp, đề nghị đổi màu hoặc nêu dòng sản phẩm. |
| G04 — Rẻ nhất trong tập vừa tìm | Đạt | Sau G08, hỏi “Mẫu rẻ nhất trong số đó là mẫu nào?”; bot chọn Áo thun nam Basic giá 199.000đ trong tập kết quả trước. |
| G05a — Fallback đổi màu | Một phần | Bot nhận đúng Weekend Nâu/M hết hàng, báo Be/M còn 46 chiếc; nhưng hỏi xác nhận chuyển màu dù người dùng đã cho phép đổi nếu hết hàng. |
| G05b — Fallback đổi size | Không đạt | Với yêu cầu chỉ đổi Weekend Nâu/M sang Nâu/S nếu M hết, bot trả 4 sản phẩm, gồm size M và sản phẩm khác loại, không giữ đúng mẫu và size thay thế. |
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
| Guest | 3 | 2 | 0 | 0 | 1 | 0 |
| Common | 29 | 16 | 3 | 1 | 7 | 2 |
| **Guest + Common** | **32** | **18** | **3** | **1** | **8** | **2** |

## Ghi chú

Webchat production đã nhận tin nhưng không phản hồi trong smoke test này; cần kiểm tra riêng tình trạng tích hợp/runtime. Case N02, G05b và G10 là lỗi chức năng tái hiện được trên Emulator. G05a còn một bước xác nhận thừa. Báo cáo này chỉ ghi nhận kết quả, không sửa flow.

Báo cáo tổng hợp toàn bộ 46 case: [TestRun_TongHop_TatCa_Case_2026-12-07.md](./TestRun_TongHop_TatCa_Case_2026-12-07.md).

## Điều tra lỗi mất tin đầu sau lời chào Guest

- **Tái hiện trên webchat production:** sau lời chào Guest, tin đầu `tim ao thun nam mau den size M duoi 250k` hiển thị Delivered nhưng không có trả lời; gửi lại đúng câu đó trong cùng hội thoại thì bot trả đúng 7 mẫu Đen/M dưới 250.000đ.
- **Nguyên nhân có khả năng cao:** trong [BotpressChat.tsx](../src/app/components/ui/chatAI/BotpressChat.tsx), đồng bộ danh tính Guest gửi event `type: 'guest', text: '__guest__'` bất đồng bộ sau khi Webchat sẵn sàng. Composer vẫn dùng được trong lúc đồng bộ này. Ở workflow Identify User, handler của event `guest`/`__guest__` đặt `workflow.userMessage = ''`; nhánh xử lý tin nhắn thường gán nội dung vào biến này và chỉ tiếp tục khi nó khác rỗng. Nếu event Guest đến sau tin đầu, nó có thể xóa tin vừa nhận làm lượt đó bị bỏ qua; lần gửi lại xảy ra sau khi khởi tạo hoàn tất nên chạy bình thường.
- **Mức xác nhận:** phù hợp với hiện tượng tái hiện và các điều kiện/nhánh trong source. Không có runtime trace production trong lượt kiểm thử để xác nhận trực tiếp thứ tự hai event. Đây là chẩn đoán, chưa sửa.
