import { useState } from "react";
import { getTodayLocalDate, isLocalDateString } from "@takehome/common";
import { api } from "../api";
import { Card, Form, Input, Button, Label } from "../styles";

export function PaymentForm({
  caseId,
  onCreated,
}: {
  caseId: string;
  onCreated: () => void;
}) {
  const today = getTodayLocalDate();
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) {
      setError("Amount must be a positive number");
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`/cases/${caseId}/payments`, { amount: parsed, date });
      setAmount("");
      setDate(today);
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <Label style={{ marginTop: 0 }}>Register payment</Label>
      <Form onSubmit={handleSubmit}>
        <Input
          type="number"
          step="0.01"
          min="0.01"
          placeholder="Amount (kr)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <Input
          type="date"
          value={date}
          onChange={(e) => {
            if (!isLocalDateString(e.target.value)) return;
            setDate(e.target.value);
          }}
          required
        />
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Register payment"}
        </Button>
      </Form>
      {error && <p style={{ color: "#dc2626", margin: "0.5rem 0 0" }}>{error}</p>}
    </Card>
  );
}
