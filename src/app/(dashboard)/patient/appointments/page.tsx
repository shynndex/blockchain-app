"use client";

import { useState } from "react";
import {
  Calendar,
  Clock,
  Plus,
  MapPin,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useAppointments, createAppointment } from "@/hooks/use-appointments";
import type { AppointmentStatus } from "@/types";

const statusConfig: Record<
  AppointmentStatus,
  { label: string; icon: React.ElementType; color: string }
> = {
  pending: {
    label: "Chờ xác nhận",
    icon: AlertCircle,
    color: "bg-yellow-100 text-yellow-700",
  },
  confirmed: {
    label: "Đã xác nhận",
    icon: CheckCircle,
    color: "bg-green-100 text-green-700",
  },
  completed: {
    label: "Hoàn thành",
    icon: CheckCircle,
    color: "bg-blue-100 text-blue-700",
  },
  cancelled: {
    label: "Đã hủy",
    icon: XCircle,
    color: "bg-red-100 text-red-700",
  },
};

export default function PatientAppointmentsPage() {
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState("all");
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingData, setBookingData] = useState({
    doctor_id: "",
    appointment_date: "",
    reason: "",
  });

  const { appointments, isLoading, isError, mutate } = useAppointments({
    patient_id: user?.role === "patient" ? user.id : undefined,
  });

  const filteredAppointments = appointments.filter((apt) => {
    const status = (apt as Record<string, unknown>).status as string;
    return filterStatus === "all" || status === filterStatus;
  });

  const upcomingAppointments = filteredAppointments.filter(
    (apt) =>
      (apt as Record<string, unknown>).status === "pending" || (apt as Record<string, unknown>).status === "confirmed"
  );

  const pastAppointments = filteredAppointments.filter(
    (apt) =>
      (apt as Record<string, unknown>).status === "completed" || (apt as Record<string, unknown>).status === "cancelled"
  );

  const handleBookAppointment = async () => {
    if (!bookingData.doctor_id || !bookingData.appointment_date) {
      return;
    }

    setIsBooking(true);
    try {
      await createAppointment({
        patient_id: user?.id || "",
        doctor_id: bookingData.doctor_id,
        appointment_date: bookingData.appointment_date,
        reason: bookingData.reason || undefined,
      });
      setShowBookingModal(false);
      setBookingData({ doctor_id: "", appointment_date: "", reason: "" });
      mutate();
    } catch (err) {
      console.error("Failed to book appointment:", err);
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
        <p className="mt-2 text-sm text-red-700">
          Không thể tải danh sách lịch hẹn
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Lịch hẹn</h1>
          <p className="mt-1 text-slate-600">
            Quản lý lịch hẹn khám bệnh
          </p>
        </div>
        <button
          onClick={() => setShowBookingModal(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg"
        >
          <Plus className="h-4 w-4" />
          Đặt lịch mới
        </button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-slate-400" />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
        >
          <option value="all">Tất cả</option>
          <option value="pending">Chờ xác nhận</option>
          <option value="confirmed">Đã xác nhận</option>
          <option value="completed">Hoàn thành</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>

      {/* Upcoming Appointments */}
      {upcomingAppointments.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Lịch hẹn sắp tới
          </h2>
          <div className="space-y-4">
            {upcomingAppointments.map((apt) => {
              const a = apt as Record<string, unknown>;
              const status = a.status as AppointmentStatus;
              const statusInfo = statusConfig[status];
              const StatusIcon = statusInfo.icon;
              const aptDate = a.appointment_date
                ? new Date(a.appointment_date as string)
                : null;
              return (
                <div
                  key={a.id as string}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-sky-100">
                        <Calendar className="h-7 w-7 text-sky-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          Lịch hẹn #{(a.id as string).slice(0, 8)}
                        </h3>
                        <div className="mt-2 flex items-center gap-4 text-sm text-slate-600">
                          {aptDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {aptDate.toLocaleDateString("vi-VN")}
                            </span>
                          )}
                          {aptDate && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {aptDate.toLocaleTimeString("vi-VN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          )}
                        </div>
                        {a.reason && (
                          <p className="mt-2 text-sm text-slate-500">
                            Lý do: {a.reason as string}
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium ${statusInfo.color}`}
                    >
                      <StatusIcon className="h-4 w-4" />
                      {statusInfo.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Past Appointments */}
      {pastAppointments.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Lịch sử hẹn
          </h2>
          <div className="space-y-4">
            {pastAppointments.map((apt) => {
              const a = apt as Record<string, unknown>;
              const status = a.status as AppointmentStatus;
              const statusInfo = statusConfig[status];
              const StatusIcon = statusInfo.icon;
              const aptDate = a.appointment_date
                ? new Date(a.appointment_date as string)
                : null;
              return (
                <div
                  key={a.id as string}
                  className="rounded-2xl border border-slate-200 bg-white p-6 opacity-80"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100">
                        <Calendar className="h-7 w-7 text-slate-500" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-700">
                          Lịch hẹn #{(a.id as string).slice(0, 8)}
                        </h3>
                        <div className="mt-2 flex items-center gap-4 text-sm text-slate-500">
                          {aptDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {aptDate.toLocaleDateString("vi-VN")}
                            </span>
                          )}
                        </div>
                        {a.reason && (
                          <p className="mt-2 text-sm text-slate-500">
                            Lý do: {a.reason as string}
                          </p>
                        )}
                        {a.notes && (
                          <p className="mt-1 text-sm text-slate-500 italic">
                            Ghi chú: {a.notes as string}
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium ${statusInfo.color}`}
                    >
                      <StatusIcon className="h-4 w-4" />
                      {statusInfo.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {filteredAppointments.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <Calendar className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="mt-4 text-lg font-medium text-slate-900">
            Không có lịch hẹn
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            Bạn chưa có lịch hẹn nào. Đặt lịch ngay!
          </p>
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">
              Đặt lịch hẹn mới
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Chọn bác sĩ và thời gian phù hợp
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Bác sĩ ID *
                </label>
                <input
                  type="text"
                  value={bookingData.doctor_id}
                  onChange={(e) =>
                    setBookingData({ ...bookingData, doctor_id: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  placeholder="UUID của bác sĩ"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Ngày hẹn *
                </label>
                <input
                  type="datetime-local"
                  value={bookingData.appointment_date}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      appointment_date: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Lý do khám
                </label>
                <textarea
                  rows={3}
                  value={bookingData.reason}
                  onChange={(e) =>
                    setBookingData({ ...bookingData, reason: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Mô tả lý do khám..."
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowBookingModal(false)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                onClick={handleBookAppointment}
                disabled={
                  isBooking || !bookingData.doctor_id || !bookingData.appointment_date
                }
                className="flex-1 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg disabled:opacity-50"
              >
                {isBooking ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang đặt...
                  </span>
                ) : (
                  "Đặt lịch"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
