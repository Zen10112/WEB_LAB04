export const dossiers = new Map([
  ['himass', {
    displayName: 'Himass',
    reference: 'HW4-HIMASS',
    topic: 'Review workflow',
    summary: 'Classroom exercise in documenting a review timeline.',
    comparisons: [{ policyReference: 'Sample rule A', recommendedPenaltyDays: 3, imposedPenaltyDays: 5 }],
  }],
  ['tanvuu', {
    displayName: 'TanVuu',
    reference: 'HW4-TANVUU',
    topic: 'Evidence intake',
    summary: 'Classroom exercise in organizing materials for review.',
    comparisons: [{ policyReference: 'Sample rule B', recommendedPenaltyDays: 7, imposedPenaltyDays: 7 }],
  }],
]);

/** @param {{ comparisons: ReadonlyArray<{ policyReference: string, recommendedPenaltyDays: number, imposedPenaltyDays: number }> }} dossierData */
export function computeMatrix(dossierData) {
  return dossierData.comparisons.map((row) => ({
    ...row,
    differenceDays: row.imposedPenaltyDays - row.recommendedPenaltyDays,
  }));
}
