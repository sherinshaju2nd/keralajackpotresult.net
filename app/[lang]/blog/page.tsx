import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import type { GuideCardData } from "@/components/blog/GuideCard";
import GuideIndex, { type IndexStage } from "@/components/blog/GuideIndex";
import { BLOG_PATH, BLOG_POSTS, blogPath, getPost } from "@/lib/blog";
import { JOURNEY, START_QUESTIONS } from "@/lib/blog/journey";
import { readingMinutes } from "@/lib/blog/markdown";
import { LOCALE_META } from "@/lib/i18n/config";
import { formatShortDate } from "@/lib/i18n/format";
import { getLocale, initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { SITE_URL, absoluteUrl, pageMetadata, site } from "@/lib/site";
import type { BlogPost } from "@/lib/blog";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

const titles = () => ({
  title: t("Kerala lottery guides: checking, claiming, prizes and safety"),
  description: t(
    "Plain-language guides to Kerala State lotteries: how to check a ticket, claim a prize, read the result sheet, understand prizes, tax and agents, and avoid scams.",
  ),
});

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({ ...titles(), path: BLOG_PATH });
};

const toCard = (post: BlogPost): GuideCardData => ({
  slug: post.slug,
  href: blogPath(post.slug),
  title: post.title,
  description: post.description,
  category: post.category,
  date: post.published,
  dateLabel: `${formatShortDate(post.published)} ${post.published.slice(0, 4)}`,
  minutes: readingMinutes(post.body),
});

const BlogIndexPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  const { title, description } = titles();

  const stages: IndexStage[] = JOURNEY.map(({ id, title: stageTitle, note, step, slugs }) => ({
    id,
    title: stageTitle,
    note,
    step,
    guides: slugs
      .map(getPost)
      .filter((post): post is BlogPost => Boolean(post))
      .map(toCard),
  }));
  const questions = START_QUESTIONS.flatMap(({ question, slug }) => {
    const post = getPost(slug);
    return post ? [{ question, href: blogPath(slug), title: post.title }] : [];
  });

  return (
    <div className="blog-page gi-page">
      <div className="gi-crumbs">
        <div className="wrap">
          <Breadcrumbs items={[{ label: t("Guides"), path: BLOG_PATH }]} />
        </div>
      </div>

      <GuideIndex
        heading={t("Everything a ticket holder needs to know")}
        lead={t(
          "How to read your ticket, check it against the right draw, claim a prize within the time limit and spot a fake result. Written in plain words and checked against the official rules.",
        )}
        stages={stages}
        questions={questions}
        featured={toCard(BLOG_POSTS[0])}
      />

      <div className="wrap gi-foot">
        <aside className="gi-cta">
          <p>
            <strong>{t("Holding a ticket right now?")}</strong> {t("Type its number and we compare it with the published results.")}
          </p>
          <Link className="btn" href="/check-ticket">
            {t("Check a ticket")}
          </Link>
        </aside>

        <p className="gi-disclaimer">
          {t(
            "{site} is an independent website, not the Kerala State Lotteries Department. These guides are general information, not legal or tax advice. Always verify your numbers with the official result.",
            { site: site.name },
          )}{" "}
          <Link href="/disclaimer">{t("Read the disclaimer")}</Link>.
        </p>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          "@id": `${absoluteUrl(BLOG_PATH)}#blog`,
          url: absoluteUrl(BLOG_PATH),
          name: title,
          description,
          inLanguage: LOCALE_META[getLocale()].bcp47,
          publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: site.name, url: SITE_URL },
          blogPost: BLOG_POSTS.map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            url: absoluteUrl(blogPath(post.slug)),
            image: absoluteUrl(`${blogPath(post.slug)}.jpg`),
            datePublished: post.published,
            dateModified: post.updated,
          })),
        }}
      />
    </div>
  );
};

export default BlogIndexPage;
