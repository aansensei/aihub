# AI HUB

Đọc theo thứ tự trước khi làm:

1. `PROMPT.md`: yêu cầu đầy đủ và điều kiện DONE.
2. `docs/CHAT.md`: bối cảnh và các quyết định từ cuộc trò chuyện đã sinh ra prompt.
3. `docs/design/`: hai design system bắt buộc.
4. `docs/PROGRESS.md` nếu đã có: làm tiếp từ đó.

## Quy tắc

- Gọi người dùng là **AanSensei**, trả lời bằng tiếng Việt.
- `README.md` và description của repo GitHub viết hoàn toàn bằng tiếng Anh.
- Không điều khiển máy (chuột, bàn phím, màn hình), không bật cửa sổ, âm thanh hay thông báo. Chi tiết ở mục 0 của `PROMPT.md`.
- Không hardcode, log hay commit secret.
- Được commit và push lên `origin` (repo `aansensei/aihub`, đang public), không force push. Mỗi commit chỉ có một author và committer là An Nguyen theo git config của repo. Không thêm dòng `Co-Authored-By` hay chữ ký của bất kỳ AI hay công cụ nào.
- Thu thập dữ liệu (scrape, RSS, API) chỉ chạy trong GitHub Actions, không chạy trên máy AanSensei.
- Không dùng gạch ngang dài làm dấu câu trong chữ viết, comment và commit message.
- Comment theo đúng mục "Cách viết comment" bên dưới.

## Cách viết comment

Viết như một technical note: ngắn, dễ hiểu, bằng tiếng Anh. Dấu comment theo ngôn ngữ của file:

| Ngôn ngữ hoặc file | Một dòng | Nhiều dòng hoặc doc |
|---|---|---|
| TypeScript, JavaScript, Java, C, C++, Go, Rust | `// note` | `/** note */` cho hàm và kiểu được export |
| JSX, TSX (bên trong markup) | `{/* note */}` | `{/* note */}` |
| Python | `# note` | `"""Docstring."""` |
| PowerShell | `# note` | `<# note #>` |
| Bash, YAML, TOML, `.env`, `.gitignore`, Dockerfile | `# note` | nhiều dòng `#` |
| SQL, Lua | `-- note` | `/* note */` (SQL), `--[[ note ]]` (Lua) |
| CSS, SCSS | `/* note */` | `/* note */` |
| HTML, XML, SVG, Markdown | `<!-- note -->` | `<!-- note -->` |
| JSON | không có comment | ghi chú vào README |

Quy tắc nội dung:

- Một dấu cách sau dấu comment. Ưu tiên một dòng, tối đa ba dòng cho một ý.
- Nói **vì sao** hoặc ràng buộc mà đọc code không thấy. Không lặp lại điều code đã nói.
- Mô tả hành vi hiện tại, không kể lịch sử sửa (không "changed", "added", "new", "old").
- Không dòng kẻ trang trí, không emoji, không gạch ngang dài, không để code bị comment lại.

```ts
// arXiv allows one request every 3 seconds.
await sleep(3000);
```

```python
# Feed dates have no timezone, treat them as UTC.
published = published.replace(tzinfo=timezone.utc)
```

Không viết như này:

```ts
// ===== FETCH SECTION =====
// Changed: now we added a new delay here to fix the old bug
```
