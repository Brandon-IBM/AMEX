import { describe, expect, it } from 'vitest';
import { initialState, playbackReducer as reduce } from '../src/logic/playbackReducer';
import { evaluate } from '../src/logic/evaluations';
import { payments } from '../src/data/fixtures';
describe('shared playback state', () => {
  it('starts paused, steps within bounds, and manual navigation pauses', () => {
    expect(initialState).toMatchObject({ workflowId: 'payments', caseId: 'PAY-101', stage: 0, playing: false });
    expect(reduce(initialState, { type: 'previous' }).stage).toBe(0);
    const s = reduce(reduce(initialState, { type: 'play' }), { type: 'next' });
    expect(s).toMatchObject({ stage: 1, playing: false });
    expect(reduce({ ...s, stage: 5 }, { type: 'next' }).stage).toBe(5);
  });
  it('finishes at stage five and play at end restarts', () => {
    let s = reduce(initialState, { type: 'play' });
    for (let i = 0; i < 8; i++) s = reduce(s, { type: 'tick' });
    expect(s).toMatchObject({ stage: 5, playing: false });
    expect(reduce(s, { type: 'play' })).toMatchObject({ stage: 0, playing: true });
  });
  it('workflow and case changes pause, reset, and select valid evidence', () => {
    const s = { ...initialState, stage: 4 as const, playing: true };
    expect(reduce(s, { type: 'workflow', id: 'merchant' })).toMatchObject({ caseId: 'MRC-201', stage: 0, playing: false, selectedEvidenceId: 'EV-MRC-201-APPLICATION' });
    expect(reduce(s, { type: 'case', id: 'PAY-102' })).toMatchObject({ caseId: 'PAY-102', stage: 0, playing: false });
    expect(reduce(s, { type: 'case', id: 'PUR-301' })).toEqual(s);
  });
  it('selection retains playback and stage; reset retains the current case', () => {
    const s = { ...initialState, caseId: 'PAY-102', stage: 3 as const, playing: true };
    expect(reduce(s, { type: 'evidence', id: 'EV-PAY-102-INVOICE' })).toMatchObject({ stage: 3, playing: true });
    expect(reduce(s, { type: 'reset' })).toMatchObject({ caseId: 'PAY-102', stage: 0, playing: false });
  });
  it('opening a dialog pauses and ignores timer ticks', () => {
    const s = reduce({ ...initialState, playing: true }, { type: 'dialog', dialog: 'discovery' });
    expect(s.playing).toBe(false);
    expect(reduce(s, { type: 'tick' })).toEqual(s);
    expect(reduce(s, { type: 'play' })).toEqual(s);
  });
  it('stepping back hides later findings consistently', () => {
    const s = reduce({ ...initialState, stage: 3 }, { type: 'previous' });
    const visible = evaluate(payments[0]).checks.filter(c => c.revealAt <= s.stage);
    expect(visible.map(c => c.id)).toEqual(['reference', 'amount']);
    expect(visible.some(c => c.id === 'remittance')).toBe(false);
  });
});
