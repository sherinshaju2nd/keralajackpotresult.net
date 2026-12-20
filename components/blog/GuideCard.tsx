import NextLink from "next/link";
import type { BlogAuthor, BlogCategory } from "@/lib/blog/types";

/** Everything a guide card shows. Plain data, so it can cross into the client-side browser. */
export interface GuideCardData {
  slug: string;
  href: string;
  title: string;
  description: string;
  category: BlogCategory;
  /** YYYY-MM-DD */
  date: string;
  /** "8 September 2026" */
  dateLabel: string;
  minutes: number;
}

/** Small round author photo. */
export const AuthorAvatar = ({ author, size = 40 }: { author: Pick<BlogAuthor, "name" | "photo">; size?: number }) => (
  // eslint-disable-next-line @next/next/no-img-element -- fixed-size local file
  <img
    className="author-avatar"
    src={author.photo}
    width={size}
    height={size}
    alt={author.name}
    loading="lazy"
    decoding="async"
  />
);

/** The coloured topic label. */
export const CategoryPill = ({ category }: { category: BlogCategory }) => (
  <span className="cat-pill" data-cat={category.toLowerCase()}>
    {category}
  </span>
);

/** One guide in a grid. `featured` gives the larger layout used for the newest guide. */
const GuideCard = ({
  guide,
  author,
  featured = false,
  headingLevel = 3,
}: {
  guide: GuideCardData;
  author: Pick<BlogAuthor, "name" | "photo">;
  featured?: boolean;
  headingLevel?: 2 | 3;
}) => {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className={`guide-card${featured ? " is-featured" : ""}`} data-cat={guide.category.toLowerCase()}>
      <div className="guide-card-top">
        <CategoryPill category={guide.category} />
        {featured ? <span className="guide-new">Latest guide</span> : null}
      </div>
      <Heading className="guide-card-title">
        <NextLink href={guide.href}>{guide.title}</NextLink>
      </Heading>
      <p className="guide-card-desc">{guide.description}</p>
      <footer className="guide-card-meta">
        <AuthorAvatar author={author} size={featured ? 40 : 32} />
        <span>
          <span className="guide-card-author">{author.name}</span>
          <span className="guide-card-date">
            <time dateTime={guide.date}>{guide.dateLabel}</time> · {guide.minutes} min read
          </span>
        </span>
      </footer>
    </article>
  );
};

export default GuideCard;
