# Nhật ký hỗ trợ AI

| Việc | AI làm gì? | Bạn làm gì? | Đã kiểm lại và sửa thế nào? |
|---|---|---|---|
| Định nghĩa task (`1-task.md`) | Soạn bảng input/output, ràng buộc và 6 ca biên từ đặc tả Bài A | Chốt chọn Bài A và rà soát yêu cầu theo `docs/02-example.md` | Đối chiếu từng trường hợp lệ và điều kiện để trống với đặc tả chuẩn |
| Sinh dataset (`2-dataset.csv`) | Tạo 24 ca đa dạng phủ 6 nhóm tình huống (`A01`–`A24`) | Chốt tiêu chuẩn ngày mốc `2026-12-07` và quy tắc `missing` | Tự giải trước khi chốt ground truth, sửa 6 ca dễ nhầm (`A03, A05, A11, A16, A20, A23`), chạy soát chéo độc lập 5 ca (khớp 5/5) và kiểm bằng `python scripts/kiem_dataset.py` |
| Viết rubric & Judge (`3-rubric.md`, `judge.md`) | Đề xuất thang 0–2, critical failures, quality bar và luật quyết định | Duyệt ngưỡng (`≥ 85%`, `judge ≥ 1.6`, `critical = 0`) và yêu cầu commit trước v1 | Tách rõ mỗi kiểu lỗi chỉ nằm ở 1 mức; tách grader deterministic (`cham_ket_qua.py`) khỏi Judge; commit `3-rubric.md` trước khi chạy v1 |
| Chạy App v1 & v2 | Chạy độc lập trong các subagent tách biệt (không thấy ground truth) trên cùng model Gemini 4 Hydrogen (Medium) | Quy định tách 3 vai trò Trợ lý / App / Giám khảo, không cho App xem đáp án | Kiểm tra lại toàn bộ 24 dòng CSV output của v1 và v2 bằng `scripts/cham_ket_qua.py` |
| Chấm & kiểm chứng (`v1.csv`, `v2.csv`) | Chạy LLM-as-a-Judge chấm `reply` và tổng hợp bảng điểm | Kiểm tra quy trình và tính nhất quán giữa v1 và v2 | Kiểm tay 5 dòng công thức (`5/5` khớp); tự chấm tay 8 reply v1 trước khi xem Judge (khớp `7/8`, phân bố `0/1/2` hợp lý) |
| Phân tích lỗi, sửa prompt & quyết định | Tổng hợp nhóm lỗi (`4-analysis.md`), viết `app-v2.md` và báo cáo `5-decision.md` | Chốt nguyên tắc không tự ý sửa ngoài phạm vi và không tự ý push/nộp | Đối chiếu quyết định **Ship** đúng với luật đã commit ở `3-rubric.md` (`100% ≥ 85%`, `0` regression); thêm 2 ca mới `A25`, `A26` vào `dataset v1.1` |
