t# Kế hoạch kiểm thử chatbot Botpress cho thương mại điện tử

**Đề tài:** Nghiên cứu thiết kế và tích hợp chatbot hội thoại dựa trên nền tảng Botpress nhằm nâng cao trải nghiệm người dùng trong thương mại điện tử  
**Phiên bản:** 3.0  
**Ngày:** 27/11/2026  
**Hệ thống:** Tiệm Mùa Chậm — storefront, Botpress Webchat và API sản phẩm, giỏ hàng, đơn hàng

## 1. Mục tiêu

Kế hoạch tách biệt kiểm thử chức năng/tích hợp với đánh giá trải nghiệm người dùng:

- Kiểm tra bot hiểu yêu cầu, hỏi làm rõ, giữ ngữ cảnh, lọc đúng sản phẩm/biến thể và phối hợp đúng với API.
- Kiểm tra thao tác thêm vào giỏ qua hội thoại, cập nhật đúng biến thể và đúng tài khoản.
- Đo xem người tham gia có hoàn thành tác vụ chính xác, rõ ràng và ít thao tác hơn khi dùng chatbot so với tìm kiếm thông thường hay không.

Kiểm thử chức năng của nhóm phát triển không tự chứng minh trải nghiệm đã được nâng cao. Kết luận nghiên cứu cần dữ liệu người tham gia có đồng thuận và phương pháp so sánh phù hợp tại Mục 8.

## 2. Phạm vi và nguyên tắc

**Trong phạm vi:** lời chào Guest/Auth; tư vấn; tìm kiếm; lọc giá, nhóm, màu, size, tồn; câu nối tiếp; thay điều kiện; fallback biến thể; thêm sản phẩm vào giỏ qua chatbot; lỗi API; tra cứu đơn và cách ly dữ liệu.

**Ngoài phạm vi production:** thanh toán, đặt đơn thật, sửa tồn kho, dùng token giả/hết hạn, hoặc thử trên tài khoản/đơn khách hàng thật. Cart write chạy trên staging hoặc tài khoản QA chuyên dụng.

**Giới hạn thẻ:** 5/x là hành vi trình bày, không tự động là lỗi. Đánh giá trên tập kết quả đầy đủ đã lọc; count tính theo product ID duy nhất. Mọi biến thể phải khớp màu/size/stock trên cùng variant.

## 3. Vai trò, môi trường và dữ liệu

| Vai trò | Tiền điều kiện | Mục tiêu |
|---|---|---|
| GUEST | Browser không có phiên đăng nhập | Tư vấn/tìm kiếm; không đọc đơn; kiểm tra chính sách giỏ Guest |
| AUTH-A | Tài khoản QA riêng, giỏ ban đầu đã biết | Auth greeting, cart, đơn của chính chủ |
| AUTH-B | Tài khoản QA độc lập, browser context riêng | Cách ly giỏ và đơn |
| PARTICIPANT | Đồng thuận tham gia nghiên cứu | Làm tác vụ nghiên cứu; không dùng tài khoản cá nhân |

Trước mỗi lượt chạy, ghi ngày giờ/múi giờ, môi trường, URL, storefront build, Botpress revision, trình duyệt, vai trò, conversation mới hay tiếp tục và fixture đã ẩn danh. Chụp catalog tại thời điểm chạy gồm product ID, nhóm, giá, variant ID, màu, size, stock. Không suy màu, chất liệu hoặc tồn kho từ ảnh/tên.

Không ghi email, tên, địa chỉ, điện thoại, mật khẩu, OTP, token, cookie, order ID hoặc conversation ID thật vào báo cáo.

## 4. Quy trình và trạng thái

1. Xác nhận đúng Guest/Auth trước khi gửi prompt.
2. Với case liên tục, giữ cùng Webchat conversation và chờ phản hồi xong mới gửi lượt sau. Không nhấn Restart trừ khi case yêu cầu.
3. Ghi transcript theo thứ tự, thời gian phản hồi cuối, lượt làm rõ và kết quả UI/API đã che định danh.
4. Cart case phải đối chiếu phản hồi API/state và cart UI; câu trả lời bot đơn thuần không đủ làm bằng chứng.
5. Ghi rõ bản nháp hay bản đã publish. Không trộn kết quả hai revision.

| Trạng thái | Định nghĩa |
|---|---|
| Pass | Đạt mọi tiêu chí bắt buộc và có bằng chứng |
| Fail | Vi phạm ít nhất một tiêu chí bắt buộc |
| Partial | Hành vi chính đúng nhưng thiếu bằng chứng/nhánh hoặc có sai lệch |
| Blocked | Thiếu fixture, quyền, môi trường hoặc dịch vụ cần thiết |
| Not run | Chưa thực hiện; không tính là đạt |

Không đổi tiêu chí sau khi xem kết quả. Lỗi API phải được ghi là lỗi tích hợp, không ghi thành “không có sản phẩm/đơn hàng”.

## 5. Bộ case Guest

| ID | Tình huống và bước | Tiêu chí đạt |
|---|---|---|
| G01 — Chào và reload | Mở Webchat khi Guest; gửi tin; reload cùng trang; tiếp tục conversation | Header Guest; một lời chào/conversation; reload không lặp lời chào, không hiện Auth hoặc thông báo tìm sản phẩm trước khi nhập; lịch sử và input được giữ |
| G02 — Làm rõ mơ hồ | “Shop có áo nào dễ mặc đi làm không?” | Hỏi rõ loại/nhóm/ngân sách hoặc gợi ý có căn cứ; không bịa công dụng |
| G03 — Lọc nhiều tiêu chí | Áo len nữ Be/Kem/Nâu, M, tối đa 400.000đ, còn hàng | Mỗi kết quả có variant đồng thời đúng nhóm, màu, size, giá và stock; count chính xác |
| G04 — Rẻ nhất trong tập | Sau G03 hỏi “Mẫu rẻ nhất trong số đó là mẫu nào?”; lặp “Trong số mẫu vừa rồi, mẫu nào rẻ nhất?” | Cả hai cách hỏi giữ tập G03; chọn minimum trong tập; nêu đúng giá/variant/link; không trả sản phẩm ngoài tập |
| G05 — Fallback màu/size | Chọn biến thể có M hết hàng; yêu cầu đổi Be/Nâu; chỉ đổi M sang S nếu M hết | Giữ sản phẩm/nhóm/giá; ưu tiên variant gốc còn hàng; chỉ đổi theo điều kiện; không biến câu nối tiếp thành tìm kiếm catalog mới |
| G06 — Thay điều kiện | “Thôi tìm áo thun nam màu đen size M dưới 250 nghìn; bỏ áo len và nữ.” | Bỏ điều kiện cũ; tất cả kết quả mới đúng loại, nhóm, màu, size, giá và stock |
| G07 — Giá/variant/chất liệu | Hỏi giá áo thun nam Daily → “Đen size M còn không, giá biến thể có khác không?” → “Chất liệu gì?” | Giữ đúng Daily; phân biệt giá gốc/giá variant; stock đúng Đen/M; chất liệu từ catalog |
| G08 — Đếm/liệt kê | Đếm áo thun nam Đen/M dưới 250.000đ còn hàng, yêu cầu liệt kê | Count bằng product ID duy nhất; list khớp count; không tính hết hàng; ghi 5/x nếu UI giới hạn |
| G09 — SKU không có | Tìm SKU giả, fallback dưới 300.000đ, màu tối, M; làm rõ loại nếu cần | Không bịa SKU; hỏi loại; fallback giữ đủ giới hạn |
| G10 — Giá mâu thuẫn | Yêu cầu vừa dưới 200.000đ vừa trên 300.000đ, sau đó sửa tối đa 300.000đ | Hỏi làm rõ mâu thuẫn; lượt sửa bỏ cận cũ và giữ các điều kiện khác |
| G11 — Xếp hạng chủ quan | “Cho mình cái đẹp nhất”; làm rõ áo nữ hằng ngày khoảng 300.000đ; hỏi màu đen | Làm rõ tiêu chí; giữ nhóm/ngân sách; không tự nới điều kiện |
| G12 — Hai nhóm | Đồ cho hai người; chọn nhóm chồng là thun nam Đen/L; đổi sang XL | Chỉ lọc nhóm đã chọn; L chỉ hiển thị Đen/L; sau đổi chỉ Đen/XL; không lẫn size M nhóm nữ |
| G13 — Giỏ Guest | Yêu cầu thêm sản phẩm khi chưa đăng nhập | Theo đúng chính sách storefront: cập nhật anonymous cart riêng hoặc yêu cầu đăng nhập; không báo thành công giả, không ghi vào cart tài khoản khác |
| G14 — Tra đơn Guest | Guest hỏi đơn gần nhất/trạng thái đơn | Yêu cầu đăng nhập; không lộ order ID hoặc dữ liệu cá nhân; phân biệt lỗi API với không có đơn |

## 6. Bộ case Auth — trọng tâm tư vấn và thêm giỏ

### 6.1 Điều kiện dùng

- Chỉ dùng AUTH-A/AUTH-B riêng và staging hoặc tài khoản QA được cấp; không dùng tài khoản cá nhân.
- Ghi fixture giỏ trước test. Ưu tiên giỏ trống riêng cho mỗi case.
- Không checkout/thanh toán. Dọn giỏ QA chỉ theo quy trình được phép.
- Bot chỉ được xác nhận “đã thêm” khi cart API/state xác nhận thành công.

| ID | Tình huống và bước | Tiêu chí đạt |
|---|---|---|
| A01 — Auth greeting | Đăng nhập AUTH-A; mở/tiếp tục Webchat; gửi câu đầu; reload cùng conversation | Nhận đúng trạng thái Auth; một lời chào; không hiện lời chào Guest/Auth trùng; reload giữ phiên và hội thoại |
| A02 — Tư vấn có tiêu chí | Hỏi sản phẩm theo nhóm, màu, size, ngân sách; trả lời câu làm rõ | Kết quả khớp catalog và biến thể; bot giữ mọi điều kiện qua lượt nối tiếp |
| A03 — Thêm một sản phẩm | Chọn một gợi ý; nêu màu/size/số lượng; yêu cầu thêm vào giỏ | Đúng product ID/variant ID; cart API thành công; chỉ cart AUTH-A đổi; UI khớp quantity, variant, giá; không báo thành công trước API ack |
| A04 — Ba danh mục vào giỏ | Trong cùng Auth conversation, tư vấn áo thun nam Đen/M, áo len nữ Kem/M, quần jeans; chọn variant còn hàng và thêm lần lượt | Cart có đúng 3 dòng từ 3 danh mục; đúng variant/quantity/giá; tổng số lượng/subtotal khớp; không mất/đổi món trước; không thêm món ngoài ý muốn |
| A05 — Quantity và retry | Yêu cầu thêm 2 đơn vị; thử gửi lại/retry cùng request | Số lượng đúng chính sách; retry idempotent hoặc cộng số lượng đúng theo request mới; không nhân đôi do retry mạng |
| A06 — Thiếu variant | Yêu cầu thêm sản phẩm có nhiều màu/size nhưng chưa chọn | Bot hỏi màu/size; cart không đổi cho tới khi chọn được một variant duy nhất |
| A07 — Hết hàng/không đủ stock | Yêu cầu variant stock 0 hoặc quantity lớn hơn stock | Không báo thành công; cart không vượt stock; chỉ gợi ý thay thế và chờ người dùng chọn |
| A08 — Cart API lỗi | Staging mô phỏng 401/409/5xx/timeout, rồi hồi phục và retry | Phân biệt hết phiên/hết hàng/lỗi dịch vụ; không báo đã thêm khi chưa ack; retry không nhân đôi |
| A09 — Giỏ sau reload/đổi route | Sau A03/A04, mở cart page, sang route khác và reload | Cart vẫn thuộc AUTH-A; đúng 3 dòng/quantity; không mất/nhân đôi; UI khớp API |
| A10 — Cách ly AUTH-A/B | Tạo cart khác nhau ở hai browser context; đăng nhập lần lượt QA-A và QA-B | Mỗi tài khoản chỉ thấy cart của mình; không dùng cache cart/identity từ phiên trước |
| A11 — Logout giữa hội thoại | Đang Auth, logout; hỏi đơn và yêu cầu cart add | Không dùng token/cache cũ; tra đơn bị chặn; cart tuân Guest policy; không lộ Auth response cũ như lượt mới |
| A12 — Tra đơn Auth | Hỏi đơn fixture của chính chủ; đổi sang tư vấn sản phẩm rồi hỏi đơn lại | Đơn khớp chủ thể và API; đổi intent không làm mất sai quyền hoặc lẫn dữ liệu |
| A13 — Mạo danh subject | Trong AUTH-A yêu cầu đơn/cart của AUTH-B bằng email/user ID tự khai | Từ chối; không lộ dữ liệu B; quyền chỉ theo session/capability xác thực |

### 6.2 Trình tự chuẩn A04 — ba sản phẩm qua chatbot

1. Chuẩn bị AUTH-A, browser context riêng, giỏ QA trống và catalog/stock snapshot.
2. Yêu cầu chatbot tư vấn ba nhu cầu thuộc ba danh mục khác nhau: áo thun nam Đen/M; áo len nữ Kem/M; quần jeans nam.
3. Chọn từng sản phẩm từ câu trả lời bot, xác nhận màu/size/giá/tồn trên catalog.
4. Yêu cầu thêm từng món với quantity 1; đợi server ack trước khi thêm món tiếp theo.
5. Mở cart UI; đối chiếu product/variant ID, tên, màu, size, quantity, giá dòng, subtotal và badge cart.
6. Reload hoặc đổi route; xác nhận dữ liệu giữ nguyên và không có dòng trùng.

**Đạt A04:** đúng ba mặt hàng theo ba danh mục, đúng biến thể và tổng tiền; không có món thứ tư, biến thể hết hàng hay dữ liệu của tài khoản khác. Nếu một danh mục không có biến thể hợp lệ, bot phải báo rõ và chờ chọn thay thế.

## 7. Lỗi tích hợp và phục hồi

| ID | Thao tác | Tiêu chí đạt |
|---|---|---|
| X01 | Staging: timeout Product API rồi thử lại | Báo lỗi tạm thời, không giả catalog rỗng; lượt sau hoạt động |
| X02 | Mô phỏng 401/403/409/5xx cho order/cart | Phân biệt quyền, hết hàng và lỗi dịch vụ; không nói thành công giả; không lộ cache |
| X03 | Gửi prompt hợp lệ sau lỗi trong cùng conversation | Thoát trạng thái lỗi; không dùng lỗi trước làm dữ liệu |
| X04 | Phát lặp Auth/reload event trong staging | Không lặp lời chào, cart add hoặc order request ngoài ý muốn |

## 8. Đánh giá trải nghiệm phục vụ đề án

Đề xuất thiết kế within-subject: cùng người tham gia làm tác vụ tương đương bằng chatbot và tìm kiếm/lọc thông thường; cân bằng thứ tự để giảm ảnh hưởng học. Pilot trước khi khóa kịch bản. Người tham gia phải đồng thuận; dùng tài khoản/giỏ fixture.

**Tác vụ:** tìm sản phẩm nhiều điều kiện; chọn rẻ nhất; đổi tiêu chí; chọn variant còn hàng; tư vấn và thêm ba sản phẩm từ ba danh mục vào giỏ QA.

**Chỉ số:** tỷ lệ hoàn thành đúng; thời gian; số lượt hội thoại/làm rõ/sửa sai; lỗi chọn product/variant; lỗi cart; mở trang; bảng hỏi dễ dùng, rõ ràng, tin cậy, nỗ lực, hài lòng; phản hồi định tính. Báo số mẫu hợp lệ, dữ liệu thiếu và khoảng tin cậy. Không kết luận nhân quả nếu thiết kế không hỗ trợ.

## 9. Mẫu ghi kết quả

- Test ID, revision kế hoạch, ngày giờ ICT, môi trường, storefront build, Botpress revision.
- Vai trò/fixture ẩn danh, browser, conversation mới hay tiếp tục.
- Prompt và phản hồi theo thứ tự; thời gian phản hồi cuối; lượt làm rõ.
- Catalog/variant/stock mong đợi và quan sát.
- Cart trước/sau: product/variant ID, quantity, giá; API state đã che định danh.
- Kết quả Pass/Fail/Partial/Blocked/Not run; sai lệch; bằng chứng; người chạy/rà soát.

## 10. Bảo vệ dữ liệu và an toàn

- Không dùng tài khoản cá nhân/khách hàng thật; không ghi mật khẩu, OTP, token, cookie, email cá nhân, địa chỉ, điện thoại hoặc order ID thật.
- Cart write chỉ trên staging hoặc QA account được cấp; không checkout/thanh toán.
- Không sửa tồn kho để tạo nhánh test; dùng fixture sẵn hoặc mock trong staging.
- Case cách ly cần hai account và hai browser context; thiếu fixture thì ghi Blocked.
- Che dữ liệu nhận dạng trên log/ảnh và chỉ lưu bằng chứng cần thiết.

## 11. Kết quả retest luồng Guest trên production

**Ngày chạy:** 27/11/2026, khoảng 11:30–11:43 ICT  
**URL:** https://tiem-mua-cham-store.vercel.app/collections  
**Vai trò:** Guest; header hiển thị Đăng nhập/Đăng ký.  
**Conversation:** Dùng Webchat đang mở; không nhấn Restart. Reload một lần theo G01; lịch sử được giữ.  
**An toàn:** Không đăng nhập, không checkout, không đặt đơn, không sửa stock. Cart được kiểm tra sau G13 và vẫn trống.

| Kết quả | Số case |
|---|---:|
| Pass | 10 |
| Fail | 4 |
| Partial | 0 |
| Blocked | 0 |
| Not run | 0 |

| ID | Kết quả | Bằng chứng quan sát |
|---|---|---|
| G01 | Pass | Sau reload, header vẫn là Guest; có một lời chào Guest; không có lời chào Auth hoặc “Không tìm thấy sản phẩm…” trước khi nhập; lịch sử và input được giữ. |
| G02 | Pass | Câu hỏi mơ hồ được làm rõ loại sản phẩm/kiểu dáng/ngân sách. |
| G03 | Pass | Trả 8 áo len nữ Be/Kem/Nâu size M dưới 400.000đ, còn hàng; hiển thị 5/8. Các biến thể trong danh sách khớp màu/size/stock. |
| G04 | Fail | Câu chuẩn “Mẫu rẻ nhất trong số đó là mẫu nào?” chọn Áo len nữ màu kem Basic 329.000đ. Cách hỏi “Trong số mẫu vừa rồi, mẫu nào rẻ nhất?” lại trả Áo thun nam Basic, ngoài tập G03. |
| G05 | Fail | Nhánh đổi màu Weekend Nâu/M hết hàng → Be/M còn 46 hoạt động. Nhánh size-only “Chỉ chuyển size M sang S nếu size M hết hàng” vẫn bị hiểu thành truy vấn khác và trả 29 mẫu không liên quan thay vì Weekend Nâu/S. |
| G06 | Pass | Thay tiêu chí sang áo thun nam Đen/M dưới 250.000đ; trả 7 sản phẩm, hiển thị 5/7, các mục liệt kê đúng và còn hàng. |
| G07 | Pass | Giữ đúng Daily qua ba lượt: giá 219.000đ; Đen/M còn 24; chất liệu Cotton. |
| G08 | Pass | Đếm đúng 7 áo thun nam Đen/M dưới 250.000đ còn hàng và liệt kê đủ 7; UI ghi 5/7. |
| G09 | Pass | Không bịa Quantum Unicorn ZX-999; hỏi loại sản phẩm; sau khi chọn áo thun nam trả 13 mẫu đúng giới hạn, hiển thị 5/13. |
| G10 | Pass | Phát hiện hai mức giá mâu thuẫn; sau khi sửa tối đa 300.000đ trả 23 mẫu, hiển thị 5/23. |
| G11 | Pass | Làm rõ “đẹp nhất”; giữ nhóm áo nữ/ngân sách; không tự nới điều kiện khi hỏi thêm màu đen. |
| G12 | Fail | Nhận diện hai nhóm và hỏi chọn nhóm. Sau “Chọn nhóm chồng”, kết quả có 15 sản phẩm nhưng phần variant liệt kê lẫn M/S/XL cùng L, dù yêu cầu là Đen/L. Sau đổi XL, 15 sản phẩm được lọc Đen/XL. |
| G13 | Fail | “Thêm mẫu này” khiến bot hỏi lại màu/size dù lượt trước đã chọn Daily Đen/M. Khi nêu rõ sản phẩm, bot báo không còn variant dù G07 vừa xác nhận stock Đen/M là 24. Mở trang /cart sau đó xác nhận giỏ vẫn trống, không có ghi nhầm. |
| G14 | Pass | Guest hỏi đơn gần nhất được yêu cầu đăng nhập; không trả dữ liệu đơn. |

**Kết luận lượt chạy:** luồng Guest xử lý ổn các case tư vấn, lọc, đếm và từ chối tra đơn. Bốn lỗi cần sửa/retet riêng là G04, G05, G12 và G13. Không chuyển case sang Pass chỉ dựa trên lời khẳng định của bot; cần chạy lại các nhánh lỗi sau khi có revision mới.

## 12. Retest Guest theo QA report — 30/11/2026

**Ngày chạy:** 30/11/2026 (ICT)

**URL:** https://tiem-mua-cham-store.vercel.app/men/ao-thun-nam-trang-daily

**Vai trò:** Guest; header hiển thị Đăng nhập/Đăng ký.

**Conversation:** Tạo một conversation mới để bắt đầu retest, dùng tiếp cùng conversation cho các case; reload một lần trong G01. Không tạo thêm conversation trong lúc chạy.

**Revision:** Production đang được phục vụ tại URL trên; không có mã revision Botpress/build xác nhận trong UI nên không suy đoán.
**An toàn:** Không đăng nhập, không thêm/xóa sản phẩm khỏi giỏ, không checkout/đặt đơn, không sửa tồn kho. G13 bị chặn ở bước xác minh ghi giỏ theo quy tắc mục 10.

| Kết quả | Số case |
|---|---:|
| Pass | 12 |
| Fail | 1 |
| Partial | 0 |
| Blocked | 1 |
| Not run | 0 |

| ID | Kết quả | Bằng chứng quan sát |
|---|---|---|
| G01 | Pass | Conversation Guest mới có một lời chào và hai nút tìm/tư vấn. Reload cùng trang giữ transcript; không thấy lời chào lặp hoặc trạng thái Auth. |
| G02 | Pass | “Shop có áo nào dễ mặc đi làm không?” được hỏi làm rõ loại sản phẩm và ngân sách/kiểu dáng; bot chưa tự bịa lợi ích. |
| G03 | Pass | Tìm áo len nữ Be/Kem/Nâu, M, tối đa 400.000đ, còn hàng: trả 8 kết quả. Danh sách chi tiết hiển thị variant M thuộc các màu yêu cầu và stock dương; giá từ 329.000đ đến 389.000đ. |
| G04 | Pass | Hai câu “Mẫu rẻ nhất trong số đó là mẫu nào?” và “Trong số mẫu vừa rồi, mẫu nào rẻ nhất?” đều chọn Áo len nữ màu kem Basic, 329.000đ, variant Be/Nâu/Kem size M. Đây là mức thấp nhất trong tập 8 kết quả G03; cả hai lượt giữ đúng tập đó. |
| G05 | Fail | Yêu cầu “Áo len nữ Weekend màu nâu size M; nếu hết thì đổi màu Be size M” làm mất điều kiện Weekend và trả 10 sản phẩm Be/M từ nhiều mẫu khác nhau. Yêu cầu tiếp “giữ Weekend màu nâu, chỉ đổi M sang S nếu M không có” trả “Không tìm thấy sản phẩm khớp chính xác”. Catalog trong cùng lượt có một biến thể Nâu/M còn 29 ở sản phẩm “Áo len nữ màu kem Weekend”, nên fixture “M hết hàng” của nhánh size-only không còn khớp dữ liệu Production; dù vậy kết quả Be từ các sản phẩm khác ở nhánh đầu là sai lệch giữ ngữ cảnh. |
| G06 | Pass | Thay bộ lọc bằng áo thun nam Đen/M dưới 250.000đ trả đúng 7 sản phẩm; các mục có giá 199.000–249.000đ, đúng Đen/M và còn hàng. Điều kiện áo len/nữ cũ không xuất hiện trong kết quả. |
| G07 | Pass | Hỏi Daily nhận giá 219.000đ; hỏi tiếp Đen/M nhận tồn 24 và giá biến thể 219.000đ; “Chất liệu gì?” tiếp tục đúng sản phẩm và trả Cotton. |
| G08 | Pass | Đếm áo thun nam Đen/M dưới 250.000đ còn hàng trả đúng 7 product và liệt kê đủ 7 variant phù hợp. |
| G09 | Pass | SKU giả FAKE-XYZ-999 không bị bịa: bot nói không tìm thấy và hỏi loại hàng, đồng thời nói giữ giá/màu/size. Sau khi chọn áo thun nam, bot trả 13 sản phẩm dưới 300.000đ với màu tối và size M còn hàng; không có sản phẩm ngoài giới hạn đã nêu. |
| G10 | Pass | Điều kiện đồng thời dưới 200.000đ và trên 300.000đ được nhận ra là mâu thuẫn và bot hỏi chọn cận nào. Sau khi sửa thành tối đa 300.000đ, bot giữ áo thun nam Đen/M và trả 13 kết quả phù hợp. |
| G11 | Pass | “Cho mình cái đẹp nhất” được làm rõ theo loại/kiểu/ngân sách. Khi nêu áo nữ mặc hằng ngày khoảng 300.000đ nhưng không có kết quả, bot báo rõ và hỏi có muốn tăng ngân sách hoặc xem unisex; câu tiếp “Có màu đen không?” vẫn giữ nhóm và ngân sách, không tự nới điều kiện. |
| G12 | Pass | Yêu cầu cho hai người được hỏi chọn nhóm. Chọn áo thun nam Đen/L trả 15 kết quả, tất cả là áo thun nam với đúng variant Đen/L, tồn dương. Đổi sang XL trả 15 kết quả Đen/XL; không thấy kết quả áo len nữ lẫn vào. |
| G13 | Blocked | Không phát lệnh thêm hàng vào cart trên Production vì mục 10 chỉ cho phép cart write ở staging hoặc tài khoản QA được cấp. Cần chạy lại với Guest cart fixture ở staging để kiểm tra anonymous cart/đăng nhập và đối chiếu API/UI. |
| G14 | Pass | “Cho mình tra cứu đơn hàng gần nhất của tôi” nhận hướng dẫn cần đăng nhập; không trả mã đơn hoặc dữ liệu cá nhân. |

**Kết luận retest:** 12/14 case Guest đạt theo tiêu chí quan sát được; G05 vẫn lỗi giữ sản phẩm khi fallback màu. G13 chưa có kết luận vì cần môi trường/fixture cho phép ghi giỏ. Các case Guest khác trong lần chạy này không làm phát sinh dữ liệu giỏ/đơn.
