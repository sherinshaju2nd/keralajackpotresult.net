import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import { BLOG_PATH, BLOG_POSTS, blogPath, getPost, relatedPosts } from "@/lib/blog";
import { headingsOf, readingMinutes, renderMarkdown } from "@/lib/blog/markdown";
import { LOCALES, LOCALE_META } from "@/lib/i18n/config";
import { formatDate } from "@/lib/i18n/format";
import { getLocale, initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { SITE_URL, absoluteUrl, pageMetadata, site } from "@/lib/site";

interface PostPageProps {
  params: Promise<{ lang: string; slug: string }>;
}

/** Every guide is built ahead; any other slug is a 404. */
export const dynamicParams = false;

export const generateStaticParams = (): { lang: string; slug: string }[] =>
  LOCALES.flatMap((lang) => BLOG_POSTS.map(({ slug }) => ({ lang, slug })));

export const generateMetadata = async ({ params }: PostPageProps): Promise<Metadata> => {
  await initLocale(params);
  const post = getPost((await params).slug);
  if (!post) return {};
  const base = pageMetadata({
    title: post.metaTitle,
    description: post.description,
    path: blogPath(post.slug),
    absoluteTitle: true,
  });
  return {
    ...base,
    keywords: post.keywords,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: post.published,
      modifiedTime: post.updated,
      section: post.category,
      tags: post.keywords,
    },
  };
};

const PostPage = async ({ params }: PostPageProps) => {
  await initLocale(params);
  const post = getPost((await params).slug);
  if (!post) notFound();

  const path = blogPath(post.slug);
  const toc = headingsOf(post.body);
  const related = relatedPosts(post);
  const minutes = readingMinutes(post.body);

  return (
    <div className="wrap stack">
      <Breadcrumbs
        items={[
          { label: t("Guides"), path: BLOG_PATH },
          { label: post.title, path },
        ]}
      />
      <article className="prose blog-post">
        <p className="blog-kicker">
          <Link href={`${BLOG_PATH}#${post.category.toLowerCase()}`}>{t(post.category)}</Link>
        </p>
        <h1>{post.title}</h1>
        <p className="legal-updated">
          {t("Last updated:")} <time dateTime={post.updated}>{formatDate(post.updated)}</time>
          {" · "}
          {t("{count} min read", { count: minutes })}
        </p>

        {toc.length > 2 ? (
          <nav className="blog-toc" aria-label={t("In this guide")}>
            <p className="blog-toc-head">{t("In this guide")}</p>
            <ol>
              {toc.map(({ id, text }) => (
                <li key={id}>
                  <a href={`#${id}`}>{text}</a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        {renderMarkdown(post.body)}
      </article>

      {related.length > 0 ? (
        <section className="blog-related" aria-labelledby="related-guides">
          <h2 id="related-guides">{t("Related guides")}</h2>
          <ul className="lottery-cards">
            {related.map(({ slug, title, category, description }) => (
              <li key={slug}>
                <Link href={blogPath(slug)}>
                  <span className="lc-meta">{t(category)}</span>
                  <span className="lc-name">{title}</span>
                  <span className="lc-meta">{description}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link className="btn" href={BLOG_PATH}>
              {t("All guides")}
            </Link>
          </p>
        </section>
      ) : null}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "@id": `${absoluteUrl(path)}#article`,
          mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(path) },
          headline: post.title,
          description: post.description,
          datePublished: post.published,
          dateModified: post.updated,
          articleSection: post.category,
          keywords: post.keywords.join(", "),
          inLanguage: LOCALE_META[getLocale()].bcp47,
          image: absoluteUrl("/opengraph-image.jpg"),
          author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: site.name, url: SITE_URL },
          publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: site.name, url: SITE_URL },
          isPartOf: { "@type": "Blog", "@id": `${absoluteUrl(BLOG_PATH)}#blog`, url: absoluteUrl(BLOG_PATH) },
        }}
      />
    </div>
  );
};

export default PostPage;
