import { useEffect, useRef } from 'react';
import { ArrowUpRight, MessageSquareText, X } from 'lucide-react';
import type { DemoState } from '../types';
import { research } from '../data/research';

export function Dialogs({ active, close }: { active: DemoState['activeDialog']; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (active) { restore.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; dialog.showModal(); }
    return () => { dialog.close(); restore.current?.focus(); };
  }, [active]);
  return <dialog ref={ref} className="dialog" onKeyDown={event => {
    if (event.key !== 'Tab') return;
    const elements = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [tabindex="0"]'));
    const first = elements[0], last = elements[elements.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }} onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === e.currentTarget) { const box = e.currentTarget.getBoundingClientRect(); if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) close(); } }} aria-labelledby="dialog-title">
    <div className="dialog-top"><span className="small-icon"><MessageSquareText size={21} /></span><button className="icon-button" onClick={close} aria-label="Close dialog" autoFocus><X size={19} /></button></div>
    {active === 'discovery' ? <><span className="eyebrow">FROM DEMONSTRATION TO DISCOVERY</span><h2 id="dialog-title">What is worth exploring?</h2><p className="dialog-intro">Three possible workflows. No assumed gap.</p><ol className="discovery-prompts">{['Who owns this review?', 'What do current tools already resolve?', 'Where does handoff or evidence gathering stall?', 'What is one exception worth testing?'].map((prompt, i) => <li key={prompt}><span>0{i + 1}</span>{prompt}</li>)}</ol><div className="dialog-note">A useful next step starts with a real exception and its owner.</div></> : <><span className="eyebrow">DEMONSTRATION CONTEXT</span><h2 id="dialog-title">Context &amp; sources</h2><div className="context-copy"><p>This is a conversation aid, not a product offering or an approved American Express implementation. No account need, architecture, integration access, or active opportunity is confirmed.</p><p><strong>Assumed scope:</strong> Purchase-order/invoice/receipt evidence review is an author-selected placeholder. The third supplied outreach bullet was truncated at “Pur”; its intended meaning is unknown. Merchant packet details are also illustrative.</p><p><strong>Existing coverage is unknown.</strong> Reconciliation, onboarding, compliance, procurement, AP, and expense tools may already resolve these examples.</p><p><strong>Research status:</strong> Official website colors were inspected. One supplied newsroom page was retrieved and its title confirmed; substantive account and AI claims remain unverified. Full bibliography and limitations are in the project documentation.</p><div className="research-links">{research.filter(r => r.verification === 'verified').map(r => <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer">{r.title}<ArrowUpRight size={14} /></a>)}</div><p className="context-footnote">Local rules are illustrative, not American Express policies. Evaluation date: 2026-02-10. No public research is used as case evidence.</p></div></>}
  </dialog>;
}
