# PRD – ClubHub

> Phiên bản: 0.1 (nháp) · Ngày: 2026-11-29 · Nguồn: `docs/problem-statement.md` + phỏng vấn nhóm (10 câu)

## 1. Tóm tắt
ClubHub là ứng dụng web giúp ban chủ nhiệm CLB sinh viên Đại học FPT tạo và duyệt sự kiện, cho sinh viên đăng ký/hủy đăng ký, check-in bằng mã QR, và giúp trưởng CLB thống kê số người đăng ký so với số người tham dự thực tế.

## 2. Vấn đề
Quy trình hiện tại của một sự kiện CLB:
1. Ban chủ nhiệm tạo sự kiện → 2. Trưởng CLB kiểm duyệt → 3. Đăng lên các nền tảng (fanpage, nhóm Facebook/Zalo) → 4. Sinh viên đăng ký qua Google Form → 5. Kết thúc đăng ký → 6. Sự kiện diễn ra → 7. Check-in trong 15 phút đầu.

Khó khăn được xác nhận qua phỏng vấn (theo thứ tự ưu tiên):

| # | Khó khăn | Nguyên nhân |
|---|----------|-------------|
| P1 | **Đăng ký trùng lặp** | Cùng một người gửi form nhiều lần |
| P2 | **Vượt quá số chỗ** | Google Form không tự đóng khi hết chỗ |
| P3 | **Tổng hợp số đăng ký và số tham dự tốn thời gian** | Dữ liệu nằm rải rác giữa Form và Sheet, phải ghép tay |

Khó khăn phụ (ghi trong problem statement, chưa được xác nhận lại): thông tin rải rác giữa nhiều nhóm chat; muốn hủy đăng ký phải nhắn tin riêng.

> ⚠️ **Bằng chứng định lượng còn thiếu.** Nhóm chưa có số liệu cụ thể (số giờ mất cho mỗi sự kiện, số đăng ký trùng). Cần bổ sung trước khi chốt M1.

## 3. Người dùng và vai trò

| Vai trò | Là ai | Việc chính |
|---------|-------|-----------|
| **Quản trị viên hệ thống** | Nhóm phát triển hoặc CTSV *(giả định)* | Tạo CLB, chỉ định trưởng CLB |
| **Trưởng CLB** | 1 người/CLB | Chỉ định ban chủ nhiệm, duyệt sự kiện, xem thống kê |
| **Ban chủ nhiệm** | Do trưởng CLB chỉ định | Tạo và sửa sự kiện của CLB mình |
| **Sinh viên** | Mọi sinh viên FPT có email @fpt.edu.vn | Xem, đăng ký, hủy, check-in |

Chỉ sinh viên FPT tham gia; không có khách ngoài trường.

## 4. Mục tiêu và thước đo thành công
- **G1:** 2 CLB dùng ClubHub thật cho ít nhất 3 sự kiện mỗi CLB trong 9 tuần.
- **G2:** 0 đăng ký trùng và 0 trường hợp số đăng ký vượt số chỗ.
- **G3:** Trưởng CLB xem được số đăng ký và số tham dự của một sự kiện ngay trên web, không cần tổng hợp tay.
- **Quy mô thiết kế:** khoảng 100 người đăng ký mỗi sự kiện.

## 5. Yêu cầu chức năng

### 5.1 Đăng nhập
- **F1.** Đăng nhập bằng Google, **chỉ chấp nhận tài khoản @fpt.edu.vn**. Không tự quản lý mật khẩu.

### 5.2 Quản lý CLB và phân quyền
- **F2.** Quản trị viên tạo CLB và gán trưởng CLB.
- **F3.** Trưởng CLB thêm hoặc gỡ thành viên ban chủ nhiệm của CLB mình.
- **F4.** Ban chủ nhiệm chỉ tạo và sửa sự kiện của CLB mình.

### 5.3 Sự kiện và kiểm duyệt
- **F5.** Ban chủ nhiệm tạo sự kiện gồm: tên, mô tả, thời gian bắt đầu và kết thúc, địa điểm, số chỗ tối đa, hạn đăng ký.
- **F6.** Sự kiện mới ở trạng thái **Chờ duyệt** và sinh viên chưa nhìn thấy.
- **F7.** Trưởng CLB **duyệt** (chuyển sang Công khai) hoặc **từ chối** sự kiện, kèm lý do.
- **F8.** Sinh viên xem danh sách sự kiện công khai sắp diễn ra của tất cả CLB, kèm số chỗ còn lại.

### 5.4 Đăng ký
- **F9.** Sinh viên đăng ký bằng một nút bấm. **Mỗi tài khoản chỉ đăng ký một sự kiện một lần** (giải quyết P1).
- **F10.** Hệ thống **từ chối đăng ký khi hết chỗ**, kể cả khi nhiều người bấm cùng lúc lúc chỉ còn 1 chỗ (ràng buộc ở tầng cơ sở dữ liệu hoặc giao dịch). Giải quyết P2.
- **F11.** Đăng ký đóng tự động khi đến hạn đăng ký hoặc khi sự kiện bắt đầu.
- **F12.** Sinh viên hủy đăng ký được trước khi sự kiện bắt đầu; chỗ được trả lại.

### 5.5 Check-in
- **F13.** Mỗi sự kiện có **một mã QR check-in**, ban tổ chức chiếu hoặc in ra.
- **F14.** Sinh viên **tự quét mã** khi đã đăng nhập. Chỉ ghi nhận check-in nếu sinh viên **đã đăng ký** và quét **trong 15 phút đầu** của sự kiện.
- **F15.** Mỗi sinh viên chỉ check-in một lần cho mỗi sự kiện.

### 5.6 Thống kê
- **F16.** Ban chủ nhiệm và trưởng CLB xem danh sách người đăng ký (họ tên, email, trạng thái check-in), cập nhật theo thời gian thực.
- **F17.** Trưởng CLB xem thống kê mỗi sự kiện: **số đăng ký, số tham dự thực tế, tỉ lệ tham dự**. Giải quyết P3.

## 6. Yêu cầu phi chức năng
- **Toàn vẹn dữ liệu:** không được vượt số chỗ và không được trùng đăng ký trong mọi tình huống đồng thời.
- **Hiệu năng:** chịu được khoảng 100 người check-in trong 15 phút, và nhiều người đăng ký cùng lúc khi vừa mở đăng ký.
- **Bảo mật:** kiểm tra phân quyền phía server cho mọi thao tác; chỉ ban chủ nhiệm và trưởng CLB của CLB đó được xem danh sách người đăng ký.
- **Thiết bị:** giao diện dùng tốt trên điện thoại, vì sinh viên quét QR bằng điện thoại.

## 7. Ngoài phạm vi (9 tuần)
- Thông báo (email, push), chat, thanh toán.
- Tích hợp điểm rèn luyện; hỗ trợ nhiều trường.
- Tự động đăng bài lên Facebook/Zalo.
- Xuất file Excel *(chưa xác nhận là cần; trưởng CLB xem trên web là đủ cho M1)*.
- Danh sách chờ khi hết chỗ.

## 8. Giả định, rủi ro và câu hỏi mở

| # | Nội dung | Loại | Cần xác nhận với |
|---|----------|------|------------------|
| A1 | Quản trị viên (nhóm hoặc CTSV) tạo CLB và gán trưởng CLB đầu tiên | Giả định | Nhóm / CTSV |
| A2 | Bước kiểm duyệt nằm trong ClubHub | Giả định | Trưởng CLB |
| A3 | Mã QR cố định; chấp nhận rủi ro sinh viên chụp mã gửi bạn để check-in hộ | Rủi ro chấp nhận | Trưởng CLB |
| A4 | Đến sau 15 phút thì không check-in được; chưa có check-in thủ công | Câu hỏi mở | Ban chủ nhiệm |
| A5 | Một sinh viên có thể ở ban chủ nhiệm nhiều CLB không? | Câu hỏi mở | Nhóm |
| A6 | Trưởng CLB có cần xuất Excel để nộp báo cáo không? | Câu hỏi mở | Trưởng CLB |
| R1 | Thiếu bằng chứng định lượng về mức độ khó khăn | Rủi ro | Phỏng vấn 3–5 trưởng CLB |
| R2 | Phụ thuộc việc 2 CLB đồng ý dùng thử thật | Rủi ro | Chốt CLB thử nghiệm sớm |

## 9. Luồng người dùng chính
1. Trưởng CLB đăng nhập → thêm thành viên vào ban chủ nhiệm.
2. Ban chủ nhiệm tạo sự kiện → trạng thái Chờ duyệt.
3. Trưởng CLB duyệt → sự kiện công khai.
4. Sinh viên đăng nhập → xem sự kiện → **Đăng ký** → thấy "Đã đăng ký" và số chỗ còn lại giảm.
5. (Tùy chọn) Sinh viên **Hủy đăng ký** trước giờ bắt đầu.
6. Sự kiện bắt đầu → ban tổ chức chiếu QR → sinh viên quét trong 15 phút đầu → được ghi nhận tham dự.
7. Sau sự kiện → trưởng CLB xem số đăng ký và số tham dự thực tế.
