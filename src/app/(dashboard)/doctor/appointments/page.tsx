"use client";

import { useState } from "react";
import {
  Calendar,
  Clock,
  User,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  MapPin,
} from "lucide-react";

interface Appointment {
  id: string;
  patient_name: string;
  patient_wallet: string;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  reason: string;
  notes?: string;
}

const mockAppointments: Appointment[] = [
  {
    id: "1",
    patient_name: "Nguyễn Văn An",
    patient_wallet: "0x1234...5678",
    date: "18/06/2026",
    time: "09:00",
    status: "confirmed",
    reason: "Tái khám cholesterol",
  },
  {
    id: "2",
    patient_name: "Trần Thị Bình",
    patient_wallet: "0xabcd...ef01",
    date: "18/06/2026",
    time: "10:30",
    status: "confirmed",
    reason: "Khám thai 24 tuần",
  },
  {
    id: "3",
    patient_name: "Lê Hoàng Dũng",
    patient_wallet: "0x9876...5432",
    date: "18/06/2026",
    time: "14:00",
    status: "pending",
    reason: "Kết quả X-quang",
  },
  {
    id: "4",
    patient_name: "Phạm Thị Em",
    patient_wallet: "0x1111...0000",
    date: "19/06/2026",
    time: "08:30",
    status: "pending",
    reason: "Tái khám sau phẫu thuật",
  },
  {
    id: "5",
    patient_name: "Hoàng Văn Phúc",
    patient_wallet: "0xaaaa...5555",
    date: "15/06/2026",
    time: "09:00",
    status: "completed",
    reason: "Khám tổng quát",
    notes: "Bệnh nhân khỏe mạnh, không phát hiện vấn đề",
  },
];

const statusConfig = {
  pending: {
    label: "Chờ xác nhận",
    icon: AlertCircle,
    color: "bg-yellow-100 text-yellow-700",
    actionColor: "bg-green-100 text-green-700 hover:bg-green-200",
    actionLabel: "Xác nhận",
  },
  confirmed: {
    label: "Đã xác nhận",
    icon: CheckCircle,
    color: "bg-green-100 text-green-700",
    actionColor: "bg-blue-100 text-blue-700 hover:bg-blue-200",
    actionLabel: "Hoàn thành",
  },
  completed: {
    label: "Hoàn thành",
    icon: CheckCircle,
    color: "bg-blue-100 text-blue-700",
    actionColor: "",
    actionLabel: "",
  },
  cancelled: {
    label: "Đã hủy",
    icon: XCircle,
    color: "bg-red-100 text-red-700",
    actionColor: "",
    actionLabel: "",
  },
};

export default function DoctorAppointmentsPage() {
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedDate, setSelectedDate] = useState("18/06/2026");

  const filteredAppointments = mockAppointments.filter((apt) => {
    const matchesStatus =
      filterStatus === "all" || apt.status === filterStatus;
    const matchesDate = apt.date === selectedDate;
    return matchesStatus && matchesDate;
  });

  const handleAction = (aptId: string, action: string) => {
    console.log(`Action ${action} on appointment ${aptId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lịch hẹn</h1>
        <p className="mt-1 text-slate-600">
          Quản lý lịch hẹn khám bệnh của bạn
        </p>
      </div>

      {/* Date Selector */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-slate-400" />
          <span className="text-sm font-medium text-slate-700">
            Chọn ngày:
          </span>
        </div>
        <div className="flex gap-2">
          {["18/06/2026", "19/06/2026", "20/06/2026"].map((date) => (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                selectedDate === date
                  ? "bg-sky-500 text-white"
                  : "bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {date}
            </button>
          ))}
        </div>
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
        </select>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.map((apt) => {
          const statusInfo = statusConfig[apt.status];
          const StatusIcon = statusInfo.icon;
          return (
            <div
              key={apt.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-sky-100 text-lg font-bold text-sky-700">
                    {apt.time}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {apt.patient_name}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                      <User className="h-4 w-4" />
                      <span className="font-mono text-xs">
                        {apt.patient_wallet}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      Lý do: {apt.reason}
                    </p>
                    {apt.notes && (
                      <p className="mt-1 text-sm text-slate-500 italic">
                        Ghi chú: {apt.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium ${statusInfo.color}`}
                  >
                    <StatusIcon className="h-4 w-4" />
                    {statusInfo.label}
                  </span>

                  {statusInfo.actionLabel && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAction(apt.id, "cancel")}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                      >
                        Hủy
                      </button>
                      <button
                        onClick={() =>
                          handleAction(
                            apt.id,
                            apt.status === "pending" ? "confirm" : "complete"
                          )
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${statusInfo.actionColor}`}
                      >
                        {statusInfo.actionLabel}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredAppointments.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <Calendar className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="mt-4 text-lg font-medium text-slate-900">
            Không có lịch hẹn
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            Không có lịch hẹn nào cho ngày được chọn
          </p>
        </div>
      )}
    </div>
  );
}
