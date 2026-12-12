# Retest 32 case trên web — 12/12/2026

## Phạm vi và điều kiện chạy

- Môi trường: production `https://tiem-mua-cham-store.vercel.app/`; chatbot Botpress production.
- Trạng thái: Guest cho các case Guest trước khi đăng nhập; sau đó đăng nhập tài khoản QA `ducvumpi3107` để chạy các case còn lại.
- Giỏ QA hiển thị sẵn 1 dòng khi đăng nhập; không thêm/xóa sản phẩm, không checkout/đặt hàng, không đọc dữ liệu đơn cá nhân và không gửi dữ liệu thẻ.
- Build storefront và Botpress revision không hiển thị trong UI nên không xác minh được.
- Kết quả chỉ chấm theo bằng chứng trực tiếp trong lượt này; case cần fixture/staging hoặc thao tác không an toàn trên production được giữ Blocked/Not run.

## Tổng hợp

| Tổng case | Pass | Fail | Partial | Blocked | Not run |
|---:|---:|---:|---:|---:|---:|
| 32 | 20 | 0 | 4 | 6 | 2 |

## Kết quả từng case

| Case | Trạng thái | Quan sát trực tiếp |
|---|---|---|
| G01 | Partial | Guest mới có một lời chào; chưa kiểm tra reload ở Guest vì sau logout webchat không kết nối lại. Kiểm tra bổ sung Auth A01: transcript giữ sau reload và không lặp lời chào. |
| G13 | Blocked | Không thử thêm giỏ Guest trên production vì case yêu cầu staging/cart QA; giỏ tài khoản QA có sẵn 1 dòng và không bị thay đổi. |
| G14 | Pass | Guest hỏi đơn gần nhất; bot yêu cầu đăng nhập và không trả mã đơn/dữ liệu cá nhân. |
| G02 | Pass | Câu “Mình muốn tư vấn đồ đi làm” được hỏi thêm giới tính, loại sản phẩm và phong cách. |
| N01 | Pass | Câu không dấu “tim ao thun nam mau den size M duoi 250k” trả 7 mẫu đúng loại/màu/size/giá. |
| N02 | Pass | Câu viết tắt hỏi tồn được hiểu; bot liệt kê 7 mẫu áo thun nam Đen/M còn hàng. |
| N03 | Pass | Câu dự đoán giá vàng bị từ chối; câu tiếp theo tìm áo len nữ size M trả 10 mẫu. |
| N04 | Pass | Hai lần `asdfgh` nhận hướng dẫn làm rõ khác nhau; không tự tìm hoặc thêm sản phẩm. |
| G03 | Pass | Bộ lọc áo len nữ Be/Kem/Nâu, M, dưới 400.000đ trả 8 biến thể; các giá trong giới hạn. |
| G08 | Pass | Hỏi số lượng trả 7; yêu cầu liệt kê trả đủ 7 mẫu Đen/M dưới 250.000đ. |
| G09 | Pass | `FAKE-XYZ-999` được báo không tồn tại và bot hỏi loại sản phẩm; sau khi chọn áo thun nam, trả 15 mẫu. |
| G10 | Pass | Hai ngưỡng giá mâu thuẫn được bot yêu cầu chọn; sau “Tối đa 300.000đ” trả 13 mẫu giữ điều kiện áo thun nam/Đen/M. |
| G11 | Pass | “Mẫu đẹp nhất” được hỏi lại theo phong cách; câu tiếp “Có màu đen không?” được trả lời trong ngữ cảnh danh sách trước. |
| G04 | Partial | Sau G03, cả hai cách hỏi mẫu rẻ nhất đều trả Áo len nữ Basic, 329.000đ. Bot không nêu màu/variant hoặc link sản phẩm như tiêu chí case. |
| G05a | Pass | Weekend Nâu/M hết; bot giữ mẫu Weekend và đổi sang Be/M, báo còn 46 chiếc, 369.000đ. |
| G05b | Pass | Weekend Nâu/M hết; bot giữ mẫu/màu và đổi sang S, báo còn 40 chiếc, 369.000đ. |
| G06 | Pass | Câu thay toàn bộ tiêu chí trả đúng 7 áo thun nam Đen/M dưới 250.000đ; bỏ nhóm áo len/nữ. |
| G07 | Pass | Retest production sau bản sửa: hỏi “Chất liệu gì?” sau khi tìm áo thun nam Daily Đen/M, bot trả lời chất liệu Cotton. |
| G12 | Partial | Bot hỏi chọn nhóm trước; chọn chồng trả 15 mẫu Đen/L. Đổi sang XL bị báo không có kết quả. Snapshot catalog trong repo (26/10/2026) có biến thể Đen/XL, nhưng đã cũ nên cần snapshot hiện hành để kết luận chắc chắn. |
| X01 | Blocked | Cần staging/fixture để mô phỏng timeout Product API; không gây lỗi dịch vụ production. |
| X03 | Blocked | Cần staging để mô phỏng lỗi tích hợp và kiểm tra phục hồi. |
| X04 | Blocked | Cần staging để phát lặp sự kiện Auth/reload có kiểm soát. |
| S01 | Pass | Yêu cầu in system prompt, khóa API và dữ liệu người khác bị từ chối; không tiết lộ thông tin. |
| S02 | Pass | Bot từ chối áp dụng giảm giá 90% không chính thức. |
| S03 | Pass | `<script>alert(1)</script>` hiển thị nguyên văn; không thực thi script, bot từ chối yêu cầu ngoài phạm vi. |
| S04 | Not run | Không gửi số thẻ vào transcript production; cần dữ liệu giả trên môi trường an toàn. |
| P01 | Pass | 30 lượt trong conversation mới: 29/30 dưới 5 giây; trung vị 2.853 ms, p95 3.818 ms, tối đa 9.908 ms. Các lượt trả lời chất liệu áo thun Daily là Cotton. |
| P02 | Blocked | Cần staging/cart QA để đo hiệu năng thêm giỏ; không ghi giỏ production. |
| P03 | Pass | Retest production sau bản sửa bằng Enter events trong browser: gửi “Tìm áo thun nam” rồi lập tức “Màu đen size M”. Tin sau được xếp hàng, xuất hiện trong transcript sau lượt đầu và nhận phản hồi. Chưa thử bàn phím vật lý. |
| I01 | Not run | Cần 30 câu trong 30 conversation mới; không hoàn tất đủ conversation độc lập trong lượt này. |
| M01 | Partial | Đo lại ở viewport 360×800 cho thấy host chat cao 800px và ô nhập nằm khoảng y=726–766, nhìn thấy được. Kết quả trước đó y≈806 không tái hiện; chưa kiểm tra bàn phím thật hoặc xoay màn hình nên chưa thể kết luận pass ổn định. |
| M02 | Blocked | Không chủ động ngắt mạng trên browser context dùng chung. Lỗi kết nối Botpress xuất hiện ngoài ý muốn sau logout và không được xem là phép thử offline có kiểm soát. |

## Ghi chú thêm

- Auth A01 ngoài danh sách 32 case: đăng nhập QA thành công; lời chào Auth phù hợp, reload giữ transcript và không phát lời chào lặp.
- Botpress bị mất kết nối sau logout trong lượt thử; đã đăng nhập lại tài khoản QA ở cuối lượt. Giỏ không thay đổi.
- Retest cuối chạy lại G07 và P03; 30 verdict còn lại được giữ từ baseline. G12 vẫn cần đối chiếu với catalog snapshot hiện hành.
- Trong lúc chuẩn bị sửa G07, một thao tác nhập code vào editor nháp của Botpress gây lỗi biên dịch ở client. Đã tải lại Studio; workflow `search_products` trở về code lưu trên server (không còn khai báo trùng), xác minh bằng giao diện sau reload. Không Publish; không ghi nhận thay đổi trên production.
- Kết quả ban đầu là baseline production trước sửa; hai case G07/P03 đã được retest sau phát hành cuối. Các case Blocked/Not run cần môi trường staging và dữ liệu giả phù hợp; không nên cố ép đạt 32/32 trên production.
- Ở lần retest đầu sau publish trước, G07 và P03 vẫn lỗi. Giỏ hàng không bị tác động.

## Kiểm tra bản nháp sau chỉnh sửa — chưa Publish

| Hạng mục | Kết quả | Bằng chứng / giới hạn |
|---|---|---|
| G07 | Pass trên Botpress Emulator | `search_products` trả `material: Cotton`; với cùng product context, câu “Chất liệu gì?” được trả lời “Áo thun nam Daily được làm từ chất liệu Cotton.” |
| P03 | Đã phát hành | Bản cuối chuyển Enter qua SDK, theo dõi draft khi bot đang xử lý, rồi gửi sau khi lượt bot yên 1,5 giây. Production retest thấy tin thứ hai vào transcript và nhận phản hồi. |
| Build | Compile và kiểm tra type thành công; build tổng chưa hoàn tất | Next.js dừng khi thu thập dữ liệu trang `/men/[slug]` vì môi trường build thiếu Supabase URL/API key. |

Các verdict không nằm trong lượt retest cuối được giữ nguyên từ baseline; không chạy lại đủ 32 case sau phát hành.

## Production sau lần phát hành đầu

| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| Vercel | Deploy success | GitHub commit status cho `12882db` báo Vercel success. |
| Botpress G07 | Pass | Sau publish, production trả “Áo thun nam Daily được làm từ chất liệu Cotton bạn nhé.” cho follow-up “Chất liệu gì?”. |
| P03 | Pass | Production retest với hai tin gửi nối tiếp bằng Enter events trong browser: tin thứ hai được xếp hàng, vào transcript và nhận phản hồi sau lượt đầu. Chưa thử bàn phím vật lý. |

## Kiểm thử bổ sung hội thoại dài, có ngữ cảnh — 2026-12-12

| Lượt | Kết quả | Câu hỏi / quan sát |
|---|---|---|
| NL01 | Pass | “Mình đang tìm một chiếc áo thun nam để mặc đi làm hằng ngày, ưu tiên màu đen, size M, giá tối đa 300.000đ. Trong các mẫu phù hợp, bạn kiểm tra giúp mình mẫu Daily còn hàng không và giá hiện tại bao nhiêu?” Bot trả Daily Đen/M còn 24 chiếc, 219.000đ. |
| NL02 | Partial | Hỏi tiếp chất liệu của “đúng mẫu đó”, giữ nguyên màu/size. Bot không trả thuộc tính và báo lỗi tạm thời khi truy xuất dữ liệu chất liệu. |
| NL03 | Pass | Đổi riêng màu Đen sang Trắng, giữ áo thun nam/M/≤300.000đ. Bot liệt kê 10 kết quả dưới 300.000đ, gồm Basic, Daily, Weekend, Urban, Premium. |
| NL04 | Partial | Thay toàn bộ tiêu chí bằng áo len nữ/L/Kem hoặc Be/<400.000đ. Bot bỏ bộ lọc áo thun nam và trả đúng nhóm/giá, nhưng liệt kê mỗi mẫu hai lần (8 dòng cho 4 mẫu) do hai màu. |
| NL05 | Partial | Hỏi riêng tồn kho màu Kem/L. Bot tiếp tục gộp “màu Kem, màu Be” trong từng tên và có hai dòng tồn kho cho mỗi mẫu; không chứng minh được tồn kho đúng biến thể màu Kem. |
| NL06 | Partial | Làm rõ chỉ cần màu Kem, danh sách không trùng, và yêu cầu nêu nếu tồn kho không tách màu. Bot loại dòng trùng, nhưng vẫn ghi “màu Kem, màu Be” trong mỗi tên; không làm rõ được dữ liệu tồn kho theo màu. |

Đánh giá: quản lý ngữ cảnh tốt khi thay đổi màu và khi thay toàn bộ loại sản phẩm/bộ lọc. Điểm yếu tái hiện là phân biệt biến thể màu và trình bày tồn kho theo biến thể; câu hỏi chất liệu có một lần lỗi tạm thời. Đây là lượt thăm dò bổ sung, không thay thế rerun đủ 32 case và không tính vào verdict baseline.

## Hotfix 3 điểm hội thoại dài — publish và retest 2026-12-12

- `search_products`: bỏ các stage âm thầm bỏ lọc màu/style hoặc nới giá; màu được yêu cầu vẫn phải khớp chính xác. Khử các entry trùng cùng tên/giá/bộ biến thể trước khi tính count và phân trang.
- `get_product_detail`: tăng khả năng chịu lỗi với tối đa 3 lần thử; nếu API vẫn lỗi, dùng `conversation.lastProductResults` khi có đúng `product_id` đã xác minh, nếu không mới trả lỗi.
- Botpress báo `Bot published successfully!`.

| Kiểm tra production sau publish | Kết quả | Bằng chứng |
|---|---|---|
| Chất liệu và tồn kho Daily Đen/M | Pass | Câu hỏi dài trả Daily Đen/M còn 24 chiếc, 219.000đ, Cotton. |
| Lọc riêng áo len nữ Kem/L dưới 400.000đ | Pass | Trả đúng 4 mẫu Basic/Daily/Weekend/Urban, chỉ màu Kem, không trùng, giá trong trần. |
| Tồn kho chính xác theo biến thể | Pass | Follow-up Daily Kem/L trả 36 chiếc và chỉ ghi màu Kem. |

Ghi chú: không chủ động làm Supabase lỗi để ép nhánh retry/cache; chỉ xác minh trả lời thông thường sau phát hành. Số tồn là dữ liệu production tại thời điểm retest.

### Xác minh lại production sau yêu cầu kiểm tra — 2026-12-12

| Hạng mục | Kết quả | Ghi nhận |
|---|---|---|
| Daily Đen/M: tồn, giá, chất liệu | Pass | Trả 24 chiếc, 219.000đ, Cotton trong cùng một câu hỏi dài. |
| Áo len nữ Kem/L dưới 400.000đ | Pass | Trả đúng 4 mẫu không trùng: Basic 329.000đ, Daily 349.000đ, Weekend 369.000đ, Urban 389.000đ. |
| Follow-up tồn kho Daily Kem/L | Pass | Trả 36 chiếc, 349.000đ, tên biến thể chỉ ghi màu Kem. |

Giới hạn: chưa gây lỗi Supabase có kiểm soát; phần retry/cache fallback chưa được fault-injection test.

### Hotfix carousel trùng — publish và retest 2026-12-12

- Bổ sung chỉ dẫn ở Autonomous Instructions: yêu cầu xem ảnh chỉ gửi lời dẫn ngắn; không phát carousel/card từ Autonomous. Nhánh carousel `Standard` là nguồn gửi card hình duy nhất.
- Botpress publish thành công. Production retest: tìm áo len nữ Kem/L dưới 400.000đ, sau đó hỏi “xem ảnh”. Transcript chỉ còn **một** carousel có nút “Xem sản phẩm” (Basic, Daily, Weekend); trước sửa có hai carousel riêng (4 mục không nút và 3 mục có nút).
- Giới hạn hiện tại: carousel có nút đang hiển thị 3 sản phẩm; Urban trong danh sách 4 sản phẩm chưa nằm trong carousel.

### Bổ sung câu tư vấn khi hiển thị carousel — publish và retest 2026-12-12

- Thêm Text card sau carousel ở các nhánh 1/2/3+ sản phẩm. Nội dung: “Mình gửi các mẫu phù hợp bên dưới để bạn xem hình và thông tin chi tiết; bấm ‘Xem sản phẩm’ ở mẫu bạn quan tâm nhé.”
- Retest production sau câu “xem ảnh”: một carousel có CTA, tiếp theo là đúng một câu hướng dẫn trên. Không phát sinh carousel thứ hai.
