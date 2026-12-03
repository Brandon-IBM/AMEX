import { cases, defaults } from '../data/fixtures';
import type { DemoState, StageIndex, WorkflowId } from '../types';
export type Action = { type: 'play' | 'pause' | 'next' | 'previous' | 'reset' | 'tick' } | { type: 'workflow'; id: WorkflowId } | { type: 'case'; id: string } | { type: 'evidence'; id: string } | { type: 'dialog'; dialog: DemoState['activeDialog'] };
export const initialState: DemoState = { workflowId: 'payments', caseId: 'PAY-101', stage: 0, playing: false, selectedEvidenceId: cases[0].evidence[0].id, activeDialog: null };
export function playbackReducer(s: DemoState, a: Action): DemoState {
  switch (a.type) {
    case 'play': return s.activeDialog ? s : { ...s, playing: true, stage: s.stage === 5 ? 0 : s.stage };
    case 'pause': return { ...s, playing: false };
    case 'next': return { ...s, playing: false, stage: Math.min(5, s.stage + 1) as StageIndex };
    case 'previous': return { ...s, playing: false, stage: Math.max(0, s.stage - 1) as StageIndex };
    case 'reset': return { ...s, stage: 0, playing: false };
    case 'tick': return s.playing && !s.activeDialog ? { ...s, stage: Math.min(5, s.stage + 1) as StageIndex, playing: s.stage < 4 } : s;
    case 'workflow': {
      const c = cases.find(c => c.id === defaults[a.id])!;
      return { ...s, workflowId: a.id, caseId: c.id, stage: 0, playing: false, selectedEvidenceId: c.evidence[0].id };
    }
    case 'case': {
      const c = cases.find(c => c.id === a.id && c.workflow === s.workflowId);
      return c ? { ...s, caseId: c.id, stage: 0, playing: false, selectedEvidenceId: c.evidence[0].id } : s;
    }
    case 'evidence': return cases.find(c => c.id === s.caseId)?.evidence.some(e => e.id === a.id) ? { ...s, selectedEvidenceId: a.id } : s;
    case 'dialog': return { ...s, activeDialog: a.dialog, playing: false };
  }
}
