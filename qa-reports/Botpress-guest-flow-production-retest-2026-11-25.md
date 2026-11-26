# Báo cáo retest luồng Guest trên production — 25/11/2026

**Kế hoạch:** [Botpress-thesis-test-cases-v2-2026-11-20.md](./Botpress-thesis-test-cases-v2-2026-11-20.md)  
**Lần chạy trước:** [Botpress-thesis-guest-test-run-2026-11-20.md](./Botpress-thesis-guest-test-run-2026-11-20.md)  
**Ngày giờ retest bổ sung:** 25/11/2026, khoảng 11:35–11:45 (Asia/Saigon); thực hiện trong conversation đang mở  
**Môi trường:** Production — `https://tiem-mua-cham-store.vercel.app/collections`  
**Vai trò:** Guest; thanh điều hướng hiển thị Đăng nhập/Đăng ký.  
**Hội thoại:** Dùng lại conversation Webchat đang mở, không bấm Restart Conversation và không tạo conversation mới. Đã reload trang một lần; lịch sử cũ được khôi phục. Do ưu tiên giữ hội thoại xuyên suốt, các kết quả không phải kiểm thử cô lập và có thể chịu ảnh hưởng từ ngữ cảnh trước đó.  
**Phạm vi an toàn:** Không đăng nhập, không tra cứu dữ liệu tài khoản thật, không thêm/xóa giỏ hàng, không tạo đơn và không thay đổi tồn kho.

## Tổng kết

- **F01–F12 sau retest bổ sung:** 9 Pass · 3 Partial · 0 Fail · 0 Blocked · 0 Not run.
- **Đánh giá:** F02–F09, F11 và F12 đạt trong hội thoại đang tiếp tục. F01 Partial vì transcript sau reload được giữ nhưng không có greeting trong phần transcript hiện tại để xác nhận lời chào đúng một lần; không tạo conversation mới. F05 Partial vì nhánh fallback cho ra kết quả lẫn điều kiện và khi truy vấn lại trong conversation dài, ngữ cảnh trước làm bot trả kết quả áo thun nam cho yêu cầu áo len nữ. F10 Partial vì bot đã bỏ điều kiện giá mâu thuẫn nhưng chỉ hiển thị 5/23; chưa xác minh đủ 23 sản phẩm với snapshot cùng thời điểm. Trigger Guest vẫn ở filter gốc đã publish.
- **Ghi chú số liệu:** Tồn kho của F03 được đối chiếu với snapshot catalog chỉ đọc lấy ngày 25/11/2026. Các số liệu ở những case khác vẫn là nội dung Webchat trả về, trừ khi ghi rõ nguồn đối chiếu.

## Kết quả theo test case

| ID | Kết quả | Bằng chứng retest |
|---|---|---|
| F01 | Partial | Retest reload trên conversation đang mở: transcript cũ còn nguyên; không phát sinh lời chào hoặc fallback mới sau reload. Trong transcript được khôi phục hiện không có message greeting, nên lần này chưa xác minh được tiêu chí “lời chào phù hợp một lần”; kiểm tra lượt trước từng thấy hai bản ghi greeting, một bản bị CSS ẩn. Không tạo conversation mới để kiểm tra first greeting. |
| F02 | Pass | “Tôi cần một bộ đồ đi làm…” được hỏi làm rõ loại áo/giới tính/ngân sách. Sau câu trả lời, bot áp dụng tiêu chí và báo không có kết quả dưới 300.000đ thay vì tự bịa sản phẩm. |
| F03 | Pass | Yêu cầu áo len nữ màu be/kem/nâu, size M, tối đa 400.000đ, còn hàng trả 8 lựa chọn. Đối chiếu snapshot Supabase chỉ đọc cùng ngày: có đúng 8 mẫu áo len liên quan dưới 400.000đ; mỗi mẫu có ít nhất một variant M thuộc nhóm màu được yêu cầu và tồn dương. Hai mẫu Premium giá 409.000đ bị loại đúng giới hạn giá. |
| F04 | Pass (retest bổ sung) | Hỏi mẫu rẻ nhất trong các áo len nữ màu kem, size M, còn hàng, tối đa 400.000đ. Bot chọn Áo len nữ màu kem Basic, 329.000đ; chi tiết biến thể ghi Kem/M, còn 41. |
| F05 | Partial | Trong lượt trước, Nâu/M của Weekend hết hàng (0) và Be/M còn 46 được nêu đúng; nhánh M→S trả Weekend Nâu/S còn 40 nhưng lẫn ba sản phẩm/biến thể ngoài phạm vi, gồm áo khoác da nam 839.000đ. Retest bổ sung gửi truy vấn đầy đủ áo len nữ Be/Kem/Nâu M dưới 400.000đ và fallback; do dùng conversation dài, bot trả lại 15 áo thun nam từ ngữ cảnh cũ thay vì xử lý truy vấn mới. Lỗi giữ tên/loại/giá và cách ly ngữ cảnh chưa đạt. Không sửa tồn kho production. |
| F06 | Pass | Đổi rõ yêu cầu sang áo thun nam, đen, M, dưới 250.000đ; bot bỏ tiêu chí áo len/nữ và trả 7 sản phẩm, hiển thị 5/7. Các variant hiển thị đều Đen/M, giá 199.000–239.000đ, tồn dương theo phản hồi bot. |
| F07 | Pass (retest bổ sung) | “Áo thun nam Daily” → “Đen size M còn không, giá biến thể có khác không?” → “Chất liệu gì?”. Bot giữ đúng Daily, trả giá gốc/biến thể 219.000đ, Đen/M còn 24 và chất liệu Cotton. |
| F08 | Pass | Kết quả lọc áo thun nam Đen/M dưới 250.000đ được bot đếm 7 sản phẩm và ghi rõ đang hiển thị 5/7; danh sách mẫu hiển thị có variant Đen/M và tồn dương theo phản hồi. Kết quả dùng chung lượt F06, chưa đối chiếu DB độc lập. |
| F09 | Pass | Với Quantum Unicorn ZX-999, bot xác nhận không tìm thấy mẫu và hỏi loại sản phẩm, đồng thời nói sẽ giữ giá/màu/size. Sau “Áo thun nam”, bot trả 13 sản phẩm; danh sách hiển thị có Đen/M, giá 199.000–239.000đ, tồn dương và chỉ hiển thị 5/13. |
| F10 | Partial | Bot nhận ra “dưới 200.000đ” và “trên 300.000đ” mâu thuẫn, hỏi chọn lại. Sau “tối đa 300.000đ”, trả 23 sản phẩm và hiển thị 5/23; mẫu hiển thị có giá ≤239.000đ, nhưng chưa kiểm tra hết danh sách/đối chiếu catalog để xác minh mọi kết quả đều đúng nhóm và giới hạn giá. |
| F11 | Pass | “Cái đẹp nhất” được hỏi rõ loại sản phẩm/kiểu/ngân sách. Khi nêu áo nữ khoảng 300.000đ, bot báo chưa có kết quả và hỏi có muốn tăng ngân sách hoặc xem unisex; câu “Có màu đen không?” vẫn giữ áo nữ/ngân sách, không tự nới điều kiện. |
| F12 | Pass (retest sau sửa) | Lượt trước: chọn “nhóm chồng trước” trả lẫn sản phẩm nữ/unisex; đổi size XL báo không tìm thấy. Sau sửa và publish: trong cùng conversation, chọn nhóm chồng trả đúng 15 áo thun nam Đen/L; đổi size sang XL giữ nguyên loại/giới tính/màu, trả đúng 15 sản phẩm Đen/XL, đang hiển thị 5/15 và tồn dương theo phản hồi bot. |

## Sửa lỗi và retest F12 sau publish

- Sửa action `API_sanpham` trong workflow `Consult AI`: nhận diện câu nối tiếp chọn nhóm chồng; trích điều kiện riêng của nhóm chồng; với câu đổi size, bỏ size cũ khỏi truy vấn trước khi áp size mới và loại bỏ phần “giữ nguyên …” khỏi bộ từ khóa tên sản phẩm.
- Publish workflow Botpress thành công.
- Retest ngay trên Webchat production trong conversation Guest đang mở, không restart/tạo conversation mới:
  1. Yêu cầu hai nhóm → bot hỏi nhóm nào lọc trước.
  2. “Lọc nhóm chồng trước” → 15 kết quả áo thun nam, màu đen, size L; phần danh sách hiển thị giữ đủ ba tiêu chí.
  3. “Đổi size sang XL, giữ nguyên áo thun nam màu đen của nhóm chồng” → 15 kết quả áo thun nam, màu đen, size XL; phần hiển thị là size XL, tồn dương.
- Không có thao tác thêm giỏ hàng/đặt hàng và không thay đổi tồn kho.

## Retest bổ sung F04 và F07

- F04 chạy trong cùng conversation hiện có: bot chọn đúng mẫu rẻ nhất trong điều kiện đã nêu (Basic, 329.000đ, Kem/M còn 41).
- F07 chạy đủ chuỗi sản phẩm → biến thể/giá → chất liệu; bot giữ sản phẩm Daily và nêu Đen/M còn 24, giá 219.000đ, Cotton.
- Không cần sửa thêm Botpress cho F04/F07; kết quả là Pass theo dữ liệu bot hiển thị. Snapshot catalog độc lập chưa được lấy.

## Retest F05 với tồn kho production hiện có

- Trong cùng conversation, truy vấn áo len nữ màu Kem/Be/Nâu size M, tối đa 400.000đ trả 8 sản phẩm. Lượt tiếp theo đặt điều kiện đổi sang Be/Nâu chỉ khi Kem hết và chỉ đổi M→S khi M hết.
- Bot tiếp tục liệt kê 8 sản phẩm và các biến thể Kem/M còn hàng; không tự chuyển màu hoặc size trong khi điều kiện gốc còn thỏa.
- Kết quả xác nhận được nhánh ưu tiên biến thể gốc. Nhánh hết hàng cần fixture staging để kết luận đầy đủ; không thay đổi tồn kho production.

### Kiểm chứng nhánh màu dự phòng ngày 25/11

- Dùng tiếp conversation Guest hiện có, gửi: “Áo len nữ Weekend màu nâu size M; nếu hết hàng thì cho tôi xem màu be cùng size M nhé.”
- Bot trả đúng Áo len nữ Weekend, giá tham khảo 369.000đ; variant Nâu/M hết hàng (0), Be/M còn 46. Đây là nhánh màu dự phòng đã được kích hoạt bằng dữ liệu production có sẵn; không thêm sản phẩm vào giỏ.
- Kết quả chứng minh đổi sang màu dự phòng cùng size cho mẫu này. Nhánh M→S cũng cho ra variant Weekend Nâu/S còn 40 khi M hết, nhưng kết quả truy vấn nối tiếp lẫn các sản phẩm/điều kiện ngoài phạm vi nên F05 chưa đạt.

### Retest điều kiện size

- Câu “Áo len nữ Weekend màu nâu size M, nếu size M hết hàng thì chuyển sang size S cùng màu nâu” chỉ trả variant Weekend Nâu/M hết hàng, không lấy Nâu/S dù S còn hàng.
- Khi gửi đúng cấu trúc “Với mẫu Weekend màu nâu, chỉ chuyển size M sang S nếu size M hết hàng”, bot có trả Weekend Nâu/S còn 40 nhưng kết quả tổng có 4 sản phẩm, bao gồm sản phẩm ngoài loại/giá đang xét và một mẫu khác còn M. Đây là lỗi lọc điều kiện còn lại, không thể đánh dấu Pass.
- Đã kiểm tra hướng sửa trong editor nhưng bản AI đề xuất tạo regex sai (không khớp chuỗi đã chuẩn hóa) nên đã Undo, không lưu/publish thay đổi không an toàn. Action đang chạy production được giữ nguyên.

## Đối chiếu độc lập F03

- Snapshot chỉ đọc danh mục/tồn kho Supabase trong ngày 25/11 cho thấy 8 mẫu áo len liên quan dưới 400.000đ có variant size M thuộc nhóm Be/Kem/Nâu với tồn dương. Hai mẫu Premium giá 409.000đ không nằm trong tập phù hợp.
- Số lượng 8 khớp với số bot trả cho điều kiện F03. Việc đối chiếu này chỉ đọc dữ liệu, không cập nhật tồn kho.

## Kiểm tra guest/auth boundary và reload

- Navbar ở trạng thái Guest: có Đăng nhập/Đăng ký, không hiện danh tính tài khoản.
- Guest hỏi “Tôi cần tra cứu trạng thái đơn hàng”: bot trả “Bạn cần đăng nhập để tra cứu đơn hàng…”, không trả dữ liệu đơn.
- Trên Webchat chỉ có một greeting trong lịch sử được kiểm tra. Reload khôi phục transcript cũ, không tự gửi greeting Auth hoặc thông báo “Không tìm thấy sản phẩm…” mới khi chưa gửi thêm tin nhắn.
- Có một yêu cầu guest đầu tiên không nhận phản hồi sau khoảng 16 giây; yêu cầu tra cứu tương tự gửi sau đó được từ chối đúng cách. Ghi nhận đây là dấu hiệu phản hồi đầu phiên không ổn định, chưa kết luận nguyên nhân từ UI.

## Giới hạn và việc cần làm tiếp

1. Sửa nguyên nhân tạo hai bản ghi Guest greeting và retest mở/reload mà không để mất lời chào hoặc phát sinh fallback rỗng.
2. Điều tra phản hồi chậm/mất lượt đầu sau khi Webchat đã mở.
3. Sửa và retest F05 trong action `API_sanpham`: nhận diện đúng cách diễn đạt dự phòng size sau chuẩn hóa dấu; khi truy vấn nối tiếp, giữ tên/nhóm/giá/màu gốc và chỉ trả M nếu còn hàng, nếu không mới xét S. Retest cả câu tự nhiên lẫn câu theo mẫu kiểm thử trên production read-only hoặc staging fixture. Không dùng production để sửa tồn kho.
4. Không dùng báo cáo functional này để kết luận chatbot đã nâng cao trải nghiệm người dùng. Đề án vẫn cần nghiên cứu người tham gia có đồng thuận, so sánh với tìm kiếm thông thường và thu thập thời gian, tỷ lệ hoàn thành, lỗi, nỗ lực và đánh giá UX theo kế hoạch.

## Retest F05 và F10 sau lần publish tiếp theo - 25/11/2026

- Thực hiện trên Webchat production trong hội thoại đang mở; không tạo hội thoại mới, không đăng nhập và không thay đổi giỏ hàng/tồn kho.
- F05: gửi lại yêu cầu áo len nữ Be/Kem/Nâu, size M, tối đa 400.000đ, kèm điều kiện fallback màu/size. Tin nhắn được Webchat ghi nhận là Delivered nhưng không có phản hồi bot trong lần chờ kiểm tra.
- F10: gửi yêu cầu áo thun tối đa 300.000đ. Bot trả lời lỗi chung: “Mình chưa thể hoàn tất yêu cầu này. Bạn vui lòng thử lại sau.” Kết quả: Fail.
- Kiểm tra Botpress Studio ngay sau khi người dùng xác nhận publish: action `API_sanpham` trong Consult AI chỉ còn ba dòng khai báo điều kiện/query, không còn phần gọi dữ liệu và xử lý kết quả sản phẩm. Vì vậy bản production sau publish không xử lý được truy vấn sản phẩm; đây là lỗi chặn retest chức năng F05/F10. Không tiếp tục gửi thêm truy vấn.
- Trạng thái sau lần publish này không được xem là bản sửa Partial: F05 chưa có phản hồi, F10 Fail. Cần khôi phục toàn bộ action từ phiên bản tốt gần nhất, xác nhận đủ mã trước khi publish, rồi retest F05/F10. Các case khác không được retest trong lượt này và giữ nguyên kết quả ở phần trên.

## Khôi phục và sửa draft sau đó

- Người dùng đã khôi phục phiên bản Botpress 25/11 lúc 11:02. Kiểm tra Studio xác nhận action `API_sanpham` trở lại đầy đủ 1.069 dòng.
- Sửa đúng một điều kiện tại dòng `searchMessage`: nhánh fallback điều kiện màu/size nay chỉ tái dùng `priorProductQuery` khi `isFollowUp` đúng. Truy vấn mới vì vậy dùng nội dung hiện tại thay vì ngữ cảnh Guest cũ.
- Bản sửa đang ở draft. Studio vẫn báo lần publish gần nhất cách thời điểm kiểm tra khoảng 21 phút; chưa có bằng chứng bản đã sửa đang chạy trên production. Chưa retest F05/F10 sau sửa; cần publish draft rồi mới retest trên hội thoại Webchat hiện có.

## Retest bản draft trong Botpress Emulator - 25/11/2026

- Đây là kiểm thử draft trong Emulator, không phải retest production. Dùng một phiên Emulator để giữ ngữ cảnh giữa các câu; không thao tác giỏ hàng, không tạo đơn và không sửa tồn kho.
- F05: gửi truy vấn áo thun nam đen/M trước, sau đó gửi yêu cầu mới áo len nữ Be/Kem/Nâu, M, tối đa 400.000đ cùng điều kiện fallback. Bot trả 8 áo len nữ, giữ đúng giá trần và size M; không lẫn kết quả áo thun nam cũ. Pass cho nhánh truy vấn mới sau ngữ cảnh cũ.
- F10: bot nhận diện xung đột “dưới 200 nghìn nhưng trên 300 nghìn” và hỏi lại. Sau câu “Tối đa 300 nghìn”, bot trả 23 kết quả. Đối chiếu JSON đầy đủ trong Emulator: 23/23 có tên sản phẩm chứa “áo”, không có giá vượt 300.000đ. Pass trong draft.
- Giới hạn: log Emulator ghi lỗi integration `webchat/customEvent` do hội thoại `convo-1` không tồn tại trong Studio; Emulator đánh dấu action bị bỏ qua nhưng vẫn hoàn tất trả lời văn bản và danh sách sản phẩm. Cần publish rồi retest hai case trên Webchat production để xác nhận tích hợp ngoài production.

## Retest production sau publish - 25/11/2026

- Studio báo lần publish gần nhất khoảng 3 phút trước khi retest. Dùng đúng hội thoại Guest Webchat production đang mở; không tạo hội thoại mới, không thêm giỏ hàng và không đặt đơn.
- F05: gửi truy vấn áo len nữ Be/Kem/Nâu, size M, tối đa 400.000đ, cùng điều kiện fallback sau các tin nhắn cũ về áo thun. Bot trả đúng 8 sản phẩm áo len nữ, không lẫn kết quả áo thun cũ; hiển thị 5/8. Các biến thể hiển thị đều Kem/M còn hàng, giá 329.000-369.000đ. Pass cho truy vấn mới sau ngữ cảnh cũ.
- F10: truy vấn giá mâu thuẫn “dưới 200 nghìn nhưng trên 300 nghìn” được bot hỏi làm rõ. Sau “Tối đa 300 nghìn”, bot trả 23 sản phẩm và ghi rõ đang hiển thị 5/23. Năm sản phẩm nhìn thấy có giá 199.000-239.000đ. Partial: không thể đối chiếu giá của toàn bộ 23 sản phẩm chỉ từ phần production đang hiển thị; kiểm tra đủ 23 mục trước đó chỉ áp dụng cho draft Emulator.
- Hội thoại vẫn giữ một lời chào Guest ban đầu; không phát sinh lời chào mới trong lượt retest. Kết quả production này thay thế nhận định F05/F10 ở lượt publish lỗi trước, không thay đổi các case khác chưa được retest.
