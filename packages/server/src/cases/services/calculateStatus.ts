import { formatLocalDate, parseLocalDate, type CaseStatus, type Voucher, VoucherType } from "@takehome/common";

function diffDays(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / 86_400_000);
}

interface PrincipalBucket {
  voucherId: string;
  principal: number;
}

interface InterestRule {
  principalVoucherId: string;
  annualRate: number;
  lastAccruedDate: Date;
  interestAccrued: number;
}

function sortVouchers(vouchers: Voucher[]): Voucher[] {
  return [...vouchers].sort((a, b) => {
    const dateDiff = a.date.localeCompare(b.date);
    if (dateDiff !== 0) return dateDiff;
    const createdAtDiff = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    return createdAtDiff;
  });
}

function accrueInterestUpTo(
  interestRules: InterestRule[],
  principals: PrincipalBucket[],
  principalIndex: Map<string, number>,
  upTo: Date,
) {
  for (const rule of interestRules) {
    if (upTo <= rule.lastAccruedDate) continue;

    const bucketIdx = principalIndex.get(rule.principalVoucherId);
    if (bucketIdx === undefined) continue;

    const bucket = principals[bucketIdx];
    const days = diffDays(rule.lastAccruedDate, upTo);
    if (days <= 0) continue;

    const dailyRate = rule.annualRate / 100 / 365;
    rule.interestAccrued += bucket.principal * dailyRate * days;
    rule.lastAccruedDate = upTo;
  }
}

function applyPaymentToInterestFifo(interestRules: InterestRule[], amount: number): number {
  let remaining = amount;

  for (const rule of interestRules) {
    if (remaining <= 0) break;

    const reduction = Math.min(remaining, rule.interestAccrued);
    rule.interestAccrued -= reduction;
    remaining -= reduction;
  }

  return remaining;
}

function applyPaymentToPrincipalFifo(principals: PrincipalBucket[], amount: number): number {
  let remaining = amount;

  for (const bucket of principals) {
    if (remaining <= 0) break;

    const reduction = Math.min(remaining, bucket.principal);
    bucket.principal -= reduction;
    remaining -= reduction;
  }

  return remaining;
}

/**
 * Calculates the outstanding balance for a case as of a given date.
 *
 * Algorithm:
 * 1. Sort vouchers chronologically (date asc, created_at asc for same-day tie-breaking).
 * 2. Process each voucher in order:
 *    - principal: add its amount to a tracked principal bucket
 *    - interest: register an accrual rule referencing a principal bucket
 *    - payment: reduce accrued interest FIFO, then reduce principals FIFO
 * 3. Before processing each voucher (and at the final asOf date), accrue interest
 *    for all registered interest rules up to the current processing date.
 *
 * Decisions:
 * - Interest accrues from the interest voucher's date.
 * - Payments larger than total outstanding are clamped to zero (no credit balance).
 * - Interest vouchers with a missing or unknown reference_voucher_id are skipped.
 * - Multiple principals each get their own interest bucket; payments reduce
 *   interest oldest-first (FIFO), then reduce principals oldest-first (FIFO).
 * - Numeric precision: we use plain floating-point arithmetic here. For production,
 *   a fixed-precision decimal library (e.g. decimal.js) should be used.
 */
export function calculateCaseStatus(
  caseId: string,
  vouchers: Voucher[],
  asOf: Date,
): CaseStatus {
  const sorted = sortVouchers(vouchers);

  const principals: PrincipalBucket[] = [];
  const interestRules: InterestRule[] = [];
  const principalIndex = new Map<string, number>();

  for (const voucher of sorted) {
    const voucherDate = parseLocalDate(voucher.date);

    if (voucherDate > asOf) break;

    accrueInterestUpTo(interestRules, principals, principalIndex, voucherDate);

    switch (voucher.type_id) {
      case VoucherType.Principal: {
        const idx = principals.length;
        principals.push({ voucherId: voucher.id, principal: Number(voucher.amount) });
        principalIndex.set(voucher.id, idx);
        break;
      }

      case VoucherType.Interest: {
        if (!voucher.reference_voucher_id || !voucher.annual_interest_rate) {
          console.warn(`Skipping interest voucher ${voucher.id}: missing reference or rate`);
          break;
        }
        if (!principalIndex.has(voucher.reference_voucher_id)) {
          console.warn(`Skipping interest voucher ${voucher.id}: referenced principal ${voucher.reference_voucher_id} not found`);
          break;
        }
        interestRules.push({
          principalVoucherId: voucher.reference_voucher_id,
          annualRate: Number(voucher.annual_interest_rate),
          lastAccruedDate: voucherDate,
          interestAccrued: 0,
        });
        break;
      }

      case VoucherType.Payment: {
        let remaining = Math.abs(Number(voucher.amount));

        remaining = applyPaymentToInterestFifo(interestRules, remaining);
        applyPaymentToPrincipalFifo(principals, remaining);
        break;
      }
    }
  }

  accrueInterestUpTo(interestRules, principals, principalIndex, asOf);

  const principalOutstanding = principals.reduce((s, b) => s + b.principal, 0);
  const interestAccrued = interestRules.reduce((s, r) => s + r.interestAccrued, 0);

  return {
    case_id: caseId,
    as_of: formatLocalDate(asOf),
    principal_outstanding: Math.max(0, principalOutstanding),
    interest_accrued: Math.max(0, interestAccrued),
    total_outstanding: Math.max(0, principalOutstanding + interestAccrued),
  };
}
