import type { CheckResult, DemoCase, Evaluation, MerchantCase, PaymentCase, PurchaseCase } from '../types';
import { EVALUATION_DATE, evidenceId } from '../data/fixtures';

export const money = (cents: number) => `USD ${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export function evaluatePayments(c: PaymentCase): Evaluation {
  const exact = c.payment.reference ? c.invoices.filter(i => i.id === c.payment.reference) : [];
  const candidates = exact.length ? exact : c.invoices.filter(i => i.entity === c.entity && i.currency === c.payment.currency && i.amount === c.payment.amount);
  const invoiceIds = candidates.map(i => evidenceId(c.id, c.invoices.length === 1 ? 'INVOICE' : `INVOICE-${c.invoices.indexOf(i) + 1}`));
  const refs = [evidenceId(c.id, 'PAYMENT'), ...invoiceIds];
  const unique = candidates.length === 1 ? candidates[0] : null;
  const delta = unique ? unique.amount - c.payment.amount : null;
  const amountMatches = unique !== null && delta === 0 && unique.currency === c.payment.currency;
  const remittanceMatches = c.remittance?.amount === c.payment.amount && c.remittance.currency === c.payment.currency;
  const checks: CheckResult[] = [
    { id: 'reference', label: exact.length === 1 ? 'Reference matches' : candidates.length > 1 ? 'Ambiguous match' : candidates.length === 1 ? 'Amount candidate found' : 'No matching invoice', status: unique ? 'pass' : 'flag', evidenceIds: refs, detail: exact.length ? `Exact reference ${c.payment.reference} takes precedence over amount-only matches.` : `${candidates.length} same-entity, same-currency, exact-amount candidates. ${candidates.length > 1 ? 'Do not choose automatically.' : 'No exact reference supplied.'}`, revealAt: 1 },
    { id: 'amount', label: unique ? amountMatches ? 'Amount and currency match' : 'Amount differs' : 'Amount comparison unresolved', status: unique ? amountMatches ? 'pass' : 'flag' : 'unknown', evidenceIds: refs, detail: delta === null ? 'A unique invoice must be established before comparison.' : `${money(c.payment.amount)} payment / ${money(unique!.amount)} invoice. ${delta === 0 ? 'Exact match.' : `Invoice ${delta > 0 ? 'exceeds' : 'is below'} payment by ${money(Math.abs(delta))}. Cause not established.`}`, revealAt: 2 },
    { id: 'remittance', label: c.remittance ? remittanceMatches ? 'Remittance matches' : 'Remittance differs' : 'Evidence missing', status: c.remittance ? remittanceMatches ? 'pass' : 'flag' : 'missing', evidenceIds: c.remittance ? [evidenceId(c.id, 'REMITTANCE'), evidenceId(c.id, 'PAYMENT')] : [], missingEvidenceLabels: c.remittance ? undefined : ['Remittance advice'], detail: c.remittance ? 'Compare remittance amount and currency with the payment record.' : 'Remittance advice is absent. Request it before resolving the exception.', revealAt: 3 },
  ];
  const clean = !!unique && amountMatches && !!c.remittance && remittanceMatches;
  return { checks, summary: clean ? 'Ready for review' : candidates.length > 1 ? 'Ambiguous match — reviewer required' : 'Specialist review required', recommendation: clean ? 'Evidence complete. Present the exact match to a reviewer; do not clear or post.' : candidates.length > 1 ? 'Present both candidates to a specialist. Do not select an invoice automatically.' : `Request ${!c.remittance ? 'missing remittance advice and ' : ''}specialist review of the comparison. A difference alone does not establish a fee, error, fraud, or resolution.`, requiresHumanReview: true };
}
const normalize = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();
export function evaluateMerchant(c: MerchantCase): Evaluation {
  const documents = ['APPLICATION', 'REGISTRATION', ...(c.ownership ? ['OWNERSHIP'] : [])].map(k => evidenceId(c.id, k));
  const expired = c.registration.validThrough < EVALUATION_DATE;
  const consistent = [c.registration.entity, ...(c.ownership ? [c.ownership.entity] : [])].every(v => normalize(v) === normalize(c.application.entity));
  const checks: CheckResult[] = [
    { id: 'presence', label: c.ownership ? 'Documents present' : 'Evidence missing', status: c.ownership ? 'pass' : 'missing', evidenceIds: documents, missingEvidenceLabels: c.ownership ? undefined : ['Ownership declaration'], detail: c.ownership ? 'Application, business registration, and ownership declaration are present.' : 'Application and business registration present. Ownership declaration absent.', revealAt: 1 },
    { id: 'expiry', label: expired ? 'Registration expired' : 'Registration in date', status: expired ? 'flag' : 'pass', evidenceIds: [evidenceId(c.id, 'REGISTRATION')], detail: `Valid through ${c.registration.validThrough}; evaluated on ${EVALUATION_DATE}.`, revealAt: 2 },
    { id: 'entity', label: consistent ? 'Entity labels consistent' : 'Entity label mismatch', status: consistent ? 'pass' : 'flag', evidenceIds: documents, detail: consistent ? 'Supplied labels agree after whitespace and letter-case normalization only.' : `Application: "${c.application.entity}". Registration: "${c.registration.entity}". Reviewer must resolve; no legal equivalence inferred.`, revealAt: 3 },
  ];
  const requests = [...(!c.ownership ? ['ownership declaration'] : []), ...(expired ? ['current business registration'] : []), ...(!consistent ? ['clarification of the inconsistent legal entity label'] : [])];
  return { checks, summary: requests.length ? 'Evidence request prepared' : 'Checklist complete — ready for reviewer', recommendation: requests.length ? 'Present the targeted evidence request to a reviewer.' : 'Present the complete checklist to a reviewer. Completeness is not onboarding approval.', draft: requests.length ? `Please provide: ${requests.join('; ')} for ${c.id}.` : 'No follow-up evidence requested by this illustrative checklist.', requiresHumanReview: true };
}
export function evaluatePurchase(c: PurchaseCase): Evaluation {
  const refs = [evidenceId(c.id, 'PO'), evidenceId(c.id, 'INVOICE')];
  const poTotal = c.po.quantity * c.po.unitPrice;
  const invoiceTotal = c.invoice.quantity * c.invoice.unitPrice;
  const difference = c.receipt ? c.invoice.quantity - c.receipt.quantity : null;
  const agrees = c.po.quantity === c.invoice.quantity && c.po.unitPrice === c.invoice.unitPrice;
  const checks: CheckResult[] = [
    { id: 'totals', label: agrees ? 'Order and invoice agree' : 'Order and invoice differ', status: agrees ? 'pass' : 'flag', evidenceIds: refs, detail: `PO ${money(poTotal)} / invoice ${money(invoiceTotal)}. Quantity and unit-price tolerance: zero.`, revealAt: 1 },
    { id: 'receipt', label: c.receipt ? difference === 0 ? 'Receipt quantity agrees' : 'Receipt support differs' : 'Receipt comparison: Unknown', status: c.receipt ? difference === 0 ? 'pass' : 'flag' : 'unknown', evidenceIds: [...refs, ...(c.receipt ? [evidenceId(c.id, 'RECEIPT')] : [])], missingEvidenceLabels: c.receipt ? undefined : ['Receiving record'], detail: difference === null ? 'Receiving evidence absent. Cannot establish receipt; this does not mean zero units received.' : difference > 0 ? `${difference} billed units lack receipt support; ${money(difference * c.invoice.unitPrice)} requires review. This is not an assertion of overbilling or misconduct.` : difference < 0 ? `${Math.abs(difference)} more units recorded received than billed; reviewer must reconcile.` : 'Billed and received quantities match exactly.', revealAt: 2 },
    { id: 'complete', label: c.receipt ? 'Evidence complete' : 'Evidence missing', status: c.receipt ? 'pass' : 'missing', evidenceIds: [...refs, ...(c.receipt ? [evidenceId(c.id, 'RECEIPT')] : [])], missingEvidenceLabels: c.receipt ? undefined : ['Receiving record'], detail: c.receipt ? 'Order, receipt, and invoice are available for review.' : 'Request receiving evidence before completing the comparison.', revealAt: 3 },
  ];
  return { checks, summary: c.receipt && difference === 0 && agrees ? 'Ready for review' : 'Reviewer decision required', recommendation: !c.receipt ? 'Request receiving evidence. Receipt comparison remains unknown.' : difference !== 0 || !agrees ? 'Ask a reviewer to reconcile the evidence differences. Do not approve the invoice or release payment.' : 'Present the matching evidence to a reviewer. Do not approve the invoice or release payment.', requiresHumanReview: true };
}
export function evaluate(c: DemoCase): Evaluation {
  switch (c.workflow) {
    case 'payments': return evaluatePayments(c);
    case 'merchant': return evaluateMerchant(c);
    case 'purchase': return evaluatePurchase(c);
  }
}
