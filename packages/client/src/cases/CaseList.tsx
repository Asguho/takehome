import { useState } from "react";
import {
  getTodayLocalDate,
  isLocalDateString,
  type Case,
  type CreateCaseInput,
} from "@takehome/common";
import { api } from "../api";
import { Card, Table, Form, Input, Button, Subtitle, Label } from "../styles";

const today = getTodayLocalDate();

export function CaseList({
  cases,
  onSelect,
  onCreated,
}: {
  cases: Case[];
  onSelect: (id: string) => void;
  onCreated: () => void;
}) {
  const [form, setForm] = useState<CreateCaseInput>({
    reference: "",
    debtor_name: "",
    created_at: today,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/cases", form);
    setForm({
      reference: "",
      debtor_name: "",
      created_at: getTodayLocalDate(),
    });
    onCreated();
  }

  return (
    <>
      <Card>
        <Subtitle>Cases</Subtitle>
        <Table>
          <thead>
            <tr>
              <th>Reference</th>
              <th>Debtor</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c) => (
              <tr
                key={c.id}
                onClick={() => onSelect(c.id)}
                style={{ cursor: "pointer" }}
              >
                <td>{c.reference}</td>
                <td>{c.debtor_name}</td>
                <td>{c.created_at}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <Card>
        <Label>Create case</Label>
        <Form onSubmit={handleSubmit}>
          <Input
            placeholder="Reference"
            value={form.reference}
            onChange={(e) => setForm({ ...form, reference: e.target.value })}
            required
          />
          <Input
            placeholder="Debtor name"
            value={form.debtor_name}
            onChange={(e) => setForm({ ...form, debtor_name: e.target.value })}
            required
          />
          <Input
            type="date"
            value={form.created_at}
            onChange={(e) => {
              if (!isLocalDateString(e.target.value)) return;
              setForm({ ...form, created_at: e.target.value });
            }}
            required
          />
          <Button type="submit">Create</Button>
        </Form>
      </Card>
    </>
  );
}
