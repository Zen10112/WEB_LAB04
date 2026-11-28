import { useRef } from 'react';
import { getDeck } from './swipeState.js';
import { useSwipeDeck } from './useSwipeDeck';
import './swipe-deck.css';

/** @typedef {import('./useSwipeDeck').SwipeKind | 'UNDO'} Intent */
/** @typedef {import('./useSwipeDeck').Profile} Profile */

/** @type {{ key: string, kind: Intent, label: string }[]} */
const controls = [
  { key: 'ArrowLeft', kind: 'PASS', label: 'Dislike' },
  { key: 'ArrowRight', kind: 'LIKE', label: 'Like' },
  { key: 'ArrowUp', kind: 'SKIP', label: 'Swipe Up' },
  { key: 'Backspace', kind: 'UNDO', label: 'Undo' },
];

/** @param {{ profile: Profile, onAction: (kind: Intent) => void }} props */
function ProfileCard({ profile, onAction }) {
  const gesture = useRef(/** @type {{ pointerId: number, x: number } | null} */ (null));

  /** @param {import('react').PointerEvent<HTMLElement>} event */
  function start(event) {
    if (gesture.current || !event.isPrimary || event.button !== 0) return;
    gesture.current = { pointerId: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  /** @param {import('react').PointerEvent<HTMLElement>} event */
  function finish(event) {
    const origin = gesture.current;
    if (!origin || origin.pointerId !== event.pointerId) return;
    gesture.current = null;
    const distance = event.clientX - origin.x;
    if (distance > 50) onAction('LIKE');
    if (distance < -50) onAction('PASS');
  }

  /** @param {import('react').PointerEvent<HTMLElement>} event */
  function cancel(event) {
    if (gesture.current?.pointerId === event.pointerId) gesture.current = null;
  }

  return (
    <article className="swipe-card" onPointerDown={start} onPointerUp={finish}
      onPointerCancel={cancel} onLostPointerCapture={cancel}>
      <img src={profile.imageUrl}
        alt={`Chân dung minh họa của ${profile.name}`} draggable={false} />
      <div>
        <h3>{profile.name}, {profile.age} tuổi</h3>
        <p>{profile.bio}</p>
      </div>
    </article>
  );
}

export default function SwipeDeck() {
  const stage = useRef(/** @type {HTMLElement | null} */ (null));
  const { data, pending, error, retry, swipe, undo } = useSwipeDeck();
  const { queue, score } = getDeck(data?.profiles ?? [], data?.snapshot.history ?? []);
  const [current, ...upcoming] = queue;

  /** @param {Intent} kind */
  function available(kind) {
    return kind === 'UNDO' ? Boolean(undo) : Boolean(current && swipe);
  }

  /** @param {Intent} kind */
  function act(kind) {
    if (kind === 'UNDO') undo?.();
    else if (current) swipe?.(current.id, kind);
  }

  /** @param {import('react').KeyboardEvent<HTMLElement>} event */
  function handleKeyDown(event) {
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]')) return;
    const control = controls.find(({ key }) => key === event.key);
    if (!control || !available(control.kind)) return;
    event.preventDefault();
    if (!event.repeat) act(control.kind);
  }

  return (
    <section className="hw4-swipe" lang="vi" aria-labelledby="swipe-title">
      <h1 id="swipe-title">Hẹn hò nhưng không yêu</h1>
      <div className="swipe-layout">
        <section ref={stage} className="swipe-panel" tabIndex={0} onKeyDown={handleKeyDown}
          aria-labelledby="swipe-current" aria-describedby="swipe-shortcuts">
          <h2 id="swipe-current">Hồ sơ hiện tại</h2>
          {current ? <ProfileCard key={current.id} profile={current} onAction={act} /> : data && <p>Bạn đã xem hết hồ sơ.</p>}
          {pending && <p role="status">{data ? 'Đang đồng bộ bộ thẻ…' : 'Đang tải hồ sơ…'}</p>}
          {error && <p role="alert">{error}</p>}
          {retry && <button className="deck-retry" type="button" onClick={() => {
            stage.current?.focus();
            retry();
          }}>Thử lại</button>}
          <div className="swipe-controls" role="group" aria-label="Thao tác với thẻ">
            {controls.map(({ key, kind, label }) => (
              <button type="button" key={kind} lang="en" aria-disabled={!available(kind)}
                aria-keyshortcuts={key} onClick={() => act(kind)}>{label}</button>
            ))}
          </div>
          <p id="swipe-shortcuts">Dùng phím ←, →, ↑ để vuốt thẻ và Backspace để hoàn tác.</p>
        </section>
        <section className="swipe-panel" aria-labelledby="swipe-summary">
          <h2 id="swipe-summary">Tổng quan</h2>
          <dl className="swipe-stats" aria-live="polite" aria-atomic="true">
            <div><dt>Điểm số</dt><dd>{score}</dd></div>
            <div><dt>Thẻ còn lại</dt><dd>{queue.length}</dd></div>
          </dl>
          <h3>Hồ sơ tiếp theo</h3>
          {upcoming.length ? <ol>{upcoming.map((profile) => <li key={profile.id}>{profile.name}</li>)}</ol>
            : <p>Không có hồ sơ tiếp theo.</p>}
        </section>
      </div>
    </section>
  );
}
