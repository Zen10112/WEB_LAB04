// @ts-check
import { useRef } from 'react';
import { createPath, Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { categoryLabels, photos } from './photos';
import PhotoDialog from './PhotoDialog.jsx';

const collections = {
  photos: { title: 'Photos', description: 'Landscape photographs from the field archive.' },
  evidence: { title: 'Evidence', description: 'Illustrative field records for classroom use.' },
};

const thumbnailSizes = '(max-width: 35rem) calc(100vw - 2rem), (max-width: 53rem) calc(50vw - 1.5rem), (max-width: 75rem) calc(33.33vw - 1.33rem), 24rem';

/** @param {{ photo: import('./photos').Photo, to: import('react-router').To, state: object, replace: boolean,
 * isFirst: boolean,
 * onActivate: (photoId: string, element: HTMLAnchorElement) => void }} props */
function PhotoCard({ photo, to, state, replace, isFirst, onActivate }) {
  const { src, srcSet, width, height } = photo.thumbnail;

  /** @param {import('react').MouseEvent<HTMLAnchorElement>} event */
  function rememberTrigger(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    onActivate(photo.id, event.currentTarget);
  }

  return (
    <figure className="photo-card" id={photo.id}>
      <img
        src={src}
        srcSet={srcSet}
        sizes={thumbnailSizes}
        alt={photo.alt}
        width={width}
        height={height}
        loading={isFirst ? 'eager' : 'lazy'}
        fetchPriority={isFirst ? 'high' : undefined}
        decoding="async"
      />
      <figcaption>
        <h2><Link to={to} state={state} replace={replace} onClick={rememberTrigger} aria-haspopup="dialog">{photo.title}</Link></h2>
        {photo.caption && <p>{photo.caption}</p>}
      </figcaption>
    </figure>
  );
}

/** @param {{ collection: import('./photos').Collection }} props */
export default function PhotoGalleryLayout({ collection }) {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const headingRef = useRef(/** @type {HTMLHeadingElement | null} */ (null));
  const triggerRef = useRef(/** @type {import('./PhotoDialog.jsx').PhotoTrigger | null} */ (null));
  const { title, description } = collections[collection];
  const collectionPhotos = photos.filter((photo) => photo.collection === collection);
  const categories = [...new Set(collectionPhotos.map((photo) => photo.category))];
  const requestedCategory = searchParams.get('category');
  const category = searchParams.getAll('category').length === 1
    ? categories.find((value) => value === requestedCategory) : undefined;
  const selectedPhotoId = searchParams.get('photoId');
  const items = category ? collectionPhotos.filter((photo) => photo.category === category) : collectionPhotos;
  const selectedPhoto = searchParams.getAll('photoId').length === 1
    ? items.find((photo) => photo.id === selectedPhotoId) : undefined;
  const cleanParams = new URLSearchParams(searchParams);
  if (!category) cleanParams.delete('category');
  if (!selectedPhoto) cleanParams.delete('photoId');

  /** @param {URLSearchParams} params */
  function toLocation(params) {
    return { pathname: location.pathname, search: params.toString(), hash: location.hash };
  }

  /** @param {import('./photos').Category | undefined} nextCategory */
  function categoryLocation(nextCategory) {
    const params = new URLSearchParams(cleanParams);
    if (nextCategory) params.set('category', nextCategory);
    else params.delete('category');
    if (nextCategory && selectedPhoto?.category !== nextCategory) params.delete('photoId');
    return toLocation(params);
  }

  const closedParams = new URLSearchParams(cleanParams);
  closedParams.delete('photoId');
  const closedLocation = toLocation(closedParams);
  const openedFrom = location.state?.galleryPhotoOrigin;
  const fromGallery = openedFrom === createPath(closedLocation);

  function closePhoto() {
    if (fromGallery) void navigate(-1);
    else void navigate(closedLocation, { replace: true });
  }

  return (
    <section aria-labelledby="collection-title">
      {cleanParams.toString() !== searchParams.toString() && <Navigate to={toLocation(cleanParams)} replace />}
      <header className="collection-heading">
        <h1 id="collection-title" ref={headingRef} tabIndex={-1}>{title}</h1>
        <p>{description}</p>
      </header>
      <nav className="category-nav collection-nav" aria-label="Photo categories">
        <Link to={categoryLocation(undefined)} aria-current={category ? undefined : 'true'}>All</Link>
        {categories.map((value) => (
          <Link key={value} to={categoryLocation(value)} aria-current={category === value ? 'true' : undefined}>
            {categoryLabels[value]}
          </Link>
        ))}
      </nav>
      <ul className="photo-grid" role="list">
        {items.map((photo, index) => {
          const params = new URLSearchParams(cleanParams);
          params.set('photoId', photo.id);
          return (
            <li key={photo.id}>
              <PhotoCard
                photo={photo}
                to={toLocation(params)}
                replace={Boolean(selectedPhoto)}
                isFirst={index === 0}
                state={{ galleryPhotoOrigin: selectedPhoto ? openedFrom : createPath(closedLocation) }}
                onActivate={(photoId, element) => { triggerRef.current = { photoId, element }; }}
              />
            </li>
          );
        })}
      </ul>
      <PhotoDialog photo={selectedPhoto} fromGallery={fromGallery} onRequestClose={closePhoto} triggerRef={triggerRef} headingRef={headingRef} />
    </section>
  );
}
