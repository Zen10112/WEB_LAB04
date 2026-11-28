/** @typedef {'LIKE' | 'PASS' | 'SKIP'} SwipeKind */
/** @typedef {{ profileId: string, kind: SwipeKind }} SwipeRecord */

export const profiles = [
  { id: 'minh-anh', name: 'Minh Anh', age: 24, bio: 'Thích cà phê sáng và những chuyến đi ngắn.' },
  { id: 'thao-vy', name: 'Thảo Vy', age: 25, bio: 'Hay ghé tiệm sách và thử công thức mới vào cuối tuần.' },
  { id: 'bao-tran', name: 'Bảo Trân', age: 26, bio: 'Thích chụp ảnh đường phố và nghe nhạc sống.' },
];

/** @param {SwipeRecord[]} history @param {{ expected: SwipeRecord[], kind: SwipeKind | 'UNDO' }} action */
export function updateHistory(history, { expected, kind }) {
  // A second intent against the same rendered card must not affect the next card.
  if (history !== expected) return history;
  if (kind === 'UNDO') return history.length ? history.slice(0, -1) : history;
  const current = profiles[history.length];
  return current ? [...history, { profileId: current.id, kind }] : history;
}

/** @param {SwipeRecord[]} history */
export function getDeck(history) {
  return {
    queue: profiles.slice(history.length),
    score: history.reduce((total, { kind }) => total + (kind === 'LIKE' ? 10 : -5), 0),
  };
}
