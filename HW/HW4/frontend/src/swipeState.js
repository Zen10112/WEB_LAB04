/** @param {import('./useSwipeDeck').Profile[]} profiles
 * @param {ReadonlyArray<{ profileId: string, kind: import('./useSwipeDeck').SwipeKind }>} history */
export function getDeck(profiles, history) {
  const reviewed = new Set(history.map(({ profileId }) => profileId));
  return {
    queue: profiles.filter(({ id }) => !reviewed.has(id)),
    score: history.reduce((total, { kind }) => total + (kind === 'LIKE' ? 10 : -5), 0),
  };
}
