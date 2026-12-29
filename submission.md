# PHIẾU NỘP BÀI – HACKATHON 01

- **Mã đề:** 03
- **Họ và tên:** Võ Nguyễn Quốc Đạt
- **Lớp:** HCM-KS24-CNTT1
- **Link repository GitHub:** https://github.com/AI-Driven-Software-Development/HCM-KS24-CNTT1_AIDD_Hackathon03
- **Hệ điều hành:** Windows
- **Phiên bản Java, Node.js:** Java 17 (Gradle toolchain; JDK 17.0.20 / OpenJDK 21.0.13 LTS), Node.js v24.19.0, MySQL 8.0.46

---

## 1. Tài liệu chuẩn bị trước khi giao việc cho agent (mục 4.5)

Ghi đường dẫn các tệp quy ước dự án, đặc tả và kế hoạch trong repository (giảng viên chấm trực tiếp trên các tệp này). Ghi rõ tệp và mục chứa quyết định của bạn về trường hợp học viên vắng mặt (mục 4.3):

```text
- Quy ước dự án: AGENTS.md (ở gốc repository)
- Đặc tả kỹ thuật: docs/spec.md (đủ 4.1, 4.2, 4.3, trường hợp biên và phạm vi không làm)
- Kế hoạch triển khai: docs/plan.md (4 giai đoạn kèm danh sách tệp tạo/sửa và cách kiểm)
- Quyết định trường hợp học viên vắng mặt (mục 4.3): docs/spec.md, mục "3.2. Quy tắc tự quyết – Học viên vắng mặt (No-show)"
  Tóm tắt: xử lý bằng thao tác Huỷ buổi (POST /api/bookings/{id}/cancel) với cancelledBy = "MEMBER" khi sessionDate < TODAY và status = "BOOKED"; chuyển sang CANCELLED, phạt 100% giá buổi (cancelFee = price), hoàn tiền 0 (refundAmount = 0), cancelledDate = TODAY. Nếu phòng tập xác nhận lỗi từ phía phòng tập (cancelledBy = "GYM") thì vẫn hoàn price + rescheduleFee.
```

---

## 2. Bằng chứng chạy thật – mục 4.1 (Thứ tự danh sách, lọc theo loại lớp, check-in)

Chạy thật trên MySQL 8.0.46 (nạp nguyên bản `fitslot-booking/database/init.sql`) + Spring Boot (`.\gradlew.bat bootRun`), `GET http://localhost:8080/api/health` trả `{"ok":true,"today":"2026-12-22"}`.

```shell
curl.exe -s -X GET http://localhost:8080/api/bookings
curl.exe -s -X GET "http://localhost:8080/api/bookings?category=YOGA&status=BOOKED"
curl.exe -s -X GET "http://localhost:8080/api/bookings?category=PILATES"
curl.exe -s -X POST http://localhost:8080/api/bookings/1/check-in
curl.exe -s -X POST http://localhost:8080/api/bookings/2/check-in
curl.exe -s -X POST http://localhost:8080/api/bookings/1/check-in
curl.exe -s -X POST http://localhost:8080/api/bookings/999/check-in
```

```text
=== 4.1 GET /api/bookings (trích 4 phần tử đầu để kiểm chứng thứ tự ngày/giờ tăng dần) ===
#18 (2026-11-12 08:00, CHECKED_IN) -> #17 (2026-11-20 18:00, CANCELLED) -> #16 (2026-11-28 09:00, CHECKED_IN) -> #22 (2026-12-05 19:30, CHECKED_IN) ... -> #12 (2026-12-23 06:00, CANCELLED) ... -> #21 (2026-12-30 12:00, BOOKED)
HTTP 200
(Buổi #12 không còn đứng đầu danh sách như bản lỗi.)

=== 4.1 GET /api/bookings?category=YOGA&status=BOOKED ===
{"bookings":[{"id":1,"trainer":{"id":1,"name":"Nguyen Thu Ha","category":"YOGA","sessionPrice":185000,"sessionMinutes":60},"memberName":"Nguyen Minh Anh","sessionDate":"2026-12-22","startTime":"07:00","price":185000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"08:00"},{"id":8,"trainer":{"id":1,"name":"Nguyen Thu Ha","category":"YOGA","sessionPrice":185000,"sessionMinutes":60},"memberName":"Bui Thanh Mai","sessionDate":"2026-12-25","startTime":"19:00","price":185000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"20:00"},{"id":9,"trainer":{"id":2,"name":"Le Minh Chau","category":"YOGA","sessionPrice":150000,"sessionMinutes":90},"memberName":"Dang Quang Vinh","sessionDate":"2026-12-27","startTime":"08:00","price":150000,"status":"BOOKED","rescheduleCount":2,"rescheduleFee":45000,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"09:30"},{"id":21,"trainer":{"id":1,"name":"Nguyen Thu Ha","category":"YOGA","sessionPrice":185000,"sessionMinutes":60},"memberName":"Chu Thanh Tam","sessionDate":"2026-12-30","startTime":"12:00","price":185000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"13:00"}]}
HTTP 200

=== 4.1 GET /api/bookings?category=PILATES ===
{"error":"Invalid category filter"}
HTTP 400

=== 4.1 POST /api/bookings/1/check-in (today) ===
{"booking":{"id":1,"trainer":{"id":1,"name":"Nguyen Thu Ha","category":"YOGA","sessionPrice":185000,"sessionMinutes":60},"memberName":"Nguyen Minh Anh","sessionDate":"2026-12-22","startTime":"07:00","price":185000,"status":"CHECKED_IN","rescheduleCount":0,"rescheduleFee":0,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"08:00"}}
HTTP 200

=== 4.1 POST /api/bookings/2/check-in (wrong date) ===
{"error":"Check-in is only allowed on the session date"}
HTTP 409

=== 4.1 POST /api/bookings/1/check-in (already checked in) ===
{"error":"Only BOOKED sessions can be checked in"}
HTTP 409

=== 4.1 POST /api/bookings/999/check-in (not found) ===
{"error":"Booking not found"}
HTTP 404
```

---

## 3. Bằng chứng chạy thật – mục 4.2 (Đổi lịch và lịch sử)

Bảng `reschedule_logs` được Hibernate tự tạo trong `fitslot_db` (`SHOW TABLES;` hiển thị: `bookings`, `reschedule_logs`, `trainers`).

```shell
curl.exe -s -X POST http://localhost:8080/api/bookings/8/reschedule -H "Content-Type: application/json" -d '{"newDate":"2026-12-26","newStartTime":"07:00"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/8/reschedule -H "Content-Type: application/json" -d '{"newDate":"2026-12-27","newStartTime":"12:00"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/8/reschedule -H "Content-Type: application/json" -d '{"newDate":"2026-12-28","newStartTime":"17:00"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/7/reschedule -H "Content-Type: application/json" -d '{"newDate":"2026-12-26","newStartTime":"18:00"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/5/reschedule -H "Content-Type: application/json" -d '{"newDate":"2026-12-23","newStartTime":"10:00"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/5/reschedule -H "Content-Type: application/json" -d '{"newDate":"2026-12-23","newStartTime":"10:30"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/3/reschedule -H "Content-Type: application/json" -d '{"newDate":"2026-12-24","newStartTime":"10:00"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/2/reschedule -H "Content-Type: application/json" -d '{"newDate":"2027-01-05","newStartTime":"09:00"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/2/reschedule -H "Content-Type: application/json" -d '{"newDate":"2026-12-25","newStartTime":"09:15"}'
curl.exe -s -X GET http://localhost:8080/api/bookings/8
```

```text
=== 4.2 POST /api/bookings/8/reschedule (<12:00, 10% rounded 18500->19000) ===
{"fee":19000,"booking":{"id":8,"trainer":{"id":1,"name":"Nguyen Thu Ha","category":"YOGA","sessionPrice":185000,"sessionMinutes":60},"memberName":"Bui Thanh Mai","sessionDate":"2026-12-26","startTime":"07:00","price":185000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":19000,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"08:00"},"history":[{"id":1,"bookingId":8,"oldDate":"2026-12-25","oldStartTime":"19:00","newDate":"2026-12-26","newStartTime":"07:00","fee":19000,"createdAt":"2026-12-22"}]}
HTTP 200

=== 4.2 POST /api/bookings/8/reschedule (12:00, 20% = 37000) ===
{"fee":37000,"booking":{"id":8,"trainer":{"id":1,"name":"Nguyen Thu Ha","category":"YOGA","sessionPrice":185000,"sessionMinutes":60},"memberName":"Bui Thanh Mai","sessionDate":"2026-12-27","startTime":"12:00","price":185000,"status":"BOOKED","rescheduleCount":2,"rescheduleFee":56000,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"13:00"},"history":[{"id":1,"bookingId":8,"oldDate":"2026-12-25","oldStartTime":"19:00","newDate":"2026-12-26","newStartTime":"07:00","fee":19000,"createdAt":"2026-12-22"},{"id":2,"bookingId":8,"oldDate":"2026-12-26","oldStartTime":"07:00","newDate":"2026-12-27","newStartTime":"12:00","fee":37000,"createdAt":"2026-12-22"}]}
HTTP 200

=== 4.2 POST /api/bookings/8/reschedule (3rd time -> 409) ===
{"error":"Maximum reschedule limit (2) reached"}
HTTP 409

=== 4.2 POST /api/bookings/7/reschedule (slot of cancelled #6 allowed, 30% rounded 52500->53000) ===
{"fee":53000,"booking":{"id":7,"trainer":{"id":6,"name":"Dang Mai Linh","category":"FITNESS","sessionPrice":175000,"sessionMinutes":60},"memberName":"Hoang Duc Anh","sessionDate":"2026-12-26","startTime":"18:00","price":175000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":53000,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"19:00"},"history":[{"id":3,"bookingId":7,"oldDate":"2026-12-28","oldStartTime":"07:00","newDate":"2026-12-26","newStartTime":"18:00","fee":53000,"createdAt":"2026-12-22"}]}
HTTP 200

=== 4.2 POST /api/bookings/5/reschedule (overlap #4 -> 409) ===
{"error":"The trainer already has a session at the new time"}
HTTP 409

=== 4.2 POST /api/bookings/5/reschedule (adjacent to #4 10:30 allowed) ===
{"fee":22000,"booking":{"id":5,"trainer":{"id":4,"name":"Vo Thanh Tung","category":"BOXING","sessionPrice":220000,"sessionMinutes":90},"memberName":"Do Hai Nam","sessionDate":"2026-12-23","startTime":"10:30","price":220000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":22000,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"12:00"},"history":[{"id":4,"bookingId":5,"oldDate":"2026-12-26","oldStartTime":"17:00","newDate":"2026-12-23","newStartTime":"10:30","fee":22000,"createdAt":"2026-12-22"}]}
HTTP 200

=== 4.2 POST /api/bookings/3/reschedule (today -> 409) ===
{"error":"Reschedule at least 1 day before the session"}
HTTP 409

=== 4.2 POST /api/bookings/2/reschedule (>7 days -> 400) ===
{"error":"newDate is at most 7 days after the current session date"}
HTTP 400

=== 4.2 POST /api/bookings/2/reschedule (bad minute -> 400) ===
{"error":"newStartTime must start on the hour or half hour"}
HTTP 400

=== 4.2 GET /api/bookings/8 (history persisted in MySQL) ===
{"history":[{"id":1,"bookingId":8,"oldDate":"2026-12-25","oldStartTime":"19:00","newDate":"2026-12-26","newStartTime":"07:00","fee":19000,"createdAt":"2026-12-22"},{"id":2,"bookingId":8,"oldDate":"2026-12-26","oldStartTime":"07:00","newDate":"2026-12-27","newStartTime":"12:00","fee":37000,"createdAt":"2026-12-22"}],"booking":{"id":8,"trainer":{"id":1,"name":"Nguyen Thu Ha","category":"YOGA","sessionPrice":185000,"sessionMinutes":60},"memberName":"Bui Thanh Mai","sessionDate":"2026-12-27","startTime":"12:00","price":185000,"status":"BOOKED","rescheduleCount":2,"rescheduleFee":56000,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"13:00"}}
HTTP 200
```

---

## 4. Bằng chứng chạy thật – mục 4.3 (Huỷ buổi và báo cáo)

```shell
curl.exe -s -X POST http://localhost:8080/api/bookings/4/cancel -H "Content-Type: application/json" -d '{"cancelledBy":"MEMBER"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/3/cancel -H "Content-Type: application/json" -d '{"cancelledBy":"MEMBER"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/21/cancel -H "Content-Type: application/json" -d '{"cancelledBy":"MEMBER"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/9/cancel -H "Content-Type: application/json" -d '{"cancelledBy":"GYM"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/14/cancel -H "Content-Type: application/json" -d '{"cancelledBy":"MEMBER"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/2/cancel -H "Content-Type: application/json" -d '{"cancelledBy":"ADMIN"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/11/cancel -H "Content-Type: application/json" -d '{"cancelledBy":"MEMBER"}'
curl.exe -s -X POST http://localhost:8080/api/bookings/4/check-in
curl.exe -s -X POST http://localhost:8080/api/bookings/4/reschedule -H "Content-Type: application/json" -d '{"newDate":"2026-12-25","newStartTime":"10:00"}'
curl.exe -s -X GET "http://localhost:8080/api/reports/monthly?month=2026-11"
curl.exe -s -X GET "http://localhost:8080/api/reports/monthly?month=2026-12"
curl.exe -s -X GET "http://localhost:8080/api/reports/monthly?month=2026-13"
```

```text
=== 4.3 POST /api/bookings/4/cancel MEMBER (1 day -> 30% fee 66000, refund 154000) ===
{"booking":{"id":4,"trainer":{"id":4,"name":"Vo Thanh Tung","category":"BOXING","sessionPrice":220000,"sessionMinutes":90},"memberName":"Pham Gia Huy","sessionDate":"2026-12-23","startTime":"09:00","price":220000,"status":"CANCELLED","rescheduleCount":0,"rescheduleFee":0,"cancelFee":66000,"refundAmount":154000,"cancelledBy":"MEMBER","cancelledDate":"2026-12-22","endTime":"10:30"}}
HTTP 200

=== 4.3 POST /api/bookings/3/cancel MEMBER (same day -> 50% fee 150000, refund 150000) ===
{"booking":{"id":3,"trainer":{"id":5,"name":"Hoang Gia Bao","category":"FITNESS","sessionPrice":300000,"sessionMinutes":60},"memberName":"Le Thu Hang","sessionDate":"2026-12-22","startTime":"18:00","price":300000,"status":"CANCELLED","rescheduleCount":0,"rescheduleFee":0,"cancelFee":150000,"refundAmount":150000,"cancelledBy":"MEMBER","cancelledDate":"2026-12-22","endTime":"19:00"}}
HTTP 200

=== 4.3 POST /api/bookings/21/cancel MEMBER (8 days -> 0% fee, refund 185000) ===
{"booking":{"id":21,"trainer":{"id":1,"name":"Nguyen Thu Ha","category":"YOGA","sessionPrice":185000,"sessionMinutes":60},"memberName":"Chu Thanh Tam","sessionDate":"2026-12-30","startTime":"12:00","price":185000,"status":"CANCELLED","rescheduleCount":0,"rescheduleFee":0,"cancelFee":0,"refundAmount":185000,"cancelledBy":"MEMBER","cancelledDate":"2026-12-22","endTime":"13:00"}}
HTTP 200

=== 4.3 POST /api/bookings/9/cancel GYM (rescheduled fee 45000 -> refund 195000) ===
{"booking":{"id":9,"trainer":{"id":2,"name":"Le Minh Chau","category":"YOGA","sessionPrice":150000,"sessionMinutes":90},"memberName":"Dang Quang Vinh","sessionDate":"2026-12-27","startTime":"08:00","price":150000,"status":"CANCELLED","rescheduleCount":2,"rescheduleFee":45000,"cancelFee":0,"refundAmount":195000,"cancelledBy":"GYM","cancelledDate":"2026-12-22","endTime":"09:30"}}
HTTP 200

=== 4.3 POST /api/bookings/14/cancel MEMBER (no-show 2026-12-19 -> 100% fee 250000, refund 0) ===
{"booking":{"id":14,"trainer":{"id":3,"name":"Pham Quoc Dung","category":"BOXING","sessionPrice":250000,"sessionMinutes":60},"memberName":"Cao Minh Tri","sessionDate":"2026-12-19","startTime":"19:00","price":250000,"status":"CANCELLED","rescheduleCount":0,"rescheduleFee":0,"cancelFee":250000,"refundAmount":0,"cancelledBy":"MEMBER","cancelledDate":"2026-12-22","endTime":"20:00"}}
HTTP 200

=== 4.3 POST /api/bookings/2/cancel ADMIN (invalid -> 400) ===
{"error":"cancelledBy must be MEMBER or GYM"}
HTTP 400

=== 4.3 POST /api/bookings/11/cancel MEMBER (already CHECKED_IN -> 409) ===
{"error":"Only BOOKED sessions can be cancelled"}
HTTP 409

=== 4.3 POST /api/bookings/4/check-in (after CANCELLED -> 409) ===
{"error":"Only BOOKED sessions can be checked in"}
HTTP 409

=== 4.3 POST /api/bookings/4/reschedule (after CANCELLED -> 409) ===
{"error":"Only BOOKED sessions can be rescheduled"}
HTTP 409

=== 4.3 GET /api/reports/monthly?month=2026-11 ===
{"month":"2026-11","categories":[{"category":"YOGA","checkedInCount":1,"cancelledCount":0,"revenue":150000},{"category":"BOXING","checkedInCount":1,"cancelledCount":0,"revenue":220000},{"category":"FITNESS","checkedInCount":0,"cancelledCount":1,"revenue":150000}],"totalCheckedIn":2,"totalCancelled":1,"totalRevenue":520000}
HTTP 200

=== 4.3 GET /api/reports/monthly?month=2026-12 ===
{"month":"2026-12","categories":[{"category":"YOGA","checkedInCount":2,"cancelledCount":3,"revenue":415000},{"category":"BOXING","checkedInCount":0,"cancelledCount":2,"revenue":316000},{"category":"FITNESS","checkedInCount":3,"cancelledCount":3,"revenue":960000}],"totalCheckedIn":5,"totalCancelled":8,"totalRevenue":1691000}
HTTP 200

=== 4.3 GET /api/reports/monthly?month=2026-13 ===
{"error":"month must be a valid YYYY-MM value"}
HTTP 400
```

---

## 5. Phản biện mã agent – mục 4.4 (`sample-agent.diff`)

| STT | Đoạn mã lỗi | Hậu quả khi chạy thật (ví dụ bằng dữ liệu mẫu) | Cách sửa đúng |
|---|---|---|---|
| 1 | `BookingService.checkInBooking`: `Booking booking = bookingRepository.findById(bookingId).orElse(null); if (booking == null || booking.getStatus() != BookingStatus.BOOKED) { throw new ApiException(HttpStatus.CONFLICT, "Only BOOKED sessions can be checked in"); }` | Gộp trường hợp buổi không tồn tại chung với lỗi sai trạng thái nên trả sai mã HTTP `409 Conflict` thay vì `404 Not Found`. Ví dụ: gọi `POST /api/bookings/999/check-in` sẽ trả `409` (`"Only BOOKED sessions can be checked in"`) thay vì `404` theo mục 4.1. | Dùng `Booking booking = findBooking(bookingId);` để ném `ApiException(HttpStatus.NOT_FOUND, "Booking not found")` khi không có bản ghi, sau đó mới kiểm tra `if (booking.getStatus() != BookingStatus.BOOKED)` để ném `409`. |
| 2 | `BookingService.rescheduleBooking` & `BookingRepository`: gọi `bookingRepository.findByTrainerIdAndSessionDate(trainer.getId(), newDate)` (không lọc theo trạng thái hoạt động `ACTIVE_STATUSES`). | Kiểm tra trùng giờ trên cả những buổi đã `CANCELLED`, vi phạm quy ước mục 3 ("chỉ buổi `BOOKED` hoặc `CHECKED_IN` giữ giờ của HLV"). Ví dụ dữ liệu mẫu: buổi `#6` của HLV 6 (`Dang Mai Linh`) ngày `2026-12-26 18:00` đã `CANCELLED`, nhưng khi đổi buổi `#7` (`2026-12-28 07:00`) sang `2026-12-26 18:00` lại bị chặn sai bằng lỗi `409 Conflict`. | Dùng phương thức có sẵn `bookingRepository.findByTrainerIdAndSessionDateAndStatusIn(trainer.getId(), newDate, ACTIVE_STATUSES)` (với `ACTIVE_STATUSES = List.of(BookingStatus.BOOKED, BookingStatus.CHECKED_IN)`) và vẫn lọc bỏ chính buổi đang đổi (`!other.getId().equals(booking.getId())`). |
| 3 | `BookingService.rescheduleBooking`: `int fee = Math.round(booking.getPrice() * percent / 100 / 1000) * 1000;` | Toàn bộ biểu thức bên trong `Math.round(...)` dùng phép chia nguyên `int` nên bị cắt cụt phần lẻ trước khi `Math.round` nhận giá trị, khiến quy tắc làm tròn đến nghìn đồng (`>= 500` làm tròn lên) bị sai. Ví dụ dữ liệu mẫu: đổi buổi `#8` (giá `185.000` VND) sang `07:00` (`10%`): `185000 * 10 / 100 / 1000 = 18500 / 1000 = 18`, thu phí `18.000` VND thay vì `19.000` VND; đổi buổi `#7` (`175.000` VND) sang `18:00` (`30%`): ra `52.000` VND thay vì `53.000` VND. | Dùng phép làm tròn nửa lên bằng số nguyên `long`: `((long) price * percent + 50_000L) / 100_000L * 1_000L` (hoặc `Math.round(price * percent / 100.0 / 1000.0) * 1000`). |

---

## 6. Git, phạm vi sửa và build (mục 4.5)

```text
--- git log --oneline (trước commit submission.md) ---
1f97272 feat(4.3): add cancellation with penalty, no-show rule, monthly report, and UI
16ad2e2 feat(4.2): add reschedule with tiered fee, MySQL history log, and UI
9f5e328 feat(4.1): fix booking sort order, add category filter and check-in
ce9f1ee docs: add AGENTS.md, spec, and implementation plan
72622c8 chore: initial starter-kit

--- git diff --stat 72622c8 HEAD ---
 AGENTS.md                                          |  27 +++
 docs/plan.md                                       |  60 +++++
 docs/spec.md                                       | 122 ++++++++++
 .../com/fitslot/controller/BookingController.java  |  35 ++-
 .../com/fitslot/controller/ReportController.java   |  23 ++
 .../java/com/fitslot/dto/CancelBookingRequest.java |   8 +
 .../com/fitslot/dto/MonthlyReportCategoryItem.java |  22 ++
 .../com/fitslot/dto/MonthlyReportResponse.java     |  30 +++
 .../com/fitslot/dto/RescheduleBookingRequest.java  |  12 +
 .../main/java/com/fitslot/model/RescheduleLog.java |  61 +++++
 .../com/fitslot/repository/BookingRepository.java  |   2 +-
 .../repository/RescheduleLogRepository.java        |   9 +
 .../java/com/fitslot/service/BookingService.java   | 215 +++++++++++++++-
 .../java/com/fitslot/BookingServiceLogicTest.java  |  42 ++++
 fitslot-booking/frontend/src/App.jsx               | 269 ++++++++++++++++++++-
 fitslot-booking/frontend/src/api/bookingsApi.js    |  39 ++-
 fitslot-booking/frontend/src/styles.css            |   5 +
 17 files changed, 971 insertions(+), 10 deletions(-)

--- .\gradlew.bat test --rerun-tasks (fitslot-booking/backend/) ---
BUILD SUCCESSFUL in 10s
TEST-com.fitslot.BookingServiceLogicTest.xml: tests="3" skipped="0" failures="0" errors="0"
  - reschedulePercent_matchesTierBoundaries() PASS (0.018s)
  - timesOverlap_treatsAdjacentSessionsAsNonOverlapping() PASS (0.002s)
  - roundPercentToThousand_usesHalfUp() PASS (0.001s)

--- Kiểm thử trực tiếp trên trình duyệt Chrome (http://localhost:5173, MySQL 8.0.46 + init.sql gốc) ---
- Tải trang ban đầu: tiêu đề "FitSlot", ngày hệ thống "2026-12-22", đủ 22 dòng, thứ tự bắt đầu bằng ID 18 (2026-11-12 08:00), không phải ID 12.
- 4.1 Lọc kết hợp Yoga + Đã đặt: đúng 4 buổi (ID: 1, 8, 9, 21).
- 4.1 Check-in #1: "Đã check-in buổi #1" (chuyển sang "Đã đến tập").
- 4.1 Check-in #2 (khác ngày): "Check-in is only allowed on the session date" (HTTP 409).
- 4.2 Đổi lịch #8 (giữ nguyên ngày/giờ cũ): "The new date and time are the same as the current ones" (HTTP 400).
- 4.2 Đổi lịch #8 (2026-12-25 19:00 -> 2026-12-26 07:00): "Đã đổi lịch buổi #8. Phí lần này: 19.000 VND".
- 4.2 Đổi lịch #5 (2026-12-23 10:00 trùng #4): "The trainer already has a session at the new time" (HTTP 409).
- 4.2 Đổi lịch #5 (2026-12-23 10:30 nối tiếp #4): "Đã đổi lịch buổi #5. Phí lần này: 22.000 VND".
- 4.2 Tải lại trang (Reload) -> bấm "Lịch sử" buổi #8: vẫn còn 1 bản ghi từ MySQL (2026-12-25 19:00 -> 2026-12-26 07:00, 19.000 VND, 2026-12-22).
- 4.3 Huỷ #4 (MEMBER): "Đã huỷ buổi #4 (MEMBER). Phí phạt: 66.000 VND, hoàn tiền: 154.000 VND".
- 4.3 Huỷ #9 (GYM, đã đổi lịch phí 45.000): "Đã huỷ buổi #9 (GYM). Phí phạt: 0 VND, hoàn tiền: 195.000 VND".
- 4.3 Huỷ #14 (quá ngày 2026-12-19, có cảnh báo "Quá ngày (chưa check-in)" và thông báo phạt 100%): "Đã huỷ buổi #14 (MEMBER). Phí phạt: 250.000 VND, hoàn tiền: 0 VND".
- 4.3 Báo cáo tháng 2026-11: Yoga 1/0/150.000 VND, Boxing 1/0/220.000 VND, Thể hình 0/1/150.000 VND, Tổng 2/1/520.000 VND.
- 4.3 Báo cáo tháng 2026-12: Yoga 2/2/415.000 VND, Boxing 0/2/316.000 VND, Thể hình 3/2/810.000 VND, Tổng 5/6/1.541.000 VND.
- Chức năng sẵn có (Đặt buổi): đặt HLV 1, "Test UI", 2026-12-28 10:00 -> "Đã đặt buổi #23"; đặt trùng lại -> "The trainer already has a session at this time" (HTTP 409).
- Tải lại trang lần cuối: buổi #23 và lịch sử đổi lịch buổi #8 vẫn còn nguyên từ MySQL.
- DevTools Console: 0 lỗi đỏ JS/React chưa bắt (chỉ có 4 phản hồi mạng HTTP 400/409 đúng các ca lỗi cố ý).

--- npm run build (fitslot-booking/frontend/) ---
vite v5.4.21 building for production...
✓ 32 modules transformed.
dist/index.html                   0.41 kB │ gzip:  0.28 kB
dist/assets/index-B5TmTirq.css    1.24 kB │ gzip:  0.58 kB
dist/assets/index-DQIlw0HF.js   153.02 kB │ gzip: 48.82 kB
✓ built in 490ms

--- git status ---
On branch main
nothing to commit, working tree clean

Nhận xét phạm vi sửa:
Không có tệp nào bị sửa ngoài phạm vi. Hai tệp gốc sample-agent.diff và fitslot-booking/database/init.sql hoàn toàn nguyên vẹn; các tệp nhạy cảm và thư mục build (.env, backend/build/, backend/.gradle/, backend/bin/, frontend/node_modules/, frontend/dist/) đều không được đưa vào Git.
```
