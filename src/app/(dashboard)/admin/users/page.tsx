"use client";

import { useState } from "react";
import {
  Users,
  Search,
  Filter,
  Plus,
  Shield,
  Wallet,
  Calendar,
  MoreVertical,
  Stethoscope,
  Heart,
} from "lucide-react";
import { Pagination, PaginationInfo } from "@/components/shared/pagination";

interface UserRecord {
  id: string;
  full_name: string;
  wallet_address: string;
  role: "patient" | "doctor" | "admin";
  created_at: string;
  status: "active" | "inactive";
  record_count?: number;
  specialization?: string;
}

const mockUsers: UserRecord[] = [
  {
    id: "1",
    full_name: "Nguyễn Văn An",
    wallet_address: "0x1234567890abcdef1234567890abcdef12345678",
    role: "patient",
    created_at: "01/01/2026",
    status: "active",
    record_count: 12,
  },
  {
    id: "2",
    full_name: "BS. Lê Minh Dũng",
    wallet_address: "0xabcdef1234567890abcdef1234567890abcdef12",
    role: "doctor",
    created_at: "15/12/2025",
    status: "active",
    specialization: "Nội khoa",
    record_count: 45,
  },
  {
    id: "3",
    full_name: "Trần Thị Bình",
    wallet_address: "0x9876543210fedcba9876543210fedcba98765432",
    role: "patient",
    created_at: "10/02/2026",
    status: "active",
    record_count: 8,
  },
  {
    id: "4",
    full_name: "BS. Phạm Thị Em",
    wallet_address: "0x1111222233334444555566667777888899990000",
    role: "doctor",
    created_at: "01/03/2026",
    status: "active",
    specialization: "Ngoại khoa",
    record_count: 32,
  },
  {
    id: "5",
    full_name: "Lê Hoàng Dũng",
    wallet_address: "0xaaaa1111bbbb2222cccc3333dddd4444eeee5555",
    role: "patient",
    created_at: "20/01/2026",
    status: "inactive",
    record_count: 15,
  },
  {
    id: "6",
    full_name: "BS. Nguyễn Văn Phúc",
    wallet_address: "0x5555eeee4444dddd3333cccc2222bbbb1111aaaa",
    role: "doctor",
    created_at: "05/04/2026",
    status: "active",
    specialization: "Tim mạch",
    record_count: 28,
  },
];

function truncateWallet(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

const roleConfig = {
  patient: {
    label: "Bệnh nhân",
    icon: Heart,
    color: "bg-blue-100 text-blue-700",
  },
  doctor: {
    label: "Bác sĩ",
    icon: Stethoscope,
    color: "bg-emerald-100 text-emerald-700",
  },
  admin: {
    label: "Admin",
    icon: Shield,
    color: "bg-purple-100 text-purple-700",
  },
};

export default function AdminUsersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const filteredUsers = mockUsers.filter((user) => {
    const matchesSearch =
      user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.wallet_address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === "all" || user.role === filterRole;
    const matchesStatus =
      filterStatus === "all" || user.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const stats = {
    total: mockUsers.length,
    patients: mockUsers.filter((u) => u.role === "patient").length,
    doctors: mockUsers.filter((u) => u.role === "doctor").length,
    active: mockUsers.filter((u) => u.status === "active").length,
  };

  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Quản lý Người dùng
          </h1>
          <p className="mt-1 text-slate-600">
            Quản lý tài khoản bác sĩ và bệnh nhân
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg">
          <Plus className="h-4 w-4" />
          Thêm người dùng
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Tổng cộng</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Bệnh nhân</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">
            {stats.patients}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Bác sĩ</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {stats.doctors}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Đang hoạt động</p>
          <p className="mt-1 text-2xl font-bold text-green-600">
            {stats.active}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên hoặc địa chỉ ví..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          >
            <option value="all">Tất cả vai trò</option>
            <option value="patient">Bệnh nhân</option>
            <option value="doctor">Bác sĩ</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Không hoạt động</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 font-medium text-slate-500">
                  Người dùng
                </th>
                <th className="px-6 py-4 font-medium text-slate-500">Ví</th>
                <th className="px-6 py-4 font-medium text-slate-500">
                  Vai trò
                </th>
                <th className="px-6 py-4 font-medium text-slate-500">
                  Ngày tạo
                </th>
                <th className="px-6 py-4 font-medium text-slate-500">
                  Hồ sơ
                </th>
                <th className="px-6 py-4 font-medium text-slate-500">
                  Trạng thái
                </th>
                <th className="px-6 py-4 font-medium text-slate-500">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedUsers.map((user) => {
                const roleInfo = roleConfig[user.role];
                const RoleIcon = roleInfo.icon;
                return (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
                          <span className="font-bold text-slate-600">
                            {user.full_name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {user.full_name}
                          </p>
                          {user.specialization && (
                            <p className="text-xs text-slate-500">
                              {user.specialization}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 font-mono text-xs text-slate-600">
                        <Wallet className="h-3 w-3" />
                        {truncateWallet(user.wallet_address)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${roleInfo.color}`}
                      >
                        <RoleIcon className="h-3 w-3" />
                        {roleInfo.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-slate-600">
                        <Calendar className="h-4 w-4" />
                        {user.created_at}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {user.record_count || 0}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          user.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {user.status === "active" ? "Hoạt động" : "Không HĐ"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
