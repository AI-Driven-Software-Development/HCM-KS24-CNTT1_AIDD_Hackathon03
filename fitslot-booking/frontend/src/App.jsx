import { useEffect, useState } from "react";
import {
  cancelBooking,
  checkInBooking,
  createBooking,
  fetchBookingDetail,
  fetchBookings,
  fetchHealth,
  fetchMonthlyReport,
  fetchTrainers,
  rescheduleBooking,
} from "./api/bookingsApi";

const INITIAL_FORM = {
  trainerId: "1",
  memberName: "",
  sessionDate: "2026-12-24",
  startTime: "09:00",
};

const STATUS_LABELS = {
  BOOKED: "Đã đặt",
  CHECKED_IN: "Đã đến tập",
  CANCELLED: "Đã huỷ",
};

const CATEGORY_LABELS = {
  YOGA: "Yoga",
  BOXING: "Boxing",
  FITNESS: "Thể hình",
};

const money = (value) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;

export default function App() {
  const [today, setToday] = useState("...");
  const [trainers, setTrainers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filters, setFilters] = useState({ status: "", category: "" });
  const [banner, setBanner] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ newDate: "", newStartTime: "09:00" });
  const [historyView, setHistoryView] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelledBy, setCancelledBy] = useState("MEMBER");
  const [reportMonth, setReportMonth] = useState("2026-12");
  const [report, setReport] = useState(null);

  async function refreshReport(month = reportMonth) {
    try {
      const data = await fetchMonthlyReport(month);
      setReport(data);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function refreshList(nextFilters = filters) {
    try {
      const [healthData, bookingsData] = await Promise.all([fetchHealth(), fetchBookings(nextFilters)]);
      setToday(healthData.today);
      setBookings(bookingsData.bookings);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  useEffect(() => {
    refreshList();
    refreshReport("2026-12");
    fetchTrainers()
      .then((data) => setTrainers(data.trainers))
      .catch((err) => setBanner({ type: "err", text: err.message }));
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    try {
      const data = await createBooking({ ...form, trainerId: Number(form.trainerId) });
      setBanner({ type: "ok", text: `Đã đặt buổi #${data.booking.id}` });
      setForm(INITIAL_FORM);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function changeFilter(field, value) {
    const next = { ...filters, [field]: value };
    setFilters(next);
    refreshList(next);
  }

  async function handleCheckIn(id) {
    try {
      await checkInBooking(id);
      setBanner({ type: "ok", text: `Đã check-in buổi #${id}` });
      await Promise.all([refreshList(), refreshReport()]);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function openReschedule(booking) {
    setRescheduleTarget(booking);
    setRescheduleForm({ newDate: booking.sessionDate, newStartTime: booking.startTime });
  }

  async function handleRescheduleSubmit(event) {
    event.preventDefault();
    if (!rescheduleTarget) return;
    try {
      const data = await rescheduleBooking(rescheduleTarget.id, rescheduleForm);
      setBanner({
        type: "ok",
        text: `Đã đổi lịch buổi #${rescheduleTarget.id}. Phí lần này: ${money(data.fee)}`,
      });
      setHistoryView({ booking: data.booking, history: data.history });
      setRescheduleTarget(null);
      await Promise.all([refreshList(), refreshReport()]);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function openCancel(booking) {
    setCancelTarget(booking);
    setCancelledBy("MEMBER");
  }

  async function handleCancelSubmit(event) {
    event.preventDefault();
    if (!cancelTarget) return;
    try {
      const data = await cancelBooking(cancelTarget.id, cancelledBy);
      const b = data.booking;
      setBanner({
        type: "ok",
        text: `Đã huỷ buổi #${b.id} (${b.cancelledBy}). Phí phạt: ${money(b.cancelFee)}, hoàn tiền: ${money(b.refundAmount)}`,
      });
      setCancelTarget(null);
      await Promise.all([refreshList(), refreshReport()]);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleViewHistory(id) {
    try {
      const data = await fetchBookingDetail(id);
      setHistoryView({ booking: data.booking, history: data.history });
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  return (
    <div>
      <h1>FitSlot</h1>
      <div className="meta">Quản lý đặt buổi tập với huấn luyện viên · Ngày hệ thống: {today}</div>

      {banner && <div className={`banner ${banner.type}`}>{banner.text}</div>}

      <div className="card">
        <h3>Đặt buổi tập</h3>
        <form className="form-grid" onSubmit={handleCreate}>
          <select value={form.trainerId} onChange={(e) => setForm({ ...form, trainerId: e.target.value })}>
            {trainers.map((trainer) => (
              <option key={trainer.id} value={trainer.id}>
                {trainer.name} - {CATEGORY_LABELS[trainer.category]} ({money(trainer.sessionPrice)}, {trainer.sessionMinutes} phút)
              </option>
            ))}
          </select>
          <input
            placeholder="Tên học viên"
            value={form.memberName}
            onChange={(e) => setForm({ ...form, memberName: e.target.value })}
          />
          <span />
          <label>
            Ngày tập <input type="date" value={form.sessionDate} onChange={(e) => setForm({ ...form, sessionDate: e.target.value })} />
          </label>
          <label>
            Giờ bắt đầu <input type="time" step="1800" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
          </label>
          <button type="submit">Đặt buổi</button>
        </form>
      </div>

      <div className="card">
        <div className="filter-row">
          <select value={filters.status} onChange={(e) => changeFilter("status", e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <select value={filters.category} onChange={(e) => changeFilter("category", e.target.value)}>
            <option value="">Tất cả loại lớp</option>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Huấn luyện viên</th><th>Loại</th><th>Học viên</th><th>Ngày</th><th>Giờ</th><th>Giá buổi</th><th>Đổi lịch</th><th>Trạng thái</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.id}</td>
                <td>{booking.trainer?.name}</td>
                <td>{CATEGORY_LABELS[booking.trainer?.category]}</td>
                <td>{booking.memberName}</td>
                <td>{booking.sessionDate}</td>
                <td>{booking.startTime} - {booking.endTime}</td>
                <td>{money(booking.price)}</td>
                <td>
                  {booking.rescheduleCount > 0 ? `${booking.rescheduleCount} lần (${money(booking.rescheduleFee)})` : "0"}
                </td>
                <td>
                  <div>{STATUS_LABELS[booking.status] || booking.status}</div>
                  {booking.status === "CANCELLED" && (
                    <div className="sub-text">
                      {booking.cancelledBy} · Phạt {money(booking.cancelFee)} · Hoàn {money(booking.refundAmount)}
                    </div>
                  )}
                  {booking.status === "BOOKED" && today !== "..." && booking.sessionDate < today && (
                    <div className="sub-text warn-text">Quá ngày (chưa check-in)</div>
                  )}
                </td>
                <td className="actions-cell">
                  {booking.status === "BOOKED" && (
                    <>
                      <button type="button" onClick={() => handleCheckIn(booking.id)}>Check-in</button>
                      <button type="button" className="secondary" onClick={() => openReschedule(booking)}>Đổi lịch</button>
                      <button type="button" className="danger" onClick={() => openCancel(booking)}>Huỷ</button>
                    </>
                  )}
                  <button type="button" className="secondary" onClick={() => handleViewHistory(booking.id)}>Lịch sử</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rescheduleTarget && (
        <div className="card">
          <h3>Đổi lịch buổi #{rescheduleTarget.id} ({rescheduleTarget.memberName})</h3>
          <form className="form-grid" onSubmit={handleRescheduleSubmit}>
            <label>
              Ngày mới{" "}
              <input
                type="date"
                value={rescheduleForm.newDate}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, newDate: e.target.value })}
              />
            </label>
            <label>
              Giờ mới{" "}
              <input
                type="time"
                step="1800"
                value={rescheduleForm.newStartTime}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, newStartTime: e.target.value })}
              />
            </label>
            <div className="actions-cell">
              <button type="submit">Xác nhận đổi lịch</button>
              <button type="button" className="secondary" onClick={() => setRescheduleTarget(null)}>Đóng</button>
            </div>
          </form>
        </div>
      )}

      {cancelTarget && (
        <div className="card">
          <h3>Huỷ buổi #{cancelTarget.id} ({cancelTarget.memberName} – {cancelTarget.sessionDate})</h3>
          {today !== "..." && cancelTarget.sessionDate < today && (
            <div className="meta">
              Buổi đã quá ngày tập (học viên vắng mặt): chọn MEMBER sẽ phạt 100% giá buổi, không hoàn tiền.
            </div>
          )}
          <form className="filter-row" onSubmit={handleCancelSubmit}>
            <select value={cancelledBy} onChange={(e) => setCancelledBy(e.target.value)}>
              <option value="MEMBER">MEMBER (Học viên huỷ / vắng mặt)</option>
              <option value="GYM">GYM (Phòng tập huỷ, hoàn cả phí đổi lịch)</option>
            </select>
            <button type="submit" className="danger">Xác nhận huỷ</button>
            <button type="button" className="secondary" onClick={() => setCancelTarget(null)}>Đóng</button>
          </form>
        </div>
      )}

      {historyView && (
        <div className="card">
          <div className="card-header">
            <h3>Lịch sử đổi lịch buổi #{historyView.booking.id} ({historyView.booking.memberName})</h3>
            <button type="button" className="secondary" onClick={() => setHistoryView(null)}>Đóng</button>
          </div>
          {historyView.history.length === 0 ? (
            <div className="meta">Chưa có bản ghi đổi lịch nào trong cơ sở dữ liệu.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Lần</th><th>Ngày cũ</th><th>Giờ cũ</th><th>Ngày mới</th><th>Giờ mới</th><th>Phí</th><th>Ngày thực hiện</th>
                </tr>
              </thead>
              <tbody>
                {historyView.history.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{idx + 1}</td>
                    <td>{item.oldDate}</td>
                    <td>{item.oldStartTime}</td>
                    <td>{item.newDate}</td>
                    <td>{item.newStartTime}</td>
                    <td>{money(item.fee)}</td>
                    <td>{item.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3>Báo cáo theo tháng</h3>
          <div className="actions-cell">
            <input
              type="month"
              value={reportMonth}
              onChange={(e) => {
                setReportMonth(e.target.value);
                if (e.target.value) refreshReport(e.target.value);
              }}
            />
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setReportMonth("2026-11");
                refreshReport("2026-11");
              }}
            >
              2026-11
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setReportMonth("2026-12");
                refreshReport("2026-12");
              }}
            >
              2026-12
            </button>
          </div>
        </div>
        {report && (
          <table>
            <thead>
              <tr>
                <th>Loại lớp</th><th>Số buổi đã tập</th><th>Số buổi bị huỷ</th><th>Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {report.categories.map((item) => (
                <tr key={item.category}>
                  <td>{CATEGORY_LABELS[item.category] || item.category}</td>
                  <td>{item.checkedInCount}</td>
                  <td>{item.cancelledCount}</td>
                  <td>{money(item.revenue)}</td>
                </tr>
              ))}
              <tr>
                <td><strong>Tổng cộng</strong></td>
                <td><strong>{report.totalCheckedIn}</strong></td>
                <td><strong>{report.totalCancelled}</strong></td>
                <td><strong>{money(report.totalRevenue)}</strong></td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
