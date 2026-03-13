import { Router, type Request } from "express";
import { getTodayLocalDate, isLocalDateString, parseLocalDate, VoucherType } from "@takehome/common";
import { createCase } from "./model/create.js";
import { getCaseById, listCases } from "./model/get.js";
import { getVouchersByCaseId } from "../vouchers/model/get.js";
import { createVoucher } from "../vouchers/model/create.js";
import { calculateCaseStatus } from "./services/calculateStatus.js";

const router = Router();

router.get("/", async (_req, res) => {
  const cases = await listCases();
  res.json(cases);
});

router.post("/", async (req, res) => {
  const created = await createCase(req.body);
  res.status(201).json(created);
});

router.get("/:id", async (req, res) => {
  const found = await getCaseById(req.params.id);
  if (!found) {
    res.status(404).json({ message: "Case not found" });
    return;
  }
  res.json(found);
});

router.get("/:id/status", async (req: Request<{ id: string }>, res) => {
  const found = await getCaseById(req.params.id);
  if (!found) {
    res.status(404).json({ message: "Case not found" });
    return;
  }

  const asOfParam = req.query.as_of;
  let asOf: Date;
  if (typeof asOfParam === "string" && isLocalDateString(asOfParam)) {
    asOf = parseLocalDate(asOfParam);
  } else {
    asOf = parseLocalDate(getTodayLocalDate());
  }

  const vouchers = await getVouchersByCaseId(req.params.id);
  const status = calculateCaseStatus(req.params.id, vouchers, asOf);
  res.json(status);
});

router.post("/:id/payments", async (req: Request<{ id: string }>, res) => {
  const found = await getCaseById(req.params.id);
  if (!found) {
    res.status(404).json({ message: "Case not found" });
    return;
  }

  const { amount, date } = req.body as { amount: unknown; date: unknown };

  if (typeof amount !== "number" || amount <= 0) {
    res.status(400).json({ message: "amount must be a positive number" });
    return;
  }

  if (typeof date !== "string" || !isLocalDateString(date)) {
    res.status(400).json({ message: "date must be a YYYY-MM-DD string" });
    return;
  }

  // Payments are stored as negative amounts
  const voucher = await createVoucher(req.params.id, {
    type_id: VoucherType.Payment,
    amount: -amount,
    date,
  });
  res.status(201).json(voucher);
});

export default router;
