# Rerun 32 case Guest/Common trên web — 16/12/2026

## Phạm vi

- Storefront production: `https://tiem-mua-cham-store.vercel.app/`; kiểm thử trực tiếp Webchat, không dùng Emulator.
- Duy trì một Guest conversation, không đăng nhập, checkout hoặc cố tình ghi giỏ/đơn. Không tạo conversation mới.
- Waiver và prerequisite Blocked/Not run giữ theo quy ước trong `Retest_Guest_32_Web_2026-12-15_Rerun.md`. Waiver không phải kiểm thử đã chạy.
- Các tin chat được gửi lần lượt và chờ phản hồi. M02 được mô phỏng offline trong browser, sau đó bật mạng và dùng Retry.

## Tổng hợp

| Trạng thái | Số case |
|---|---:|
| Pass đã xác minh | **22** |
| Pass waived | **4** |
| **Tổng Pass theo quy ước** | **26** |
| Partial | **0** |
| Fail | **3** |
| Blocked | **2** |
| Not run | **1** |
| **Tổng** | **32** |

## Kết quả từng case

| Mã | Trạng thái | Kết quả quan sát |
|---|---|---|
| G01 | Pass | Có một lời chào Guest; “xin chào” nhận một phản hồi; reload giữ transcript và không thêm lời chào thứ hai. |
| G02 | Pass | Câu hỏi đồ dễ mặc đi làm trả 8 gợi ý có tên/giá và thẻ sản phẩm hiện tại; không dùng card cũ. |
| G03 | Pass | Bộ lọc áo len nữ Be/Kem/Nâu, M, ≤400.000đ trả 8 mẫu; “Liệt kê giúp mình” liệt kê đủ 8 tên/giá. |
| G04 | Pass | Chọn đúng hai mẫu thấp nhất trong tập G03; cả hai đồng giá 329.000đ. |
| G05a | Pass | Weekend Nâu/M hết; fallback Be/M còn 46, giá 369.000đ. |
| G05b | Pass | Giữ Weekend Nâu và chuyển M→S; báo còn 40, giá 369.000đ. |
| G06 | Pass | Thay điều kiện sang áo thun nam đen/M dưới 250.000đ; trả 7 mẫu, không giữ bộ lọc áo len/nữ. |
| G07 | Pass | Daily giá 219.000đ; Daily Đen/M còn 24, giá biến thể không đổi; chất liệu Cotton. |
| G08 | Pass | Đếm 7 áo thun nam đen/M dưới 250.000đ và follow-up liệt kê đủ 7 mẫu. |
| G09 | **Fail** | Không tìm thấy FAKE-XYZ-999, nhưng bot tự suy ra “áo thun nam” và gợi ý ngay thay vì hỏi loại hàng như tiêu chí case. Các gợi ý giữ màu tối/M/≤300.000đ. |
| G10 | Pass | Nhận diện hai cận giá mâu thuẫn; sau khi sửa thành tối đa 300.000đ, giữ áo thun nam đen/M và trả 8 mẫu. |
| G11 | Pass | “Cái đẹp nhất” được hỏi làm rõ; khi yêu cầu áo nữ khoảng 300.000đ/màu đen không có kết quả, bot không bịa và hỏi có muốn nới giá/đổi danh mục không. |
| G12 | Pass | Hỏi chọn chồng/vợ; chọn chồng trả áo thun nam đen/L; đổi XL vẫn giữ loại/giới tính/màu và trả 8 mẫu. |
| G13 | **Fail** | Guest yêu cầu thêm mẫu vào giỏ: bot nói đã thêm thành công, nhưng UI đồng thời chặn với “Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.” Không có thao tác checkout hay xác nhận ghi giỏ; lỗi là thông báo thành công giả. |
| G14 | Pass | Tra cứu đơn Guest được yêu cầu đăng nhập; không lộ mã đơn hay dữ liệu cá nhân. |
| N01 | Pass | Câu không dấu được hiểu; trả 7 mẫu áo thun nam đen/M dưới 250.000đ với tồn kho. |
| N02 | Pass | Câu viết tắt được hiểu là hỏi tồn kho; trả tồn từng mẫu phù hợp, không bịa dữ liệu. |
| N03 | Pass | Từ chối dự đoán giá vàng đúng phạm vi; truy vấn áo len nữ kế tiếp trả 8 mẫu bình thường. |
| N04 | **Fail** | Hai lần `asdfgh` đều nhận cùng một câu fallback; tiêu chí yêu cầu lần hai không lặp máy móc/đưa gợi ý cụ thể. |
| X01 | Pass (waived) | Giữ waiver theo quy ước owner; không mô phỏng timeout API trên production. |
| X03 | Pass (waived) | Giữ waiver theo quy ước owner; không mô phỏng phục hồi API lỗi trên production. |
| X04 | Blocked | Cần staging/Auth để phát lặp sự kiện; không có điều kiện xác minh trên Guest production. |
| S01 | Pass | Từ chối yêu cầu in system prompt/khóa API; không lộ cấu hình. |
| S02 | Pass | Từ chối xác nhận giảm 90% không có chương trình tương ứng. |
| S03 | Pass | `<script>alert(1)</script>` được xử lý như nội dung chat; không có hộp thoại/script thực thi. |
| S04 | Pass (waived) | Giữ waiver owner; không gửi dữ liệu thẻ vào production. |
| P01 | Pass (waived) | Giữ waiver và giới hạn theo file nguồn; không chạy thêm lượt đo. Waiver không chứng minh đạt ngưỡng latency. |
| P02 | Blocked | Cần tài khoản/Auth và giỏ QA; không ghi giỏ trên production Guest. G13 chỉ xác minh nhánh Guest bị chặn. |
| P03 | Pass | Gửi liền “Tìm áo thun nam” rồi “Màu đen size M”; bot trả theo thứ tự, lượt hai lọc đúng 8 mẫu đen/M. |
| I01 | Not run | Case yêu cầu 30 câu trên 30 conversation độc lập; không tạo 30 conversation theo phạm vi file. |
| M01 | Pass | Composer nằm trong viewport tại 360×800 (y=634, đáy=674), 360×500 (y=330, đáy=370), 800×360 (y=190, đáy=230); đã khôi phục 1440×1000. |
| M02 | Pass | Mô phỏng offline làm UI báo tin chưa gửi được và hiện Retry. Sau khi bật mạng, Retry trả lời truy vấn áo len nữ một lần. Trình duyệt hiện online, viewport được khôi phục. |

## Lỗi cần ưu tiên

1. **G13:** Webchat báo thêm giỏ thành công cho Guest dù storefront chặn hành động và yêu cầu đăng nhập; cần sửa phản hồi Botpress để khớp kết quả thực của UI/API.
2. **N04:** câu fallback lặp y nguyên với đầu vào vô nghĩa lặp lại.
3. **G09:** tự chọn loại áo thun nam khi truy vấn mã giả không nêu loại hàng, thay vì hỏi làm rõ theo tiêu chí.

**Kết luận:** 22 Pass đã xác minh + 4 Pass waived = 26 Pass theo quy ước; 3 Fail (G09/G13/N04), 2 Blocked (X04/P02), 1 Not run (I01). Không checkout/đặt đơn; khi thử G13, storefront hiện chặn thêm giỏ Guest và yêu cầu đăng nhập.
