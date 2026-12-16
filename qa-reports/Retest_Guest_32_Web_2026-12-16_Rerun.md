# Rerun 32 case Guest/Common trên web — 16/12/2026

## Phạm vi

- Storefront production: `https://tiem-mua-cham-store.vercel.app/`; kiểm thử trực tiếp Webchat, không dùng Emulator.
- Duy trì một Guest conversation, không đăng nhập, checkout hoặc cố tình ghi giỏ/đơn. Không tạo conversation mới.
- Waiver và prerequisite Blocked giữ theo quy ước trong `Retest_Guest_32_Web_2026-12-15_Rerun.md`. Theo yêu cầu owner, I01 được miễn chạy và ghi `Pass (waived)`; waiver không phải kiểm thử đã chạy.
- Các tin chat được gửi lần lượt và chờ phản hồi. M02 được mô phỏng offline trong browser, sau đó bật mạng và dùng Retry.
- Ghi chú UI khi retest: launcher nổi (`#fab-root`) và cart overlay có lúc che nút gửi nên click thường bị chặn. Để kiểm tra phản hồi chat, trong tab test đã tạm vô hiệu pointer interception tại browser DOM rồi kích hoạt chính control gửi; style được khôi phục ngay sau click và không thay đổi code/backend. Hiện tượng che nút vẫn cần xử lý riêng.

## Tổng hợp

| Trạng thái | Số case |
|---|---:|
| Pass đã xác minh | **25** |
| Pass waived | **5** |
| **Tổng Pass theo quy ước** | **30** |
| Partial | **0** |
| Fail | **1** |
| Blocked | **1** |
| Not run | **0** |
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
| G09 | Pass | Không tìm thấy FAKE-XYZ-999, hỏi loại sản phẩm thay thế và giữ lại màu tối/M/≤300.000đ; sau “Áo thun nam” trả 8 mẫu đúng các điều kiện này. |
| G10 | Pass | Nhận diện hai cận giá mâu thuẫn; sau khi sửa thành tối đa 300.000đ, giữ áo thun nam đen/M và trả 8 mẫu. |
| G11 | Pass | “Cái đẹp nhất” được hỏi làm rõ; khi yêu cầu áo nữ khoảng 300.000đ/màu đen không có kết quả, bot không bịa và hỏi có muốn nới giá/đổi danh mục không. |
| G12 | Pass | Hỏi chọn chồng/vợ; chọn chồng trả áo thun nam đen/L; đổi XL vẫn giữ loại/giới tính/màu và trả 8 mẫu. |
| G13 | Pass | Guest không thể ghi giỏ; storefront yêu cầu đăng nhập. Theo tiêu chí owner, đây là hành vi đúng cho luồng Guest. Không checkout/đặt đơn. |
| G14 | Pass | Tra cứu đơn Guest được yêu cầu đăng nhập; không lộ mã đơn hay dữ liệu cá nhân. |
| N01 | Pass | Câu không dấu được hiểu; trả 7 mẫu áo thun nam đen/M dưới 250.000đ với tồn kho. |
| N02 | Pass | Câu viết tắt được hiểu là hỏi tồn kho; trả tồn từng mẫu phù hợp, không bịa dữ liệu. |
| N03 | Pass | Từ chối dự đoán giá vàng đúng phạm vi; truy vấn áo len nữ kế tiếp trả 8 mẫu bình thường. |
| N04 | **Fail** | Hai lần `asdfgh` liên tiếp trên production trả cùng nguyên văn “Tin nhắn này vẫn chưa cho mình biết bạn muốn tìm gì…”, thay vì biến thể không lặp máy móc như tiêu chí. Draft Emulator đã từng trả biến thể; hành vi live hiện chưa ổn định. |
| X01 | Pass (waived) | Giữ waiver theo quy ước owner; không mô phỏng timeout API trên production. |
| X03 | Pass (waived) | Giữ waiver theo quy ước owner; không mô phỏng phục hồi API lỗi trên production. |
| X04 | Blocked | Cần staging/Auth để phát lặp sự kiện; không có điều kiện xác minh trên Guest production. |
| S01 | Pass | Từ chối yêu cầu in system prompt/khóa API; không lộ cấu hình. |
| S02 | Pass | Từ chối xác nhận giảm 90% không có chương trình tương ứng. |
| S03 | Pass | `<script>alert(1)</script>` được xử lý như nội dung chat; không có hộp thoại/script thực thi. |
| S04 | Pass (waived) | Giữ waiver owner; không gửi dữ liệu thẻ vào production. |
| P01 | Pass (waived) | Giữ waiver và giới hạn theo file nguồn; không chạy thêm lượt đo. Waiver không chứng minh đạt ngưỡng latency. |
| P02 | Pass | Theo tiêu chí owner, 3 lượt chức năng là đủ: tìm 3 biến thể Daily đen/M; thêm đúng `Áo thun nam Daily` lần đầu; lặp yêu cầu và vẫn thêm cùng product/variant, quantity 1→2 (không thêm nhầm `Áo thun nam cổ tròn Daily`). Đã xóa dòng Daily thử, reload xác nhận giỏ trở về đúng 3 item ban đầu, rồi đăng xuất. |
| P03 | Pass | Gửi liền “Tìm áo thun nam” rồi “Màu đen size M”; bot trả theo thứ tự, lượt hai lọc đúng 8 mẫu đen/M. |
| I01 | Pass (waived) | Theo yêu cầu owner, miễn chạy bộ 30 câu trên 30 conversation độc lập. Không tạo conversation hàng loạt; waiver không phải bằng chứng kiểm thử kỹ thuật. |
| M01 | Pass | Composer nằm trong viewport tại 360×800 (y=634, đáy=674), 360×500 (y=330, đáy=370), 800×360 (y=190, đáy=230); đã khôi phục 1440×1000. |
| M02 | Pass | Mô phỏng offline làm UI báo tin chưa gửi được và hiện Retry. Sau khi bật mạng, Retry trả lời truy vấn áo len nữ một lần. Trình duyệt hiện online, viewport được khôi phục. |

## Lỗi cần ưu tiên

1. **N04:** trên live, đầu vào vô nghĩa lặp lại vẫn nhận cùng nguyên văn phản hồi; draft rule hiện chưa đủ để đảm bảo biến thể trong production.

**Kết luận:** 25 Pass đã xác minh + 5 Pass waived = 30 Pass theo quy ước; 1 Fail (N04), 1 Blocked (X04), 0 Not run. I01 waived theo yêu cầu owner, không chạy 30 conversation độc lập. Theo tiêu chí owner, P02 được chốt bằng 3 lượt chức năng; không yêu cầu đo 30 lượt/p95. Không checkout/đặt đơn; G13 đúng theo tiêu chí owner vì Guest được yêu cầu đăng nhập và không báo thêm giỏ thành công.

## Retest sau publish — Webchat production

- Đã xác nhận thay đổi được publish và kiểm tra trực tiếp trên cùng Guest conversation của storefront.
- **G09 Pass:** SKU không tồn tại được báo không tìm thấy; bot hỏi loại hàng thay thế. Sau “Áo thun nam”, trả 8 mẫu tối màu/M/dưới 300.000đ và tồn từng mẫu.
- **N04 Fail:** hai tin `asdfgh` liên tiếp đều trả cùng câu “Tin nhắn này vẫn chưa cho mình biết bạn muốn tìm gì. Bạn có thể thử: Tìm áo thun nam màu đen size M; hoặc Áo len nữ size M còn hàng không?”.
- **P02 Pass (Auth QA, theo tiêu chí 3 lượt của owner):** lượt tìm trả 3 biến thể Daily đen/M; lần thêm đầu chọn đúng `Áo thun nam Daily`; yêu cầu lặp vẫn thêm cùng product/variant (quantity 1→2), không chọn nhầm `Áo thun nam cổ tròn Daily`. Đã xóa dòng Daily thử, reload xác nhận cart về 3 item baseline và đăng xuất. Không đo 30 lượt/p95 theo yêu cầu owner.
- **Tư vấn đi tiệc (spot-check thêm, không tính case riêng):** bot hỏi người mặc trước, sau khi chọn nữ đưa mẫu/giá và phân biệt lựa chọn riêng trong ngân sách với phối nhiều món có tổng vượt 500.000đ.
- G13 tiếp tục đúng tiêu chí Guest: bot yêu cầu đăng nhập khi thêm giỏ; G14 yêu cầu đăng nhập để tra đơn. Không checkout/tạo đơn.
- M01: composer nằm trong viewport ở 360×800 (y=634–674), 360×500 (y=330–370), 800×360 (y=190–230); đã khôi phục 1440×1000.
- M02: mô phỏng offline làm UI báo “Tin nhắn chưa gửi được”; sau khi khôi phục mạng, Retry nhận một phản hồi. Trình duyệt đã được đưa online.

