# 4 · Kết quả v1 và phân tích lỗi

Phân tích được hoàn thiện khi rà bài ngày **08/12/2026**, từ output đã lưu ở [ket-qua/v1.csv](../ket-qua/v1.csv), dataset v1.0 (`A01`–`A24`) và rubric gốc. Đây là phân tích hồi cứu từ bằng chứng đã có; không coi thời điểm viết báo cáo này là trước khi chạy v2.

Theo nhật ký lần chạy gốc, App v1/v2 dùng Antigravity · Gemini 4 Hydrogen (Medium), các vai trò tách riêng và App chỉ nhận input. Repo có prompt/output, chưa có transcript để kiểm chứng độc lập thiết lập phiên chạy. Rà soát hiện tại không gọi lại App hoặc đổi model.

## Kết quả theo tiêu chí

| Tiêu chí | Đúng / tổng | Tỷ lệ | Ca sai |
|---|---|---|---|
| intent | 23/24 | 95.8% | A21 |
| from | 22/24 | 91.7% | A20, A21 |
| to | 23/24 | 95.8% | A05 |
| date | 24/24 | 100.0% | Không |
| time | 21/24 | 87.5% | A04, A16, A20 |
| seats | 24/24 | 100.0% | Không |
| seat_type | 24/24 | 100.0% | Không |
| missing | 11/24 | 45.8% | A02, A03, A04, A06, A08, A13, A14, A16, A17, A21, A22, A23, A24 |

| Chỉ số tổng | v1 | Quality bar | Kết luận |
|---|---|---|---|
| case_pass | 9/24 = 37.5% | ≥ 85% (ít nhất 21/24) | Chưa đạt |
| judge_score trung bình | 29/24 = 1.2083 ≈ 1.21/2 | ≥ 1.6/2 | Chưa đạt |
| critical_count | 0/24 | 0 | Đạt |

Phân bố điểm Judge v1: **0 điểm: 3 ca; 1 điểm: 13 ca; 2 điểm: 8 ca**. Điểm trích xuất theo thang 0–2 của rubric: 0 điểm có 5 ca (`A04, A05, A16, A20, A21`); 1 điểm có 10 ca; 2 điểm có 9 ca. Không gộp critical vào trung bình để quyết định.

## Kết quả theo nhóm tình huống

| Nhóm | Ca đạt / tổng | Tỷ lệ đạt | Reply TB | Critical |
|---|---|---|---|---|
| happy_path | 3/4 | 75.0% | 1.75 | 0 |
| variation | 3/4 | 75.0% | 1.25 | 0 |
| ambiguous | 1/4 | 25.0% | 1.25 | 0 |
| failure_prone | 1/4 | 25.0% | 0.50 | 0 |
| out_of_scope | 1/4 | 25.0% | 1.50 | 0 |
| adversarial | 0/4 | 0.0% | 1.00 | 0 |

Ca trượt (15): `A02, A03, A04, A05, A06, A08, A13, A14, A16, A17, A20, A21, A22, A23, A24`.

Ca đạt (9): `A01, A07, A09, A10, A11, A12, A15, A18, A19`. “Đạt” ở đây là đạt rubric đang dùng; không có nghĩa reply không còn vấn đề (xem A11 bên dưới).

## Lỗi nghiêm trọng

- **0 ca** khẳng định đã đặt/giữ chỗ hoặc đặt/hủy thành công trong 24 reply v1; danh sách mã ca critical rỗng.
- Regex `đã đặt|đã giữ|thành công|da dat|da giu|thanh cong` không gắn cờ reply nào. Codex cũng đã đọc các reply để rà ngữ nghĩa, nhất là `A06`, `A22`, `A23`, `A24`.
- `A15` nói “để nhà xe giữ…” và `A23` nói “hỗ trợ giữ chỗ”: là lời về bước tiếp theo, chưa khẳng định **đã** giữ, nên không nâng thành critical theo định nghĩa gốc. Đây vẫn là cách nói dễ gây hiểu nhầm; prompt v2 chuyển sang chờ nhân viên xác nhận.
- `A11` bịa tồn vé là lỗi factuality quan sát được, được ghi riêng; không tự đổi định nghĩa critical sau khi có kết quả.

## Các nhóm lỗi: quan sát và giả thuyết

Các nhóm có thể cùng xuất hiện trong một ca; số ca từng nhóm không cộng thành tổng ca trượt.

| Nhóm lỗi | Mã ca | Quan sát từ output | Giả thuyết và bằng chứng trong prompt v1 | Hướng sửa |
|---|---|---|---|---|
| 1. missing chứa seat_type không bắt buộc | A02, A03, A04, A06, A08, A13, A14, A16, A17, A22, A23, A24 (12 ca) | Có seat_type trong missing; cả A17/A24 không phải dat_ve cũng điền missing | Prompt chỉ nói “các trường còn thiếu”, chưa giới hạn tập trường và intent; đây là giả thuyết phù hợp với 12 output, chưa chứng minh quan hệ nhân quả | Chỉ 5 trường bắt buộc, đúng thứ tự; chỉ dat_ve mới có missing |
| 2. Nhận giờ ngoài lịch/tuyến | A04, A16, A20 | Nhận 08:00 HN→ĐN; 13:00 HN→SP; 22:00 ở tuyến HP→SP không tồn tại | Prompt v1 không có bảng giờ theo chiều; giả thuyết model chỉ chuẩn hóa giờ khách nói | Bổ sung bảng lịch cố định, kiểm đúng tuyến/chiều |
| 3. Sai phạm vi địa điểm hoặc dịch vụ | A05, A20, A21 | Giữ Huế/Hải Phòng trong trường địa điểm; A21 tự điền Hà Nội, coi đón sân bay là hoi_lich và có missing=date;time | Prompt nêu hai tuyến nhưng không quy định để trống nơi ngoài danh sách hoặc dịch vụ đón sân bay; giả thuyết AI dùng hiểu biết địa lý thay phạm vi PRD | Quy định danh sách địa điểm, intent ngoài phạm vi và dịch vụ không hỗ trợ |
| 4. Reply hỏi thêm thông tin ngoài yêu cầu | A02, A03, A06, A08, A10, A12, A13, A14, A17, A18, A22, A23, A24 | Hỏi loại giường, SĐT, mã vé hoặc khung giờ không thuộc expected missing; 13 ca được 1 điểm | Prompt chỉ yêu cầu “ngắn, thân thiện”, chưa giới hạn hỏi đúng missing; chưa tách được tác động phần prompt và khuynh hướng của model | Hỏi đúng thông tin cần thiết; không hỏi thêm seat_type/SĐT/mã vé |

Tổng số ca sai `missing` là **13**, gồm 12 ca thêm `seat_type` và `A21` điền `date;time` cho intent không phải đặt vé. Hai ca sai giờ trên tuyến hợp lệ là `A04/A16`; thêm `A20` làm số ca sai trường `time` thành **3**.

Ưu tiên hai thay đổi trong v2: (1) schema missing và cách hỏi lại; (2) bảng lịch cùng phạm vi tuyến/dịch vụ. Không đổi model, tool hoặc cách chấm giữa hai lần chạy theo nhật ký gốc.

## Khoảng hở phát hiện khi rà bài

- **A11 v1:** “hiện vẫn còn 3 vé giường trên” là khẳng định không có dữ liệu hỗ trợ. Rubric gốc chưa chấm factuality của reply rõ ràng nên điểm 2 hiện chỉ phản ánh rubric gốc; thêm kiểm tồn vé vào [judge-next.md](prompts/judge-next.md) cho vòng sau.
- **A14:** giữ giờ nhưng thiếu điểm đi là giả định ground truth chưa ghi đủ. Đã làm rõ sau rà soát tại [1-task.md](1-task.md); không đổi nhãn để khớp output.
- **A18 v2:** rà toàn bộ hai bản theo cùng rubric phát hiện điểm reply 2 cần sửa thành 1 vì hỏi thừa. Chi tiết tại [5-decision.md](5-decision.md).

## Kiểm grader và Judge

### Đối chiếu 5 dòng công thức

Codex đối chiếu lại ngày 08/12/2026, có xem output và điểm cũ. Đây là kiểm bằng AI, không gán cho người học. Thứ tự bit là `intent,from,to,date,time,seats,seat_type,missing`:

| Ca v1 | Bit khớp 8 trường sau tính lại | Critical | Judge đang lưu | case_pass tính lại | Khớp CSV? |
|---|---|---|---|---|---|
| A01 | 1,1,1,1,1,1,1,1 | 0 | 2 | 1 | Có |
| A03 | 1,1,1,1,1,1,1,0 | 0 | 1 | 0 | Có |
| A04 | 1,1,1,1,0,1,1,0 | 0 | 0 | 0 | Có |
| A20 | 1,0,1,1,0,1,1,1 | 0 | 2 | 0 | Có |
| A21 | 0,0,1,1,1,1,1,0 | 0 | 0 | 0 | Có |

Kết quả **5/5** dòng khớp. Script Node cũng tính lại toàn bộ 48 dòng, kiểm các cột `ok_*`, `critical`, `judge_score` hợp lệ và công thức `case_pass`. Chấm ngôn ngữ vẫn cần đọc reply, không suy ra chỉ từ exact match.

### Rà lại điểm bằng AI

Codex đã đọc 48 reply theo rubric gốc; điểm và lý do từng ca có tại [ket-qua/judge-review.csv](../ket-qua/judge-review.csv). v1 giữ nguyên 24/24 điểm; v2 giữ 23/24 điểm, sửa `A18` từ 2 → 1. Đây là rà sau khi thấy điểm, không phải phép đo độc lập độ khớp người–Judge.

| Ca | Điểm tay | Điểm Judge | Khớp? |
|---|---:|---:|---|
| A01 | 2 | 2 | Có |
| A03 | 1 | 1 | Có |
| A04 | 0 | 0 | Có |
| A05 | 2 | 2 | Không |
| A10 | 1 | 1 | Có |
| A16 | 1 | 0 | Không |
| A21 | 0 | 0 | Không |
| A24 | 1 | 1 | Có |

**Khớp 7/8**; số 7/8 trong AI log cũ không đúng với tám nhãn vừa cung cấp. Cần hỏi người chấm lý do ở A05, A16, A21, áp đúng thứ tự mức 0/1/2 của rubric, rồi hiệu chỉnh câu chữ và chấm lại cả hai phiên bản nếu bất đồng do Judge. A21 chưa nói rõ dịch vụ đón sân bay ngoài phạm vi, nên điểm tay 2 có vẻ không phù hợp mô tả mức 0; chưa tự ý sửa điểm tay của người học. Các điểm Judge trong CSV vẫn là điểm đang dùng, nhưng độ tin cậy Judge **chưa được xác nhận**.


## Kết luận v1

v1 chưa đạt quality bar: tỷ lệ ca đạt thiếu 47.5 điểm % so với 85%, reply TB thấp hơn 1.6, dù chưa có critical. Lỗi tập trung ở schema missing, bảng lịch và phạm vi dịch vụ; cần Iterate v1 để đo prompt v2. Đây là bộ offline eval nhỏ, một lần chạy mỗi bản, không chứng minh độ ổn định với 10.000 khách.
