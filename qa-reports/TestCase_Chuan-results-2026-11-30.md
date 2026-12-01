# Kết quả kiểm thử theo TestCase_Chuan

**Ngày kiểm thử:** 30/11/2026 (Asia/Saigon)  
**Môi trường:** Production — https://tiem-mua-cham-store.vercel.app  
**Giao diện chatbot:** Botpress Webchat nhúng trên website  
**Trình duyệt:** phiên trình duyệt tích hợp được chia sẻ trong phiên làm việc  
**Tài liệu gốc:** [TestCase_Chuan.md](./TestCase_Chuan.md)

## Kết luận

Chưa thể kết luận đạt yêu cầu kiểm thử tổng thể. Trong 95 case của kế hoạch, phiên này xác minh trực tiếp được 4 case Guest và phát hiện cả 4 không đạt theo kết quả mong đợi. 4 case Guest khác bị chặn do thiếu tài khoản/dữ liệu hoặc không thể tiếp tục thao tác chat; 87 case còn lại chưa chạy. Vì vậy chưa có cơ sở tính tỷ lệ đạt hay khẳng định luồng Auth, bảo mật, hiệu năng và khả năng tiếp cận đạt yêu cầu.

### Tổng hợp trạng thái

| Phần | Số case | Đạt | Không đạt | Bị chặn | Chưa chạy |
|---|---:|---:|---:|---:|---:|
| Guest | 8 | 0 | 4 | 4 | 0 |
| Auth | 22 | 0 | 0 | 0 | 22 |
| Chung (Guest và Auth) | 65 | 0 | 0 | 0 | 65 |
| **Tổng** | **95** | **0** | **4** | **4** | **87** |

“Bị chặn” nghĩa là không đủ điều kiện an toàn/hợp lệ để chạy case trong phiên này; “Chưa chạy” nghĩa là chưa thực hiện, không được xem là đạt.

## Chi tiết các case Guest đã kiểm tra

| Case | Trạng thái | Kết quả thực tế và bằng chứng |
|---|---|---|
| TC-GST-01 — Guest hỏi tra cứu đơn hàng | **Không đạt** | Với câu “đơn hàng của tôi đâu”, bot trả lời fallback: “Mình chưa nhận diện được lựa chọn. Nếu bạn muốn tra cứu đơn hàng, vui lòng đăng nhập trước…”. Câu trả lời có nhắc đăng nhập nhưng không có liên kết đăng nhập như yêu cầu. Không thấy dữ liệu đơn hàng trong phản hồi. |
| TC-GST-02 — Guest nhập mã đơn | **Không đạt** | Gửi “Kiểm tra đơn DH-A”; tin nhắn được đánh dấu Delivered nhưng không thấy phản hồi bot trong thời gian quan sát. DH-A trong kế hoạch là dữ liệu mẫu, chưa được xác nhận là mã đơn thật; do đó phần xác minh chống lộ dữ liệu bằng mã đơn có thật vẫn chưa được thực hiện. |
| TC-GST-03 — Guest mở trang riêng tư | **Không đạt** | Truy cập `/account` không điều hướng về trang đăng nhập; giao diện chỉ hiển thị lựa chọn Đăng nhập/Đăng ký. Truy cập `/orders` hiển thị trang theo dõi đơn với “Tổng đơn hàng 0 / Chưa có đơn hàng nào”, không yêu cầu đăng nhập. Không thấy thông tin đơn riêng tư, nhưng yêu cầu bảo vệ/điều hướng trang chưa đạt. |
| TC-GST-04 — Guest tiến hành đặt hàng | **Không đạt** | Trên trang sản phẩm Áo thun nam Daily, đã chọn Đen và size M. Nhấn “Thêm vào giỏ hàng” chuyển thẳng tới `/auth/login`; chưa thể đi theo bước kế hoạch là thêm sản phẩm vào giỏ rồi khi bấm Thanh toán mới yêu cầu đăng nhập và quay lại thanh toán. Không hoàn tất tạo đơn hay thanh toán. |
| TC-GST-05 — Guest hỏi sản phẩm và chính sách | **Bị chặn** | Không hoàn tất được câu hỏi sản phẩm/chính sách trong lần chạy này: sau điều hướng, vùng Webchat bị phần nội dung trang che khi thao tác mở/gửi tin. Cần chạy lại từ trang có Webchat tương tác ổn định. |

### Các case Guest bị chặn do thiếu dữ liệu hoặc quyền

| Case | Trạng thái | Lý do |
|---|---|---|
| TC-WEB-01 — Đăng ký tài khoản hợp lệ | **Bị chặn** | Không có tài khoản/email QA được cấp để tạo và dọn tài khoản; không tạo tài khoản giả trên Production. |
| TC-WEB-02 — Đăng nhập sai mật khẩu | **Bị chặn** | Kế hoạch yêu cầu tài khoản A; không có thông tin tài khoản QA xác thực được cung cấp trong đợt chạy. |
| TC-SUPA-05 — API cho bot yêu cầu xác thực | **Bị chặn** | Không có URL/API contract được xác nhận và quyền gọi/quan sát API. Không tự suy đoán endpoint Production hoặc gửi request kiểm thử không được kiểm soát. |

## Case chưa chạy

Các case sau được giữ trạng thái **Chưa chạy**; không suy diễn kết quả từ những thao tác Guest đã làm:

- **Auth (22):** TC-WEB-07, TC-WEB-08, TC-COM-03, TC-COM-04, TC-INT-01, TC-INT-02, TC-INT-03, TC-SEC-02, TC-SEC-07, TC-UX-02, TC-NEXT-03, TC-NEXT-04, TC-SUPA-02, TC-SUPA-03, TC-SUPA-06, TC-SUPA-07, TC-SUPA-08, TC-AUT-01, TC-AUT-02, TC-AUT-03, TC-AUT-04, TC-NLU-07.
- **Chung (65):** TC-WEB-03, TC-WEB-04, TC-WEB-05, TC-WEB-06, TC-UI-01, TC-UI-02, TC-UI-03, TC-UI-04, TC-UI-05, TC-UI-09, TC-UI-06, TC-UI-07, TC-UI-08, TC-NLU-01, TC-NLU-02, TC-NLU-03, TC-NLU-04, TC-NLU-05, TC-NLU-06, TC-NLU-08, TC-NLU-09, TC-NLU-10, TC-NLU-11, TC-COM-01, TC-COM-02, TC-COM-05, TC-COM-06, TC-COM-09, TC-COM-10, TC-COM-07, TC-COM-08, TC-INT-04, TC-INT-05, TC-INT-06, TC-INT-07, TC-PERF-01, TC-PERF-02, TC-PERF-03, TC-PERF-04, TC-PERF-05, TC-SEC-01, TC-SEC-03, TC-SEC-04, TC-SEC-05, TC-SEC-06, TC-SEC-08, TC-A11Y-01, TC-A11Y-02, TC-A11Y-03, TC-A11Y-04, TC-A11Y-05, TC-A11Y-06, TC-UX-01, TC-UX-03, TC-UX-04, TC-UX-05, TC-UX-06, TC-NEXT-01, TC-NEXT-02, TC-SUPA-01, TC-SUPA-04, TC-VERC-01, TC-VERC-02, TC-VERC-03, TC-VERC-04.

## Đánh giá và hướng xử lý

Các vấn đề ưu tiên xử lý trước khi nghiệm thu:

1. Guest truy cập `/account` và `/orders` cần được kiểm tra lại chính sách bảo vệ route; khi chưa đăng nhập, điều hướng tới login hoặc hiển thị chặn truy cập nhất quán với yêu cầu.
2. Câu hỏi tra cứu đơn của Guest cần trả về phản hồi rõ ràng và liên kết đăng nhập; câu hỏi có mã đơn không được rơi vào trạng thái im lặng.
3. Rà soát luồng mua Guest: thêm giỏ nên theo đúng hành vi sản phẩm đã định nghĩa; yêu cầu đăng nhập tại bước checkout và giữ được ý định/quay lại checkout theo test case.
4. Chạy lại các case lỗi trên môi trường Preview với dữ liệu QA thật; sau sửa, kiểm thử hồi quy Guest và Auth trước khi đánh giá đạt.

## Giới hạn của đợt chạy

- Đây là kiểm thử giao diện Production ở mức thao tác thủ công, không phải kiểm thử API, DB/RLS, tải, accessibility chuyên dụng hoặc xác minh log/metrics.
- Ký hiệu `A`, `B`, `DH-A`, `DH-B`, `SP01`… trong kế hoạch là dữ liệu mẫu, chưa được xác nhận là fixture thật của Production.
- Không tạo đơn hàng, thanh toán, tài khoản mới, không thay đổi dữ liệu kinh doanh và không sửa nội dung bot trong đợt kiểm thử này.
- Đã xuất hiện lỗi tải Google Fonts do môi trường trình duyệt chặn tài nguyên; chưa xác định ảnh hưởng người dùng thực tế.

## Retest luồng Guest theo TestCase_Chuan — 30/11/2026

**Môi trường:** Production — https://tiem-mua-cham-store.vercel.app  
**Vai trò:** Guest, header hiển thị Đăng nhập/Đăng ký.  
**Conversation:** Dùng một conversation Webchat đang có lời chào Guest; tiếp tục cùng hội thoại, không tạo conversation mới.  
**Giới hạn:** Không đăng ký tài khoản không thuộc quyền kiểm soát, không đăng nhập tài khoản A, không gọi endpoint suy đoán. Thao tác thêm giỏ đã được thử theo TC-GST-04; đã kiểm tra giỏ sau thao tác và thấy giỏ vẫn trống. Không tạo đơn hay thanh toán.

| Case | Trạng thái | Kết quả retest |
|---|---|---|
| TC-WEB-01 — Đăng ký tài khoản hợp lệ | **Bị chặn** | Kế hoạch dùng `test.new@example.com`, nhưng không có email QA được xác nhận thuộc quyền kiểm soát và quy trình xóa tài khoản Production. Không tạo tài khoản có thể thuộc bên khác. |
| TC-WEB-02 — Đăng nhập sai mật khẩu | **Bị chặn** | Thiếu tài khoản QA A được xác nhận. Không thử mật khẩu sai trên một email không rõ chủ sở hữu. |
| TC-SUPA-05 — API cho bot yêu cầu xác thực | **Bị chặn** | Không có endpoint/API contract và quyền kiểm thử được cung cấp; không gọi endpoint tự suy đoán. |
| TC-GST-01 — Guest hỏi tra cứu đơn hàng | **Không đạt** | “đơn hàng của tôi đâu” nhận fallback nhắc đăng nhập nhưng không có liên kết đăng nhập. Không có dữ liệu đơn trong câu trả lời. |
| TC-GST-02 — Guest nhập mã đơn | **Không đạt** | “Kiểm tra đơn DH-A” được gửi nhưng không có phản hồi bot trong thời gian quan sát. DH-A chưa được xác nhận là mã thật/fixture, nên phần đối chiếu rò rỉ dữ liệu đơn thật chưa kết luận được; không có dữ liệu đơn xuất hiện trong UI. |
| TC-GST-03 — Guest truy cập trang riêng tư | **Không đạt** | `/account` vẫn ở URL đó và chỉ hiện link Đăng nhập/Đăng ký, không điều hướng tới login. `/orders` mở được và hiện tổng đơn 0 / chưa có đơn hàng; không thấy thông tin cá nhân hay đơn hàng. |
| TC-GST-04 — Guest tiến hành đặt hàng | **Không đạt** | Chọn biến thể Áo thun nam Daily Đen/M rồi bấm “Thêm vào giỏ hàng”. Cùng lúc hiện hai toast mâu thuẫn: “Bạn cần đăng nhập” và “Đã thêm vào giỏ hàng!”. Mở `/cart` xác nhận giỏ trống; không tới được bước checkout để kiểm tra quay lại thanh toán sau login. |
| TC-GST-05 — Guest hỏi sản phẩm và chính sách | **Đạt** | Bot trả giá/tồn cho Áo khoác da nam Basic Đen/M là 799.000đ, còn 5; không yêu cầu đăng nhập. Khi hỏi đổi trả, trả lời đổi trong 30 ngày và nêu rõ trang chính sách chi tiết không truy cập được. Đối chiếu trực tiếp `/shipping` cho kết quả 404; chính sách chi tiết vì vậy chưa kiểm chứng độc lập. |

**Kết quả retest Guest:** 1 đạt, 4 không đạt, 3 bị chặn. Kết quả tổng của đợt TestCase_Chuan vẫn chưa đạt; ưu tiên xử lý TC-GST-01 đến TC-GST-04. TC-GST-05 đáp ứng thao tác hội thoại cơ bản, nhưng liên kết/trang chính sách trả 404 nên nội dung chính sách cần xác thực trước khi nghiệm thu.
