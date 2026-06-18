"use client";

import {
  FileText,
  Calendar,
  Shield,
  Clock,
  TrendingUp,
  Wallet,
} from "lucide-react";

const stats = [
  {
    name: "Hồ sơ bệnh án",
    nameEn: "Medical Records",
    value: "12",
    icon: FileText,
    change: "+2 tháng này",
    color: "bg-blue-500",
  },
  {
    name: "Lịch hẹn sắp tới",
    nameEn: "Upcoming Appointments",
    value: "3",
    icon: Calendar,
    change: "Tuần này",
    color: "bg-emerald-500",
  },
  {
    name: "Consent đang active",
    nameEn: "Active Consents",
    value: "2",
    icon: Shield,
    change: "1 sắp hết hạn",
    color: "bg-purple-500",
  },
  {
    name: "Blockchain TX",
    nameEn: "Blockchain Transactions",
    value: "28",
    icon: Wallet,
    change: "Sepolia Testnet",
    color: "bg-orange-500",
  },
];

const recentRecords = [
  {
    id: "1",
    title: "Khám tổng quát",
    type: "visit",
    doctor: "BS. Lê Minh Dũng",
    date: "15/06/2026",
    verified: true,
  },
  {
    id: "2",
    title: "Xét nghiệm máu",
    type: "lab_result",
    doctor: "BS. Lê Minh Dũng",
    date: "10/06/2026",
    verified: true,
  },
  {
    id: "3",
    title: "Đơn thuốc hạ mỡ máu",
    type: "prescription",
    doctor: "BS. Phạm Thị Em",
    date: "05/06/2026",
    verified: true,
  },
];

const upcomingAppointments = [
  {
    id: "1",
    doctor: "BS. Lê Minh Dũng",
    specialty: "Nội khoa",
    date: "22/06/2026",
    time: "09:00",
    status: "confirmed",
  },
  {
    id: "2",
    doctor: "BS. Trần Thị Giang",
    specialty: "Nhi khoa",
    date: "25/06/2026",
    time: "14:30",
    status: "pending",
  },
];

const recordTypeColors: Record<string, string> = {
  visit: "bg-blue-100 text-blue-700",
  lab_result: "bg-green-100 text-green-700",
  prescription: "bg-purple-100 text-purple-700",
  imaging: "bg-orange-100 text-orange-700",
  vaccination: "bg-cyan-100 text-cyan-700",
  inpatient: "bg-red-100 text-red-700",
};

const recordTypeLabels: Record<string, string> = {
  visit: "Phiếu khám",
  lab_result: "Xét nghiệm",
  prescription: "Đơn thuốc",
  imaging: "Hình ảnh",
  vaccination: "Tiêm chủng",
  inpatient: "Nội trú",
};

export default function PatientDashboard() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Xin chào, Bệnh nhân 👋
        </h1>
        <p className="mt-1 text-slate-600">
          Quản lý hồ sơ bệnh án và theo dõi hoạt động trên blockchain
        </p>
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Records */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Hồ sơ gần đây
            </h2>
            <a
              href="/dashboard/patient/my-records"
              className="text-sm font-medium text-sky-600 hover:text-sky-700"
            >
              Xem tất cả →
            </a>
          </div>
          <div className="space-y-3">
            {recentRecords.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                    <FileText className="h-5 w-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {record.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {record.doctor} • {record.date}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${recordTypeColors[record.type]}`}
                  >
                    {recordTypeLabels[record.type]}
                  </span>
                  {record.verified && (
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                      ✓ Verified
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Lịch hẹn sắp tới
            </h2>
            <a
              href="/dashboard/patient/appointments"
              className="text-sm font-medium text-sky-600 hover:text-sky-700"
            >
              Xem tất cả →
            </a>
          </div>
          <div className="space-y-3">
            {upcomingAppointments.map((apt) => (
              <div
                key={apt.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100">
                    <Calendar className="h-5 w-5 text-sky-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {apt.doctor}
                    </p>
                    <p className="text-xs text-slate-500">
                      {apt.specialty} • {apt.date} • {apt.time}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    apt.status === "confirmed"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {apt.status === "confirmed" ? "Đã xác nhận" : "Chờ xác nhận"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Blockchain Activity */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Hoạt động Blockchain gần đây
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-3 font-medium text-slate-500">Hành động</th>
                <th className="pb-3 font-medium text-slate-500">TX Hash</th>
                <th className="pb-3 font-medium text-slate-500">Thời gian</th>
                <th className="pb-3 font-medium text-slate-500">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-3 text-slate-900">Lưu record hash</td>
                <td className="py-3 font-mono text-xs text-sky-600">
                  0xabc1...def2
                </td>
                <td className="py-3 text-slate-600">15/06/2026 10:30</td>
                <td className="py-3">
                  <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                    Confirmed
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-3 text-slate-900">Grant consent</td>
                <td className="py-3 font-mono text-xs text-sky-600">
                  0xdef3...abc4
                </td>
                <td className="py-3 text-slate-600">14/06/2026 09:15</td>
                <td className="py-3">
                  <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                    Confirmed
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-3 text-slate-900">Lưu record hash</td>
                <td className="py-3 font-mono text-xs text-sky-600">
                  0xghi5...jkl6
                </td>
                <td className="py-3 text-slate-600">10/06/2026 14:45</td>
                <td className="py-3">
                  <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                    Confirmed
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
