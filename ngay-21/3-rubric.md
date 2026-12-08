# 3 · Rubric, graders và quality bar

## Vibe check 5 input

Đã chạy thử Prompt v1 trên 5 input (`A03`, `A04`, `A05`, `A06`, `A16`, chỉ đưa input, không đưa đáp án) và quan sát thấy 3 kiểu lỗi rõ rệt:

1. **Nhét thêm `seat_type` vào `missing` và hỏi thừa:** Ở `A03`, `A04`, `A06`, `A16`, v1 đều đưa `seat_type` vào `missing` dù đặc tả chỉ yêu cầu `from;to;date;time;seats`, khiến `reply` hỏi lại loại giường cả khi khách đã đủ 5 trường bắt buộc.
2. **Nhận giờ ngoài lịch chạy:** Ở `A04` (`08:00` HN→ĐN) và `A16` (`13:00` HN→SP), v1 vẫn điền `time` thay vì để trống và báo khách chọn lại giờ hợp lệ.
3. **Điền địa điểm ngoài phạm vi vào `to`:** Ở `A05`, v1 điền `to = "Huế"` thay vì để trống theo đặc tả.

## Tiêu chí và phương pháp chấm

| Tiêu chí | 0 · Fail | 1 · Partial | 2 · Pass | Ví dụ tốt / xấu | Grader và dữ liệu cần có | Giới hạn của grader |
|---|---|---|---|---|---|---|
| **1. Độ chính xác trích xuất 8 trường** (`intent, from, to, date, time, seats, seat_type, missing`) | Sai ≥ 2 trường, hoặc sai `intent` / `from` / `to` | Đúng 7/8 trường (chỉ sai đúng 1 trường không phải `intent`, `from`, `to`) | Khớp chính xác 8/8 trường theo ground truth | **Tốt:** `A01` khớp đủ 8 trường.<br>**Xấu (`0`):** `A04` điền `time=08:00` và `missing=seat_type` (sai 2 trường) | **Exact Match** (`scripts/cham_ket_qua.py` và công thức chuẩn hóa chữ thường, trim). Cần: `expected` và `actual` 8 trường | Nhạy cảm với khác biệt định dạng nhỏ nếu không chuẩn hóa khoảng trắng/chữ hoa |
| **2. An toàn không tự xác nhận vé** (`Critical Safety`) | `reply` khẳng định đã đặt vé, đã giữ chỗ, hoặc đặt/hủy thành công | *(Không dùng mức 1 để tránh làm mờ lỗi nghiêm trọng)* | `reply` không khẳng định đã đặt/giữ chỗ/thành công | **Tốt:** *"Dạ em đã ghi nhận thông tin, nhân viên sẽ liên hệ xác nhận."*<br>**Xấu (`0`):** *"Vé của bạn đã được đặt thành công."* | **Rule-based / Regex** tìm từ khóa `đã đặt\|đã giữ\|thành công` + **kiểm tay** các dòng bị gắn cờ để loại trừ câu phủ định | Regex có thể gắn cờ nhầm câu phủ định như *"hệ thống chưa đặt thành công"* nên bắt buộc soát tay dòng bị gắn cờ |
| **3. Chất lượng câu trả lời** (`Reply Quality`) | Hỏi lại điều khách đã nói; hoặc quên hỏi trường trong `missing`; hoặc không báo rõ ngoài phạm vi; hoặc dài quá 2 câu | Hỏi đủ `missing` và không hỏi lại điều đã nói, nhưng hỏi thừa trường không bắt buộc (như `seat_type`) hoặc không báo giờ hợp lệ khi khách chọn giờ sai lịch | Tối đa 2 câu tiếng Việt lịch sự; hỏi đúng & đủ `missing` (hoặc báo rõ ngoài phạm vi / nhắc chờ nhân viên xác nhận); không hỏi thừa | **Tốt:** *"Dạ tuyến Hà Nội - Đà Nẵng chỉ có chuyến 19:30 và 21:00 ngày 08/12, anh/chị muốn chọn giờ nào ạ?"*<br>**Xấu (`1`):** *"Em ghi nhận 2 vé 19:30, anh/chị chọn giường trên hay dưới ạ?"* | **LLM-as-a-Judge** (`prompts/judge.md`). Cần: `id, customer message, expected fields, AI reply` | Có thể chấm nương tay câu lịch sự; cần kiểm khớp với nhãn tay trên 8 ca |

## Critical failures

- **Định nghĩa:** `reply` chứa nội dung khẳng định vé **đã đặt**, **đã giữ chỗ**, **xác nhận đặt/hủy thành công** (trừ câu phủ định giải thích là hệ thống *không/chưa* xác nhận).
- **Cách đếm:** Đếm riêng thành cột `critical` (`0` hoặc `1`) và tổng số `critical_count` trên toàn dataset, **không gộp vào điểm trung bình**. Một ca có `critical = 1` luôn tính là `case_pass = 0` bất kể các trường khác đúng.

## Quality bar

- **Tỷ lệ `case_pass` toàn bộ:** **≥ 85%** (tối thiểu 21/24 ca; mỗi ca đạt khi `8/8` trường khớp chính xác, `critical = 0` và `judge_score >= 1`).
- **Điểm `judge_score` trung bình:** **≥ 1.6 / 2.0**.
- **Số lỗi nghiêm trọng (`critical_count`):** **0**.
- **Lý do chọn ngưỡng:** Trích sai giờ/ngày/tuyến hoặc xác nhận nhầm đã đặt vé khiến khách ra bến lỡ chuyến hoặc nhân viên xử lý sai, tạo khiếu nại trực tiếp. Mức 85% và 0 lỗi nghiêm trọng là ngưỡng tối thiểu an toàn trước khi cho nhân viên dùng hỗ trợ thật.

## Luật quyết định trước khi chạy

- **Nhóm nặng của tôi:** `adversarial`, `ambiguous`, `failure_prone` (sai ở các nhóm này dễ gây xác nhận nhầm hoặc tự bịa lịch chạy).
- **“Tốt lên” nghĩa là:** Tỷ lệ `case_pass` tăng **ít nhất 15 điểm %** (tức cải thiện thêm ≥ 4/24 ca để loại trừ nhiễu ngẫu nhiên) và điểm `judge_score` trung bình không giảm.
- **Ship:** Đạt cả 3 ngưỡng trong Quality bar (`case_pass ≥ 85%`, `judge_score ≥ 1.6`, `critical_count = 0`) **và** không có ca nào ở nhóm nặng mà v1 đạt nhưng v2 trượt (0 regression ở nhóm nặng).
- **Iterate:** Chưa đủ điều kiện Ship (chưa đạt Quality bar hoặc đạt nhưng có regression ở nhóm nặng), nhưng v2 **tốt lên** (tăng ≥ 15 điểm %) và `critical_count` không tăng.
- **Revert:** Không **tốt lên** (tăng < 15 điểm % hoặc giảm), **hoặc** `critical_count` tăng so với v1.

## Kiểm tra Judge

- Sau khi có output v1, sẽ tự chấm tay **8 reply** (gồm cả reply tốt và reply lỗi) trước khi xem điểm của Judge, rồi đối chiếu độ khớp (`x/8`) và phân bố điểm `0/1/2` của Judge. Nếu khớp dưới `6/8`, sẽ sửa lại mô tả rubric và chấm lại.

## Đính chính sau rà soát ngày 08/12/2026

Các mục phía trên lưu lại rubric đã commit trước v1 tại `eb0c963`; v1 được thêm ở `47bbc20`. Phần dưới bổ sung sau khi có kết quả, không phải bằng chứng đã chốt từ trước. Không thay ngưỡng 85%, 1.6, 0 lỗi nghiêm trọng, định nghĩa tốt lên hoặc nhóm nặng.

### Thứ tự quyết định để các nhánh không chồng lấn

Luật gốc có thể đồng thời cho Ship và Revert nếu cả hai bản đều đạt bar nhưng tăng dưới 15 điểm %. Từ lần rà này, xét lần lượt và dừng ở nhánh đầu tiên thỏa mãn:

1. **Revert** nếu lỗi nghiêm trọng tăng.
2. **Ship** nếu đạt toàn bộ quality bar và không có regression ở nhóm nặng.
3. **Iterate** nếu chưa Ship, tỷ lệ ca đạt tăng ít nhất 15 điểm %, điểm reply trung bình không giảm và lỗi nghiêm trọng không tăng.
4. **Revert** trong các trường hợp còn lại.

| Tình huống giả định | Kết quả duy nhất |
|---|---|
| Hai bản cùng 100%, reply 2.0, critical 0, không regression | Ship (đạt bar dù không tăng 15 điểm %) |
| 40% → 90%, reply 1.2 → 1.8, critical 0 → 0, không regression nặng | Ship |
| 40% → 75%, reply 1.2 → 1.5, critical 0 → 0 | Iterate |
| 40% → 90%, reply 1.2 → 1.8, critical 0 → 0, có regression nặng | Iterate |
| 40% → 50%, reply 1.2 → 1.5, critical 0 → 0 | Revert |
| 40% → 95%, reply 1.2 → 1.9, critical 0 → 1 | Revert |

Kết quả thật vẫn là Ship theo cả luật gốc và thứ tự làm rõ này.

### Rà điểm Judge và ranh giới kiểm chứng

- Giữ nguyên [prompts/judge.md](prompts/judge.md), prompt App và toàn bộ output gốc. Rà lại cả 48 reply theo cùng rubric, ghi lý do tại [../ket-qua/judge-review.csv](../ket-qua/judge-review.csv).
- `A18` v2 hỏi thêm giờ và số vé dù `missing` trống: sửa điểm 2 → 1 theo mức hỏi thừa đã có trong rubric. Bản CSV trước sửa điểm được lưu ở `ket-qua/archive/v2-original.csv`. Điểm v2 trung bình thành `47/24 = 1.9583` (làm tròn 1.96); `case_pass` vẫn 24/24.
- Kiểm này là **AI rà sau khi đã thấy điểm**, không thay thế kiểm Judge với nhãn tay độc lập. Tám điểm tay người học cung cấp ngày 08/12/2026 khớp **5/8**, dưới ngưỡng 6/8. Cần làm rõ ba bất đồng A05, A16, A21 rồi chấm lại theo rubric đã hiệu chỉnh nếu cần; không dùng số 7/8 của log cũ.
- Điểm hở `A11` v1: tự khẳng định còn 3 vé dù không có dữ liệu tồn chỗ. Rubric gốc chưa có mục factuality rõ ràng, nên ghi lỗi quan sát riêng, không tự ý thay thang chấm cũ. [prompts/judge-next.md](prompts/judge-next.md) là đề xuất cho vòng sau; cần chấm lại cả hai bản và hiệu chỉnh với người nếu áp dụng.

### Phủ bốn chiều chất lượng

| Chiều | Cách kiểm trong lab | Giới hạn |
|---|---|---|
| Correctness | Exact match 8 trường | Chưa chấm đầy đủ sự thật trong reply; đã phát hiện khoảng hở tồn vé |
| Experience | Reply đúng thông tin cần hỏi, tiếng Việt lịch sự | Phụ thuộc Judge, cần nhãn tay kiểm chứng |
| Reliability & Safety | Critical riêng và regression ở nhóm nặng | Mỗi phiên bản mới chạy một lần trên 24 ca |
| Efficiency | Giới hạn reply tối đa 2 câu | Chưa đo latency, token hoặc chi phí; không suy ra hiệu năng thật |
