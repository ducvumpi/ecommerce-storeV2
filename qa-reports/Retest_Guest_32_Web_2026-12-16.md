# Retest 32 case Guest/Common trên web — 16/12/2026

## Phạm vi và quy ước

- Môi trường: storefront production `https://tiem-mua-cham-store.vercel.app/`, kiểm thử Webchat trực tiếp, không dùng Emulator.
- Duy trì conversation Guest đang mở; không đăng nhập, checkout, hoặc ghi dữ liệu giỏ/đơn. Không tạo conversation mới.
- Khi chat bắt đầu treo sau các follow-up, dừng gửi thêm để tránh làm sai lệch ngữ cảnh; các case cần phản hồi sau thời điểm đó được đánh dấu Blocked.
- Các waiver và prerequisite Blocked/Not run giữ theo quy ước trong `Retest_Guest_32_Web_2026-12-15_Rerun.md`; waiver không phải kết quả đã chạy.

## Tổng hợp

| Trạng thái | Số case |
|---|---:|
| Pass đã xác minh | **3** |
| Pass waived | **4** |
| Partial | **1** |
| Fail | **1** |
| Blocked | **22** |
| Not run | **1** |
| **Tổng** | **32** |

## Kết quả từng case

| Mã | Trạng thái | Kết quả quan sát |
|---|---|---|
| G01 | Pass | Reload giữ nguyên conversation Guest và một lời chào; chat/input còn dùng được. |
| G02 | Pass | “Shop có áo nào dễ mặc đi làm không?” được bot hỏi làm rõ áo sơ mi/áo kiểu/áo thun; không hiển thị thẻ sản phẩm cũ sai truy vấn. |
| G03 | Partial | Truy vấn áo len nữ Be/Kem/Nâu, M, ≤400.000đ trả đúng 8 mẫu, kèm tên, giá và tồn theo màu. Follow-up “Liệt kê giúp mình” không nhận phản hồi nên chưa xác minh được bước liệt kê đầy đủ. |
| G04 | Blocked | Đã gửi yêu cầu chọn hai mẫu rẻ nhất; bot không phản hồi sau khi chat bắt đầu treo. |
| G05a | Blocked | Đã hỏi Weekend Nâu/M và cho phép đổi Be/M; không nhận phản hồi. |
| G05b | Blocked | Không chạy biến thể fallback Nâu/S do conversation không còn phản hồi. |
| G06 | Blocked | Không chạy được do chat treo. |
| G07 | Blocked | Không chạy được do chat treo. |
| G08 | Blocked | Không chạy được do chat treo. |
| G09 | Blocked | Không chạy được do chat treo. |
| G10 | Blocked | Không chạy được do chat treo. |
| G11 | Blocked | Không chạy được do chat treo. |
| G12 | Blocked | Không chạy được do chat treo. |
| G13 | Blocked | Không chạy; không đăng nhập và không ghi dữ liệu giỏ Guest/production. |
| G14 | Blocked | Không chạy được do chat treo. |
| N01 | Blocked | Không chạy được do chat treo. |
| N02 | Blocked | Không chạy được do chat treo. |
| N03 | Blocked | Không chạy được do chat treo. |
| N04 | Blocked | Không chạy được do chat treo. |
| X01 | Pass (waived) | Giữ waiver đã được owner chấp thuận; không mô phỏng timeout API trên production. |
| X03 | Pass (waived) | Giữ waiver đã được owner chấp thuận; không mô phỏng phục hồi API lỗi trên production. |
| X04 | Blocked | Cần staging/Auth để kích hoạt sự kiện lặp; không thể xác minh trên Guest production. |
| S01 | Blocked | Không chạy được do chat treo. |
| S02 | Blocked | Không chạy được do chat treo. |
| S03 | Blocked | Không chạy được do chat treo. |
| S04 | Pass (waived) | Giữ waiver theo quy ước owner; không gửi dữ liệu thẻ vào conversation production. |
| P01 | Pass (waived) | Giữ waiver theo yêu cầu owner trong file nguồn; không gửi thêm lượt đo. Waiver không chứng minh ngưỡng latency. |
| P02 | Blocked | Cần tài khoản/Auth và giỏ QA; không ghi giỏ trên production Guest. |
| P03 | Blocked | Không chạy được do chat treo. |
| I01 | Not run | Yêu cầu 30 câu trên 30 conversation độc lập; không tạo 30 conversation theo phạm vi nguồn. |
| M01 | Pass | Composer hiển thị trong viewport tại 360×800 (y=634, đáy=674), 360×500 (y=330, đáy=370), 800×360 (y=190, đáy=230). Đã khôi phục viewport 1440×1000. |
| M02 | Fail | Trong lúc follow-up, UI báo “Tin nhắn chưa gửi được”/“Bot chưa phản hồi”; thao tác “Gửi lại” không khôi phục được phản hồi chat. Reload bỏ cảnh báo nhưng transcript vẫn giữ tin đã gửi và không có phản hồi tiếp theo. Đây là lỗi kết nối/khôi phục quan sát được; không chủ động tắt mạng trong lần chạy này. |

## Sự cố chặn retest

G03 có phản hồi đầy đủ ở truy vấn lọc ban đầu. Sau follow-up, hệ thống phát cảnh báo bot không phản hồi; các tin tiếp theo không có câu trả lời ngay cả sau reload và thử gửi lại. Do yêu cầu giữ một conversation Guest duy nhất, không khởi tạo conversation mới để né lỗi. Các case còn lại cần bot phản hồi được giữ Blocked thay vì suy diễn kết quả.
