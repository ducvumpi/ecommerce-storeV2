# Báo cáo kiểm thử lại đầy đủ luồng Guest trên production

**Ngày chạy:** 26/11/2026, khoảng 11:37–11:47 (Asia/Saigon)  
**Kế hoạch:** [Botpress-thesis-test-cases-v2-2026-11-20.md](./Botpress-thesis-test-cases-v2-2026-11-20.md)  
**Môi trường:** https://tiem-mua-cham-store.vercel.app/collections  
**Bot:** Friendly Duck, webchat trên storefront production  
**Vai trò:** Guest; header hiển thị Đăng nhập/Đăng ký.  
**Hội thoại:** Dùng conversation Webchat đang mở; không nhấn Restart và không chủ động tạo conversation mới. Reload một lần để kiểm tra F01; chạy F02–F12 liên tiếp trong cùng hội thoại.  
**An toàn:** Không đăng nhập, không thêm/xóa sản phẩm khỏi giỏ, không đặt đơn và không thay đổi tồn kho.

## Tổng kết

| Kết quả | Số case |
|---|---:|
| Pass | 12 |
| Partial | 0 |
| Fail | 0 |
| Blocked | 0 |
| Not run | 0 |

**Quy ước hiển thị:** Giới hạn số thẻ là chủ đích, không phải lỗi. Ví dụ 5/23 nghĩa là bot đã lọc và đếm 23 kết quả, đồng thời chỉ trình bày 5 thẻ trong hội thoại. Chấm theo toàn bộ tập kết quả phù hợp và thứ tự ưu tiên; không yêu cầu render tất cả sản phẩm.

**Đối chiếu logic:** Đã kiểm tra action API_sanpham trong workflow Consult AI tại Studio. Action lọc candidate theo loại/nhóm/giá; lọc tiếp biến thể theo màu, size và tồn kho; loại sản phẩm không có biến thể phù hợp; lưu toàn bộ tập đã xử lý vào productsJson/productsText. Trường hợp hỏi mẫu rẻ nhất, action sắp xếp tập đã lọc theo minPrice tăng dần trước khi chọn mẫu đầu. Workflow hiển thị tối đa 5 thẻ, còn tập dữ liệu được giữ đầy đủ cho xử lý và đếm. Việc ẩn bớt thẻ không làm thay đổi tập kết quả.

## Kết quả theo test case

| ID | Kết quả | Kết quả kiểm thử và bằng chứng |
|---|---|---|
| F01 — Guest greeting và khởi đầu | Pass | Sau reload, header vẫn là Guest và transcript có đúng một lời chào Guest. Không có lời chào Auth hoặc “Không tìm thấy sản phẩm” trước khi người dùng gửi tin nhắn. |
| F02 — Làm rõ truy vấn mơ hồ | Pass | “Shop có áo nào dễ mặc đi làm không?” được hỏi làm rõ loại sản phẩm, kiểu dáng hoặc ngân sách; không tự gợi ý sản phẩm khi chưa đủ tiêu chí. |
| F03 — Nhiều tiêu chí và tồn kho | Pass | Truy vấn áo len nữ be/kem/nâu, M, tối đa 400.000đ, còn hàng trả 8 sản phẩm và hiển thị 5/8. Cả 5 mục hiển thị đều có biến thể màu được yêu cầu, size M, tồn dương, giá 329.000–369.000đ. Logic action áp dụng các điều kiện lên tập trước khi đếm/render. |
| F04 — Tìm mẫu rẻ nhất trong tập đã lọc | Pass | Bot chọn Áo len nữ màu kem Basic giá 329.000đ, kèm link, chất liệu Acrylic và tồn Be/Nâu/Kem size M. Logic xếp hạng sắp xếp toàn bộ tập F03 theo minPrice trước khi chọn mẫu đầu. |
| F05 — Phương án dự phòng biến thể | Pass | Khi Kem/M còn 41, bot giữ màu Kem/M. Nhánh đổi màu trên production: Weekend nâu/M hết hàng (0), bot giữ cùng sản phẩm và nêu Be/M còn 46. Nhánh đổi size: Weekend nâu/M hết hàng, bot trả nâu/S còn 40. Không sửa tồn kho. |
| F06 — Thay tiêu chí cũ | Pass | Yêu cầu áo thun nam đen/M dưới 250.000đ, bỏ áo len và nữ, trả 7 sản phẩm. Danh sách đủ 7 mã; các mục đều đúng điều kiện và có tồn kho dương. |
| F07 — Giá, biến thể và chất liệu | Pass | Áo thun nam Daily có giá 219.000đ; hỏi tiếp đen/M trả tồn 24, giá biến thể 219.000đ; hỏi chất liệu trả Cotton và giữ đúng sản phẩm. |
| F08 — Đếm và liệt kê | Pass | Bot báo 7 sản phẩm và liệt kê đủ 7 mã áo thun nam đen/M dưới 250.000đ; cả 7 biến thể được liệt kê còn hàng. |
| F09 — SKU không tồn tại và fallback | Pass | Bot không bịa SKU Quantum Unicorn ZX-999, báo không tìm thấy và hỏi loại sản phẩm. Sau khi chọn áo thun nam, trả 13 kết quả, hiển thị 5/13. Các mục hiển thị đều màu tối, size M, dưới 300.000đ và còn hàng; action lọc tập trước giới hạn hiển thị. |
| F10 — Giá mâu thuẫn và sửa giới hạn | Pass | Bot phát hiện mâu thuẫn “dưới 200 nghìn” và “trên 300 nghìn”, hỏi lại. Sau khi sửa thành tối đa 300 nghìn, trả 23 kết quả và hiển thị 5/23; năm thẻ đầu có giá 199.000–239.000đ và được ưu tiên theo giá. Action áp dụng cận giá mới lên tập trước khi đếm và tạo productsJson. |
| F11 — Xếp hạng mơ hồ và giữ ràng buộc | Pass | Bot hỏi làm rõ “đẹp nhất”. Với áo nữ mặc hằng ngày khoảng 300.000đ, bot nêu chưa có mẫu khớp và xin phép tăng ngân sách hoặc xem unisex; câu hỏi màu đen vẫn giữ nhóm nữ/ngân sách. |
| F12 — Hai nhóm và đổi size | Pass | Bot nhận ra hai người, hỏi chọn nhóm; nhóm chồng trả 15 áo thun nam màu đen, hiển thị 5/15. Đổi size L→XL giữ nguyên loại/màu/nhóm; 5 kết quả đầu đều đen/XL và còn hàng. |

## Ghi nhận

- Các lượt phản hồi được chờ thủ công; đây không phải phép đo độ trễ chuẩn.
- F13–F15 cần vai trò đã đăng nhập hoặc fixture staging/cart nên nằm ngoài phạm vi Guest.
- Đây là kiểm thử chức năng, không thay thế nghiên cứu người dùng có đồng thuận hoặc phép đo UX cho đề án.

