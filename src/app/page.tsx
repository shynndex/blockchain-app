import Link from "next/link";
import {
  Shield,
  FileText,
  Users,
  Lock,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Quản Lý Hồ Sơ",
    titleEn: "Medical Records",
    description:
      "Lưu trữ và quản lý hồ sơ bệnh án an toàn với xác thực blockchain",
  },
  {
    icon: Shield,
    title: "Blockchain Verified",
    titleEn: "Blockchain Verified",
    description:
      "Mỗi hồ sơ được xác thực trên mạng Sepolia, đảm bảo tính toàn vẹn dữ liệu",
  },
  {
    icon: Users,
    title: "Quản Lý Consent",
    titleEn: "Consent Management",
    description:
      "Bệnh nhân chủ động cấp quyền truy cập cho bác sĩ với thời hạn rõ ràng",
  },
  {
    icon: Lock,
    title: "Bảo Mật Cao",
    titleEn: "High Security",
    description:
      "Dữ liệu nhạy cảm lưu off-chain, chỉ hash được lưu trên blockchain",
  },
];

const steps = [
  {
    step: "1",
    title: "Kết nối MetaMask",
    titleEn: "Connect MetaMask",
    description: "Sử dụng ví MetaMask của bạn để đăng nhập vào hệ thống",
  },
  {
    step: "2",
    title: "Quản lý hồ sơ",
    titleEn: "Manage Records",
    description: "Tạo, xem và cập nhật hồ sơ bệnh án một cách dễ dàng",
  },
  {
    step: "3",
    title: "Xác thực blockchain",
    titleEn: "Blockchain Verify",
    description: "Mọi thay đổi đều được ghi nhận trên blockchain Sepolia",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">MedChain</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              Đăng nhập / Login
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg hover:from-sky-600 hover:to-blue-700"
            >
              Bắt đầu / Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-sm font-medium text-sky-700">
            <CheckCircle className="h-4 w-4" />
            Tích hợp Blockchain trên Sepolia Testnet
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Hệ Thống Hồ Sơ Bệnh Án
            <br />
            <span className="bg-gradient-to-r from-sky-500 to-blue-600 bg-clip-text text-transparent">
              Điện Tử & Blockchain
            </span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-600">
            Quản lý hồ sơ bệnh án an toàn, minh bạch với công nghệ blockchain.
            Bệnh nhân kiểm soát quyền truy cập, bác sĩ quản lý hồ sơ hiệu quả.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/login"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-3 text-base font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:from-sky-600 hover:to-blue-700"
            >
              Bắt đầu ngay
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#features"
              className="rounded-xl border border-slate-300 px-6 py-3 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Tìm hiểu thêm
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-slate-900">
              Tính Năng Nổi Bật
            </h2>
            <p className="text-lg text-slate-600">
              Hệ thống tích hợp đầy đủ tính năng quản lý hồ sơ y tế
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-200 p-6 transition-all hover:border-sky-200 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-sky-600 transition-colors group-hover:bg-sky-600 group-hover:text-white">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gradient-to-br from-slate-50 to-blue-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-slate-900">
              Cách Thức Hoạt Động
            </h2>
            <p className="text-lg text-slate-600">
              Chỉ 3 bước đơn giản để bắt đầu
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.step} className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-2xl font-bold text-white shadow-lg">
                  {step.step}
                </div>
                <h3 className="mb-2 text-xl font-semibold text-slate-900">
                  {step.title}
                </h3>
                <p className="text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-slate-900">
              Công Nghệ Sử Dụng
            </h2>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6">
            {[
              "Next.js",
              "Supabase",
              "Thirdweb SDK",
              "Sepolia Testnet",
              "MetaMask",
              "Solidity",
              "Tailwind CSS",
              "TypeScript",
            ].map((tech) => (
              <div
                key={tech}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-sky-200 hover:bg-sky-50"
              >
                {tech}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-blue-600">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-slate-900">MedChain</span>
            </div>
            <p className="text-sm text-slate-600">
              © 2026 MedChain. Hệ thống quản lý hồ sơ bệnh án điện tử tích hợp
              blockchain.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
