"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Shield,
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  MessageSquare,
  Settings,
  BarChart3,
  LinkIcon,
  LogOut,
  Wallet,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";

const navigation = {
  doctor: [
    { name: "Dashboard", href: "/dashboard/doctor", icon: LayoutDashboard },
    { name: "Bệnh nhân", href: "/dashboard/doctor/patients", icon: Users },
    { name: "Hồ sơ", href: "/dashboard/doctor/records", icon: FileText },
    {
      name: "Lịch hẹn",
      href: "/dashboard/doctor/appointments",
      icon: Calendar,
    },
    {
      name: "Tin nhắn",
      href: "/dashboard/doctor/messaging",
      icon: MessageSquare,
    },
  ],
  patient: [
    { name: "Dashboard", href: "/dashboard/patient", icon: LayoutDashboard },
    {
      name: "Hồ sơ của tôi",
      href: "/dashboard/patient/my-records",
      icon: FileText,
    },
    {
      name: "Quản lý Consent",
      href: "/dashboard/patient/consent",
      icon: Settings,
    },
    {
      name: "Lịch hẹn",
      href: "/dashboard/patient/appointments",
      icon: Calendar,
    },
    {
      name: "Tin nhắn",
      href: "/dashboard/patient/messaging",
      icon: MessageSquare,
    },
  ],
  admin: [
    { name: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
    { name: "Quản lý Users", href: "/dashboard/admin/users", icon: Users },
    { name: "Thống kê", href: "/dashboard/admin/analytics", icon: BarChart3 },
    {
      name: "Blockchain",
      href: "/dashboard/admin/blockchain",
      icon: LinkIcon,
    },
  ],
};

const roleLabels = {
  doctor: "Bác sĩ",
  patient: "Bệnh nhân",
  admin: "Admin",
};

const roleAbbreviations = {
  doctor: "BS",
  patient: "BN",
  admin: "AD",
};

function truncateAddress(address: string): string {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  // Determine role from user context (not pathname!)
  const currentRole = user?.role || "patient";
  const currentNav = navigation[currentRole] || navigation.patient;

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
          <p className="text-sm text-slate-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
        {/* Logo */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-900">MedChain</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {currentNav.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== `/dashboard/${currentRole}` &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sky-50 text-sky-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5",
                    isActive ? "text-sky-600" : "text-slate-400"
                  )}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200">
              <span className="text-sm font-medium text-slate-600">
                {roleAbbreviations[currentRole]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">
                {user.fullName}
              </p>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Wallet className="h-3 w-3" />
                <span className="truncate">
                  {truncateAddress(user.walletAddress)}
                </span>
              </div>
            </div>
            <button
              onClick={logout}
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              title="Đăng xuất"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-2">
            <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-700">
              {roleLabels[currentRole]}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
