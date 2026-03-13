import type { Voucher } from "@takehome/common";

type VoucherRow = Omit<Voucher, "amount" | "annual_interest_rate"> & {
  amount: string;
  annual_interest_rate: string | null;
};

export function mapVoucherRow(row: VoucherRow): Voucher {
  return {
    ...row,
    amount: Number(row.amount),
    annual_interest_rate:
      row.annual_interest_rate == null ? null : Number(row.annual_interest_rate),
  };
}
