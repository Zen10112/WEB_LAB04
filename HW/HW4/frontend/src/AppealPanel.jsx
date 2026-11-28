import AppealSlaStatus from './AppealSlaStatus.jsx';
import AppealForm from './form/AppealForm.jsx';
import { FormProvider } from './form/FormContext';
import { useAppealSubmission } from './form/useAppealSubmission';
import { useAppealClock } from './useAppealClock';
import useAppealSlaTimer from './useAppealSlaTimer.js';

/** @param {{ playerID: string }} props */
export default function AppealPanel({ playerID }) {
  const { sample, pending, error, reload } = useAppealClock(playerID);
  const sla = useAppealSlaTimer(sample?.deadlineAt, sample);
  const submission = useAppealSubmission(playerID, reload);

  return (
    <section aria-labelledby="appeal-window">
      <h2 id="appeal-window">Appeal window</h2>
      {sample && <AppealSlaStatus deadlineAt={sample.deadlineAt} remainingMs={sla.remainingMs} expired={sla.expired || submission.closed} />}
      {pending && <p role="status">Syncing appeal deadline…</p>}
      {error && <><p role="alert">{error}</p><button type="button" onClick={reload}>Retry deadline check</button></>}
      <FormProvider>
        <AppealForm sla={sla} submission={submission} clockUnavailable={pending || !sample} />
      </FormProvider>
    </section>
  );
}
