# CLAUDE.md – ClubHub

> Claude Code đọc file này khi bắt đầu mỗi phiên. Giữ ngắn, đúng sự thật; cập nhật mỗi khi agent làm sai một điều.

## Dự án
ClubHub – ứng dụng web cho CLB sinh viên Đại học FPT: ban tổ chức tạo sự kiện, sinh viên đăng ký/hủy (không trùng, không vượt số chỗ), ban tổ chức điểm danh và xem thống kê đăng ký so với tham dự.
- Phạm vi hiện tại: user story **Must** US-01 → US-06. Chỉ làm story Should/Could khi tôi yêu cầu.
- Đặc tả: `docs/prd.md` · Vấn đề: `docs/problem-statement.md`
- Chỉ cài đặt những gì có trong PRD. Mọi mục trong "Ngoài phạm vi" của PRD đều KHÔNG được làm.

## Nền tảng công nghệ
- Monorepo npm workspaces: `client/` và `server/`
- Frontend: React + Vite + TypeScript (`client/`), cổng 5173
- Backend: Node.js + Express + TypeScript (`server/`), cổng 3000
- Cơ sở dữ liệu: Prisma ORM, SQLite khi chạy cục bộ (`server/prisma/schema.prisma`); chuyển PostgreSQL ở Buổi 9
- Kiểm tra dữ liệu: zod
- Kiểm thử (từ Buổi 4): Vitest, Supertest, Playwright (`e2e/`)

## Các lệnh
Chạy từ thư mục gốc của repo.
```bash
npm install                                  # cài mọi workspace
cp .env.example server/.env                  # lần đầu: tạo file env cục bộ (không commit)
cd server && npx prisma db seed              # tạo tài khoản ORGANIZER organizer@fpt.edu.vn
npm run dev                                  # chạy client (5173) + server (3000)
npm test                                     # unit + API test (thêm ở Buổi 4)
npm run lint                                 # ESLint
npm run typecheck                            # tsc --noEmit cho server và client
cd server && npx prisma migrate dev --name <ten-thay-doi>   # áp dụng thay đổi schema
```
Nếu một lệnh ở đây sai hoặc chưa tồn tại, báo cho tôi thay vì tự đoán lệnh khác.

## Cấu trúc thư mục
```
client/src/pages/        mỗi màn hình một file
client/src/components/   component dùng lại
client/src/api/          hàm gọi API (fetch), không gọi fetch trực tiếp trong component
server/src/app.ts        tạo và export Express app (KHÔNG gọi listen – để test import được)
server/src/index.ts      gọi app.listen
server/src/routes/       mỗi tài nguyên một router: auth, events, registrations
server/src/services/     logic nghiệp vụ; không dùng req/res của Express ở đây
server/src/schemas/      zod schema cho request body
server/prisma/           schema.prisma và migrations
docs/                    PRD, ghi chú, báo cáo
```

## Mô hình dữ liệu chính
User (role: `MEMBER` / `ORGANIZER`), Event, Registration (có trường `attended`). Chi tiết: mục 6 của `docs/prd.md`.
Tên bảng/trường bằng tiếng Anh, camelCase.

## Quy tắc nghiệp vụ không được vi phạm
- Mỗi User chỉ có tối đa 1 Registration cho mỗi Event → ràng buộc `@@unique([userId, eventId])` trong Prisma.
- Không bao giờ để số Registration vượt `capacity` của Event, kể cả khi nhiều request đến cùng lúc → kiểm tra chỗ trống và tạo Registration trong cùng một giao dịch (`prisma.$transaction`), không kiểm tra rồi mới ghi ở hai bước tách rời.
- Đăng ký đóng khi qua `registrationDeadline` hoặc khi sự kiện bắt đầu (`startAt`). Hủy đăng ký chỉ được trước `startAt`.
- Không cho giảm `capacity` xuống dưới số người đã đăng ký.
- Chỉ ORGANIZER là người tạo sự kiện mới được sửa, xóa sự kiện, xem danh sách đăng ký và đánh dấu tham dự.
- Email tài khoản phải có đuôi `@fpt.edu.vn`; mật khẩu luôn băm bằng bcrypt, không bao giờ lưu hay trả về dạng thường.
- Mọi thời gian lưu dạng UTC trong CSDL; hiển thị theo giờ Việt Nam (Asia/Ho_Chi_Minh).

## Quy ước viết code
- TypeScript chế độ strict; không dùng `any` trừ khi có comment giải thích.
- Kiểm tra mọi request body bằng zod ngay trong route.
- Lỗi trả về dạng `{ "error": "<thông báo>" }` với HTTP status đúng: 400 dữ liệu sai, 401 chưa đăng nhập, 403 không có quyền, 404 không tìm thấy, 409 xung đột (trùng đăng ký, hết chỗ).
- Kiểm tra đăng nhập và phân quyền ở server cho mọi thao tác (vai trò, và có phải người tạo sự kiện không); không tin dữ liệu từ client.
- Tên file kebab-case; component React PascalCase.
- Thông báo hiển thị cho người dùng bằng tiếng Việt; code, tên biến, comment bằng tiếng Anh.

## Quy tắc làm việc cho agent
- Với mọi thay đổi động đến nhiều hơn một file: đề xuất kế hoạch trước (file nào, làm gì, kiểm chứng thế nào) và chờ tôi duyệt.
- Chỉ làm đúng phần được yêu cầu. Đề xuất thêm thì liệt kê riêng, không tự làm.
- Không thêm thư viện mới mà không hỏi trước và nêu lý do.
- Không bao giờ commit thẳng vào `main`, không chạy `git push --force`. Mỗi việc làm trên một nhánh riêng và mở pull request.
- Không bao giờ đọc, in ra hay commit file `.env` hoặc secret. Giá trị mẫu đặt trong `.env.example`.
- Không xóa hay sửa migration đã có; muốn đổi schema thì tạo migration mới.
- Nếu PRD chưa rõ, hỏi tôi thay vì đoán.
- Trước khi báo "xong": chạy ứng dụng (và test, khi đã có) và cho tôi biết đã kiểm tra những gì.

## Quy tắc bảo mật (bổ sung ở Buổi 7)
- …

## Bài học rút ra (cập nhật hằng tuần)
- …
