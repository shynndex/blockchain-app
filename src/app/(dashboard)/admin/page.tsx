"use client";

import {
  Users,
  Stethoscope,
  FileText,
  Calendar,
  LinkIcon,
  TrendingUp,
} from "lucide-react";

const stats = [
  {
    name: "Tổng bệnh nhân",
    value: "156",
    icon: Users,
    change: "+12 tháng này",
    color: "bg-blue-500",
  },
  {
    name: "Tổng bác sĩ",
    value: "23",
    icon: Stethoscope,
    change: "+3 tháng này",
    color: "bg-emerald-500",
  },
  {
    name: "Tổng hồ sơ",
    value: "1,247",
    icon: FileText,
    change: "+89 tháng này",
    color: "bg-purple-500",
  },
  {
    name: "Blockchain TX",
    value: "2,891",
    icon: LinkIcon,
    change: "Sepolia Testnet",
    color: "bg-orange-500",
  },
];

const recentBlockchainActivity = [
  {
    id: "1",
    action: "Store Record Hash",
    user: "0x1234...5678",
    txHash: "0xabc1...def2",
    time: "2 phút trước",
    status: "confirmed",
  },
  {
    id: "2",
    action: "Grant Consent",
    user: "0xabcd...ef01",
    txHash: "0xdef3...abc4",
    time: "5 phút trước",
    status: "confirmed",
  },
  {
    id: "3",
    action: "Store Record Hash",
    user: "0x9876...5432",
    txHash: "0xghi5...jkl6",
    time: "12 phút trước",
    status: "confirmed",
  },
  {
    id: "4",
    action: "Revoke Consent",
    user: "0xdead...beef",
    txHash: "0xmno7...pqr8",
    time: "1 giờ trước",
    status: "confirmed",
  },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Admin Dashboard 🛠️
        </h1>
        <p className="mt-1 text-slate-600">
          Quản lý hệ thống và theo dõi hoạt động blockchain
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

      {/* Blockchain Activity */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Hoạt động Blockchain gần đây
          </h2>
          <a
            href="/dashboard/admin/blockchain"
            className="text-sm font-medium text-sky-600 hover:text-sky-700"
          >
            Xem tất cả →
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-3 font-medium text-slate-500">Hành động</th>
                <th className="pb-3 font-medium text-slate-500">User</th>
                <th className="pb-3 font-medium text-slate-500">TX Hash</th>
                <th className="pb-3 font-medium text-slate-500">Thời gian</th>
                <th className="pb-3 font-medium text-slate-500">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentBlockchainActivity.map((activity) => (
                <tr key={activity.id} className="hover:bg-slate-50">
                  <td className="py-3 text-slate-900">{activity.action}</td>
                  <td className="py-3 font-mono text-xs text-slate-600">
                    {activity.user}
                  </td>
                  <td className="py-3 font-mono text-xs text-sky-600">
                    {activity.txHash}
                  </td>
                  <td className="py-3 text-slate-600">{activity.time}</td>
                  <td className="py-3">
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                      {activity.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-3">
        <a
          href="/dashboard/admin/users"
          className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-sky-200 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            Quản lý Users
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Thêm, sửa, xóa tài khoản bác sĩ và bệnh nhân
          </p>
        </a>
        <a
          href="/dashboard/admin/analytics"
          className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-sky-200 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600 transition-colors group-hover:bg-purple-600 group-hover:text-white">
            <TrendingUp className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            Thống kê
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Xem thống kê hệ thống và biểu đồ phân tích
          </p>
        </a>
        <a
          href="/dashboard/admin/blockchain"
          className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-sky-200 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600 transition-colors group-hover:bg-orange-600 group-hover:text-white">
            <LinkIcon className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            Blockchain
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi giao dịch và trạng thái smart contract
          </p>
        </a>
      </div>
    </div>
  );
}
