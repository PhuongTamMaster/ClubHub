# PRD – ClubHub (v1)

> Phiên bản: 1.0 · Ngày: 2026-11-29 · Nguồn: `docs/problem-statement.md` + phỏng vấn nhóm (10 câu)
> Viết cho cả con người và coding agent. Mọi thay đổi phạm vi phải cập nhật file này.

## 1. Mục tiêu
ClubHub giúp ban tổ chức sự kiện của CLB sinh viên Đại học FPT nhận đăng ký **không trùng lặp, không vượt số chỗ**, và xem ngay **số đăng ký so với số tham dự** – thay cho Google Form + Sheet đang dùng.

## 2. Vấn đề cần giải quyết
| # | Khó khăn (đã xác nhận qua phỏng vấn) | Nguyên nhân | Story giải quyết |
|---|----------|-------------|------|
| P1 | Đăng ký trùng lặp | Một người gửi form nhiều lần | US-04 |
| P2 | Vượt quá số chỗ | Google Form không tự đóng khi hết chỗ | US-04 |
| P3 | Tổng hợp số đăng ký và số tham dự tốn thời gian | Dữ liệu rải rác giữa Form và Sheet | US-06 |

> ⚠️ Còn thiếu bằng chứng định lượng (số giờ mất mỗi sự kiện, số đăng ký trùng). Bổ sung trước Buổi 6.

## 3. Người dùng & vai trò
| Vai trò | Là ai | Được làm gì |
|------|-------------|------------------|
| Khách | chưa đăng nhập | xem trang đăng nhập / đăng ký tài khoản |
| **Sinh viên** (`MEMBER`) | sinh viên FPT có email @fpt.edu.vn | xem sự kiện, đăng ký, hủy đăng ký |
| **Ban tổ chức** (`ORGANIZER`) | thành viên ban chủ nhiệm CLB | tất cả quyền của Sinh viên + tạo, sửa, xóa sự kiện **của mình**, xem danh sách đăng ký, đánh dấu tham dự |

Tài khoản Ban tổ chức được cấp bằng dữ liệu khởi tạo (seed); trong v1 không có màn hình quản trị.

## 4. Thước đo thành công
- **G1:** 0 đăng ký trùng và 0 trường hợp vượt số chỗ, kể cả khi nhiều người đăng ký cùng lúc.
- **G2:** Ban tổ chức tạo xong một sự kiện trong dưới 2 phút.
- **G3:** Ban tổ chức xem được số đăng ký, số tham dự và tỉ lệ tham dự của một sự kiện mà không cần tổng hợp tay.
- **G4 (thử nghiệm thật):** ít nhất 1 CLB dùng ClubHub cho 1 sự kiện thật trước Demo Day.

## 5. User story & tiêu chí chấp nhận
Mức ưu tiên MoSCoW: **Must** / **Should** / **Could** / **Won't** (trong học phần này).

### US-01 (Must) – Tạo tài khoản và đăng nhập
**Là** sinh viên FPT, **tôi muốn** tạo tài khoản bằng email trường và đăng nhập, **để** hệ thống biết tôi là ai khi đăng ký sự kiện.
- **Given** tôi nhập email không có đuôi `@fpt.edu.vn`, **when** tôi bấm Tạo tài khoản, **then** tôi thấy "Chỉ chấp nhận email @fpt.edu.vn" và không có tài khoản nào được tạo.
- **Given** email đã có tài khoản, **when** tôi tạo tài khoản lần nữa với email đó, **then** tôi thấy "Email đã được sử dụng".
- **Given** tôi nhập sai mật khẩu, **when** tôi bấm Đăng nhập, **then** tôi thấy "Email hoặc mật khẩu không đúng" và vẫn ở trang đăng nhập.
- **Given** tôi chưa đăng nhập, **when** tôi mở trang danh sách sự kiện, **then** tôi được chuyển đến trang đăng nhập.

### US-02 (Must) – Ban tổ chức tạo và quản lý sự kiện
**Là** ban tổ chức, **tôi muốn** tạo, sửa và xóa sự kiện của CLB, **để** sinh viên có thể đăng ký.
- **Given** tôi là ORGANIZER, **when** tôi tạo sự kiện với đủ: tên, tên CLB, thời gian bắt đầu, thời gian kết thúc, địa điểm, số chỗ (1–500), hạn đăng ký, **then** sự kiện được lưu và hiện trong danh sách sự kiện.
- **Given** tên sự kiện để trống, **when** tôi bấm Lưu, **then** tôi thấy "Tên sự kiện là bắt buộc" và không có gì được lưu.
- **Given** hạn đăng ký sau thời gian bắt đầu, hoặc thời gian kết thúc trước thời gian bắt đầu, **when** tôi bấm Lưu, **then** tôi thấy thông báo lỗi tương ứng và không có gì được lưu.
- **Given** tôi tạo sự kiện mới có thời gian bắt đầu không sau thời điểm hiện tại (theo đồng hồ của máy chủ), **when** tôi bấm Lưu, **then** tôi thấy "Thời gian bắt đầu phải sau thời điểm hiện tại" và không có gì được lưu. Quy tắc này không áp dụng khi sửa sự kiện.
- **Given** tôi bấm Lưu khi tạo hoặc sửa sự kiện, **when** server trả kết quả, **then** tôi thấy một popup báo lưu thành công hoặc lưu không thành công kèm lý do.
- **Given** sự kiện đã có 30 người đăng ký, **when** tôi sửa số chỗ thành 20, **then** tôi thấy "Số chỗ không được nhỏ hơn số người đã đăng ký (30)".
- **Given** tôi là MEMBER, hoặc ORGANIZER nhưng không phải người tạo sự kiện, **when** tôi gửi yêu cầu sửa hoặc xóa sự kiện đó, **then** server trả về 403 và sự kiện không thay đổi.

### US-03 (Must) – Xem danh sách sự kiện sắp diễn ra
**Là** sinh viên, **tôi muốn** xem các sự kiện sắp diễn ra kèm số chỗ còn lại, **để** chọn sự kiện muốn tham gia.
- **Given** có sự kiện đã kết thúc và sự kiện sắp diễn ra, **when** tôi mở trang Sự kiện, **then** tôi chỉ thấy sự kiện chưa kết thúc, sắp xếp theo thời gian bắt đầu gần nhất trước.
- **Given** sự kiện có 50 chỗ và 48 người đăng ký, **when** tôi xem danh sách, **then** sự kiện đó hiện "Còn 2 chỗ".
- **Given** tôi đã đăng ký một sự kiện, **when** tôi xem danh sách, **then** sự kiện đó có nhãn "Đã đăng ký".

### US-04 (Must) – Đăng ký sự kiện (chặn trùng, chặn vượt chỗ)
**Là** sinh viên, **tôi muốn** đăng ký sự kiện bằng một nút bấm, **để** giữ chỗ mà không cần điền form.
- **Given** sự kiện còn chỗ và chưa qua hạn đăng ký, **when** tôi bấm Đăng ký, **then** tôi thấy "Đã đăng ký" và số chỗ còn lại giảm 1.
- **Given** tôi đã đăng ký sự kiện này, **when** tôi gửi yêu cầu đăng ký lần nữa (kể cả gọi API trực tiếp), **then** server trả về 409 và vẫn chỉ có 1 bản ghi đăng ký của tôi. *(P1)*
- **Given** sự kiện còn 0 chỗ, **when** tôi bấm Đăng ký, **then** tôi thấy "Đã hết chỗ" và không có bản ghi nào được tạo. *(P2)*
- **Given** sự kiện còn đúng 1 chỗ, **when** 2 sinh viên gửi yêu cầu đăng ký cùng lúc, **then** đúng 1 người đăng ký thành công, người còn lại nhận 409 "Đã hết chỗ". *(P2)*
- **Given** đã qua hạn đăng ký hoặc sự kiện đã bắt đầu, **when** tôi bấm Đăng ký, **then** tôi thấy "Đã đóng đăng ký".

### US-05 (Must) – Hủy đăng ký
**Là** sinh viên, **tôi muốn** tự hủy đăng ký, **để** trả chỗ cho người khác mà không phải nhắn tin cho ban tổ chức.
- **Given** tôi đã đăng ký và sự kiện chưa bắt đầu, **when** tôi bấm Hủy đăng ký và xác nhận, **then** đăng ký của tôi bị xóa và số chỗ còn lại tăng 1.
- **Given** sự kiện đã bắt đầu, **when** tôi bấm Hủy đăng ký, **then** tôi thấy "Không thể hủy sau khi sự kiện đã bắt đầu" và đăng ký vẫn còn.

### US-06 (Must) – Danh sách đăng ký, điểm danh và thống kê
**Là** ban tổ chức, **tôi muốn** xem danh sách người đăng ký, đánh dấu ai đã tham dự và xem thống kê, **để** không phải ghép Form và Sheet bằng tay. *(P3)*
- **Given** tôi là người tạo sự kiện, **when** tôi mở trang chi tiết sự kiện, **then** tôi thấy danh sách người đăng ký (họ tên, email, thời điểm đăng ký, trạng thái tham dự).
- **Given** đang trong thời gian diễn ra sự kiện, **when** tôi tick "Đã tham dự" cạnh tên một sinh viên, **then** trạng thái được lưu và số tham dự tăng 1.
- **Given** sự kiện có 40 đăng ký và 30 người được đánh dấu tham dự, **when** tôi xem thống kê, **then** tôi thấy "Đăng ký: 40 · Tham dự: 30 · Tỉ lệ: 75%".
- **Given** tôi không phải người tạo sự kiện, **when** tôi gửi yêu cầu xem danh sách đăng ký, **then** server trả về 403.

### Should (làm nếu còn thời gian sau MVP – Buổi 6)
- **S-01 – Check-in bằng mã QR:** mỗi sự kiện có một mã QR; sinh viên đã đăng ký tự quét trong 15 phút đầu để được ghi nhận tham dự (thay cho đánh dấu thủ công ở US-06).
- **S-02 – Duyệt sự kiện:** sự kiện mới ở trạng thái Chờ duyệt; trưởng CLB duyệt hoặc từ chối kèm lý do.
- **S-03 – Quản lý CLB và ban chủ nhiệm:** CLB là một thực thể riêng; trưởng CLB thêm hoặc gỡ ban tổ chức.

### Could
- **C-01:** Đăng nhập bằng Google, chỉ chấp nhận tài khoản @fpt.edu.vn (thay cho US-01).
- **C-02:** Xuất danh sách đăng ký ra file Excel/CSV.

### Won't (trong học phần này)
Xem mục 8 – Ngoài phạm vi.

## 6. Mô hình dữ liệu (phiên bản đầu)
| Thực thể | Các trường chính | Quan hệ / ràng buộc |
|--------|-----------|-----------|
| User | id, email (unique, đuôi @fpt.edu.vn), passwordHash, fullName, role (`MEMBER` / `ORGANIZER`), createdAt | 1–n Event (người tạo), 1–n Registration |
| Event | id, title, clubName, description, location, startAt, endAt, registrationDeadline, capacity, organizerId, createdAt | n–1 User; 1–n Registration |
| Registration | id, userId, eventId, createdAt, attended (boolean, mặc định false) | unique (userId, eventId) |

## 7. Màn hình chính
1. Đăng nhập / Tạo tài khoản
2. Danh sách sự kiện (US-03) – nút Đăng ký / Hủy (US-04, US-05)
3. Tạo / sửa sự kiện (US-02) – chỉ ORGANIZER
4. Chi tiết sự kiện cho ban tổ chức: danh sách đăng ký, tick tham dự, thống kê (US-06)

## 8. Yêu cầu phi chức năng
- **Toàn vẹn dữ liệu:** không trùng đăng ký, không vượt số chỗ trong mọi tình huống đồng thời (ràng buộc CSDL + giao dịch).
- **Hiệu năng:** danh sách 50 sự kiện tải trong < 1 giây trên localhost; chịu được khoảng 100 người đăng ký trong vài phút đầu mở đăng ký.
- **Bảo mật:** mật khẩu được băm (bcrypt); kiểm tra phân quyền ở server cho mọi thao tác; chỉ người tạo sự kiện xem được danh sách đăng ký (có email sinh viên).
- **Thiết bị:** dùng tốt trên điện thoại rộng 375 px.

## 9. Ngoài phạm vi
- Thông báo (email, push), chat, bình luận, thanh toán.
- Danh sách chờ khi hết chỗ.
- Tích hợp điểm rèn luyện; hỗ trợ nhiều trường; khách ngoài trường.
- Tự động đăng bài lên Facebook/Zalo.
- Ứng dụng di động riêng (chỉ làm web).
- Màn hình quản trị hệ thống (tài khoản ORGANIZER tạo bằng seed).

## 10. Ràng buộc
- Công nghệ: React + Vite + TypeScript, Express + TypeScript, Prisma (SQLite cục bộ, PostgreSQL khi triển khai), zod.
- Chỉ dùng dịch vụ gói miễn phí; không dùng API trả phí.
- Thời gian: 7 tuần bán thời gian, nhóm 4–5 người; MVP (US-01 → US-06 chạy thông suốt) ở Buổi 6.

## 11. Giả định, rủi ro và câu hỏi mở
| # | Nội dung | Loại | Cần xác nhận với |
|---|----------|------|------------------|
| A1 | Tài khoản ORGANIZER được nhóm tạo bằng seed theo danh sách CLB thử nghiệm cung cấp | Giả định | CLB thử nghiệm |
| A2 | Điểm danh thủ công (tick) đủ dùng cho v1; QR là cải tiến sau | Giả định | Ban chủ nhiệm |
| A3 | Sinh viên tạo tài khoản bằng email @fpt.edu.vn nhưng v1 chưa xác minh email thật | Rủi ro chấp nhận | Nhóm |
| A4 | Một ORGANIZER có thể tổ chức sự kiện cho nhiều CLB (tên CLB nhập dạng văn bản) | Giả định | Nhóm |
| R1 | Thiếu bằng chứng định lượng về mức độ khó khăn | Rủi ro | Phỏng vấn 3–5 trưởng CLB |
| R2 | Phụ thuộc việc CLB đồng ý dùng thử thật | Rủi ro | Chốt CLB thử nghiệm trước Buổi 6 |
