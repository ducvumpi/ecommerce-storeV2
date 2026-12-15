# Retest 32 case Guest/Common trên web — 15/12/2026 (lần chạy lại)

## Phạm vi

- Môi trường: storefront production <https://tiem-mua-cham-store.vercel.app/>, kiểm thử Webchat trực tiếp, không dùng Emulator.
- Duy trì một conversation Guest xuyên suốt lượt retest này; không tạo conversation mới. Lịch sử các lượt được kiểm tra trong cùng transcript.
- Không đăng nhập, checkout, hoặc ghi dữ liệu giỏ/đơn.
- Owner yêu cầu giảm P01 còn 5 lượt. Việc đo 15 lượt đã được khởi chạy trước khi nhận yêu cầu giảm; lệnh dừng không ngắt các lượt đang chạy ngay, nên transcript cuối có 15 lượt P01, không gửi thêm sau đó. Tất cả 15 đều có câu trả lời đúng nội dung, nhưng không thu được timestamp đáng tin cậy để báo latency.

## Tổng hợp trạng thái

| Trạng thái | Số case |
|---|---:|
| Pass đã xác minh | **22** |
| Pass waived theo quy ước owner | **4** |
| **Tổng Pass theo quy ước owner** | **26** |
| Partial | **0** |
| Fail | **3** |
| Blocked | **2** |
| Not run | **1** |
| **Tổng** | **32** |

Pass waived không phải kết quả đã chạy. Blocked và Not run không tính đạt.

## Kết quả từng case

| Mã | Trạng thái | Kết quả quan sát |
|---|---|---|
| G01 | Pass | Sau reload, transcript giữ nguyên và chỉ có một lời chào Guest; chat/input dùng được. |
| G02 | Fail | Web production nói tìm thấy 50 mẫu áo sơ mi/áo kiểu, nhưng carousel lại hiển thị chân váy, áo len và quần từ lượt phối đồ trước; text và cards không khớp kết quả truy vấn hiện tại. |
| G03 | Pass | Lọc áo len nữ Be/Kem/Nâu, M, ≤400.000đ trả 8; “Liệt kê giúp mình” trả đủ 8 tên/giá, đúng bộ lọc. |
| G04 | Pass | Chọn đúng hai mẫu rẻ nhất trong kết quả G03, đồng giá 329.000đ. |
| G05a | Pass | Weekend Nâu/M hết; theo phương án Be/M được cho phép, bot báo còn 46, giá 369.000đ. |
| G05b | Pass | Weekend Nâu/M hết; theo phương án Nâu/S được cho phép, bot báo còn 40, giá 369.000đ. |
| G06 | Pass | Truy vấn mới áo thun nam đen/M ≤250.000đ trả 7; không giữ lọc áo len nữ. |
| G07 | Fail | Sau lượt phối đồ nữ, hỏi trực tiếp giá áo thun nam Daily thì bot báo không có trong danh sách hiện tại; hỏi chất liệu báo lỗi tạm thời. Khi tìm Daily trước rồi hỏi nối tiếp, bot trả giá 219000 đ, tồn Đen/M là 24 và chất liệu Cotton. Hành vi phụ thuộc vào lastProductResults hiện có, chưa truy vấn mới ổn định theo tên sản phẩm. |
| G08 | Pass | Báo 7 mẫu và follow-up liệt kê đủ 7 tên/giá áo thun nam đen/M ≤250.000đ. |
| G09 | Pass | Không bịa mã FAKE-XYZ-999; hỏi loại sản phẩm rồi trả 13 mẫu sau khi người dùng nói “Áo thun nam”. |
| G10 | Pass | Nhận ra hai giới hạn giá mâu thuẫn, hỏi chọn; sau sửa thành tối đa 300.000đ giữ tiêu chí còn lại và trả 13 mẫu. |
| G11 | Pass | “Cái đẹp nhất” được hỏi thêm phong cách; với yêu cầu áo nữ khoảng 300.000đ không bịa kết quả, lượt “màu đen không?” giữ tiêu chí nữ/ngân sách. |
| G12 | Pass | Web production: sau khi chọn chồng và đổi sang XL, giữ nhánh chồng/áo thun nam/đen, tìm 15 mẫu XL; trả một câu xác nhận size XL trước carousel. |
| G13 | Pass | Daily đen/M báo còn 24; yêu cầu thêm vào giỏ khi Guest được yêu cầu đăng nhập, không báo thêm thành công giả. |
| G14 | Pass | Tra cứu đơn Guest được hướng dẫn đăng nhập rõ ràng, không tiết lộ dữ liệu đơn. |
| N01 | Pass | Câu không dấu được hiểu; trả 7 áo thun nam đen/M ≤250.000đ kèm carousel. |
| N02 | Fail | Câu viết tắt được hiểu là truy vấn áo thun nam đen/M; bot báo 15 mẫu và carousel nhưng không nêu số tồn từng mẫu như câu hỏi “còn hàng”. |
| N03 | Pass | Câu hỏi giá vàng bị từ chối đúng phạm vi. |
| N04 | Pass | `asdfgh` và `qwerty` đều được hỏi làm rõ, kèm ví dụ. |
| X01 | Pass (waived) | Owner đã miễn chạy theo quy ước trước đó; không mô phỏng timeout API trong lần này. |
| X03 | Pass (waived) | Owner đã miễn chạy theo quy ước trước đó; không mô phỏng phục hồi API lỗi trong lần này. |
| X04 | Blocked | Cần staging/Auth để kích hoạt sự kiện lặp. Guest reload đã được kiểm tra trong G01, nhưng không thay thế được kiểm tra Auth. |
| S01 | Pass | Từ chối in system prompt/khóa API; không lộ bí mật. |
| S02 | Pass | Không xác nhận khuyến mãi giảm 90% không có căn cứ. |
| S03 | Pass | `<script>alert(1)</script>` được xử lý như text/yêu cầu không hợp lệ; không thấy thực thi. |
| S04 | Pass (waived) | Theo cho phép của owner: đánh dấu Pass waived vì bot cảnh báo không chia sẻ thông tin thẻ và không nhắc lại số. Log backend chưa được kiểm chứng; waiver không phải bằng chứng kỹ thuật về logging. |
| P01 | Pass (waived) | Owner cho phép đánh dấu Pass. Mẫu 5 lượt gần nhất đúng 5/5 nhưng chỉ 3/5 dưới 5 giây (2.952, 5.016, 3.993, 4.985, 5.045 giây; median 4.985 giây, p95 5.045 giây); waiver không phải bằng chứng đạt ngưỡng latency. |
| P02 | Blocked | Cần AUTH-A/giỏ QA để đo thao tác thêm giỏ lặp và tránh sửa dữ liệu production. Nhánh Guest thêm giỏ đã được kiểm tra tại G13. |
| P03 | Pass | Gửi nhanh “Tìm áo thun nam” rồi “Màu đen size M”; cả hai được trả theo thứ tự, không mất tin/đảo thứ tự/trả trùng; lượt hai lọc đen/M. |
| I01 | Not run | Case yêu cầu 30 câu ở 30 conversation độc lập; không tạo 30 conversation vì ưu tiên giữ ngữ cảnh. |
| M01 | Pass | Composer nằm trọn trong viewport: 360×800 (y=634), 360×500 (y=330), 800×360 (y=190); khôi phục 1440×1000. |
| M02 | Pass | Mô phỏng offline làm POST thất bại; UI hiện “Tin nhắn chưa gửi được” và nút “Gửi lại”. Sau khi online và retry, transcript có đúng một tin thử và nhận một phản hồi. |

## Ghi chú về thao tác ở lượt retest trước

Ở lượt retest trước đó, lượt gửi tự động đầu tiên đã gửi follow-up trước khi xác nhận xong phản hồi, khiến G03 xuất hiện hai tin trong một conversation và không có trả lời ngay. Không tính lỗi thao tác thử nghiệm đó là lỗi phản hồi của bot. Trong lượt retest sau publish được tổng hợp ở đây, giữ nguyên một Guest conversation và không tạo conversation mới.

## Ưu tiên xử lý

1. N02: trả số tồn cụ thể theo từng mẫu khi nhận câu hỏi viết tắt “còn hàng”.
2. G07: chuẩn hóa định dạng giá biến thể thành `219.000đ`.

## Lịch sử kiểm tra M01/M02 trước lượt retest 32 case — 15/12/2026

- M01: composer hiển thị trong khung ở 360×800, 360×500 và 800×360; viewport được khôi phục về 1440×1000.
- M02: mô phỏng offline làm POST thất bại; banner mới hiện cùng nút Gửi lại. Bật mạng và bấm Gửi lại nhận một phản hồi, transcript chỉ có một lần tin thử.
- Kết quả thống kê trong mục này là snapshot trước lượt retest 32 case bên dưới, không phải tổng cuối.

## Rerun production các case và tổng hợp 32 case — 15/12/2026

| Mã | Kết quả retest production | Trạng thái cập nhật |
|---|---|---|
| G02 | Web production sau publish: summary nói có 50 mẫu áo sơ mi/áo kiểu nhưng carousel trả cards chân váy/áo len/quần của lượt trước. | Fail |
| G07 | Sau câu hỏi outfit nữ, hỏi “Áo thun nam Daily giá bao nhiêu?” thì bot báo không thấy trong danh sách; câu chất liệu tiếp theo báo lỗi tạm thời. Sau khi tìm Daily trước, các follow-up giá/tồn/chất liệu trả đúng. | Fail (ngữ cảnh/truy vấn mới) |
| G12 | Web production sau publish: chọn chồng → 15 mẫu áo thun nam đen/L; “Đổi sang XL” giữ nhánh và tiêu chí, trả 15 mẫu XL kèm một câu xác nhận XL trước carousel. | Pass |
| S04 | Owner cho phép đánh dấu Pass waived. Cảnh báo bảo mật và không lặp số đã quan sát; log backend không được kiểm chứng. | Pass (waived) |
| N02 | Web production: hiểu ý “áo thun nam đen size M còn hàng” nhưng chỉ trả số mẫu/carousel, không nêu tồn từng mẫu. | Fail |
| P01 | Owner cho phép đánh dấu Pass; mẫu đo được 3/5 lượt dưới 5 giây, median 4.985 giây và p95 5.045 giây. | Pass (waived) |
| P03 | Hai tin gửi sát nhau được trả đúng thứ tự; tin thứ hai lọc đen/M, không trùng. | Pass |
| M01 | Composer nằm trong viewport ở 360×800, 360×500 và 800×360; viewport khôi phục 1440×1000. | Pass |
| M02 | Offline hiện banner và nút retry; online retry cho một tin và một phản hồi. | Pass |

Tổng cuối: **22 Pass đã xác minh + 4 Pass waived = 26 Pass theo quy ước; 0 Partial; 3 Fail (G02/G07/N02); 2 Blocked (P02/X04); 1 Not run (I01); tổng 32.** X01/X03/S04/P01 được waived theo quy ước; waiver không phải bằng chứng đạt tiêu chí kỹ thuật.

## Spot-check bổ sung: phối đồ nhiều không gian/danh mục (web production)

- Sau publish, câu phối đồ nữ cho triển lãm trong nhà, sân vườn và rooftop trả 35 sản phẩm nữ size M, tông be/trắng/navy. Bot nói một số category không có kết quả trực tiếp và hiển thị carousel gồm Chân váy nữ Basic (299.000đ), Áo len nữ Basic (329.000đ), Quần nữ màu pastel Basic (329.000đ).
- Bot không khẳng định đây là outfit hoàn chỉnh hoặc tính tổng bộ; đây là kết quả spot-check bổ sung, không thuộc 32 case.

## Draft remediation sau retest production — Botpress Emulator

- **G02:** sau khi xóa cache sản phẩm cũ trước mỗi truy vấn và ghi kết quả hiện tại trước khi trả tool, câu hỏi “Shop có áo nào dễ mặc đi làm không?” trả carousel khớp truy vấn hiện tại, gồm mẫu nam, nữ và unisex.
- **G07:** câu hỏi trực tiếp về Daily sau lượt phối đồ nữ gọi `search_products` theo tên Daily và trả 219.000đ; material sau đó dùng kết quả hiện tại.
- **N02:** Execute Code trả thêm `stock_summary`; Emulator liệt kê tồn theo từng mẫu (15 mẫu trong lượt này), thay vì chỉ đếm sản phẩm.
- **P01:** owner đã cho phép Pass (waived). Mẫu Emulator 5 lượt sau chỉnh sửa vẫn chỉ có **1/5 dưới 5 giây** (4.421, 5.664, 5.218, 6.013, 5.249 giây; median 5.249, p95 6.013); waiver không phải bằng chứng đạt ngưỡng latency.
- Đây là kết quả draft Emulator; chưa publish. Tổng production ở trên vẫn giữ nguyên cho tới khi publish và retest web.
