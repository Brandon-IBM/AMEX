import { ArrowLeft, ArrowRight, ArrowUpRight, Info, Pause, Play, RotateCcw, Layers3 } from 'lucide-react';
import { useRef } from 'react';
import { stages, workflows } from '../data/fixtures';
import type { DemoState } from '../types';
import type { Action } from '../logic/playbackReducer';

export function CommandBar({ state: s, dispatch }: { state: DemoState; dispatch: React.Dispatch<Action> }) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  return <header className="command-area">
    <div className="title-row">
      <div className="title-group"><span className="app-mark" aria-hidden="true"><Layers3 size={23} /></span><div><h1>American Express Demo</h1><p className="disclosure">Simulated demonstration <span>·</span> Synthetic data <span>·</span> Human review required</p></div></div>
      <div className="top-actions"><button className="context-button" onClick={() => dispatch({ type: 'dialog', dialog: 'context' })}><Info size={15} />Context &amp; sources</button><button className={`discovery-button ${s.stage === 5 ? 'ready' : ''}`} onClick={() => dispatch({ type: 'dialog', dialog: 'discovery' })}>Let’s discuss <ArrowUpRight size={17} /></button></div>
    </div>
    <div className="control-row">
      <nav aria-label="Workflows"><div className="workflow-tabs" role="tablist" aria-label="Workflow">
        {workflows.map((w, i) => <button key={w.id} id={`tab-${w.id}`} ref={el => { tabs.current[i] = el; }} role="tab" aria-controls="demo-frame" aria-selected={s.workflowId === w.id} tabIndex={s.workflowId === w.id ? 0 : -1} onClick={() => dispatch({ type: 'workflow', id: w.id })} onKeyDown={event => {
          let next: number;
          if (event.key === 'ArrowRight') next = (i + 1) % workflows.length;
          else if (event.key === 'ArrowLeft') next = (i + workflows.length - 1) % workflows.length;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = workflows.length - 1;
          else return;
          event.preventDefault(); dispatch({ type: 'workflow', id: workflows[next].id }); tabs.current[next]?.focus();
        }}><span className="tab-number">0{i + 1}</span>{w.label}</button>)}
      </div></nav>
      <div className="playback" aria-label="Playback controls">
        <button className="icon-button" aria-label="Previous step" title="Previous" disabled={s.stage === 0} onClick={() => dispatch({ type: 'previous' })}><ArrowLeft size={17} /></button>
        <button className="play-button" onClick={() => dispatch({ type: s.playing ? 'pause' : 'play' })}>{s.playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}{s.playing ? 'Pause' : 'Play'}</button>
        <button className="icon-button" aria-label="Next step" title="Next" disabled={s.stage === 5} onClick={() => dispatch({ type: 'next' })}><ArrowRight size={17} /></button>
        <span className="control-divider" /><button className="reset-button" onClick={() => dispatch({ type: 'reset' })}><RotateCcw size={14} />Reset</button>
      </div>
      <div className="progress-area"><div className="progress-copy"><strong>Step {s.stage + 1} of 6</strong><span>{s.stage === 5 ? 'Ready to discuss' : stages[s.stage]}</span></div><div className="progress-track" role="progressbar" aria-label="Demonstration progress" aria-valuemin={1} aria-valuemax={6} aria-valuenow={s.stage + 1}>{stages.map((stage, i) => <span key={stage} className={i <= s.stage ? 'filled' : ''} />)}</div></div>
    </div>
  </header>;
}
