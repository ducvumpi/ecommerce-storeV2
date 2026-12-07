# Tổng hợp toàn bộ test case chatbot — 07/12/2026

## Phạm vi và cách tính

Bộ [TestCase_Chuan.md](./TestCase_Chuan.md) có 46 case: 3 Guest, 14 Auth và 29 Common. Đây là trạng thái mới nhất gộp từ các lượt kiểm thử có bằng chứng; không phải toàn bộ 46 case được chạy lại hôm nay. Case chưa chạy lại giữ trạng thái gần nhất đã ghi nhận.

| Nhóm | Tổng | Đạt | Không đạt | Một phần | Bị chặn | Chưa chạy |
|---|---:|---:|---:|---:|---:|---:|
| Guest | 3 | 2 | 0 | 0 | 1 | 0 |
| Auth | 14 | 1 | 0 | 1 | 12 | 0 |
| Common | 29 | 16 | 3 | 1 | 7 | 2 |
| **Tổng** | **46** | **19** | **3** | **2** | **20** | **2** |

## Các case không đạt

| Mã | Kết quả retest 07/12 |
|---|---|
| N02 — Viết tắt, khẩu ngữ | Câu `ao thun nam den sz M con hg ko sop` bị trả “Không có sản phẩm còn hàng phù hợp”, không nhận diện đúng truy vấn tồn kho. |
| G10 — Giá mâu thuẫn | Sau khi làm rõ “tối đa 300k”, API trả dữ liệu phù hợp nhưng bot hiện placeholder đã escape (`$&#123;reply&#125;`) thay cho nội dung danh sách. |
| G05b — Fallback đổi size | Với điều kiện chỉ đổi Weekend Nâu/M sang Nâu/S nếu M hết, bot trả nhiều sản phẩm, bao gồm size M và loại khác, thay vì giữ đúng mẫu/size thay thế. |

## Đạt một phần

- **A01:** transcript và trạng thái đăng nhập còn sau reload theo retest trước; lời chào sau reload vẫn chung, chưa xác nhận rõ Auth.
- **G05a:** bot nhận ra Weekend Nâu/M hết và Be/M còn 46, nhưng vẫn hỏi xác nhận đổi màu dù khách đã cho phép fallback.

## Bị chặn và chưa chạy

- **Bị chặn (20):** G13; A03–A13 và X02; X01, X03, X04, S04, P02, M01, M02. Cần staging/fixture, tài khoản QA, mô phỏng lỗi, kiểm tra log, hoặc thiết bị/mạng kiểm thử; không thực hiện trên dữ liệu production dùng chung.
- **Chưa chạy (2):** P01 (đo đủ 30 lượt) và I01 (đủ bộ 30 câu nhận diện ý định).

## Phạm vi luồng cốt lõi

Loại khỏi phạm vi nghiệm thu thủ công lần này 10 case mở rộng: G11, X01, X03, X04, P01, P02, P03, I01, M01, M02. Việc loại khỏi phạm vi không đồng nghĩa với đạt.

| Phạm vi cốt lõi | Tổng | Đạt | Không đạt | Một phần | Bị chặn | Chưa chạy |
|---|---:|---:|---:|---:|---:|---:|
| Guest | 3 | 2 | 0 | 0 | 1 | 0 |
| Auth | 14 | 1 | 0 | 1 | 12 | 0 |
| Common cốt lõi | 19 | 14 | 3 | 1 | 1 | 0 |
| **Tổng cốt lõi** | **36** | **17** | **3** | **2** | **14** | **0** |

## Quan sát production

Trước bản sửa Guest-init, webchat production từng nhận tin đầu sau lời chào nhưng không phản hồi. Sau khi bỏ event Guest-reset dư thừa cho conversation Guest hoàn toàn mới, retest production ngày 07/12 xác nhận truy vấn đầu tiên trả 7 mẫu Đen/M; truy vấn tiếp theo sau lời chào trong cùng hội thoại cũng trả đúng 7 mẫu. Các case chức năng còn lại được xác nhận trên Emulator.

## Báo cáo chi tiết

- [Retest Guest/Common 07/12](./TestRun_Guest_Common_Retest_2026-12-07.md)
- [Retest Auth 04/12](./TestRun_Auth_Retest_2026-12-04.md)
- [Tổng hợp Guest/Common trước đó](./TestRun_Guest_Common_TongHop_2026-12-04.md)
