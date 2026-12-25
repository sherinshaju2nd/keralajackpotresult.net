import NextLink from "next/link";
import GuideCover from "./GuideCover";
import Icon from "@/components/Icon";
import type { BlogCategory } from "@/lib/blog/types";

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

/** The coloured topic label. */
export const CategoryPill = ({ category }: { category: BlogCategory }) => (
  <span className="cat-pill" data-cat={category.toLowerCase()}>
    {category}
  </span>
);

/** One guide in a grid. `featured` gives the larger layout used at the top of the guides list. */
const GuideCard = ({
  guide,
  featured = false,
  headingLevel = 3,
}: {
  guide: GuideCardData;
  featured?: boolean;
  headingLevel?: 2 | 3;
}) => {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className={`guide-card${featured ? " is-featured" : ""}`} data-cat={guide.category.toLowerCase()}>
      <div className="guide-art">
        <GuideCover slug={guide.slug} sizes={featured ? "(max-width: 47.99rem) 92vw, 36rem" : "(max-width: 47.99rem) 92vw, 24rem"} eager={featured} />
      </div>
      <div className="guide-body">
        <div className="guide-card-top">
          <CategoryPill category={guide.category} />
          {featured ? <span className="guide-new">Start here</span> : null}
        </div>
        <Heading className="guide-card-title">
          <NextLink href={guide.href}>{guide.title}</NextLink>
        </Heading>
        <p className="guide-card-desc">{guide.description}</p>
        <footer className="guide-card-meta">
          <span className="guide-card-date">
            <time dateTime={guide.date}>{guide.dateLabel}</time> · {guide.minutes} min read
          </span>
          <span className="guide-read" aria-hidden="true">
            Read guide <Icon name="arrow" />
          </span>
        </footer>
      </div>
    </article>
  );
};

export default GuideCard;
