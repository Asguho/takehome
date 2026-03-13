import { useState } from "react";
import {
  getTodayLocalDate,
  isLocalDateString,
  VoucherType,
  type Voucher,
  type CreateVoucherInput,
} from "@takehome/common";
import { api } from "../api";
import { Card, Table, Form, Input, Select, Button, Label } from "../styles";

const today = getTodayLocalDate();

function formatAmount(amount: number, type: VoucherType) {
  const n = Number(amount);
  return new Intl.NumberFormat("da-DK", {
    style: "currency",
    currency: "DKK",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

const TYPE_LABELS: Record<VoucherType, string> = {
  [VoucherType.Principal]: "Principal",
  [VoucherType.Interest]: "Interest",
  [VoucherType.Payment]: "Payment",
};

export function VoucherList({
  caseId,
  vouchers,
  onCreated,
}: {
  caseId: string;
  vouchers: Voucher[];
  onCreated: () => void;
}) {
  const [form, setForm] = useState<CreateVoucherInput>({
    type_id: VoucherType.Payment,
    amount: 0,
    annual_interest_rate: null,
    reference_voucher_id: null,
    date: today,
  });
  const [error, setError] = useState<string | null>(null);

  const principalVouchers = vouchers.filter((v) => v.type_id === VoucherType.Principal);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (form.type_id === VoucherType.Interest && !form.reference_voucher_id) {
      setError("Select a principal voucher to accrue interest on");
      return;
    }

    try {
      await api.post(`/cases/${caseId}/vouchers`, form);
      setForm({
        type_id: VoucherType.Payment,
        amount: 0,
        annual_interest_rate: null,
        reference_voucher_id: null,
        date: getTodayLocalDate(),
      });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add voucher");
    }
  }

  return (
    <>
      <Card>
        <Label style={{ marginTop: 0 }}>Vouchers</Label>
        {vouchers.length === 0 ? (
          <p style={{ color: "#666" }}>No vouchers.</p>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Interest rate</th>
              </tr>
            </thead>
            <tbody>
              {vouchers.map((v) => (
                <tr key={v.id}>
                  <td>{v.date}</td>
                  <td>{TYPE_LABELS[v.type_id] ?? v.type_id}</td>
                  <td>{formatAmount(v.amount, v.type_id)}</td>
                  <td>
                    {v.annual_interest_rate != null
                      ? `${v.annual_interest_rate}%`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Card>
        <Label style={{ marginTop: 0 }}>Add voucher</Label>
        <Form onSubmit={handleSubmit}>
          <Select
            value={form.type_id}
            onChange={(e) =>
              setForm({
                ...form,
                type_id: e.target.value as VoucherType,
                annual_interest_rate:
                  e.target.value === VoucherType.Interest
                    ? form.annual_interest_rate
                    : null,
                reference_voucher_id:
                  e.target.value === VoucherType.Interest
                    ? form.reference_voucher_id
                    : null,
              })
            }
          >
            <option value={VoucherType.Principal}>Principal</option>
            <option value={VoucherType.Interest}>Interest</option>
            <option value={VoucherType.Payment}>Payment</option>
          </Select>

          <Input
            type="number"
            step="0.01"
            placeholder="Amount"
            value={form.amount || ""}
            onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
          />

          {form.type_id === VoucherType.Interest && (
            <>
              <Input
                type="number"
                step="0.01"
                placeholder="Annual interest rate %"
                value={form.annual_interest_rate ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    annual_interest_rate: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
              />
              <Select
                value={form.reference_voucher_id ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    reference_voucher_id: e.target.value || null,
                  })
                }
                required
              >
                <option value="">— Select principal —</option>
                {principalVouchers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.date}: {Number(p.amount).toLocaleString("da-DK")} kr
                  </option>
                ))}
              </Select>
            </>
          )}

          <Input
            type="date"
            value={form.date}
            onChange={(e) => {
              if (!isLocalDateString(e.target.value)) return;
              setForm({ ...form, date: e.target.value });
            }}
            required
          />
          <Button type="submit">Add</Button>
        </Form>
        {error && (
          <p style={{ color: "#dc2626", margin: "0.5rem 0 0" }}>{error}</p>
        )}
      </Card>
    </>
  );
}
