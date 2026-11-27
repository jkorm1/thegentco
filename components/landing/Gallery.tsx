import { PHOTOS, Photo, type PhotoData } from "./images";

/**
 * Edge-to-edge tie mosaic: one large feature, one wide banner, small squares.
 * Captions sit on the photo with a white pill button. No hover scaling.
 */
type Tile = {
  id: string;
  title: string;
  caption?: string;
  cta?: string;
  href: string;
  photo: PhotoData;
  position?: string;
  className: string;
};

const TILES: Tile[] = [
  {
    id: "feature",
    title: "The Gent Co.",
    caption: "Silk ties made for the moments worth dressing up for.",
    cta: "Shop ties",
    href: "#",
    photo: PHOTOS.brownSuit,
    position: "50% 30%",
    className: "col-span-2 row-span-1 lg:row-span-2",
  },
  {
    id: "silk",
    title: "Silk detail",
    href: "#",
    photo: PHOTOS.silkDisplay,
    className: "col-span-1",
  },
  {
    id: "boardroom",
    title: "Boardroom",
    href: "#",
    photo: PHOTOS.loosen,
    className: "col-span-1",
  },
  {
    id: "blacktie",
    title: "Black tie",
    href: "#",
    photo: PHOTOS.blackWhite,
    className: "col-span-1",
  },
  {
    id: "wedding",
    title: "Weddings",
    href: "#",
    photo: PHOTOS.blueBow,
    className: "col-span-1",
  },
  {
    id: "banner",
    title: "New arrivals",
    caption: "Fresh weaves and bold colours, just landed.",
    cta: "Shop new",
    href: "#",
    photo: PHOTOS.redSuit,
    position: "50% 30%",
    className: "col-span-2",
  },
];

const pill =
  "inline-flex h-10 items-center rounded-full px-6 text-base font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

function GalleryTile({ tile }: { tile: Tile }) {
  return (
    <a
      href={tile.href}
      aria-label={tile.title}
      className={`group relative block overflow-hidden bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${tile.className}`}
    >
      <Photo photo={tile.photo} position={tile.position} />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
      />

      {tile.caption ? (
        <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
          <h3 className="text-base font-medium">{tile.title}</h3>
          <p className="mt-1 max-w-xs text-base">{tile.caption}</p>
          <span
            className={`${pill} mt-4 bg-white text-black group-hover:bg-neutral-300`}
          >
            {tile.cta}
          </span>
        </div>
      ) : (
        <span className="absolute bottom-4 left-4 text-base font-medium text-white">
          {tile.title}
        </span>
      )}
    </a>
  );
}

export function Gallery() {
  return (
    <section
      className="bg-white py-12 font-sans text-black"
      aria-labelledby="gallery-heading"
    >
      <div className="mb-4 flex items-center justify-between px-4 sm:px-12">
        <h2 id="gallery-heading" className="text-2xl font-medium">
          The Gent Co. tie gallery
        </h2>
        <a
          href="#"
          className={`${pill} bg-neutral-100 text-black hover:bg-neutral-300 focus-visible:outline-black`}
        >
          View all ties
        </a>
      </div>

      <div className="grid auto-rows-[46vw] grid-cols-2 gap-1.5 px-4 sm:px-12 lg:auto-rows-[20vw] lg:grid-cols-4">
        {TILES.map((tile) => (
          <GalleryTile key={tile.id} tile={tile} />
        ))}
      </div>
    </section>
  );
}
