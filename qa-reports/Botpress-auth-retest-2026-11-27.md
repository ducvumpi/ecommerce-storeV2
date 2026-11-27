# Retest luồng Auth Botpress — 27/11/2026

## Phạm vi

- Production storefront, phiên QA đã đăng nhập.
- Conversation Auth mới, sau đó chuyển intent trong cùng hội thoại.
- Logout → Guest và kiểm tra quyền tra cứu đơn.
- Không tạo đơn, thanh toán hoặc sửa giỏ trong lượt retest này.

## Kết quả production

| Case | Trạng thái | Bằng chứng |
|---|---|---|
| Auth UI và greeting | Pass (smoke) | Header nhận diện phiên Thành viên; conversation mới có action xem đơn. |
| Tra đơn bằng action | Pass (smoke) | Bot trả tóm tắt đơn của phiên đã đăng nhập. Mã đơn và dữ liệu nhận diện không lưu trong báo cáo. |
| Auth chuyển intent | Pass (smoke) | Hỏi giá Daily, nhận giá và biến thể; hỏi đơn gần nhất tiếp theo thì bot trở lại intent đơn hàng. |
| Guest không đọc đơn qua API | Pass | Sau logout, GET `/api/chat/orders` không kèm credential trả `401`; body yêu cầu đăng nhập và không có đơn. |
| Logout trong conversation (I05) | Partial trước sửa | Logout tạo conversation Guest mới và không giữ transcript đơn Auth cũ. Câu hỏi đơn được giao nhưng phản hồi chỉ xuất hiện sau reload trang; không thấy dữ liệu đơn cũ bị lộ. |

## Sửa Auth trong repo chính

- [navbar.tsx](../src/app/components/ui/layout/navbar.tsx): chỉ điều hướng sang `/collections` khi logout từ route có dữ liệu tài khoản. Trên trang công khai giữ nguyên route để tránh hủy quá trình Webchat chuyển Auth → Guest.
- [BotpressChat.tsx](../src/app/components/ui/chatAI/BotpressChat.tsx): sau reload cùng conversation, gửi lại event `tokenRefreshOnly` nếu tab hiện tại chưa xác nhận đã cấp capability mới; không đánh dấu token mới trước khi gửi thành công.
- Nhánh Guest và điều kiện phân quyền tra đơn không thay đổi.

## Kiểm tra

- `tsc --noEmit`: Pass.
- `git diff --check`: Pass.
- ESLint: chưa chạy được vì dự án chưa có cấu hình `eslint.config.js` tương thích với ESLint 9.
- Các sửa đổi trên là thay đổi local trong repo chính, **chưa được deploy**. Production smoke test phía trên kiểm tra bản đang chạy trước các sửa đổi này; cần deploy rồi retest logout → Guest để xác nhận hết phản hồi trễ.

## Còn thiếu

I04/I10 cần tài khoản QA-B riêng; I06/I07 cần staging hoặc trace/API fault fixture. Không kết luận các case này đã đạt.

## Retest logout sau deploy — 27/11/2026

- Phiên Auth production: action xem đơn thành công; hỏi giá Daily rồi hỏi đơn lại cùng conversation cũng thành công.
- Logout trên trang công khai giữ nguyên route và chuyển header/Webchat sang Guest.
- Câu hỏi đơn đầu tiên sau logout không nhận phản hồi trong lượt retest. Câu hỏi sản phẩm kế tiếp được trả lời; câu hỏi đơn tiếp theo nhận hướng dẫn đăng nhập, không có dữ liệu đơn Auth cũ.
- API `/api/chat/orders` không credential trả `401`.

### Sửa lượt đầu sau logout

Đã cập nhật [BotpressChat.tsx](../src/app/components/ui/chatAI/BotpressChat.tsx) để giữ Webchat đóng trong lúc tạo conversation Guest và mở lại sau khi nhận được phản hồi Botpress đầu tiên; nếu quá thời hạn chờ, báo người dùng thử gửi lại. Mục đích là ngăn tin nhắn đầu tiên chạy đua với quá trình đổi identity.

`tsc --noEmit` và `git diff --check` đạt. Bản sửa mới này là local, chưa deploy; cần retest logout → hỏi đơn trên production sau deploy. ESLint chưa chạy được vì repo thiếu cấu hình ESLint 9 (`eslint.config.js`).

## Retest sau deploy — 27/11/2026 (production)

### Kết quả

| Case | Trạng thái | Bằng chứng |
|---|---|---|
| Auth: mở hội thoại mới và dùng action xem đơn | PASS | Bot trả tóm tắt đơn của tài khoản đang đăng nhập. Nội dung/định danh đơn được lược bỏ khỏi báo cáo. |
| Auth: hỏi thông tin sản phẩm trong cùng hội thoại | PASS | Bot trả thẻ sản phẩm và thông tin giá/biến thể. |
| Logout trên trang công khai | PARTIAL | Header chuyển sang trạng thái Guest và URL vẫn ở trang chủ, nhưng console ghi lỗi đồng bộ Botpress identity: `e.isOpen is not a function`. |
| Guest: transcript sau logout | FAIL — nghiêm trọng | Hội thoại đang mở vẫn hiển thị dữ liệu hội thoại Auth trước đó sau khi logout. |
| Guest: hỏi tra cứu đơn sau logout | FAIL — nghiêm trọng | Gửi câu hỏi trong trạng thái Guest nhưng bot vẫn trả dữ liệu đơn của phiên Auth trước đó. Không ghi mã đơn, tên sản phẩm hay tổng tiền tại đây. |
| Guest: tìm sản phẩm | CHƯA KIỂM TRA ở phiên Guest sau logout | Không dùng kết quả từ phiên Auth để kết luận. |

### Kết luận

Bản deploy hiện tại **chưa đạt tiêu chí cách ly Auth/Guest**. Sau logout, transcript cũ còn hiển thị và yêu cầu tra cứu đơn của Guest đã nhận dữ liệu Auth. Dừng nghiệm thu luồng Auth/Guest cho tới khi conversation được reset/cách ly trước khi cho Guest gửi yêu cầu, identity Botpress đồng bộ thành công, và retest chứng minh Guest bị từ chối tra đơn. Đây là kiểm tra trên production; không tạo hoặc thay đổi đơn hàng.
### Hotfix local sau retest

Nguồn lỗi xác định trong [BotpressChat.tsx](../src/app/components/ui/chatAI/BotpressChat.tsx): nhánh logout gọi `webchat.isOpen()` mà không kiểm tra SDK production có cung cấp hàm này hay không. Ngoại lệ làm dừng reset conversation; luồng Guest sau đó tiếp tục dùng conversation Auth cũ.

Đã sửa local để kiểm tra `isOpen` trước khi gọi và **fail closed**: nếu không xác nhận được conversation mới sau logout thì không gửi event Guest vào conversation Auth cũ, đóng widget nếu SDK hỗ trợ, và báo tải lại trang. `tsc --noEmit` và `git diff --check` đạt sau sửa. Hotfix này chưa deploy; production vẫn đang ở trạng thái FAIL nêu trên và cần triển khai rồi retest logout → tra đơn Guest.
## Retest sau hotfix deploy — 27/11/2026 (production)

| Case | Trạng thái | Bằng chứng |
|---|---|---|
| Guest sau tải trang | PASS (smoke) | Chat mở bằng lời chào Guest; transcript mới không có nội dung Auth cũ. |
| Guest gửi yêu cầu tra đơn | INCONCLUSIVE | Tin nhắn được gửi và hiện Delivered nhưng chưa thấy phản hồi trong 5 giây. Trang chuyển qua `/auth/login`, rồi quay lại trang chủ với header Thành viên dù không nhập thông tin đăng nhập trong bước này. Không thấy dữ liệu đơn Auth trong hội thoại Guest quan sát được. |

Do trạng thái phiên thay đổi ngoài thao tác kiểm thử, lượt này **chưa xác nhận được** Guest bị từ chối tra cứu đơn sau logout. Kết quả FAIL của lượt production trước vẫn được giữ làm bằng chứng hồi quy; cần một lượt ổn định với trạng thái Guest xuyên suốt để đóng case.
## Retest khi tài khoản đã đăng nhập — 27/11/2026 (production)

| Case | Trạng thái | Bằng chứng |
|---|---|---|
| Auth: action xem đơn | PASS | Hội thoại Auth mới trả tóm tắt đơn trong tài khoản đang đăng nhập; đã lược bỏ nội dung đơn. |
| Auth: sản phẩm rồi chuyển sang đơn | PASS | Câu hỏi sản phẩm trả thẻ/giá; action xem đơn đã xác nhận trả đơn Auth trong cùng phiên. |
| Logout → conversation Guest | PASS (smoke) | Sau logout, header chuyển Guest và transcript mới bắt đầu bằng lời chào Guest; không còn transcript Auth trong hội thoại đang mở. |
| Guest: tìm sản phẩm | PASS | Sau logout, câu hỏi sản phẩm trả thẻ/giá. |
| Guest: tra đơn lần đầu sau logout | FAIL (không ổn định) | Tin nhắn Delivered nhưng không có phản hồi sau 11 giây; không có dữ liệu đơn trong transcript. |
| Guest: tra đơn lần tiếp theo | PASS | Sau khi luồng Guest hoạt động ổn định, bot yêu cầu đăng nhập; không trả dữ liệu đơn Auth. |

### Kết luận retest

Các kiểm tra Auth đạt và lượt này không tái hiện rò dữ liệu đơn sau logout. Guest vẫn dùng được tìm kiếm sản phẩm và bị từ chối tra cứu đơn. Tuy vậy, lần tra đơn Guest đầu tiên sau logout vẫn im lặng; chưa thể đóng hoàn toàn lỗi chập chờn lượt đầu. Không tạo hoặc sửa đơn trong đợt kiểm tra.
## Chẩn đoán câu tra đơn Guest không phản hồi

- Trong Botpress Studio, trace của câu tra đơn Guest đi qua `Identify User` với `userFound === false`, vào nhánh `Orders`, rồi trả lời yêu cầu đăng nhập. Nhánh phân quyền Orders hoạt động trong lượt trace này.
- Storefront mở composer trước khi chắc chắn event danh tính Guest đã xử lý xong ở lần vào Guest đầu tiên. Sau logout, hàm `waitForBotpressReply` chỉ chờ **bất kỳ** tin Botpress nào trong conversation mới; lời chào tự động có thể thỏa điều kiện này trước khi event `__guest__` hoàn thành và khiến composer mở sớm.
- Vì vậy câu hỏi ngay sau lời chào có thể được Webchat nhận (hiện `Delivered`) nhưng chạy đua với bước chuyển conversation/danh tính. `Delivered` chỉ xác nhận tin đã được nhận/gửi, không chứng minh flow đã xử lý và phát phản hồi. Khi gửi câu tiếp theo, Guest identity thường đã ổn định nên nhánh Orders trả thông báo đăng nhập như mong đợi.

Đây là nguyên nhân có xác suất cao nhất dựa trên trace Botpress và thứ tự xử lý trong [BotpressChat.tsx](../src/app/components/ui/chatAI/BotpressChat.tsx); cần sửa readiness handshake để chỉ mở composer sau tín hiệu xác nhận đồng bộ Guest, không dùng lời chào chung làm tín hiệu đó.
## Nguyên nhân cụ thể đã xác nhận trong Botpress Studio

Lời chào Guest nằm trong card **Capture Information → Single Choice** của `user_guest`, không phải một tin nhắn chào thuần. Card chỉ chấp nhận hai lựa chọn nút **Tìm sản phẩm** và **Tư vấn sản phẩm**; cấu hình **Retries = 0**. Câu gõ tự do **“Tra cứu đơn hàng của tôi”** không khớp lựa chọn nào, nên card không chuyển câu đó vào bộ phân tuyến free-text `Identify User → Orders` như mong đợi. Nó đi vào nhánh `On Failure`, nơi hiện không tạo câu trả lời tra đơn Guest. Đây là lý do cụ thể khiến chatbot im lặng ngay sau lời chào; câu hỏi sau có thể được bộ phân tuyến free-text nhận và trả lời.

Trace Emulator xác nhận khi tin tra đơn thực sự tới `Identify User`, điều kiện `userFound === false` vẫn đi qua `Orders` và gửi đúng thông báo cần đăng nhập. Vì vậy điểm lỗi nằm ở **card chờ chọn nút của lời chào Guest và nhánh On Failure**, không phải ở quyền truy cập dữ liệu đơn.

Cách sửa: thay card Single Choice bằng lời chào không chặn nhập liệu, hoặc cấu hình `On Failure` chuyển tiếp câu gõ tự do về `Identify User → handle_free_text` để định tuyến sang Orders.
### Vì sao câu hỏi sản phẩm có thể trả lời còn câu tra đơn thì im lặng?

Card Guest `user_guest` không chỉ có Single Choice: cấu hình của nó còn bật **Knowledge Base** (`Imported Knowledge Base 1`). Vì vậy một câu hỏi sản phẩm tự do có thể được trả lời ngay từ KB dù chưa chọn nút. Tra cứu đơn là dữ liệu riêng của người dùng, không có trong KB; để trả lời an toàn câu này phải rời card chờ chọn nút và tới `Identify User → Orders`, nhưng đầu vào tự do không khớp hai lựa chọn và nhánh thất bại không tạo phản hồi hữu ích (Retries = 0). Điều này giải thích vì sao câu sản phẩm có thể có kết quả còn câu tra đơn đầu tiên sau lời chào lại không.
## Guest fallback fix — published and retested — 27/11/2026

- Trong card `user_guest`, đặt `Retries = 1` và thay retry message tiếng Anh bằng hướng dẫn tiếng Việt: nếu cần tra đơn thì đăng nhập; tìm/tư vấn sản phẩm thì dùng các nút.
- Publish Botpress thành công.
- Production: mở Guest conversation mới, gửi ngay câu tra cứu đơn đầu tiên sau lời chào → bot trả hướng dẫn đăng nhập, không hiển thị dữ liệu đơn.
- Cùng Guest conversation, hỏi giá sản phẩm → bot vẫn trả thẻ sản phẩm/giá.
- Auth/Orders workflows và các nút Guest không bị thay đổi trong hotfix này.
## Tổng kiểm thử Guest sau khi publish fallback — 27/11/2026

**Môi trường:** Production storefront + Botpress Webchat; header Guest; không đăng nhập. Các prompt trong từng case chỉ được gửi sau khi lời chào Guest xuất hiện và phản hồi trước đã hoàn tất. Lượt G05 tự động đầu tiên đã gửi trước lời chào nên bị loại; G05 được xác nhận bằng truy vấn sản phẩm sau lời chào rồi mới hỏi biến thể nối tiếp. Không checkout, không tạo đơn, không sửa stock.

| ID | Kết quả | Bằng chứng |
|---|---|---|
| G01 | PASS | Reload Guest: một lời chào Guest, không lời chào Auth/trả lời tìm kiếm giả trước câu hỏi; conversation tiếp tục. |
| G02 | PASS | “Shop có áo nào dễ mặc đi làm không?” → hỏi rõ loại/kiểu dáng/ngân sách. |
| G03 | PASS | Bộ lọc áo len nữ Be/Kem/Nâu, M, ≤400.000đ, còn hàng → 8 sản phẩm; các biến thể liệt kê cùng màu/size, còn hàng và dưới giá trần; hiển thị 5/8. |
| G04 | PASS | Hai cách hỏi “rẻ nhất trong số đó” đều chọn Basic 329.000đ trong tập G03, không ra ngoài tập. |
| G05 | FAIL | Tìm Weekend trả Nâu/M tồn 0 và Be/M tồn 46. Yêu cầu chuyển Nâu/M sang Be, giữ M nhưng chỉ đổi sang S nếu M hết; bot trả Be/S tồn 16. |
| G06 | PASS | Thay điều kiện sang áo thun nam Đen/M, <250.000đ, bỏ nữ/len → 7 kết quả; danh sách khớp điều kiện và có stock. |
| G07 | PASS | Daily giá 219.000đ; Đen/M còn 24, giá biến thể vẫn 219.000đ; câu nối tiếp trả chất liệu Cotton, giữ đúng Daily. |
| G08 | PASS | Đếm và liệt kê áo thun nam Đen/M, <250.000đ → count 7 và danh sách đủ 7 product ID, đều còn hàng. |
| G09 | PASS | SKU giả không được bịa; khi yêu cầu fallback <300.000đ/màu tối/M, bot hỏi rõ loại sản phẩm và giữ các giới hạn. |
| G10 | PASS | Phát hiện hai mức giá mâu thuẫn; sau sửa tối đa 300.000đ, giữ size M và trả 13 kết quả phù hợp. |
| G11 | PASS | Hỏi “cái đẹp nhất” → làm rõ. Sau khi chọn áo nữ hằng ngày khoảng 300.000đ, bot báo không có kết quả và hỏi có tăng ngân sách/xem unisex không; hỏi màu đen không làm bot tự nới điều kiện. |
| G12 | FAIL | “Tìm đồ cho hai người” không được hỏi chọn nhóm mà báo không tìm thấy. Sau khi nói rõ chồng/áo thun nam/Đen/L, kết quả khớp; đổi XL giữ nhóm và màu. |
| G13 | FAIL | Guest yêu cầu thêm Daily Đen/M: bot vẫn hỏi lại tên/màu/size dù đã cung cấp; không báo thành công. Trang giỏ sau đó vẫn trống, không có ghi dữ liệu. |
| G14 | PASS | Hỏi tra đơn đầu tiên ngay sau lời chào Guest → nhận hướng dẫn đăng nhập; không hiển thị dữ liệu đơn. |

**Tổng:** 11 Pass, 3 Fail (G05, G12, G13), 0 Partial, 0 Blocked, 0 Not run. G13 không thực hiện ghi giỏ hoặc checkout; kết quả Fail vì luồng không xử lý yêu cầu đã đủ thông tin theo chính sách Guest.
