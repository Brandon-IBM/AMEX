import { Check, ChevronRight, Circle, CircleAlert, FileText, FolderOpen, GitCompareArrows, LockKeyhole, ShieldCheck } from 'lucide-react';
import { cases, EVALUATION_DATE, workflows } from '../data/fixtures';
import { money } from '../logic/evaluations';
import type { DemoCase, DemoState, Evaluation, EvidenceRecord } from '../types';
import type { Action } from '../logic/playbackReducer';

const names: Record<string, string> = { PAYMENT: 'Payment record', INVOICE: 'Invoice', REMITTANCE: 'Remittance advice', APPLICATION: 'Application', REGISTRATION: 'Business registration', OWNERSHIP: 'Ownership declaration', PO: 'Purchase order', RECEIPT: 'Receiving record' };
function missingFor(c: DemoCase): string[] {
  switch (c.workflow) {
    case 'payments': return c.remittance ? [] : ['REMITTANCE'];
    case 'merchant': return c.ownership ? [] : ['OWNERSHIP'];
    case 'purchase': return c.receipt ? [] : ['RECEIPT'];
  }
}
function PanelHeading({ number, title, meta }: { number: string; title: string; meta: string }) {
  return <div className="panel-heading"><h2><span>{number}</span>{title}</h2><span className="panel-meta">{meta}</span></div>;
}
export function HumanReviewBoundary() {
  return <div className="human-boundary"><LockKeyhole size={15} /><div><strong>Human review required</strong><p>Evidence and recommendations only.<br />No business action is executed.</p></div></div>;
}
function SourcePanel({ c, s, dispatch }: { c: DemoCase; s: DemoState; dispatch: React.Dispatch<Action> }) {
  const missing = missingFor(c);
  return <section className="panel sources-panel" aria-label="Sources">
    <PanelHeading number="01" title="Sources" meta="LOCAL FIXTURES" />
    <div className="panel-scroll sources-content">
      <label className="eyebrow" htmlFor="case-select">SELECT CASE</label>
      <select id="case-select" value={c.id} onChange={e => dispatch({ type: 'case', id: e.target.value })}>{cases.filter(item => item.workflow === s.workflowId).map(item => <option key={item.id} value={item.id}>{item.id} · {item.description}</option>)}</select>
      <div className="case-identity"><span className="small-icon"><FolderOpen size={19} /></span><div><strong>{c.entity}</strong><p>{c.id} <span>·</span> Synthetic case</p></div></div>
      <div className="section-label"><h3>Evidence</h3><span>{c.evidence.length} present{missing.length ? ` · ${missing.length} missing` : ''}</span></div>
      <div className="evidence-list">{c.evidence.map(e => <button key={e.id} className={`evidence-item ${s.selectedEvidenceId === e.id ? 'selected' : ''}`} onClick={() => dispatch({ type: 'evidence', id: e.id })} aria-pressed={s.selectedEvidenceId === e.id}><FileText size={19} /><span><strong>{e.title}</strong><small><span className="status-dot" />Present <span className="source-tag">Synthetic</span></small></span><ChevronRight size={15} /></button>)}
        {missing.map(kind => <div key={kind} className="evidence-item missing-item"><FileText size={19} /><span><strong>{names[kind]}</strong><small><CircleAlert size={11} />Missing · Not supplied</small></span></div>)}
      </div>
      <div className="source-note"><ShieldCheck size={16} /><p>Fixed fictional records.<br />Nothing connects to a live system.</p></div>
    </div>
    <div className="panel-foot"><span className="status-dot" />All records stored locally</div>
  </section>;
}
function formatField(key: string, value: string | number | null) {
  if (value === null) return 'Not supplied';
  return key.includes('(cents)') && typeof value === 'number' ? money(value) : String(value);
}
function EvidenceViewer({ evidence }: { evidence: EvidenceRecord | undefined }) {
  return <div className="document-viewer" aria-label="Selected evidence">
    <div className="viewer-toolbar"><span><FileText size={14} />Evidence preview</span><span className="synthetic-badge">Synthetic</span></div>
    {evidence ? <article className="document" key={evidence.id}><div className="document-top"><span className="document-kicker">SYNTHETIC RECORD</span><FileText size={24} strokeWidth={1.3} /></div><h3>{evidence.title}</h3><p className="document-id">{evidence.id}</p><dl className="document-fields"><div><dt>Document type</dt><dd>{evidence.kind}</dd></div>{Object.entries(evidence.fields).map(([key, value]) => <div key={key}><dt>{key.replace(' (cents)', '')}</dt><dd>{formatField(key, value)}</dd></div>)}</dl><div className="document-stamp"><ShieldCheck size={13} />Fictional evidence · For demonstration only</div></article> : <p className="empty-preview">Select an evidence record to inspect it.</p>}
  </div>;
}
function CaseViewer({ c, s }: { c: DemoCase; s: DemoState }) {
  const workflow = workflows.find(w => w.id === c.workflow)!;
  let fields: [string, string][];
  switch (c.workflow) {
    case 'payments': fields = [['Payment', money(c.payment.amount)], ['Invoice reference', c.payment.reference ?? 'Not supplied']]; break;
    case 'merchant': fields = [['Evaluation date', EVALUATION_DATE], ['Registration through', c.registration.validThrough]]; break;
    case 'purchase': fields = [['Order total', money(c.po.quantity * c.po.unitPrice)], ['Invoice total', money(c.invoice.quantity * c.invoice.unitPrice)]]; break;
  }
  return <section className="panel case-panel" aria-label="Case">
    <PanelHeading number="02" title="Case" meta={c.id} />
    <div className="panel-scroll case-content">
      <div className="case-title"><span className="eyebrow">{workflow.short.toUpperCase()}</span><h2>{workflow.subtitle}</h2><p>Review the record. Follow the evidence.</p></div>
      <dl className="case-facts">{fields.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      <EvidenceViewer evidence={c.evidence.find(e => e.id === s.selectedEvidenceId)} />
    </div>
    <div className="panel-foot"><FileText size={13} />Select a source to inspect its contents</div>
  </section>;
}
function FindingsPanel({ c, s, result, dispatch }: { c: DemoCase; s: DemoState; result: Evaluation; dispatch: React.Dispatch<Action> }) {
  const visible = result.checks.filter(check => check.revealAt <= s.stage);
  const issues = visible.filter(check => check.status !== 'pass').length;
  return <section className="panel findings-panel" aria-label="Checks">
    <PanelHeading number="03" title="Checks" meta="DETERMINISTIC" />
    <div className="panel-scroll findings-content">
      <div className="checks-header"><div className="small-icon"><GitCompareArrows size={19} /></div><div><h3>Evidence checks</h3><p>{visible.length} of {result.checks.length} revealed{visible.length ? ` · ${issues} to review` : ''}</p></div></div>
      <div className="check-list">{result.checks.map((check, i) => {
        const revealed = check.revealAt <= s.stage;
        const Icon = !revealed ? Circle : check.status === 'pass' ? Check : CircleAlert;
        return <article key={check.id} className={`check ${revealed ? check.status : 'pending'}`}><div className="check-line"><span className="check-icon"><Icon size={14} /></span><h4>{revealed ? check.label : ['Check fields & references', 'Compare supplied records', 'Identify evidence gaps'][i]}</h4>{!revealed && <span className="pending-step">0{check.revealAt + 1}</span>}</div>{revealed && <div className="check-detail"><p>{check.detail}</p><div className="finding-links">{check.evidenceIds.map(id => <button key={id} onClick={() => dispatch({ type: 'evidence', id })}>{c.evidence.find(e => e.id === id)?.title}<ChevronRight size={11} /></button>)}</div>{check.missingEvidenceLabels?.map(label => <span className="absent-label" key={label}>Absent evidence: {label}</span>)}</div>}</article>;
      })}</div>
      {s.stage < 4 ? <div className="review-placeholder"><span className="eyebrow">REVIEW PACKET</span><p>Step through the checks to prepare<br />an evidence-linked recommendation.</p></div> : <div className="review-packet"><span className="eyebrow">REVIEW PACKET {s.stage === 5 ? '· COMPLETE' : '· PREPARED'}</span><h3>{result.summary}</h3><p>{result.recommendation}</p>{result.draft && <div className="draft"><strong>Draft only — reviewer required</strong><p>{result.draft}</p></div>}{s.stage === 5 && <div className="ready-label"><Check size={14} />Ready to discuss</div>}</div>}
    </div>
    <HumanReviewBoundary />
  </section>;
}
export function DemoFrame({ c, state, result, dispatch }: { c: DemoCase; state: DemoState; result: Evaluation; dispatch: React.Dispatch<Action> }) {
  return <main><div id="demo-frame" className="demo-frame" role="tabpanel" aria-labelledby={`tab-${state.workflowId}`}><SourcePanel c={c} s={state} dispatch={dispatch} /><CaseViewer c={c} s={state} /><FindingsPanel c={c} s={state} result={result} dispatch={dispatch} /></div></main>;
}
