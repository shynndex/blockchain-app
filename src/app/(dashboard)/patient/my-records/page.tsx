"use client";

import { FileText, Search, Filter, Download } from "lucide-react";
import { useState } from "react";

const records = [
  {
    id: "1",
    title: "Khám tổng quát",
    type: "visit",
    doctor: "BS. Lê Minh Dũng",
    hospital: "BV Chợ Rẫy",
    date: "15/06/2026",
    diagnosis: "Khỏe mạnh, không phát hiện bệnh",
    blockchainTx: "0xabc1...def2",
    verified: true,
  },
  {
    id: "2",
    title: "Xét nghiệm máu định kỳ",
    type: "lab_result",
    doctor: "BS. Lê Minh Dũng",
    hospital: "BV Chợ Rẫy",
    date: "10/06/2026",
    diagnosis: "Cholesterol cao nhẹ",
    blockchainTx: "0xghi5...jkl6",
    verified: true,
  },
  {
    id: "3",
    title: "Đơn thuốc hạ mỡ máu",
    type: "prescription",
    doctor: "BS. Phạm Thị Em",
    hospital: "BV FV",
    date: "05/06/2026",
    diagnosis: "Tăng cholesterol máu",
    blockchainTx: "0xmno7...pqr8",
    verified: true,
  },
  {
    id: "4",
    title: "Khám thai định kỳ",
    type: "visit",
    doctor: "BS. Lê Minh Dũng",
    hospital: "BV Chợ Rẫy",
    date: "01/06/2026",
    diagnosis: "Thai 20 tuần, phát triển bình thường",
    blockchainTx: "0xstu9...vwx0",
    verified: true,
  },
  {
    id: "5",
    title: "Xét nghiệm máu thai kỳ",
    type: "lab_result",
    doctor: "BS. Nguyễn Văn Phúc",
    hospital: "BV ĐH Y Dược",
    date: "28/05/2026",
    diagnosis: "Thiếu sắt nhẹ",
    blockchainTx: "0xyza1...bcd2",
    verified: true,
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

export default function PatientRecordsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");

  const filteredRecords = records.filter((record) => {
    const matchesSearch =
      record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.doctor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || record.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Hồ sơ bệnh án của tôi
          </h1>
          <p className="mt-1 text-slate-600">
            Tất cả hồ sơ bệnh án đã được xác thực trên blockchain
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
          <Download className="h-4 w-4" />
          Xuất PDF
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
            <option value="vaccination">Tiêm chủng</option>
          </select>
        </div>
      </div>

      {/* Records List */}
      <div className="space-y-4">
        {filteredRecords.map((record) => (
          <div
            key={record.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                  <FileText className="h-6 w-6 text-slate-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {record.title}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${recordTypeColors[record.type]}`}
                    >
                      {recordTypeLabels[record.type]}
                    </span>
                    {record.verified && (
                      <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                        ✓ Blockchain Verified
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {record.doctor} • {record.hospital}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Chẩn đoán: {record.diagnosis}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">
                  {record.date}
                </p>
                <p className="mt-1 font-mono text-xs text-sky-600">
                  TX: {record.blockchainTx}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredRecords.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="mt-4 text-lg font-medium text-slate-900">
            Không tìm thấy hồ sơ
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
          </p>
        </div>
      )}
    </div>
  );
}
