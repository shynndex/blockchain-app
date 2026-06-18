"use client";

import { useState } from "react";
import {
  FileText,
  Plus,
  Search,
  Filter,
  Calendar,
  User,
  ChevronDown,
  ChevronUp,
  Pill,
  TestTube,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import {
  useMedicalRecords,
  createMedicalRecord,
} from "@/hooks/use-records";
import { Pagination, PaginationInfo } from "@/components/shared/pagination";
import type { RecordType } from "@/types";
import { RECORD_TYPE_LABELS } from "@/types";

const recordTypeColors: Record<RecordType, string> = {
  visit: "bg-blue-100 text-blue-700",
  lab_result: "bg-green-100 text-green-700",
  prescription: "bg-purple-100 text-purple-700",
  imaging: "bg-orange-100 text-orange-700",
  vaccination: "bg-cyan-100 text-cyan-700",
  inpatient: "bg-red-100 text-red-700",
};

export default function DoctorRecordsPage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [newRecord, setNewRecord] = useState({
    patient_id: "",
    record_type: "visit" as RecordType,
    title: "",
    description: "",
    diagnosis: "",
    treatment: "",
  });

  const { records, isLoading, isError, mutate } = useMedicalRecords({
    doctor_id: user?.role === "doctor" ? user.id : undefined,
    record_type: filterType !== "all" ? (filterType as RecordType) : undefined,
  });

  const filteredRecords = records.filter((record: Record<string, unknown>) => {
    const title = record.title as string;
    const patients = record.patients as Record<string, unknown> | undefined;
    const fullName = (patients?.full_name as string) || "";
    return (
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fullName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredRecords.length / pageSize);
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleCreateRecord = async () => {
    if (!newRecord.patient_id || !newRecord.title || !newRecord.description) {
      return;
    }

    setIsCreating(true);
    try {
      await createMedicalRecord({
        patient_id: newRecord.patient_id,
        doctor_id: user?.id || "",
        record_type: newRecord.record_type,
        title: newRecord.title,
        description: newRecord.description,
        diagnosis: newRecord.diagnosis || undefined,
        treatment: newRecord.treatment || undefined,
        doctor_wallet: user?.walletAddress,
      });
      setShowCreateModal(false);
      setNewRecord({
        patient_id: "",
        record_type: "visit",
        title: "",
        description: "",
        diagnosis: "",
        treatment: "",
      });
      mutate();
    } catch (err) {
      console.error("Failed to create record:", err);
    } finally {
      setIsCreating(false);
    }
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
          Không thể tải danh sách hồ sơ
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
            Quản lý Hồ sơ Bệnh án
          </h1>
          <p className="mt-1 text-slate-600">
            Tạo và quản lý hồ sơ bệnh án cho bệnh nhân
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg"
        >
          <Plus className="h-4 w-4" />
          Tạo hồ sơ mới
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm hồ sơ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          >
            <option value="all">Tất cả</option>
            <option value="visit">Phiếu khám</option>
            <option value="lab_result">Xét nghiệm</option>
            <option value="prescription">Đơn thuốc</option>
            <option value="imaging">Hình ảnh</option>
          </select>
        </div>
      </div>

      <PaginationInfo currentPage={currentPage} totalItems={filteredRecords.length} pageSize={pageSize} className="mb-2" />

      {/* Records List */}
      <div className="space-y-4">
        {paginatedRecords.map((record) => {
          const r = record as Record<string, unknown>;
          const recordId = r.id as string;
          const patients = r.patients as Record<string, unknown> | undefined;
          const recordType = r.record_type as RecordType;
          const medications = r.medications as Array<Record<string, unknown>> | undefined;
          const labResults = r.lab_results as Array<Record<string, unknown>> | undefined;

          return (
            <div
              key={recordId}
              className="rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
            >
              <div
                className="cursor-pointer p-6"
                onClick={() =>
                  setExpandedRecord(
                    expandedRecord === recordId ? null : recordId
                  )
                }
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                      <FileText className="h-6 w-6 text-slate-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-slate-900">
                          {r.title as string}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${recordTypeColors[recordType]}`}
                        >
                          {RECORD_TYPE_LABELS[recordType]?.vi}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-4 text-sm text-slate-600">
                        <span className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          {patients?.full_name || "N/A"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {r.created_at
                            ? new Date(r.created_at as string).toLocaleDateString("vi-VN")
                            : "N/A"}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-500">
                        {r.description as string}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.blockchain_tx_hash && (
                      <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
                        ✓ Verified
                      </span>
                    )}
                    {expandedRecord === recordId ? (
                      <ChevronUp className="h-5 w-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedRecord === recordId && (
                <div className="border-t border-slate-100 px-6 py-4">
                  {r.diagnosis && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-slate-500">
                        Chẩn đoán
                      </p>
                      <p className="text-sm text-slate-900">
                        {r.diagnosis as string}
                      </p>
                    </div>
                  )}

                  {r.treatment && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-slate-500">
                        Điều trị
                      </p>
                      <p className="text-sm text-slate-900">
                        {r.treatment as string}
                      </p>
                    </div>
                  )}

                  {medications && medications.length > 0 && (
                    <div className="mb-3">
                      <p className="mb-2 text-sm font-medium text-slate-500">
                        <Pill className="mr-1 inline h-4 w-4" />
                        Thuốc
                      </p>
                      <div className="space-y-2">
                        {medications.map((med, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg bg-purple-50 p-3"
                          >
                            <p className="font-medium text-purple-900">
                              {med.name as string} - {med.dosage as string}
                            </p>
                            <p className="text-sm text-purple-700">
                              {med.frequency as string} • {med.duration as string}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {labResults && labResults.length > 0 && (
                    <div>
                      <p className="mb-2 text-sm font-medium text-slate-500">
                        <TestTube className="mr-1 inline h-4 w-4" />
                        Kết quả xét nghiệm
                      </p>
                      <div className="overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full text-sm">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-4 py-2 text-left font-medium text-slate-500">
                                Chỉ số
                              </th>
                              <th className="px-4 py-2 text-left font-medium text-slate-500">
                                Kết quả
                              </th>
                              <th className="px-4 py-2 text-left font-medium text-slate-500">
                                Tham chiếu
                              </th>
                              <th className="px-4 py-2 text-left font-medium text-slate-500">
                                Trạng thái
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {labResults.map((lab, idx) => (
                              <tr key={idx}>
                                <td className="px-4 py-2 text-slate-900">
                                  {lab.test_name as string}
                                </td>
                                <td className="px-4 py-2 font-medium text-slate-900">
                                  {lab.value as number} {lab.unit as string}
                                </td>
                                <td className="px-4 py-2 text-slate-600">
                                  {lab.reference_range as string}
                                </td>
                                <td className="px-4 py-2">
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                      lab.is_normal
                                        ? "bg-green-100 text-green-700"
                                        : "bg-red-100 text-red-700"
                                    }`}
                                  >
                                    {lab.is_normal ? "Bình thường" : "Bất thường"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {r.blockchain_tx_hash && (
                    <div className="mt-4 rounded-lg bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Blockchain TX</p>
                      <p className="font-mono text-xs text-sky-600">
                        {r.blockchain_tx_hash as string}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}

      {filteredRecords.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="mt-4 text-lg font-medium text-slate-900">
            Không tìm thấy hồ sơ
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            {records.length === 0
              ? "Chưa có hồ sơ nào. Tạo hồ sơ mới ngay!"
              : "Thử thay đổi bộ lọc hoặc tạo hồ sơ mới"}
          </p>
        </div>
      )}

      {/* Create Record Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">
                Tạo hồ sơ mới
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Bệnh nhân ID *
                </label>
                <input
                  type="text"
                  value={newRecord.patient_id}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, patient_id: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  placeholder="UUID của bệnh nhân"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Loại hồ sơ *
                </label>
                <select
                  value={newRecord.record_type}
                  onChange={(e) =>
                    setNewRecord({
                      ...newRecord,
                      record_type: e.target.value as RecordType,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                >
                  <option value="visit">Phiếu khám</option>
                  <option value="lab_result">Xét nghiệm</option>
                  <option value="prescription">Đơn thuốc</option>
                  <option value="imaging">Hình ảnh</option>
                  <option value="vaccination">Tiêm chủng</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Tiêu đề *
                </label>
                <input
                  type="text"
                  value={newRecord.title}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, title: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Khám tổng quát"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Mô tả *
                </label>
                <textarea
                  value={newRecord.description}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, description: e.target.value })
                  }
                  rows={3}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Mô tả chi tiết..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Chẩn đoán
                </label>
                <input
                  type="text"
                  value={newRecord.diagnosis}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, diagnosis: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Chẩn đoán..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Điều trị
                </label>
                <input
                  type="text"
                  value={newRecord.treatment}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, treatment: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Phương án điều trị..."
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                onClick={handleCreateRecord}
                disabled={
                  isCreating || !newRecord.patient_id || !newRecord.title || !newRecord.description
                }
                className="flex-1 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg disabled:opacity-50"
              >
                {isCreating ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang tạo...
                  </span>
                ) : (
                  "Tạo & Lưu trên Blockchain"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
