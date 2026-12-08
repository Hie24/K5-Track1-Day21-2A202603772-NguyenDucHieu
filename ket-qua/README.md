# Kết quả chạy

Chỉ tạo `v1.csv` sau khi đã commit `3-rubric.md`. Sau khi sửa prompt, tạo `v2.csv`. Mỗi file cần output và các cột điểm; dùng cùng dataset, model và cách chấm để so sánh. Không đưa dữ liệu khách thật vào repo.

Header gợi ý cho `v1.csv` và `v2.csv` (bài A; bài B hoặc C đổi tên trường cho khớp đặc tả của bạn):

```text
id,intent,from,to,date,time,seats,seat_type,missing,reply,ok_intent,ok_from,ok_to,ok_date,ok_time,ok_seats,ok_seat_type,ok_missing,critical,judge_score,case_pass
```

`ok_*` là 0/1 so với ground truth; `critical` là 1 nếu reply có lỗi nghiêm trọng đã kiểm tay; `judge_score` là 0/1/2; `case_pass` là 1 khi mọi `ok_*` bằng 1, `critical` bằng 0 và `judge_score` từ 1 trở lên.

## Dấu vết rà soát ngày 08/12/2026

- `v1.csv`: giữ nguyên output và điểm đã lưu.
- `archive/v2-original.csv`: bản sao nguyên vẹn của v2 trong thư mục làm việc trước khi rà điểm. Nội dung khớp bản ở Git `199668f` sau chuẩn hóa xuống dòng LF/CRLF của Windows.
- `v2.csv`: giữ nguyên output, chỉ sửa `judge_score` của A18 từ 2 → 1 vì hỏi thêm giờ/số vé ngoài `missing`. `case_pass` vẫn 1. Điểm reply TB là 47/24 ≈ 1.96.
- `judge-review.csv`: 48 dòng điểm cũ/điểm sau rà và lý do theo rubric gốc; `review_type=AI_posthoc_2026-12-08` biểu thị Codex có xem điểm cũ. Không phải kết quả kiểm mù người–Judge.

Các CSV v1/v2 chỉ chứa A01–A24. A25/A26 thuộc dataset v1.1, dùng từ lần chạy sau. Không sửa reply để làm tăng điểm.
