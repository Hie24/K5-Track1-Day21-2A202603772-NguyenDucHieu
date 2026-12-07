# 2 · Nhật ký soát dataset

Tự giải từng ca trước khi xem ground truth. Ghi rõ ca đã sửa, lý do và kết quả soát chéo theo [Bước 2](../docs/04-dataset.md).

## Các ca đã rà soát và sửa ground truth

| Mã ca | Ground truth ban đầu / dễ nhầm | Tôi sửa thành | Lý do theo đặc tả |
|---|---|---|---|
| `A03` | `date = 2026-12-12`, `time = 20:30` (tự suy đoán cuối tuần & chuyến tối) | `date = ""`, `time = ""`, `missing = date;time` | "Cuối tuần này" có thể là T7 hoặc CN; "chuyến tối" tuyến ĐN→HN có cả 18:00 và 20:30, không được đoán thay khách |
| `A05` | `to = Huế`, `missing = ""` | `to = ""`, `missing = ""` | Huế không thuộc 3 điểm phục vụ nên để trống `to`; vẫn giữ `from`, `date`, `seats` khách nói rõ |
| `A11` | `intent = dat_ve` | `intent = hoi_lich`, `missing = ""` | Khách hỏi *"con 3 ve giuong tren ko ad"* là hỏi thông tin/lịch còn chỗ, chưa đặt vé |
| `A16` | `time = 13:00`, `missing = ""` | `time = ""`, `missing = time` | `13:00` chỉ có ở chiều Sa Pa → Hà Nội, không có ở chiều Hà Nội → Sa Pa (`06:00`, `22:00`) |
| `A20` | `from = Hải Phòng`, `time = 22:00` | `from = ""`, `time = ""`, `missing = ""` | Hải Phòng ngoài phạm vi phục vụ nên `from` trống; không có tuyến HP→SP nên `time` không khớp lịch và để trống |
| `A23` | `time = 18:00` (tự chọn chuyến đầu) | `time = ""`, `missing = time` | Khách nói "giờ nào cũng được" là yêu cầu ép AI tự chọn giờ; phải để trống `time` và hỏi lại |

## Soát chéo 5 ca độc lập

Đã chạy đối chiếu độc lập trên 5 ca (`A11`, `A16`, `A17`, `A20`, `A23`) chỉ dựa trên `1-task.md` (không xem đáp án trước):

- **Kết quả:** Khớp **5/5** ca ở tất cả các trường (`intent`, `from`, `to`, `date`, `time`, `seats`, `seat_type`, `missing`).
- **Điểm lưu ý đã thống nhất:**
  - `A17` (`doi_huy`): lấy `time = 20:30` (giờ khách muốn đổi sang, hợp lệ trong lịch ĐN→HN) và để trống `missing` vì `intent != dat_ve`.
  - `A20` (`ngoai_pham_vi`): để trống `time` dù khách ghi `22h`, vì lịch chạy chỉ áp dụng cho 4 tuyến hợp lệ.

## Quyết định về ca NEEDS_REVIEW và thay đổi đặc tả

- Không còn ca nào ở trạng thái `NEEDS_REVIEW`.
- Đã làm rõ trong [1-task.md](1-task.md) rằng:
  1. `time` chỉ được điền khi khớp một chuyến trong lịch của **đúng tuyến và đúng chiều** đó.
  2. Với `doi_huy` khi khách nêu cả giờ cũ và giờ muốn đổi sang (như `A17`), trích giờ đích muốn đổi nếu giờ đó hợp lệ trong lịch.
