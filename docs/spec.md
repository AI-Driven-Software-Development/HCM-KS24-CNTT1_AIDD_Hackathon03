# Đặc tả kỹ thuật FitSlot Booking (Đề 03 – Hackathon 01)

Ngày hệ thống cố định: `TODAY = 2026-12-22` (đọc từ `FITSLOT_TODAY`).
Mọi lỗi trả JSON `{ "error": "..." }` với mã `400` (dữ liệu sai), `404` (không tìm thấy), `409` (vi phạm trạng thái/quy tắc).

## 1. Mục 4.1 – Thứ tự danh sách, lọc theo loại lớp và check-in

### 1.1. Danh sách buổi tập và lọc kết hợp
- Endpoint: `GET /api/bookings?status=<BookingStatus>&category=<ClassCategory>`
- Thứ tự cố định kể cả khi có lọc: `sessionDate ASC`, sau đó `startTime ASC`, sau đó `id ASC`.
- `status`: tùy chọn (`BOOKED`, `CHECKED_IN`, `CANCELLED`). Giá trị khác → `400`.
- `category`: tùy chọn (`YOGA`, `BOXING`, `FITNESS`, lấy từ `booking.trainer.category`). Giá trị khác → `400`.
- Cho phép dùng riêng từng bộ lọc hoặc kết hợp cả hai.
- Phản hồi: `200 OK` `{ "bookings": [...] }`.

### 1.2. Chi tiết buổi tập và lịch sử đổi lịch
- Endpoint: `GET /api/bookings/{id}`
- Không tồn tại → `404`.
- Phản hồi: `200 OK` `{ "booking": {...}, "history": [...] }` (lịch sử sắp theo `id ASC`).

### 1.3. Check-in buổi tập
- Endpoint: `POST /api/bookings/{id}/check-in`
- Thứ tự kiểm:
  1. Không tìm thấy buổi tập → `404`.
  2. Trạng thái khác `BOOKED` (bao gồm `CHECKED_IN` và `CANCELLED`) → `409`.
  3. `sessionDate != TODAY` (quá khứ hoặc tương lai) → `409`.
- Thành công: chuyển `status` sang `CHECKED_IN`, lưu MySQL, trả `200 OK` `{ "booking": {...} }`.

### 1.4. Giao diện React (4.1)
- Thêm ô chọn loại lớp (`Tất cả loại lớp`, `Yoga`, `Boxing`, `Thể hình`) kết hợp được với ô chọn trạng thái.
- Thêm nút `Check-in` trên mỗi dòng buổi `BOOKED`, hiển thị banner thành công/lỗi và tải lại danh sách.

## 2. Mục 4.2 – Đổi lịch buổi tập có tính phí và lưu lịch sử

### 2.1. Bảng lưu lịch sử MySQL (`reschedule_logs`)
Tự tạo qua Hibernate `ddl-auto=update` (không sửa `database/init.sql`):
- `id` (`BIGINT`, PK, auto increment)
- `booking_id` (`BIGINT`, NOT NULL)
- `old_date` (`DATE`, NOT NULL)
- `old_start_time` (`TIME`, NOT NULL)
- `new_date` (`DATE`, NOT NULL)
- `new_start_time` (`TIME`, NOT NULL)
- `fee` (`INT`, NOT NULL)
- `created_at` (`DATE`, NOT NULL – ghi `TODAY`)

### 2.2. API đổi lịch
- Endpoint: `POST /api/bookings/{id}/reschedule`
- Body: `{ "newDate": "YYYY-MM-DD", "newStartTime": "HH:mm" }`
- HLV và `price` giữ nguyên.
- Quy tắc kiểm tra:
  1. Không tồn tại → `404`.
  2. Trạng thái khác `BOOKED` → `409`.
  3. `sessionDate <= TODAY` (buổi hôm nay hoặc đã qua) → `409`.
  4. `newDate` sai dạng `YYYY-MM-DD` hoặc ngày không có thật → `400`.
  5. `newDate <= TODAY` → `400`.
  6. `newDate > sessionDate + 7 ngày` (ví dụ buổi `2026-12-26` đổi được đến hết `2027-01-02`) → `400`.
  7. `newStartTime` sai dạng `HH:mm`, phút khác `00`/`30`, bắt đầu trước `06:00` hoặc kết thúc sau `22:00` (theo `trainer.sessionMinutes`) → `400`.
  8. `newDate == oldDate && newStartTime == oldStartTime` → `400`.
  9. `rescheduleCount >= 2` → `409`.
  10. Trùng giờ với buổi khác (khác chính nó) cùng HLV, cùng `newDate` có trạng thái `BOOKED` hoặc `CHECKED_IN` → `409`. Buổi `CANCELLED` không chặn; nối tiếp đúng giờ kết thúc được phép.
- Phí đổi lịch (tính trên `booking.price`, theo **giờ bắt đầu mới**):
  - Trước `12:00`: `10%`
  - Từ `12:00` đến trước `17:00`: `20%`
  - Từ `17:00` trở đi: `30%`
  - Làm tròn đến nghìn đồng nửa lên (`>= 500` làm tròn lên, `< 500` bỏ), ví dụ `10% × 185.000 = 18.500 → 19.000`, `20% × 185.000 = 37.000`.
- Cập nhật trong `@Transactional`: cập nhật `sessionDate`, `startTime`, `rescheduleCount += 1`, `rescheduleFee += fee`; thêm bản ghi vào `reschedule_logs`.
- Phản hồi: `200 OK` `{ "booking": {...}, "fee": <int>, "history": [...] }`.

### 2.3. Giao diện React (4.2)
- Hiển thị số lần đổi và tổng phí đổi lịch của từng buổi.
- Nút `Đổi lịch` mở biểu mẫu nhập `Ngày mới`, `Giờ mới` (chỉ cho buổi `BOOKED`).
- Nút `Lịch sử` gọi `GET /api/bookings/{id}` để xem toàn bộ lịch sử đổi lịch lưu trong MySQL; tải lại trang vẫn còn dữ liệu.

## 3. Mục 4.3 – Huỷ buổi có phí phạt, quy tắc học viên vắng mặt và báo cáo theo tháng

### 3.1. Huỷ buổi
- Endpoint: `POST /api/bookings/{id}/cancel`
- Body: `{ "cancelledBy": "MEMBER" | "GYM" }`
- Quy tắc kiểm tra:
  1. Không tồn tại → `404`.
  2. Trạng thái khác `BOOKED` → `409`.
  3. `cancelledBy` thiếu hoặc khác `MEMBER`/`GYM` → `400`.
- Tính phí phạt và tiền hoàn (`daysNotice = sessionDate - TODAY`):
  - `GYM` huỷ: `cancelFee = 0`, `refundAmount = price + rescheduleFee`.
  - `MEMBER` huỷ:
    - `daysNotice >= 3`: phạt `0%`
    - `daysNotice == 1` hoặc `2`: phạt `30%`
    - `daysNotice == 0` (đúng ngày tập): phạt `50%`
    - `daysNotice < 0` (học viên vắng mặt – xem mục 3.2): phạt `100%`
    - Làm tròn phí phạt đến nghìn đồng; `refundAmount = price - cancelFee` (không hoàn `rescheduleFee`).
- Cập nhật `status = CANCELLED`, `cancelFee`, `refundAmount`, `cancelledBy`, `cancelledDate = TODAY`.
- Sau khi `CANCELLED`, gọi check-in, đổi lịch hoặc huỷ lại đều trả `409`.
- Phản hồi: `200 OK` `{ "booking": {...} }`.

### 3.2. Quy tắc tự quyết – Học viên vắng mặt (No-show)
- **Câu hỏi:** Với buổi tập đã qua ngày tập (`sessionDate < TODAY`) nhưng vẫn ở trạng thái `BOOKED`, chưa check-in (ví dụ buổi `#14`, ngày `2026-12-19`, giá `250.000` VND), hệ thống xử lý bằng thao tác nào, chuyển sang trạng thái nào, có tính phí phạt hay hoàn tiền không?
- **Quyết định:** Xử lý bằng thao tác Huỷ buổi (`POST /api/bookings/{id}/cancel`) với `cancelledBy = "MEMBER"`. Buổi chuyển sang trạng thái `CANCELLED`, `cancelledDate = TODAY`, phạt **100% giá buổi** (`cancelFee = price`), **không hoàn tiền** (`refundAmount = 0`, không hoàn phí đổi lịch đã trả). Nếu phòng tập xác nhận lỗi từ phía phòng tập (`cancelledBy = "GYM"`), vẫn áp dụng quy tắc GYM huỷ (`cancelFee = 0`, hoàn `price + rescheduleFee`).
- **Lý do:** Học viên không đến tập và không báo trước làm mất toàn bộ khung giờ của HLV, mức độ nghiêm trọng cao hơn huỷ đúng ngày tập (50%), nên áp mức phạt 100% nhất quán với bậc thang `0% → 30% → 50% → 100%`. Dùng trạng thái `CANCELLED` giúp tương thích hoàn toàn với lược đồ `init.sql` và công thức doanh thu báo cáo tháng (`price + rescheduleFee - refundAmount = 250.000` VND).
- **Ca kiểm:** Buổi `#14` (`2026-12-19`, `BOOKED`, `250.000` VND): gọi `POST /api/bookings/14/cancel` với `{"cancelledBy":"MEMBER"}` → HTTP `200`, `status = "CANCELLED"`, `cancelFee = 250000`, `refundAmount = 0`, `cancelledBy = "MEMBER"`, `cancelledDate = "2026-12-22"`; báo cáo tháng `2026-12` ghi nhận nhóm `BOXING` tăng 1 buổi huỷ và doanh thu thêm `250.000` VND.

### 3.3. Báo cáo theo tháng
- Endpoint: `GET /api/reports/monthly?month=YYYY-MM`
- Thiếu hoặc sai định dạng `YYYY-MM` / tháng không tồn tại (ví dụ `2026-13`) → `400`.
- Tính các buổi có `sessionDate` thuộc tháng đó, nhóm theo đủ 3 loại `YOGA`, `BOXING`, `FITNESS` (loại không có buổi nào thì mọi số bằng `0`).
- Chỉ tính buổi `CHECKED_IN` và `CANCELLED` (bỏ qua `BOOKED`):
  - `checkedInCount`: số buổi `CHECKED_IN`.
  - `cancelledCount`: số buổi `CANCELLED`.
  - `revenue`: tổng `(price + rescheduleFee - refundAmount)`.
- Phản hồi: `200 OK` `{ "month": "YYYY-MM", "categories": [...], "totalCheckedIn": ..., "totalCancelled": ..., "totalRevenue": ... }`.

### 3.4. Giao diện React (4.3)
- Nút `Huỷ` trên mỗi dòng `BOOKED` mở biểu mẫu chọn `MEMBER` hoặc `GYM` (ghi chú rõ trường hợp quá ngày vắng mặt phạt 100%).
- Hiển thị thông tin huỷ (phí phạt, hoàn tiền, bên huỷ) ở bảng khi trạng thái là `CANCELLED`.
- Thẻ **Báo cáo theo tháng** chọn tháng (`input type="month"`), hiển thị đủ 3 loại lớp và dòng tổng cộng.

## 4. Phạm vi không làm (Out of scope)
- Đăng nhập, xác thực tài khoản và phân quyền.
- Thanh toán trực tuyến hoặc đối soát cổng thanh toán.
- Thêm, sửa, xoá huấn luyện viên.
- Gửi thông báo qua email, SMS hoặc ứng dụng chat.
- Đổi huấn luyện viên khi đổi lịch buổi tập.
- Tự động chạy tác vụ nền (cron) quét buổi vắng mặt.
