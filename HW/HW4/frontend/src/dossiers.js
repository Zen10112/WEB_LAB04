export const playerNames = new Map([['himass', 'Himass'], ['tanvuu', 'TanVuu']]);

/** @param {{ comparisons: ReadonlyArray<{ policyReference: string, recommendedPenaltyDays: number, imposedPenaltyDays: number }> }} dossierData */
export function computeMatrix(dossierData) {
  return dossierData.comparisons.map((row) => ({
    ...row,
    differenceDays: row.imposedPenaltyDays - row.recommendedPenaltyDays,
  }));
}
