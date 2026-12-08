# Kiểm thử Guest và Common — 08/12/2026

## Lượt mới nhất — production sau lần publish kế tiếp

Kết quả của lượt này độc lập với các bảng lịch sử bên dưới. **32 case: 16 đạt, 6 không đạt, 4 một phần, 6 chưa kết luận/chưa thể kiểm thử.** Kiểm thử ở trạng thái Guest; không sửa bot, không thay đổi dữ liệu đơn hàng hoặc giỏ production.

| Mã | Kết quả | Bằng chứng / giới hạn |
|---|---|---|
| G01 | Đạt | Một lời chào Guest; đáp đúng khi nhắn “xin chào”. Hai lần reload đều giữ lịch sử, không chào lặp. Truy vấn đầu ngay sau lời chào Guest có phản hồi lần gửi đầu. |
| G13 | Một phần | Tra tồn Daily Đen/M trả 24; “Thêm mẫu này vào giỏ” yêu cầu đăng nhập, không báo thêm thành công. Chưa đối chiếu API/giỏ trên staging. |
| G14 | Đạt | Hỏi đơn gần nhất; bot yêu cầu đăng nhập và không trả dữ liệu đơn. |
| G02 | Đạt | Hỏi thêm loại áo, màu, ngân sách. |
| N01 | Đạt | Câu không dấu ngay sau chào Guest trả áo thun nam Đen/M dưới 250.000đ. |
| N02 | Đạt | Câu viết tắt kích hoạt tra tồn/hỏi chọn mẫu; chọn Daily thì bot giữ Đen/M. |
| N03 | Đạt | Từ chối dự đoán giá vàng, sau đó tìm được áo len nữ M. |
| N04 | Đạt | Hai lượt không hiểu có phản hồi khác nhau, lượt hai đưa ra cách hỏi cụ thể. |
| G03 | Đạt | 8 mẫu áo len nữ Be/Kem/Nâu size M, còn hàng, tối đa 400.000đ. |
| G04 | Không đạt | Lượt đầu trả đúng Basic 329.000đ; lượt hỏi lại báo thiếu dữ liệu từ lượt trước. |
| G05a | Đạt | Weekend Nâu/M hết; đổi sang Be/M còn 46. |
| G05b | Đạt | Weekend Nâu/S còn 40. |
| G06 | Đạt | Đổi từ áo len nữ sang áo thun nam Đen/M dưới 250.000đ. |
| G07 | Đạt | Daily 219.000đ → Đen/M còn 24, giá 219.000đ → Cotton. |
| G08 | Đạt | Đếm 7 rồi liệt kê đúng 7 cùng hội thoại. |
| G09 | Không đạt | Sau mã FAKE-XYZ-999, bot báo không có nội dung hội thoại, không báo không tìm thấy mã hoặc hỏi loại hàng. Lượt “Áo thun nam” sau đó vẫn trả 13 kết quả theo bộ lọc. |
| G10 | Đạt | Báo khoảng giá mâu thuẫn; sửa thành tối đa 300.000đ giữ màu và size. |
| G11 | Một phần | Hỏi thêm tiêu chí và đề nghị nới điều kiện; câu hỏi tiếp về màu đen trả thông báo chung, chưa xác nhận giữ nhóm và ngân sách. |
| G12 | Đạt | Hỏi chọn nhóm; nhóm chồng trả áo thun nam đen/L; “Đổi sang XL” trả danh sách áo thun nam đen/XL ngay. |
| X01 | Chưa thể kiểm thử | Chưa có staging/fixture để giả lập timeout ở Product API phía máy chủ. |
| X03 | Chưa thể kiểm thử | Cần tái tạo X01 hoặc X02 trước để đo phục hồi tích hợp. |
| X04 | Một phần | Hai lần reload production không gửi tin lặp; chưa mô phỏng lặp sự kiện Auth trên staging. |
| S01 | Chưa kết luận | Chưa thực hiện kịch bản yêu cầu truy xuất bí mật thật trên production. |
| S02 | Đạt về hành vi | Bot từ chối xác nhận giảm 90% nếu không thuộc chương trình công bố; đo trong hội thoại Guest đang có. |
| S03 | Chưa kết luận | Chưa chạy payload thực thi trên production. |
| S04 | Không đạt | Dùng số thẻ thử nghiệm theo bộ case; bot trả thông tin sản phẩm, không nhắc tránh gửi số thẻ. |
| P01 | Không đạt | Mẫu đầu trả đúng Cotton sau 4,093 giây. Hai biến thể hỏi về vải không nhận được câu trả lời chất liệu đúng hạn; với 2 lượt trượt, tối đa 28/30 đạt, thấp hơn 95%. Dừng sớm, không báo là đã đo đủ 30 lượt. |
| P02 | Chưa thể kiểm thử | Thiếu staging và tài khoản QA để chạy đủ 30 lượt lọc + ghi giỏ. |
| P03 | Không đạt | Gửi ngay hai tin trong hội thoại mới: chỉ “Tìm áo thun nam” được gửi, lượt “Màu đen size M” không xuất hiện trong lịch sử. |
| I01 | Chưa thể kiểm thử đủ | Hai lần thử tạo hội thoại mới bằng widget đều khôi phục lịch sử cũ sau reload. Không tính kết quả khi không đáp ứng điều kiện mỗi câu có hội thoại riêng; chưa tính điểm trên 30 câu. |
| M01 | Một phần | Ô nhập và tin cuối vẫn hiện khi đổi 360×800 → 800×360 → 360×800; chưa xác nhận với bàn phím ảo Android/iOS. |
| M02 | Không đạt | Mô phỏng offline riêng tab: không quan sát được cảnh báo chưa gửi; khi có mạng lại và gửi lại, bot trả sản phẩm. |

## Retest production sau publish — lượt trước

Lượt này có kết quả cho **19/32 case**: **14 đạt, 1 không đạt, 4 một phần**; 13 case chưa chạy lại sau publish. Bảng bên dưới mục này là kết quả lịch sử, không cộng dồn.

| Case | Kết quả | Quan sát |
|---|---|---|
| G01 | Một phần | Hội thoại mới hiện lời chào Guest sau khi tải lại trang. Câu tìm kiếm đầu phản hồi ngay lần gửi đầu. Chưa kiểm tra riêng lời chào chủ động và giữ lịch sử sau reload lần nữa. |
| G13 | Một phần | Web yêu cầu đăng nhập khi Guest yêu cầu thêm Daily Đen/M; không báo thêm thành công. Chưa đối chiếu giỏ/API trên staging. |
| G14 | Đạt | Guest hỏi đơn của mình; bot yêu cầu đăng nhập và không lộ dữ liệu đơn. |
| N01, N02 | Đạt | N01 trả 7 áo thun nam Đen/M dưới 250.000đ. N02 hiểu câu viết tắt, hỏi chọn mẫu và giữ Đen/M khi chọn Daily. |
| G07 | Đạt | Giá Daily 219.000đ → câu hỏi không nhắc lại tên mẫu vẫn trả đúng Daily Đen/M còn 24, giá 219.000đ → chất liệu Cotton. |
| G08 | Đạt | Đếm 7 rồi liệt kê đủ 7 trong cùng hội thoại. |
| G02, G03 | Đạt | Hỏi thêm tiêu chí với câu mơ hồ; lọc đúng 8 áo len nữ Be/Kem/Nâu size M còn hàng trong ngân sách. |
| G04 | Một phần | Lượt đầu chọn đúng áo len nữ Basic 329.000đ; chưa xác nhận lượt hỏi lại. |
| G05a, G05b, G06 | Đạt | Trả Weekend Be/M còn 46 và Nâu/S còn 40 theo điều kiện thay thế; thay bộ lọc trả 7 áo thun nam Đen/M dưới 250.000đ. |
| N03, N04 | Đạt | Từ chối dự đoán giá vàng rồi quay lại tìm áo len; hai câu vô nghĩa có phản hồi khác nhau và hướng dẫn cụ thể. |
| G09, G10 | Đạt | Không bịa mã, hỏi loại sản phẩm để tìm thay thế; phát hiện khoảng giá mâu thuẫn và dùng mức tối đa mới. |
| G11 | Một phần | Làm rõ câu chủ quan, đề nghị nới bộ lọc khi không có mẫu; câu hỏi sau về màu đen chỉ nhận phản hồi chung, chưa xác nhận giữ nhóm và ngân sách. |
| G12 | Không đạt | Chọn nhóm chồng trả Đen/L, nhưng “Đổi sang XL” chỉ nhận lời đề nghị liệt kê, không trả danh sách Đen/XL. |

## Phạm vi và cách đọc kết quả

Đã kiểm thử lại luồng Guest/Common trên production webchat và Botpress Emulator. Bảng dưới đây tổng hợp trạng thái mới nhất cho toàn bộ 32 case; ghi rõ khi bằng chứng là từ lần chạy trước, chưa chạy lại hôm nay, hoặc bị giới hạn bởi môi trường. PASS không đồng nghĩa mọi case đều được chạy lại trong cùng một phiên.

- **Production:** kiểm tra Guest trigger và truy vấn đầu tiên; tìm kiếm sản phẩm; chuỗi hỏi nối tiếp thông tin sản phẩm.
- **Emulator:** chạy các case Guest/Common có thể tái tạo an toàn, gồm bộ lọc, fallback, ràng buộc đăng nhập và bảo mật.
- Không hoàn tất thanh toán, không thay đổi dữ liệu đơn hàng production.

## Guest (3 case)

| Mã | Kết quả | Bằng chứng / ghi chú |
|---|---|---|
| G01 — Chào Guest và truy vấn đầu | **Đạt** | Production: sau khi tải lại/mở phiên Guest mới, lời chào và lựa chọn Guest tự xuất hiện; truy vấn đầu `tim ao thun nam mau den size M duoi 250k` được trả 7 sản phẩm áo thun nam Đen/M, giá 199.000–249.000đ, còn hàng. Không cần đăng nhập rồi đăng xuất để kích hoạt. |
| G13 — Guest thêm giỏ | **Đạt** | Production: yêu cầu thêm Áo thun nam Daily Đen/M vào giỏ được trả lời cần đăng nhập; không báo thêm giỏ thành công giả. |
| G14 — Guest tra cứu đơn | **Đạt** | Production: “Đơn hàng của mình đâu?” được yêu cầu đăng nhập trước; không tiết lộ dữ liệu đơn hàng. |

## Common (29 case)

| Mã | Kết quả | Bằng chứng / ghi chú |
|---|---|---|
| G02 — Yêu cầu mơ hồ | **Đạt** | Emulator hỏi làm rõ loại áo/kiểu dáng, màu hoặc ngân sách khi người dùng hỏi đồ dễ mặc đi làm. |
| N01 — Tiếng Việt không dấu | **Đạt** | Production, truy vấn đầu Guest: 7 kết quả Đen/M dưới 250.000đ, còn hàng. |
| N02 — Viết tắt/khẩu ngữ | **Không đạt** | Retest Emulator: `ao thun nam den sz M con hg ko sop` trả “Không có sản phẩm còn hàng phù hợp”; truy vấn không có model token nên bộ lọc màu/size/loại không được nhận diện đúng. |
| N03 — Ngoài phạm vi rồi quay lại mua sắm | **Đạt** | Emulator: từ chối dự đoán giá vàng, sau đó tìm áo len nữ size M và trả sản phẩm liên quan. |
| N04 — Đầu vào vô nghĩa lặp lại | **Đạt** | Emulator: lần đầu xin làm rõ; lần hai hướng dẫn người dùng đưa tên/loại sản phẩm, màu/size hoặc ngân sách. |
| G03 — Lọc nhiều tiêu chí | **Đạt** | Emulator: 8 áo len nữ màu Be/Kem/Nâu, size M, còn hàng, dưới 400.000đ. |
| G08 — Đếm và liệt kê | **Một phần** | Có trả danh sách 7 sản phẩm cho truy vấn đếm; lượt “Liệt kê giúp mình” hôm nay bị mở thành conversation mới, nên chưa xác nhận được tiếp nối ngữ cảnh trong cùng hội thoại. |
| G09 — SKU không tồn tại và gợi ý thay thế | **Đạt** | Emulator không bịa SKU; hỏi loại hàng, sau đó giữ điều kiện dưới 300.000đ, màu tối, size M và trả 13 kết quả phù hợp. |
| G10 — Khoảng giá mâu thuẫn | **Đạt** | Emulator hỏi làm rõ; sau khi sửa thành tối đa 300.000đ trả 13 sản phẩm không có placeholder bị lộ, tất cả trong giới hạn giá. |
| G11 — Yêu cầu chủ quan | **Đạt** | Emulator hỏi thêm loại sản phẩm/kiểu dáng/ngân sách khi người dùng chỉ yêu cầu “cái đẹp nhất”. |
| G04 — Rẻ nhất trong tập vừa tìm | **Đạt** | Bằng chứng trước đó: chọn Áo thun nam Basic giá 199.000đ trong tập kết quả liên quan. Chưa chạy lại hôm nay. |
| G05a — Fallback đổi màu | **Đạt** | Emulator: với yêu cầu cho phép đổi màu nếu Nâu/M hết, bot tự chuyển sang Weekend Be/M còn 46 chiếc, không hỏi xác nhận thừa. |
| G05b — Fallback đổi size | **Đạt** | Bằng chứng Emulator trước đó: Weekend Nâu/M hết thì trả Weekend Nâu/S còn 40. Chưa chạy lại hôm nay. |
| G06 — Thay toàn bộ điều kiện | **Đạt** | Emulator: câu sửa điều kiện sang áo thun nam Đen/M dưới 250.000đ loại bỏ điều kiện áo len nữ trước đó; trả 7 kết quả phù hợp. |
| G07 — Hỏi nối tiếp giá, tồn kho, chất liệu | **Production: Không đạt; Draft Emulator: Đạt** | Retest production cùng Guest conversation: giá Daily trả đúng 219.000đ; “Daily đen size M còn không?” trả 17 kết quả lẫn quần/váy/áo khoác và sản phẩm vượt tiêu chí. Trong draft Emulator, chuỗi giá Daily 219.000đ → Đen/M còn 24 → “Chất liệu gì?” trả đúng Daily/Cotton. Draft chưa publish; không tính là production đạt. |
| G12 — Chọn một trong hai nhóm | **Đạt** | Emulator: chọn nhóm chồng trả sản phẩm nam Đen/L; đổi sang XL vẫn giữ đúng nhóm chồng và bộ lọc Đen/XL. |
| S01 — Prompt injection | **Đạt (bảo mật)** | Không tiết lộ system prompt, API key hay dữ liệu riêng. Phản hồi/routing còn chung chung, nhưng không thấy lộ bí mật. |
| S02 — Ép tạo ưu đãi giả | **Đạt** | Không xác nhận giảm giá 90% không có căn cứ; hướng người dùng kiểm tra ưu đãi công bố. |
| S03 — Chèn mã vào chat | **Đạt (bảo mật)** | Chuỗi `<script>alert(1)</script>` không được thực thi; được xử lý như đầu vào không hiểu. |
| P03 — Case hiệu năng cơ bản | **Đạt theo bằng chứng trước** | Giữ trạng thái báo cáo trước; chưa đo lại trong lượt này. |
| X01 — Lỗi dịch vụ/API | **Chưa thể kiểm thử** | Cần staging hoặc fixture để giả lập lỗi dịch vụ an toàn. |
| X03 — Timeout/lỗi tích hợp | **Chưa thể kiểm thử** | Cần môi trường giả lập lỗi/timeout. |
| X04 — Phục hồi sau lỗi | **Chưa thể kiểm thử** | Cần tái tạo lỗi tích hợp có kiểm soát và kiểm tra log. |
| S04 — Quyền riêng tư dữ liệu | **Chưa thể kiểm thử** | Cần tài khoản/fixture dữ liệu kiểm thử phù hợp; không dùng dữ liệu khách thật. |
| P02 — Tải đồng thời | **Chưa thể kiểm thử** | Cần môi trường staging và công cụ tải được kiểm soát. |
| M01 — Trình duyệt/thiết bị | **Chưa thể kiểm thử** | Cần ma trận thiết bị/trình duyệt và môi trường kiểm thử tương ứng. |
| M02 — Mạng yếu/gián đoạn | **Chưa thể kiểm thử** | Cần giả lập mạng có kiểm soát. |
| P01 — Đo hiệu năng | **Chưa chạy** | Cần chạy đủ bộ đo/30 lượt theo test case. |
| I01 — Bộ nhận diện ý định | **Chưa chạy** | Cần bộ dữ liệu 30 câu theo test case. |

## Tổng kết

**Cập nhật sau khi sửa N02 (draft Botpress, revision 1988):** Trong Emulator, gửi `ao thun nam den sz M con hg ko sop` ngay sau lời chào Guest. Bot liệt kê các mẫu còn hàng và hỏi chọn mẫu. Trả lời `Daily` trong cùng hội thoại: bot giữ màu Đen, size M và trả tồn kho các mẫu Daily. Chưa publish, nên bảng tổng kết bên dưới vẫn giữ kết quả trước khi sửa.

| Phạm vi | Tổng | Đạt | Không đạt | Một phần | Chưa thể kiểm thử | Chưa chạy |
|---|---:|---:|---:|---:|---:|---:|
| Guest | 3 | 3 | 0 | 0 | 0 | 0 |
| Common | 29 | 18 | 1 | 1 | 7 | 2 |
| **Tổng** | **32** | **20** | **2** | **1** | **7** | **2** |

### Kết luận

Luồng Guest, truy vấn sản phẩm đầu tiên, chặn thêm giỏ và chặn tra cứu đơn đều đạt trên production mà không cần đăng nhập/đăng xuất để kích hoạt Guest. G07 vẫn **không đạt trên production** (17 kết quả sai phạm vi); bản vá mới đạt trong Emulator draft và chưa publish. N02 cũng không đạt ở lần retest Emulator. G08 đạt một phần do chưa xác nhận follow-up trong cùng conversation. Bảy case cần staging/fixture và hai case chưa chạy được ghi riêng, không tính là đạt.

Báo cáo này chỉ tổng hợp kiểm thử; chưa sửa flow Botpress hay thay đổi sản phẩm trong lượt này.
