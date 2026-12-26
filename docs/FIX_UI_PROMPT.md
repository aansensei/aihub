# Nhiệm vụ: sửa UI của AI HUB

Web thật: https://aansensei.dev/aihub/ (trang tệ nhất: https://aansensei.dev/aihub/digest/).
AanSensei xem và thấy giao diện rất kỳ. Sửa đến khi đạt mục "Điều kiện xong", không dừng giữa chừng để hỏi việc thường.

Đọc trước: `AGENTS.md`, `PROMPT.md`, `docs/design/`, `docs/PROGRESS.md`.

## Luật

- Không điều khiển chuột, bàn phím, màn hình. Không bật cửa sổ hay âm thanh. Playwright chạy headless.
- Không chạy `npm run ingest`, không scrape, không gọi API thu thập trên máy. Chỉ dùng catalog đã commit trong `data/`.
- Comment theo `AGENTS.md`. Không dùng gạch ngang dài.
- Một author và committer: An Nguyen <nguyencaothienan937@gmail.com>. Không thêm `Co-Authored-By` hay chữ ký AI.
- Không force push. Không commit `docs/CHAT.md`, `docs/design/`, `ai-hub/`, `PROMPT_GROK_AI_HUB.md`.
- Không bịa dữ liệu hay tóm tắt. Thiếu trường nào thì ẩn hoặc ghi không rõ.

## Lỗi đã thấy trên web thật (2026-12-25, desktop 1440 và mobile 393)

### P0: vỡ rõ ràng

1. **Vỡ dấu tiếng Việt ở tiêu đề**: "Bản tin tuần", "Nguồn", "Tìm kiếm" hiện dấu rời khỏi chữ.
   Nguyên nhân: `--title` và `--read` trong `src/app/globals.css` khai "Playfair Display SC" và "Source Serif 4" nhưng không có `@font-face`, nên rơi về Georgia.
   Sửa: self host đúng font (subset latin và vietnamese, kèm file license OFL). Nếu "Playfair Display SC" thiếu glyph tiếng Việt thì dùng "Playfair Display". Kiểm bằng chuỗi "Bản tin tuần Nguồn Tìm kiếm Đài Quan Sát ề ỗ ự".
2. **Số kiểu cũ của Georgia**: "60" ở `/models` đọc như "6o". Dùng `font-variant-numeric: lining-nums`.
3. **Cảnh nền**: đài quan sát hiện thành hình chữ nhật trơn, đảo bay là khối thô, mây bị cắt ngang thành một dải phẳng lộ ra sau nội dung (thấy rõ ở `/search`, `/trends`).
   Sửa art trong `scripts/make_art.py` và CSS `.scene` để ra đúng tinh thần Van Gogh và Mucha của design system. Nền không được cạnh tranh với chữ. Kiểm cả ngày lẫn đêm, ở 900px và 1200px chiều cao.

### P0: trang `/digest`

4. Là một bức tường chữ, không có phân cấp. Cả câu dài bị dùng làm tiêu đề.
   Sửa: tiêu đề là tên bài gốc (nối với item theo URL nếu card radar không có title), câu vấn đề hiển thị cỡ chữ đọc bên dưới.
5. Trích dẫn lặp y nguyên tiêu đề, vì phép so sánh trong `DigestClient.tsx` lệch nhau một dấu chấm. So sánh sau khi chuẩn hóa khoảng trắng và dấu câu.
6. Mục "Năm thứ đáng đọc" liệt kê 12 model Hugging Face vô danh. Phải đúng 5 mục, chọn từ nhiều loại (paper, blog, model của hãng lớn, công cụ), có dòng mô tả và ngày.
7. "Bản tin tuần" chứa bài cũ (ví dụ sự cố ChatGPT ngày 20 tháng 3). Chỉ lấy 7 ngày gần nhất, hiện khoảng ngày ở đầu trang.
8. Radar trong digest gần như toàn NVIDIA. Tối đa 2 mục mỗi công ty.
9. Link "Nguồn" trơn và nút "Xuất Markdown" kéo dài hết chiều ngang. Làm thành hành động gọn, đặt ở đầu trang.

### P1: toàn site

10. **Trang chủ**: tiêu đề hero chiếm hết màn hình. Giới hạn cỡ chữ và số dòng. Chòm sao đang là một hình vuông, nhãn đè lên nhau: bố trí lại cho ra chòm sao, nhãn không chồng ở mọi bề rộng.
11. **Nav mobile**: 10 nút xếp 2 hàng che nội dung. Còn 4 mục chính và nút "Thêm" mở sheet.
12. **`/papers`**: trang cao hơn 30.000px. Phân trang hoặc tải thêm, 20 mục mỗi lần.
13. **`/radar`**: cột phải gần như trống, chỉ có chữ "Trích dẫn" và link. Bỏ cột đó hoặc cho nó nội dung thật.
14. **`/sources`**: thời gian đang là chuỗi ISO thô. Định dạng dễ đọc.
15. **`/trends`**: "giảm -93" thừa dấu trừ. Khi tuần trước thiếu dữ liệu thì ghi rõ thay vì "tăng +241".
16. **`/tech` và `/papers`**: con số khổng lồ đứng một mình chiếm chỗ. Thu lại thành dòng đếm cạnh tiêu đề.
17. Ngày trên thẻ bài hiển thị theo UTC. Giữ `timeZone: "UTC"` để không lỗi hydration.

Sau khi sửa các mục trên, tự rà thêm `/saved`, `/item/?id=...`, trang 404, Ctrl+K, chế độ đêm và reduced motion.

## Cách làm

1. Chụp ảnh "trước" của mọi trang (desktop 1440, mobile 393, ngày và đêm) vào `test-results/` (đã gitignore).
2. Sửa theo thứ tự P0 rồi P1. Nếu chia cho nhiều agent thì không để hai agent sửa cùng một file.
3. Sau mỗi đợt, chụp lại và **mở ảnh ra xem**. Test xanh không có nghĩa là giao diện đẹp.
4. Cho một agent critic chấm từng trang theo design system, sửa đến khi mọi trang được ít nhất 9/10. Ghi điểm thật vào `docs/PROGRESS.md`, không tự nâng điểm.

## Điều kiện xong

- Cả 17 lỗi đã sửa, có ảnh sau khi sửa trong `docs/screenshots/`.
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` đều xanh.
- `AIHUB_PAGES=1 npm run build`, rồi `node scripts/prepare-pages.mjs` và `node scripts/check-pages.mjs` đều xanh.
- Không có lỗi console ở các múi giờ UTC, America/New_York, Asia/Ho_Chi_Minh.
- **Tự commit và push** lên `main`, không cần hỏi lại. Đợi workflow `ci` và `pages` xanh, rồi mở web thật kiểm lại digest và trang chủ.
- Nếu không ghi được `.git` hay không gọi được GitHub, ghi rõ vào `docs/BLOCKERS.md` và báo AanSensei, không báo là đã push.
- Báo cáo cuối bằng tiếng Việt: đã sửa gì, còn gì chưa đạt.
