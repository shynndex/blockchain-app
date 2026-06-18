"use client";

import {
  Users,
  FileText,
  Calendar,
  Clock,
  TrendingUp,
  Plus,
} from "lucide-react";

const stats = [
  {
    name: "Bệnh nhân phụ trách",
    value: "8",
    icon: Users,
    change: "+2 tháng này",
    color: "bg-blue-500",
  },
  {
    name: "Hồ sơ đã tạo",
    value: "24",
    icon: FileText,
    change: "+5 tuần này",
    color: "bg-emerald-500",
  },
  {
    name: "Lịch hẹn hôm nay",
    value: "3",
    icon: Calendar,
    change: "Còn 2 lịch",
    color: "bg-purple-500",
  },
  {
    name: "Consent chờ duyệt",
    value: "1",
    icon: Clock,
    change: "Cần xử lý",
    color: "bg-orange-500",
  },
];

const todayAppointments = [
  {
    id: "1",
    patient: "Nguyễn Văn An",
    time: "09:00",
    reason: "Tái khám cholesterol",
    status: "confirmed",
  },
  {
    id: "2",
    patient: "Trần Thị Bình",
    time: "10:30",
    reason: "Khám thai 24 tuần",
    status: "confirmed",
  },
  {
    id: "3",
    patient: "Lê Hoàng Dũng",
    time: "14:00",
    reason: "Kết quả X-quang",
    status: "pending",
  },
];

export default function DoctorDashboard() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Xin chào, Bác sĩ 👨‍⚕️
          </h1>
          <p className="mt-1 text-slate-600">
            Quản lý bệnh nhân và hồ sơ bệnh án
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg">
          <Plus className="h-4 w-4" />
          Tạo hồ sơ mới
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.name}
            className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
              >
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-slate-900">
                {stat.value}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-slate-900">{stat.name}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <TrendingUp className="h-3 w-3" />
                {stat.change}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Today Appointments */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Lịch hẹn hôm nay
          </h2>
          <a
            href="/dashboard/doctor/appointments"
            className="text-sm font-medium text-sky-600 hover:text-sky-700"
          >
            Xem tất cả →
          </a>
        </div>
        <div className="space-y-3">
          {todayAppointments.map((apt) => (
            <div
              key={apt.id}
              className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition-colors hover:bg-slate-50"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-lg font-bold text-sky-700">
                  {apt.time}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {apt.patient}
                  </p>
                  <p className="text-xs text-slate-500">{apt.reason}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {apt.status === "confirmed" ? (
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                    Đã xác nhận
                  </span>
                ) : (
                  <button className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700 transition-colors hover:bg-yellow-200">
                    Xác nhận
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
