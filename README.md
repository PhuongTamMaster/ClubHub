# ClubHub
Ứng dụng web quản lý đăng ký sự kiện cho CLB sinh viên Đại học FPT. Đặc tả: [`docs/prd.md`](docs/prd.md).

## Cài đặt lần đầu
```bash
npm install
cp .env.example server/.env          # rồi sửa giá trị nếu cần
cd server
npx prisma migrate dev               # tạo CSDL SQLite (server/prisma/dev.db)
npx prisma db seed                   # tạo tài khoản ORGANIZER organizer@fpt.edu.vn
cd ..
```

## Chạy
```bash
npm run dev        # client http://localhost:5173 + server http://localhost:3000
npm run lint
npm run typecheck
```
