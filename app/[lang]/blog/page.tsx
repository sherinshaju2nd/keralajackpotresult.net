import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import BlogBrowser from "@/components/blog/BlogBrowser";
import { AuthorAvatar, type GuideCardData } from "@/components/blog/GuideCard";
import { BLOG_CATEGORIES, BLOG_PATH, blogPath, postAuthor, postsByDate } from "@/lib/blog";
import { DEFAULT_AUTHOR } from "@/lib/blog/authors";
import { readingMinutes } from "@/lib/blog/markdown";
import { LOCALE_META } from "@/lib/i18n/config";
import { formatDate } from "@/lib/i18n/format";
import { getLocale, initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { SITE_URL, absoluteUrl, pageMetadata, site } from "@/lib/site";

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
  await initLocale(params);
  return pageMetadata({ ...titles(), path: BLOG_PATH });
};

const BlogIndexPage = async ({ params }: PageProps) => {
  await initLocale(params);
  const { title, description } = titles();
  const posts = postsByDate();
  const author = DEFAULT_AUTHOR;
  const guides: GuideCardData[] = posts.map((post) => ({
    slug: post.slug,
    href: blogPath(post.slug),
    title: post.title,
    description: post.description,
    category: post.category,
    date: post.published,
    dateLabel: formatDate(post.published),
    minutes: readingMinutes(post.body),
  }));
  const totalMinutes = guides.reduce((sum, { minutes }) => sum + minutes, 0);

  return (
    <div className="blog-page">
      <section className="blog-hero">
        <div className="wrap">
          <Breadcrumbs items={[{ label: t("Guides"), path: BLOG_PATH }]} />
          <p className="blog-hero-kicker">{t("Kerala lottery guides")}</p>
          <h1>{t("Everything a ticket holder needs to know")}</h1>
          <p className="blog-hero-lead">{description}</p>
          <div className="blog-hero-foot">
            <div className="hero-author">
              <AuthorAvatar author={author} size={52} />
              <span>
                <span className="hero-author-name">{author.name}</span>
                <span className="hero-author-role">{author.role}</span>
              </span>
            </div>
            <dl className="blog-stats">
              <div>
                <dt>{t("Guides")}</dt>
                <dd>{guides.length}</dd>
              </div>
              <div>
                <dt>{t("Topics")}</dt>
                <dd>{BLOG_CATEGORIES.length}</dd>
              </div>
              <div>
                <dt>{t("Reading time")}</dt>
                <dd>{t("{count} min", { count: totalMinutes })}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <div className="wrap stack blog-body">
        <BlogBrowser guides={guides} categories={BLOG_CATEGORIES} author={author} />

        <aside className="blog-cta">
          <div>
            <p className="blog-cta-head">{t("Holding a ticket right now?")}</p>
            <p>{t("Check your number against today’s and earlier results in seconds.")}</p>
          </div>
          <div className="blog-cta-actions">
            <Link className="btn" href="/check-ticket">
              {t("Check a ticket")}
            </Link>
            <Link className="btn btn-quiet" href="/">
              {t("Today’s result")}
            </Link>
          </div>
        </aside>

        <p className="legal-note" role="note">
          {t(
            "{site} is an independent website. These guides are general information, not legal or tax advice. Always verify your numbers with the official result.",
            { site: site.name },
          )}{" "}
          <Link href="/disclaimer">{t("Disclaimer")}</Link>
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
          blogPost: posts.map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            url: absoluteUrl(blogPath(post.slug)),
            datePublished: post.published,
            dateModified: post.updated,
            author: { "@type": "Person", name: postAuthor(post).name },
          })),
        }}
      />
    </div>
  );
};

export default BlogIndexPage;
