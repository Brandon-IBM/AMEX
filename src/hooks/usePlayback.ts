import { useEffect, useReducer } from 'react';
import { initialState, playbackReducer } from '../logic/playbackReducer';
export function usePlayback() {
  const [state, dispatch] = useReducer(playbackReducer, initialState);
  useEffect(() => {
    if (!state.playing || state.activeDialog) return;
    const timer = window.setTimeout(() => dispatch({ type: 'tick' }), 1800);
    return () => window.clearTimeout(timer);
  }, [state.playing, state.stage, state.caseId, state.workflowId, state.activeDialog]);
  useEffect(() => {
    const pause = () => { if (document.hidden) dispatch({ type: 'pause' }); };
    document.addEventListener('visibilitychange', pause);
    return () => document.removeEventListener('visibilitychange', pause);
  }, []);
  return { state, dispatch };
}
