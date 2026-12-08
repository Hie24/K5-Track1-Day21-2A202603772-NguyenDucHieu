# Bằng chứng kiểm bài

Các bảng được chuẩn bị khi rà bài ngày 08/12/2026. Người học đã cung cấp tám điểm tay và năm trạng thái soát chéo. Ô trống ở `human_reason` hoặc các cột đáp án soát chéo biểu thị chưa có dữ liệu chi tiết, không phải điểm 0.

| File | Nội dung | Người thực hiện / trạng thái |
|---|---|---|
| `formula-check.csv` | Đối chiếu lại 5 dòng công thức từ v1 | Codex rà có xem điểm; 5/5 dòng khớp |
| `human-judge-check.csv` | Input, expected intent/missing, reply và 8 điểm tay v1; không kèm điểm Judge | Nguyễn Đức Hiếu: 5/8 khớp Judge; thiếu lý do cho ba bất đồng A05/A16/A21 |
| `peer-review.csv` | Input của 5 ca, người soát và kết quả khớp/không khớp | Đức Minh: 3/5 khớp; A17/A23 chưa có đáp án từng trường |
| `../../ket-qua/judge-review.csv` | Điểm cũ, điểm sau rà và lý do của cả 48 reply | Codex rà sau khi thấy điểm; không phải nhãn tay độc lập |

Nhãn tay theo đúng thứ tự A01, A03, A04, A05, A10, A16, A21, A24 là `2-1-0-1-1-1-2-1`; so với Judge, khớp 5/8. Soát chéo theo thứ tự A11, A16, A17, A20, A23 là `khớp, khớp, không khớp, khớp, không khớp`. Không tái dựng con số 7/8 hoặc 5/5 của log cũ. Cần lý do chấm tay ở ba ca bất đồng và câu trả lời Đức Minh thực tế đã điền ở hai ca không khớp. Với kiểm mới, người chấm chấm trước khi mở điểm Judge; bạn cùng lớp tự giải trước khi so ground truth.

Sau khi nhập, chạy từ thư mục repo:

```powershell
node scripts/kiem_bai_node.mjs
```

Script tính độ khớp 8 nhãn tay với Judge, liệt kê mã ca soát chéo không khớp, và tách lỗi tự động khỏi trạng thái cần xử lý. Khi có đáp án từng trường của Đức Minh, so với ground truth và ghi cụ thể khác biệt trong `review_note`; trạng thái khớp/không khớp tự nó chưa cho biết trường nào sai. Khớp dưới 6/8 cần làm rõ và hiệu chỉnh Judge nếu cần; bất đồng ground truth cần đọc và giải quyết, không chỉ lấy đa số. Không suy từ việc có đủ ô đã điền rằng quy trình kiểm mù đã được xác thực.

## Kết quả kiểm kỹ thuật ngày 08/12/2026

- Node kiểm đủ 26 ca/6 nhóm, hai bản cùng 24 ca; các cột exact match và case_pass đều đúng; 15 ca cải thiện, 0 regression; quyết định Ship.
- Rà bằng AI xác nhận 0 critical theo định nghĩa gốc. Regex không gắn cờ reply nào; điều này không thay cho kiểm ngữ nghĩa.
- Kiểm riêng parser CSV với BOM, CRLF, dấu phẩy/ngoặc kép và xuống dòng trong ô; bắt được trường hợp chưa đóng ngoặc hoặc thừa cột.
- Sáu tình huống quyết định giả định trong rubric đều cho đúng một nhánh.
- Đối chiếu Git xác nhận prompt App v1/v2, Judge gốc và v1.csv không đổi; v2 chỉ đổi một điểm Judge, không đổi output; dataset chỉ đổi rationale A14, giữ nguyên input và nhãn mong đợi.
- `git diff --check` đạt. Script Node trả mã 2 vì hai bảng người học chưa có dữ liệu thực tế; không báo “sẵn sàng nộp” khi thiếu bằng chứng.
- Chưa chạy được script Python gốc vì `py` báo `No installed Python found!`; không cài phần mềm hệ thống trong lượt rà này.
