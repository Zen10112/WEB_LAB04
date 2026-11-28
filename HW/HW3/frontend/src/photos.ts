export type Collection = 'photos' | 'evidence';
type ImageAsset = { src: string; width: number; height: number };

export type Photo = {
  id: string;
  collection: Collection;
  title: string;
  alt: string;
  caption?: string;
  thumbnail: ImageAsset;
};

const catalog: Omit<Photo, 'thumbnail'>[] = [
  {
    id: 'ridge-at-first-light', collection: 'photos', title: 'Ridge at first light',
    alt: 'The rising sun lights fog between forested mountain ridges.',
    caption: 'Morning fog in a mountain valley.',
  },
  {
    id: 'tidal-inlet', collection: 'photos', title: 'Tidal inlet',
    alt: 'Exposed tidal flats and calm blue water below wooded hills.',
    caption: 'The shoreline at low tide.',
  },
  {
    id: 'cedar-canopy', collection: 'photos', title: 'Cedar canopy',
    alt: 'Tall cedar trunks seen from below, with sunlight filtering through green branches.',
    caption: 'An upward view from the forest floor.',
  },
  {
    id: 'trail-marker', collection: 'evidence', title: 'Trail marker',
    alt: 'A weathered wooden post with a right-pointing arrow beside a fern-lined path.',
    caption: 'Sample record of a wayfinding marker.',
  },
  {
    id: 'stream-gauge', collection: 'evidence', title: 'Stream gauge',
    alt: 'A metal staff with black tick marks fixed beside a shallow rocky stream.',
    caption: 'Sample record of a water-level reference.',
  },
  {
    id: 'soil-layers', collection: 'evidence', title: 'Soil layers',
    alt: 'An exposed bank with dark topsoil, orange clay, and fine roots.',
    caption: 'Sample record of an exposed soil profile.',
  },
];

export const photos: Photo[] = catalog.map((photo) => ({
  ...photo,
  thumbnail: { src: `${import.meta.env.BASE_URL}media/${photo.id}.webp`, width: 1536, height: 1024 },
}));
