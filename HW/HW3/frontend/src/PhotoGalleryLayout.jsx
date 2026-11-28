// @ts-check
import { photos } from './photos';

const collections = {
  photos: { title: 'Photos', description: 'Landscape photographs from the field archive.' },
  evidence: { title: 'Evidence', description: 'Illustrative field records for classroom use.' },
};

/** @param {{ photo: import('./photos').Photo }} props */
function PhotoCard({ photo }) {
  const { src, width, height } = photo.thumbnail;

  return (
    <figure className="photo-card" id={photo.id}>
      <img src={src} alt={photo.alt} width={width} height={height} decoding="async" />
      <figcaption>
        <h2>{photo.title}</h2>
        {photo.caption && <p>{photo.caption}</p>}
      </figcaption>
    </figure>
  );
}

/** @param {{ collection: import('./photos').Collection }} props */
export default function PhotoGalleryLayout({ collection }) {
  const { title, description } = collections[collection];
  const items = photos.filter((photo) => photo.collection === collection);

  return (
    <section aria-labelledby="collection-title">
      <header className="collection-heading">
        <h1 id="collection-title">{title}</h1>
        <p>{description}</p>
      </header>
      <ul className="photo-grid" role="list">
        {items.map((photo) => <li key={photo.id}><PhotoCard photo={photo} /></li>)}
      </ul>
    </section>
  );
}
