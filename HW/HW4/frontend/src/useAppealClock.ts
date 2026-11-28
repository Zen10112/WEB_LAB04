import { useEffect, useReducer, useState } from 'react';
import { requestApi } from './api';

type Response = { dossier: { deadlineAt: string }; serverNow: string };
type Sample = { deadlineAt: string; serverNow: string; clientReceivedAtMs: number };
type State = { sample?: Sample; pending: boolean; error?: string };

export function useAppealClock(playerID: string) {
  const [state, setState] = useState<State>({ pending: true });
  const [attempt, reload] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    let active: AbortController | undefined;

    async function sync() {
      if (active) return;
      const controller = new AbortController();
      active = controller;
      const { signal } = controller;
      setState((previous) => ({ sample: previous.sample, pending: true }));

      try {
        const { dossier, serverNow } = await requestApi<Response>(`/api/dossiers/${encodeURIComponent(playerID)}`, signal);
        if (signal.aborted) return;
        const deadlineAt = dossier?.deadlineAt;
        if (!Number.isFinite(Date.parse(deadlineAt)) || !Number.isFinite(Date.parse(serverNow))) {
          throw new Error('Invalid SLA clock response.');
        }
        setState({ sample: { deadlineAt, serverNow, clientReceivedAtMs: Date.now() }, pending: false });
      } catch {
        if (!signal.aborted) setState({ pending: false, error: 'The appeal deadline could not be verified. Retry to sync the clock.' });
      } finally {
        if (active === controller) active = undefined;
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'visible') void sync();
    }

    void sync();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active?.abort();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [playerID, attempt]);

  return { ...state, reload };
}
