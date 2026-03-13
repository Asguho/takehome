import { useEffect, useState } from "react";
import { getTodayLocalDate, type Case, type CaseStatus, type Voucher } from "@takehome/common";
import { api } from "../api";
import { VoucherList } from "../vouchers/VoucherList";
import { PaymentForm } from "./PaymentForm";
import { Card, Button, Subtitle, Label } from "../styles";
import styled from "styled-components";

const StatusGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-top: 1rem;

  @media (max-width: 500px) {
    grid-template-columns: 1fr;
  }
`;

const StatBox = styled.div<{ $accent?: string }>`
  background: ${(p) => p.$accent ?? "#f8fafc"};
  border-radius: 6px;
  padding: 0.75rem 1rem;

  .stat-label {
    font-size: 0.78rem;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 0.25rem;
  }

  .stat-value {
    font-size: 1.4rem;
    font-weight: 700;
    color: #1a1a1a;
  }
`;

function fmt(n: number) {
  return new Intl.NumberFormat("da-DK", {
    style: "currency",
    currency: "DKK",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function CaseDetail({
  caseId,
  onBack,
}: {
  caseId: string;
  onBack: () => void;
}) {
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [status, setStatus] = useState<CaseStatus | null>(null);

  function load() {
    api.get<Case>(`/cases/${caseId}`).then(setCaseData).catch(console.error);
    api
      .get<Voucher[]>(`/cases/${caseId}/vouchers`)
      .then(setVouchers)
      .catch(console.error);
    api
      .get<CaseStatus>(`/cases/${caseId}/status?as_of=${getTodayLocalDate()}`)
      .then(setStatus)
      .catch(console.error);
  }

  useEffect(load, [caseId]);

  if (!caseData) return <p>Loading...</p>;

  return (
    <>
      <Button $variant="secondary" onClick={onBack}>
        &larr; Back
      </Button>
      <Card style={{ marginTop: "1rem" }}>
        <Subtitle>
          {caseData.reference} &mdash; {caseData.debtor_name}
        </Subtitle>
        <p style={{ color: "#666", margin: 0 }}>
          Created: {caseData.created_at}
        </p>

        {status && (
          <>
            <Label>Outstanding balance</Label>
            <StatusGrid>
              <StatBox $accent="#fef2f2">
                <div className="stat-label">Total outstanding</div>
                <div className="stat-value">{fmt(status.total_outstanding)}</div>
              </StatBox>
              <StatBox>
                <div className="stat-label">Principal</div>
                <div className="stat-value">{fmt(status.principal_outstanding)}</div>
              </StatBox>
              <StatBox>
                <div className="stat-label">Accrued interest</div>
                <div className="stat-value">{fmt(status.interest_accrued)}</div>
              </StatBox>
            </StatusGrid>
            <p style={{ color: "#999", fontSize: "0.8rem", margin: "0.5rem 0 0" }}>
              Calculated as of {status.as_of}
            </p>
          </>
        )}
      </Card>

      <PaymentForm caseId={caseId} onCreated={load} />

      <VoucherList caseId={caseId} vouchers={vouchers} onCreated={load} />
    </>
  );
}
