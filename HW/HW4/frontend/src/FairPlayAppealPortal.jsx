import { useMemo } from 'react';
import { useParams } from 'react-router';
import AppealPanel from './AppealPanel.jsx';
import { computeMatrix, dossiers } from './dossiers.js';
import './fair-play.css';

/** @param {{ dossierData: NonNullable<ReturnType<typeof dossiers.get>> }} props */
function DossierView({ dossierData }) {
  const matrix = useMemo(() => computeMatrix(dossierData), [dossierData]);

  return (
    <article className="fair-play" aria-labelledby="dossier-title">
      <header>
        <p>FairPlay Appeal Portal</p>
        <h1 id="dossier-title">{dossierData.displayName} dossier</h1>
        <p>Fictional classroom example. The records and penalty values are invented for this exercise.</p>
      </header>
      <dl>
        <dt>Reference</dt><dd>{dossierData.reference}</dd>
        <dt>Topic</dt><dd>{dossierData.topic}</dd>
        <dt>Summary</dt><dd>{dossierData.summary}</dd>
      </dl>
      <div className="matrix-scroll" role="region" aria-label="Penalty comparison" tabIndex={0}>
        <table aria-describedby="matrix-explanation">
          <caption>Disproportionality Derived Matrix</caption>
          <thead>
            <tr>
              <th scope="col">Policy reference</th>
              <th scope="col">Recommended days</th>
              <th scope="col">Imposed days</th>
              <th scope="col">Difference (days)</th>
            </tr>
          </thead>
          <tbody>
            {matrix.map(({ policyReference, recommendedPenaltyDays, imposedPenaltyDays, differenceDays }, index) => (
              <tr key={index}>
                <th scope="row">{policyReference}</th>
                <td>{recommendedPenaltyDays}</td>
                <td>{imposedPenaltyDays}</td>
                <td>{differenceDays > 0 ? `+${differenceDays}` : differenceDays}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p id="matrix-explanation">For this example, difference equals imposed days minus recommended days.</p>
    </article>
  );
}

/** @param {{ notFound: import('react').ReactNode }} props */
export default function FairPlayAppealPortal({ notFound }) {
  const { playerID } = useParams();
  const dossierData = playerID ? dossiers.get(playerID) : undefined;
  if (!playerID || !dossierData) return notFound;
  return (
    <>
      <DossierView dossierData={dossierData} />
      <AppealPanel key={playerID} playerID={playerID} />
    </>
  );
}
