# Tổng hợp kết quả kiểm thử chatbot Guest, Common và Auth — 2026-12-15

## Phạm vi

- Kiểm thử trực tiếp trên storefront production `https://tiem-mua-cham-store.vercel.app/`, không dùng Emulator.
- Tổng hợp hai đợt: 32 case Guest/Common và 14 case Auth.
- Không checkout/tạo đơn. Giỏ QA được khôi phục về 3 dòng ban đầu sau các kiểm tra thêm giỏ.
- X01/X03 được để `Pass (waived)` theo quy ước owner nhưng chưa chạy; không tính là bằng chứng kỹ thuật.

## Tổng kết 46 lượt/case

| Trạng thái | Guest/Common (32) | Auth (14) | Tổng |
|---|---:|---:|---:|
| Pass đã xác minh | 25 | 6 | **31** |
| Pass waived | 2 | 0 | **2** |
| Fail | 2 | 0 | **2** |
| Partial | 2 | 2 | **4** |
| Blocked | 0 | 6 | **6** |
| Not run | 1 | 0 | **1** |
| **Tổng** | **32** | **14** | **46** |

**Kết luận:** 31 case đã Pass có bằng chứng; thêm 2 case waived theo yêu cầu nhưng chưa kiểm thử. Còn 2 Fail, 4 Partial, 6 Blocked và 1 Not run — chưa thể kết luận toàn bộ suite đạt.

## Case cần chú ý

### Fail

- **P01:** 30 lượt đo phản hồi chất liệu; 28/30 dưới 5 giây (93,3%), median 4,1185 giây, p95 5,077 giây; chưa đạt ngưỡng 95% dưới 5 giây.
- **P02:** một lượt thêm Daily đen/M đã chọn nhầm mẫu gần giống `Áo thun nam cổ tròn Daily`; cần siết chọn đúng product/variant.

### Partial

- **G02:** câu tư vấn không nêu giới tính nhưng bot mặc định đề xuất áo nam.
- **N02:** hiểu câu viết tắt và tìm đúng nhóm sản phẩm, nhưng chỉ hiện carousel, thiếu câu chữ xác nhận tồn kho.
- **A02:** tư vấn có trả carousel và giữ tiêu chí qua follow-up, nhưng còn hỏi dịp mặc; yêu cầu hiện tại là AI chủ động chọn sản phẩm phù hợp, không bắt buộc hỏi dịp.
- **A09:** sau reload, UI giữ đúng giỏ; bot không liệt kê giỏ trong chat và tiền điều kiện sau A04 chưa đáp ứng.

### Blocked / Not run

- **A04:** cần giỏ QA trống; không xóa 3 dòng dữ liệu có sẵn trên tài khoản production.
- **A05, A08, X02:** cần staging để mô phỏng retry/API lỗi (401/403/409/5xx/timeout).
- **A10, A13:** cần tài khoản AUTH-B hoặc hai browser context/tài khoản fixture để xác minh cách ly và chống mạo danh.
- **I01:** chưa chạy vì yêu cầu 30 câu trên 30 conversation độc lập; ưu tiên của người dùng là giữ ngữ cảnh và tránh tạo conversation dư thừa.

### Waived

- **X01, X03:** Pass waived theo quy ước owner; chưa mô phỏng timeout/khôi phục nên không phải kết quả đã xác minh.

## Auth đã xác minh

- **A01:** login/reload giữ Auth, không lẫn lời chào Guest.
- **A03, A06:** thêm đúng biến thể Daily đen/M; khi thiếu biến thể bot hỏi làm rõ. Dòng test đã được xóa.
- **A07:** từ chối thêm 25 khi tồn 24; cart không tăng.
- **A11:** sau logout, tra cứu đơn yêu cầu đăng nhập; thêm sản phẩm không báo thành công giả. Login lại nhận diện Auth.
- **A12:** tra đúng đơn của tài khoản; sau khi đổi sang tìm áo len nữ size M, bot quay lại đúng đơn khi được hỏi.

Sau kiểm thử Auth, tài khoản đã login lại và giỏ xác nhận còn đúng 3 dòng ban đầu. Widget có trạng thái “đang kết nối” ngắn sau logout/login, sau đó composer hoạt động.

## Báo cáo chi tiết

- Guest/Common 32 case: [TestRun_32_Case_Web_Retest_2026-12-15.md](./TestRun_32_Case_Web_Retest_2026-12-15.md)
- Auth 14 case: [TestRun_Auth_Retest_2026-12-15.md](./TestRun_Auth_Retest_2026-12-15.md)
