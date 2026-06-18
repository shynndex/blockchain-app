"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Wallet, Loader2, UserPlus, Stethoscope, Heart } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";

type ViewMode = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const { connectWallet, register, error, clearError, isConnecting } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>("login");
  const [registerRole, setRegisterRole] = useState<"patient" | "doctor">("patient");
  const [formData, setFormData] = useState({
    fullName: "",
    dateOfBirth: "",
    gender: "Nam",
    specialization: "",
    licenseNumber: "",
    hospital: "",
    phone: "",
    email: "",
  });

  const handleConnectWallet = async () => {
    clearError();
    try {
      await connectWallet();
      router.push("/dashboard");
    } catch {
      // Error is handled by AuthContext
    }
  };

  const handleRegister = async () => {
    clearError();

    if (!formData.fullName.trim()) {
      return;
    }

    try {
      // Check if MetaMask is installed
      if (typeof window === "undefined" || !window.ethereum) {
        throw new Error("Vui lòng cài đặt MetaMask để tiếp tục");
      }

      // Request account access (this will open MetaMask)
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (!accounts || !Array.isArray(accounts) || accounts.length === 0) {
        throw new Error("Không thể kết nối MetaMask");
      }

      const walletAddress = accounts[0];

      // Register with auth context (handles signing + Supabase auth)
      await register({
        walletAddress,
        role: registerRole,
        fullName: formData.fullName,
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: formData.gender || undefined,
        specialization: formData.specialization || undefined,
        licenseNumber: formData.licenseNumber || undefined,
        hospital: formData.hospital || undefined,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
      });

      router.push("/dashboard");
    } catch (err) {
      // Error is handled by AuthContext
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 shadow-lg">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">MedChain</h1>
          <p className="mt-2 text-sm text-slate-600">
            Hệ thống hồ sơ bệnh án điện tử
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
          {viewMode === "login" ? (
            <>
              <h2 className="mb-2 text-center text-xl font-semibold text-slate-900">
                Đăng nhập
              </h2>
              <p className="mb-6 text-center text-sm text-slate-600">
                Kết nối ví MetaMask để tiếp tục
              </p>

              {error && (
                <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                onClick={handleConnectWallet}
                disabled={isConnecting}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 text-base font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Đang kết nối...
                  </>
                ) : (
                  <>
                    <Wallet className="h-5 w-5" />
                    Kết nối MetaMask
                  </>
                )}
              </button>

              <div className="mt-6 text-center">
                <p className="text-xs text-slate-500">
                  Chưa có tài khoản?{" "}
                  <button
                    onClick={() => {
                      clearError();
                      setViewMode("register");
                    }}
                    className="text-sky-600 hover:underline"
                  >
                    Đăng ký ngay
                  </button>
                </p>
              </div>
            </>
          ) : (
            <>
              <h2 className="mb-2 text-center text-xl font-semibold text-slate-900">
                Đăng ký tài khoản
              </h2>
              <p className="mb-6 text-center text-sm text-slate-600">
                Chọn vai trò và điền thông tin
              </p>

              {error && (
                <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Role Selection */}
              <div className="mb-6 grid grid-cols-2 gap-3">
                <button
                  onClick={() => setRegisterRole("patient")}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                    registerRole === "patient"
                      ? "border-sky-500 bg-sky-50 text-sky-700"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <Heart className="h-6 w-6" />
                  <span className="text-sm font-medium">Bệnh nhân</span>
                </button>
                <button
                  onClick={() => setRegisterRole("doctor")}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                    registerRole === "doctor"
                      ? "border-sky-500 bg-sky-50 text-sky-700"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <Stethoscope className="h-6 w-6" />
                  <span className="text-sm font-medium">Bác sĩ</span>
                </button>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    placeholder="Nguyễn Văn A"
                  />
                </div>

                {registerRole === "patient" && (
                  <>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Ngày sinh
                      </label>
                      <input
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            dateOfBirth: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Giới tính
                      </label>
                      <select
                        value={formData.gender}
                        onChange={(e) =>
                          setFormData({ ...formData, gender: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      >
                        <option value="Nam">Nam</option>
                        <option value="Nữ">Nữ</option>
                        <option value="Khác">Khác</option>
                      </select>
                    </div>
                  </>
                )}

                {registerRole === "doctor" && (
                  <>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Chuyên khoa
                      </label>
                      <input
                        type="text"
                        value={formData.specialization}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            specialization: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                        placeholder="Nội khoa"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Số chứng chỉ
                      </label>
                      <input
                        type="text"
                        value={formData.licenseNumber}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            licenseNumber: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                        placeholder="VN-12345"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Bệnh viện
                      </label>
                      <input
                        type="text"
                        value={formData.hospital}
                        onChange={(e) =>
                          setFormData({ ...formData, hospital: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                        placeholder="Bệnh viện XYZ"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    placeholder="0912 345 678"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    placeholder="email@example.com"
                  />
                </div>
              </div>

              <button
                onClick={handleRegister}
                disabled={isConnecting || !formData.fullName.trim()}
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-4 text-base font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:from-sky-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Đang đăng ký...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-5 w-5" />
                    Đăng ký & Kết nối MetaMask
                  </>
                )}
              </button>

              <div className="mt-4 text-center">
                <p className="text-xs text-slate-500">
                  Đã có tài khoản?{" "}
                  <button
                    onClick={() => {
                      clearError();
                      setViewMode("login");
                    }}
                    className="text-sky-600 hover:underline"
                  >
                    Đăng nhập
                  </button>
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-500">
          Được bảo mật bởi công nghệ blockchain Sepolia Testnet
        </p>
      </div>
    </div>
  );
}
