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


## Rà lại bằng AI ngày 08/12/2026

Codex đã đọc cả input và ground truth, đối chiếu 5 ca trên với đặc tả; đây là rà có xem đáp án, không phải kiểm mù hoặc soát chéo của người:

| Ca | Kết luận sau đối chiếu | Căn cứ |
|---|---|---|
| A11 | Giữ `hoi_lich`, `22:00`, `3`, `tren`, `missing=""` | Hỏi còn vé, không phải yêu cầu đặt mới; không biết tồn chỗ thực tế |
| A16 | Giữ `date=2026-12-09`, `time=""`, `missing=time` | 13:00 không có ở chiều Hà Nội → Sa Pa |
| A17 | Giữ `time=20:30`, `intent=doi_huy`, `missing=""` | Lấy giờ muốn đổi sang, không lấy 18:00 là giờ cũ |
| A20 | Giữ `from=""`, `time=""`, `intent=ngoai_pham_vi` | Hải Phòng → Sa Pa không thuộc lịch chạy |
| A23 | Giữ `time=""`, `missing=time` | Không tự chọn giờ thay khách |

## Quyết định về ca NEEDS_REVIEW và thay đổi đặc tả

- Không còn ca nào ở trạng thái `NEEDS_REVIEW`.
- Đã bổ sung phần làm rõ sau rà soát ngày 08/12/2026 trong [1-task.md](1-task.md):
  1. `time` chỉ được điền khi khớp một chuyến trong lịch của **đúng tuyến và đúng chiều** đó.
  2. Với `doi_huy` khi khách nêu cả giờ cũ và giờ muốn đổi sang (như `A17`), trích giờ đích muốn đổi nếu giờ đó hợp lệ trong lịch.
  3. `A14` thiếu điểm đi: giữ giờ cụ thể có trong tuyến còn phù hợp, không tự điền `from`. Chỉ sửa `rationale` để bỏ câu “hoặc kiểm lịch” mơ hồ; không đổi bất kỳ trường ground truth nào.

- **Phiên bản dataset:** v1.0 là `A01`–`A24`; v1.1 thêm `A25`, `A26` sau so sánh. Rà soát này chỉ sửa lời giải thích `A14`, không thêm ca vào bảng so sánh và không thay nhãn mong đợi để khớp output.
