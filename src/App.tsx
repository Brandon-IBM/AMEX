import { CommandBar } from './components/CommandBar';
import { DemoFrame } from './components/DemoFrame';
import { Dialogs } from './components/Dialogs';
import { cases, stages } from './data/fixtures';
import { evaluate } from './logic/evaluations';
import { usePlayback } from './hooks/usePlayback';
export default function App() {
  const { state, dispatch } = usePlayback();
  const current = cases.find(c => c.id === state.caseId)!;
  const result = evaluate(current);
  return <div className="app-shell">
    <CommandBar state={state} dispatch={dispatch} />
    <DemoFrame c={current} state={state} result={result} dispatch={dispatch} />
    <footer className="app-footer"><span>ILLUSTRATIVE WORKFLOWS <span className="footer-slash">/</span> LOCAL DEMONSTRATION</span><span>No live systems. No automated decisions.</span></footer>
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">Step {state.stage + 1} of 6: {stages[state.stage]}.{state.stage === 5 ? ` ${result.summary}. Ready to discuss.` : ''}</div>
    <Dialogs active={state.activeDialog} close={() => dispatch({ type: 'dialog', dialog: null })} />
  </div>;
}
