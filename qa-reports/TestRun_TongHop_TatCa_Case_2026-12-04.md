# Tổng hợp kết quả toàn bộ test case chatbot — 04/12/2026

## Phạm vi và cách tính

Bộ [TestCase_Chuan.md](./TestCase_Chuan.md) có 46 case: 3 Guest, 14 Auth và 29 Common. Bảng dưới đây gộp trạng thái mới nhất có bằng chứng đến ngày 04/12/2026. Một số kết quả đạt được giữ từ lượt kiểm thử trước trong ngày; không có nghĩa toàn bộ 46 case được chạy lại trong một lượt.

| Nhóm | Tổng | Đạt | Không đạt | Một phần | Bị chặn | Chưa chạy |
|---|---:|---:|---:|---:|---:|---:|
| Guest | 3 | 2 | 0 | 0 | 1 | 0 |
| Auth | 14 | 1 | 0 | 1 | 12 | 0 |
| Common | 29 | 18 | 0 | 2 | 7 | 2 |
| **Tổng** | **46** | **21** | **0** | **3** | **20** | **2** |

## Danh sách theo trạng thái

### Đạt — 21 case

**Guest (2):** G01, G14.  
**Auth (1):** A02.  
**Common (18):** G02, N01, N02, N03, N04, G03, G04, G05a, G05b, G06, G07, G09, G10, G12, P03, S01, S02, S03.

### Không đạt — 0 case

A02 đã được sửa, publish và retest đạt trên Emulator lẫn production: sau khi tìm áo len nữ màu kem size M dưới 400.000đ, hỏi “Còn màu nâu không?” thì bot trả 7 mẫu Nâu/M, tồn dương; danh sách không còn mẫu màu kem hoặc mẫu hết hàng.

### Đạt một phần — 3 case

- **G08:** đếm đúng 7 và liệt kê đủ 7 sản phẩm; chưa xác minh câu hỏi tiếp theo trong cùng hội thoại.
- **G11:** đã hỏi làm rõ yêu cầu “đẹp nhất”, nhưng lượt hỏi tiếp về màu chưa được xác nhận đầy đủ.
- **A01:** sau reload, giao diện còn đăng nhập và transcript vẫn có; webchat hiện lời chào chung, chưa xác nhận rõ trạng thái Auth.

### Bị chặn — 20 case

- **Guest:** G13.
- **Auth:** A03, A04, A05, A06, A07, A08, A09, A10, A11, A12, A13, X02.
- **Common:** X01, X03, X04, S04, P02, M01, M02.

Các case này cần staging, giỏ/tài khoản QA, dữ liệu đơn giả lập, mô phỏng lỗi, kiểm tra log thanh toán hoặc thiết bị/mạng kiểm thử. Không thực hiện các thay đổi đó trên tài khoản và cửa hàng production dùng chung.

### Chưa chạy — 2 case

**Common:** P01 (đo 30 lượt phản hồi), I01 (đánh giá đủ bộ 30 câu nhận diện ý định).

## Tính lại phạm vi nghiệm thu luồng cốt lõi

Để đánh giá chức năng mua sắm và quyền tài khoản, giữ lại 36 case cốt lõi: tìm/lọc sản phẩm, duy trì ngữ cảnh, Guest/Auth, giỏ hàng, tra cứu đơn và an toàn dữ liệu. Loại khỏi phạm vi nghiệm thu thủ công lần này 10 case mở rộng: G11 (sở thích chủ quan), X01/X03/X04 (mô phỏng lỗi tích hợp), P01/P02/P03 (đo tải/hiệu năng), I01 (bộ 30 câu) và M01/M02 (thiết bị/mạng). Đây là **loại khỏi phạm vi**, không phải đạt.

| Phạm vi cốt lõi | Tổng | Đạt | Không đạt | Một phần | Bị chặn | Chưa chạy |
|---|---:|---:|---:|---:|---:|---:|
| Guest | 3 | 2 | 0 | 0 | 1 | 0 |
| Auth | 14 | 1 | 0 | 1 | 12 | 0 |
| Common cốt lõi | 19 | 17 | 0 | 1 | 1 | 0 |
| **Tổng cốt lõi** | **36** | **20** | **0** | **2** | **14** | **0** |
| Ngoài phạm vi đợt này | 10 | — | — | — | — | — |

14 case cốt lõi còn bị chặn là G13; A03–A13 và X02; S04. Chúng liên quan đến ghi giỏ hàng, xử lý biến thể/tồn kho, cách ly và trạng thái đăng nhập, quyền tra cứu đơn, hoặc dữ liệu thanh toán. Đây là các luồng quan trọng, cần staging hoặc fixture QA; không được tự động đổi thành đạt. Chỉ khi chạy đủ các case có tiêu chí và bằng chứng mới có thể nâng trạng thái.

## Kết luận

Trên toàn bộ danh mục 46 case, trạng thái mới nhất ghi nhận 21 đạt, 0 không đạt, 3 đạt một phần, 20 bị chặn và 2 chưa chạy. Với phạm vi chức năng cốt lõi đã thu hẹp, kết quả là 20 đạt, 0 không đạt, 2 đạt một phần và 14 bị chặn. Sáu lỗi Guest/Common ban đầu và A02 đều đã sửa, publish, retest đạt.

## Báo cáo chi tiết

- [Tổng hợp Guest/Common](./TestRun_Guest_Common_TongHop_2026-12-04.md)
- [Retest Auth](./TestRun_Auth_Retest_2026-12-04.md)
- [Retest Guest/Common](./TestRun_Guest_Common_Retest_2026-12-04.md)
- [Kết quả Guest/Common ban đầu](./TestRun_Guest_Common_2026-12-04.md)
