import type { IsoTimestampString, LocalDateString } from "../dates/index.js";

export enum VoucherType {
  Principal = "principal",
  Interest = "interest",
  Payment = "payment",
}

export interface Voucher {
  id: string;
  case_id: string;
  type_id: VoucherType;
  amount: number;
  annual_interest_rate: number | null;
  reference_voucher_id: string | null;
  date: LocalDateString;
  created_at: IsoTimestampString;
}

export interface CreateVoucherInput {
  type_id: VoucherType;
  amount: number;
  annual_interest_rate?: number | null;
  reference_voucher_id?: string | null;
  date: LocalDateString;
}

export interface CaseStatus {
  case_id: string;
  as_of: LocalDateString;
  principal_outstanding: number;
  interest_accrued: number;
  total_outstanding: number;
}

export interface CreatePaymentInput {
  amount: number;
  date: LocalDateString;
}
