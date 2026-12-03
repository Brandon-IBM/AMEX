export type WorkflowId = 'payments' | 'merchant' | 'purchase';
export type StageIndex = 0 | 1 | 2 | 3 | 4 | 5;
export interface EvidenceRecord {
  id: string;
  caseId: string;
  title: string;
  kind: string;
  synthetic: true;
  fields: Record<string, string | number | null>;
}
export interface CheckResult {
  id: string;
  label: string;
  status: 'pass' | 'flag' | 'missing' | 'unknown';
  evidenceIds: string[];
  missingEvidenceLabels?: string[];
  detail: string;
  revealAt: StageIndex;
}
export interface Evaluation {
  checks: CheckResult[];
  summary: string;
  recommendation: string;
  requiresHumanReview: true;
  draft?: string;
}
interface BaseCase { id: string; entity: string; description: string; evidence: EvidenceRecord[] }
export interface Invoice { id: string; entity: string; currency: 'USD'; amount: number }
export interface PaymentCase extends BaseCase {
  workflow: 'payments';
  payment: { amount: number; currency: 'USD'; reference: string | null };
  invoices: Invoice[];
  remittance: { amount: number; currency: 'USD' } | null;
}
export interface MerchantCase extends BaseCase {
  workflow: 'merchant';
  application: { entity: string };
  registration: { entity: string; validThrough: string };
  ownership: { entity: string } | null;
}
export interface PurchaseCase extends BaseCase {
  workflow: 'purchase';
  po: { quantity: number; unitPrice: number };
  invoice: { quantity: number; unitPrice: number };
  receipt: { quantity: number } | null;
}
export type DemoCase = PaymentCase | MerchantCase | PurchaseCase;
export interface DemoState {
  workflowId: WorkflowId;
  caseId: string;
  stage: StageIndex;
  playing: boolean;
  selectedEvidenceId: string | null;
  activeDialog: 'discovery' | 'context' | null;
}
export interface ResearchReference {
  title: string;
  url: string;
  verification: 'supplied-unverified' | 'verified' | 'unavailable';
  accessedAt?: string;
  supportedClaims?: string[];
  notes?: string;
}
