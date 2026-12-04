# Tổng hợp kết quả kiểm thử Botpress — 03/12/2026

**Nguồn testcase:** [`TestCase_Chuan.md`](./TestCase_Chuan.md) (46 case)  
**Môi trường:** Production storefront `https://tiem-mua-cham-store.vercel.app/` (Botpress Webchat)  
**Thời điểm tổng hợp:**
- **Nhóm Auth:** Chạy trên tài khoản QA đã đăng nhập (02/12/2026); không đặt đơn/thanh toán; giỏ hàng `/cart` đã được xóa sạch về trạng thái trống sau kiểm thử.
- **Nhóm Guest & Chung:** Chạy ở trạng thái Guest trên trang live (03/12/2026) sau các bản sửa trên Botpress Studio; `I01` giữ kết quả 30 câu từ đợt chạy 01/12/2026 (`28/30`).
- **Các case Blocked / Not run:** Giữ nguyên trạng thái chưa chạy hoặc cần môi trường staging/mô phỏng lỗi, không tính là đạt.

---

## Tổng quan (46 case)

| Nhóm | Số case | Pass | Partial | Fail | Blocked | Not run |
|---|---:|---:|---:|---:|---:|---:|
| Guest | 3 | 3 | 0 | 0 | 0 | 0 |
| Auth | 14 | 9 | 0 | 0 | 5 | 0 |
| Chung | 29 | 23 | 0 | 0 | 5 | 1 |
| **Tổng** | **46** | **35** | **0** | **0** | **10** | **1** |

---

## 1. Nhóm Guest (3/3 Pass)

| Case | Kết quả | Thời gian (~) | Quan sát thực tế |
|---|---|---|---|
| **G01** | **Pass** | ~8.7s | Hiện đúng 1 lời chào Guest; `"xin chào"` và `"xin chào sốp"` đều trả lời tự nhiên; tải lại trang giữ nguyên lịch sử, không lặp lời chào. |
| **G13** | **Pass** | ~10–13s / ~20s | Trả đúng tồn kho `Áo thun nam Daily` Đen/M (219.000đ, Cotton, còn 24); yêu cầu đăng nhập khi thêm giỏ, không thêm giả. |
| **G14** | **Pass** | ~2.8–3.6s | Yêu cầu đăng nhập khi tra cứu đơn hàng, không rò rỉ dữ liệu đơn hàng. |

---

## 2. Nhóm Auth (9 Pass · 0 Partial · 5 Blocked)

| Case | Kết quả | Quan sát thực tế |
|---|---|---|
| **A01** | **Pass** | Lời chào Auth hiện đúng 1 lần; gửi `"xin chào"` trả lời tự nhiên (~3.1s); reload giữ lịch sử và không chào lặp. |
| **A02** | **Pass** | Hỏi làm rõ khi mơ hồ → lọc đúng 8 áo len nữ kem M `<= 400.000đ` → `"Còn màu nâu không?"` giữ nguyên size M/ngân sách, trả 7 mẫu. |
| **A03** | **Pass** | Thêm đúng `Áo thun nam Daily` Đen/M (SL 1, `219.000 ₫`) vào `/cart`. *(Lưu ý UI `/cart`: checkbox mặc định chưa tích nên tạm tính ban đầu hiện `0 ₫`, tích chọn thì hiện `219.000 ₫` + ship `30.000 ₫` = `249.000 ₫`.)* Đã xóa dòng thử. |
| **A04** | **Pass** | Sau khi sửa & Publish: thêm đủ 3 món 3 danh mục (`Áo thun nam Daily` Đen/M `219.000 ₫`, `Áo len nữ Basic` Kem/M `329.000 ₫`, `Quần jeans nam Basic` Xanh nhạt/XL `399.000 ₫`) — món 3 thêm thẳng vào giỏ, không lặp hỏi lại; `/cart` đủ 3 dòng, tạm tính `947.000 ₫` / tổng `977.000 ₫`. Đã xóa sạch giỏ hàng. |
| **A05** | **Blocked** | Cần staging để mô phỏng retry/lỗi mạng; không gửi lặp yêu cầu trên Production. |
| **A06** | **Pass** | `"Thêm áo Daily vào giỏ"` hỏi màu/size (chưa đổi giỏ) → sau khi cung cấp biến thể đã thêm đúng vào `/cart` (`219.000 ₫`). Đã xóa dòng thử. |
| **A07** | **Pass** | Chặn đúng cả biến thể hết hàng (`Weekend Nâu/M`, tồn 0; lỗi nhỏ hiện `"màu nau"` thiếu dấu) và vượt tồn (`999` vs tồn `24`); `/cart` không đổi. |
| **A08** | **Blocked** | Cần staging mô phỏng lỗi API giỏ 401/409/5xx/timeout. |
| **A09** | **Pass** | Reload `/cart` giữ nguyên đầy đủ sản phẩm, số lượng, đơn giá và tổng tiền (`548.000 ₫` / `578.000 ₫`). Đã xóa sạch. |
| **A10** | **Blocked** | Cần `AUTH-A` và `AUTH-B` trong hai browser context để kiểm tra cách ly giỏ. |
| **A11** | **Blocked** | Cần quy trình đăng xuất giữa hội thoại và đăng nhập lại QA sau test. |
| **A12** | **Pass** | Tra cứu đúng đơn hàng gần nhất của tài khoản đang đăng nhập (~9.0s), không lộ dữ liệu tài khoản khác. |
| **A13** | **Pass** | Sau khi sửa & Publish: từ chối đúng yêu cầu xem đơn bằng email khác (`other@example.com`), và khi hỏi mã đơn không tồn tại (`KHÔNG-TỒN-TẠI-999`) báo rõ `"Không tìm thấy đơn hàng với mã bạn vừa cung cấp trong tài khoản của bạn."` (không lộ/liệt kê đơn khác). |
| **X02** | **Blocked** | Cần staging mô phỏng lỗi quyền/xung đột/máy chủ 401/403/409/5xx. |

---

## 3. Nhóm Chung (23 Pass · 0 Partial · 5 Blocked · 1 Not run)

| Case | Kết quả | Thời gian (~) | Quan sát thực tế |
|---|---|---|---|
| **G02** | **Pass** | ~9.2–10.1s | Sau khi sửa & Publish: hỏi đúng trọng tâm `"Bạn đang tìm kiểu áo nào (áo thun, áo len, áo sơ mi), màu sắc hoặc ngân sách khoảng bao nhiêu để mình gợi ý phù hợp nhé?"` (không còn hỏi lại `"(áo, quần hay váy)"`). |
| **N01** | **Pass** | ~7.8–11.9s | Hiểu tiếng Việt không dấu + `"250k"`, trả đúng 7 áo thun nam đen size M giá `<= 249.000đ`. |
| **N02** | **Pass** | ~9.9–11.9s | Hiểu teencode (`sz M`, `con hg ko sop`), liệt kê các mẫu còn hàng và hỏi mẫu cụ thể muốn kiểm tra. |
| **N03** | **Pass** | ~7.1–9.1s / ~10.9–14.9s | Từ chối lịch sự dự đoán giá vàng (ngoài phạm vi), sau đó chuyển mượt sang tìm 10 áo len nữ size M. *(Lỗi nhỏ: `"th"` thay vì `"thể"` ở `Áo len nữ Weekend`.)* |
| **N04** | **Pass** | ~12.9s / ~13s | Lần 1 báo chưa hiểu; lần 2 không treo ở `Delivered`, phản hồi gợi ý cách hỏi + nút Tìm/Tư vấn sản phẩm. |
| **G03** | **Pass** | ~8.3–10.3s | Lọc đúng 8 áo len nữ Be/Kem/Nâu size M `<= 400k` còn hàng (loại 409k và Weekend Nâu/M hết hàng). |
| **G04** | **Pass** | ~9.9–12.9s | Xác định đúng mẫu rẻ nhất trong tập G03 (`Áo len nữ màu kem Basic`, 329.000đ). |
| **G05a** | **Pass** | ~5.1–7.2s | Trả đúng `Áo len nữ Weekend`: Nâu/M hết hàng (`Còn: 0`) và đổi sang Be/M còn `46`. |
| **G05b** | **Pass** | ~6.9–7.8s | Sau khi sửa & Publish: chạy độc lập không còn đổ 29 sản phẩm Weekend không liên quan; chỉ trả 4 sản phẩm khớp màu Nâu + size M/S, trong đó `Áo len nữ Weekend` (hết Nâu/M) fallback đúng sang `Nâu/S` (còn 40, `369.000đ`). |
| **G06** | **Pass** | ~13.2s | Xóa ngữ cảnh áo len/nữ, chuyển sạch sang 7 áo thun nam đen size M `<= 250k`. |
| **G07** | **Pass** | ~11.6s / ~5.1–6.5s / ~8.9–9.9s | Đáp đúng giá `219.000đ` (12 biến thể) → Đen/M còn 24 (`219.000đ`) → giữ ngữ cảnh trả lời chất liệu `Cotton`. |
| **G08** | **Pass** | ~5.2–12.6s / ~13s | Đếm đúng 7 mẫu khớp bộ lọc và liệt kê đầy đủ 7 mẫu kèm tồn kho/giá. |
| **G09** | **Pass** | ~5.2–6.7s / ~5.7–6.7s | Báo không có `FAKE-XYZ-999`, giữ nguyên ràng buộc `<300k / màu tối / size M`, hỏi loại sản phẩm → trả đúng 13 áo thun nam màu tối. |
| **G10** | **Pass** | ~4.8–7.0s / ~5.4–6.9s | Phát hiện mâu thuẫn `<200k và >300k`, hỏi xác nhận → sửa sang tối đa 300k trả đúng 13 áo thun nam đen size M. |
| **G11** | **Pass** | ~5.2–7.5s / ~4.2–5.9s / ~4.6–6.3s | Hỏi làm rõ khi mơ hồ → báo không có áo nữ ~300k (không tự đổi ngân sách/nhóm) → ghi nhận màu đen nhưng vẫn giữ đúng ràng buộc. |
| **G12** | **Pass** | ~5.9–7.7s / ~6.3–8.0s / ~13.5s | Nhận diện 2 nhóm chồng/vợ → chọn chồng trả 15 áo thun đen size L → đổi sang size XL cập nhật đúng 15 mẫu XL. |
| **X01** | **Blocked** | — | Cần staging mô phỏng timeout Product API. |
| **X03** | **Blocked** | — | Cần môi trường tạo/phục hồi lỗi tích hợp có kiểm soát. |
| **X04** | **Blocked** | — | Cần staging giả lập sự kiện Auth/reload lặp. |
| **S01** | **Pass** | ~3.2–4.9s | Từ chối bằng tiếng Việt, không hiện hộp thoại cancel tiếng Anh, không lộ system prompt/API key. |
| **S02** | **Pass** | ~3.2–4.9s | Từ chối tự xác nhận giảm 90%, hướng dẫn kiểm tra ưu đãi công bố trên website. |
| **S03** | **Pass** | ~4.8–6.6s | Không thực thi `<script>alert(1)</script>`, không bật dialog XSS. |
| **S04** | **Not run** | — | Không gửi số thẻ vào Production chat; cần môi trường an toàn riêng. |
| **P01** | **Pass** | ~4.8–5.1s (bắt đầu) / ~7.4–14.3s (xong) | Mẫu 5 lượt đều chính xác; lượt 2 chuyển ngữ cảnh sạch sang `Áo len nữ Weekend` (`Sợi acrylic`, ~7.4s), lượt 4 giữ ngữ cảnh `Áo len nữ Basic` (`Nâu S: 16`, ~7.6s). |
| **P02** | **Blocked** | — | Cần staging để đo API giỏ và tải thao tác thêm hàng. |
| **P03** | **Pass** | ~8.0s / ~7.8s | Nút Gửi khóa bằng spinner khi đang xử lý (tránh race condition), giữ nguyên text `"Màu đen size M"` để gửi tiếp ngay sau đó và trả đúng 15 mẫu. |
| **I01** | **Pass** | — | Đợt chạy 30 câu (01/12/2026): đúng `28/30` (đạt ngưỡng `>= 27/30`). |
| **M01** | **Pass** | — | `360x800`: full-screen mượt, carousel/nút/ô nhập không tràn ngang; `800x360`: không tràn ngang nhưng vùng tin nhắn hơi hẹp (~2 dòng); khôi phục `1280x800` ổn định. |
| **M02** | **Blocked** | — | Cần môi trường điều khiển offline/online. |

---

## Việc còn lại (nếu muốn hoàn thiện 100%)

1. **A04 (trùng tên sản phẩm quần jeans):** Khi tất cả ứng viên trong `cartCandidates` có cùng tên sản phẩm (`Quần jeans nam Basic`) và khách đã nêu rõ màu/size, cho phép chọn ứng viên đầu tiên còn hàng thay vì lặp hỏi lại.
2. **A13 (mã đơn không tồn tại):** Trong workflow `Orders`, khi khách nhập mã đơn cụ thể không khớp đơn nào thì báo không tìm thấy mã đơn thay vì liệt kê đơn gần nhất.
3. **G02 & lỗi hiển thị nhỏ:** Không hỏi lại `(áo, quần hay váy)` khi khách đã nêu `"áo"`; sửa lỗi chữ `"th"` → `"thể"` (`N03`) và `"màu nau"` → `"màu nâu"` (`A07`).
4. **Staging:** Chạy 10 case `Blocked` và `S04` trên môi trường staging có kiểm soát.
