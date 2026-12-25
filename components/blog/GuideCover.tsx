/** Cover picture of a guide: /public/blog/<slug>.webp (1200×630) and its 640 px copy. */
const GuideCover = ({ slug, sizes, eager = false }: { slug: string; sizes: string; eager?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element -- ready-made sizes, no optimiser needed
  <img
    className="guide-cover"
    src={`/blog/${slug}-640.webp`}
    srcSet={`/blog/${slug}-640.webp 640w, /blog/${slug}.webp 1200w`}
    sizes={sizes}
    width={1200}
    height={630}
    // The title stands next to the picture, so it needs no second reading.
    alt=""
    loading={eager ? "eager" : "lazy"}
    fetchPriority={eager ? "high" : undefined}
    decoding="async"
  />
);

export default GuideCover;
