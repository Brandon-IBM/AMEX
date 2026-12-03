import { describe, expect, it } from 'vitest';
import { cases, merchants, payments, purchases } from '../src/data/fixtures';
import { evaluate, evaluateMerchant, evaluatePayments, evaluatePurchase } from '../src/logic/evaluations';

describe('deterministic evidence evaluation', () => {
  it('PAY-101 computes the 500 dollar delta and separate absent remittance', () => {
    const r = evaluatePayments(payments[0]);
    expect(r.checks.find(c => c.id === 'reference')?.status).toBe('pass');
    expect(r.checks.find(c => c.id === 'amount')?.detail).toContain('USD 500.00');
    expect(r.checks.find(c => c.id === 'remittance')).toMatchObject({ status: 'missing', evidenceIds: [], missingEvidenceLabels: ['Remittance advice'] });
  });
  it('PAY-102 has complete matching evidence without exception', () => {
    expect(evaluatePayments(payments[1]).checks.every(c => c.status === 'pass')).toBe(true);
    expect(evaluatePayments(payments[1]).summary).toBe('Ready for review');
  });
  it('PAY-103 retains both candidates and never chooses an invoice', () => {
    const r = evaluatePayments(payments[2]);
    expect(r.checks[0].detail).toContain('2 same-entity');
    expect(r.checks[0].evidenceIds).toHaveLength(3);
    expect(r.checks[1].status).toBe('unknown');
    expect(r.summary).toContain('Ambiguous');
  });
  it('exact reference takes precedence over a competing exact amount', () => {
    const fixture = { ...payments[0], invoices: [...payments[0].invoices, { ...payments[0].invoices[0], id: 'OTHER', amount: 1200000 }] };
    const r = evaluatePayments(fixture);
    expect(r.checks[0].detail).toContain('Exact reference');
    expect(r.checks[1].detail).toContain('USD 500.00');
  });
  it('MRC-201 identifies only missing ownership declaration', () => {
    const r = evaluateMerchant(merchants[0]);
    expect(r.checks.filter(c => c.status !== 'pass')).toHaveLength(1);
    expect(r.draft).toBe('Please provide: ownership declaration for MRC-201.');
  });
  it('MRC-202 is complete but still requires review, not approval', () => {
    const r = evaluateMerchant(merchants[1]);
    expect(r.checks.every(c => c.status === 'pass')).toBe(true);
    expect(r.requiresHumanReview).toBe(true);
    expect(r.recommendation).toContain('not onboarding approval');
  });
  it('MRC-203 identifies expiry and label mismatch separately', () => {
    const r = evaluateMerchant(merchants[2]);
    expect(r.checks.map(c => c.status)).toEqual(['pass', 'flag', 'flag']);
    expect(r.draft).toContain('current business registration');
    expect(r.draft).toContain('inconsistent legal entity label');
  });
  it('normalizes only whitespace and case and includes the expiry date', () => {
    const c = merchants[1];
    expect(evaluateMerchant({ ...c, registration: { entity: '  sample   MERCHANT B ', validThrough: '2026-02-10' } }).checks.every(c => c.status === 'pass')).toBe(true);
    expect(evaluateMerchant({ ...c, registration: { ...c.registration, entity: 'Sample Merchant B.' } }).checks[2].status).toBe('flag');
  });
  it('PUR-301 computes ten unsupported units and 250 dollars', () => {
    const r = evaluatePurchase(purchases[0]);
    expect(r.checks[1].detail).toContain('10 billed units lack receipt support; USD 250.00');
    expect(r.checks[0].detail).toContain('PO USD 2,500.00 / invoice USD 2,500.00');
  });
  it('PUR-302 matches all evidence', () => {
    expect(evaluatePurchase(purchases[1]).checks.every(c => c.status === 'pass')).toBe(true);
  });
  it('PUR-303 treats receipt comparison as unknown, never zero received', () => {
    const r = evaluatePurchase(purchases[2]);
    expect(r.checks[1]).toMatchObject({ status: 'unknown', missingEvidenceLabels: ['Receiving record'] });
    expect(r.checks[1].detail).toContain('does not mean zero units received');
    expect(r.checks[1].evidenceIds).not.toContain('EV-PUR-303-RECEIPT');
  });
  it('uses zero quantity and price tolerances', () => {
    const r = evaluatePurchase({ ...purchases[1], invoice: { quantity: 41, unitPrice: 5001 } });
    expect(r.checks[0].status).toBe('flag');
    expect(r.checks[1].status).toBe('flag');
    expect(r.summary).not.toBe('Ready for review');
  });
  it('is repeatable and every finding points to local or explicitly absent evidence', () => {
    for (const c of cases) {
      expect(evaluate(c)).toEqual(evaluate(structuredClone(c)));
      for (const check of evaluate(c).checks) {
        expect(check.evidenceIds.length > 0 || !!check.missingEvidenceLabels?.length).toBe(true);
        expect(check.evidenceIds.every(id => c.evidence.some(e => e.id === id))).toBe(true);
      }
    }
  });
});
