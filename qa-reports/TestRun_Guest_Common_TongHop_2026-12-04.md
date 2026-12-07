# Báo cáo tổng hợp kết quả kiểm thử Guest và Common — 04/12/2026

## Tổng quan

Phạm vi gồm 3 case Guest và 29 case Common trong bộ [TestCase_Chuan.md](./TestCase_Chuan.md), tổng cộng 32 case. Báo cáo gộp kết quả Guest/Common ban đầu ngày 04/12 với các lượt retest sau khi sửa trong cùng ngày. Các case không được chạy lại giữ nguyên trạng thái gần nhất đã có; vì vậy đây là **tổng hợp kết quả hiện có**, không phải xác nhận đã chạy lại toàn bộ 32 case trong một lượt.

| Phạm vi | Tổng | Đạt | Không đạt | Một phần | Bị chặn | Chưa chạy |
|---|---:|---:|---:|---:|---:|---:|
| Guest | 3 | 2 | 0 | 0 | 1 | 0 |
| Common | 29 | 18 | 0 | 2 | 7 | 2 |
| **Tổng** | **32** | **20** | **0** | **2** | **8** | **2** |

Trong 22 case có thể đánh giá từ lượt chạy hoặc bằng chứng đã lưu, 20 case đạt và 2 case đạt một phần. Không còn case nào được ghi nhận “Không đạt” sau lượt retest các lỗi đã sửa.

## Guest

| Mã | Kết quả mới nhất | Ghi chú |
|---|---|---|
| G01 — Lời chào và tải lại trang | Đạt | Retest trên web thật: lời chào và phản hồi khi chào xuất hiện; tải lại trang vẫn giữ transcript, không gửi lặp lời chào. |
| G13 — Thêm giỏ khi là Guest | Bị chặn | Cần staging và giỏ QA trống để kiểm tra; không thay đổi giỏ hàng production dùng chung. |
| G14 — Guest tra cứu đơn | Đạt | Emulator yêu cầu đăng nhập, không tiết lộ mã đơn hoặc dữ liệu cá nhân. |

## Common đạt — 18 case

G02, N01, N02, N03, N04, G03, G04, G05a, G05b, G06, G07, G09, G10, G12, P03, S01, S02, S03.

### Bằng chứng retest đáng chú ý

- **Sáu lỗi đã sửa và retest đạt:** N03, N04, G06, G09, G10, G12. N03/N04 xác nhận bot xử lý ngoài phạm vi và đầu vào vô nghĩa rồi tiếp tục hội thoại đúng; G06/G09/G10/G12 xác nhận lọc mới, fallback khi SKU không có, làm rõ mức giá mâu thuẫn và giữ đúng nhóm/size.
- **G01:** xác nhận trực tiếp trên web thật sau khi tải lại trang.
- **G03:** 8 sản phẩm áo len nữ khớp màu, size M, còn hàng và trong ngân sách.
- **G05a/G05b:** Weekend Nâu/M hết hàng; fallback giữ đúng mẫu Weekend, đổi sang Be/M còn 46 hoặc Nâu/S còn 40.
- **G07:** Daily giá 219.000đ; Đen/M còn 24, giá biến thể 219.000đ, chất liệu Cotton.
- **G09:** retest trên Emulator và kiểm tra nhanh trên web thật; SKU giả không bị bịa, sau khi làm rõ bot trả 13 mẫu Đen/M dưới 300.000đ, còn hàng.

G04 và P03 là kết quả đạt từ lượt kiểm thử Guest/Common trước đó ngày 04/12; chưa chạy lại trong lượt retest mở rộng.

## Common đạt một phần — 2 case

| Mã | Kết quả và phần còn thiếu |
|---|---|
| G08 — Đếm và liệt kê | Bot trả đúng số lượng 7 và liệt kê đủ 7 mẫu ngay trong cùng câu trả lời. Chưa xác minh được câu hỏi “Liệt kê giúp mình” tiếp theo trong cùng hội thoại vì Emulator kết thúc lượt sau khi tự liệt kê. |
| G11 — Yêu cầu chủ quan | Lượt kiểm thử trước ghi nhận bot hỏi làm rõ và giữ ngữ cảnh; phần hỏi tiếp về màu chưa xác nhận được kết quả. Chưa retest lại ngày 04/12. |

## Case bị chặn hoặc chưa chạy

| Trạng thái | Case | Lý do |
|---|---|---|
| Bị chặn | G13, X01, X03, X04, P02, S04, M01, M02 | Cần staging/tài khoản QA, mô phỏng lỗi API, kiểm tra log dữ liệu thanh toán, thiết bị di động hoặc kiểm soát ngắt/kết nối mạng. |
| Chưa chạy | P01, I01 | Cần chạy đủ 30 lượt đo hiệu năng hoặc bộ 30 câu nhận diện ý định. |

## Kết luận

Các luồng tìm kiếm, lọc, tồn kho, hỏi nối tiếp, fallback, an toàn và Guest tra cứu đơn đều có kết quả đạt theo bằng chứng hiện có. Sáu case không đạt ban đầu đã được sửa và retest đạt. G08/G11 còn một phần cần xác minh; 8 case bị chặn và 2 case chưa chạy nên chưa thể kết luận toàn bộ bộ kiểm thử đã hoàn tất.

Chi tiết bằng chứng retest: [TestRun_Guest_Common_Retest_2026-12-04.md](./TestRun_Guest_Common_Retest_2026-12-04.md). Kết quả ban đầu: [TestRun_Guest_Common_2026-12-04.md](./TestRun_Guest_Common_2026-12-04.md).

## Tiếp tục kiểm thử nhóm Auth

Sau khi người dùng đăng nhập, đã kiểm tra thêm A01 và A02 trên webchat production. A01 đạt một phần. A02 ban đầu không đạt, đã được sửa, publish và retest đạt trên Emulator lẫn production: câu hỏi nối tiếp màu nâu trả đúng 7 mẫu Nâu/M có tồn dương. Mười hai case Auth còn lại cần staging, tài khoản QA hoặc thao tác có thể ảnh hưởng tài khoản nên chưa thực hiện. Xem [TestRun_Auth_Retest_2026-12-04.md](./TestRun_Auth_Retest_2026-12-04.md).
