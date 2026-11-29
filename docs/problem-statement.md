# Phát biểu vấn đề – Nhóm ClubHub

> Tối đa một trang. Hạn cuối Buổi 1 (M0).

## Nhóm
| Họ tên | MSSV | Vai trò ban đầu |
|------|-----------|---------------|
| Nguyễn Văn A | SV01 | Phụ trách sản phẩm/đặc tả |
| Nguyễn Văn B | SV02 | Trưởng nhóm kỹ thuật |
| Nguyễn Văn C | SV03 | Phụ trách QA/kiểm thử |
| Nguyễn Văn D | SV04 | Phụ trách bảo mật & DevOps |
| Nguyễn Văn F | SV05 | Người review |

## 1. Người dùng là ai?
- **Ban chủ nhiệm các CLB sinh viên** ở Đại học FPT (người tổ chức sự kiện).
- **Sinh viên thành viên CLB** và sinh viên quan tâm (người tham gia sự kiện).

## 2. Khó khăn của họ là gì?
Hiện nay các CLB tổ chức sự kiện (workshop, buổi sinh hoạt, giải đấu nhỏ) bằng cách:
- đăng bài trên fanpage hoặc nhóm Facebook/Zalo,
- tạo một Google Form để đăng ký,
- chép danh sách sang Google Sheet để điểm danh.

Cách này gây ra các vấn đề:
- **Thông tin rải rác:** sinh viên tham gia nhiều CLB phải theo dõi nhiều nhóm chat, dễ bỏ lỡ sự kiện.
- **Không kiểm soát số chỗ:** Form vẫn nhận đăng ký khi đã hết chỗ; ban tổ chức phải lọc tay.
- **Không hủy được dễ dàng:** người đăng ký muốn hủy phải nhắn tin riêng cho ban tổ chức.
- **Tốn công điểm danh và tổng hợp:** mỗi sự kiện phải làm lại form và sheet từ đầu.

Bằng chứng: [Nhóm bổ sung – ví dụ: đã hỏi 5 trưởng ban CLB, 4/5 người cho biết mất 1–2 giờ mỗi sự kiện chỉ để xử lý danh sách đăng ký.]

## 3. Giải pháp đề xuất
ClubHub là một ứng dụng web nơi ban chủ nhiệm CLB tạo sự kiện (tên, thời gian, địa điểm, số chỗ tối đa) và sinh viên xem danh sách sự kiện sắp diễn ra, đăng ký hoặc hủy đăng ký chỉ bằng một nút bấm. Hệ thống tự chặn đăng ký khi hết chỗ, và ban tổ chức luôn thấy danh sách người tham gia cập nhật theo thời gian thực. Mỗi người chỉ được đăng ký một sự kiện một lần. Chủ nhiệm CLB có thể thống kê được số lượng người đăng ký và người tham gia thực, có check in cho người tham gia thực

## 4. Vì sao là bây giờ / vì sao là chúng tôi?
- Bài toán nhỏ, rõ ràng, làm được trong 9 tuần với 4–5 người.
- Thành viên nhóm đều đang tham gia CLB nên hiểu khó khăn và dễ tìm người dùng thử.
- Có thể phát triển tiếp trong EXE101 (ví dụ: thông báo, điểm rèn luyện, nhiều trường).

## 5. Phác thảo luồng người dùng chính
1. Ban chủ nhiệm đăng nhập → tạo sự kiện mới (tên, thời gian, địa điểm, số chỗ).
2. Sinh viên đăng nhập → xem danh sách sự kiện sắp diễn ra.
3. Sinh viên bấm **Đăng ký** → thấy trạng thái "Đã đăng ký" và số chỗ còn lại giảm.
4. Sinh viên có thể **Hủy đăng ký** trước khi sự kiện bắt đầu.
5. Mỗi sự kiện tạo ra một mã check in, khi tham gia sự kiện sinh viên phải quét mã để điểm danh
5. Ban chủ nhiệm xem danh sách người đã đăng ký của sự kiện.

## 6. Rủi ro và câu hỏi còn mở
- Đăng nhập: dùng email/mật khẩu tự quản lý hay đăng nhập bằng tài khoản Google/FPT? (Ảnh hưởng đến phạm vi và bảo mật.)
- Nhiều người đăng ký cùng lúc khi chỉ còn 1 chỗ – xử lý thế nào để không vượt số chỗ?
- Phân quyền: ai được tạo sự kiện cho CLB nào?
- Rủi ro phạm vi: dễ bị cuốn vào tính năng phụ (thông báo, chat, thanh toán) – cần ghi rõ ngoài phạm vi.
