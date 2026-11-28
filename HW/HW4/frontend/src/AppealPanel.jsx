import { useRef } from 'react';
import AppealSlaStatus from './AppealSlaStatus.jsx';
import AppealForm from './form/AppealForm.jsx';
import { FormProvider } from './form/FormContext';
import { useAppealSubmission } from './form/useAppealSubmission';
import useAppealSlaTimer from './useAppealSlaTimer.js';

/** @param {{ playerID: string, clock: ReturnType<typeof import('./useAppealClock').useAppealClock> }} props */
export default function AppealPanel({ playerID, clock }) {
  const heading = useRef(/** @type {HTMLHeadingElement | null} */ (null));
  const { sample, pending, error, reload } = clock;
  const sla = useAppealSlaTimer(sample?.deadlineAt, sample);
  const submission = useAppealSubmission(playerID, reload);

  return (
    <section aria-labelledby="appeal-window">
      <h2 id="appeal-window" ref={heading} tabIndex={-1}>Appeal window</h2>
      {sample && <AppealSlaStatus deadlineAt={sample.deadlineAt} remainingMs={sla.remainingMs} expired={sla.expired || submission.closed} />}
      {pending && <p role="status">Syncing appeal deadline…</p>}
      {error && (
        <>
          <p role="alert">{error}</p>
          <button type="button" onClick={() => {
            heading.current?.focus();
            reload();
          }}>Retry deadline check</button>
        </>
      )}
      <FormProvider>
        <AppealForm sla={sla} submission={submission} clockUnavailable={pending || !sample || Boolean(error)} />
      </FormProvider>
    </section>
  );
}
