# Nhật ký Kỹ thuật AI – Tâm (ClubHub)

> Cá nhân. Ít nhất một mục mỗi tuần. Mục đích: chứng minh tôi đã định hướng, kiểm tra và hiểu công việc của agent.
> Ghi chú: các chỗ đánh dấu **[bổ sung]** là chi tiết tôi cần tự điền từ trí nhớ hoặc từ bản `/export` của phiên.

---

### 29/11 – Lab 2 Phần A: Phỏng vấn → PRD
- **Mục tiêu:** dùng Claude Code đóng vai product manager để phỏng vấn nhóm, rồi viết PRD từ `docs/problem-statement.md`.
- **Prompt chính:**
  > Đọc docs/problem-statement.md. Đóng vai một product manager giàu kinh nghiệm. Phỏng vấn chúng tôi để viết PRD cho sản phẩm này. Mỗi lần chỉ hỏi MỘT câu, tối đa 10 câu, bắt đầu từ những điều chưa rõ quan trọng nhất. Không đề xuất tính năng cho đến khi bạn hiểu người dùng và khó khăn của họ.
- **Agent đã làm gì:** hỏi 10 câu; từ câu trả lời, xác định 3 khó khăn chính (P1 đăng ký trùng, P2 vượt số chỗ, P3 tổng hợp đăng ký/tham dự tốn thời gian); viết `docs/prd.md` v0.1 (PR #1).
- **Tôi đã kiểm tra gì:** đọc lại PRD v0.1 và đối chiếu với yêu cầu M1 của Lab 2 (4–6 story Must, tiêu chí Given/When/Then, mục Ngoài phạm vi).
- **Chỗ sai / chỗ tôi đã sửa:**
  - PRD v0.1 viết thành **17 yêu cầu chức năng (F1–F17)**, không có user story và tiêu chí Given/When/Then → chưa đạt M1.
  - **Phạm vi quá lớn** cho 7 tuần bán thời gian: đăng nhập Google, 4 vai trò, quy trình duyệt sự kiện, check-in QR. Câu trả lời của tôi trong phỏng vấn đã kéo phạm vi lên, và agent chép đúng như vậy chứ không cảnh báo.
  - Viết lại thành **PRD v1** (PR #2): 6 story Must (US-01 → US-06) bám đúng P1–P3; chuyển QR, duyệt sự kiện, quản lý CLB xuống Should; đăng nhập Google xuống Could; giảm từ 4 vai trò xuống 2.
- **Điều tôi học được:** agent làm người phỏng vấn rất tốt để tìm chỗ chưa rõ, nhưng **không tự cắt phạm vi** – việc cắt phạm vi phải do con người quyết định.

---

### 29/11 – Lab 2 Phần B: CLAUDE.md
- **Mục tiêu:** viết file ngữ cảnh để agent tuân theo công nghệ, lệnh, cấu trúc và quy tắc của dự án.
- **Cách làm:** soạn `CLAUDE.md` (bản nháp do Claude viết theo PRD, tôi rà soát), rồi cập nhật lại khi PRD đổi sang v1.
- **Nội dung quan trọng nhất tôi giữ lại:** mục *Quy tắc nghiệp vụ không được vi phạm* – ràng buộc unique `userId + eventId` (chống P1) và **kiểm tra chỗ trống + ghi đăng ký trong cùng một giao dịch** (chống P2 khi nhiều người bấm cùng lúc).
- **Tôi đã kiểm tra gì:** CLAUDE.md khớp với PRD v1 (không còn vai trò trưởng CLB, trạng thái chờ duyệt, QR); dưới 150 dòng.
- **Điều tôi học được:** quy tắc nào cũng phải viết thành câu cụ thể agent làm theo được ("dùng `prisma.$transaction`"), không viết chung chung ("đảm bảo toàn vẹn dữ liệu").

---

### 30/11 – Lab 2 Phần C: Dựng khung dự án + CRUD Event (US-02)
- **Mục tiêu:** khung dự án client + server chạy được, CRUD cho Event theo US-02, chưa làm đăng nhập.
- **Prompt chính:** yêu cầu dựng khung theo CLAUDE.md, cài CRUD 5 endpoint, lỗi 400 tiếng Việt theo tiêu chí US-02, **chưa làm đăng nhập** (dùng 1 tài khoản ORGANIZER tạo bằng seed, ghi TODO chỗ cần kiểm tra quyền), tạo `.env.example` và `.gitignore`; cho xem kế hoạch trước.
- **Agent đã làm gì** (theo lịch sử commit):
  - `d11abf8` Khung monorepo: npm workspaces, TypeScript strict, Prisma 6 + SQLite với 3 bảng User / Event / Registration (`@@unique` userId+eventId), seed 1 ORGANIZER (mật khẩu băm bcrypt), `app.ts` tách khỏi `listen`, Vite proxy `/api` sang cổng 3000, ESLint, README.
  - `c7788a9` CRUD Event: 5 endpoint, validation bằng zod với thông báo tiếng Việt, 404 khi không tìm thấy, **409 khi giảm số chỗ dưới số đã đăng ký** (kiểm tra và ghi trong một giao dịch serializable), đánh dấu `TODO(US-01)` ở mọi chỗ cần kiểm tra đăng nhập/quyền.
  - `ef08061` Bổ sung vào CLAUDE.md các lệnh tạo `.env`, seed và kiểm tra kiểu.
  - `9426dd8` Thêm quy tắc: sự kiện mới phải bắt đầu sau thời điểm hiện tại (chỉ khi tạo, không áp khi sửa); hiện popup khi lưu thành công/thất bại; **thêm 2 tiêu chí chấp nhận vào US-02 trong PRD**.
  - `6bf6ecb` Kiểm tra thời gian ngay trên form khi nhập; nút Lưu bị khóa cho đến khi sửa xong; server vẫn kiểm tra lại khi lưu.
- **Tôi đã kiểm tra gì:**
  - Chạy `npm run dev`, mở http://localhost:5173 – trang "Sự kiện" hiện, CSDL trống.
  - Checklist US-02: tên trống · giờ kết thúc trước giờ bắt đầu · hạn đăng ký sau giờ bắt đầu · số chỗ 0 hoặc 600 · sửa · xóa · F5 dữ liệu còn. **[bổ sung: kết quả từng mục]**
  - `.env` và file `.db` **không** bị đưa vào Git (chỉ có `.env.example`).
- **Chỗ sai / chỗ tôi đã sửa:**
  - **[bổ sung: kế hoạch ban đầu của agent có gì tôi yêu cầu đổi?]**
  - **[bổ sung: lý do thêm quy tắc "sự kiện mới phải bắt đầu sau hiện tại" và popup – tôi yêu cầu, hay agent đề xuất?]** Lưu ý: agent đã **tự sửa PRD** để thêm 2 tiêu chí. Thay đổi phạm vi phải do nhóm quyết định và ghi trong mô tả PR.
  - **Điểm cần xem lại:** xóa sự kiện sẽ **xóa luôn toàn bộ đăng ký** (cascade). PRD chưa quy định trường hợp này; xóa một sự kiện đã có người đăng ký có thể làm mất dữ liệu mà sinh viên không được báo. Cần quyết định: chặn xóa khi đã có đăng ký, hay giữ như hiện tại.
  - **Quy trình Git chưa đúng:** nhánh `feat/scaffold` và `feat/us-02-event-crud` đã push nhưng **chưa mở PR và chưa gộp vào main**; `feat/us-02-event-crud` còn gộp thẳng `feat/scaffold` vào. Lần sau: mỗi việc một nhánh từ `main`, mở PR và gộp xong rồi mới làm việc tiếp theo.
  - PR khung dự án rất lớn (~6.400 dòng, phần lớn là `package-lock.json`). Khi review chỉ cần đọc kỹ phần code trong `client/src`, `server/src`, `server/prisma`.
- **Điều tôi học được:** giao diện đơn giản là đúng ở giai đoạn này – mục tiêu là luồng giao diện → API → CSDL chạy thật, có kiểm tra dữ liệu thật; làm đẹp để Buổi 6. **[bổ sung: một câu của riêng chị]**

---

## Phản tư cuối kỳ (Buổi 10, khoảng 1 trang)
1. Cách bạn làm việc với agent đã thay đổi như thế nào từ Buổi 1 đến Buổi 9?
2. Một tình huống agent giúp bạn tiết kiệm nhiều thời gian, và một tình huống nó làm bạn mất thời gian.
3. Những phần nào của sản phẩm bạn có thể giải thích từng dòng? Những phần nào không, và vì sao?
4. Các quy tắc cá nhân của bạn khi dùng coding agent từ nay về sau (3–5 quy tắc).
