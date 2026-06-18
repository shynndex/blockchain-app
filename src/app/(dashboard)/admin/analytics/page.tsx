"use client";

import {
  Users,
  FileText,
  LinkIcon,
  TrendingUp,
  Activity,
  Shield,
  Calendar,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

const systemStats = [
  {
    name: "Tổng bệnh nhân",
    value: "156",
    change: "+12",
    changePercent: "+8.3%",
    trend: "up",
    icon: Users,
    color: "bg-blue-500",
  },
  {
    name: "Tổng bác sĩ",
    value: "23",
    change: "+3",
    changePercent: "+15%",
    trend: "up",
    icon: Users,
    color: "bg-emerald-500",
  },
  {
    name: "Tổng hồ sơ",
    value: "1,247",
    change: "+89",
    changePercent: "+7.7%",
    trend: "up",
    icon: FileText,
    color: "bg-purple-500",
  },
  {
    name: "Blockchain TX",
    value: "2,891",
    change: "+156",
    changePercent: "+5.7%",
    trend: "up",
    icon: LinkIcon,
    color: "bg-orange-500",
  },
];

const monthlyData = [
  { month: "T1", patients: 45, records: 120, tx: 180 },
  { month: "T2", patients: 52, records: 145, tx: 210 },
  { month: "T3", patients: 61, records: 168, tx: 245 },
  { month: "T4", patients: 78, records: 195, tx: 290 },
  { month: "T5", patients: 95, records: 230, tx: 340 },
  { month: "T6", patients: 112, records: 275, tx: 395 },
  { month: "T7", patients: 128, records: 310, tx: 445 },
  { month: "T8", patients: 142, records: 345, tx: 490 },
  { month: "T9", patients: 156, records: 380, tx: 535 },
  { month: "T10", patients: 168, records: 415, tx: 580 },
  { month: "T11", patients: 178, records: 448, tx: 620 },
  { month: "T12", patients: 192, records: 485, tx: 665 },
];

const recordTypeStats = [
  { type: "Phiếu khám", count: 456, percent: 36.6, color: "bg-blue-500" },
  { type: "Xét nghiệm", count: 312, percent: 25, color: "bg-green-500" },
  { type: "Đơn thuốc", count: 245, percent: 19.6, color: "bg-purple-500" },
  { type: "Hình ảnh", count: 134, percent: 10.7, color: "bg-orange-500" },
  { type: "Tiêm chủng", count: 67, percent: 5.4, color: "bg-cyan-500" },
  { type: "Nội trú", count: 33, percent: 2.7, color: "bg-red-500" },
];

const recentActivity = [
  {
    id: "1",
    action: "Bệnh nhân mới đăng ký",
    user: "Hoàng Văn Phúc",
    time: "5 phút trước",
    type: "user",
  },
  {
    id: "2",
    action: "Hồ sơ mới được tạo",
    user: "BS. Lê Minh Dũng → Nguyễn Văn An",
    time: "12 phút trước",
    type: "record",
  },
  {
    id: "3",
    action: "Consent được cấp",
    user: "Trần Thị Bình → BS. Phạm Thị Em",
    time: "25 phút trước",
    type: "consent",
  },
  {
    id: "4",
    action: "Blockchain TX confirmed",
    user: "0xabc1...def2",
    time: "32 phút trước",
    type: "blockchain",
  },
  {
    id: "5",
    action: "Bác sĩ mới đăng ký",
    user: "BS. Nguyễn Văn Phúc",
    time: "1 giờ trước",
    type: "user",
  },
];

const maxBarValue = Math.max(...monthlyData.map((d) => d.records));

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Thống kê Hệ thống
        </h1>
        <p className="mt-1 text-slate-600">
          Tổng quan về hoạt động và hiệu suất hệ thống
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {systemStats.map((stat) => (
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
              <div className="flex items-center gap-1 text-sm">
                {stat.trend === "up" ? (
                  <ArrowUp className="h-4 w-4 text-green-500" />
                ) : (
                  <ArrowDown className="h-4 w-4 text-red-500" />
                )}
                <span
                  className={
                    stat.trend === "up" ? "text-green-600" : "text-red-600"
                  }
                >
                  {stat.changePercent}
                </span>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-600">{stat.name}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Monthly Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Biểu đồ Hoạt động Theo Tháng
            </h2>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-sky-500" />
                Hồ sơ
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
                Blockchain TX
              </span>
            </div>
          </div>

          {/* Simple Bar Chart */}
          <div className="flex items-end gap-2" style={{ height: "240px" }}>
            {monthlyData.map((data) => (
              <div
                key={data.month}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <div className="flex w-full flex-col items-center gap-1">
                  {/* Records bar */}
                  <div
                    className="w-full rounded-t bg-sky-500 transition-all hover:bg-sky-600"
                    style={{
                      height: `${(data.records / maxBarValue) * 180}px`,
                    }}
                    title={`Hồ sơ: ${data.records}`}
                  />
                  {/* TX bar */}
                  <div
                    className="w-full rounded-t bg-emerald-500 transition-all hover:bg-emerald-600"
                    style={{
                      height: `${(data.tx / maxBarValue) * 180}px`,
                    }}
                    title={`TX: ${data.tx}`}
                  />
                </div>
                <span className="mt-2 text-xs text-slate-500">
                  {data.month}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Record Type Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Phân loại Hồ sơ
          </h2>
          <div className="space-y-4">
            {recordTypeStats.map((stat) => (
              <div key={stat.type}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-700">{stat.type}</span>
                  <span className="font-medium text-slate-900">
                    {stat.count}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${stat.color} transition-all`}
                    style={{ width: `${stat.percent}%` }}
                  />
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {stat.percent}%
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Hoạt động gần đây
          </h2>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-slate-50"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    activity.type === "user"
                      ? "bg-blue-100"
                      : activity.type === "record"
                        ? "bg-purple-100"
                        : activity.type === "consent"
                          ? "bg-green-100"
                          : "bg-orange-100"
                  }`}
                >
                  {activity.type === "user" ? (
                    <Users className="h-5 w-5 text-blue-600" />
                  ) : activity.type === "record" ? (
                    <FileText className="h-5 w-5 text-purple-600" />
                  ) : activity.type === "consent" ? (
                    <Shield className="h-5 w-5 text-green-600" />
                  ) : (
                    <LinkIcon className="h-5 w-5 text-orange-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    {activity.action}
                  </p>
                  <p className="text-xs text-slate-500">{activity.user}</p>
                </div>
                <span className="text-xs text-slate-400">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* System Health */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Tình trạng Hệ thống
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-green-50 p-4">
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-900">
                  Supabase Database
                </span>
              </div>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                Online
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-green-50 p-4">
              <div className="flex items-center gap-3">
                <LinkIcon className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-900">
                  Sepolia Testnet
                </span>
              </div>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                Connected
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-green-50 p-4">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-900">
                  Smart Contract
                </span>
              </div>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                Active
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Storage Used</span>
                <span className="text-sm font-medium text-slate-900">
                  2.4 GB / 10 GB
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-sky-500"
                  style={{ width: "24%" }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">
                  API Requests (24h)
                </span>
                <span className="text-sm font-medium text-slate-900">
                  12,456 / 100,000
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: "12.5%" }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
