"use client";

import { useState, useMemo } from "react";
import { Pagination, PaginationInfo } from "@/components/shared/pagination";
import {
  Users,
  Search,
  Filter,
  FileText,
  Calendar,
  Shield,
  ChevronRight,
  Heart,
  AlertTriangle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useMedicalRecords } from "@/hooks/use-records";

interface PatientWithRecords {
  id: string;
  full_name: string;
  wallet_address: string;
  date_of_birth: string;
  gender: string;
  phone?: string;
  email?: string;
  blood_type?: string;
  allergies?: string[];
  record_count: number;
  last_visit: string;
  consent_status: "active" | "expired" | "none";
}

const consentStatusConfig = {
  active: { label: "Consent Active", color: "bg-green-100 text-green-700" },
  expired: { label: "Consent Hết hạn", color: "bg-yellow-100 text-yellow-700" },
  none: { label: "Chưa có Consent", color: "bg-slate-100 text-slate-600" },
};

function calculateAge(dob: string): number {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function truncateWallet(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function DoctorPatientsPage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterConsent, setFilterConsent] = useState("all");
  const [selectedPatient, setSelectedPatient] = useState<PatientWithRecords | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;

  // Fetch records created by this doctor to derive patient list
  const { records, isLoading, isError } = useMedicalRecords({
    doctor_id: user?.role === "doctor" ? user.id : undefined,
  });

  // Derive unique patients from records
  const patients = useMemo(() => {
    const patientMap = new Map<string, PatientWithRecords>();

    records.forEach((record) => {
      const patientData = (record as Record<string, unknown>).patients as Record<string, unknown> | undefined;
      if (!patientData) return;

      const patientId = patientData.id as string;
      if (!patientMap.has(patientId)) {
        patientMap.set(patientId, {
          id: patientId,
          full_name: (patientData.full_name as string) || "Unknown",
          wallet_address: (patientData.wallet_address as string) || "",
          date_of_birth: "1990-01-01",
          gender: "Nam",
          record_count: 0,
          last_visit: (record as Record<string, unknown>).created_at
            ? new Date((record as Record<string, unknown>).created_at as string).toLocaleDateString("vi-VN")
            : "N/A",
          consent_status: "active",
        });
      }

      const existing = patientMap.get(patientId)!;
      existing.record_count++;

      const recordDate = (record as Record<string, unknown>).created_at as string | undefined;
      if (recordDate && recordDate > existing.last_visit) {
        existing.last_visit = new Date(recordDate).toLocaleDateString("vi-VN");
      }
    });

    return Array.from(patientMap.values());
  }, [records]);

  const filteredPatients = useMemo(() => patients.filter((patient) => {
    const matchesSearch =
      patient.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.wallet_address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesConsent =
      filterConsent === "all" || patient.consent_status === filterConsent;
    return matchesSearch && matchesConsent;
  }), [patients, searchQuery, filterConsent]);

  const totalPages = Math.ceil(filteredPatients.length / pageSize);
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Reset to page 1 when filters change
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };
  const handleConsentChange = (value: string) => {
    setFilterConsent(value);
    setCurrentPage(1);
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
          Không thể tải danh sách bệnh nhân
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Danh sách Bệnh nhân
          </h1>
          <p className="mt-1 text-slate-600">
            Quản lý và theo dõi bệnh nhân phụ trách
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-medium text-sky-700">
            {patients.length} bệnh nhân
          </span>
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
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={filterConsent}
            onChange={(e) => handleConsentChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          >
            <option value="all">Tất cả</option>
            <option value="active">Consent Active</option>
            <option value="expired">Consent Hết hạn</option>
            <option value="none">Chưa có Consent</option>
          </select>
        </div>
      </div>

      {/* Patient Grid */}
      <PaginationInfo currentPage={currentPage} totalItems={filteredPatients.length} pageSize={pageSize} className="mb-2" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {paginatedPatients.map((patient) => (
          <div
            key={patient.id}
            onClick={() => setSelectedPatient(patient)}
            className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-sky-200 hover:shadow-md"
          >
            {/* Patient Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                  <span className="text-lg font-bold text-slate-600">
                    {patient.full_name.charAt(0)}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {patient.full_name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {calculateAge(patient.date_of_birth)} tuổi • {patient.gender}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </div>

            {/* Patient Info */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span className="font-mono text-xs">
                  {truncateWallet(patient.wallet_address)}
                </span>
              </div>

              {patient.blood_type && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Heart className="h-4 w-4 text-red-500" />
                  <span>Nhóm máu: {patient.blood_type}</span>
                </div>
              )}

              {patient.allergies && patient.allergies.length > 0 && (
                <div className="flex items-center gap-2 text-sm text-orange-600">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Dị ứng: {patient.allergies.join(", ")}</span>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="flex items-center gap-1 text-sm text-slate-600">
                <FileText className="h-4 w-4" />
                <span>{patient.record_count} hồ sơ</span>
              </div>
              <div className="flex items-center gap-1 text-sm text-slate-600">
                <Calendar className="h-4 w-4" />
                <span>{patient.last_visit}</span>
              </div>
            </div>

            {/* Consent Badge */}
            <div className="mt-3">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${consentStatusConfig[patient.consent_status].color}`}
              >
                <Shield className="h-3 w-3" />
                {consentStatusConfig[patient.consent_status].label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}

      {filteredPatients.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <Users className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="mt-4 text-lg font-medium text-slate-900">
            Không tìm thấy bệnh nhân
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            {patients.length === 0
              ? "Chưa có bệnh nhân nào trong hệ thống"
              : "Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm"}
          </p>
        </div>
      )}

      {/* Patient Detail Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                  <span className="text-2xl font-bold text-slate-600">
                    {selectedPatient.full_name.charAt(0)}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {selectedPatient.full_name}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {calculateAge(selectedPatient.date_of_birth)} tuổi •{" "}
                    {selectedPatient.gender}
                  </p>
                  <p className="mt-1 font-mono text-xs text-sky-600">
                    {selectedPatient.wallet_address}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPatient(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-500">Nhóm máu</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {selectedPatient.blood_type || "Chưa cập nhật"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-500">
                  Tổng hồ sơ
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {selectedPatient.record_count}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-500">
                  Lần khám cuối
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {selectedPatient.last_visit}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-500">Liên hệ</p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {selectedPatient.phone || selectedPatient.email || "N/A"}
                </p>
              </div>
            </div>

            {selectedPatient.allergies &&
              selectedPatient.allergies.length > 0 && (
                <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-4">
                  <div className="flex items-center gap-2 text-orange-700">
                    <AlertTriangle className="h-5 w-5" />
                    <span className="font-medium">Cảnh báo Dị ứng</span>
                  </div>
                  <p className="mt-1 text-sm text-orange-600">
                    {selectedPatient.allergies.join(", ")}
                  </p>
                </div>
              )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setSelectedPatient(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Đóng
              </button>
              <a
                href={`/dashboard/doctor/records?patient=${selectedPatient.id}`}
                className="flex-1 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-center text-sm font-medium text-white shadow-md transition-all hover:shadow-lg"
              >
                Xem Hồ Sơ
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
