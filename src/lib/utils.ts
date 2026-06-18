import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { RecordType } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function truncateAddress(address: string): string {
  if (!address) return ""
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function truncateHash(hash: string): string {
  if (!hash) return ""
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`
}

export const RECORD_TYPE_COLORS: Record<RecordType, string> = {
  visit: "bg-blue-100 text-blue-700",
  lab_result: "bg-green-100 text-green-700",
  prescription: "bg-purple-100 text-purple-700",
  imaging: "bg-orange-100 text-orange-700",
  vaccination: "bg-cyan-100 text-cyan-700",
  inpatient: "bg-red-100 text-red-700",
}
