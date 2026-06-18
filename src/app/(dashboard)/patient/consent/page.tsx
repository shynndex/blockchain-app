"use client";

import { Shield, Plus, Clock, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";

const consents = [
  {
    id: "1",
    doctor: "BS. Lê Minh Dũng",
    specialization: "Nội khoa",
    consentType: "view_records",
    granted: true,
    grantedAt: "01/06/2026",
    expiresAt: "01/09/2026",
    blockchainTx: "0xabc1...def2",
  },
  {
    id: "2",
    doctor: "BS. Phạm Thị Em",
    specialization: "Ngoại khoa",
    consentType: "edit_records",
    granted: true,
    grantedAt: "15/05/2026",
    expiresAt: "15/08/2026",
    blockchainTx: "0xdef3...abc4",
  },
  {
    id: "3",
    doctor: "BS. Nguyễn Văn Phúc",
    specialization: "Tim mạch",
    consentType: "view_records",
    granted: false,
    grantedAt: "01/04/2026",
    expiresAt: "01/07/2026",
    blockchainTx: "0xghi5...jkl6",
  },
];

const consentTypeLabels: Record<string, { vi: string; color: string }> = {
  view_records: {
    vi: "Xem hồ sơ",
    color: "bg-blue-100 text-blue-700",
  },
  edit_records: {
    vi: "Chỉnh sửa hồ sơ",
    color: "bg-purple-100 text-purple-700",
  },
  share_records: {
    vi: "Chia sẻ hồ sơ",
    color: "bg-orange-100 text-orange-700",
  },
};

export default function PatientConsentPage() {
  const [showGrantModal, setShowGrantModal] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Quản lý Consent
          </h1>
          <p className="mt-1 text-slate-600">
            Cấp và thu hồi quyền truy cập hồ sơ cho bác sĩ
          </p>
        </div>
        <button
          onClick={() => setShowGrantModal(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg"
        >
          <Plus className="h-4 w-4" />
          Cấp Consent mới
        </button>
      </div>

      {/* Info Banner */}
      <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 text-sky-600" />
          <div>
            <p className="text-sm font-medium text-sky-900">
              Bạn kiểm soát quyền truy cập hồ sơ
            </p>
            <p className="mt-1 text-sm text-sky-700">
              Mỗi consent đều được ghi nhận trên blockchain Sepolia và có thời
              hạn rõ ràng. Bạn có thể thu hồi bất cứ lúc nào.
            </p>
          </div>
        </div>
      </div>

      {/* Consent List */}
      <div className="space-y-4">
        {consents.map((consent) => (
          <div
            key={consent.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                  <Shield className="h-6 w-6 text-slate-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {consent.doctor}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {consent.specialization}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${consentTypeLabels[consent.consentType]?.color}`}
                    >
                      {consentTypeLabels[consent.consentType]?.vi}
                    </span>
                    {consent.granted ? (
                      <span className="flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                        <CheckCircle className="h-3 w-3" />
                        Đang active
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                        <XCircle className="h-3 w-3" />
                        Đã thu hồi
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="flex items-center gap-1 text-sm text-slate-600">
                  <Clock className="h-4 w-4" />
                  Hết hạn: {consent.expiresAt}
                </p>
                <p className="mt-1 font-mono text-xs text-sky-600">
                  TX: {consent.blockchainTx}
                </p>
                {consent.granted && (
                  <button className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100">
                    Thu hồi
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Grant Consent Modal */}
      {showGrantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">
              Cấp Consent mới
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Chọn bác sĩ và loại consent bạn muốn cấp
            </p>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Bác sĩ
                </label>
                <select className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20">
                  <option>Chọn bác sĩ...</option>
                  <option>BS. Lê Minh Dũng - Nội khoa</option>
                  <option>BS. Phạm Thị Em - Ngoại khoa</option>
                  <option>BS. Nguyễn Văn Phúc - Tim mạch</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Loại Consent
                </label>
                <select className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20">
                  <option>Chọn loại consent...</option>
                  <option>Xem hồ sơ</option>
                  <option>Chỉnh sửa hồ sơ</option>
                  <option>Chia sẻ hồ sơ</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Thời hạn
                </label>
                <select className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20">
                  <option>30 ngày</option>
                  <option>90 ngày</option>
                  <option>1 năm</option>
                  <option>Không hết hạn</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowGrantModal(false)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Hủy
              </button>
              <button className="flex-1 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg">
                Xác nhận (MetaMask)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
