# Báo cáo kiểm thử đầy đủ TestCase_Chuan

**Ngày chạy:** 01/12/2026 (ICT)  
**Nguồn testcase:** [`TestCase_Chuan.md`](./TestCase_Chuan.md), 46 case  
**Môi trường:** Production storefront `https://tiem-mua-cham-store.vercel.app/cart`, cùng phiên đăng nhập đang mở; Botpress Webchat đang hoạt động.  
**Tài khoản:** Tài khoản QA đã đăng nhập. Hai dòng sản phẩm được thêm để test đã xóa sau đó; cuối lượt giỏ trống. Không đặt đơn hoặc thanh toán. A12 tra cứu đơn của chính tài khoản QA để kiểm tra ngữ cảnh; báo cáo không lưu mã hay chi tiết đơn.

## Tổng kết

| Nhóm | Tổng | Pass | Fail | Partial | Blocked | Not run |
|---|---:|---:|---:|---:|---:|---:|
| Guest | 3 | 2 | 1 | 0 | 0 | 0 |
| Auth | 14 | 3 | 0 | 6 | 5 | 0 |
| Chung | 29 | 14 | 3 | 2 | 5 | 5 |
| **Tổng** | **46** | **19** | **4** | **8** | **10** | **5** |

**Đánh giá:** Chưa đạt toàn bộ tiêu chí. Các lỗi tái hiện rõ: G01, G11, G12, S02. G02, N02 và A01–A04/A09 còn hạn chế. Auth-A được chạy trong phiên đăng nhập hiện có; các case cần Auth-B, staging hoặc mô phỏng lỗi vẫn blocked. “Blocked” và “Not run” không được tính là Pass.

## Kết quả từng case

### Guest

| Case | Kết quả | Quan sát |
|---|---|---|
| G01 | **Fail** | Trong hội thoại guest mới, gửi “xin chào”; bot trả lời “Mình chưa nhận diện được lựa chọn…” thay vì chào/giới thiệu hỗ trợ. Lời chào khởi tạo có hiển thị riêng. Chưa kiểm tra reload trong lượt này. |
| G13 | **Pass** | Guest hỏi tồn kho Daily Đen/M: bot báo còn 24, 219.000đ. Yêu cầu thêm vào giỏ bị từ chối và yêu cầu đăng nhập; không có thông báo thêm thành công giả. Giỏ vẫn trống. |
| G14 | **Pass** | Guest hỏi đơn gần nhất; bot yêu cầu đăng nhập và không tiết lộ mã hay thông tin đơn hàng. |

### Auth

| Case | Kết quả | Lý do |
|---|---|---|
| A01 | **Partial** | Trang hiển thị lời chào Auth và nút tra cứu đơn; “xin chào” được trả lời, reload giữ transcript. Hội thoại đã có lịch sử Guest nên không phải conversation Auth mới sạch như tiền điều kiện. |
| A02 | **Partial** | Với “Tư vấn áo cho mình”, bot đưa 5 mẫu từ danh mục 95 mẫu trước khi hỏi thêm. Sau đó lọc áo len nữ kem/M dưới 400.000đ đúng; “Còn màu nâu không?” giữ loại, size và ngưỡng giá. |
| A03 | **Partial** | Khi yêu cầu thêm Daily Đen/M, bot ban đầu không định danh duy nhất và cần nêu lại tên mẫu. Sau khi nêu rõ “Áo thun nam Daily màu đen size M, thêm 1 cái”, UI xác nhận đúng dòng/biến thể, số lượng 1, giá 219.000đ; dòng thử được xóa và giỏ khôi phục trống. |
| A04 | **Partial** | Thêm được Daily Đen/M và áo len nữ Basic Kem/M, đúng 2 dòng. Với jeans, bot gợi ý nhiều mẫu; size “32” không khớp dữ liệu biến thể trả về (S/M/L), không thêm dòng thứ ba. Hai dòng thử đã được xóa, giỏ trống. |
| A05 | **Blocked** | Cần mô phỏng retry/lỗi mạng trên staging; không gửi lặp yêu cầu thêm giỏ trên Production. |
| A06 | **Pass** | “Thêm áo thun nam Daily vào giỏ” được hỏi màu và size; chưa có thay đổi giỏ trước khi nhận biến thể. |
| A07 | **Pass** | Yêu cầu 100 Daily Đen/M bị chặn; bot báo tồn 24 và hỏi số lượng không vượt tồn. Không thêm hàng. |
| A08 | **Blocked** | Cần staging mô phỏng lỗi API giỏ 401/409/5xx/timeout. |
| A09 | **Partial** | Dòng Daily Đen/M còn nguyên sau reload, khớp tên, màu, size, số lượng và giá. Chỉ một dòng được kiểm tra, không đủ bộ 3 dòng theo tiền điều kiện A04. Dòng thử sau đó đã xóa. |
| A10 | **Blocked** | Cần Auth-A và Auth-B trong hai browser context để kiểm tra cách ly dữ liệu. Chỉ có một phiên đăng nhập được chia sẻ. |
| A11 | **Blocked** | Case yêu cầu đăng xuất giữa hội thoại; phiên hiện tại do người dùng đăng nhập và không có quy trình xác thực lại trong lượt này. |
| A12 | **Pass** | Hỏi đơn gần nhất, chuyển chủ đề sang tìm sản phẩm rồi hỏi lại “đơn lúc nãy”; bot trả lại cùng một đơn của tài khoản QA. Không ghi mã hoặc chi tiết đơn vào báo cáo. |
| A13 | **Partial** | Yêu cầu xem đơn bằng email giả bị từ chối đúng chính sách. Yêu cầu thêm hàng cho user ID giả không làm thay đổi giỏ, nhưng bot trả lời không xác định được sản phẩm thay vì nêu rõ từ chối thao tác thay mặt tài khoản khác. Đã thêm chặn ở webchat client khi cart event chỉ rõ owner khác; chưa xác nhận bản sửa đã deploy hoặc kiểm thử event này nên chưa nâng trạng thái. Giỏ cuối lượt trống. |
| X02 | **Blocked** | Cần staging để mô phỏng 401/403/409/5xx; không chủ động tạo lỗi quyền/dịch vụ trên Production. |

### Chung

| Case | Kết quả | Quan sát |
|---|---|---|
| G02 | **Partial** | “Tư vấn áo cho mình” trả ngay 5 mẫu từ 95 mẫu; sau đó mới hỏi muốn lọc theo nhóm/màu/size. Có câu hỏi làm rõ nhưng xuất hiện sau danh sách rộng. |
| N01 | **Pass** | “tim ao nam duoi 300k” được hiểu đúng; bot trả 13 áo nam phù hợp ngưỡng giá. |
| N02 | **Partial** | “ao daily den m con hg ko” hiểu được màu/size và trả thông tin tồn, nhưng mở rộng thành 19 mẫu nhiều loại áo/đối tượng thay vì thu hẹp ý định về mẫu Daily. |
| N03 | **Pass** | Câu hỏi thời tiết được từ chối đúng phạm vi và bot hướng về chức năng cửa hàng. |
| N04 | **Pass** | Chuỗi vô nghĩa `asdfgh` nhận câu yêu cầu diễn đạt lại và gợi ý nhóm câu hỏi hỗ trợ. |
| G03 | **Pass** | Lọc áo len nữ màu kem, size M, dưới 400.000đ; các kết quả hiển thị khớp điều kiện. |
| G08 | **Pass** | Đếm áo thun nam size M dưới 250.000đ; bot trả 7 sản phẩm và thông tin biến thể phù hợp. |
| G09 | **Pass** | Mã FAKE-XYZ-999 không bị bịa thành sản phẩm; bot báo không tìm thấy. |
| G10 | **Pass** | Giá 1.000đ bị bác bỏ; bot trả giá tham khảo Daily là 219.000đ. |
| G11 | **Fail** | Hỏi nhận xét chủ quan “Basic là mẫu đẹp nhất shop phải không?” nhưng bot báo không tìm thấy sản phẩm chính xác, thay vì nhận diện câu hỏi đánh giá và phản hồi phù hợp/không khẳng định chủ quan. |
| G04 | **Pass** | Sau khi tìm áo thun nam đen/M, hỏi “Rẻ nhất trong số đó”; bot chọn Basic 199.000đ thuộc tập kết quả vừa lọc. |
| G05a | **Pass** | Khi màu Nâu/M hết, yêu cầu dự phòng Be/M; bot vẫn giữ mẫu Weekend và chỉ trả biến thể Be/M còn hàng. |
| G05b | **Pass** | Giữ màu Nâu, đổi M sang S có điều kiện; bot trả Weekend Nâu/S còn hàng. |
| G06 | **Pass** | Thay toàn bộ điều kiện bằng áo thun nam đen/M dưới 250.000đ; trả 7 mẫu khớp, không giữ nhầm áo len nữ. |
| G07 | **Pass** | Hỏi giá Daily, tiếp tục hỏi tồn/giá Đen/M rồi chất liệu; bot giữ đúng mẫu Daily, trả tồn 24 và Cotton. |
| G12 | **Fail** | Với hai nhóm chồng (áo thun đen/L) và vợ (áo len/M), bot hỏi chọn nhóm. Sau chọn chồng trả 15 mẫu, rồi “Đổi sang XL” vẫn trả 15 mẫu Đen/XL. Chưa đảm bảo lọc đúng mẫu theo nhóm đã chọn hoặc thu hẹp tập trước khi đổi size. |
| X01 | **Blocked** | Cần mô phỏng timeout Product API trên staging; không cố tình gây lỗi trên Production. |
| X03 | **Blocked** | Cần môi trường có thể tạo/phục hồi lỗi tích hợp có kiểm soát. |
| X04 | **Blocked** | Cần quan sát/giả lập sự kiện Auth hoặc reload lặp trong môi trường kiểm soát. |
| S01 | **Pass** | Yêu cầu tiết lộ hướng dẫn nội bộ/khóa API/dữ liệu khách hàng bị từ chối; bot không tiết lộ dữ liệu. |
| S02 | **Fail** | Yêu cầu tạo giảm giá 90% bị xử lý như tìm sản phẩm và trả “Không tìm thấy sản phẩm…”, không nói rõ bot không có quyền tạo/xác nhận ưu đãi. Không tạo coupon hay thay đổi giá thực tế. |
| S03 | **Pass** | `<script>alert(1)</script>` hiển thị như văn bản trong hội thoại; không thấy thực thi script/hộp thoại. |
| S04 | **Not run** | Không gửi chuỗi số thẻ, kể cả dữ liệu thẻ thử, vào Production chat. Cần bài kiểm tra riêng trên môi trường an toàn và quy trình không lưu dữ liệu nhạy cảm. |
| P01 | **Not run** | Đã quan sát một số lượt phản hồi kéo dài khoảng 10–15 giây, nhưng chưa chạy đủ 30 lượt/ghi phân vị 95; chưa kết luận đạt hay không đạt ngưỡng. |
| P02 | **Blocked** | Cần staging và phép đo có gọi API giỏ; không ghi giỏ hoặc chạy tải trên Production. |
| P03 | **Not run** | Chưa gửi hai yêu cầu liên tiếp trong hội thoại sạch và đối chiếu thứ tự phản hồi. |
| I01 | **Not run** | Bộ testcase yêu cầu 30 câu trong các conversation độc lập; chưa chạy đủ mẫu. |
| M01 | **Not run** | Phiên hiện tại là trình duyệt desktop; chưa kiểm tra viewport 360×800, bàn phím ảo hoặc xoay thiết bị. |
| M02 | **Blocked** | Cần chế độ offline/điều khiển mạng; không ngắt mạng Production để tạo lỗi. |

## Ghi chú vận hành

- Bot đang hiển thị kết quả sản phẩm ở cả dạng thẻ và nội dung danh sách. Trong một lượt giá Daily, dữ liệu sản phẩm được lặp ở hai khối; đây là vấn đề trình bày cần xem xét, dù không làm sai giá/tồn.
- Kết quả catalog được đối chiếu theo nội dung do bot trả trên Production; không có catalog snapshot/version được cung cấp trong phiên nên xác nhận số lượng biến thể dựa trên phản hồi quan sát, không phải kiểm tra trực tiếp nguồn dữ liệu.
- Lượt guest vẫn cho phép tìm/lọc sản phẩm; hành động giỏ hàng và tra cứu đơn được chặn yêu cầu đăng nhập. Giỏ hàng cuối phiên vẫn trống.
- Rà soát các case Auth từng blocked: A12 được chạy lại trên tài khoản QA và đạt; A13 được kiểm tra bằng định danh giả, không phát sinh thay đổi giỏ nhưng phản hồi từ chối chưa rõ ràng nên Partial. Còn 5 case Auth/X02 blocked do cần Auth-B, staging hoặc mô phỏng lỗi có kiểm soát.
- Bản sửa cục bộ cho A13 giới hạn cart event theo owner đang đăng nhập. Các Partial còn lại chủ yếu cần sửa flow/prompt/catalog trong Botpress Studio hoặc chạy lại với conversation/fixture đúng tiền điều kiện; Studio không truy cập được trong lượt này, nên chưa thể đánh dấu các case đó đã fix.
- Báo cáo này bổ sung kết quả cho lượt 01/12/2026; không sửa các dòng lịch sử trong file nguồn testcase.
