# Quy ước dự án FitSlot (`fitslot-booking`)

## Kiến trúc & công nghệ
- Backend: Java 17 + Spring Boot 3.3.5 + Spring Data JPA + MySQL 8 tại `fitslot-booking/backend/` (cổng `8080`, chạy bằng `.\gradlew.bat bootRun`).
- Frontend: React 18 + Vite tại `fitslot-booking/frontend/` (cổng `5173`, build bằng `npm run build`).
- CSDL: `fitslot_db` nạp từ `fitslot-booking/database/init.sql`; bảng mới `reschedule_logs` được Hibernate tự tạo qua `spring.jpa.hibernate.ddl-auto=update`.

## Lệnh kiểm chứng
- Nạp lại CSDL mẫu (khi Backend đã dừng): `Get-Content -Raw fitslot-booking/database/init.sql | mysql -u root -p`
- Chạy unit test Backend (trong `fitslot-booking/backend/`): `.\gradlew.bat test`
- Chạy Backend (trong `fitslot-booking/backend/`): `.\gradlew.bat bootRun`
- Kiểm tra Backend sẵn sàng: `curl.exe -s http://localhost:8080/api/health` (phải trả `"today":"2026-12-22"`)
- Cài gói & build Frontend (trong `fitslot-booking/frontend/`): `npm install` rồi `npm run build`

## Quy ước nghiệp vụ & mã nguồn
- Ngày hiện tại luôn lấy qua `bookingService.getToday()` (đọc từ biến `FITSLOT_TODAY=2026-12-22` trong `.env`), không dùng `LocalDate.now()`.
- Giờ tập mở từ `06:00` đến `22:00`, phút bắt đầu phải là `00` hoặc `30`, kết thúc không muộn hơn `22:00` theo `trainer.sessionMinutes`.
- Trùng giờ HLV chỉ tính trên các buổi cùng HLV, cùng ngày có trạng thái `BOOKED` hoặc `CHECKED_IN` (`CANCELLED` không giữ giờ). Hai buổi nối tiếp đúng giờ kết thúc không trùng.
- Tiền tính bằng số nguyên VND. Làm tròn đến nghìn đồng (từ `500` trở lên làm tròn lên, dưới `500` bỏ) bằng phép toán số nguyên `((long) price * percent + 50_000L) / 100_000L * 1_000L`; không chia nguyên `int` gây cụt phần lẻ.
- Mọi lỗi nghiệp vụ ném `ApiException` trả về `{ "error": "..." }` với đúng mã HTTP: `400` (dữ liệu sai), `404` (không tìm thấy), `409` (vi phạm trạng thái hoặc quy tắc).
- Đặt tên tệp, lớp, biến, hàm, bảng và cột mới bằng tiếng Anh có nghĩa (ví dụ: `reschedule_logs`, `RescheduleLog`, `MonthlyReportResponse`).

## Không được làm
- Không sửa `fitslot-booking/database/init.sql`, `sample-agent.diff`, hoặc giá trị `FITSLOT_TODAY`.
- Không viết cứng ID, ngày, giờ, hoặc số tiền theo dữ liệu mẫu; mã phải chạy đúng trên bộ dữ liệu bất kỳ cùng cấu trúc bảng.
- Không commit `.env`, `backend/build/`, `backend/.gradle/`, `backend/bin/`, `frontend/node_modules/`, `frontend/dist/`.
- Luôn giữ lịch sử commit theo từng chặng nhỏ; kiểm tra `git status` và `git diff --stat` trước khi báo xong.
