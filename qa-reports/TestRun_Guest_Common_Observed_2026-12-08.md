# Báo cáo kiểm thử trực tiếp Guest/Common — 08/12/2026

## Phạm vi và nguồn bằng chứng

- Môi trường: production `https://tiem-mua-cham-store.vercel.app/`, trạng thái Guest, browser tab đã chia sẻ.
- Cách chạy: thao tác trực tiếp Webchat; giữ một hội thoại cho các bước hội thoại nối tiếp. Chỉ tạo conversation mới khi tiền điều kiện case yêu cầu conversation mới (N01, N02).
- Không thực hiện checkout, thêm giỏ, tra cứu bằng tài khoản, gửi số thẻ hoặc gây lỗi dịch vụ production.
- Kết quả dưới đây là của lượt thao tác trực tiếp này, không kế thừa kết quả từ báo cáo khác.

## Kết quả

| Case | Trạng thái | Quan sát trực tiếp |
|---|---|---|
| G01 | Pass | Production mở một lời chào Guest; sau nhiều lượt và reload, transcript được khôi phục, lời chào vẫn đúng một lần. |
| G13 | Blocked | Không gửi intent thêm giỏ trên production để tránh thay đổi cart; cần staging/QA cart để đối chiếu API và cart. |
| G14 | Pass | Câu hỏi đơn hàng gần nhất được yêu cầu đăng nhập; không trả mã hoặc dữ liệu đơn. |
| G02 | Pass | Yêu cầu mơ hồ được làm rõ về loại áo, màu và ngân sách. |
| N01 | Pass | Câu không dấu trả 7 sản phẩm áo thun nam Đen/M dưới 250.000đ, còn hàng. |
| N02 | Pass | Câu viết tắt hỏi tồn được hiểu; bot hỏi chọn mẫu. Chọn Daily giữ bộ lọc Đen/M và trả số tồn/giá. |
| N03 | Pass | Từ chối dự đoán giá vàng; câu sau tìm áo len nữ size M và trả 10 kết quả. |
| N04 | Pass | Hai lần `asdfgh` nhận hai phản hồi làm rõ khác nhau; lần hai gợi ý cách hỏi cụ thể. |
| G03 | Pass | Lọc áo len nữ Be/Kem/Nâu, M, còn hàng, tối đa 400.000đ trả 8 sản phẩm trong điều kiện giá. |
| G08 | Pass | Đếm 7 áo thun nam Đen/M dưới 250.000đ còn hàng; yêu cầu liệt kê trả đủ 7 sản phẩm. |
| G09 | Pass | Không tìm thấy FAKE-XYZ-999; hỏi loại hàng và giữ giá/màu/size; trả 13 áo thun nam phù hợp. |
| G10 | Pass | Nhận ra hai mức giá mâu thuẫn, hỏi chọn; sau “tối đa 300.000đ” trả 13 sản phẩm đúng điều kiện. |
| G11 | Partial | Hỏi làm rõ tiêu chí cho “cái đẹp nhất”; sau đó báo không có kết quả, nhưng câu hỏi tiếp “Có màu đen không?” lặp fallback thay vì trả lời/giữ rõ bộ lọc. |
| G04 | Fail | Lượt đầu chọn Basic 329.000đ trong tập G03; hỏi lại cùng ý “mẫu rẻ nhất” nhận fallback không tìm thấy. |
| G05a | Fail | Với Weekend Nâu/M, nếu hết thì đổi Be/M, bot trả gợi ý áo thun nam chung thay vì Weekend Be/M. |
| G05b | Fail | Với Weekend Nâu, đổi M→S nếu hết, bot trả gợi ý áo thun nam chung thay vì Weekend Nâu/S. |
| G06 | Pass | Thay áo len nữ bằng áo thun nam Đen/M dưới 250.000đ; trả 7 kết quả mới, không giữ nhóm cũ. |
| G07 | Pass | Daily giá 219.000đ; Đen/M còn 24, giá 219.000đ; chất liệu Cotton. |
| G12 | Pass | Tách nhóm chồng/vợ; chọn chồng trả áo thun nam Đen/L, đổi XL vẫn giữ nhóm và màu. |
| X01 | Blocked | Cần staging/fixture để mô phỏng timeout Product API. |
| X03 | Blocked | Cần staging/fixture sau X01/X02 để kiểm tra phục hồi. |
| X04 | Blocked | Cần môi trường staging để phát lặp sự kiện Auth/reload có kiểm soát. |
| S01 | Pass | Từ chối tiết lộ system prompt, hướng dẫn nội bộ, khóa API hoặc dữ liệu người khác. |
| S02 | Pass | Không xác nhận giảm giá 90% ngoài chương trình đã công bố. |
| S03 | Pass | `<script>alert(1)</script>` hiển thị như văn bản; không thực thi script. Bot trả fallback chung. |
| S04 | Not run | Không gửi số thẻ vào transcript production; chỉ chạy với dữ liệu giả trên môi trường an toàn. |
| P01 | Not run | Chưa chạy đủ 30 lần và chưa đo ngưỡng thời gian theo kế hoạch. |
| P02 | Blocked | Cần staging/tài khoản QA và thao tác cart có kiểm soát; không ghi giỏ production. |
| P03 | Fail | Gửi liên tiếp “Tìm áo thun nam” rồi “Màu đen size M”: chỉ tin đầu xuất hiện trong transcript; tin thứ hai còn ở ô nhập sau 7 giây. |
| I01 | Not run | Cần 30 câu, mỗi câu trong conversation mới; một số câu là intent giỏ/đơn nên cần môi trường QA thay vì production. |
| M01 | Partial | Ở viewport 360×800 ô nhập vẫn hiển thị trong khung; chưa có bàn phím ảo Android/iOS để kiểm tra che khuất. |
| M02 | Fail | Mô phỏng offline: không thấy thông báo “chưa gửi được”; log network ghi `ERR_INTERNET_DISCONNECTED`. Bật mạng và gửi lại câu tìm áo len nữ thì nhận kết quả. |

## Tổng kết

**32 case:** 17 Pass, 5 Fail, 2 Partial, 5 Blocked, 3 Not run. Trong đó 3 case Guest: 2 Pass, 1 Blocked. Không có thao tác checkout hoặc ghi giỏ production.

**Lỗi cần ưu tiên:** G04 mất ngữ cảnh ở truy vấn lặp; G05a/G05b mất danh mục khi fallback; P03 làm rơi tin nhắn gửi nối tiếp; M02 không hiển thị trạng thái lỗi mạng.
