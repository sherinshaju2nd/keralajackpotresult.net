import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import { BLOG_CATEGORIES, BLOG_PATH, BLOG_POSTS, blogPath, postsInCategory } from "@/lib/blog";
import { LOCALE_META } from "@/lib/i18n/config";
import { getLocale, initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { absoluteUrl, pageMetadata, site } from "@/lib/site";
import type { BlogCategory } from "@/lib/blog";

interface PageProps {
  params: Promise<{ lang: string }>;
}

const titles = () => ({
  title: t("Kerala lottery guides: checking, claiming, prizes and safety"),
  description: t(
    "Plain-language guides to Kerala State lotteries: how to check a ticket, claim a prize, read the result sheet, understand prizes, tax and agents, and avoid scams.",
  ),
});

/** One line under each category heading. */
const CATEGORY_LEADS: Record<BlogCategory, string> = {
  Guides: "Step-by-step help for ticket holders: checking, claiming and finding results.",
  Explainers: "How prizes, series codes, bumpers, agents and tax work.",
  Safety: "Verifying results, spotting scams and keeping spending in check.",
  Background: "How the Kerala State Lotteries began, how draws are run and where the money goes.",
};

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({ ...titles(), path: BLOG_PATH });
};

const BlogIndexPage = async ({ params }: PageProps) => {
  await initLocale(params);
  const { title, description } = titles();
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t("Guides"), path: BLOG_PATH }]} />
      <header className="prose">
        <h1>{title}</h1>
        <p>{description}</p>
        <p className="legal-note" role="note">
          {t(
            "{site} is an independent website. These guides are general information, not legal or tax advice. Always verify your numbers with the official result.",
            { site: site.name },
          )}
        </p>
      </header>

      <nav className="chip-links" aria-label={t("Guide categories")}>
        {BLOG_CATEGORIES.map((category) => (
          <a key={category} href={`#${category.toLowerCase()}`}>
            {t(category)}
          </a>
        ))}
      </nav>

      {BLOG_CATEGORIES.map((category) => (
        <section key={category} id={category.toLowerCase()} className="blog-group" aria-labelledby={`${category}-head`}>
          <h2 id={`${category}-head`}>{t(category)}</h2>
          <p className="lc-meta">{t(CATEGORY_LEADS[category])}</p>
          <ul className="lottery-cards">
            {postsInCategory(category).map(({ slug, title: postTitle, description: postDescription }) => (
              <li key={slug}>
                <Link href={blogPath(slug)}>
                  <span className="lc-name">{postTitle}</span>
                  <span className="lc-meta">{postDescription}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          "@id": `${absoluteUrl(BLOG_PATH)}#blog`,
          url: absoluteUrl(BLOG_PATH),
          name: title,
          description,
          inLanguage: LOCALE_META[getLocale()].bcp47,
          publisher: { "@type": "Organization", name: site.name },
          blogPost: BLOG_POSTS.map(({ slug, title: postTitle, published, updated }) => ({
            "@type": "BlogPosting",
            headline: postTitle,
            url: absoluteUrl(blogPath(slug)),
            datePublished: published,
            dateModified: updated,
          })),
        }}
      />
    </div>
  );
};

export default BlogIndexPage;
