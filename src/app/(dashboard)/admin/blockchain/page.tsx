"use client";

import { useState } from "react";
import {
  LinkIcon,
  Search,
  Filter,
  ExternalLink,
  Copy,
  CheckCircle,
  Clock,
  FileText,
  Shield,
} from "lucide-react";
import { Pagination, PaginationInfo } from "@/components/shared/pagination";

interface BlockchainTransaction {
  id: string;
  tx_hash: string;
  action: "store_record" | "grant_consent" | "revoke_consent" | "audit_log";
  from_address: string;
  to_address?: string;
  block_number: number;
  timestamp: string;
  status: "confirmed" | "pending";
  gas_used?: string;
}

const mockTransactions: BlockchainTransaction[] = [
  {
    id: "1",
    tx_hash: "0xabc123def456789012345678901234567890abcdef1234567890abcdef1234",
    action: "store_record",
    from_address: "0x1234567890abcdef1234567890abcdef12345678",
    block_number: 5432101,
    timestamp: "2026-06-18 10:30:25",
    status: "confirmed",
    gas_used: "0.00234",
  },
  {
    id: "2",
    tx_hash: "0xdef456789012345678901234567890abcdef1234567890abcdef1234567890",
    action: "grant_consent",
    from_address: "0xabcdef1234567890abcdef1234567890abcdef12",
    to_address: "0x9876543210fedcba9876543210fedcba98765432",
    block_number: 5432098,
    timestamp: "2026-06-18 09:15:12",
    status: "confirmed",
    gas_used: "0.00187",
  },
  {
    id: "3",
    tx_hash: "0xghi789012345678901234567890abcdef1234567890abcdef1234567890abcd",
    action: "store_record",
    from_address: "0x9876543210fedcba9876543210fedcba98765432",
    block_number: 5432095,
    timestamp: "2026-06-18 08:45:33",
    status: "confirmed",
    gas_used: "0.00241",
  },
  {
    id: "4",
    tx_hash: "0xjkl012345678901234567890abcdef1234567890abcdef1234567890abcdef",
    action: "revoke_consent",
    from_address: "0x1111222233334444555566667777888899990000",
    to_address: "0xaaaa1111bbbb2222cccc3333dddd4444eeee5555",
    block_number: 5432090,
    timestamp: "2026-06-17 16:20:45",
    status: "confirmed",
    gas_used: "0.00156",
  },
  {
    id: "5",
    tx_hash: "0xmno345678901234567890abcdef1234567890abcdef1234567890abcdef12",
    action: "store_record",
    from_address: "0xaaaa1111bbbb2222cccc3333dddd4444eeee5555",
    block_number: 5432085,
    timestamp: "2026-06-17 14:10:18",
    status: "confirmed",
    gas_used: "0.00228",
  },
  {
    id: "6",
    tx_hash: "0xpqr678901234567890abcdef1234567890abcdef1234567890abcdef123456",
    action: "grant_consent",
    from_address: "0x5555eeee4444dddd3333cccc2222bbbb1111aaaa",
    to_address: "0x1234567890abcdef1234567890abcdef12345678",
    block_number: 5432080,
    timestamp: "2026-06-17 11:05:52",
    status: "pending",
    gas_used: "0.00192",
  },
];

const actionConfig = {
  store_record: {
    label: "Store Record Hash",
    icon: FileText,
    color: "bg-blue-100 text-blue-700",
  },
  grant_consent: {
    label: "Grant Consent",
    icon: Shield,
    color: "bg-green-100 text-green-700",
  },
  revoke_consent: {
    label: "Revoke Consent",
    icon: Shield,
    color: "bg-red-100 text-red-700",
  },
  audit_log: {
    label: "Audit Log",
    icon: FileText,
    color: "bg-purple-100 text-purple-700",
  },
};

function truncateHash(hash: string): string {
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function AdminBlockchainPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterAction, setFilterAction] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const filteredTransactions = mockTransactions.filter((tx) => {
    const matchesSearch =
      tx.tx_hash.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.from_address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAction =
      filterAction === "all" || tx.action === filterAction;
    return matchesSearch && matchesAction;
  });

  const totalPages = Math.ceil(filteredTransactions.length / pageSize);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Blockchain Explorer
        </h1>
        <p className="mt-1 text-slate-600">
          Theo dõi giao dịch trên Sepolia Testnet
        </p>
      </div>

      {/* Contract Info */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Thông tin Smart Contract
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Contract Address</p>
            <div className="mt-1 flex items-center gap-2">
              <p className="font-mono text-sm text-sky-600">
                {truncateAddress(
                  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ||
                    "0x0000000000000000000000000000000000000000"
                )}
              </p>
              <button className="rounded p-1 text-slate-400 hover:bg-slate-200">
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Network</p>
            <p className="mt-1 font-medium text-slate-900">Sepolia Testnet</p>
            <p className="text-xs text-slate-500">Chain ID: 11155111</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Total Transactions</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">2,891</p>
            <p className="text-xs text-slate-500">Since deployment</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm theo TX hash hoặc địa chỉ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          >
            <option value="all">Tất cả</option>
            <option value="store_record">Store Record</option>
            <option value="grant_consent">Grant Consent</option>
            <option value="revoke_consent">Revoke Consent</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 font-medium text-slate-500">
                  TX Hash
                </th>
                <th className="px-6 py-4 font-medium text-slate-500">
                  Action
                </th>
                <th className="px-6 py-4 font-medium text-slate-500">From</th>
                <th className="px-6 py-4 font-medium text-slate-500">Block</th>
                <th className="px-6 py-4 font-medium text-slate-500">Time</th>
                <th className="px-6 py-4 font-medium text-slate-500">
                  Gas Used
                </th>
                <th className="px-6 py-4 font-medium text-slate-500">
                  Status
                </th>
                <th className="px-6 py-4 font-medium text-slate-500">
                  <span className="sr-only">Explorer</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedTransactions.map((tx) => {
                const actionInfo = actionConfig[tx.action];
                const ActionIcon = actionInfo.icon;
                return (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-sky-600">
                          {truncateHash(tx.tx_hash)}
                        </span>
                        <button className="rounded p-1 text-slate-400 hover:bg-slate-200">
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${actionInfo.color}`}
                      >
                        <ActionIcon className="h-3 w-3" />
                        {actionInfo.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs text-slate-600">
                        {truncateAddress(tx.from_address)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      #{tx.block_number.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {tx.timestamp}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {tx.gas_used} ETH
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                          tx.status === "confirmed"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {tx.status === "confirmed" ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {tx.status === "confirmed" ? "Confirmed" : "Pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a
                        href={`https://sepolia.etherscan.io/tx/${tx.tx_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-sky-600 transition-colors hover:bg-sky-50"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Etherscan
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <PaginationInfo currentPage={currentPage} totalItems={filteredTransactions.length} pageSize={pageSize} className="mb-2" />

      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}
    </div>
  );
}
