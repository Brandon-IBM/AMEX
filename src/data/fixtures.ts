import type { DemoCase, EvidenceRecord, MerchantCase, PaymentCase, PurchaseCase, WorkflowId } from '../types';

export const EVALUATION_DATE = '2026-02-10';
export const workflows: { id: WorkflowId; label: string; subtitle: string; short: string }[] = [
  { id: 'payments', label: 'Payment exceptions', subtitle: 'Investigate unmatched payments', short: 'Payment review' },
  { id: 'merchant', label: 'Merchant packets', subtitle: 'Check submission completeness', short: 'Packet review' },
  { id: 'purchase', label: 'Purchase evidence', subtitle: 'Compare order, receipt, and invoice', short: 'Evidence review' },
];
export const defaults: Record<WorkflowId, string> = { payments: 'PAY-101', merchant: 'MRC-201', purchase: 'PUR-301' };
export const evidenceId = (caseId: string, kind: string) => `EV-${caseId}-${kind}`;
function record(caseId: string, kind: string, title: string, fields: EvidenceRecord['fields']): EvidenceRecord {
  return { id: evidenceId(caseId, kind), caseId, title, kind, synthetic: true, fields: { 'Record date': '2026-02-09', ...fields } };
}
function payment(id: string, entity: string, amount: number, reference: string | null, amounts: number[], remittance: boolean, description: string): PaymentCase {
  const invoices = amounts.map((value, i) => ({ id: reference ?? `INV-103-${i + 1}`, entity, currency: 'USD' as const, amount: value }));
  return {
    id, workflow: 'payments', entity, description, payment: { amount, reference, currency: 'USD' },
    invoices, remittance: remittance ? { amount, currency: 'USD' } : null,
    evidence: [
      record(id, 'PAYMENT', 'Payment record', { 'Entity label': entity, 'Payment ID': id, Currency: 'USD', 'Amount (cents)': amount, Reference: reference }),
      ...invoices.map((invoice, i) => record(id, amounts.length > 1 ? `INVOICE-${i + 1}` : 'INVOICE', amounts.length > 1 ? `Open invoice ${i + 1}` : 'Invoice', { 'Entity label': entity, 'Invoice ID': invoice.id, Currency: 'USD', 'Amount (cents)': invoice.amount, Status: 'Open' })),
      ...(remittance ? [record(id, 'REMITTANCE', 'Remittance advice', { 'Entity label': entity, Reference: reference, Currency: 'USD', 'Amount (cents)': amount })] : []),
    ],
  };
}
export const payments: PaymentCase[] = [
  payment('PAY-101', 'Sample Entity A', 1200000, 'INV-101', [1250000], false, 'Amount difference'),
  payment('PAY-102', 'Sample Entity B', 840000, 'INV-102', [840000], true, 'Matching evidence'),
  payment('PAY-103', 'Sample Entity C', 300000, null, [300000, 300000], true, 'Two possible matches'),
];
function merchant(id: string, entity: string, registrationEntity: string, validThrough: string, ownership: boolean, description: string): MerchantCase {
  return {
    id, workflow: 'merchant', entity, description, application: { entity }, registration: { entity: registrationEntity, validThrough }, ownership: ownership ? { entity } : null,
    evidence: [
      record(id, 'APPLICATION', 'Application', { 'Legal entity label': entity, 'Submission ID': id }),
      record(id, 'REGISTRATION', 'Business registration', { 'Legal entity label': registrationEntity, 'Valid through': validThrough }),
      ...(ownership ? [record(id, 'OWNERSHIP', 'Ownership declaration', { 'Legal entity label': entity, 'Declaration status': 'Supplied; not independently verified' })] : []),
    ],
  };
}
export const merchants: MerchantCase[] = [
  merchant('MRC-201', 'Sample Merchant A', 'Sample Merchant A', '2027-12-31', false, 'Declaration missing'),
  merchant('MRC-202', 'Sample Merchant B', 'Sample Merchant B', '2027-12-31', true, 'Complete packet'),
  merchant('MRC-203', 'Sample Merchant C', 'Sample Merchant C Holdings', '2025-12-31', true, 'Expiry & label mismatch'),
];
function purchase(id: string, quantity: number, unitPrice: number, received: number | null, description: string): PurchaseCase {
  const entity = `Sample Supplier ${id.slice(-1)}`;
  return {
    id, workflow: 'purchase', entity, description, po: { quantity, unitPrice }, invoice: { quantity, unitPrice }, receipt: received === null ? null : { quantity: received },
    evidence: [
      record(id, 'PO', 'Purchase order', { 'Entity label': entity, 'Order ID': `PO-${id.slice(-3)}`, Quantity: quantity, 'Unit price (cents)': unitPrice, Currency: 'USD' }),
      ...(received === null ? [] : [record(id, 'RECEIPT', 'Receiving record', { 'Entity label': entity, 'Order ID': `PO-${id.slice(-3)}`, 'Received quantity': received })]),
      record(id, 'INVOICE', 'Supplier invoice', { 'Entity label': entity, Quantity: quantity, 'Unit price (cents)': unitPrice, Currency: 'USD' }),
    ],
  };
}
export const purchases: PurchaseCase[] = [
  purchase('PUR-301', 100, 2500, 90, 'Receipt quantity differs'),
  purchase('PUR-302', 40, 5000, 40, 'Matching evidence'),
  purchase('PUR-303', 20, 7500, null, 'Receiving evidence missing'),
];
export const cases: DemoCase[] = [...payments, ...merchants, ...purchases];
export const stages = ['Sources loaded', 'Fields checked', 'Records compared', 'Exceptions identified', 'Review prepared', 'Human review required'] as const;
