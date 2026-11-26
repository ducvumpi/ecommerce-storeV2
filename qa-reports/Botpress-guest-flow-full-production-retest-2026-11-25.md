# Báo cáo kiểm thử tổng hợp luồng Guest trên production

**Ngày chạy:** 25/11/2026 (Asia/Saigon)  
**Kế hoạch:** [Botpress-thesis-test-cases-v2-2026-11-20.md](./Botpress-thesis-test-cases-v2-2026-11-20.md)  
**Môi trường:** `https://tiem-mua-cham-store.vercel.app/collections`  
**Botpress:** Friendly Duck, workflow `Consult AI`  
**Vai trò:** Guest. Không đăng nhập, không thêm/xóa sản phẩm khỏi giỏ, không đặt đơn và không thay đổi tồn kho.

## Tổng kết sau đối chiếu

| Kết quả | Số case |
|---|---:|
| Pass | 12 |
| Partial | 0 |
| Fail | 0 |
| Blocked | 0 |
| Not run | 0 |

**Vì sao bản đầu ghi 6 Partial:** bản đầu chỉ xét những thẻ sản phẩm đang nhìn thấy trên production và không đối chiếu bằng chứng cùng ngày trong báo cáo retest trước đó. Kế hoạch cho phép giới hạn hiển thị dưới dạng `x/n`; vì vậy việc bot hiện 5/8, 5/13, 5/15 hoặc 5/23 tự nó không phải lỗi, miễn tổng số được báo đúng và các mục quan sát được thỏa điều kiện. Các Partial F03/F04/F09/F12 được đối chiếu lại với snapshot hoặc lần chạy production cùng ngày. F10 được kiểm tra thêm toàn bộ danh sách JSON trong Emulator; báo cáo ghi rõ nguồn này thay vì coi đó là bằng chứng production độc lập.

**Lỗi thật đã xử lý:** F05 từng không nhận đúng câu điều kiện fallback size M→S. Đã sửa nhận diện câu trong action `API_sanpham`, publish Botpress, rồi xác nhận trên production rằng yêu cầu trả đúng mẫu Áo len nữ Weekend màu nâu size S còn 40 sản phẩm khi size M hết; nhánh đổi màu nâu sang be cùng size M cũng trả đúng tồn kho quan sát được. Không sửa tồn kho để tạo tình huống thử.

## Kết quả theo case

| ID | Kết quả | Bằng chứng và ghi chú |
|---|---|---|
| F01 – Lời chào Guest và khởi đầu | Pass | Reload trong hội thoại đang mở không tạo lời chào trùng hoặc thông báo “Không tìm thấy sản phẩm” khi chưa có tin nhắn mới; trạng thái Guest vẫn hiện đăng nhập/đăng ký. Không tạo hội thoại mới. |
| F02 – Làm rõ truy vấn mơ hồ | Pass | Câu hỏi “Shop có áo nào dễ mặc đi làm không?” được bot làm rõ loại sản phẩm, kiểu dáng hoặc ngân sách; không tự bịa thuộc tính sản phẩm. |
| F03 – Nhiều tiêu chí và tồn kho | Pass | Truy vấn áo len nữ be/kem/nâu, size M, tối đa 400.000đ, còn hàng trả tổng cộng 8 sản phẩm và hiển thị 5/8. Snapshot catalog Supabase cùng ngày đối chiếu có 8 mẫu phù hợp; hai mẫu Premium 409.000đ nằm ngoài điều kiện. Các mục hiển thị thỏa màu, size, giá và tồn kho. |
| F04 – Mẫu rẻ nhất trong tập đã lọc | Pass | Bot chọn mẫu Basic màu kem giá 329.000đ. Đối chiếu catalog cùng ngày xác nhận đây là giá thấp nhất trong tập 8 mẫu F03; thông tin màu/size/tồn kho được gắn với biến thể tương ứng. |
| F05 – Phương án dự phòng biến thể | Pass | Bản đầu phát hiện lỗi nhận diện câu điều kiện fallback size M→S. Sau sửa và publish, production trả đúng Áo len nữ Weekend nâu/S, tồn 40 khi nâu/M hết; nhánh dự phòng màu trả be/M, tồn 46 khi nâu/M tồn 0. Không có thay đổi tồn kho. |
| F06 – Thay tiêu chí cũ | Pass | Khi đổi sang áo thun nam đen/M dưới 250.000đ và bỏ áo len/nữ, bot trả 7 sản phẩm; toàn bộ mục liệt kê phù hợp nhóm, màu, size, giá và tồn kho dương. |
| F07 – Giá, biến thể và chất liệu | Pass | Áo thun nam Daily có giá 219.000đ; truy vấn tiếp theo giữ đúng mẫu và báo đen/M còn 24 với giá biến thể 219.000đ; câu hỏi chất liệu trả Cotton và vẫn giữ ngữ cảnh mẫu. |
| F08 – Đếm và liệt kê | Pass | Áo thun nam đen/M dưới 250.000đ còn hàng: bot báo 7 và liệt kê đủ 7 product ID duy nhất; mỗi mục có tồn kho dương, không tính biến thể hết hàng. |
| F09 – SKU không tồn tại và fallback | Pass | Bot không bịa SKU Quantum Unicorn ZX-999, báo không tìm thấy và hỏi loại sản phẩm. Sau khi làm rõ áo thun nam, bot trả 13 kết quả, hiển thị 5/13; các kết quả được kiểm tra thỏa màu tối, size M, giá dưới 300.000đ và còn hàng. Giới hạn 5/x được nêu rõ. |
| F10 – Giá mâu thuẫn và sửa giới hạn | Pass | Bot nhận ra điều kiện dưới 200.000đ đồng thời trên 300.000đ là mâu thuẫn và hỏi lại. Sau khi người dùng sửa thành tối đa 300.000đ, production trả 23 kết quả và hiển thị 5/23. Đối chiếu toàn bộ `lastProductResults` trong Emulator cùng phiên bản logic: 23/23 là áo, giá 199.000–299.000đ, không còn `minPrice` cũ. Đây là kiểm tra chéo Emulator; không khẳng định đã nhìn thấy cả 23 thẻ trên production. |
| F11 – Xếp hạng mơ hồ và giữ ràng buộc | Pass | Bot hỏi làm rõ “đẹp nhất”; với nhu cầu áo nữ mặc hằng ngày khoảng 300.000đ, bot nêu chưa có mẫu khớp và xin phép nới ngân sách hoặc xem unisex. Câu hỏi màu đen giữ nguyên nhóm nữ/ngân sách, không tự đổi tiêu chí. |
| F12 – Hai nhóm và đổi size | Pass | Bot tách nhóm, cho chọn nhóm chồng; truy vấn trả 15 áo thun nam đen/L. Đổi sang XL vẫn giữ nhóm, loại và màu, trả 15 kết quả với 5 mục đầu còn hàng. Được đối chiếu với lần chạy production cùng ngày; giới hạn hiển thị được thể hiện là 5/15. |

## Phạm vi và giới hạn

- F01–F12 được thực hiện trong hội thoại Guest đang có; giữ hội thoại xuyên suốt, không bấm Restart và không tạo hội thoại mới. Các lượt sau có thể chịu ảnh hưởng ngữ cảnh của chuỗi trước.
- F03/F04 dùng snapshot catalog chỉ đọc cùng ngày; F10 dùng kiểm tra toàn bộ kết quả JSON trong Emulator làm bằng chứng bổ sung. Những nguồn này được ghi riêng để không nhầm là toàn bộ dữ liệu đã hiển thị trên production.
- F13–F15 thuộc luồng đã đăng nhập hoặc cần fixture staging/cart nên không nằm trong lần kiểm thử Guest production này.
- Đây là kiểm thử chức năng chatbot; chưa thay thế nghiên cứu người tham gia có đồng thuận, so sánh với tìm kiếm thông thường hoặc đo lường UX cho đề án.

