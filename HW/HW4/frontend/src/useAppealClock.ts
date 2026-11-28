import { useEffect, useReducer, useState } from 'react';
import { ApiError, requestApi } from './api';

export type Dossier = {
  playerID: string; displayName: string; reference: string; topic: string; summary: string; deadlineAt: string;
  comparisons: { policyReference: string; recommendedPenaltyDays: number; imposedPenaltyDays: number }[];
};
type Response = { dossier: Dossier; serverNow: string };
type Sample = Response & { deadlineAt: string; clientReceivedAtMs: number };
type State = { sample?: Sample; pending: boolean; error?: string; notFound?: boolean };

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
        if (dossier?.playerID !== playerID || !Array.isArray(dossier.comparisons)
          || !Number.isFinite(Date.parse(deadlineAt)) || !Number.isFinite(Date.parse(serverNow))) {
          throw new Error('Invalid dossier response.');
        }
        setState({ sample: { dossier, deadlineAt, serverNow, clientReceivedAtMs: Date.now() }, pending: false });
      } catch (failure) {
        if (signal.aborted) return;
        if (failure instanceof ApiError && failure.status === 404) setState({ pending: false, notFound: true });
        else setState((previous) => ({ sample: previous.sample, pending: false, error: 'The dossier or appeal deadline could not be verified. Retry to sync.' }));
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
