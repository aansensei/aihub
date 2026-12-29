# Nhiệm vụ: rà và sửa tiếp UI của AI HUB

Repo: `E:\aihub` (GitHub `aansensei/aihub`). Web thật: https://aansensei.dev/aihub/

Đọc trước: `AGENTS.md`, `PROMPT.md`, `docs/design/`, phần cuối `docs/PROGRESS.md`. Chạy `git pull --ff-only` trước khi sửa.

Giữ hướng A đã được AanSensei chọn: dải trời ngắn, một cột giấy, một bài dẫn, hai bài phụ, các dòng tin kẻ mảnh. Không đổi hướng thiết kế.

## Luật

- Không điều khiển chuột, bàn phím, màn hình. Playwright chạy headless.
- Không chạy `npm run ingest`, không scrape, không sửa tay file trong `data/`.
- Không bịa dữ liệu hay tóm tắt.
- Comment theo `AGENTS.md`. Không dùng gạch ngang dài.
- Một author và committer: An Nguyen <nguyencaothienan937@gmail.com>. Không thêm `Co-Authored-By` hay chữ ký AI.
- Không force push. Không commit `docs/CHAT.md`, `docs/design/`, `ai-hub/`, `PROMPT_GROK_AI_HUB.md`.

## Việc cần làm

1. Chụp mọi trang trên web thật: desktop 1366x860, tablet 768x1024, mobile 390x844, cả ngày lẫn đêm, tiếng Việt và tiếng Anh. Lưu vào `test-results/`.
2. **Mở từng ảnh ra xem** và lập danh sách lỗi trước khi sửa, gồm cả lỗi không có trong prompt này: lệch hàng, khoảng cách chật hoặc quá rộng, chữ bị cắt, vùng bấm nhỏ hơn 44px, phân cấp yếu.
3. Bấm thử menu "Thêm", Ctrl+K, lưu bài, so sánh model, bộ lọc Radar và Paper, nút đổi ngôn ngữ và ngày đêm. Chụp cả trạng thái đang mở.
4. Các điểm đã biết là còn yếu:
   - `/models`: dòng thời gian kéo ngang dày đặc, khó so sánh, thẻ thứ tư bị cắt mà không có dấu hiệu còn nội dung.
   - `/search`: form trơ trọi, chưa có kết quả gợi ý hay trạng thái trống.
   - `/sources`: bảng dài, chưa nêu nguồn lỗi lên đầu.
   - Trang chủ: bài phụ không có tóm tắt làm hai cột lệch nhau.
   - Mobile: trang hiện tại nằm trong menu "Thêm" thì thanh dưới không đánh dấu gì.
5. Icon header nằm ở `src/components/Icons.tsx` (đêm, ngày, ngôn ngữ). Vẽ lại đẹp hơn theo phong cách đài quan sát, giữ `viewBox="0 0 24 24"`, `currentColor`, màu nhấn `var(--lamp)`, giữ `aria-label` và `title` trên nút. Không lấy bộ icon có sẵn.
6. Sau mỗi đợt sửa, chụp lại và so với ảnh trước.

## Điều kiện xong

- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` đều xanh.
- `AIHUB_PAGES=1 npm run build`, `node scripts/prepare-pages.mjs`, `node scripts/check-pages.mjs` đều xanh.
- Không tràn ngang từ 360px, không có lỗi console.
- Tự commit và push lên `main`, đợi workflow `ci` và `pages` xanh, mở web thật kiểm lại.
- Báo cáo bằng tiếng Việt: đã sửa gì, kèm ảnh trước và sau, còn gì chưa đạt.
