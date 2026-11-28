// @ts-check
import { useEffect, useRef } from 'react';

/** @typedef {{ photoId: string, element: HTMLAnchorElement }} PhotoTrigger */

/**
 * @param {{ photo?: import('./photos').Photo, fromGallery: boolean, onRequestClose: () => void,
 * triggerRef: import('react').RefObject<PhotoTrigger | null>, headingRef: import('react').RefObject<HTMLHeadingElement | null> }} props
 */
export default function PhotoDialog({ photo, fromGallery, onRequestClose, triggerRef, headingRef }) {
  const dialogRef = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const closeButtonRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const returnFocus = useRef(/** @type {HTMLAnchorElement | null | undefined} */ (undefined));
  const photoId = photo?.id;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (photoId) {
      if (!dialog.open) {
        const trigger = triggerRef.current;
        returnFocus.current = fromGallery && trigger?.photoId === photoId ? trigger.element : null;
        dialog.showModal();
        closeButtonRef.current?.focus();
      }
      return;
    }

    if (dialog.open) dialog.close();
    const opener = returnFocus.current;
    if (opener !== undefined) {
      const focusAtClose = document.activeElement;
      // Let the browser finish history traversal and any fragment-driven focus first.
      const frame = window.requestAnimationFrame(() => {
        returnFocus.current = undefined;
        const activeElement = document.activeElement;
        const main = headingRef.current?.closest('main');
        // Keep focus if the user has already moved to another control.
        if (activeElement !== focusAtClose && activeElement !== document.body && activeElement !== main) return;
        (opener?.isConnected ? opener : headingRef.current)?.focus();
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [photoId, fromGallery, triggerRef, headingRef]);

  /** @param {import('react').SyntheticEvent<HTMLDialogElement>} event */
  function handleClose(event) {
    // A URL-driven close already removed the selection. A reopened dialog may have an older close event queued.
    if (photoId && !event.currentTarget.open) onRequestClose();
  }

  const image = photo?.fullImage ?? photo?.thumbnail;

  return (
    <dialog
      className="photo-dialog"
      ref={dialogRef}
      aria-labelledby={photo ? 'selected-photo-title' : undefined}
      aria-describedby={photo?.caption ? 'selected-photo-caption' : undefined}
      onClose={handleClose}
    >
      {photo && image && (
        <div className="photo-dialog-content">
          <img
            src={image.src}
            srcSet={photo.fullImage ? `${photo.thumbnail.srcSet}, ${image.src} ${image.width}w` : photo.thumbnail.srcSet}
            sizes="(max-width: 35rem) calc(100vw - 2rem), (max-width: 60rem) calc(60vw - 1.2rem), 34.8rem"
            alt={photo.alt}
            width={image.width}
            height={image.height}
            fetchPriority="high"
          />
          <div className="photo-dialog-details">
            <h2 id="selected-photo-title">{photo.title}</h2>
            {photo.caption && <p id="selected-photo-caption">{photo.caption}</p>}
            <form method="dialog">
              <button ref={closeButtonRef} className="collection-link" type="submit">Close photo</button>
            </form>
          </div>
        </div>
      )}
    </dialog>
  );
}
