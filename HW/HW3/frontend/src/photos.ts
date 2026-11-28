export type Collection = 'photos' | 'evidence';
export type Category = 'mountains' | 'coast' | 'forest' | 'wayfinding' | 'water' | 'soil';
export const categoryLabels: Record<Category, string> = {
  mountains: 'Mountains', coast: 'Coast', forest: 'Forest', wayfinding: 'Wayfinding', water: 'Water', soil: 'Soil',
};
type ImageAsset = { src: string; width: number; height: number };
type ThumbnailAsset = ImageAsset & { srcSet: string };

export type Photo = {
  id: string;
  collection: Collection;
  category: Category;
  title: string;
  alt: string;
  caption?: string;
  thumbnail: ThumbnailAsset;
  fullImage?: ImageAsset;
};

const catalog: Omit<Photo, 'thumbnail' | 'fullImage'>[] = [
  {
    id: 'ridge-at-first-light', collection: 'photos', category: 'mountains', title: 'Ridge at first light',
    alt: 'The rising sun lights fog between forested mountain ridges.',
    caption: 'Morning fog in a mountain valley.',
  },
  {
    id: 'tidal-inlet', collection: 'photos', category: 'coast', title: 'Tidal inlet',
    alt: 'Exposed tidal flats and calm blue water below wooded hills.',
    caption: 'The shoreline at low tide.',
  },
  {
    id: 'cedar-canopy', collection: 'photos', category: 'forest', title: 'Cedar canopy',
    alt: 'Tall cedar trunks seen from below, with sunlight filtering through green branches.',
    caption: 'An upward view from the forest floor.',
  },
  {
    id: 'trail-marker', collection: 'evidence', category: 'wayfinding', title: 'Trail marker',
    alt: 'A weathered wooden post with a right-pointing arrow beside a fern-lined path.',
    caption: 'Sample record of a wayfinding marker.',
  },
  {
    id: 'stream-gauge', collection: 'evidence', category: 'water', title: 'Stream gauge',
    alt: 'A metal staff with black tick marks fixed beside a shallow rocky stream.',
    caption: 'Sample record of a water-level reference.',
  },
  {
    id: 'soil-layers', collection: 'evidence', category: 'soil', title: 'Soil layers',
    alt: 'An exposed bank with dark topsoil, orange clay, and fine roots.',
    caption: 'Sample record of an exposed soil profile.',
  },
];

export const photos: Photo[] = catalog.map((photo) => {
  const imagePath = `${import.meta.env.BASE_URL}media/${photo.id}`;
  return {
    ...photo,
    thumbnail: {
      src: `${imagePath}-480.avif`,
      srcSet: `${imagePath}-480.avif 480w, ${imagePath}-960.avif 960w`,
      width: 480,
      height: 320,
    },
    fullImage: { src: `${imagePath}.avif`, width: 1296, height: 864 },
  };
});
