# Kế hoạch triển khai FitSlot Booking (Đề 03)

Kế hoạch chia theo 4 giai đoạn, mỗi giai đoạn có tệp tạo/sửa và lệnh kiểm chứng cụ thể. Commit riêng sau mỗi giai đoạn.

## Giai đoạn 1: Mục 4.1 – Thứ tự danh sách, lọc loại lớp, check-in
- **Tệp Backend:**
  - Modify: `fitslot-booking/backend/src/main/java/com/fitslot/repository/BookingRepository.java`
  - Modify: `fitslot-booking/backend/src/main/java/com/fitslot/service/BookingService.java`
  - Modify: `fitslot-booking/backend/src/main/java/com/fitslot/controller/BookingController.java`
- **Tệp Frontend:**
  - Modify: `fitslot-booking/frontend/src/api/bookingsApi.js`
  - Modify: `fitslot-booking/frontend/src/App.jsx`
- **Cách kiểm:**
  - Biên dịch Backend: `.\gradlew.bat compileJava`
  - Kiểm `GET /api/bookings` (#18 ngày `2026-11-12` đầu tiên), `GET /api/bookings?category=YOGA&status=BOOKED`, `GET /api/bookings?category=PILATES` (`400`)
  - Kiểm `POST /api/bookings/1/check-in` (`200`), `POST /api/bookings/2/check-in` (`409`), `POST /api/bookings/1/check-in` lần 2 (`409`), `POST /api/bookings/999/check-in` (`404`)
- **Commit:** `feat(4.1): fix booking sort order, add category filter and check-in`

## Giai đoạn 2: Mục 4.2 – Đổi lịch có tính phí và lưu lịch sử
- **Tệp Backend:**
  - Create: `fitslot-booking/backend/src/main/java/com/fitslot/model/RescheduleLog.java`
  - Create: `fitslot-booking/backend/src/main/java/com/fitslot/repository/RescheduleLogRepository.java`
  - Create: `fitslot-booking/backend/src/main/java/com/fitslot/dto/RescheduleBookingRequest.java`
  - Modify: `fitslot-booking/backend/src/main/java/com/fitslot/service/BookingService.java`
  - Modify: `fitslot-booking/backend/src/main/java/com/fitslot/controller/BookingController.java`
- **Tệp Frontend:**
  - Modify: `fitslot-booking/frontend/src/api/bookingsApi.js`
  - Modify: `fitslot-booking/frontend/src/App.jsx`
  - Modify: `fitslot-booking/frontend/src/styles.css`
- **Cách kiểm:**
  - Biên dịch Backend: `.\gradlew.bat compileJava`
  - Kiểm các ca phí `10%` (làm tròn `18.500 → 19.000`), `20%` (`37.000`), `30%`, đổi lần 3 (`409`), trùng giờ HLV (`409`), nối tiếp đúng giờ kết thúc (`200`), trùng buổi `CANCELLED` (`200`), buổi hôm nay (`409`), ngày/giờ mới sai (`400`), `GET /api/bookings/{id}` xem lịch sử lưu MySQL
- **Commit:** `feat(4.2): add reschedule with tiered fee, MySQL history log, and UI`

## Giai đoạn 3: Mục 4.3 – Huỷ buổi, quy tắc học viên vắng mặt và báo cáo theo tháng
- **Tệp Backend:**
  - Create: `fitslot-booking/backend/src/main/java/com/fitslot/dto/CancelBookingRequest.java`
  - Create: `fitslot-booking/backend/src/main/java/com/fitslot/dto/MonthlyReportCategoryItem.java`
  - Create: `fitslot-booking/backend/src/main/java/com/fitslot/dto/MonthlyReportResponse.java`
  - Create: `fitslot-booking/backend/src/main/java/com/fitslot/controller/ReportController.java`
  - Create: `fitslot-booking/backend/src/test/java/com/fitslot/BookingServiceLogicTest.java`
  - Modify: `fitslot-booking/backend/src/main/java/com/fitslot/service/BookingService.java`
  - Modify: `fitslot-booking/backend/src/main/java/com/fitslot/controller/BookingController.java`
- **Tệp Frontend:**
  - Modify: `fitslot-booking/frontend/src/api/bookingsApi.js`
  - Modify: `fitslot-booking/frontend/src/App.jsx`
  - Modify: `fitslot-booking/frontend/src/styles.css`
- **Cách kiểm:**
  - Chạy unit test Backend: `.\gradlew.bat test`
  - Build Frontend: `npm run build`
  - Kiểm huỷ `MEMBER` (≥ 3 ngày, 1–2 ngày, đúng ngày, vắng mặt `#14`), huỷ `GYM` (`#9` hoàn cả phí đổi lịch), bên huỷ sai (`400`), huỷ buổi đã `CHECKED_IN` (`409`), check-in/đổi lịch sau `CANCELLED` (`409`), báo cáo tháng `2026-11`, `2026-12`, tham số sai `2026-13` (`400`)
- **Commit:** `feat(4.3): add cancellation with penalty, no-show rule, monthly report, and UI`

## Giai đoạn 4: Kiểm chứng toàn hệ thống, phản biện `sample-agent.diff` và hoàn thiện `submission.md`
- **Việc cần làm:**
  - Nạp lại `database/init.sql` gốc vào MySQL 8, chạy Backend bằng `.\gradlew.bat bootRun`.
  - Ghi toàn bộ bằng chứng chạy thật cho 4.1, 4.2, 4.3 vào `submission.md`.
  - Điền bảng 3 lỗi của `sample-agent.diff` kèm ví dụ dữ liệu mẫu và cách sửa đúng.
  - Dán kết quả `git log --oneline`, `git diff --stat <commit đầu> HEAD`, `git status`, `npm run build`.
- **Commit:** `docs: complete submission.md with real evidence and sample-agent.diff review`
