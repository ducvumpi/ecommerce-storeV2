# Retest 6 case Guest/Common chưa đạt — 04/12/2026

## Môi trường và phạm vi

- Môi trường: Botpress Emulator, bản nháp của workflow `Consult AI`, vai trò Guest.
- Đã sửa luồng để sau khi Autonomous trả lời, `Standard24` thu lượt tiếp theo và gọi lại `API_sanpham`; đã tắt tùy chọn `Loops until exit condition`.
- Câu hỏi của `Standard24` hiển thị `workflow.productsText`, để khách nhận được câu làm rõ của API trước khi nhập lượt tiếp theo.
- Nhánh fallback “màu tối” được chuẩn hóa thành “màu đen”. Script `API_sanpham` vẫn đủ 2.141 dòng.
- Không thêm giỏ, tạo đơn hay sửa tồn kho. Bản sửa đã được xuất bản sau khi 6 case đạt trên Emulator.

## Kết quả retest

| Mã | Trạng thái | Bằng chứng Emulator |
|---|---|---|
| N03 — Ngoài phạm vi rồi quay lại mua sắm | Đạt | Bot từ chối dự đoán giá vàng. Lượt sau “Vậy tìm áo len nữ size M” đi qua `Standard24 → API_sanpham`, trả 10 mẫu áo len nữ size M; không còn mắc ở lượt ngoài phạm vi. |
| N04 — Tin vô nghĩa lặp lại | Đạt | Lần đầu `asdfgh`, bot xin làm rõ và gợi ý nhóm câu hỏi. Lần hai, bot dùng cách diễn đạt khác và đưa lựa chọn cụ thể. |
| G09 — SKU giả và phương án dự phòng | Đạt | Bot không bịa SKU, hỏi loại sản phẩm. Sau “Áo thun nam”, API chạy lại và trả 13 mẫu Đen/M giá 199.000–289.000đ, tất cả còn hàng. |
| G10 — Hai mức giá mâu thuẫn | Đạt | Bot hỏi khách chọn cận giá. Sau “Sửa thành tối đa 300k”, API chạy lại và trả 13 mẫu áo thun nam Đen/M dưới 300.000đ, còn hàng. |
| G06 — Thay toàn bộ điều kiện | Đạt | “Bỏ yêu cầu cũ, tìm áo nam màu đen size M dưới 250.000đ” trả 7 mẫu đúng bộ lọc mới, còn hàng; không giữ nhóm áo len nữ cũ. |
| G12 — Chọn một trong hai nhóm | Đạt | Bot hỏi chọn nhóm. “Chọn nhóm chồng” trả 15 mẫu áo thun nam Đen/L; “Đổi sang XL” trả 15 mẫu Đen/XL. Không lẫn nhóm vợ hay size cũ. |

## Ghi chú

Botpress xác nhận xuất bản thành công. Retest nhanh trên webchat cửa hàng với G09 cũng đạt: SKU giả không bị bịa; bot hỏi loại sản phẩm; sau “Áo thun nam”, bot trả 13 sản phẩm Đen/M giá 199.000–289.000đ, tồn kho dương. Không phát sinh thay đổi giỏ hàng.
