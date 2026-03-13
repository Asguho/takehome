import { pool } from "../../db.js";
import type { Voucher } from "@takehome/common";
import { mapVoucherRow } from "./map.js";

export async function getVouchersByCaseId(caseId: string): Promise<Voucher[]> {
  const { rows } = await pool.query(
    "SELECT * FROM vouchers WHERE case_id = $1 ORDER BY date, created_at",
    [caseId],
  );
  return rows.map(mapVoucherRow);
}
