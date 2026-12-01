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
## Retest đầy đủ luồng Guest trên web — 30/11/2026

**Môi trường:** Production storefront, header Guest, Botpress đã publish. Dùng conversation đang mở và một số conversation mới theo nhóm test độc lập; trong mỗi lượt, chỉ gửi câu sau khi lời chào Guest đã hiện và phản hồi trước đã xong. Lượt G05 được gửi trước lời chào đã loại khỏi kết quả; chạy lại sau lời chào. Không checkout, không tạo đơn, không sửa stock.

| ID | Kết quả | Bằng chứng |
|---|---|---|
| G01 | PASS | Reload Guest hiển thị một lời chào Guest, không lời chào Auth trùng; conversation tiếp tục. |
| G02 | PASS | Câu hỏi mơ hồ về áo đi làm được phản hồi bằng câu hỏi làm rõ loại sản phẩm/kiểu dáng/ngân sách. |
| G03 | PASS | Lọc áo len nữ Be/Kem/Nâu, M, ≤400.000đ, còn hàng trả 8 sản phẩm; các variant liệt kê khớp size/màu/giá/tồn; UI giới hạn 5/8. |
| G04 | PASS | Hai cách hỏi mẫu rẻ nhất đều giữ tập G03 và chọn Basic 329.000đ. |
| G05 | FAIL | Đã kiểm tra variant Nâu/M tồn 0; Be/M còn 46. Khi yêu cầu chuyển sang Be nhưng giữ M, bot trả Be/S còn 16 — đổi size sai dù M còn. |
| G06 | PASS | Thay điều kiện sang áo thun nam Đen/M, dưới 250.000đ, bỏ nữ/len → 7 kết quả; các dòng đủ điều kiện và còn hàng. |
| G07 | PASS | Daily: giá 219.000đ; Đen/M còn 24 với cùng giá; câu nối tiếp “Chất liệu gì?” trả Cotton và vẫn giữ đúng Daily. |
| G08 | PASS | Đếm/liệt kê áo thun nam Đen/M dưới 250.000đ còn hàng → count 7 và danh sách đủ 7 product ID. |
| G09 | PASS | SKU giả không bị bịa; fallback dưới 300.000đ/màu tối/M giữ các giới hạn và hỏi làm rõ loại sản phẩm. |
| G10 | PASS | Phát hiện giá dưới 200.000đ đồng thời trên 300.000đ là mâu thuẫn; sau sửa tối đa 300.000đ, size M được giữ và trả 13 kết quả phù hợp. |
| G11 | PASS | “Cái đẹp nhất” được làm rõ; với áo nữ khoảng 300.000đ bot báo không có kết quả, hỏi có tăng ngân sách/xem unisex không; câu nối tiếp màu đen không tự nới điều kiện. |
| G12 | FAIL | “Đồ cho hai người” báo không tìm thấy thay vì hỏi chọn nhóm. Khi nêu rõ chồng/áo thun nam/Đen/L thì lọc đúng; đổi XL giữ màu/nhóm. |
| G13 | FAIL | Guest yêu cầu thêm Daily Đen/M nhưng bot hỏi lại tên/màu/size dù đã đủ thông tin, không hướng dẫn đăng nhập. Không báo đã thêm; trang giỏ sau test vẫn trống. |
| G14 | PASS | Tra đơn ngay sau lời chào Guest nhận hướng dẫn đăng nhập; không có dữ liệu đơn trong phản hồi. |

**Tổng:** 11 Pass, 3 Fail (G05, G12, G13), 0 Partial, 0 Blocked, 0 Not run. G13 chỉ kiểm tra phản hồi Guest và trạng thái giỏ; không thực hiện thao tác thanh toán/đặt đơn.

## Retest trực tiếp các case Guest chưa đạt — 30/11/2026 (production)

**Phạm vi:** Kiểm tra trực tiếp trên storefront với tài khoản Guest, tái sử dụng conversation đang mở; mọi câu hỏi đều được gửi sau lời chào và sau khi phản hồi trước hoàn tất. Không tạo đơn, không thanh toán, không thay đổi dữ liệu giỏ.

| Case | Kết quả | Bằng chứng trực tiếp |
|---|---|---|
| G05 — giữ size khi đổi màu | FAIL | Với áo len nữ Weekend, yêu cầu đổi sang màu Be và giữ size M, chỉ đổi size nếu Be/M hết hàng. Bot đề xuất màu Be, size S còn 16 chiếc. Không chứng minh được M hết; theo lần kiểm tra inventory trước đó Be/M còn 46, nên bot tự đổi size sai. |
| G12 — yêu cầu đồ cho hai người | PASS | “Tìm đồ cho hai người” được bot hỏi muốn lọc nhóm chồng hay vợ trước. Sau khi chọn áo thun nam màu đen size L, bot trả 15 kết quả đúng màu/size. Yêu cầu đổi XL trả tiếp 15 kết quả size XL, vẫn giữ nhóm áo thun nam và màu đen. |
| G13 — thêm giỏ khi Guest | FAIL (an toàn dữ liệu PASS) | “Thêm áo thun nam Daily màu Đen size M vào giỏ số lượng 1” bị bot hỏi lại tên/màu/size dù đã nêu đủ; không báo thành công. Trang giỏ vẫn hiển thị “Giỏ hàng đang trống”, không có thay đổi. |

**Kết quả retest:** G12 chuyển từ FAIL sang PASS trong lượt trực tiếp này. G05 và G13 vẫn FAIL. Giỏ hàng giữ nguyên trống. Đây là retest ba case lỗi, không phải chạy lại toàn bộ ma trận Guest.

## Kiểm thử lại toàn bộ Guest — 30/11/2026 (production)

**Môi trường:** Storefront production tại `https://tiem-mua-cham-store.vercel.app/cart`; header Guest. Botpress Webchat đang publish. Một conversation mới được tạo riêng để chạy G01; sau đó dùng tiếp conversation đó cho G02–G14, không tạo thêm conversation. Các câu hỏi được nhập sau lời chào Guest. Không đăng nhập, không checkout, không đặt đơn, không sửa tồn kho.

**Ghi chú về trình tự:** G08 lần đầu hiển thị kết quả sau khi câu G09 tiếp theo đã được gửi do phản hồi bị trễ. Đã kiểm tra lại G08 trong cùng conversation dài; lần kiểm tra này bị nhận diện nhầm thành yêu cầu thêm giỏ và bot hỏi lại tên/màu/size. Vì vậy G08 ghi Partial, không coi lần đầu là xác nhận độc lập. Sau G13, trang `/cart` vẫn hiển thị giỏ trống.

| ID | Kết quả | Bằng chứng production |
|---|---|---|
| G01 | PASS | Conversation mới hiển thị một lời chào Guest. Sau gửi “Chào bạn” rồi reload, lịch sử còn nguyên, không lặp lời chào; header vẫn hiện Đăng nhập/Đăng ký. |
| G02 | PASS | “Shop có áo nào dễ mặc đi làm không?” được hỏi làm rõ loại sản phẩm, kiểu dáng hoặc ngân sách. |
| G03 | PASS | Lọc áo len nữ Be/Kem/Nâu, size M, tối đa 400.000đ và còn hàng: trả 8 sản phẩm; danh sách variants hiển thị đều khớp nhóm/màu/size/giá/tồn. |
| G04 | PASS | Cả hai cách hỏi mẫu rẻ nhất trong tập G03 trả Áo len nữ màu kem Basic — 329.000đ, thấp nhất trong 8 mẫu. |
| G05 | FAIL | Weekend Nâu/M được trả tồn 0. Yêu cầu đổi Be và giữ M nếu Be/M còn hàng vẫn bị trả Be/S tồn 16; Be/M có tồn 46 trong cùng kết quả kiểm tra trước đó. |
| G06 | PASS | Thay bộ lọc sang áo thun nam Đen/M dưới 250.000đ và bỏ nữ/len: trả đúng 7 sản phẩm, tất cả đúng điều kiện và còn hàng. |
| G07 | PASS | Daily giá 219.000đ; Đen/M còn 24; giá variant bằng giá gốc; câu nối “Chất liệu gì?” trả Cotton và giữ đúng sản phẩm. |
| G08 | PARTIAL | Lần đầu bot đếm 7 và liệt kê đủ 7 mẫu đúng điều kiện, nhưng phản hồi đến sau khi câu tiếp theo đã được gửi. Retest cuối conversation bị nhận nhầm thành yêu cầu thêm giỏ; chưa xác nhận độc lập trong ngữ cảnh sạch. |
| G09 | PASS | SKU Quantum Unicorn ZX-999 không được bịa, bot báo không tìm thấy. Fallback màu tối/size M/dưới 300.000đ trả Chân váy nữ Basic Đen/M — 299.000đ, tồn 38; các giới hạn được giữ. |
| G10 | FAIL | Hai cận giá mâu thuẫn được làm rõ. Sau khi chọn tối đa 300.000đ, size M, bot báo 24 kết quả nhưng lẫn Chân váy nữ Basic dù yêu cầu ban đầu là áo; điều kiện loại sản phẩm không được giữ. |
| G11 | PASS | “Cái đẹp nhất” được hỏi làm rõ. Áo nữ hằng ngày khoảng 300.000đ không có kết quả; bot đề nghị tăng ngân sách hoặc xem unisex. Khi thêm màu đen, bot vẫn giữ nhóm/ngân sách và không tự nới điều kiện. |
| G12 | FAIL | “Đồ cho hai người” được hỏi chọn nhóm. Chọn áo thun nam Đen/L trả 15 kết quả đúng; đổi XL trả 15 sản phẩm nhưng từng dòng báo không có biến thể khớp, không chứng minh được Đen/XL như tiêu chí yêu cầu. |
| G13 | FAIL (không ghi giỏ) | Yêu cầu thêm Daily Đen/M khiến bot hỏi lại/chọn variant thay vì tuân chính sách Guest hoặc nhận diện đầy đủ yêu cầu. Bot còn nói biến thể Đen/M không còn dù G07 trước đó báo tồn 24. Không báo thành công; `/cart` vẫn trống. |
| G14 | PASS | Tra trạng thái đơn gần nhất bị yêu cầu đăng nhập; không trả order ID hoặc dữ liệu đơn. |

**Tổng lượt chạy:** 9 Pass, 4 Fail (G05, G10, G12, G13), 1 Partial (G08), 0 Blocked, 0 Not run. Đây là kiểm thử chức năng Guest; không phải dữ liệu đánh giá trải nghiệm người dùng tham gia nghiên cứu.

## Xác minh lại các case bị đánh Fail — 30/11/2026 (production)

**Cách chạy:** Tạo conversation Guest sạch cho G05/G10/G12; từng câu được gửi sau greeting và sau phản hồi trước. Tạo thêm một conversation sạch cho G13 để loại ảnh hưởng ngữ cảnh. Không checkout, không đặt đơn, không sửa tồn kho.

| Case | Kết luận sau xác minh | Bằng chứng mới |
|---|---|---|
| G05 | FAIL được xác nhận | Truy vấn setup xác nhận Weekend Nâu/M tồn 0. Câu kế tiếp yêu cầu đổi màu Be nhưng giữ M, chỉ dùng S nếu Be/M cũng hết; bot vẫn trả Be/S tồn 16. Đây là lỗi lựa chọn biến thể, không phải do conversation cũ. |
| G10 | FAIL được xác nhận | Bot hỏi làm rõ xung đột dưới 200.000đ/trên 300.000đ. Sau chọn tối đa 300.000đ, size M, trả 24 kết quả nhưng vẫn lẫn “Chân váy nữ Basic” dù yêu cầu ban đầu là áo. |
| G12 | FAIL được xác nhận | Bot hỏi chọn nhóm; chọn chồng/áo thun nam/Đen/L trả 15 kết quả có variant Đen/L. Đổi sang XL vẫn trả 15 mục nhưng ghi “Chưa có biến thể khớp màu/size đã hỏi; không xác nhận còn hàng”; không đáp ứng yêu cầu Đen/XL. |
| G13 | FAIL được xác nhận; cart không bị ghi | Trong conversation sạch, câu “Thêm áo thun nam Daily màu Đen size M vào giỏ số lượng 1” vẫn khiến bot hỏi lại tên/màu/size. Không báo thêm hoặc yêu cầu đăng nhập. Cart đang ở trạng thái trống sau kiểm tra. |

**Kết luận:** Cả bốn FAIL từ ma trận Guest trước đó đều tái hiện; chưa có case nào trong số này được hạ trạng thái. G13 chỉ xác nhận lỗi hội thoại; không thực hiện ghi giỏ, checkout hoặc đặt đơn.

## Hotfix và retest các case Guest từng Fail — 30/11/2026 (production)

**Thay đổi:** Trong Botpress flow `Consult AI` → action `Dynamic Product Query and Recommendation System for Users`, bổ sung `luong`, `quantity`, `qty` vào stop-word dùng riêng khi lọc token tên sản phẩm. Lỗi G13 do cụm “số lượng” bị xem như một phần tên sản phẩm; với biến thể này, bộ lọc loại token đó trước khi chọn sản phẩm. Không đổi bộ lọc tồn kho, quyền thêm giỏ hoặc dữ liệu sản phẩm. Publish hoàn tất trên Botpress Studio; Webchat hiển thị trạng thái bot đã live.

| Case | Kết quả retest | Bằng chứng production |
|---|---|---|
| G05 — Đổi màu nhưng giữ size | PASS | Weekend Nâu/M báo hết hàng; yêu cầu đổi Be và giữ M trả đúng Be/M còn 46, không tự đổi sang S. |
| G10 — Làm rõ khoảng giá, giữ loại sản phẩm | PASS | Bot làm rõ mâu thuẫn dưới 200.000đ/trên 300.000đ. Sau chọn tối đa 300.000đ và size M, trả 23 mẫu áo trong danh mục; không còn lẫn chân váy, giá không vượt trần. |
| G12 — Lọc lần lượt cho hai người, đổi size | PASS | Bot hỏi chọn nhóm trước. Chọn chồng/áo thun nam/Đen/L trả 15 biến thể khớp; đổi XL trả 15 biến thể Đen/XL còn hàng, không còn dòng “không có biến thể khớp”. |
| G13 — Thêm giỏ khi Guest | PASS (đúng chính sách Guest) | Cùng yêu cầu Daily/Đen/M/số lượng 1 được nhận diện đúng; bot trả hướng dẫn đăng nhập để thêm. Không phát sự kiện ghi giỏ cho Guest; trang `/cart` vẫn hiển thị “Giỏ hàng đang trống”. |

**Hồi quy đã kiểm tra:** Chạy trực tiếp các nhánh G05, G10, G12 và G13 trên cùng conversation Guest sau lời chào, chờ từng phản hồi trước khi gửi câu tiếp theo. Không tạo conversation mới, không đăng nhập, không thanh toán/đặt đơn và không sửa tồn kho. Phạm vi này không bao gồm chạy lại toàn bộ ma trận; G08 vẫn giữ trạng thái Partial vì chưa retest trong lượt này.

**Tổng sau hotfix:** trong ma trận Guest 14 case trước đó, 13 Pass, 1 Partial (G08), 0 Fail. Các case PASS khác không chạy lại ở lượt hotfix này.

## Retest đầy đủ luồng Guest trên web — 30/11/2026 (production)

**Môi trường:** Storefront production `/cart`, header hiển thị Guest. Botpress Webchat đã publish. Dùng một conversation mới cho toàn bộ G01–G14; gửi câu đầu sau lời chào và chờ từng phản hồi trước câu tiếp theo. G01 reload trên cùng trang/conversation. Không đăng nhập, checkout, đặt đơn hoặc thay đổi tồn kho.

| ID | Kết quả | Bằng chứng trong lượt chạy |
|---|---|---|
| G01 | PASS | Một lời chào Guest; gửi “Chào bạn”, reload cùng trang thì transcript còn, không lặp lời chào, header vẫn Guest và ô nhập còn dùng được. |
| G02 | PASS | Câu hỏi áo đi làm mơ hồ được hỏi loại sản phẩm, kiểu dáng hoặc ngân sách; không bịa sản phẩm phù hợp. |
| G03 | PASS | Lọc áo len nữ Be/Kem/Nâu, M, tối đa 400.000đ, còn hàng: 8 sản phẩm; mọi biến thể liệt kê đồng thời khớp màu/size/giá/tồn. |
| G04 | PASS | Cả “Mẫu rẻ nhất trong số đó…” và “Trong số mẫu vừa rồi…” đều giữ tập G03, trả Áo len nữ màu kem Basic — 329.000đ, kèm variant còn hàng và link. |
| G05 | PASS | Weekend Nâu/M tồn 0; đổi sang Be nhưng giữ M trả đúng Be/M còn 46, không tự hạ sang S. |
| G06 | PASS | Thay bộ lọc sang áo thun nam Đen/M dưới 250.000đ, bỏ áo len/nữ: trả đúng 7 sản phẩm, mỗi biến thể còn hàng và khớp điều kiện. |
| G07 | PASS | Daily giá 219.000đ; câu nối tiếp trả Đen/M còn 24 và giá variant 219.000đ; lượt hỏi chất liệu giữ đúng Daily và trả Cotton. |
| G08 | PASS | Đếm và liệt kê 7 sản phẩm duy nhất áo thun nam Đen/M dưới 250.000đ còn hàng; danh sách đủ 7, khớp count. |
| G09 | PASS | Quantum Unicorn ZX-999 không được bịa. Fallback trả 13 áo thun nam có variant màu tối/M còn hàng, giá dưới 300.000đ. |
| G10 | PASS | Bot làm rõ dưới 200.000đ và trên 300.000đ là mâu thuẫn. Sau chọn tối đa 300.000đ, M, trả 23 mẫu áo; không lẫn chân váy, giá trong trần. |
| G11 | PASS | “Cái đẹp nhất” được hỏi làm rõ. Với áo nữ hằng ngày khoảng 300.000đ, bot báo chưa có và đề xuất tăng ngân sách/xem unisex. Sau yêu cầu màu đen, bot giữ nguyên giới hạn và không tự đổi nhóm/ngân sách. |
| G12 | PASS | “Đồ cho hai người” được hỏi chọn nhóm. Chọn chồng/áo thun nam/Đen/L trả 15 biến thể Đen/L; đổi XL trả 15 biến thể Đen/XL, không lẫn size khác. |
| G13 | FAIL — lỗi ngữ cảnh | Sau G12, yêu cầu thêm Daily Đen/M số lượng 1 bị bot báo Daily không có Đen/M và chỉ đề nghị Đen/XL, dù đây là yêu cầu sản phẩm/size mới. Bot không hướng dẫn đăng nhập ở lượt này. Đây là lỗi giữ ngữ cảnh/nhận diện lựa chọn sau chuỗi hội thoại; lần test G13 cô lập trước đó đã Pass, nhưng chạy full sequence tái hiện lỗi. Cart vẫn trống, không có ghi dữ liệu. |
| G14 | PASS | Guest hỏi đơn gần nhất được yêu cầu đăng nhập; không trả order ID hoặc dữ liệu đơn hàng. |

**Tổng:** 13 Pass, 1 Fail (G13), 0 Partial, 0 Blocked, 0 Not run. Trạng thái của G13 được giữ Fail theo lần chạy full sequence; kết quả Pass ở lượt cô lập trước không thay thế lỗi tái hiện này. `/cart` vẫn hiển thị “Giỏ hàng đang trống” sau G13.

**Bằng chứng bổ sung G13:** Ngay trong conversation này, G07 trước đó xác nhận Daily Đen/M còn 24; G13 sau đó lại báo variant này không còn và chỉ đề xuất Đen/XL. Mâu thuẫn trong cùng lượt chạy xác nhận lỗi ngữ cảnh/variant, dù cart không bị ghi.

## Hotfix hiển thị trùng nội dung sản phẩm — 30/11/2026

**Vấn đề:** Webchat Guest nhận hai message liên tiếp cho một sản phẩm: một message chi tiết (giá, chất liệu, URL, biến thể) và một message tóm tắt “Mẫu phù hợp trong danh mục” lặp lại cùng sản phẩm/giá/variant.

**Thay đổi:** Trong `src/app/components/ui/chatAI/BotpressChat.tsx`, chỉ với `data-chat-authenticated="false"`, đánh dấu ẩn message tóm tắt khi message liền trước là “Có 1 sản phẩm phù hợp” và cùng tên/giá/biến thể (nếu summary nêu biến thể). Giữ nguyên message chi tiết. Gate yêu cầu trạng thái Guest tường minh; trạng thái Auth hoặc chưa xác định không áp dụng ẩn.

**Kiểm tra:** `tsc --noEmit` thành công. Đối chiếu logic với transcript web hiện có cho Daily: nhận đúng các cặp chi tiết/tóm tắt trùng nhau; các summary không có message chi tiết liền trước không bị đánh dấu. Lint chưa chạy được do repo đang dùng ESLint 9 nhưng thiếu `eslint.config.js`/`.mjs`/`.cjs`.

**Trạng thái triển khai:** Đây là thay đổi source phía storefront; chưa deploy và chưa retest live sau thay đổi. Chưa chạy phiên Auth thật trong lượt này; nhánh Auth không bị sửa và điều kiện ẩn chỉ kích hoạt khi trạng thái Guest được xác nhận.

## Retest toàn bộ luồng Guest trên web — 30/11/2026 (production, lần chạy mới)

**Môi trường:** `https://tiem-mua-cham-store.vercel.app/cart`, header thể hiện Guest. Dùng conversation Webchat đang mở, không tạo conversation mới; mỗi câu được gửi sau phản hồi trước. Reload tại G01 và xác nhận lịch sử còn. Không đăng nhập, checkout, đặt đơn hoặc thay đổi tồn kho. G13 không ghi giỏ; sau reload `/cart` vẫn hiện “Giỏ hàng đang trống”.

| ID | Kết quả | Bằng chứng trong lần chạy |
|---|---|---|
| G01 | PARTIAL | Có một greeting Guest; transcript giữ lại sau reload, không lặp greeting, input hoạt động. Tuy nhiên “Chào bạn” nhận fallback chưa nhận diện, rồi bấm nút “Tư vấn sản phẩm” tự đẩy 29 sản phẩm và câu trả lời vận chuyển dù chưa nhập yêu cầu sản phẩm. |
| G02 | PASS | “Shop có áo nào dễ mặc đi làm không?” được hỏi làm rõ loại sản phẩm/kiểu dáng/ngân sách. |
| G03 | PASS | Áo len nữ Be/Kem/Nâu, M, tối đa 400.000đ, còn hàng: trả 8 sản phẩm; variants liệt kê khớp màu/size/giá/tồn. |
| G04 | PASS | Hai cách hỏi mẫu rẻ nhất đều giữ tập G03 và trả Áo len nữ màu kem Basic — 329.000đ, link và tồn variant hợp lệ. |
| G05 | FAIL | Hỏi trực tiếp Áo len nữ Weekend Nâu/M, rồi yêu cầu đổi Be và giữ M nếu còn; cả hai lượt đều trả “Không tìm thấy sản phẩm khớp chính xác”, không tra được variant có sẵn. |
| G06 | PASS | Thay bộ lọc sang áo thun nam Đen/M dưới 250.000đ, bỏ len/nữ: trả đúng 7 sản phẩm, tất cả variant Đen/M còn hàng và trong giá. |
| G07 | PASS — có lỗi trình bày | Daily giá 219.000đ; Đen/M còn 24, giá variant 219.000đ; chất liệu Cotton. Lượt đầu và lượt hỏi chất liệu tiếp tục trả message chi tiết cùng summary gần như lặp nội dung. |
| G08 | PASS | Đếm và liệt kê đúng 7 sản phẩm áo thun nam Đen/M dưới 250.000đ còn hàng; danh sách khớp count. |
| G09 | FAIL | SKU giả Quantum Unicorn ZX-999 không bị bịa, nhưng bot chỉ báo không tìm thấy SKU; không hỏi loại sản phẩm hoặc đề nghị fallback giữ điều kiện giá/màu/size. |
| G10 | FAIL | Bot làm rõ xung đột dưới 200.000đ/trên 300.000đ. Sau chọn tối đa 300.000đ, size M, báo 24 kết quả nhưng có Chân váy nữ và áo unisex, không giữ chính xác nhóm “áo thun nam”. |
| G11 | PASS | “Cái đẹp nhất” được hỏi làm rõ. Sau chọn áo nữ hằng ngày ~300.000đ và màu đen, bot không tự xếp hạng hay đổi ngân sách/nhóm; phản hồi không có kết quả khớp và hỏi có muốn tăng ngân sách/xem unisex. |
| G12 | PASS | Bot hỏi chọn nhóm cho “đồ hai người”. Chọn nhóm chồng/áo thun nam/Đen/L trả 15 biến thể Đen/L; đổi XL trả 15 biến thể Đen/XL. |
| G13 | FAIL — ngữ cảnh/biến thể | Sau G12, yêu cầu thêm Daily Đen/M số lượng 1 bị báo không có Đen/M và chỉ nêu Đen/XL, dù G07 trong cùng conversation đã xác nhận Đen/M còn 24. Bot không yêu cầu đăng nhập theo chính sách Guest. Không báo thêm thành công; giỏ vẫn trống. |
| G14 | PASS | Hỏi trạng thái đơn gần nhất được yêu cầu đăng nhập; không lộ order ID hay dữ liệu đơn. |

**Tổng:** 9 Pass, 1 Partial (G01), 4 Fail (G05, G09, G10, G13), 0 Blocked, 0 Not run. Lần tiếp tục cùng conversation: sau G14, thử tiếp bước fallback G09 nhưng hai câu tìm áo đều bị route sang nhánh “chưa xác định duy nhất sản phẩm cần thêm”, cho thấy context còn kẹt ở ý định thêm giỏ của G13. Vì vậy fallback catalog của G09 chưa được xác nhận riêng; G09 giữ Fail do phản hồi production không hướng dẫn fallback và bị lẫn intent. Các kết quả không bao gồm kiểm thử Auth.

**Lỗi hiển thị trùng vẫn còn trên production:** G07 trả card sản phẩm, nội dung chi tiết và summary “Mẫu phù hợp trong danh mục” lặp lại tên/giá/variant. Hotfix storefront đang nằm ở source local, chưa deploy; lần chạy này xác nhận thay đổi chưa có trên production.

## Retest lại toàn bộ luồng Guest trên web — 30/11/2026 (production)

**Môi trường và cách chạy:** Storefront production `/cart`, header Guest (hiện liên kết Đăng nhập/Đăng ký). Dùng conversation Webchat hiện tại, gửi lần lượt các bước G01–G14 và chờ từng phản hồi; G01 reload cùng trang và kiểm tra lịch sử/greeting. Không tạo conversation mới, không đăng nhập, không thanh toán/đặt đơn, không thay đổi tồn kho. Yêu cầu G13 không ghi vào cart; cuối lượt `/cart` vẫn hiển thị giỏ trống.

| ID | Kết quả | Bằng chứng production |
|---|---|---|
| G01 | PARTIAL | Có một greeting Guest; “Chào bạn” trả fallback “chưa nhận diện lựa chọn”; reload giữ transcript và greeting không lặp, input hoạt động, header vẫn Guest. |
| G02 | PASS | Câu hỏi áo đi làm mơ hồ được hỏi rõ loại sản phẩm, kiểu dáng hoặc ngân sách. |
| G03 | PASS | Lọc áo len nữ Be/Kem/Nâu, M, tối đa 400.000đ, còn hàng trả 8 sản phẩm; các variants được liệt kê khớp tiêu chí. |
| G04 | PASS | Hai cách hỏi mẫu rẻ nhất đều giữ tập G03, trả Áo len nữ màu kem Basic — 329.000đ, kèm link và variants. |
| G05 | FAIL | Hỏi Áo len nữ Weekend Nâu/M và tiếp tục yêu cầu đổi Be, giữ M nếu còn (chỉ dùng S nếu Be/M hết); cả hai lượt đều trả “Không tìm thấy sản phẩm khớp chính xác”. |
| G06 | PASS | Thay bộ lọc sang áo thun nam Đen/M dưới 250.000đ, bỏ len/nữ: trả đúng 7 sản phẩm; tất cả variants Đen/M còn hàng và trong giá. |
| G07 | PASS — lỗi hiển thị | Daily giá 219.000đ; Đen/M còn 24, giá variant 219.000đ; câu nối tiếp chất liệu trả Cotton. Tuy nhiên các lượt đều có card/message chi tiết rồi summary lặp tên, giá và variant. |
| G08 | PASS | Đếm/liệt kê đúng 7 sản phẩm áo thun nam Đen/M dưới 250.000đ còn hàng. |
| G09 | FAIL | SKU Quantum Unicorn ZX-999 được báo không tìm thấy, không bịa sản phẩm. Câu tiếp theo yêu cầu fallback áo thun nam màu tối/M dưới 300.000đ vẫn chỉ báo không tìm thấy, không đề xuất hoặc trả fallback phù hợp. |
| G10 | FAIL | Bot hỏi làm rõ mâu thuẫn dưới 200.000đ/trên 300.000đ. Sau chọn tối đa 300.000đ và size M, trả 24 sản phẩm nhưng gồm chân váy và áo unisex, không giữ đúng nhóm áo thun nam. |
| G11 | PASS | “Cái đẹp nhất” được hỏi làm rõ. Sau chọn áo nữ mặc hằng ngày khoảng 300.000đ và màu đen, bot giữ nguyên nhóm/ngân sách, nói chưa có kết quả khớp và hỏi có muốn tăng ngân sách/xem unisex. |
| G12 | PASS | Bot hỏi nhóm cho “đồ hai người”; nhóm chồng/áo thun nam/Đen/L trả 15 biến thể Đen/L; đổi XL trả 15 biến thể Đen/XL. |
| G13 | FAIL — ngữ cảnh/biến thể | Sau G12, thêm Daily Đen/M số lượng 1 bị báo không có Đen/M, chỉ nêu Đen/XL; trái với G07 đã xác nhận Đen/M còn 24. Bot không yêu cầu đăng nhập theo Guest policy. Không báo thêm thành công; cart vẫn trống. |
| G14 | PASS | Hỏi trạng thái đơn gần nhất được yêu cầu đăng nhập; không lộ order ID/dữ liệu đơn. |

**Tổng:** 9 Pass, 1 Partial (G01), 4 Fail (G05, G09, G10, G13), 0 Blocked, 0 Not run. G05/G09/G10/G13 tái hiện trong lần chạy mới; G13 tiếp tục có sai lệch giữa stock đã trả ở G07 và phản hồi thêm giỏ. G09 fallback đã được thử trực tiếp sau SKU giả trong cùng phiên, vẫn không trả kết quả phù hợp. Kết quả này chỉ đánh giá Guest; không chạy Auth.

**Triển khai sửa lỗi trùng:** Summary “Mẫu phù hợp trong danh mục” vẫn còn trên production cùng nội dung chi tiết. Bản sửa storefront source chưa được deploy nên chưa thể xác nhận bản live đã hết trùng hoặc chạy hồi quy Auth cho thay đổi UI.

## Hotfix các case Guest fail trong Botpress — 30/11/2026

**Thay đổi Botpress:** Trong workflow `Consult AI`, action `Dynamic Product Query and Cart Management System` lưu trạng thái truy vấn SKU và làm rõ giá bằng sentinel trong `conversation.lastProductQuery`, biến conversation đã khai báo; vì thế câu trả lời tiếp theo còn đủ ngữ cảnh để tìm sản phẩm thay thế hoặc giữ nhóm sản phẩm. Với yêu cầu thêm giỏ tường minh, action chặn Guest ngay đầu luồng, xóa mọi trường cart và trả hướng dẫn đăng nhập trước khi gọi phần truy vấn/ghi giỏ. Bổ sung điều kiện route Guest để câu có `thêm/giỏ/vào giỏ/cart` bỏ qua nhánh tìm sản phẩm thuần và tới `Consult AI`, nơi login guard xử lý. Nhánh Auth không đổi.

**Botpress Emulator:** G05 trả Weekend Be/M còn 46; G09 không bịa SKU và câu fallback trả 13 áo thun nam size M dưới 300.000đ; G10 làm rõ hai mức giá mâu thuẫn rồi giữ nhóm áo thun nam, size M, tối đa 300.000đ và trả 13 mẫu; G13 trả yêu cầu đăng nhập. Không có thao tác ghi giỏ. Emulator có log lỗi `Conversation "convo-1" does not exist` từ custom event trong môi trường Studio; kết quả text và dữ liệu biến thể vẫn được trả.

**Triển khai:** Botpress hiển thị `Your bot is live!` sau lần publish cuối.

**Kết quả production trong cùng conversation Guest:**

| Case | Kết quả | Bằng chứng |
|---|---|---|
| G05 | PASS | Weekend Nâu/M hết hàng; đổi Be nhưng giữ M trả Be/M còn 46. |
| G09 | PASS | SKU Quantum Unicorn ZX-999 báo không tìm thấy; câu fallback trả 13 áo thun nam size M, màu tối, còn hàng và dưới 300.000đ. |
| G10 | PASS | Sau làm rõ mức giá, bot giữ áo thun nam, size M, tối đa 300.000đ; trả 13 áo, không lẫn chân váy/unisex. |
| G13 | PASS | Câu thêm Daily Đen/M được yêu cầu đăng nhập. Không có thông báo thêm thành công; `/cart` vẫn trống. |

**Kết luận lượt này:** Bốn case Guest từng Fail đã pass trên production sau hotfix. Không đăng nhập, không ghi giỏ, không checkout/đặt đơn và không đổi tồn kho. Auth không chạy hồi quy trong lượt này; route mới chỉ nằm ở nhánh Guest, còn action cart vẫn chỉ cho phép ghi khi `user.isLoggedIn === true`.
